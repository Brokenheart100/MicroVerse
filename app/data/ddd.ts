export interface BoundedContext {
  id: string
  name: string
  cn: string
  type: 'core' | 'supporting' | 'generic'
  x: number
  y: number
  role: string
  language: string
  integration: string
  owns: string[]
  color: string
}

export const contexts: BoundedContext[] = [
  {
    id: 'identity',
    name: 'Identity',
    cn: '身份与访问',
    type: 'generic',
    x: 480,
    y: 66,
    role: '只回答「你是谁、能做什么」。不承载任何业务规则，用 OpenIddict 实现 OIDC。',
    language: 'User · Tenant · Scope · Session',
    integration: 'OHS / PL —— 发布 JWT 与 UserId，其他上下文只消费标识，不反向依赖。',
    owns: ['users', 'tenants', 'clients'],
    color: '#a78bfa',
  },
  {
    id: 'catalog',
    name: 'Catalog',
    cn: '商品目录',
    type: 'supporting',
    x: 168,
    y: 178,
    role: '商品、SKU、价格与上下架。为订单提供下单瞬间的价格快照，而不是实时价格查询。',
    language: 'Product · Sku · PriceBook · Listing',
    integration: 'ACL —— Ordering 通过防腐层把商品 DTO 翻译成自己的 ProductSnapshot。',
    owns: ['products', 'skus', 'price_books'],
    color: '#22d3ee',
  },
  {
    id: 'ordering',
    name: 'Ordering',
    cn: '订单',
    type: 'core',
    x: 480,
    y: 276,
    role: '核心域。订单聚合守住「金额一致、状态合法、库存已预留」三条不变式，并编排跨上下文 Saga。',
    language: 'Order · OrderLine · Money · OrderStatus · PlaceOrder',
    integration: '作为下游订阅 Catalog 快照；作为上游向 Inventory / Payment / Shipping 发命令，向 Notification 发事件。',
    owns: ['orders', 'order_lines', 'outbox', 'sagas'],
    color: '#d4ff6b',
  },
  {
    id: 'inventory',
    name: 'Inventory',
    cn: '库存',
    type: 'supporting',
    x: 806,
    y: 178,
    role: '可售库存、预留与释放。它不知道订单长什么样，只知道「为哪个引用预留多少 SKU」。',
    language: 'StockItem · Reservation · Quantity · Warehouse',
    integration: 'Customer / Supplier —— Ordering 发 ReserveStock，Inventory 回 StockReserved / StockRejected。',
    owns: ['stock_items', 'reservations'],
    color: '#ffb86b',
  },
  {
    id: 'payment',
    name: 'Payment',
    cn: '支付',
    type: 'supporting',
    x: 806,
    y: 390,
    role: '支付意图、捕获、退款。封装 Stripe / 支付宝差异，对外只暴露 PaymentIntent 语义。',
    language: 'PaymentIntent · Capture · Refund · Provider',
    integration: 'Customer / Supplier —— 订单创建支付意图，支付回调转为领域事件再通知 Ordering。',
    owns: ['payment_intents', 'refunds'],
    color: '#ff7a9c',
  },
  {
    id: 'shipping',
    name: 'Shipping',
    cn: '履约配送',
    type: 'supporting',
    x: 480,
    y: 458,
    role: '运单、承运商与配送轨迹。订单确认支付后才允许创建运单。',
    language: 'Shipment · Carrier · TrackingNumber · Route',
    integration: 'Customer / Supplier —— 订阅 OrderPaid，回发 ShipmentDispatched / Delivered。',
    owns: ['shipments', 'tracking_events'],
    color: '#8ab4ff',
  },
  {
    id: 'notification',
    name: 'Notification',
    cn: '通知',
    type: 'generic',
    x: 154,
    y: 390,
    role: '邮件、短信、站内信的模板渲染与投递。纯事件消费者，永远不反向调用任何上下文。',
    language: 'Template · Channel · Delivery · Preference',
    integration: 'Published Language —— 订阅集成事件，按自己的模板渲染，失败只影响通知。',
    owns: ['templates', 'deliveries'],
    color: '#c4b5fd',
  },
]

export const contextEdges = [
  { from: 'identity', to: 'ordering', label: 'OHS / PL', dashed: true },
  { from: 'catalog', to: 'ordering', label: 'ACL · snapshot', dashed: false },
  { from: 'ordering', to: 'inventory', label: 'ReserveStock', dashed: false },
  { from: 'ordering', to: 'payment', label: 'PaymentIntent', dashed: false },
  { from: 'ordering', to: 'shipping', label: 'ShipOrder', dashed: false },
  { from: 'ordering', to: 'notification', label: 'domain events', dashed: true },
]

export interface LanguageRow {
  term: string
  en: string
  meaning: string
  code: string
  trap: string
}

export const ubiquitousLanguage: LanguageRow[] = [
  {
    term: '订单',
    en: 'Order',
    meaning: '一次购买意图的聚合根，拥有行、状态与金额。',
    code: 'Order (AggregateRoot<OrderId>)',
    trap: '不要把它当 ORM 实体：Order 的行为方法才是入口。',
  },
  {
    term: '订单行',
    en: 'OrderLine',
    meaning: '订单内的一个商品快照：SKU、单价、数量。',
    code: 'OrderLine (Entity<OrderLineId>)',
    trap: '价格必须快照，不能在下单后跟随 Catalog 变化。',
  },
  {
    term: '金额',
    en: 'Money',
    meaning: '数值 + 币种的不可变值对象，自带运算与校验。',
    code: 'readonly record struct Money',
    trap: '绝不用 decimal 裸奔，也不允许跨币种相加。',
  },
  {
    term: '确认',
    en: 'Confirm',
    meaning: '把草稿订单锁定为可支付状态，并发布 OrderConfirmed。',
    code: 'Result Confirm(IClock clock)',
    trap: '确认不是 set Status：必须检查行数与状态。',
  },
  {
    term: '预留',
    en: 'Reservation',
    meaning: 'Inventory 上下文中对某个 SKU 数量的临时占用。',
    code: 'Reservation (Inventory aggregate)',
    trap: '订单不拥有库存记录，只持有 ReservationId。',
  },
  {
    term: '支付意图',
    en: 'PaymentIntent',
    meaning: '一次待完成的收款，不等同于订单或交易流水。',
    code: 'PaymentIntent (Payment aggregate)',
    trap: '不要把 Order 状态与支付渠道状态混为一谈。',
  },
  {
    term: '领域事件',
    en: 'Domain Event',
    meaning: '聚合内部「已经发生」的事实，过去式命名。',
    code: 'OrderConfirmed : IDomainEvent',
    trap: '领域事件不是集成事件，不能直接跨进程发送。',
  },
  {
    term: '集成事件',
    en: 'Integration Event',
    meaning: '跨边界发布的稳定契约，放在 Contracts 项目。',
    code: 'OrderConfirmedV1 (Contracts)',
    trap: '字段只做加法；破坏性变更必须发新版本。',
  },
]

export interface Tactic {
  name: string
  en: string
  when: string
  smell: string
  icon: 'box' | 'tag' | 'shield' | 'radio' | 'database' | 'compass'
  color: string
}

export const tactics: Tactic[] = [
  {
    name: '实体',
    en: 'Entity',
    when: '有身份、生命周期会变化，且身份比属性更重要。',
    smell: '用 record 表达会变化的业务对象，或把所有对象都做成实体。',
    icon: 'box',
    color: '#a78bfa',
  },
  {
    name: '值对象',
    en: 'Value Object',
    when: '由属性定义、不可变、可以整体替换，如 Money、Address、DateRange。',
    smell: '原始类型泛滥（string currency、decimal amount），校验散落各处。',
    icon: 'tag',
    color: '#22d3ee',
  },
  {
    name: '聚合',
    en: 'Aggregate',
    when: '需要强一致性的一组对象，作为事务与并发的边界。',
    smell: '聚合过大、跨聚合共享引用、直接修改子实体集合。',
    icon: 'shield',
    color: '#d4ff6b',
  },
  {
    name: '领域事件',
    en: 'Domain Event',
    when: '发生了业务上重要的事实，其他部分需要响应但不需要强一致。',
    smell: '用事件替代方法调用，或在事件处理器里写核心规则。',
    icon: 'radio',
    color: '#ffb86b',
  },
  {
    name: '仓储',
    en: 'Repository',
    when: '需要以聚合为单位持久化与检索，屏蔽存储细节。',
    smell: '返回 IQueryable、为每张表建仓储、仓储里写业务查询。',
    icon: 'database',
    color: '#ff7a9c',
  },
  {
    name: '领域服务',
    en: 'Domain Service',
    when: '一个操作跨多个聚合，但不属于其中任何一个。',
    smell: '把本属于聚合的逻辑搬进 Service，导致贫血模型。',
    icon: 'compass',
    color: '#c4b5fd',
  },
]

export interface AggregatePart {
  id: string
  name: string
  en: string
  kind: string
  file: string
  code: string
  points: string[]
}

export const aggregateParts: AggregatePart[] = [
  {
    id: 'order',
    name: 'Order',
    en: 'Aggregate Root',
    kind: '聚合根',
    file: 'Ordering.Domain / Orders / Order.cs',
    code: `public sealed class Order : AggregateRoot<OrderId>
{
    private readonly List<OrderLine> _lines = [];

    private Order() { } // EF Core

    public CustomerId CustomerId { get; private set; }
    public Address ShippingAddress { get; private set; } = null!;
    public OrderStatus Status { get; private set; } = OrderStatus.Draft;
    public DateTimeOffset CreatedAt { get; private set; }

    public IReadOnlyList<OrderLine> Lines => _lines.AsReadOnly();

    public Money Total => _lines
        .Select(line => line.Subtotal)
        .Aggregate(Money.Zero("CNY"), (sum, next) => sum + next);

    public static Order Place(
        OrderId id,
        CustomerId customerId,
        Address address,
        IReadOnlyList<OrderLineDraft> lines,
        IClock clock)
    {
        if (lines.Count == 0) throw new DomainException("订单至少需要一行。");

        var order = new Order
        {
            Id = id,
            CustomerId = customerId,
            ShippingAddress = address,
            CreatedAt = clock.UtcNow
        };

        foreach (var line in lines)
            order.AddLine(line.ProductId, line.UnitPrice, line.Quantity);

        order.AddDomainEvent(new OrderPlaced(id, customerId, order.Total, clock.UtcNow));
        return order;
    }

    public Result AddLine(ProductId productId, Money unitPrice, int quantity)
    {
        if (Status is not OrderStatus.Draft)
            return OrderErrors.NotEditable;

        if (quantity is < 1 or > 99)
            return OrderErrors.InvalidQuantity;

        _lines.Add(new OrderLine(OrderLineId.New(), productId, unitPrice, quantity));
        return Result.Success();
    }

    public Result Confirm(IClock clock)
    {
        if (_lines.Count == 0) return OrderErrors.Empty;
        if (Status is not OrderStatus.Draft) return OrderErrors.NotDraft;

        Status = OrderStatus.Confirmed;
        AddDomainEvent(new OrderConfirmed(Id, Total, clock.UtcNow));
        return Result.Success();
    }

    public Result Cancel(string reason, IClock clock)
    {
        if (Status is OrderStatus.Shipped or OrderStatus.Completed)
            return OrderErrors.CannotCancel;

        Status = OrderStatus.Cancelled;
        AddDomainEvent(new OrderCancelled(Id, reason, clock.UtcNow));
        return Result.Success();
    }
}`,
    points: [
      '所有属性 private set，外部只能通过行为方法修改状态。',
      '集合以 IReadOnlyList 暴露，禁止外部直接 Add / Remove。',
      '工厂方法 Place 负责创建时的不变式，构造函数保持私有。',
      '领域事件在状态改变之后登记，由工作单元统一派发。',
    ],
  },
  {
    id: 'line',
    name: 'OrderLine',
    en: 'Entity',
    kind: '聚合内实体',
    file: 'Ordering.Domain / Orders / OrderLine.cs',
    code: `public sealed class OrderLine : Entity<OrderLineId>
{
    private OrderLine() { } // EF Core

    internal OrderLine(OrderLineId id, ProductId productId, Money unitPrice, int quantity)
        : base(id)
    {
        ProductId = productId;
        UnitPrice = unitPrice;
        Quantity = quantity;
    }

    public ProductId ProductId { get; private set; }
    public Money UnitPrice { get; private set; }
    public int Quantity { get; private set; }

    public Money Subtotal => UnitPrice.Multiply(Quantity);

    internal Result ChangeQuantity(int quantity)
    {
        if (quantity is < 1 or > 99)
            return OrderErrors.InvalidQuantity;

        Quantity = quantity;
        return Result.Success();
    }
}`,
    points: [
      '构造函数为 internal：只有聚合根能在同一程序集内创建行。',
      '没有公开的 setter，数量变化必须经过 ChangeQuantity。',
      '行不持有对 Order 的引用，导航方向由聚合根单向控制。',
    ],
  },
  {
    id: 'money',
    name: 'Money',
    en: 'Value Object',
    kind: '值对象',
    file: 'Ordering.Domain / ValueObjects / Money.cs',
    code: `public readonly record struct Money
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
        if (amount < 0) throw new DomainException("金额不能为负。");
        if (string.IsNullOrWhiteSpace(currency) || currency.Length != 3)
            throw new DomainException("币种必须是 ISO 4217 三字母代码。");

        return new Money(decimal.Round(amount, 2), currency.ToUpperInvariant());
    }

    public static Money Zero(string currency) => Of(0m, currency);

    public Money Add(Money other)
    {
        if (Currency != other.Currency)
            throw new DomainException("不允许跨币种相加。");

        return new Money(Amount + other.Amount, Currency);
    }

    public Money Multiply(int quantity) => new(Amount * quantity, Currency);

    public static Money operator +(Money left, Money right) => left.Add(right);
}`,
    points: [
      'readonly record struct：不可变、值语义、无堆分配。',
      '构造函数私有，只能通过 Of 创建，校验无法被绕过。',
      '跨币种相加直接抛领域异常，而不是默默算错。',
      '金额统一保留两位小数，避免浮点与精度漂移。',
    ],
  },
  {
    id: 'event',
    name: 'OrderConfirmed',
    en: 'Domain Event',
    kind: '领域事件',
    file: 'Ordering.Domain / Events / OrderConfirmed.cs',
    code: `public sealed record OrderConfirmed(
    OrderId OrderId,
    Money Total,
    DateTimeOffset OccurredAt) : IDomainEvent;

// 聚合只负责登记，不负责投递
AddDomainEvent(new OrderConfirmed(Id, Total, clock.UtcNow));

// 工作单元提交前统一派发
foreach (var domainEvent in aggregate.DomainEvents)
    await _publisher.Publish(domainEvent, cancellationToken);

aggregate.ClearDomainEvents();`,
    points: [
      '过去式命名：描述已经发生的事实，而不是命令。',
      '只包含接收方真正需要的字段，不暴露聚合内部结构。',
      '领域事件在进程内派发；跨边界时转换为集成事件写入 Outbox。',
    ],
  },
  {
    id: 'mapping',
    name: 'OrderConfiguration',
    en: 'Persistence Mapping',
    kind: 'EF Core 映射',
    file: 'Ordering.Infrastructure / Persistence / Configurations / OrderConfiguration.cs',
    code: `internal sealed class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.ToTable("orders", "ordering");
        builder.HasKey(order => order.Id);

        builder.Property(order => order.Id)
            .HasConversion(id => id.Value, value => new OrderId(value));

        builder.OwnsOne(order => order.ShippingAddress, address =>
        {
            address.Property(a => a.Street).HasColumnName("shipping_street");
            address.Property(a => a.City).HasColumnName("shipping_city");
        });

        builder.OwnsMany(order => order.Lines, line =>
        {
            line.ToTable("order_lines", "ordering");
            line.WithOwner().HasForeignKey("order_id");
            line.HasKey(l => l.Id);

            line.Property(l => l.UnitPrice)
                .HasConversion(
                    money => money.Amount,
                    value => Money.Of(value, "CNY"))
                .HasColumnName("unit_price");
        });

        builder.Property(order => order.Status)
            .HasConversion<string>()
            .HasMaxLength(24);

        builder.Property<byte[]>("row_version").IsRowVersion();
        builder.Ignore(order => order.DomainEvents);
    }
}`,
    points: [
      '映射属于基础设施：领域程序集里没有 [Table] / [Column]。',
      'owned type 把值对象摊平到同一张表，查询无需 JOIN。',
      '状态以字符串存储，可读性与迁移安全性优先于几个字节。',
      'row_version 提供乐观并发，冲突时由工作单元重试或报错。',
    ],
  },
]

export interface OrderState {
  id: string
  label: string
  en: string
  guard: string
  color: string
}

export const orderStates: OrderState[] = [
  { id: 'draft', label: '草稿', en: 'Draft', guard: '可增删行，尚未锁定价格。', color: '#9aa1b9' },
  { id: 'confirmed', label: '已确认', en: 'Confirmed', guard: '至少一行；库存预留成功；价格快照已锁定。', color: '#d4ff6b' },
  { id: 'paid', label: '已支付', en: 'Paid', guard: '支付意图已捕获；支付事件幂等处理。', color: '#22d3ee' },
  { id: 'shipped', label: '已发货', en: 'Shipped', guard: '运单已创建并交给承运商。', color: '#8ab4ff' },
  { id: 'completed', label: '已完成', en: 'Completed', guard: '签收确认，订单进入只读终态。', color: '#a78bfa' },
]

export const orderTransitions = [
  { from: 'draft', to: 'confirmed', event: 'Confirm', type: 'forward' },
  { from: 'confirmed', to: 'paid', event: 'PaymentCaptured', type: 'forward' },
  { from: 'paid', to: 'shipped', event: 'ShipmentDispatched', type: 'forward' },
  { from: 'shipped', to: 'completed', event: 'Delivered', type: 'forward' },
  { from: 'draft', to: 'cancelled', event: 'Cancel', type: 'cancel' },
  { from: 'confirmed', to: 'cancelled', event: 'Cancel / StockRejected', type: 'cancel' },
  { from: 'paid', to: 'cancelled', event: 'RefundIssued', type: 'cancel' },
]

export interface Pitfall {
  title: string
  symptom: string
  fix: string
}

export const dddPitfalls: Pitfall[] = [
  {
    title: '聚合设计得太大',
    symptom: '一个 Order 聚合装下支付、库存、物流记录，加载一次要 JOIN 七张表。',
    fix: '聚合只保护真正需要强一致的不变式；其他上下文通过 ID 引用与事件协作。',
  },
  {
    title: '跨聚合事务',
    symptom: '在一个事务里同时更新 Order 与 Inventory，靠数据库锁保证一致。',
    fix: '一个事务只改一个聚合；跨聚合用 Saga / 补偿，接受最终一致。',
  },
  {
    title: '领域事件当集成事件',
    symptom: '把 OrderConfirmed 直接序列化发到 RabbitMQ，消费者依赖领域内部结构。',
    fix: '领域事件在进程内消费；跨边界时转换为 Contracts 中的集成事件。',
  },
  {
    title: '通用语言只写在文档里',
    symptom: '文档叫「订单」，代码叫 OrderEntity / OrderDO / Tb_Order。',
    fix: '类型、方法、事件、测试名统一使用业务术语；代码即语言。',
  },
  {
    title: '仓储返回 IQueryable',
    symptom: 'Application 层出现 Include、Where、AsNoTracking，查询逻辑泄漏到用例。',
    fix: '写侧仓储只暴露聚合级方法；读侧用专用查询对象或 Dapper。',
  },
  {
    title: '值对象退化成 DTO',
    symptom: 'Money 只有 get/set，校验散落在 Handler、SQL 和前端。',
    fix: '把校验与运算放进值对象，让非法状态无法被构造出来。',
  },
]
