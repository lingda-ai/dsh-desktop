import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { searchFiles } from '../lib/search.mjs'

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'lingwu-search-'))
  mkdirSync(join(root, 'src'))
  writeFileSync(join(root, 'src', 'a.ts'), 'const ledger = 1\nconst other = 2\n')
  writeFileSync(join(root, 'src', 'b.md'), '# Ledger 文档\n')
  mkdirSync(join(root, 'node_modules'))
  writeFileSync(join(root, 'node_modules', 'c.js'), 'ledger should be skipped\n')
  return root
}

test('L1-SEARCH-01 命中文件与行号正确，且跳过 node_modules', () => {
  const root = fixture()
  const hits = searchFiles({ root, pattern: 'ledger', caseSensitive: false })
  assert.equal(hits.length, 2)
  assert.deepEqual(hits.map((hit) => hit.path).sort(), ['src/a.ts', 'src/b.md'])
  assert.equal(hits.find((hit) => hit.path === 'src/a.ts').line, 1)
})

test('L1-SEARCH-02 大小写敏感开关生效', () => {
  const root = fixture()
  assert.equal(searchFiles({ root, pattern: 'ledger', caseSensitive: true }).length, 1)
})

test('L1-SEARCH-03 结果上限被遵守', () => {
  const root = fixture()
  const hits = searchFiles({ root, pattern: 'e', maxResults: 1 })
  assert.equal(hits.length, 1)
})

test('L1-SEARCH-04 缺参数直接报错', () => {
  assert.throws(() => searchFiles({ pattern: 'x' }), /root is required/)
  assert.throws(() => searchFiles({ root: '/tmp' }), /pattern is required/)
})
