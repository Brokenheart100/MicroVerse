<script setup lang="ts">
import { Motion } from 'motion-v'
import { ArrowRight, ArrowUpRight, Boxes, GitBranch, Layers, ArrowRightLeft, Check } from 'lucide-vue-next'
import { contextPreview, heroStats, homeQuote, pillars, requestSteps, techMarquee } from '~/data/home'

useSeoMeta({
  title: '.NET 微服务架构图鉴',
  description:
    '一个可交互的 .NET 分布式系统蓝图：整洁架构、领域驱动设计、CQRS 与依赖倒置，从依赖规则到真实 C# 代码。',
})

const icons = { layers: Layers, boxes: Boxes, split: GitBranch, invert: ArrowRightLeft }

const stepNotes: Record<string, string> = {
  http: '端点只做三件事：鉴权、模型绑定、把请求翻译成命令。它不包含业务判断。',
  command: '不可变 record，携带 CorrelationId 与幂等键，可被序列化、记录、重放。',
  handler: '用例负责编排：加载聚合、调用领域行为、提交工作单元。规则留在实体里。',
  aggregate: '所有状态变更必须穿过聚合方法，不变式在这里被强制，而不是在数据库里。',
  uow: '聚合、领域事件与 Outbox 记录在同一个事务中提交，要么全部成功，要么全部失败。',
  outbox: '提交成功即代表消息可靠。后台转发器负责投递，失败重试不会丢消息。',
  projection: '读侧幂等消费事件，写入查询优化的表。允许延迟，但延迟必须可观测。',
}

const activeStep = ref(0)
const stepsHovered = ref(false)
let stepTimer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  stepTimer = setInterval(() => {
    if (!stepsHovered.value) activeStep.value = (activeStep.value + 1) % requestSteps.length
  }, 2400)
})
onBeforeUnmount(() => stepTimer && clearInterval(stepTimer))

const orderSnippet = `public sealed class Order : AggregateRoot<OrderId>
{
    private readonly List<OrderLine> _lines = [];

    public OrderStatus Status { get; private set; } = OrderStatus.Draft;
    public Money Total => _lines.Sum(line => line.Subtotal);

    public Result Confirm(IClock clock)
    {
        if (_lines.Count == 0)
            return OrderErrors.Empty;

        if (Status is not OrderStatus.Draft)
            return OrderErrors.NotDraft;

        Status = OrderStatus.Confirmed;
        AddDomainEvent(new OrderConfirmed(Id, Total, clock.UtcNow));
        return Result.Success();
    }
}`
</script>

<template>
  <div>
    <!-- ───────────────────────── hero ───────────────────────── -->
    <section class="relative overflow-hidden pb-16 pt-32 sm:pb-24 sm:pt-40">
      <div
        class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(124,92,255,0.16),transparent_70%)]" />
      <div class="shell">
        <div class="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
          <div>
            <Motion :initial="{ opacity: 0, y: 14 }" :animate="{ opacity: 1, y: 0 }" :transition="{ duration: 0.6 }"
              class="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-2 pr-4 backdrop-blur">
              <span
                class="rounded-full bg-ion/15 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-ion-soft">v1.0</span>
              <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">Nexus · Architecture
                Atlas</span>
              <span class="relative flex h-1.5 w-1.5">
                <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-60" />
                <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" />
              </span>
            </Motion>

            <Motion :initial="{ opacity: 0, y: 22 }" :animate="{ opacity: 1, y: 0 }"
              :transition="{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }">
              <h1
                class="mt-7 font-display text-[clamp(2.9rem,6.2vw,4.85rem)] font-semibold leading-[0.94] tracking-[-0.045em]">
                <span class="block text-white/95">让架构</span>
                <span class="text-gradient block pb-1">可以被看见</span>
              </h1>
            </Motion>

            <Motion :initial="{ opacity: 0, y: 18 }" :animate="{ opacity: 1, y: 0 }"
              :transition="{ duration: 0.8, delay: 0.18 }">
              <p class="mt-6 max-w-xl text-[15px] leading-relaxed text-mist sm:text-base">
                一个可交互的 .NET 微服务蓝图。整洁架构划定依赖方向，DDD 划定边界，CQRS 分离读写，
                依赖倒置让核心与基础设施彻底解耦。
              </p>
              <p class="mt-3 max-w-xl text-[13.5px] leading-relaxed text-faint">
                Aurora Commerce · 7 个限界上下文 · 从 HTTP 端点一直读到 Outbox 表。
              </p>
            </Motion>

            <Motion :initial="{ opacity: 0, y: 18 }" :animate="{ opacity: 1, y: 0 }"
              :transition="{ duration: 0.8, delay: 0.28 }" class="mt-9 flex flex-wrap items-center gap-3">
              <NuxtLink to="/architecture"
                class="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-white px-6 py-3 text-[13.5px] font-medium text-void transition-transform duration-300 hover:-translate-y-0.5">
                <span
                  class="absolute inset-0 bg-gradient-to-r from-ion via-[#8b6bff] to-aqua opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <span class="relative z-10 transition-colors duration-300 group-hover:text-white">开始探索架构</span>
                <ArrowRight
                  class="relative z-10 h-4 w-4 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white" />
              </NuxtLink>
              <NuxtLink to="/code"
                class="group inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-6 py-3 text-[13.5px] text-white/75 backdrop-blur transition-colors duration-300 hover:border-white/25 hover:text-white">
                直接读 C# 代码
                <ArrowUpRight
                  class="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </NuxtLink>
            </Motion>

            <Motion :initial="{ opacity: 0 }" :animate="{ opacity: 1 }" :transition="{ duration: 1, delay: 0.5 }"
              class="mt-12 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/[0.08] pt-6 sm:grid-cols-4">
              <div v-for="stat in heroStats" :key="stat.label">
                <p class="font-display text-2xl font-semibold tracking-tight text-white sm:text-[28px]">{{ stat.value }}
                </p>
                <p class="mt-1 text-[11.5px] text-white/55">{{ stat.label }}</p>
                <p class="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-faint">{{ stat.note }}</p>
              </div>
            </Motion>
          </div>

          <Motion :initial="{ opacity: 0, scale: 0.94 }" :animate="{ opacity: 1, scale: 1 }"
            :transition="{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }" class="relative">
            <HeroLayers />
          </Motion>
        </div>
      </div>

      <div
        class="pointer-events-none absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
        <span class="font-mono text-[9px] uppercase tracking-[0.35em] text-white/25">scroll</span>
        <span class="h-8 w-px bg-gradient-to-b from-white/30 to-transparent" />
      </div>
    </section>

    <TechMarquee :items="techMarquee" />

    <!-- ───────────────────────── pillars ───────────────────────── -->
    <section class="section-pad">
      <div class="shell">
        <div class="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading index="01" kicker="Four pillars" title="四条规则，撑起整个系统"
            lead="它们不是四个章节，而是同一个决策的四个切面：把易变的挡在外面，把稳定的护在中间。" />
          <RevealOnScroll>
            <NuxtLink to="/architecture"
              class="link-underline hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/45 hover:text-white sm:inline-flex">
              依赖规则详解
              <ArrowRight class="h-3.5 w-3.5" />
            </NuxtLink>
          </RevealOnScroll>
        </div>

        <div class="mt-12 grid gap-4 md:grid-cols-2">
          <RevealOnScroll v-for="(pillar, i) in pillars" :key="pillar.title" :delay="i * 0.08">
            <NuxtLink :to="pillar.to" class="group panel panel-hover relative block h-full overflow-hidden p-6 sm:p-7">
              <div
                class="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-0 blur-[70px] transition-opacity duration-500 group-hover:opacity-40"
                :style="{ background: pillar.accent }" />
              <div class="flex items-start justify-between">
                <div class="flex items-center gap-3">
                  <span
                    class="flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-300"
                    :style="{ borderColor: `${pillar.accent}33`, background: `${pillar.accent}12`, color: pillar.accent }">
                    <component :is="icons[pillar.icon]" class="h-[18px] w-[18px]" />
                  </span>
                  <span class="font-mono text-[10px] tracking-[0.2em] text-faint">{{ pillar.index }}</span>
                </div>
                <ArrowUpRight
                  class="h-4 w-4 text-white/20 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white/70" />
              </div>

              <h3 class="mt-6 font-display text-xl font-medium tracking-tight text-white sm:text-[22px]">
                {{ pillar.title }}
                <span class="ml-2 font-mono text-[10px] font-normal uppercase tracking-[0.14em] text-white/25">{{
                  pillar.en }}</span>
              </h3>
              <p class="mt-2.5 max-w-md text-[13px] leading-relaxed text-mist">{{ pillar.lede }}</p>

              <ul class="mt-5 space-y-1.5">
                <li v-for="point in pillar.points" :key="point"
                  class="flex items-center gap-2 text-[12px] text-white/45">
                  <span class="h-[3px] w-[3px] rounded-full" :style="{ background: pillar.accent }" />
                  {{ point }}
                </li>
              </ul>

              <span
                class="absolute inset-x-0 bottom-0 h-px scale-x-0 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
            </NuxtLink>
          </RevealOnScroll>
        </div>
      </div>
    </section>

    <!-- ───────────────────────── request pipeline ───────────────────────── -->
    <section class="section-pad border-t border-white/[0.06]">
      <div class="shell">
        <div class="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div class="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading index="02" kicker="Anatomy of a request" title="一次下单，穿过七层"
              lead="从 HTTP 到投影表，追踪一个命令的完整旅程。每一层只知道自己该知道的事。" />
            <div class="mt-8 space-y-4">
              <div class="flex gap-3">
                <Check class="mt-0.5 h-4 w-4 shrink-0 text-lime/70" />
                <p class="text-[13px] leading-relaxed text-mist">
                  <span class="text-white/85">写路径</span> —— 端点 → 命令 → 处理器 → 聚合 → 工作单元，同步且事务化。
                </p>
              </div>
              <div class="flex gap-3">
                <Check class="mt-0.5 h-4 w-4 shrink-0 text-aqua/70" />
                <p class="text-[13px] leading-relaxed text-mist">
                  <span class="text-white/85">跨服务</span> —— 领域事件写入 Outbox，由转发器异步投递，绝不在事务里发消息。
                </p>
              </div>
              <div class="flex gap-3">
                <Check class="mt-0.5 h-4 w-4 shrink-0 text-ion-soft/70" />
                <p class="text-[13px] leading-relaxed text-mist">
                  <span class="text-white/85">读路径</span> —— 投影器幂等消费，维护查询表；查询不经过聚合。
                </p>
              </div>
            </div>
            <NuxtLink to="/cqrs"
              class="link-underline mt-8 inline-flex items-center gap-2 text-[12.5px] text-white/55 hover:text-white">
              查看完整 CQRS 流程
              <ArrowRight class="h-3.5 w-3.5" />
            </NuxtLink>
          </div>

          <div class="panel relative overflow-hidden p-5 sm:p-7" @pointerenter="stepsHovered = true"
            @pointerleave="stepsHovered = false">
            <div
              class="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_50%_at_80%_0%,rgba(34,211,238,0.08),transparent_70%)]" />
            <div class="relative">
              <div class="mb-5 flex items-center justify-between">
                <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-white/30">command trace</span>
                <span class="flex items-center gap-2 font-mono text-[10px] text-lime/80">
                  <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-lime" /> live
                </span>
              </div>

              <div class="relative">
                <div class="absolute bottom-4 left-[15px] top-4 w-px bg-white/[0.08]" />
                <div
                  class="absolute left-[15px] top-4 w-px bg-gradient-to-b from-lime/80 to-aqua/40 transition-all duration-500"
                  :style="{ height: `calc(${(activeStep / (requestSteps.length - 1)) * 100}% - 24px)` }" />
                <button v-for="(step, i) in requestSteps" :key="step.id" type="button"
                  class="group relative flex w-full items-center gap-4 rounded-xl px-1 py-3 text-left transition-colors duration-300"
                  @click="activeStep = i">
                  <span
                    class="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] transition-all duration-300"
                    :class="activeStep === i
                      ? 'border-lime/50 bg-lime/10 text-lime shadow-[0_0_20px_-4px_rgba(212,255,107,0.5)]'
                      : 'border-white/10 bg-[#0a0c14] text-white/35 group-hover:border-white/25'
                      ">
                    {{ String(i + 1).padStart(2, '0') }}
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="flex flex-wrap items-baseline gap-x-2.5">
                      <span class="font-mono text-[13px] text-white/85">{{ step.label }}</span>
                      <span class="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/25">{{ step.detail
                      }}</span>
                    </span>
                    <Motion :initial="false"
                      :animate="{ height: activeStep === i ? 'auto' : 0, opacity: activeStep === i ? 1 : 0 }"
                      :transition="{ duration: 0.3 }" class="overflow-hidden">
                      <span class="mt-1 block max-w-lg text-[11.5px] leading-relaxed text-white/40">{{
                        stepNotes[step.id] }}</span>
                    </Motion>
                  </span>
                  <ArrowRight class="h-3.5 w-3.5 shrink-0 transition-all duration-300"
                    :class="activeStep === i ? 'text-lime/70' : 'text-white/10'" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ───────────────────────── bounded contexts ───────────────────────── -->
    <section class="section-pad border-t border-white/[0.06]">
      <div class="shell">
        <div class="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading index="03" kicker="Bounded contexts" title="七个边界，七种语言"
            lead="同一个词在不同上下文里可以有不同含义。边界不是模块划分，而是语义与事务的边界。" />
          <RevealOnScroll>
            <NuxtLink to="/ddd"
              class="link-underline hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/45 hover:text-white sm:inline-flex">
              进入领域地图
              <ArrowRight class="h-3.5 w-3.5" />
            </NuxtLink>
          </RevealOnScroll>
        </div>

        <div class="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <RevealOnScroll v-for="(ctx, i) in contextPreview" :key="ctx.name" :delay="i * 0.05">
            <div
              class="group relative h-full overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 transition-colors duration-300 hover:bg-white/[0.04]">
              <div class="flex items-center gap-2.5">
                <span class="h-1.5 w-1.5 rounded-full"
                  :style="{ background: ctx.color, boxShadow: `0 0 10px ${ctx.color}` }" />
                <span class="font-mono text-[12.5px] text-white/85">{{ ctx.name }}</span>
                <span class="ml-auto font-mono text-[9px] text-white/20">0{{ i + 1 }}</span>
              </div>
              <p class="mt-2 text-[11.5px] leading-relaxed text-white/40">{{ ctx.role }}</p>
              <span
                class="absolute inset-x-4 bottom-0 h-px scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
                :style="{ background: `linear-gradient(90deg, transparent, ${ctx.color}66, transparent)` }" />
            </div>
          </RevealOnScroll>
          <RevealOnScroll :delay="0.4">
            <NuxtLink to="/ddd"
              class="group flex h-full min-h-[92px] flex-col justify-between rounded-xl border border-dashed border-white/12 bg-transparent p-4 transition-colors duration-300 hover:border-white/25">
              <ArrowUpRight
                class="h-4 w-4 text-white/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
              <span class="font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/40">查看上下文地图</span>
            </NuxtLink>
          </RevealOnScroll>
        </div>
      </div>
    </section>

    <!-- ───────────────────────── code + quote ───────────────────────── -->
    <section class="section-pad border-t border-white/[0.06]">
      <div class="shell">
        <div class="grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
          <RevealOnScroll>
            <CodeBlock :code="orderSnippet" filename="src/Services/Ordering/Domain/Orders/Order.cs" />
          </RevealOnScroll>

          <div class="flex flex-col justify-center">
            <RevealOnScroll>
              <p class="kicker">Domain first</p>
              <h2
                class="mt-4 font-display text-[clamp(1.7rem,3vw,2.4rem)] font-medium leading-[1.1] tracking-tight text-white">
                让模型说话，<br />让数据库闭嘴。
              </h2>
              <p class="mt-5 text-[13.5px] leading-relaxed text-mist">
                聚合不是数据容器。它封装状态、守卫不变式、发布领域事件。
                <span class="text-white/80">Confirm()</span> 不关心自己会被 EF Core 还是内存仓储持久化——
                它只负责保证「空订单不能确认」这件事永远成立。
              </p>
              <ul class="mt-6 space-y-3">
                <li v-for="item in ['私有 setter：外部无法绕过业务方法', '领域事件：状态变更的副产品', 'Result 返回：失败是领域的一部分，不是异常']" :key="item"
                  class="flex items-start gap-2.5 text-[12.5px] text-white/50">
                  <span class="mt-1.5 h-1 w-1 shrink-0 rotate-45 bg-lime/70" />
                  {{ item }}
                </li>
              </ul>
              <NuxtLink to="/ddd"
                class="link-underline mt-7 inline-flex items-center gap-2 text-[12.5px] text-white/60 hover:text-white">
                展开 Order 聚合的完整实现
                <ArrowRight class="h-3.5 w-3.5" />
              </NuxtLink>
            </RevealOnScroll>
          </div>
        </div>

        <RevealOnScroll class="mt-16">
          <figure
            class="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-white/[0.04] to-transparent p-8 sm:p-12">
            <span class="absolute -left-2 -top-6 font-display text-[120px] leading-none text-white/[0.04]">“</span>
            <blockquote
              class="relative max-w-3xl font-display text-[clamp(1.15rem,2.2vw,1.6rem)] font-light leading-relaxed text-white/80">
              {{ homeQuote.text }}
            </blockquote>
            <figcaption class="mt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/30">{{ homeQuote.source
            }}</figcaption>
          </figure>
        </RevealOnScroll>
      </div>
    </section>

    <!-- ───────────────────────── CTA ───────────────────────── -->
    <section class="pb-24 pt-8 sm:pb-32">
      <div class="shell">
        <RevealOnScroll>
          <div
            class="relative overflow-hidden rounded-3xl border border-white/[0.09] px-6 py-14 text-center sm:px-12 sm:py-20">
            <div
              class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(70%_120%_at_50%_0%,rgba(124,92,255,0.22),transparent_65%)]" />
            <div
              class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50%_80%_at_80%_100%,rgba(34,211,238,0.10),transparent_60%)]" />
            <div class="grid-fade pointer-events-none absolute inset-0 -z-10 opacity-40" />
            <p class="font-mono text-[10px] uppercase tracking-[0.28em] text-aqua/70">start here</p>
            <h2
              class="mx-auto mt-5 max-w-2xl font-display text-[clamp(1.9rem,4vw,3rem)] font-medium leading-[1.08] tracking-tight text-white">
              从一条依赖规则开始，<br class="hidden sm:block" />重构你对系统的理解。
            </h2>
            <p class="mx-auto mt-5 max-w-xl text-[13.5px] leading-relaxed text-mist">
              不需要安装任何东西。所有图、代码、时序都可以在浏览器里点开。
            </p>
            <div class="mt-9 flex flex-wrap items-center justify-center gap-3">
              <NuxtLink to="/architecture"
                class="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-[13.5px] font-medium text-void transition-all duration-300 hover:bg-lime">
                进入第一章 · 架构
                <ArrowRight class="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </NuxtLink>
              <NuxtLink to="/stack"
                class="inline-flex items-center gap-2 rounded-full border border-white/12 px-7 py-3 text-[13.5px] text-white/70 transition-colors duration-300 hover:border-white/30 hover:text-white">
                浏览 .NET 技术栈
              </NuxtLink>
            </div>
            <p class="mt-8 font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/20">
              Nuxt 4 · Motion · .NET 10 · Clean Architecture · DDD · CQRS
            </p>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  </div>
</template>
