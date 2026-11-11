<script setup lang="ts">
import {
  ArrowRight,
  Database,
  Gauge,
  Inbox,
  RefreshCw,
  ShieldAlert,
  Timer,
} from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { distributedSamples, fallacies, policies } from '~/data/distributed'

useSeoMeta({
  title: '分布式 · 边界、消息与失败',
  description: '服务拓扑、Saga 补偿、Outbox/Inbox、弹性策略与分布式追踪：让失败成为设计的一部分。',
})

const activeSample = ref(distributedSamples[0]!.id)
const sample = computed(
  () => distributedSamples.find((item) => item.id === activeSample.value) ?? distributedSamples[0]!,
)

const syncPoints = ['读查询与用户等待的结果', '必须立即拒绝的校验（如库存不足）', '延迟预算明确且可超时']
const asyncPoints = ['改变另一个上下文的状态', '通知、投影、审计等派生动作', '可以重试、可以延迟的集成']

const decisions = [
  {
    title: '需要立刻告诉用户结果',
    choice: '同步查询',
    detail: '加超时、熔断、降级快照。同步只用于“读”，不用于跨上下文写入。',
    tone: 'aqua',
  },
  {
    title: '要改变另一个上下文',
    choice: '异步命令 / 事件',
    detail: '发消息、立即返回 202 或本地事务成功；对方失败由重试与补偿收敛。',
    tone: 'ion',
  },
  {
    title: '需要跨上下文强一致',
    choice: '重新划边界',
    detail: '多数“必须强一致”其实是聚合划错了。先问：这两个状态是否必须一起变？',
    tone: 'amber',
  },
]

const sagaNotes = [
  { title: '编排 vs 协同', detail: '订单履约使用 MassTransit 状态机编排；简单流程可用事件协同，但必须能回答“现在到哪一步”。' },
  { title: '补偿必须幂等', detail: '补偿也会超时、重试、重复投递。ReleaseStock(OrderId) 执行两次与一次结果相同。' },
  { title: '语义锁', detail: 'Saga 进行中的订单处于 Pending，拒绝并发修改；状态机持久化在 ordering.saga_state。' },
  { title: '超时即补偿', detail: '库存预留带 15 分钟 TTL；即使 Saga 进程崩溃，过期预留也会被自动释放。' },
]
</script>

<template>
  <div>
    <PageHeader
      index="04"
      kicker="Distributed Systems"
      title="分布式不是免费午餐"
      lead="把单体拆成服务，只是把方法调用换成了网络调用。延迟、分区、重复投递与部分失败，从此成为日常。这一章讲怎么与它们共处。"
      :meta="['8 个服务', '同步读 / 异步写', '至少一次 + 幂等']"
    />

    <section class="shell pb-16">
      <RevealOnScroll>
        <SectionHeading
          kicker="Topology"
          title="先画边界，再画箭头"
          lead="箭头不是依赖装饰：每一条都代表一个会超时、会失败、需要被观测的远程调用。"
          index="4.1"
        />
      </RevealOnScroll>
      <RevealOnScroll :delay="0.08">
        <div class="mt-10">
          <ServiceTopology />
        </div>
      </RevealOnScroll>

      <div class="mt-6 grid gap-4 lg:grid-cols-2">
        <RevealOnScroll>
          <div class="panel h-full p-6">
            <div class="flex items-center gap-2">
              <Timer class="size-4 text-aqua" />
              <h3 class="font-display text-lg text-white">同步：简单，但耦合时间</h3>
            </div>
            <ul class="mt-4 space-y-2.5">
              <li v-for="point in syncPoints" :key="point" class="flex gap-3 text-[13px] text-mist">
                <span class="mt-1.5 size-1 shrink-0 rounded-full bg-aqua" />
                {{ point }}
              </li>
            </ul>
            <p class="mt-5 border-t border-line/60 pt-4 text-[12px] leading-relaxed text-faint">
              同步链路的可用性是乘法：99.9% × 99.9% × 99.9% ≈ 99.7%。每多一跳，预算就少一截。
            </p>
          </div>
        </RevealOnScroll>

        <RevealOnScroll :delay="0.07">
          <div class="panel h-full p-6">
            <div class="flex items-center gap-2">
              <RefreshCw class="size-4 text-ion-soft" />
              <h3 class="font-display text-lg text-white">异步：解耦，但需要收敛</h3>
            </div>
            <ul class="mt-4 space-y-2.5">
              <li v-for="point in asyncPoints" :key="point" class="flex gap-3 text-[13px] text-mist">
                <span class="mt-1.5 size-1 shrink-0 rounded-full bg-ion-soft" />
                {{ point }}
              </li>
            </ul>
            <p class="mt-5 border-t border-line/60 pt-4 text-[12px] leading-relaxed text-faint">
              异步不会消灭失败，只会把失败推迟。必须有重试、死信队列、幂等消费者与可观测的积压。
            </p>
          </div>
        </RevealOnScroll>
      </div>
    </section>

    <section class="shell pb-16">
      <RevealOnScroll>
        <div class="panel overflow-hidden">
          <div class="border-b border-line/70 px-6 py-5">
            <p class="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">decision rules</p>
            <h3 class="mt-1.5 font-display text-xl text-white">同步还是异步？按这三个问题选</h3>
          </div>
          <div class="divide-y divide-line/60">
            <div
              v-for="(rule, index) in decisions"
              :key="rule.title"
              class="grid gap-3 px-6 py-5 sm:grid-cols-[auto,1fr,auto] sm:items-center"
            >
              <span class="font-mono text-[11px] text-faint">{{ String(index + 1).padStart(2, '0') }}</span>
              <div>
                <p class="text-sm font-medium text-white">{{ rule.title }}</p>
                <p class="mt-1 text-[12.5px] leading-relaxed text-faint">{{ rule.detail }}</p>
              </div>
              <span
                class="w-fit rounded-full border px-3 py-1 font-mono text-[10px]"
                :class="{
                  'border-aqua/40 bg-aqua/[0.07] text-aqua': rule.tone === 'aqua',
                  'border-ion/40 bg-ion/10 text-ion-soft': rule.tone === 'ion',
                  'border-amber/40 bg-amber/[0.07] text-amber': rule.tone === 'amber',
                }"
              >
                {{ rule.choice }}
              </span>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </section>

    <section class="shell pb-16">
      <RevealOnScroll>
        <SectionHeading
          kicker="Saga"
          title="没有分布式事务，只有补偿"
          lead="每一步本地事务提交后，整个流程才完成了一半；另一半是：失败时如何把已经发生的事撤销。"
          index="4.2"
        />
      </RevealOnScroll>

      <RevealOnScroll :delay="0.08">
        <div class="mt-10">
          <SagaPlayer />
        </div>
      </RevealOnScroll>

      <div class="mt-5 grid gap-4 sm:grid-cols-2">
        <RevealOnScroll v-for="(note, index) in sagaNotes" :key="note.title" :delay="index * 0.05">
          <div class="panel-hover h-full rounded-2xl border border-line bg-panel/60 p-5">
            <h4 class="text-[13px] font-medium text-white">{{ note.title }}</h4>
            <p class="mt-1.5 text-[12.5px] leading-relaxed text-faint">{{ note.detail }}</p>
          </div>
        </RevealOnScroll>
      </div>
    </section>

    <section class="shell pb-16">
      <RevealOnScroll>
        <SectionHeading
          kicker="Outbox / Inbox"
          title="事务与消息，只能选一个真相"
          lead="数据库提交与消息发布无法原子完成。Outbox 把“要发的消息”写进同一个事务，再用至少一次投递换取不丢。"
          index="4.3"
        />
      </RevealOnScroll>

      <RevealOnScroll :delay="0.08">
        <div class="mt-10 grid items-stretch gap-3 lg:grid-cols-[1fr,auto,1fr,auto,1fr]">
          <div class="panel p-5">
            <div class="flex items-center gap-2">
              <Database class="size-4 text-lime" />
              <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">01 · one transaction</span>
            </div>
            <h4 class="mt-3 text-sm font-medium text-white">业务写入 + Outbox</h4>
            <div class="mt-4 space-y-2 font-mono text-[10.5px]">
              <div class="rounded-lg border border-lime/25 bg-lime/[0.05] px-3 py-2 text-lime">INSERT orders …</div>
              <div class="rounded-lg border border-lime/25 bg-lime/[0.05] px-3 py-2 text-lime">INSERT order_lines …</div>
              <div class="rounded-lg border border-aqua/25 bg-aqua/[0.05] px-3 py-2 text-aqua">INSERT outbox_messages …</div>
              <div class="pt-1 text-center text-faint">COMMIT</div>
            </div>
          </div>

          <div class="hidden items-center justify-center lg:flex">
            <ArrowRight class="size-4 text-faint" />
          </div>

          <div class="panel p-5">
            <div class="flex items-center gap-2">
              <RefreshCw class="size-4 text-aqua" />
              <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">02 · relay</span>
            </div>
            <h4 class="mt-3 text-sm font-medium text-white">后台转发器</h4>
            <p class="mt-2 text-[12px] leading-relaxed text-faint">
              轮询未处理行，投递到 Broker，成功标记 ProcessedAt；失败按指数退避重试。
            </p>
            <div class="mt-4 rounded-lg border border-aqua/25 bg-aqua/[0.05] px-3 py-2 font-mono text-[10.5px] text-aqua">
              order-events / OrderPlaced
            </div>
            <p class="mt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">at-least-once · 可能重复</p>
          </div>

          <div class="hidden items-center justify-center lg:flex">
            <ArrowRight class="size-4 text-faint" />
          </div>

          <div class="panel p-5">
            <div class="flex items-center gap-2">
              <Inbox class="size-4 text-ion-soft" />
              <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">03 · consumer</span>
            </div>
            <h4 class="mt-3 text-sm font-medium text-white">Inbox 去重</h4>
            <p class="mt-2 text-[12px] leading-relaxed text-faint">
              以 MessageId 为主键先写 Inbox；已存在则直接跳过。去重与投影写在同一个本地事务。
            </p>
            <div class="mt-4 rounded-lg border border-ion/25 bg-ion/[0.06] px-3 py-2 font-mono text-[10.5px] text-ion-soft">
              if (seen) return; → projection
            </div>
            <p class="mt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">exactly-once effect</p>
          </div>
        </div>
      </RevealOnScroll>

      <RevealOnScroll :delay="0.1">
        <div class="mt-4 flex items-start gap-3 rounded-2xl border border-rose/25 bg-rose/[0.05] px-5 py-4">
          <ShieldAlert class="mt-0.5 size-4 shrink-0 text-rose" />
          <p class="text-[12.5px] leading-relaxed text-mist">
            <span class="font-medium text-rose">反模式：</span>
            先 <code class="font-mono text-[11px] text-rose">Publish</code> 再 <code class="font-mono text-[11px] text-rose">SaveChanges</code>。
            进程在两步之间崩溃，消息已经发出，订单却没有落库；消费者查不到订单，重试也无法修复。
          </p>
        </div>
      </RevealOnScroll>

      <RevealOnScroll :delay="0.06">
        <div class="mt-8">
          <div class="flex gap-1 overflow-x-auto border-b border-line pb-px">
            <button
              v-for="item in distributedSamples"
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
                layout-id="dist-sample-tab"
                class="absolute inset-x-3 -bottom-px h-0.5 bg-gradient-to-r from-ion to-aqua"
              />
            </button>
          </div>
          <p class="mt-5 max-w-3xl text-sm leading-relaxed text-mist">{{ sample.note }}</p>
          <div class="mt-5">
            <CodeBlock :key="sample.id" :code="sample.code" :filename="sample.file" :max-height="560" />
          </div>
        </div>
      </RevealOnScroll>
    </section>

    <section class="shell pb-16">
      <RevealOnScroll>
        <SectionHeading
          kicker="Resilience"
          title="假设一切都会失败"
          lead="弹性不是加一个 Polly 包，而是为每个依赖写下明确的预算：等多久、试几次、什么时候放弃、失败给用户看什么。"
          index="4.4"
        />
      </RevealOnScroll>

      <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <RevealOnScroll v-for="(policy, index) in policies" :key="policy.title" :delay="index * 0.05">
          <div class="panel-hover flex h-full flex-col rounded-2xl border border-line bg-panel/60 p-5">
            <div class="flex items-center justify-between">
              <h3 class="font-display text-base text-white">{{ policy.title }}</h3>
              <Gauge class="size-4 text-faint" />
            </div>
            <p class="mt-2 font-mono text-[10.5px] text-aqua">{{ policy.metric }}</p>
            <p class="mt-3 text-[12.5px] leading-relaxed text-faint">{{ policy.detail }}</p>
          </div>
        </RevealOnScroll>
      </div>
    </section>

    <section class="shell pb-16">
      <RevealOnScroll>
        <SectionHeading
          kicker="Observability"
          title="一次请求，八个跨度"
          lead="日志告诉你发生了什么，指标告诉你正在发生什么，追踪告诉你时间花在了哪一跳。"
          index="4.5"
        />
      </RevealOnScroll>

      <RevealOnScroll :delay="0.08">
        <div class="mt-10">
          <TraceWaterfall />
        </div>
      </RevealOnScroll>

      <div class="mt-5 grid gap-4 sm:grid-cols-3">
        <div class="panel p-5">
          <p class="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">propagate</p>
          <p class="mt-2 text-[12.5px] leading-relaxed text-mist">
            W3C <code class="font-mono text-[11px] text-aqua">traceparent</code> 由网关注入，HTTP 与消息头全程透传。
          </p>
        </div>
        <div class="panel p-5">
          <p class="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">correlate</p>
          <p class="mt-2 text-[12.5px] leading-relaxed text-mist">
            OrderId、SagaId、CorrelationId 写入日志作用域；跨服务按 ID 聚合，而不是 grep 时间戳。
          </p>
        </div>
        <div class="panel p-5">
          <p class="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">alert</p>
          <p class="mt-2 text-[12.5px] leading-relaxed text-mist">
            告警看 SLO：下单成功率、P95 延迟、Outbox 积压、Saga 停滞时长。不要给每个异常都配告警。
          </p>
        </div>
      </div>
    </section>

    <section class="shell pb-20">
      <RevealOnScroll>
        <SectionHeading
          kicker="Fallacies"
          title="分布式计算的八个谬误"
          lead="每一条都被真实事故验证过。把它们贴在架构评审的墙上。"
          index="4.6"
        />
      </RevealOnScroll>

      <div class="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <RevealOnScroll v-for="(item, index) in fallacies" :key="item.claim" :delay="(index % 4) * 0.04">
          <div class="h-full rounded-2xl border border-line bg-panel/50 p-4">
            <p class="font-mono text-[9px] text-rose/70">FALLACY {{ String(index + 1).padStart(2, '0') }}</p>
            <h3 class="mt-2 text-[13px] font-medium text-white">{{ item.claim }}</h3>
            <p class="mt-2 text-[11.5px] leading-relaxed text-faint">{{ item.reality }}</p>
          </div>
        </RevealOnScroll>
      </div>
    </section>

    <ChapterNav current="/distributed" />
  </div>
</template>
