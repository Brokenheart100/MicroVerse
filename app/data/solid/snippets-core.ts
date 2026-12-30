// C# teaching slices for SRP, OCP and LSP. English comments only: the EN page
// renders these verbatim. Vocabulary matches the canonical Ordering sources in /code.

/** Single Responsibility Principle — Order.cs + GetOrderHandler.cs */
export const srpSnippet = `// Domain/Orders/Order.cs — the only reason to change: the aggregate’s own invariants.
public sealed class Order : AggregateRoot<OrderId>
{
    public Result Confirm(IClock clock)
    {
        if (_lines.Count == 0)
            return OrderErrors.Empty;

        if (Status is not OrderStatus.Draft)
            return OrderErrors.NotDraft;

        Status = OrderStatus.Confirmed;
        AddDomainEvent(new OrderConfirmed(Id, Total, clock.UtcNow));
        return Result.Success();
    }

    public Result MarkPaid(IClock clock)
    {
        if (Status is not OrderStatus.Confirmed)
            return OrderErrors.NotConfirmed;

        Status = OrderStatus.Paid;
        AddDomainEvent(new OrderPaid(Id, Total, clock.UtcNow));
        return Result.Success();
    }
}

// Application/Orders/GetOrderHandler.cs — a different reason to change: the read shape.
public static class GetOrderHandler
{
    public static async Task<OrderDetails?> Handle(
        GetOrderQuery query,
        IDbConnectionFactory connections,
        CancellationToken cancellationToken)
    {
        const string sql = """
            SELECT o.id, o.status, o.total_amount, o.currency, o.created_at,
                   o.confirmed_at, l.product_id, l.product_name,
                   l.quantity, l.unit_price
            FROM ordering.order_details AS o
            JOIN ordering.order_lines AS l ON l.order_id = o.id
            WHERE o.id = @OrderId;
            """;

        await using var connection = await connections.OpenAsync(cancellationToken);
        var rows = (await connection.QueryAsync<OrderRow>(
            new CommandDefinition(sql, new { query.OrderId },
                cancellationToken: cancellationToken))).ToList();

        if (rows.Count == 0)
            return null;

        var first = rows[0];
        return new OrderDetails(
            first.Id, first.Status, first.TotalAmount, first.Currency,
            first.CreatedAt, first.ConfirmedAt,
            rows.Select(row => new OrderLineDetails(
                row.ProductId, row.ProductName, row.Quantity, row.UnitPrice)).ToList());
    }
}`

/** Open/Closed Principle — PlaceOrderHandler.cs (unchanged) + PayOrderHandler.cs + ports */
export const ocpSnippet = `// PlaceOrderHandler.cs is not in this snippet — and that is the point.
// Placing an order never learns which channel charges it or which rule discounts it.

// Application/Abstractions/IPaymentGateway.cs — one capability, many channels.
public interface IPaymentGateway
{
    Task<Result<PaymentReceipt>> CaptureAsync(
        OrderId orderId,
        Money amount,
        CancellationToken cancellationToken);
}

// Application/Abstractions/IDiscountPolicy.cs — one pricing question, many rules.
public interface IDiscountPolicy
{
    DiscountQuote Quote(Order order);
}

// Application/Payments/PayOrderHandler.cs — closed for modification.
public static class PayOrderHandler
{
    public static async Task<Result<PaymentReceipt>> Handle(
        PayOrderCommand command,
        IOrderRepository orders,
        IPaymentGateway payments,
        IDiscountPolicy discounts,
        IClock clock,
        CancellationToken cancellationToken)
    {
        var order = await orders.GetAsync(command.OrderId, cancellationToken);
        if (order is null)
            return PaymentErrors.OrderNotFound;

        if (order.Status is not OrderStatus.Confirmed)
            return PaymentErrors.NotPayable;

        var quote = discounts.Quote(order);
        var receipt = await payments.CaptureAsync(
            order.Id, quote.Payable, cancellationToken);
        if (receipt.IsFailure)
            return receipt.Error;

        var paid = order.MarkPaid(clock);
        if (paid.IsFailure)
            return paid.Error;

        return receipt;
    }
}

// Api/Program.cs — a new channel or rule is a new class plus one registration.
builder.Services.AddScoped<IPaymentGateway, StripeGateway>();        // + AdyenGateway
builder.Services.AddScoped<IDiscountPolicy, MemberDiscountPolicy>(); // + seasonal rules`

/** Liskov Substitution Principle — IPaymentGateway.cs + StripeGateway.cs + PaymentGatewayContractTests.cs */
export const lspSnippet = `// Application/Abstractions/IPaymentGateway.cs — the contract both sides can rely on.
public interface IPaymentGateway
{
    Task<Result<PaymentReceipt>> CaptureAsync(
        OrderId orderId,
        Money amount,
        CancellationToken cancellationToken);

    Task<Result> RefundAsync(
        OrderId orderId,
        Money amount,
        CancellationToken cancellationToken);
}

// Infrastructure/Payments/StripeGateway.cs — an adapter translates; it never surprises.
internal sealed class StripeGateway(StripeClient stripe) : IPaymentGateway
{
    public async Task<Result<PaymentReceipt>> CaptureAsync(
        OrderId orderId, Money amount, CancellationToken cancellationToken)
    {
        try
        {
            var charge = await stripe.CaptureAsync(
                orderId.Value.ToString(), amount.Amount, amount.Currency,
                cancellationToken);
            return Result<PaymentReceipt>.Success(
                new PaymentReceipt(charge.Id, amount));
        }
        catch (StripeException ex)
        {
            // The SDK exception stops here; callers only ever see a Result.
            return PaymentErrors.From(ex.StripeError.Code);
        }
    }

    public async Task<Result> RefundAsync(
        OrderId orderId, Money amount, CancellationToken cancellationToken)
    {
        try
        {
            await stripe.RefundAsync(
                orderId.Value.ToString(), amount.Amount, cancellationToken);
            return Result.Success();
        }
        catch (StripeException ex)
        {
            return PaymentErrors.From(ex.StripeError.Code);
        }
    }
}

// tests/.../PaymentGatewayContractTests.cs — one contract suite, every implementation.
public abstract class PaymentGatewayContractTests
{
    protected abstract IPaymentGateway CreateGateway();

    [Fact]
    public async Task Capture_answers_with_a_Result_instead_of_an_exception()
    {
        var gateway = CreateGateway();
        var result = await gateway.CaptureAsync(
            OrderId.New(), Money.Cny(1157m), TestContext.Current.CancellationToken);

        result.IsSuccess.ShouldBeTrue();
        result.Value.Amount.ShouldBe(Money.Cny(1157m));
    }
}`
