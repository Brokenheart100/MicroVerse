import { layers } from './architecture/layers'
import { orderConfirmSnippet } from './code/files/order'
import { contexts } from './ddd/contexts'
import { layerColors } from './layerColors'

export const layerStack = [...layers].reverse().map((layer) => ({
  index: layer.index,
  name: layer.name,
  en: layer.en,
  role: layer.role,
  metric: layer.metric,
  color: layer.color,
}))

export interface Pillar {
  index: string
  title: string
  en: string
  lede: string
  to: string
  icon: 'layers' | 'boxes' | 'split' | 'invert'
  accent: string
  points: string[]
}

export const pillars: Pillar[] = [
  {
    index: '01',
    title: '整洁架构',
    en: 'Clean Architecture',
    lede: '把业务规则放在中心，让框架、数据库和 UI 围绕它旋转。',
    to: '/architecture',
    icon: 'layers',
    accent: layerColors.application,
    points: ['依赖方向始终向内', '领域层零外部依赖', '架构规则由测试守卫'],
  },
  {
    index: '02',
    title: '领域驱动',
    en: 'Domain-Driven Design',
    lede: '先划清边界，再写代码。聚合是不变式的守护者，也是事务的边界。',
    to: '/ddd',
    icon: 'boxes',
    accent: layerColors.domain,
    points: ['7 个限界上下文', '聚合即一致性边界', '通用语言贯穿代码'],
  },
  {
    index: '03',
    title: 'CQRS',
    en: 'Command / Query',
    lede: '写模型守住规则，读模型讨好查询。两侧各自演进，互不妥协。',
    to: '/cqrs',
    icon: 'split',
    accent: layerColors.infrastructure,
    points: ['命令走聚合与事务', '查询直达投影表', '最终一致可观测'],
  },
  {
    index: '04',
    title: '依赖倒置',
    en: 'Dependency Inversion',
    lede: '内层定义端口，外层提供适配器。数据库是可替换的插件，不是地基。',
    to: '/architecture#dependency',
    icon: 'invert',
    accent: layerColors.presentation,
    points: ['端口由领域/应用定义', '适配器在基础设施实现', '组合根统一装配'],
  },
]

export const heroStats = [
  { value: '07', label: '限界上下文', note: 'bounded contexts' },
  { value: '04', label: '依赖层级', note: 'layers' },
  { value: '00', label: '领域外部依赖', note: 'domain deps' },
  { value: '20', label: '核心源码文件', note: 'C# files' },
]

export const techMarquee = [
  '.NET 10 LTS',
  'ASP.NET Core',
  'EF Core 10',
  'Wolverine',
  'MassTransit',
  'RabbitMQ',
  'PostgreSQL',
  'Redis',
  'YARP',
  '.NET Aspire',
  'OpenTelemetry',
  'Microsoft.Extensions.Resilience',
  'Dapper',
  'Testcontainers',
  'xUnit v3',
  'NetArchTest',
  'Docker',
  'Kubernetes',
  'OpenIddict',
  'GitHub Actions',
]

export const requestSteps = [
  { id: 'http', label: 'POST /orders', detail: 'HTTP 契约' },
  { id: 'command', label: 'PlaceOrder', detail: 'Wolverine 命令' },
  { id: 'handler', label: 'Handler', detail: '用例编排' },
  { id: 'aggregate', label: 'Order', detail: '聚合不变式' },
  { id: 'uow', label: 'UnitOfWork', detail: '一次提交' },
  { id: 'outbox', label: 'Outbox', detail: '原子消息' },
  { id: 'projection', label: 'Projection', detail: '读模型' },
]

export const stepNotes: Record<string, string> = {
  http: '端点只做三件事：鉴权、模型绑定、把请求翻译成命令。它不包含业务判断。',
  command: '不可变 record，携带 CorrelationId 与幂等键，可被序列化、记录、重放。',
  handler: '用例负责编排：加载聚合、调用领域行为、提交工作单元。规则留在实体里。',
  aggregate: '所有状态变更必须穿过聚合方法，不变式在这里被强制，而不是在数据库里。',
  uow: '聚合、领域事件与 Outbox 记录在同一个事务中提交，要么全部成功，要么全部失败。',
  outbox: '提交成功即代表消息可靠。后台转发器负责投递，失败重试不会丢消息。',
  projection: '读侧幂等消费事件，写入查询优化的表。允许延迟，但延迟必须可观测。',
}

export const homeQuote = {
  text: '微服务不是代码组织方式，而是部署拓扑。真正的设计发生在边界与依赖方向上。',
  source: 'NEXUS · 架构原则 #01',
}

// 首页只展示规范 Order.cs 的 Confirm 守卫；orderConfirmSnippet 直接从规范源切片，
// 不再维护第二份实现，单元测试会校验它与 Order.cs 的 Confirm 完全一致。
export const orderSnippet = orderConfirmSnippet

// 首页上下文预览直接派生自 DDD 章节的规范上下文数据（name / shortRole / color）。
export const contextPreview = contexts.map((context) => ({
  name: context.name,
  role: context.shortRole,
  color: context.color,
}))
