<script setup lang="ts">
import { feedbackLoops as rawFeedbackLoops, testLayers as rawTestLayers } from '~/data/testing'
import type { FeedbackLoop } from '~/data/testing'

const { tr, localize } = useContent()
const feedbackLoops = localize(rawFeedbackLoops)
const testLayers = localize(rawTestLayers)

const loopIcons: Record<FeedbackLoop['id'], string> = {
  inner: 'i-lucide-repeat-2',
  middle: 'i-lucide-layers',
  outer: 'i-lucide-shield-check',
}
</script>

<template>
  <section class="pb-20 sm:pb-24">
    <div class="shell">
      <RevealOnScroll>
        <SectionHeading
          index="07.1"
          kicker="Three loops, four layers"
          :title="tr('三个反馈环，四层测试')"
          :lead="tr('测试不是开发完之后的收尾，而是从保存到合并的一条分级反馈链：越靠内越快、越便宜；越靠外越接近真实依赖与合并决策。')"
        />
      </RevealOnScroll>

      <div class="mt-12 grid gap-4 md:grid-cols-3">
        <RevealOnScroll v-for="(loop, index) in feedbackLoops" :key="loop.id" :delay="index * 0.08">
          <UCard
            class="group relative h-full transition-all duration-300 hover:-translate-y-1 hover:border-white/20"
            :ui="{ body: 'relative flex h-full flex-col p-5 sm:p-6' }"
          >
            <div
              class="pointer-events-none absolute inset-x-6 top-0 h-px"
              :style="{ background: `linear-gradient(90deg, transparent, ${withAlpha(loop.color, 67)}, transparent)` }"
            />
            <div
              class="pointer-events-none absolute -right-16 -top-16 size-44 rounded-full opacity-[0.07] blur-[60px] transition-opacity duration-500 group-hover:opacity-20"
              :style="{ backgroundColor: loop.color }"
            />

            <div class="relative flex items-center gap-3">
              <span
                class="grid size-10 shrink-0 place-items-center rounded-xl border"
                :style="{ borderColor: withAlpha(loop.color, 20), backgroundColor: withAlpha(loop.color, 7), color: loop.color }"
              >
                <UIcon :name="loopIcons[loop.id]" class="size-[18px]" />
              </span>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-mono text-[10px] font-semibold tracking-[0.2em]" :style="{ color: loop.color }">{{ loop.index }}</span>
                  <span class="h-px w-4" :style="{ backgroundColor: withAlpha(loop.color, 40) }" />
                  <span class="text-[12px] text-mist">{{ loop.label }}</span>
                </div>
                <p class="mt-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-faint">{{ loop.en }}</p>
              </div>
            </div>

            <h3 class="relative mt-5 font-display text-lg font-medium leading-snug tracking-[-0.01em] text-white">{{ loop.title }}</h3>
            <p class="relative mt-2.5 text-[13px] leading-relaxed text-mist">{{ loop.detail }}</p>

            <div class="relative mt-auto pt-6">
              <div class="flex items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                <span
                  class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] leading-none"
                  :style="{ borderColor: withAlpha(loop.color, 20), backgroundColor: withAlpha(loop.color, 6), color: loop.color }"
                >
                  <UIcon name="i-lucide-timer" class="size-3" />
                  {{ loop.cue }}
                </span>
                <span class="flex items-center gap-1" aria-hidden="true">
                  <span
                    v-for="(mark, step) in feedbackLoops"
                    :key="mark.id"
                    class="h-1 rounded-full transition-all duration-300"
                    :class="step === index ? 'w-5' : 'w-1.5 bg-white/10'"
                    :style="step === index ? { backgroundColor: loop.color } : undefined"
                  />
                </span>
              </div>
            </div>
          </UCard>
        </RevealOnScroll>
      </div>

      <div class="mt-16 border-t border-white/[0.06] pt-10">
        <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div>
            <div class="flex items-center gap-3">
              <span class="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-aqua">Four layers</span>
              <span class="h-px w-8 bg-gradient-to-r from-aqua/50 to-transparent" />
            </div>
            <h3 class="mt-3 font-display text-2xl font-semibold tracking-[-0.025em] text-white sm:text-[1.75rem]">{{ tr('四层测试，各答一个问题') }}</h3>
            <p class="mt-2 max-w-xl text-[13px] leading-relaxed text-mist">{{ tr('从聚合规则到真实依赖，每层只回答一个问题，也只承担一类证据。') }}</p>
          </div>
          <p class="flex items-center gap-1.5 font-mono text-[10px] leading-relaxed text-faint">
            <UIcon name="i-lucide-timer" class="size-3.5 shrink-0 text-aqua/80" />
            {{ tr('耗时为教学示意，实际取决于机器、并行度与 Docker。') }}
          </p>
        </div>

        <div class="mt-8 grid gap-4 md:grid-cols-2">
          <RevealOnScroll v-for="(layer, index) in testLayers" :key="layer.id" :delay="index * 0.06">
            <UCard
              class="group relative h-full transition-all duration-300 hover:-translate-y-1 hover:border-white/20"
              :ui="{ body: 'relative flex h-full flex-col p-5 sm:p-6' }"
            >
              <div
                class="pointer-events-none absolute -right-14 -top-14 size-40 rounded-full opacity-0 blur-[60px] transition-opacity duration-500 group-hover:opacity-25"
                :style="{ backgroundColor: layer.color }"
              />

              <div class="relative flex flex-wrap items-center justify-between gap-2">
                <div class="flex min-w-0 items-center gap-3">
                  <span
                    class="grid size-8 shrink-0 place-items-center rounded-lg border font-mono text-[10px] font-semibold tracking-[0.06em]"
                    :style="{ borderColor: withAlpha(layer.color, 27), backgroundColor: withAlpha(layer.color, 8), color: layer.color }"
                  >
                    {{ layer.index }}
                  </span>
                  <div class="min-w-0">
                    <h4 class="font-display text-[16px] font-medium leading-tight text-white">{{ layer.name }}</h4>
                    <p class="mt-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-faint">{{ layer.en }}</p>
                  </div>
                </div>
                <span
                  class="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] leading-none"
                  :style="{ borderColor: withAlpha(layer.color, 22), backgroundColor: withAlpha(layer.color, 6), color: layer.color }"
                >
                  <UIcon name="i-lucide-timer" class="size-3" />
                  {{ layer.feedback }}
                </span>
              </div>

              <div class="relative mt-4 flex items-center gap-2 font-mono text-[10px] text-faint">
                <UIcon name="i-lucide-flask-conical" class="size-3.5 shrink-0" :style="{ color: layer.color }" />
                <span class="min-w-0 [overflow-wrap:anywhere]">{{ layer.project }}</span>
              </div>

              <p class="relative mt-4 text-[15px] font-medium leading-snug text-white">{{ layer.question }}</p>

              <dl class="relative mt-4 space-y-2.5 border-t border-white/[0.06] pt-4 text-[12px] leading-relaxed">
                <div class="grid grid-cols-[auto_1fr] items-start gap-3">
                  <dt
                    class="mt-px inline-flex h-[22px] items-center rounded-full border px-2 font-mono text-[9.5px] leading-none"
                    :style="{ borderColor: withAlpha(layer.color, 24), backgroundColor: withAlpha(layer.color, 6), color: layer.color }"
                  >
                    {{ tr('测') }}
                  </dt>
                  <dd class="min-w-0 text-mist">{{ layer.scope }}</dd>
                </div>
                <div class="grid grid-cols-[auto_1fr] items-start gap-3">
                  <dt class="mt-px inline-flex h-[22px] items-center rounded-full border border-white/10 bg-white/[0.03] px-2 font-mono text-[9.5px] leading-none text-faint">{{ tr('不测') }}</dt>
                  <dd class="min-w-0 text-faint">{{ layer.limit }}</dd>
                </div>
              </dl>

              <div class="relative mt-auto pt-5">
                <div class="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] text-faint">
                  <span class="text-[9px] uppercase tracking-[0.18em] text-faint">tool</span>
                  <span class="text-mist">{{ layer.tool }}</span>
                </div>
                <div class="mt-2.5 flex items-start gap-2 rounded-lg border border-white/[0.06] bg-panel/70 px-3 py-2">
                  <span class="mt-px shrink-0 select-none font-mono text-[11px] leading-relaxed text-ion-soft" aria-hidden="true">$</span>
                  <code class="min-w-0 whitespace-pre-wrap font-mono text-[10.5px] leading-relaxed text-aqua [overflow-wrap:anywhere]">{{ layer.command }}</code>
                </div>
              </div>
            </UCard>
          </RevealOnScroll>
        </div>
      </div>
    </div>
  </section>
</template>
