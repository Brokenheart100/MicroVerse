import type { SourceFile } from '../types'

export const orderConfirmedHandlerSourceFile: SourceFile = {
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
}
