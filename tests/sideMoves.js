// Play a side view the way a careful player would, for tests that cross a whole level.
const dt = 1 / 120
const at = (deck, time) => deck.path ? deck.path(time) : [deck.x, deck.y]

// Walk to the edge nearest the next foothold, wait until it will be in reach, then jump and steer onto it.
export function leap(run, next) {
  const p = run.player, from = p.floor, dir = Math.sign(at(next, p.time)[0] - at(from, p.time)[0])
  const same = deck => deck === next || deck.path === next.path && !!next.path
  for (let i = 0; i < 2400; i++) {
    const edge = at(from, p.time)[0] + dir * (from.width / 2 - 0.15)
    const [x, y] = at(next, p.time + 0.7)
    if (!p.roll && (p.x - edge) * dir >= 0 && Math.abs(x - p.x) - next.width / 2 < 3.9 && y - p.y < 1.7) break
    run.step(dt, (p.x - edge) * dir < 0 ? dir : 0, false, false)
  }
  run.jump()
  do {
    const gap = at(next, p.time)[0] - p.x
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
