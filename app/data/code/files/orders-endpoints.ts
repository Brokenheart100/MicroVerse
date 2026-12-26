import type { SourceFile } from '../types'

const code = `namespace Nexus.Ordering.Api.Endpoints;

internal static class OrdersEndpoints
{
    public static IEndpointRouteBuilder MapOrderEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app
            .MapGroup("/api/orders")
            .WithTags("Orders");

        group.MapPost("/", PlaceOrderAsync)
            .RequireAuthorization("orders:write")
            .Produces<PlaceOrderResponse>(StatusCodes.Status201Created)
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status409Conflict);

        group.MapGet("/{orderId:guid}", GetOrderAsync)
            .RequireAuthorization("orders:read")
            .Produces<OrderDetails>()
            .ProducesProblem(StatusCodes.Status404NotFound);

        return app;
    }

    private static async Task<IResult> PlaceOrderAsync(
        PlaceOrderRequest request,
        HttpContext http,
        IMessageBus bus,
        CancellationToken cancellationToken)
    {
        if (!http.Request.Headers.TryGetValue(
                "Idempotency-Key", out var idempotencyKey)
            || string.IsNullOrWhiteSpace(idempotencyKey))
        {
            return Results.Problem(
                title: "缺少幂等键",
                detail: "写请求必须携带 Idempotency-Key 请求头。",
                statusCode: StatusCodes.Status400BadRequest);
        }

        var command = new PlaceOrderCommand(
            request.CustomerId,
            request.ShippingAddress,
            request.Lines,
            idempotencyKey!);

        var result = await bus.InvokeAsync<PlaceOrderResult>(
            command, cancellationToken);

        return result.Status switch
        {
            PlaceOrderStatus.Created => Results.Created(
                $"/api/orders/{result.OrderId}",
                new PlaceOrderResponse(result.OrderId, result.Total)),

            PlaceOrderStatus.ProductUnavailable => Results.Problem(
                title: "商品不可售",
                detail: $"商品 {result.UnavailableProductId} 已下架，请刷新购物车。",
                statusCode: StatusCodes.Status409Conflict),

            _ => Results.Problem(
                title: "无法下单",
                detail: result.Error?.Message ?? "订单未通过领域校验。",
                statusCode: StatusCodes.Status400BadRequest),
        };
    }

    private static async Task<IResult> GetOrderAsync(
        Guid orderId,
        IMessageBus bus,
        CancellationToken cancellationToken)
    {
        var order = await bus.InvokeAsync<OrderDetails?>(
            new GetOrderQuery(orderId), cancellationToken);

        return order is null
            ? Results.NotFound()
            : Results.Ok(order);
    }
}`

function slice(source: string, start: string, end: string): string {
  const from = source.indexOf(start)
  const to = source.indexOf(end, from + start.length)

  if (from < 0 || to < 0)
    throw new Error('orders-endpoints excerpt markers are out of sync')

  return source.slice(from, to).trimEnd()
}

export const ordersEndpointsSourceFile: SourceFile = {
  id: 'endpoints',
  name: 'OrdersEndpoints.cs',
  path: 'src/Services/Ordering/Nexus.Ordering.Api/Endpoints/OrdersEndpoints.cs',
  project: 'Nexus.Ordering.Api',
  layer: 'api',
  summary: '端点只做三件事：鉴权、绑定、把 HTTP 语义翻译成命令或查询；通过 IMessageBus.InvokeAsync 调用用例，再把 PlaceOrderResult 的 Status 映射为 201 / 409 / 400。',
  tags: ['Minimal API', 'ProblemDetails', 'Wolverine'],
  code,
}

// /cqrs 的“命令与处理器”只嵌入下单入口；切片直接取自同一规范源，避免再抄一份实现。
export const placeOrderEndpointExcerpt = [
  slice(code, '        group.MapPost("/", PlaceOrderAsync)', '        group.MapGet('),
  slice(code, '    private static async Task<IResult> PlaceOrderAsync(', '    private static async Task<IResult> GetOrderAsync('),
].join('\n\n')
