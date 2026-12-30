<script setup lang="ts">
import { reasons as rawReasons } from '~/data/stack'

const { tr, localize } = useContent()
const reasons = localize(rawReasons)
</script>

<template>
  <section class="shell pb-16">
    <RevealOnScroll>
      <SectionHeading kicker="Why .NET" :title="tr('为什么是这套运行时')" :lead="tr('不是因为熟悉，而是它同时满足四个约束：性能、领域表达、工具一致性、云原生交付。')"
        index="5.1" />
    </RevealOnScroll>

    <div class="mt-10 grid gap-4 sm:grid-cols-2">
      <RevealOnScroll v-for="(reason, index) in reasons" :key="reason.title" :delay="index * 0.05">
        <UCard class="h-full" :ui="{ body: 'p-6' }">
          <div class="flex items-center justify-between">
            <span class="font-mono text-[9px] uppercase tracking-[0.2em] text-faint">{{ String(index + 1).padStart(2,
              '0') }}</span>
            <UBadge color="info" variant="soft" size="sm"
              class="rounded-full border border-line bg-transparent px-2.5 py-0.5 text-[9px] font-normal leading-normal normal-case tracking-normal text-aqua">
              {{ reason.metric }}
            </UBadge>
          </div>
          <h3 class="mt-4 font-display text-lg text-white">{{ reason.title }}</h3>
          <p class="mt-2 text-[12.5px] leading-relaxed text-mist/90">{{ reason.detail }}</p>
        </UCard>
      </RevealOnScroll>
    </div>
  </section>
</template>
