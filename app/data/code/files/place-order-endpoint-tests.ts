import type { SourceFile } from '../types'

export const placeOrderEndpointTestsSourceFile: SourceFile = {
  id: 'order-endpoint-tests',
  name: 'PlaceOrderEndpointTests.cs',
  path: 'tests/Nexus.Ordering.IntegrationTests/Orders/PlaceOrderEndpointTests.cs',
  project: 'Nexus.Ordering.IntegrationTests',
  layer: 'tests',
  summary: '集成测试：WebApplicationFactory 驱动真实 HTTP 管道，连接 Testcontainers 的 PostgreSQL；断言 201 + 订单落库 + Outbox 同事务新增，以及未上架商品 409 不落库。',
  tags: ['WebApplicationFactory', 'Testcontainers', 'integration test'],
  code: `namespace Nexus.Ordering.IntegrationTests.Orders;

// 单元测试证明“算得对”，集成测试证明“真的落进 PostgreSQL，而且 Outbox 与订单一起来”。
// 用真实 PostgreSQL（Testcontainers）而不是 EF InMemory：只有真实事务能证明原子性。
[Collection(IntegrationCollection.Name)]
public sealed class PlaceOrderEndpointTests(PostgresFixture postgres) : IAsyncLifetime
{
    private readonly OrderingApiFactory _factory = new(postgres);
    private HttpClient _client = null!;

    public ValueTask InitializeAsync()
    {
        _client = _factory.CreateClient();
        return ValueTask.CompletedTask;
    }

    public async ValueTask DisposeAsync()
    {
        _client.Dispose();
        await _factory.DisposeAsync();
    }

    [Fact]
    public async Task Post_persists_order_and_outbox_message()
    {
        // 先记下 Outbox 基线；唯一幂等键让用例可独立重跑，不需要清库。
        var outboxBaseline = await CountOutboxAsync();
        using var response = await PostOrderAsync(
            NewOrderPayload(
                new { productId = StubCatalogSnapshotReader.KeyboardProductId, quantity = 1 },
                new { productId = StubCatalogSnapshotReader.WristRestProductId, quantity = 2 }),
            $"it-{Guid.NewGuid():N}");

        // 1) HTTP 契约：201 + Location + 响应体里的订单号与总价。
        response.StatusCode.ShouldBe(HttpStatusCode.Created);
        response.Headers.Location.ShouldNotBeNull();

        using var body = JsonDocument.Parse(
            await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
        var orderId = body.RootElement.GetProperty("orderId").GetGuid();
        var total = body.RootElement.GetProperty("total").GetDecimal();

        orderId.ShouldNotBe(Guid.Empty);
        total.ShouldBe(1157m);

        // 2) 真的落库：用 Npgsql + Dapper 直接读 PostgreSQL，不信内存里的返回值。
        var status = await ScalarAsync<string>(
            "SELECT status FROM ordering.orders WHERE id = @OrderId;",
            new { OrderId = orderId });
        var totalAmount = await ScalarAsync<decimal>(
            "SELECT total_amount FROM ordering.orders WHERE id = @OrderId;",
            new { OrderId = orderId });

        status.ShouldBe("Draft");
        totalAmount.ShouldBe(1157m);

        // 3) 原子性：Outbox 与订单在同一事务里提交，行数恰好 +1。
        (await CountOutboxAsync()).ShouldBe(outboxBaseline + 1);
    }

    [Fact]
    public async Task Post_with_unpublished_product_returns_conflict_and_writes_nothing()
    {
        var ordersBefore = await CountOrdersAsync();
        var outboxBefore = await CountOutboxAsync();

        // Stub Catalog 对未知商品返回 null → Handler 短路为 ProductUnavailable → 409。
        using var response = await PostOrderAsync(
            NewOrderPayload(
                new { productId = StubCatalogSnapshotReader.KeyboardProductId, quantity = 1 },
                new { productId = StubCatalogSnapshotReader.MissingProductId, quantity = 1 }),
            $"it-{Guid.NewGuid():N}");

        response.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        // 业务拒绝不落任何行：订单与 Outbox 都不应新增。
        (await CountOrdersAsync()).ShouldBe(ordersBefore);
        (await CountOutboxAsync()).ShouldBe(outboxBefore);
    }

    [Fact]
    public async Task Post_replaying_idempotency_key_does_not_write_twice()
    {
        var ordersBefore = await CountOrdersAsync();
        var outboxBefore = await CountOutboxAsync();
        var key = $"it-{Guid.NewGuid():N}";
        var payload = NewOrderPayload(
            new { productId = StubCatalogSnapshotReader.KeyboardProductId, quantity = 1 });

        using var first = await PostOrderAsync(payload, key);
        using var replay = await PostOrderAsync(payload, key);

        // 重放语义：同 key 第二次仍返回 201 与同一订单，但不新增订单或 Outbox 行。
        first.StatusCode.ShouldBe(HttpStatusCode.Created);
        replay.StatusCode.ShouldBe(HttpStatusCode.Created);
        (await ReadOrderIdAsync(replay)).ShouldBe(await ReadOrderIdAsync(first));
        (await CountOrdersAsync()).ShouldBe(ordersBefore + 1);
        (await CountOutboxAsync()).ShouldBe(outboxBefore + 1);
    }

    private async Task<HttpResponseMessage> PostOrderAsync(object payload, string idempotencyKey)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/orders")
        {
            Content = JsonContent.Create(payload),
        };
        request.Headers.Add("Idempotency-Key", idempotencyKey);

        return await _client.SendAsync(request, TestContext.Current.CancellationToken);
    }

    private static async Task<Guid> ReadOrderIdAsync(HttpResponseMessage response)
    {
        using var body = JsonDocument.Parse(
            await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
        return body.RootElement.GetProperty("orderId").GetGuid();
    }

    // 匿名对象按 Minimal API 的 camelCase 序列化；shippingAddress 直接复用 AddressDto。
    private static object NewOrderPayload(params object[] lines) => new
    {
        customerId = Guid.NewGuid(),
        shippingAddress = new AddressDto("李雷", "上海市", "200120", "世纪大道 100 号"),
        lines,
    };

    // Dapper + Npgsql：绕过应用层直接查真实数据库；标量查询足够证明行已落库。
    private async Task<T> ScalarAsync<T>(string sql, object? parameters = null)
    {
        await using var connection = new NpgsqlConnection(postgres.PostgresConnectionString);
        return (await connection.ExecuteScalarAsync<T>(sql, parameters))!;
    }

    private Task<long> CountOrdersAsync() =>
        ScalarAsync<long>("SELECT count(*) FROM ordering.orders;");

    private Task<long> CountOutboxAsync() =>
        ScalarAsync<long>("SELECT count(*) FROM ordering.outbox_messages;");
}

// WebApplicationFactory 的测试替身只做两件事：换认证、换外部 Catalog 端口。
// 订单库、HTTP 管道、EF Core、Outbox 全部保留真实实现。
public sealed class OrderingApiFactory(PostgresFixture postgres)
    : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:ordering", postgres.PostgresConnectionString);
        builder.UseSetting("ConnectionStrings:messaging", postgres.RabbitMqConnectionString);

        builder.ConfigureTestServices(services =>
        {
            services.AddAuthentication(options =>
                {
                    options.DefaultAuthenticateScheme = TestAuthHandler.SchemeName;
                    options.DefaultChallengeScheme = TestAuthHandler.SchemeName;
                })
                .AddScheme<AuthenticationSchemeOptions, TestAuthHandler>(
                    TestAuthHandler.SchemeName, _ => { });

            services.RemoveAll<ICatalogSnapshotReader>();
            services.AddSingleton<ICatalogSnapshotReader>(new StubCatalogSnapshotReader());
        });
    }

    // Testcontainers 每次给出空库：启动后先跑 EF 迁移建 schema，再让用例发请求。
    protected override IHost CreateHost(IHostBuilder builder)
    {
        var host = base.CreateHost(builder);

        using var scope = host.Services.CreateScope();
        scope.ServiceProvider
            .GetRequiredService<OrderingDbContext>()
            .Database.Migrate();

        return host;
    }
}

// 测试认证：不发真实 JWT，直接签发端点策略需要的 scope claims。
public sealed class TestAuthHandler(
    IOptionsMonitor<AuthenticationSchemeOptions> options,
    ILoggerFactory logger,
    UrlEncoder encoder)
    : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    public const string SchemeName = "Test";

    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        var claims = new[]
        {
            new Claim("scope", "orders.write"),
            new Claim("scope", "orders.read"),
        };

        var identity = new ClaimsIdentity(claims, SchemeName);
        var ticket = new AuthenticationTicket(new ClaimsPrincipal(identity), SchemeName);

        return Task.FromResult(AuthenticateResult.Success(ticket));
    }
}

// 外部 Catalog 的桩：只认识键盘与腕托；其余商品返回 null，用来触发 409。
internal sealed class StubCatalogSnapshotReader : ICatalogSnapshotReader
{
    public static readonly Guid KeyboardProductId =
        Guid.Parse("2f8a6c4e-1b3d-4e7f-9a0c-5d2b8e1f3a6c");

    public static readonly Guid WristRestProductId =
        Guid.Parse("7c1e9d3a-4f2b-4a6c-8d0e-3b5a9f2c6e8d");

    public static readonly Guid MissingProductId =
        Guid.Parse("b4d2e6f8-3a1c-4c9e-9f7b-6a0d2e4c8f1a");

    private static readonly IReadOnlyDictionary<Guid, ProductSnapshot> Catalog =
        new Dictionary<Guid, ProductSnapshot>
        {
            [KeyboardProductId] = new ProductSnapshot(
                new ProductId(KeyboardProductId), "键盘", Money.Cny(899m), IsPublished: true),
            [WristRestProductId] = new ProductSnapshot(
                new ProductId(WristRestProductId), "腕托", Money.Cny(129m), IsPublished: true),
        };

    public Task<ProductSnapshot?> GetAsync(
        ProductId productId,
        CancellationToken cancellationToken)
        => Task.FromResult(Catalog.GetValueOrDefault(productId.Value));
}`,
}
