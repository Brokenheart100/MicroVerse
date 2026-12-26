import type { SourceFile } from '../types'

export const orderSourceFile: SourceFile = {
  id: 'order',
  name: 'Order.cs',
  path: 'src/Services/Ordering/Nexus.Ordering.Domain/Orders/Order.cs',
  project: 'Nexus.Ordering.Domain',
  layer: 'domain',
  summary: '订单聚合根。状态机 Draft → Confirmed → Paid → Shipped → Completed；行为方法统一返回 Result 与 OrderErrors；状态变更登记领域事件，由工作单元在提交前派发。',
  tags: ['aggregate root', 'invariants', 'domain events'],
  code: `namespace Nexus.Ordering.Domain.Orders;

public sealed class Order : AggregateRoot<OrderId>
{
    private readonly List<OrderLine> _lines = [];

    private Order()
    {
        // EF Core materialization only.
    }

    private Order(
        OrderId id,
        CustomerId customerId,
        Address shippingAddress,
        DateTimeOffset createdAt)
        : base(id)
    {
        CustomerId = customerId;
        ShippingAddress = shippingAddress;
        Status = OrderStatus.Draft;
        CreatedAt = createdAt;
    }

    public CustomerId CustomerId { get; private set; } = null!;
    public Address ShippingAddress { get; private set; } = null!;
    public OrderStatus Status { get; private set; }
    public Money Total { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public IReadOnlyList<OrderLine> Lines => _lines.AsReadOnly();

    public static Result<Order> Place(
        OrderId id,
        CustomerId customerId,
        Address shippingAddress,
        IReadOnlyList<OrderLineDraft> drafts,
        IClock clock)
    {
        if (drafts.Count == 0)
            return OrderErrors.Empty;

        var order = new Order(id, customerId, shippingAddress, clock.UtcNow);

        foreach (var draft in drafts)
        {
            var line = OrderLine.Create(
                draft.ProductId,
                draft.ProductName,
                draft.UnitPrice,
                draft.Quantity);

            if (line.IsFailure)
                return line.Error;

            order._lines.Add(line.Value);
        }

        order.RecalculateTotal();
        order.AddDomainEvent(new OrderPlaced(
            order.Id,
            order.CustomerId,
            order.Total,
            order.CreatedAt));

        return Result<Order>.Success(order);
    }

    public Result AddLine(
        ProductId productId,
        string productName,
        Money unitPrice,
        int quantity)
    {
        if (Status is not OrderStatus.Draft)
            return OrderErrors.NotEditable;

        var created = OrderLine.Create(productId, productName, unitPrice, quantity);
        if (created.IsFailure)
            return created.Error;

        var line = created.Value;
        _lines.Add(line);
        RecalculateTotal();
        AddDomainEvent(new OrderLineAdded(Id, line.Id, productId, quantity));

        return Result.Success();
    }

    public Result ChangeQuantity(OrderLineId lineId, int quantity)
    {
        if (Status is not OrderStatus.Draft)
            return OrderErrors.NotEditable;

        var line = _lines.FirstOrDefault(item => item.Id == lineId);
        if (line is null)
            return OrderErrors.LineNotFound;

        var changed = line.ChangeQuantity(quantity);
        if (changed.IsFailure)
            return changed.Error;

        RecalculateTotal();
        AddDomainEvent(new OrderLineQuantityChanged(Id, line.Id, quantity));

        return Result.Success();
    }

    public Result Confirm(IClock clock)
    {
        if (_lines.Count == 0)
            return OrderErrors.Empty;

        if (Status is not OrderStatus.Draft)
            return OrderErrors.NotDraft;

        Status = OrderStatus.Confirmed;
        AddDomainEvent(new OrderConfirmed(Id, Total, clock.UtcNow));
        return Result.Success();
    }

    public Result MarkPaid(IClock clock)
    {
        if (Status is not OrderStatus.Confirmed)
            return OrderErrors.NotConfirmed;

        Status = OrderStatus.Paid;
        AddDomainEvent(new OrderPaid(Id, Total, clock.UtcNow));
        return Result.Success();
    }

    public Result Ship(IClock clock)
    {
        if (Status is not OrderStatus.Paid)
            return OrderErrors.NotPaid;

        Status = OrderStatus.Shipped;
        AddDomainEvent(new OrderShipped(Id, clock.UtcNow));
        return Result.Success();
    }

    public Result Complete(IClock clock)
    {
        if (Status is not OrderStatus.Shipped)
            return OrderErrors.NotShipped;

        Status = OrderStatus.Completed;
        AddDomainEvent(new OrderCompleted(Id, clock.UtcNow));
        return Result.Success();
    }

    // Draft / Confirmed / Paid 可取消；Shipped / Completed / Cancelled 不可取消。
    // Confirmed 取消常见于库存预留失败（StockRejected），由 Inventory 释放预留；
    // Paid 取消对应 RefundIssued 分支：Payment 完成退款后再关闭订单。
    public Result Cancel(string reason, IClock clock)
    {
        if (Status is OrderStatus.Shipped
            or OrderStatus.Completed
            or OrderStatus.Cancelled)
            return OrderErrors.CannotCancel;

        Status = OrderStatus.Cancelled;
        AddDomainEvent(new OrderCancelled(Id, reason, clock.UtcNow));
        return Result.Success();
    }

    private void RecalculateTotal()
    {
        Total = Money.Sum(_lines.Select(line => line.Subtotal));
    }
}`,
}

// 首页代码引用只展示 Confirm 守卫；直接从规范源切片，避免再维护第二份 Order.cs。
function extractMethod(source: string, signature: string): string {
  const start = source.indexOf(signature)
  const open = source.indexOf('{', start)

  if (start < 0 || open < 0)
    throw new Error('Canonical Order.cs is missing: ' + signature)

  let depth = 0

  for (let index = open; index < source.length; index++) {
    const char = source.charAt(index)

    if (char === '{') {
      depth++
    }

    if (char === '}') {
      depth--

      if (depth === 0)
        return source.slice(start, index + 1)
    }
  }

  throw new Error('Canonical Order.cs has an unclosed method: ' + signature)
}

export const orderConfirmSnippet = extractMethod(
  orderSourceFile.code,
  '    public Result Confirm(IClock clock)',
)
