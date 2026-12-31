// English content catalog. Keys are the exact Chinese source strings used in
// app/data and component literals; values are their English translations.
import dataArchitecture from './data-architecture'
import dataArchitectureStructure from './data-architecture-structure'
import dataDdd from './data-ddd'
import dataCqrs from './data-cqrs'
import dataDistributed from './data-distributed'
import dataHome from './data-home'
import dataStack from './data-stack'
import dataCode from './data-code'
import dataTesting from './data-testing'
import dataSolid from './data-solid'
import dataRoadmap from './data-roadmap'
import uiArchitecture from './ui-architecture'
import uiDdd from './ui-ddd'
import uiCqrs from './ui-cqrs'
import uiDistributed from './ui-distributed'
import uiHome from './ui-home'
import uiStack from './ui-stack'
import uiCode from './ui-code'
import uiTesting from './ui-testing'
import uiShell from './ui-shell'
import uiSolid from './ui-solid'
import uiRoadmap from './ui-roadmap'

export const en: Record<string, string> = {
  ...dataArchitecture,
  ...dataArchitectureStructure,
  ...dataDdd,
  ...dataCqrs,
  ...dataDistributed,
  ...dataHome,
  ...dataStack,
  ...dataCode,
  ...dataTesting,
  ...dataSolid,
  ...dataRoadmap,
  ...uiArchitecture,
  ...uiDdd,
  ...uiCqrs,
  ...uiDistributed,
  ...uiHome,
  ...uiStack,
  ...uiCode,
  ...uiTesting,
  ...uiShell,
  ...uiSolid,
  ...uiRoadmap,
}
