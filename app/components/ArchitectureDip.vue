<script setup lang="ts">
import { Motion } from 'motion-v'
import { dipTabs as rawDipTabs } from '~/data/architecture'

const { tr, localize } = useContent()
const dipTabs = localize(rawDipTabs)

const inversionPoints = [tr('内层只声明「需要什么能力」'), tr('外层决定「用什么技术实现」'), tr('组合根负责把两者绑定在一起')]

const dipTab = ref(dipTabs[0]!)
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <SectionHeading
        index="01.2"
        kicker="Dependency inversion"
        :title="tr('数据库是插件，不是地基')"
        :lead="tr('依赖倒置的收益不在「换数据库」，而在于业务核心不随技术选型一起腐烂。三个文件，构成完整的闭环。')"
      />

      <div class="mt-12 grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-12">
        <div>
          <div class="space-y-2">
            <UButton
              v-for="tab in dipTabs"
              :key="tab.id"
              type="button"
              color="neutral"
              variant="ghost"
              size="md"
              block
              class="relative flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left font-normal leading-normal transition-colors duration-300"
              :class="dipTab.id === tab.id
                ? 'border-white/20 bg-white/[0.05] text-white hover:bg-white/[0.05]'
                : 'border-line bg-transparent text-white/75 hover:border-white/20 hover:bg-white/[0.02] hover:text-white'"
              @click="dipTab = tab"
            >
              <Motion
                v-if="dipTab.id === tab.id"
                layout-id="dip-tab"
                class="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-ion/15 to-transparent"
                :transition="{ type: 'spring', stiffness: 380, damping: 32 }"
              />
              <span>
                <span class="block text-[13px]">{{ tab.label }}</span>
                <span class="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.15em] text-faint">{{ tab.en }}</span>
              </span>
              <UIcon
                name="i-lucide-arrow-right"
                class="h-3.5 w-3.5 shrink-0"
                :class="dipTab.id === tab.id ? 'text-ion-soft' : 'text-faint'"
              />
            </UButton>
          </div>

          <div class="mt-6 rounded-xl border border-white/[0.06] bg-white/[0.015] p-4">
            <p class="font-mono text-[9px] uppercase tracking-[0.18em] text-aqua">Inversion</p>
            <p class="mt-2 text-[12.5px] leading-relaxed text-mist">{{ dipTab.note }}</p>
          </div>

          <ul class="mt-6 space-y-2.5">
            <li v-for="item in inversionPoints" :key="item" class="flex items-start gap-2 text-[12px] text-mist">
              <span class="mt-1.5 h-1 w-1 shrink-0 rotate-45 bg-ion/60" />{{ item }}
            </li>
          </ul>
        </div>

        <div class="min-w-0">
          <CodeBlock :code="dipTab.code" :filename="dipTab.file" :max-height="560" />
        </div>
      </div>
    </div>
  </section>
</template>
