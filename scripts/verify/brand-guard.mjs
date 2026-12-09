#!/usr/bin/env node
// 品牌与声明一致性守卫：把「不能重新长回来」的几件事做成可运行的检查。
// 只读，失败时打印全部问题并以非零退出，适合放进 pretest 或 CI。
//
//   node scripts/verify/brand-guard.mjs

import { readdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const projectRoot = resolve(import.meta.dirname, '../..')
const failures = []

/** 第三方主体名，任何对外配置都不应出现 */
const FOREIGN_ENTITIES = [/Beijing Shuju/i, /Xiangsu/i, /DataElement/i, /dshdesktop\.com/i]
/** 中文品牌误写 */
const BRAND_TYPOS = [/灵达AI/, /灵达\s*AI/]

async function read(relative) {
  return readFile(join(projectRoot, relative), 'utf8')
}

async function guardReleaseIdentity() {
  const manifest = JSON.parse(await read('package.json'))
  const publisher = manifest.build?.win?.signtoolOptions?.publisherName
  if (typeof publisher !== 'string' || publisher.trim() === '') {
    failures.push('package.json: build.win.signtoolOptions.publisherName 不能为空，脚本依赖该值写 app-update.yml')
  }
  for (const pattern of FOREIGN_ENTITIES) {
    if (pattern.test(typeof publisher === 'string' ? publisher : '')) {
      failures.push(`package.json: publisherName 出现第三方主体 ${pattern}，Windows 更新校验会失败`)
    }
  }
}

async function guardNoticesVersion() {
  const manifest = JSON.parse(await read('package.json'))
  const pinned = manifest.dependencies?.['@deepseek-ai/dsh']
  if (typeof pinned !== 'string') {
    failures.push('package.json: 未锁定 @deepseek-ai/dsh，第三方声明无法对齐')
    return
  }
  const notices = await read('THIRD_PARTY_NOTICES.md')
  if (!notices.includes(pinned)) {
    failures.push(`THIRD_PARTY_NOTICES.md: 未写出运行时版本 ${pinned}，与实际分发不一致`)
  }
  const license = await read('LICENSE')
  if (!/Copyright \(c\) \d{4}/.test(license)) {
    failures.push('LICENSE: 缺少版权行，MIT 要求保留上游版权声明')
  }
}

async function guardBrandWording() {
  // 对外品牌面：不得出现第三方主体名
  const brandSurfaces = ['README.md', 'README.en.md', 'docs/plugins.md']
  for (const target of brandSurfaces) {
    let text
    try {
      text = await read(target)
    } catch {
      continue
    }
    for (const pattern of FOREIGN_ENTITIES) {
      if (pattern.test(text)) failures.push(`${target}: 出现第三方主体 ${pattern}`)
    }
  }
  // 品牌误写：所有对外文本
  for (const target of [...brandSurfaces, 'THIRD_PARTY_NOTICES.md', 'docs/release-runbook.md']) {
    let text
    try {
      text = await read(target)
    } catch {
      continue
    }
    for (const pattern of BRAND_TYPOS) {
      if (pattern.test(text)) failures.push(`${target}: 出现品牌误写 ${pattern}，应为「灵搭」`)
    }
  }
}

async function* walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue
      yield* walk(path)
    } else if (/\.(ts|tsx|mjs)\$/.test(entry.name)) {
      yield path
    }
  }
}

async function guardCodeHygiene() {
  const forbidden = [
    { pattern: /@ts-ignore|@ts-expect-error/, message: '类型错误不得用忽略指令绕过' },
    { pattern: /\bTODO\b|\bFIXME\b|\bXXX\b/, message: '禁止提交 TODO/FIXME/XXX' },
    { pattern: /console\.log\(/, message: '主进程与容器代码不得留 console.log' },
    { pattern: /eslint-disable/, message: '不得用 eslint-disable 关闭规则' }
  ]
  for await (const path of walk(join(projectRoot, 'src'))) {
    let text
    try {
      text = await readFile(path, 'utf8')
    } catch {
      continue
    }
    for (const rule of forbidden) {
      if (rule.pattern.test(text)) {
        failures.push(`${path.slice(projectRoot.length + 1)}: ${rule.message}`)
      }
    }
  }
}

await guardReleaseIdentity()
await guardNoticesVersion()
await guardBrandWording()
await guardCodeHygiene()

if (failures.length > 0) {
  console.error(`品牌与声明一致性检查失败（${failures.length} 项）：`)
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
console.log('品牌与声明一致性检查通过')
