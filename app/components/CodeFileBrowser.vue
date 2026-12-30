<script setup lang="ts">
import { codeLayers as rawCodeLayers, lineCount, sourceFiles as rawSourceFiles, type CodeLayer } from '~/data/code'

const { t } = useI18n()
const { tr, localize } = useContent()
const codeLayers = localize(rawCodeLayers)
const sourceFiles = localize(rawSourceFiles)
const selectedId = defineModel<string>('selectedId', { default: 'order' })
const activeLayer = ref<CodeLayer | 'all'>('all')

const selectedFile = computed(
  () => sourceFiles.find((file) => file.id === selectedId.value) ?? sourceFiles[0]!,
)

const visibleFiles = computed(() =>
  activeLayer.value === 'all'
    ? sourceFiles
    : sourceFiles.filter((file) => file.layer === activeLayer.value),
)

const fileOptions = computed(() =>
  visibleFiles.value.map((file) => ({ label: file.name, value: file.id })),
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

function layerColor(layer: CodeLayer) {
  return codeLayers.find((item) => item.id === layer)?.color ?? 'var(--nx-slate)'
}

const activeColor = computed(() => layerColor(selectedFile.value.layer))

function layerLabel(layer: CodeLayer) {
  return codeLayers.find((item) => item.id === layer)?.label ?? layer
}

function layerCount(layer: CodeLayer | 'all') {
  return layer === 'all'
    ? sourceFiles.length
    : sourceFiles.filter((file) => file.layer === layer).length
}

function selectFile(id: string) {
  selectedId.value = id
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
  <div
    class="overflow-hidden rounded-3xl border border-line bg-ink/70 shadow-[0_30px_120px_-50px_color-mix(in_srgb,var(--nx-ion)_35%,transparent)]">
    <div class="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
      <div class="flex items-center gap-2 font-mono text-[11px] text-faint">
        <span class="size-2 rounded-full bg-rose/70" />
        <span class="size-2 rounded-full bg-amber/70" />
        <span class="size-2 rounded-full bg-aqua/70" />
        <span class="ml-2">nexus / ordering</span>
      </div>

      <div class="ml-auto hidden flex-wrap items-center gap-1.5 md:flex">
        <UButton
          type="button"
          color="neutral"
          :variant="activeLayer === 'all' ? 'soft' : 'ghost'"
          size="sm"
          class="gap-1.5 rounded-full px-3 py-1 text-[11px] font-normal transition"
          :class="activeLayer === 'all'
            ? 'bg-white/10 text-white hover:bg-white/10 active:bg-white/10'
            : 'bg-transparent text-faint hover:bg-transparent hover:text-white active:bg-transparent'"
          @click="setLayer('all')"
        >
          <span>
            {{ tr('全部') }}
            <span class="font-mono text-[10px] text-faint">{{ layerCount('all') }}</span>
          </span>
        </UButton>
        <UButton
          v-for="layer in codeLayers"
          :key="layer.id"
          type="button"
          color="neutral"
          :variant="activeLayer === layer.id ? 'soft' : 'ghost'"
          size="sm"
          class="gap-1.5 rounded-full px-3 py-1 text-[11px] font-normal transition"
          :class="activeLayer === layer.id
            ? 'bg-white/10 text-white hover:bg-white/10 active:bg-white/10'
            : 'bg-transparent text-faint hover:bg-transparent hover:text-white active:bg-transparent'"
          @click="setLayer(layer.id)"
        >
          <span class="size-1.5 rounded-full" :style="{ backgroundColor: layer.color }" />
          {{ layer.label }}
          <span class="font-mono text-[10px] opacity-70">{{ layerCount(layer.id) }}</span>
        </UButton>
      </div>

      <div class="flex items-center gap-2 text-[11px] text-faint">
        <span class="font-mono">{{ tr('{n} 行', { n: totalLines.toLocaleString() }) }}</span>
        <span class="text-line">/</span>
        <span class="font-mono">C# 14</span>
      </div>
    </div>

    <div class="grid lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside class="border-b border-line lg:border-b-0 lg:border-r">
        <div class="p-4 md:hidden">
          <label class="text-[11px] uppercase tracking-[0.18em] text-faint" for="file-select">{{ tr('文件') }}</label>
          <USelect
            id="file-select"
            v-model="selectedId"
            :items="fileOptions"
            size="sm"
            variant="none"
            :aria-label="tr('文件')"
            class="mt-2"
            :ui="{
              base: 'w-full justify-between rounded-lg border border-line bg-panel px-3 py-2 pe-9 font-mono text-xs text-mist outline-none transition-colors hover:border-white/20 focus:border-ion/60 focus-visible:outline-none data-[state=open]:border-ion/60',
              trailing: 'pe-3',
              trailingIcon: 'size-4 text-faint',
            }"
          />
        </div>

        <div class="hidden md:block">
          <div class="flex items-center justify-between px-5 py-4">
            <p class="kicker text-[10px]">Solution</p>
            <span class="font-mono text-[10px] text-faint">Nexus.sln</span>
          </div>

          <div class="max-h-190 overflow-y-auto px-2 pb-4 [scrollbar-gutter:stable] [scrollbar-width:thin] [scrollbar-color:var(--nx-scroll-thumb)_transparent]">
            <div v-for="group in grouped" :key="group.id" class="mb-4">
              <div class="flex items-center gap-2 px-3 py-1.5">
                <span class="size-1.5 rounded-full" :style="{ backgroundColor: group.color }" />
                <span class="text-[10px] uppercase tracking-[0.16em] text-faint">{{ group.en }}</span>
                <span class="ml-auto font-mono text-[10px] text-faint">{{ group.files.length }}</span>
              </div>

              <UButton
                v-for="file in group.files"
                :key="file.id"
                type="button"
                block
                color="neutral"
                variant="ghost"
                class="relative flex w-full items-center text-left transition"
                :class="selectedId === file.id ? 'text-white' : 'text-mist'"
                :ui="{ base: 'justify-start gap-2 rounded-lg px-3 py-2 font-normal leading-normal hover:bg-white/3 active:bg-white/3' }"
                @click="selectFile(file.id)"
              >
                <Motion
                  v-if="selectedId === file.id"
                  layout-id="code-file-active"
                  class="absolute inset-0 rounded-lg border border-ion/25 bg-ion/10"
                />
                <UIcon
                  name="i-lucide-file-code"
                  class="relative size-3.5 shrink-0"
                  :style="{ color: group.color }"
                />
                <span
                  class="relative min-w-0 flex-1 truncate font-mono text-[12px]"
                  :class="selectedId === file.id ? 'text-white' : 'text-mist'"
                >
                  {{ file.name }}
                </span>
                <span class="relative font-mono text-[10px] text-faint">{{ lineCount(file.code) }}</span>
              </UButton>
            </div>
          </div>
        </div>
      </aside>

      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3.5">
          <UBadge
            color="neutral"
            variant="soft"
            size="sm"
            class="gap-1.5 border px-2.5 py-1 font-sans text-[10px] font-normal leading-normal tracking-[0.14em]"
            :style="{
              color: activeColor,
              borderColor: withAlpha(activeColor, 20),
              backgroundColor: withAlpha(activeColor, 6),
            }"
          >
            <span class="size-1.5 rounded-full" :style="{ backgroundColor: activeColor }" />
            {{ layerLabel(selectedFile.layer) }}
          </UBadge>

          <span class="min-w-0 truncate font-mono text-[11px] text-faint">{{ selectedFile.path }}</span>

          <div class="ml-auto flex items-center gap-1">
            <UTooltip :text="t('chrome.prevFile')">
              <UButton
                type="button"
                color="neutral"
                variant="ghost"
                size="sm"
                square
                icon="i-lucide-chevron-left"
                :aria-label="t('chrome.prevFile')"
                class="size-8 justify-center rounded-lg border border-line p-0 text-faint transition hover:border-ion/40 hover:bg-transparent hover:text-white active:bg-transparent"
                @click="step(-1)"
              />
            </UTooltip>
            <UTooltip :text="t('chrome.nextFile')">
              <UButton
                type="button"
                color="neutral"
                variant="ghost"
                size="sm"
                square
                icon="i-lucide-chevron-right"
                :aria-label="t('chrome.nextFile')"
                class="size-8 justify-center rounded-lg border border-line p-0 text-faint transition hover:border-ion/40 hover:bg-transparent hover:text-white active:bg-transparent"
                @click="step(1)"
              />
            </UTooltip>
          </div>
        </div>

        <div class="px-5 py-5 sm:px-6">
          <div class="flex flex-wrap items-end gap-3">
            <h2 class="font-display text-2xl text-white">{{ selectedFile.name }}</h2>
            <span class="mb-1 font-mono text-[11px] text-faint">{{ selectedFile.project }}</span>
          </div>
          <p class="mt-2 max-w-3xl text-sm leading-6 text-mist">{{ selectedFile.summary }}</p>

          <div class="mt-3 flex flex-wrap gap-1.5">
            <UBadge v-for="tag in selectedFile.tags" :key="tag">{{ tag }}</UBadge>
            <UBadge>{{ tr('{n} 行', { n: lineCount(selectedFile.code) }) }}</UBadge>
          </div>
        </div>

        <Transition
          mode="out-in"
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 translate-y-1.5"
          leave-active-class="transition duration-200 ease-in"
          leave-to-class="opacity-0 -translate-y-1"
        >
          <div :key="selectedFile.id" class="px-3 pb-3 sm:px-4">
            <CodeBlock :code="selectedFile.code" :filename="selectedFile.name" :max-height="700" />
          </div>
        </Transition>

        <div
          class="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3 text-[11px] text-faint">
          <span>{{ tr('只读视图 · 代码经过压缩，保留关键结构') }}</span>
          <span class="font-mono">{{ String(selectedIndex + 1).padStart(2, '0') }} / {{
            String(visibleFiles.length).padStart(2, '0') }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
