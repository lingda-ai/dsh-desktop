import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..', '..', '..')
const contract = readFileSync(join(root, 'src/shared/platform/platform-host.ts'), 'utf8')
const electronHost = readFileSync(join(root, 'src/main/platform/electron-platform-host.ts'), 'utf8')
const arkwebHost = readFileSync(join(root, 'apps/web-bridge/arkweb-platform-host.ts'), 'utf8')
const shim = readFileSync(join(root, 'apps/web-bridge/lingda-native.ts'), 'utf8')

const surface = contract.slice(contract.indexOf('export interface PlatformHost'), contract.indexOf('export const PLATFORM_METHODS'))
const methods = [...surface.matchAll(/^\s{2}([a-z][a-zA-Z]+)\(/gm)].map((m) => m[1])
const declared = [...contract.matchAll(/^\s{2}'([a-z][a-zA-Z]+)',?$/gm)].map((m) => m[1])

const covers = (source, method) => source.includes(`${method}(`) || source.includes(`${method}:`)

test('L2-PLATFORM-01 契约声明的方法列表与接口一致', () => {
  assert.ok(methods.length >= 18, `unexpected method count ${methods.length}`)
  assert.deepEqual([...declared].sort(), [...methods].sort())
})

test('L2-PLATFORM-02 Electron 实现覆盖全部方法', () => {
  for (const method of methods) assert.ok(covers(electronHost, method), `electron host missing ${method}`)
})

test('L2-PLATFORM-03 ArkWeb 实现覆盖全部方法', () => {
  for (const method of methods) assert.ok(covers(arkwebHost, method), `arkweb host missing ${method}`)
})

test('L2-PLATFORM-04 ArkWeb 层不直接依赖 electron', () => {
  assert.equal(/from\s+['"]electron['"]/.test(arkwebHost), false)
  assert.equal(/from\s+['"]electron['"]/.test(shim), false)
})

test('L2-PLATFORM-05 能力缺失走显式异常而非静默', () => {
  assert.ok(arkwebHost.includes('PlatformCapabilityError'))
  assert.ok(/updateInstall[\s\S]{0,120}PlatformCapabilityError/.test(arkwebHost))
})
