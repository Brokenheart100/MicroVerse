<script setup lang="ts">
import { AnimatePresence, Motion } from 'motion-v'
import { ArrowRight, Boxes, Check, FileCode, FlaskConical, Folder, Layers, Package, X } from 'lucide-vue-next'
import {
  antiPatterns,
  architectureTestSample,
  adrs,
  compositionRootSample,
  csprojSample,
  dependencyRules,
  layers,
  portSample,
  solutionTree,
} from '~/data/architecture'

useSeoMeta({
  title: '整洁架构 · 依赖只能向内',
  description: '四层结构、依赖规则、组合根、解决方案结构、ADR 与反模式：一套可执行的 .NET 整洁架构蓝图。',
})

const activeLayerId = ref('domain')
const activeLayer = computed(() => layers.find((layer) => layer.id === activeLayerId.value) ?? layers[0]!)

const dipTabs = [
  {
    id: 'ports',
    label: '端口与适配器',
    en: 'Ports & Adapters',
    file: 'Ordering.Domain / Repositories / IOrderRepository.cs',
    code: portSample,
    note: '接口属于内层，实现属于外层。领域甚至不知道 EF Core 存在。',
  },
  {
    id: 'composition',
    label: '组合根',
    en: 'Composition Root',
    file: 'Ordering.Api / Program.cs',
    code: compositionRootSample,
    note: 'Program.cs 是唯一同时看见抽象与实现的地方，也是依赖注入真正的意义所在。',
  },
  {
    id: 'tests',
    label: '架构测试',
    en: 'Architecture Tests',
    file: 'tests / ArchitectureTests / DependencyRulesTests.cs',
    code: architectureTestSample,
    note: '把团队约定变成 CI 里的红灯：违反依赖方向，构建直接失败。',
  },
]

const dipTab = ref(dipTabs[0]!)

const treeIcons = {
  solution: Boxes,
  dir: Folder,
  project: Package,
  test: FlaskConical,
  file: FileCode,
  meta: Layers,
} as const

const treeColors: Record<string, string> = {
  solution: '#d4ff6b',
  dir: 'rgba(255,255,255,0.45)',
  project: '#a78bfa',
  test: '#22d3ee',
  file: '#ffb86b',
  meta: 'rgba(255,255,255,0.3)',
}
</script>

<template>
  <div>
    <PageHeader
      index="01"
      kicker="Clean Architecture"
      title="依赖只能向内"
      lead="整洁架构不是四层目录，而是一条编译期规则：源码依赖必须从易变指向稳定。领域在圆心，框架在边缘，谁都不许反向穿透。"
      :meta="['4 layers', '1 dependency rule', '6 ADRs', '6 anti-patterns']"
    />

    <!-- ───────────────────────── onion + layer detail ───────────────────────── -->
    <section class="pb-20 sm:pb-24">
      <div class="shell">
        <div class="grid items-start gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <RevealOnScroll>
            <LayerRings v-model="activeLayerId" />
          </RevealOnScroll>

          <RevealOnScroll :delay="0.1">
            <div class="panel relative overflow-hidden p-6 sm:p-8">
              <div
                class="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-30 blur-[80px]"
                :style="{ background: activeLayer.color }"
              />
              <AnimatePresence mode="wait">
                <Motion
                  :key="activeLayer.id"
                  :initial="{ opacity: 0, y: 14 }"
                  :animate="{ opacity: 1, y: 0 }"
                  :exit="{ opacity: 0, y: -10 }"
                  :transition="{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }"
                  class="relative"
                >
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3">
                      <span class="font-mono text-[11px] tracking-[0.2em]" :style="{ color: activeLayer.color }">{{ activeLayer.index }}</span>
                      <span class="font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">{{ activeLayer.en }}</span>
                    </div>
                    <span class="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[9.5px] text-white/45">{{ activeLayer.metric }}</span>
                  </div>

                  <h2 class="mt-4 font-display text-3xl font-medium tracking-tight text-white">{{ activeLayer.name }}</h2>
                  <p class="mt-1 font-mono text-[10.5px] uppercase tracking-[0.16em]" :style="{ color: activeLayer.color }">
                    {{ activeLayer.role }}
                  </p>
                  <p class="mt-4 text-[13px] leading-relaxed text-mist">{{ activeLayer.summary }}</p>

                  <div class="mt-6 space-y-2.5">
                    <p class="font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/25">Responsibilities</p>
                    <div v-for="item in activeLayer.responsibilities" :key="item" class="flex items-start gap-2.5">
                      <Check class="mt-0.5 h-3.5 w-3.5 shrink-0" :style="{ color: activeLayer.color }" />
                      <span class="text-[12.5px] leading-relaxed text-white/60">{{ item }}</span>
                    </div>
                  </div>

                  <div class="mt-6 grid gap-4 border-t border-white/[0.07] pt-5 sm:grid-cols-2">
                    <div>
                      <p class="font-mono text-[9.5px] uppercase tracking-[0.18em] text-lime/60">Allowed</p>
                      <ul class="mt-2 space-y-1.5">
                        <li v-for="item in activeLayer.allows" :key="item" class="flex items-start gap-1.5 text-[11.5px] text-white/50">
                          <Check class="mt-0.5 h-3 w-3 shrink-0 text-lime/50" />{{ item }}
                        </li>
                      </ul>
                    </div>
                    <div>
                      <p class="font-mono text-[9.5px] uppercase tracking-[0.18em] text-rose/60">Forbidden</p>
                      <ul class="mt-2 space-y-1.5">
                        <li v-for="item in activeLayer.forbids" :key="item" class="flex items-start gap-1.5 text-[11.5px] text-white/50">
                          <X class="mt-0.5 h-3 w-3 shrink-0 text-rose/50" />{{ item }}
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div class="mt-5 flex flex-wrap gap-1.5">
                    <code
                      v-for="artifact in activeLayer.artifacts"
                      :key="artifact"
                      class="rounded-md border border-white/[0.07] bg-black/20 px-2 py-1 font-mono text-[9.5px] text-white/35"
                    >{{ artifact }}</code>
                  </div>
                </Motion>
              </AnimatePresence>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>

    <!-- ───────────────────────── dependency rules ───────────────────────── -->
    <section id="dependency" class="section-pad border-t border-white/[0.06] scroll-mt-24">
      <div class="shell">
        <SectionHeading
          index="01.1"
          kicker="The dependency rule"
          title="允许、禁止，以及为什么"
          lead="一条规则要能被审查，就必须写成「谁可以引用谁」的形式。下表直接对应架构测试里的断言。"
        />

        <div class="mt-12 overflow-hidden rounded-2xl border border-white/[0.08]">
          <div class="hidden grid-cols-[150px_1.05fr_1fr_1.15fr] gap-6 border-b border-white/[0.08] bg-white/[0.03] px-6 py-3 font-mono text-[9px] uppercase tracking-[0.18em] text-white/30 lg:grid">
            <span>Project</span>
            <span>May reference</span>
            <span>Must not reference</span>
            <span>Why it matters</span>
          </div>
          <RevealOnScroll v-for="(rule, i) in dependencyRules" :key="rule.from" :delay="i * 0.05">
            <div class="group grid gap-4 border-b border-white/[0.06] px-5 py-5 transition-colors duration-300 last:border-b-0 hover:bg-white/[0.025] lg:grid-cols-[150px_1.05fr_1fr_1.15fr] lg:items-start lg:gap-6 lg:px-6">
              <div class="flex items-center gap-2.5">
                <span class="font-mono text-[10px] text-white/20">0{{ i + 1 }}</span>
                <span class="font-mono text-[13px] text-white/90">{{ rule.from }}</span>
              </div>
              <div class="flex flex-wrap gap-1.5">
                <span v-for="item in rule.allowed" :key="item" class="rounded-md border border-lime/15 bg-lime/[0.05] px-2 py-1 font-mono text-[10px] text-lime/70">{{ item }}</span>
              </div>
              <p class="font-mono text-[10.5px] leading-relaxed text-rose/55">{{ rule.forbidden }}</p>
              <p class="text-[12px] leading-relaxed text-white/45">{{ rule.note }}</p>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>

    <!-- ───────────────────────── DIP tabs ───────────────────────── -->
    <section class="section-pad border-t border-white/[0.06]">
      <div class="shell">
        <SectionHeading
          index="01.2"
          kicker="Dependency inversion"
          title="数据库是插件，不是地基"
          lead="依赖倒置的收益不在「换数据库」，而在于业务核心不随技术选型一起腐烂。三个文件，构成完整的闭环。"
        />

        <div class="mt-12 grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-12">
          <div>
            <div class="space-y-2">
              <button
                v-for="tab in dipTabs"
                :key="tab.id"
                type="button"
                class="relative flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors duration-300"
                :class="dipTab.id === tab.id ? 'border-white/20 bg-white/[0.05]' : 'border-white/[0.06] hover:border-white/15 hover:bg-white/[0.02]'"
                @click="dipTab = tab"
              >
                <Motion
                  v-if="dipTab.id === tab.id"
                  layout-id="dip-tab"
                  class="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-ion/15 to-transparent"
                  :transition="{ type: 'spring', stiffness: 380, damping: 32 }"
                />
                <span>
                  <span class="block text-[13px] text-white/85">{{ tab.label }}</span>
                  <span class="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.15em] text-white/30">{{ tab.en }}</span>
                </span>
                <ArrowRight class="h-3.5 w-3.5 shrink-0" :class="dipTab.id === tab.id ? 'text-ion-soft' : 'text-white/15'" />
              </button>
            </div>

            <div class="mt-6 rounded-xl border border-white/[0.06] bg-white/[0.015] p-4">
              <p class="font-mono text-[9px] uppercase tracking-[0.18em] text-aqua/60">Inversion</p>
              <p class="mt-2 text-[12.5px] leading-relaxed text-white/50">{{ dipTab.note }}</p>
            </div>

            <ul class="mt-6 space-y-2.5">
              <li v-for="item in ['内层只声明「需要什么能力」', '外层决定「用什么技术实现」', '组合根负责把两者绑定在一起']" :key="item" class="flex items-start gap-2 text-[12px] text-white/40">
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

    <!-- ───────────────────────── solution anatomy ───────────────────────── -->
    <section class="section-pad border-t border-white/[0.06]">
      <div class="shell">
        <SectionHeading
          index="01.3"
          kicker="Solution anatomy"
          title="一个上下文，五个项目"
          lead="项目边界就是编译边界。把 Ordering 拆成 Domain / Application / Infrastructure / Api / Contracts，让错误的引用在编译期就无法通过。"
        />

        <div class="mt-12 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <RevealOnScroll>
            <div class="panel overflow-hidden">
              <div class="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5">
                <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Nexus.sln</span>
                <span class="font-mono text-[9px] text-white/20">10 prod · 4 test</span>
              </div>
              <div class="p-2.5">
                <div
                  v-for="row in solutionTree"
                  :key="row.name"
                  class="group flex items-start gap-2.5 rounded-lg px-2 py-[7px] transition-colors duration-200 hover:bg-white/[0.035]"
                  :style="{ paddingLeft: `${row.depth * 15 + 8}px` }"
                >
                  <component
                    :is="treeIcons[row.kind]"
                    class="mt-[1px] h-3.5 w-3.5 shrink-0"
                    :style="{ color: treeColors[row.kind] }"
                  />
                  <div class="min-w-0">
                    <span
                      class="font-mono text-[11.5px]"
                      :class="row.kind === 'solution' ? 'text-white' : row.kind === 'dir' ? 'text-white/60' : 'text-white/75'"
                    >{{ row.name }}</span>
                    <span v-if="row.note" class="ml-2 hidden text-[10.5px] text-white/25 sm:inline">{{ row.note }}</span>
                  </div>
                </div>
              </div>
            </div>
          </RevealOnScroll>

          <RevealOnScroll :delay="0.1">
            <div class="space-y-4">
              <CodeBlock :code="csprojSample" filename="Nexus.Ordering.Domain.csproj" :max-height="380" />
              <div class="flex items-start gap-3 rounded-xl border border-lime/15 bg-lime/[0.03] p-4">
                <span class="mt-0.5 font-mono text-[16px] leading-none text-lime/60">*</span>
                <p class="text-[12px] leading-relaxed text-white/55">
                  Domain 项目里没有任何 <code class="font-mono text-lime/70">PackageReference</code>。这不是巧合，
                  而是把「零依赖」变成编译器可以验证的事实。
                </p>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>

    <!-- ───────────────────────── ADRs ───────────────────────── -->
    <section class="section-pad border-t border-white/[0.06]">
      <div class="shell">
        <SectionHeading
          index="01.4"
          kicker="Decision records"
          title="六个已经付过代价的决定"
          lead="架构不是画出来的，是选出来的。每条 ADR 都记录「选了什么、为什么、以及代价是什么」。"
        />

        <div class="mt-12">
          <RevealOnScroll v-for="(adr, i) in adrs" :key="adr.id" :delay="i * 0.04">
            <article class="group relative grid gap-4 border-t border-white/[0.08] py-7 sm:grid-cols-[110px_1fr] sm:gap-8">
              <div>
                <span class="font-mono text-[10px] tracking-[0.18em] text-ion-soft/70">{{ adr.id }}</span>
                <p class="mt-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/20">accepted</p>
              </div>
              <div>
                <h3 class="font-display text-[17px] font-medium tracking-tight text-white sm:text-lg">{{ adr.title }}</h3>
                <p class="mt-2 max-w-3xl text-[12.5px] leading-relaxed text-white/55">{{ adr.decision }}</p>
                <div class="mt-4 grid gap-3 sm:grid-cols-2">
                  <div class="rounded-lg border border-white/[0.06] bg-white/[0.015] px-3.5 py-3">
                    <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-aqua/55">为什么</p>
                    <p class="mt-1.5 text-[11.5px] leading-relaxed text-white/45">{{ adr.why }}</p>
                  </div>
                  <div class="rounded-lg border border-white/[0.06] bg-white/[0.015] px-3.5 py-3">
                    <p class="font-mono text-[9px] uppercase tracking-[0.16em] text-amber/55">代价</p>
                    <p class="mt-1.5 text-[11.5px] leading-relaxed text-white/45">{{ adr.cost }}</p>
                  </div>
                </div>
              </div>
            </article>
          </RevealOnScroll>
        </div>
      </div>
    </section>

    <!-- ───────────────────────── anti-patterns ───────────────────────── -->
    <section class="section-pad border-t border-white/[0.06]">
      <div class="shell">
        <SectionHeading
          index="01.5"
          kicker="Anti-patterns"
          title="那些看起来像整洁架构的东西"
          lead="目录结构可以复制，依赖方向不能。以下六种症状，出现任何一种都说明边界已经漏水。"
        />

        <div class="mt-12 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          <RevealOnScroll v-for="(item, i) in antiPatterns" :key="item.title" :delay="i * 0.04">
            <div class="group h-full rounded-xl border border-white/[0.07] bg-white/[0.015] p-5 transition-colors duration-300 hover:border-rose/20 hover:bg-white/[0.03]">
              <div class="flex items-center justify-between">
                <span class="font-mono text-[9.5px] uppercase tracking-[0.16em] text-rose/45">anti-pattern</span>
                <span class="font-mono text-[10px] text-white/15">{{ String(i + 1).padStart(2, '0') }}</span>
              </div>
              <h3 class="mt-3 font-display text-[15.5px] font-medium text-white/90">{{ item.title }}</h3>
              <div class="mt-4 space-y-3">
                <div>
                  <p class="font-mono text-[9px] uppercase tracking-[0.14em] text-rose/40">症状</p>
                  <p class="mt-1 text-[11.5px] leading-relaxed text-white/40">{{ item.symptom }}</p>
                </div>
                <div class="border-t border-white/[0.06] pt-3">
                  <p class="font-mono text-[9px] uppercase tracking-[0.14em] text-lime/45">处方</p>
                  <p class="mt-1 text-[11.5px] leading-relaxed text-white/50">{{ item.fix }}</p>
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>

    <ChapterNav current="/architecture" />
  </div>
</template>
