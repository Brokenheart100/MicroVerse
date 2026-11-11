export type NodeKind = 'gateway' | 'core' | 'service' | 'worker'

export interface ServiceNode {
  id: string
  name: string
  cn: string
  x: number
  y: number
  w: number
  h: number
  kind: NodeKind
  color: string
  role: string
  port: number
  owns: string
  listens: string
  publishes: string
  failure: string
}

export const serviceNodes: ServiceNode[] = [
  {
    id: 'gateway',
    name: 'YARP Gateway',
    cn: '边缘网关',
    x: 400,
    y: 24,
    w: 170,
    h: 58,
    kind: 'gateway',
    color: '#ffb86b',
    role: '终止 TLS、校验 JWT、按路径路由到各服务；只做转发与限流，不聚合业务。',
    port: 5000,
    owns: '路由表、限流策略、CORS、请求日志',
    listens: 'HTTPS :443',
    publishes: '无',
    failure: '网关不可用意味着全站不可用；因此它必须无状态、至少三副本、独立于业务发布。',
  },
  {
    id: 'identity',
    name: 'Identity',
    cn: '身份上下文',
    x: 40,
    y: 250,
    w: 160,
    h: 64,
    kind: 'service',
    color: '#a78bfa',
    role: '签发与轮换令牌，维护用户、角色与租户。其他服务只验证签名，不查询用户表。',
    port: 5101,
    owns: 'users、roles、tenant_memberships、signing_keys',
    listens: 'TokenIssued、UserDeactivated',
    publishes: 'TokenIssued、UserDeactivated',
    failure: '签名密钥不可用会阻断所有鉴权；JWKS 必须被各服务缓存，断网时仍可验证。',
  },
  {
    id: 'catalog',
    name: 'Catalog',
    cn: '商品上下文',
    x: 180,
    y: 110,
    w: 170,
    h: 64,
    kind: 'service',
    color: '#22d3ee',
    role: '商品、SKU、价格与上下架。向下单流程提供只读快照，价格以下单瞬间为准。',
    port: 5102,
    owns: 'products、variants、prices、media_refs',
    listens: 'PriceChanged、ProductRetired',
    publishes: 'ProductPublished、PriceChanged、ProductRetired',
    failure: '商品读不可用时，已进入结算的订单仍可下；详情页降级到 CDN 缓存快照。',
  },
  {
    id: 'ordering',
    name: 'Ordering',
    cn: '订单上下文 · CORE',
    x: 375,
    y: 222,
    w: 210,
    h: 96,
    kind: 'core',
    color: '#d4ff6b',
    role: '订单聚合的唯一宿主：创建、确认、取消。编排履约过程，但不持有库存与支付状态。',
    port: 5103,
    owns: 'orders、order_lines、outbox_messages、saga_state',
    listens: 'StockReserved、PaymentCaptured、ShipmentCreated',
    publishes: 'OrderPlaced、OrderConfirmed、OrderCancelled',
    failure: '订单写失败只影响下单；查询侧与持仓不受影响。Outbox 保证事件不丢。',
  },
  {
    id: 'inventory',
    name: 'Inventory',
    cn: '库存上下文',
    x: 610,
    y: 110,
    w: 170,
    h: 64,
    kind: 'service',
    color: '#8ab4ff',
    role: '可售数量与预留。预留有 TTL，超时自动释放；幂等键防止重复预留。',
    port: 5104,
    owns: 'stock_levels、reservations、warehouse_bins',
    listens: 'OrderCancelled、ShipmentDispatched',
    publishes: 'StockReserved、StockReleased、StockRejected',
    failure: '库存不可用时下单进入“待确认”，不允许超卖；补偿由 TTL 与 Saga 双保险。',
  },
  {
    id: 'payment',
    name: 'Payment',
    cn: '支付上下文',
    x: 750,
    y: 270,
    w: 170,
    h: 64,
    kind: 'service',
    color: '#ff7a9c',
    role: '支付意图与渠道回调。对渠道幂等，对内部只暴露授权/捕获/退款三个动作。',
    port: 5105,
    owns: 'payment_intents、charges、refunds、webhook_events',
    listens: 'OrderPlaced、OrderCancelled',
    publishes: 'PaymentAuthorized、PaymentCaptured、PaymentFailed、PaymentRefunded',
    failure: '渠道超时不可判定成败：先落“处理中”，靠查询或回调收敛，绝不在超时时重试扣款。',
  },
  {
    id: 'shipping',
    name: 'Shipping',
    cn: '履约上下文',
    x: 560,
    y: 420,
    w: 180,
    h: 64,
    kind: 'service',
    color: '#c4b5fd',
    role: '运单、承运商与轨迹。与外部物流商集成，失败时排队重试而不是阻塞下单。',
    port: 5106,
    owns: 'shipments、parcels、carrier_accounts、tracking_events',
    listens: 'OrderConfirmed、PaymentCaptured',
    publishes: 'ShipmentCreated、ShipmentDispatched、ShipmentDelivered',
    failure: '承运商接口不稳定；运单创建失败进入重试队列，订单保持 Confirmed 状态。',
  },
  {
    id: 'notification',
    name: 'Notification',
    cn: '通知上下文',
    x: 70,
    y: 410,
    w: 180,
    h: 64,
    kind: 'service',
    color: '#f0abfc',
    role: '邮件、短信、站内信。只消费事件，不具备业务决策；失败不反向影响订单。',
    port: 5107,
    owns: 'templates、deliveries、preferences、suppression_list',
    listens: 'OrderPlaced、OrderConfirmed、ShipmentDispatched、PaymentFailed',
    publishes: 'NotificationDelivered、NotificationBounced',
    failure: '通知失败是最可容忍的失败；进死信队列，人工重放，不阻塞主链路。',
  },
]

export interface ServiceEdge {
  from: string
  to: string
  label: string
  kind: 'sync' | 'async'
}

export const serviceEdges: ServiceEdge[] = [
  { from: 'gateway', to: 'ordering', label: 'POST /orders', kind: 'sync' },
  { from: 'gateway', to: 'catalog', label: 'GET /products', kind: 'sync' },
  { from: 'gateway', to: 'identity', label: 'OIDC', kind: 'sync' },
  { from: 'identity', to: 'ordering', label: 'JWKS', kind: 'sync' },
  { from: 'catalog', to: 'ordering', label: 'snapshot', kind: 'sync' },
  { from: 'ordering', to: 'inventory', label: 'gRPC reserve', kind: 'sync' },
  { from: 'ordering', to: 'payment', label: 'authorize', kind: 'async' },
  { from: 'ordering', to: 'shipping', label: 'schedule', kind: 'async' },
  { from: 'ordering', to: 'notification', label: 'order events', kind: 'async' },
]

export interface SagaStep {
  id: string
  service: string
  action: string
  forward: string
  compensation: string
  color: string
}

export const sagaSteps: SagaStep[] = [
  {
    id: 'reserve',
    service: 'Inventory',
    action: 'ReserveStock',
    forward: '预留 3 件，写入 reservation（TTL 15 分钟）',
    compensation: 'ReleaseStock — 释放预留，幂等键 = OrderId',
    color: '#8ab4ff',
  },
  {
    id: 'authorize',
    service: 'Payment',
    action: 'AuthorizePayment',
    forward: '授权 ¥1,284.00，记录 payment_intent',
    compensation: 'VoidAuthorization — 撤销授权，不产生账单',
    color: '#ff7a9c',
  },
  {
    id: 'confirm',
    service: 'Ordering',
    action: 'ConfirmOrder',
    forward: '订单状态 Confirmed，登记 OrderConfirmed',
    compensation: 'CancelOrder — 状态 Cancelled，登记 OrderCancelled',
    color: '#d4ff6b',
  },
  {
    id: 'ship',
    service: 'Shipping',
    action: 'CreateShipment',
    forward: '创建运单并分配承运商',
    compensation: 'CancelShipment — 未揽收则作废运单',
    color: '#c4b5fd',
  },
  {
    id: 'notify',
    service: 'Notification',
    action: 'SendConfirmation',
    forward: '发送确认邮件与站内信',
    compensation: '无需补偿 — 尽力而为，失败进死信队列',
    color: '#f0abfc',
  },
]

export interface Policy {
  title: string
  metric: string
  detail: string
}

export const policies: Policy[] = [
  {
    title: '超时',
    metric: '2s 单次调用 / 10s 端到端',
    detail: '没有超时的调用会耗尽线程与连接。超时必须小于上游超时，逐层递减。',
  },
  {
    title: '重试',
    metric: '3 次，200ms → 800ms + jitter',
    detail: '只重试幂等操作与瞬时错误；4xx 不重试，重试预算计入全局。',
  },
  {
    title: '熔断',
    metric: '30s 窗口，50% 失败率，断开 15s',
    detail: '让故障快速失败，给下游恢复时间；半开状态只放少量探测流量。',
  },
  {
    title: '舱壁',
    metric: '每依赖 ≤ 20 并发',
    detail: '一个慢依赖不能吃光所有线程。按依赖隔离连接池与并发配额。',
  },
  {
    title: '限流',
    metric: '租户 100 rps，突发 200',
    detail: '令牌桶在网关与服务双层执行；返回 429 + Retry-After，而不是排队到超时。',
  },
  {
    title: '降级',
    metric: '读缓存 60s / 写排队',
    detail: '读失败返回最近快照并标注 stale；写失败进入持久队列，前端显示“处理中”。',
  },
]

export interface TraceSpan {
  id: string
  name: string
  service: string
  start: number
  duration: number
  depth: number
  color: string
}

export const traceTotal = 142

export const traceSpans: TraceSpan[] = [
  { id: 'gateway', name: 'POST /api/orders', service: 'gateway', start: 0, duration: 142, depth: 0, color: '#ffb86b' },
  { id: 'ordering', name: 'PlaceOrderCommand', service: 'ordering-api', start: 4, duration: 126, depth: 1, color: '#a78bfa' },
  { id: 'auth', name: 'JWT validation (JWKS cache)', service: 'ordering-api', start: 8, duration: 9, depth: 2, color: '#7c5cff' },
  { id: 'inventory', name: 'gRPC ReserveStock', service: 'inventory', start: 22, duration: 41, depth: 2, color: '#8ab4ff' },
  { id: 'domain', name: 'Order.Place()', service: 'ordering-api', start: 66, duration: 4, depth: 2, color: '#d4ff6b' },
  { id: 'db', name: 'SaveChanges + Outbox', service: 'ordering-db', start: 70, duration: 26, depth: 2, color: '#22d3ee' },
  { id: 'publish', name: 'Outbox enqueue', service: 'ordering-api', start: 98, duration: 5, depth: 2, color: '#22d3ee' },
  { id: 'serialize', name: 'Serialize 201', service: 'ordering-api', start: 106, duration: 18, depth: 2, color: '#f0abfc' },
]

export const fallacies = [
  { claim: '网络是可靠的', reality: '丢包、分区、半开连接是常态；每个调用都要能超时与重试。' },
  { claim: '延迟为零', reality: '同机房 0.5ms，跨区 30ms，跨洲 150ms；一次页面请求可能放大成几十次调用。' },
  { claim: '带宽无限', reality: '大对象与 N+1 查询会打满链路；分页、压缩、字段裁剪是默认动作。' },
  { claim: '网络是安全的', reality: '默认零信任：mTLS、短期令牌、最小权限，内网流量同样要认证。' },
  { claim: '拓扑不变', reality: '实例会扩缩容、迁移、滚动发布；用服务发现与逻辑名称，不硬编码 IP。' },
  { claim: '只有一个管理员', reality: '配置、证书、DNS、消息队列由不同团队管理；变更需要契约与兼容窗口。' },
  { claim: '传输零成本', reality: '序列化、消息中间件、可观测性都有账单；事件设计要考虑体积与保留期。' },
  { claim: '网络是同质的', reality: '不同语言、不同协议、不同超时语义；契约测试比口头约定可靠。' },
]

export interface DistSample {
  id: string
  label: string
  file: string
  note: string
  code: string
}

export const distributedSamples: DistSample[] = [
  {
    id: 'aspire',
    label: 'Aspire 编排',
    file: 'Nexus.AppHost / Program.cs',
    note: '本地与云端使用同一张资源图：数据库、消息代理、服务依赖都声明式表达。',
    code: `var builder = DistributedApplication.CreateBuilder(args);

var postgres = builder.AddPostgres("postgres")
    .WithDataVolume()
    .WithPgAdmin();

var orderingDb = postgres.AddDatabase("ordering");
var catalogDb = postgres.AddDatabase("catalog");

var rabbit = builder.AddRabbitMQ("messaging")
    .WithManagementPlugin();

var identity = builder.AddProject<Projects.Nexus_Identity_Api>("identity")
    .WithReference(rabbit);

var catalog = builder.AddProject<Projects.Nexus_Catalog_Api>("catalog")
    .WithReference(catalogDb)
    .WithReference(rabbit);

var inventory = builder.AddProject<Projects.Nexus_Inventory_Api>("inventory")
    .WithReference(rabbit);

var payment = builder.AddProject<Projects.Nexus_Payment_Api>("payment")
    .WithReference(rabbit);

var orderingApi = builder.AddProject<Projects.Nexus_Ordering_Api>("ordering-api")
    .WithReference(orderingDb)
    .WithReference(rabbit)
    .WithReference(catalog)
    .WithReference(inventory)
    .WithReference(payment)
    .WaitFor(orderingDb)
    .WaitFor(rabbit);

builder.AddProject<Projects.Nexus_Ordering_Worker>("ordering-worker")
    .WithReference(orderingDb)
    .WithReference(rabbit)
    .WaitFor(orderingApi);

builder.Build().Run();`,
  },
  {
    id: 'outbox',
    label: 'Outbox 投递',
    file: 'Ordering.Infrastructure / Outbox / OutboxDispatcher.cs',
    note: '业务事务只写 Outbox 表；后台转发器负责投递与重试，至少一次语义由消费者幂等兜底。',
    code: `internal sealed class OutboxDispatcher(
    OrderingDbContext db,
    IMessageBus bus,
    ILogger<OutboxDispatcher> logger)
    : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            var batch = await db.OutboxMessages
                .Where(message => message.ProcessedAt == null
                               && message.NextAttemptAt <= DateTimeOffset.UtcNow)
                .OrderBy(message => message.OccurredAt)
                .Take(50)
                .ToListAsync(stoppingToken);

            foreach (var message in batch)
            {
                try
                {
                    await bus.PublishAsync(
                        message.Type,
                        message.Payload,
                        message.Headers,
                        stoppingToken);

                    message.ProcessedAt = DateTimeOffset.UtcNow;
                }
                catch (Exception exception)
                {
                    message.Attempts++;
                    message.NextAttemptAt = DateTimeOffset.UtcNow
                        .AddSeconds(Math.Pow(2, Math.Min(message.Attempts, 6)));

                    logger.LogWarning(
                        exception,
                        "Outbox publish failed for {MessageId}, attempt {Attempts}",
                        message.Id,
                        message.Attempts);
                }
            }

            await db.SaveChangesAsync(stoppingToken);
            await Task.Delay(TimeSpan.FromSeconds(2), stoppingToken);
        }
    }
}`,
  },
  {
    id: 'resilience',
    label: '弹性管道',
    file: 'Ordering.Api / DependencyInjection.cs',
    note: '超时、重试、熔断、舱壁以标准管道组合；顺序错了会把重试放大成雪崩。',
    code: `builder.Services
    .AddGrpcClient<Inventory.InventoryClient>(options =>
    {
        options.Address = new Uri("https+http://inventory");
    })
    .AddStandardResilienceHandler(options =>
    {
        options.TotalRequestTimeout.Timeout = TimeSpan.FromSeconds(10);

        options.AttemptTimeout.Timeout = TimeSpan.FromSeconds(2);

        options.Retry.MaxRetryAttempts = 3;
        options.Retry.BackoffType = DelayBackoffType.Exponential;
        options.Retry.UseJitter = true;
        options.Retry.ShouldHandle = args => ValueTask.FromResult(
            args.Outcome.Result?.StatusCode is StatusCode.Unavailable
            or StatusCode.DeadlineExceeded);

        options.CircuitBreaker.FailureRatio = 0.5;
        options.CircuitBreaker.SamplingDuration = TimeSpan.FromSeconds(30);
        options.CircuitBreaker.MinimumThroughput = 10;
        options.CircuitBreaker.BreakDuration = TimeSpan.FromSeconds(15);

        options.RateLimiter.DefaultRateLimiterPermitLimit = 20;
    });

builder.Services
    .AddHealthChecks()
    .AddNpgSql(connectionString, name: "postgres", tags: ["ready"])
    .AddRabbitMQ(name: "rabbitmq", tags: ["ready"]);`,
  },
]
