<script setup lang="ts">
import { dependencyRules as rawDependencyRules } from '~/data/architecture'

const { tr, localize } = useContent()
const dependencyRules = localize(rawDependencyRules)
</script>

<template>
  <section id="dependency" class="section-pad border-t border-white/[0.06] scroll-mt-24">
    <div class="shell">
      <SectionHeading
        index="01.1"
        kicker="The dependency rule"
        :title="tr('允许、禁止，以及为什么')"
        :lead="tr('一条规则要能被审查，就必须写成「谁可以引用谁」的形式。下表直接对应架构测试里的断言。')"
      />

      <div class="mt-12 overflow-hidden rounded-2xl border border-white/[0.08]">
        <div class="hidden grid-cols-[150px_1.05fr_1fr_1.15fr] gap-6 border-b border-white/[0.08] bg-white/[0.03] px-6 py-3 font-mono text-[9px] uppercase tracking-[0.18em] text-faint lg:grid">
          <span>Project</span>
          <span>May reference</span>
          <span>Must not reference</span>
          <span>Why it matters</span>
        </div>
        <RevealOnScroll v-for="(rule, i) in dependencyRules" :key="rule.from" :delay="i * 0.05">
          <div class="group grid gap-4 border-b border-white/[0.06] px-5 py-5 transition-colors duration-300 last:border-b-0 hover:bg-white/[0.025] lg:grid-cols-[150px_1.05fr_1fr_1.15fr] lg:items-start lg:gap-6 lg:px-6">
            <div class="flex items-center gap-2.5">
              <span class="font-mono text-[10px] text-faint">0{{ i + 1 }}</span>
              <span class="font-mono text-[13px] text-white/90">{{ rule.from }}</span>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <UBadge
                v-for="item in rule.allowed"
                :key="item"
                color="success"
                variant="subtle"
                class="rounded-md border border-lime/15 bg-lime/[0.05] px-2 py-1 font-mono text-[10px] font-normal normal-case tracking-normal text-lime ring-0"
              >{{ item }}</UBadge>
            </div>
            <p class="font-mono text-[10.5px] leading-relaxed text-rose">{{ rule.forbidden }}</p>
            <p class="text-[12px] leading-relaxed text-mist">{{ rule.note }}</p>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  </section>
</template>
