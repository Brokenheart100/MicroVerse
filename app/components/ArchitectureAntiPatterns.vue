<script setup lang="ts">
import { antiPatterns as rawAntiPatterns } from '~/data/architecture'

const { tr, localize } = useContent()
const antiPatterns = localize(rawAntiPatterns)
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <SectionHeading
        index="01.6"
        kicker="Anti-patterns"
        :title="tr('那些看起来像整洁架构的东西')"
        :lead="tr('目录结构可以复制，依赖方向不能。以下六种症状，出现任何一种都说明边界已经漏水。')"
      />

      <div class="mt-12 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <RevealOnScroll v-for="(item, i) in antiPatterns" :key="item.title" :delay="i * 0.04">
          <UCard class="group h-full rounded-xl transition-colors duration-300 hover:border-rose/20" :ui="{ body: 'p-5 sm:p-5' }">
            <div class="flex items-center justify-between">
              <span class="font-mono text-[9.5px] uppercase tracking-[0.16em] text-rose">anti-pattern</span>
              <span class="font-mono text-[10px] text-faint/70">{{ String(i + 1).padStart(2, '0') }}</span>
            </div>
            <h3 class="mt-3 font-display text-[15.5px] font-medium text-white/90">{{ item.title }}</h3>
            <div class="mt-4 space-y-3">
              <div>
                <p class="font-mono text-[9px] uppercase tracking-[0.14em] text-rose">{{ tr('症状') }}</p>
                <p class="mt-1 text-[11.5px] leading-relaxed text-mist">{{ item.symptom }}</p>
              </div>
              <div class="border-t border-white/[0.06] pt-3">
                <p class="font-mono text-[9px] uppercase tracking-[0.14em] text-lime">{{ tr('处方') }}</p>
                <p class="mt-1 text-[11.5px] leading-relaxed text-mist">{{ item.fix }}</p>
              </div>
            </div>
          </UCard>
        </RevealOnScroll>
      </div>
    </div>
  </section>
</template>
