import test from 'node:test'
import assert from 'node:assert/strict'
import { waitForHealth } from '../lib/health.mjs'

const noSleep = async () => {}

test('L1-HEALTH-01 首次返回 200 即判定就绪', async () => {
  const result = await waitForHealth({
    url: 'http://127.0.0.1:9',
    fetchImpl: async () => ({ status: 200 }),
    sleepImpl: noSleep
  })
  assert.equal(result.ok, true)
  assert.equal(result.attempts, 1)
})

test('L1-HEALTH-02 前两次 503 后恢复，重试成功', async () => {
  let calls = 0
  const result = await waitForHealth({
    url: 'http://127.0.0.1:9',
    fetchImpl: async () => {
      calls += 1
      return { status: calls < 3 ? 503 : 200 }
    },
    sleepImpl: noSleep
  })
  assert.equal(result.ok, true)
  assert.equal(result.attempts, 3)
})

test('L1-HEALTH-03 超时返回 ok=false 并带最后错误', async () => {
  let clock = 0
  const result = await waitForHealth({
    url: 'http://127.0.0.1:9',
    timeoutMs: 100,
    intervalMs: 10,
    now: () => clock,
    sleepImpl: async (ms) => {
      clock += ms
    },
    fetchImpl: async () => {
      throw new Error('ECONNREFUSED')
    }
  })
  assert.equal(result.ok, false)
  assert.match(result.lastError, /ECONNREFUSED/)
  assert.ok(result.attempts >= 1)
})

test('L1-HEALTH-04 缺少 url 直接抛错', async () => {
  await assert.rejects(() => waitForHealth({ fetchImpl: async () => ({ status: 200 }) }), /url is required/)
})
