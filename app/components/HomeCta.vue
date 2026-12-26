<template>
  <!-- ───────────────────────── CTA ───────────────────────── -->
  <section class="pb-24 pt-8 sm:pb-32">
    <div class="shell">
      <RevealOnScroll>
        <div
          class="relative overflow-hidden rounded-3xl border border-white/[0.09] px-6 py-14 text-center sm:px-12 sm:py-20">
          <div
            class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(70%_120%_at_50%_0%,rgba(124,92,255,0.22),transparent_65%)]" />
          <div
            class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50%_80%_at_80%_100%,rgba(34,211,238,0.10),transparent_60%)]" />
          <div
            class="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.055)_1px,transparent_1px)] bg-[size:64px_64px] opacity-40 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_10%,transparent_75%)]" />
          <p class="font-mono text-[10px] uppercase tracking-[0.28em] text-aqua/70">start here</p>
          <h2
            class="mx-auto mt-5 max-w-2xl font-display text-[clamp(1.9rem,4vw,3rem)] font-medium leading-[1.08] tracking-tight text-white">
            从一条依赖规则开始，<br class="hidden sm:block" />重构你对系统的理解。
          </h2>
          <p class="mx-auto mt-5 max-w-xl text-[13.5px] leading-relaxed text-mist">
            不需要安装任何东西。所有图、代码、时序都可以在浏览器里点开。
          </p>
          <div class="mt-9 flex flex-wrap items-center justify-center gap-3">
            <UButton to="/architecture" color="neutral" variant="solid" size="lg" trailing-icon="i-lucide-arrow-right"
              label="进入第一章 · 架构"
              class="group px-7 py-3 text-[13.5px] font-medium hover:bg-lime hover:text-void" />
            <UButton to="/stack" color="neutral" variant="ghost" size="lg" label="浏览 .NET 技术栈"
              class="border border-white/12 px-7 py-3 text-[13.5px] text-white/70 hover:border-white/30 hover:bg-white/[0.04] hover:text-white" />
          </div>
          <p class="mt-8 font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/20">
            Nuxt 4 · Nuxt UI · Motion · .NET 10 · Clean Architecture · DDD · CQRS
          </p>
        </div>
      </RevealOnScroll>
    </div>
  </section>
</template>
