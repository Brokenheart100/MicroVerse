<script setup lang="ts">
import { Motion } from 'motion-v'
import { heroStats as rawHeroStats } from '~/data/home'

const { tr, localize } = useContent()
const localePath = useLocalePath()
const heroStats = localize(rawHeroStats)
</script>

<template>
  <!-- ───────────────────────── hero ───────────────────────── -->
  <section class="relative overflow-hidden pb-16 pt-32 sm:pb-24 sm:pt-40">
    <div
      class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_srgb,var(--nx-ion)_14%,transparent),transparent_70%)]" />
    <div class="shell">
      <div class="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
        <div>
          <Motion :initial="{ opacity: 0, y: 14 }" :animate="{ opacity: 1, y: 0 }" :transition="{ duration: 0.6 }"
            class="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-2 pr-4 backdrop-blur">
            <UBadge color="primary" variant="soft" size="xs" class="px-2.5 py-1 text-[9.5px] tracking-[0.16em]">v1.0</UBadge>
            <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-mist">Nexus · Architecture
              Atlas</span>
            <span class="relative flex h-1.5 w-1.5">
              <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-60" />
              <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" />
            </span>
          </Motion>

          <Motion :initial="{ opacity: 0, y: 22 }" :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }">
            <h1
              class="mt-7 font-display text-[clamp(2.9rem,6.2vw,4.85rem)] font-semibold leading-[0.94] tracking-[-0.045em]">
              <span class="block text-white/95">{{ tr('让架构') }}</span>
              <span
                class="block bg-gradient-to-r from-white via-ion-soft to-aqua bg-clip-text pb-1 text-transparent">{{ tr('可以被看见') }}</span>
            </h1>
          </Motion>

          <Motion :initial="{ opacity: 0, y: 18 }" :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.8, delay: 0.18 }">
            <p class="mt-6 max-w-xl text-[15px] leading-relaxed text-mist sm:text-base">
              {{ tr('一个可交互的 .NET 微服务蓝图。整洁架构划定依赖方向，DDD 划定边界，CQRS 分离读写，依赖倒置让核心与基础设施彻底解耦。') }}
            </p>
            <p class="mt-3 max-w-xl text-[13.5px] leading-relaxed text-faint">
              {{ tr('Aurora Commerce · 7 个限界上下文 · 从 HTTP 端点一直读到 Outbox 表。') }}
            </p>
          </Motion>

          <Motion :initial="{ opacity: 0, y: 18 }" :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.8, delay: 0.28 }" class="mt-9 flex flex-wrap items-center gap-3">
            <UButton
              :to="localePath('/architecture')"
              color="neutral"
              variant="solid"
              size="lg"
              trailing-icon="i-lucide-arrow-right"
              :label="tr('开始探索架构')"
              class="group px-6 py-3 text-[13.5px] font-medium hover:-translate-y-0.5 hover:bg-white hover:text-void"
            />
            <UButton
              :to="localePath('/code')"
              color="neutral"
              variant="ghost"
              size="lg"
              trailing-icon="i-lucide-arrow-up-right"
              :label="tr('直接读 C# 代码')"
              class="border border-white/12 bg-white/[0.03] px-6 py-3 text-[13.5px] text-white/75 backdrop-blur hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
            />
          </Motion>

          <Motion :initial="{ opacity: 0 }" :animate="{ opacity: 1 }" :transition="{ duration: 1, delay: 0.5 }"
            class="mt-12 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/[0.08] pt-6 sm:grid-cols-4">
            <div v-for="stat in heroStats" :key="stat.label">
              <p class="font-display text-2xl font-semibold tracking-tight text-white sm:text-[28px]">{{ stat.value }}
              </p>
              <p class="mt-1 text-[11.5px] text-mist">{{ stat.label }}</p>
              <p class="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-faint">{{ stat.note }}</p>
            </div>
          </Motion>
        </div>

        <Motion :initial="{ opacity: 0, scale: 0.94 }" :animate="{ opacity: 1, scale: 1 }"
          :transition="{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }" class="relative">
          <HeroLayers />
        </Motion>
      </div>
    </div>

    <div
      class="pointer-events-none absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
      <span class="font-mono text-[9px] uppercase tracking-[0.35em] text-faint">scroll</span>
      <span class="h-8 w-px bg-gradient-to-b from-white/40 to-transparent" />
    </div>
  </section>
</template>
