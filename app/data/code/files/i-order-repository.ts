import type { SourceFile } from '../types'

export const iOrderRepositorySourceFile: SourceFile = {
  id: 'repository',
  name: 'IOrderRepository.cs',
  path: 'src/Services/Ordering/Nexus.Ordering.Domain/Orders/IOrderRepository.cs',
  project: 'Nexus.Ordering.Domain',
  layer: 'domain',
  summary: '仓储是领域层的端口，不是通用 CRUD。只暴露聚合需要的操作（读取、清理过期 Draft、Add / Remove），基础设施层提供适配器。',
  tags: ['port', 'dependency inversion'],
  code: `namespace Nexus.Ordering.Domain.Orders;

public interface IOrderRepository
{
    Task<Order?> GetAsync(OrderId orderId, CancellationToken cancellationToken);

    Task<IReadOnlyList<Order>> GetDraftOlderThanAsync(
        DateTimeOffset threshold,
        CancellationToken cancellationToken);

    void Add(Order order);

    void Remove(Order order);
}

public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken);

    Task<IUnitOfWorkTransaction> BeginTransactionAsync(
        CancellationToken cancellationToken);
}

public interface IUnitOfWorkTransaction : IAsyncDisposable
{
    Task CommitAsync(CancellationToken cancellationToken);

    Task RollbackAsync(CancellationToken cancellationToken);
}`,
}
