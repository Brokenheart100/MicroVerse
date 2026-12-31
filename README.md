# NEXUS · .NET 微服务架构图鉴

一个可交互的 **.NET 分布式系统架构蓝本**，用动画、运行时演示与真实 C# 代码，讲清楚四件事：

> **整洁架构** 划清依赖方向 · **DDD** 划定业务边界 · **CQRS** 分离读写模型 · **依赖倒置** 让核心不依赖基础设施。

围绕虚构电商 **Aurora Commerce** 的 7 个限界上下文展开，从 HTTP 端点一路读到 Outbox 表，再沿一条 **C# 标准测试流程**走到可合并的绿灯，最后用 **SOLID 原则**把类与模块的设计纪律落到下单链路里，并用一张 **学习路线**把 ASP.NET Core 开发者的 21 个主题排成 8 个阶段。不是概念幻灯片，而是一份可以点、可以读、可以复用的架构叙事。界面层基于 **Nuxt 4 + Nuxt UI 4 + Tailwind CSS v4** 构建，提供 **obsidian 深色 / 暖纸浅色**双主题，以及 **简体中文 `/` + English `/en/*`** 双语内容。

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
| `/solid` | 08 SOLID | SOLID 五原则交互探索器、四类变化场景与 Ordering 落点、SOLID / Clean Architecture / DDD 的边界、6 个反模式 |
| `/roadmap` | 09 学习路线 | ASP.NET Core 开发者学习路线：8 个阶段交互探索器、21 个主题（核心 / 选学）、8 座站内章节桥梁、4 条使用原则、来源与 CC BY-NC-SA 4.0 许可说明 |
| `*` | 404 | 自定义错误页：依赖链断裂视觉、异常详情、回到系统 |

每个章节底部都有上一章 / 下一章导航，顶部进度条与共享布局动画贯穿全站。所有章节都有对应的英文静态路由（`/en`、`/en/architecture` … `/en/roadmap`）；Header 右侧提供**深浅主题切换**与**语言切换**，主题选择持久化到 `localStorage`。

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
- **规范测试源码**：`/code` 的 20 个 C# 文件中包含 5 个测试相关文件；`/testing` 的样例 Tab 与解剖片段全部从同一份规范源引用或切片，`tests/unit/testing.spec.ts`、`canonical-test-sources.spec.ts` 与 `sample-reuse.spec.ts` 会拦截任何复制或漂移。
- **CI 门禁**：`.github/workflows/ci.yml` 分快车道与集成车道；失败上传 TRX，`main` 分支保护只接受必需检查全绿。

---

## SOLID 原则

`/solid` 是第 08 章，把 SOLID 从口号还原成一组可审查的设计动作：

- **五个原则**：SRP（单一职责）、OCP（开闭）、LSP（里氏替换）、ISP（接口隔离）、DIP（依赖倒置）。每个原则包含一句定义、一个 PR 自检问题、三条违反症状、两条重构动作、Ordering 里的落点与一段 C# 教学片段；05.1 的探索器可切换查看。
- **四类变化**：新增支付方式、新增促销策略、替换数据库、新增只读查询——每一类变化标出被保护的原则、改动的文件与边界（SOLID 管类与模块，Clean Architecture 管依赖方向，DDD 管边界与模型）。
- **边界与反模式**：为每个类造接口、把 SRP 等同“一个方法只做一件事”、用继承复用破坏契约、Service Locator 伪装 DIP 等。
- 英文版在 `/en/solid`；SOLID C# 片段独立保存在 `app/data/solid/principles.ts`（`/code` 不收录），注释使用英文。

---

## 学习路线

`/roadmap` 是第 09 章，把 [MoienTajik/AspNetCore-Developer-Roadmap](https://github.com/MoienTajik/AspNetCore-Developer-Roadmap)（2026 版，CC BY-NC-SA 4.0）的 21 个主题收进 8 个阶段，重新组织成一条可操作的学习顺序：

- **8 个阶段**：基础 → 框架核心 → 设计原则 → 数据访问 → 应用能力 → 质量保障 → 架构与运维 → 客户端与生态；每个阶段给出主题清单与「学完能做到」的验收句。
- **21 个主题**：保持原仓库顺序（01–21），每个主题拆成核心 / 选学条目（Git、HTTP、C#、SQL、ASP.NET Core、SOLID、DI、ORM、缓存、测试、微服务、CI/CD、可观测性等），共 90 余个知识点。
- **8 座站内桥梁**：把路线图主题对应到本站 `/architecture`、`/ddd`、`/cqrs`、`/distributed`、`/testing`、`/solid`、`/stack`、`/code` 章节，告诉读者「学完这个主题可以到这里看样本」。
- **4 条使用原则**：全景不是打卡清单、先纵深再横向、用项目驱动、工具会变但取舍不变。
- **来源与许可**：页面明确署名原仓库、2026 版与 CC BY-NC-SA 4.0 许可；中文说明与阶段划分为原创撰写，未使用原仓库图片。
- 英文版在 `/en/roadmap`；数据在 `app/data/roadmap/`（stages / topics / bridges / notes），由 `tests/unit/roadmap.spec.ts` 守卫 8 阶段、21 主题与站内链接。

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

## 工程与质量

界面层基于 **Nuxt 4 + Nuxt UI 4 + Tailwind CSS v4**，同一套配置接入组件库、图像、主题、双语、DevTools Hints、ESLint 与 Vitest。完整的工程约定、目录职责与「不要做」清单以 [AGENTS.md](./AGENTS.md) 为单一事实源；这里只保留读者最需要的概览：

- **主题**：默认 obsidian 深色，Header 太阳/月亮按钮切到暖纸浅色并持久化；`--color-white` 翻转文字/边框/叠加层，`--nx-*` 承载数据色，固定彩色实底用 `text-on-accent`，代码窗与终端以嵌套 `.dark` 保持深色岛。`main.css` 约 207 行（预算 ≤230），零 SFC `<style>`。
- **双语**：中文 `/`、英文 `/en/*`（`prefix_except_default`，可静态预渲染）；共享 chrome 在 `i18n/locales/*.json`，正文与数据经 `useContent()` 的 `tr()` / `localize()` 查 `app/i18n/content/en/*.ts`；`i18n-ui` / `content-i18n` 单测禁止漏翻，C# 代码与注释保持规范源。
- **数据与源码**：10 个薄页面只做编排；内容在 `app/data/*`，20 个 C# 规范源在 `app/data/code/files/*`，由 `canonical-csharp.spec.ts` / `canonical-test-sources.spec.ts` / `sample-reuse.spec.ts` / `testing.spec.ts` / `roadmap.spec.ts` 守卫一致性与单一来源；数据色用 `var(--nx-*)` + `withAlpha()`。
- **动效**：`motion-v` 负责页面过渡、滚动入场与共享布局；技术跑马灯用 `UMarquee`，旋转/ping/pulse 用 Tailwind 内置动画，仅 5 个环境/一次性动效定义在 `main.css`；交互式演示包括 `PipelinePlayer`、`SagaPlayer`、`TestingWorkflow`、`ServiceTopology`、`OrderLifecycle`、`LayerRings`，全部尊重 `prefers-reduced-motion` 并支持键盘。
- **质量门槛**：`pnpm lint`、`pnpm typecheck`、`pnpm test`（Node 单测 + 本机 Chrome e2e）、`pnpm build`，涉及路由/静态资源时再跑带前缀的 `pnpm generate`；详细命令与验收清单见 [AGENTS.md](./AGENTS.md)。

---

## 目录结构

```text
app/
├─ app.vue                       # UApp + NuxtRouteAnnouncer + NuxtLayout + NuxtPage
├─ app.config.ts                 # Nuxt UI 主题：语义色别名 + Button / Badge / Card 全局样式
├─ error.vue                     # 自定义 404 / 运行时错误页（同样由 UApp 包裹）
├─ layouts/default.vue
├─ pages/                        # 10 个薄页面（仅编排 section 组件）
├─ components/
│  ├─ AppHeader / AppFooter / AppBackground / AppLogo / AppCursorGlow / AppColorModeToggle / AppLanguageSwitch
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
│  ├─ SolidPrinciples / SolidInPractice / SolidPitfalls
│  ├─ RoadmapStages / RoadmapBridges / RoadmapDiscipline / RoadmapSource
│  ├─ LayerRings / ContextMap / OrderLifecycle / HeroLayers
│  └─ PipelinePlayer / ServiceTopology / SagaPlayer / TraceWaterfall
├─ composables/useSiteNav.ts     # i18n 化的章节导航（按 locale 生成链接）
├─ composables/useContent.ts     # tr() / localize()：页面正文与数据的英文词典解析
├─ i18n/content/en/*.ts          # 扁平英文内容词典（data-* 数据 / ui-* 组件本地文案）
├─ data/                         # 内容即数据；长数据拆到子目录，barrel 保持导入路径不变
│  ├─ nav.ts / home.ts / architecture-structure.ts / layerColors.ts (var(--nx-*) 层色)
│  ├─ architecture.ts + architecture/ (layers / rules / dip / solution / samples / adrs / anti-patterns)
│  ├─ ddd.ts + ddd/ · cqrs.ts + cqrs/ (samples 引用规范 C# 源码；仅投影器独立)
│  ├─ distributed.ts + distributed/ · stack.ts + stack/ · testing.ts + testing/ · solid.ts + solid/
│  ├─ roadmap.ts + roadmap/ (stages / topics / bridges / notes；学习路线章节数据)
│  └─ code.ts + code/ (files/*.ts 20 个文件各一模块，含 5 个测试相关规范源)
├─ utils/highlight.ts            # 轻量 C# 词法高亮
├─ utils/color.ts                # withAlpha()：CSS 变量友好的透明色合成
├─ utils/testingWorkflow.ts / architectureStructure.ts # 长组件的静态样式与树 helper
├─ utils/sampleTabs.ts           # CQRS / 分布式 / 测试共享的样例 UTabs 配置
└─ assets/css/main.css           # 亮/暗 token / keyframes / --ui-* / --nx-* / base / 4 个 @utility
i18n/locales/zh-CN.json          # 中文共享 chrome 文案 + 导航 label/en
 i18n/locales/en.json            # 英文共享 chrome 文案 + 导航 label/en
public/favicon.ico               # 16 / 32 / 48 多尺寸 ICO 回退
public/favicon.svg               # 自适应深浅色主图标（prefers-color-scheme）
public/favicon-light.svg         # 浅色模式显式回退图标
public/apple-touch-icon.png      # iOS / iPad 主屏幕图标（180×180）
public/icons/nexus-mark.svg      # NEXUS 品牌矢量标志源（64×64）
public/icons/icon-192.png        # PWA 标准图标（192×192）
public/icons/icon-512.png        # PWA 标准图标（512×512）
public/icons/icon-maskable-512.png # PWA maskable 安全区图标（512×512）
public/site.webmanifest          # Web App Manifest（名称、主题色、图标清单）
public/images/clean-architecture-blueprint.svg
tests/unit/                      # Vitest 单测：tokenizer、内容数值、蓝图/层同步、i18n keys、UI/数据英文覆盖、C# 规范源（canonical-csharp / canonical-test-sources / sample-reuse）、测试流程数据、SOLID、学习路线、样式守卫
tests/e2e/site.spec.ts           # @nuxt/test-utils e2e（本机 Chrome）
eslint.config.mjs                # withNuxt(.nuxt/eslint.config.mjs)
vitest.config.ts                 # Vitest defineConfig（node 环境；e2e 走 @nuxt/test-utils/e2e）
```

内容与视图分离：改文案、换代码、加服务，只需要动 `app/data/*.ts`，页面组件负责呈现与动画。中文是源语言；英文通过 `app/i18n/content/en/` 的扁平词典映射（key = 中文源文）。新增可见中文时，必须同时在对应 `ui-*.ts` / `data-*.ts` 补英文，并让组件经 `tr()` / `localize()` 渲染，否则 `tests/unit/i18n-ui.spec.ts` 与 `content-i18n.spec.ts` 会失败。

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
- **样式**：Tailwind CSS v4 优先；零 SFC scoped CSS；`main.css` 约 206 行，含亮/暗两套 token、5 个自绘 keyframes、base 与 4 个 `@utility`（`shell`、`section-pad`、`kicker`、`link-underline`）；marquee 用 `UMarquee`，旋转、ping、pulse 直接用 Tailwind 内置动画
- **主题**：默认 obsidian 深色（`colorMode.preference = 'dark'`），Header 的太阳/月亮按钮切换暖纸浅色并持久化；`--color-white` 在浅色翻为墨色，固定彩色实底用 `text-on-accent`；代码窗/终端通过嵌套 `.dark` 保持深色
- **双语**：中文默认 `/`，英文 `/en/*`（`prefix_except_default`，可静态预渲染）；Header 的 `AppLanguageSwitch` 手动拼接 `/en` 前缀并保留当前章节/查询（避免 i18n 自动本地化链接）；页面/数据通过 `useContent()` 的 `tr()` / `localize()` 取词
- **底色**：obsidian `#05060b` / ink `#080a11` / panel `#0c0f19`；映射到 Nuxt UI 的 `--ui-bg*` 与 `--ui-border*`
- **主色**：ion `#7c5cff` × aqua `#22d3ee`，领域层用 lime `#d4ff6b` 强调；映射到 Nuxt UI 的 `primary` / `secondary` / `success`
- **字体**：Space Grotesk（标题）· Inter（正文）· JetBrains Mono（代码），中文回退 PingFang / 微软雅黑；字体通过 `@fontsource-variable` 自托管，`@nuxt/fonts` 关闭
- **质感**：极光、网格渐隐、玻璃面板、发丝分割线、超大号章节序号；`UCard` 已内置玻璃面板样式
- **文件蓝图**：`ArchitectureStructure.vue` 用 `NuxtImg` 加载 1200×520 的矢量蓝图（IPX 输出），`UTree` 目录树与右侧详情完全由 Tailwind 工具类驱动
- **图标**：站内控件与状态统一用 Nuxt UI 的 `i-lucide-*` 图标（`@iconify-json/lucide` 本地打包，约 45 个图标 / 11 KB，不引入第二套图标集）；品牌静态图标放在 `public/` 与 `public/icons/`，64×64 矢量源 + 16 / 32 / 48 多尺寸 ICO、180×180 Apple Touch、192 / 512 PWA（含 maskable 安全区）与 `site.webmanifest`。`favicon.svg` 按 `prefers-color-scheme` 自适应深浅色并配显式浅色回退，`AppLogo.vue` 走 `--color-ink` / `--color-ion` / `--color-aqua` token 随手动主题实时翻转；`tests/unit/icons.spec.ts` 守卫 SVG 根元素、PNG 尺寸、manifest 与 head 引用。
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
- 页面中的 C# 代码是可阅读的**教学切片**，展示分层、聚合、Wolverine 中间件、Outbox、标准测试与 SOLID 写法，并非一个可直接编译运行的完整解决方案；`/testing` 的测试源码与 `/solid` 的 SOLID 片段同样不是对本站运行的断言。代码块保持 obsidian 深色，C# 中文注释不参与界面翻译。
- 架构测试、Testcontainers 集成测试、Saga 补偿、Outbox 等模式在真实项目中仍需结合团队规模、事务边界与运维能力做取舍；`/architecture`、`/testing` 与 `/stack` 页面专门记录了「不做什么」和「为什么」。
- 这个项目本身是 **Nuxt 4 + Vue 3.5 + Motion for Vue + Tailwind CSS v4**，不包含 .NET 运行时。

---

<p align="center">
  <sub>NEXUS · architecture lab — 让架构可以被看见。</sub>
</p>
