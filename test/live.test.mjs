import test from 'node:test'
import assert from 'node:assert/strict'
import { createEngine } from '../lib/engine.mjs'
import { loadConfig, passwordFromConfig } from '../lib/store.mjs'

const LIVE = process.env.ZENTAO_WEB_CONNECTION_TEST === '1'
const liveTest = LIVE ? test : test.skip

liveTest('live: web login + list + detail (read only)', async () => {
  const config = await loadConfig()
  assert.ok(config.baseUrl, 'configure ~/.zentao-web/config.json first')
  const engine = createEngine({ resolveConfig: async () => ({ ...config, password: passwordFromConfig(config) }) })
  const check = await engine.test()
  assert.equal(check.ok, true)
  assert.ok(check.site.baseUrl)
  const list = await engine.list({ kind: 'story', filter: 'reviewBy', pageSize: 1 })
  const assigned = await engine.list({ kind: 'bug', filter: 'assignedTo', pageSize: 1 })
  assert.ok(assigned.total >= 0)
  assert.ok(list.total >= 0)
  if (list.items.length) {
    const detail = await engine.detail('story', list.items[0].id)
    assert.equal(detail.item.id, list.items[0].id)
  }
})
