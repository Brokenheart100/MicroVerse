import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { siteNav } from '../../app/data/nav'

const readLocale = (file: string) => JSON.parse(readFileSync(new URL(`../../i18n/locales/${file}`, import.meta.url), 'utf8'))
const zhCN = readLocale('zh-CN.json')
const en = readLocale('en.json')

describe('i18n locale coverage', () => {
  it('translates every chapter in siteNav from the single locale source', () => {
    for (const [code, locale] of Object.entries({ zhCN, en })) {
      expect(Object.keys(locale.nav).sort(), code).toEqual(siteNav.map((item) => item.key).sort())
      for (const item of siteNav) {
        const entry = locale.nav[item.key]
        expect(entry, `missing ${code} nav.${item.key}`).toBeTruthy()
        expect(entry.label, `missing ${code} nav.${item.key}.label`).toBeTruthy()
        expect(entry.en, `missing ${code} nav.${item.key}.en`).toBeTruthy()
        expect(item.to, code).toMatch(/^\/[a-z]+$/)
        expect(item.index, code).toMatch(/^0[1-8]$/)
      }
    }
  })

  it('keeps both locale files on the same chrome and footer shape', () => {
    expect(Object.keys(en.chrome).sort()).toEqual(Object.keys(zhCN.chrome).sort())
    expect(Object.keys(en.footer).sort()).toEqual(Object.keys(zhCN.footer).sort())
    expect(Object.keys(en.footer.links).sort()).toEqual(Object.keys(zhCN.footer.links).sort())
    expect(Object.keys(en.footer.tagline).sort()).toEqual(Object.keys(zhCN.footer.tagline).sort())
    const required = [
      'skipToMain', 'mainNav', 'mobileNav', 'logoAria', 'browseCode', 'browseCodeFull',
      'openMenu', 'closeMenu', 'slideoverTitle', 'slideoverDescription', 'prevChapter', 'nextChapter',
      'copyCode', 'copied', 'copyTooltip', 'copiedTooltip', 'copiedTitle', 'prevFile', 'nextFile',
      'returnToSystem', 'backHome', 'backPrev', 'exceptionDetail', 'dependencyChain', 'chooseEntry',
      'lightMode', 'darkMode', 'switchToLight', 'switchToDark', 'switchLanguage', 'languageShort', 'languageChinese', 'themeGroup',
    ]
    for (const locale of [zhCN, en]) {
      for (const key of required) expect(locale.chrome[key], 'missing chrome.' + key).toBeTruthy()
      for (const key of ['chapters', 'extended', 'copyright', 'top']) {
        expect(locale.footer[key], 'missing footer.' + key).toBeTruthy()
      }
      expect(locale.footer.links.microservices).toBeTruthy()
    }
  })

  it('does not leave Chinese chrome copy in the English locale', () => {
    const walk = (value: unknown): string[] => {
      if (typeof value === 'string') return /[\u4e00-\u9fff]/.test(value) ? [value] : []
      if (value && typeof value === 'object') return Object.values(value).flatMap(walk)
      return []
    }
    // The language switch intentionally names its target in the target language.
    const { languageChinese: _languageChinese, ...chromeCopy } = en.chrome
    expect(walk(chromeCopy)).toEqual([])
    expect(walk(en.footer)).toEqual([])
  })
})
