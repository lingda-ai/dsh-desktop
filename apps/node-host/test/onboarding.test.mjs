import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveBootProfile, CAPABILITY_SUMMARY } from '../lib/onboarding.mjs'

test('L1-ONBOARD-01 无 profile 进入首启向导', () => {
  const result = resolveBootProfile({ profileExists: false, appVersion: '1.0.0' })
  assert.equal(result.mode, 'onboarding')
  assert.equal(result.reason, 'first-run')
})

test('L1-ONBOARD-02 版本变化走升级流程', () => {
  const result = resolveBootProfile({ profileExists: true, profileVersion: '0.12.1', appVersion: '1.0.0' })
  assert.equal(result.mode, 'upgrade')
  assert.equal(result.from, '0.12.1')
  assert.equal(result.to, '1.0.0')
})

test('L1-ONBOARD-03 版本一致直接正常启动', () => {
  const result = resolveBootProfile({ profileExists: true, profileVersion: '1.0.0', appVersion: '1.0.0' })
  assert.equal(result.mode, 'normal')
})

test('L1-ONBOARD-04 强制向导优先级最高', () => {
  const result = resolveBootProfile({ profileExists: true, profileVersion: '1.0.0', appVersion: '1.0.0', forceOnboarding: true })
  assert.equal(result.mode, 'onboarding')
  assert.equal(result.reason, 'forced')
})

test('L1-ONBOARD-05 能力清单明确标出鸿蒙不支持的项', () => {
  const unavailable = CAPABILITY_SUMMARY.filter((item) => !item.available).map((item) => item.key)
  assert.deepEqual(unavailable.sort(), ['cua', 'office', 'terminal'])
  assert.ok(CAPABILITY_SUMMARY.some((item) => item.key === 'cost' && item.available))
})
