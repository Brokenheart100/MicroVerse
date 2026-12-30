<script setup lang="ts">
const localePath = useLocalePath()
const homePath = computed(() => localePath('/'))

withDefaults(
  defineProps<{
    size?: 'sm' | 'md'
  }>(),
  { size: 'md' },
)
</script>

<template>
  <NuxtLink :to="homePath" class="group inline-flex items-center gap-2.5" :aria-label="$t('chrome.logoAria')">
    <span class="relative grid place-items-center">
      <span
        class="absolute inset-0 rounded-xl bg-ion/40 blur-md transition-opacity duration-500 group-hover:opacity-100"
        :class="size === 'sm' ? 'opacity-40' : 'opacity-60'"
      />
      <svg
        :class="size === 'sm' ? 'h-7 w-7' : 'h-9 w-9'"
        class="relative"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="logo-g" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop stop-color="#A78BFA" />
            <stop offset="0.55" stop-color="#7C5CFF" />
            <stop offset="1" stop-color="#22D3EE" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="62" height="62" rx="16" fill="#0B0D17" stroke="url(#logo-g)" stroke-opacity="0.5" />
        <path d="M19 45V19l26 26V19" stroke="url(#logo-g)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="45" cy="19" r="3.2" fill="#22D3EE" />
      </svg>
    </span>
    <span class="flex flex-col leading-none">
      <span class="font-display text-[15px] font-semibold tracking-[0.22em] text-white">NEXUS</span>
      <span class="mt-1 font-mono text-[8px] uppercase tracking-[0.28em] text-faint">architecture lab</span>
    </span>
  </NuxtLink>
</template>
