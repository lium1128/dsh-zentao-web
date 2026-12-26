#!/usr/bin/env node
/**
 * zentao-web-mcp — a dependency-free MCP stdio server around the same ZenTao
 * web-session engine the DSH plugin uses. Register it with Codex, WorkBuddy,
 * Claude or any other MCP client.
 */
import readline from 'node:readline'
import { readFileSync } from 'node:fs'
import { createEngine } from '../lib/engine.mjs'
import { loadConfig, passwordFromConfig } from '../lib/store.mjs'
import { TOOL_DEFS, validateActArgs, summarizeList, summarizeDetail, summarizeAction } from '../lib/tool-defs.mjs'
import { renderJson } from '../lib/render.mjs'

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
const engine = createEngine({
  resolveConfig: async () => {
    const config = await loadConfig()
    return { ...config, password: passwordFromConfig(config) }
  },
})

function send(message) {
  process.stdout.write(JSON.stringify(message) + '\n')
}

async function callTool(name, args) {
  if (name === 'zentao_web_list') {
    const value = await engine.list({
      kind: args?.kind ?? 'bug', filter: args?.filter ?? 'assignedTo',
      scope: args?.scope ?? 'work', query: args?.query ?? '',
      page: Number(args?.page) || 1, pageSize: Number(args?.pageSize) || 20,
    })
    return { content: [{ type: 'text', text: summarizeList(value) + '\n\n' + renderJson(value) }], structuredContent: value }
  }
  if (name === 'zentao_web_get') {
    const value = await engine.detail(args?.kind, args?.id)
    return { content: [{ type: 'text', text: summarizeDetail(value) }], structuredContent: value }
  }
  if (name === 'zentao_web_act') {
    validateActArgs(args)
    const value = await engine.act(args)
    return { content: [{ type: 'text', text: summarizeAction(value) + '\n\n' + renderJson(value) }], structuredContent: value }
  }
  throw Object.assign(new Error('未知工具：' + name), { code: 'mcp/unknown-tool' })
}

async function handleLine(line) {
  let message
  try { message = JSON.parse(line) } catch { console.error('[zentao-web-mcp] ignored non-JSON line'); return }
  if (message === null || typeof message !== 'object' || message.jsonrpc !== '2.0') return
  const { id, method, params } = message
  const hasId = id !== undefined && id !== null
  const reply = (result) => { if (hasId) send({ jsonrpc: '2.0', id, result }) }
  const replyError = (code, messageText) => { if (hasId) send({ jsonrpc: '2.0', id, error: { code, message: messageText } }) }

  if (method === 'initialize') {
    reply({
      protocolVersion: params?.protocolVersion ?? '2025-06-18',
      capabilities: { tools: {} },
      serverInfo: { name: 'zentao-web-mcp', version: pkg.version },
    })
    return
  }
  if (method === 'notifications/initialized' || method === 'notifications/cancelled') return
  if (method === 'ping') { reply({}); return }
  if (method === 'tools/list') { reply({ tools: TOOL_DEFS }); return }
  if (method === 'tools/call') {
    try {
      const result = await callTool(params?.name, params?.arguments ?? {})
      reply({ ...result, isError: false })
    } catch (error) {
      reply({ content: [{ type: 'text', text: (error?.code ? '[' + error.code + '] ' : '') + (error?.message || String(error)) }], isError: true })
    }
    return
  }
  if (!hasId) return
  replyError(-32601, 'Method not found: ' + String(method))
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity })
rl.on('line', (line) => {
  if (!line.trim()) return
  void handleLine(line).catch((error) => console.error('[zentao-web-mcp] ' + (error?.stack || error)))
})
rl.on('close', () => { process.exitCode = 0 })
console.error('[zentao-web-mcp] ready (stdio)')
