<script setup lang="ts">
import { AnimatePresence, Motion } from 'motion-v'
import { computed, ref } from 'vue'
import { contexts } from '~/data/ddd'

const selectedContextId = ref('ordering')
const selectedContext = computed(() => contexts.find((ctx) => ctx.id === selectedContextId.value) ?? contexts[0]!)
const typeLabel = { core: '核心域 · Core', supporting: '支撑域 · Supporting', generic: '通用域 · Generic' } as const
</script>

<template>
  <section class="pb-20 sm:pb-24">
    <div class="shell">
      <SectionHeading
        index="02.1"
        kicker="Context map"
        title="七个边界，一张关系图"
        lead="每个上下文拥有自己的模型、数据库 schema 与发布节奏。跨边界只通过契约协作，绝不共享领域类型。"
      />

      <RevealOnScroll class="mt-10">
        <UCard :ui="{ body: 'p-2 sm:p-4' }">
          <ContextMap v-model="selectedContextId" />
        </UCard>
      </RevealOnScroll>

      <AnimatePresence mode="wait">
        <Motion
          :key="selectedContext.id"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :exit="{ opacity: 0, y: -8 }"
          :transition="{ duration: 0.28 }"
          class="mt-4"
        >
          <UCard :ui="{ body: 'p-6 sm:p-7' }">
            <div class="flex flex-wrap items-center gap-3">
              <span class="h-2 w-2 rounded-full" :style="{ background: selectedContext.color, boxShadow: `0 0 12px ${selectedContext.color}` }" />
              <h3 class="font-display text-xl text-white">{{ selectedContext.name }}</h3>
              <span class="text-[13px] text-white/40">{{ selectedContext.cn }}</span>
              <UBadge
                color="neutral"
                variant="subtle"
                class="ml-auto border bg-transparent px-2.5 py-1 font-mono text-[8.5px] font-normal uppercase tracking-[0.14em] ring-0"
                :style="{ borderColor: `${selectedContext.color}33`, color: selectedContext.color }"
              >{{ typeLabel[selectedContext.type] }}</UBadge>
            </div>

            <div class="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <div class="lg:col-span-1">
                <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">职责</p>
                <p class="mt-2 text-[12px] leading-relaxed text-white/55">{{ selectedContext.role }}</p>
              </div>
              <div>
                <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">通用语言</p>
                <p class="mt-2 font-mono text-[10.5px] leading-relaxed text-aqua/70">{{ selectedContext.language }}</p>
              </div>
              <div>
                <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">集成模式</p>
                <p class="mt-2 text-[11.5px] leading-relaxed text-white/45">{{ selectedContext.integration }}</p>
              </div>
              <div>
                <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">拥有的数据</p>
                <div class="mt-2 flex flex-wrap gap-1.5">
                  <UBadge
                    v-for="table in selectedContext.owns"
                    :key="table"
                    as="code"
                    color="neutral"
                    variant="subtle"
                    class="rounded border border-white/[0.08] bg-black/20 px-1.5 py-0.5 font-mono text-[9px] font-normal normal-case tracking-normal text-white/40 ring-0"
                  >{{ table }}</UBadge>
                </div>
              </div>
            </div>
          </UCard>
        </Motion>
      </AnimatePresence>
    </div>
  </section>
</template>
