<script setup lang="ts">
import { rejected as rawRejected } from '~/data/stack'

const { tr, localize } = useContent()
const rejected = localize(rawRejected)
</script>

<template>
  <section class="shell pb-16">
    <RevealOnScroll>
      <SectionHeading kicker="Rejected" :title="tr('我们拒绝了什么')" :lead="tr('技术选型的另一半是“不选”。这些方案不是不好，而是在这个约束下收益覆盖不了成本。')" index="5.3" />
    </RevealOnScroll>

    <div class="mt-10 space-y-3">
      <RevealOnScroll v-for="(item, index) in rejected" :key="item.name" :delay="index * 0.04">
        <UCard class="group transition-colors duration-300 hover:border-rose/25"
          :ui="{ body: 'grid gap-4 p-5 sm:grid-cols-[200px,1fr,1fr] sm:items-start sm:p-6' }">
          <div class="flex items-center gap-2.5">
            <UIcon name="i-lucide-minus" class="size-3.5 shrink-0 text-rose/80" />
            <h3 class="text-[14px] font-medium text-white">{{ item.name }}</h3>
          </div>
          <div>
            <p class="font-mono text-[9px] uppercase tracking-[0.18em] text-rose/80">why not</p>
            <p class="mt-1.5 text-[12.5px] leading-relaxed text-mist/90">{{ item.reason }}</p>
          </div>
          <div class="rounded-xl border border-lime/25 bg-lime/[0.06] p-3.5">
            <p class="font-mono text-[9px] uppercase tracking-[0.18em] text-lime">instead</p>
            <p class="mt-1.5 text-[12.5px] leading-relaxed text-mist">{{ item.instead }}</p>
          </div>
        </UCard>
      </RevealOnScroll>
    </div>
  </section>
</template>
