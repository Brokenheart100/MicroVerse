import { layerColors } from './layerColors'

type StructureKind = 'solution' | 'dir' | 'project' | 'file' | 'config' | 'test' | 'meta'
export type StructureLayer = 'platform' | 'shared' | 'domain' | 'application' | 'infrastructure' | 'presentation' | 'tests'

interface StructureLayerMeta {
  label: string
  en: string
  color: string
}

export interface StructureNode {
  id: string
  name: string
  depth: number
  kind: StructureKind
  layer: StructureLayer
  note?: string
  role?: string
  rules?: string[]
}

/** Canonical folder/content legend for the detailed Clean Architecture blueprint. */
export const structureLayers: Record<StructureLayer, StructureLayerMeta> = {
  platform: { label: '编排 / 交付', en: 'Platform', color: layerColors.platform },
  shared: { label: '共享内核 / 契约', en: 'Building blocks', color: layerColors.shared },
  domain: { label: 'Domain', en: '领域层', color: layerColors.domain },
  application: { label: 'Application', en: '应用层', color: layerColors.application },
  infrastructure: { label: 'Infrastructure', en: '基础设施层', color: layerColors.infrastructure },
  presentation: { label: 'Presentation', en: '表现层', color: layerColors.presentation },
  tests: { label: 'Tests', en: '测试 / 门禁', color: layerColors.tests },
}


/**
 * The Ordering service is the reference implementation. Every other bounded
 * context copies this layout with its own model, schema and deployment.
 */
export const architectureStructure: StructureNode[] = [
  // ── 根级约定 ──
  { id: 'sln', name: 'Nexus.sln', depth: 0, kind: 'solution', layer: 'platform', note: '10 个生产项目 · 4 个测试项目', role: '整个蓝图只有一个解决方案入口。它不表达依赖方向，项目之间的 ProjectReference 才表达依赖方向。运行 dotnet test 时，架构测试会和单元测试一起执行。', rules: ['所有项目都挂在同一个 sln 下，方便本地一键 build / test', '生产项目 10 个：3 个 BuildingBlocks + 5 个 Ordering + 2 个 Aspire', '测试项目 4 个：Domain / Application / Integration / Architecture'] },
  { id: 'dir-build', name: 'Directory.Build.props', depth: 0, kind: 'config', layer: 'platform', note: 'TargetFramework / Nullable / 警告即错误', role: '把编译器约定放到仓库级，而不是复制进每个 csproj。新项目默认继承 net10.0、Nullable 与 TreatWarningsAsErrors。', rules: ['TargetFramework=net10.0、Nullable=enable、ImplicitUsings=enable', 'TreatWarningsAsErrors=true：警告不能悄悄进入主干'] },
  { id: 'dir-packages', name: 'Directory.Packages.props', depth: 0, kind: 'config', layer: 'platform', note: 'Central Package Management：版本只写一次', role: '所有 NuGet 版本集中在仓库根管理。升级 EF Core 或 MassTransit 只需改一处，然后全仓 build / test 验证。', rules: ['csproj 只写 PackageReference Include，不写 Version', '与页面 /stack 的版本基线一一对应'] },
  { id: 'editorconfig', name: '.editorconfig', depth: 0, kind: 'config', layer: 'platform', note: '格式化与命名约定', role: '强制缩进、命名与文件格式，减少无意义的 diff。', rules: ['C# 与 Vue/TS 共用一套仓库级格式规则', 'CI 用 dotnet format --verify-no-changes 检查'] },
  // ── src / BuildingBlocks ──
  { id: 'src', name: 'src/', depth: 0, kind: 'dir', layer: 'platform', note: '按层组织：BuildingBlocks + 业务服务', role: 'src 下只有两类东西：与业务无关的 BuildingBlocks，以及按限界上下文拆分的 Services。每个服务内部再按四层切分。', rules: ['跨上下文不共享领域类型', '共享的只有 BuildingBlocks 与 Contracts'] },
  { id: 'bb', name: 'BuildingBlocks/', depth: 1, kind: 'dir', layer: 'shared', note: '不含业务语义的共享内核', role: '只沉淀多上下文都会用到、且与具体业务无关的机制：聚合基类、Result、IUnitOfWork、Outbox 基础设施。', rules: ['不出现 Order、Payment 等业务词', 'Domain 零外部依赖；Application 只依赖 Domain 与抽象'] },
  { id: 'bb-domain', name: 'Nexus.BuildingBlocks.Domain/', depth: 2, kind: 'project', layer: 'domain', note: 'Entity / AggregateRoot / ValueObject / IDomainEvent', role: '最内层的技术无关基元。所有聚合都继承 AggregateRoot，事件通过 AddDomainEvent 登记。', rules: ['只引用 BCL', '不引用 EF Core、ASP.NET Core、Wolverine、MassTransit'] },
  { id: 'bb-domain-agg', name: 'Aggregates/AggregateRoot.cs', depth: 3, kind: 'file', layer: 'domain', role: '聚合根基类：维护未提交领域事件列表，并提供 AddDomainEvent / ClearDomainEvents。' },
  { id: 'bb-domain-entity', name: 'Entities/Entity.cs', depth: 3, kind: 'file', layer: 'domain', role: '实体基类：以强类型 ID 判等，而不是以所有字段判等。' },
  { id: 'bb-domain-vo', name: 'ValueObjects/ValueObject.cs', depth: 3, kind: 'file', layer: 'domain', role: '值对象基类：不可变、按组件值判等。Money / Address 继承它。' },
  { id: 'bb-domain-event', name: 'Events/IDomainEvent.cs', depth: 3, kind: 'file', layer: 'domain', note: '领域事件的标记接口', role: '领域事件只描述已经发生的事实；它不包含消息中间件、重试或序列化细节。' },
  { id: 'bb-app', name: 'Nexus.BuildingBlocks.Application/', depth: 2, kind: 'project', layer: 'application', note: 'Result / IUnitOfWork / 命令标记', role: '用例层的公共语言：Result 表达可预期失败，IUnitOfWork 定义事务边界，ICommand / IQuery 供中间件区分读写语义。', rules: ['只引用 Domain 与 BCL', '不出现 DbContext、HTTP 或消息 SDK'] },
  { id: 'bb-app-result', name: 'Result.cs', depth: 3, kind: 'file', layer: 'application', role: '显式结果类型：Success / Failure(Error)。失败是返回值，不是控制流异常。' },
  { id: 'bb-app-uow', name: 'IUnitOfWork.cs', depth: 3, kind: 'file', layer: 'application', note: '事务边界端口', role: 'Application 只知道“需要一个事务边界”，不知道实现是 EF Core 的 SaveChanges 还是别的持久化机制。', rules: ['不暴露 DbContext 或 DbTransaction', '由 Infrastructure 实现，由 UnitOfWorkMiddleware 调用'] },
  { id: 'bb-app-command', name: 'ICommand.cs', depth: 3, kind: 'file', layer: 'application', role: '命令标记接口：UnitOfWorkMiddleware 只包裹实现了 ICommand 的消息，查询不会开启写事务。' },
  { id: 'bb-app-query', name: 'IQuery.cs', depth: 3, kind: 'file', layer: 'application', role: '查询标记接口：读路径绕过聚合与事务，直接走读模型。' },
  { id: 'bb-app-middleware', name: 'Behaviors/UnitOfWorkMiddleware.cs', depth: 3, kind: 'file', layer: 'application', note: '只包裹 ICommand', role: 'Wolverine 中间件：在 Handler 之前开启工作单元，在 AfterAsync 提交、Finally 回滚。它只依赖 IUnitOfWork 端口。', rules: ['BeforeAsync / AfterAsync / Finally 约定，不实现管道接口', '校验失败时事务尚未开启'] },
  { id: 'bb-infra', name: 'Nexus.BuildingBlocks.Infrastructure/', depth: 2, kind: 'project', layer: 'infrastructure', note: 'EF Core 基类 / Outbox / OTel / 弹性', role: '把可复用的技术底座收敛到这里：Outbox 消息模型、消息转发器、OpenTelemetry 与弹性扩展。', rules: ['可以被具体服务的 Infrastructure 引用', '包含技术 SDK；不要把业务规则搬进来'] },
  { id: 'bb-infra-outbox', name: 'Persistence/OutboxMessage.cs', depth: 3, kind: 'file', layer: 'infrastructure', role: 'Outbox 表的消息模型：Id、Type、Payload、OccurredAt、ProcessedAt、RetryCount。' },
  { id: 'bb-infra-publisher', name: 'Messaging/OutboxPublisher.cs', depth: 3, kind: 'file', layer: 'infrastructure', note: '至少一次投递', role: '后台转发器：轮询未处理 Outbox 行，发到 Broker，成功后写 ProcessedAt；失败指数退避重试。' },
  { id: 'bb-infra-inbox', name: 'Messaging/InboxMessage.cs', depth: 3, kind: 'file', layer: 'infrastructure', role: 'Inbox 去重记录：以 MessageId 为主键，与投影写入同一本地事务。' },
  { id: 'bb-infra-otel', name: 'Observability/OpenTelemetryExtensions.cs', depth: 3, kind: 'file', layer: 'infrastructure', role: '统一的 OTel 配置：Activity、指标、W3C traceparent 透传。' },
  { id: 'bb-infra-resilience', name: 'Resilience/ResilienceExtensions.cs', depth: 3, kind: 'file', layer: 'infrastructure', role: '超时、重试、熔断、舱壁与限流策略的统一注册入口。' },
  // ── Ordering · Domain ──
  { id: 'services', name: 'Services/', depth: 1, kind: 'dir', layer: 'platform', note: '每个限界上下文 = 一个可独立部署单元', role: '每个上下文拥有自己的模型、数据库 schema 与发布节奏。目录结构相同，但语义完全独立。', rules: ['Ordering / Catalog / Inventory / Payment / Shipping / Notification / Identity 同构', '跨边界只通过 Contracts 集成事件沟通'] },
  { id: 'ordering', name: 'Ordering/', depth: 2, kind: 'dir', layer: 'platform', note: '本页样板的限界上下文', role: 'Ordering 是核心域：负责订单聚合、下单用例、Outbox 与 Saga 编排。下面的结构就是其他上下文的模板。' },
  { id: 'ord-domain', name: 'Nexus.Ordering.Domain/', depth: 3, kind: 'project', layer: 'domain', note: 'Order 聚合、Money、领域事件、仓储端口', role: '业务规则的最后防线。所有状态变更必须经过聚合方法；项目文件里没有任何 PackageReference。', rules: ['零基础设施依赖：不引用 EF Core / Dapper / Wolverine / MassTransit / ASP.NET Core', '可以引用 BCL 与 BuildingBlocks.Domain', '类型名必须是业务语言：Order、Money、OrderConfirmed'] },
  { id: 'ord-order', name: 'Orders/Order.cs', depth: 4, kind: 'file', layer: 'domain', note: '聚合根：Confirm / MarkPaid / Ship / Complete / Cancel', role: 'Order 聚合根：私有 setter + 行为方法守卫不变式，状态变化时通过 AddDomainEvent 登记领域事件。', rules: ['空订单不能 Confirm', '状态单向：Draft → Confirmed → Paid → Shipped → Completed', '金额使用下单时的快照'] },
  { id: 'ord-line', name: 'Orders/OrderLine.cs', depth: 4, kind: 'file', layer: 'domain', role: '订单行实体：只允许通过 Order 聚合根访问，Quantity 范围 1–99。' },
  { id: 'ord-events', name: 'Orders/OrderEvents.cs', depth: 4, kind: 'file', layer: 'domain', note: 'OrderPlaced / OrderConfirmed / …', role: '领域事件：记录已经发生的业务事实。事件是状态变更的副产品，由工作单元统一派发。' },
  { id: 'ord-orderid', name: 'Orders/OrderId.cs', depth: 4, kind: 'file', layer: 'domain', role: '强类型 ID：避免把 OrderId 与 CustomerId 混用；非法状态更难被表达。' },
  { id: 'ord-status', name: 'Orders/OrderStatus.cs', depth: 4, kind: 'file', layer: 'domain', role: '订单状态枚举：状态本身不携带可变行为，迁移规则留在 Order 聚合。' },
  { id: 'ord-errors', name: 'Orders/OrderErrors.cs', depth: 4, kind: 'file', layer: 'domain', role: '领域错误常量：给 Result 提供稳定的错误码与中文消息。' },
  { id: 'ord-repo', name: 'Orders/IOrderRepository.cs', depth: 4, kind: 'file', layer: 'domain', note: '端口：由内层定义，外层实现', role: '仓储端口：领域只声明需要什么持久化能力（GetAsync / GetDraftOlderThanAsync / Add / Remove），不关心 EF Core 或 SQL 的存在。', rules: ['接口属于 Domain；实现属于 Infrastructure', '一个聚合一个仓储'] },
  { id: 'ord-money', name: 'Shared/Money.cs', depth: 4, kind: 'file', layer: 'domain', role: '值对象：金额 + 币种，不可变，自带运算与校验。' },
  { id: 'ord-address', name: 'Shared/Address.cs', depth: 4, kind: 'file', layer: 'domain', role: '值对象：收货地址，按值判等，可被 Order 快照。' },
  // ── Ordering · Application ──
  { id: 'ord-app', name: 'Nexus.Ordering.Application/', depth: 3, kind: 'project', layer: 'application', note: 'PlaceOrder / GetOrder / 校验器 / 端口', role: '用例编排层：加载聚合、调用领域行为、提交工作单元。每个命令/查询都是一个独立用例。', rules: ['只依赖 Domain 与 BuildingBlocks.Application', '不引用 Infrastructure、EF Core、ASP.NET Core、消息 SDK', '外部能力通过 Abstractions/ 下的端口声明'] },
  { id: 'ord-place-handler', name: 'Orders/PlaceOrderHandler.cs', depth: 4, kind: 'file', layer: 'application', note: '命令处理器：Handle 约定', role: 'PlaceOrder 用例：创建 Order、Add 到仓储、提交工作单元。由 Wolverine 按 Handle 约定发现，不实现接口、不注册管道。', rules: ['一个 Handler 只编排一个用例', '不包含业务规则；规则在聚合中', '返回 Result，不抛业务异常'] },
  { id: 'ord-place-validator', name: 'Orders/PlaceOrderValidator.cs', depth: 4, kind: 'file', layer: 'application', note: 'FluentValidation：格式校验', role: '输入格式校验：行数量、Quantity > 0、地址必填。由 Wolverine 校验中间件在事务之前执行。', rules: ['格式校验在 Application；业务不变式在 Domain', '失败返回 400 ProblemDetails，不进入事务'] },
  { id: 'ord-get-handler', name: 'Orders/GetOrderHandler.cs', depth: 4, kind: 'file', layer: 'application', role: '读用例：不加载聚合，直接通过 IDbConnectionFactory 用 Dapper 查询投影表，返回为界面裁剪的 OrderDetails。' },
  { id: 'ord-confirmed-handler', name: 'Orders/OrderConfirmedHandler.cs', depth: 4, kind: 'file', layer: 'application', role: '消费领域事件：把 OrderConfirmed 翻译成集成事件，交给 Outbox 在同一个工作单元里写入。' },
  { id: 'ord-abstractions', name: 'Abstractions/', depth: 4, kind: 'dir', layer: 'application', note: '端口：读写模型 / 支付 / 库存', role: 'Application 需要的外部能力都以端口形式声明：IDbConnectionFactory、ICatalogSnapshotReader、IIdempotencyStore、IOutboxWriter 等。', rules: ['端口命名描述能力，而不是技术实现', '适配器在 Infrastructure 中实现'] },
  { id: 'ord-app-readstore', name: 'IDbConnectionFactory.cs', depth: 5, kind: 'file', layer: 'application', role: '数据库连接工厂端口：读用例通过 Dapper 直查投影表，不加载聚合。' },
  { id: 'ord-app-payment', name: 'IPaymentGateway.cs', depth: 5, kind: 'file', layer: 'application', role: '支付端口：授权、捕获与退款。实现可以是 Stripe、Adyen，或测试中的 fake。' },
  { id: 'ord-app-stock', name: 'IStockInventory.cs', depth: 5, kind: 'file', layer: 'application', role: '库存端口：Reserve / Release，供 Ordering 的 Saga 调用。' },
  // ── Ordering · Infrastructure ──
  { id: 'ord-infra', name: 'Nexus.Ordering.Infrastructure/', depth: 3, kind: 'project', layer: 'infrastructure', note: 'EF Core、Dapper 读模型、Outbox、支付网关', role: '技术细节的终点：实现 Application / Domain 定义的端口，负责 EF Core 映射、Dapper 查询、Outbox 转发与外部支付适配。', rules: ['可以引用任意技术 SDK', '只能翻译技术，不能承载业务规则', '被 Api 的组合根引用，不被 Domain / Application 引用'] },
  { id: 'ord-dbcontext', name: 'Persistence/OrderingDbContext.cs', depth: 4, kind: 'file', layer: 'infrastructure', note: 'EF Core：聚合映射与 Outbox 表', role: 'Ordering 的写侧 DbContext：Orders / OrderLines / OutboxMessages / InboxMessages 等映射与事务提交。', rules: ['不暴露给 Application；通过 IUnitOfWork 端口使用', 'SaveChanges 与 Outbox 写入同一事务'] },
  { id: 'ord-config', name: 'Persistence/OrderConfiguration.cs', depth: 4, kind: 'file', layer: 'infrastructure', note: 'Fluent API：owned type / 并发令牌', role: 'Order 聚合的 EF Core 映射：owned type 把值对象展开为列，并发令牌防丢失更新。' },
  { id: 'ord-ef-repo', name: 'Persistence/EfOrderRepository.cs', depth: 4, kind: 'file', layer: 'infrastructure', role: 'IOrderRepository 的 EF Core 适配器：加载聚合时 Include 行，Add 只是登记到变更跟踪。' },
  { id: 'ord-migrations', name: 'Persistence/Migrations/', depth: 4, kind: 'dir', layer: 'infrastructure', note: 'EF Core 迁移：只存在于基础设施层', role: '数据库 schema 的版本化脚本。Domain / Application 永远看不到迁移的存在。' },
  { id: 'ord-readmodel', name: 'ReadModels/DapperOrderReadStore.cs', depth: 4, kind: 'file', layer: 'infrastructure', role: '读模型约定：Dapper 直查 ordering.order_details / order_lines 投影表，SQL 由 Application/Orders/GetOrderHandler.cs 执行，不经过 EF Core 变更跟踪。' },
  { id: 'ord-outbox', name: 'Outbox/OutboxDispatcher.cs', depth: 4, kind: 'file', layer: 'infrastructure', note: '轮询、投递、指数退避', role: '后台转发器：轮询 Outbox 未处理行，发布到 RabbitMQ / MassTransit，成功后标记 ProcessedAt。', rules: ['与业务写入同一事务落库', '投递失败可重试；消费者必须幂等'] },
  { id: 'ord-payments', name: 'Payments/StripeGateway.cs', depth: 4, kind: 'file', layer: 'infrastructure', role: 'IPaymentGateway 的 Stripe 适配器：把外部 SDK 的异常翻译为内部 Result。' },
  { id: 'ord-di', name: 'DependencyInjection.cs', depth: 4, kind: 'file', layer: 'infrastructure', note: 'AddOrderingInfrastructure：绑定端口与适配器', role: '组合辅助：把 IOrderRepository → EfOrderRepository、IPaymentGateway → StripeGateway 等绑定集中注册。' },
  // ── Ordering · Api + Contracts ──
  { id: 'ord-api', name: 'Nexus.Ordering.Api/', depth: 3, kind: 'project', layer: 'presentation', note: 'Minimal API、组合根、OpenAPI', role: '协议层 + 组合根：端点只做鉴权、绑定、调用用例、映射 HTTP；Program.cs 是唯一同时看见抽象与实现的地方。', rules: ['端点不直接使用 DbContext', '不承载业务规则', '不订阅集成事件'] },
  { id: 'ord-program', name: 'Program.cs', depth: 4, kind: 'file', layer: 'presentation', note: '组合根：唯一同时看见抽象与实现的地方', role: '组合根：注册 Application / Infrastructure、配置 Wolverine 中间件、认证与端点映射；末尾保留 public partial class Program，供集成测试的 WebApplicationFactory<Program> 访问入口。', rules: ['先 AddOrderingApplication，再 AddOrderingInfrastructure', 'UseWolverine 只织入可观测性 → 校验 → 事务', '所有实现绑定集中在这里', '保留 public partial class Program { }，不要改成 internal'] },
  { id: 'ord-endpoints', name: 'Endpoints/OrdersEndpoints.cs', depth: 4, kind: 'file', layer: 'presentation', note: 'POST /orders · GET /orders/{id}', role: 'Minimal API 端点：把 HTTP 请求翻译成 PlaceOrderCommand / GetOrderQuery；按 PlaceOrderStatus 映射 201 / 409 / 400，查询空结果映射 404。' },
  { id: 'ord-api-contracts', name: 'Contracts/PlaceOrderRequest.cs', depth: 4, kind: 'file', layer: 'presentation', role: 'HTTP 请求 DTO：与领域模型分离。端点负责绑定并转换为命令。' },
  { id: 'ord-result-ext', name: 'Extensions/ResultExtensions.cs', depth: 4, kind: 'file', layer: 'presentation', role: 'Result → HTTP 的翻译器：成功返回 201 + Location，失败映射为 RFC 9457 ProblemDetails。' },
  { id: 'ord-contracts', name: 'Nexus.Ordering.Contracts/', depth: 3, kind: 'project', layer: 'shared', note: '集成事件与公开 DTO，只做加法', role: '跨上下文契约：只包含集成事件与公开 DTO，Version 只增不减；不引用任何实现项目。', rules: ['只做加法：新增字段/事件，不修改已发布语义', '不包含 Domain 类型', '被其他上下文与 Ordering 一起引用'] },
  { id: 'ord-contracts-placed', name: 'IntegrationEvents/OrderPlacedIntegrationEvent.cs', depth: 4, kind: 'file', layer: 'shared', note: 'OrderPlaced → 库存 / 通知 / 读侧', role: '跨上下文集成事件：OrderPlaced 携带 OrderId、Lines 快照、OccurredAt 与幂等键。' },
  { id: 'ord-contracts-confirmed', name: 'IntegrationEvents/OrderConfirmedIntegrationEvent.cs', depth: 4, kind: 'file', layer: 'shared', role: 'OrderConfirmed 集成事件：通知下游上下文订单已确认，可进入履约流程。' },
  // ── tests / aspire / deploy / workflows ──
  { id: 'tests', name: 'tests/', depth: 0, kind: 'dir', layer: 'tests', note: '4 个测试项目：纯内存 → 集成 → 架构门禁', role: '测试按反馈速度分层：Domain 纯内存毫秒级，Application 用 fake 端口，Integration 用 Testcontainers，Architecture 把依赖规则变成 CI 红灯。' },
  { id: 'tests-domain', name: 'Nexus.Ordering.Domain.Tests/', depth: 1, kind: 'test', layer: 'tests', note: '纯内存，毫秒级，覆盖全部不变式', role: '最快的一层：直接实例化 Order / Money，不启动数据库或容器。' },
  { id: 'tests-domain-order', name: 'Orders/OrderTests.cs', depth: 2, kind: 'file', layer: 'tests', role: '聚合不变式与状态机测试：Place 空行拒绝、金额与领域事件、改数量、确认、取消分支与发货后不可取消。' },
  { id: 'tests-domain-money', name: 'Orders/MoneyTests.cs', depth: 2, kind: 'file', layer: 'tests', role: '值对象测试：币种不匹配不能相加、金额精度与四舍五入规则。' },
  { id: 'tests-app', name: 'Nexus.Ordering.Application.Tests/', depth: 1, kind: 'test', layer: 'tests', note: 'Handler，端口用 fake', role: '用例测试：用 fake 端口替换仓储、商品目录与幂等存储，验证编排、短路、结果映射与幂等重放。' },
  { id: 'tests-app-handler', name: 'Orders/PlaceOrderHandlerTests.cs', depth: 2, kind: 'file', layer: 'tests', role: 'PlaceOrderHandler 测试：合法输入创建订单、未上架商品短路为 ProductUnavailable、空行兜底为领域错误、幂等键重放不重复下单。' },
  { id: 'tests-app-fakes', name: 'Fakes/FakeOrderReadStore.cs', depth: 2, kind: 'file', layer: 'tests', role: '读模型 fake：让 Application 测试不依赖 Dapper 或数据库。' },
  { id: 'tests-integration', name: 'Nexus.Ordering.IntegrationTests/', depth: 1, kind: 'test', layer: 'tests', note: 'Testcontainers：真实 PostgreSQL + RabbitMQ', role: '端到端验证端点、EF Core、Outbox 与消息投递；验证事务失败时不会部分提交。' },
  { id: 'tests-int-endpoint', name: 'Orders/PlaceOrderEndpointTests.cs', depth: 2, kind: 'file', layer: 'tests', role: 'POST /orders 的集成测试：真实 PostgreSQL + RabbitMQ，验证 201 落单、Outbox 同事务 +1、未上架商品 409 不落库。' },
  { id: 'tests-int-fixture', name: 'Fixtures/PostgresFixture.cs', depth: 2, kind: 'file', layer: 'tests', role: 'Testcontainers 夹具：启动 Postgres / RabbitMQ 容器并注入连接串。' },
  { id: 'tests-arch', name: 'Nexus.Architecture.Tests/', depth: 1, kind: 'test', layer: 'tests', note: 'NetArchTest：把依赖规则变成 CI 门禁', role: '架构测试：用 NetArchTest 断言依赖方向与命名约定；规则被违反时构建直接失败。' },
  { id: 'tests-arch-deps', name: 'DependencyTests.cs', depth: 2, kind: 'file', layer: 'tests', note: 'Domain 不依赖任何基础设施', role: '依赖规则断言：Domain 不引用 EF Core / ASP.NET Core / Wolverine / MassTransit；Application 不引用 Infrastructure。' },
  { id: 'tests-arch-naming', name: 'NamingTests.cs', depth: 2, kind: 'file', layer: 'tests', role: '命名约定断言：Handler 以 Handler 结尾、Validator 以 Validator 结尾、领域事件以过去式命名。' },
  { id: 'aspire', name: 'aspire/', depth: 0, kind: 'dir', layer: 'platform', note: '本地编排：一条命令拉起全部依赖', role: 'AppHost 负责编排 Postgres / RabbitMQ / Redis 与服务，ServiceDefaults 负责可观测性与弹性样板。' },
  { id: 'aspire-apphost', name: 'Nexus.AppHost/', depth: 1, kind: 'project', layer: 'platform', note: '一条命令拉起 Postgres / RabbitMQ / Redis', role: 'Aspire AppHost：以代码声明资源拓扑、依赖关系与启动顺序，开发者只需 dotnet run。' },
  { id: 'aspire-apphost-prog', name: 'Program.cs', depth: 2, kind: 'file', layer: 'platform', role: '声明 Postgres、RabbitMQ、Redis 与 Ordering.Api / Worker，并注入连接串。' },
  { id: 'aspire-defaults', name: 'Nexus.ServiceDefaults/', depth: 1, kind: 'project', layer: 'platform', note: 'OTel / 健康检查 / 弹性统一样板', role: '服务默认值：OpenTelemetry、健康检查、服务发现与弹性策略统一扩展方法。' },
  { id: 'aspire-defaults-ext', name: 'Extensions.cs', depth: 2, kind: 'file', layer: 'platform', role: 'AddServiceDefaults / MapDefaultEndpoints：所有服务共享同一套可观测性与健康检查。' },
  { id: 'deploy', name: 'deploy/', depth: 0, kind: 'dir', layer: 'platform', note: '本地依赖 + K8s + Bicep', role: '部署资产与代码同仓：本地用 compose，Kubernetes 用清单，Azure 用 Bicep；镜像由 CI 构建推送。' },
  { id: 'deploy-compose', name: 'docker-compose.yml', depth: 1, kind: 'file', layer: 'platform', note: '本地 Postgres / RabbitMQ / Redis', role: '本地依赖编排（可选；Aspire AppHost 也可以拉起同样资源）。' },
  { id: 'deploy-k8s', name: 'k8s/', depth: 1, kind: 'dir', layer: 'platform', role: 'Kubernetes 清单：API 与 Worker 分开部署，通过 HPA 独立伸缩。' },
  { id: 'deploy-k8s-api', name: 'ordering-api.yaml', depth: 2, kind: 'file', layer: 'platform', note: 'Deployment + Service + HPA', role: 'Ordering API 的 Deployment / Service / HPA；就绪探针指向 /health/ready。' },
  { id: 'deploy-k8s-worker', name: 'ordering-worker.yaml', depth: 2, kind: 'file', layer: 'platform', note: 'Outbox 转发器 + Saga 消费者', role: 'Ordering Worker 的 Deployment：只消费消息与转发 Outbox，不暴露 HTTP。' },
  { id: 'deploy-k8s-kust', name: 'kustomization.yaml', depth: 2, kind: 'file', layer: 'platform', role: 'Kustomize 入口：把 API / Worker 清单组合成环境覆盖。' },
  { id: 'deploy-bicep', name: 'bicep/', depth: 1, kind: 'dir', layer: 'platform', role: 'Azure 基础设施即代码：Container Apps、Postgres Flexible Server、Service Bus 等。' },
  { id: 'deploy-bicep-main', name: 'main.bicep', depth: 2, kind: 'file', layer: 'platform', role: '主入口：组合模块并输出托管身份与连接信息。' },
  { id: 'deploy-bicep-mod', name: 'modules/container-app.bicep', depth: 2, kind: 'file', layer: 'platform', role: '可复用模块：声明 Container App 的镜像、扩缩容与健康探针。' },
  { id: 'workflows', name: '.github/workflows/', depth: 0, kind: 'dir', layer: 'platform', note: 'CI：build → test → architecture tests', role: 'CI/CD 流水线：每次 push 运行 build、单元测试、集成测试与架构测试；主干通过后构建镜像并部署。' },
  { id: 'workflows-ci', name: 'ci.yml', depth: 1, kind: 'file', layer: 'platform', note: 'format → build → fast lane → integration', role: 'CI：恢复、格式校验、零警告构建，再以 fast-lane 与 integration 两条车道运行四类测试；架构测试或集成测试失败直接阻断合并。' },
  { id: 'workflows-deploy', name: 'deploy.yml', depth: 1, kind: 'file', layer: 'platform', note: '镜像推送 + 迁移 Job + 部署', role: '部署：构建镜像并推送、运行 EF Core 迁移 Job、更新 Container Apps / K8s。' },
]

/** Reconstructs the full path for the node at `index` from its depth column. */
export function structurePath(nodes: StructureNode[], index: number): string {
  const stack: string[] = []
  for (let i = 0; i <= index; i++) {
    const node = nodes[i]
    if (!node) continue
    stack[node.depth] = node.name
    stack.length = node.depth + 1
  }
  return stack.join('/').replace(/\/+/g, '/').replace(/\/$/, '')
}