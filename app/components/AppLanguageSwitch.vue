<script setup lang="ts">
const { locale, t } = useI18n()
const route = useRoute()
const router = useRouter()

/**
 * Build the sibling-locale URL from the current route: default Chinese has no
 * prefix, English lives under `/en`. Query/hash are preserved. We navigate with
 * the router instead of NuxtLink because i18n auto-localizes link `to` values,
 * which would keep an English visitor on `/en/*` when switching back to Chinese.
 */
const to = computed(() => {
  const full = route.fullPath || '/'
  if (locale.value === 'en') {
    const stripped = full.replace(/^\/en(?=\/|\?|#|$)/, '')
    return stripped || '/'
  }
  return full === '/' ? '/en' : `/en${full}`
})
const short = computed(() => (locale.value === 'en' ? t('chrome.languageChinese') : t('chrome.languageShort')))
const label = computed(() => `${t('chrome.switchLanguage')}: ${locale.value === 'en' ? t('chrome.languageChinese') : 'English'}`)

function switchLanguage() {
  void router.push(to.value)
}
</script>

<template>
  <UTooltip :text="label">
    <UButton
      type="button"
      data-testid="lang-switch"
      color="neutral"
      variant="ghost"
      leading-icon="i-lucide-languages"
      :label="short"
      :aria-label="label"
      class="h-9 gap-1.5 border border-white/12 bg-white/[0.04] px-3 py-0 font-mono text-[11px] font-medium text-white/80 hover:bg-white/10"
      :ui="{ leadingIcon: 'size-3.5' }"
      @click="switchLanguage"
    />
  </UTooltip>
</template>
