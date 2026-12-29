# NEXUS · .NET 微服务架构图鉴

一个可交互的 **.NET 分布式系统架构蓝本**，用动画、运行时演示与真实 C# 代码，讲清楚四件事：

> **整洁架构** 划清依赖方向 · **DDD** 划定业务边界 · **CQRS** 分离读写模型 · **依赖倒置** 让核心不依赖基础设施。

围绕虚构电商 **Aurora Commerce** 的 7 个限界上下文展开，从 HTTP 端点一路读到 Outbox 表，再沿一条 **C# 标准测试流程**走到可合并的绿灯。不是概念幻灯片，而是一份可以点、可以读、可以复用的架构叙事。界面层基于 **Nuxt 4 + Nuxt UI 4 + Tailwind CSS v4** 构建，并保留 obsidian / ion / aqua 的 NEXUS 主题。

---

## 快速开始

```bash
# 环境：Node.js >= 22（开发时使用 24.x）、pnpm >= 10（开发时使用 12.x）
pnpm install
pnpm dev          # http://localhost:3000
```

生产构建：

```bash
pnpm build        # SSR 产物在 .output/
pnpm preview      # 本地预览生产构建
pnpm generate     # 需要纯静态托管时生成静态站点（自动预生成 _ipx 图片）
pnpm typecheck    # vue-tsc 类型检查
pnpm lint         # ESLint flat config（pnpm lint:fix 自动修复）
pnpm test         # Vitest 单测 + e2e（e2e 用本机 Chrome 构建并驱动）
pnpm test:unit    # 只跑 tests/unit
pnpm test:e2e     # 只跑 tests/e2e（Chrome channel，不用 Edge）
```

> 项目由 Nuxt 官方脚手架创建：
> `npx nuxi@latest init dotnet-microservices-showcase --template minimal --packageManager pnpm`

---

## 路由地图

| 路由 | 章节 | 你会看到什么 |
| --- | --- | --- |
| `/` | 序章 | 可交互的四层依赖堆叠、技术栈跑马灯、四条核心原则、7 步请求流水线、7 个上下文预览 |
| `/architecture` | 01 整洁架构 | 可点击的同心层环、依赖规则矩阵、DIP 三个文件闭环、项目总览（由文件蓝图派生）、**91 节点 Clean Architecture 文件蓝图（UTree 可点击目录树 + NuxtImg 蓝图）**、`.csproj` 约束、架构测试、6 条 ADR、6 个伪整洁架构反模式 |
| `/ddd` | 02 领域驱动 | 可选择的上下文地图、统一语言表、6 个战术构件、Order 聚合拆解（实体 / 值对象 / 领域事件 / EF 映射）、订单状态机、6 个常见陷阱 |
| `/cqrs` | 03 CQRS | 写侧 / 读侧对照、8 段 Wolverine 消息旅程播放器（可注入校验失败）、中间件顺序、4 段真实代码、一致性光谱、投影重建、什么时候不该 CQRS |
| `/distributed` | 04 分布式 | 服务拓扑、同步 / 异步决策、Saga 正向执行与补偿（可注入支付 / 物流失败）、Outbox + Inbox、6 个弹性策略、OTel 瀑布图、8 个分布式谬误 |
| `/stack` | 05 技术栈 | 30 个 .NET 生态选型，可按 8 个类别筛选、12 行版本基线、5 个被拒绝的流行选择、10 条不可妥协的规则 |
| `/code` | 06 代码 | 20 个 C# 源文件的浏览器：按层 / 项目分组、阅读路径、上下篇切换、代码高亮与一键复制 |
| `/testing` | 07 测试 | **C# 标准测试流程**：三个反馈环、四层测试、五道门交互播放器（可注入领域 / 编排 / 依赖 / 事务回归）、AAA 测试解剖、5 段规范测试源码、CI 门禁与 6 个反模式 |
| `*` | 404 | 自定义错误页：依赖链断裂视觉、异常详情、回到系统 |

每个章节底部都有上一章 / 下一章导航，顶部进度条与共享布局动画贯穿全站。

---

## 架构蓝本

```text
Nexus.sln
├─ src/
│  ├─ BuildingBlocks/                 # 不含业务语义的共享内核
│  │  ├─ Nexus.BuildingBlocks.Domain          # AggregateRoot / ValueObject / IDomainEvent
│  │  ├─ Nexus.BuildingBlocks.Application     # Result / IUnitOfWork / 命令标记
│  │  └─ Nexus.BuildingBlocks.Infrastructure  # EF Core 基类 / Outbox / OTel / MassTransit 配置
│  └─ Services/
│     └─ Ordering/                   # 每个限界上下文 = 一个可独立部署单元
│        ├─ Nexus.Ordering.Domain             # 聚合、值对象、领域事件、仓储接口
│        ├─ Nexus.Ordering.Application        # 命令 / 查询 / Handler / 校验
│        ├─ Nexus.Ordering.Infrastructure     # EF Core、Dapper、Outbox、消息适配器
│        ├─ Nexus.Ordering.Api                # Minimal API、认证、OpenAPI
│        └─ Nexus.Ordering.Contracts          # 跨边界集成事件（只做加法）
├─ tests/
│  ├─ Nexus.Ordering.Domain.Tests
│  ├─ Nexus.Ordering.Application.Tests
│  ├─ Nexus.Ordering.IntegrationTests         # Testcontainers
│  └─ Nexus.Architecture.Tests                # NetArchTest 守护依赖方向
├─ aspire/
│  ├─ Nexus.AppHost                           # .NET Aspire 编排
│  └─ Nexus.ServiceDefaults                   # OTel / 健康检查 / 弹性
└─ deploy/                                    # Docker、Bicep、GitHub Actions
```

### 依赖规则（编译期强制）

```text
Presentation ──▶ Application ──▶ Domain ◀── Infrastructure
      │                │              ▲
      └────────────────┴──────────────┘
              只在组合根（Program.cs）汇合
```

| 项目 | 可以引用 | 绝不能引用 | 原因 |
| --- | --- | --- | --- |
| **Domain** | BCL、BuildingBlocks.Domain | 任何框架、ORM、HTTP、消息库 | 领域模型可被单元测试直接实例化 |
| **Application** | Domain、BuildingBlocks.Application | Infrastructure、EF Core、ASP.NET Core、消息 SDK | 用例只面向端口编程 |
| **Infrastructure** | Application、Domain、所有技术 SDK | —（没有编译期禁令，但有职责禁令） | 适配器可以引用技术，但只能翻译，不能做决策 |
| **Presentation** | Application、Infrastructure（仅组合根） | 端点内直接查询数据库、承载领域规则 | `Program.cs` 是唯一允许同时看见抽象与实现的地方 |

架构测试把这张表变成 CI 断言：

```csharp
[Fact]
public void Domain_should_not_depend_on_infrastructure()
{
    var result = Types.InAssembly(typeof(Order).Assembly)
        .ShouldNot()
        .HaveDependencyOnAny("Microsoft.EntityFrameworkCore", "MassTransit", "Wolverine")
        .GetResult();

    result.IsSuccessful.ShouldBeTrue();
}
```

---

## 领域模型：Order 聚合

- **聚合根**：`Order : AggregateRoot<OrderId>`，所有状态修改必须经过领域方法。
- **实体**：`OrderLine : Entity<OrderLineId>`，只允许通过聚合根访问。
- **值对象**：`Money`、`Address`，不可变，自带校验；`OrderStatus` 是状态枚举，迁移规则留在聚合。
- **领域事件**：`OrderPlaced`、`OrderConfirmed`、`OrderPaid`、`OrderShipped`、`OrderCompleted`、`OrderCancelled` 等，在状态变更后登记，由工作单元统一派发；跨边界前由 Handler 转成集成事件。
- **不变量**：至少一行、状态单向、金额快照；跨聚合一致性交给 Saga，而不是数据库锁。

```csharp
public Result Confirm(IClock clock)
{
    if (_lines.Count == 0) return OrderErrors.Empty;
    if (Status is not OrderStatus.Draft) return OrderErrors.NotDraft;

    Status = OrderStatus.Confirmed;
    AddDomainEvent(new OrderConfirmed(Id, Total, clock.UtcNow));
    return Result.Success();
}
```

状态机：`Draft → Confirmed → Paid → Shipped → Completed`，不可回退；`Draft / Confirmed / Paid` 可取消进入 `Cancelled`（含 `StockRejected` / `RefundIssued` 场景），`Shipped / Completed` 不可取消。

---

## CQRS：一条命令的旅程

```text
POST /orders
  → PlaceOrderCommand
  → IMessageBus.InvokeAsync
  → OpenTelemetry → FluentValidation → UnitOfWorkMiddleware
  → PlaceOrderHandler.Handle
  → Order.Place(...)                      # 领域规则
  → AfterAsync: SaveChanges + Commit       # 事务边界
  → Outbox 消息                            # 与业务写入同事务
  → OrderPlacedIntegrationEvent
  → 读侧投影 / 下游上下文
```

- **写侧**：聚合 + 强一致 + Outbox，为正确性设计。
- **读侧**：Dapper 查询 / 物化视图，为形状设计，可以独立扩展。
- **一致性**：同一聚合强一致；跨聚合最终一致；跨上下文通过集成事件；不共享表。
- **Wolverine 的方式**：Handler 按 `Handle` 约定发现，不实现接口；中间件用 `Before` / `After` / `Finally` 约定，按消息类型在编译期织入；`IMessageBus.InvokeAsync` 取代 `Send`。
- **中间件顺序**：可观测性 → 校验 → 事务 → Handler；校验失败返回 `400 ProblemDetails`，不进入事务。

---

## 分布式：没有分布式事务，只有补偿

- **同步**：只有读路径与必须立刻知道结果的校验；超时、重试、熔断全部显式配置。
- **异步**：所有跨边界写操作走消息，发布方只保证「至少一次」，消费方必须幂等。
- **Saga**：Ordering 编排，库存预留 → 支付授权 → 确认 → 发货 → 通知；失败按反序补偿，补偿本身幂等。
- **Outbox / Inbox**：业务数据与待发消息同一事务落库；消费者用 Inbox 去重。绝不在 `SaveChanges` 之前发消息。
- **可观测性**：W3C Trace Context 贯穿 HTTP、消息与数据库，一次下单 8 个跨度，142 ms 总耗时。

---

## C# 标准测试流程

测试不是开发完的收尾。`/testing` 把它写成一条从保存到合并的分级反馈链：

```text
内循环（每次保存）       Red → Green → Refactor · Domain.Tests · < 1s
中循环（提交前）         Domain → Application → Architecture → Integration（本地 Docker）
外循环（每个 PR）        format → build -warnaserror → fast-lane → integration → required checks
```

- **四层测试**：`Nexus.Ordering.Domain.Tests`（xUnit v3 + Shouldly + FakeClock，纯内存）、`Nexus.Ordering.Application.Tests`（fake 端口驱动 Handler）、`Nexus.Architecture.Tests`（NetArchTest 守依赖方向）、`Nexus.Ordering.IntegrationTests`（WebApplicationFactory + Testcontainers 真实 PostgreSQL / RabbitMQ，验证 Outbox 原子性）。
- **五道门交互播放器**：`/testing` 可注入「领域回归 / 编排回归 / 依赖越界 / 事务回归」，观察哪一层先亮红灯、合并门禁如何被阻断。
- **规范测试源码**：`/code` 的 20 个 C# 文件中包含 5 个测试相关文件；`/testing` 的样例 Tab 与解剖片段全部从同一份规范源引用或切片，`tests/unit/testing.spec.ts` 与 `code-consistency.spec.ts` 会拦截任何复制或漂移。
- **CI 门禁**：`.github/workflows/ci.yml` 分快车道与集成车道；失败上传 TRX，`main` 分支保护只接受必需检查全绿。

---

## 技术选型

| 领域 | 选择 | 版本基线 |
| --- | --- | --- |
| 运行时 | .NET | 10 LTS |
| 语言 | C# | 14 |
| Web | ASP.NET Core Minimal APIs | 10 |
| 应用层 | Wolverine + FluentValidation | 6.x / 11.x |
| 数据 | EF Core + Npgsql / Dapper | 10 / 2.x |
| 消息 | MassTransit + RabbitMQ | 8.x |
| 缓存 | Redis | 7.x |
| 可观测性 | OpenTelemetry + Serilog + Aspire Dashboard | 1.x |
| 测试 | xUnit v3 + Shouldly + Testcontainers + NetArchTest + WebApplicationFactory | — |
| 编排 | .NET Aspire AppHost | 9.x+ |
| 交付 | Docker + GitHub Actions + Bicep | — |

被刻意拒绝的流行选择：泛型 `Repository<T>`、AutoMapper 映射领域模型、用进程内通知代替领域事件、Event Sourcing 优先、一实体一微服务。理由都写在 `/stack` 页面里。

---

## 模块与工程化

界面层基于 **Nuxt 4 + Nuxt UI 4 + Tailwind CSS v4**，并在同一套配置中接入了图像、国际化、主题、提示、Lint 与测试：

| 模块 | 在项目里做什么 |
| --- | --- |
| `@nuxt/ui` | 组件基座（UApp / UButton / UBadge / UCard / UTabs / USelect / USlideover / UTooltip / UAlert / UIcon）；`@nuxtjs/color-mode` 由 Nuxt UI 复用同一实例 |
| `@nuxtjs/color-mode` | 显式注册；固定 `dark`、`classSuffix: ''`、`storageKey: 'nexus-color-mode'`，`html.dark` 常驻，不做亮色切换 |
| `@nuxt/image` | `<NuxtImg>` 渲染 Clean Architecture 蓝图（`public/images/clean-architecture-blueprint.svg`）；dev/SSR 用 IPX，`nuxt generate` 自动切 `ipxStatic` 预生成 `.output/public/_ipx` |
| `@nuxtjs/i18n` | 默认 `zh-CN`、`no_prefix`；`i18n/locales/zh-CN.json` 承载共享 chrome 文案（导航、Header/Footer、章节导航、复制/Toast、404 动作）；`useSiteNav()` 解析导航；正文语料仍在 `app/data/*` |
| `@nuxt/hints` | 开发期 DevTools Hints：Web Vitals、hydration mismatch、HTML validate、lazy-load 提示（`/__nuxt-hints`）；不参与生产行为 |
| `@nuxt/eslint` | 生成 flat config 到 `.nuxt/eslint.config.mjs`；根 `eslint.config.mjs` 用 `withNuxt()` 包装；`pnpm lint` / `pnpm lint:fix` |
| `@nuxt/test-utils` | Vitest 集成：`tests/unit` 纯 Node 单测 + `tests/e2e` 端到端；e2e 使用 `setup({ build: true, browser: true, browserOptions: { type: 'chromium', launch: { channel: 'chrome', headless: true } } })`，**只用本机 Google Chrome，不用 Edge** |

### Nuxt UI 与主题

- **组件库**：`@nuxt/ui` v4（Reka UI + Tailwind CSS v4 + tailwind-variants），在 `nuxt.config.ts` 中注册；`app/app.vue` 与 `app/error.vue` 用 `UApp` 包裹，提供 Toast、Tooltip、Slideover 等全局上下文。
- **主题映射**：`app/app.config.ts` 把品牌色映射到 Nuxt UI 语义色（`primary: ion`、`secondary/info: cyan`、`success: lime`、`warning: amber`、`error: rose`），并统一 `UButton` / `UBadge` / `UCard` 的全局样式；`main.css` 只定义自绘的 `ion-*` 色阶（Nuxt UI 主色需要完整 50–950），`--color-aqua` 复用内置 `cyan-400`（`#22d3ee`）；`.dark` 只覆盖品牌强调色与 obsidian 表面 / 文本 / 边框变量。
- **已迁移的交互**：Header 移动端导航用 `USlideover`，代码复制用 `UButton` + `useToast()`，代码页移动端文件选择用 `USelect`，CQRS / 分布式 / 测试样例切换用 `UTabs`，技术栈筛选、Saga 失效模式与测试流程回归场景用 `UToggleGroup`，技术跑马灯用 `UMarquee`，文件蓝图目录树用 `UTree`（键盘可导航），筛选 / 播放器 / Tab 控件用 `UButton`，状态标签用 `UBadge`，内容卡片用 `UCard`，反模式告警用 `UAlert`，图标按钮提示用 `UTooltip`；所有图标统一走 `<UIcon name="i-lucide-*" />` / `icon` / `leading-icon` / `trailing-icon`（`@iconify-json/lucide` 本地打包），不再直接依赖 `lucide-vue-next`。
- **保留的自绘部分**：`LayerRings`、`ContextMap`、`ServiceTopology`、`TraceWaterfall`、`OrderLifecycle` 的 SVG 图形本体、`CodeBlock` 的自研 C# tokenizer（`app/utils/highlight.ts`）以及 Motion 布局 / 环境动画仍为项目自有实现；Nuxt UI 接管可交互的 UI 基元，不替代可视化。

### Tailwind 优先与文件拆分

- **零 scoped CSS**：所有 SFC 不再包含 `<style>` / `<style scoped>`。`app/assets/css/main.css` 收敛到约 140 行，只保留 `@import`、自绘 `ion-*` 色阶、`@theme`（字体 / 颜色 / 5 个环境动画）、5 个 `@keyframes`、Nuxt UI `--ui-*` 变量、精简 base 层与 4 个 Tailwind `@utility`（`shell`、`section-pad`、`kicker`、`link-underline`）；`tests/unit/styling.spec.ts` 用 160 行预算、零 SFC `<style>` 与“无死动画”三条规则守住这条线。
- **旧类清理**：`.panel` / `.panel-hover` / `.chip` / `.text-gradient` / `.grid-fade` / `.dot-grid` / `.hairline-x` / `.code-window` / `.scroll-thin` / `.mask-fade-*` / `.perspective-1200` / `.preserve-3d` / `.tok-*` 全部删除；卡片用 `UCard`，复杂容器内联 Tailwind 玻璃工具类，代码语法色映射到 `CodeBlock.vue` 的 Tailwind 类表，页面/元素过渡类写进 `nuxt.config.ts` 的 `app.pageTransition` 与 `<Transition>` 类 props。
- **页面只做编排**：8 个页面均拆成薄页面（21–70 行），各 section 独立为扁平组件：`Home*`、`Architecture*`、`Ddd*`、`Cqrs*`、`Distributed*`、`Stack*`、`CodeReadingPath` / `CodeFileBrowser`、`Testing*`；页面状态（选中项、Tab、timer）留在对应 section 内。
- **数据模块化**：`app/data/architecture.ts`、`ddd.ts`、`cqrs.ts`、`distributed.ts`、`stack.ts`、`code.ts`、`testing.ts` 变薄 barrel，实际内容拆入 `app/data/<domain>/`；20 个 C# 源文件在 `app/data/code/files/*.ts` 中一文件一模块，是**唯一规范源码**。DDD 聚合、DIP 端口、CQRS 样例与测试章节的样例 Tab 直接 import 规范源（或从规范源切片）——只有投影器、Aspire/弹性、CI YAML 等 `/code` 不收录的内容才独立保存；`tests/unit/code-consistency.spec.ts` 与 `tests/unit/testing.spec.ts` 守卫跨页词汇、字段与流程数据的一致性。共享样例 Tab 视觉配置在 `app/utils/sampleTabs.ts`。
- **详细文件蓝图**：`/architecture` 的 `01.4 File blueprint`：`ArchitectureStructure.vue` 用 Nuxt UI `UTree` 渲染 91 个节点的可点击目录树（数据在 `app/data/architecture-structure.ts`；扁平展开 + roving focus/方向键），右侧展示路径、层归属、职责与边界规则；顶部蓝图由 `NuxtImg` 加载。`01.3` 的项目总览由这份蓝图派生（名称/深度/备注同源），树中文件路径与 `/code` 的 20 个源文件逐一对应，并有单测守护。

## 动效系统

动画不是装饰，而是用来解释依赖方向、状态迁移与失败补偿：

- **Motion for Vue**（`motion-v/nuxt`）：页面过渡、滚动入场、`layoutId` 共享布局、弹簧指针视差、状态切换。
- **Tailwind / Nuxt UI 动画**：技术跑马灯直接用 `UMarquee`（`--gap:2.5rem`、`--duration:46s`、暂停 on hover，Nuxt UI 自带 marquee keyframes，不再自绘）；旋转、ping、pulse 复用内置 `animate-spin`（配 `[animation-duration:26s|40s|44s|90s]`）、`animate-ping`、`animate-pulse`；Tailwind 没有的 5 个环境/一次性动效（`drift`、`dash-flow`、`edge-dash`、`rail-run`、`error-rise`）才定义在 `main.css` 的 `@theme`（`--animate-*`）与 `@keyframes`，模板用 `animate-*` + `motion-reduce:animate-none`；不再有任何组件级 `<style>` 或内联动画时长。
- **交互式演示**：`PipelinePlayer`（8 段 Wolverine 消息旅程 + 失败注入）、`SagaPlayer`（正向 + 补偿）、`TestingWorkflow`（五道测试门禁 + 四类回归注入）、`ServiceTopology`（同步 / 异步边）、`OrderLifecycle`（状态机）、`LayerRings`（同心层）。
- **可访问性**：所有入场动画尊重 `prefers-reduced-motion`；交互控件支持键盘；颜色对比按暗色主题校准；`HeroLayers` 图层卡片支持 Enter / Space 切换。

滚动入场使用 Motion 的 `in-view-options`（motion-v 2.x 的 `whileInView` 配置），而不是 `viewport`。

---

## 目录结构

```text
app/
├─ app.vue                       # UApp + NuxtRouteAnnouncer + NuxtLayout + NuxtPage
├─ app.config.ts                 # Nuxt UI 主题：语义色别名 + Button / Badge / Card 全局样式
├─ error.vue                     # 自定义 404 / 运行时错误页（同样由 UApp 包裹）
├─ layouts/default.vue
├─ pages/                        # 8 个薄页面（仅编排 section 组件）
├─ components/
│  ├─ AppHeader / AppFooter / AppBackground / AppLogo / AppCursorGlow
│  ├─ RevealOnScroll / SectionHeading / PageHeader / ChapterNav / ScrollProgress
│  ├─ CodeBlock / TechMarquee
│  ├─ HomeHero / HomePillars / HomePipeline / HomeContexts / HomeCodeQuote / HomeCta
│  ├─ ArchitectureLayers / ArchitectureRules / ArchitectureDip / ArchitectureSolution
│  ├─ ArchitectureStructure / ArchitectureAdrs / ArchitectureAntiPatterns
│  ├─ DddContextMap / DddLanguage / DddTactics / DddAggregate / DddLifecycle / DddPitfalls
│  ├─ CqrsSplit / CqrsPipeline / CqrsSamples / CqrsConsistency / CqrsWhenNot
│  ├─ DistributedTopology / DistributedDecision / DistributedSaga / DistributedOutbox
│  ├─ DistributedResilience / DistributedObservability / DistributedFallacies
│  ├─ StackCatalog / StackReasons / StackVersions / StackRejected / StackRules
│  ├─ CodeReadingPath / CodeFileBrowser
│  ├─ TestingStrategy / TestingWorkflow / TestingAnatomy / TestingSamples / TestingCi / TestingPitfalls
│  ├─ LayerRings / ContextMap / OrderLifecycle / HeroLayers
│  └─ PipelinePlayer / ServiceTopology / SagaPlayer / TraceWaterfall
├─ composables/useSiteNav.ts     # i18n 化的章节导航
├─ data/                         # 内容即数据；长数据拆到子目录，barrel 保持导入路径不变
│  ├─ nav.ts / home.ts / architecture-structure.ts / layerColors.ts
│  ├─ architecture.ts + architecture/ (layers / rules / dip / solution / samples / adrs / anti-patterns)
│  ├─ ddd.ts + ddd/ · cqrs.ts + cqrs/ (samples 引用规范 C# 源码；仅投影器独立)
│  ├─ distributed.ts + distributed/ · stack.ts + stack/ · testing.ts + testing/
│  └─ code.ts + code/ (files/*.ts 20 个文件各一模块，含 5 个测试相关规范源)
├─ utils/highlight.ts            # 轻量 C# 词法高亮
├─ utils/sampleTabs.ts           # CQRS / 分布式 / 测试共享的样例 UTabs 配置
└─ assets/css/main.css           # @theme / keyframes / --ui-* / base / 4 个 Tailwind @utility
i18n/locales/zh-CN.json          # 共享 chrome 文案 + 导航 label/en（导航文案的唯一来源）
public/favicon.svg
public/images/clean-architecture-blueprint.svg
tests/unit/                      # Vitest 单测：tokenizer、内容数值、蓝图/层同步、i18n keys、C# 样例一致性（code-consistency）、测试流程数据（testing）、Tailwind 样式守卫
tests/e2e/site.spec.ts           # @nuxt/test-utils e2e（本机 Chrome）
eslint.config.mjs                # withNuxt(.nuxt/eslint.config.mjs)
vitest.config.ts                 # Vitest defineConfig（node 环境；e2e 走 @nuxt/test-utils/e2e）
```

内容与视图分离：改文案、换代码、加服务，只需要动 `app/data/*.ts`，页面组件负责呈现与动画。

### 新增一段代码样例

1. 在 `app/data/code/files/` 新建一个模块（如 `money.cs` → `money.ts`），导出一个源文件对象（`id`、`name`、`path`、`project`、`layer`、`summary`、`tags`、`code`），并在 `app/data/code/files/index.ts` 按顺序注册。
2. 如需出现在阅读路径中，把 `id` 加入 `app/data/code/reading.ts` 的 `readingPath`。
3. 在 `app/data/architecture-structure.ts` 的目录树里补上对应节点（`tests/unit/architecture-structure.spec.ts` 会校验每个 `sourceFiles` 的 `path` 都存在于蓝图）。
4. `/code` 的筛选、分组、行数与上下篇会自动更新；如果它属于测试流程，在 `app/data/testing/samples.ts` 里引用同一份规范源，不要复制 C# 字符串。

### 新增一个章节

1. 在 `app/data/nav.ts` 注册路由与序号，并在 `i18n/locales/zh-CN.json` 的 `nav` 里补上 label / en。
2. 新建 `app/pages/<slug>.vue`（只做编排），复用 `PageHeader` / `SectionHeading` / `RevealOnScroll` / `ChapterNav`；较大的内容拆成 `components/<Prefix>*.vue`，数据放 `app/data/<domain>/`。
3. 章节会自动进入顶部导航、上一章 / 下一章与页脚（`useSiteNav()` 读取 i18n 后的 label / en）。

---

## 设计系统

- **组件**：Nuxt UI 4（`UApp` / `UButton` / `UBadge` / `UCard` / `UTabs` / `USelect` / `USlideover` / `UTooltip` / `UAlert` / `UIcon` / `UToggleGroup` / `UTree` / `UMarquee`），主题与 `:ui` 覆盖统一在 Nuxt 层完成
- **样式**：Tailwind CSS v4 优先；零 SFC scoped CSS；`main.css` 约 140 行，只剩主题 token / 5 个自绘 keyframes / base / 4 个 `@utility`（`shell`、`section-pad`、`kicker`、`link-underline`）；marquee 用 `UMarquee`，旋转、ping、pulse 直接用 Tailwind 内置动画
- **底色**：obsidian `#05060b` / ink `#080a11` / panel `#0c0f19`；映射到 Nuxt UI 的 `--ui-bg*` 与 `--ui-border*`
- **主色**：ion `#7c5cff` × aqua `#22d3ee`，领域层用 lime `#d4ff6b` 强调；映射到 Nuxt UI 的 `primary` / `secondary` / `success`
- **字体**：Space Grotesk（标题）· Inter（正文）· JetBrains Mono（代码），中文回退 PingFang / 微软雅黑；字体通过 `@fontsource-variable` 自托管，`@nuxt/fonts` 关闭
- **质感**：极光、网格渐隐、玻璃面板、发丝分割线、超大号章节序号；`UCard` 已内置玻璃面板样式
- **文件蓝图**：`ArchitectureStructure.vue` 用 `NuxtImg` 加载 1200×520 的矢量蓝图（IPX 输出），`UTree` 目录树与右侧详情完全由 Tailwind 工具类驱动
- **代码高亮**：自研 tokenizer（`app/utils/highlight.ts`），token → Tailwind 语法色映射在 `CodeBlock.vue`；避免 Shiki 的运行时与 hydration 成本

---

## 部署

默认产物是 Nitro Node Server：

```bash
pnpm build
node .output/server/index.mjs
```

也可使用 Nitro preset 部署到 Vercel / Netlify / Cloudflare / Azure Container Apps：

```bash
NITRO_PRESET=vercel pnpm build
```

若只需静态托管（无服务端逻辑）：

```bash
pnpm generate
# 上传 .output/public
```

---

## CI / CD

仓库内置两条 GitHub Actions 工作流（`.github/workflows/`）：

| 工作流 | 触发 | 做什么 |
| --- | --- | --- |
| **CI** | push / PR 到 `main` 或 `master`，或手动触发 | 冻结锁文件安装 → `pnpm typecheck` → `pnpm generate` → 上传静态产物 |
| **Deploy to GitHub Pages** | push 到 `main` 或 `master`，或手动触发 | `configure-pages` 计算子路径 → 类型检查 → 静态生成 → 上传并发布 Pages |

### 启用 Pages

1. 把仓库推到 GitHub；
2. 打开 **Settings → Pages → Build and deployment**；
3. 将 **Source** 设为 **GitHub Actions**；
4. 推送到 `main` / `master`，或在 Actions 页手动运行 **Deploy to GitHub Pages**。

工作流不需要额外 Secret：`GITHUB_TOKEN` 使用 `pages: write` 与 `id-token: write` 权限。项目站点会自动使用 `/<repo>/` 作为 base path，用户站点（`<user>.github.io`）则保持根路径。

本地验证静态产物时，可显式传入同一个前缀：

```bash
# Bash
NUXT_APP_BASE_URL=/dotnet-microservices-showcase/ pnpm generate

# PowerShell
$env:NUXT_APP_BASE_URL="/dotnet-microservices-showcase/"; pnpm generate
```

> Git Bash 会把以 `/` 开头的环境变量当成路径转换；本地执行时加
> `MSYS2_ENV_CONV_EXCL=NUXT_APP_BASE_URL` 可关闭这一行为。

---

## 说明

- **Aurora Commerce 是虚构业务**；所有服务名、端口、SLA 与耗时数据用于教学演示；测试反馈时间（`< 1s`、`~ 40s` 等）为示意，实际取决于机器、并行度与 Docker 缓存。
- 页面中的 C# 代码是可阅读的**教学切片**，展示分层、聚合、Wolverine 中间件、Outbox 与标准测试写法，并非一个可直接编译运行的完整解决方案；`/testing` 的测试源码同样不是对本站运行的断言。
- 架构测试、Testcontainers 集成测试、Saga 补偿、Outbox 等模式在真实项目中仍需结合团队规模、事务边界与运维能力做取舍；`/architecture`、`/testing` 与 `/stack` 页面专门记录了「不做什么」和「为什么」。
- 这个项目本身是 **Nuxt 4 + Vue 3.5 + Motion for Vue + Tailwind CSS v4**，不包含 .NET 运行时。

---

<p align="center">
  <sub>NEXUS · architecture lab — 让架构可以被看见。</sub>
</p>
