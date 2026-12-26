import type { SourceFile } from '../types'

export const orderingDbContextSourceFile: SourceFile = {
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
}
