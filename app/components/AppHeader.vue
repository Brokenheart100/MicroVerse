<script setup lang="ts">
import { AnimatePresence, Motion } from 'motion-v'
import { ArrowUpRight, Menu, X } from 'lucide-vue-next'
import { siteNav } from '~/data/nav'

const route = useRoute()
const scrolled = ref(false)
const open = ref(false)

const isActive = (to: string) => route.path === to || route.path.startsWith(`${to}/`)

function onScroll() {
  scrolled.value = window.scrollY > 12
}

watch(open, (value) => {
  if (import.meta.client) document.documentElement.classList.toggle('noscroll', value)
})

watch(
  () => route.fullPath,
  () => {
    open.value = false
  },
)

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  document.documentElement.classList.remove('noscroll')
})
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-50">
    <div class="shell pt-3 sm:pt-4">
      <div
        class="relative flex h-14 items-center justify-between rounded-2xl border px-3 transition-all duration-500 sm:h-16 sm:px-4"
        :class="
          scrolled || open
            ? 'border-white/10 bg-[#06070d]/80 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl'
            : 'border-transparent bg-transparent'
        "
      >
        <AppLogo size="sm" />

        <nav class="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex" aria-label="主导航">
          <NuxtLink
            v-for="item in siteNav"
            :key="item.to"
            :to="item.to"
            class="group relative rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-300"
            :class="isActive(item.to) ? 'text-white' : 'text-mist hover:text-white'"
          >
            <Motion
              v-if="isActive(item.to)"
              layout-id="nav-active"
              class="absolute inset-0 rounded-full border border-white/10 bg-white/[0.06]"
              :transition="{ type: 'spring', stiffness: 380, damping: 32 }"
            />
            <span class="relative flex items-baseline gap-1.5">
              {{ item.label }}
              <span class="font-mono text-[9px] tracking-widest text-faint/70 transition-colors group-hover:text-ion-soft">
                {{ item.index }}
              </span>
            </span>
          </NuxtLink>
        </nav>

        <div class="flex items-center gap-2">
          <NuxtLink
            to="/code"
            class="group hidden items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] py-2 pl-4 pr-3 text-[12.5px] font-medium text-white/90 transition-all duration-300 hover:border-ion/50 hover:bg-ion/15 hover:shadow-[0_0_30px_-8px_rgba(124,92,255,0.8)] sm:inline-flex"
          >
            浏览代码
            <span class="grid h-5 w-5 place-items-center rounded-full bg-white/10 transition-transform duration-300 group-hover:rotate-45 group-hover:bg-ion">
              <ArrowUpRight class="h-3 w-3" />
            </span>
          </NuxtLink>

          <button
            class="grid h-9 w-9 place-items-center rounded-full border border-white/12 bg-white/[0.04] text-white/80 transition hover:bg-white/10 lg:hidden"
            :aria-expanded="open"
            aria-label="打开菜单"
            @click="open = !open"
          >
            <component :is="open ? X : Menu" class="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>

    <AnimatePresence>
      <Motion
        v-if="open"
        :initial="{ opacity: 0, y: -12 }"
        :animate="{ opacity: 1, y: 0 }"
        :exit="{ opacity: 0, y: -12 }"
        :transition="{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }"
        class="fixed inset-x-0 top-[76px] z-40 px-4 lg:hidden"
      >
        <div class="mx-auto max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#07080f]/95 p-3 shadow-[0_40px_120px_-20px_rgba(0,0,0,1)] backdrop-blur-2xl">
          <NuxtLink
            v-for="(item, i) in siteNav"
            :key="item.to"
            :to="item.to"
            class="flex items-center justify-between rounded-2xl px-4 py-3.5 transition-colors hover:bg-white/[0.06]"
            :class="isActive(item.to) ? 'bg-white/[0.05] text-white' : 'text-mist'"
          >
            <span class="flex items-baseline gap-3">
              <span class="font-mono text-[10px] text-faint">{{ item.index }}</span>
              <span class="text-[15px] font-medium">{{ item.label }}</span>
            </span>
            <span class="font-mono text-[10px] uppercase tracking-widest text-faint">{{ item.en }}</span>
          </NuxtLink>
          <div class="mt-2 border-t border-white/8 pt-2">
            <NuxtLink
              to="/code"
              class="flex items-center justify-between rounded-2xl bg-ion/15 px-4 py-3.5 text-[15px] font-medium text-white"
            >
              浏览 C# 代码
              <ArrowUpRight class="h-4 w-4" />
            </NuxtLink>
          </div>
        </div>
      </Motion>
    </AnimatePresence>
  </header>
</template>
