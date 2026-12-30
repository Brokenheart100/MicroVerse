import type { AggregateInvariant, OrderState, OrderTransition } from './types'

export const orderStates: OrderState[] = [
  { id: 'draft', label: '草稿', en: 'Draft', guard: '可增删行，尚未锁定价格。', color: 'var(--nx-slate)' },
  { id: 'confirmed', label: '已确认', en: 'Confirmed', guard: '至少一行；库存预留成功；价格快照已锁定。', color: 'var(--nx-lime)' },
  { id: 'paid', label: '已支付', en: 'Paid', guard: '支付意图已捕获；支付事件幂等处理。', color: 'var(--nx-cyan)' },
  { id: 'shipped', label: '已发货', en: 'Shipped', guard: '运单已创建并交给承运商。', color: 'var(--nx-blue)' },
  { id: 'completed', label: '已完成', en: 'Completed', guard: '签收确认，订单进入只读终态。', color: 'var(--nx-violet)' },
]

export const orderTransitions: OrderTransition[] = [
  { from: 'draft', to: 'confirmed', event: 'Confirm', type: 'forward' },
  { from: 'confirmed', to: 'paid', event: 'PaymentCaptured', type: 'forward' },
  { from: 'paid', to: 'shipped', event: 'ShipmentDispatched', type: 'forward' },
  { from: 'shipped', to: 'completed', event: 'Delivered', type: 'forward' },
  { from: 'draft', to: 'cancelled', event: 'Cancel', type: 'cancel' },
  { from: 'confirmed', to: 'cancelled', event: 'Cancel / StockRejected', type: 'cancel' },
  { from: 'paid', to: 'cancelled', event: 'RefundIssued', type: 'cancel' },
]

export const aggregateInvariants: AggregateInvariant[] = [
  { title: '至少一行', detail: '空订单无法确认，也无法计算金额。' },
  { title: '状态单向', detail: 'Draft → Confirmed → Paid → Shipped → Completed，不可回退。' },
  { title: '金额快照', detail: '单价来自下单瞬间，Catalog 改价不影响历史订单。' },
]
