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
  placeOrderHandlerSourceFile, placeOrderValidatorSourceFile, programSourceFile,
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
