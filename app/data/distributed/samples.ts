import type { DistSample } from './types'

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
