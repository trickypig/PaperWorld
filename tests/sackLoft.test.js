import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startRun } from '../src/side/run.js'
import { sackLoft } from '../src/side/levels/sackLoft/area.js'
import { hoist, hooks, ledges, loft, nook, sacks } from '../src/side/levels/sackLoft/level.js'
import { loftScenery } from '../src/side/levels/sackLoft/scenery.js'

const dt = 1 / 120
const lantern = ledges.find(l => l.checkpoint), hooked = ledges.find(l => l.part === 'hooked')
const route = [ledges[0], ledges[1], sacks[0], ledges[2], sacks[1], lantern, hooked, hoist, ledges.at(-1)]
const at = (deck, time) => deck.path ? deck.path(time) : [deck.x, deck.y]

// Walk to the edge nearest the next foothold, wait until it will be in reach, then jump and steer onto it.
function leap(run, next) {
  const p = run.player, from = p.floor, dir = Math.sign(at(next, p.time)[0] - at(from, p.time)[0])
  const same = deck => deck === next || deck.path === next.path && !!next.path
  for (let i = 0; i < 2400; i++) {
    const edge = at(from, p.time)[0] + dir * (from.width / 2 - 0.15)
    const [x, y] = at(next, p.time + 0.6)
    if ((p.x - edge) * dir >= 0 && Math.abs(x - p.x) - next.width / 2 < 2.7 && y - p.y < 1.7) break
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
  const p = run.player
  for (let i = 0; i < 4800 && (hooked.x + hooked.width / 2 * dir - p.x) * dir > 0.7; i++) {
    const near = run.hooks.find(h => (h.x - p.x) * dir > -0.7 && Math.abs(h.x - p.x) < 1.9)
    if (near && !p.roll) run.dodge(dir)
    run.step(dt, near && !p.roll ? 0 : dir, false, false)
  }
}

test('the loft can be crossed from the window to the hoist bell and back without a fall', () => {
  for (const dir of [1, -1]) {
    let falls = 0
    const run = startRun(loft, { check: dir > 0 ? 0 : loft.bell.x, fell: () => falls++ }), p = run.player
    const way = dir > 0 ? route : route.toReversed()
    assert.equal(p.floor, way[0])
    for (let n = 1; n < way.length; n++) {
      assert.ok(leap(run, way[n]), 'step ' + n + ' going ' + dir)
      if (way[n] === hooked) duck(run, dir)
    }
    assert.equal(falls, 0)
    if (dir < 0) continue
    while (!run.nearBell()) run.step(dt, 1, false, false)
    run.attack()
    for (let i = 0; i < 40; i++) run.step(dt, 0, false, false)
    assert.ok(p.won)
  }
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

test('there is room to stand clear of the hooks at both ends, at the lantern and in the nook', () => {
  for (let t = 0; t < 30; t += 0.05)
    for (const hook of hooks) {
      const [x] = hook.path(t)
      assert.ok(x > hooked.x - hooked.width / 2 + 0.9 && x < hooked.x + hooked.width / 2 - 0.9)
      assert.ok(x - lantern.x > 2 && x - (nook.x + nook.width / 2) > 0.7)
    }
})

test('the coins behind the torn sack are reached by a jump from the lantern', () => {
  const run = startRun(loft, { check: lantern.x })
  assert.ok(leap(run, nook))
  for (const dir of [1, -1]) for (let i = 0; i < 10; i++) run.step(dt, dir, false, false)
  assert.ok(run.coins.some(c => c.taken && c.y > nook.y))
})

test('the level matches its area, and a level without hooks still runs', () => {
  assert.equal(sackLoft.length, loft.bell.x)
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
