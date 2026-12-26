import type { FlowStep } from './types'

export const writeFlow: FlowStep[] = [
  { id: 'endpoint', label: 'POST /orders', en: 'Endpoint', detail: '鉴权、绑定、把 HTTP 翻译成命令；不含业务判断。', color: '#ffb86b' },
  { id: 'command', label: 'PlaceOrderCommand', en: 'Command', detail: '不可变 record，携带幂等键与关联 ID。', color: '#a78bfa' },
  { id: 'pipeline', label: 'Middleware', en: 'Wolverine', detail: '可观测性 → 校验 → 事务，编译期织入调用链，与用例解耦。', color: '#7c5cff' },
  { id: 'handler', label: 'Handler', en: 'Use case', detail: '加载聚合、调用领域行为、提交工作单元。', color: '#d4ff6b' },
  { id: 'aggregate', label: 'Order.Place()', en: 'Aggregate', detail: '工厂方法校验行与金额不变式，创建 Draft 订单并登记 OrderPlaced。', color: '#d4ff6b' },
  { id: 'uow', label: 'SaveChanges', en: 'Unit of Work', detail: '聚合 + 领域事件 + Outbox 同一事务提交。', color: '#22d3ee' },
  { id: 'outbox', label: 'Outbox', en: 'Reliable publish', detail: '事务提交后由后台转发器投递，失败重试。', color: '#22d3ee' },
]

// What each side of the split is responsible for, shown on the opening cards.
export const writeConcerns: string[] = [
  '不变式、事务边界、幂等',
  '聚合根 + 领域事件 + Outbox',
  '写入量小，纵向扩展',
]

export const readConcerns: string[] = [
  '查询形状、延迟、分页',
  '反规范化的投影表，可冗余',
  '读取量大，横向扩展',
]
