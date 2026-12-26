<script setup lang="ts">
import { whenNotCqrs } from '~/data/cqrs'
</script>

<template>
  <section class="shell pb-20">
    <RevealOnScroll>
      <SectionHeading
        kicker="When not to"
        title="什么时候不要 CQRS"
        lead="模式有成本：多一张表、多一个消费者、多一段延迟。以下场景，收益通常覆盖不了成本。"
        index="3.4"
      />
    </RevealOnScroll>

    <div class="mt-10 grid gap-4 sm:grid-cols-2">
      <RevealOnScroll v-for="(item, index) in whenNotCqrs" :key="item.title" :delay="index * 0.06">
        <UCard
          class="group h-full transition-all duration-300 hover:-translate-y-1 hover:border-ion/40 hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_30px_80px_-40px_rgba(124,92,255,0.55)]"
          :ui="{ body: 'p-6' }"
        >
          <div class="flex items-start gap-3">
            <UIcon name="i-lucide-circle-x" class="mt-0.5 size-4 shrink-0 text-rose/80" />
            <div>
              <h3 class="text-sm font-medium text-white">{{ item.title }}</h3>
              <p class="mt-1.5 text-[13px] leading-relaxed text-faint">{{ item.detail }}</p>
            </div>
          </div>
        </UCard>
      </RevealOnScroll>
    </div>
  </section>
</template>
