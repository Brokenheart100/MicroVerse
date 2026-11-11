import { layers } from './architecture'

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
    accent: '#a78bfa',
    points: ['依赖方向始终向内', '领域层零外部依赖', '架构规则由测试守卫'],
  },
  {
    index: '02',
    title: '领域驱动',
    en: 'Domain-Driven Design',
    lede: '先划清边界，再写代码。聚合是不变式的守护者，也是事务的边界。',
    to: '/ddd',
    icon: 'boxes',
    accent: '#d4ff6b',
    points: ['7 个限界上下文', '聚合即一致性边界', '通用语言贯穿代码'],
  },
  {
    index: '03',
    title: 'CQRS',
    en: 'Command / Query',
    lede: '写模型守住规则，读模型讨好查询。两侧各自演进，互不妥协。',
    to: '/cqrs',
    icon: 'split',
    accent: '#22d3ee',
    points: ['命令走聚合与事务', '查询直达投影表', '最终一致可观测'],
  },
  {
    index: '04',
    title: '依赖倒置',
    en: 'Dependency Inversion',
    lede: '内层定义端口，外层提供适配器。数据库是可替换的插件，不是地基。',
    to: '/architecture#dependency',
    icon: 'invert',
    accent: '#ffb86b',
    points: ['端口由领域/应用定义', '适配器在基础设施实现', '组合根统一装配'],
  },
]

export const heroStats = [
  { value: '07', label: '限界上下文', note: 'bounded contexts' },
  { value: '04', label: '依赖层级', note: 'layers' },
  { value: '00', label: '领域外部依赖', note: 'domain deps' },
  { value: '17', label: '核心源码文件', note: 'C# files' },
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

export const homeQuote = {
  text: '微服务不是代码组织方式，而是部署拓扑。真正的设计发生在边界与依赖方向上。',
  source: 'NEXUS · 架构原则 #01',
}

export const contextPreview = [
  { name: 'Identity', role: 'OIDC · UserId 发布语言', color: '#a78bfa' },
  { name: 'Catalog', role: '商品与价格快照', color: '#22d3ee' },
  { name: 'Ordering', role: '订单聚合 · Saga 编排', color: '#d4ff6b' },
  { name: 'Inventory', role: '库存预留与释放', color: '#ffb86b' },
  { name: 'Payment', role: '支付意图与退款', color: '#ff7a9c' },
  { name: 'Shipping', role: '运单与配送状态', color: '#8ab4ff' },
  { name: 'Notification', role: '事件订阅 · 消息模板', color: '#c4b5fd' },
]
