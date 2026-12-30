import type { CategoryMeta } from './types'

export const categories: CategoryMeta[] = [
  { id: 'runtime', label: '运行时', en: 'Runtime', color: 'var(--nx-violet)' },
  { id: 'api', label: '接口与管道', en: 'API', color: 'var(--nx-amber)' },
  { id: 'data', label: '数据访问', en: 'Data', color: 'var(--nx-cyan)' },
  { id: 'messaging', label: '消息与一致性', en: 'Messaging', color: 'var(--nx-blue)' },
  { id: 'observability', label: '可观测性', en: 'Observability', color: 'var(--nx-fuchsia)' },
  { id: 'testing', label: '测试', en: 'Testing', color: 'var(--nx-rose)' },
  { id: 'devops', label: '交付', en: 'Delivery', color: 'var(--nx-lavender)' },
  { id: 'security', label: '安全', en: 'Security', color: 'var(--nx-yellow)' },
]
