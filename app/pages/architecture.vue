<script setup lang="ts">
const { tr } = useContent()

useSeoMeta({
  title: () => tr('整洁架构 · 依赖只能向内'),
  description: () => tr('四层结构、依赖规则、组合根、解决方案结构、ADR 与反模式：一套可执行的 .NET 整洁架构蓝图。'),
})
</script>

<template>
  <div>
    <PageHeader
      index="01"
      kicker="Clean Architecture"
      :title="tr('依赖只能向内')"
      :lead="tr('整洁架构不是四层目录，而是一条编译期规则：源码依赖必须从易变指向稳定。领域在圆心，框架在边缘，谁都不许反向穿透。')"
      :meta="['4 layers', '1 dependency rule', '6 ADRs', '6 anti-patterns']"
    />

    <ArchitectureLayers />
    <ArchitectureRules />
    <ArchitectureDip />
    <ArchitectureSolution />
    <ArchitectureStructure />
    <ArchitectureAdrs />
    <ArchitectureAntiPatterns />

    <ChapterNav current="/architecture" />
  </div>
</template>
