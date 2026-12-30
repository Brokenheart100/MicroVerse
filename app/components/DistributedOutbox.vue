<script setup lang="ts">
import { computed, ref } from 'vue'
import { distributedSamples as rawDistributedSamples } from '~/data/distributed'
import { sampleTabUi } from '~/utils/sampleTabs'

const { tr, localize } = useContent()
const distributedSamples = localize(rawDistributedSamples)

const activeSample = ref<string | number>(distributedSamples[0]!.id)
const sample = computed(
  () => distributedSamples.find((item) => item.id === activeSample.value) ?? distributedSamples[0]!,
)

const sampleTabs = computed(() => distributedSamples.map((item) => ({ label: item.label, value: item.id })))
</script>

<template>
  <section class="shell pb-16">
    <RevealOnScroll>
      <SectionHeading
        kicker="Outbox / Inbox"
        :title="tr('事务与消息，只能选一个真相')"
        :lead="tr('数据库提交与消息发布无法原子完成。Outbox 把“要发的消息”写进同一个事务，再用至少一次投递换取不丢。')"
        index="4.3"
      />
    </RevealOnScroll>

    <RevealOnScroll :delay="0.08">
      <div class="mt-10 grid items-stretch gap-3 lg:grid-cols-[1fr,auto,1fr,auto,1fr]">
        <UCard :ui="{ body: 'p-5 sm:p-5' }">
          <div class="flex items-center gap-2">
            <UIcon name="i-lucide-database" class="size-4 text-lime" />
            <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">01 · one transaction</span>
          </div>
          <h4 class="mt-3 text-sm font-medium text-white">{{ tr('业务写入 + Outbox') }}</h4>
          <div class="mt-4 space-y-2 font-mono text-[10.5px]">
            <div class="rounded-lg border border-lime/25 bg-lime/[0.05] px-3 py-2 text-lime">INSERT orders …</div>
            <div class="rounded-lg border border-lime/25 bg-lime/[0.05] px-3 py-2 text-lime">INSERT order_lines …</div>
            <div class="rounded-lg border border-aqua/25 bg-aqua/[0.05] px-3 py-2 text-aqua">INSERT outbox_messages …</div>
            <div class="pt-1 text-center text-faint">COMMIT</div>
          </div>
        </UCard>

        <div class="hidden items-center justify-center lg:flex">
          <UIcon name="i-lucide-arrow-right" class="size-4 text-faint" />
        </div>

        <UCard :ui="{ body: 'p-5 sm:p-5' }">
          <div class="flex items-center gap-2">
            <UIcon name="i-lucide-refresh-cw" class="size-4 text-aqua" />
            <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">02 · relay</span>
          </div>
          <h4 class="mt-3 text-sm font-medium text-white">{{ tr('后台转发器') }}</h4>
          <p class="mt-2 text-[12px] leading-relaxed text-faint">
            {{ tr('轮询未处理行，投递到 Broker，成功标记 ProcessedAt；失败按指数退避重试。') }}
          </p>
          <div class="mt-4 rounded-lg border border-aqua/25 bg-aqua/[0.05] px-3 py-2 font-mono text-[10.5px] text-aqua">
            order-events / OrderPlaced
          </div>
          <p class="mt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">{{ tr('at-least-once · 可能重复') }}</p>
        </UCard>

        <div class="hidden items-center justify-center lg:flex">
          <UIcon name="i-lucide-arrow-right" class="size-4 text-faint" />
        </div>

        <UCard :ui="{ body: 'p-5 sm:p-5' }">
          <div class="flex items-center gap-2">
            <UIcon name="i-lucide-inbox" class="size-4 text-ion-soft" />
            <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">03 · consumer</span>
          </div>
          <h4 class="mt-3 text-sm font-medium text-white">{{ tr('Inbox 去重') }}</h4>
          <p class="mt-2 text-[12px] leading-relaxed text-faint">
            {{ tr('以 MessageId 为主键先写 Inbox；已存在则直接跳过。去重与投影写在同一个本地事务。') }}
          </p>
          <div class="mt-4 rounded-lg border border-ion/25 bg-ion/[0.06] px-3 py-2 font-mono text-[10.5px] text-ion-soft">
            if (seen) return; → projection
          </div>
          <p class="mt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">exactly-once effect</p>
        </UCard>
      </div>
    </RevealOnScroll>

    <RevealOnScroll :delay="0.1">
      <UAlert
        color="error"
        variant="subtle"
        icon="i-lucide-shield-alert"
        class="mt-4 gap-3 rounded-2xl border border-rose/25 bg-rose/[0.05] px-5 py-4 ring-0"
        :ui="{
          icon: 'mt-0.5 size-4 shrink-0 text-rose',
          description: 'text-[12.5px] leading-relaxed text-mist',
        }"
      >
        <template #description>
          <p>
            <span class="font-medium text-rose">{{ tr('反模式：') }}</span>
            {{ tr('先') }} <code class="font-mono text-[11px] text-rose">Publish</code> {{ tr('再') }} <code class="font-mono text-[11px] text-rose">SaveChanges</code>{{ tr('。') }}
            {{ tr('进程在两步之间崩溃，消息已经发出，订单却没有落库；消费者查不到订单，重试也无法修复。') }}
          </p>
        </template>
      </UAlert>
    </RevealOnScroll>

    <RevealOnScroll :delay="0.06">
      <div class="mt-8">
        <UTabs
          v-model="activeSample"
          :items="sampleTabs"
          :content="false"
          variant="link"
          color="primary"
          :ui="sampleTabUi"
        />
        <p class="mt-5 max-w-3xl text-sm leading-relaxed text-mist">{{ sample.note }}</p>
        <div class="mt-5">
          <CodeBlock :key="sample.id" :code="sample.code" :filename="sample.file" :max-height="560" />
        </div>
      </div>
    </RevealOnScroll>
  </section>
</template>
