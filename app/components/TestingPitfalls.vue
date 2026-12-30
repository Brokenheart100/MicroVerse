<script setup lang="ts">
import { testingPitfalls as rawTestingPitfalls } from '~/data/testing'

const { tr, localize } = useContent()
const testingPitfalls = localize(rawTestingPitfalls)
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <SectionHeading
        index="07.6"
        kicker="Pitfalls"
        :title="tr('让测试失去可信度的六个习惯')"
        :lead="tr('测试写得越多，不代表越安全。以下六种做法会让红灯变慢、变吵、甚至变假——出现任何一种，先修测试本身。')"
      />

      <div class="mt-12 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <RevealOnScroll v-for="(pitfall, i) in testingPitfalls" :key="pitfall.title" :delay="i * 0.04">
          <UCard class="group h-full rounded-xl transition-colors duration-300 hover:border-rose/20" :ui="{ body: 'p-5 sm:p-5' }">
            <div class="flex items-center justify-between">
              <span class="font-mono text-[9.5px] uppercase tracking-[0.16em] text-rose/80">pitfall</span>
              <span class="font-mono text-[10px] text-faint">{{ String(i + 1).padStart(2, '0') }}</span>
            </div>
            <h3 class="mt-3 font-display text-[15.5px] font-medium text-white/90">{{ pitfall.title }}</h3>
            <div class="mt-4 space-y-3">
              <div>
                <p class="font-mono text-[9px] uppercase tracking-[0.14em] text-rose/80">{{ tr('症状') }}</p>
                <p class="mt-1 text-[11.5px] leading-relaxed text-mist">{{ pitfall.symptom }}</p>
              </div>
              <div class="border-t border-white/[0.06] pt-3">
                <p class="font-mono text-[9px] uppercase tracking-[0.14em] text-lime">{{ tr('处方') }}</p>
                <p class="mt-1 text-[11.5px] leading-relaxed text-mist">{{ pitfall.fix }}</p>
              </div>
            </div>
          </UCard>
        </RevealOnScroll>
      </div>
    </div>
  </section>
</template>
