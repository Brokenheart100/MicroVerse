import type { SourceFile } from '../types'

export const postgresFixtureSourceFile: SourceFile = {
  id: 'postgres-fixture',
  name: 'PostgresFixture.cs',
  path: 'tests/Nexus.Ordering.IntegrationTests/Fixtures/PostgresFixture.cs',
  project: 'Nexus.Ordering.IntegrationTests',
  layer: 'tests',
  summary: '集成测试夹具：每个测试程序集共享一组 Testcontainers 容器（PostgreSQL + RabbitMQ），xUnit v3 的 ValueTask 生命周期负责启动与释放。',
  tags: ['Testcontainers', 'xUnit fixture', 'PostgreSQL', 'RabbitMQ'],
  code: `namespace Nexus.Ordering.IntegrationTests.Fixtures;

// 每个测试程序集只启动一组容器：冷启动成本付一次，而不是每个用例都重来。
// 用例之间不共享可变业务数据：各自生成唯一幂等键 / 客户 Id，也不清库。
public sealed class PostgresFixture : IAsyncLifetime
{
    // 镜像固定主版本（PostgreSQL 17 / RabbitMQ 4），跟随 /stack 的版本基线。
    // 真实 PostgreSQL：orders / order_lines / outbox_messages 由 EF 迁移建表。
    private readonly PostgreSqlContainer _postgres =
        new PostgreSqlBuilder("postgres:17-alpine")
            .WithDatabase("ordering")
            .WithUsername("nexus")
            .WithPassword("nexus")
            .Build();

    // 真实 RabbitMQ：Outbox 转发器投递集成事件时连接它。
    private readonly RabbitMqContainer _rabbitMq =
        new RabbitMqBuilder("rabbitmq:4-alpine")
            .WithUsername("nexus")
            .WithPassword("nexus")
            .Build();

    // 连接串在夹具启动后才可读：xUnit 保证集合夹具先于测试类初始化。
    public string PostgresConnectionString => _postgres.GetConnectionString();

    // RabbitMQ 连接串注入 ConnectionStrings:messaging；本组用例只用 PostgreSQL 断言落库。
    public string RabbitMqConnectionString => _rabbitMq.GetConnectionString();

    // xUnit v3 的 IAsyncLifetime 使用 ValueTask；两个容器互不依赖，并行启动与释放。
    public async ValueTask InitializeAsync()
    {
        // 启动耗时取决于较慢的容器，而不是两者相加。
        await Task.WhenAll(_postgres.StartAsync(), _rabbitMq.StartAsync());
    }

    public async ValueTask DisposeAsync()
    {
        // 测试进程退出前并行清理容器，避免一个容器阻塞另一个。
        await Task.WhenAll(
            _postgres.DisposeAsync().AsTask(),
            _rabbitMq.DisposeAsync().AsTask());
    }
}

// 测试类标注 [Collection(IntegrationCollection.Name)] 后，同一集合共享这份夹具。
[CollectionDefinition(Name)]
public sealed class IntegrationCollection : ICollectionFixture<PostgresFixture>
{
    public const string Name = "integration";
}`,
}
