export const MAX_BOOT_ATTEMPTS = 3

export const RECOVERY_STATES = ['booting', 'ready', 'retrying', 'safe-mode']

export function initialRecovery() {
  return { attempts: 0, state: 'booting', lastError: '' }
}

export function recordBootFailure(state, error) {
  if (!state || typeof state !== 'object') throw new Error('state is required')
  const attempts = (state.attempts || 0) + 1
  const message = error instanceof Error ? error.message : String(error || 'unknown boot failure')
  return {
    attempts,
    state: attempts >= MAX_BOOT_ATTEMPTS ? 'safe-mode' : 'retrying',
    lastError: message
  }
}

export function recordBootSuccess() {
  return { attempts: 0, state: 'ready', lastError: '' }
}

export function shouldOfferSafeMode(state) {
  return Boolean(state) && state.state === 'safe-mode'
}

/** Copy shown on the HarmonyOS recovery page; keep it actionable, never a raw stack trace. */
export function recoveryMessage(state) {
  if (!state) return '运行时状态未知，请重试。'
  if (state.state === 'safe-mode') {
    return `连续 ${state.attempts} 次启动失败，已进入安全模式：插件不会加载，会话仍可查看。可导出日志后重启。`
  }
  if (state.state === 'retrying') {
    return `第 ${state.attempts} 次启动失败，正在重试（最多 ${MAX_BOOT_ATTEMPTS} 次）。`
  }
  if (state.state === 'ready') return '运行时已就绪。'
  return '正在启动本地运行时…'
}
