// English content catalog for DDD chapter UI literals (app/pages/ddd.vue and Ddd*/ContextMap/OrderLifecycle components).
// Keys are the exact Chinese source strings passed to tr(); data-driven copy lives in data-ddd.ts.
const uiDdd: Record<string, string> = {
  // app/pages/ddd.vue
  '领域驱动设计 · 先划边界，再写模型': 'Domain-Driven Design · Draw boundaries first, then write the model',
  '限界上下文、通用语言、战术模式、Order 聚合实现、状态机与 DDD 反模式：一个完整的 .NET 领域建模案例。':
    'Bounded contexts, ubiquitous language, tactical patterns, the Order aggregate implementation, its state machine, and DDD anti-patterns: a complete .NET domain modeling case study.',
  '先划边界，再写模型': 'Draw boundaries first, then write the model',
  'DDD 的起点不是聚合，而是语言与边界。七个上下文、一套通用语言、一个把不变式守到最后的 Order 聚合。':
    'DDD does not begin with aggregates but with language and boundaries: seven contexts, one ubiquitous language, and one Order aggregate that guards its invariants to the end.',
  // app/components/DddContextMap.vue
  '七个边界，一张关系图': 'Seven boundaries, one relationship map',
  '每个上下文拥有自己的模型、数据库 schema 与发布节奏。跨边界只通过契约协作，绝不共享领域类型。':
    'Each context owns its model, database schema, and release cadence. Across boundaries, contexts collaborate only through contracts and never share domain types.',
  '核心域 · Core': 'Core domain',
  '支撑域 · Supporting': 'Supporting domain',
  '通用域 · Generic': 'Generic domain',
  '职责': 'Responsibilities',
  '通用语言': 'Ubiquitous language',
  '集成模式': 'Integration pattern',
  '拥有的数据': 'Owned data',
  // app/components/ContextMap.vue
  '限界上下文地图': 'Bounded context map',
  // app/components/DddLanguage.vue
  '代码里的词，必须是业务里的词': 'The words in code must be the words of the business',
  '当工程师说 Order、领域专家说「订单」、数据库说 tb_order_entity 时，翻译成本会变成缺陷率。':
    'When engineers say Order, domain experts say “order,” and the database says tb_order_entity, translation overhead turns into defect rates.',
  '如果一个概念无法用业务语言命名，它很可能不属于领域层，而是技术细节。':
    'If a concept cannot be named in the language of the business, it probably does not belong in the domain layer — it is a technical detail.',
  '术语': 'Term',
  '含义': 'Meaning',
  '代码形态': 'Code shape',
  '常见陷阱': 'Common pitfall',
  // app/components/DddTactics.vue
  '六个构件，各司其职': 'Six building blocks, each with a job',
  '战术模式不是清单，而是分工：谁负责身份、谁负责不可变、谁负责一致性、谁负责解耦。':
    'Tactical patterns are not a checklist but a division of labor: who owns identity, who owns immutability, who owns consistency, and who owns decoupling.',
  // app/components/DddAggregate.vue
  '拆开 Order 聚合': 'Inside the Order aggregate',
  '聚合根、实体、值对象、领域事件、持久化映射——五段代码共同回答一个问题：非法的订单状态为什么无法存在。':
    'Aggregate root, entity, value object, domain events, and persistence mapping — five code samples answer one question: why an illegal order state cannot exist.',
  '不变式': 'Invariants',
  // app/components/DddLifecycle.vue
  '状态机就是业务规则': 'The state machine is the business rule',
  '每次状态迁移都必须由领域方法发起、经过守卫条件、并留下事件。没有「直接改字段」这条路径。':
    'Every state transition must be initiated by a domain method, pass through guard conditions, and leave an event behind. There is no “edit the field directly” path.',
  '一个事务只修改一个聚合实例。跨聚合的一致性交给 Saga，而不是数据库锁。':
    'One transaction modifies exactly one aggregate instance. Cross-aggregate consistency is handed to a Saga, not to database locks.',
  // app/components/DddPitfalls.vue
  'DDD 最容易走样的六个地方': 'Six places where DDD most often goes wrong',
  '模式和反模式往往只差一行代码：同样的 Order 类，可以是指标，也可以只是穿了西装的数据库表。':
    'Patterns and anti-patterns often differ by a single line: the same Order class can be a model worth measuring or just a database table in a suit.',
  // app/components/OrderLifecycle.vue
  '允许取消': 'Cancellation allowed',
  '终态 · 只读': 'Terminal state · read-only',
}

export default uiDdd
