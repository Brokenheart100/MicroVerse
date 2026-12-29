import type { SourceFile } from '../types'

export const placeOrderHandlerTestsSourceFile: SourceFile = {
  id: 'place-handler-tests',
  name: 'PlaceOrderHandlerTests.cs',
  path: 'tests/Nexus.Ordering.Application.Tests/Orders/PlaceOrderHandlerTests.cs',
  project: 'Nexus.Ordering.Application.Tests',
  layer: 'tests',
  summary: '应用层用例测试：不碰 EF Core、不启容器，用 fake 端口驱动 PlaceOrderHandler.Handle，验证未上架短路、空订单兜底与幂等重放。',
  tags: ['xUnit', 'Shouldly', 'fake ports', 'use case test'],
  code: `namespace Nexus.Ordering.Application.Tests.Orders;

// 用例测试只验证编排决策：真实 Handler + 真实领域模型，端口全部换成手写 fake。
// 不 mock 领域对象，也不依赖第三方替身库：替身只出现在端口边界。
public sealed class PlaceOrderHandlerTests
{
    private static readonly DateTimeOffset PlacedAt =
        new(2026, 03, 14, 9, 30, 0, TimeSpan.Zero);

    private static readonly Guid CustomerGuid =
        Guid.Parse("6a2f5c1e-8f4b-4a0e-9c3d-2b1a7e6f9d10");

    private static readonly Guid KeyboardId =
        Guid.Parse("2f8a6c4e-1b3d-4e7f-9a0c-5d2b8e1f3a6c");

    private static readonly Guid WristRestId =
        Guid.Parse("7c1e9d3a-4f2b-4a6c-8d0e-3b5a9f2c6e8d");

    private static readonly Guid OffShelfId =
        Guid.Parse("b4d2e6f8-3a1c-4c9e-9f7b-6a0d2e4c8f1a");

    private const string IdempotencyKey = "place-order-20260314-0001";

    [Fact]
    public async Task Handle_creates_order_from_catalog_snapshots()
    {
        // Arrange：Catalog 返回两份已上架快照，其余端口都是内存 fake。
        var catalog = new FakeCatalogSnapshotReader()
            .WithPublished(KeyboardId, "键盘", 899m)
            .WithPublished(WristRestId, "腕托", 129m);
        var orders = new InMemoryOrderRepository();
        var idempotency = new FakeIdempotencyStore();
        var clock = new FixedClock(PlacedAt);
        var ct = TestContext.Current.CancellationToken;

        // Act：真实 Handler 读取快照、创建聚合；不经过 EF Core，也没有容器。
        var command = Command();
        var result = await PlaceOrderHandler.Handle(
            command, orders, catalog, idempotency, clock, ct);

        // Assert：总价来自 Catalog 快照，订单是 Draft，幂等结果已保存。
        result.Status.ShouldBe(PlaceOrderStatus.Created);
        result.Total.ShouldBe(1157m);

        var order = orders.Added.ShouldHaveSingleItem();
        order.Id.Value.ShouldBe(result.OrderId);
        order.Status.ShouldBe(OrderStatus.Draft);
        order.Total.Amount.ShouldBe(1157m);

        idempotency.SaveCount.ShouldBe(1);
        idempotency.Saved.ShouldContainKey(IdempotencyKey);
        idempotency.Saved[IdempotencyKey].ShouldBe(result);
    }

    [Fact]
    public async Task Handle_unpublished_product_returns_product_unavailable()
    {
        var catalog = new FakeCatalogSnapshotReader()
            .WithPublished(KeyboardId, "键盘", 899m)
            .WithUnpublished(OffShelfId, "限定腕托", 129m);
        var orders = new InMemoryOrderRepository();
        var idempotency = new FakeIdempotencyStore();
        var clock = new FixedClock(PlacedAt);
        var ct = TestContext.Current.CancellationToken;
        var command = Command() with
        {
            Lines =
            [
                new PlaceOrderLine(KeyboardId, 1),
                new PlaceOrderLine(OffShelfId, 1),
                new PlaceOrderLine(WristRestId, 2),
            ],
        };

        var result = await PlaceOrderHandler.Handle(
            command, orders, catalog, idempotency, clock, ct);

        result.Status.ShouldBe(PlaceOrderStatus.ProductUnavailable);
        result.UnavailableProductId.ShouldBe(OffShelfId);
        orders.Added.ShouldBeEmpty();
        idempotency.SaveCount.ShouldBe(0);
        // 第三行还没轮到查询就短路了：Catalog 只被请求到未上架商品为止。
        catalog.Requested.ShouldBe([KeyboardId, OffShelfId]);
    }

    [Fact]
    public async Task Handle_empty_lines_returns_domain_error()
    {
        // 绕过 FluentValidation 直接调用 Handler：聚合仍是最后一道防线。
        var catalog = new FakeCatalogSnapshotReader();
        var orders = new InMemoryOrderRepository();
        var idempotency = new FakeIdempotencyStore();
        var clock = new FixedClock(PlacedAt);
        var ct = TestContext.Current.CancellationToken;
        var command = Command() with { Lines = [] };

        var result = await PlaceOrderHandler.Handle(
            command, orders, catalog, idempotency, clock, ct);

        result.Status.ShouldBe(PlaceOrderStatus.Invalid);
        result.Error.ShouldBe(OrderErrors.Empty);
        result.OrderId.ShouldBe(Guid.Empty);
        orders.Added.ShouldBeEmpty();
        idempotency.SaveCount.ShouldBe(0);
        catalog.Requested.ShouldBeEmpty();
    }

    [Fact]
    public async Task Handle_replaying_idempotency_key_returns_first_result()
    {
        var catalog = new FakeCatalogSnapshotReader()
            .WithPublished(KeyboardId, "键盘", 899m)
            .WithPublished(WristRestId, "腕托", 129m);
        var orders = new InMemoryOrderRepository();
        var idempotency = new FakeIdempotencyStore();
        var clock = new FixedClock(PlacedAt);
        var ct = TestContext.Current.CancellationToken;
        var command = Command();

        var first = await PlaceOrderHandler.Handle(
            command, orders, catalog, idempotency, clock, ct);
        var replay = await PlaceOrderHandler.Handle(
            command, orders, catalog, idempotency, clock, ct);

        // 第二次命中幂等记录：直接重放首次结果，不再查 Catalog、不再落单。
        replay.ShouldBe(first);
        replay.Status.ShouldBe(PlaceOrderStatus.Created);
        orders.Added.Count.ShouldBe(1);
        catalog.Requested.ShouldBe([KeyboardId, WristRestId]);
        idempotency.SaveCount.ShouldBe(1);
    }

    private static PlaceOrderCommand Command() => new(
        CustomerGuid,
        new AddressDto("李雷", "上海市", "200120", "世纪大道 100 号"),
        [
            new PlaceOrderLine(KeyboardId, 1),
            new PlaceOrderLine(WristRestId, 2),
        ],
        IdempotencyKey);

    // ── 手写 fake 端口：只实现 Handler 真正用到的契约，并记录可断言的副作用 ──

    private sealed class FakeCatalogSnapshotReader : ICatalogSnapshotReader
    {
        private readonly Dictionary<Guid, ProductSnapshot> _snapshots = new();

        // 按调用顺序记录被查询的商品：短路与重放都不该继续查 Catalog。
        public List<Guid> Requested { get; } = [];

        public FakeCatalogSnapshotReader WithPublished(
            Guid productId, string name, decimal price)
        {
            _snapshots[productId] = new ProductSnapshot(
                new ProductId(productId), name, Money.Cny(price), IsPublished: true);
            return this;
        }

        public FakeCatalogSnapshotReader WithUnpublished(
            Guid productId, string name, decimal price)
        {
            _snapshots[productId] = new ProductSnapshot(
                new ProductId(productId), name, Money.Cny(price), IsPublished: false);
            return this;
        }

        public Task<ProductSnapshot?> GetAsync(
            ProductId productId,
            CancellationToken cancellationToken)
        {
            Requested.Add(productId.Value);
            return Task.FromResult(_snapshots.GetValueOrDefault(productId.Value));
        }
    }

    private sealed class FakeIdempotencyStore : IIdempotencyStore
    {
        public Dictionary<string, PlaceOrderResult> Saved { get; } = new();
        public int SaveCount { get; private set; }

        public Task<PlaceOrderResult?> TryGetAsync(
            string key,
            CancellationToken cancellationToken)
            => Task.FromResult(Saved.GetValueOrDefault(key));

        public Task SaveAsync(
            string key,
            PlaceOrderResult result,
            CancellationToken cancellationToken)
        {
            Saved[key] = result;
            SaveCount++;
            return Task.CompletedTask;
        }
    }

    private sealed class InMemoryOrderRepository : IOrderRepository
    {
        private readonly Dictionary<OrderId, Order> _orders = new();

        public List<Order> Added { get; } = [];
        public List<Order> Removed { get; } = [];

        public Task<Order?> GetAsync(
            OrderId orderId,
            CancellationToken cancellationToken)
            => Task.FromResult(_orders.GetValueOrDefault(orderId));

        public Task<IReadOnlyList<Order>> GetDraftOlderThanAsync(
            DateTimeOffset threshold,
            CancellationToken cancellationToken)
        {
            IReadOnlyList<Order> drafts = _orders.Values
                .Where(order => order.Status == OrderStatus.Draft
                             && order.CreatedAt < threshold)
                .OrderBy(order => order.CreatedAt)
                .ToList();

            return Task.FromResult(drafts);
        }

        public void Add(Order order)
        {
            _orders[order.Id] = order;
            Added.Add(order);
        }

        public void Remove(Order order)
        {
            _orders.Remove(order.Id);
            Removed.Add(order);
        }
    }

    // 命名避开 OrderTests 的 FakeClock，也表明时间在用例里是固定输入。
    private sealed class FixedClock(DateTimeOffset utcNow) : IClock
    {
        public DateTimeOffset UtcNow { get; } = utcNow;
    }
}`,
}
