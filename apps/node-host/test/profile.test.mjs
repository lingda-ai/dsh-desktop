import test from 'node:test'
import assert from 'node:assert/strict'
import { pruneProfile, isBlocked } from '../lib/profile.mjs'

const profile = {
  name: 'lingwu',
  bundles: [
    { name: '@deepseek-ai/dsh-skill-office', enabled: true },
    { name: '@deepseek-ai/dsh-tool-bash', enabled: true },
    { name: '@deepseek-ai/dsh-cua-macos', enabled: true },
    { name: '@deepseek-ai/dsh-cua-windows', enabled: true },
    { name: 'dsh-ppt', enabled: true },
    { name: '@lingda-ai/dsh-plugin-ledger', enabled: true },
    { name: '@lingda-ai/dsh-plugin-skyport', enabled: true }
  ]
}

test('L1-PROFILE-01 Office / PPT / 终端 / CUA 被关闭', () => {
  const { profile: next, disabled } = pruneProfile(profile)
  const disabledSet = new Set(disabled)
  for (const name of ['@deepseek-ai/dsh-skill-office', '@deepseek-ai/dsh-tool-bash', 'dsh-ppt']) {
    assert.ok(disabledSet.has(name), `${name} should be disabled`)
  }
  for (const bundle of next.bundles) {
    if (disabledSet.has(bundle.name)) assert.equal(bundle.enabled, false)
  }
})

test('L1-PROFILE-02 成本面板等核心插件保持不变', () => {
  const { kept } = pruneProfile(profile)
  assert.ok(kept.includes('@lingda-ai/dsh-plugin-ledger'))
  assert.ok(kept.includes('@lingda-ai/dsh-plugin-skyport'))
})

test('L1-PROFILE-03 CUA 前缀按规则命中', () => {
  assert.equal(isBlocked('@deepseek-ai/dsh-cua-anything'), true)
  assert.equal(isBlocked('@lingda-ai/dsh-plugin-quota'), false)
})

test('L1-PROFILE-04 未知 profile 结构原样返回，不抛错', () => {
  const result = pruneProfile({ unexpected: true })
  assert.deepEqual(result.disabled, [])
  assert.equal(result.profile.unexpected, true)
})

test('L1-PROFILE-05 裁剪幂等', () => {
  const once = pruneProfile(profile).profile
  const twice = pruneProfile(once)
  assert.equal(twice.disabled.length, 5)
  assert.equal(JSON.stringify(twice.profile), JSON.stringify(once))
})
