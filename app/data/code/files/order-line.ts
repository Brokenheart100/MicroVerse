import type { SourceFile } from '../types'

export const orderLineSourceFile: SourceFile = {
  id: 'order-line',
  name: 'OrderLine.cs',
  path: 'src/Services/Ordering/Nexus.Ordering.Domain/Orders/OrderLine.cs',
  project: 'Nexus.Ordering.Domain',
  layer: 'domain',
  summary: '聚合内实体。只有聚合根能创建行；数量范围 1–99，Subtotal 由当前单价与数量计算；对外只暴露只读属性。',
  tags: ['entity', 'aggregate part'],
  code: `namespace Nexus.Ordering.Domain.Orders;

public sealed class OrderLine : Entity<OrderLineId>
{
    private OrderLine()
    {
        // EF Core materialization only.
    }

    private OrderLine(
        OrderLineId id,
        ProductId productId,
        string productName,
        Money unitPrice,
        int quantity)
        : base(id)
    {
        ProductId = productId;
        ProductName = productName;
        UnitPrice = unitPrice;
        Quantity = quantity;
    }

    public ProductId ProductId { get; private set; } = null!;
    public string ProductName { get; private set; } = string.Empty;
    public Money UnitPrice { get; private set; }
    public int Quantity { get; private set; }
    public Money Subtotal => UnitPrice.Multiply(Quantity);

    internal static Result<OrderLine> Create(
        ProductId productId,
        string productName,
        Money unitPrice,
        int quantity)
    {
        if (quantity is < 1 or > 99)
            return OrderErrors.InvalidQuantity;

        return Result<OrderLine>.Success(new OrderLine(
            OrderLineId.New(),
            productId,
            productName.Trim(),
            unitPrice,
            quantity));
    }

    internal Result ChangeQuantity(int quantity)
    {
        if (quantity is < 1 or > 99)
            return OrderErrors.InvalidQuantity;

        Quantity = quantity;
        return Result.Success();
    }
}

public sealed record OrderLineDraft(
    ProductId ProductId,
    string ProductName,
    Money UnitPrice,
    int Quantity);`,
}
