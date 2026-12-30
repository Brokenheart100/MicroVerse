<script setup lang="ts">
import { sagaNotes as rawSagaNotes } from '~/data/distributed'

const { tr, localize } = useContent()
const sagaNotes = localize(rawSagaNotes)
</script>

<template>
  <section class="shell pb-16">
    <RevealOnScroll>
      <SectionHeading
        kicker="Saga"
        :title="tr('没有分布式事务，只有补偿')"
        :lead="tr('每一步本地事务提交后，整个流程才完成了一半；另一半是：失败时如何把已经发生的事撤销。')"
        index="4.2"
      />
    </RevealOnScroll>

    <RevealOnScroll :delay="0.08">
      <div class="mt-10">
        <SagaPlayer />
      </div>
    </RevealOnScroll>

    <div class="mt-5 grid gap-4 sm:grid-cols-2">
      <RevealOnScroll v-for="(note, index) in sagaNotes" :key="note.title" :delay="index * 0.05">
        <UCard
          class="group h-full transition-all duration-300 hover:-translate-y-1 hover:border-ion/40 hover:shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--color-white)_8%,transparent),0_30px_80px_-40px_color-mix(in_srgb,var(--nx-ion)_50%,transparent)]"
          :ui="{ body: 'p-5 sm:p-5' }"
        >
          <h4 class="text-[13px] font-medium text-white">{{ note.title }}</h4>
          <p class="mt-1.5 text-[12.5px] leading-relaxed text-faint">{{ note.detail }}</p>
        </UCard>
      </RevealOnScroll>
    </div>
  </section>
</template>
