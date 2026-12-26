<script setup lang="ts">
const { t } = useI18n()
const nav = useSiteNav()
const year = 2026
const stackChips = ['.NET 10 LTS', 'EF Core 10', 'Aspire', 'MassTransit', 'OpenTelemetry']

const extendedLinks = computed(() => [
  { label: t('footer.links.microservices'), href: 'https://learn.microsoft.com/dotnet/architecture/microservices/' },
  { label: t('footer.links.cqrs'), href: 'https://martinfowler.com/bliki/CQRS.html' },
  { label: t('footer.links.aspire'), href: 'https://learn.microsoft.com/dotnet/aspire/' },
])

function toTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="relative mt-32 overflow-hidden border-t border-white/8">
    <div class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ion/60 to-transparent" />
    <div class="pointer-events-none absolute -top-40 left-1/2 h-80 w-[900px] -translate-x-1/2 rounded-full bg-ion/10 blur-[120px]" />

    <div class="shell relative pb-10 pt-16">
      <div class="grid gap-14 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <AppLogo />
          <p class="mt-6 max-w-md text-[15px] leading-relaxed text-mist">
            {{ t('footer.tagline.lead') }}<strong class="font-medium text-white/90">{{ t('footer.tagline.strong') }}</strong>{{ t('footer.tagline.rest') }}
          </p>
          <div class="mt-7 flex flex-wrap gap-2">
            <UBadge v-for="tech in stackChips" :key="tech">{{ tech }}</UBadge>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-8">
          <div>
            <p class="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">{{ t('footer.chapters') }}</p>
            <ul class="mt-4 space-y-3">
              <li v-for="item in nav" :key="item.to">
                <NuxtLink :to="item.to" class="link-underline text-[14px] text-mist transition-colors hover:text-white">
                  {{ item.label }}
                </NuxtLink>
              </li>
            </ul>
          </div>
          <div>
            <p class="font-mono text-[10px] uppercase tracking-[0.24em] text-faint">{{ t('footer.extended') }}</p>
            <ul class="mt-4 space-y-3">
              <li v-for="link in extendedLinks" :key="link.href">
                <a
                  :href="link.href"
                  target="_blank"
                  rel="noopener"
                  class="group inline-flex items-center gap-1 text-[14px] text-mist transition-colors hover:text-white"
                >
                  {{ link.label }}
                  <UIcon name="i-lucide-arrow-up-right" class="size-3.5 text-faint transition-colors group-hover:text-aqua" />
                </a>
              </li>
              <li>
                <NuxtLink to="/code" class="link-underline text-[14px] text-mist transition-colors hover:text-white">
                  {{ t('footer.links.codeIndex') }}
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div class="mt-14 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      <div class="mt-6 flex flex-col gap-4 text-[12px] text-faint sm:flex-row sm:items-center sm:justify-between">
        <p class="font-mono">{{ t('footer.copyright', { year }) }}</p>
        <div class="flex items-center gap-5">
          <span class="font-mono">Nuxt 4 · Vue 3 · Nuxt UI · Motion</span>
          <UButton
            color="neutral"
            variant="outline"
            size="xs"
            trailing-icon="i-lucide-arrow-up"
            :label="t('footer.top')"
            class="px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest"
            @click="toTop"
          />
        </div>
      </div>

      <div class="relative mt-10 select-none overflow-hidden">
        <p
          class="font-display text-[19vw] font-bold leading-[0.78] tracking-[-0.05em] text-transparent opacity-[0.16] [background:linear-gradient(180deg,rgba(255,255,255,0.5),transparent_75%)] [-webkit-background-clip:text] [background-clip:text] lg:text-[15rem]"
        >
          NEXUS
        </p>
      </div>
    </div>
  </footer>
</template>
