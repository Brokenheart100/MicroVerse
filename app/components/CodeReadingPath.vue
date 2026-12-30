<script setup lang="ts">
import { readingPath as rawReadingPath, sourceFiles as rawSourceFiles } from '~/data/code'

const { tr, localize } = useContent()
const readingPath = localize(rawReadingPath)
const sourceFiles = localize(rawSourceFiles)

const selectedId = defineModel<string>('selectedId', { default: 'order' })

function fileById(id: string) {
  return sourceFiles.find((file) => file.id === id)!
}

function selectFile(id: string) {
  selectedId.value = id
}
</script>

<template>
  <section class="shell mt-12">
    <div
      class="flex flex-col gap-4 rounded-2xl border border-line bg-panel/60 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex items-center gap-3">
        <span class="grid size-9 place-items-center rounded-lg border border-ion/30 bg-ion/10 text-ion-soft">
          <UIcon name="i-lucide-book-open" class="size-4" />
        </span>
        <div>
          <p class="text-sm text-white">{{ tr('推荐阅读顺序') }}</p>
          <p class="mt-0.5 text-xs text-faint">{{ tr('从模型开始，最后看端点如何把它接起来') }}</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UButton
          v-for="(id, index) in readingPath"
          :key="id"
          type="button"
          color="neutral"
          :variant="selectedId === id ? 'soft' : 'ghost'"
          size="sm"
          class="group gap-2 rounded-full border border-line bg-white/2 py-1.5 pl-1.5 pr-3 text-xs font-normal text-mist transition hover:border-ion/40 hover:bg-white/2 hover:text-white active:border-ion/40 active:bg-white/2 active:text-white"
          :class="selectedId === id ? 'border-ion/50 text-white' : ''"
          @click="selectFile(id)"
        >
          <span
            class="grid size-5 place-items-center rounded-full font-mono text-[10px]"
            :class="selectedId === id ? 'bg-ion text-on-accent' : 'bg-white/6 text-faint'"
          >
            {{ index + 1 }}
          </span>
          <span class="font-mono">{{ fileById(id).name }}</span>
        </UButton>
      </div>
    </div>
  </section>
</template>
