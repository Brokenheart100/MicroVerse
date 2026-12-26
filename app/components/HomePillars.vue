<script setup lang="ts">
import { pillars } from '~/data/home'

const icons = {
  layers: 'i-lucide-layers',
  boxes: 'i-lucide-boxes',
  split: 'i-lucide-git-branch',
  invert: 'i-lucide-arrow-right-left',
} as const
</script>

<template>
  <!-- ───────────────────────── pillars ───────────────────────── -->
  <section class="section-pad">
    <div class="shell">
      <div class="flex flex-wrap items-end justify-between gap-8">
        <SectionHeading index="01" kicker="Four pillars" title="四条规则，撑起整个系统"
          lead="它们不是四个章节，而是同一个决策的四个切面：把易变的挡在外面，把稳定的护在中间。" />
        <RevealOnScroll>
          <UButton to="/architecture" color="neutral" variant="ghost" size="sm" trailing-icon="i-lucide-arrow-right"
            label="依赖规则详解"
            class="hidden px-0 font-mono text-[11px] uppercase tracking-[0.16em] text-white/45 hover:bg-transparent hover:text-white sm:inline-flex" />
        </RevealOnScroll>
      </div>

      <div class="mt-12 grid gap-4 md:grid-cols-2">
        <RevealOnScroll v-for="(pillar, i) in pillars" :key="pillar.title" :delay="i * 0.08">
          <NuxtLink :to="pillar.to" class="group relative block h-full">
            <UCard class="relative h-full transition-all duration-500 group-hover:-translate-y-1 group-hover:border-ion/40 group-hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_30px_80px_-40px_rgba(124,92,255,0.55)]"
              :ui="{ body: 'p-6 sm:p-7' }">
              <div
                class="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-0 blur-[70px] transition-opacity duration-500 group-hover:opacity-40"
                :style="{ background: pillar.accent }" />
              <div class="flex items-start justify-between">
                <div class="flex items-center gap-3">
                  <span
                    class="flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-300"
                    :style="{ borderColor: `${pillar.accent}33`, background: `${pillar.accent}12`, color: pillar.accent }">
                    <UIcon :name="icons[pillar.icon]" class="size-[18px]" />
                  </span>
                  <span class="font-mono text-[10px] tracking-[0.2em] text-faint">{{ pillar.index }}</span>
                </div>
                <UIcon name="i-lucide-arrow-up-right"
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
            </UCard>
          </NuxtLink>
        </RevealOnScroll>
      </div>
    </div>
  </section>
</template>
