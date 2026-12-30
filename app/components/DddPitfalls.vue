<script setup lang="ts">
import { dddPitfalls as rawDddPitfalls } from '~/data/ddd'

const { tr, localize } = useContent()
const dddPitfalls = localize(rawDddPitfalls)
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <SectionHeading
        index="02.6"
        kicker="Pitfalls"
        :title="tr('DDD 最容易走样的六个地方')"
        :lead="tr('模式和反模式往往只差一行代码：同样的 Order 类，可以是指标，也可以只是穿了西装的数据库表。')"
      />

      <div class="mt-12 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <RevealOnScroll v-for="(pitfall, i) in dddPitfalls" :key="pitfall.title" :delay="i * 0.04">
          <UCard class="group h-full rounded-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-amber/20" :ui="{ body: 'p-5 sm:p-5' }">
            <div class="flex items-center justify-between">
              <span class="font-mono text-[9.5px] uppercase tracking-[0.16em] text-amber">pitfall</span>
              <span class="font-mono text-[10px] text-faint/70">{{ String(i + 1).padStart(2, '0') }}</span>
            </div>
            <h3 class="mt-3 font-display text-[15px] font-medium text-white/90">{{ pitfall.title }}</h3>
            <p class="mt-3 text-[11.5px] leading-relaxed text-mist">{{ pitfall.symptom }}</p>
            <div class="mt-3 flex items-start gap-2 border-t border-white/[0.06] pt-3">
              <UIcon name="i-lucide-arrow-right" class="mt-0.5 size-3 shrink-0 text-lime" />
              <p class="text-[11.5px] leading-relaxed text-mist">{{ pitfall.fix }}</p>
            </div>
          </UCard>
        </RevealOnScroll>
      </div>
    </div>
  </section>
</template>
