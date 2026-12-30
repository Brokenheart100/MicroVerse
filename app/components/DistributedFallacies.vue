<script setup lang="ts">
import { fallacies as rawFallacies } from '~/data/distributed'

const { tr, localize } = useContent()
const fallacies = localize(rawFallacies)
</script>

<template>
  <section class="shell pb-20">
    <RevealOnScroll>
      <SectionHeading
        kicker="Fallacies"
        :title="tr('分布式计算的八个谬误')"
        :lead="tr('每一条都被真实事故验证过。把它们贴在架构评审的墙上。')"
        index="4.6"
      />
    </RevealOnScroll>

    <div class="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <RevealOnScroll v-for="(item, index) in fallacies" :key="item.claim" :delay="(index % 4) * 0.04">
        <UCard class="h-full" :ui="{ body: 'p-4 sm:p-4' }">
          <p class="font-mono text-[9px] text-rose/70">FALLACY {{ String(index + 1).padStart(2, '0') }}</p>
          <h3 class="mt-2 text-[13px] font-medium text-white">{{ item.claim }}</h3>
          <p class="mt-2 text-[11.5px] leading-relaxed text-faint">{{ item.reality }}</p>
        </UCard>
      </RevealOnScroll>
    </div>
  </section>
</template>
