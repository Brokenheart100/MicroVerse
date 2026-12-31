export type NavKey = 'architecture' | 'ddd' | 'cqrs' | 'distributed' | 'stack' | 'code' | 'testing' | 'solid' | 'roadmap'

export interface NavItem {
  key: NavKey
  to: string
  index: string
}

export interface ResolvedNavItem extends NavItem {
  label: string
  en: string
}

/**
 * Route table for the nine chapters. Labels live only in i18n/locales/*.json
 * and are resolved through useSiteNav(); adding a route without its nav keys
 * fails tests/unit/i18n.spec.ts.
 */
export const siteNav: NavItem[] = [
  { key: 'architecture', to: '/architecture', index: '01' },
  { key: 'ddd', to: '/ddd', index: '02' },
  { key: 'cqrs', to: '/cqrs', index: '03' },
  { key: 'distributed', to: '/distributed', index: '04' },
  { key: 'stack', to: '/stack', index: '05' },
  { key: 'code', to: '/code', index: '06' },
  { key: 'testing', to: '/testing', index: '07' },
  { key: 'solid', to: '/solid', index: '08' },
  { key: 'roadmap', to: '/roadmap', index: '09' },
]
