<script setup lang="ts">
import { AnimatePresence, Motion } from 'motion-v'
import { computed, ref } from 'vue'
import { contexts as rawContexts } from '~/data/ddd'

const { tr, localize } = useContent()
const contexts = localize(rawContexts)

const selectedContextId = ref('ordering')
const selectedContext = computed(() => contexts.find((ctx) => ctx.id === selectedContextId.value) ?? contexts[0]!)
const typeLabel = computed(
  () =>
    ({
      core: tr('核心域 · Core'),
      supporting: tr('支撑域 · Supporting'),
      generic: tr('通用域 · Generic'),
    }) as const,
)

/** English mode can translate the Chinese name into the same word as the context name; avoid showing it twice. */
function sameLabel(a: string, b: string) {
  return a.toLowerCase().replace(/\s+/g, '') === b.toLowerCase().replace(/\s+/g, '')
}
</script>

<template>
  <section class="pb-20 sm:pb-24">
    <div class="shell">
      <SectionHeading
        index="02.1"
        kicker="Context map"
        :title="tr('七个边界，一张关系图')"
        :lead="tr('每个上下文拥有自己的模型、数据库 schema 与发布节奏。跨边界只通过契约协作，绝不共享领域类型。')"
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
              <span class="h-2 w-2 rounded-full" :style="{ background: selectedContext.color, boxShadow: `0 0 12px ${withAlpha(selectedContext.color, 55)}` }" />
              <h3 class="font-display text-xl text-white">{{ selectedContext.name }}</h3>
              <span v-if="!sameLabel(selectedContext.cn, selectedContext.name)" class="text-[13px] text-mist">{{ selectedContext.cn }}</span>
              <UBadge
                color="neutral"
                variant="subtle"
                class="ml-auto border bg-transparent px-2.5 py-1 font-mono text-[8.5px] font-normal uppercase tracking-[0.14em] ring-0"
                :style="{ borderColor: withAlpha(selectedContext.color, 20), color: selectedContext.color }"
              >{{ typeLabel[selectedContext.type] }}</UBadge>
            </div>

            <div class="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <div class="lg:col-span-1">
                <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">{{ tr('职责') }}</p>
                <p class="mt-2 text-[12px] leading-relaxed text-mist">{{ selectedContext.role }}</p>
              </div>
              <div>
                <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">{{ tr('通用语言') }}</p>
                <p class="mt-2 font-mono text-[10.5px] leading-relaxed text-aqua">{{ selectedContext.language }}</p>
              </div>
              <div>
                <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">{{ tr('集成模式') }}</p>
                <p class="mt-2 text-[11.5px] leading-relaxed text-mist">{{ selectedContext.integration }}</p>
              </div>
              <div>
                <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">{{ tr('拥有的数据') }}</p>
                <div class="mt-2 flex flex-wrap gap-1.5">
                  <UBadge
                    v-for="table in selectedContext.owns"
                    :key="table"
                    as="code"
                    color="neutral"
                    variant="subtle"
                    class="rounded border border-white/[0.08] bg-ink/60 px-1.5 py-0.5 font-mono text-[9px] font-normal normal-case tracking-normal text-faint ring-0"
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
