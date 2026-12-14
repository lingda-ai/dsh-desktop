/**
 * Decide how the shell should boot: first run, upgrade, or normal.
 * Pure function so the ArkTS layer and tests share one source of truth.
 */
export function resolveBootProfile(options = {}) {
  const {
    profileExists = false,
    profileVersion = '',
    appVersion = '',
    forceOnboarding = false
  } = options

  if (forceOnboarding) {
    return { mode: 'onboarding', reason: 'forced' }
  }
  if (!profileExists) {
    return { mode: 'onboarding', reason: 'first-run' }
  }
  if (profileVersion && appVersion && profileVersion !== appVersion) {
    return { mode: 'upgrade', reason: 'version-changed', from: profileVersion, to: appVersion }
  }
  return { mode: 'normal', reason: 'ready' }
}

/** HarmonyOS cannot run Office / PPT / CUA / terminal, so the first-run checklist must say so up front. */
export const CAPABILITY_SUMMARY = [
  { key: 'agent', label: '本地 Agent 会话与工具调用', available: true },
  { key: 'cost', label: '成本与可观测面板（账本 / 航油 / 空港）', available: true },
  { key: 'replay', label: '会话回放与配置回滚（黑匣子 / 机库）', available: true },
  { key: 'office', label: 'Office 文档与 PPT 生成（需连接远端 Host）', available: false },
  { key: 'cua', label: 'Computer Use 跨应用操作', available: false },
  { key: 'terminal', label: '本地终端命令', available: false }
]
