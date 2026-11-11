# NEXUS · .NET 微服务架构图鉴

一个可交互的 **.NET 分布式系统架构蓝本**，用动画、运行时演示与真实 C# 代码，讲清楚四件事：

> **整洁架构** 划清依赖方向 · **DDD** 划定业务边界 · **CQRS** 分离读写模型 · **依赖倒置** 让核心不依赖基础设施。

围绕虚构电商 **Aurora Commerce** 的 7 个限界上下文展开，从 HTTP 端点一路读到 Outbox 表。不是概念幻灯片，而是一份可以点、可以读、可以复用的架构叙事。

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
pnpm generate     # 需要纯静态托管时生成静态站点
pnpm typecheck    # vue-tsc 类型检查
```

> 项目由 Nuxt 官方脚手架创建：
> `npx nuxi@latest init dotnet-microservices-showcase --template minimal --packageManager pnpm`

---

## 路由地图

| 路由 | 章节 | 你会看到什么 |
| --- | --- | --- |
| `/` | 序章 | 可交互的四层依赖堆叠、技术栈跑马灯、四条核心原则、7 步请求流水线、7 个上下文预览 |
| `/architecture` | 01 整洁架构 | 可点击的同心层环、依赖规则矩阵、DIP 三个文件闭环、解决方案树、`.csproj` 约束、架构测试、6 条 ADR、6 个伪整洁架构反模式 |
| `/ddd` | 02 领域驱动 | 可选择的上下文地图、统一语言表、6 个战术构件、Order 聚合拆解（实体 / 值对象 / 领域事件 / EF 映射）、订单状态机、6 个常见陷阱 |
| `/cqrs` | 03 CQRS | 写侧 / 读侧对照、8 段 Wolverine 消息旅程播放器（可注入校验失败）、中间件顺序、4 段真实代码、一致性光谱、投影重建、什么时候不该 CQRS |
| `/distributed` | 04 分布式 | 服务拓扑、同步 / 异步决策、Saga 正向执行与补偿（可注入支付 / 物流失败）、Outbox + Inbox、6 个弹性策略、OTel 瀑布图、8 个分布式谬误 |
| `/stack` | 05 技术栈 | 30 个 .NET 生态选型，可按 8 个类别筛选、12 行版本基线、5 个被拒绝的流行选择、10 条不可妥协的规则 |
| `/code` | 06 代码 | 17 个 C# 源文件的浏览器：按层 / 项目分组、阅读路径、上下篇切换、代码高亮与一键复制 |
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
- **值对象**：`Money`、`Address`、`OrderStatus`，不可变，自带校验。
- **领域事件**：`OrderPlaced`、`OrderConfirmed`、`OrderShipped`，在状态变更后登记，由工作单元统一派发。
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

状态机：`Draft → Confirmed → Paid → Shipped → Completed`，任意可取消状态可进入 `Cancelled`，不可回退。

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
| 测试 | xUnit v3 + Shouldly + Testcontainers + NetArchTest | — |
| 编排 | .NET Aspire AppHost | 9.x+ |
| 交付 | Docker + GitHub Actions + Bicep | — |

被刻意拒绝的流行选择：泛型 `Repository<T>`、AutoMapper 映射领域模型、用进程内通知代替领域事件、Event Sourcing 优先、一实体一微服务。理由都写在 `/stack` 页面里。

---

## 动效系统

动画不是装饰，而是用来解释依赖方向、状态迁移与失败补偿：

- **Motion for Vue**（`motion-v/nuxt`）：页面过渡、滚动入场、`layoutId` 共享布局、弹簧指针视差、状态切换。
- **CSS keyframes**：极光漂移、网格呼吸、跑马灯、轨道旋转等环境循环，避免长期占用主线程。
- **交互式演示**：`PipelinePlayer`（8 段 Wolverine 消息旅程 + 失败注入）、`SagaPlayer`（正向 + 补偿）、`ServiceTopology`（同步 / 异步边）、`OrderLifecycle`（状态机）、`LayerRings`（同心层）。
- **可访问性**：所有入场动画尊重 `prefers-reduced-motion`；交互控件支持键盘；颜色对比按暗色主题校准。

滚动入场使用 Motion 的 `in-view-options`（motion-v 2.x 的 `whileInView` 配置），而不是 `viewport`。

---

## 目录结构

```text
app/
├─ app.vue
├─ error.vue                     # 自定义 404 / 运行时错误页
├─ layouts/default.vue
├─ pages/                        # 7 个章节
├─ components/
│  ├─ AppHeader / AppFooter / AppBackground / AppLogo
│  ├─ RevealOnScroll / SectionHeading / PageHeader / ChapterNav
│  ├─ CodeBlock / TechMarquee
│  ├─ LayerRings / ContextMap / OrderLifecycle
│  ├─ PipelinePlayer / ServiceTopology / SagaPlayer / TraceWaterfall
│  └─ HeroLayers
├─ data/                         # 所有文案、代码样例与拓扑数据
│  ├─ nav.ts / home.ts
│  ├─ architecture.ts / ddd.ts / cqrs.ts
│  ├─ distributed.ts / stack.ts / code.ts
├─ utils/highlight.ts            # 轻量 C# 词法高亮
└─ assets/css/main.css           # Tailwind v4 主题令牌与组件类
```

内容与视图分离：改文案、换代码、加服务，只需要动 `app/data/*.ts`，页面组件负责呈现与动画。

### 新增一段代码样例

1. 在 `app/data/code.ts` 的 `sourceFiles` 里追加一项（`id`、`name`、`path`、`project`、`layer`、`summary`、`tags`、`code`）。
2. 如需出现在阅读路径中，把 `id` 加入 `readingPath`。
3. `/code` 的筛选、分组、行数与上下篇会自动更新。

### 新增一个章节

1. 在 `app/data/nav.ts` 注册路由与序号。
2. 新建 `app/pages/<slug>.vue`，复用 `PageHeader` / `SectionHeading` / `RevealOnScroll` / `ChapterNav`。
3. 章节会自动进入顶部导航、上一章 / 下一章与页脚。

---

## 设计系统

- **底色**：obsidian `#05060b` / ink `#080a11` / panel `#0c0f19`
- **主色**：ion `#7c5cff` × aqua `#22d3ee`，领域层用 lime `#d4ff6b` 强调
- **字体**：Space Grotesk（标题）· Inter（正文）· JetBrains Mono（代码），中文回退 PingFang / 微软雅黑
- **质感**：极光、网格渐隐、玻璃面板、发丝分割线、超大号章节序号
- **代码高亮**：自研 tokenizer（`app/utils/highlight.ts`），避免 Shiki 的运行时与 hydration 成本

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

- **Aurora Commerce 是虚构业务**；所有服务名、端口、SLA 与耗时数据用于教学演示。
- 页面中的 C# 代码是可阅读的**教学切片**，展示分层、聚合、Wolverine 中间件与 Outbox 写法，并非一个可直接编译运行的完整解决方案。
- 架构测试、Saga 补偿、Outbox 等模式在真实项目中仍需结合团队规模、事务边界与运维能力做取舍；`/architecture` 与 `/stack` 页面专门记录了「不做什么」和「为什么」。
- 这个项目本身是 **Nuxt 4 + Vue 3.5 + Motion for Vue + Tailwind CSS v4**，不包含 .NET 运行时。

---

<p align="center">
  <sub>NEXUS · architecture lab — 让架构可以被看见。</sub>
</p>
