<script setup lang="ts">
import { asyncPoints as rawAsyncPoints, syncPoints as rawSyncPoints } from '~/data/distributed'

const { tr, localize } = useContent()
const asyncPoints = localize(rawAsyncPoints)
const syncPoints = localize(rawSyncPoints)
</script>

<template>
  <section class="shell pb-16">
    <RevealOnScroll>
      <SectionHeading
        kicker="Topology"
        :title="tr('先画边界，再画箭头')"
        :lead="tr('箭头不是依赖装饰：每一条都代表一个会超时、会失败、需要被观测的远程调用。')"
        index="4.1"
      />
    </RevealOnScroll>
    <RevealOnScroll :delay="0.08">
      <div class="mt-10">
        <ServiceTopology />
      </div>
    </RevealOnScroll>

    <div class="mt-6 grid gap-4 lg:grid-cols-2">
      <RevealOnScroll>
        <UCard class="h-full" :ui="{ body: 'p-6 sm:p-6' }">
          <div class="flex items-center gap-2">
            <UIcon name="i-lucide-timer" class="size-4 text-aqua" />
            <h3 class="font-display text-lg text-white">{{ tr('同步：简单，但耦合时间') }}</h3>
          </div>
          <ul class="mt-4 space-y-2.5">
            <li v-for="point in syncPoints" :key="point" class="flex gap-3 text-[13px] text-mist">
              <span class="mt-1.5 size-1 shrink-0 rounded-full bg-aqua" />
              {{ point }}
            </li>
          </ul>
          <p class="mt-5 border-t border-line/60 pt-4 text-[12px] leading-relaxed text-faint">
            {{ tr('同步链路的可用性是乘法：99.9% × 99.9% × 99.9% ≈ 99.7%。每多一跳，预算就少一截。') }}
          </p>
        </UCard>
      </RevealOnScroll>

      <RevealOnScroll :delay="0.07">
        <UCard class="h-full" :ui="{ body: 'p-6 sm:p-6' }">
          <div class="flex items-center gap-2">
            <UIcon name="i-lucide-refresh-cw" class="size-4 text-ion-soft" />
            <h3 class="font-display text-lg text-white">{{ tr('异步：解耦，但需要收敛') }}</h3>
          </div>
          <ul class="mt-4 space-y-2.5">
            <li v-for="point in asyncPoints" :key="point" class="flex gap-3 text-[13px] text-mist">
              <span class="mt-1.5 size-1 shrink-0 rounded-full bg-ion-soft" />
              {{ point }}
            </li>
          </ul>
          <p class="mt-5 border-t border-line/60 pt-4 text-[12px] leading-relaxed text-faint">
            {{ tr('异步不会消灭失败，只会把失败推迟。必须有重试、死信队列、幂等消费者与可观测的积压。') }}
          </p>
        </UCard>
      </RevealOnScroll>
    </div>
  </section>
</template>
