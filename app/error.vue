<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t } = useI18n()
const { locale, tr } = useContent()
const nav = useSiteNav()
const localePath = useLocalePath()

const code = computed(() => String(props.error?.statusCode ?? 500))
const isNotFound = computed(() => code.value === '404')

const title = computed(() => (isNotFound.value ? tr('页面不在依赖图里') : tr('运行时出现了未处理的异常')))
const description = computed(() =>
  isNotFound.value
    ? tr('这条路由没有对应的页面处理器。不是边界画错了，只是地址拼错了 —— 沿着下面的章节重新进入系统。')
    : tr('请求在渲染阶段中断了。可以回到首页重试，或打开控制台查看完整的堆栈信息。'),
)
const fallbackMessage = computed(() => tr('The requested resource could not be resolved.'))

useHead(() => ({
  title: `${code.value} · ${tr('页面走丢了')}`,
  htmlAttrs: { lang: locale.value === 'en' ? 'en' : 'zh-CN' },
}))

function goHome() {
  clearError({ redirect: localePath('/') })
}

function goBack() {
  if (import.meta.client && window.history.length > 1) {
    window.history.back()
    return
  }
  goHome()
}
</script>

<template>
  <UApp :toaster="{ position: 'bottom-right' }">
    <div class="relative min-h-screen overflow-hidden">
      <AppBackground />

      <div class="relative z-10 flex min-h-screen flex-col">
        <header class="shell flex h-20 items-center justify-between gap-4">
          <AppLogo />
          <UButton :to="localePath('/')" color="neutral" variant="outline" icon="i-lucide-house" :label="t('chrome.returnToSystem')"
            class="font-mono text-[10px] uppercase tracking-[0.18em]" />
        </header>

        <main class="shell flex flex-1 items-center py-14 sm:py-20">
          <div class="grid w-full items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
            <div class="animate-error-rise motion-reduce:animate-none">
              <p class="kicker">
                <span class="h-1.5 w-1.5 rounded-full bg-rose shadow-[0_0_12px_2px_rgba(190,18,60,0.5)]" />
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
                <UButton color="neutral" variant="solid" size="lg" trailing-icon="i-lucide-arrow-right"
                  :label="t('chrome.backHome')" class="px-5 py-3 text-[13px] font-semibold" @click="goHome" />
                <UButton color="neutral" variant="outline" size="lg" leading-icon="i-lucide-arrow-left"
                  :label="t('chrome.backPrev')" class="px-5 py-3 text-[13px]" @click="goBack" />
              </div>

              <UAlert color="error" variant="subtle" icon="i-lucide-triangle-alert" :title="t('chrome.exceptionDetail')"
                :description="error?.message || fallbackMessage"
                class="mt-10 max-w-xl items-start rounded-2xl border border-rose/20 bg-rose/[0.04] px-4 py-3.5" :ui="{
                  title: 'font-mono text-[9.5px] font-normal uppercase tracking-[0.2em] text-rose/80',
                  description: 'mt-1 break-words font-mono text-[11px] leading-relaxed text-white/55',
                }" />
            </div>

            <div
              class="relative mx-auto w-full max-w-[460px] animate-error-rise [animation-delay:120ms] motion-reduce:animate-none">
              <div class="relative aspect-square">
                <div class="absolute inset-[8%] rounded-full border border-white/[0.06]" />
                <div
                  class="absolute inset-[19%] animate-spin [animation-duration:44s] rounded-full border border-dashed border-white/[0.09] motion-reduce:animate-none" />
                <div class="absolute inset-[31%] rounded-full border border-white/[0.08]" />
                <div
                  class="absolute inset-[31%] rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.22),transparent_68%)] blur-2xl" />
                <div class="absolute inset-0 grid place-items-center">
                  <span
                    class="bg-gradient-to-r from-white via-ion-soft to-aqua bg-clip-text font-display text-[clamp(6rem,18vw,8.5rem)] font-semibold leading-none tracking-[-0.08em] text-transparent">{{
                      code }}</span>
                </div>

                <span
                  class="absolute left-[3%] top-[26%] h-2 w-2 rounded-full bg-ion shadow-[0_0_14px_3px_rgba(124,92,255,0.45)]" />
                <span
                  class="absolute right-[10%] top-[16%] h-1.5 w-1.5 rounded-full bg-aqua shadow-[0_0_12px_2px_rgba(34,211,238,0.45)]" />
                <span
                  class="absolute bottom-[18%] left-[22%] h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_12px_2px_rgba(212,255,107,0.4)]" />
                <span
                  class="absolute bottom-[27%] right-[2%] h-2 w-2 rounded-full bg-rose shadow-[0_0_14px_3px_rgba(255,122,156,0.45)]" />
              </div>

              <div class="mt-2 rounded-2xl border border-white/[0.08] bg-ink/70 px-4 py-3 backdrop-blur">
                <p class="font-mono text-[9.5px] uppercase tracking-[0.2em] text-faint">{{ t('chrome.dependencyChain')
                }}</p>
                <div class="mt-2 flex flex-wrap items-center gap-2 font-mono text-[10px] text-white/45">
                  <template v-for="(layer, i) in ['Presentation', 'Application', 'Domain']" :key="layer">
                    <UBadge color="neutral" variant="subtle"
                      class="rounded-md px-2 py-1 font-mono text-[10px] normal-case tracking-normal">
                      {{ layer }}
                    </UBadge>
                    <span v-if="i < 2" class="text-faint/60">→</span>
                  </template>
                  <span class="text-rose/70">✕</span>
                  <UBadge color="error" variant="subtle"
                    class="rounded-md px-2 py-1 font-mono text-[10px] normal-case tracking-normal">
                    {{ code }}
                  </UBadge>
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer class="shell pb-10">
          <div class="mb-6 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <div class="flex flex-wrap items-center justify-between gap-4">
            <p class="font-mono text-[9.5px] uppercase tracking-[0.18em] text-faint">{{ t('chrome.chooseEntry') }}</p>
            <nav class="flex flex-wrap gap-x-5 gap-y-2" :aria-label="t('chrome.chooseEntry')">
              <NuxtLink v-for="item in nav" :key="item.to" :to="item.to"
                class="link-underline font-mono text-[10px] uppercase tracking-[0.14em] text-mist/70 transition hover:text-white">
                {{ item.label }}
              </NuxtLink>
            </nav>
          </div>
        </footer>
      </div>
    </div>
  </UApp>
</template>
