import type { CategoryMeta } from './types'

export const categories: CategoryMeta[] = [
  { id: 'runtime', label: '运行时', en: 'Runtime', color: '#a78bfa' },
  { id: 'api', label: '接口与管道', en: 'API', color: '#ffb86b' },
  { id: 'data', label: '数据访问', en: 'Data', color: '#22d3ee' },
  { id: 'messaging', label: '消息与一致性', en: 'Messaging', color: '#8ab4ff' },
  { id: 'observability', label: '可观测性', en: 'Observability', color: '#f0abfc' },
  { id: 'testing', label: '测试', en: 'Testing', color: '#ff7a9c' },
  { id: 'devops', label: '交付', en: 'Delivery', color: '#c4b5fd' },
  { id: 'security', label: '安全', en: 'Security', color: '#fbbf24' },
]
