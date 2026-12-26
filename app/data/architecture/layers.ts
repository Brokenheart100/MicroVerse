import { layerColors } from '../layerColors'
import type { Layer } from './types'

export const layers: Layer[] = [
  {
    id: 'domain',
    index: '01',
    name: '领域层',
    en: 'Domain',
    role: '业务规则的最后防线',
    summary:
      '聚合、实体、值对象、领域事件与不变式。它不关心订单存在 PostgreSQL 还是文件里，也不关心谁调用它——只关心「什么样的订单才是合法的」。',
    color: layerColors.domain,
    responsibilities: [
      '维护聚合不变式：任何状态变更都必须经过行为方法',
      '表达通用语言：类型名与业务术语一一对应',
      '发布领域事件：记录「发生了什么」，但不负责投递',
      '定义仓储接口：需要什么持久化能力，由领域说了算',
    ],
    allows: ['BCL（System.*）', 'BuildingBlocks.Domain', '其他领域类型'],
    forbids: ['EF Core / Dapper', 'ASP.NET Core / Wolverine', 'MassTransit / RabbitMQ', 'HttpClient / JSON'],
    artifacts: ['Orders/Order.cs', 'Shared/Money.cs', 'Orders/OrderEvents.cs', 'Orders/IOrderRepository.cs'],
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
    color: layerColors.application,
    responsibilities: [
      '划定事务边界：一个命令 = 一个工作单元',
      '授权、校验与幂等：在进入领域前拒绝非法请求',
      '把领域事件翻译成集成事件，写入 Outbox',
      '定义端口：IDbConnectionFactory、ICatalogSnapshotReader、IIdempotencyStore',
    ],
    allows: ['Domain', 'BuildingBlocks.Application', '日志抽象'],
    forbids: ['EF Core / SQL', 'ASP.NET Core', '消息中间件 SDK', '具体 HTTP 客户端'],
    artifacts: ['Orders/PlaceOrderHandler.cs', 'Orders/GetOrderHandler.cs', 'Orders/PlaceOrderValidator.cs', 'Orders/OrderConfirmedHandler.cs'],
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
    color: layerColors.infrastructure,
    responsibilities: [
      '持久化映射：Fluent API、owned type、并发令牌',
      '实现仓储与读模型查询（Dapper 直查投影表）',
      'Outbox / Inbox：让本地事务与消息投递原子化',
      '外部网关适配：支付、物流、邮件、缓存',
    ],
    allows: ['Application', 'Domain', '任意技术 SDK'],
    forbids: ['业务规则（只能做技术翻译）', '被 Domain / Application 引用'],
    artifacts: ['Persistence/OrderingDbContext.cs', 'Persistence/EfOrderRepository.cs', 'Outbox/OutboxDispatcher.cs', 'Payments/StripeGateway.cs'],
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
    color: layerColors.presentation,
    responsibilities: [
      '路由、版本、认证、限流与 OpenAPI',
      '把 Result 翻译成 RFC 9457 ProblemDetails',
      '组合根：在这里把端口绑定到适配器',
      'ETag / Idempotency-Key 等传输层语义',
    ],
    allows: ['Application', 'Infrastructure（仅组合根）'],
    forbids: ['端点里直接用 DbContext', '业务规则', '订阅集成事件'],
    artifacts: ['Endpoints/OrdersEndpoints.cs', 'Program.cs', 'Contracts/PlaceOrderRequest.cs', 'Extensions/ResultExtensions.cs'],
    metric: '薄到可以审查',
  },
]
