<script setup lang="ts">
const { tr } = useContent()
const localePath = useLocalePath()

useSeoMeta({
  title: () => tr('代码 · 从聚合根到端点'),
  description: () => tr('20 个可阅读的 C# 文件，从 Order 聚合、命令处理器、EF Core 映射到 Minimal API 端点、架构测试与 Testcontainers 集成测试。'),
})

const selectedId = ref('order')
</script>

<template>
  <div class="pb-24">
    <PageHeader index="06" kicker="Source" :title="tr('代码是最终的解释')"
      :lead="tr('架构图可以画得很漂亮，但只有代码会真正执行。这里是一套可以直接读的 Ordering 服务：从聚合根、命令处理器、EF Core 映射，到 Minimal API 与架构测试。')"
      :meta="[tr('20 个文件'), tr('5 个项目'), tr('1 个聚合根')]" />

    <CodeReadingPath v-model:selected-id="selectedId" />

    <section class="shell mt-6">
      <CodeFileBrowser v-model:selected-id="selectedId" />

      <p class="mt-4 flex items-center gap-2 text-xs text-faint">
        <span class="size-1 rounded-full bg-aqua" />
        {{ tr('全部代码遵循同一组依赖约束，由') }}<NuxtLink :to="localePath('/architecture#dependency')" class="link-underline text-mist">{{ tr('架构测试') }}</NuxtLink>{{ tr('在 CI 中强制；完整的 C# 标准测试流程见') }}<NuxtLink :to="localePath('/testing')" class="link-underline text-mist">{{ tr('测试章节') }}</NuxtLink>{{ tr('。') }}
      </p>
    </section>

    <ChapterNav current="/code" />
  </div>
</template>
