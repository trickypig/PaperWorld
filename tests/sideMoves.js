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

// Put a fresh run in the same state as another, to try a move in before making it for real.
function match(twin, run) {
  const { player: p } = run, floor = [...run.level.ledges, ...run.movers].indexOf(p.floor)
  const copy = back => {
    Object.assign(twin.player, p, { floor: [...twin.level.ledges, ...twin.movers][floor], time: p.time - back })
    run.foes.forEach((f, i) => Object.assign(twin.foes[i], f, { charge: f.charge && { ...f.charge } }))
    run.boulders.forEach((b, i) => Object.assign(twin.boulders[i], { out: b.out }))
    run.leapers.forEach((o, i) => Object.assign(twin.leapers[i], { out: o.out, sent: o.sent }))
    run.movers.forEach((m, i) => m.sink && Object.assign(twin.movers[i], { y: m.y, held: m.held }))
    run.movers.forEach((m, i) => m.rot && Object.assign(twin.movers[i], { worn: m.worn, gone: m.gone }))
  }
  // One still moment tells it which ledge the knight is on.
  copy(dt)
  twin.step(dt, 0, false, false)
  copy(0)
}
// Each move lasts until the knight is standing again, then waits a moment to see what is coming.
const moves = {
  walk: dir => ({ time: 0.35, input: () => dir }),
  creep: dir => ({ time: 0.08, input: () => dir }),
  leap: dir => ({ jump: true, input: () => dir }),
  hop: dir => ({ jump: true, input: t => t < 0.62 ? dir : 0 }),
  skip: dir => ({ jump: true, input: t => t < 0.42 ? dir : 0 }),
  stand: () => ({ time: 0.12, input: () => 0 }),
  jump: () => ({ jump: true, input: () => 0 }),
  retreat: dir => ({ time: 0.35, input: () => -dir }),
  escape: dir => ({ jump: true, input: () => -dir }),
}
const pause = 0.45
// Don't drop into anywhere that needs a climb back.
const low = floor => ['nook', 'catch', 'sump', 'net'].includes(floor.part)
// Moves are made of 25 ms beats of three steps, so that a browser can play them back frame by frame.
export const beat = 3
function perform(run, { jump, time = 0, input }, harm) {
  const p = run.player
  if (jump) run.jump()
  for (let t = 0; t < time - 1e-6 || !p.floor || t < dt * 2; t += dt * beat) {
    const way = input(t)
    for (let i = 0; i < beat; i++) {
      run.step(dt, way, true, false)
      if (p.fall || p.shove || harm?.()) return false
    }
  }
  return true
}

// Whether some way of moving on from here stays out of trouble for that many seconds.
const ways = [moves.walk, moves.retreat, moves.leap, moves.escape, moves.jump, () => ({ time: 0.35, input: () => 0 })]
function clear(run, dir, build, seconds) {
  if (seconds <= 0) return true
  return ways.some(move => {
    let hurt = false
    const twin = build(run, () => { hurt = true })
    match(twin, run)
    const from = twin.player.time
    return perform(twin, move(dir), () => hurt) && clear(twin, dir, build, seconds - (twin.player.time - from))
  })
}

// Cross a level with boulders and creatures, looking ahead before every move. `build(run)` makes a
// fresh run of the same level. With `sight`, a move must also leave a way out of trouble for that many
// seconds. Returns once the knight is past `goal`, or false if they get stuck.
export function pickWay(run, dir, goal, build, { limit = 150, sight = 0 } = {}) {
  const p = run.player
  while (p.time < limit) {
    if ((p.x - goal) * dir >= 0 && p.floor) return true
    let choice
    for (const [name, move] of Object.entries(moves)) {
      let hurt = false
      const twin = build(run, () => { hurt = true })
      match(twin, run)
      const from = twin.player.x, plan = move(dir)
      if (!perform(twin, plan, () => hurt)) continue
      const gained = (twin.player.x - from) * dir, landed = twin.player.floor
      if (gained < { walk: 0.5, creep: 0.3, leap: 0.5, hop: 0.5, skip: 0.5 }[name]) continue
      if (low(landed)) continue
      if (sight ? !clear(twin, dir, build, sight) : !perform(twin, { time: pause, input: () => 0 }, () => hurt)) continue
      choice = plan
      break
    }
    // With no way forward, wait, unless waiting is what would hurt.
    if (!choice && sight) {
      const wary = [moves.stand, moves.jump, moves.retreat, moves.escape, moves.walk]
      choice = wary.map(move => move(dir)).find(plan => {
        let hurt = false
        const twin = build(run, () => { hurt = true })
        match(twin, run)
        return perform(twin, plan, () => hurt) && !low(twin.player.floor) && clear(twin, dir, build, sight)
      })
    }
    if (!perform(run, choice ?? moves.stand())) return false
  }
  return false
}
