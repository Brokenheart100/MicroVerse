<template>
  <UApp :toaster="{ position: 'bottom-right' }">
    <div class="relative min-h-screen">
      <NuxtRouteAnnouncer />
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </div>
  </UApp>
</template>
