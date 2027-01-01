import { millLevels } from './mosswater.js'
import { quarryLevels } from './quarry.js'
import { reedLevels } from './reedlands.js'

// The Fox Shrine is being built on a branch of its own, which uses these IDs. Delete this list when that
// branch is merged. Until then the registry refuses anything else that claims them.
const shrine = ['The Fox Shrine', 'The Shrine Trail', 'Firefly Path']
  .map((name, n) => ({ id: 54 + n, kind: 'diorama', name, goal: 'Still to come', planned: true }))

// Keep both entries on a collision so the registry can reject duplicate IDs.
export const districtLevels = [
  ...Object.values(millLevels), ...Object.values(quarryLevels), ...shrine, ...Object.values(reedLevels),
]
