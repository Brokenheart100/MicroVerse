import type { SourceFile } from '../types'

export const getOrderHandlerSourceFile: SourceFile = {
  id: 'get-order',
  name: 'GetOrderHandler.cs',
  path: 'src/Services/Ordering/Nexus.Ordering.Application/Orders/GetOrderHandler.cs',
  project: 'Nexus.Ordering.Application',
  layer: 'application',
  summary: '读侧绕过领域模型：一条 SQL、一个扁平 DTO。查询没有 ICommand 标记，事务中间件不会包裹它。',
  tags: ['query', 'Dapper', 'Wolverine handler'],
  code: `namespace Nexus.Ordering.Application.Orders;

public sealed record GetOrderQuery(Guid OrderId);

public static class GetOrderHandler
{
    public static async Task<OrderDetails?> Handle(
        GetOrderQuery query,
        IDbConnectionFactory connections,
        CancellationToken cancellationToken)
    {
        const string sql = """
            SELECT o.id,
                   o.status,
                   o.total_amount,
                   o.currency,
                   o.created_at,
                   o.confirmed_at,
                   l.product_id,
                   l.product_name,
                   l.quantity,
                   l.unit_price
            FROM ordering.order_details AS o
            JOIN ordering.order_lines AS l ON l.order_id = o.id
            WHERE o.id = @OrderId;
            """;

        await using var connection =
            await connections.OpenAsync(cancellationToken);

        var rows = await connection.QueryAsync<OrderRow>(
            new CommandDefinition(
                sql,
                new { query.OrderId },
                cancellationToken: cancellationToken));

        var list = rows.ToList();

        if (list.Count == 0)
            return null;

        var first = list[0];

        return new OrderDetails(
            first.Id,
            first.Status,
            first.TotalAmount,
            first.Currency,
            first.CreatedAt,
            first.ConfirmedAt,
            list.Select(row => new OrderLineDetails(
                row.ProductId,
                row.ProductName,
                row.Quantity,
                row.UnitPrice)).ToList());
    }

    private sealed record OrderRow(
        Guid Id,
        string Status,
        decimal TotalAmount,
        string Currency,
        DateTimeOffset CreatedAt,
        DateTimeOffset? ConfirmedAt,
        Guid ProductId,
        string ProductName,
        int Quantity,
        decimal UnitPrice);
}`,
}
