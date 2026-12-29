import { boar } from '../../behaviors/boar.js'
import { dist } from '../../behaviors/shared.js'
import { tuning } from '../../tuning.js'
import { canStand, hollow, onRun, patrol } from './layout.js'

const radius = 2.04
export const treasure = 8

// The boar paces its track and charges anyone who steps onto it. A charge that ends at the
// hollow stump breaks it open. Shared by the game and the preview.
//   claimed()   whether the stump is already broken. The boar is then calm unless it's hurt.
//   onBreak()   the stump has just broken
export function boarPatrol({ claimed, onBreak, sound }) {
  let goal = patrol.east, aimedAtStump = false, impact = null

  // The shared charge probes its full path before the warning appears. Only the
  // first obstruction counts, and a hit can brake the rush before it gets there.
  function probe(o, x, s) {
    if (!onRun(x, s) || !canStand(x, s)) return
    if (hollow(x, s) < radius) {
      aimedAtStump = true
      return
    }
    o.x = x
    o.s = s
  }

  // Returns true while the boar is on the attack.
  function tick(f, dt, arena) {
    function impactAtEnd() {
      const broken = aimedAtStump && hollow(f.x, f.s) <= radius + 0.11 && !claimed()
      if (broken) onBreak()
      impact = { x: f.x, s: f.s, age: 0, broken }
      sound(broken ? 'crash' : 'step')
    }
    const { p } = arena
    const track = { ...arena, move: probe, world: { spark: impactAtEnd } }
    if (boar.busy(f, dt, track)) return true
    aimedAtStump = false
    const calm = claimed() && !(f.hp < f.max)
    if (!calm && onRun(p.x, p.s) && boar.prepare(f, dist(f, p), dt, track)) {
      f.angle = Math.atan2(f.charge.x, -f.charge.s)
      sound('strike')
      return true
    }
    // Rejoin the track from either side of the stump before turning east.
    const target = { x: goal, s: patrol.s }
    if (f.x > patrol.east + 0.001) Object.assign(target, { x: patrol.east, s: f.s })
    const d = dist(f, target)
    if (d < 0.001) goal = goal === patrol.east ? patrol.west : patrol.east
    else {
      const step = Math.min(d, dt * tuning.enemies.boar.speed * 0.69)
      f.angle = Math.atan2(target.x - f.x, f.s - target.s)
      f.x += (target.x - f.x) * step / d
      f.s += (target.s - f.s) * step / d
      f.walked += step
    }
    return false
  }

  return {
    tick,
    // Let the dust settle, even once the boar is beaten.
    settle(dt) {
      if (impact && (impact.age += dt) > 1.4) impact = null
    },
    get impact() { return impact },
  }
}
