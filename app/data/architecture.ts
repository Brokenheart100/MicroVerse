export interface Layer {
  id: string
  index: string
  name: string
  en: string
  role: string
  summary: string
  color: string
  glow: string
  responsibilities: string[]
  allows: string[]
  forbids: string[]
  artifacts: string[]
  metric: string
}

export const layers: Layer[] = [
  {
    id: 'domain',
    index: '01',
    name: '领域层',
    en: 'Domain',
    role: '业务规则的最后防线',
    summary:
      '聚合、实体、值对象、领域事件与不变式。它不关心订单存在 PostgreSQL 还是文件里，也不关心谁调用它——只关心「什么样的订单才是合法的」。',
    color: '#d4ff6b',
    glow: 'rgba(212,255,107,0.35)',
    responsibilities: [
      '维护聚合不变式：任何状态变更都必须经过行为方法',
      '表达通用语言：类型名与业务术语一一对应',
      '发布领域事件：记录「发生了什么」，但不负责投递',
      '定义仓储接口：需要什么持久化能力，由领域说了算',
    ],
    allows: ['BCL（System.*）', 'BuildingBlocks.Domain', '其他领域类型'],
    forbids: ['EF Core / Dapper', 'ASP.NET Core / Wolverine', 'MassTransit / RabbitMQ', 'HttpClient / JSON'],
    artifacts: ['Aggregates/Order.cs', 'ValueObjects/Money.cs', 'Events/OrderPlaced.cs', 'Repositories/IOrderRepository.cs'],
    metric: '0 个外部依赖',
  },
  {
    id: 'application',
    index: '02',
    name: '应用层',
    en: 'Application',
    role: '用例的编排者',
    summary:
      '每个命令和查询都是一个用例。它加载聚合、调用领域行为、在一个工作单元内提交，并通过端口与外部世界对话。',
    color: '#a78bfa',
    glow: 'rgba(167,139,250,0.35)',
    responsibilities: [
      '划定事务边界：一个命令 = 一个工作单元',
      '授权、校验与幂等：在进入领域前拒绝非法请求',
      '把领域事件翻译成集成事件，写入 Outbox',
      '定义端口：IEmailSender、IPaymentGateway、IOrderReadStore',
    ],
    allows: ['Domain', 'BuildingBlocks.Application', '日志抽象'],
    forbids: ['EF Core / SQL', 'ASP.NET Core', '消息中间件 SDK', '具体 HTTP 客户端'],
    artifacts: ['Orders/PlaceOrderHandler.cs', 'Orders/GetOrderHandler.cs', 'Orders/PlaceOrderValidator.cs', 'Abstractions/IUnitOfWork.cs'],
    metric: '只依赖抽象',
  },
  {
    id: 'infrastructure',
    index: '03',
    name: '基础设施层',
    en: 'Infrastructure',
    role: '可替换的技术细节',
    summary:
      'EF Core、Dapper、RabbitMQ、Redis、支付 SDK 都止步于此。它们实现 Application / Domain 定义的端口，而不是反过来。',
    color: '#22d3ee',
    glow: 'rgba(34,211,238,0.35)',
    responsibilities: [
      '持久化映射：Fluent API、owned type、并发令牌',
      '实现仓储与读模型查询（Dapper 直查投影表）',
      'Outbox / Inbox：让本地事务与消息投递原子化',
      '外部网关适配：支付、物流、邮件、缓存',
    ],
    allows: ['Application', 'Domain', '任意技术 SDK'],
    forbids: ['业务规则（只能做技术翻译）', '被 Domain / Application 引用'],
    artifacts: ['Persistence/OrderingDbContext.cs', 'Persistence/EfOrderRepository.cs', 'Messaging/OutboxPublisher.cs', 'Payments/StripeGateway.cs'],
    metric: '可整体替换',
  },
  {
    id: 'presentation',
    index: '04',
    name: '表现层',
    en: 'Presentation',
    role: '协议与组合根',
    summary:
      'Minimal API 端点只做三件事：解析请求、调用用例、把结果翻译成 HTTP。所有实现都在 Program.cs 里组装，这是唯一允许看见基础设施的地方。',
    color: '#ffb86b',
    glow: 'rgba(255,184,107,0.35)',
    responsibilities: [
      '路由、版本、认证、限流与 OpenAPI',
      '把 Result 翻译成 RFC 9457 ProblemDetails',
      '组合根：在这里把端口绑定到适配器',
      'ETag / Idempotency-Key 等传输层语义',
    ],
    allows: ['Application', 'Infrastructure（仅组合根）'],
    forbids: ['端点里直接用 DbContext', '业务规则', '订阅集成事件'],
    artifacts: ['Endpoints/OrderEndpoints.cs', 'Program.cs', 'Contracts/PlaceOrderRequest.cs', 'Extensions/ResultExtensions.cs'],
    metric: '薄到可以审查',
  },
]

export interface DependencyRule {
  from: string
  allowed: string[]
  forbidden: string
  note: string
}

export const dependencyRules: DependencyRule[] = [
  {
    from: 'Domain',
    allowed: ['BCL', 'BuildingBlocks.Domain'],
    forbidden: '任何框架、ORM、HTTP、消息库',
    note: '领域模型可以被单元测试直接实例化，不需要数据库或容器。',
  },
  {
    from: 'Application',
    allowed: ['Domain', 'BuildingBlocks.Application', '日志/校验抽象'],
    forbidden: 'Infrastructure、EF Core、ASP.NET Core、消息 SDK',
    note: '用例只面向端口编程，换掉数据库不应该修改任何 Handler。',
  },
  {
    from: 'Infrastructure',
    allowed: ['Application', 'Domain', '所有技术 SDK'],
    forbidden: '（没有编译期禁止，但有职责禁止）业务规则',
    note: '适配器可以引用一切技术栈，但只能做翻译，不能做决策。',
  },
  {
    from: 'Presentation',
    allowed: ['Application', 'Infrastructure（组合根）'],
    forbidden: '端点内直接查询数据库、承载领域规则',
    note: 'Program.cs 是唯一允许同时看见抽象与实现的文件。',
  },
]

export interface TreeRow {
  name: string
  depth: number
  kind: 'solution' | 'dir' | 'project' | 'test' | 'file' | 'meta'
  note?: string
}

export const solutionTree: TreeRow[] = [
  { name: 'Nexus.sln', depth: 0, kind: 'solution', note: '10 个生产项目 · 4 个测试项目' },
  { name: 'src', depth: 0, kind: 'dir' },
  { name: 'BuildingBlocks', depth: 1, kind: 'dir', note: '不含业务语义的共享内核' },
  { name: 'Nexus.BuildingBlocks.Domain', depth: 2, kind: 'project', note: 'Entity / AggregateRoot / ValueObject / IDomainEvent' },
  { name: 'Nexus.BuildingBlocks.Application', depth: 2, kind: 'project', note: 'Result / IUnitOfWork / 命令标记' },
  { name: 'Nexus.BuildingBlocks.Infrastructure', depth: 2, kind: 'project', note: 'EF Core 基类 / Outbox / OTel / MassTransit 配置' },
  { name: 'Services', depth: 1, kind: 'dir', note: '每个限界上下文 = 一个可独立部署单元' },
  { name: 'Ordering', depth: 2, kind: 'dir' },
  { name: 'Nexus.Ordering.Domain', depth: 3, kind: 'project', note: 'Order 聚合、Money、OrderPlaced、IOrderRepository' },
  { name: 'Nexus.Ordering.Application', depth: 3, kind: 'project', note: 'PlaceOrder / GetOrder / 校验器 / 端口' },
  { name: 'Nexus.Ordering.Infrastructure', depth: 3, kind: 'project', note: 'EF Core、Dapper 读模型、Outbox、支付网关' },
  { name: 'Nexus.Ordering.Api', depth: 3, kind: 'project', note: 'Minimal API、组合根、OpenAPI' },
  { name: 'Nexus.Ordering.Contracts', depth: 3, kind: 'project', note: '集成事件与公开 DTO，只做加法' },
  { name: 'Catalog / Inventory / Payment / Shipping', depth: 2, kind: 'meta', note: '同样的四层结构，独立 schema 与部署' },
  { name: 'tests', depth: 0, kind: 'dir' },
  { name: 'Nexus.Ordering.Domain.Tests', depth: 1, kind: 'test', note: '纯内存，毫秒级，覆盖全部不变式' },
  { name: 'Nexus.Ordering.Application.Tests', depth: 1, kind: 'test', note: 'Handler + 中间件，端口用 fake' },
  { name: 'Nexus.Ordering.IntegrationTests', depth: 1, kind: 'test', note: 'Testcontainers：真实 PostgreSQL + RabbitMQ' },
  { name: 'Nexus.Ordering.ArchitectureTests', depth: 1, kind: 'test', note: 'NetArchTest：把依赖规则变成 CI 门禁' },
  { name: 'aspire', depth: 0, kind: 'dir' },
  { name: 'Nexus.AppHost', depth: 1, kind: 'project', note: '一条命令拉起 Postgres / RabbitMQ / Redis / 全部服务' },
  { name: 'Nexus.ServiceDefaults', depth: 1, kind: 'project', note: 'OTel、健康检查、弹性策略的统一样板' },
  { name: 'deploy', depth: 0, kind: 'dir', note: 'K8s manifests · 迁移 Job · GitHub Actions' },
]

export const csprojSample = `<!-- Nexus.Ordering.Domain.csproj：零依赖，这是设计，不是巧合 -->
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <!-- 没有 PackageReference，没有 ProjectReference -->
</Project>

<!-- Nexus.Ordering.Infrastructure.csproj：只向内引用 -->
<Project Sdk="Microsoft.NET.Sdk">
  <ItemGroup>
    <ProjectReference Include="..\\Nexus.Ordering.Application\\Nexus.Ordering.Application.csproj" />
  </ItemGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.EntityFrameworkCore" Version="10.0.*" />
    <PackageReference Include="Npgsql.EntityFrameworkCore.PostgreSQL" Version="10.0.*" />
    <PackageReference Include="MassTransit.RabbitMQ" Version="8.*" />
  </ItemGroup>
</Project>`

export const compositionRootSample = `// Nexus.Ordering.Api/Program.cs — 整个系统唯一"知道一切"的地方
var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();                    // Aspire：OTel、健康检查、弹性
builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();

builder.Services
    .AddOrderingApplication()                    // Handler、校验器、端口
    .AddOrderingInfrastructure(builder.Configuration); // EF Core、仓储、Outbox

builder.Host.UseWolverine(opts =>
{
    opts.Discovery.IncludeAssembly(typeof(PlaceOrderHandler).Assembly);
    opts.UseFluentValidation();                  // 自动发现 validator
    opts.Policies.AddMiddleware<UnitOfWorkMiddleware>(chain =>
        chain.MessageType.CanBeCastTo<ICommand>()); // 只包裹命令
});

builder.Services.AddAuthentication().AddJwtBearer();
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("orders:write", p => p.RequireClaim("scope", "orders.write"));

var app = builder.Build();

app.UseExceptionHandler();
app.UseAuthentication();
app.UseAuthorization();

app.MapOrderEndpoints();
app.MapDefaultEndpoints();

app.Run();`

export const portSample = `// Domain/Repositories/IOrderRepository.cs — 端口由内层定义
public interface IOrderRepository
{
    Task<Order?> FindAsync(OrderId id, CancellationToken cancellationToken);

    void Add(Order order);
}

// Infrastructure/Persistence/EfOrderRepository.cs — 适配器由外层实现
internal sealed class EfOrderRepository(OrderingDbContext db) : IOrderRepository
{
    public Task<Order?> FindAsync(OrderId id, CancellationToken cancellationToken) =>
        db.Orders
          .Include(o => o.Lines)
          .FirstOrDefaultAsync(o => o.Id == id, cancellationToken);

    public void Add(Order order) => db.Orders.Add(order);
}`

export const architectureTestSample = `// tests/Nexus.Ordering.ArchitectureTests/DependencyRulesTests.cs
public sealed class DependencyRulesTests
{
    private static readonly Assembly Domain = typeof(Order).Assembly;
    private static readonly Assembly Application = typeof(PlaceOrderHandler).Assembly;

    [Fact]
    public void Domain_must_not_reference_any_technology()
    {
        var result = Types.InAssembly(Domain)
            .ShouldNot()
            .HaveDependencyOnAny(
                "Microsoft.EntityFrameworkCore",
                "Microsoft.AspNetCore",
                "MassTransit",
                "Wolverine",
                "System.Net.Http")
            .GetResult();

        result.IsSuccessful.ShouldBeTrue(
            "Domain 只能依赖 BCL，违规类型：" + string.Join(", ", result.FailingTypeNames ?? []));
    }

    [Fact]
    public void Application_must_not_reference_infrastructure()
    {
        Types.InAssembly(Application)
            .ShouldNot()
            .HaveDependencyOn("Nexus.Ordering.Infrastructure")
            .GetResult()
            .IsSuccessful.ShouldBeTrue("用例只能依赖端口，不能依赖适配器。");
    }
}`

export interface Adr {
  id: string
  title: string
  decision: string
  why: string
  cost: string
}

export const adrs: Adr[] = [
  {
    id: 'ADR-001',
    title: '先模块化单体，再按上下文拆分',
    decision: '每个限界上下文拥有独立项目、独立 schema 与独立契约，但先部署在同一个进程里。',
    why: '边界尚未稳定时拆服务，会把分布式复杂度提前引入；模块边界清晰后，拆分只是替换进程边界，而不是重写代码。',
    cost: '需要纪律：禁止跨模块直接引用，用架构测试守住。',
  },
  {
    id: 'ADR-002',
    title: '每个服务一个数据库 schema',
    decision: '服务之间不共享表，不允许跨库 JOIN，报表通过读模型或数仓聚合。',
    why: '数据所有权是自治的前提。共享数据库会让团队在锁、迁移和发布上重新耦合。',
    cost: '跨上下文查询需要 API 组合或事件投影，读一致性变为最终一致。',
  },
  {
    id: 'ADR-003',
    title: '跨边界命令默认异步',
    decision: '状态变更通过消息传递；跨服务同步调用只用于「必须立刻拿到答案」的查询。',
    why: '同步命令链会把可用性相乘、把延迟相加，最终形成分布式单体。',
    cost: '需要幂等、Saga、补偿与可观测性，前端要接受 202 与最终一致。',
  },
  {
    id: 'ADR-004',
    title: 'Outbox 取代分布式事务',
    decision: '聚合状态与待发送消息写入同一个本地事务，由后台分发器投递到 RabbitMQ。',
    why: '两阶段提交在云环境代价高且可用性差；at-least-once + 消费者幂等是更务实的工程选择。',
    cost: '存在毫秒级投递延迟，需要监控 Outbox 积压与死信。',
  },
  {
    id: 'ADR-005',
    title: 'CQRS 但不上 Event Sourcing',
    decision: '写侧聚合 + 读侧投影表，事件只作为边界同步手段，不作为唯一事实来源。',
    why: '当前没有审计回放、时间旅行查询的硬需求；ES 会显著抬高运维、迁移与团队学习成本。',
    cost: '读模型需要重建机制与版本化投影，投影延迟需要产品侧接受。',
  },
  {
    id: 'ADR-006',
    title: '契约只做加法',
    decision: '集成事件字段只新增不修改；破坏性变更发新版事件并双写过渡。',
    why: '消费者独立部署，生产者无法假设所有人同时升级。',
    cost: '事件会逐渐变宽，需要定期清理与文档化。',
  },
]

export interface AntiPattern {
  title: string
  symptom: string
  fix: string
}

export const antiPatterns: AntiPattern[] = [
  {
    title: '贫血模型 + 事务脚本',
    symptom: '实体只有 get/set，业务规则散落在 Handler 与 SQL 里，同一规则出现三份。',
    fix: '把规则收进聚合行为方法，Handler 只做加载、调用、提交。',
  },
  {
    title: '仓储泄漏 IQueryable',
    symptom: 'IOrderRepository 返回 IQueryable，Application 里出现 Include / Where / SQL 片段。',
    fix: '写侧仓储只暴露聚合级方法；读侧使用专用查询对象（Dapper）。',
  },
  {
    title: '领域层被 ORM 绑架',
    symptom: 'Order.cs 上出现 [Table]、[Column]、[Key]，领域程序集引用 EF Core。',
    fix: 'Fluent API 配置放 Infrastructure；领域类型保持 POCO。',
  },
  {
    title: '事务里直接 Publish',
    symptom: '数据库提交失败但消息已经发出，或提交成功消息丢失。',
    fix: 'Outbox：同一事务写消息表，后台分发器负责投递。',
  },
  {
    title: '跨服务共享数据库',
    symptom: '两个服务读写同一张表，靠“约定”避免冲突。',
    fix: 'schema per service；需要数据时用事件投影或 API 组合。',
  },
  {
    title: '分布式单体',
    symptom: '一次下单同步调用库存、支付、物流，任一超时全链路失败。',
    fix: '命令异步化 + Saga 编排 + 超时/熔断/补偿。',
  },
]
