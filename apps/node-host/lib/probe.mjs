/**
 * Shared self-check used by both `lingwu-host --probe` and the ArkTS shell before booting.
 * Dependencies are injected so it runs without side effects in tests.
 */
export async function runProbe(options) {
  const {
    home,
    requireNative = false,
    ensureDir = async () => {},
    exists = () => false,
    startHost,
    waitForHealth,
    pruneProfile,
    resolveBootProfile,
    limits = {},
    appVersion = '1.0.0',
    healthTimeoutMs = 5000
  } = options

  const checks = []
  const record = (name, ok, detail) => checks.push({ name, ok, detail })

  try {
    await ensureDir(home)
    record('home-writable', true, home)
  } catch (error) {
    record('home-writable', false, error instanceof Error ? error.message : String(error))
  }

  const nativePresent = Boolean(exists(`${home}/../liblingwu_sqlite.so`))
  record('native-sqlite', requireNative ? nativePresent : true, nativePresent ? 'present' : 'absent (dev host)')

  record('profile-mode', true, resolveBootProfile({ profileExists: exists(`${home}/profile.json`), appVersion }).mode)

  const pruned = pruneProfile({ name: 'lingwu', bundles: [{ name: '@deepseek-ai/dsh-skill-office', enabled: true }] })
  record('profile-prune', pruned.disabled.length === 1, pruned.disabled.join(',') || 'none')

  let host
  try {
    host = await startHost({ homeDir: home })
    record('host-listen', true, host.url)
    const health = await waitForHealth({ url: host.url, timeoutMs: healthTimeoutMs, intervalMs: 100 })
    record('host-health', health.ok, health.ok ? `${health.attempts} attempt(s)` : health.lastError)
  } catch (error) {
    record('host-listen', false, error instanceof Error ? error.message : String(error))
  } finally {
    if (host && typeof host.close === 'function') await host.close()
  }

  for (const [key, available] of Object.entries(limits)) {
    record(`limit-${key}`, true, available ? 'available' : 'unavailable (expected)')
  }

  return { ok: checks.every((check) => check.ok), home, checks }
}

/** Human-readable summary for the recovery page: only the failing items, never a raw stack. */
export function probeFailureSummary(report) {
  if (!report) return '运行时自检未完成。'
  const failed = (report.checks || []).filter((check) => !check.ok)
  if (failed.length === 0) return ''
  return failed.map((check) => `${check.name}: ${check.detail}`).join('\n')
}
