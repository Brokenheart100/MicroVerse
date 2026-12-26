import type { Pitfall } from './types'

export const dddPitfalls: Pitfall[] = [
  {
    title: '聚合设计得太大',
    symptom: '一个 Order 聚合装下支付、库存、物流记录，加载一次要 JOIN 七张表。',
    fix: '聚合只保护真正需要强一致的不变式；其他上下文通过 ID 引用与事件协作。',
  },
  {
    title: '跨聚合事务',
    symptom: '在一个事务里同时更新 Order 与 Inventory，靠数据库锁保证一致。',
    fix: '一个事务只改一个聚合；跨聚合用 Saga / 补偿，接受最终一致。',
  },
  {
    title: '领域事件当集成事件',
    symptom: '把 OrderConfirmed 直接序列化发到 RabbitMQ，消费者依赖领域内部结构。',
    fix: '领域事件在进程内消费；跨边界时转换为 Contracts 中的集成事件。',
  },
  {
    title: '通用语言只写在文档里',
    symptom: '文档叫「订单」，代码叫 OrderEntity / OrderDO / Tb_Order。',
    fix: '类型、方法、事件、测试名统一使用业务术语；代码即语言。',
  },
  {
    title: '仓储返回 IQueryable',
    symptom: 'Application 层出现 Include、Where、AsNoTracking，查询逻辑泄漏到用例。',
    fix: '写侧仓储只暴露聚合级方法；读侧用专用查询对象或 Dapper。',
  },
  {
    title: '值对象退化成 DTO',
    symptom: 'Money 只有 get/set，校验散落在 Handler、SQL 和前端。',
    fix: '把校验与运算放进值对象，让非法状态无法被构造出来。',
  },
]
