<script setup lang="ts">
import { useReducedMotion } from 'motion-v'
import { computed } from 'vue'
import { traceSpans as rawTraceSpans, traceTotal } from '~/data/distributed'

const { tr, localize } = useContent()
const traceSpans = localize(rawTraceSpans)

const reduced = useReducedMotion()
const ticks = [0, 35.5, 71, 106.5, 142]
const maxDepth = Math.max(...traceSpans.map((span) => span.depth))

function left(span: { start: number }) {
  return `${(span.start / traceTotal) * 100}%`
}

function width(span: { duration: number }) {
  return `${Math.max((span.duration / traceTotal) * 100, 0.9)}%`
}

const domains = computed(() => traceSpans.filter((span) => span.id === 'domain' || span.id === 'db'))

// Blend the accent with the theme foreground so duration labels stay legible on tinted bars in both themes.
function labelColor(span: { color: string }) {
  return `color-mix(in srgb, ${span.color} 60%, var(--color-white))`
}
</script>

<template>
  <UCard :ui="{ body: 'p-0 sm:p-0' }">
    <header class="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 px-5 py-4 sm:px-6">
      <div>
        <p class="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">distributed trace</p>
        <p class="mt-1 font-mono text-[12px] text-mist">trace_id 4d1a8f2c · POST /api/orders</p>
      </div>
      <div class="flex items-center gap-2">
        <UBadge
          color="neutral"
          variant="subtle"
          class="rounded border border-line bg-transparent px-2 py-1 font-mono text-[10px] font-normal leading-[15px] normal-case tracking-normal text-faint ring-0"
        >
          W3C traceparent
        </UBadge>
        <UBadge
          color="neutral"
          variant="subtle"
          class="rounded border border-line bg-transparent px-2 py-1 font-mono text-[10px] font-normal leading-[15px] normal-case tracking-normal text-faint ring-0"
        >
          {{ traceTotal }} ms
        </UBadge>
      </div>
    </header>

    <div class="px-4 pb-4 pt-5 sm:px-6">
      <div class="grid grid-cols-[150px,1fr] gap-3 sm:grid-cols-[220px,1fr] sm:gap-4">
        <div />
        <div class="relative h-5 font-mono text-[9px] text-faint/70">
          <span
            v-for="tick in ticks"
            :key="tick"
            class="absolute top-0 -translate-x-1/2 whitespace-nowrap"
            :style="{ left: `${(tick / traceTotal) * 100}%` }"
          >
            {{ tick }}ms
          </span>
        </div>

        <template v-for="(span, index) in traceSpans" :key="span.id">
          <div class="flex min-w-0 items-center gap-2 py-1.5" :style="{ paddingLeft: `${span.depth * 10}px` }">
            <span
              class="truncate font-mono text-[10.5px]"
              :class="span.depth === 0 ? 'text-white' : span.depth === 1 ? 'text-mist' : 'text-faint'"
              :title="span.name"
            >
              {{ span.name }}
            </span>
          </div>
          <div class="relative flex items-center border-l border-line/30 py-1.5 pl-1">
            <div class="relative h-6 w-full">
              <span
                v-for="tick in ticks"
                :key="`grid-${tick}`"
                class="absolute inset-y-0 w-px bg-white/[0.035]"
                :style="{ left: `${(tick / traceTotal) * 100}%` }"
              />
              <Motion
                as="div"
                class="absolute inset-y-0 origin-left overflow-hidden rounded-[4px]"
                :style="{
                  left: left(span),
                  width: width(span),
                  backgroundColor: withAlpha(span.color, 15),
                  border: `1px solid ${withAlpha(span.color, 40)}`,
                }"
                :initial="reduced ? undefined : { scaleX: 0, opacity: 0 }"
                :while-in-view="reduced ? undefined : { scaleX: 1, opacity: 1 }"
                :in-view-options="{ once: true, amount: 0.4 }"
                :transition="{ duration: 0.7, delay: index * 0.055, ease: [0.16, 1, 0.3, 1] }"
              >
                <span
                  class="absolute inset-y-0 left-0 rounded-[3px]"
                  :style="{ width: '100%', background: `linear-gradient(90deg, ${withAlpha(span.color, 33)}, ${withAlpha(span.color, 9)})` }"
                />
                <span
                  class="relative z-10 flex h-full items-center truncate px-1.5 font-mono text-[9px]"
                  :style="{ color: labelColor(span) }"
                >
                  {{ span.duration }}ms
                </span>
              </Motion>
            </div>
          </div>
        </template>
      </div>

      <div class="mt-5 grid gap-3 border-t border-line/60 pt-4 sm:grid-cols-[1fr,auto] sm:items-center">
        <p class="text-[12px] leading-relaxed text-faint">
          {{ tr('真正花在领域逻辑上的只有') }}
          <span class="text-lime">{{ domains.find((span) => span.id === 'domain')?.duration }}ms</span>{{ tr('；其余是鉴权、网络、数据库与序列化。优化的顺序，应该按这张图的宽度来。') }}
        </p>
        <p class="font-mono text-[9px] uppercase tracking-[0.18em] text-faint">
          depth {{ maxDepth }} · 8 spans
        </p>
      </div>
    </div>
  </UCard>
</template>
