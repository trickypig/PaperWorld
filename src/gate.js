import { accessible, destination, onMainRoad, progress, zones } from './story.js'

// After the Heron falls, the journal tracks Bram or missing pages on every main road.
export function canOpenGate(p, objective = progress(p)[2]) {
  if (zones[p.zone].end || zones[p.zone].noGate) return false
  return objective === 'gate' || (onMainRoad(p.zone) && !zones[p.zone].sideView && accessible(p, destination(p.zone)))
}

export function gateProgress(gate, p, dt, reduce) {
  if (gate.open === 1) return 1
  if (!gate.open && (Math.hypot(gate.x - p.x, gate.s - p.s) > 11 || !canOpenGate(p))) return 0
  return reduce ? 1 : Math.min(1, gate.open + dt / 1.05)
}

export function constrainAtGate(gate, actor, previousS) {
  const stop = gate.s - 1.55
  if (actor.s <= stop) return
  const gap = gate.halfWidth - 0.95
  if (gate.open < 0.85 || (previousS <= stop && Math.abs(actor.x - gate.x) > gap)) {
    actor.s = stop
  } else {
    // Once inside the arch, slide along the posts instead of snapping back to the road.
    actor.x = Math.max(gate.x - gap, Math.min(gate.x + gap, actor.x))
  }
}
