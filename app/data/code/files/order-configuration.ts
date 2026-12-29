import type { SourceFile } from '../types'

export const orderConfigurationSourceFile: SourceFile = {
  id: 'configuration',
  name: 'OrderConfiguration.cs',
  path: 'src/Services/Ordering/Nexus.Ordering.Infrastructure/Persistence/OrderConfiguration.cs',
  project: 'Nexus.Ordering.Infrastructure',
  layer: 'infrastructure',
  summary: '聚合到关系模型的映射。强类型 ID 转 Guid、值对象用 owned type 摊平、订单行用 OwnsMany、row_version 做乐观并发。',
  tags: ['EF Core', 'owned types', 'concurrency'],
  code: `namespace Nexus.Ordering.Infrastructure.Persistence;

internal sealed class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.ToTable("orders", "ordering");

        builder.HasKey(order => order.Id);
        builder.Ignore(order => order.DomainEvents);

        builder.Property(order => order.Id)
            .HasColumnName("id")
            .HasConversion(
                id => id.Value,
                value => new OrderId(value))
            .ValueGeneratedNever();

        builder.Property(order => order.CustomerId)
            .HasConversion(
                id => id.Value,
                value => new CustomerId(value))
            .HasColumnName("customer_id");

        builder.Property(order => order.Status)
            .HasColumnName("status")
            .HasConversion<string>()
            .HasMaxLength(32)
            .IsRequired();

        builder.Property(order => order.CreatedAt)
            .HasColumnName("created_at")
            .IsRequired();

        builder.OwnsOne(order => order.Total, money =>
        {
            money.Property(value => value.Amount)
                .HasColumnName("total_amount")
                .HasPrecision(18, 2);

            money.Property(value => value.Currency)
                .HasColumnName("currency")
                .HasMaxLength(3);
        });

        builder.OwnsOne(order => order.ShippingAddress, address =>
        {
            address.Property(value => value.Recipient)
                .HasColumnName("recipient")
                .HasMaxLength(80);

            address.Property(value => value.City)
                .HasColumnName("city")
                .HasMaxLength(80);

            address.Property(value => value.PostalCode)
                .HasColumnName("postal_code")
                .HasMaxLength(16);
        });

        builder.OwnsMany(order => order.Lines, line =>
        {
            line.ToTable("order_lines", "ordering");
            line.WithOwner().HasForeignKey("order_id");
            line.HasKey(item => item.Id);

            line.Property(item => item.Id)
                .HasConversion(
                    id => id.Value,
                    value => new OrderLineId(value))
                .HasColumnName("id")
                .ValueGeneratedNever();

            line.Property(item => item.ProductId)
                .HasConversion(
                    id => id.Value,
                    value => new ProductId(value))
                .HasColumnName("product_id");

            line.Property(item => item.ProductName)
                .HasColumnName("product_name")
                .HasMaxLength(200);

            line.Property(item => item.UnitPrice)
                .HasConversion(
                    money => money.Amount,
                    value => Money.Of(value, "CNY"))
                .HasColumnName("unit_price")
                .HasPrecision(18, 2);

            line.Property(item => item.Quantity)
                .HasColumnName("quantity");

            line.Ignore(item => item.Subtotal);
        });

        builder.Navigation(order => order.Lines)
            .UsePropertyAccessMode(PropertyAccessMode.Field);

        builder.Property<byte[]>("row_version")
            .HasColumnName("row_version")
            .IsRowVersion();

        builder.HasIndex(order => new { order.CustomerId, order.CreatedAt });
        builder.HasIndex(order => order.Status);
    }
}`,
}
