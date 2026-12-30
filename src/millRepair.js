import { fx } from './audio.js'
import { tuning } from './tuning.js'

// The prize sash runs from the loft, around the wheel's hub and down through the grate. One cut
// anywhere frees all of it, so every place shares this flag. The level files import this module,
// so keep the story and zones out of it.
// A preview draws the scenery with no knight, and shows the mill still stuck.
export const repaired = p => !!p?.flags.millRepair

// Where a sword can reach it.
export const hub = { x: -4.9, s: 9.4, range: 2.9 }
export const grate = { x: 0, s: 13.4, range: 2.45 }
export const hoistPost = { x: 74.6, y: 3.2 }

// Returns the gold it paid, or 0 if the mill is already mended.
export function cutSash(p) {
  if (repaired(p)) return 0
  const { gold } = tuning.rewards.millRepair
  p.flags.millRepair = true
  p.coins += gold
  return gold
}
export const freed = gold => 'The sash comes free  ·  ' + gold + ' gold'

// Lets a clearing's sash be cut from `site`. An enemy in reach takes the swing instead.
export const sashRoutine = site => ({ p, hero, found }) => ({
  struck() {
    if (repaired(p) || Math.hypot(p.x - site.x, p.s - site.s) > site.range) return false
    hero.angle = Math.atan2(site.x - p.x, p.s - site.s)
    const gold = cutSash(p)
    fx('crash')
    found(gold, freed(gold))
    return true
  },
})
