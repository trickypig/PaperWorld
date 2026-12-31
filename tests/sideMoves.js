// Play a side view the way a careful player would, for tests that cross a whole level.
const dt = 1 / 120
// The big gears hold still until the mill is repaired, and a powered platform until the bell or brake is struck.
const halted = (p, deck) => deck.geared && !p.repaired || deck.powered && !p.won
const at = (p, deck, time) => deck.path ? deck.path(halted(p, deck) ? 0 : time) : [deck.x, deck.y]

// Walk to the edge nearest the next foothold, wait until it will be in reach, then jump and steer onto it.
export function leap(run, next) {
  const p = run.player, from = p.floor
  const dir = Math.sign(at(p, next, p.time)[0] - at(p, from, p.time)[0])
  const same = deck => deck === next || deck.path === next.path && !!next.path
  for (let i = 0; i < 2400; i++) {
    const edge = at(p, from, p.time)[0] + dir * (from.width / 2 - 0.15)
    const [x, y] = at(p, next, p.time + 0.7)
    if (!p.roll && (p.x - edge) * dir >= 0 && Math.abs(x - p.x) - next.width / 2 < 3.9 && y - p.y < 1.7) break
    run.step(dt, (p.x - edge) * dir < 0 ? dir : 0, false, false)
  }
  run.jump()
  do {
    const gap = at(p, next, p.time)[0] - p.x
    run.step(dt, Math.abs(gap) < 0.2 ? 0 : Math.sign(gap), true, false)
  } while (!p.floor && !p.fall)
  return !!p.floor && same(p.floor)
}
// Wait on the near side of the hooks, then roll under each one as it comes.
export function duck(run, dir) {
  const p = run.player, hooked = p.floor
  const left = () => (hooked.x + hooked.width / 2 * dir - p.x) * dir
  for (let i = 0; i < 4800 && left() > 0.7; i++) {
    // A roll near the far edge would carry on over it.
    const near = left() > 3.4 && run.hooks.find(h => (h.x - p.x) * dir > -0.7 && Math.abs(h.x - p.x) < 1.9)
    if (near && !p.roll) run.dodge(dir)
    run.step(dt, near && !p.roll ? 0 : dir, false, false)
  }
}

// Wait for any moving platform that suits to come within a comfortable jump of height `y`, then
// jump and steer onto it.
export function board(run, suits, dir, y) {
  const p = run.player
  const ready = m => {
    const [ax, ay] = m.path(p.time + 0.6), gap = (ax - p.x) * dir
    return gap > 1.5 && gap - m.width / 2 < 3.8 && ay > y - 0.6 && ay < y + 1.3
  }
  let next
  for (let i = 0; i < 2400 && !next; i++) {
    next = run.movers.find(m => suits(m) && ready(m))
    if (!next) run.step(dt, 0, false, false)
  }
  if (!next) return false
  run.jump()
  do {
    const gap = next.x - p.x
    run.step(dt, Math.abs(gap) < 0.2 ? 0 : Math.sign(gap), true, false)
  } while (!p.floor && !p.fall)
  return p.floor === next
}
