import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const appRoot = fileURLToPath(new URL('../../app', import.meta.url))

function walk(dir: string, extension: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    return entry.isDirectory() ? walk(full, extension) : entry.name.endsWith(extension) ? [full] : []
  })
}

const vueFiles = [...walk(join(appRoot, 'components'), '.vue'), ...walk(join(appRoot, 'pages'), '.vue'), join(appRoot, 'error.vue'), join(appRoot, 'app.vue')]

/** Remove comments and `tr(...)` arguments: everything else must be free of visible Chinese. */
function stripTranslated(source: string): string {
  return source
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1')
    .replace(/\btr\(\s*(['"])(?:\\.|(?!\1)[\s\S])*?\1(?:\s*,\s*\{[\s\S]*?\})?\s*\)/g, 'tr()')
    .replace(/\b(?:t|\$t)\(\s*(['"])(?:\\.|(?!\1)[\s\S])*?\1\s*\)/g, 't()')
}

describe('bilingual UI coverage', () => {
  it('keeps every visible Chinese literal inside tr() in components and pages', () => {
    const offenders: { file: string; text: string }[] = []
    for (const file of vueFiles) {
      const stripped = stripTranslated(readFileSync(file, 'utf8'))
      for (const match of stripped.matchAll(/[^\n]*[\u4e00-\u9fff][^\n]*/g)) {
        const text = match[0].trim()
        if (text.startsWith('*') || text.startsWith('//')) continue
        offenders.push({ file: file.replace(appRoot, 'app').replace(/\\/g, '/'), text: text.slice(0, 120) })
      }
    }
    expect(offenders).toEqual([])
  })
})
