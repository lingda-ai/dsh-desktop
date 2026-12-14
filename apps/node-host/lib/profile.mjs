/**
 * Entries that cannot work inside the HarmonyOS sandbox.
 * Office and PowerPoint need LibreOffice / Python runtimes, CUA needs cross-app control,
 * and the terminal tools need a POSIX shell.
 */
export const BLOCKED_ENTRIES = [
  '@deepseek-ai/dsh-skill-office',
  '@deepseek-ai/dsh-tool-bash',
  '@deepseek-ai/dsh-tool-bash-persistent',
  '@deepseek-ai/dsh-tool-pwsh',
  '@deepseek-ai/dsh-tool-pwsh-persistent',
  '@deepseek-ai/dsh-terminal',
  '@deepseek-ai/dsh-terminal-bash',
  '@deepseek-ai/dsh-cua-macos',
  '@deepseek-ai/dsh-cua-windows',
  'dsh-ppt',
  'dsh-ppt-composer'
]

const PREFIXES = ['@deepseek-ai/dsh-cua-']

export function isBlocked(name) {
  if (typeof name !== 'string' || !name) return false
  if (BLOCKED_ENTRIES.includes(name)) return true
  return PREFIXES.some((prefix) => name.startsWith(prefix))
}

/**
 * Disable blocked bundles while keeping everything else untouched.
 * Unknown shapes are passed through so a profile format change never breaks boot.
 */
export function pruneProfile(profile) {
  if (!profile || typeof profile !== 'object' || !Array.isArray(profile.bundles)) {
    return { profile, disabled: [], kept: [] }
  }
  const disabled = []
  const kept = []
  const bundles = profile.bundles.map((bundle) => {
    if (!bundle || typeof bundle !== 'object' || typeof bundle.name !== 'string') return bundle
    if (isBlocked(bundle.name)) {
      disabled.push(bundle.name)
      return { ...bundle, enabled: false }
    }
    kept.push(bundle.name)
    return bundle
  })
  return { profile: { ...profile, bundles }, disabled, kept }
}
