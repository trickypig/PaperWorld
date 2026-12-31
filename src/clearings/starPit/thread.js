import { motion } from '../cuttingFloor/layout.js'

export const shelf = { x: -8, s: 35, width: 2.35, depth: 2.1, y: -10.15 }
export const landing = { x: 5, s: shelf.s }
export const cache = { x: shelf.x - 0.7, s: shelf.s }
export const onShelf = (x, s, margin = 0) =>
  Math.abs(x - shelf.x) <= shelf.width - margin && Math.abs(s - shelf.s) <= shelf.depth - margin

export function cutMotion(hero) {
  const normal = motion(hero)
  return {
    jump: normal.jump,
    tick(dt) {
      if (hero.pull) hero.pull(dt)
      else normal.tick(dt)
    },
  }
}

export function threadCrossing(p, hero, cracks) {
  function pull() {
    if (!p.flags['Golden Thread'] || hero.height || hero.cinematic || hero.fall || hero.attack || hero.dodge) return
    const { x, s } = p, returning = onShelf(x, s)
    const target = returning ? landing : { x: shelf.x + 1, s: shelf.s }
    hero.cinematic = true
    hero.speaker = null
    hero.angle = returning ? Math.PI / 2 : -Math.PI / 2
    hero.anchor = returning ? landing : shelf
    let t = 0
    hero.pull = dt => {
      t = Math.min(1, t + dt / 0.95)
      const f = t * t * (3 - 2 * t)
      p.x = x + (target.x - x) * f
      p.s = s + (target.s - s) * f
      hero.height = 8 * t * (1 - t)
      if (t === 1) {
        hero.cinematic = false
        hero.pull = hero.anchor = null
      }
    }
  }
  const hook = { ...landing, type: 'threadHook', prompt: 'Use Golden Thread', pull }
  const back = { ...shelf, type: 'threadHook', prompt: 'Pull back to the trail', pull }
  return () => {
    hero.speaker = null
    hero.hint = ''
    if (hero.pull || hero.height || hero.dodge || hero.attack) return
    if (onShelf(p.x, p.s)) {
      // Leave E free to open the chest first.
      if (p.flags['51chest'] || Math.hypot(p.x - cache.x, p.s - cache.s) >= 2.55) hero.speaker = back
    } else if (Math.hypot(p.x - landing.x, p.s - landing.s) < 3.2) {
      if (p.flags['Golden Thread']) hero.speaker = hook
      else hero.hint = 'The brass hook is too far to jump. Find the Golden Thread.'
    } else if (cracks.some(([a, b]) => p.s >= a - 3 && p.s <= b + 3)) {
      hero.hint = 'Jump the crack while moving toward the far lip.'
    }
  }
}
