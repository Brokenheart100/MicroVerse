import { en } from '~/i18n/content/en'

type Params = Record<string, string | number>

/** Resolve a Chinese source-text key against the English content catalog. */
function translate(source: string, params?: Params): string {
  let text = en[source] ?? source
  if (params) {
    text = text.replace(/\{(\w+)\}/g, (match, key: string) => (params[key] !== undefined ? String(params[key]) : match))
  }
  return text
}

function translateDeep(value: unknown): unknown {
  if (typeof value === 'string') return en[value] ?? value
  if (Array.isArray(value)) return value.map(translateDeep)
  if (value && typeof value === 'object') {
    const proto = Object.getPrototypeOf(value)
    if (proto === Object.prototype || proto === null) {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, translateDeep(item)]))
    }
  }
  return value
}

/**
 * Page copy lives with the data (Chinese source strings). For English, `tr()`
 * resolves UI literals and `localize()` deep-translates data exports through the
 * same catalog. Switching locale changes the URL prefix and remounts the tree,
 * so setup-time localization stays consistent between SSR and client.
 */
export function useContent() {
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

  const tr = (source: string, params?: Params): string => (isEn.value ? translate(source, params) : source)
  const localize = <T>(value: T): T => (isEn.value ? (translateDeep(value) as T) : value)

  return { locale, isEn, tr, localize }
}
