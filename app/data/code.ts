import { architectureTestSample, compositionRootSample } from './architecture'
import { distributedSamples } from './distributed'

export type CodeLayer = 'domain' | 'application' | 'infrastructure' | 'api' | 'tests'

export interface LayerMeta {
  id: CodeLayer
  label: string
  en: string
  color: string
}

export const codeLayers: LayerMeta[] = [
  { id: 'domain', label: '领域层', en: 'Domain', color: '#d4ff6b' },
  { id: 'application', label: '应用层', en: 'Application', color: '#a78bfa' },
  { id: 'infrastructure', label: '基础设施层', en: 'Infrastructure', color: '#22d3ee' },
  { id: 'api', label: '接口层', en: 'API', color: '#ffb86b' },
  { id: 'tests', label: '测试', en: 'Tests', color: '#ff7a9c' },
]

export interface SourceFile {
  id: string
  name: string
  path: string
  project: string
  layer: CodeLayer
  summary: string
  tags: string[]
  code: string
}

const outboxCode = distributedSamples.find((sample) => sample.id === 'outbox')!.code

export const sourceFiles: SourceFile[] = [
  {
    id: 'order',
    name: 'Order.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Domain/Orders/Order.cs',
    project: 'Nexus.Ordering.Domain',
    layer: 'domain',
    summary: '订单聚合根。所有状态迁移都经过方法，非法迁移抛 DomainException；每次迁移登记领域事件，由 DbContext 在提交前写入 Outbox。',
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
        IEnumerable<OrderLine> lines,
        DateTimeOffset createdAt)
        : base(id)
    {
        CustomerId = customerId;
        ShippingAddress = shippingAddress;
        Status = OrderStatus.Pending;
        CreatedAt = createdAt;
        _lines.AddRange(lines);
        Total = Money.Sum(_lines.Select(line => line.Subtotal));

        AddDomainEvent(new OrderPlaced(Id, CustomerId, Total, CreatedAt));
    }

    public CustomerId CustomerId { get; private set; } = null!;
    public Address ShippingAddress { get; private set; } = null!;
    public OrderStatus Status { get; private set; }
    public Money Total { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public IReadOnlyCollection<OrderLine> Lines => _lines;

    public static Order Place(
        OrderId id,
        CustomerId customerId,
        Address shippingAddress,
        IEnumerable<OrderLineDraft> drafts,
        IClock clock)
    {
        var lines = drafts
            .Select(draft => OrderLine.Create(
                draft.ProductId,
                draft.ProductName,
                draft.UnitPrice,
                draft.Quantity))
            .ToList();

        if (lines.Count == 0)
            throw new DomainException("订单至少需要一行商品。");

        return new Order(id, customerId, shippingAddress, lines, clock.UtcNow);
    }

    public void Confirm()
    {
        EnsureStatus(OrderStatus.Pending, "确认");

        Status = OrderStatus.Confirmed;

        AddDomainEvent(new OrderConfirmed(Id, Total, DateTimeOffset.UtcNow));
    }

    public void MarkPaid()
    {
        EnsureStatus(OrderStatus.Confirmed, "支付");
        Status = OrderStatus.Paid;
        AddDomainEvent(new OrderPaid(Id, Total, DateTimeOffset.UtcNow));
    }

    public void Cancel(string reason)
    {
        if (Status is OrderStatus.Shipped or OrderStatus.Cancelled)
            throw new DomainException($"订单处于 {Status}，不能取消。");

        Status = OrderStatus.Cancelled;

        AddDomainEvent(new OrderCancelled(Id, reason, DateTimeOffset.UtcNow));
    }

    private void EnsureStatus(OrderStatus expected, string action)
    {
        if (Status != expected)
            throw new DomainException(
                $"只有 {expected} 状态的订单可以{action}，当前为 {Status}。");
    }
}`,
  },
  {
    id: 'order-line',
    name: 'OrderLine.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Domain/Orders/OrderLine.cs',
    project: 'Nexus.Ordering.Domain',
    layer: 'domain',
    summary: '聚合内实体。数量与价格在创建时校验，Subtotal 由当前单价与数量计算；对外只暴露只读属性。',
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
    public Money Subtotal => UnitPrice * Quantity;

    internal static OrderLine Create(
        ProductId productId,
        string productName,
        Money unitPrice,
        int quantity)
    {
        if (quantity <= 0)
            throw new DomainException("商品数量必须大于 0。");

        if (unitPrice.Amount < 0)
            throw new DomainException("商品单价不能为负数。");

        return new OrderLine(
            OrderLineId.New(),
            productId,
            productName.Trim(),
            unitPrice,
            quantity);
    }
}

public sealed record OrderLineDraft(
    ProductId ProductId,
    string ProductName,
    Money UnitPrice,
    int Quantity);`,
  },
  {
    id: 'money',
    name: 'Money.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Domain/Shared/Money.cs',
    project: 'Nexus.Ordering.Domain',
    layer: 'domain',
    summary: '金额值对象。金额与币种不可分割；跨币种相加直接抛异常，避免把汇率问题带进领域。',
    tags: ['value object', 'readonly record struct'],
    code: `namespace Nexus.Ordering.Domain.Shared;

public readonly record struct Money(decimal Amount, string Currency)
{
    public static Money Cny(decimal amount) => new(
        decimal.Round(amount, 2, MidpointRounding.ToEven),
        "CNY");

    public static Money Zero(string currency) => new(0m, currency);

    public static Money Sum(IEnumerable<Money> values)
    {
        var list = values.ToList();

        if (list.Count == 0)
            return Zero("CNY");

        var currency = list[0].Currency;

        if (list.Any(money => money.Currency != currency))
            throw new DomainException("不能直接相加不同币种的金额。");

        return new Money(list.Sum(money => money.Amount), currency);
    }

    public static Money operator +(Money left, Money right)
    {
        EnsureSameCurrency(left, right);
        return new Money(left.Amount + right.Amount, left.Currency);
    }

    public static Money operator *(Money money, int quantity)
    {
        if (quantity < 0)
            throw new DomainException("数量不能为负数。");

        return new Money(
            decimal.Round(money.Amount * quantity, 2, MidpointRounding.ToEven),
            money.Currency);
    }

    public override string ToString() =>
        $"{Currency} {Amount:N2}";

    private static void EnsureSameCurrency(Money left, Money right)
    {
        if (left.Currency != right.Currency)
            throw new DomainException(
                $"币种不一致：{left.Currency} 与 {right.Currency}。");
    }
}`,
  },
  {
    id: 'events',
    name: 'OrderEvents.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Domain/Orders/OrderEvents.cs',
    project: 'Nexus.Ordering.Domain',
    layer: 'domain',
    summary: '领域事件用不可变 record 表达“已经发生的事实”。命名用过去式，携带接收方需要的最小信息。',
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

public sealed record OrderCancelled(
    OrderId OrderId,
    string Reason,
    DateTimeOffset OccurredAt) : IDomainEvent;

public sealed record OrderLineAdded(
    OrderId OrderId,
    OrderLineId OrderLineId,
    ProductId ProductId,
    int Quantity) : IDomainEvent;`,
  },
  {
    id: 'repository',
    name: 'IOrderRepository.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Domain/Orders/IOrderRepository.cs',
    project: 'Nexus.Ordering.Domain',
    layer: 'domain',
    summary: '仓储是领域层的端口，不是通用 CRUD。只暴露聚合需要的操作，基础设施层提供适配器。',
    tags: ['port', 'dependency inversion'],
    code: `namespace Nexus.Ordering.Domain.Orders;

public interface IOrderRepository
{
    Task<Order?> GetAsync(OrderId orderId, CancellationToken cancellationToken);

    Task<IReadOnlyList<Order>> GetPendingOlderThanAsync(
        DateTimeOffset threshold,
        CancellationToken cancellationToken);

    void Add(Order order);

    void Remove(Order order);
}

public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken);

    Task<IUnitOfWorkTransaction> BeginTransactionAsync(
        CancellationToken cancellationToken);
}

public interface IUnitOfWorkTransaction : IAsyncDisposable
{
    Task CommitAsync(CancellationToken cancellationToken);

    Task RollbackAsync(CancellationToken cancellationToken);
}`,
  },
  {
    id: 'place-handler',
    name: 'PlaceOrderHandler.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Application/Orders/PlaceOrderHandler.cs',
    project: 'Nexus.Ordering.Application',
    layer: 'application',
    summary: 'Wolverine 按 Handle 约定发现用例；端点用 IMessageBus.InvokeAsync 调用。事务提交由 UnitOfWorkMiddleware 完成。',
    tags: ['use case', 'Wolverine handler'],
    code: `namespace Nexus.Ordering.Application.Orders;

public interface ICommand { }  // 仅用于挂载命令中间件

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

        var order = Order.Place(
            OrderId.New(),
            new CustomerId(command.CustomerId),
            Address.Create(command.ShippingAddress),
            drafts,
            clock);

        orders.Add(order);
        // 提交由 UnitOfWorkMiddleware 的 AfterAsync 完成

        var result = PlaceOrderResult.Created(order.Id.Value, order.Total.Amount);

        await idempotency.SaveAsync(
            command.IdempotencyKey, result, cancellationToken);

        return result;
    }
}`,
  },
  {
    id: 'validation',
    name: 'PlaceOrderValidator.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Application/Orders/PlaceOrderValidator.cs',
    project: 'Nexus.Ordering.Application',
    layer: 'application',
    summary: 'FluentValidation 规则由 Wolverine 自动发现；UnitOfWorkMiddleware 用 Before / After / Finally 约定管理事务边界。',
    tags: ['FluentValidation', 'Wolverine middleware'],
    code: `namespace Nexus.Ordering.Application.Orders;

public sealed class PlaceOrderValidator : AbstractValidator<PlaceOrderCommand>
{
    public PlaceOrderValidator()
    {
        RuleFor(command => command.CustomerId)
            .NotEmpty();

        RuleFor(command => command.Lines)
            .NotEmpty()
            .Must(lines => lines.Count <= 50)
            .WithMessage("单个订单最多 50 行商品。");

        RuleForEach(command => command.Lines)
            .ChildRules(line =>
            {
                line.RuleFor(item => item.Quantity)
                    .InclusiveBetween(1, 999);

                line.RuleFor(item => item.ProductId)
                    .NotEmpty();
            });
    }
}

// Nexus.Ordering.Api/Program.cs — 只给命令挂载事务中间件
builder.Host.UseWolverine(opts =>
{
    opts.Discovery.IncludeAssembly(typeof(PlaceOrderHandler).Assembly);
    opts.UseFluentValidation();
    opts.Policies.AddMiddleware<UnitOfWorkMiddleware>(chain =>
        chain.MessageType.CanBeCastTo<ICommand>());
});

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
    id: 'confirmed-handler',
    name: 'OrderConfirmedHandler.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Application/Orders/OrderConfirmedHandler.cs',
    project: 'Nexus.Ordering.Application',
    layer: 'application',
    summary: '领域事件 → 集成事件的翻译层。只写 Outbox，不直接发消息；后续由转发器决定何时投递。',
    tags: ['outbox', 'integration event'],
    code: `namespace Nexus.Ordering.Application.Orders;

internal sealed class OrderConfirmedHandler(
    IOutboxWriter outbox,
    IIntegrationEventMapper mapper)
    : IDomainEventHandler<OrderConfirmed>
{
    public Task Handle(
        OrderConfirmed domainEvent,
        CancellationToken cancellationToken)
    {
        var integrationEvent = mapper.Map(domainEvent);

        return outbox.EnqueueAsync(
            type: integrationEvent.GetType().AssemblyQualifiedName!,
            payload: JsonSerializer.Serialize(integrationEvent),
            headers: new Dictionary<string, string>
            {
                ["correlation-id"] = Activity.Current?.TraceId.ToString() ?? string.Empty,
                ["message-id"] = integrationEvent.EventId.ToString(),
            },
            cancellationToken);
    }
}

public sealed record OrderConfirmedIntegrationEvent(
    Guid EventId,
    Guid OrderId,
    decimal TotalAmount,
    string Currency,
    DateTimeOffset OccurredAt);`,
  },
  {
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
  },
  {
    id: 'configuration',
    name: 'OrderConfiguration.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Infrastructure/Persistence/OrderConfiguration.cs',
    project: 'Nexus.Ordering.Infrastructure',
    layer: 'infrastructure',
    summary: '聚合到关系模型的映射。强类型 ID 转 Guid、值对象用 owned type、行版本做乐观并发。',
    tags: ['EF Core', 'mapping', 'concurrency'],
    code: `namespace Nexus.Ordering.Infrastructure.Persistence;

internal sealed class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.ToTable("orders", "ordering");

        builder.HasKey(order => order.Id);

        builder.Property(order => order.Id)
            .HasConversion(
                id => id.Value,
                value => new OrderId(value))
            .ValueGeneratedNever();

        builder.Property(order => order.Status)
            .HasConversion<string>()
            .HasMaxLength(32)
            .IsRequired();

        builder.Property(order => order.CreatedAt)
            .IsRequired();

        builder.OwnsOne(order => order.Total, money =>
        {
            money.Property(value => value.Amount)
                .HasColumnName("total_amount")
                .HasPrecision(18, 2);

            money.Property(value => value.Currency)
                .HasColumnName("currency")
                .HasMaxLength(3);
        });

        builder.OwnsOne(order => order.ShippingAddress, address =>
        {
            address.Property(value => value.Recipient)
                .HasColumnName("recipient")
                .HasMaxLength(80);

            address.Property(value => value.City)
                .HasColumnName("city")
                .HasMaxLength(80);

            address.Property(value => value.PostalCode)
                .HasColumnName("postal_code")
                .HasMaxLength(16);
        });

        builder.HasMany(order => order.Lines)
            .WithOne()
            .HasForeignKey("order_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder.Navigation(order => order.Lines)
            .UsePropertyAccessMode(PropertyAccessMode.Field);

        builder.Property<uint>("xmin")
            .HasColumnName("xmin")
            .IsRowVersion();

        builder.HasIndex(order => new { order.CustomerId, order.CreatedAt });

        builder.HasIndex(order => order.Status);
    }
}`,
  },
  {
    id: 'repository-impl',
    name: 'EfOrderRepository.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Infrastructure/Persistence/EfOrderRepository.cs',
    project: 'Nexus.Ordering.Infrastructure',
    layer: 'infrastructure',
    summary: '端口的适配器。加载整个聚合（含子实体），不暴露 IQueryable，不给上层拼 SQL 的机会。',
    tags: ['adapter', 'repository'],
    code: `namespace Nexus.Ordering.Infrastructure.Persistence;

internal sealed class EfOrderRepository(OrderingDbContext db)
    : IOrderRepository
{
    public Task<Order?> GetAsync(
        OrderId orderId,
        CancellationToken cancellationToken)
    {
        return db.Orders
            .Include(order => order.Lines)
            .FirstOrDefaultAsync(
                order => order.Id == orderId,
                cancellationToken);
    }

    public async Task<IReadOnlyList<Order>> GetPendingOlderThanAsync(
        DateTimeOffset threshold,
        CancellationToken cancellationToken)
    {
        return await db.Orders
            .Where(order => order.Status == OrderStatus.Pending
                         && order.CreatedAt < threshold)
            .OrderBy(order => order.CreatedAt)
            .Take(100)
            .ToListAsync(cancellationToken);
    }

    public void Add(Order order) => db.Orders.Add(order);

    public void Remove(Order order) => db.Orders.Remove(order);
}`,
  },
  {
    id: 'dbcontext',
    name: 'OrderingDbContext.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Infrastructure/Persistence/OrderingDbContext.cs',
    project: 'Nexus.Ordering.Infrastructure',
    layer: 'infrastructure',
    summary: '提交前派发领域事件，让 Outbox 写入与业务数据落在同一个事务；提交后才清空事件，失败则保留。',
    tags: ['unit of work', 'outbox', 'transaction'],
    code: `namespace Nexus.Ordering.Infrastructure.Persistence;

public sealed class OrderingDbContext(
    DbContextOptions<OrderingDbContext> options,
    IDomainEventDispatcher dispatcher)
    : DbContext(options), IUnitOfWork
{
    public DbSet<Order> Orders => Set<Order>();

    public DbSet<OutboxMessage> OutboxMessages => Set<OutboxMessage>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(
            typeof(OrderingDbContext).Assembly);
    }

    public async Task<int> SaveChangesAsync(
        CancellationToken cancellationToken = default)
    {
        var aggregates = ChangeTracker
            .Entries<IAggregateRoot>()
            .Select(entry => entry.Entity)
            .Where(aggregate => aggregate.DomainEvents.Count != 0)
            .ToList();

        // Handlers enqueue Outbox rows through this same DbContext,
        // so business state and messages commit atomically.
        foreach (var aggregate in aggregates)
        {
            await dispatcher.DispatchAsync(
                aggregate.DomainEvents, cancellationToken);
        }

        var affected = await base.SaveChangesAsync(cancellationToken);

        foreach (var aggregate in aggregates)
            aggregate.ClearDomainEvents();

        return affected;
    }

    public async Task<IUnitOfWorkTransaction> BeginTransactionAsync(
        CancellationToken cancellationToken)
    {
        var transaction = await Database.BeginTransactionAsync(cancellationToken);
        return new EfUnitOfWorkTransaction(transaction);
    }
}

internal sealed class EfUnitOfWorkTransaction(IDbContextTransaction transaction)
    : IUnitOfWorkTransaction
{
    public Task CommitAsync(CancellationToken cancellationToken) =>
        transaction.CommitAsync(cancellationToken);

    public Task RollbackAsync(CancellationToken cancellationToken) =>
        transaction.RollbackAsync(cancellationToken);

    public ValueTask DisposeAsync() => transaction.DisposeAsync();
}`,
  },
  {
    id: 'outbox-dispatcher',
    name: 'OutboxDispatcher.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Infrastructure/Outbox/OutboxDispatcher.cs',
    project: 'Nexus.Ordering.Infrastructure',
    layer: 'infrastructure',
    summary: '后台投递器。至少一次投递、指数退避、失败不阻塞；重复由消费者 Inbox 去重。',
    tags: ['background service', 'at-least-once'],
    code: outboxCode,
  },
  {
    id: 'endpoints',
    name: 'OrdersEndpoints.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Api/Endpoints/OrdersEndpoints.cs',
    project: 'Nexus.Ordering.Api',
    layer: 'api',
    summary: '端点只做三件事：鉴权、绑定、把 HTTP 语义翻译成命令或查询。业务结果映射为 RFC 7807 问题详情。',
    tags: ['Minimal API', 'ProblemDetails'],
    code: `namespace Nexus.Ordering.Api.Endpoints;

internal static class OrdersEndpoints
{
    public static IEndpointRouteBuilder MapOrders(
        this IEndpointRouteBuilder app)
    {
        var group = app
            .MapGroup("/api/orders")
            .RequireAuthorization("orders:write")
            .WithTags("Orders");

        group.MapPost("/", PlaceOrderAsync)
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
        ISender sender,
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

        var result = await sender.Send(command, cancellationToken);

        return result.Status switch
        {
            PlaceOrderStatus.Created => Results.Created(
                $"/api/orders/{result.OrderId}",
                new PlaceOrderResponse(result.OrderId, result.Total)),

            PlaceOrderStatus.ProductUnavailable => Results.Problem(
                title: "商品不可售",
                detail: "部分商品已下架，请刷新购物车。",
                statusCode: StatusCodes.Status409Conflict),

            _ => Results.Problem(
                title: "无法下单",
                statusCode: StatusCodes.Status400BadRequest),
        };
    }

    private static async Task<IResult> GetOrderAsync(
        Guid orderId,
        ISender sender,
        CancellationToken cancellationToken)
    {
        var order = await sender.Send(
            new GetOrderQuery(orderId), cancellationToken);

        return order is null
            ? Results.NotFound()
            : Results.Ok(order);
    }
}`,
  },
  {
    id: 'program',
    name: 'Program.cs',
    path: 'src/Services/Ordering/Nexus.Ordering.Api/Program.cs',
    project: 'Nexus.Ordering.Api',
    layer: 'api',
    summary: '组合根：唯一允许同时认识领域、应用与基础设施的地方。依赖方向在这里被“接起来”，而不是被反转。',
    tags: ['composition root', 'DI'],
    code: compositionRootSample,
  },
  {
    id: 'order-tests',
    name: 'OrderTests.cs',
    path: 'tests/Nexus.Ordering.Domain.Tests/Orders/OrderTests.cs',
    project: 'Nexus.Ordering.Domain.Tests',
    layer: 'tests',
    summary: '聚合单元测试：不碰数据库、不碰容器。每个测试只描述一条不变式或一次状态迁移。',
    tags: ['xUnit', 'Shouldly', 'unit test'],
    code: `namespace Nexus.Ordering.Domain.Tests.Orders;

public sealed class OrderTests
{
    private static readonly IClock Clock =
        new FakeClock(new DateTimeOffset(2026, 03, 14, 9, 30, 0, TimeSpan.Zero));

    private static readonly CustomerId Customer = new(Guid.Parse("6a2f..."));
    private static readonly Address Address = Address.Create(
        new AddressDto("李雷", "上海市", "200120", "世纪大道 100 号"));

    [Fact]
    public void Place_with_no_lines_throws()
    {
        var act = () => Order.Place(
            OrderId.New(), Customer, Address, [], Clock);

        act.ShouldThrow<DomainException>()
            .Message.ShouldContain("至少需要一行商品");
    }

    [Fact]
    public void Place_computes_total_from_lines()
    {
        var order = Order.Place(
            OrderId.New(),
            Customer,
            Address,
            [
                new OrderLineDraft(ProductId.New(), "键盘", Money.Cny(899m), 1),
                new OrderLineDraft(ProductId.New(), "腕托", Money.Cny(129m), 2),
            ],
            Clock);

        order.Total.Amount.ShouldBe(1157m);
        order.Status.ShouldBe(OrderStatus.Pending);
        order.DomainEvents.ShouldContainSingle()
            .ShouldBeOfType<OrderPlaced>();
    }

    [Fact]
    public void Confirm_moves_pending_to_confirmed_and_raises_event()
    {
        var order = NewOrder();

        order.Confirm();

        order.Status.ShouldBe(OrderStatus.Confirmed);
        order.DomainEvents.OfType<OrderConfirmed>()
            .ShouldContainSingle();
    }

    [Fact]
    public void Confirm_twice_throws()
    {
        var order = NewOrder();
        order.Confirm();

        var act = () => order.Confirm();

        act.ShouldThrow<DomainException>()
            .Message.ShouldContain("当前为 Confirmed");
    }

    [Fact]
    public void Cancel_after_shipped_is_rejected()
    {
        var order = NewOrder();
        order.Confirm();
        order.MarkPaid();

        var act = () => order.Cancel("客户申请");

        act.ShouldThrow<DomainException>()
            .Message.ShouldContain("不能取消");
    }

    private static Order NewOrder() => Order.Place(
        OrderId.New(),
        Customer,
        Address,
        [new OrderLineDraft(ProductId.New(), "显示器", Money.Cny(2499m), 1)],
        Clock);
}`,
  },
  {
    id: 'architecture-tests',
    name: 'DependencyTests.cs',
    path: 'tests/Nexus.Ordering.ArchitectureTests/DependencyTests.cs',
    project: 'Nexus.Ordering.ArchitectureTests',
    layer: 'tests',
    summary: '架构约束进 CI。任何一次“先引个包再说”的提交，都会在这里变成红灯。',
    tags: ['NetArchTest', 'architecture fitness'],
    code: architectureTestSample,
  },
]

export const projectGroups = [
  { name: 'Nexus.Ordering.Domain', layer: 'domain' as CodeLayer },
  { name: 'Nexus.Ordering.Application', layer: 'application' as CodeLayer },
  { name: 'Nexus.Ordering.Infrastructure', layer: 'infrastructure' as CodeLayer },
  { name: 'Nexus.Ordering.Api', layer: 'api' as CodeLayer },
  { name: 'Tests', layer: 'tests' as CodeLayer },
]

export const readingPath = ['order', 'place-handler', 'configuration', 'endpoints', 'order-tests']

export function lineCount(code: string) {
  return code.split('\n').length
}
