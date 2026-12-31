<script setup lang="ts">
import { Motion, useMotionValueEvent, useScroll } from 'motion-v'

const route = useRoute()
const { t } = useI18n()
const nav = useSiteNav()
const localePath = useLocalePath()
const open = ref(false)

// motion-v subscribes to the window scroll once and disposes with the component;
// useMotionValueEvent unsubscribes on unmount, so no manual listeners are needed.
const { scrollY } = useScroll()
const scrolled = ref(scrollY.get() > 12)
useMotionValueEvent(scrollY, 'change', (y) => {
  scrolled.value = y > 12
})

const isActive = (to: string) => route.path === to || route.path.startsWith(`${to}/`)

watch(
  () => route.fullPath,
  () => {
    open.value = false
  },
)
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-50">
    <div class="shell pt-3 sm:pt-4">
      <div
        class="relative flex h-14 items-center gap-1.5 rounded-2xl border px-3 transition-all duration-500 sm:h-16 sm:px-4"
        :class="
          scrolled || open
            ? 'border-white/10 bg-ink/85 shadow-[0_20px_60px_-30px_var(--nx-card-shadow)] backdrop-blur-xl'
            : 'border-transparent bg-transparent'
        "
      >
        <AppLogo size="sm" class="shrink-0" />

        <nav
          class="hidden min-w-0 flex-1 items-center justify-center gap-0.5 whitespace-nowrap lg:flex xl:gap-0"
          :aria-label="t('chrome.mainNav')"
        >
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="group relative shrink-0 whitespace-nowrap rounded-full px-1.5 py-2 text-[13px] font-medium transition-colors duration-300 xl:text-[12.5px]"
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
              <span class="hidden font-mono text-[9px] tracking-widest text-faint/70 transition-colors group-hover:text-ion-soft xl:inline">
                {{ item.index }}
              </span>
            </span>
          </NuxtLink>
        </nav>

        <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <UButton
            :to="localePath('/code')"
            color="neutral"
            variant="ghost"
            trailing-icon="i-lucide-arrow-up-right"
            :label="t('chrome.browseCode')"
            class="hidden border border-white/12 bg-white/[0.04] px-4 py-2 text-[12.5px] font-medium text-white/90 hover:border-ion/50 hover:bg-ion/15 hover:text-white xl:inline-flex"
          />

          <AppColorModeToggle />
          <AppLanguageSwitch />

          <UButton
            color="neutral"
            variant="ghost"
            square
            :icon="open ? 'i-lucide-x' : 'i-lucide-menu'"
            :aria-label="open ? t('chrome.closeMenu') : t('chrome.openMenu')"
            :aria-expanded="open"
            class="size-9 justify-center border border-white/12 bg-white/[0.04] p-0 text-white/80 hover:bg-white/10 lg:hidden"
            @click="open = !open"
          />
        </div>
      </div>
    </div>

    <USlideover
      v-model:open="open"
      :title="t('chrome.slideoverTitle')"
      :description="t('chrome.slideoverDescription')"
      side="right"
      :ui="{
        overlay: 'bg-black/60 backdrop-blur-sm',
        content: 'border-l border-white/10 bg-ink/95 backdrop-blur-2xl',
        header: 'border-b border-white/8 px-5',
        title: 'font-display text-lg text-white',
        description: 'font-mono text-[10px] uppercase tracking-[0.18em] text-faint',
        body: 'p-4',
        close: 'top-4 end-4',
      }"
    >
      <template #body>
        <nav class="space-y-1" :aria-label="t('chrome.mobileNav')">
          <UButton
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            block
            color="neutral"
            :variant="isActive(item.to) ? 'soft' : 'ghost'"
            class="rounded-2xl px-4 py-3.5 text-left"
            :class="isActive(item.to) ? 'text-white' : 'text-mist'"
            :ui="{ label: 'min-w-0 flex-1' }"
            @click="open = false"
          >
            <span class="flex w-full items-center justify-between gap-3">
              <span class="flex items-baseline gap-3">
                <span class="font-mono text-[10px] text-faint">{{ item.index }}</span>
                <span class="text-[15px] font-medium">{{ item.label }}</span>
              </span>
              <span class="font-mono text-[10px] uppercase tracking-widest text-faint">{{ item.en }}</span>
            </span>
          </UButton>

          <div class="mt-3 border-t border-white/8 pt-3">
            <UButton
              :to="localePath('/code')"
              block
              color="primary"
              variant="soft"
              trailing-icon="i-lucide-arrow-up-right"
              class="rounded-2xl px-4 py-3.5 text-[15px]"
              :ui="{ label: 'flex-1 text-left' }"
              @click="open = false"
            >
              {{ t('chrome.browseCodeFull') }}
            </UButton>
          </div>
        </nav>
      </template>
    </USlideover>
  </header>
</template>
