<script setup lang="ts">
import {
  consistencyRows as rawConsistencyRows,
  rebuildSteps as rawRebuildSteps,
  writeFlow as rawWriteFlow,
} from '~/data/cqrs'

const { tr, localize } = useContent()
const consistencyRows = localize(rawConsistencyRows)
const rebuildSteps = localize(rawRebuildSteps)
const writeFlow = localize(rawWriteFlow)
</script>

<template>
  <section class="shell pb-20">
    <RevealOnScroll>
      <SectionHeading kicker="Consistency" :title="tr('接受延迟，但要说清延迟')" :lead="tr('CQRS 不制造最终一致，它只是把一致性窗口显式化。下面每一行都应该是产品与工程共同签字的口径。')"
        index="3.3" />
    </RevealOnScroll>

    <RevealOnScroll :delay="0.08">
      <div
        class="mt-10 overflow-x-auto rounded-2xl border border-line [scrollbar-width:thin] [scrollbar-color:var(--nx-scroll-thumb)_transparent] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--nx-scroll-thumb)]">
        <table class="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr class="border-b border-line bg-white/[0.03]">
              <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-faint">{{ tr('操作') }}</th>
              <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-faint">{{ tr('写侧') }}</th>
              <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-faint">{{ tr('读侧') }}</th>
              <th class="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-faint">{{ tr('预期延迟') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in consistencyRows" :key="row.action"
              class="border-b border-line/60 transition-colors last:border-0 hover:bg-white/[0.02]">
              <td class="px-5 py-4 text-sm font-medium text-white">{{ row.action }}</td>
              <td class="px-5 py-4 text-[13px] text-mist">{{ row.write }}</td>
              <td class="px-5 py-4 text-[13px] text-mist">{{ row.read }}</td>
              <td class="px-5 py-4">
                <UBadge color="info" variant="subtle"
                  class="px-2.5 py-1 font-mono text-[10px] font-normal leading-[15px] normal-case tracking-normal">
                  {{ row.lag }}
                </UBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </RevealOnScroll>

    <RevealOnScroll :delay="0.1">
      <div class="mt-5 grid gap-5 lg:grid-cols-[1.1fr,1fr]">
        <UCard :ui="{ body: 'p-6 sm:p-7' }">
          <h3 class="font-display text-lg text-white">{{ tr('重建读模型，是常态不是事故') }}</h3>
          <p class="mt-2 text-[13px] leading-relaxed text-faint">
            {{ tr('投影逻辑改了怎么办？不要 ALTER 线上表硬改。新增一张表，回放事件，切流量，删旧表。') }}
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
        </UCard>

        <UCard class="flex flex-col" :ui="{ body: 'flex flex-1 flex-col justify-between p-6 sm:p-7' }">
          <div>
            <h3 class="font-display text-lg text-white">{{ tr('写侧流程') }}</h3>
            <p class="mt-2 text-[13px] leading-relaxed text-faint">
              {{ tr('从 HTTP 到事件，一共七步；任何一步失败，事务都不会部分提交。') }}
            </p>
          </div>
          <ol class="mt-6 flex flex-wrap gap-2">
            <li v-for="(step, index) in writeFlow" :key="step.id" class="flex items-center gap-2">
              <UBadge color="neutral" variant="subtle"
                class="rounded-lg border bg-transparent px-2.5 py-1.5 font-mono text-[10px] font-normal leading-[15px] normal-case tracking-normal ring-0"
                :style="{ borderColor: withAlpha(step.color, 27), color: step.color, backgroundColor: withAlpha(step.color, 5) }">
                {{ step.label }}
              </UBadge>
              <UIcon v-if="index < writeFlow.length - 1" name="i-lucide-arrow-right" class="size-3 text-faint/60" />
            </li>
          </ol>
          <p class="mt-6 border-t border-line/60 pt-4 text-[12px] leading-relaxed text-faint">
            {{ tr('注意：') }}<span class="text-mist">{{ tr('Outbox 与业务写入同一事务') }}</span>{{ tr('，读侧因此永远不会看到“命令成功但事件丢失”的状态。') }}
          </p>
        </UCard>
      </div>
    </RevealOnScroll>
  </section>
</template>
