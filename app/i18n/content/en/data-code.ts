// English content catalog for the code chapter (/code).
// Keys are the exact Chinese source strings from app/data/code/*; code samples and C# comments are intentionally left untouched.
const dataCode: Record<string, string> = {
  // layers.ts
  '接口层': 'API layer',
  '测试': 'Testing',

  // files/*.ts — summaries
  '订单聚合根。状态机 Draft → Confirmed → Paid → Shipped → Completed；行为方法统一返回 Result 与 OrderErrors；状态变更登记领域事件，由工作单元在提交前派发。': 'Order Aggregate root. State machine: Draft → Confirmed → Paid → Shipped → Completed. Behavior methods return Result and OrderErrors consistently; state changes record Domain events that the Unit of Work dispatches before commit.',
  '聚合内实体。只有聚合根能创建行；数量范围 1–99，Subtotal 由当前单价与数量计算；对外只暴露只读属性。': 'Entity inside the Aggregate. Only the Aggregate root can create lines; quantity ranges from 1–99, Subtotal is computed from the current unit price and quantity, and only read-only properties are exposed.',
  '金额值对象。金额与币种不可分割；构造函数私有，只能通过 Of / Cny / Zero 创建；跨币种相加直接抛异常，避免把汇率问题带进领域。': 'Money Value object. Amount and currency are inseparable; the constructor is private, so instances come only from Of / Cny / Zero; adding different currencies throws, keeping exchange-rate concerns out of the domain.',
  '领域事件用不可变 record 表达“已经发生的事实”。命名用过去式，携带接收方需要的最小信息；跨边界前由 Handler 转成集成事件。': 'Domain events are immutable records expressing facts that have already happened. Named in the past tense, they carry only the minimum information receivers need; a handler converts them into Integration events before crossing a boundary.',
  '仓储是领域层的端口，不是通用 CRUD。只暴露聚合需要的操作（读取、清理过期 Draft、Add / Remove），基础设施层提供适配器。': 'The Repository is a Port in the domain layer, not generic CRUD. It exposes only the operations the Aggregate needs (load, purge expired Drafts, Add / Remove); the infrastructure layer supplies the Adapter.',
  'Wolverine 按 Handle 约定发现用例；端点注入 IMessageBus 并用 InvokeAsync 调用。领域失败返回 Result，事务提交由 UnitOfWorkMiddleware 完成。': 'Wolverine discovers the use case through the Handle convention; the endpoint injects IMessageBus and calls it with InvokeAsync. Domain failures return Result, and UnitOfWorkMiddleware commits the transaction.',
  'FluentValidation 规则由 Wolverine 自动发现；UnitOfWorkMiddleware 用 Before / After / Finally 约定管理事务边界，只包裹 ICommand。组合根注册见 Program.cs。': 'FluentValidation rules are discovered automatically by Wolverine; UnitOfWorkMiddleware manages transaction boundaries with the Before / After / Finally convention and wraps only ICommand. See Program.cs for composition root registration.',
  '领域事件 → 集成事件的翻译层。只写 Outbox，不直接发消息；后续由转发器决定何时投递。': 'Translation layer from Domain event to Integration event. It only writes to the Outbox and never sends messages directly; a dispatcher decides later when to deliver them.',
  '读侧绕过领域模型：一条 SQL、一个扁平 DTO。查询没有 ICommand 标记，事务中间件不会包裹它。': 'The read side bypasses the domain model: one SQL query, one flat DTO. Queries carry no ICommand marker, so transaction middleware does not wrap them.',
  '聚合到关系模型的映射。强类型 ID 转 Guid、值对象用 owned type 摊平、订单行用 OwnsMany、row_version 做乐观并发。': 'Mapping from the Aggregate to the relational model. Strongly typed IDs convert to Guid, Value objects are flattened as owned types, order lines use OwnsMany, and row_version provides optimistic concurrency.',
  '端口的适配器。加载整个聚合（含子实体），不暴露 IQueryable，不给上层拼 SQL 的机会；过期清理只针对 Draft。': 'Adapter for the Port. It loads the entire Aggregate (including child entities), never exposes IQueryable and gives upper layers no chance to compose SQL; the expiry purge touches only Draft orders.',
  '提交前派发领域事件，让 Outbox 写入与业务数据落在同一个事务；提交后才清空事件，失败则保留。': 'Dispatches Domain events before commit so Outbox writes and business data land in the same transaction; events are cleared only after a successful commit and kept on failure.',
  '后台投递器。至少一次投递、指数退避、失败不阻塞；重复由消费者 Inbox 去重。': 'Background dispatcher. At-least-once delivery, exponential backoff and failures that do not block; duplicates are deduplicated by the consumer Inbox.',
  '端点只做三件事：鉴权、绑定、把 HTTP 语义翻译成命令或查询；通过 IMessageBus.InvokeAsync 调用用例，再把 PlaceOrderResult 的 Status 映射为 201 / 409 / 400。': 'Endpoints do only three things: authorize, bind, and translate HTTP semantics into commands or queries; they invoke use cases through IMessageBus.InvokeAsync, then map the Status of PlaceOrderResult to 201 / 409 / 400.',
  '组合根：唯一允许同时认识领域、应用与基础设施的地方。依赖方向在这里被“接起来”，而不是被反转。': 'Composition root: the only place allowed to know the domain, application and infrastructure at once. Dependency direction is wired together here, not inverted.',
  '聚合单元测试：不碰数据库、不碰容器。每个测试只描述一条不变式或一次状态迁移，覆盖 Draft → Confirmed → Paid → Shipped → Completed 与取消分支。': 'Aggregate unit tests: no database, no containers. Each test describes a single invariant or state transition, covering Draft → Confirmed → Paid → Shipped → Completed and the cancellation branches.',
  '应用层用例测试：不碰 EF Core、不启容器，用 fake 端口驱动 PlaceOrderHandler.Handle，验证未上架短路、空订单兜底与幂等重放。': 'Application-layer use-case tests: no EF Core, no containers; fake Ports drive PlaceOrderHandler.Handle to verify unpublished-product short-circuiting, empty-order fallback and idempotent replay.',
  '架构约束进 CI。任何一次“先引个包再说”的提交，都会在这里变成红灯。': 'Architecture constraints in CI. Any commit that adds a package "for now" turns red right here.',
  '集成测试夹具：每个测试程序集共享一组 Testcontainers 容器（PostgreSQL + RabbitMQ），xUnit v3 的 ValueTask 生命周期负责启动与释放。': 'Integration test fixture: one shared set of Testcontainers per test assembly (PostgreSQL + RabbitMQ); the xUnit v3 ValueTask lifecycle handles startup and disposal.',
  '集成测试：WebApplicationFactory 驱动真实 HTTP 管道，连接 Testcontainers 的 PostgreSQL；断言 201 + 订单落库 + Outbox 同事务新增，以及未上架商品 409 不落库。': 'Integration tests: WebApplicationFactory drives the real HTTP pipeline against Testcontainers PostgreSQL; they assert 201 + order persisted + Outbox inserted in the same transaction, and 409 for unpublished products with nothing persisted.',
}

export default dataCode
