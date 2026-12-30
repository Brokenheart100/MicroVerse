<script setup lang="ts">
const { t } = useI18n()
const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const label = computed(() => (isDark.value ? t('chrome.switchToLight') : t('chrome.switchToDark')))

function toggle() {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}
</script>

<template>
  <UTooltip :text="label">
    <UButton
      type="button"
      data-testid="theme-toggle"
      color="neutral"
      variant="ghost"
      square
      :icon="isDark ? 'i-lucide-sun' : 'i-lucide-moon'"
      :aria-label="label"
      class="size-9 justify-center border border-white/12 bg-white/[0.04] p-0 text-white/80 hover:bg-white/10"
      @click="toggle"
    />
  </UTooltip>
</template>
