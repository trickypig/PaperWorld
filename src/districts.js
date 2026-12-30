import { millLevels } from './mosswater.js'
import { quarryLevels } from './quarry.js'

// Keep both entries on a collision so the registry can reject duplicate IDs.
export const districtLevels = [...Object.values(millLevels), ...Object.values(quarryLevels)]
