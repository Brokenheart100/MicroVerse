import { describe, expect, it } from 'vitest'
import { architectureTestSample, compositionRootSample, dipTabs, portSample } from '../../app/data/architecture'
import { commandSample, cqrsSamples, projectionSample, querySample, validationSample } from '../../app/data/cqrs'
import { aggregateParts } from '../../app/data/ddd'
import { orderSnippet } from '../../app/data/home'
import {
  dependencyTestsSourceFile, efOrderRepositorySourceFile, getOrderHandlerSourceFile, iOrderRepositorySourceFile,
  moneySourceFile, orderConfirmSnippet, orderConfigurationSourceFile, orderConfirmedHandlerSourceFile,
  orderEventsSourceFile, orderLineSourceFile, orderSourceFile, ordersEndpointsSourceFile,
  placeOrderEndpointExcerpt, placeOrderHandlerSourceFile, placeOrderValidatorSourceFile, programSourceFile,
} from '../../app/data/code'
import { extractMethod, paramName, propertyNames, recordParams } from './helpers/csharp-source'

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
