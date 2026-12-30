<script setup lang="ts">
const { locale } = useI18n()

useHead(() => ({
  htmlAttrs: { lang: locale.value === 'en' ? 'en' : 'zh-CN' },
}))
</script>

<template>
  <UApp :toaster="{ position: 'bottom-right' }">
    <div :key="locale" class="relative min-h-screen">
      <NuxtRouteAnnouncer />
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </div>
  </UApp>
</template>
