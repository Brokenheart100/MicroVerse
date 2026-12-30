<script setup lang="ts">
import { rules as rawRules } from '~/data/stack'

const { tr, localize } = useContent()
const rules = localize(rawRules)
</script>

<template>
  <section class="shell pb-20">
    <RevealOnScroll>
      <UCard :ui="{
        header: 'border-b border-line/70 p-6',
        body: 'p-0 sm:p-0',
      }">
        <template #header>
          <p class="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">non-negotiable</p>
          <h2 class="mt-2 font-display text-2xl text-white">{{ tr('十条不可协商的规则') }}</h2>
          <p class="mt-2 max-w-2xl text-[13px] leading-relaxed text-mist/90">
            {{ tr('前五条保护边界，后五条保护运行时。第 1 条与第 10 条由 NetArchTest 在 CI 中强制执行。') }}
          </p>
        </template>
        <div class="grid sm:grid-cols-2">
          <div v-for="(rule, index) in rules" :key="rule"
            class="flex items-start gap-4 border-b border-line/50 px-6 py-4 last:border-0 sm:odd:border-r">
            <span class="mt-0.5 font-mono text-[10px] text-ion-soft">{{ String(index + 1).padStart(2, '0') }}</span>
            <div class="flex items-start gap-2.5">
              <UIcon name="i-lucide-check" class="mt-0.5 size-3.5 shrink-0 text-lime" />
              <p class="text-[12.5px] leading-relaxed text-mist">{{ rule }}</p>
            </div>
          </div>
        </div>
      </UCard>
    </RevealOnScroll>
  </section>
</template>
