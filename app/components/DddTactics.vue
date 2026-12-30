<script setup lang="ts">
import { tactics as rawTactics } from '~/data/ddd'

const { tr, localize } = useContent()
const tactics = localize(rawTactics)

const tacticIcons = {
  box: 'i-lucide-box',
  tag: 'i-lucide-tag',
  shield: 'i-lucide-shield-check',
  radio: 'i-lucide-radio',
  database: 'i-lucide-database',
  compass: 'i-lucide-compass',
} as const
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <SectionHeading
        index="02.3"
        kicker="Tactical patterns"
        :title="tr('六个构件，各司其职')"
        :lead="tr('战术模式不是清单，而是分工：谁负责身份、谁负责不可变、谁负责一致性、谁负责解耦。')"
      />

      <div class="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <RevealOnScroll v-for="(tactic, i) in tactics" :key="tactic.name" :delay="i * 0.04">
          <UCard class="group h-full rounded-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20" :ui="{ body: 'p-5 sm:p-5' }">
            <div class="flex items-center justify-between">
              <span
                class="flex h-9 w-9 items-center justify-center rounded-lg border"
                :style="{ borderColor: withAlpha(tactic.color, 17), background: withAlpha(tactic.color, 6), color: tactic.color }"
              >
                <UIcon :name="tacticIcons[tactic.icon]" class="size-4" />
              </span>
              <span class="font-mono text-[9px] uppercase tracking-[0.14em] text-faint/70">{{ String(i + 1).padStart(2, '0') }}</span>
            </div>
            <h3 class="mt-4 font-display text-[16px] font-medium text-white/90">
              {{ tactic.name }}
              <span class="ml-1.5 font-mono text-[9px] font-normal uppercase tracking-[0.12em] text-faint">{{ tactic.en }}</span>
            </h3>
            <p class="mt-2 text-[11.5px] leading-relaxed text-mist">{{ tactic.when }}</p>
            <div class="mt-3 border-t border-white/[0.06] pt-3">
              <p class="font-mono text-[8.5px] uppercase tracking-[0.14em] text-rose">smell</p>
              <p class="mt-1 text-[10.5px] leading-relaxed text-mist">{{ tactic.smell }}</p>
            </div>
          </UCard>
        </RevealOnScroll>
      </div>
    </div>
  </section>
</template>
