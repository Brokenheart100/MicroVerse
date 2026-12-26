import type { AntiPattern } from './types'

export const antiPatterns: AntiPattern[] = [
  {
    title: '贫血模型 + 事务脚本',
    symptom: '实体只有 get/set，业务规则散落在 Handler 与 SQL 里，同一规则出现三份。',
    fix: '把规则收进聚合行为方法，Handler 只做加载、调用、提交。',
  },
  {
    title: '仓储泄漏 IQueryable',
    symptom: 'IOrderRepository 返回 IQueryable，Application 里出现 Include / Where / SQL 片段。',
    fix: '写侧仓储只暴露聚合级方法；读侧使用专用查询对象（Dapper）。',
  },
  {
    title: '领域层被 ORM 绑架',
    symptom: 'Order.cs 上出现 [Table]、[Column]、[Key]，领域程序集引用 EF Core。',
    fix: 'Fluent API 配置放 Infrastructure；领域类型保持 POCO。',
  },
  {
    title: '事务里直接 Publish',
    symptom: '数据库提交失败但消息已经发出，或提交成功消息丢失。',
    fix: 'Outbox：同一事务写消息表，后台分发器负责投递。',
  },
  {
    title: '跨服务共享数据库',
    symptom: '两个服务读写同一张表，靠“约定”避免冲突。',
    fix: 'schema per service；需要数据时用事件投影或 API 组合。',
  },
  {
    title: '分布式单体',
    symptom: '一次下单同步调用库存、支付、物流，任一超时全链路失败。',
    fix: '命令异步化 + Saga 编排 + 超时/熔断/补偿。',
  },
]
