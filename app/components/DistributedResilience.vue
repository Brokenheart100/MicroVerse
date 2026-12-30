<script setup lang="ts">
import { policies as rawPolicies } from '~/data/distributed'

const { tr, localize } = useContent()
const policies = localize(rawPolicies)
</script>

<template>
  <section class="shell pb-16">
    <RevealOnScroll>
      <SectionHeading
        kicker="Resilience"
        :title="tr('假设一切都会失败')"
        :lead="tr('弹性不是加一个 Polly 包，而是为每个依赖写下明确的预算：等多久、试几次、什么时候放弃、失败给用户看什么。')"
        index="4.4"
      />
    </RevealOnScroll>

    <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <RevealOnScroll v-for="(policy, index) in policies" :key="policy.title" :delay="index * 0.05">
        <UCard
          class="group flex h-full flex-col transition-all duration-300 hover:-translate-y-1 hover:border-ion/40 hover:shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--color-white)_8%,transparent),0_30px_80px_-40px_color-mix(in_srgb,var(--nx-ion)_50%,transparent)]"
          :ui="{ body: 'flex flex-1 flex-col p-5 sm:p-5' }"
        >
          <div class="flex items-center justify-between">
            <h3 class="font-display text-base text-white">{{ policy.title }}</h3>
            <UIcon name="i-lucide-gauge" class="size-4 text-faint" />
          </div>
          <p class="mt-2 font-mono text-[10.5px] text-aqua">{{ policy.metric }}</p>
          <p class="mt-3 text-[12.5px] leading-relaxed text-faint">{{ policy.detail }}</p>
        </UCard>
      </RevealOnScroll>
    </div>
  </section>
</template>
