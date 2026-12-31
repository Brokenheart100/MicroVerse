<script setup lang="ts">
import { bridges as rawBridges } from '~/data/roadmap'

const { tr, localize } = useContent()
const bridges = localize(rawBridges)
const localePath = useLocalePath()
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <SectionHeading
        index="09.2"
        kicker="From roadmap to NEXUS"
        :title="tr('从路线图走进本站')"
        :lead="tr('路线图告诉你学什么，本站给你能点开看的样本。下面八座桥把主题对应到章节：先看卡片上方的路线图主题，再进入章节验证。')"
      />

      <div class="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <RevealOnScroll v-for="(bridge, i) in bridges" :key="bridge.id" :delay="i * 0.04" class="h-full">
          <UCard
            class="group flex h-full flex-col transition-all duration-300 hover:-translate-y-1 hover:border-ion/40"
            :ui="{ body: 'flex h-full flex-col p-5 sm:p-5' }"
          >
            <div class="flex items-center justify-between gap-3">
              <span
                class="grid size-9 place-items-center rounded-xl border"
                :style="{ color: bridge.color, borderColor: withAlpha(bridge.color, 28), backgroundColor: withAlpha(bridge.color, 9) }"
              >
                <UIcon :name="bridge.icon" class="size-4" />
              </span>
              <span class="font-mono text-[9.5px] tracking-[0.14em] text-faint/70">{{ bridge.to }}</span>
            </div>

            <p class="mt-4 font-mono text-[9.5px] uppercase tracking-[0.16em]" :style="{ color: bridge.color }">{{ bridge.roadmap }}</p>
            <h3 class="mt-1.5 font-display text-[17px] font-medium leading-snug text-white">{{ bridge.chapter }}</h3>
            <p class="mt-2.5 text-[12px] leading-relaxed text-mist">{{ bridge.covers }}</p>

            <div class="mt-auto pt-4">
              <UButton
                :to="localePath(bridge.to)"
                color="neutral"
                variant="ghost"
                size="xs"
                trailing-icon="i-lucide-arrow-right"
                :label="tr('进入章节')"
                class="-ml-2 h-auto rounded-full px-2 py-1 text-[11.5px] font-medium text-ion-soft hover:bg-ion/10 hover:text-ion-soft"
                :ui="{
                  trailingIcon: 'size-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5',
                }"
              />
            </div>
          </UCard>
        </RevealOnScroll>
      </div>
    </div>
  </section>
</template>
