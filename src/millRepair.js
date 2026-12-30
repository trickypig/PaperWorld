import { fx } from './audio.js'
import { tuning } from './tuning.js'

// The prize sash runs from the loft, around the wheel's hub and down through the grate. One cut
// anywhere frees all of it, so every place shares this flag. The level files import this module,
// so keep the story and zones out of it.
// A preview draws the scenery with no knight, and shows the mill still stuck.
export const repaired = p => !!p?.flags.millRepair

// Where a sword can reach it. The loft's place is in its level.js, at the bell.
export const hub = { x: -4.9, s: 9.4, range: 2.9 }
export const grate = { x: 0, s: 13.4, range: 2.45 }

export function cutSash(p) {
  p.flags.millRepair = true
}
export const freed = 'The sash comes free  ·  The wheel begins to turn'

// The miller pays for the repair the next time they talk to the knight.
export const owed = p => repaired(p) && !p.flags.millThanks
// Returns the gold paid, or 0 if none is due.
export function thank(p) {
  if (!owed(p)) return 0
  const { gold } = tuning.rewards.millRepair
  p.flags.millThanks = true
  p.coins += gold
  return gold
}

// Lets a clearing's sash be cut from `site`. An enemy in reach takes the swing instead.
export const sashRoutine = site => ({ p, hero, found }) => ({
  struck() {
    if (repaired(p) || Math.hypot(p.x - site.x, p.s - site.s) > site.range) return false
    hero.angle = Math.atan2(site.x - p.x, p.s - site.s)
    cutSash(p)
    fx('crash')
    found(0, freed)
    return true
  },
})
