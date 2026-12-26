import { layers } from '../architecture/layers'
import { layerColors } from '../layerColors'
import type { CodeLayer, LayerMeta } from './types'

const codeLayerId: Record<string, CodeLayer> = {
  domain: 'domain',
  application: 'application',
  infrastructure: 'infrastructure',
  presentation: 'api',
}

/** Derived from the architecture layers so colors and names never drift from /architecture. */
export const codeLayers: LayerMeta[] = [
  ...layers.flatMap((layer): LayerMeta[] => {
    const id = codeLayerId[layer.id]
    if (!id) return []
    const presentation = layer.id === 'presentation'
    return [{ id, label: presentation ? '接口层' : layer.name, en: presentation ? 'API' : layer.en, color: layer.color }]
  }),
  { id: 'tests', label: '测试', en: 'Tests', color: layerColors.tests },
]
