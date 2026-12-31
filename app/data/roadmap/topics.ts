import { appliedTopics } from './topics-applied'
import { coreTopics } from './topics-core'
import type { RoadmapTopic } from './types'

/** All 21 roadmap topics in the source roadmap's order (01–21). */
export const topics: RoadmapTopic[] = [...coreTopics, ...appliedTopics]
