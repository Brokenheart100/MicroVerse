// C# teaching slices for ISP and DIP. English comments only: the EN page
// renders these verbatim. Vocabulary matches the canonical Ordering sources in /code.

/** Interface Segregation Principle — IOrderService.cs (before) + Abstractions/*.cs (after) */
export const ispSnippet = `// Before — one fat IOrderService “for everything”; every caller depends on all of it.
public interface IOrderService
{
    Task<Order?> GetAsync(OrderId id, CancellationToken ct);
    Task SaveAsync(Order order, CancellationToken ct);
    Task<IReadOnlyList<Order>> GetDraftOlderThanAsync(DateTimeOffset t, CancellationToken ct);
    Task<ProductSnapshot?> GetProductAsync(ProductId id, CancellationToken ct);
    Task<PlaceOrderResult?> TryGetIdempotentAsync(string key, CancellationToken ct);
    Task SaveIdempotentAsync(string key, PlaceOrderResult r, CancellationToken ct);
    Task PublishAsync(OutboxMessage message, CancellationToken ct);
    DateTimeOffset UtcNow { get; }
    // ...payment, stock, notifications, reports...
}

// After — small ports shaped by the callers that use them.
public interface IOrderRepository
{
    Task<Order?> GetAsync(OrderId orderId, CancellationToken cancellationToken);
    void Add(Order order);
    void Remove(Order order);
}

public interface ICatalogSnapshotReader
{
    Task<ProductSnapshot?> GetAsync(ProductId productId, CancellationToken cancellationToken);
}

public interface IIdempotencyStore
{
    Task<PlaceOrderResult?> TryGetAsync(string key, CancellationToken cancellationToken);
    Task SaveAsync(string key, PlaceOrderResult result, CancellationToken cancellationToken);
}

public interface IClock
{
    DateTimeOffset UtcNow { get; }
}

// PlaceOrderHandler.Handle asks for five small collaborators and nothing else:
// IOrderRepository, ICatalogSnapshotReader, IIdempotencyStore, IClock, CancellationToken.
// The fake in PlaceOrderHandlerTests implements only what the use case actually calls.`

/** Dependency Inversion Principle — Program.cs + DependencyInjection.cs + Order.cs */
export const dipSnippet = `// Domain/Orders/Order.cs — the inner layer owns IClock; it never asks the machine for time.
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

// Application/Orders/PlaceOrderHandler.cs — depends on ports, not on EF Core or Stripe.
public static Task<PlaceOrderResult> Handle(
    PlaceOrderCommand command,
    IOrderRepository orders,
    ICatalogSnapshotReader catalog,
    IIdempotencyStore idempotency,
    IClock clock,
    CancellationToken cancellationToken)
    => PlaceOrderHandler.Handle(
        command, orders, catalog, idempotency, clock, cancellationToken);

// Infrastructure/DependencyInjection.cs — adapters live outside; inner layers never see them.
public static IServiceCollection AddOrderingInfrastructure(
    this IServiceCollection services, IConfiguration configuration)
{
    services.AddDbContext<OrderingDbContext>(options =>
        options.UseNpgsql(configuration.GetConnectionString("ordering")));

    services.AddScoped<IOrderRepository, EfOrderRepository>();
    services.AddScoped<IUnitOfWork, EfUnitOfWork>();
    services.AddScoped<IPaymentGateway, StripeGateway>();
    services.AddSingleton<IClock, SystemClock>(); // FakeClock / FixedClock replace it in tests
    return services;
}

// Api/Program.cs — the composition root calls both; it is the only place that sees both.
builder.Services
    .AddOrderingApplication()                          // handlers, validators, ports
    .AddOrderingInfrastructure(builder.Configuration); // EF Core, Dapper, Stripe, clock`
