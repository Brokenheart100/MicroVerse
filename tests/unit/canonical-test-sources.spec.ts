import { describe, expect, it } from 'vitest'
import { compositionRootSample, dipTabs } from '../../app/data/architecture'
import {
  placeOrderEndpointTestsSourceFile, placeOrderHandlerSourceFile, placeOrderHandlerTestsSourceFile,
  postgresFixtureSourceFile, programSourceFile, sourceFiles,
} from '../../app/data/code'
import { LEGACY_BUS, PENDING, callArguments, codeLineCount, extractMethod } from './helpers/csharp-source'

describe('canonical C# test sources', () => {
  it('keeps the testing samples sourced from canonical xUnit and fixture files', () => {
    expect([
      placeOrderHandlerTestsSourceFile, postgresFixtureSourceFile, placeOrderEndpointTestsSourceFile,
    ].map(({ id, name, path, project, layer }) => ({ id, name, path, project, layer }))).toEqual([
      {
        id: 'place-handler-tests', name: 'PlaceOrderHandlerTests.cs',
        path: 'tests/Nexus.Ordering.Application.Tests/Orders/PlaceOrderHandlerTests.cs',
        project: 'Nexus.Ordering.Application.Tests', layer: 'tests',
      },
      {
        id: 'postgres-fixture', name: 'PostgresFixture.cs',
        path: 'tests/Nexus.Ordering.IntegrationTests/Fixtures/PostgresFixture.cs',
        project: 'Nexus.Ordering.IntegrationTests', layer: 'tests',
      },
      {
        id: 'order-endpoint-tests', name: 'PlaceOrderEndpointTests.cs',
        path: 'tests/Nexus.Ordering.IntegrationTests/Orders/PlaceOrderEndpointTests.cs',
        project: 'Nexus.Ordering.IntegrationTests', layer: 'tests',
      },
    ])
    // 三个新文件进入 /code 的测试分组，顺序与 /code 阅读路径一致：先快后慢，夹具在集成测试之前。
    expect(sourceFiles.slice(-6).map((file) => file.id)).toEqual([
      'program', 'order-tests', 'place-handler-tests', 'architecture-tests', 'postgres-fixture', 'order-endpoint-tests',
    ])
    // 教学切片控制在约定行数内：足够讲清一段完整故事，又不至于变成一堵代码墙。
    expect(codeLineCount(placeOrderHandlerTestsSourceFile.code)).toBeGreaterThanOrEqual(190)
    expect(codeLineCount(placeOrderHandlerTestsSourceFile.code)).toBeLessThanOrEqual(240)
    expect(codeLineCount(postgresFixtureSourceFile.code)).toBeGreaterThanOrEqual(50)
    expect(codeLineCount(postgresFixtureSourceFile.code)).toBeLessThanOrEqual(75)
    expect(codeLineCount(placeOrderEndpointTestsSourceFile.code)).toBeGreaterThanOrEqual(190)
    expect(codeLineCount(placeOrderEndpointTestsSourceFile.code)).toBeLessThanOrEqual(260)
    for (const file of [placeOrderHandlerTestsSourceFile, postgresFixtureSourceFile, placeOrderEndpointTestsSourceFile]) {
      expect(file.summary.length, file.id).toBeGreaterThan(20)
      expect(file.tags.length, file.id).toBeGreaterThanOrEqual(3)
      expect(file.code.length, file.id).toBeGreaterThan(1000)
      expect(file.code, file.id).not.toMatch(LEGACY_BUS)
      expect(file.code, file.id).not.toMatch(PENDING)
    }

    // 用例测试：真实 Handler + 真实聚合，只有端口是手写 fake；不碰 EF Core / HTTP / 容器。
    const handleBody = extractMethod(placeOrderHandlerSourceFile.code, '    public static async Task<PlaceOrderResult> Handle(')
    const canonicalParams = handleBody
      .slice(handleBody.indexOf('(') + 1, handleBody.indexOf(')'))
      .split(',')
      .map((part) => part.trim().split(/\s+/).at(-1))
    expect(canonicalParams).toEqual(['command', 'orders', 'catalog', 'idempotency', 'clock', 'cancellationToken'])
    const tests = placeOrderHandlerTestsSourceFile.code
    expect(tests).toContain('public sealed class PlaceOrderHandlerTests')
    for (const name of [
      'Handle_creates_order_from_catalog_snapshots',
      'Handle_unpublished_product_returns_product_unavailable',
      'Handle_empty_lines_returns_domain_error',
      'Handle_replaying_idempotency_key_returns_first_result',
    ]) expect(tests, name).toContain('public async Task ' + name + '()')
    expect(tests.match(/\[Fact\]/g)?.length ?? 0).toBeGreaterThanOrEqual(4)
    // 每个调用都按规范 Handler 的参数顺序传：command, orders, catalog, idempotency, clock, ct。
    const handleCalls = callArguments(tests, 'PlaceOrderHandler.Handle(')
    expect(handleCalls.length).toBeGreaterThanOrEqual(5)
    for (const args of handleCalls) {
      expect(args).toHaveLength(6)
      expect(args.slice(0, 5)).toEqual(canonicalParams.slice(0, 5))
      expect(args[5]).toBe('ct')
    }
    expect(tests).toContain('TestContext.Current.CancellationToken')
    expect(tests.match(/var ct = TestContext\.Current\.CancellationToken;/g)?.length ?? 0).toBeGreaterThanOrEqual(4)
    for (const symbol of [
      'OrderErrors.Empty', 'PlaceOrderStatus.Created', 'PlaceOrderStatus.ProductUnavailable', 'PlaceOrderStatus.Invalid',
      'OrderStatus.Draft', 'orders.Added.ShouldHaveSingleItem()', 'orders.Added.ShouldBeEmpty()',
      'idempotency.SaveCount.ShouldBe(0)', 'idempotency.Saved.ShouldContainKey(IdempotencyKey)',
      'catalog.Requested.ShouldBe([KeyboardId, OffShelfId])', 'replay.ShouldBe(first)',
      'private sealed class FakeCatalogSnapshotReader : ICatalogSnapshotReader',
      'private sealed class FakeIdempotencyStore : IIdempotencyStore',
      'private sealed class InMemoryOrderRepository : IOrderRepository',
      'private sealed class FixedClock(DateTimeOffset utcNow) : IClock',
      'public Task<IReadOnlyList<Order>> GetDraftOlderThanAsync(',
      'new ProductSnapshot(',
    ]) expect(tests, symbol).toContain(symbol)
    for (const forbidden of [
      'Thread.Sleep', 'Task.Delay', 'Substitute', 'Mock<', 'Moq', 'NSubstitute', 'NotImplementedException',
      'DbContext', 'HttpClient', 'OrderStatus.Pending',
    ]) expect(tests, forbidden).not.toContain(forbidden)
    expect(tests).not.toMatch(/ShouldThrow<DomainException>/)

    // 集成夹具：xUnit v3 的 ValueTask 生命周期 + 每个测试程序集共享一组 Testcontainers 容器。
    const fixture = postgresFixtureSourceFile.code
    for (const symbol of [
      'public sealed class PostgresFixture : IAsyncLifetime',
      'new PostgreSqlBuilder("postgres:17-alpine")', '.WithDatabase("ordering")',
      '.WithUsername("nexus")', '.WithPassword("nexus")', 'new RabbitMqBuilder("rabbitmq:4-alpine")',
      '_postgres.GetConnectionString()', '_rabbitMq.GetConnectionString()',
      'public async ValueTask InitializeAsync()', 'public async ValueTask DisposeAsync()',
      'await Task.WhenAll(_postgres.StartAsync(), _rabbitMq.StartAsync());',
      '_postgres.DisposeAsync().AsTask()', '_rabbitMq.DisposeAsync().AsTask()',
      '[CollectionDefinition(Name)]',
      'public sealed class IntegrationCollection : ICollectionFixture<PostgresFixture>',
      'public const string Name = "integration";',
    ]) expect(fixture, symbol).toContain(symbol)
    for (const forbidden of ['Thread.Sleep', 'Task.Delay', 'NotImplementedException'])
      expect(fixture, forbidden).not.toContain(forbidden)

    // 组合根末尾暴露 Program 入口类型，WebApplicationFactory<Program> 才能看见它；DIP 样例复用同一段文本。
    const program = programSourceFile.code
    expect(program).toBe(compositionRootSample)
    expect(program).toContain('app.Run();')
    expect(program).toContain('// WebApplicationFactory<Program> 需要可见的入口类型。')
    expect(program).toContain('public partial class Program { }')
    expect(program.indexOf('app.Run();')).toBeLessThan(program.indexOf('public partial class Program { }'))
    expect(program.trimEnd().endsWith('public partial class Program { }')).toBe(true)
    expect(dipTabs.find((tab) => tab.id === 'composition')?.code).toContain('public partial class Program { }')
  })

  it('keeps the endpoint integration suite on real PostgreSQL, HTTP and Outbox', () => {
    const tests = placeOrderEndpointTestsSourceFile.code
    for (const symbol of [
      'public sealed class OrderingApiFactory(PostgresFixture postgres)',
      ': WebApplicationFactory<Program>',
      'protected override void ConfigureWebHost(IWebHostBuilder builder)',
      'builder.UseEnvironment("Testing");',
      'builder.UseSetting("ConnectionStrings:ordering", postgres.PostgresConnectionString);',
      'builder.UseSetting("ConnectionStrings:messaging", postgres.RabbitMqConnectionString);',
      'builder.ConfigureTestServices(services =>',
      'services.RemoveAll<ICatalogSnapshotReader>();',
      'services.AddSingleton<ICatalogSnapshotReader>(new StubCatalogSnapshotReader());',
      'protected override IHost CreateHost(IHostBuilder builder)',
      '.Database.Migrate();',
      'public sealed class TestAuthHandler(',
      ': AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)',
      'public const string SchemeName = "Test";',
      'new Claim("scope", "orders.write")', 'new Claim("scope", "orders.read")',
      'internal sealed class StubCatalogSnapshotReader : ICatalogSnapshotReader',
      'new ProductSnapshot(', 'IsPublished: true',
      '[Collection(IntegrationCollection.Name)]',
      'public sealed class PlaceOrderEndpointTests(PostgresFixture postgres) : IAsyncLifetime',
      'public ValueTask InitializeAsync()', 'public async ValueTask DisposeAsync()',
      'private readonly OrderingApiFactory _factory = new(postgres);',
      'new NpgsqlConnection(postgres.PostgresConnectionString)',
      'ExecuteScalarAsync<T>',
      'SELECT status FROM ordering.orders WHERE id = @OrderId;',
      'SELECT total_amount FROM ordering.orders WHERE id = @OrderId;',
      'SELECT count(*) FROM ordering.orders;',
      'SELECT count(*) FROM ordering.outbox_messages;',
      'status.ShouldBe("Draft");', 'totalAmount.ShouldBe(1157m);',
      'orderId.ShouldNotBe(Guid.Empty);', 'total.ShouldBe(1157m);',
      'response.StatusCode.ShouldBe(HttpStatusCode.Created);',
      'response.StatusCode.ShouldBe(HttpStatusCode.Conflict);',
      'outboxBaseline + 1', 'Idempotency-Key', 'JsonDocument.Parse(',
      'GetProperty("orderId")', 'GetProperty("total")',
      'new AddressDto("李雷", "上海市", "200120", "世纪大道 100 号")',
      '真实 PostgreSQL', 'EF InMemory',
    ]) expect(tests, symbol).toContain(symbol)
    for (const name of [
      'Post_persists_order_and_outbox_message',
      'Post_with_unpublished_product_returns_conflict_and_writes_nothing',
    ]) expect(tests, name).toContain('public async Task ' + name + '()')
    expect(tests.match(/\[Fact\]/g)?.length ?? 0).toBeGreaterThanOrEqual(2)
    for (const forbidden of [
      'Thread.Sleep', 'Task.Delay', 'UseInMemoryDatabase', 'PlaceOrderResponse', 'Substitute', 'Mock<',
    ]) expect(tests, forbidden).not.toContain(forbidden)
    // Outbox 基线在 POST 之前读取，原子性断言在同一测试里对基线 +1。
    const baselineAt = tests.indexOf('var outboxBaseline = await CountOutboxAsync();')
    const postAt = tests.indexOf('using var response = await PostOrderAsync(')
    const outboxAssertAt = tests.indexOf('(await CountOutboxAsync()).ShouldBe(outboxBaseline + 1);')
    expect(baselineAt).toBeGreaterThanOrEqual(0)
    expect(postAt).toBeGreaterThan(baselineAt)
    expect(outboxAssertAt).toBeGreaterThan(postAt)
  })
})
