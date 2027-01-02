import { snowLevels } from './snowbell.js'
import { millLevels } from './mosswater.js'
import { quarryLevels } from './quarry.js'
import { reedLevels } from './reedlands.js'
import { foxShrine } from './clearings/foxShrine/area.js'
import { fireflyPath } from './passages/shrine/area.js'

// Keep both entries on a collision so the registry can reject duplicate IDs.
export const districtLevels = [
  ...Object.values(millLevels), ...Object.values(quarryLevels), foxShrine, fireflyPath, ...Object.values(reedLevels),
  ...Object.values(snowLevels),
]
