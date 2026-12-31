import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { stream } from '../src/side/boulders.js'
import { sideFoes } from '../src/side/foes/index.js'
import { startRun } from '../src/side/run.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { enemyHealth, tuning } from '../src/tuning.js'

const dt = 1 / 120, names = Object.keys(difficulties)
afterEach(() => setDifficulty('easy'))
// The crab's ledge runs from 6 to 26, with the crab in the middle, facing the way in.
const level = {
  bell: { x: 60, y: 0 }, end: 60, twoWay: true, bottom: -20, coins: [],
  ledges: [{ x: 0, y: 0, width: 8 }, { x: 16, y: 0, width: 20 }, { x: 60, y: 0, width: 8 }],
  foes: [{ type: 'slateCrab', x: 16 }],
}
const shelf = level.ledges[1], stats = () => tuning.enemies.slateCrab
function meet(x, options = {}, change = {}) {
  const run = startRun({ ...level, ...change }, options), [crab] = run.foes
  Object.assign(run.player, { x, y: 0, vy: 0, floor: shelf })
  return { run, crab, p: run.player }
}
const step = (run, seconds, dir = 0, act = () => {}) => { for (let i = 0; i < Math.round(seconds / dt); i++) { act(i * dt); run.step(dt, dir, true, false) } }
function until(run, ready, limit = 12, dir = 0) {
  for (let i = 0; i < limit / dt; i++) {
    if (ready()) return i * dt
    run.step(dt, dir, true, false)
  }
  assert.fail('waited too long')
}
// Jump from where the knight stands and land just beyond the crab.
function vault(run, crab) {
  const p = run.player, dir = Math.sign(crab.x - p.x)
  run.jump()
  do run.step(dt, (p.x - crab.x) * dir < 1.3 ? dir : 0, true, false); while (!p.floor)
  assert.ok((p.x - crab.x) * dir > 0.9, 'landed at ' + (p.x - crab.x))
}

test('it notices only a knight on its own ledge, within 6 m', () => {
  assert.equal(stats().notice, 6)
  const { run, crab, p } = meet(9.8)
  step(run, 2)
  assert.ok(!crab.awake && crab.x === 16)
  p.x = 10.2
  step(run, 0.3)
  assert.ok(crab.awake && crab.x < 16)
  // Another ledge beside this one, at the same height and closer.
  const beside = { ledges: [{ x: 6, y: 0, width: 12 }, { x: 16, y: 0, width: 8 }, level.ledges[2]], foes: [{ type: 'slateCrab', x: 13 }] }
  const near = startRun({ ...level, ...beside })
  Object.assign(near.player, { x: 11.9, y: 0, floor: near.level.ledges[0] })
  step(near, 3)
  assert.ok(!near.foes[0].awake && near.foes[0].x === 13)
})

test('it walks up, stops about 2 m away, raises its claws and shoves 2 m', () => {
  for (const [name, hearts] of [['easy', 0], ['normal', 0], ['hard', 1]]) {
    setDifficulty(name)
    let lost = 0
    const heard = [], { run, crab, p } = meet(11, { hurt: n => { lost += n }, sound: kind => heard.push(kind) })
    until(run, () => crab.x < 16)
    const from = crab.x, walked = until(run, () => crab.wind > 0)
    assert.ok(Math.abs((from - crab.x) / walked - stats().speed) < 0.1, name + ' walks')
    assert.ok(Math.abs(crab.x - p.x - 2) < 0.1, name + ' stops at ' + (crab.x - p.x))
    assert.ok(heard.includes('clack'))
    until(run, () => p.shove)
    step(run, 0.8)
    assert.ok(Math.abs(11 - p.x - 2) < 0.15, name + ' shoves ' + (11 - p.x))
    assert.equal(lost, hearts, name)
  }
})

test('the boots shorten its shove by 35%', () => {
  const { run, p } = meet(14, { boots: true })
  until(run, () => p.shove)
  step(run, 0.8)
  assert.ok(Math.abs(14 - p.x - 1.3) < 0.15)
})

test('its numbers follow the design, and the warning always matches the shove', () => {
  for (const [name, health, windup, speed, turn] of [['easy', 3, 0.8, 1.6, 0.9], ['normal', 4, 0.68, 1.84, 0.72], ['hard', 5, 0.56, 2.08, 0.585]]) {
    setDifficulty(name)
    assert.equal(enemyHealth('slateCrab', 1), health)
    for (const [key, value] of Object.entries({ windup, speed, turnTime: turn })) assert.ok(Math.abs(stats()[key] - value) < 0.005, name + ' ' + key)
    const { run, crab, p } = meet(14.2)
    until(run, () => crab.wind > 0)
    assert.ok(Math.abs(until(run, () => p.shove) - windup) < 0.03, name)
  }
})

test('a jump or a roll beats the shove', () => {
  for (const name of names) for (const move of ['jump', 'dodge']) {
    setDifficulty(name)
    const { run, crab, p } = meet(14.1)
    until(run, () => crab.wind > 0)
    until(run, () => crab.wind < 0.15)
    run[move](-1)
    step(run, 0.35)
    assert.ok(!p.shove && !(crab.wind > 0), name + ' ' + move)
  }
})

test('nothing can hit again straight after a shove', () => {
  const hits = [], boulders = stream([[40, 0], [7, 0, 0], [5, -8, 'drop']], { speed: 6, every: 0.7, damage: 1 })
  // Make the crab untouchable, to leave only the knight in the way.
  const { run, crab, p } = meet(13, { hurt: n => hits.push(run.player.time) }, { boulders: [] })
  until(run, () => p.shove)
  const then = p.time
  run.boulders.push(...boulders.map(b => ({ ...b })))
  crab.x = 25
  crab.ledge = null
  step(run, 3)
  assert.ok(hits.length)
  assert.ok(hits[0] - then >= 0.69, 'hit after ' + (hits[0] - then))
})

test('the sword clinks off its front and hurts it from behind', () => {
  const heard = [], { run, crab, p } = meet(14, { sound: kind => heard.push(kind) })
  const swing = () => { run.attack(); step(run, 0.4) }
  swing()
  assert.equal(crab.hp, 3)
  assert.ok(heard.includes('clink') && !heard.includes('hit'))
  p.safe = 9
  vault(run, crab)
  swing()
  assert.equal(crab.hp, 2)
  assert.ok(heard.includes('hit'))
  // One swing, one hit, however long it lasts.
  assert.equal(p.facing, Math.sign(crab.x - p.x))
})

test('it turns around slowly, with its back bare until it finishes', () => {
  for (const name of names) {
    setDifficulty(name)
    const { run, crab } = meet(14)
    vault(run, crab)
    until(run, () => crab.turn > 0)
    assert.equal(crab.facing, -1)
    const took = until(run, () => crab.facing === 1)
    assert.ok(Math.abs(took - stats().turnTime) < 0.03, name + ' took ' + took)
  }
})

test('a starting knight beats one from behind on every difficulty, without a scratch', () => {
  for (const name of names) {
    setDifficulty(name)
    let beaten = 0, shoves = 0
    const { run, crab, p } = meet(12, { victory: () => beaten++, sound: kind => { if (kind === 'hurt') shoves++ } })
    for (let round = 0; crab.hp && round < 6; round++) {
      until(run, () => crab.wind > 0 && !crab.turn, 20)
      vault(run, crab)
      while (crab.hp && crab.facing === Math.sign(crab.x - p.x)) {
        if (crab.turn && crab.turn < 0.12) break
        run.attack()
        run.step(dt, 0, true, false)
      }
    }
    assert.ok(!crab.hp && beaten === 1 && !shoves, name)
  }
})

test('it stays on its ledge, however the knight tempts it', () => {
  for (const name of names) for (const side of [-1, 1]) {
    setDifficulty(name)
    const { run, crab, p } = meet(16 + side * 3)
    for (let i = 0; i < 15 / dt; i++) {
      // Just off the lip, hanging in the air, then back.
      if (!p.fall) Object.assign(p, { x: 16 + side * (i % 600 < 300 ? 9.9 : 8), y: 0, vy: 0, floor: shelf, shove: 0 })
      run.step(dt, 0, false, false)
      assert.ok(Math.abs(crab.x - 16) <= 10 - 0.6, name + ' at ' + crab.x)
      assert.equal(crab.y, 0)
    }
  }
})

test('left alone it goes back to its place and faces the way in again', () => {
  const { run, crab, p } = meet(19)
  until(run, () => crab.facing === 1 && crab.x > 16.3)
  Object.assign(p, { x: 0, floor: level.ledges[0] })
  until(run, () => crab.x === 16 && crab.facing === -1)
  assert.ok(!crab.awake && !crab.wind)
})

test('its body stops a walk and a dodge, but not a jump over it', () => {
  for (const [x, dir] of [[13, 1], [19, -1]]) for (const roll of [false, true]) {
    const { run, crab, p } = meet(x)
    if (roll) run.dodge(dir)
    step(run, 1.2, dir, () => { p.safe = 1 })
    assert.ok((crab.x - p.x) * dir > 0.8, [x, roll, p.x - crab.x].join(' '))
  }
  const { run, crab } = meet(14)
  vault(run, crab)
})

test('landing on it bounces the knight clear and hurts nobody', () => {
  for (const offset of [-0.7, -0.2, 0, 0.3, 0.8]) {
    let hearts = 0
    const { run, crab, p } = meet(16, { hurt: n => { hearts += n } })
    Object.assign(p, { x: crab.x + offset, y: 3, floor: null, vy: 0 })
    until(run, () => p.vy > 5)
    until(run, () => p.floor)
    assert.ok(Math.abs(p.x - crab.x) > 1.2, 'clear by ' + (p.x - crab.x))
    assert.ok(!hearts && crab.hp === 3)
  }
  // Never over the edge, even when it stands at the lip.
  for (const lip of [6.9, 25.1]) for (const offset of [-0.5, 0, 0.5]) {
    const { run, crab, p } = meet(16)
    Object.assign(crab, { x: lip, cd: 9 })
    Object.assign(p, { x: lip + offset, y: 3, floor: null, vy: 0 })
    until(run, () => p.vy > 5)
    until(run, () => p.floor || p.y < -1)
    assert.equal(p.floor, shelf, lip + ' ' + offset)
  }
})

test('a boulder flattens it from any side, and it counts as a victory once', () => {
  for (const points of [[[30, 0], [7, 0, 0], [5, -8, 'drop']], [[7, 0], [25, 0, 0], [27, -8, 'drop']], [[24, 0], [16, 0, 3], [7, 0, 0], [5, -8, 'drop']]]) {
    const beaten = []
    const run = startRun({ ...level, boulders: stream(points, { speed: 6, every: 12, damage: 1 }) }, { victory: f => beaten.push(f) })
    step(run, 14)
    const [crab] = run.foes
    assert.ok(!crab.hp)
    assert.deepEqual(beaten, [crab])
  }
  const { run, crab } = meet(9, {}, { boulders: stream([[30, 0], [7, 0, 0], [5, -8, 'drop']], { speed: 6, every: 12, damage: 1 }) })
  until(run, () => !crab.hp)
  assert.ok(crab.flat > 0)
  step(run, 2)
  assert.equal(crab.flat, 0)
})

test('after a fall a standing crab goes home, and a beaten one stays beaten', () => {
  const pair = { foes: [{ type: 'slateCrab', x: 12 }, { type: 'slateCrab', x: 20 }] }
  const { run, p } = meet(14.5, {}, pair), [first, second] = run.foes
  first.hp = 0
  until(run, () => second.x < 18)
  Object.assign(p, { y: -21, floor: null })
  until(run, () => p.fall)
  until(run, () => !p.fall)
  assert.deepEqual([second.x, second.facing, second.wind], [20, -1, 0])
  assert.equal(first.hp, 0)
})

test('a knight who beat one before finds the ledge empty', () => {
  const run = startRun(level, { foes: [{ type: 'slateCrab', id: '53-0', x: 16, hp: 3, max: 3, gone: true }] })
  assert.deepEqual(run.foes, [])
  assert.ok(sideFoes.slateCrab.height > 0.8)
})
