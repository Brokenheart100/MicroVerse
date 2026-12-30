<script setup lang="ts">
const { tr } = useContent()

useSeoMeta({
  title: () => tr('分布式 · 边界、消息与失败'),
  description: () => tr('服务拓扑、Saga 补偿、Outbox/Inbox、弹性策略与分布式追踪：让失败成为设计的一部分。'),
})
</script>

<template>
  <div>
    <PageHeader
      index="04"
      kicker="Distributed Systems"
      :title="tr('分布式不是免费午餐')"
      :lead="tr('把单体拆成服务，只是把方法调用换成了网络调用。延迟、分区、重复投递与部分失败，从此成为日常。这一章讲怎么与它们共处。')"
      :meta="[tr('8 个服务'), tr('同步读 / 异步写'), tr('至少一次 + 幂等')]"
    />

    <DistributedTopology />
    <DistributedDecision />
    <DistributedSaga />
    <DistributedOutbox />
    <DistributedResilience />
    <DistributedObservability />
    <DistributedFallacies />

    <ChapterNav current="/distributed" />
  </div>
</template>
