import test from 'node:test'
import assert from 'node:assert/strict'
import {
  initialRecovery,
  recordBootFailure,
  recordBootSuccess,
  shouldOfferSafeMode,
  recoveryMessage,
  MAX_BOOT_ATTEMPTS
} from '../lib/recovery.mjs'

test('L1-RECOVERY-01 初始状态为 booting', () => {
  const state = initialRecovery()
  assert.equal(state.state, 'booting')
  assert.equal(state.attempts, 0)
})

test('L1-RECOVERY-02 首次失败进入重试而非直接安全模式', () => {
  const state = recordBootFailure(initialRecovery(), new Error('ECONNREFUSED'))
  assert.equal(state.state, 'retrying')
  assert.equal(state.attempts, 1)
  assert.match(state.lastError, /ECONNREFUSED/)
})

test('L1-RECOVERY-03 达到上限后进入安全模式', () => {
  let state = initialRecovery()
  for (let i = 0; i < MAX_BOOT_ATTEMPTS; i += 1) state = recordBootFailure(state, 'boom')
  assert.equal(state.state, 'safe-mode')
  assert.equal(shouldOfferSafeMode(state), true)
})

test('L1-RECOVERY-04 成功启动会清零计数', () => {
  const state = recordBootSuccess()
  assert.equal(state.state, 'ready')
  assert.equal(state.attempts, 0)
})

test('L1-RECOVERY-05 恢复文案可读且不含堆栈', () => {
  const state = recordBootFailure(initialRecovery(), 'TypeError: x is undefined')
  const message = recoveryMessage(state)
  assert.match(message, /第 1 次启动失败/)
  assert.equal(/at .*:\d+:\d+/.test(message), false)
  assert.match(recoveryMessage(null), /请重试/)
})

test('L1-RECOVERY-06 缺少状态直接报错', () => {
  assert.throws(() => recordBootFailure(null, 'x'), /state is required/)
})
