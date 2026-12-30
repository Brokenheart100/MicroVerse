<script setup lang="ts">
import { contextPreview as rawContextPreview } from '~/data/home'

const { tr, localize } = useContent()
const localePath = useLocalePath()
const contextPreview = localize(rawContextPreview)

// Context colors are theme-aware --nx-* variables; alpha comes from color-mix().
function dotStyle(color: string) {
  return { background: color, boxShadow: `0 0 10px ${withAlpha(color, 55)}` }
}
function underlineStyle(color: string) {
  return { background: `linear-gradient(90deg, transparent, ${withAlpha(color, 40)}, transparent)` }
}
</script>

<template>
  <!-- ───────────────────────── bounded contexts ───────────────────────── -->
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <div class="flex flex-wrap items-end justify-between gap-8">
        <SectionHeading index="03" kicker="Bounded contexts" :title="tr('七个边界，七种语言')"
          :lead="tr('同一个词在不同上下文里可以有不同含义。边界不是模块划分，而是语义与事务的边界。')" />
        <RevealOnScroll>
          <UButton :to="localePath('/ddd')" color="neutral" variant="ghost" size="sm" trailing-icon="i-lucide-arrow-right"
            :label="tr('进入领域地图')"
            class="hidden px-0 font-mono text-[11px] uppercase tracking-[0.16em] text-mist hover:bg-transparent hover:text-white sm:inline-flex" />
        </RevealOnScroll>
      </div>

      <div class="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <RevealOnScroll v-for="(ctx, i) in contextPreview" :key="ctx.name" :delay="i * 0.05">
          <UCard class="group h-full rounded-xl transition-colors duration-300 hover:border-white/20" :ui="{ body: 'p-4 sm:p-4' }">
            <div class="flex items-center gap-2.5">
              <span class="h-1.5 w-1.5 rounded-full" :style="dotStyle(ctx.color)" />
              <span class="font-mono text-[12.5px] text-white/85">{{ ctx.name }}</span>
              <span class="ml-auto font-mono text-[9px] text-faint">0{{ i + 1 }}</span>
            </div>
            <p class="mt-2 text-[11.5px] leading-relaxed text-mist">{{ ctx.role }}</p>
            <span
              class="absolute inset-x-4 bottom-0 h-px scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
              :style="underlineStyle(ctx.color)" />
          </UCard>
        </RevealOnScroll>
        <RevealOnScroll :delay="0.4">
          <NuxtLink :to="localePath('/ddd')"
            class="group flex h-full min-h-[92px] flex-col justify-between rounded-xl border border-dashed border-white/12 bg-transparent p-4 transition-colors duration-300 hover:border-white/25">
            <UIcon name="i-lucide-arrow-up-right"
              class="h-4 w-4 text-faint transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
            <span class="font-mono text-[10.5px] uppercase tracking-[0.14em] text-mist">{{ tr('查看上下文地图') }}</span>
          </NuxtLink>
        </RevealOnScroll>
      </div>
    </div>
  </section>
</template>
