<script setup lang="ts">
import { ArrowUp, ArrowUpRight } from 'lucide-vue-next'
import { siteNav } from '~/data/nav'

const year = 2026

function toTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="relative mt-32 overflow-hidden border-t border-white/8">
    <div class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ion/60 to-transparent" />
    <div class="pointer-events-none absolute -top-40 left-1/2 h-80 w-[900px] -translate-x-1/2 rounded-full bg-ion/10 blur-[120px]" />

    <div class="shell relative pb-10 pt-16">
      <div class="grid gap-14 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <AppLogo />
          <p class="mt-6 max-w-md text-[15px] leading-relaxed text-mist">
            NEXUS 是一个<strong class="font-medium text-white/90">可交互的架构蓝本</strong>：用动画、代码与决策记录，把分布式 .NET
            系统中的整洁架构、DDD、CQRS 与依赖倒置讲透。
          </p>
          <div class="mt-7 flex flex-wrap gap-2">
            <span class="chip">.NET 10 LTS</span>
            <span class="chip">EF Core 10</span>
            <span class="chip">Aspire</span>
            <span class="chip">MassTransit</span>
            <span class="chip">OpenTelemetry</span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-8">
          <div>
            <p class="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">章节</p>
            <ul class="mt-4 space-y-3">
              <li v-for="item in siteNav" :key="item.to">
                <NuxtLink :to="item.to" class="link-underline text-[14px] text-mist transition-colors hover:text-white">
                  {{ item.label }}
                </NuxtLink>
              </li>
            </ul>
          </div>
          <div>
            <p class="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">延伸</p>
            <ul class="mt-4 space-y-3">
              <li>
                <a
                  href="https://learn.microsoft.com/dotnet/architecture/microservices/"
                  target="_blank"
                  rel="noopener"
                  class="group inline-flex items-center gap-1 text-[14px] text-mist transition-colors hover:text-white"
                >
                  .NET 微服务指南
                  <ArrowUpRight class="h-3.5 w-3.5 text-faint transition-colors group-hover:text-aqua" />
                </a>
              </li>
              <li>
                <a
                  href="https://martinfowler.com/bliki/CQRS.html"
                  target="_blank"
                  rel="noopener"
                  class="group inline-flex items-center gap-1 text-[14px] text-mist transition-colors hover:text-white"
                >
                  Fowler · CQRS
                  <ArrowUpRight class="h-3.5 w-3.5 text-faint transition-colors group-hover:text-aqua" />
                </a>
              </li>
              <li>
                <a
                  href="https://learn.microsoft.com/dotnet/aspire/"
                  target="_blank"
                  rel="noopener"
                  class="group inline-flex items-center gap-1 text-[14px] text-mist transition-colors hover:text-white"
                >
                  .NET Aspire
                  <ArrowUpRight class="h-3.5 w-3.5 text-faint transition-colors group-hover:text-aqua" />
                </a>
              </li>
              <li>
                <NuxtLink to="/code" class="link-underline text-[14px] text-mist transition-colors hover:text-white">
                  代码目录
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div class="hairline-x mt-14" />

      <div class="mt-6 flex flex-col gap-4 text-[12px] text-faint sm:flex-row sm:items-center sm:justify-between">
        <p class="font-mono">© {{ year }} NEXUS ARCHITECTURE LAB · 架构演示项目</p>
        <div class="flex items-center gap-5">
          <span class="font-mono">Nuxt 4 · Vue 3 · Motion</span>
          <button
            class="group inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-mist transition hover:border-ion/50 hover:text-white"
            @click="toTop"
          >
            Top
            <ArrowUp class="h-3 w-3 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>

      <div class="relative mt-10 select-none overflow-hidden">
        <p
          class="font-display text-[19vw] font-bold leading-[0.78] tracking-[-0.05em] text-transparent opacity-[0.16] [background:linear-gradient(180deg,rgba(255,255,255,0.5),transparent_75%)] [-webkit-background-clip:text] [background-clip:text] lg:text-[15rem]"
        >
          NEXUS
        </p>
      </div>
    </div>
  </footer>
</template>
