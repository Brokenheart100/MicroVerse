<script setup lang="ts">
import { practiceStages as rawStages } from '~/data/solid'

const { tr, localize } = useContent()
const practiceStages = localize(rawStages)
</script>

<template>
  <div class="mt-16 sm:mt-20">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div class="max-w-2xl">
        <div class="flex items-center gap-3">
          <span class="h-px w-7 bg-gradient-to-r from-transparent to-ion/70" />
          <span class="kicker">Ordering relay</span>
          <span class="font-mono text-[10px] tracking-[0.2em] text-faint/60">08.2 · relay</span>
        </div>
        <h3 class="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">{{ tr('下单链路上的五棒接力') }}</h3>
        <p class="mt-3 text-sm leading-relaxed text-mist">{{ tr('把 PlaceOrder 从请求到落库拆开看：五条原则不是各自为战，而是前一棒把边界划清，后一棒才有地方落脚。') }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        <template v-for="(stage, i) in practiceStages" :key="stage.id">
          <span
            class="rounded-full border px-2.5 py-1 font-mono text-[9.5px] font-medium tracking-[0.12em]"
            :style="{ color: stage.color, borderColor: withAlpha(stage.color, 34), backgroundColor: withAlpha(stage.color, 8) }"
          >{{ stage.id.toUpperCase() }}</span>
          <UIcon v-if="i < practiceStages.length - 1" name="i-lucide-arrow-right" class="size-3 text-faint/60" />
        </template>
      </div>
    </div>

    <ol class="mt-7 grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <li v-for="(stage, i) in practiceStages" :key="stage.id" class="h-full">
        <RevealOnScroll :delay="i * 0.05" class="h-full">
          <div class="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line/70 bg-ink/55 p-4 transition-colors duration-300 hover:border-white/20 sm:p-5">
            <span class="absolute inset-x-0 top-0 h-[2px]" :style="{ background: `linear-gradient(90deg, ${withAlpha(stage.color, 75)}, transparent)` }" aria-hidden="true" />
            <div class="flex items-center justify-between gap-2">
              <span
                class="grid size-9 place-items-center rounded-xl border font-display text-lg font-semibold"
                :style="{ color: stage.color, borderColor: withAlpha(stage.color, 35), backgroundColor: withAlpha(stage.color, 9) }"
              >{{ stage.letter }}</span>
              <span class="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-faint">
                <UIcon :name="stage.icon" class="size-3.5" :style="{ color: stage.color }" />
                {{ stage.index }} / 05
              </span>
            </div>
            <p class="mt-4 font-mono text-[9.5px] uppercase tracking-[0.16em]" :style="{ color: stage.color }">{{ stage.principle }}</p>
            <h4 class="mt-1.5 font-display text-lg font-medium leading-snug text-white">{{ stage.title }}</h4>
            <p class="mt-2.5 text-[12.5px] leading-relaxed text-mist">{{ stage.detail }}</p>
            <div class="mt-4 rounded-xl border border-rose/15 bg-rose/[0.04] p-3">
              <p class="flex items-start gap-2 text-[11.5px] leading-relaxed text-mist">
                <UIcon name="i-lucide-circle-x" class="mt-0.5 size-3.5 shrink-0 text-rose" />
                <span>{{ stage.pain }}</span>
              </p>
            </div>
            <div class="mt-auto flex flex-wrap gap-1.5 pt-4">
              <span v-for="anchor in stage.anchors" :key="anchor" class="rounded-md border border-line/70 bg-panel/40 px-1.5 py-0.5 font-mono text-[9.5px] leading-snug text-faint">{{ anchor }}</span>
            </div>
          </div>
        </RevealOnScroll>
      </li>
    </ol>
  </div>
</template>
