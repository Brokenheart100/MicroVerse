# AGENTS.md

面向在本仓库工作的编码代理。先读这份文件，再读 `README.md` 和 `package.json`。

## 项目是什么

**NEXUS · .NET 微服务架构图鉴**：一个用 Nuxt 4 构建的交互式架构展示站，用动画、运行时演示和 C# 代码切片，讲清楚 **整洁架构、DDD、CQRS、依赖倒置** 在 .NET 分布式系统中的落地方式。

- 业务背景是虚构电商 **Aurora Commerce**，7 个限界上下文。
- 内容全部是教学性质的展示，不包含可编译运行的 .NET 解决方案。
- 视觉方向：obsidian 暗色 + ion 紫 / aqua 青极光，大字号、玻璃面板、细网格、克制的动效。
- 文案以中文为主，技术名词保留英文（Aggregate、Outbox、Wolverine 等）。

## 技术栈

| 层 | 选择 |
| --- | --- |
| 框架 | Nuxt 4.6（`app/` 目录结构）、Vue 3.5、Vue Router 5 |
| 样式 | Tailwind CSS v4（`@theme` token，无 `tailwind.config`） |
| 动效 | motion-v 2.11（`motion-v/nuxt` 模块） |
| 图标 | lucide-vue-next |
| 代码高亮 | 自研 tokenizer：`app/utils/highlight.ts` |
| 工具链 | Node 24、pnpm 12.16.1、TypeScript 5.9、vue-tsc |
| 部署 | Nitro `node-server` / 静态 `generate` + GitHub Pages |

## 常用命令

```bash
pnpm install               # 安装依赖；pnpm-workspace.yaml 已允许 esbuild 构建
pnpm dev                   # 开发服务器，默认 3000；被占用时 --port 4310
pnpm typecheck             # nuxt typecheck，必须为 0
pnpm build                 # SSR 生产构建，产物在 .output/
pnpm generate              # 纯静态生成，产物在 .output/public
pnpm preview               # 本地预览生产构建
```

> 端口 3000 在这台机器上可能被其他项目占用。开发优先用 `pnpm dev --port 4310`。

## 目录职责

```text
app/
├─ app.vue                 # NuxtRouteAnnouncer + NuxtLayout + NuxtPage
├─ layouts/default.vue     # 背景、光标光晕、滚动进度、Header、Footer、skip-link
├─ error.vue               # 独立 404 / 500 页面（不在 layout 内）
├─ pages/                  # 7 个页面（首页 + 6 个章节）+ 独立 error.vue
├─ components/             # 展示型组件；复杂交互各自封装
├─ data/                   # 所有文案、代码切片、导航、配色、数值
├─ utils/highlight.ts      # C# tokenizer
└─ assets/css/main.css     # @theme token、keyframes、.panel/.shell 等组件类
public/favicon.svg
.github/workflows/         # ci.yml + deploy-pages.yml
```

**页面只负责编排，内容放在 `app/data/`。** 修改文案、代码样例、服务拓扑、技术栈时，优先改 data 文件，不要在模板里散落长字符串。

## 路由与章节

| 路由 | 文件 | 主题 |
| --- | --- | --- |
| `/` | `app/pages/index.vue` | 序章：四层堆叠、技术跑马灯、四原则、请求流水线、上下文预览 |
| `/architecture` | `app/pages/architecture.vue` | 依赖向内、层环、DIP 三文件、解决方案树、ADR、反模式 |
| `/ddd` | `app/pages/ddd.vue` | 上下文地图、统一语言、战术构件、Order 聚合、状态机、陷阱 |
| `/cqrs` | `app/pages/cqrs.vue` | 读写分离、Wolverine 管道播放器、代码样例、一致性、投影 |
| `/distributed` | `app/pages/distributed.vue` | 服务拓扑、Saga 补偿、Outbox/Inbox、弹性、OTel 瀑布、谬误 |
| `/stack` | `app/pages/stack.vue` | 30 个选型、版本基线、被拒绝的选择、硬规则 |
| `/code` | `app/pages/code.vue` | 17 个 C# 文件的浏览器、按层筛选、阅读路径 |

新增章节时必须同步：

1. 新建 `app/pages/<name>.vue`；
2. 在 `app/data/nav.ts` 的 `siteNav` 中加入条目（Header、Footer、`ChapterNav`、404 页都依赖它）；
3. 页面使用 `PageHeader`，底部放 `<ChapterNav current="/<name>" />`；
4. 更新 `README.md` 的路由表；
5. 检查上一章的 `ChapterNav` 是否自动指向新章节（由 `siteNav` 顺序决定）。

## 动效约定

- 优先使用 motion-v 的 `<Motion>` 做进入、滚动揭示、布局过渡与 hover；环境循环动画（极光、marquee、虚线流动）用 CSS keyframes，成本更低。
- **滚动触发必须用 `:in-view-options`，不是 `:viewport`。** motion-v 2.11 读取的是 `options.inViewOptions`，写错会导致内容永久 `opacity: 0`。
- 所有动效都要尊重 `useReducedMotion()`；`RevealOnScroll` 已经封装了标准行为，新页面优先复用它。
- `layout-id` 用于共享布局动画（导航 pill、Tab、文件选中态），同一时刻只保留一个激活元素。
- 不要在 `onMounted` 里硬编码滚动监听；已有的 `useScroll`、`useSpring`、`useInView` 足够。
- 交互演示要有空闲态、运行态、完成/失败态，并在卸载时清理 timer / observer。

## 设计与样式

- 颜色、字体、圆角、阴影全部走 `@theme` token：`void/ink/panel/elevated/line/mist/faint/ion/aqua/lime/amber/rose`。
- 常用类：`.shell`（1240px 容器）、`.panel`、`.panel-hover`、`.glass`、`.chip`、`.kicker`、`.text-gradient`、`.grid-fade`、`.dot-grid`、`.code-window`、`.scroll-thin`。
- 不要引入 UI 组件库或新的 CSS 框架；组件是手写的，保持视觉统一。
- 中文不加载 webfont；标题 Space Grotesk、正文 Inter、代码 JetBrains Mono，中文回退 PingFang / 微软雅黑。
- 响应式断点遵循 Tailwind 默认值；代码浏览器在 `md` 以下切换为 `<select>`，不要只做桌面布局。
- 新组件命名用 PascalCase，文件名与组件名一致。

## C# / 架构内容规则

这些是站点的“事实层”，改动时必须让所有页面保持一致：

- **Wolverine 是进程内命令/查询总线**：`IMessageBus.InvokeAsync`、静态 `Handle` 约定、`Before/After/Finally` 中间件；Handler 不实现 `ICommandHandler`，也不注册管道。
- **MassTransit 只负责跨服务集成事件**（RabbitMQ、Outbox dispatcher）；不要把两者混成同一个总线。
- **Domain 零基础设施依赖**；Application 只依赖 Domain 与端口；Infrastructure 实现端口；Presentation 只依赖 Application。架构测试禁止 Domain 引用 EF Core / ASP.NET Core / Wolverine / MassTransit。
- 事务边界保留 `IUnitOfWork` 端口，不把 EF Core 的 `DbContext` 泄露进 Application；`UnitOfWorkMiddleware` 只包裹 `ICommand`。
- 代码样例是“教学切片”，不是完整可编译工程；但类型、方法名、调用链必须前后一致。
- **不要重新引入 MediatR**。新增文案也不要出现 `IMediator` / `IPipelineBehavior` 等旧概念。
- 聚合示例是 `Order`：`OrderId`、`OrderLine`、`Money`、`OrderConfirmed` 等领域事件，状态机为 Draft → Confirmed → Paid → Shipped → Completed；Draft / Confirmed / Paid 可取消（含 `StockRejected` / `RefundIssued` 分支）。

## 内容数值的一致性

这些数字在多处出现，增删内容后要全局搜索并同步：

| 数值 | 位置 |
| --- | --- |
| 7 个限界上下文 | `home.ts` heroStats、`ddd.ts` contexts、首页预览、README |
| 4 个依赖层级 | `architecture.ts` layers、首页 heroStats |
| 17 个 C# 文件 | `code.ts` sourceFiles、`code.vue` meta、`home.ts` heroStats |
| 30 个技术选型 | `stack.ts` stackItems、`stack.vue` 文案 |
| 8 段 Wolverine 管道 | `cqrs.ts` pipelineStages、`PipelinePlayer.vue` |
| 5 步 Saga | `distributed.ts` sagaSteps、SagaPlayer 文案 |

如果新增/删除 `sourceFiles`、`stackItems`、`contexts`，至少运行一次 `grep` 确认没有残留的旧数字。

## 代码约定

- Nuxt 自动导入：`ref`、`computed`、`useSeoMeta` 等不需要手动 import；本地模块与类型显式 import。
- 路径别名用 `~/`（指向 `app/`）。
- SFC 使用 `<script setup lang="ts">`；props 用 `withDefaults(defineProps<...>())`；双向选择用 `defineModel`。
- `tsconfig` 开启了 `strict` 与 `noUncheckedIndexedAccess`。数组索引可能为 `undefined`，用 `data[0]!` 或显式 fallback，不要用 `any` 绕过。
- `CodeBlock` 的 `maxHeight` 接受 `string | number`；传数字时会自动转 `px`。
- `AppLogo` 内部已经渲染 `<NuxtLink>`，不要再包一层链接，否则会产生嵌套 `<a>` 和 hydration mismatch。
- 组件卸载时清理 `setTimeout` / `setInterval` / IntersectionObserver。
- 不提交 `.output`、`.nuxt`、`.data`、`dist`、`node_modules`；这些已在 `.gitignore`。

## CI / CD 与 base path

- `.github/workflows/ci.yml`：安装 → typecheck → generate → 上传静态产物。
- `.github/workflows/deploy-pages.yml`：`configure-pages` 计算 `base_path` → 以 `NUXT_APP_BASE_URL` 生成 → 发布 GitHub Pages。
- **不要在代码里硬编码仓库名或 `/<repo>/` 前缀**；`nuxt.config.ts` 会规范化 `NUXT_APP_BASE_URL`，GitHub Pages 用户站点则保持根路径。
- `nitro.prerender.concurrency: 1` 是为了规避 Windows 上 payload 临时文件重命名的 `EPERM`；不要随意删除，先跑一次 `pnpm generate` 验证。
- 本地在 Git Bash 里带前缀生成时，需要 `MSYS2_ENV_CONV_EXCL=NUXT_APP_BASE_URL`，否则 `/repo` 会被转换成 Windows 路径。
- 修改资源路径、favicon、绝对链接后，必须在带前缀的静态产物下验证一次，不能只跑 `pnpm dev`。

## 完成标准

改完代码至少执行：

```bash
pnpm typecheck
pnpm build
```

涉及路由、静态资源、链接或部署配置时，再执行：

```bash
MSYS2_ENV_CONV_EXCL=NUXT_APP_BASE_URL \
NUXT_APP_BASE_URL=/dotnet-microservices-showcase pnpm generate
```

并在浏览器里检查：

- 7 条路由 + 未知路由 404 都能打开；
- 控制台没有非预期报错；
- 滚动后 reveal 区块可见（不是一片空白）；
- 移动端 390px 下没有横向溢出；
- 页面标题为 `... · NEXUS`，且不重复 NEXUS。

## 不要做

- 不要引入 Shiki、highlight.js 或 Prism；现有 tokenizer 是刻意选择。
- 不要引入新的 UI / 动画 / 图标库来替换现有实现。
- 不要用远程 CJK webfont。
- 不要把 MediatR 加回来，也不要把 MassTransit 与 Wolverine 的职责混写。
- 不要手改 `.output/`、`.nuxt/`、`node_modules/.cache/`。
- 不要在未确认的情况下提交 commit 或推送远程。
