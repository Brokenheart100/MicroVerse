<script setup lang="ts">
const { tr } = useContent()

useSeoMeta({
  title: () => tr('CQRS · 读写分离的边界'),
  description: () => tr('命令与查询各走一条路径：写侧保护不变式，读侧为界面裁剪，中间靠事件同步。'),
})
</script>

<template>
  <div>
    <PageHeader
      index="03"
      kicker="Command Query Responsibility Segregation"
      :title="tr('读写分离，不是两套代码')"
      :lead="tr('命令改变状态，查询返回形状。它们共享同一个领域模型与同一条事件流，却在存储、扩展与失败模式上各自独立。')"
      :meta="[tr('写侧：强一致'), tr('读侧：最终一致'), tr('同步：集成事件')]"
    />

    <CqrsSplit />
    <CqrsPipeline />
    <CqrsSamples />
    <CqrsConsistency />
    <CqrsWhenNot />

    <ChapterNav current="/cqrs" />
  </div>
</template>
