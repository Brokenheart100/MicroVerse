<script setup lang="ts">
import {
  architectureStructure as rawArchitectureStructure,
  structureLayers as rawStructureLayers,
  structurePath,
  type StructureLayer,
} from '~/data/architecture-structure'
import { buildStructureTree, kindIcon, kindLabel } from '~/utils/architectureStructure'
import type { StructureTreeItem } from '~/utils/architectureStructure'

const { tr, localize } = useContent()
const architectureStructure = localize(rawArchitectureStructure)
const structureLayers = localize(rawStructureLayers)

const selectedId = ref('ord-order')

const selectedIndex = computed(() => {
  const index = architectureStructure.findIndex((node) => node.id === selectedId.value)
  return index >= 0 ? index : 0
})
const selected = computed(() => architectureStructure[selectedIndex.value] ?? architectureStructure[0]!)
const selectedPath = computed(() => structurePath(architectureStructure, selectedIndex.value))
const selectedLayer = computed(() => structureLayers[selected.value.layer])

// UTree's flattened mode still needs a nested item tree to derive levels/keys.
// Static important padding utilities keep the original 10px + 14px/level indent
// (they beat UTree's wider inline padding for levels deeper than the first).
const treeItems = buildStructureTree(architectureStructure)
const allTreeKeys = architectureStructure.map((node) => node.id)

const treeItemById = new Map<string, StructureTreeItem>()
function indexStructureTree(items: StructureTreeItem[]) {
  for (const item of items) {
    treeItemById.set(item.id, item)
    if (item.children) indexStructureTree(item.children)
  }
}
indexStructureTree(treeItems)

const selectedItem = computed<StructureTreeItem>(() => treeItemById.get(selected.value.id) ?? treeItems[0]!)
function getTreeKey(item: { id: string }) {
  return item.id
}
function selectNode(value: { id: string } | undefined) {
  if (value) selectedId.value = value.id
}

const projectCount = computed(() => architectureStructure.filter((node) => node.kind === 'project').length)
const testCount = computed(() => architectureStructure.filter((node) => node.kind === 'test').length)
const fileCount = computed(
  () => architectureStructure.filter((node) => node.kind === 'file' || node.kind === 'config').length,
)

// Badge tones follow the theme-reactive tokens; the lavender "shared" tone has
// no theme token, so it steps down to violet-700 on paper and violet-300 on obsidian.
const layerBadge: Record<StructureLayer, string> = {
  platform: 'bg-white/[0.05] text-mist ring-white/15',
  shared: 'bg-violet-500/10 text-violet-700 ring-violet-500/30 dark:bg-violet-300/10 dark:text-violet-300 dark:ring-violet-300/30',
  domain: 'bg-lime/10 text-lime ring-lime/30',
  application: 'bg-ion-soft/10 text-ion-soft ring-ion-soft/30',
  infrastructure: 'bg-aqua/10 text-aqua ring-aqua/30',
  presentation: 'bg-amber/10 text-amber ring-amber/30',
  tests: 'bg-rose/10 text-rose ring-rose/30',
}

const dependencyHint = computed(() => {
  switch (selected.value.layer) {
    case 'domain':
      return tr('这一层只能引用 BCL 与 BuildingBlocks.Domain；出现 EF Core / ASP.NET Core / Wolverine / MassTransit 就是越界。')
    case 'application':
      return tr('这一层只依赖 Domain 与端口；出现 Infrastructure 或技术 SDK 就是越界。')
    case 'infrastructure':
      return tr('这一层可以引用技术 SDK，但只能实现端口、做技术翻译，不能定义业务规则。')
    case 'presentation':
      return tr('这一层只调用 Application；只有 Program.cs 允许同时看见抽象与 Infrastructure 实现。')
    case 'shared':
      return tr('BuildingBlocks 不含业务语义；Contracts 只做加法，不引用任何实现项目。')
    case 'tests':
      return tr('测试可以引用实现，但架构测试专门断言生产项目的依赖方向；违反时 CI 直接红灯。')
    default:
      return tr('编排与交付资产不参与编译依赖图；它们消费已构建的产物。')
  }
})
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <SectionHeading
        index="01.4"
        kicker="File blueprint"
        :title="tr('把边界落到每一个目录')"
        :lead="tr('四条依赖规则要能被新人照着手写出来。下面以 Ordering 为样板，展开从解决方案根到每个关键文件的完整结构；点击任意节点，查看它为什么在这里。')"
      />

      <RevealOnScroll class="mt-10">
        <figure
          class="overflow-hidden rounded-[1.25rem] border border-white/[0.08] bg-ink/70 shadow-[0_30px_100px_-60px_var(--nx-card-shadow)]"
        >
          <NuxtImg
            src="/images/clean-architecture-blueprint.svg"
            :alt="tr('NEXUS Ordering 整洁架构文件蓝图：Presentation 调用 Application，Application 只依赖 Domain 抽象；Infrastructure 实现 Domain 与 Application 的端口，BuildingBlocks 提供共享基元，tests 用架构测试守护依赖方向。')"
            width="1200"
            height="520"
            loading="lazy"
            class="block h-auto w-full"
          />
          <figcaption
            class="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] px-4 py-3 font-mono text-[9.5px] uppercase tracking-[0.18em] text-faint sm:px-5"
          >
            <span>Ordering · Presentation → Application → Domain ← Infrastructure</span>
            <span class="text-aqua">Vector blueprint · 1200 × 520</span>
          </figcaption>
        </figure>
      </RevealOnScroll>

      <div class="mt-5 grid items-start gap-5 lg:grid-cols-[1.18fr_0.82fr]">
        <RevealOnScroll>
          <UCard :ui="{ body: 'p-0 sm:p-0' }">
            <template #header>
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <span class="grid size-9 place-items-center rounded-xl border border-ion/30 bg-ion/10 text-ion-soft">
                    <UIcon name="i-lucide-folder-tree" class="size-4" />
                  </span>
                  <div>
                    <p class="font-display text-[15px] text-white">{{ tr('Nexus.sln · Ordering 样板') }}</p>
                    <p class="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-faint">
                      {{ tr('{files} 个关键文件 · {projects} 个生产项目 · {tests} 个测试项目', { files: fileCount, projects: projectCount, tests: testCount }) }}
                    </p>
                  </div>
                </div>
                <UBadge color="primary" variant="soft" size="xs">click any node</UBadge>
              </div>
            </template>

            <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-white/[0.06] px-4 py-3 sm:px-5">
              <span
                v-for="(meta, key) in structureLayers"
                :key="key"
                class="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-faint"
              >
                <span class="size-1.5 rounded-full" :style="{ backgroundColor: meta.color }" />
                {{ meta.label }}
              </span>
            </div>

            <div
              class="max-h-[640px] overflow-y-auto p-2 [scrollbar-color:var(--nx-scroll-thumb)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--nx-scroll-thumb)]"
            >
              <UTree
                :model-value="selectedItem"
                :items="treeItems"
                :expanded="allTreeKeys"
                :get-key="getTreeKey"
                :nested="false"
                selection-behavior="replace"
                color="neutral"
                :aria-label="tr('Nexus 解决方案 Clean Architecture 文件结构')"
                :ui="{
                  root: 'relative isolate',
                  link: 'relative group flex w-full items-center justify-start gap-2 rounded-lg py-1.5 pe-3 ps-0 text-sm font-normal text-mist transition-colors duration-200 before:rounded-lg before:bg-transparent hover:text-white hover:before:bg-white/[0.04] active:before:bg-white/[0.04] aria-selected:text-white aria-selected:before:bg-ion/10 aria-selected:hover:before:bg-ion/10 aria-selected:active:before:bg-ion/10 focus-visible:before:outline-aqua',
                }"
                @update:model-value="selectNode"
              >
                <template #item="{ item, selected: isSelected }">
                  <UIcon
                    :name="kindIcon[item.node.kind]"
                    class="size-3.5 shrink-0 transition-colors"
                    :class="isSelected ? 'text-ion-soft' : 'text-faint group-hover:text-mist'"
                  />
                  <span
                    class="size-1.5 shrink-0 rounded-full"
                    :style="{
                      backgroundColor: structureLayers[item.node.layer].color,
                      opacity: isSelected ? 1 : 0.6,
                    }"
                  />
                  <span
                    class="truncate font-mono text-[11.5px]"
                    :class="item.node.kind === 'dir' || item.node.kind === 'project' ? 'text-white/90' : ''"
                  >
                    {{ item.node.name }}
                  </span>
                  <span
                    v-if="item.node.note"
                    class="hidden min-w-0 flex-1 truncate text-right font-sans text-[10px] text-faint xl:block"
                  >
                    {{ item.node.note }}
                  </span>
                </template>
              </UTree>
            </div>
          </UCard>
        </RevealOnScroll>

        <RevealOnScroll :delay="0.08">
          <UCard class="h-fit" :ui="{ body: 'p-5 sm:p-6' }">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <p class="font-mono text-[9.5px] uppercase tracking-[0.2em] text-faint">Selected node</p>
              <UBadge color="neutral" variant="subtle" size="xs" :class="layerBadge[selected.layer]">
                {{ selectedLayer.label }}<template v-if="selectedLayer.en !== selectedLayer.label"> · {{ selectedLayer.en }}</template>
              </UBadge>
            </div>

            <Transition
              mode="out-in"
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="opacity-0 translate-y-1"
              leave-active-class="transition duration-100 ease-in"
              leave-to-class="opacity-0"
            >
              <div :key="selected.id">
                <p class="mt-3 break-all font-mono text-[11px] leading-relaxed text-aqua">{{ selectedPath }}</p>
                <h3 class="mt-3 font-display text-xl font-medium tracking-tight text-white sm:text-2xl">
                  {{ selected.name }}
                </h3>
                <p class="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
                  {{ kindLabel[selected.kind] }}
                </p>
                <p class="mt-4 text-[13px] leading-relaxed text-mist">{{ selected.role ?? selected.note }}</p>

                <div v-if="selected.rules?.length" class="mt-6 border-t border-white/[0.07] pt-4">
                  <p class="font-mono text-[9px] uppercase tracking-[0.18em] text-faint">Rules &amp; boundaries</p>
                  <ul class="mt-3 space-y-2.5">
                    <li
                      v-for="rule in selected.rules"
                      :key="rule"
                      class="flex items-start gap-2.5 text-[12px] leading-relaxed text-mist"
                    >
                      <UIcon name="i-lucide-shield-check" class="mt-0.5 size-3.5 shrink-0 text-aqua" />
                      <span>{{ rule }}</span>
                    </li>
                  </ul>
                </div>

                <div class="mt-6 flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                  <UIcon name="i-lucide-corner-down-right" class="mt-0.5 size-3.5 shrink-0 text-ion-soft" />
                  <p class="text-[11.5px] leading-relaxed text-faint">
                    <span class="text-mist">{{ tr('依赖方向检查：') }}</span>{{ dependencyHint }}
                  </p>
                </div>
              </div>
            </Transition>
          </UCard>
        </RevealOnScroll>
      </div>

      <div class="mt-5 flex flex-col gap-3 rounded-2xl border border-aqua/15 bg-aqua/[0.03] px-5 py-4 sm:flex-row sm:items-start">
        <UIcon name="i-lucide-shield-check" class="mt-0.5 size-4 shrink-0 text-aqua" />
        <p class="text-[12.5px] leading-relaxed text-mist">
          {{ tr('判断一个文件该放哪一层，只需看它依赖谁：') }}<span class="text-white">Domain</span>{{ tr(' 只出现 BCL 与领域类型；') }}<span class="text-white">Application</span>{{ tr(' 只出现用例与端口；') }}<span class="text-white">Infrastructure</span>{{ tr(' 出现 EF Core / SDK，但只做翻译；') }}<span class="text-white">Api</span>{{ tr(' 里的 Program.cs 负责把所有端口接到适配器。') }}
        </p>
      </div>
    </div>
  </section>
</template>
