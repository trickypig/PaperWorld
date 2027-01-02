import { foes, gone, zones } from '../story.js'
import { enemyHealth } from '../tuning.js'

// The creatures of the side-on level the knight is in, for startRun(). Places in story.js are
// distances along the trail, which is x here.
export const enlist = p => foes(p.zone).map(f => {
  const hp = enemyHealth(f.type, zones[p.zone].healthArea ?? p.zone)
  // A Blot says which one it's the other half of.
  const { type, id, s: x, pair, half } = f
  return { type, id, x, hp, max: hp, gone: gone(p, f), ...pair !== undefined && { pair }, ...half !== undefined && { half } }
})
