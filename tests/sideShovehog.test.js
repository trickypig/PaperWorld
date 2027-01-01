import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Box3, Group, Vector3 } from 'three'
import { hazardView } from '../src/side/hazards.js'
import { stream } from '../src/side/boulders.js'
import { sideFoes } from '../src/side/foes/index.js'
import { startRun } from '../src/side/run.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { enemyHealth, tuning } from '../src/tuning.js'

const dt = 1 / 120, names = Object.keys(difficulties)
afterEach(() => setDifficulty('easy'))
// The hog's ledge runs from 6 to 30, with a drop at both ends. It faces the way in.
const shelf = { x: 18, y: 0, width: 24 }
const level = {
  bell: { x: 80, y: 0 }, end: 80, twoWay: true, bottom: -20, coins: [],
  ledges: [{ x: 0, y: 0, width: 8 }, shelf, { x: 80, y: 0, width: 8 }],
  foes: [{ type: 'shovehog', x: 20 }],
}
// A stop block at the near end, and a rock face at the far one.
const block = { x: 6.3, y: 0.8, width: 0.6, solid: true }, wall = { x: 35, y: 3, width: 10, solid: true }
const walled = { ledges: [level.ledges[0], shelf, block, wall, level.ledges[2]] }
const stats = () => tuning.enemies.shovehog, { width } = sideFoes.shovehog ?? {}
function meet(x, options = {}, change = {}) {
  const run = startRun({ ...level, ...change }, options), [hog] = run.foes
  Object.assign(run.player, { x, y: 0, vy: 0, floor: shelf })
  return { run, hog, p: run.player }
}
const step = (run, seconds, dir = 0, act = () => {}) => { for (let i = 0; i < Math.round(seconds / dt); i++) { act(i * dt); run.step(dt, dir, true, false) } }
function until(run, ready, limit = 12, dir = 0) {
  for (let i = 0; i < limit / dt; i++) {
    if (ready()) return i * dt
    run.step(dt, dir, true, false)
  }
  assert.fail('waited too long')
}
const rushing = hog => !!hog.charge && !hog.wind && !hog.charge.rest
// Stand still until it is close, then jump straight up.
function hop(run, hog) {
  const { player: p } = run
  until(run, () => rushing(hog) && Math.abs(hog.x - p.x) < 4)
  run.jump()
}

test('it dozes until a knight is on its own ledge, within 9 m', () => {
  assert.equal(stats().range, 9)
  const { run, hog, p } = meet(10.8)
  step(run, 2)
  assert.ok(!hog.awake && hog.x === 20 && !hog.charge)
  p.x = 11.2
  step(run, 0.1)
  assert.ok(hog.awake && hog.wind > 0)
  const beside = { ledges: [{ x: 6, y: 0, width: 12 }, { x: 24, y: 0, width: 24 }, level.ledges[2]], foes: [{ type: 'shovehog', x: 16 }] }
  const near = startRun({ ...level, ...beside })
  Object.assign(near.player, { x: 11.9, y: 0, floor: near.level.ledges[0] })
  step(near, 3)
  assert.ok(!near.foes[0].awake && near.foes[0].x === 16)
})

test('it snorts a full warning ahead, then charges the way it was facing', () => {
  for (const [name, health, windup, speed] of [['easy', 5, 0.95, 10], ['normal', 7, 0.8075, 11.5], ['hard', 8, 0.665, 13]]) {
    setDifficulty(name)
    assert.equal(enemyHealth('shovehog', 1), health)
    const heard = [], { run, hog, p } = meet(13, { sound: kind => heard.push(kind) })
    until(run, () => hog.wind > 0)
    assert.ok(heard.includes('snort'))
    assert.ok(Math.abs(until(run, () => hog.x < 20) - windup) < 0.03, name)
    // Too late to change its mind.
    Object.assign(p, { x: 28, safe: 9 })
    const from = hog.x
    step(run, 0.5)
    assert.ok(Math.abs((from - hog.x) / 0.5 - speed) < 0.1, name + ' runs at ' + (from - hog.x) / 0.5)
  }
})

test('a charge shoves the knight 3.5 m, and the hog stops short of the edge itself', () => {
  for (const [name, hearts] of [['easy', 0], ['normal', 0], ['hard', 1]]) for (const boots of [false, true]) {
    setDifficulty(name)
    let lost = 0
    const { run, hog, p } = meet(13, { boots, hurt: n => { lost += n } })
    until(run, () => p.shove)
    const from = p.x
    step(run, 0.9)
    assert.ok(Math.abs(from - p.x - (boots ? 2.275 : 3.5)) < 0.15, name + ' shoves ' + (from - p.x))
    assert.equal(lost, hearts, name)
    assert.ok(p.floor === shelf && hog.hp && hog.x > p.x)
  }
})

test('a hog that hits the knight never goes over after them, from any spot on the ledge', () => {
  for (const name of names) for (let x = 6.1; x < 29.9; x += 0.3) {
    if (Math.abs(x - 20) < width + 0.2 || Math.abs(x - 20) > 8.9) continue
    setDifficulty(name)
    const { run, hog, p } = meet(x)
    until(run, () => p.shove)
    step(run, 0.8)
    assert.ok(hog.hp && !hog.fall && Math.abs(hog.x - 18) <= 12 - 0.6, name + ' from ' + x + ' stops at ' + hog.x)
  }
})

test('a jump or a roll beats the charge on every difficulty', () => {
  for (const name of names) for (const move of ['jump', 'dodge']) {
    setDifficulty(name)
    let hearts = 0
    const { run, hog, p } = meet(14, { hurt: n => { hearts += n } })
    if (move === 'jump') hop(run, hog)
    else {
      until(run, () => rushing(hog) && hog.x - p.x < 3.2)
      run.dodge(1)
    }
    until(run, () => hog.x < p.x - 1.5)
    assert.ok(!p.shove && !hearts, name + ' ' + move)
  }
})

test('a miss takes it over an open edge, which counts as one victory', () => {
  const beaten = [], heard = [], { run, hog, p } = meet(14, { victory: f => beaten.push(f), sound: kind => heard.push(kind) })
  hop(run, hog)
  until(run, () => hog.fall)
  assert.ok(!hog.hp && heard.includes('grunt'))
  // Its legs carry it out over the drop before it goes down.
  step(run, 0.2)
  assert.ok(hog.x < 6 - 0.5 && hog.y === 0)
  step(run, 0.5)
  assert.ok(hog.y < -1)
  step(run, 3)
  assert.ok(!hog.fall && !p.shove && p.floor === shelf)
  assert.deepEqual(beaten, [hog])
})

test('a hog that falls bounces off a shelf below, out toward the viewer', () => {
  const low = { x: 5, y: -1.5, width: 2 }, { run, hog } = meet(14, {}, { ledges: [...level.ledges, low] })
  hop(run, hog)
  until(run, () => hog.z > 0)
  assert.ok(Math.abs(hog.y - low.y) < 0.3)
  until(run, () => hog.z > 1.6)
  until(run, () => hog.y < low.y - 1)
})

test('a stop block or a rock face costs it 2 health and leaves it dizzy, then it turns and charges again', () => {
  for (const [name, rest] of [['easy', 1.1], ['normal', 0.88], ['hard', 0.715]]) for (const x of [14, 26]) {
    setDifficulty(name)
    const heard = [], { run, hog, p } = meet(x, { sound: kind => heard.push(kind) }, walled), way = Math.sign(x - 20)
    hop(run, hog)
    until(run, () => hog.charge?.dizzy)
    assert.ok(heard.includes('crash'))
    assert.equal(hog.hp, hog.max - 2, name)
    // Its nose is against whatever stopped it.
    assert.ok(Math.abs(hog.x + way * width - (way < 0 ? 6.6 : 30)) < 0.15, 'stopped at ' + hog.x)
    assert.ok(Math.abs(until(run, () => !hog.charge) - rest) < 0.03, name)
    until(run, () => hog.facing === -way && hog.wind > 0, 2)
    p.safe = 9
    until(run, () => rushing(hog))
  }
})

// The hog sees a knight at 10.1, and the crab doesn't yet.
const pair = { foes: [{ type: 'slateCrab', x: 16.2 }, { type: 'shovehog', x: 18.9 }] }
test('it pushes a Slate Crab ahead of it and over the edge, and each counts once', () => {
  for (const name of names) {
    setDifficulty(name)
    const beaten = [], run = startRun({ ...level, ...pair }, { victory: f => beaten.push(f.type) }), [crab, hog] = run.foes, p = run.player
    Object.assign(p, { x: 10.1, y: 0, floor: shelf })
    until(run, () => rushing(hog) && hog.x - p.x < 5.4)
    run.jump()
    until(run, () => hog.x - crab.x < 2 && hog.x < 14)
    assert.ok(crab.x < hog.x && hog.x - crab.x > 1.5, 'carried in front')
    until(run, () => hog.fall && crab.fall)
    assert.ok(!p.shove, name)
    step(run, 3)
    assert.deepEqual(beaten.sort(), ['shovehog', 'slateCrab'], name)
  }
})

test('a crab shoved into a wall is hurt too, and one pushed into the knight passes the shove on', () => {
  const run = startRun({ ...level, ...walled, ...pair }), [crab, hog] = run.foes, p = run.player
  Object.assign(p, { x: 10.1, y: 0, floor: shelf })
  until(run, () => rushing(hog) && hog.x - p.x < 5.4)
  run.jump()
  until(run, () => hog.charge?.dizzy)
  assert.deepEqual([crab.hp, hog.hp], [crab.max - 2, hog.max - 2])
  assert.ok(crab.x - 0.85 > 6.5 && hog.x - crab.x > 1.7)

  const again = startRun({ ...level, ...pair }), [front, back] = again.foes, q = again.player
  Object.assign(q, { x: 10.1, y: 0, floor: shelf })
  Object.assign(front, { cd: 9 })
  until(again, () => q.shove)
  assert.ok(back.x - q.x > 2.4, 'through the crab')
  step(again, 1)
  assert.ok(front.hp && back.hp && !front.carried)
})

test('two that meet are both hurt and dizzy', () => {
  const run = startRun({ ...level, foes: [{ type: 'shovehog', x: 10 }, { type: 'shovehog', x: 24 }] }), p = run.player
  Object.assign(p, { x: 17, y: 0, floor: shelf })
  run.foes[0].facing = 1
  until(run, () => run.foes.every(rushing) && run.foes.some(f => Math.abs(f.x - p.x) < 4))
  run.jump()
  until(run, () => run.foes.some(f => f.charge?.dizzy))
  for (const f of run.foes) assert.ok(f.charge.dizzy && f.hp === f.max - 2)
  assert.ok(run.foes[1].x - run.foes[0].x > 1.8)
})

test('a boulder flattens it, waiting, charging or dizzy', () => {
  for (const state of ['waiting', 'charging', 'dizzy']) {
    const beaten = [], { run, hog, p } = meet(state === 'waiting' ? 7 : 14, { victory: f => beaten.push(f) }, walled)
    if (state === 'waiting') p.x = 7
    if (state === 'charging') until(run, () => rushing(hog))
    if (state === 'dizzy') { hop(run, hog); until(run, () => hog.charge?.dizzy) }
    const spot = [hog.x, 0.6]
    run.boulders.push({ out: true, x: spot[0], y: spot[1], radius: 0.6, path: () => spot, struck: () => null, damage: 0, way: -1 })
    run.step(dt, 0, false, false)
    assert.ok(!hog.hp && hog.flat > 0 && !hog.charge, state)
    step(run, 2)
    assert.deepEqual(beaten, [hog])
  }
})

test('a starting knight can beat one with a sword beside a stop block, on every difficulty', () => {
  for (const name of names) {
    setDifficulty(name)
    let beaten = 0, shoves = 0
    const { run, hog, p } = meet(14, { victory: () => beaten++ }, walled)
    for (let round = 0; hog.hp && round < 9; round++) {
      until(run, () => rushing(hog) && Math.abs(hog.x - p.x) < 4 || !hog.hp)
      run.jump()
      until(run, () => { shoves += p.shove > 0; return hog.charge?.dizzy || !hog.hp })
      // Walk up and swing until it stops seeing stars.
      while (hog.charge?.dizzy) {
        const way = Math.sign(hog.x - p.x)
        if (Math.abs(hog.x - p.x) < 2.2 && p.floor) run.attack()
        run.step(dt, Math.abs(hog.x - p.x) > 2 ? way : 0, true, false)
      }
      // Back off to give it a run.
      const away = Math.sign(p.x - hog.x)
      for (let i = 0; i < 0.5 / dt && hog.hp && !hog.wind; i++) run.step(dt, away, true, false)
    }
    assert.ok(!hog.hp && beaten === 1 && !shoves, name)
  }
})

test('a knight against a wall can always get away, and is never left inside the rock', () => {
  for (const name of names) for (const [x, way] of [[7.1, 1], [29.7, -1]]) for (const wait of [0, 0.2, 0.5]) {
    setDifficulty(name)
    const { run, hog, p } = meet(x, {}, { ...walled, foes: [{ type: 'shovehog', x: x + way * 8 }] })
    for (let round = 0; round < 3; round++) {
      until(run, () => p.shove || hog.charge?.dizzy)
      step(run, 0.4 + wait)
      assert.ok(p.x > 6.6 && p.x < 30, name + ' at ' + p.x)
    }
    // Jump out past it.
    for (let i = 0; i < 6 / dt && (p.x - x) * way < 4; i++) {
      if (p.floor && !p.shove) run.jump()
      run.step(dt, way, true, false)
    }
    assert.ok((p.x - x) * way >= 4, name + ' stuck at ' + p.x)
  }
})

test('landing on its back bounces the knight clear and hurts nobody', () => {
  for (const offset of [-0.8, -0.2, 0, 0.3, 0.8]) {
    let hearts = 0
    const { run, hog, p } = meet(20, { hurt: n => { hearts += n } })
    Object.assign(p, { x: hog.x + offset, y: 3, floor: null, vy: 0 })
    until(run, () => p.vy > 5)
    step(run, 0.3)
    assert.ok(!hearts && hog.hp === 5 && Math.abs(p.x - hog.x) > 1)
  }
})

test('after a fall a standing hog goes home, and a beaten one stays beaten', () => {
  const two = { foes: [{ type: 'shovehog', x: 12 }, { type: 'shovehog', x: 24 }] }
  const run = startRun({ ...level, ...walled, ...two }), [first, second] = run.foes, p = run.player
  first.hp = 0
  Object.assign(p, { x: 17, y: 0, floor: shelf })
  until(run, () => rushing(second) && second.x < 23)
  Object.assign(p, { y: -21, floor: null })
  until(run, () => p.fall)
  until(run, () => !p.fall)
  assert.deepEqual([second.x, second.facing, second.wind, second.charge], [24, -1, 0, null])
  assert.equal(first.hp, 0)
})

test('it never walks off its ledge, and goes home when left alone', () => {
  for (const name of names) for (const side of [-1, 1]) {
    setDifficulty(name)
    const { run, hog, p } = meet(18 + side * 6, {}, walled)
    for (let i = 0; i < 12 / dt; i++) {
      // Just off the lip, hanging in the air.
      if (!p.fall) Object.assign(p, { x: 18 + side * 11.9, y: 2, vy: 0, floor: shelf, shove: 0, safe: 1 })
      run.step(dt, 0, false, false)
      assert.ok(hog.fall || Math.abs(hog.x - 18) <= 12 - 0.6, name + ' at ' + hog.x)
      if (!hog.hp) break
    }
    Object.assign(p, { x: 0, y: 0, floor: level.ledges[0] })
    if (hog.hp) until(run, () => hog.x === 20 && hog.facing === -1 && !hog.awake, 20)
  }
})

test('whatever the knight does among hogs, crabs and boulders, each pays once and nobody is left in the air', () => {
  for (const name of names) for (let seed = 1; seed <= 12; seed++) {
    setDifficulty(name)
    let n = seed * 7919
    const r = () => (n = n * 16807 % 2147483647) / 2147483647
    const beaten = [], run = startRun({
      ...level, ...seed % 2 ? walled : {},
      foes: [{ type: 'slateCrab', x: 12 }, { type: 'shovehog', x: 16 }, { type: 'slateCrab', x: 20.5 }, { type: 'shovehog', x: 25 }],
      boulders: stream([[40, 0], [7, 0, 0], [5, -8, 'drop']], { speed: 5, every: 7, damage: 1 }),
    }, { victory: f => beaten.push(f), hurt() {} }), p = run.player
    Object.assign(p, { x: 9, y: 0, floor: shelf })
    let dir = 1
    for (let i = 0; i < 40 / dt; i++) {
      if (r() < 0.02) dir = Math.floor(r() * 3) - 1
      if (r() < 0.02) run.jump()
      if (r() < 0.006) run.dodge(dir)
      run.step(dt, dir, true, r() < 0.02)
      // Send them back to the shelf when they wander off it.
      if (p.floor && p.floor !== shelf && !p.floor.solid) Object.assign(p, { x: 7 + r() * 22, y: 0, floor: shelf })
      assert.ok(Number.isFinite(p.x + p.y))
      for (const f of run.foes) {
        assert.ok(Number.isFinite(f.x + f.y + f.z + f.wind))
        if (f.hp) assert.ok(f.y === 0 && Math.abs(f.x - 18) <= 12, `${name} ${seed}: ${f.type} at ${f.x}`)
        else assert.ok(beaten.includes(f) && !f.charge)
      }
      const up = run.foes.filter(f => f.hp).sort((a, b) => a.n - b.n)
      for (let j = 1; j < up.length; j++) assert.ok(up[j].x > up[j - 1].x, `${name} ${seed}: one passed through another`)
    }
    assert.equal(new Set(beaten).size, beaten.length)
    assert.deepEqual(new Set(beaten), new Set(run.foes.filter(f => !f.hp)))
  }
})

// Draws a run in a scene of its own, stepping both together.
function drawn(run, reduce = false) {
  const scene = new Group(), draw = hazardView(scene, run)
  const find = name => scene.getObjectByName(name)
  const play = (seconds, dir = 0) => {
    for (let t = 0; t < seconds - 1e-6; t += 0.025) {
      for (let i = 0; i < 3; i++) run.step(dt, dir, true, false)
      draw(0.025, run.player.time, reduce)
      scene.traverse(o => assert.ok([...o.position.toArray(), ...o.scale.toArray(), o.rotation.x, o.rotation.y, o.rotation.z].every(Number.isFinite), o.name))
    }
  }
  const playUntil = ready => { for (let t = 0; !ready(); t += 0.025) { assert.ok(t < 12, 'waited too long'); play(0.025) } }
  return { scene, find, play, playUntil }
}

test('a full warning shows on the ground, as far as the charge will go, with and without motion', () => {
  for (const reduce of [false, true]) for (const [change, left] of [[{}, 6], [walled, 6.6]]) {
    const { run, hog } = meet(13, {}, change), { find, play, playUntil } = drawn(run, reduce)
    play(0.1)
    const lane = find('lane'), snout = find('snout')
    assert.ok(!lane.visible)
    const raised = snout.position.y
    playUntil(() => hog.wind > 0 && hog.wind < 0.9)
    assert.ok(lane.visible)
    lane.updateWorldMatrix(true, false)
    const box = new Box3().setFromObject(lane)
    assert.ok(Math.abs(box.max.x - hog.x) < 0.1 && box.min.x > left - 1.6 && box.min.x < left + 0.1, 'from ' + box.max.x + ' to ' + box.min.x)
    assert.ok(Math.abs(box.min.y) < 0.15 && Math.abs(box.max.y) < 0.15)
    play(0.3)
    assert.ok(snout.position.y < raised - 0.15, 'its snout is down')
    playUntil(() => rushing(hog))
    assert.ok(!lane.visible)
  }
})

test('a hog is drawn through a crash, a fall and a flattening', () => {
  for (const reduce of [false, true]) {
    const crash = meet(14, {}, walled), one = drawn(crash.run, reduce)
    one.playUntil(() => rushing(crash.hog) && crash.hog.x < 18)
    crash.run.jump()
    one.playUntil(() => crash.hog.charge?.dizzy)
    one.play(0.05)
    assert.ok(one.find('stars').visible && one.find('shovehog').visible)

    const fall = meet(14, {}, { ledges: [...level.ledges, { x: 5, y: -1.5, width: 2 }] }), two = drawn(fall.run, reduce)
    two.playUntil(() => rushing(fall.hog) && fall.hog.x < 18)
    fall.run.jump()
    two.playUntil(() => fall.hog.z > 1)
    const body = two.find('shovehog')
    assert.ok(body.visible && Math.abs(body.position.z - fall.hog.z) < 1e-6 && Math.abs(body.position.y - fall.hog.y) < 1e-6)
    two.play(3)
    assert.ok(!body.visible)

    const flat = meet(14), three = drawn(flat.run, reduce), { hog } = flat
    three.play(0.1)
    const tall = () => new Box3().setFromObject(three.find('shovehog')).getSize(new Vector3()).y
    const before = tall()
    flat.run.boulders.push({ out: true, x: hog.x, y: 0.6, radius: 0.6, path: () => [hog.x, 0.6], struck: () => null, damage: 0, way: -1 })
    flat.run.step(dt, 0, false, false)
    flat.run.boulders.length = 0
    three.play(0.1)
    assert.ok(three.find('shovehog').visible && tall() < before * 0.5, tall() + ' of ' + before)
    three.play(2)
    assert.ok(!three.find('shovehog').visible)
  }
})
