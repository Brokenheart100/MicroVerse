export interface NavItem {
  label: string
  en: string
  to: string
  index: string
}

export const siteNav: NavItem[] = [
  { label: '架构', en: 'Architecture', to: '/architecture', index: '01' },
  { label: '领域', en: 'Domain', to: '/ddd', index: '02' },
  { label: 'CQRS', en: 'CQRS', to: '/cqrs', index: '03' },
  { label: '分布式', en: 'Distributed', to: '/distributed', index: '04' },
  { label: '技术栈', en: 'Stack', to: '/stack', index: '05' },
  { label: '代码', en: 'Code', to: '/code', index: '06' },
]
