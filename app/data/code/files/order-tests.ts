import type { SourceFile } from '../types'

export const orderTestsSourceFile: SourceFile = {
  id: 'order-tests',
  name: 'OrderTests.cs',
  path: 'tests/Nexus.Ordering.Domain.Tests/Orders/OrderTests.cs',
  project: 'Nexus.Ordering.Domain.Tests',
  layer: 'tests',
  summary: '聚合单元测试：不碰数据库、不碰容器。每个测试只描述一条不变式或一次状态迁移，覆盖 Draft → Confirmed → Paid → Shipped → Completed 与取消分支。',
  tags: ['xUnit', 'Shouldly', 'unit test'],
  code: `namespace Nexus.Ordering.Domain.Tests.Orders;

public sealed class OrderTests
{
    private static readonly IClock Clock =
        new FakeClock(new DateTimeOffset(2026, 03, 14, 9, 30, 0, TimeSpan.Zero));

    private static readonly CustomerId Customer =
        new(Guid.Parse("6a2f5c1e-8f4b-4a0e-9c3d-2b1a7e6f9d10"));

    private static readonly Address Address = Address.Create(
        new AddressDto("李雷", "上海市", "200120", "世纪大道 100 号"));

    [Fact]
    public void Place_with_no_lines_returns_empty_error()
    {
        var result = Order.Place(
            OrderId.New(), Customer, Address, [], Clock);

        result.IsFailure.ShouldBeTrue();
        result.Error.ShouldBe(OrderErrors.Empty);
    }

    [Fact]
    public void Place_computes_total_and_starts_as_draft()
    {
        var order = PlaceOrder();

        order.Total.Amount.ShouldBe(1157m);
        order.Status.ShouldBe(OrderStatus.Draft);
        order.DomainEvents.ShouldContainSingle()
            .ShouldBeOfType<OrderPlaced>();
    }

    [Fact]
    public void AddLine_on_draft_updates_total_and_raises_event()
    {
        var order = PlaceOrder();

        var result = order.AddLine(
            ProductId.New(), "腕托", Money.Cny(49m), 1);

        result.IsSuccess.ShouldBeTrue();
        order.Total.Amount.ShouldBe(1206m);
        order.DomainEvents.OfType<OrderLineAdded>().ShouldContainSingle();
    }

    [Fact]
    public void AddLine_after_confirmed_is_rejected()
    {
        var order = PlaceOrder();
        order.Confirm(Clock).IsSuccess.ShouldBeTrue();

        var result = order.AddLine(
            ProductId.New(), "腕托", Money.Cny(49m), 1);

        result.IsFailure.ShouldBeTrue();
        result.Error.ShouldBe(OrderErrors.NotEditable);
    }

    [Fact]
    public void ChangeQuantity_recalculates_subtotal_and_total()
    {
        var order = PlaceOrder();
        var line = order.Lines[0];

        var result = order.ChangeQuantity(line.Id, 2);

        result.IsSuccess.ShouldBeTrue();
        line.Quantity.ShouldBe(2);
        line.Subtotal.Amount.ShouldBe(1798m);
        order.Total.Amount.ShouldBe(2056m);
        order.DomainEvents.OfType<OrderLineQuantityChanged>().ShouldContainSingle();
    }

    [Fact]
    public void Confirm_moves_draft_to_confirmed_and_raises_event()
    {
        var order = PlaceOrder();

        var result = order.Confirm(Clock);

        result.IsSuccess.ShouldBeTrue();
        order.Status.ShouldBe(OrderStatus.Confirmed);
        order.DomainEvents.OfType<OrderConfirmed>().ShouldContainSingle();
    }

    [Fact]
    public void Confirm_twice_fails_with_not_draft()
    {
        var order = PlaceOrder();
        order.Confirm(Clock);

        var result = order.Confirm(Clock);

        result.IsFailure.ShouldBeTrue();
        result.Error.ShouldBe(OrderErrors.NotDraft);
    }

    [Fact]
    public void Cancel_confirmed_order_for_stock_rejection()
    {
        var order = PlaceOrder();
        order.Confirm(Clock);

        var result = order.Cancel("StockRejected", Clock);

        result.IsSuccess.ShouldBeTrue();
        order.Status.ShouldBe(OrderStatus.Cancelled);
        order.DomainEvents.OfType<OrderCancelled>()
            .ShouldContainSingle()
            .Reason.ShouldBe("StockRejected");
    }

    [Fact]
    public void Cancel_paid_order_after_refund()
    {
        var order = PlaceOrder();
        order.Confirm(Clock);
        order.MarkPaid(Clock).IsSuccess.ShouldBeTrue();

        var result = order.Cancel("RefundIssued", Clock);

        result.IsSuccess.ShouldBeTrue();
        order.Status.ShouldBe(OrderStatus.Cancelled);
        order.DomainEvents.OfType<OrderPaid>().ShouldContainSingle();
        order.DomainEvents.OfType<OrderCancelled>()
            .ShouldContainSingle()
            .Reason.ShouldBe("RefundIssued");
    }

    [Fact]
    public void Cancel_after_shipped_is_rejected()
    {
        var order = PlaceOrder();
        order.Confirm(Clock).IsSuccess.ShouldBeTrue();
        order.MarkPaid(Clock).IsSuccess.ShouldBeTrue();
        order.Ship(Clock).IsSuccess.ShouldBeTrue();

        var result = order.Cancel("客户申请", Clock);

        result.IsFailure.ShouldBeTrue();
        result.Error.ShouldBe(OrderErrors.CannotCancel);
        order.Status.ShouldBe(OrderStatus.Shipped);
    }

    [Fact]
    public void Ship_and_complete_follow_the_forward_lifecycle()
    {
        var order = PlaceOrder();
        order.Confirm(Clock);
        order.MarkPaid(Clock);
        order.Ship(Clock);

        var result = order.Complete(Clock);

        result.IsSuccess.ShouldBeTrue();
        order.Status.ShouldBe(OrderStatus.Completed);
        order.DomainEvents.OfType<OrderShipped>().ShouldContainSingle();
        order.DomainEvents.OfType<OrderCompleted>().ShouldContainSingle();
    }

    private static Order PlaceOrder()
    {
        var result = Order.Place(
            OrderId.New(),
            Customer,
            Address,
            [
                new OrderLineDraft(ProductId.New(), "键盘", Money.Cny(899m), 1),
                new OrderLineDraft(ProductId.New(), "腕托", Money.Cny(129m), 2),
            ],
            Clock);

        result.IsSuccess.ShouldBeTrue();
        return result.Value;
    }
}`,
}
