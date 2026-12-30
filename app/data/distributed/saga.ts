import type { SagaNote, SagaStep } from './types'

export const sagaSteps: SagaStep[] = [
  {
    id: 'reserve',
    service: 'Inventory',
    action: 'ReserveStock',
    forward: '预留 3 件，写入 reservation（TTL 15 分钟）',
    compensation: 'ReleaseStock — 释放预留，幂等键 = OrderId',
    color: 'var(--nx-blue)',
  },
  {
    id: 'authorize',
    service: 'Payment',
    action: 'AuthorizePayment',
    forward: '授权 ¥1,284.00，记录 payment_intent',
    compensation: 'VoidAuthorization — 撤销授权，不产生账单',
    color: 'var(--nx-rose)',
  },
  {
    id: 'confirm',
    service: 'Ordering',
    action: 'ConfirmOrder',
    forward: '订单状态 Confirmed，登记 OrderConfirmed',
    compensation: 'CancelOrder — 状态 Cancelled，登记 OrderCancelled',
    color: 'var(--nx-lime)',
  },
  {
    id: 'ship',
    service: 'Shipping',
    action: 'CreateShipment',
    forward: '创建运单并分配承运商',
    compensation: 'CancelShipment — 未揽收则作废运单',
    color: 'var(--nx-lavender)',
  },
  {
    id: 'notify',
    service: 'Notification',
    action: 'SendConfirmation',
    forward: '发送确认邮件与站内信',
    compensation: '无需补偿 — 尽力而为，失败进死信队列',
    color: 'var(--nx-fuchsia)',
  },
]

// 4.2 编排 Saga 时最容易忽略的四件事。
export const sagaNotes: SagaNote[] = [
  {
    title: '编排 vs 协同',
    detail: '订单履约使用 MassTransit 状态机编排；简单流程可用事件协同，但必须能回答“现在到哪一步”。',
  },
  {
    title: '补偿必须幂等',
    detail: '补偿也会超时、重试、重复投递。ReleaseStock(OrderId) 执行两次与一次结果相同。',
  },
  {
    title: '语义锁',
    detail: 'Saga 以 SagaId 作为语义锁：确认前的订单保持 Draft，拒绝并发修改；状态机持久化在 ordering.saga_state。',
  },
  {
    title: '超时即补偿',
    detail: '库存预留带 15 分钟 TTL；即使 Saga 进程崩溃，过期预留也会被自动释放。',
  },
]
