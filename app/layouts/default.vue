<template>
  <div class="relative min-h-screen">
    <AppBackground />
    <AppCursorGlow />
    <ScrollProgress />
    <AppHeader />

    <a href="#main"
      class="sr-only z-70 rounded-full bg-ion px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
      {{ $t('chrome.skipToMain') }}
    </a>

    <main id="main" class="relative z-10">
      <slot />
    </main>

    <div class="relative z-10">
      <AppFooter />
    </div>
  </div>
</template>
