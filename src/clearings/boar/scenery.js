import { boarLand } from './diorama.js'

export function boarScenery(parent) {
  const draw = boarLand(parent)
  return (s, dt, x, reduce, hero, p) =>
    draw({ p: { x, s, gold: p.flags[p.zone + 'stump'] }, impact: hero.impact }, dt, reduce)
}
