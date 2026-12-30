import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startRun } from '../src/side/run.js'
import { sackLoft } from '../src/side/levels/sackLoft/area.js'
import { ledges, loft, nook } from '../src/side/levels/sackLoft/level.js'
import { difficulties } from '../src/difficulty.js'
import { tuned } from '../src/side/levels/index.js'
import { loftScenery } from '../src/side/levels/sackLoft/scenery.js'

const dt = 1 / 120
const [hooked, second] = ledges.filter(l => l.part === 'hooked'), belfry = ledges.find(l => l.part === 'belfry')
const modes = Object.keys(difficulties), versions = modes.map(name => tuned(loft, name))
const routeOf = ({ movers: [near, far, hoist] }) =>
  [ledges[0], ledges[1], near, ledges[2], far, ...ledges.slice(3, -1), hoist, ledges.at(-1)]
const at = (deck, time) => deck.path ? deck.path(time) : [deck.x, deck.y]

// Walk to the edge nearest the next foothold, wait until it will be in reach, then jump and steer onto it.
function leap(run, next) {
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
function duck(run, dir) {
  const p = run.player, hooked = p.floor
  const left = () => (hooked.x + hooked.width / 2 * dir - p.x) * dir
  for (let i = 0; i < 4800 && left() > 0.7; i++) {
    // A roll near the far edge would carry on over it.
    const near = left() > 3.4 && run.hooks.find(h => (h.x - p.x) * dir > -0.7 && Math.abs(h.x - p.x) < 1.9)
    if (near && !p.roll) run.dodge(dir)
    run.step(dt, near && !p.roll ? 0 : dir, false, false)
  }
}

test('every difficulty can be crossed from either end, over the bell, without a fall', () => {
  for (const level of versions) for (const dir of [1, -1]) {
    let falls = 0
    const route = routeOf(level), run = startRun(level, { check: dir > 0 ? 0 : loft.end, fell: () => falls++ }), p = run.player
    const way = dir > 0 ? route : route.toReversed()
    assert.equal(p.floor, way[0])
    for (let n = 1; n < way.length; n++) {
      assert.ok(leap(run, way[n]), 'step ' + n + ' going ' + dir + ' on ' + modes[versions.indexOf(level)])
      if (way[n].part === 'hooked') duck(run, dir)
      if (way[n] !== belfry) continue
      while (!run.nearBell()) run.step(dt, dir, false, false)
      run.attack()
      for (let i = 0; i < 40; i++) run.step(dt, 0, false, false)
      assert.ok(p.won)
      // Ringing it is no checkpoint.
      assert.equal(p.check, dir > 0 ? 0 : loft.end)
    }
    assert.equal(falls, 0)
    assert.equal(p.check, dir > 0 ? loft.end : 0)
  }
})

// Leave `from` at the last moment and hold the jump. `roll` is how long to roll first, in steps.
function longJump(level, from, dir, roll = null) {
  const run = startRun({ ...level, ledges: ledges.map(l => ({ ...l, checkpoint: l === from })) }, { check: from.x }), p = run.player, start = p.floor
  const left = () => (from.x + dir * from.width / 2 - p.x) * dir
  while (left() > (roll === null ? -0.06 : 1.2)) run.step(dt, dir, false, false)
  if (roll !== null) {
    run.dodge(dir)
    for (let i = 0; i < roll; i++) run.step(dt, dir, true, false)
  }
  run.jump()
  while (p.floor === start) run.step(dt, dir, true, false)
  while (!p.floor && !p.fall) run.step(dt, dir, true, false)
  return p.floor
}
test('no jump, even out of a roll, skips a hanging sack or the hoist', () => {
  const fixed = { ...loft, movers: [], hooks: [] }
  for (const [a, b] of [[ledges[1], ledges[2]], [ledges[2], hooked], [second, ledges.at(-1)]])
    for (const [from, dir] of [[a, 1], [b, -1]])
      for (const roll of [null, ...Array(50).keys()]) assert.equal(longJump(fixed, from, dir, roll), null, from.part + ' ' + roll)
})

// The share of a sack's swing during which a running jump from the ledge before it lands.
function opening(level, n) {
  const from = ledges[n + 1], sack = level.movers[n], edge = from.x + from.width / 2 - 0.1
  let landed = 0
  for (let i = 0; i < 60; i++) {
    const start = (i / 60) * sack.period
    const shifted = { ...sack, path: time => sack.path(time + start) }
    const run = startRun({ ...level, movers: [shifted], hooks: [], ledges: ledges.map(l => ({ ...l, checkpoint: l === from })) }, { check: from.x }), p = run.player
    p.x = edge
    run.jump()
    do {
      const gap = run.movers[0].x - p.x
      run.step(dt, Math.abs(gap) < 0.2 ? 0 : Math.sign(gap), true, false)
    } while (!p.floor && !p.fall)
    if (p.floor) landed++
  }
  return landed / 60
}
test('a jump to a sack has to be timed, and Easy leaves the most time for it', () => {
  for (const n of [0, 1]) {
    const shares = versions.map(level => opening(level, n)), seconds = shares.map((share, i) => share * versions[i].movers[n].period)
    for (const share of shares) assert.ok(share > 0.25 && share < 0.85, shares.join(' '))
    assert.ok(shares[0] > shares[1] && shares[1] > shares[2], shares.join(' '))
    assert.ok(seconds[0] > seconds[1] * 1.15 && seconds[1] > seconds[2] * 1.15, seconds.join(' '))
    assert.ok(seconds[2] > 0.9, seconds.join(' '))
  }
})

test('difficulty changes only what moves, so saved places and coins still fit', () => {
  for (const level of versions) for (const key of ['ledges', 'coins', 'bell', 'bottom']) assert.equal(level[key], loft[key])
  assert.equal(tuned(loft, 'unknown').movers[0].width, versions[1].movers[0].width)
  const plain = { ledges }
  assert.equal(tuned(plain, 'hard'), plain)
})

function underHook() {
  const run = startRun({ ...loft, ledges: ledges.map(l => l === hooked ? { ...l, checkpoint: true } : l) }, { check: hooked.x })
  return run
}
test('a swinging hook shoves a standing knight, but passes over a roll', () => {
  const standing = underHook()
  let shoved = false
  for (let i = 0; i < 600 && !shoved; i++) {
    standing.step(dt, 0, false, false)
    shoved = standing.player.shove > 0
  }
  assert.ok(shoved)
  const rolling = underHook()
  // Start inside the arc, and dodge just before the hook arrives.
  while (Math.abs(rolling.hooks[0].x - rolling.player.x) > 1.2) rolling.step(dt, 0, false, false)
  rolling.dodge(Math.sign(rolling.hooks[0].x - rolling.player.x))
  while (rolling.player.roll) {
    rolling.step(dt, 0, false, false)
    assert.ok(!rolling.player.shove)
  }
})

test('there is room to stand clear of the hooks at both ends of their boards and on the steps to the bell', () => {
  for (let t = 0; t < 30; t += 0.05)
    for (const hook of versions.flatMap(level => level.hooks)) {
      const [x] = hook.path(t), { width } = hooked
      assert.ok(Math.abs(x - hook.pivot) < width / 2 - 0.9)
      for (const step of ledges.filter(l => l.part === 'eaves')) assert.ok(Math.abs(x - step.x) - step.width / 2 > 0.7)
    }
})

test('the coins behind the torn sack are reached on the way up to the bell', () => {
  const run = startRun(loft)
  Object.assign(run.player, { x: hooked.x + 3, y: hooked.y, floor: hooked })
  assert.ok(leap(run, nook))
  for (const dir of [1, -1]) for (let i = 0; i < 10; i++) run.step(dt, dir, false, false)
  assert.ok(run.coins.some(c => c.taken && c.y > nook.y))
})

test('the level matches its area, and a level without hooks still runs', () => {
  assert.equal(sackLoft.length, loft.end)
  assert.ok(Math.abs(belfry.x - (hooked.x + second.x) / 2) < 0.01 && belfry.y > nook.y && nook.y > hooked.y)
  assert.ok(!ledges.some(l => l.checkpoint))
  assert.deepEqual(sackLoft.points, [['bell', 0, loft.bell.x]])
  assert.ok(loft.directions && loft.hint && loft.backdrop)
  const run = startRun({ ...loft, hooks: undefined })
  run.step(dt, 1, false, false)
  assert.deepEqual(run.hooks, [])
})

test('the loft draws with and without motion', () => {
  const scene = new Group(), run = startRun(loft), draw = loftScenery(scene, run)
  for (const reduced of [true, false]) {
    for (let i = 0; i < 20; i++) run.step(dt, 1, false, false)
    draw(0.1, reduced)
  }
  scene.updateMatrixWorld()
  scene.traverse(o => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
})
