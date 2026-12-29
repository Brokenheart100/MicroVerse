import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { architectureTestSample, compositionRootSample, dipTabs, portSample } from '../../app/data/architecture'
import { commandSample, cqrsSamples, projectionSample, querySample, validationSample } from '../../app/data/cqrs'
import { aggregateParts } from '../../app/data/ddd'
import { sagaNotes } from '../../app/data/distributed'
import { orderSnippet } from '../../app/data/home'
import {
  dependencyTestsSourceFile, efOrderRepositorySourceFile, getOrderHandlerSourceFile,
  iOrderRepositorySourceFile, moneySourceFile, orderConfirmSnippet, orderConfigurationSourceFile,
  orderConfirmedHandlerSourceFile, orderEventsSourceFile, orderLineSourceFile, orderSourceFile,
  orderTestsSourceFile, ordersEndpointsSourceFile, placeOrderEndpointExcerpt,
  placeOrderEndpointTestsSourceFile, placeOrderHandlerSourceFile, placeOrderHandlerTestsSourceFile,
  placeOrderValidatorSourceFile, postgresFixtureSourceFile, programSourceFile, sourceFiles,
} from '../../app/data/code'
interface DataFile {
  relativePath: string
  source: string
}
const LEGACY_BUS = /\bISender\b|\bIMediator\b|\bIPipelineBehavior\b|\bsender\.Send\b|\bMediatR\b/i
const PENDING = /\bPending\b/
const dataRoot = fileURLToPath(new URL('../../app/data', import.meta.url))
function readDataSourceFiles(): DataFile[] {
  const files: DataFile[] = []
  const walk = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name)
      if (entry.isDirectory()) walk(path)
      else if (entry.isFile() && entry.name.endsWith('.ts'))
        files.push({ relativePath: relative(dataRoot, path).split('\\').join('/'), source: readFileSync(path, 'utf8') })
    }
  }
  walk(dataRoot)
  return files
}
function extractMethod(source: string, signature: string): string {
  const start = source.indexOf(signature)
  if (start < 0) throw new Error('missing signature: ' + signature)
  const open = source.indexOf('{', start)
  let depth = 0
  for (let index = open; index < source.length; index++) {
    const char = source[index]
    if (char === '{') depth++
    if (char === '}' && --depth === 0) return source.slice(start, index + 1)
  }
  throw new Error('unclosed signature: ' + signature)
}
function recordParams(source: string, recordName: string): string[] {
  const body = new RegExp('record ' + recordName + '\\(([\\s\\S]*?)\\);').exec(source)?.[1]
  if (!body) throw new Error('missing record: ' + recordName)
  return body.split(',').map((part) => part.trim().replace(/\s+/g, ' ')).filter(Boolean)
}
function paramName(param: string): string {
  return param.slice(param.lastIndexOf(' ') + 1)
}
function propertyNames(source: string, className: string): string[] {
  const start = source.indexOf('class ' + className)
  if (start < 0) throw new Error('missing class: ' + className)
  const open = source.indexOf('{', start)
  const body = extractMethod(source, source.slice(start, open + 1))
  const pattern = /public\s+[\w?<>]+\s+(\w+)\s*\{\s*get;\s*set;\s*\}/g
  const names: string[] = []
  for (let match = pattern.exec(body); match; match = pattern.exec(body)) names.push(match[1]!)
  return names
}
function codeLineCount(source: string): number {
  return source.split('\n').length
}
function callArguments(source: string, callee: string): string[][] {
  const calls: string[][] = []
  for (let at = source.indexOf(callee); at >= 0; at = source.indexOf(callee, at + callee.length)) {
    let depth = 1
    let index = at + callee.length
    const start = index
    for (; index < source.length && depth > 0; index++) {
      if (source[index] === '(') depth++
      else if (source[index] === ')') depth--
    }
    if (depth !== 0) throw new Error('unclosed invocation: ' + callee)
    calls.push(
      source.slice(start, index - 1)
        .split(',')
        .map((part) => part.replace(/\s+/g, ' ').trim())
        .filter(Boolean),
    )
  }
  return calls
}
const dataFiles = readDataSourceFiles()

describe('canonical C# teaching corpus', () => {
  it('contains no retired mediator vocabulary anywhere under app/data', () => {
    const offenders = dataFiles.filter((file) => LEGACY_BUS.test(file.source)).map((file) => file.relativePath)
    expect(offenders).toEqual([])
  })

  it('never reintroduces OrderStatus.Pending outside the Draft model', () => {
    const offenders = dataFiles.filter((file) => PENDING.test(file.source)).map((file) => file.relativePath)
    expect(offenders).toEqual([])
    expect(orderSourceFile.code).toContain('OrderStatus.Draft')
    expect(efOrderRepositorySourceFile.code).toContain('OrderStatus.Draft')
    expect(orderTestsSourceFile.code).toContain('OrderStatus.Draft')
    expect(sagaNotes.find((note) => note.title === '语义锁')?.detail).toContain('Draft')
  })

  it('keeps Order on the Result-based Draft lifecycle', () => {
    const code = orderSourceFile.code
    const symbols = [
      'OrderStatus.Draft', 'OrderStatus.Confirmed', 'OrderStatus.Paid', 'OrderStatus.Shipped',
      'OrderStatus.Completed', 'OrderStatus.Cancelled', 'public static Result<Order> Place(',
      'public Result AddLine(', 'public Result ChangeQuantity(OrderLineId lineId, int quantity)',
      'public Result Confirm(IClock clock)', 'public Result MarkPaid(IClock clock)',
      'public Result Ship(IClock clock)', 'public Result Complete(IClock clock)',
      'public Result Cancel(string reason, IClock clock)', 'new OrderPlaced(', 'new OrderConfirmed(',
      'new OrderPaid(', 'new OrderShipped(', 'new OrderCompleted(', 'new OrderCancelled(',
    ]
    for (const symbol of symbols) expect(code, symbol).toContain(symbol)
    expect(code).not.toMatch(/\bthrow\b/)
    expect(code).toContain('StockRejected')
    expect(code).toContain('RefundIssued')
    // Only cancellation from outside Shipped / Completed / Cancelled is rejected; Draft / Confirmed / Paid pass.
    const cancel = extractMethod(code, '    public Result Cancel(string reason, IClock clock)')
    for (const status of ['Shipped', 'Completed', 'Cancelled']) expect(cancel).toContain('OrderStatus.' + status)
    for (const status of ['Draft', 'Confirmed', 'Paid']) expect(cancel).not.toContain('OrderStatus.' + status)
    expect(cancel).toContain('OrderErrors.CannotCancel')
  })

  it('matches the DDD chapter on OrderLine, Money, events and EF mapping', () => {
    const line = orderLineSourceFile.code
    for (const symbol of [
      'public sealed class OrderLine : Entity<OrderLineId>', 'internal static Result<OrderLine> Create(',
      'internal Result ChangeQuantity(int quantity)', 'public Money Subtotal => UnitPrice.Multiply(Quantity);',
      'if (quantity is < 1 or > 99)', 'return OrderErrors.InvalidQuantity;',
    ]) expect(line, symbol).toContain(symbol)
    expect(line).not.toMatch(/\bthrow\b/)
    for (const symbol of [
      'public static Money Of(decimal amount, string currency)', 'public static Money Zero(string currency)',
      'public static Money Cny(decimal amount)', 'public Money Add(Money other)', 'public Money Multiply(int quantity)',
      'public static Money operator +', 'public static Money operator *',
    ]) expect(moneySourceFile.code, symbol).toContain(symbol)
    expect(moneySourceFile.path).toMatch(/Nexus\.Ordering\.Domain\/Shared\/Money\.cs$/)
    for (const eventName of [
      'OrderPlaced', 'OrderConfirmed', 'OrderPaid', 'OrderShipped', 'OrderCompleted',
      'OrderCancelled', 'OrderLineAdded', 'OrderLineQuantityChanged',
    ]) expect(orderEventsSourceFile.code).toContain('public sealed record ' + eventName + '(')
    expect(orderEventsSourceFile.code).toContain('DateTimeOffset OccurredAt) : IDomainEvent;')
    const mapping = orderConfigurationSourceFile.code
    for (const symbol of [
      'builder.OwnsOne(order => order.Total', 'builder.OwnsOne(order => order.ShippingAddress',
      'builder.OwnsMany(order => order.Lines', 'line.ToTable("order_lines", "ordering")', 'row_version', '.IsRowVersion()',
    ]) expect(mapping, symbol).toContain(symbol)
    expect(mapping).not.toContain('xmin')
  })

  it('keeps one IOrderRepository API and a working lifecycle test suite', () => {
    const port = iOrderRepositorySourceFile.code
    for (const symbol of [
      'Task<Order?> GetAsync(OrderId orderId, CancellationToken cancellationToken);',
      'Task<IReadOnlyList<Order>> GetDraftOlderThanAsync(', 'void Add(Order order);',
      'void Remove(Order order);', 'public interface IUnitOfWork',
      'Task<int> SaveChangesAsync(CancellationToken cancellationToken);',
    ]) expect(port, symbol).toContain(symbol)
    expect(port).not.toContain('FindAsync')
    expect(port).not.toContain('Pending')
    const adapter = efOrderRepositorySourceFile.code
    expect(adapter).toContain('internal sealed class EfOrderRepository(OrderingDbContext db)')
    expect(adapter).toContain('public async Task<IReadOnlyList<Order>> GetDraftOlderThanAsync(')
    expect(adapter).toContain('order.Status == OrderStatus.Draft')
    expect(adapter).toContain('.Include(order => order.Lines)')
    expect(adapter).not.toContain('Pending')
    const tests = orderTestsSourceFile.code
    expect(tests).not.toContain('OrderStatus.Pending')
    expect(tests).not.toMatch(/ShouldThrow<DomainException>/)
    for (const name of [
      'Place_with_no_lines_returns_empty_error', 'Cancel_after_shipped_is_rejected',
      'Cancel_confirmed_order_for_stock_rejection', 'Cancel_paid_order_after_refund',
      'Ship_and_complete_follow_the_forward_lifecycle',
    ]) expect(tests).toContain(name)
    // The shipped-cancellation test must actually walk Confirm -> MarkPaid -> Ship before Cancel.
    const shipped = extractMethod(tests, 'public void Cancel_after_shipped_is_rejected()')
    const steps = ['order.Confirm(Clock)', 'order.MarkPaid(Clock)', 'order.Ship(Clock)', 'order.Cancel(']
      .map((step) => shipped.indexOf(step))
    for (let index = 0; index < steps.length; index++) expect(steps[index]).toBeGreaterThanOrEqual(0)
    for (let index = 1; index < steps.length; index++) expect(steps[index]).toBeGreaterThan(steps[index - 1]!)
    expect(shipped).toContain('OrderErrors.CannotCancel')
    const changed = extractMethod(tests, 'public void ChangeQuantity_recalculates_subtotal_and_total()')
    expect(changed).toContain('order.ChangeQuantity(line.Id, 2)')
    expect(changed).toContain('order.Total.Amount.ShouldBe(2056m)')
  })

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

describe('chapter samples reuse the canonical sources', () => {
  it('serves every DDD aggregate part from /code instead of a second copy', () => {
    expect(aggregateParts.map((part) => part.id)).toEqual(['order', 'line', 'money', 'event', 'mapping'])
    const part = (id: string) => aggregateParts.find((item) => item.id === id)!
    expect(part('order').code).toBe(orderSourceFile.code)
    expect(part('line').code).toBe(orderLineSourceFile.code)
    expect(part('money').code).toBe(moneySourceFile.code)
    expect(part('event').code).toBe(orderEventsSourceFile.code)
    expect(part('mapping').code).toBe(orderConfigurationSourceFile.code)
    expect(part('order').file).toContain('Orders / Order.cs')
    expect(part('line').file).toContain('Orders / OrderLine.cs')
    expect(part('money').file).toContain('Shared / Money.cs')
    expect(part('event').name).toBe('OrderEvents')
    expect(part('event').file).toContain('Orders / OrderEvents.cs')
    expect(part('mapping').file).toContain('Persistence / OrderConfiguration.cs')
    for (const item of aggregateParts) {
      expect(item.code.length, item.id).toBeGreaterThan(80)
      expect(item.points.length, item.id).toBeGreaterThanOrEqual(3)
    }
  })

  it('composes ports, composition root and architecture tests from canonical files', () => {
    expect(portSample).toContain(iOrderRepositorySourceFile.code)
    expect(portSample).toContain(efOrderRepositorySourceFile.code)
    expect(portSample).toContain('GetDraftOlderThanAsync(')
    expect(portSample).not.toContain('FindAsync')
    expect(dipTabs.find((tab) => tab.id === 'ports')?.code).toBe(portSample)
    expect(programSourceFile.code).toBe(compositionRootSample)
    expect(dependencyTestsSourceFile.code).toBe(architectureTestSample)
    expect(dipTabs.find((tab) => tab.id === 'composition')?.code).toBe(compositionRootSample)
    expect(dipTabs.find((tab) => tab.id === 'tests')?.code).toBe(architectureTestSample)
    expect(compositionRootSample).toContain('Policies.AddMiddleware<UnitOfWorkMiddleware>')
    expect(compositionRootSample).toContain('app.MapOrderEndpoints();')
    expect(compositionRootSample).toContain('.AddPolicy("orders:write"')
    expect(compositionRootSample).toContain('.AddPolicy("orders:read"')
  })

  it('derives the CQRS command, validation and query tabs from /code', () => {
    expect(cqrsSamples.map((sample) => sample.id)).toEqual(['command', 'validation', 'query', 'projection'])
    expect(cqrsSamples.map((sample) => sample.label)).toEqual([
      '命令与处理器', '校验与事务中间件', '查询侧', '投影器',
    ])
    expect(commandSample.code).toContain(placeOrderHandlerSourceFile.code)
    expect(commandSample.code).toContain(placeOrderEndpointExcerpt)
    for (const symbol of [
      'IMessageBus bus', 'bus.InvokeAsync<PlaceOrderResult>', 'PlaceOrderStatus.Created',
      'PlaceOrderStatus.ProductUnavailable', 'IsPublished', 'SaveAsync',
    ]) expect(commandSample.code, symbol).toContain(symbol)
    expect(commandSample.code).not.toContain('ProductNotFound')
    expect(commandSample.code).not.toContain('FindAsync')
    // The endpoint excerpt is a contiguous slice of the canonical OrdersEndpoints.cs.
    for (const chunk of placeOrderEndpointExcerpt.split('\n\n'))
      expect(ordersEndpointsSourceFile.code, 'excerpt chunk').toContain(chunk)
    expect(placeOrderEndpointExcerpt).toContain('group.MapPost("/", PlaceOrderAsync)')
    expect(placeOrderEndpointExcerpt).not.toContain('GetOrderAsync')
    expect(validationSample.code).toBe(placeOrderValidatorSourceFile.code)
    expect(validationSample.code).toContain('InclusiveBetween(1, 99)')
    for (const forbidden of ['builder.Host', 'UseWolverine', 'AddMiddleware', 'opts.'])
      expect(validationSample.code, forbidden).not.toContain(forbidden)
    expect(querySample.code).toBe(getOrderHandlerSourceFile.code)
    expect(querySample.code).toContain('GetOrderQuery')
    expect(querySample.code).toContain('first.ConfirmedAt')
    expect(querySample.code).not.toContain(': ICommand')
  })

  it('keeps endpoint, handler and result vocabulary aligned', () => {
    const handler = placeOrderHandlerSourceFile.code
    const endpoints = ordersEndpointsSourceFile.code
    const statusEnum = extractMethod(handler, 'public enum PlaceOrderStatus')
    for (const value of ['Created', 'ProductUnavailable', 'Invalid'])
      expect(statusEnum, 'PlaceOrderStatus.' + value).toContain(value)
    expect(handler).toMatch(/new OrderLineDraft\(\s*snapshot\.ProductId,\s*snapshot\.Name,\s*snapshot\.Price,\s*line\.Quantity\)/)
    for (const symbol of [
      'if (snapshot is null || !snapshot.IsPublished)', 'return PlaceOrderResult.ProductUnavailable(line.ProductId);',
      'return PlaceOrderResult.Invalid(placed.Error);',
      'PlaceOrderResult.Created(order.Id.Value, order.Total.Amount)', 'idempotency.SaveAsync(',
    ]) expect(handler, symbol).toContain(symbol)
    for (const symbol of [
      'internal static class OrdersEndpoints', 'public static IEndpointRouteBuilder MapOrderEndpoints(',
      'IMessageBus bus', 'await bus.InvokeAsync<PlaceOrderResult>(', 'await bus.InvokeAsync<OrderDetails?>(',
      'PlaceOrderStatus.Created => Results.Created(', 'PlaceOrderStatus.ProductUnavailable => Results.Problem(',
      'result.Error?.Message',
    ]) expect(endpoints, symbol).toContain(symbol)
    for (const forbidden of ['MapOrders(', 'ISender', 'sender.Send', 'ProductNotFound'])
      expect(endpoints, forbidden).not.toContain(forbidden)
  })

  it('keeps projection handlers on canonical integration events and read-model columns', () => {
    const confirmed = recordParams(orderConfirmedHandlerSourceFile.code, 'OrderConfirmedIntegrationEvent')
    expect(confirmed).toEqual([
      'Guid EventId', 'Guid OrderId', 'decimal TotalAmount', 'string Currency', 'DateTimeOffset OccurredAt',
    ])
    expect(recordParams(projectionSample.code, 'OrderPaidIntegrationEvent')).toEqual(confirmed)
    expect(projectionSample.code).not.toContain('record OrderConfirmedIntegrationEvent')
    for (const field of confirmed.map(paramName))
      expect(projectionSample.code, 'message.' + field).toContain('message.' + field)
    expect(projectionSample.code).not.toMatch(/message\.Total\.(Amount|Currency)/)
    expect(orderConfirmedHandlerSourceFile.code).not.toContain('Total.Amount')
    const queryColumns = recordParams(getOrderHandlerSourceFile.code, 'OrderRow').map(paramName)
    for (const column of ['Id', 'Status', 'TotalAmount', 'Currency', 'CreatedAt', 'ConfirmedAt'])
      expect(queryColumns, 'query OrderRow.' + column).toContain(column)
    const projectionRow = propertyNames(projectionSample.code, 'OrderRow')
    for (const column of ['Id', 'Status', 'TotalAmount', 'Currency', 'CreatedAt', 'ConfirmedAt', 'PaidAt'])
      expect(projectionRow, 'projection OrderRow.' + column).toContain(column)
    for (const sqlColumn of ['o.total_amount', 'o.currency', 'o.created_at', 'o.confirmed_at', 'o.status'])
      expect(querySample.code, sqlColumn).toContain(sqlColumn)
    expect(querySample.code).toContain('FROM ordering.order_details AS o')
    expect(querySample.code).toContain('JOIN ordering.order_lines AS l')
    expect(projectionSample.code).toContain('ordering.order_details')
    expect(projectionSample.code).toContain('readDb.OrderDetails')
    expect(projectionSample.code).not.toContain('readDb.Orders')
    expect(projectionSample.code).toContain('row.ConfirmedAt = message.OccurredAt;')
    expect(projectionSample.code).toContain('row.PaidAt')
  })

  it('slices the home Confirm snippet from the canonical Order source', () => {
    const confirm = extractMethod(orderSourceFile.code, '    public Result Confirm(IClock clock)')
    expect(orderConfirmSnippet).toBe(confirm)
    expect(orderSnippet).toBe(confirm)
    expect(orderSourceFile.code).toContain(orderSnippet)
    expect(orderSnippet.length).toBeLessThan(orderSourceFile.code.length)
    for (const symbol of [
      'public Result Confirm(IClock clock)', 'return OrderErrors.Empty;', 'return OrderErrors.NotDraft;',
      'Status = OrderStatus.Confirmed;', 'new OrderConfirmed(Id, Total, clock.UtcNow)',
    ]) expect(orderSnippet, symbol).toContain(symbol)
    expect(orderSnippet).not.toContain('Pending')
    expect(orderSnippet).not.toMatch(/\bthrow\b/)
  })
})
