export type StackCategory =
  | 'runtime'
  | 'api'
  | 'data'
  | 'messaging'
  | 'observability'
  | 'testing'
  | 'devops'
  | 'security'

export interface CategoryMeta {
  id: StackCategory
  label: string
  en: string
  color: string
}

export const categories: CategoryMeta[] = [
  { id: 'runtime', label: '运行时', en: 'Runtime', color: '#a78bfa' },
  { id: 'api', label: '接口与管道', en: 'API', color: '#ffb86b' },
  { id: 'data', label: '数据访问', en: 'Data', color: '#22d3ee' },
  { id: 'messaging', label: '消息与一致性', en: 'Messaging', color: '#8ab4ff' },
  { id: 'observability', label: '可观测性', en: 'Observability', color: '#f0abfc' },
  { id: 'testing', label: '测试', en: 'Testing', color: '#ff7a9c' },
  { id: 'devops', label: '交付', en: 'Delivery', color: '#c4b5fd' },
  { id: 'security', label: '安全', en: 'Security', color: '#fbbf24' },
]

export interface StackItem {
  name: string
  category: StackCategory
  version: string
  role: string
  why: string
  tag?: string
}

export const stackItems: StackItem[] = [
  {
    name: '.NET 10',
    category: 'runtime',
    version: 'LTS',
    role: '统一运行时：Web、Worker、gRPC、CLI 共用一套 BCL 与工具链。',
    why: 'LTS 支持周期长；JIT 与 GC 持续优化；容器镜像小，冷启动可控。',
    tag: '基线',
  },
  {
    name: 'C# 14',
    category: 'runtime',
    version: 'LangVersion latest',
    role: 'record、模式匹配、nullable、主构造函数表达领域约束。',
    why: '让“非法状态不可表达”成为默认写法，而不是靠约定。',
  },
  {
    name: 'ASP.NET Core 10',
    category: 'runtime',
    version: '10.0',
    role: 'HTTP 端点、中间件、DI、配置、健康检查。',
    why: '内置限流、输出缓存、ProblemDetails；与 OpenTelemetry 无缝集成。',
  },
  {
    name: 'Minimal APIs',
    category: 'api',
    version: 'built-in',
    role: '每个用例一个端点，绑定请求 DTO，调用 Wolverine 命令总线。',
    why: '比控制器少一层约定；端点即契约，容易做集成测试与 OpenAPI。',
    tag: '默认',
  },
  {
    name: 'Wolverine',
    category: 'api',
    version: '6.x',
    role: '命令 / 查询分发与编译期中间件：校验、事务、幂等、可观测性。',
    why: '按 Handle 约定发现处理器，少写接口与注册；中间件在编译期织入，调用链更短、更容易诊断。',
    tag: '默认',
  },
  {
    name: 'FluentValidation',
    category: 'api',
    version: '11.x',
    role: '输入格式校验，作为 Wolverine 校验中间件自动执行。',
    why: '规则可组合、可测试；与领域不变式分工明确：格式 vs 业务。',
  },
  {
    name: 'YARP',
    category: 'api',
    version: '2.2',
    role: '边缘反向代理：路由、鉴权、限流、请求日志。',
    why: '纯 .NET、配置化路由、可编程中间件；不必为网关引入第二套技术栈。',
  },
  {
    name: 'gRPC / Protobuf',
    category: 'api',
    version: 'HTTP/2',
    role: '服务间同步查询：库存可用量、商品快照。',
    why: '强类型契约、二进制体积小、支持流式；比 JSON over HTTP 更适合内部调用。',
  },
  {
    name: 'EF Core 10',
    category: 'data',
    version: '10.0',
    role: '写侧：聚合映射、变更跟踪、事务、迁移。',
    why: '聚合整体加载/保存语义清晰；拦截器可实现 Outbox 与审计字段。',
    tag: '写侧',
  },
  {
    name: 'Npgsql',
    category: 'data',
    version: '9.x',
    role: 'PostgreSQL 驱动；每个服务独立 schema。',
    why: '事务、JSONB、部分索引、行级锁都成熟；本地用容器，生产用托管实例。',
  },
  {
    name: 'Dapper',
    category: 'data',
    version: '2.1',
    role: '读侧：手写 SQL 映射到扁平 DTO。',
    why: '没有变更跟踪与导航属性开销；查询形状完全可控，性能可预测。',
    tag: '读侧',
  },
  {
    name: 'Redis',
    category: 'data',
    version: '7.x',
    role: '分布式缓存、幂等键、限流计数器。',
    why: 'HybridCache 本地 + 分布式两级缓存；TTL 与原子操作用得上。',
  },
  {
    name: 'MassTransit',
    category: 'messaging',
    version: '8.x',
    role: '消息总线抽象、消费者、Saga 状态机、重试与死信。',
    why: '一套编程模型覆盖 RabbitMQ 与 Azure Service Bus；Saga 持久化开箱即用。',
    tag: '默认',
  },
  {
    name: 'RabbitMQ',
    category: 'messaging',
    version: '4.x',
    role: '本地与自托管环境的 Broker；topic exchange 路由事件。',
    why: '运维成熟、管理界面清晰；Aspire 一行代码拉起容器。',
  },
  {
    name: 'Azure Service Bus',
    category: 'messaging',
    version: 'managed',
    role: '生产托管 Broker：会话、死信、重复检测。',
    why: '免运维；原生支持有序会话与调度消息，适合跨区域部署。',
    tag: '生产',
  },
  {
    name: 'Outbox + Inbox',
    category: 'messaging',
    version: 'pattern',
    role: '本地事务内写消息；消费端按 MessageId 去重。',
    why: '不引入 2PC 也能保证“不丢”；至少一次 + 幂等 = 效果上恰好一次。',
  },
  {
    name: 'OpenTelemetry .NET',
    category: 'observability',
    version: '1.9',
    role: 'Traces、Metrics、Logs 统一采集，OTLP 导出。',
    why: '厂商中立；ASP.NET Core、HttpClient、EF Core、MassTransit 自动埋点。',
  },
  {
    name: 'Serilog',
    category: 'observability',
    version: '4.x',
    role: '结构化日志，输出 JSON 到 stdout 或 OTLP。',
    why: '请求作用域携带 OrderId / SagaId；与 OpenTelemetry 的 trace_id 对齐。',
  },
  {
    name: 'Aspire Dashboard',
    category: 'observability',
    version: '13.x',
    role: '本地查看资源、日志、追踪、指标。',
    why: '零配置；启动 AppHost 就能看到服务依赖图与实时遥测。',
    tag: '开发',
  },
  {
    name: 'xUnit v3',
    category: 'testing',
    version: '3.x',
    role: '单元与集成测试；并行执行、理论数据。',
    why: '生态稳定；与 WebApplicationFactory、Testcontainers 配合成熟。',
  },
  {
    name: 'Shouldly',
    category: 'testing',
    version: '4.x',
    role: '断言库，失败信息可读。',
    why: '比 FluentAssertions 的许可更省心；断言失败直接指出期望与实际。',
  },
  {
    name: 'Testcontainers',
    category: 'testing',
    version: '4.x',
    role: '测试时拉起 PostgreSQL、RabbitMQ、Redis。',
    why: '不依赖本机安装；测试环境与生产版本一致，避免“我机器上能跑”。',
  },
  {
    name: 'NetArchTest',
    category: 'testing',
    version: '1.3',
    role: '把依赖方向写成测试：Domain 不得引用基础设施。',
    why: '架构约束会腐化；只有 CI 里的红灯能阻止它。',
    tag: '护栏',
  },
  {
    name: 'Aspire AppHost',
    category: 'devops',
    version: '13.x',
    role: '声明式资源图：数据库、Broker、服务、依赖与健康检查。',
    why: '本地与部署共享同一张图；一条命令拉起全部依赖。',
  },
  {
    name: 'Docker',
    category: 'devops',
    version: 'multi-stage',
    role: '每个服务独立镜像；chiseled runtime 减小体积。',
    why: '构建可复现；镜像即部署单元，回滚就是切 tag。',
  },
  {
    name: 'GitHub Actions',
    category: 'devops',
    version: 'CI/CD',
    role: '构建、测试、架构校验、镜像扫描、按服务发布。',
    why: '路径过滤只跑受影响服务；矩阵构建并行。',
  },
  {
    name: 'Bicep',
    category: 'devops',
    version: 'IaC',
    role: '声明式描述 Container Apps、Service Bus、PostgreSQL、Key Vault。',
    why: '类型检查与模块化；与 Azure 资源模型同步，避免手点门户。',
  },
  {
    name: 'OpenIddict',
    category: 'security',
    version: '6.x',
    role: 'OIDC / OAuth 2.1 授权服务器：授权码 + PKCE、客户端凭据。',
    why: '开源、可嵌入、支持令牌轮换；比自研 JWT 签发安全得多。',
    tag: '身份',
  },
  {
    name: 'JWT + JWKS',
    category: 'security',
    version: 'RS256',
    role: '服务只验证签名与 scope，不查询用户库。',
    why: '无状态鉴权；密钥轮换通过 JWKS 缓存自动生效。',
  },
  {
    name: 'Key Vault / User Secrets',
    category: 'security',
    version: 'managed',
    role: '连接串、签名证书、第三方密钥。',
    why: '秘密不进仓库；本地用 User Secrets，生产用托管身份读取。',
  },
]

export interface VersionRow {
  component: string
  package: string
  version: string
  channel: string
  note: string
}

export const versions: VersionRow[] = [
  { component: '运行时', package: 'Microsoft.NETCore.App', version: '10.0', channel: 'LTS', note: '三年支持；容器基础镜像 mcr.microsoft.com/dotnet/aspnet:10.0' },
  { component: 'Web 框架', package: 'Microsoft.AspNetCore.App', version: '10.0', channel: 'GA', note: '随运行时发布，不单独引包' },
  { component: 'ORM', package: 'Microsoft.EntityFrameworkCore', version: '10.0', channel: 'GA', note: '写侧；迁移按服务独立管理' },
  { component: 'PostgreSQL', package: 'Npgsql.EntityFrameworkCore.PostgreSQL', version: '10.0', channel: 'GA', note: '与 EF Core 主版本对齐' },
  { component: '命令总线', package: 'WolverineFx', version: '6.x', channel: 'GA', note: 'Handle 约定 + 编译期中间件；事务策略按消息类型挂载' },
  { component: '消息总线', package: 'MassTransit', version: '8.x', channel: 'GA', note: 'RabbitMQ 与 Azure Service Bus 双传输' },
  { component: '校验', package: 'FluentValidation', version: '11.x', channel: 'GA', note: '只校验输入格式，业务规则在聚合' },
  { component: '弹性', package: 'Microsoft.Extensions.Http.Resilience', version: '9.x', channel: 'GA', note: '标准管道：超时、重试、熔断、舱壁' },
  { component: '遥测', package: 'OpenTelemetry.Extensions.Hosting', version: '1.9', channel: 'GA', note: 'OTLP exporter + Aspire dashboard' },
  { component: '测试', package: 'xunit.v3', version: '3.x', channel: 'GA', note: '并行集合与理论数据' },
  { component: '集成测试', package: 'Testcontainers.PostgreSql', version: '4.x', channel: 'GA', note: '每个测试程序集一个容器，事务回滚隔离' },
  { component: '编排', package: 'Aspire.Hosting.AppHost', version: '13.x', channel: 'GA', note: '资源图 + 服务发现 + 健康检查' },
]

export interface Rejected {
  name: string
  reason: string
  instead: string
}

export const rejected: Rejected[] = [
  {
    name: '通用 Repository<T>',
    reason: '把聚合退化成一个可查询的表，边界与不变式都消失；还会漏出 IQueryable。',
    instead: '每个聚合一个仓储接口，只暴露 Add / Get / Remove。',
  },
  {
    name: 'AutoMapper 自动映射',
    reason: '运行时映射难调试，容易隐藏 N+1；领域对象与 DTO 的差异被悄悄抹平。',
    instead: '手写映射方法，类型系统会逼你面对每一个字段。',
  },
  {
    name: '用进程内通知发领域事件',
    reason: '通知在事务提交前触发；处理器失败会回滚业务，或产生幽灵消息。',
    instead: '聚合登记领域事件，SaveChanges 时写 Outbox，提交后由转发器发布。',
  },
  {
    name: '一上来就 Event Sourcing',
    reason: '事件版本、快照、重放、GDPR 删除都变复杂；多数团队不需要完整审计链。',
    instead: '状态存储 + 领域事件 + Outbox；确有审计需求再引入事件存储。',
  },
  {
    name: '每个实体一个微服务',
    reason: '把数据库外键拆成网络调用，分布式事务与联表查询随之爆炸。',
    instead: '按限界上下文拆分；一个上下文一个服务、一个 schema。',
  },
]
