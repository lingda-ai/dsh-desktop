import test from 'node:test'
import assert from 'node:assert/strict'
import { runProbe, probeFailureSummary } from '../lib/probe.mjs'

const deps = {
  pruneProfile: (profile) => ({ profile, disabled: ['@deepseek-ai/dsh-skill-office'], kept: [] }),
  resolveBootProfile: () => ({ mode: 'onboarding', reason: 'first-run' }),
  limits: { ffi: false, office: false },
  startHost: async () => ({
    url: 'http://127.0.0.1:41000',
    close: async () => {}
  }),
  waitForHealth: async () => ({ ok: true, attempts: 1, lastError: '' })
}

test('L4-PROBE-01 全部检查通过时返回 ok=true', async () => {
  const report = await runProbe({ home: '/tmp/home', ...deps })
  assert.equal(report.ok, true)
  const names = report.checks.map((check) => check.name)
  assert.deepEqual(names.slice(0, 5), ['home-writable', 'native-sqlite', 'profile-mode', 'profile-prune', 'host-listen'])
  assert.ok(names.includes('limit-ffi'))
})

test('L4-PROBE-02 真机口径缺原生模块时 ok=false 且摘要只列失败项', async () => {
  const report = await runProbe({ home: '/tmp/home', requireNative: true, exists: () => false, ...deps })
  assert.equal(report.ok, false)
  assert.match(probeFailureSummary(report), /native-sqlite/)
  assert.equal(probeFailureSummary({ checks: [{ name: 'a', ok: true, detail: '' }] }), '')
})

test('L4-PROBE-03 健康检查失败会体现在报告里', async () => {
  const report = await runProbe({
    home: '/tmp/home',
    ...deps,
    waitForHealth: async () => ({ ok: false, attempts: 3, lastError: 'ECONNREFUSED' })
  })
  assert.equal(report.ok, false)
  assert.match(probeFailureSummary(report), /host-health: ECONNREFUSED/)
})
