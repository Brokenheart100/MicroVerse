<script setup lang="ts">
import { Check, Minus } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { categories, rejected, stackItems, versions, type StackCategory } from '~/data/stack'

useSeoMeta({
  title: '技术栈 · 选型即约束',
  description: 'Aurora Commerce 的 .NET 技术栈：运行时、接口、数据、消息、可观测性、测试与交付的完整取舍。',
})

const filter = ref<'all' | StackCategory>('all')

const filtered = computed(() =>
  filter.value === 'all' ? stackItems : stackItems.filter((item) => item.category === filter.value),
)

const categoryById = computed(() =>
  Object.fromEntries(categories.map((category) => [category.id, category])),
)

function countOf(id: StackCategory) {
  return stackItems.filter((item) => item.category === id).length
}

const reasons = [
  {
    title: '性能是可预测的',
    detail: 'Span<T> / Memory<T> 减少分配，Native AOT 缩短冷启动；gRPC 走 HTTP/2 多路复用。没有魔法，只有可测量的取舍。',
    metric: 'AOT · SIMD · HTTP/2',
  },
  {
    title: '类型系统能承载领域',
    detail: 'record、nullable、模式匹配、强类型 ID。让“非法状态不可表达”，而不是靠 code review 记住规则。',
    metric: 'C# 14 · nullable',
  },
  {
    title: '一套工具链走到底',
    detail: 'dotnet build / test / format / publish；Web、Worker、CLI、测试共用 BCL 与包管理。',
    metric: 'SDK · MSBuild',
  },
  {
    title: '云原生是内建的',
    detail: '健康检查、配置、DI、限流、OpenTelemetry、Aspire 编排都是官方组件，不需要胶水层。',
    metric: 'Aspire · OTel',
  },
]

const rules = [
  'Domain 项目不引用任何基础设施 NuGet 包',
  '一个聚合 = 一个事务边界',
  '聚合之间只通过 ID 引用，不持有对象',
  '查询不加载聚合，直接读投影',
  '跨上下文只通过集成事件通信',
  '不使用分布式事务与 2PC',
  '每个消息消费者必须幂等',
  '每个远程调用都必须有超时',
  '领域事件在事务提交后发布',
  '架构规则写成测试，进 CI 强制执行',
]
</script>

<template>
  <div>
    <PageHeader
      index="05"
      kicker="Stack & Opinions"
      title="选型即约束"
      lead="技术栈不是品牌墙。每一个包都带来能力，也带来升级、漏洞与团队学习成本。这一页记录我们选了什么，以及拒绝了什么。"
      :meta="['30 个选型', '12 条版本基线', '8 个类别']"
    />

    <section class="shell pb-16">
      <RevealOnScroll>
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class="rounded-full border px-3.5 py-1.5 text-[12px] transition-all"
              :class="filter === 'all'
                ? 'border-white/25 bg-white/10 text-white'
                : 'border-line text-faint hover:border-white/20 hover:text-mist'"
              @click="filter = 'all'"
            >
              全部
              <span class="ml-1.5 font-mono text-[10px] text-faint">{{ stackItems.length }}</span>
            </button>
            <button
              v-for="category in categories"
              :key="category.id"
              type="button"
              class="rounded-full border px-3.5 py-1.5 text-[12px] transition-all"
              :style="filter === category.id
                ? { borderColor: `${category.color}88`, backgroundColor: `${category.color}18`, color: category.color }
                : {}"
              :class="filter === category.id ? '' : 'border-line text-faint hover:border-white/20 hover:text-mist'"
              @click="filter = category.id"
            >
              {{ category.label }}
              <span class="ml-1.5 font-mono text-[10px] opacity-70">{{ countOf(category.id) }}</span>
            </button>
          </div>
          <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
            {{ filtered.length }} items
          </p>
        </div>
      </RevealOnScroll>

      <div class="relative mt-8">
        <TransitionGroup
          tag="div"
          name="stack"
          class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <Motion
            v-for="(item, index) in filtered"
            :key="item.name"
            layout
            :initial="{ opacity: 0, y: 14 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.35, delay: Math.min(index * 0.02, 0.2) }"
            class="group relative flex h-full flex-col rounded-2xl border border-line bg-panel/60 p-5 transition-colors duration-300 hover:border-white/20"
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <p
                  class="font-mono text-[9px] uppercase tracking-[0.2em]"
                  :style="{ color: categoryById[item.category]?.color }"
                >
                  {{ categoryById[item.category]?.en }}
                </p>
                <h3 class="mt-1.5 text-[15px] font-medium text-white">{{ item.name }}</h3>
              </div>
              <span
                class="shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px]"
                :style="{
                  borderColor: `${categoryById[item.category]?.color}44`,
                  color: categoryById[item.category]?.color,
                }"
              >
                {{ item.version }}
              </span>
            </div>

            <p class="mt-3 text-[12.5px] leading-relaxed text-mist">{{ item.role }}</p>
            <p class="mt-3 border-t border-line/60 pt-3 text-[11.5px] leading-relaxed text-faint">{{ item.why }}</p>

            <div class="mt-auto flex items-center justify-between pt-4">
              <span
                v-if="item.tag"
                class="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-mist"
              >
                {{ item.tag }}
              </span>
              <span v-else class="font-mono text-[9px] text-faint/50">—</span>
              <span class="font-mono text-[9px] uppercase tracking-[0.18em] text-faint/60">
                {{ categoryById[item.category]?.label }}
              </span>
            </div>

            <span
              class="pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity group-hover:opacity-100"
              :style="{ background: `linear-gradient(90deg, transparent, ${categoryById[item.category]?.color}88, transparent)` }"
            />
          </Motion>
        </TransitionGroup>
      </div>
    </section>

    <section class="shell pb-16">
      <RevealOnScroll>
        <SectionHeading
          kicker="Why .NET"
          title="为什么是这套运行时"
          lead="不是因为熟悉，而是它同时满足四个约束：性能、领域表达、工具一致性、云原生交付。"
          index="5.1"
        />
      </RevealOnScroll>

      <div class="mt-10 grid gap-4 sm:grid-cols-2">
        <RevealOnScroll v-for="(reason, index) in reasons" :key="reason.title" :delay="index * 0.05">
          <div class="panel h-full p-6">
            <div class="flex items-center justify-between">
              <span class="font-mono text-[9px] uppercase tracking-[0.2em] text-faint">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="rounded-full border border-line px-2.5 py-0.5 font-mono text-[9px] text-aqua">{{ reason.metric }}</span>
            </div>
            <h3 class="mt-4 font-display text-lg text-white">{{ reason.title }}</h3>
            <p class="mt-2 text-[12.5px] leading-relaxed text-faint">{{ reason.detail }}</p>
          </div>
        </RevealOnScroll>
      </div>
    </section>

    <section class="shell pb-16">
      <RevealOnScroll>
        <SectionHeading
          kicker="Version baseline"
          title="把版本写进仓库"
          lead="示例基线；真实项目由 Directory.Packages.props 统一管理，升级时一次改版本、全仓验证。"
          index="5.2"
        />
      </RevealOnScroll>

      <RevealOnScroll :delay="0.08">
        <div class="scroll-thin mt-10 overflow-x-auto rounded-2xl border border-line">
          <table class="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr class="border-b border-line bg-white/[0.03]">
                <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-faint">组件</th>
                <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-faint">包</th>
                <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-faint">版本</th>
                <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-faint">渠道</th>
                <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-faint">备注</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in versions"
                :key="row.package"
                class="border-b border-line/60 last:border-0 hover:bg-white/[0.02]"
              >
                <td class="px-5 py-3.5 text-[13px] text-white">{{ row.component }}</td>
                <td class="px-5 py-3.5 font-mono text-[11px] text-ion-soft">{{ row.package }}</td>
                <td class="px-5 py-3.5 font-mono text-[11px] text-mist">{{ row.version }}</td>
                <td class="px-5 py-3.5">
                  <span
                    class="rounded-full border px-2 py-0.5 font-mono text-[9px]"
                    :class="row.channel === 'LTS'
                      ? 'border-lime/40 bg-lime/[0.07] text-lime'
                      : 'border-line text-faint'"
                  >
                    {{ row.channel }}
                  </span>
                </td>
                <td class="px-5 py-3.5 text-[12px] text-faint">{{ row.note }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </RevealOnScroll>
    </section>

    <section class="shell pb-16">
      <RevealOnScroll>
        <SectionHeading
          kicker="Rejected"
          title="我们拒绝了什么"
          lead="技术选型的另一半是“不选”。这些方案不是不好，而是在这个约束下收益覆盖不了成本。"
          index="5.3"
        />
      </RevealOnScroll>

      <div class="mt-10 space-y-3">
        <RevealOnScroll v-for="(item, index) in rejected" :key="item.name" :delay="index * 0.04">
          <div class="group grid gap-4 rounded-2xl border border-line bg-panel/50 p-5 transition-colors hover:border-rose/25 sm:grid-cols-[200px,1fr,1fr] sm:items-start sm:p-6">
            <div class="flex items-center gap-2.5">
              <Minus class="size-3.5 text-rose/70" />
              <h3 class="text-[14px] font-medium text-white">{{ item.name }}</h3>
            </div>
            <div>
              <p class="font-mono text-[9px] uppercase tracking-[0.18em] text-rose/60">why not</p>
              <p class="mt-1.5 text-[12.5px] leading-relaxed text-faint">{{ item.reason }}</p>
            </div>
            <div class="rounded-xl border border-lime/15 bg-lime/[0.03] p-3.5">
              <p class="font-mono text-[9px] uppercase tracking-[0.18em] text-lime/70">instead</p>
              <p class="mt-1.5 text-[12.5px] leading-relaxed text-mist">{{ item.instead }}</p>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>

    <section class="shell pb-20">
      <RevealOnScroll>
        <div class="panel overflow-hidden">
          <div class="border-b border-line/70 px-6 py-6">
            <p class="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">non-negotiable</p>
            <h2 class="mt-2 font-display text-2xl text-white">十条不可协商的规则</h2>
            <p class="mt-2 max-w-2xl text-[13px] leading-relaxed text-faint">
              前五条保护边界，后五条保护运行时。第 1 条与第 10 条由 NetArchTest 在 CI 中强制执行。
            </p>
          </div>
          <div class="grid sm:grid-cols-2">
            <div
              v-for="(rule, index) in rules"
              :key="rule"
              class="flex items-start gap-4 border-b border-line/50 px-6 py-4 last:border-0 sm:odd:border-r"
            >
              <span class="mt-0.5 font-mono text-[10px] text-ion-soft">{{ String(index + 1).padStart(2, '0') }}</span>
              <div class="flex items-start gap-2.5">
                <Check class="mt-0.5 size-3.5 shrink-0 text-lime/80" />
                <p class="text-[12.5px] leading-relaxed text-mist">{{ rule }}</p>
              </div>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </section>

    <ChapterNav current="/stack" />
  </div>
</template>

<style scoped>
.stack-move {
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.stack-enter-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.stack-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.stack-leave-active {
  display: none;
}
</style>
