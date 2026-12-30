<script setup lang="ts">
import { Motion } from 'motion-v'
import { requestSteps as rawRequestSteps, stepNotes as rawStepNotes } from '~/data/home'

const { tr, localize } = useContent()
const localePath = useLocalePath()
const requestSteps = localize(rawRequestSteps)
const stepNotes = localize(rawStepNotes)

const activeStep = ref(0)
const stepsHovered = ref(false)
let stepTimer: ReturnType<typeof setInterval> | undefined

function progressHeight(index: number) {
  return `calc(${(index / (requestSteps.length - 1)) * 100}% - 24px)`
}

onMounted(() => {
  stepTimer = setInterval(() => {
    if (!stepsHovered.value) activeStep.value = (activeStep.value + 1) % requestSteps.length
  }, 2400)
})
onBeforeUnmount(() => stepTimer && clearInterval(stepTimer))
</script>

<template>
  <!-- ───────────────────────── request pipeline ───────────────────────── -->
  <section class="section-pad border-t border-white/[0.06]">
    <div class="shell">
      <div class="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div class="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading index="02" kicker="Anatomy of a request" :title="tr('一次下单，穿过七层')"
            :lead="tr('从 HTTP 到投影表，追踪一个命令的完整旅程。每一层只知道自己该知道的事。')" />
          <div class="mt-8 space-y-4">
            <div class="flex gap-3">
              <UIcon name="i-lucide-check" class="mt-0.5 h-4 w-4 shrink-0 text-lime/70" />
              <p class="text-[13px] leading-relaxed text-mist">
                <span class="text-white/85">{{ tr('写路径') }}</span>{{ ' — ' }}{{ tr('端点 → 命令 → 处理器 → 聚合 → 工作单元，同步且事务化。') }}
              </p>
            </div>
            <div class="flex gap-3">
              <UIcon name="i-lucide-check" class="mt-0.5 h-4 w-4 shrink-0 text-aqua/70" />
              <p class="text-[13px] leading-relaxed text-mist">
                <span class="text-white/85">{{ tr('跨服务') }}</span>{{ ' — ' }}{{ tr('领域事件写入 Outbox，由转发器异步投递，绝不在事务里发消息。') }}
              </p>
            </div>
            <div class="flex gap-3">
              <UIcon name="i-lucide-check" class="mt-0.5 h-4 w-4 shrink-0 text-ion-soft/70" />
              <p class="text-[13px] leading-relaxed text-mist">
                <span class="text-white/85">{{ tr('读路径') }}</span>{{ ' — ' }}{{ tr('投影器幂等消费，维护查询表；查询不经过聚合。') }}
              </p>
            </div>
          </div>
          <UButton :to="localePath('/cqrs')" color="neutral" variant="ghost" size="sm" trailing-icon="i-lucide-arrow-right"
            :label="tr('查看完整 CQRS 流程')"
            class="mt-8 px-0 text-[12.5px] text-mist hover:bg-transparent hover:text-white" />
        </div>

        <UCard class="relative" :ui="{ body: 'p-5 sm:p-7' }" @pointerenter="stepsHovered = true"
          @pointerleave="stepsHovered = false">
          <div
            class="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_50%_at_80%_0%,color-mix(in_srgb,var(--nx-cyan)_10%,transparent),transparent_70%)]" />
          <div class="relative">
            <div class="mb-5 flex items-center justify-between">
              <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">command trace</span>
              <span class="flex items-center gap-2 font-mono text-[10px] text-lime/80">
                <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-lime" /> live
              </span>
            </div>

            <div class="relative">
              <div class="absolute bottom-4 left-[15px] top-4 w-px bg-white/[0.08]" />
              <div
                class="absolute left-[15px] top-4 w-px bg-gradient-to-b from-lime/80 to-aqua/40 transition-all duration-500"
                :style="{ height: progressHeight(activeStep) }" />
              <UButton v-for="(step, i) in requestSteps" :key="step.id" color="neutral" variant="ghost" block
                class="group relative items-center gap-4 rounded-xl px-1 py-3 text-left transition-colors duration-300 hover:bg-white/[0.05]"
                :ui="{ base: 'justify-start gap-4 rounded-xl px-1 py-3 hover:bg-white/[0.05]', label: 'min-w-0 flex-1 whitespace-normal' }"
                @click="activeStep = i">
                <span
                  class="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] transition-all duration-300"
                  :class="activeStep === i
                    ? 'border-lime/50 bg-lime/10 text-lime shadow-[0_0_20px_-4px_color-mix(in_srgb,var(--color-lime)_50%,transparent)]'
                    : 'border-white/10 bg-ink text-faint group-hover:border-white/25'
                    ">
                  {{ String(i + 1).padStart(2, '0') }}
                </span>
                <span class="min-w-0 flex-1">
                  <span class="flex flex-wrap items-baseline gap-x-2.5">
                    <span class="font-mono text-[13px] text-white/85">{{ step.label }}</span>
                    <span class="font-mono text-[9.5px] uppercase tracking-[0.14em] text-faint">{{ step.detail
                    }}</span>
                  </span>
                  <Motion as="span" :initial="false"
                    :animate="{ height: activeStep === i ? 'auto' : 0, opacity: activeStep === i ? 1 : 0 }"
                    :transition="{ duration: 0.3 }" class="block overflow-hidden">
                    <span class="mt-1 block max-w-lg text-[11.5px] leading-relaxed text-mist">{{
                      stepNotes[step.id] }}</span>
                  </Motion>
                </span>
                <UIcon name="i-lucide-arrow-right" class="h-3.5 w-3.5 shrink-0 transition-all duration-300"
                  :class="activeStep === i ? 'text-lime/70' : 'text-faint/70'" />
              </UButton>
            </div>
          </div>
        </UCard>
      </div>
    </div>
  </section>
</template>
