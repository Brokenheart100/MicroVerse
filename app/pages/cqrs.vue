<script setup lang="ts">
import { ArrowRight, Database, Gauge, RefreshCw, ShieldCheck, XCircle } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { consistencyRows, cqrsSamples, whenNotCqrs, wolverineMiddleware, writeFlow } from '~/data/cqrs'

useSeoMeta({
  title: 'CQRS · 读写分离的边界',
  description: '命令与查询各走一条路径：写侧保护不变式，读侧为界面裁剪，中间靠事件同步。',
})

const activeSample = ref(cqrsSamples[0]!.id)
const sample = computed(() => cqrsSamples.find((item) => item.id === activeSample.value) ?? cqrsSamples[0]!)

const writeConcerns = ['不变式、事务边界、幂等', '聚合根 + 领域事件 + Outbox', '写入量小，纵向扩展']
const readConcerns = ['查询形状、延迟、分页', '反规范化的投影表，可冗余', '读取量大，横向扩展']

const rebuildSteps = [
  { step: '01', title: '新增投影器', detail: '从事件流的起点开始消费，写入 order_details_v2，与旧表并存。' },
  { step: '02', title: '回放与校验', detail: '重放历史事件，对比新旧表的行数与关键字段，确认无偏差。' },
  { step: '03', title: '切换读路径', detail: '查询端点切到 v2，保留旧表一个发布周期用于回滚。' },
  { step: '04', title: '退役旧投影', detail: '删除旧表与旧消费者；投影器版本号写入部署清单。' },
]
</script>

<template>
  <div>
    <PageHeader
      index="03"
      kicker="Command Query Responsibility Segregation"
      title="读写分离，不是两套代码"
      lead="命令改变状态，查询返回形状。它们共享同一个领域模型与同一条事件流，却在存储、扩展与失败模式上各自独立。"
      :meta="['写侧：强一致', '读侧：最终一致', '同步：集成事件']"
    />

    <section class="shell pb-16">
      <div class="grid gap-5 lg:grid-cols-2">
        <RevealOnScroll>
          <article class="panel group h-full overflow-hidden p-6 sm:p-8">
            <div class="flex items-center justify-between">
              <span class="chip border-ion/40 bg-ion/10 text-ion-soft">WRITE SIDE</span>
              <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">commands</span>
            </div>
            <h2 class="mt-6 font-display text-2xl font-medium tracking-tight text-white sm:text-3xl">
              为正确性而设计
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-mist">
              一个命令要么完整成功，要么完全不发生。写模型只回答一个问题：这次状态改变是否合法？
            </p>
            <ul class="mt-6 space-y-3">
              <li v-for="item in writeConcerns" :key="item" class="flex items-start gap-3 text-sm text-mist">
                <ShieldCheck class="mt-0.5 size-4 shrink-0 text-lime" />
                {{ item }}
              </li>
            </ul>
            <div class="mt-7 flex flex-wrap gap-2 font-mono text-[10px] text-faint">
              <span class="rounded border border-line px-2 py-1">POST /orders</span>
              <span class="rounded border border-line px-2 py-1">Wolverine</span>
              <span class="rounded border border-line px-2 py-1">EF Core</span>
              <span class="rounded border border-line px-2 py-1">Outbox</span>
            </div>
            <div class="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-ion/15 blur-3xl transition-opacity group-hover:opacity-100" />
          </article>
        </RevealOnScroll>

        <RevealOnScroll :delay="0.08">
          <article class="panel group h-full overflow-hidden p-6 sm:p-8">
            <div class="flex items-center justify-between">
              <span class="chip border-aqua/40 bg-aqua/10 text-aqua">READ SIDE</span>
              <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">queries</span>
            </div>
            <h2 class="mt-6 font-display text-2xl font-medium tracking-tight text-white sm:text-3xl">
              为形状而设计
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-mist">
              查询不是“加载聚合再挑字段”。它直接读一张为界面准备好的表，一条 SQL 返回整个页面所需的数据。
            </p>
            <ul class="mt-6 space-y-3">
              <li v-for="item in readConcerns" :key="item" class="flex items-start gap-3 text-sm text-mist">
                <Gauge class="mt-0.5 size-4 shrink-0 text-aqua" />
                {{ item }}
              </li>
            </ul>
            <div class="mt-7 flex flex-wrap gap-2 font-mono text-[10px] text-faint">
              <span class="rounded border border-line px-2 py-1">GET /orders/{id}</span>
              <span class="rounded border border-line px-2 py-1">Dapper</span>
              <span class="rounded border border-line px-2 py-1">order_details</span>
              <span class="rounded border border-line px-2 py-1">read replica</span>
            </div>
            <div class="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-aqua/10 blur-3xl" />
          </article>
        </RevealOnScroll>
      </div>

      <div class="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-line/80 px-5 py-4">
        <p class="text-sm text-faint">
          <span class="text-mist">同一个真相：</span>写侧产生事件，读侧消费事件。两侧不共享表，也不共享事务。
        </p>
        <div class="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
          <Database class="size-3.5 text-ion-soft" />
          write db
          <ArrowRight class="size-3.5" />
          <RefreshCw class="size-3.5 text-aqua" />
          projection
          <ArrowRight class="size-3.5" />
          <Database class="size-3.5 text-aqua" />
          read db
        </div>
      </div>
    </section>

    <section class="shell pb-20">
      <RevealOnScroll>
        <SectionHeading
          kicker="The pipeline"
          title="横切关注点，不进入用例"
          lead="Wolverine 的中间件在编译期织入：请求穿过可观测性、校验、事务，最后才触达业务；没有运行时反射管道，也不需要实现接口或注册管道。"
          index="3.1"
        />
      </RevealOnScroll>

      <div class="mt-10 grid gap-6 lg:grid-cols-[1.4fr,1fr]">
        <RevealOnScroll>
          <PipelinePlayer />
        </RevealOnScroll>

        <RevealOnScroll :delay="0.1">
          <div class="panel h-full p-6">
            <div class="flex items-center justify-between">
              <h3 class="font-display text-lg text-white">中间件顺序很重要</h3>
              <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">middleware</span>
            </div>
            <p class="mt-2 text-[13px] leading-relaxed text-faint">
              可观测性包住最外层；校验必须在事务之前；事务必须在处理器之前。Wolverine 在编译期生成这条链。
            </p>
            <ol class="mt-6 space-y-5">
              <li v-for="middleware in wolverineMiddleware" :key="middleware.name" class="flex gap-4">
                <span class="font-mono text-[11px] text-ion-soft">{{ middleware.order }}</span>
                <div class="min-w-0 border-l border-line/70 pl-4">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-mono text-[12px] text-mist">{{ middleware.name }}</span>
                    <span class="rounded-full border border-line px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-faint">
                      {{ middleware.scope }}
                    </span>
                  </div>
                  <p class="mt-1 text-[12px] leading-relaxed text-faint">{{ middleware.note }}</p>
                </div>
              </li>
            </ol>
          </div>
        </RevealOnScroll>
      </div>
    </section>

    <section class="shell pb-20">
      <RevealOnScroll>
        <SectionHeading
          kicker="Implementation"
          title="四种角色，四段代码"
          lead="命令、中间件、查询、投影器。每一段都只做一件事，且可以被单独测试。"
          index="3.2"
        />
      </RevealOnScroll>

      <RevealOnScroll :delay="0.08">
        <div class="mt-10">
          <div class="flex gap-1 overflow-x-auto border-b border-line pb-px">
            <button
              v-for="item in cqrsSamples"
              :key="item.id"
              type="button"
              class="relative shrink-0 px-4 py-3 text-left text-[13px] font-medium transition-colors"
              :class="activeSample === item.id ? 'text-white' : 'text-faint hover:text-mist'"
              @click="activeSample = item.id"
            >
              {{ item.label }}
              <Motion
                v-if="activeSample === item.id"
                as="span"
                layout-id="cqrs-sample-tab"
                class="absolute inset-x-3 -bottom-px h-0.5 bg-gradient-to-r from-ion to-aqua"
              />
            </button>
          </div>

          <p class="mt-5 max-w-3xl text-sm leading-relaxed text-mist">{{ sample.note }}</p>

          <div class="mt-5">
            <CodeBlock
              :key="sample.id"
              :code="sample.code"
              :filename="sample.file"
              :max-height="620"
            />
          </div>
        </div>
      </RevealOnScroll>
    </section>

    <section class="shell pb-20">
      <RevealOnScroll>
        <SectionHeading
          kicker="Consistency"
          title="接受延迟，但要说清延迟"
          lead="CQRS 不制造最终一致，它只是把一致性窗口显式化。下面每一行都应该是产品与工程共同签字的口径。"
          index="3.3"
        />
      </RevealOnScroll>

      <RevealOnScroll :delay="0.08">
        <div class="scroll-thin mt-10 overflow-x-auto rounded-2xl border border-line">
          <table class="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr class="border-b border-line bg-white/[0.03]">
                <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-faint">操作</th>
                <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-faint">写侧</th>
                <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-faint">读侧</th>
                <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-faint">预期延迟</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in consistencyRows"
                :key="row.action"
                class="border-b border-line/60 transition-colors last:border-0 hover:bg-white/[0.02]"
              >
                <td class="px-5 py-4 text-sm font-medium text-white">{{ row.action }}</td>
                <td class="px-5 py-4 text-[13px] text-mist">{{ row.write }}</td>
                <td class="px-5 py-4 text-[13px] text-mist">{{ row.read }}</td>
                <td class="px-5 py-4">
                  <span class="rounded-full border border-aqua/30 bg-aqua/[0.07] px-2.5 py-1 font-mono text-[10px] text-aqua">
                    {{ row.lag }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </RevealOnScroll>

      <RevealOnScroll :delay="0.1">
        <div class="mt-5 grid gap-5 lg:grid-cols-[1.1fr,1fr]">
          <div class="panel p-6 sm:p-7">
            <h3 class="font-display text-lg text-white">重建读模型，是常态不是事故</h3>
            <p class="mt-2 text-[13px] leading-relaxed text-faint">
              投影逻辑改了怎么办？不要 ALTER 线上表硬改。新增一张表，回放事件，切流量，删旧表。
            </p>
            <ol class="mt-6 space-y-4">
              <li v-for="step in rebuildSteps" :key="step.step" class="flex gap-4">
                <span class="font-mono text-[11px] text-aqua">{{ step.step }}</span>
                <div class="border-l border-line/70 pl-4">
                  <p class="text-[13px] font-medium text-mist">{{ step.title }}</p>
                  <p class="mt-0.5 text-[12px] leading-relaxed text-faint">{{ step.detail }}</p>
                </div>
              </li>
            </ol>
          </div>

          <div class="panel flex flex-col justify-between overflow-hidden p-6 sm:p-7">
            <div>
              <h3 class="font-display text-lg text-white">写侧流程</h3>
              <p class="mt-2 text-[13px] leading-relaxed text-faint">
                从 HTTP 到事件，一共七步；任何一步失败，事务都不会部分提交。
              </p>
            </div>
            <ol class="mt-6 flex flex-wrap gap-2">
              <li
                v-for="(step, index) in writeFlow"
                :key="step.id"
                class="flex items-center gap-2"
              >
                <span
                  class="rounded-lg border px-2.5 py-1.5 font-mono text-[10px]"
                  :style="{ borderColor: `${step.color}44`, color: step.color, backgroundColor: `${step.color}0d` }"
                >
                  {{ step.label }}
                </span>
                <ArrowRight v-if="index < writeFlow.length - 1" class="size-3 text-faint/60" />
              </li>
            </ol>
            <p class="mt-6 border-t border-line/60 pt-4 text-[12px] leading-relaxed text-faint">
              注意：<span class="text-mist">Outbox 与业务写入同一事务</span>，读侧因此永远不会看到“命令成功但事件丢失”的状态。
            </p>
          </div>
        </div>
      </RevealOnScroll>
    </section>

    <section class="shell pb-20">
      <RevealOnScroll>
        <SectionHeading
          kicker="When not to"
          title="什么时候不要 CQRS"
          lead="模式有成本：多一张表、多一个消费者、多一段延迟。以下场景，收益通常覆盖不了成本。"
          index="3.4"
        />
      </RevealOnScroll>

      <div class="mt-10 grid gap-4 sm:grid-cols-2">
        <RevealOnScroll v-for="(item, index) in whenNotCqrs" :key="item.title" :delay="index * 0.06">
          <div class="panel-hover h-full rounded-2xl border border-line bg-panel/60 p-6">
            <div class="flex items-start gap-3">
              <XCircle class="mt-0.5 size-4 shrink-0 text-rose/80" />
              <div>
                <h3 class="text-sm font-medium text-white">{{ item.title }}</h3>
                <p class="mt-1.5 text-[13px] leading-relaxed text-faint">{{ item.detail }}</p>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>

    <ChapterNav current="/cqrs" />
  </div>
</template>
