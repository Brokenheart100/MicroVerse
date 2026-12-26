import type { LanguageRow } from './types'

export const ubiquitousLanguage: LanguageRow[] = [
  {
    term: '订单',
    en: 'Order',
    meaning: '一次购买意图的聚合根，拥有行、状态与金额。',
    code: 'Order (AggregateRoot<OrderId>)',
    trap: '不要把它当 ORM 实体：Order 的行为方法才是入口。',
  },
  {
    term: '订单行',
    en: 'OrderLine',
    meaning: '订单内的一个商品快照：SKU、单价、数量。',
    code: 'OrderLine (Entity<OrderLineId>)',
    trap: '价格必须快照，不能在下单后跟随 Catalog 变化。',
  },
  {
    term: '金额',
    en: 'Money',
    meaning: '数值 + 币种的不可变值对象，自带运算与校验。',
    code: 'readonly record struct Money',
    trap: '绝不用 decimal 裸奔，也不允许跨币种相加。',
  },
  {
    term: '确认',
    en: 'Confirm',
    meaning: '把草稿订单锁定为可支付状态，并发布 OrderConfirmed。',
    code: 'Result Confirm(IClock clock)',
    trap: '确认不是 set Status：必须检查行数与状态。',
  },
  {
    term: '预留',
    en: 'Reservation',
    meaning: 'Inventory 上下文中对某个 SKU 数量的临时占用。',
    code: 'Reservation (Inventory aggregate)',
    trap: '订单不拥有库存记录，只持有 ReservationId。',
  },
  {
    term: '支付意图',
    en: 'PaymentIntent',
    meaning: '一次待完成的收款，不等同于订单或交易流水。',
    code: 'PaymentIntent (Payment aggregate)',
    trap: '不要把 Order 状态与支付渠道状态混为一谈。',
  },
  {
    term: '领域事件',
    en: 'Domain Event',
    meaning: '聚合内部「已经发生」的事实，过去式命名。',
    code: 'OrderConfirmed : IDomainEvent',
    trap: '领域事件不是集成事件，不能直接跨进程发送。',
  },
  {
    term: '集成事件',
    en: 'Integration Event',
    meaning: '跨边界发布的稳定契约，放在 Contracts 项目。',
    code: 'OrderConfirmedV1 (Contracts)',
    trap: '字段只做加法；破坏性变更必须发新版本。',
  },
]
