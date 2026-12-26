import type { SourceFile } from '../types'

export const moneySourceFile: SourceFile = {
  id: 'money',
  name: 'Money.cs',
  path: 'src/Services/Ordering/Nexus.Ordering.Domain/Shared/Money.cs',
  project: 'Nexus.Ordering.Domain',
  layer: 'domain',
  summary: '金额值对象。金额与币种不可分割；构造函数私有，只能通过 Of / Cny / Zero 创建；跨币种相加直接抛异常，避免把汇率问题带进领域。',
  tags: ['value object', 'readonly record struct'],
  code: `namespace Nexus.Ordering.Domain.Shared;

public readonly record struct Money
{
    public decimal Amount { get; }
    public string Currency { get; }

    private Money(decimal amount, string currency)
    {
        Amount = amount;
        Currency = currency;
    }

    public static Money Of(decimal amount, string currency)
    {
        if (amount < 0)
            throw new DomainException("金额不能为负。");

        if (string.IsNullOrWhiteSpace(currency) || currency.Length != 3)
            throw new DomainException("币种必须是 ISO 4217 三字母代码。");

        return new Money(
            decimal.Round(amount, 2, MidpointRounding.ToEven),
            currency.ToUpperInvariant());
    }

    public static Money Cny(decimal amount) => Of(amount, "CNY");

    public static Money Zero(string currency) => Of(0m, currency);

    public static Money Sum(IEnumerable<Money> values)
    {
        var list = values.ToList();

        if (list.Count == 0)
            return Zero("CNY");

        var currency = list[0].Currency;
        var amount = 0m;

        foreach (var value in list)
        {
            if (value.Currency != currency)
                throw new DomainException("不能直接相加不同币种的金额。");

            amount += value.Amount;
        }

        return new Money(amount, currency);
    }

    public Money Add(Money other)
    {
        if (Currency != other.Currency)
            throw new DomainException($"不允许跨币种相加：{Currency} 与 {other.Currency}。");

        return new Money(Amount + other.Amount, Currency);
    }

    public Money Multiply(int quantity)
    {
        if (quantity < 0)
            throw new DomainException("数量不能为负数。");

        return new Money(
            decimal.Round(Amount * quantity, 2, MidpointRounding.ToEven),
            Currency);
    }

    public static Money operator +(Money left, Money right) => left.Add(right);

    public static Money operator *(Money money, int quantity) => money.Multiply(quantity);

    public override string ToString() => $"{Currency} {Amount:N2}";
}`,
}
