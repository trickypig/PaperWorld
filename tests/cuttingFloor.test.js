import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startBattle } from '../src/battle.js'
import { cuttingFloor } from '../src/clearings/cuttingFloor/area.js'
import { bell, foot, lane, pit, seat } from '../src/clearings/cuttingFloor/layout.js'
import { floorScenery } from '../src/clearings/cuttingFloor/scenery.js'
import { difficulties } from '../src/difficulty.js'
import { restore } from '../src/game/save.js'
import { arrive, initial, points } from '../src/story.js'

function visit(p, dt = 1 / 60, difficulty = 'normal') {
  if (!p) {
    p = initial()
    p.difficulty = difficulty
    arrive(p, cuttingFloor.id, 0, 'boulderRun')
  }
  const world = { enemies: [], items: points(p.zone), spark() {}, hurt() {} }
  let rewards = 0
  const b = startBattle(p, world, assert.fail, assert.fail, () => rewards++)
  const f = b.hero.shift
  function until(condition, dx = 0, ds = 0, limit = 50) {
    let elapsed = 0
    while (!condition()) {
      assert.ok(elapsed < limit, 'Timed out at ' + JSON.stringify({ x: p.x, s: p.s, phase: f.phase }))
      b.tick(dt, dx, ds)
      elapsed += dt
    }
    return elapsed
  }
  const phase = name => until(() => f.phase === name)
  const wait = (seconds, dx, ds) => {
    let t = 0
    until(() => (t += dt) > seconds, dx, ds)
  }
  function start() {
    until(() => p.s > 3.6, 0, 1)
  }
  return { p, b, f, start, phase, until, wait, rewards: () => rewards }
}

test('the first step into the yard starts the shift, blows only glance off and three unassisted deliveries expose the stairs', () => {
  const { p, b, f, wait, start, phase } = visit()
  wait(10)
  assert.equal(f.phase, 'idle')
  start()
  wait(0.28, 0, 1)
  b.attack()
  assert.ok(f.clang)
  assert.equal(p.wins, 0)
  const draw = floorScenery(new Group())
  for (let i = 0; i < 3; i++) {
    phase('roll')
    wait(1.5)
    assert.equal(f.ball.s, lane)
    draw(p.s, 0.016, p.x, false, b.hero)
    phase('break')
    assert.equal(f.cleared, i + 1)
    assert.ok(!f.ball && f.ring)
  }
  phase('brace')
  assert.ok(!p.flags.foremanResting)
  assert.equal(restore(structuredClone(p)).s, 2.7)
})

test('a jump clears a shockwave, a grounded knight loses just one heart', () => {
  for (const jump of [true, false]) {
    const { p, b, phase, wait, start } = visit()
    const hp = p.hp
    start()
    phase('wave')
    wait(0.18)
    if (jump) b.jump()
    phase('pull')
    assert.equal(p.hp, hp - Number(!jump))
  }
})

test('the boots reduce knockback by 35% without preventing damage', () => {
  const travel = [false, true].map(boots => {
    const { p, start, phase } = visit()
    p.flags.foremanBoots = boots
    start()
    phase('wave')
    const s = p.s, hp = p.hp
    phase('pull')
    assert.equal(p.hp, hp - 1)
    return s - p.s
  })
  assert.ok(travel[0] > 0 && Math.abs(travel[1] / travel[0] - 0.65) < 1e-6)
})

test('a delivery can strike once, but neither rolling nor walking bypasses the gate and rockfall', () => {
  for (const x of [pit.x, bell.x, 7]) {
    const { p, b, f, phase, wait, start } = visit()
    start()
    phase('pull')
    p.x = x
    p.s = lane - 1
    b.dodge(0, 1)
    wait(1.2, 0, 1)
    assert.ok(p.s <= foot)
    if (x === bell.x) assert.ok(p.s < lane)
    const hp = p.hp
    phase('break')
    assert.equal(f.cleared, 1)
    if (x === 7) assert.equal(p.hp, hp - 1)
  }
})

test('a direct hit rebounds, a miss opens the stairs, a missed opening offers another charge', () => {
  const { p, f, start, phase, wait } = visit()
  start()
  phase('aim')
  p.x = 0
  p.s = 5
  const hp = p.hp
  phase('recoil')
  assert.equal(p.hp, hp - 1)
  phase('brace')
  wait(1, -1, 0)
  phase('stuck')
  assert.equal(f.cleared, 3)
  wait(difficulties.normal.foreman.stuck + 0.2)
  assert.equal(f.phase, 'home')
  phase('brace')
  assert.equal(f.cleared, 3)
  assert.ok(!p.flags.foremanResting)
})

test('once the rubble is gone the guard still holds the stairs until a crash', () => {
  const { p, b, start, phase, wait } = visit()
  start()
  phase('guard')
  p.x = bell.x
  p.s = foot - 0.1
  b.dodge(0, 1)
  wait(2, 0, 1)
  assert.ok(p.s <= foot)
  b.attack()
  assert.ok(!p.flags.foremanResting)
})

for (const [name, warning, speed, opening, damage] of [
  ['easy', 1.8, 12, 3.5, 1],
  ['normal', 1.35, 15, 3, 1],
  ['hard', 0.95, 19, 2.5, 2],
]) {
  test(name + ' times the warnings, charge and recovery and deals the expected damage', () => {
    const { p, f, start, phase, wait } = visit(undefined, 0.01, name)
    const timed = (to, seconds) => {
      const elapsed = phase(to)
      assert.ok(Math.abs(elapsed - seconds) < 0.011, to + ' took ' + elapsed)
    }
    const hp = p.hp
    start()
    phase('lift')
    timed('wave', warning)
    phase('pull')
    assert.equal(p.hp, hp - damage)
    timed('roll', warning)
    phase('wind')
    timed('sweep', warning)
    phase('aim')
    p.s = 5
    phase('brace')
    timed('charge', warning)
    p.x = 7
    timed('stuck', f.goal.length / speed)
    wait(opening - 0.1)
    assert.equal(f.phase, 'stuck')
    timed('home', opening - f.age)
    phase('brace')
    assert.equal(f.cleared, 3)
  })

  for (const side of [-1, 1]) test(name + ' lets a starting knight dodge to side ' + side + ', climb, ring once and return in peace', () => {
    const { p, b, f, start, until, phase, wait, rewards } = visit(undefined, 0.033, name)
    start()
    phase('aim')
    p.x = 0
    p.s = 5
    phase('brace')
    b.dodge(side, 0)
    until(() => f.phase === 'stuck', side, 0)
    assert.ok(Math.abs(p.x) > 9)
    // From the opposite wall, cut diagonally and use the starter dodge
    // to cover the distance in the tighter Normal and Hard openings.
    if (side > 0) {
      const diagonal = Math.SQRT1_2
      if (name !== 'easy') b.dodge(-1, 1)
      until(() => p.s >= foot - 0.2, -diagonal, diagonal)
      if (name === 'hard') b.dodge(-1, 0)
      until(() => p.x < bell.x + 1.25, -1, 0)
    } else until(() => p.x > bell.x - 1.25, 1, 0)
    until(() => p.s > foot, 0, 1, opening)
    assert.equal(f.phase, 'stuck')
    assert.ok(f.age <= opening)
    wait(opening + 1.6)
    assert.equal(f.phase, 'home')
    until(() => p.s >= 16, 0, 1)
    b.attack()
    assert.equal(p.flags.foremanResting, true)
    const hp = p.hp, gold = p.coins
    assert.ok(gold > 0 && !p.wins)
    wait(11)
    assert.equal(f.phase, 'rest')
    assert.deepEqual([f.x, f.s], [seat.x, seat.s])
    b.attack()
    assert.ok(f.reply)
    assert.deepEqual([p.hp, p.coins, rewards()], [hp, gold, 1])
    const back = visit(restore(structuredClone(p)))
    assert.equal(back.f.phase, 'rest')
    assert.equal(back.f.cleared, 3)
    back.wait(2, 0, -1)
    back.until(() => back.p.x >= pit.x, 1, 0)
    back.until(() => back.p.s > foot, 0, 1)
    assert.equal(back.p.hp, hp)
  })
}
