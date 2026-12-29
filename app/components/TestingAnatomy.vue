<script setup lang="ts">
import { shippedCancelTestSnippet, testAnatomy } from '~/data/testing'

// 四步各配一个强调色：Arrange(ion) → Act(aqua) → Assert(lime) → Name(amber)。
const stepTones = [
  {
    chip: 'border-ion/30 bg-ion/[0.08] text-ion-soft',
    label: 'text-ion-soft',
    edge: 'via-ion/60',
    card: 'hover:border-ion/30',
  },
  {
    chip: 'border-aqua/30 bg-aqua/[0.08] text-aqua',
    label: 'text-aqua',
    edge: 'via-aqua/60',
    card: 'hover:border-aqua/30',
  },
  {
    chip: 'border-lime/30 bg-lime/[0.08] text-lime',
    label: 'text-lime',
    edge: 'via-lime/60',
    card: 'hover:border-lime/30',
  },
  {
    chip: 'border-amber/30 bg-amber/[0.08] text-amber',
    label: 'text-amber',
    edge: 'via-amber/60',
    card: 'hover:border-amber/30',
  },
] as const

const tone = (index: number) => stepTones[index] ?? stepTones[0]
</script>

<template>
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <RevealOnScroll>
        <SectionHeading
          index="07.3"
          kicker="Anatomy of a test"
          title="一个好测试，先失败，再说明为什么"
          lead="测试不是给实现写注释，而是给行为写规格。看 OrderTests.cs 里最短的拒绝分支：Arrange 只搭必要状态，Act 只做一次状态迁移，Assert 同时验证结果、原因与最终状态。"
        />
      </RevealOnScroll>

      <div class="mt-12 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-10">
        <div class="min-w-0">
          <div class="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-0.5">
            <p class="font-mono text-[9px] uppercase tracking-[0.2em] text-faint">Arrange · Act · Assert · Name</p>
            <span class="hidden font-mono text-[9px] text-faint/60 sm:inline">one behavior, four steps</span>
          </div>

          <div class="space-y-3">
            <RevealOnScroll v-for="(step, i) in testAnatomy" :key="step.index" :delay="0.05 + i * 0.05">
              <UCard
                class="group relative rounded-xl transition-colors duration-300"
                :class="tone(i).card"
                :ui="{ body: 'relative p-4 sm:p-5' }"
              >
                <span
                  aria-hidden="true"
                  class="pointer-events-none absolute inset-y-3 left-0 w-px bg-gradient-to-b from-transparent to-transparent"
                  :class="tone(i).edge"
                />
                <div class="flex items-start gap-3.5 sm:gap-4">
                  <span
                    class="grid size-9 shrink-0 place-items-center rounded-lg border font-mono text-[11px] leading-none tracking-[0.04em]"
                    :class="tone(i).chip"
                  >{{ step.index }}</span>
                  <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span class="font-mono text-[10.5px] uppercase tracking-[0.2em]" :class="tone(i).label">{{ step.label }}</span>
                      <span class="text-[11.5px] text-white/35">{{ step.en }}</span>
                      <UIcon name="i-lucide-corner-down-right" class="ml-auto size-3.5 shrink-0 self-center text-white/15 transition-colors duration-300 group-hover:text-white/35" />
                    </div>
                    <h3 class="mt-1.5 font-display text-[15.5px] font-medium leading-snug text-white/90 sm:text-base">{{ step.title }}</h3>
                    <p class="mt-2 text-[12.5px] leading-relaxed text-white/45">{{ step.detail }}</p>
                  </div>
                </div>
              </UCard>
            </RevealOnScroll>
          </div>
        </div>

        <RevealOnScroll class="min-w-0" :delay="0.1">
          <div class="mb-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <p class="font-mono text-[9px] uppercase tracking-[0.2em] text-faint">Canonical test slice · [Fact]</p>
            <span class="hidden font-mono text-[9px] text-faint/60 sm:inline">OrderTests · shipped → cancel</span>
          </div>

          <CodeBlock
            :code="shippedCancelTestSnippet"
            filename="tests/Nexus.Ordering.Domain.Tests/Orders/OrderTests.cs"
            :max-height="460"
          />

          <div class="mt-4 rounded-2xl border border-white/[0.07] bg-white/[0.015] p-4 sm:p-5">
            <div class="flex items-start gap-3">
              <span class="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-aqua/20 bg-aqua/[0.07] text-aqua">
                <UIcon name="i-lucide-badge-info" class="size-3.5" />
              </span>
              <div class="min-w-0">
                <h3 class="font-display text-[15px] font-medium text-white/90">为什么先断言 IsFailure，再断言 Error？</h3>
                <p class="mt-1.5 text-[12px] leading-relaxed text-white/45">
                  三条断言各锁一件事：<code class="font-mono text-[11px] text-lime/80">IsFailure</code> 确认被拒绝，<code class="font-mono text-[11px] text-aqua/80">Error</code> 确认理由是 <code class="font-mono text-[11px] text-aqua/80">CannotCancel</code>，<code class="font-mono text-[11px] text-lime/80">Status</code> 确认聚合仍是 Shipped。规则失守先撞上第一条，错误映射错了才轮到第二条——失败时第一行就指出哪层规格先失守。
                </p>
              </div>
            </div>

            <div class="mt-4 overflow-hidden rounded-xl border border-rose/15 bg-rose/[0.035]">
              <div class="flex items-center justify-between gap-3 border-b border-rose/10 px-3.5 py-2">
                <span class="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-rose/60">
                  <UIcon name="i-lucide-triangle-alert" class="size-3" />
                  Shouldly · 失败输出
                </span>
                <UBadge color="error" variant="subtle" size="xs">示意</UBadge>
              </div>
              <pre class="overflow-x-auto px-3.5 py-2.5 font-mono text-[10.5px] leading-[1.75] text-rose/80"><code>FAIL  Cancel_after_shipped_is_rejected
  result.IsFailure
    should be True, but was False</code></pre>
            </div>
          </div>
        </RevealOnScroll>
      </div>

      <RevealOnScroll :delay="0.12">
        <div class="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
          <p class="flex items-start gap-2 text-[12px] leading-relaxed text-faint">
            <UIcon name="i-lucide-flask-conical" class="mt-0.5 size-3.5 shrink-0 text-aqua/70" />
            <span>这里只解剖最短的拒绝分支；完整测试见下一节样例与 <code class="font-mono text-[11px] text-aqua/80">/code</code> 规范源。</span>
          </p>
          <UButton
            to="/code"
            color="neutral"
            variant="ghost"
            size="sm"
            trailing-icon="i-lucide-arrow-right"
            label="打开 /code 规范源"
            class="px-0 text-[12.5px] text-white/55 hover:bg-transparent hover:text-white"
          />
        </div>
      </RevealOnScroll>
    </div>
  </section>
</template>
