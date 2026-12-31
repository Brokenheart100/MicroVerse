import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const root = new URL('../../', import.meta.url)
const read = (file: string) => readFileSync(new URL(file, root))
const text = (file: string) => read(file).toString('utf8')

/** Read width/height from a PNG's IHDR chunk without any image dependency. */
function pngSize(file: string): [number, number] {
  const buf = read(file)
  expect(buf.subarray(0, 8).toString('hex'), file).toBe('89504e470d0a1a0a')
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)]
}

describe('brand icon assets', () => {
  it('ships valid standalone SVG marks without Vue wrappers', () => {
    for (const file of ['public/favicon.svg', 'public/favicon-light.svg', 'public/icons/nexus-mark.svg']) {
      const svg = text(file)
      expect(svg.trimStart(), file).toMatch(/^<svg\b/)
      expect(svg, file).not.toMatch(/<template>/)
      expect(svg, file).toContain('d="M19 45V19l26 26V19"')
      expect(svg, file).toContain('viewBox="0 0 64 64"')
    }
    // The primary favicon adapts to the OS color scheme; an explicit light
    // variant is linked through a media query as a fallback for older engines.
    expect(text('public/favicon.svg')).toContain('@media (prefers-color-scheme: light)')
    expect(text('public/favicon-light.svg')).not.toContain('@media')
  })

  it('ships a multi-resolution ICO and exact-size PNG assets', () => {
    const ico = read('public/favicon.ico')
    expect(ico.readUInt16LE(0)).toBe(0)
    expect(ico.readUInt16LE(2)).toBe(1)
    expect(ico.readUInt16LE(4)).toBeGreaterThanOrEqual(3)
    const sizes: number[] = []
    for (let i = 0; i < ico.readUInt16LE(4); i++) {
      sizes.push(ico[6 + i * 16] || 256)
    }
    expect(sizes).toEqual([16, 32, 48])

    expect(pngSize('public/apple-touch-icon.png')).toEqual([180, 180])
    expect(pngSize('public/icons/icon-192.png')).toEqual([192, 192])
    expect(pngSize('public/icons/icon-512.png')).toEqual([512, 512])
    expect(pngSize('public/icons/icon-maskable-512.png')).toEqual([512, 512])
  })

  it('declares a web app manifest whose icon targets all exist', () => {
    const manifest = JSON.parse(text('public/site.webmanifest'))
    expect(manifest.short_name).toBe('NEXUS')
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('.')
    expect(manifest.icons).toHaveLength(3)
    for (const icon of manifest.icons) {
      expect(icon.type).toBe('image/png')
      const file = `public/${icon.src}`
      const [w, h] = pngSize(file)
      expect(`${w}x${h}`, file).toBe(icon.sizes)
      expect(['any', 'maskable']).toContain(icon.purpose)
    }
    expect(manifest.icons.some((icon: { purpose: string }) => icon.purpose === 'maskable')).toBe(true)
  })

  it('wires icon resources and both theme colors into the Nuxt head', () => {
    const config = text('nuxt.config.ts')
    for (const asset of [
      'favicon.ico',
      'favicon.svg',
      'favicon-light.svg',
      'apple-touch-icon.png',
      'site.webmanifest',
    ]) {
      expect(config, asset).toContain(`\${baseURL}${asset}`)
    }
    expect(config).toContain("'(prefers-color-scheme: dark)'")
    expect(config).toContain("'(prefers-color-scheme: light)'")
    expect(config).toContain("content: '#05060b'")
    expect(config).toContain("content: '#f6f4ee'")
  })

  it('keeps the in-page logo mark theme-aware through CSS tokens', () => {
    const logo = text('app/components/AppLogo.vue')
    expect(logo).toContain('fill="var(--color-ink)"')
    expect(logo).toContain('stop-color="var(--color-ion)"')
    expect(logo).toContain('stop-color="var(--color-aqua)"')
    expect(logo).not.toMatch(/#0B0D17|#7C5CFF|#22D3EE/)
  })
})
