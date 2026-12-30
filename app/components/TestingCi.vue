<script setup lang="ts">
import { ciGates as rawCiGates, ciWorkflowYaml as rawCiWorkflowYaml, localCommands as rawLocalCommands } from '~/data/testing'

const { tr, localize } = useContent()
const ciGates = localize(rawCiGates)
const localCommands = localize(rawLocalCommands)
const ciWorkflowYaml = localize(rawCiWorkflowYaml)

const gateIcons = ['i-lucide-file-check-2', 'i-lucide-zap', 'i-lucide-container', 'i-lucide-lock-keyhole']
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <RevealOnScroll>
        <SectionHeading
          index="07.5"
          kicker="From local to CI"
          :title="tr('合并之前，让机器说可以')"
          :lead="tr('测试流程的最后一步不是“本地跑绿”，而是把同一组 dotnet 命令交给 CI，并让必需检查成为合并的硬条件。本地能复现，CI 只负责在干净环境里重复它。')"
        />
      </RevealOnScroll>

      <div class="mt-12 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <RevealOnScroll v-for="(gate, index) in ciGates" :key="gate.index" :delay="index * 0.05">
          <UCard class="group h-full rounded-xl transition-colors duration-300 hover:border-ion/25" :ui="{ body: 'p-5 sm:p-5' }">
            <div class="flex items-center justify-between">
              <span class="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.035] text-ion-soft">
                <UIcon :name="gateIcons[index] ?? 'i-lucide-shield-check'" class="size-4" />
              </span>
              <span class="font-mono text-[10px] text-faint">{{ gate.index }}</span>
            </div>
            <p class="mt-4 font-mono text-[9px] uppercase tracking-[0.18em] text-aqua">{{ gate.en }}</p>
            <h3 class="mt-1.5 font-display text-[16px] font-medium text-white/90">{{ gate.title }}</h3>
            <p class="mt-2.5 text-[11.5px] leading-relaxed text-mist">{{ gate.detail }}</p>
          </UCard>
        </RevealOnScroll>
      </div>

      <div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[0.88fr_1.12fr]">
        <RevealOnScroll class="min-w-0">
          <UCard class="h-full" :ui="{ body: 'flex h-full flex-col p-5 sm:p-6' }">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <UIcon name="i-lucide-terminal" class="size-4 text-aqua" />
                <h3 class="font-display text-lg text-white">{{ tr('本地命令阶梯') }}</h3>
              </div>
              <span class="font-mono text-[9px] uppercase tracking-[0.18em] text-faint">local first</span>
            </div>
            <p class="mt-2 text-[12.5px] leading-relaxed text-faint">{{ tr('CI 不发明另一套命令：每一道门都能在本地原样运行。') }}</p>

            <ol class="mt-5 space-y-3.5">
              <li v-for="(item, index) in localCommands" :key="item.id">
                <div class="flex items-center gap-2">
                  <span class="grid size-5 shrink-0 place-items-center rounded-full border border-line font-mono text-[9px] text-faint">{{ index + 1 }}</span>
                  <span class="font-mono text-[9px] uppercase tracking-[0.18em] text-ion-soft">{{ item.phase }}</span>
                </div>
                <code class="mt-1.5 block whitespace-pre-wrap break-words rounded-lg border border-white/[0.06] bg-panel/70 px-3 py-2 font-mono text-[10.5px] leading-relaxed text-aqua"><span class="mr-1.5 select-none text-faint">$</span>{{ item.command }}</code>
                <p class="mt-1.5 pl-0.5 text-[11.5px] leading-relaxed text-faint">{{ item.note }}</p>
              </li>
            </ol>

            <div class="mt-auto flex items-start gap-3 border-t border-white/[0.06] pt-4">
              <UIcon name="i-lucide-shield-check" class="mt-0.5 size-3.5 shrink-0 text-lime" />
              <p class="text-[11.5px] leading-relaxed text-faint">{{ tr('本地绿灯只代表“可以提 PR”；真正的合并条件，是 CI 在干净环境里再次点亮同一条命令链。') }}</p>
            </div>
          </UCard>
        </RevealOnScroll>

        <RevealOnScroll :delay="0.08" class="min-w-0">
          <div class="min-w-0">
            <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <p class="font-mono text-[9px] uppercase tracking-[0.2em] text-faint">GitHub Actions · required checks</p>
              <span class="font-mono text-[9px] text-faint/80">2 jobs · 1 merge gate</span>
            </div>
            <CodeBlock :code="ciWorkflowYaml" filename=".github/workflows/ci.yml" lang="yaml" :max-height="620" />
          </div>
        </RevealOnScroll>
      </div>
    </div>
  </section>
</template>
