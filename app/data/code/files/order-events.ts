import type { SourceFile } from '../types'

export const orderEventsSourceFile: SourceFile = {
  id: 'events',
  name: 'OrderEvents.cs',
  path: 'src/Services/Ordering/Nexus.Ordering.Domain/Orders/OrderEvents.cs',
  project: 'Nexus.Ordering.Domain',
  layer: 'domain',
  summary: '领域事件用不可变 record 表达“已经发生的事实”。命名用过去式，携带接收方需要的最小信息；跨边界前由 Handler 转成集成事件。',
  tags: ['domain events', 'immutable'],
  code: `namespace Nexus.Ordering.Domain.Orders;

public sealed record OrderPlaced(
    OrderId OrderId,
    CustomerId CustomerId,
    Money Total,
    DateTimeOffset OccurredAt) : IDomainEvent;

public sealed record OrderConfirmed(
    OrderId OrderId,
    Money Total,
    DateTimeOffset OccurredAt) : IDomainEvent;

public sealed record OrderPaid(
    OrderId OrderId,
    Money Total,
    DateTimeOffset OccurredAt) : IDomainEvent;

public sealed record OrderShipped(
    OrderId OrderId,
    DateTimeOffset OccurredAt) : IDomainEvent;

public sealed record OrderCompleted(
    OrderId OrderId,
    DateTimeOffset OccurredAt) : IDomainEvent;

public sealed record OrderCancelled(
    OrderId OrderId,
    string Reason,
    DateTimeOffset OccurredAt) : IDomainEvent;

public sealed record OrderLineAdded(
    OrderId OrderId,
    OrderLineId OrderLineId,
    ProductId ProductId,
    int Quantity) : IDomainEvent;

public sealed record OrderLineQuantityChanged(
    OrderId OrderId,
    OrderLineId OrderLineId,
    int Quantity) : IDomainEvent;`,
}
