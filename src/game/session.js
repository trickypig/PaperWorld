import { load, store } from './save.js'
import { toast } from './toast.js'

// What is being played right now. `p` is the saved knight, and is replaced when the player
// starts again. `world` and `battle` are replaced in every area. So read them from here
// each time instead of keeping a copy.
export const session = {
  p: load(),
  world: null,
  battle: null,
  // The item in reach, and the item or enemy that the quest marker points to.
  near: null,
  target: null,
  // Seconds played, and the time of the last frame in milliseconds.
  time: 0,
  clock: 0,
  lastSave: 0,
}

export function save() {
  const { p, battle } = session
  if (p.hp > 0 && !battle?.hero.fall && !store(p)) toast('Unable to save in this browser')
  session.lastSave = session.time
}
