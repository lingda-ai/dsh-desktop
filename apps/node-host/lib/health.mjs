export const HEALTH_PATH = '/healthz'
export const DEFAULT_TIMEOUT_MS = 30000
export const DEFAULT_INTERVAL_MS = 250

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Poll the harness until it answers 200 on /healthz.
 * Returns a result object instead of throwing so the ArkTS layer can render the recovery page.
 */
export async function waitForHealth(options) {
  const {
    url,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    intervalMs = DEFAULT_INTERVAL_MS,
    fetchImpl = globalThis.fetch,
    now = Date.now,
    sleepImpl = sleep
  } = options
  if (typeof url !== 'string' || !url) throw new Error('url is required')
  if (typeof fetchImpl !== 'function') throw new Error('fetch is required')

  const startedAt = now()
  let attempts = 0
  let lastError = ''

  while (now() - startedAt <= timeoutMs) {
    attempts += 1
    try {
      const response = await fetchImpl(`${url}${HEALTH_PATH}`, { method: 'GET' })
      if (response.status === 200) {
        return { ok: true, attempts, elapsedMs: now() - startedAt, lastError: '' }
      }
      lastError = `status ${response.status}`
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error)
    }
    if (now() - startedAt > timeoutMs) break
    await sleepImpl(intervalMs)
  }

  return { ok: false, attempts, elapsedMs: now() - startedAt, lastError }
}
