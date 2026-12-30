<script setup lang="ts">
import { Motion } from 'motion-v'
import { computed, ref } from 'vue'
import { aggregateParts as rawAggregateParts } from '~/data/ddd'

const { tr, localize } = useContent()
const aggregateParts = localize(rawAggregateParts)

const activePartId = ref('order')
const activePart = computed(() => aggregateParts.find((part) => part.id === activePartId.value) ?? aggregateParts[0]!)
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <SectionHeading
        index="02.4"
        kicker="Aggregate deep dive"
        :title="tr('拆开 Order 聚合')"
        :lead="tr('聚合根、实体、值对象、领域事件、持久化映射——五段代码共同回答一个问题：非法的订单状态为什么无法存在。')"
      />

      <div class="mt-12 grid gap-6 lg:grid-cols-[0.66fr_1.34fr]">
        <div class="flex flex-col gap-2">
          <UButton
            v-for="part in aggregateParts"
            :key="part.id"
            type="button"
            color="neutral"
            variant="ghost"
            block
            class="group relative flex w-full flex-col items-stretch justify-start gap-0 overflow-hidden rounded-xl border px-4 py-3.5 text-left font-normal leading-normal transition-colors duration-300"
            :class="activePart.id === part.id ? 'border-white/20 bg-white/[0.05] text-white hover:bg-white/[0.05]' : 'border-line bg-transparent text-white/75 hover:border-white/20 hover:bg-white/[0.02] hover:text-white'"
            @click="activePartId = part.id"
          >
            <Motion
              v-if="activePart.id === part.id"
              layout-id="agg-active"
              class="absolute inset-y-0 left-0 w-[2px] bg-lime"
              :transition="{ type: 'spring', stiffness: 400, damping: 34 }"
            />
            <span class="flex w-full items-center justify-between gap-2">
              <span class="font-mono text-[13px] text-white/90">{{ part.name }}</span>
              <UBadge
                color="neutral"
                variant="subtle"
                class="rounded-full border border-white/10 bg-transparent px-2 py-0.5 font-mono text-[8px] font-normal normal-case tracking-normal text-faint ring-0"
              >{{ part.kind }}</UBadge>
            </span>
            <span class="mt-1 block w-full font-mono text-[9px] uppercase tracking-[0.13em] text-faint">{{ part.en }}</span>
          </UButton>

          <div class="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
            <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">{{ tr('不变式') }}</p>
            <ul class="mt-3 space-y-2.5">
              <li v-for="point in activePart.points" :key="point" class="flex items-start gap-2 text-[11.5px] leading-relaxed text-mist">
                <span class="mt-1.5 h-1 w-1 shrink-0 rotate-45 bg-lime" />{{ point }}
              </li>
            </ul>
          </div>
        </div>

        <div class="min-w-0">
          <CodeBlock :code="activePart.code" :filename="activePart.file" :max-height="640" />
        </div>
      </div>
    </div>
  </section>
</template>
