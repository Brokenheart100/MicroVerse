import type { Tactic } from './types'

export const tactics: Tactic[] = [
  {
    name: '实体',
    en: 'Entity',
    when: '有身份、生命周期会变化，且身份比属性更重要。',
    smell: '用 record 表达会变化的业务对象，或把所有对象都做成实体。',
    icon: 'box',
    color: 'var(--nx-violet)',
  },
  {
    name: '值对象',
    en: 'Value Object',
    when: '由属性定义、不可变、可以整体替换，如 Money、Address、DateRange。',
    smell: '原始类型泛滥（string currency、decimal amount），校验散落各处。',
    icon: 'tag',
    color: 'var(--nx-cyan)',
  },
  {
    name: '聚合',
    en: 'Aggregate',
    when: '需要强一致性的一组对象，作为事务与并发的边界。',
    smell: '聚合过大、跨聚合共享引用、直接修改子实体集合。',
    icon: 'shield',
    color: 'var(--nx-lime)',
  },
  {
    name: '领域事件',
    en: 'Domain Event',
    when: '发生了业务上重要的事实，其他部分需要响应但不需要强一致。',
    smell: '用事件替代方法调用，或在事件处理器里写核心规则。',
    icon: 'radio',
    color: 'var(--nx-amber)',
  },
  {
    name: '仓储',
    en: 'Repository',
    when: '需要以聚合为单位持久化与检索，屏蔽存储细节。',
    smell: '返回 IQueryable、为每张表建仓储、仓储里写业务查询。',
    icon: 'database',
    color: 'var(--nx-rose)',
  },
  {
    name: '领域服务',
    en: 'Domain Service',
    when: '一个操作跨多个聚合，但不属于其中任何一个。',
    smell: '把本属于聚合的逻辑搬进 Service，导致贫血模型。',
    icon: 'compass',
    color: 'var(--nx-lavender)',
  },
]
