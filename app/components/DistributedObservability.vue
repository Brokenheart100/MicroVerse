<script setup lang="ts">
import { observabilityNotes as rawObservabilityNotes } from '~/data/distributed'

const { tr, localize } = useContent()
const observabilityNotes = localize(rawObservabilityNotes)
</script>

<template>
  <section class="shell pb-16">
    <RevealOnScroll>
      <SectionHeading
        kicker="Observability"
        :title="tr('一次请求，八个跨度')"
        :lead="tr('日志告诉你发生了什么，指标告诉你正在发生什么，追踪告诉你时间花在了哪一跳。')"
        index="4.5"
      />
    </RevealOnScroll>

    <RevealOnScroll :delay="0.08">
      <div class="mt-10">
        <TraceWaterfall />
      </div>
    </RevealOnScroll>

    <div class="mt-5 grid gap-4 sm:grid-cols-3">
      <UCard v-for="note in observabilityNotes" :key="note.label" :ui="{ body: 'p-5 sm:p-5' }">
        <p class="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">{{ note.label }}</p>
        <p class="mt-2 text-[12.5px] leading-relaxed text-mist">
          {{ note.lead }}<code v-if="note.code" class="font-mono text-[11px] text-aqua">{{ note.code }}</code>{{ note.tail }}
        </p>
      </UCard>
    </div>
  </section>
</template>
