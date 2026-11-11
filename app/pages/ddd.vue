<script setup lang="ts">
import { AnimatePresence, Motion } from 'motion-v'
import { ArrowRight, Box, Compass, Database, Radio, ShieldCheck, Tag } from 'lucide-vue-next'
import {
  aggregateParts,
  contexts,
  dddPitfalls,
  tactics,
  ubiquitousLanguage,
} from '~/data/ddd'

useSeoMeta({
  title: '领域驱动设计 · 先划边界，再写模型',
  description: '限界上下文、通用语言、战术模式、Order 聚合实现、状态机与 DDD 反模式：一个完整的 .NET 领域建模案例。',
})

const selectedContextId = ref('ordering')
const selectedContext = computed(() => contexts.find((ctx) => ctx.id === selectedContextId.value) ?? contexts[0]!)
const typeLabel = { core: '核心域 · Core', supporting: '支撑域 · Supporting', generic: '通用域 · Generic' } as const

const tacticIcons = { box: Box, tag: Tag, shield: ShieldCheck, radio: Radio, database: Database, compass: Compass }

const activePartId = ref('order')
const activePart = computed(() => aggregateParts.find((part) => part.id === activePartId.value) ?? aggregateParts[0]!)
</script>

<template>
  <div>
    <PageHeader
      index="02"
      kicker="Domain-Driven Design"
      title="先划边界，再写模型"
      lead="DDD 的起点不是聚合，而是语言与边界。七个上下文、一套通用语言、一个把不变式守到最后的 Order 聚合。"
      :meta="['7 bounded contexts', '6 tactical patterns', '5 code files']"
    />

    <!-- ───────────────────────── context map ───────────────────────── -->
    <section class="pb-20 sm:pb-24">
      <div class="shell">
        <SectionHeading
          index="02.1"
          kicker="Context map"
          title="七个边界，一张关系图"
          lead="每个上下文拥有自己的模型、数据库 schema 与发布节奏。跨边界只通过契约协作，绝不共享领域类型。"
        />

        <RevealOnScroll class="mt-10">
          <div class="panel overflow-hidden p-2 sm:p-4">
            <ContextMap v-model="selectedContextId" />
          </div>
        </RevealOnScroll>

        <AnimatePresence mode="wait">
          <Motion
            :key="selectedContext.id"
            :initial="{ opacity: 0, y: 10 }"
            :animate="{ opacity: 1, y: 0 }"
            :exit="{ opacity: 0, y: -8 }"
            :transition="{ duration: 0.28 }"
            class="mt-4"
          >
            <div class="panel overflow-hidden p-6 sm:p-7">
              <div class="flex flex-wrap items-center gap-3">
                <span class="h-2 w-2 rounded-full" :style="{ background: selectedContext.color, boxShadow: `0 0 12px ${selectedContext.color}` }" />
                <h3 class="font-display text-xl text-white">{{ selectedContext.name }}</h3>
                <span class="text-[13px] text-white/40">{{ selectedContext.cn }}</span>
                <span
                  class="ml-auto rounded-full border px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.14em]"
                  :style="{ borderColor: `${selectedContext.color}33`, color: selectedContext.color }"
                >{{ typeLabel[selectedContext.type] }}</span>
              </div>

              <div class="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <div class="lg:col-span-1">
                  <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">职责</p>
                  <p class="mt-2 text-[12px] leading-relaxed text-white/55">{{ selectedContext.role }}</p>
                </div>
                <div>
                  <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">通用语言</p>
                  <p class="mt-2 font-mono text-[10.5px] leading-relaxed text-aqua/70">{{ selectedContext.language }}</p>
                </div>
                <div>
                  <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">集成模式</p>
                  <p class="mt-2 text-[11.5px] leading-relaxed text-white/45">{{ selectedContext.integration }}</p>
                </div>
                <div>
                  <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">拥有的数据</p>
                  <div class="mt-2 flex flex-wrap gap-1.5">
                    <code
                      v-for="table in selectedContext.owns"
                      :key="table"
                      class="rounded border border-white/[0.08] bg-black/20 px-1.5 py-0.5 font-mono text-[9px] text-white/40"
                    >{{ table }}</code>
                  </div>
                </div>
              </div>
            </div>
          </Motion>
        </AnimatePresence>
      </div>
    </section>

    <!-- ───────────────────────── ubiquitous language ───────────────────────── -->
    <section class="section-pad border-t border-white/[0.06]">
      <div class="shell">
        <div class="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div class="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              index="02.2"
              kicker="Ubiquitous language"
              title="代码里的词，必须是业务里的词"
              lead="当工程师说 Order、领域专家说「订单」、数据库说 tb_order_entity 时，翻译成本会变成缺陷率。"
            />
            <div class="mt-6 rounded-xl border border-lime/15 bg-lime/[0.03] p-4">
              <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-lime/60">rule of thumb</p>
              <p class="mt-2 text-[12px] leading-relaxed text-white/55">
                如果一个概念无法用业务语言命名，它很可能不属于领域层，而是技术细节。
              </p>
            </div>
          </div>

          <div class="min-w-0 overflow-x-auto">
            <table class="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr class="border-b border-white/[0.1]">
                  <th class="py-3 pr-4 font-mono text-[9px] font-normal uppercase tracking-[0.16em] text-white/25">术语</th>
                  <th class="py-3 pr-4 font-mono text-[9px] font-normal uppercase tracking-[0.16em] text-white/25">含义</th>
                  <th class="py-3 pr-4 font-mono text-[9px] font-normal uppercase tracking-[0.16em] text-white/25">代码形态</th>
                  <th class="py-3 font-mono text-[9px] font-normal uppercase tracking-[0.16em] text-white/25">常见陷阱</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in ubiquitousLanguage" :key="row.term" class="group border-b border-white/[0.05] transition-colors duration-200 hover:bg-white/[0.02]">
                  <td class="py-4 pr-4 align-top">
                    <span class="block text-[13px] text-white/90">{{ row.term }}</span>
                    <span class="mt-0.5 block font-mono text-[9.5px] text-white/30">{{ row.en }}</span>
                  </td>
                  <td class="max-w-[200px] py-4 pr-4 align-top text-[11.5px] leading-relaxed text-white/45">{{ row.meaning }}</td>
                  <td class="py-4 pr-4 align-top">
                    <code class="font-mono text-[10px] text-aqua/65">{{ row.code }}</code>
                  </td>
                  <td class="max-w-[220px] py-4 align-top text-[11px] leading-relaxed text-rose/45">{{ row.trap }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- ───────────────────────── tactical patterns ───────────────────────── -->
    <section class="section-pad border-t border-white/[0.06]">
      <div class="shell">
        <SectionHeading
          index="02.3"
          kicker="Tactical patterns"
          title="六个构件，各司其职"
          lead="战术模式不是清单，而是分工：谁负责身份、谁负责不可变、谁负责一致性、谁负责解耦。"
        />

        <div class="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <RevealOnScroll v-for="(tactic, i) in tactics" :key="tactic.name" :delay="i * 0.04">
            <div class="group h-full overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.015] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.03]">
              <div class="flex items-center justify-between">
                <span
                  class="flex h-9 w-9 items-center justify-center rounded-lg border"
                  :style="{ borderColor: `${tactic.color}2b`, background: `${tactic.color}0f`, color: tactic.color }"
                >
                  <component :is="tacticIcons[tactic.icon]" class="h-4 w-4" />
                </span>
                <span class="font-mono text-[9px] uppercase tracking-[0.14em] text-white/20">{{ String(i + 1).padStart(2, '0') }}</span>
              </div>
              <h3 class="mt-4 font-display text-[16px] font-medium text-white/90">
                {{ tactic.name }}
                <span class="ml-1.5 font-mono text-[9px] font-normal uppercase tracking-[0.12em] text-white/25">{{ tactic.en }}</span>
              </h3>
              <p class="mt-2 text-[11.5px] leading-relaxed text-white/50">{{ tactic.when }}</p>
              <div class="mt-3 border-t border-white/[0.06] pt-3">
                <p class="font-mono text-[8.5px] uppercase tracking-[0.14em] text-rose/40">smell</p>
                <p class="mt-1 text-[10.5px] leading-relaxed text-white/35">{{ tactic.smell }}</p>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>

    <!-- ───────────────────────── aggregate explorer ───────────────────────── -->
    <section class="section-pad border-t border-white/[0.06]">
      <div class="shell">
        <SectionHeading
          index="02.4"
          kicker="Aggregate deep dive"
          title="拆开 Order 聚合"
          lead="聚合根、实体、值对象、领域事件、持久化映射——五段代码共同回答一个问题：非法的订单状态为什么无法存在。"
        />

        <div class="mt-12 grid gap-6 lg:grid-cols-[0.66fr_1.34fr]">
          <div class="flex flex-col gap-2">
            <button
              v-for="part in aggregateParts"
              :key="part.id"
              type="button"
              class="group relative overflow-hidden rounded-xl border px-4 py-3.5 text-left transition-colors duration-300"
              :class="activePart.id === part.id ? 'border-white/20 bg-white/[0.05]' : 'border-white/[0.06] hover:border-white/15 hover:bg-white/[0.02]'"
              @click="activePartId = part.id"
            >
              <Motion
                v-if="activePart.id === part.id"
                layout-id="agg-active"
                class="absolute inset-y-0 left-0 w-[2px] bg-lime"
                :transition="{ type: 'spring', stiffness: 400, damping: 34 }"
              />
              <span class="flex items-center justify-between gap-2">
                <span class="font-mono text-[13px] text-white/85">{{ part.name }}</span>
                <span class="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[8px] text-white/30">{{ part.kind }}</span>
              </span>
              <span class="mt-1 block font-mono text-[9px] uppercase tracking-[0.13em] text-white/25">{{ part.en }}</span>
            </button>

            <div class="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.015] p-4">
              <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">不变式</p>
              <ul class="mt-3 space-y-2.5">
                <li v-for="point in activePart.points" :key="point" class="flex items-start gap-2 text-[11.5px] leading-relaxed text-white/45">
                  <span class="mt-1.5 h-1 w-1 shrink-0 rotate-45 bg-lime/70" />{{ point }}
                </li>
              </ul>
            </div>
          </div>

          <div class="min-w-0">
            <CodeBlock :code="activePart.code" :filename="activePart.file" :max-height="640" />
          </div>
        </div>
      </div>
    </section>

    <!-- ───────────────────────── lifecycle + invariants ───────────────────────── -->
    <section class="section-pad border-t border-white/[0.06]">
      <div class="shell">
        <div class="grid items-start gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-12">
          <div>
            <SectionHeading
              index="02.5"
              kicker="Lifecycle"
              title="状态机就是业务规则"
              lead="每次状态迁移都必须由领域方法发起、经过守卫条件、并留下事件。没有「直接改字段」这条路径。"
            />
            <div class="mt-8">
              <OrderLifecycle />
            </div>
          </div>

          <div class="lg:pt-24">
            <div class="space-y-3">
              <div v-for="(inv, i) in [{ t: '至少一行', d: '空订单无法确认，也无法计算金额。' }, { t: '状态单向', d: 'Draft → Confirmed → Paid → Shipped → Completed，不可回退。' }, { t: '金额快照', d: '单价来自下单瞬间，Catalog 改价不影响历史订单。' }]" :key="inv.t" class="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                <div class="flex items-center gap-2.5">
                  <span class="font-mono text-[10px] text-lime/60">0{{ i + 1 }}</span>
                  <p class="text-[13px] text-white/80">{{ inv.t }}</p>
                </div>
                <p class="mt-1.5 pl-7 text-[11.5px] leading-relaxed text-white/40">{{ inv.d }}</p>
              </div>
              <div class="rounded-xl border border-aqua/15 bg-aqua/[0.03] p-4">
                <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-aqua/60">aggregate = transaction boundary</p>
                <p class="mt-2 text-[11.5px] leading-relaxed text-white/55">
                  一个事务只修改一个聚合实例。跨聚合的一致性交给 Saga，而不是数据库锁。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ───────────────────────── pitfalls ───────────────────────── -->
    <section class="section-pad border-t border-white/[0.06]">
      <div class="shell">
        <SectionHeading
          index="02.6"
          kicker="Pitfalls"
          title="DDD 最容易走样的六个地方"
          lead="模式和反模式往往只差一行代码：同样的 Order 类，可以是指标，也可以只是穿了西装的数据库表。"
        />

        <div class="mt-12 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          <RevealOnScroll v-for="(pitfall, i) in dddPitfalls" :key="pitfall.title" :delay="i * 0.04">
            <div class="group h-full rounded-xl border border-white/[0.07] bg-white/[0.015] p-5 transition-colors duration-300 hover:border-amber/20 hover:bg-white/[0.03]">
              <div class="flex items-center justify-between">
                <span class="font-mono text-[9.5px] uppercase tracking-[0.16em] text-amber/45">pitfall</span>
                <span class="font-mono text-[10px] text-white/15">{{ String(i + 1).padStart(2, '0') }}</span>
              </div>
              <h3 class="mt-3 font-display text-[15px] font-medium text-white/90">{{ pitfall.title }}</h3>
              <p class="mt-3 text-[11.5px] leading-relaxed text-white/40">{{ pitfall.symptom }}</p>
              <div class="mt-3 flex items-start gap-2 border-t border-white/[0.06] pt-3">
                <ArrowRight class="mt-0.5 h-3 w-3 shrink-0 text-lime/50" />
                <p class="text-[11.5px] leading-relaxed text-white/55">{{ pitfall.fix }}</p>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>

    <ChapterNav current="/ddd" />
  </div>
</template>
