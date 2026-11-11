export interface FlowStep {
  id: string
  label: string
  en: string
  detail: string
  color: string
}

export const writeFlow: FlowStep[] = [
  { id: 'endpoint', label: 'POST /orders', en: 'Endpoint', detail: '鉴权、绑定、把 HTTP 翻译成命令；不含业务判断。', color: '#ffb86b' },
  { id: 'command', label: 'PlaceOrderCommand', en: 'Command', detail: '不可变 record，携带幂等键与关联 ID。', color: '#a78bfa' },
  { id: 'pipeline', label: 'Middleware', en: 'Wolverine', detail: '可观测性 → 校验 → 事务，编译期织入调用链，与用例解耦。', color: '#7c5cff' },
  { id: 'handler', label: 'Handler', en: 'Use case', detail: '加载聚合、调用领域行为、提交工作单元。', color: '#d4ff6b' },
  { id: 'aggregate', label: 'Order.Confirm()', en: 'Aggregate', detail: '不变式在这里被强制，非法状态无法落地。', color: '#d4ff6b' },
  { id: 'uow', label: 'SaveChanges', en: 'Unit of Work', detail: '聚合 + 领域事件 + Outbox 同一事务提交。', color: '#22d3ee' },
  { id: 'outbox', label: 'Outbox', en: 'Reliable publish', detail: '事务提交后由后台转发器投递，失败重试。', color: '#22d3ee' },
]

export const readFlow: FlowStep[] = [
  { id: 'get', label: 'GET /orders/{id}', en: 'Endpoint', detail: '读端点直接查询，不加载聚合。', color: '#ffb86b' },
  { id: 'query', label: 'GetOrderQuery', en: 'Query', detail: '查询对象只描述筛选、排序与分页。', color: '#a78bfa' },
  { id: 'dapper', label: 'Dapper', en: 'Read store', detail: '一条 SQL 直查投影表，无 ORM 变更跟踪。', color: '#22d3ee' },
  { id: 'dto', label: 'OrderDetails', en: 'DTO', detail: '为界面裁剪的扁平结构，可以包含冗余字段。', color: '#8ab4ff' },
]

export interface PipelineStage {
  id: string
  label: string
  en: string
  detail: string
}

export const pipelineStages: PipelineStage[] = [
  { id: 'request', label: 'InvokeAsync', en: 'IMessageBus', detail: '端点把 PlaceOrderCommand 交给 Wolverine，不直接 new Handler。' },
  { id: 'logging', label: 'Activity', en: 'OpenTelemetry', detail: 'Wolverine 为每条消息创建 Activity，CorrelationId 自动传播。' },
  { id: 'validation', label: 'FluentValidation', en: 'middleware', detail: 'UseFluentValidation 自动发现 validator；失败在进入领域前短路。' },
  { id: 'transaction', label: 'UnitOfWorkMiddleware', en: 'BeforeAsync', detail: '按 ICommand 标记挂载，开启事务并传给后续中间件。' },
  { id: 'handler', label: 'PlaceOrderHandler.Handle', en: 'use case', detail: '按 Handle 约定发现；静态方法，无接口、无注册表。' },
  { id: 'aggregate', label: 'Order.Place()', en: 'domain', detail: '工厂方法校验不变式并登记 OrderPlaced。' },
  { id: 'commit', label: 'AfterAsync', en: 'commit', detail: 'SaveChanges + Commit；异常时 Finally 回滚，不留半成品。' },
  { id: 'response', label: '201 Created', en: 'contract', detail: '返回订单 ID 与 Location；Outbox 由转发器在提交后投递。' },
]

export const wolverineMiddleware = [
  { name: 'OpenTelemetry', order: '01', scope: '所有消息', note: '框架内置；一个 handler 一个 Activity，父子关系自动串联。' },
  { name: 'FluentValidation', order: '02', scope: '命令', note: 'UseFluentValidation() 注册；校验失败直接短路，不进入事务。' },
  { name: 'IdempotencyMiddleware', order: '03', scope: '命令', note: '读取 Idempotency-Key，重复请求返回首次结果。' },
  { name: 'UnitOfWorkMiddleware', order: '04', scope: '命令', note: 'Before 开事务，After 提交，Finally 释放；只包裹 ICommand。' },
]

export interface CodeSample {
  id: string
  label: string
  file: string
  note: string
  code: string
}

export const cqrsSamples: CodeSample[] = [
  {
    id: 'command',
    label: '命令与处理器',
    file: 'Ordering.Application / Orders / PlaceOrder.cs',
    note: 'Wolverine 按 Handle 约定发现处理器；端点用 IMessageBus.InvokeAsync 调用，事务由中间件统一提交。',
    code: `public interface ICommand { }  // 仅用于挂载命令中间件，不是 Wolverine 的要求

public sealed record PlaceOrderCommand(
    Guid CustomerId,
    AddressDto ShippingAddress,
    IReadOnlyList<PlaceOrderLine> Lines,
    string IdempotencyKey) : ICommand;

public sealed record PlaceOrderLine(Guid ProductId, int Quantity);

public static class PlaceOrderHandler
{
    // 按命名约定发现，不需要接口或显式注册。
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

            if (snapshot is null)
                return PlaceOrderResult.ProductNotFound(line.ProductId);

            drafts.Add(new OrderLineDraft(
                snapshot.ProductId,
                snapshot.Price,
                line.Quantity));
        }

        var order = Order.Place(
            OrderId.New(),
            new CustomerId(command.CustomerId),
            Address.Create(command.ShippingAddress),
            drafts,
            clock);

        orders.Add(order);
        // 提交由 UnitOfWorkMiddleware 的 AfterAsync 完成
        return PlaceOrderResult.Created(order.Id.Value, order.Total.Amount);
    }
}

// Nexus.Ordering.Api/Endpoints/OrderEndpoints.cs
app.MapPost("/api/orders", async (
    PlaceOrderCommand command,
    IMessageBus bus,
    CancellationToken cancellationToken) =>
{
    var result = await bus.InvokeAsync<PlaceOrderResult>(
        command, cancellationToken);

    return result.IsSuccess
        ? Results.Created($"/api/orders/{result.OrderId}", result)
        : Results.Problem(result.Error, statusCode: 400);
});`,
  },
  {
    id: 'validation',
    label: '校验与事务中间件',
    file: 'Ordering.Application / Orders / PlaceOrderValidator.cs',
    note: 'Wolverine 用 Before / After / Finally 约定声明横切逻辑；中间件在编译期织入，顺序由策略决定。',
    code: `// Nexus.Ordering.Api/Program.cs — 组合根
builder.Host.UseWolverine(opts =>
{
    opts.Discovery.IncludeAssembly(typeof(PlaceOrderHandler).Assembly);
    opts.UseFluentValidation();                  // 自动发现 validator 并挂载校验

    opts.Policies.AddMiddleware<UnitOfWorkMiddleware>(chain =>
        chain.MessageType.CanBeCastTo<ICommand>()); // 只包裹命令
});

// 若应用层不介意依赖 EF Core，也可以交给 Wolverine 托管事务与 Outbox：
// opts.Services.AddDbContextWithWolverineIntegration<OrderingDbContext>(...);
// opts.Policies.AutoApplyTransactions();

public sealed class PlaceOrderValidator : AbstractValidator<PlaceOrderCommand>
{
    public PlaceOrderValidator()
    {
        RuleFor(command => command.CustomerId).NotEmpty();

        RuleFor(command => command.Lines)
            .NotEmpty()
            .Must(lines => lines.Count <= 50)
            .WithMessage("单个订单最多 50 行商品。");

        RuleForEach(command => command.Lines).ChildRules(line =>
        {
            line.RuleFor(item => item.Quantity).InclusiveBetween(1, 999);
            line.RuleFor(item => item.ProductId).NotEmpty();
        });
    }
}

public sealed class UnitOfWorkMiddleware
{
    public static Task<IUnitOfWorkTransaction> BeforeAsync(
        IUnitOfWork unitOfWork,
        CancellationToken cancellationToken)
        => unitOfWork.BeginTransactionAsync(cancellationToken);

    public static async Task AfterAsync(
        IUnitOfWork unitOfWork,
        IUnitOfWorkTransaction transaction,
        CancellationToken cancellationToken)
    {
        await unitOfWork.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }

    public static Task FinallyAsync(IUnitOfWorkTransaction transaction)
        => transaction.DisposeAsync().AsTask();
}`,
  },
  {
    id: 'query',
    label: '查询侧',
    file: 'Ordering.Application / Orders / Queries / GetOrder.cs',
    note: '查询没有 ICommand 标记，UnitOfWorkMiddleware 不会包裹它；Wolverine 只负责发现 Handle 并调用。',
    code: `public sealed record GetOrderQuery(Guid OrderId);

public static class GetOrderHandler
{
    public static async Task<OrderDetails?> Handle(
        GetOrderQuery query,
        IDbConnectionFactory db,
        CancellationToken cancellationToken)
    {
        const string sql = """
            SELECT o.id,
                   o.status,
                   o.total_amount,
                   o.currency,
                   o.created_at,
                   l.product_id,
                   l.product_name,
                   l.quantity,
                   l.unit_price
            FROM ordering.order_details AS o
            JOIN ordering.order_lines AS l ON l.order_id = o.id
            WHERE o.id = @OrderId;
            """;

        await using var connection = await db.OpenAsync(cancellationToken);

        var rows = await connection.QueryAsync<OrderRow>(
            new CommandDefinition(sql, new { query.OrderId }, cancellationToken: cancellationToken));

        var list = rows.ToList();
        if (list.Count == 0) return null;

        var first = list[0];

        return new OrderDetails(
            first.Id,
            first.Status,
            first.TotalAmount,
            first.Currency,
            first.CreatedAt,
            list.Select(row => new OrderLineDetails(
                row.ProductId, row.ProductName, row.Quantity, row.UnitPrice)).ToList());
    }
}`,
  },
  {
    id: 'projection',
    label: '投影器',
    file: 'Ordering.Infrastructure / Projections / OrderProjection.cs',
    note: '消费者必须幂等：同一事件重复投递不应该产生副作用；用 Inbox 表去重。',
    code: `internal sealed class OrderProjection(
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

        var row = await readDb.Orders.FindAsync([message.OrderId], cancellationToken)
                  ?? new OrderRow { Id = message.OrderId };

        row.Status = "Confirmed";
        row.TotalAmount = message.Total.Amount;
        row.Currency = message.Total.Currency;
        row.ConfirmedAt = message.OccurredAt;

        readDb.Orders.Update(row);
        inbox.Mark(message.EventId);
        await readDb.SaveChangesAsync(cancellationToken);
    }

    public async Task Handle(
        OrderPaidIntegrationEvent message,
        CancellationToken cancellationToken)
    {
        if (await inbox.SeenAsync(message.EventId, cancellationToken))
            return;

        await readDb.Orders
            .Where(row => row.Id == message.OrderId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(row => row.Status, "Paid")
                .SetProperty(row => row.PaidAt, message.OccurredAt),
                cancellationToken);

        inbox.Mark(message.EventId);
        await readDb.SaveChangesAsync(cancellationToken);
    }
}`,
  },
]

export interface ConsistencyRow {
  action: string
  write: string
  read: string
  lag: string
}

export const consistencyRows: ConsistencyRow[] = [
  { action: '下单', write: '聚合落库 + Outbox 记录，同一事务', read: '订单列表暂不出现，直到投影器处理', lag: '通常 < 500ms' },
  { action: '支付成功', write: 'Payment 更新意图并发布事件', read: '订单状态从 Confirmed 变为 Paid', lag: '通常 < 1s' },
  { action: '库存预留', write: 'Inventory 扣减可售数量', read: '商品详情页可售数下降', lag: '通常 < 1s' },
  { action: '发货', write: 'Shipping 创建运单', read: '订单详情出现运单号与轨迹入口', lag: '通常 < 2s' },
  { action: '退款', write: 'Payment 发起退款并记录', read: '订单状态变为 Refunded', lag: '依赖渠道回调' },
]

export const whenNotCqrs = [
  {
    title: '只有 CRUD，没有规则',
    detail: '后台配置表、字典表、内容管理。直接仓储 + 映射，CQRS 只会增加文件数。',
  },
  {
    title: '读多写少，且查询极简单',
    detail: '一张表、一个主键查询。缓存或索引就能解决，不需要投影器。',
  },
  {
    title: '团队规模小于 3 人',
    detail: '同步模型已经足够；维护两套模型的心智成本高于收益。',
  },
  {
    title: '强一致是硬性合规要求',
    detail: '需要实时对账、不可延迟的监管报表时，先解决一致性，再考虑分离。',
  },
]
