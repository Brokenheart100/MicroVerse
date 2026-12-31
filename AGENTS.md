# AGENTS.md

面向在本仓库工作的编码代理。先读这份文件，再读 `README.md` 和 `package.json`。

## 项目是什么

**NEXUS · .NET 微服务架构图鉴**：一个用 Nuxt 4 构建的交互式架构展示站，用动画、运行时演示和 C# 代码切片，讲清楚 **整洁架构、DDD、CQRS、依赖倒置** 在 .NET 分布式系统中的落地方式。

- 业务背景是虚构电商 **Aurora Commerce**，7 个限界上下文。
- 内容全部是教学性质的展示，不包含可编译运行的 .NET 解决方案。
- 视觉方向：默认 obsidian 暗色 + ion 紫 / aqua 青极光；可切换「暖纸浅色」主题，两套主题都要保持大字号、玻璃面板、细网格与克制动效。
- 双语：中文默认 `/`、英文 `/en/*`；页面正文、数据与共享 chrome 全部有英文版本。
- 文案以中文为主，技术名词保留英文（Aggregate、Outbox、Wolverine 等）。

## 技术栈

| 层 | 选择 |
| --- | --- |
| 框架 | Nuxt 4.6（`app/` 目录结构）、Vue 3.5、Vue Router 5 |
| 样式 | Tailwind CSS v4 + Nuxt UI v4（`@nuxt/ui` 模块；`@theme` token，无 `tailwind.config`） |
| 组件 | Nuxt UI（`UApp` / `UButton` / `UBadge` / `UCard` / `UTabs` / `USelect` / `USlideover` / `UTooltip` / `UAlert` 等） |
| 动效 | motion-v 2.x（`motion-v/nuxt` 模块；Nuxt UI 也依赖 motion-v） |
| 图标 | 统一用 Nuxt UI 图标 `<UIcon name="i-lucide-*" />`（`@iconify-json/lucide`，本地打包）；不再直接依赖 `lucide-vue-next` |
| 图像 | `@nuxt/image`（IPX；`nuxt generate` 自动切 `ipxStatic`） |
| 国际化 | `@nuxtjs/i18n`（`zh-CN` 默认 `/`、`en` 在 `/en/*`，`prefix_except_default`；`i18n/locales/*.json` 管共享 chrome 文案，页面正文走 `useContent()`） |
| 主题 | `@nuxtjs/color-mode`（显式模块；默认 `dark`，Header 可切 `light` 并持久化；代码/终端以嵌套 `.dark` 保持深色岛） |
| 质量 | `@nuxt/eslint`（flat config）、`@nuxt/test-utils` + Vitest + Playwright（仅 Chrome）、`@nuxt/hints`（DevTools Hints） |
| 代码高亮 | 自研 tokenizer：`app/utils/highlight.ts` |
| 工具链 | Node 24、pnpm 12.16.1、TypeScript 5.9、vue-tsc |
| 部署 | Nitro `node-server` / 静态 `generate` + GitHub Pages |

## 常用命令

```bash
pnpm install               # 安装依赖；pnpm-workspace.yaml 已允许 esbuild 构建
pnpm dev                   # 开发服务器，默认 3000；被占用时 --port 4310
pnpm typecheck             # nuxt typecheck，必须为 0
pnpm lint                  # ESLint flat config（@nuxt/eslint 生成）
pnpm lint:fix              # 自动修复可修复的 lint 问题
pnpm test                  # Vitest：tests/unit + tests/e2e（Chrome）
pnpm test:unit             # 仅单测：tokenizer / 数据一致性 / 结构树与层 / i18n keys / 双语覆盖 / C# 一致性 / SOLID / Tailwind 样式守卫
pnpm test:e2e              # 仅 e2e：@nuxt/test-utils + 本机 Chrome
pnpm build                 # SSR 生产构建，产物在 .output/
pnpm generate              # 纯静态生成，产物在 .output/public
pnpm preview               # 本地预览生产构建
```

> 浏览器验证只用本机 **Google Chrome**（Playwright `channel: 'chrome'`）；不要用 Edge（`channel: 'msedge'`）。

> 端口 3000 在这台机器上可能被其他项目占用。开发优先用 `pnpm dev --port 4310`。

## 目录职责

```text
app/
├─ app.vue                 # UApp（toast / tooltip / overlay 上下文）+ NuxtRouteAnnouncer + NuxtLayout + NuxtPage
├─ app.config.ts           # Nuxt UI 运行时主题：语义色映射、Button / Badge / Card 全局样式
├─ layouts/default.vue     # 背景、光标光晕、滚动进度、Header、Footer、skip-link
├─ error.vue               # 独立 404 / 500 页面（不在 layout 内，同样用 UApp 包裹）
├─ pages/                  # 10 个薄页面（只做编排，< ~90 行）
├─ components/             # 共享壳层（App*/PageHeader/SectionHeading/ChapterNav/CodeBlock）+ 各页面 section 组件
│  ├─ Home*.vue / Architecture*.vue / Ddd*.vue / Cqrs*.vue / Distributed*.vue / Stack*.vue / Code*.vue / Testing*.vue / Solid*.vue / Roadmap*.vue
│  └─ LayerRings / ContextMap / OrderLifecycle / HeroLayers / PipelinePlayer / SagaPlayer / TestingWorkflow / ServiceTopology / TraceWaterfall
├─ composables/useSiteNav.ts # i18n 化的章节导航（按 locale 生成本地化链接）
├─ composables/useContent.ts # tr() 本地文案 / localize() 数据深翻译
├─ i18n/content/en/*.ts     # 英文扁平词典（data-* 数据；ui-* 组件本地文案）
├─ data/                   # 内容即数据；长数据按领域拆到 data/<domain>/ + 同名 barrel .ts
│  ├─ layerColors.ts        # 各层颜色的唯一来源（architecture / code / blueprint 共用）
│  ├─ architecture-structure.ts # 详细 Clean Architecture 文件蓝图（91 节点，Ordering 样板）
│  ├─ testing.ts + testing/ # 测试章节：反馈环 / 四层矩阵 / 五道门场景 / 解剖 / 样例引用 / CI / 反模式
│  ├─ solid.ts + solid/     # SOLID 章节：五原则 / 变化场景 / 纪律边界 / 反模式
│  ├─ roadmap.ts + roadmap/ # 学习路线章节：8 阶段 / 21 主题 / 8 站内桥梁 / 4 使用原则 / 来源许可
│  └─ code/files/*.ts      # 20 个 C# 规范源文件（含 5 个测试文件），一文件一模块（章节样例从这里引用/切片）
├─ utils/highlight.ts      # C# tokenizer；sampleTabs.ts 共享样例 Tab 配置；color.ts withAlpha()
└─ assets/css/main.css     # 亮/暗 token（@theme / :root / .dark / --nx-* / --ui-*）、5 个 keyframes、base、4 个 @utility
i18n/locales/zh-CN.json    # 中文共享 chrome 文案（导航/Header/Footer/复制/Toast/404/主题/语言）
i18n/locales/en.json       # 英文共享 chrome 文案（与 zh-CN 同 shape）
public/favicon.ico               # 16 / 32 / 48 多尺寸 ICO 回退
public/favicon.svg               # 自适应深浅色主图标（prefers-color-scheme）
public/favicon-light.svg         # 浅色模式显式回退图标
public/apple-touch-icon.png      # iOS / iPad 主屏幕图标（180×180）
public/icons/nexus-mark.svg      # NEXUS 品牌矢量标志源（64×64）
public/icons/icon-192.png        # PWA 标准图标（192×192）
public/icons/icon-512.png        # PWA 标准图标（512×512）
public/icons/icon-maskable-512.png # PWA maskable 安全区图标（512×512）
public/site.webmanifest          # Web App Manifest（名称、主题色、图标清单）
public/images/clean-architecture-blueprint.svg  # ArchitectureStructure 的 NuxtImg 蓝图
docs/assets/               # README 配图：hero.webp、shot-*.webp（九章截图）、demo-*.gif（交互演示）；均由本站页面在 Chrome 中录制，不参与 Nuxt 构建
tests/unit/                # Vitest 单测（node 环境；含 testing.spec.ts 守卫测试流程数据）
tests/e2e/site.spec.ts     # @nuxt/test-utils e2e（Chrome）
eslint.config.mjs          # withNuxt(.nuxt/eslint.config.mjs)
vitest.config.ts           # Vitest defineConfig（node 环境；e2e 用 @nuxt/test-utils/e2e）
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
| `/code` | `app/pages/code.vue` | 20 个 C# 文件的浏览器、按层筛选、阅读路径 |
| `/testing` | `app/pages/testing.vue` | C# 标准测试流程：反馈环、四层测试、五道门交互播放器、AAA 解剖、5 段测试源码、CI 门禁、反模式 |
| `/solid` | `app/pages/solid.vue` | SOLID 原则：五原则探索器、四类变化场景、SOLID/CA/DDD 边界、反模式 |
| `/roadmap` | `app/pages/roadmap.vue` | 学习路线：8 阶段探索器、21 个 ASP.NET Core 主题（核心/选学）、8 座站内桥梁、4 条使用原则、来源与许可 |

新增章节时必须同步：

1. 新建 `app/pages/<name>.vue`；
2. 在 `app/data/nav.ts` 的 `siteNav` 中加入 `{ key, to, index }`，并在 `i18n/locales/zh-CN.json` **与 `en.json`** 的 `nav.<key>` 中补齐 `label` / `en`（Header、Footer、`ChapterNav`、404 页都依赖它）；
3. 页面使用 `PageHeader`，底部放 `<ChapterNav current="/<name>" />`；
4. 更新 `README.md` 的路由表；
5. 检查上一章的 `ChapterNav` 是否自动指向新章节（由 `siteNav` 顺序决定）。

## 动效约定

- 优先使用 motion-v 的 `<Motion>` 做进入、滚动揭示、布局过渡与 hover；环境循环动画（极光、虚线流动）用 CSS keyframes，成本更低；技术跑马灯用 Nuxt UI 的 `UMarquee`（自带 marquee keyframes，不要自绘）。
- **滚动触发必须用 `:in-view-options`，不是 `:viewport`。** motion-v 2.11 读取的是 `options.inViewOptions`，写错会导致内容永久 `opacity: 0`。
- 所有动效都要尊重 `useReducedMotion()`；`RevealOnScroll` 已经封装了标准行为，新页面优先复用它。
- `layout-id` 用于共享布局动画（导航 pill、文件选中态、LayerRings 指示条等）；代码样例 Tab 由 `UTabs` 管理指示器，同一时刻只保留一个激活元素。
- **不写 scoped CSS / 内联动画时长**：Enter/Leave/Move 过渡用 `<Transition>` / `<TransitionGroup>` 的 Tailwind 类 props；旋转、ping、pulse 直接用内置 `animate-spin`（配 `[animation-duration:26s]` 等任意属性）、`animate-ping`、`animate-pulse`；只有内置动画表达不了的 5 个动效才在 `main.css` 的 `@theme` 定义 `--animate-drift/dash-flow/edge-dash/rail-run/error-rise` 与对应 `@keyframes`（marquee 已改由 `UMarquee` 提供）。模板统一写 `animate-*` + `motion-reduce:animate-none`；`tests/unit/styling.spec.ts` 会拦截未使用或未定义的动画。
- 页面切换的过渡类在 `nuxt.config.ts` 的 `app.pageTransition` 中用 Tailwind 工具类声明（`main.css` 的 `@source '../../../nuxt.config.ts'` 负责扫描）。
- 不要在 `onMounted` 里硬编码滚动监听；已有的 `useScroll`、`useSpring`、`useInView` 足够。
- 交互演示要有空闲态、运行态、完成/失败态，并在卸载时清理 timer / observer。

## 设计与样式

- 组件基线是 **Nuxt UI v4**（`@nuxt/ui`，Tailwind CSS v4 + Reka UI + tailwind-variants）。按钮、徽章、卡片、Tab、下拉选择、遮罩层、提示、Toast、Alert 优先复用 `U*` 组件，不要退回手写 `<button>` 或自制下拉。
- 颜色、字体统一走 token：`void/ink/panel/line/mist/faint/ion/ion-soft/aqua/lime/amber/rose/on-accent`（`elevated`、`rounded-4xl`、`shadow-glow` 已删除，不要恢复未使用 token）；圆角、阴影直接用 Tailwind 内置刻度或任意值工具类。Nuxt UI 语义色在 `app/app.config.ts` 映射（`primary: ion`、`secondary/info: cyan`、`success: lime`、`warning: amber`、`error: rose`、`neutral: slate`）。**两套主题**：`@theme`/`:root` 为暖纸浅色默认值，`.dark` 覆盖为 obsidian 与亮强调色（`--ui-*` 同时在 `:root` 与 `.dark` 定义）；`main.css` 还定义数据色 `--nx-violet/ion/cyan/lime/amber/rose/blue/lavender/fuchsia/yellow/slate`（浅深各一套）。**`--color-white` 是主题翻转别名**：深色 `#fff`、浅色 `#111827`，因此 `text-white/xx`、`border-white/xx`、`bg-white/xx`、`from-white` 自动适配；固定彩色实底（`bg-ion`、`bg-rose`、`bg-lime` 等）上的真白字必须用 `text-on-accent`。不要给普通卡片写死 `bg-[#...]`；确需深色岛时给容器加嵌套 `dark` class（参考 `CodeBlock.vue` / `TestingWorkflow` 终端）。
- **Tailwind 优先，SFC 零 `<style>`**：样式全部用工具类写进模板/组件；`app/assets/css/main.css` 控制在约 206 行（预算 ≤230 行），只保留 `@import`、`ion-*` 色阶、`@theme`、5 个自绘 `@keyframes`、亮/暗 `--ui-*` 与语义/数据 token、精简 base 层与 4 个 Tailwind `@utility`：`shell`（1240px 容器）、`section-pad`（`py-20 sm:py-24`）、`kicker`、`link-underline`（用 `after:*` 工具类 `@apply` 实现）。新增样式先写模板工具类；不要把组件选择器、动画时长或新 keyframes 堆进 main.css。
- 旧组件类已全部删除，不要再使用：`panel`、`panel-hover`、`glass`、`chip`、`text-gradient(-soft)`、`grid-fade`、`dot-grid`、`hairline-x`、`code-window`、`scroll-thin`、`noscroll`、`bg-radial-ion`、`mask-fade-x/y`、`perspective-1200`、`preserve-3d`、`text-balance`、`.tok-*`。
- 对应替换：普通卡片/容器 → `UCard`；复杂可视化容器 → 内联玻璃工具类（见下）；标签 → `UBadge`；渐变文字 → `bg-[linear-gradient(...)] bg-clip-text text-transparent`；细分割线 → `h-px bg-gradient-to-r from-transparent via-white/15 to-transparent`；全局滚动条已在 base 层用标准 `scrollbar-width: thin` + `scrollbar-color` 设置，不要再写 `::-webkit-scrollbar` 伪元素；代码语法色在 `CodeBlock.vue` 的 `tokenClasses` 映射里。
- 静态样式禁止写进内联 `style`；只有数据驱动的颜色/进度用动态 `:style`。数据色全部是 CSS 变量（`var(--nx-*)`），透明色必须用 `withAlpha(color, percent)`（`app/utils/color.ts`，自动导入），**禁止**拼接 `${color}33` 这类十六进制 alpha；SVG 的 `fill/stroke/stop-color` 同样用 `var(--color-*)` / `var(--nx-*)` / `color-mix(in srgb, var(--color-white) X%, transparent)`，不要写死暗色十六进制（代码窗内语法色除外）。
- 不要引入第二个 UI 组件库、CSS 框架或图标集；所有图标统一用 Nuxt UI 的 `<UIcon name="i-lucide-*" />` / `icon` / `leading-icon` / `trailing-icon`（`@iconify-json/lucide` 已本地安装），不要再引入 `lucide-vue-next` 或其他图标组件库；新增 `i-lucide-*` 名称前先确认已安装的 iconify 集合里存在。
- 中文不加载 webfont；`ui.fonts: false` 关闭 `@nuxt/fonts`，字体由 `@fontsource-variable/*` 自托管。标题 Space Grotesk、正文 Inter、代码 JetBrains Mono，中文回退 PingFang / 微软雅黑。
- 双主题：默认 `colorMode.preference = 'dark'`；Header 的 `AppColorModeToggle` 切换 `light` / `dark` 并持久化到 `nexus-color-mode`。浅色为暖纸底（`#f6f4ee`）+ 墨色字 + 加深强调色；不要删除切换器、不要把 `--color-white` 写死为白色，也不要新增未考虑浅色的写死深色/白色值。新增组件必须同时在明暗两种主题下核对可读性（含输入/选中/hover/聚焦/禁用态）。
- 响应式断点遵循 Tailwind 默认值；代码浏览器在 `md` 以下使用 `USelect`，不要只做桌面布局。
- 新组件命名用 PascalCase，文件名与组件名一致。
- **图标资源**：站内 UI 图标统一用 Nuxt UI `<UIcon name="i-lucide-*" />`（`@iconify-json/lucide` 本地打包，约 45 个图标 ≈ 11 KB），不要引入第二个图标集或用自绘 SVG 替代已有控件；品牌静态图标源在 `public/icons/nexus-mark.svg`（64×64），浏览器与系统图标在 `public/favicon.svg`（含 `@media (prefers-color-scheme: light)` 自适应）、`public/favicon-light.svg`、`public/favicon.ico`（16 / 32 / 48）、`public/apple-touch-icon.png`（180×180）、`public/icons/icon-{192,512}.png`、`public/icons/icon-maskable-512.png`，清单见 `public/site.webmanifest`。`nuxt.config.ts` 的所有图标 href 必须带 `${baseURL}` 前缀以支持 Pages 子路径；页内 `AppLogo.vue` 使用 `var(--color-ink)` / `var(--color-ion)` / `var(--color-aqua)` 等主题 token，不要写死品牌色十六进制。新增或调整图标后运行 `pnpm test:unit`（`tests/unit/icons.spec.ts` 守卫 SVG 根元素、ICO 多尺寸、PNG 尺寸、manifest 与 head 引用）。

## Nuxt UI 约定

- **`UApp` 是硬性要求**：`app/app.vue` 与 `app/error.vue` 都用 `<UApp>` 包裹；它提供 Toast（`useToast()`）、Tooltip、Slideover 等全局上下文，后续重构根布局不要移除。
- 主题分两层：`app/app.config.ts` 负责语义色别名与组件级默认样式（`ui.button` / `ui.badge` / `ui.card`；`panelRoot` 用 `from-white/[0.045]` 与 `var(--nx-card-shadow)` 随主题翻转）；`app/assets/css/main.css` 负责自绘 `ion-*` 色阶、`@theme` 字体/浅色默认 token、`:root` 浅色 `--ui-*` / `--nx-*`、`.dark` 深色覆盖、5 个自绘动画与 4 个 `@utility`。
- **`UCard` 已是玻璃面板**：全局 `ui.card` 把玻璃容器的圆角、边框、模糊、渐变与阴影写进 root，默认 `body` 内边距 `p-5 sm:p-6`。使用 `UCard` 时不要再叠加 `panel` / `panel-hover`（这些旧类已删除）；需要 hover 抬升时写 `transition-all hover:-translate-y-1 hover:border-ion/40` 等工具类。通过 `:ui="{ body: '...' }` 改内边距时要同时覆盖 `sm:`（如 `p-4 sm:p-4`），因为 Tailwind 合并不会用无断点的 `p-4` 移除默认的 `sm:p-6`。需要 `ref` 或特殊绝对定位的复杂可视化容器，直接内联玻璃工具类：`relative overflow-hidden rounded-[1.25rem] border border-white/[0.08] bg-ink/72 bg-[linear-gradient(180deg,rgba(255,255,255,0.045),rgba(255,255,255,0.012))] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_24px_60px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl`。
- **`UButton` 默认是胶囊**（全局 `rounded-full`）。内部链接用 `to`（渲染为 `NuxtLink`），不要再用 `NuxtLink` 包 `UButton`；只显示图标时必须带 `aria-label`；图标名用 `i-lucide-*` 并传给 `icon` / `leading-icon` / `trailing-icon`。
- **`UBadge` 默认是 `neutral` + `subtle` + `sm`**、圆角胶囊、等宽大写字。Tone 用语义色（`primary/secondary/success/info/warning/error`）或自定义类，不要新增手写标签。
- 代码样例 / 长 Tab 用 `UTabs`：`variant="link"` + `:content="false"`，内容区放 `CodeBlock`；视觉参数用 `:ui` 覆盖，不要改生成文件。
- **Nuxt UI 已有的控件不要手写**：技术跑马灯用 `UMarquee`（`repeat` / `pause-on-hover` / `overlay`，`--gap` / `--duration` 作为任意属性传入）；筛选 pill 组、Saga 失效模式、测试流程回归场景用 `UToggleGroup`（Reka 提供 roving focus 与 `aria-pressed`；注意单选组再次点击已选项会发出 `undefined`，需要保留当前选中并只做重置）；文件蓝图树用 `UTree`（扁平展开 + 自定义 item 插槽，方向键/选中由 Reka 提供）。不要退回手写 marquee keyframes、手接 `UButton` 单选组或 `role="treeitem"` 按钮列表。
- 移动端导航用 `USlideover`（`v-model:open`，内容放 `#body` 插槽）；原生 `<select>` 换成 `USelect`；图标按钮提示用 `UTooltip`；告警 / 反模式提示用 `UAlert`。
- 主题默认值在 `.nuxt/ui/<component>.ts` 查看（`pnpm exec nuxt prepare` 生成，禁止手改）。改 `app.config.ts` 后 dev 会自动重载；若类名未更新，重跑 `pnpm exec nuxt prepare`。
- 可视化图形本体仍保留自绘 SVG（`LayerRings`、`ContextMap`、`ServiceTopology`、`TraceWaterfall`、`OrderLifecycle`），但其中可点击控件、状态标签尽量用 `UButton` / `UBadge` 包裹。`CodeBlock` 继续使用 `utils/highlight.ts`，不要换 Shiki / highlight.js / Prism。
- `CodeBlock` 根元素带 `data-code-window` 供测试定位；语法色由 `tokenClasses` 的 Tailwind 映射输出，不再有 `.tok-*` CSS。

## 模块约定

- **`@nuxt/hints`**：仅开发期使用，`hints.devtools: true` 在 Nuxt DevTools 中提供 Web Vitals、hydration mismatch、HTML validate 与 lazy-load 提示（`/__nuxt-hints`）；不要把它当作生产功能或测试依赖。
- **`@nuxt/image`**：`image.quality = 82`；dev/SSR 默认 IPX，`nuxt generate` 自动切 `ipxStatic`，静态产物在 `.output/public/_ipx`。新增图片用 `<NuxtImg>` / `<NuxtPicture>`，资源放 `public/images/`。架构蓝图 `public/images/clean-architecture-blueprint.svg` 在 `ArchitectureStructure.vue` 中通过 `NuxtImg` 输出（`width=1200 height=520`）；自绘交互 SVG（LayerRings 等）保持内联 `<svg>`，不要套 `NuxtImg`。
- **`@nuxtjs/i18n`**：`zh-CN`（默认，无前缀 `/`）+ `en`（`/en/*`），`strategy: 'prefix_except_default'`、`detectBrowserLanguage: false`。locale 文件 `i18n/locales/{zh-CN,en}.json` 承载共享 chrome 文案（导航、Header/Footer、章节导航、复制/Toast/404/主题/语言）；`siteNav` 只保存 `key/to/index`，`label/en` 的唯一来源是 locale 文件，`useSiteNav()` 负责合并并用 `useLocalePath()` 生成本地化链接；`ChapterNav` 用 `localePath(props.current)` 匹配。页面正文与数据：组件本地文案用 `useContent().tr('中文原文')`，数据用 `const data = localize(rawData)`；中文是源 key，英文词典在 `app/i18n/content/en/`（`data-*.ts` 按数据 owner 拆分：`data-architecture` / `data-architecture-structure` / `data-home` 等；`ui-*.ts` 组件本地文案；`index.ts` 合并；`Record<string,string>`，key 必须与中文源文逐字一致）。`app.vue` 以 `locale` 为 key 重挂载，因此 setup 顶层 `const x = localize(rawX)` 即可。所有内部链接用 `localePath('/...')`（`to`、`redirect`、`clearError` 都要），不要硬编码 `/code`、`/architecture` 等；`AppLanguageSwitch` 用 `router.push` 手动拼同级 URL（`/en` 前缀增删，保留 query/hash），不要改回 NuxtLink `to`（i18n 会按当前 locale 自动加前缀，EN→中文 会停留在 `/en/*`）；`app.vue` / `error.vue` 设置 `<html lang>`。新增可见中文必须同步词典；`tests/unit/i18n-ui.spec.ts` 禁止组件/页面在 `tr()` 之外出现中文，`tests/unit/content-i18n.spec.ts` 校验 `app/data` 非代码中文全部被 `data-*.ts` 覆盖。C# 代码字段（`code` / 代码窗内容）保持规范源中文注释，不参与翻译。
- **`@nuxtjs/color-mode`**：显式注册的模块（@nuxt/ui 的 `moduleDependencies` 会复用同一实例）；`colorMode` 默认 `dark`、`fallback: 'dark'`、`classSuffix: ''`、`storageKey: 'nexus-color-mode'`；`html.dark` / 无 `.dark` 分别驱动深/浅主题。`AppColorModeToggle` 用 `useColorMode()` 切换 `preference`。不要移除切换器，也不要在 `nuxt.config.ts` 的 `htmlAttrs` 里写死 `class: 'dark'` 或 `lang`（语言由 `app.vue`/`error.vue` 的 `useHead` 设置）。
- **`@nuxt/eslint`**：flat config 生成到 `.nuxt/eslint.config.mjs`，根 `eslint.config.mjs` 只做 `withNuxt(...)` 包装并忽略产物目录；规则在根配置或 `nuxt.config.ts` 的 `eslint.config` 调整，不要手改 `.nuxt`。提交前运行 `pnpm lint`。
- **`@nuxt/test-utils` + Vitest**：`vitest.config.ts` 是普通 `defineConfig`（`environment: 'node'`；不要用 `defineVitestConfig`，它只用于 Nuxt 客户端组件环境，e2e 会告警）；`tests/unit/*.spec.ts` 为 Node 单测（tokenizer、内容数值、文件蓝图/层同步、i18n keys、UI/数据双语覆盖、C# 规范源拆分自 `canonical-csharp` / `canonical-test-sources` / `sample-reuse` + `helpers/csharp-source.ts`、测试流程数据（`testing.spec.ts`，不再重复规范源卫生检查）、SOLID 数据、学习路线数据（`roadmap.spec.ts`：8 阶段 / 21 主题顺序 / 站内桥梁路由 / 来源许可）、品牌图标资源（`icons.spec.ts`：SVG/ICO/PNG 尺寸、manifest 与 head 引用）、Tailwind 样式守卫：零 SFC `<style>`、main.css ≤230 行、无死动画、亮暗 token 契约）；`tests/e2e/site.spec.ts` 使用 `@nuxt/test-utils/e2e` 的 `setup({ build: true, browser: true, browserOptions: { type: 'chromium', launch: { channel: 'chrome', headless: true } } })`。**浏览器测试只用本机 Google Chrome（`channel: 'chrome'`），不要使用 Edge / `msedge`**；e2e 覆盖中文 10 条路由 + 英文 `/en/*` 路由、文件蓝图、CQRS Tab、复制 Toast、技术栈筛选、`/testing` 五道门、`/solid` 五原则交互、`/roadmap` 阶段切换与桥梁跳转、主题切换与持久化、语言切换与回切、390px 移动端 Slideover + USelect。
- **详细文件结构**：`app/data/architecture-structure.ts`（91 个节点，Ordering 样板）驱动 `ArchitectureStructure.vue` 的 `UTree` 交互树 + 右侧节点详情；该组件位于 `/architecture` 的 `01.4` 小节（Solution 之后、ADR 之前）；`01.3` 的项目总览 `solutionTree` 由同一份蓝图派生（名称/深度/备注同源），不要另维护一份项目清单。树中每个文件路径必须与 `app/data/code/files/*.ts` 的 `path` 一致，并有单测守护；改路径时同步三处：`data/code/files/*`、`data/architecture-structure.ts`、`data/architecture/{layers,solution,samples}.ts`。

## 拆分约定

- **页面只做编排（约 < 90 行）**：`index.vue` → `Home*`；`architecture.vue` → `Architecture*`；`ddd.vue` → `Ddd*`；`cqrs.vue` → `Cqrs*`；`distributed.vue` → `Distributed*`；`stack.vue` → `Stack*`；`code.vue` → `CodeReadingPath` + `CodeFileBrowser`；`testing.vue` → `TestingStrategy` + `TestingWorkflow` + `TestingAnatomy` + `TestingSamples` + `TestingCi` + `TestingPitfalls`。页面状态（active tab、选中文件、timer）留在对应 section 组件内。
- **Section 组件**：扁平放在 `app/components/`，PascalCase 文件名 = 组件名（如 `CqrsSamples.vue`、`StackCatalog.vue`）；由父页面通过模板标签自动导入。重复的样例 Tab 视觉配置在 `app/utils/sampleTabs.ts`。
- **数据模块**：长数据按领域拆到 `app/data/<domain>/`，原 `app/data/<domain>.ts` 只保留 `export * from './<domain>/index'`（显式 index 路径），保持 `~/data/<domain>` 导入不变。每个模块约 100–250 行；C# 规范源一文件一模块放 `app/data/code/files/*.ts`；`app/data/ddd/samples/*`、`app/data/cqrs/samples/*`、`app/data/testing/samples.ts` 只做规范源引用或极薄的切片/元数据包装，不要复制实现；`app/data/solid/*` 为 SOLID 章节独立数据（五原则、链、场景、边界、反模式），代码片段注释用英文。新增导出先加到子模块，并确保 barrel 重导出。新增数据中文必须同步在 `app/i18n/content/en/data-<domain>.ts` 补英文 key。
- **规模目标**：任何手写源文件 ≤ ~300 行；超出时按“页面 section / 数据领域 / 单一样例”拆，不要把大段模板或数据塞回页面。共享壳层（Header/Footer/PageHeader/SectionHeading/ChapterNav/CodeBlock 等）保持集中，不为单页复制。

## C# / 架构内容规则

这些是站点的“事实层”，改动时必须让所有页面保持一致：

- **测试章节（`/testing`）的规范测试源**：`OrderTests.cs`、`PlaceOrderHandlerTests.cs`、`DependencyTests.cs`、`PostgresFixture.cs`、`PlaceOrderEndpointTests.cs` 都在 `app/data/code/files/*.ts`（`/code` 的 tests 分组）。`/testing` 的样例 Tab 逐字引用这些文件，`shippedCancelTestSnippet` 由 `OrderTests.cs` 规范源切片；只有 CI YAML、分层/场景/反模式文案独立放在 `app/data/testing/*`，不要复制 C# 实现。
- **测试写法约定**：xUnit v3（`TestContext.Current.CancellationToken`、`IAsyncLifetime` 返回 `ValueTask`）+ Shouldly（`.ShouldBe` / `.ShouldBeTrue`）；领域/应用测试不启动容器，只在端口边界用 fake；集成测试用 `WebApplicationFactory<Program>` + Testcontainers（`PostgreSqlBuilder("postgres:17-alpine")`、`RabbitMqBuilder("rabbitmq:4-alpine")`）连接真实 PostgreSQL / RabbitMQ，只替换外部 Catalog 端口与认证。`Program.cs` 末尾必须保留 `public partial class Program { }` 供 `WebApplicationFactory<Program>` 访问入口。
- **测试故事线与数据**：`app/data/testing/workflow.ts` 的四类回归（`invariant → domain`、`handler → application`、`boundary → architecture`、`transaction → integration`）必须与规范源里的真实测试名/断言对应；`testLayers` 的 4 个 project 名称与 `architecture-structure.ts` 的 4 个 test 项目、`testingSamples`、`workflowStages` 必须同步；改动测试样例名或错误语义时运行 `pnpm test:unit`（`testing.spec.ts` + `canonical-test-sources.spec.ts` 会报错）。

- **Wolverine 是进程内命令/查询总线**：`IMessageBus.InvokeAsync`、静态 `Handle` 约定、`Before/After/Finally` 中间件；Handler 不实现 `ICommandHandler`，也不注册管道。
- **MassTransit 只负责跨服务集成事件**（RabbitMQ、Outbox dispatcher）；不要把两者混成同一个总线。
- **Domain 零基础设施依赖**；Application 只依赖 Domain 与端口；Infrastructure 实现端口；Presentation 只依赖 Application。架构测试禁止 Domain 引用 EF Core / ASP.NET Core / Wolverine / MassTransit。
- 事务边界保留 `IUnitOfWork` 端口，不把 EF Core 的 `DbContext` 泄露进 Application；`UnitOfWorkMiddleware` 只包裹 `ICommand`。
- 代码样例是“教学切片”，不是完整可编译工程；但类型、方法名、调用链必须前后一致。
- **C# 单一来源**：`app/data/code/files/*.ts` 是唯一规范源码；DDD 聚合、DIP 端口、CQRS 命令/校验/查询、首页 Confirm 片段必须 import 规范源、从规范源切片（如 `orderConfirmSnippet` / `placeOrderEndpointExcerpt`）或由测试证明逐行来自规范源，**不要复制第二份 C# 字符串**。只有 `/code` 不收录的内容（投影器、Aspire/弹性等）才独立保存。修改规范源后运行 `pnpm test:unit`，`tests/unit/canonical-csharp.spec.ts`、`canonical-test-sources.spec.ts` 与 `sample-reuse.spec.ts` 会拦截旧词汇（`ISender` / `IMediator` / `sender.Send` 等）、`Pending` 状态和字段/API 漂移。
- **不要重新引入 MediatR**。新增文案也不要出现 `IMediator` / `IPipelineBehavior` 等旧概念。
- 聚合示例是 `Order`：`OrderId`、`OrderLine`、`Money`、`OrderConfirmed` 等领域事件，状态机为 Draft → Confirmed → Paid → Shipped → Completed；Draft / Confirmed / Paid 可取消（含 `StockRejected` / `RefundIssued` 分支）。

## 内容数值的一致性

这些数字在多处出现，增删内容后要全局搜索并同步：

| 数值 | 位置 |
| --- | --- |
| 7 个限界上下文 | `home.ts` heroStats、`ddd.ts` contexts、首页预览、README |
| 4 个依赖层级 | `architecture.ts` layers、首页 heroStats |
| 20 个 C# 文件（含 5 个测试文件） | `code.ts` sourceFiles、`code.vue` meta / description、`home.ts` heroStats、README / AGENTS |
| 4 个测试项目 / 4 层测试 | `architecture-structure.ts` test 节点、`testing/layers.ts` testLayers、`testingSamples` 前 3 项、README |
| 5 道流程门禁 | `testing/workflow.ts` workflowStages（4 层 + gate）、五道门播放器、README / AGENTS |
| 5 段规范测试源 | `code/files` tests 分组（OrderTests / PlaceOrderHandlerTests / DependencyTests / PostgresFixture / PlaceOrderEndpointTests）、`testingSamples`、`/testing` meta |
| 6 个测试反模式 | `testing/pitfalls.ts` testingPitfalls、`TestingPitfalls.vue`、README |
| 5 个 SOLID 原则 / 4 类变化 / 3 个边界 / 6 个反模式 | `app/data/solid/*`、`Solid*.vue`、`/solid` meta |
| 8 个阶段 / 21 个主题 / 8 座站内桥梁 / 4 条使用原则 | `app/data/roadmap/*`、`Roadmap*.vue`、`/roadmap` meta |
| 10 个中文路由 + `/en/*` 英文路由 | `siteNav`、`app/pages/*`、`AppLanguageSwitch`、静态 generate |
| 30 个技术选型 | `stack.ts` stackItems、`stack.vue` 文案 |
| 8 段 Wolverine 管道 | `cqrs.ts` pipelineStages、`PipelinePlayer.vue` |
| 5 步 Saga | `distributed.ts` sagaSteps、SagaPlayer 文案 |

如果新增/删除 `sourceFiles`、`stackItems`、`contexts`，至少运行一次 `grep` 确认没有残留的旧数字。

## 代码约定

- Nuxt 自动导入：`ref`、`computed`、`useSeoMeta` 等不需要手动 import；本地模块与类型显式 import。Nuxt UI 的 `U*` 组件与 `useToast()` 等 composable 也由模块自动导入，不要手动 import。`useI18n()`、`$t` 由 `@nuxtjs/i18n` 自动导入；`NuxtImg` 由 `@nuxt/image` 自动导入。
- 路径别名用 `~/`（指向 `app/`）。
- SFC 使用 `<script setup lang="ts">`；props 用 `withDefaults(defineProps<...>())`；双向选择用 `defineModel`。
- `tsconfig` 开启了 `strict` 与 `noUncheckedIndexedAccess`。数组索引可能为 `undefined`，用 `data[0]!` 或显式 fallback，不要用 `any` 绕过。
- `CodeBlock` 的 `maxHeight` 接受 `string | number`；传数字时会自动转 `px`。
- `AppLogo` 内部已经渲染 `<NuxtLink>`，不要再包一层链接，否则会产生嵌套 `<a>` 和 hydration mismatch；同理，`UButton` 传 `to` 时本身就渲染 `NuxtLink`，不要再包 `<NuxtLink>`。
- 组件卸载时清理 `setTimeout` / `setInterval` / IntersectionObserver。
- 不提交 `.output`、`.nuxt`、`.data`、`dist`、`node_modules`、`.playwright-cli`、`test-results`；这些已在 `.gitignore`。
- 测试中的浏览器只使用 Chrome（`channel: 'chrome'`）；不要写 Edge 分支或依赖系统 Edge。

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
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

`pnpm test` 会先用本机 Chrome 构建并跑 e2e；若只想快速检查，可先 `pnpm test:unit` 再 `pnpm test:e2e`。

涉及路由、静态资源、链接或部署配置时，再执行：

```bash
MSYS2_ENV_CONV_EXCL=NUXT_APP_BASE_URL \
NUXT_APP_BASE_URL=/dotnet-microservices-showcase pnpm generate
```

并在浏览器里检查：

- 10 条中文路由（`/`、`/architecture`、`/ddd`、`/cqrs`、`/distributed`、`/stack`、`/code`、`/testing`、`/solid`、`/roadmap`）+ 对应 `/en/*` 英文路由 + 未知路由 404 都能打开；
- 控制台没有非预期报错；
- 滚动后 reveal 区块可见（不是一片空白）；
- 移动端 390px 下没有横向溢出，Header 菜单能打开 `USlideover` 并正常关闭；
- 页面标题为 `... · NEXUS`，且不重复 NEXUS；
- Nuxt UI 交互抽查：/code 复制代码弹出 Toast、移动端 `USelect` 切换文件、/cqrs 与 /distributed 的 `UTabs` 切换样例、/stack 筛选按钮与 /code 筛选按钮状态同步；/testing 的五道门播放器可用 `UToggleGroup` 切换场景并运行（正常提交 → 全部通过 / 依赖越界 → 在架构测试被拦截、后续门禁 skipped），重放不会串台，样例 Tab 可切换 5 段规范源码，390px 下无横向溢出。
- `/testing` 的 C# 测试样例核对：领域/应用/架构/集成测试与夹具均来自 `/code` 规范源；`OrderTests.Cancel_after_shipped_is_rejected` 在注入领域回归时失败，`DependencyTests.Domain_must_not_reference_any_technology` 在注入依赖越界时失败；`PlaceOrderHandlerTests` 不引用 EF Core/HttpClient，`PlaceOrderEndpointTests` 用真实 PostgreSQL 断言 `ordering.orders` 与 `ordering.outbox_messages`；没有任何 `Thread.Sleep` / `Task.Delay` 同步或 `OrderStatus.Pending`。
- 主题/双语核对：Header 太阳/月亮按钮切到浅色后 `html.dark` 移除、`body` 背景为 `rgb(246, 244, 238)`、标题/卡片/终端/代码窗在浅色下可读、刷新后主题保持；语言按钮从中文页跳到 `/en/*` 且 `html.lang=en`、英文页除 `[data-code-window]` 外无可见中文、再切回 `/` 中文；`/en/architecture` 等直接访问 200 且 SSR 即英文。
- `/solid` 核对：五原则选择器（S/O/L/I/D）可点击/键盘切换、代码窗随原则更新；四类变化场景可切换；明暗主题下彩色字母/徽章/卡片可读；`/en/solid` 全英文（代码注释除外）。
- `/roadmap` 核对：8 个阶段按钮可点击/键盘切换，面板显示对应主题与核心/选学条目；8 座桥梁链接到 `/architecture` 等站内章节；来源区写明 MoienTajik 原仓库、2026 版与 CC BY-NC-SA 4.0；`/en/roadmap` 全英文（数据与 UI 均走词典）；390px 下无横向溢出。
- Nuxt 模块抽查：`/architecture` 的 `ArchitectureStructure` 蓝图 `NuxtImg` 成功加载（`naturalWidth > 0`）且树节点可点击切换详情；`html.lang=zh-CN`、`html.dark`；Header/Footer/404 文案来自 `i18n/locales/zh-CN.json`；`/__nuxt-hints` 在 dev 返回 200。
- 只用 Chrome 做浏览器验证；不要用 Edge。

## 不要做

- 不要引入 Shiki、highlight.js 或 Prism；现有 tokenizer 是刻意选择。
- 不要引入第二个 UI 组件库 / CSS 框架，也不要用自制下拉、手写 toast、marquee、toggle group 或树控件替代 Nuxt UI；需要改视觉时优先 `app.config.ts` / `:ui` / token。
- 不要在 SFC 里恢复 `<style>` / `<style scoped>` 或旧组件类（`panel`、`chip`、`code-window`、`scroll-thin`、`text-gradient` 等）；新样式只用 Tailwind 工具类、`@utility` 或 `@theme` 动画。
- 不要移除 `UApp`、把 `ui.fonts` 改回 `true`（会尝试在线拉字体），或移除 `@iconify-json/lucide`（Nuxt Icon 本地打包依赖它）。
- 不要退回单主题或单语言：保留 `AppColorModeToggle` / `AppLanguageSwitch`、`/en/*` 路由、`useContent` 词典与覆盖测试；不要写死 `bg-[#...]`/`rgba(255,255,255,...)` 暗色面或 `text-white` on 固定彩色实底（用 `text-on-accent`），不要拼接 `${color}33`（用 `withAlpha`）。
- 不要把可见中文裸写在组件/页面里（必须 `tr('...')` 并补 `ui-*.ts`），也不要只翻译零散页面；新增数据中文必须补 `data-*.ts`。
- 不要删除或绕过 `@nuxt/image`、`@nuxtjs/i18n`、`@nuxtjs/color-mode`、`@nuxt/hints`、`@nuxt/eslint`、`@nuxt/test-utils` 模块；调整它们只在 `nuxt.config.ts` / 对应配置文件里进行。
- 不要用 Edge 测试；统一 Chrome（`channel: 'chrome'`）。
- 不要用远程 CJK webfont。
- 不要把 MediatR 加回来，也不要把 MassTransit 与 Wolverine 的职责混写。
- 不要手改 `.output/`、`.nuxt/`、`.nuxt/eslint.config.mjs`、`.nuxt/ui/*` 生成主题或 `node_modules/.cache/`。
- 不要在未确认的情况下提交 commit 或推送远程；`.playwright-cli/` 等本地验证产物不要提交。
