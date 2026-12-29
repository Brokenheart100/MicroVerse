import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { siteNav } from '../../app/data/nav'

const zhCN = JSON.parse(readFileSync(new URL('../../i18n/locales/zh-CN.json', import.meta.url), 'utf8'))

describe('i18n locale coverage', () => {
  it('translates every chapter in siteNav from the single locale source', () => {
    expect(Object.keys(zhCN.nav).sort()).toEqual(siteNav.map((item) => item.key).sort())
    for (const item of siteNav) {
      const entry = zhCN.nav[item.key]
      expect(entry, 'missing nav.' + item.key).toBeTruthy()
      expect(entry.label, 'missing nav.' + item.key + '.label').toBeTruthy()
      expect(entry.en, 'missing nav.' + item.key + '.en').toBeTruthy()
      expect(item.to).toMatch(/^\/[a-z]+$/)
      expect(item.index).toMatch(/^0[1-7]$/)
    }
  })

  it('provides the shared chrome keys used by the shell', () => {
    const required = [
      'skipToMain', 'mainNav', 'mobileNav', 'logoAria', 'browseCode', 'browseCodeFull',
      'openMenu', 'closeMenu', 'slideoverTitle', 'slideoverDescription', 'prevChapter', 'nextChapter',
      'copyCode', 'copied', 'copyTooltip', 'copiedTooltip', 'copiedTitle', 'prevFile', 'nextFile',
      'returnToSystem', 'backHome', 'backPrev', 'exceptionDetail', 'dependencyChain', 'chooseEntry',
    ]
    for (const key of required) expect(zhCN.chrome[key], 'missing chrome.' + key).toBeTruthy()
    for (const key of ['chapters', 'extended', 'copyright', 'top']) {
      expect(zhCN.footer[key], 'missing footer.' + key).toBeTruthy()
    }
    expect(zhCN.footer.links.microservices).toBeTruthy()
  })
})
