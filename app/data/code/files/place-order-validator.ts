import type { SourceFile } from '../types'

export const placeOrderValidatorSourceFile: SourceFile = {
  id: 'validation',
  name: 'PlaceOrderValidator.cs',
  path: 'src/Services/Ordering/Nexus.Ordering.Application/Orders/PlaceOrderValidator.cs',
  project: 'Nexus.Ordering.Application',
  layer: 'application',
  summary: 'FluentValidation 规则由 Wolverine 自动发现；UnitOfWorkMiddleware 用 Before / After / Finally 约定管理事务边界，只包裹 ICommand。组合根注册见 Program.cs。',
  tags: ['FluentValidation', 'Wolverine middleware'],
  code: `namespace Nexus.Ordering.Application.Orders;

public sealed class PlaceOrderValidator : AbstractValidator<PlaceOrderCommand>
{
    public PlaceOrderValidator()
    {
        RuleFor(command => command.CustomerId)
            .NotEmpty();

        RuleFor(command => command.Lines)
            .NotEmpty()
            .Must(lines => lines.Count <= 50)
            .WithMessage("单个订单最多 50 行商品。");

        RuleForEach(command => command.Lines)
            .ChildRules(line =>
            {
                line.RuleFor(item => item.Quantity)
                    .InclusiveBetween(1, 99);

                line.RuleFor(item => item.ProductId)
                    .NotEmpty();
            });
    }
}

// 由组合根注册，只包裹 ICommand：BeforeAsync 开启事务，
// AfterAsync 保存并提交，FinallyAsync 释放事务。
public sealed class UnitOfWorkMiddleware
{
    public static Task<IUnitOfWorkTransaction> BeforeAsync(
        IUnitOfWork unitOfWork,
        CancellationToken cancellationToken)
        => unitOfWork.BeginTransactionAsync(cancellationToken);

    public static async Task AfterAsync(
        IUnitOfWork unitOfWork,
        IUnitOfWorkTransaction transaction,
        CancellationToken cancellationToken)
    {
        await unitOfWork.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }

    public static Task FinallyAsync(IUnitOfWorkTransaction transaction)
        => transaction.DisposeAsync().AsTask();
}`,
}
