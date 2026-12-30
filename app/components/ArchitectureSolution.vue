<script setup lang="ts">
import { csprojSample, solutionTree as rawSolutionTree } from '~/data/architecture'
import { layerColors } from '~/data/layerColors'

const { tr, localize } = useContent()
const solutionTree = localize(rawSolutionTree)

const treeIcons = {
  solution: 'i-lucide-boxes',
  dir: 'i-lucide-folder',
  project: 'i-lucide-package',
  test: 'i-lucide-flask-conical',
  file: 'i-lucide-file-code',
  meta: 'i-lucide-layers',
} as const

const treeColors: Record<string, string> = {
  solution: layerColors.domain,
  dir: 'var(--nx-slate)',
  project: layerColors.application,
  test: layerColors.infrastructure,
  file: layerColors.presentation,
  meta: 'color-mix(in srgb, var(--nx-slate) 75%, transparent)',
}
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <SectionHeading
        index="01.3"
        kicker="Solution anatomy"
        :title="tr('一个上下文，五个项目')"
        :lead="tr('项目边界就是编译边界。把 Ordering 拆成 Domain / Application / Infrastructure / Api / Contracts，让错误的引用在编译期就无法通过。')"
      />

      <div class="mt-12 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <RevealOnScroll class="min-w-0">
          <UCard :ui="{ body: 'p-0 sm:p-0' }">
            <div class="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5">
              <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-mist">Nexus.sln</span>
              <span class="font-mono text-[9px] text-faint">10 prod · 4 test</span>
            </div>
            <div class="p-2.5">
              <div
                v-for="row in solutionTree"
                :key="row.name"
                class="group flex items-start gap-2.5 rounded-lg px-2 py-[7px] transition-colors duration-200 hover:bg-white/[0.035]"
                :style="{ paddingLeft: `${row.depth * 15 + 8}px` }"
              >
                <UIcon
                  :name="treeIcons[row.kind]"
                  class="mt-[1px] size-3.5 shrink-0"
                  :style="{ color: treeColors[row.kind] }"
                />
                <div class="min-w-0">
                  <span
                    class="font-mono text-[11.5px]"
                    :class="row.kind === 'solution' ? 'text-white' : row.kind === 'dir' ? 'text-white/65' : 'text-white/80'"
                  >{{ row.name }}</span>
                  <span v-if="row.note" class="ml-2 hidden text-[10.5px] text-faint sm:inline">{{ row.note }}</span>
                </div>
              </div>
            </div>
          </UCard>
        </RevealOnScroll>

        <RevealOnScroll class="min-w-0" :delay="0.1">
          <div class="space-y-4">
            <CodeBlock :code="csprojSample" filename="Nexus.Ordering.Domain.csproj" lang="xml" :max-height="380" />
            <div class="flex items-start gap-3 rounded-xl border border-lime/15 bg-lime/[0.03] p-4">
              <span class="mt-0.5 font-mono text-[16px] leading-none text-lime">*</span>
              <p class="text-[12px] leading-relaxed text-mist">
                {{ tr('Domain 项目里没有任何') }} <code class="font-mono text-lime">PackageReference</code>{{ tr('。这不是巧合，而是把「零依赖」变成编译器可以验证的事实。') }}
              </p>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  </section>
</template>
