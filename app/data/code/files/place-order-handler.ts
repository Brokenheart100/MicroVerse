import type { SourceFile } from '../types'

export const placeOrderHandlerSourceFile: SourceFile = {
  id: 'place-handler',
  name: 'PlaceOrderHandler.cs',
  path: 'src/Services/Ordering/Nexus.Ordering.Application/Orders/PlaceOrderHandler.cs',
  project: 'Nexus.Ordering.Application',
  layer: 'application',
  summary: 'Wolverine 按 Handle 约定发现用例；端点注入 IMessageBus 并用 InvokeAsync 调用。领域失败返回 Result，事务提交由 UnitOfWorkMiddleware 完成。',
  tags: ['use case', 'Wolverine handler', 'Result'],
  code: `namespace Nexus.Ordering.Application.Orders;

public interface ICommand { }  // 仅用于挂载命令中间件

public sealed record PlaceOrderLine(Guid ProductId, int Quantity);

public sealed record PlaceOrderCommand(
    Guid CustomerId,
    AddressDto ShippingAddress,
    IReadOnlyList<PlaceOrderLine> Lines,
    string IdempotencyKey) : ICommand;

public static class PlaceOrderHandler
{
    public static async Task<PlaceOrderResult> Handle(
        PlaceOrderCommand command,
        IOrderRepository orders,
        ICatalogSnapshotReader catalog,
        IIdempotencyStore idempotency,
        IClock clock,
        CancellationToken cancellationToken)
    {
        var previous = await idempotency.TryGetAsync(
            command.IdempotencyKey, cancellationToken);

        if (previous is not null)
            return previous;

        var drafts = new List<OrderLineDraft>(command.Lines.Count);

        foreach (var line in command.Lines)
        {
            var snapshot = await catalog.GetAsync(
                new ProductId(line.ProductId), cancellationToken);

            if (snapshot is null || !snapshot.IsPublished)
                return PlaceOrderResult.ProductUnavailable(line.ProductId);

            drafts.Add(new OrderLineDraft(
                snapshot.ProductId,
                snapshot.Name,
                snapshot.Price,
                line.Quantity));
        }

        var placed = Order.Place(
            OrderId.New(),
            new CustomerId(command.CustomerId),
            Address.Create(command.ShippingAddress),
            drafts,
            clock);

        if (placed.IsFailure)
            return PlaceOrderResult.Invalid(placed.Error);

        var order = placed.Value;

        orders.Add(order);
        // 提交由 UnitOfWorkMiddleware 的 AfterAsync 完成：
        // 聚合、领域事件与 Outbox 记录在同一事务里落库。
        var result = PlaceOrderResult.Created(order.Id.Value, order.Total.Amount);

        await idempotency.SaveAsync(
            command.IdempotencyKey, result, cancellationToken);

        return result;
    }
}

public enum PlaceOrderStatus
{
    Created,
    ProductUnavailable,
    Invalid,
}

public sealed record PlaceOrderResult(
    PlaceOrderStatus Status,
    Guid OrderId = default,
    decimal Total = default,
    Guid? UnavailableProductId = null,
    Error? Error = null)
{
    public static PlaceOrderResult Created(Guid orderId, decimal total) =>
        new(PlaceOrderStatus.Created, orderId, total);

    public static PlaceOrderResult ProductUnavailable(Guid productId) =>
        new(PlaceOrderStatus.ProductUnavailable, UnavailableProductId: productId);

    public static PlaceOrderResult Invalid(Error error) =>
        new(PlaceOrderStatus.Invalid, Error: error);
}`,
}
