import test from 'node:test'
import assert from 'node:assert/strict'
import { allocatePort } from '../lib/port.mjs'

test('L1-PORT-01 分配到的端口在合法区间内', async () => {
  const port = await allocatePort()
  assert.ok(Number.isInteger(port))
  assert.ok(port > 0 && port < 65536, `unexpected port ${port}`)
})

test('L1-PORT-02 连续两次分配不会撞同一个端口', async () => {
  const [first, second] = await Promise.all([allocatePort(), allocatePort()])
  assert.notEqual(first, second)
})
