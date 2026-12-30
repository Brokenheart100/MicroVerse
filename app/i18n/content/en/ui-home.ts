// English source-text catalog for the Home page: HomeHero, HeroLayers, HomePillars,
// HomePipeline, HomeContexts, HomeCodeQuote, HomeCta and pages/index.vue.
// Keys match the Chinese source strings verbatim. Copy that comes from
// app/data/home.ts (pillars, heroStats, requestSteps, stepNotes, homeQuote,
// layerStack, contextPreview) is translated in data-home.ts / data-*.ts.
const uiHome: Record<string, string> = {
  // pages/index.vue — SEO
  '.NET 微服务架构图鉴': '.NET Microservices Architecture Atlas',
  '一个可交互的 .NET 分布式系统蓝图：整洁架构、领域驱动设计、CQRS 与依赖倒置，从依赖规则到真实 C# 代码。':
    'An interactive blueprint for .NET distributed systems: Clean Architecture, Domain-Driven Design, CQRS, and Dependency Inversion — from dependency rules to real C# code.',

  // HomeHero
  '让架构': 'Architecture,',
  '可以被看见': 'made visible.',
  '一个可交互的 .NET 微服务蓝图。整洁架构划定依赖方向，DDD 划定边界，CQRS 分离读写，依赖倒置让核心与基础设施彻底解耦。':
    'An interactive blueprint for .NET microservices. Clean Architecture draws the dependency direction, DDD draws the boundaries, CQRS separates reads from writes, and Dependency Inversion fully decouples the core from infrastructure.',
  'Aurora Commerce · 7 个限界上下文 · 从 HTTP 端点一直读到 Outbox 表。':
    'Aurora Commerce · 7 bounded contexts · from the HTTP endpoint all the way down to the Outbox table.',
  '开始探索架构': 'Explore the architecture',
  '直接读 C# 代码': 'Read the C# code',

  // HomePillars
  '四条规则，撑起整个系统': 'Four rules hold up the whole system',
  '它们不是四个章节，而是同一个决策的四个切面：把易变的挡在外面，把稳定的护在中间。':
    'They are not four chapters but four facets of one decision: keep what changes at the edge, and guard what is stable at the core.',
  '依赖规则详解': 'Dependency rules in detail',

  // HomePipeline
  '一次下单，穿过七层': 'One order, seven layers',
  '从 HTTP 到投影表，追踪一个命令的完整旅程。每一层只知道自己该知道的事。':
    'From HTTP to the projection table, follow a command on its full journey. Each layer knows only what it needs to know.',
  '写路径': 'Write path',
  '端点 → 命令 → 处理器 → 聚合 → 工作单元，同步且事务化。':
    'endpoint → command → handler → aggregate → unit of work, synchronous and transactional.',
  '跨服务': 'Across services',
  '领域事件写入 Outbox，由转发器异步投递，绝不在事务里发消息。':
    'domain events are written to the Outbox and delivered asynchronously by a dispatcher — messages are never sent inside the transaction.',
  '读路径': 'Read path',
  '投影器幂等消费，维护查询表；查询不经过聚合。':
    'projectors consume events idempotently and maintain query tables; queries never pass through the aggregate.',
  '查看完整 CQRS 流程': 'View the full CQRS flow',

  // HomeContexts
  '七个边界，七种语言': 'Seven boundaries, seven languages',
  '同一个词在不同上下文里可以有不同含义。边界不是模块划分，而是语义与事务的边界。':
    'The same word can mean different things in different contexts. A boundary is not a module split; it is a boundary of meaning and of transactions.',
  '进入领域地图': 'Enter the domain map',
  '查看上下文地图': 'View the context map',

  // HomeCodeQuote
  '让模型说话，': 'Let the model speak,',
  '让数据库闭嘴。': 'let the database stay quiet.',
  '聚合不是数据容器。它封装状态、守卫不变式、发布领域事件。':
    'An aggregate is not a data container. It encapsulates state, guards invariants, and publishes domain events.',
  '不关心自己会被 EF Core 还是内存仓储持久化——它只负责保证「空订单不能确认」这件事永远成立。':
    'does not care whether EF Core or an in-memory repository persists it — it only guarantees that “an empty order can never be confirmed”, always.',
  '私有 setter：外部无法绕过业务方法': 'Private setters: nothing outside can bypass the behavior methods',
  '领域事件：状态变更的副产品': 'Domain events: a by-product of state changes',
  'Result 返回：失败是领域的一部分，不是异常': 'Result returns: failure is part of the domain, not an exception',
  '展开 Order 聚合的完整实现': 'Explore the full Order aggregate implementation',

  // HomeCta
  '从一条依赖规则开始，': 'Start with a single dependency rule,',
  '重构你对系统的理解。': 'and rethink how you understand the system.',
  '不需要安装任何东西。所有图、代码、时序都可以在浏览器里点开。':
    'Nothing to install. Every diagram, code sample, and sequence can be opened right in the browser.',
  '进入第一章 · 架构': 'Start with Chapter 01 · Architecture',
  '浏览 .NET 技术栈': 'Browse the .NET stack',
}

export default uiHome
