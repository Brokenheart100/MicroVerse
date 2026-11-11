<script setup lang="ts">
import { BookOpen, ChevronLeft, ChevronRight, FileCode } from 'lucide-vue-next'
import { codeLayers, lineCount, readingPath, sourceFiles, type CodeLayer } from '~/data/code'

useSeoMeta({
  title: '代码 · 从聚合根到端点',
  description: '17 个可阅读的 C# 文件，从 Order 聚合、命令处理器、EF Core 映射到 Minimal API 端点与架构测试。',
})

const activeLayer = ref<CodeLayer | 'all'>('all')
const selectedId = ref('order')

const selectedFile = computed(
  () => sourceFiles.find((file) => file.id === selectedId.value) ?? sourceFiles[0]!,
)

const visibleFiles = computed(() =>
  activeLayer.value === 'all'
    ? sourceFiles
    : sourceFiles.filter((file) => file.layer === activeLayer.value),
)

const grouped = computed(() =>
  codeLayers
    .map((layer) => ({
      ...layer,
      files: visibleFiles.value.filter((file) => file.layer === layer.id),
    }))
    .filter((group) => group.files.length > 0),
)

const totalLines = computed(() =>
  sourceFiles.reduce((sum, file) => sum + lineCount(file.code), 0),
)

const selectedIndex = computed(() =>
  visibleFiles.value.findIndex((file) => file.id === selectedFile.value.id),
)

function fileById(id: string) {
  return sourceFiles.find((file) => file.id === id)!
}

function layerColor(layer: CodeLayer) {
  return codeLayers.find((item) => item.id === layer)?.color ?? '#9aa1b9'
}

function layerLabel(layer: CodeLayer) {
  return codeLayers.find((item) => item.id === layer)?.label ?? layer
}

function layerCount(layer: CodeLayer | 'all') {
  return layer === 'all'
    ? sourceFiles.length
    : sourceFiles.filter((file) => file.layer === layer).length
}

function setLayer(layer: CodeLayer | 'all') {
  activeLayer.value = layer

  if (layer !== 'all' && selectedFile.value.layer !== layer) {
    selectedId.value = sourceFiles.find((file) => file.layer === layer)!.id
  }
}

function step(delta: number) {
  if (visibleFiles.value.length === 0) return

  const next =
    (selectedIndex.value + delta + visibleFiles.value.length) % visibleFiles.value.length

  selectedId.value = visibleFiles.value[next]!.id
}
</script>

<template>
  <div class="pb-24">
    <PageHeader index="06" kicker="Source" title="代码是最终的解释"
      lead="架构图可以画得很漂亮，但只有代码会真正执行。这里是一套可以直接读的 Ordering 服务：从聚合根、命令处理器、EF Core 映射，到 Minimal API 与架构测试。"
      :meta="['17 个文件', '5 个项目', '1 个聚合根']" />

    <section class="shell mt-12">
      <div
        class="flex flex-col gap-4 rounded-2xl border border-line bg-panel/60 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-3">
          <span class="grid size-9 place-items-center rounded-lg border border-ion/30 bg-ion/10 text-ion-soft">
            <BookOpen class="size-4" />
          </span>
          <div>
            <p class="text-sm text-white">推荐阅读顺序</p>
            <p class="mt-0.5 text-xs text-faint">从模型开始，最后看端点如何把它接起来</p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button v-for="(id, index) in readingPath" :key="id" type="button"
            class="group inline-flex items-center gap-2 rounded-full border border-line bg-white/2 py-1.5 pl-1.5 pr-3 text-xs text-mist transition hover:border-ion/40 hover:text-white"
            :class="selectedId === id ? 'border-ion/50 text-white' : ''" @click="selectedId = id">
            <span class="grid size-5 place-items-center rounded-full font-mono text-[10px]"
              :class="selectedId === id ? 'bg-ion text-white' : 'bg-white/6 text-faint'">
              {{ index + 1 }}
            </span>
            <span class="font-mono">{{ fileById(id).name }}</span>
          </button>
        </div>
      </div>
    </section>

    <section class="shell mt-6">
      <div
        class="overflow-hidden rounded-3xl border border-line bg-ink/70 shadow-[0_30px_120px_-50px_rgba(124,92,255,0.35)]">
        <div class="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div class="flex items-center gap-2 font-mono text-[11px] text-faint">
            <span class="size-2 rounded-full bg-rose/70" />
            <span class="size-2 rounded-full bg-amber/70" />
            <span class="size-2 rounded-full bg-aqua/70" />
            <span class="ml-2">nexus / ordering</span>
          </div>

          <div class="ml-auto hidden flex-wrap items-center gap-1.5 md:flex">
            <button type="button" class="rounded-full px-3 py-1 text-[11px] transition"
              :class="activeLayer === 'all' ? 'bg-white/10 text-white' : 'text-faint hover:text-white'"
              @click="setLayer('all')">
              全部 <span class="font-mono text-[10px] text-faint">{{ layerCount('all') }}</span>
            </button>
            <button v-for="layer in codeLayers" :key="layer.id" type="button"
              class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] transition"
              :class="activeLayer === layer.id ? 'bg-white/10 text-white' : 'text-faint hover:text-white'"
              @click="setLayer(layer.id)">
              <span class="size-1.5 rounded-full" :style="{ backgroundColor: layer.color }" />
              {{ layer.label }}
              <span class="font-mono text-[10px] opacity-70">{{ layerCount(layer.id) }}</span>
            </button>
          </div>

          <div class="flex items-center gap-2 text-[11px] text-faint">
            <span class="font-mono">{{ totalLines.toLocaleString() }} 行</span>
            <span class="text-line">/</span>
            <span class="font-mono">C# 14</span>
          </div>
        </div>

        <div class="grid lg:grid-cols-[300px_minmax(0,1fr)]">
          <aside class="border-b border-line lg:border-b-0 lg:border-r">
            <div class="p-4 md:hidden">
              <label class="text-[11px] uppercase tracking-[0.18em] text-faint" for="file-select">文件</label>
              <select id="file-select" v-model="selectedId"
                class="mt-2 w-full rounded-lg border border-line bg-panel px-3 py-2 font-mono text-xs text-mist outline-none focus:border-ion/60">
                <option v-for="file in visibleFiles" :key="file.id" :value="file.id">
                  {{ file.name }}
                </option>
              </select>
            </div>

            <div class="hidden md:block">
              <div class="flex items-center justify-between px-5 py-4">
                <p class="kicker text-[10px]">Solution</p>
                <span class="font-mono text-[10px] text-faint">Nexus.sln</span>
              </div>

              <div class="file-scroll max-h-190 overflow-y-auto px-2 pb-4">
                <div v-for="group in grouped" :key="group.id" class="mb-4">
                  <div class="flex items-center gap-2 px-3 py-1.5">
                    <span class="size-1.5 rounded-full" :style="{ backgroundColor: group.color }" />
                    <span class="text-[10px] uppercase tracking-[0.16em] text-faint">{{ group.en }}</span>
                    <span class="ml-auto font-mono text-[10px] text-faint/70">{{ group.files.length }}</span>
                  </div>

                  <button v-for="file in group.files" :key="file.id" type="button"
                    class="relative flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left transition hover:bg-white/3"
                    @click="selectedId = file.id">
                    <Motion v-if="selectedId === file.id" layout-id="code-file-active"
                      class="absolute inset-0 rounded-lg border border-ion/25 bg-ion/10" />
                    <FileCode class="relative size-3.5 shrink-0" :style="{ color: group.color }" />
                    <span class="relative min-w-0 flex-1 truncate font-mono text-[12px]"
                      :class="selectedId === file.id ? 'text-white' : 'text-mist'">
                      {{ file.name }}
                    </span>
                    <span class="relative font-mono text-[10px] text-faint/60">{{ lineCount(file.code) }}</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>

          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3.5">
              <span
                class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.14em]"
                :style="{
                  color: layerColor(selectedFile.layer),
                  borderColor: `${layerColor(selectedFile.layer)}33`,
                  backgroundColor: `${layerColor(selectedFile.layer)}10`,
                }">
                <span class="size-1.5 rounded-full" :style="{ backgroundColor: layerColor(selectedFile.layer) }" />
                {{ layerLabel(selectedFile.layer) }}
              </span>

              <span class="min-w-0 truncate font-mono text-[11px] text-faint">{{ selectedFile.path }}</span>

              <div class="ml-auto flex items-center gap-1">
                <button type="button"
                  class="grid size-8 place-items-center rounded-lg border border-line text-faint transition hover:border-ion/40 hover:text-white"
                  aria-label="上一个文件" @click="step(-1)">
                  <ChevronLeft class="size-4" />
                </button>
                <button type="button"
                  class="grid size-8 place-items-center rounded-lg border border-line text-faint transition hover:border-ion/40 hover:text-white"
                  aria-label="下一个文件" @click="step(1)">
                  <ChevronRight class="size-4" />
                </button>
              </div>
            </div>

            <div class="px-5 py-5 sm:px-6">
              <div class="flex flex-wrap items-end gap-3">
                <h2 class="font-display text-2xl text-white">{{ selectedFile.name }}</h2>
                <span class="mb-1 font-mono text-[11px] text-faint">{{ selectedFile.project }}</span>
              </div>
              <p class="mt-2 max-w-3xl text-sm leading-6 text-mist">{{ selectedFile.summary }}</p>

              <div class="mt-3 flex flex-wrap gap-1.5">
                <span v-for="tag in selectedFile.tags" :key="tag" class="chip text-[10px]">{{ tag }}</span>
                <span class="chip text-[10px]">{{ lineCount(selectedFile.code) }} 行</span>
              </div>
            </div>

            <Transition name="code-swap" mode="out-in">
              <div :key="selectedFile.id" class="px-3 pb-3 sm:px-4">
                <CodeBlock :code="selectedFile.code" :filename="selectedFile.name" :max-height="700" />
              </div>
            </Transition>

            <div
              class="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3 text-[11px] text-faint">
              <span>只读视图 · 代码经过压缩，保留关键结构</span>
              <span class="font-mono">{{ String(selectedIndex + 1).padStart(2, '0') }} / {{
                String(visibleFiles.length).padStart(2, '0') }}</span>
            </div>
          </div>
        </div>
      </div>

      <p class="mt-4 flex items-center gap-2 text-xs text-faint">
        <span class="size-1 rounded-full bg-aqua" />
        全部代码遵循同一组依赖约束，由
        <NuxtLink to="/architecture#dependency" class="link-underline text-mist">架构测试</NuxtLink>
        在 CI 中强制。
      </p>
    </section>

    <ChapterNav current="/code" />
  </div>
</template>

<style scoped>
.file-scroll {
  scrollbar-gutter: stable;
}

.code-swap-enter-active,
.code-swap-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.code-swap-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.code-swap-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
