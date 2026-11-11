<script setup lang="ts">
import { ArrowLeft, ArrowRight, Home, TriangleAlert } from 'lucide-vue-next'
import type { NuxtError } from '#app'
import { siteNav } from '~/data/nav'

const props = defineProps<{ error: NuxtError }>()

const code = computed(() => String(props.error?.statusCode ?? 500))
const isNotFound = computed(() => code.value === '404')

const title = computed(() => (isNotFound.value ? '页面不在依赖图里' : '运行时出现了未处理的异常'))
const description = computed(() =>
  isNotFound.value
    ? '这条路由没有对应的页面处理器。不是边界画错了，只是地址拼错了 —— 沿着下面的章节重新进入系统。'
    : '请求在渲染阶段中断了。可以回到首页重试，或打开控制台查看完整的堆栈信息。',
)

function goHome() {
  clearError({ redirect: '/' })
}

function goBack() {
  if (import.meta.client && window.history.length > 1) {
    window.history.back()
    return
  }
  goHome()
}

useHead(() => ({ title: `${code.value} · 页面走丢了` }))
</script>

<template>
  <div class="relative min-h-screen overflow-hidden">
    <AppBackground />

    <div class="relative z-10 flex min-h-screen flex-col">
      <header class="shell flex h-20 items-center justify-between gap-4">
        <AppLogo />
        <NuxtLink to="/"
          class="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mist transition hover:border-ion/40 hover:text-white">
          <Home class="h-3.5 w-3.5" />
          返回系统
        </NuxtLink>
      </header>

      <main class="shell flex flex-1 items-center py-14 sm:py-20">
        <div class="grid w-full items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div class="error-rise">
            <p class="kicker">
              <span class="h-1.5 w-1.5 rounded-full bg-rose shadow-[0_0_12px_2px_rgba(255,122,156,0.7)]" />
              Signal lost / {{ code }}
            </p>

            <h1
              class="mt-6 font-display text-[clamp(2.7rem,7vw,5rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-white">
              {{ title }}
            </h1>

            <p class="mt-6 max-w-xl text-[14.5px] leading-[1.85] text-mist">
              {{ description }}
            </p>

            <div class="mt-9 flex flex-wrap items-center gap-3">
              <button type="button"
                class="group inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-3 text-[13px] font-semibold text-[#080a11] transition-transform duration-300 hover:-translate-y-0.5"
                @click="goHome">
                回到首页
                <ArrowRight class="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <button type="button"
                class="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-5 py-3 text-[13px] text-mist transition hover:border-white/25 hover:text-white"
                @click="goBack">
                <ArrowLeft class="h-3.5 w-3.5" />
                返回上一页
              </button>
            </div>

            <div
              class="mt-10 flex max-w-xl items-start gap-3 rounded-2xl border border-rose/20 bg-rose/[0.04] px-4 py-3.5">
              <TriangleAlert class="mt-0.5 h-4 w-4 shrink-0 text-rose" />
              <div class="min-w-0">
                <p class="font-mono text-[9.5px] uppercase tracking-[0.2em] text-rose/80">Exception detail</p>
                <p class="mt-1 break-words font-mono text-[11px] leading-relaxed text-white/55">
                  {{ error?.message || 'The requested resource could not be resolved.' }}
                </p>
              </div>
            </div>
          </div>

          <div class="error-rise error-delay relative mx-auto w-full max-w-[460px]">
            <div class="relative aspect-square">
              <div class="absolute inset-[8%] rounded-full border border-white/[0.06]" />
              <div class="absolute inset-[19%] rounded-full border border-dashed border-white/[0.09] orbit" />
              <div class="absolute inset-[31%] rounded-full border border-white/[0.08]" />
              <div
                class="absolute inset-[31%] rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.22),transparent_68%)] blur-2xl" />
              <div class="absolute inset-0 grid place-items-center">
                <span
                  class="font-display text-[clamp(6rem,18vw,9.5rem)] font-semibold leading-none tracking-[-0.08em] text-gradient">{{
                    code }}</span>
              </div>

              <span
                class="absolute left-[3%] top-[26%] h-2 w-2 rounded-full bg-ion shadow-[0_0_14px_3px_rgba(124,92,255,0.55)]" />
              <span
                class="absolute right-[10%] top-[16%] h-1.5 w-1.5 rounded-full bg-aqua shadow-[0_0_12px_2px_rgba(34,211,238,0.55)]" />
              <span
                class="absolute bottom-[18%] left-[22%] h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_12px_2px_rgba(212,255,107,0.45)]" />
              <span
                class="absolute bottom-[27%] right-[2%] h-2 w-2 rounded-full bg-rose shadow-[0_0_14px_3px_rgba(255,122,156,0.5)]" />
            </div>

            <div class="mt-2 rounded-2xl border border-white/[0.08] bg-[#070810]/70 px-4 py-3 backdrop-blur">
              <p class="font-mono text-[9.5px] uppercase tracking-[0.2em] text-faint">Dependency chain</p>
              <div class="mt-2 flex flex-wrap items-center gap-2 font-mono text-[10px] text-white/45">
                <span class="rounded border border-white/10 px-2 py-1">Presentation</span>
                <span class="text-faint/60">→</span>
                <span class="rounded border border-white/10 px-2 py-1">Application</span>
                <span class="text-faint/60">→</span>
                <span class="rounded border border-white/10 px-2 py-1">Domain</span>
                <span class="text-rose/70">✕</span>
                <span class="rounded border border-rose/30 bg-rose/10 px-2 py-1 text-rose">{{ code }}</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer class="shell pb-10">
        <div class="hairline-x mb-6" />
        <div class="flex flex-wrap items-center justify-between gap-4">
          <p class="font-mono text-[9.5px] uppercase tracking-[0.18em] text-faint">Choose another entry point</p>
          <nav class="flex flex-wrap gap-x-5 gap-y-2" aria-label="章节导航">
            <NuxtLink v-for="item in siteNav" :key="item.to" :to="item.to"
              class="link-underline font-mono text-[10px] uppercase tracking-[0.14em] text-mist/70 transition hover:text-white">
              {{ item.label }}
            </NuxtLink>
          </nav>
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.error-rise {
  animation: error-rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.error-delay {
  animation-delay: 0.12s;
}

.orbit {
  animation: error-orbit 44s linear infinite;
}

@keyframes error-rise {
  from {
    opacity: 0;
    transform: translateY(18px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes error-orbit {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {

  .error-rise,
  .orbit {
    animation: none;
  }
}
</style>
