#!/usr/bin/env node
// 把 patches/*.patch 汇总成 docs/patch-inventory.md。
// 只读 patches 目录、只写这一个文档，用于季度清理与升级评估。
//
//   node scripts/release/patch-inventory.mjs

import { readFile, readdir, writeFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'

const projectRoot = resolve(import.meta.dirname, '../..')
const patchesDir = join(projectRoot, 'patches')

/** patch-package 文件名：包名+版本.patch，scoped 包名里的 / 写成 + */
function parseName(file) {
  const stem = basename(file, '.patch')
  const parts = stem.split('+')
  const version = parts.pop()
  const name = parts.join('+').replace(/^(@[^+]+)\+/, '$1/')
  return { name, version }
}

function countLines(text) {
  let added = 0
  let removed = 0
  for (const line of text.split('\n')) {
    if (line.startsWith('+++') || line.startsWith('---')) continue
    if (line.startsWith('+')) added += 1
    else if (line.startsWith('-')) removed += 1
  }
  return { added, removed }
}

function tierOf(entry) {
  if (entry.added >= 60 || entry.files.length >= 5) return 'A｜大补丁，优先评估'
  if (entry.added <= 3 && entry.files.length <= 2) return 'C｜微补丁，可上报上游或插件化'
  return 'B｜中补丁，按需保留'
}

const files = (await readdir(patchesDir)).filter(file => file.endsWith('.patch'))
const entries = []
for (const file of files) {
  const text = await readFile(join(patchesDir, file), 'utf8')
  const { name, version } = parseName(file)
  const touched = [...text.matchAll(/^\+\+\+ b\/(.+)$/gm)]
    .map(match => match[1])
    .filter(path => path !== '/dev/null')
  const { added, removed } = countLines(text)
  entries.push({ name, version, files: [...new Set(touched)].sort(), added, removed })
}

entries.sort((left, right) => right.added - left.added || left.name.localeCompare(right.name))

const total = {
  patches: entries.length,
  packages: new Set(entries.map(entry => entry.name)).size,
  added: entries.reduce((sum, entry) => sum + entry.added, 0),
  removed: entries.reduce((sum, entry) => sum + entry.removed, 0)
}

const tiers = ['A', 'B', 'C'].map(letter => ({
  letter,
  count: entries.filter(entry => tierOf(entry).startsWith(letter)).length
}))

const lines = [
  '# 补丁清单（patch-package 存量）',
  '',
  '本表由 `npm run docs:patches` 从 `patches/*.patch` 直接生成，改动量为 unified diff 的增删行数，用于季度清理与升级评估。上游版本变动后重新生成一次，与上一版对比即可看出「新增了哪些补丁、哪些补丁可以撤」。',
  '',
  `- 补丁总数：**${total.patches}**`,
  `- 涉及上游包：**${total.packages}**`,
  `- 净改动：**+${total.added} / -${total.removed}** 行`,
  '',
  '## 判断口径',
  '',
  '每个补丁只回答三个问题，答案决定去留：',
  '',
  '1. **上游修了吗**——在上游当前 tag 的源码里搜同一处，已修则删补丁，改为升级依赖。',
  '2. **能降级成插件吗**——宿主插件（`packages/dsh-desktop-*`）能覆盖的能力，不再占用补丁额度。',
  '3. **在启动路径上吗**——影响启动、认证、持久化的补丁必须保留并加回归测试；只影响界面的优先撤。',
  '',
  '## 明细',
  '',
  '| 包 | 版本 | 文件 | + | - | 触及文件（首个） | 分级 |',
  '|---|---|---|---|---|---|---|'
]

for (const entry of entries) {
  const first = entry.files.length > 0 ? basename(entry.files[0]) : '—'
  lines.push(
    `| \`${entry.name}\` | ${entry.version} | ${entry.files.length} | ${entry.added} | ${entry.removed} | \`${first}\` | ${tierOf(entry)} |`
  )
}

lines.push('', '## 分级汇总', '')
const labels = {
  A: '大补丁（≥60 行或多文件）',
  B: '中补丁',
  C: '微补丁（≤3 行）'
}
for (const tier of tiers) lines.push(`- ${labels[tier.letter]}：${tier.count} 个`)

lines.push(
  '',
  '## 清理目标',
  '',
  '- 一个季度清一批：每季度把 A 档里「上游已修」与「可插件化」的补丁撤掉，撤一个补一个回归用例。',
  '- 一年内把总数压到 20 个以内；压不下去的补丁，说明能力本身应该由上游提供，写成 issue 而不是长期背补丁。',
  '- 升上游版本后必须跑全量 `npx patch-package`；只打单包名会静默跳过一个补丁，历史上已经踩过。',
  ''
)

await writeFile(join(projectRoot, 'docs/patch-inventory.md'), `${lines.join('\n')}\n`, 'utf8')
console.log(`已生成 docs/patch-inventory.md：${total.patches} 个补丁，+${total.added}/-${total.removed}`)
