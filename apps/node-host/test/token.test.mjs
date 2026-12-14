import test from 'node:test'
import assert from 'node:assert/strict'
import { createToken, verifyToken, MIN_TOKEN_LENGTH } from '../lib/token.mjs'

test('L1-TOKEN-01 生成的 token 长度与随机性达标', () => {
  const a = createToken()
  const b = createToken()
  assert.equal(a.length, 64)
  assert.ok(a.length >= MIN_TOKEN_LENGTH)
  assert.notEqual(a, b, 'two tokens must differ')
})

test('L1-TOKEN-02 正确 token 通过校验', () => {
  const token = createToken()
  assert.equal(verifyToken(token, token), true)
})

test('L1-TOKEN-03 错误 token 被拒绝', () => {
  const token = createToken()
  assert.equal(verifyToken(token, token.slice(0, -1) + '0'), false)
  assert.equal(verifyToken(token, token.slice(0, 10)), false)
  assert.equal(verifyToken(token, ''), false)
  assert.equal(verifyToken(token, undefined), false)
})

test('L1-TOKEN-04 过短的期望 token 一律拒绝', () => {
  assert.equal(verifyToken('short', 'short'), false)
})
