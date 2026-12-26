<script setup lang="ts">
import { techMarquee } from '~/data/home'

useSeoMeta({
  title: '.NET 微服务架构图鉴',
  description:
    '一个可交互的 .NET 分布式系统蓝图：整洁架构、领域驱动设计、CQRS 与依赖倒置，从依赖规则到真实 C# 代码。',
})
</script>

<template>
  <div>
    <HomeHero />
    <TechMarquee :items="techMarquee" />
    <HomePillars />
    <HomePipeline />
    <HomeContexts />
    <HomeCodeQuote />
    <HomeCta />
  </div>
</template>
