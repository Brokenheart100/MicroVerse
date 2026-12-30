<script setup lang="ts">
const { tr } = useContent()
const localePath = useLocalePath()
</script>

<template>
  <!-- ───────────────────────── CTA ───────────────────────── -->
  <section class="pb-24 pt-8 sm:pb-32">
    <div class="shell">
      <RevealOnScroll>
        <div
          class="relative isolate overflow-hidden rounded-3xl border border-white/[0.09] bg-ink/72 bg-gradient-to-b from-white/[0.04] to-white/[0.01] px-6 py-14 text-center shadow-[0_30px_100px_-60px_var(--nx-card-shadow)] backdrop-blur-xl sm:px-12 sm:py-20">
          <div
            class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(70%_120%_at_50%_0%,color-mix(in_srgb,var(--nx-ion)_20%,transparent),transparent_65%)]" />
          <div
            class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50%_80%_at_80%_100%,color-mix(in_srgb,var(--nx-cyan)_12%,transparent),transparent_60%)]" />
          <div
            class="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--nx-grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--nx-grid-line)_1px,transparent_1px)] bg-[size:64px_64px] opacity-70 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_10%,transparent_75%)] dark:opacity-40" />
          <p class="font-mono text-[10px] uppercase tracking-[0.28em] text-aqua">start here</p>
          <h2
            class="mx-auto mt-5 max-w-2xl font-display text-[clamp(1.9rem,4vw,3rem)] font-medium leading-[1.08] tracking-tight text-white">
            {{ tr('从一条依赖规则开始，') }}<br class="hidden sm:block" />{{ ' ' }}{{ tr('重构你对系统的理解。') }}
          </h2>
          <p class="mx-auto mt-5 max-w-xl text-[13.5px] leading-relaxed text-mist">
            {{ tr('不需要安装任何东西。所有图、代码、时序都可以在浏览器里点开。') }}
          </p>
          <div class="mt-9 flex flex-wrap items-center justify-center gap-3">
            <UButton :to="localePath('/architecture')" color="neutral" variant="solid" size="lg" trailing-icon="i-lucide-arrow-right"
              :label="tr('进入第一章 · 架构')"
              class="group px-7 py-3 text-[13.5px] font-medium hover:bg-lime hover:text-void" />
            <UButton :to="localePath('/stack')" color="neutral" variant="ghost" size="lg" :label="tr('浏览 .NET 技术栈')"
              class="border border-white/12 px-7 py-3 text-[13.5px] text-white/70 hover:border-white/30 hover:bg-white/[0.04] hover:text-white" />
          </div>
          <p class="mt-8 font-mono text-[9.5px] uppercase tracking-[0.2em] text-faint">
            Nuxt 4 · Nuxt UI · Motion · .NET 10 · Clean Architecture · DDD · CQRS
          </p>
        </div>
      </RevealOnScroll>
    </div>
  </section>
</template>
