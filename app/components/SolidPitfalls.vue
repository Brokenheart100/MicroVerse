<script setup lang="ts">
import { pitfalls as rawPitfalls } from '~/data/solid'

const { tr, localize } = useContent()
const pitfalls = localize(rawPitfalls)
const localePath = useLocalePath()
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <SectionHeading
        index="08.3"
        kicker="Anti-patterns"
        :title="tr('六个把 SOLID 用反的习惯')"
        :lead="tr('原则本身不会制造复杂度，误读才会。下面六种写法都披着 SOLID 的外衣：先认出误解，再看症状，最后用最小动作把它扳回来。')"
      />

      <div class="mt-12 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <RevealOnScroll v-for="(pitfall, i) in pitfalls" :key="pitfall.id" :delay="i * 0.04" class="h-full">
          <UCard class="group flex h-full flex-col transition-colors duration-300 hover:border-rose/25" :ui="{ body: 'flex h-full flex-col p-5 sm:p-5' }">
            <div class="flex items-center justify-between gap-3">
              <span class="flex items-center gap-2">
                <span class="grid size-8 place-items-center rounded-lg border border-rose/20 bg-rose/[0.06] text-rose">
                  <UIcon :name="pitfall.icon" class="size-4" />
                </span>
                <span class="font-mono text-[9.5px] uppercase tracking-[0.18em] text-rose">{{ tr('反模式') }}</span>
              </span>
              <span class="font-mono text-[10px] tracking-[0.18em] text-faint/60">{{ pitfall.index }} / 06</span>
            </div>

            <h3 class="mt-4 font-display text-lg font-medium leading-snug text-white">{{ pitfall.title }}</h3>

            <div class="mt-4 space-y-3.5">
              <div>
                <p class="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-amber">
                  <UIcon name="i-lucide-eye" class="size-3.5" />{{ tr('常见误读') }}
                </p>
                <p class="mt-1.5 text-[12.5px] leading-relaxed text-white/80">{{ pitfall.misreading }}</p>
              </div>
              <div class="border-t border-line/60 pt-3.5">
                <p class="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-rose">
                  <UIcon name="i-lucide-circle-x" class="size-3.5" />{{ tr('症状') }}
                </p>
                <p class="mt-1.5 text-[12px] leading-relaxed text-mist">{{ pitfall.symptom }}</p>
              </div>
              <div class="rounded-xl border border-lime/15 bg-lime/[0.04] p-3">
                <p class="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-lime">
                  <UIcon name="i-lucide-wrench" class="size-3.5" />{{ tr('处方') }}
                </p>
                <p class="mt-1.5 text-[12px] leading-relaxed text-mist">{{ pitfall.prescription }}</p>
              </div>
            </div>

            <div class="mt-auto pt-4">
              <div class="flex items-center justify-between gap-3 border-t border-line/60 pt-3">
                <UButton
                  :to="localePath(pitfall.link.to)"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  trailing-icon="i-lucide-arrow-up-right"
                  class="group/link -ml-2 h-auto rounded-full px-2 py-1 text-left text-[11.5px] font-medium text-ion-soft hover:bg-ion/10 hover:text-ion-soft"
                  :ui="{
                    label: 'whitespace-normal text-left leading-snug',
                    trailingIcon: 'size-3.5 shrink-0 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5',
                  }"
                >
                  {{ pitfall.link.label }}
                </UButton>
              </div>
            </div>
          </UCard>
        </RevealOnScroll>
      </div>
    </div>
  </section>
</template>
