import test from 'node:test'
import assert from 'node:assert/strict'
import { startHost, HOST_HEADER } from '../index.mjs'

test('L4-HOST-01 启动后 /healthz 返回 200', async (t) => {
  const host = await startHost({ homeDir: '/tmp/lingwu-home' })
  t.after(() => host.close())
  const response = await fetch(`${host.url}/healthz`)
  assert.equal(response.status, 200)
  const body = await response.json()
  assert.equal(body.status, 'ok')
  assert.equal(body.home, '/tmp/lingwu-home')
})

test('L4-HOST-02 缺少 token 的请求被 401 拒绝', async (t) => {
  const host = await startHost({ homeDir: '/tmp/lingwu-home' })
  t.after(() => host.close())
  const response = await fetch(`${host.url}/api/session`)
  assert.equal(response.status, 401)
})

test('L4-HOST-03 带正确 token 的请求放行（本期返回 404 占位）', async (t) => {
  const host = await startHost({ homeDir: '/tmp/lingwu-home' })
  t.after(() => host.close())
  const response = await fetch(`${host.url}/api/session`, { headers: { [HOST_HEADER]: host.token } })
  assert.equal(response.status, 404)
})

test('L4-HOST-04 只监听回环地址', async (t) => {
  const host = await startHost({ homeDir: '/tmp/lingwu-home' })
  t.after(() => host.close())
  assert.ok(host.url.startsWith('http://127.0.0.1:'))
  assert.ok(host.token.length >= 32)
})
