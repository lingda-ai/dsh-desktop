import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..', '..', '..')
const contract = JSON.parse(readFileSync(join(here, '..', 'contract', 'native-api.json'), 'utf8'))
const bridgeEts = readFileSync(join(root, 'apps/ohos/entry/src/main/ets/host/Bridge.ets'), 'utf8')
const indexEts = readFileSync(join(root, 'apps/ohos/entry/src/main/ets/pages/Index.ets'), 'utf8')
const shimTs = readFileSync(join(root, 'apps/web-bridge/lingda-native.ts'), 'utf8')

test('L2-CONTRACT-01 契约方法名唯一且非空', () => {
  assert.ok(contract.methods.length >= 10)
  assert.equal(new Set(contract.methods).size, contract.methods.length)
  for (const method of contract.methods) assert.match(method, /^[a-z][a-zA-Z0-9]+$/)
})

test('L2-CONTRACT-02 ArkTS 桥接实现覆盖全部契约方法', () => {
  for (const method of contract.methods) {
    assert.ok(bridgeEts.includes(`${method}(`), `Bridge.ets missing ${method}`)
  }
})

test('L2-CONTRACT-03 ArkTS 注册给 Web 的方法表与契约一致', () => {
  const start = bridgeEts.indexOf('BRIDGE_METHODS')
  const from = bridgeEts.indexOf('= [', start)
  const block = bridgeEts.slice(from, bridgeEts.indexOf(']', from))
  for (const method of contract.methods) {
    assert.ok(block.includes(`'${method}'`), `BRIDGE_METHODS missing ${method}`)
  }
})

test('L2-CONTRACT-04 前端 shim 覆盖全部契约方法', () => {
  for (const method of contract.methods) {
    assert.ok(shimTs.includes(`${method}(`), `shim missing ${method}`)
  }
})

test('L2-CONTRACT-05 契约对象名固定为 lingwuNative', () => {
  assert.equal(contract.object, 'lingwuNative')
  assert.ok(indexEts.includes("'lingwuNative'"), 'Index.ets must register the lingwuNative object')
})
