import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const readmes = ['README.md', 'README.en.md']

const manifest = JSON.parse(readFileSync('package.json', 'utf8')) as { dependencies: Record<string, string> }
const requiredFacts = ['docs/development.md', 'docs/architecture.md']
const forbiddenBrands = ['dshdesktop.com', 'DataElement', 'dataelement']

describe('localized README parity', () => {
  it('documents the pinned Harness version in the linked development guide', () => {
    const guide = readFileSync('docs/development.md', 'utf8')
    expect(guide).toContain(`@deepseek-ai/dsh@${manifest.dependencies['@deepseek-ai/dsh']}`)
  })

  for (const path of readmes) {
    it(`${path} carries the current product facts`, () => {
      const content = readFileSync(path, 'utf8')

      for (const fact of requiredFacts) expect(content).toContain(fact)
      for (const brand of forbiddenBrands) expect(content).not.toContain(brand)
      expect(content).not.toContain('@deepseek-ai/dsh@0.1.1-rc.1')
    })
  }

  it('keeps every relative Markdown link resolvable', () => {
    const documents = [
      ...readmes,
      'docs/development.md',
      'docs/architecture.md',
      'docs/release-runbook.md',
      'docs/preset-packages.md',
      'docs/office-runtime.md'
    ]

    for (const path of documents) {
      if (!existsSync(path)) continue
      const content = readFileSync(path, 'utf8')
      const links = content.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)

      for (const match of links) {
        const target = match[1]
        if (!target) continue
        if (/^(?:https?:|mailto:)/.test(target)) continue
        const withoutAnchor = target.split('#', 1)[0]
        if (!withoutAnchor) continue
        expect(
          existsSync(resolve(dirname(path), decodeURIComponent(withoutAnchor))),
          `${path} links to missing ${target}`
        ).toBe(true)
      }
    }
  })

  it('does not publish internal working documents', () => {
    expect(existsSync('docs/preset-square-mvp.md')).toBe(false)
    expect(existsSync('docs/windows-profile-repair.md')).toBe(false)
  })
})
