import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { compareVersions, latestTagFromRefs, checkForUpdate, applyUpdate } from '../lib/updater.mjs'

test('semver comparison and tag selection handle normal and prerelease versions', () => {
  assert.equal(compareVersions('0.15.0', '0.14.2'), 1)
  assert.equal(compareVersions('0.14.2', '0.14.2'), 0)
  assert.equal(compareVersions('0.14.2', '0.15.0'), -1)
  assert.equal(compareVersions('0.15.0-rc.1', '0.15.0'), -1)
  assert.equal(compareVersions('0.15.0', '0.15.0-rc.1'), 1)
  assert.equal(latestTagFromRefs('a\trefs/tags/v0.14.2\nb\trefs/tags/v0.15.0-rc.1\nc\trefs/tags/v0.15.0\nd\trefs/tags/not-a-version\n'), '0.15.0')
  assert.equal(latestTagFromRefs('a\trefs/tags/v0.14.2\n'), '0.14.2')
})

test('checkForUpdate reports a newer git tag without applying it', async () => {
  let called = null
  const result = await checkForUpdate({ current: '0.14.2', run: async (args, opts) => { called = args; return 'abc\trefs/tags/v0.15.0\n' } })
  assert.deepEqual(called, ['ls-remote', '--tags', '--refs', 'origin', 'refs/tags/v*'])
  assert.deepEqual(result, { current: '0.14.2', latest: '0.15.0', hasUpdate: true, source: 'git' })
  const latest = await checkForUpdate({ current: '0.15.0', run: async () => 'abc\trefs/tags/v0.15.0\n' })
  assert.equal(latest.hasUpdate, false)
})

test('applyUpdate refuses dirty/local work and older targets before fetching', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ztw-updater-'))
  try {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ version: '0.14.2' }))
    await assert.rejects(() => applyUpdate({ version: '0.14.1', root: dir, run: async () => '' }), (error) => error.code === 'zentao/bad-request')
    let calls = []
    await assert.rejects(() => applyUpdate({ version: '0.15.0', root: dir, run: async (args) => { calls.push(args[0]); return ' M src/file.js\n' } }), (error) => error.code === 'zentao/update-dirty')
    assert.deepEqual(calls, ['status'])
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('applyUpdate fetches the release tag, fast-forwards, and verifies the package version', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ztw-updater-'))
  try {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ version: '0.14.2' }))
    const calls = []
    const run = async (args) => {
      calls.push(args.join(' '))
      if (args[0] === 'status') return ''
      if (args[0] === 'merge') { writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ version: '0.15.0' })); return 'Fast-forward\n' }
      return ''
    }
    const result = await applyUpdate({ version: '0.15.0', root: dir, run })
    assert.deepEqual(result, { ok: true, from: '0.14.2', to: '0.15.0', version: '0.15.0' })
    assert.deepEqual(calls, ['status --porcelain', 'fetch --tags --force origin', 'rev-parse --verify refs/tags/v0.15.0^{commit}', 'merge --ff-only refs/tags/v0.15.0'])
    assert.equal(JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8')).version, '0.15.0')
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
