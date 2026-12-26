import type { AggregatePart } from './types'
import { orderCode } from './samples/order'
import { orderLineCode } from './samples/orderLine'
import { moneyCode } from './samples/money'
import { orderEventsCode } from './samples/orderConfirmed'
import { orderConfigurationCode } from './samples/orderConfiguration'

export const aggregateParts: AggregatePart[] = [
  {
    id: 'order',
    name: 'Order',
    en: 'Aggregate Root',
    kind: '聚合根',
    file: 'Ordering.Domain / Orders / Order.cs',
    code: orderCode,
    points: [
      '所有属性 private set，外部只能通过行为方法修改状态。',
      '集合以 IReadOnlyList 暴露，禁止外部直接 Add / Remove。',
      'Place 与 AddLine / ChangeQuantity / Confirm 统一返回 Result，失败用 OrderErrors 表达。',
      '状态只能单向推进：Draft → Confirmed → Paid → Shipped → Completed。',
      '领域事件在状态改变之后登记，由工作单元统一派发。',
    ],
  },
  {
    id: 'line',
    name: 'OrderLine',
    en: 'Entity',
    kind: '聚合内实体',
    file: 'Ordering.Domain / Orders / OrderLine.cs',
    code: orderLineCode,
    points: [
      '构造函数为 private：只有聚合根能在同一程序集内创建行。',
      'Create 校验数量 1–99 并返回 Result，非法数量映射为 OrderErrors.InvalidQuantity。',
      '没有公开的 setter，数量变化必须经过 ChangeQuantity。',
      '行不持有对 Order 的引用，导航方向由聚合根单向控制。',
    ],
  },
  {
    id: 'money',
    name: 'Money',
    en: 'Value Object',
    kind: '值对象',
    file: 'Ordering.Domain / Shared / Money.cs',
    code: moneyCode,
    points: [
      'readonly record struct：不可变、值语义、无堆分配。',
      '构造函数私有，只能通过 Of / Cny / Zero 创建，校验无法被绕过。',
      '跨币种相加直接抛领域异常，而不是默默算错。',
      '金额统一保留两位小数，避免浮点与精度漂移。',
    ],
  },
  {
    id: 'event',
    name: 'OrderEvents',
    en: 'Domain Events',
    kind: '领域事件',
    file: 'Ordering.Domain / Orders / OrderEvents.cs',
    code: orderEventsCode,
    points: [
      '过去式命名：OrderPlaced / OrderConfirmed / OrderPaid / OrderShipped / OrderCancelled 描述已经发生的事实。',
      '只包含接收方真正需要的字段，不暴露聚合内部结构。',
      '领域事件在进程内派发；跨边界前由 Handler 转换为集成事件写入 Outbox。',
    ],
  },
  {
    id: 'mapping',
    name: 'OrderConfiguration',
    en: 'Persistence Mapping',
    kind: 'EF Core 映射',
    file: 'Ordering.Infrastructure / Persistence / OrderConfiguration.cs',
    code: orderConfigurationCode,
    points: [
      '映射属于基础设施：领域程序集里没有 [Table] / [Column]。',
      'owned type 把金额与地址摊平到 orders 表；订单行用 OwnsMany 落到 order_lines。',
      '状态以字符串存储，可读性与迁移安全性优先于几个字节。',
      'row_version 提供乐观并发，冲突时由工作单元重试或报错。',
    ],
  },
]
