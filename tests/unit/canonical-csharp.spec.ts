import { describe, expect, it } from 'vitest'
import { sagaNotes } from '../../app/data/distributed'
import {
  efOrderRepositorySourceFile, iOrderRepositorySourceFile, moneySourceFile, orderConfigurationSourceFile,
  orderEventsSourceFile, orderLineSourceFile, orderSourceFile, orderTestsSourceFile,
} from '../../app/data/code'
import { LEGACY_BUS, PENDING, extractMethod, readDataSourceFiles } from './helpers/csharp-source'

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
