import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const DEFAULT_SKIP = new Set(['.git', 'node_modules', 'build', 'out', 'dist', '.tmp-native'])
const MAX_FILE_BYTES = 2 * 1024 * 1024

/**
 * Plain replacement for ripgrep on HarmonyOS: depth-first scan with a hard result cap.
 * Deliberately simple; correctness over speed for the in-app "find in workspace" box.
 */
export function searchFiles(options) {
  const {
    root,
    pattern,
    maxResults = 50,
    skip = DEFAULT_SKIP,
    caseSensitive = false,
    maxFileBytes = MAX_FILE_BYTES
  } = options
  if (!root) throw new Error('root is required')
  if (!pattern) throw new Error('pattern is required')

  const needle = caseSensitive ? pattern : pattern.toLowerCase()
  const results = []
  const stack = [root]

  while (stack.length > 0 && results.length < maxResults) {
    const current = stack.pop()
    let entries = []
    try {
      entries = readdirSync(current, { withFileTypes: true })
    } catch {
      continue
    }
    for (const entry of entries) {
      if (results.length >= maxResults) break
      if (skip.has(entry.name)) continue
      const full = join(current, entry.name)
      if (entry.isDirectory()) {
        stack.push(full)
        continue
      }
      if (!entry.isFile()) continue
      let size = 0
      try {
        size = statSync(full).size
      } catch {
        continue
      }
      if (size > maxFileBytes) continue
      let text = ''
      try {
        text = readFileSync(full, 'utf8')
      } catch {
        continue
      }
      const lines = text.split('\n')
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i]
        const haystack = caseSensitive ? line : line.toLowerCase()
        if (haystack.includes(needle)) {
          results.push({ path: relative(root, full), line: i + 1, text: line.trim().slice(0, 240) })
          if (results.length >= maxResults) break
        }
      }
    }
  }

  return results
}
