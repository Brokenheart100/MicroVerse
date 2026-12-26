import type { Rejected } from './types'

export const rejected: Rejected[] = [
  {
    name: '通用 Repository<T>',
    reason: '把聚合退化成一个可查询的表，边界与不变式都消失；还会漏出 IQueryable。',
    instead: '每个聚合一个仓储接口，只暴露 Add / Get / Remove。',
  },
  {
    name: 'AutoMapper 自动映射',
    reason: '运行时映射难调试，容易隐藏 N+1；领域对象与 DTO 的差异被悄悄抹平。',
    instead: '手写映射方法，类型系统会逼你面对每一个字段。',
  },
  {
    name: '用进程内通知发领域事件',
    reason: '通知在事务提交前触发；处理器失败会回滚业务，或产生幽灵消息。',
    instead: '聚合登记领域事件，SaveChanges 时写 Outbox，提交后由转发器发布。',
  },
  {
    name: '一上来就 Event Sourcing',
    reason: '事件版本、快照、重放、GDPR 删除都变复杂；多数团队不需要完整审计链。',
    instead: '状态存储 + 领域事件 + Outbox；确有审计需求再引入事件存储。',
  },
  {
    name: '每个实体一个微服务',
    reason: '把数据库外键拆成网络调用，分布式事务与联表查询随之爆炸。',
    instead: '按限界上下文拆分；一个上下文一个服务、一个 schema。',
  },
]
