<script setup lang="ts">
import { decisions as rawDecisions } from '~/data/distributed'

const { tr, localize } = useContent()
const decisions = localize(rawDecisions)

function decisionColor(tone: string): 'info' | 'primary' | 'warning' {
  if (tone === 'aqua') return 'info'
  if (tone === 'ion') return 'primary'
  return 'warning'
}
</script>

<template>
  <section class="shell pb-16">
    <RevealOnScroll>
      <UCard :ui="{ body: 'p-0 sm:p-0' }">
        <div class="border-b border-line/70 px-6 py-5">
          <p class="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">decision rules</p>
          <h3 class="mt-1.5 font-display text-xl text-white">{{ tr('同步还是异步？按这三个问题选') }}</h3>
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
            <UBadge
              :color="decisionColor(rule.tone)"
              variant="subtle"
              class="w-fit px-3 py-1 font-mono text-[10px] font-normal leading-[15px] normal-case tracking-normal"
            >
              {{ rule.choice }}
            </UBadge>
          </div>
        </div>
      </UCard>
    </RevealOnScroll>
  </section>
</template>
