// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages project sites are served from /<repo>/. The deploy workflow
// passes that prefix through NUXT_APP_BASE_URL; locally it stays "/".
const rawBase = process.env.NUXT_APP_BASE_URL?.trim() || '/'
const baseURL = rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}/`

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: ['motion-v/nuxt'],

  css: [
    '@fontsource-variable/inter/index.css',
    '@fontsource-variable/space-grotesk/index.css',
    '@fontsource-variable/jetbrains-mono/index.css',
    '~/assets/css/main.css',
  ],

  vite: {
    plugins: [tailwindcss()],
  },

  app: {
    baseURL,
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'zh-CN' },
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
        { name: 'theme-color', content: '#05060b' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'NEXUS · .NET 微服务整洁架构' },
        {
          property: 'og:description',
          content: 'Clean Architecture × DDD × CQRS × Dependency Inversion — 用动画和代码讲清楚一个分布式 .NET 系统。',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon.svg` },
        { rel: 'apple-touch-icon', href: `${baseURL}favicon.svg` },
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
