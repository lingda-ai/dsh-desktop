import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const run = promisify(execFile)
const here = dirname(fileURLToPath(import.meta.url))
const bin = join(here, '..', 'bin', 'lingwu-host.mjs')

test('L4-PROBE-01 --probe --json 输出结构化自检结果并返回 0', async () => {
  const home = mkdtempSync(join(tmpdir(), 'lingwu-probe-'))
  const { stdout } = await run(process.execPath, [bin, '--probe', '--json', `--home=${home}`])
  const report = JSON.parse(stdout)
  assert.equal(report.ok, true)
  assert.ok(report.checks.length >= 8)
  const names = report.checks.map((check) => check.name)
  for (const expected of ['home-writable', 'native-sqlite', 'profile-prune', 'host-listen', 'host-health']) {
    assert.ok(names.includes(expected), `missing check ${expected}`)
  }
})

test('L4-PROBE-02 真机模式下缺失原生模块会判定失败', async () => {
  const home = mkdtempSync(join(tmpdir(), 'lingwu-probe-'))
  try {
    await run(process.execPath, [bin, '--probe', '--json', `--home=${home}`], {
      env: { ...process.env, LINGWU_REQUIRE_NATIVE: '1' }
    })
    assert.fail('probe should exit non-zero')
  } catch (error) {
    assert.equal(error.code, 1)
    const report = JSON.parse(error.stdout)
    assert.equal(report.ok, false)
    assert.equal(report.checks.find((check) => check.name === 'native-sqlite').ok, false)
  }
})
