import type { SourceFile } from '../types'

export const efOrderRepositorySourceFile: SourceFile = {
  id: 'repository-impl',
  name: 'EfOrderRepository.cs',
  path: 'src/Services/Ordering/Nexus.Ordering.Infrastructure/Persistence/EfOrderRepository.cs',
  project: 'Nexus.Ordering.Infrastructure',
  layer: 'infrastructure',
  summary: '端口的适配器。加载整个聚合（含子实体），不暴露 IQueryable，不给上层拼 SQL 的机会；过期清理只针对 Draft。',
  tags: ['adapter', 'repository'],
  code: `namespace Nexus.Ordering.Infrastructure.Persistence;

internal sealed class EfOrderRepository(OrderingDbContext db)
    : IOrderRepository
{
    public Task<Order?> GetAsync(
        OrderId orderId,
        CancellationToken cancellationToken)
    {
        return db.Orders
            .Include(order => order.Lines)
            .FirstOrDefaultAsync(
                order => order.Id == orderId,
                cancellationToken);
    }

    public async Task<IReadOnlyList<Order>> GetDraftOlderThanAsync(
        DateTimeOffset threshold,
        CancellationToken cancellationToken)
    {
        return await db.Orders
            .Include(order => order.Lines)
            .Where(order => order.Status == OrderStatus.Draft
                         && order.CreatedAt < threshold)
            .OrderBy(order => order.CreatedAt)
            .Take(100)
            .ToListAsync(cancellationToken);
    }

    public void Add(Order order) => db.Orders.Add(order);

    public void Remove(Order order) => db.Orders.Remove(order);
}`,
}
