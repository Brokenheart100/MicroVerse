// https://nuxt.com/docs/api/configuration/nuxt-config
// GitHub Pages project sites are served from /<repo>/. The deploy workflow
// passes that prefix through NUXT_APP_BASE_URL; locally it stays "/".
const rawBase = process.env.NUXT_APP_BASE_URL?.trim() || '/'
const baseURL = rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}/`

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/hints',
    '@nuxt/image',
    '@nuxtjs/i18n',
    '@nuxtjs/color-mode',
    '@nuxt/ui',
    'motion-v/nuxt',
  ],

  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // Nuxt Hints: Web Vitals, hydration, HTML validation and lazy-load hints in DevTools.
  hints: {
    devtools: true,
  },

  // Nuxt Image: IPX in dev/SSR; static generate automatically switches to ipxStatic.
  image: {
    quality: 82,
  },

  // Nuxt i18n: Simplified Chinese is served at `/`, English under `/en/*` so
  // every locale has a crawlable, statically rendered URL. Shared chrome keys
  // live in i18n/locales/*.json; page copy is localised via useContent().
  i18n: {
    locales: [
      {
        code: 'zh-CN',
        language: 'zh-CN',
        file: 'zh-CN.json',
        name: '简体中文',
      },
      {
        code: 'en',
        language: 'en-US',
        file: 'en.json',
        name: 'English',
      },
    ],
    defaultLocale: 'zh-CN',
    strategy: 'prefix_except_default',
    langDir: 'locales',
    detectBrowserLanguage: false,
  },

  // Nuxt ESLint: generated flat config lives in .nuxt/eslint.config.mjs and is
  // re-exported by the root eslint.config.mjs.
  // Correctness-focused lint: Vue/Nuxt/import rules stay on; the codebase keeps
  // its own Prettier-like formatting instead of the stylistic preset.
  eslint: {
    config: {
      stylistic: false,
    },
  },

  // Fonts are self-hosted through @fontsource-variable packages below, so the
  // @nuxt/fonts provider is disabled to keep builds offline-safe.
  ui: {
    fonts: false,
  },

  // NEXUS defaults to the obsidian observatory and offers a persisted daylight
  // theme toggle in the header. `html.dark` drives both Nuxt UI tokens and our
  // custom `.dark` overrides in main.css.
  colorMode: {
    preference: 'dark',
    fallback: 'dark',
    classSuffix: '',
    storageKey: 'nexus-color-mode',
  },

  css: [
    '@fontsource-variable/inter/index.css',
    '@fontsource-variable/space-grotesk/index.css',
    '@fontsource-variable/jetbrains-mono/index.css',
    '~/assets/css/main.css',
  ],

  app: {
    baseURL,
    pageTransition: {
      name: 'page',
      mode: 'out-in',
      enterActiveClass: 'transition-[opacity,transform,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
      enterFromClass: 'opacity-0 translate-y-3.5 scale-[0.995] blur-[8px]',
      enterToClass: 'opacity-100 translate-y-0 scale-100 blur-[0px]',
      leaveActiveClass: 'transition-[opacity,transform,filter] duration-[380ms] ease-out',
      leaveFromClass: 'opacity-100 translate-y-0 scale-100 blur-[0px]',
      leaveToClass: 'opacity-0 -translate-y-2 scale-[0.998] blur-[8px]',
    },
    head: {
      title: 'NEXUS · .NET 微服务整洁架构',
      titleTemplate: '%s · NEXUS',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            '一个可交互的 .NET 微服务架构蓝本：整洁架构、领域驱动设计（DDD）、CQRS、依赖倒置、可靠消息与可观测性，配有真实的 C# 代码与运行时动画。',
        },
        { name: 'theme-color', content: '#05060b', media: '(prefers-color-scheme: dark)' },
        { name: 'theme-color', content: '#f6f4ee', media: '(prefers-color-scheme: light)' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'NEXUS · .NET 微服务整洁架构' },
        {
          property: 'og:description',
          content: 'Clean Architecture × DDD × CQRS × Dependency Inversion — 用动画和代码讲清楚一个分布式 .NET 系统。',
        },
      ],
      link: [
        { rel: 'icon', sizes: '16x16 32x32 48x48', href: `${baseURL}favicon.ico` },
        { rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon.svg`, media: '(prefers-color-scheme: dark)' },
        { rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon-light.svg`, media: '(prefers-color-scheme: light)' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: `${baseURL}apple-touch-icon.png` },
        { rel: 'manifest', href: `${baseURL}site.webmanifest` },
      ],
    },
  },

  nitro: {
    compressPublicAssets: true,
    prerender: {
      // Serial payload writes avoid sporadic EPERM renames on Windows.
      // The site only has a handful of static routes, so the build stays fast.
      concurrency: 1,
    },
  },

  typescript: {
    strict: true,
  },
})
