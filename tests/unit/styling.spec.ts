import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = fileURLToPath(new URL('../../', import.meta.url))
const appRoot = join(root, 'app')

function walk(dir: string, extension: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    return entry.isDirectory() ? walk(full, extension) : entry.name.endsWith(extension) ? [full] : []
  })
}

const vueFiles = walk(appRoot, '.vue')
const mainCss = readFileSync(join(appRoot, 'assets/css/main.css'), 'utf8')
const mainLines = mainCss.trimEnd().split('\n').length
const themeAnimations = new Map(
  [...mainCss.matchAll(/--animate-([a-z][a-z0-9-]*):\s*([^;]+);/g)].map((match) => [match[1]!, match[2]!]),
)
const keyframes = [...mainCss.matchAll(/@keyframes\s+([a-z][a-z0-9-]*)/g)].map((match) => match[1]!)
const usedAnimations = new Set(
  [join(root, 'nuxt.config.ts'), ...vueFiles].flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(/\banimate-([a-z][a-z0-9-]*)/g)].map((match) => match[1]!),
  ),
)
const builtinAnimations = new Set(['none', 'spin', 'ping', 'pulse', 'bounce'])

describe('Tailwind-first styling', () => {
  it('keeps every component style in template utilities (zero SFC <style> blocks)', () => {
    expect(vueFiles.length).toBeGreaterThan(30)
    for (const file of vueFiles) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/<style(?:\s|>)/)
    }
  })

  it('keeps main.css a slim theme sheet (tokens, keyframes, Nuxt UI vars, base, 4 utilities)', () => {
    // Budget guard: light/dark tokens live here; component styling stays in utilities.
    expect(mainLines, 'Move new styling to template utilities instead of growing main.css').toBeLessThanOrEqual(230)
    expect([...mainCss.matchAll(/^@utility ([a-z-]+)/gm)].map((match) => match[1])).toEqual([
      'shell',
      'section-pad',
      'kicker',
      'link-underline',
    ])
    // Scrollbars use the standard scrollbar-width / scrollbar-color properties.
    expect(mainCss).not.toMatch(/::-webkit-scrollbar/)
    // Theme contract: both palettes must define the flipped ink alias and surface tokens.
    expect(mainCss).toMatch(/@theme \{[\s\S]*--color-white: #111827;/)
    expect(mainCss).toMatch(/\.dark \{[\s\S]*--color-white: #ffffff;/)
    expect(mainCss).toContain('--nx-violet')
    expect(mainCss).toContain('--color-on-accent')
  })

  it('registers no dead animations and defines every custom one used in templates', () => {
    for (const [name, value] of themeAnimations) {
      expect(usedAnimations.has(name), `--animate-${name} is never used`).toBe(true)
      expect(
        keyframes.some((keyframe) => new RegExp(`^${keyframe}\\b`).test(value)),
        `--animate-${name} references a missing keyframe`,
      ).toBe(true)
    }
    for (const keyframe of keyframes) {
      expect(
        [...themeAnimations.values()].some((value) => new RegExp(`^${keyframe}\\b`).test(value)),
        `@keyframes ${keyframe} is orphaned`,
      ).toBe(true)
    }
    for (const name of usedAnimations) {
      if (!builtinAnimations.has(name)) {
        expect(themeAnimations.has(name), `animate-${name} has no definition`).toBe(true)
      }
    }
  })
})
