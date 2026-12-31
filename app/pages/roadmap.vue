<script setup lang="ts">
const { tr } = useContent()

useSeoMeta({
  title: () => tr('路线 · 先纵深，再横向'),
  description: () =>
    tr('ASP.NET Core 开发者学习路线：把 21 个主题收进 8 个阶段——从 Git、C# 与 SQL 的地基，到框架、设计原则、数据、测试、微服务与可观测性，并映射到本站章节。'),
})
</script>

<template>
  <div>
    <PageHeader
      index="09"
      kicker="Learning Roadmap"
      :title="tr('把路线图排成学习顺序')"
      :lead="tr('这张路线图整理自 MoienTajik 的 ASP.NET Core Developer Roadmap（2026）：21 个主题收进 8 个阶段，从 Git、C# 与 SQL 的地基，一路走到框架、设计原则、数据、测试、运维与生态。它不规定你「必须学什么」，而是帮你在迷茫时看清位置，决定下一步把力气花在哪里。')"
      :meta="[tr('8 个阶段'), tr('21 个主题'), tr('8 座站内桥梁'), tr('4 条使用原则')]"
    />

    <RoadmapStages />
    <RoadmapBridges />
    <RoadmapDiscipline />
    <RoadmapSource />

    <ChapterNav current="/roadmap" />
  </div>
</template>
