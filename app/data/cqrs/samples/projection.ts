import type { CodeSample } from '../types'

export const projectionSample: CodeSample = {
  id: 'projection',
  label: '投影器',
  file: 'Ordering.Infrastructure / Projections / OrderProjection.cs',
  note: '消费者必须幂等：同一事件重复投递不应该产生副作用；用 Inbox 表去重。投影写入的 OrderRow 与查询侧 GetOrderHandler 读取的是同一张 ordering.order_details 表。',
  code: `namespace Nexus.Ordering.Infrastructure.Projections;

// 消费 Contracts 中的 OrderConfirmedIntegrationEvent / OrderPaidIntegrationEvent；
// 两者字段一致：EventId、OrderId、TotalAmount、Currency、OccurredAt。
internal sealed class OrderProjection(
    OrderingReadDbContext readDb,
    IInbox inbox)
    : IEventHandler<OrderConfirmedIntegrationEvent>,
      IEventHandler<OrderPaidIntegrationEvent>
{
    public async Task Handle(
        OrderConfirmedIntegrationEvent message,
        CancellationToken cancellationToken)
    {
        if (await inbox.SeenAsync(message.EventId, cancellationToken))
            return;

        // 正常路径由 OrderPlaced 投影先建行；缺失时兜底 upsert。
        var row = await readDb.OrderDetails.FindAsync([message.OrderId], cancellationToken)
                  ?? new OrderRow { Id = message.OrderId };

        row.Status = "Confirmed";
        row.TotalAmount = message.TotalAmount;
        row.Currency = message.Currency;
        row.ConfirmedAt = message.OccurredAt;

        readDb.OrderDetails.Update(row);
        inbox.Mark(message.EventId);
        await readDb.SaveChangesAsync(cancellationToken);
    }

    public async Task Handle(
        OrderPaidIntegrationEvent message,
        CancellationToken cancellationToken)
    {
        if (await inbox.SeenAsync(message.EventId, cancellationToken))
            return;

        await readDb.OrderDetails
            .Where(row => row.Id == message.OrderId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(row => row.Status, "Paid")
                .SetProperty(row => row.PaidAt, message.OccurredAt),
                cancellationToken);

        inbox.Mark(message.EventId);
        await readDb.SaveChangesAsync(cancellationToken);
    }
}

// ReadModels/OrderRow.cs — 映射到 ordering.order_details，与查询侧读取的列名一致。
internal sealed class OrderRow
{
    public Guid Id { get; set; }
    public string Status { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? ConfirmedAt { get; set; }
    public DateTimeOffset? PaidAt { get; set; }
}

// Nexus.Ordering.Contracts/IntegrationEvents/OrderPaidIntegrationEvent.cs
public sealed record OrderPaidIntegrationEvent(
    Guid EventId,
    Guid OrderId,
    decimal TotalAmount,
    string Currency,
    DateTimeOffset OccurredAt);`,
}
