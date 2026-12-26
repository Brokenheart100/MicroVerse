import type { PipelineStage } from './types'

export const pipelineStages: PipelineStage[] = [
  { id: 'request', label: 'InvokeAsync', en: 'IMessageBus', detail: '端点把 PlaceOrderCommand 交给 Wolverine，不直接 new Handler。' },
  { id: 'logging', label: 'Activity', en: 'OpenTelemetry', detail: 'Wolverine 为每条消息创建 Activity，CorrelationId 自动传播。' },
  { id: 'validation', label: 'FluentValidation', en: 'middleware', detail: 'UseFluentValidation 自动发现 validator；失败在进入领域前短路。' },
  { id: 'transaction', label: 'UnitOfWorkMiddleware', en: 'BeforeAsync', detail: '按 ICommand 标记挂载，开启事务并传给后续中间件。' },
  { id: 'handler', label: 'PlaceOrderHandler.Handle', en: 'use case', detail: '按 Handle 约定发现；静态方法，无接口、无注册表。' },
  { id: 'aggregate', label: 'Order.Place()', en: 'domain', detail: '工厂方法校验不变式并登记 OrderPlaced。' },
  { id: 'commit', label: 'AfterAsync', en: 'commit', detail: 'SaveChanges + Commit；异常时 Finally 回滚，不留半成品。' },
  { id: 'response', label: '201 Created', en: 'contract', detail: '返回订单 ID 与 Location；Outbox 由转发器在提交后投递。' },
]
