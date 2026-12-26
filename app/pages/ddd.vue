<script setup lang="ts">
useSeoMeta({
  title: '领域驱动设计 · 先划边界，再写模型',
  description: '限界上下文、通用语言、战术模式、Order 聚合实现、状态机与 DDD 反模式：一个完整的 .NET 领域建模案例。',
})
</script>

<template>
  <div>
    <PageHeader
      index="02"
      kicker="Domain-Driven Design"
      title="先划边界，再写模型"
      lead="DDD 的起点不是聚合，而是语言与边界。七个上下文、一套通用语言、一个把不变式守到最后的 Order 聚合。"
      :meta="['7 bounded contexts', '6 tactical patterns', '5 code files']"
    />

    <DddContextMap />
    <DddLanguage />
    <DddTactics />
    <DddAggregate />
    <DddLifecycle />
    <DddPitfalls />

    <ChapterNav current="/ddd" />
  </div>
</template>
