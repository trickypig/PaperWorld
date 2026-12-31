import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { looks, makeEnemy } from '../src/looks/index.js'
import { startBattle } from '../src/battle.js'
import { dropTime } from '../src/behaviors/shared.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { arrive, initial, zones } from '../src/story.js'
import { tuning } from '../src/tuning.js'

// Quarry Rim's last landing is open on both sides. The one before it has a railing on the left.
const rim = 50, area = zones[rim].clearing, dt = 1 / 60
const names = Object.keys(difficulties)
const hog = (x, s, extra) => ({
  type: 'shovehog', x, s, home: { x, s }, ...extra, hp: 5, max: 5, range: 9, cd: 0, wind: 0, stun: 0, flash: 0, walked: 0,
})
function meet(x, s, ...enemies) {
  const p = initial(), won = []
  arrive(p, rim, 0, 'pitDescent')
  Object.assign(p, { x, s })
  const battle = startBattle(p, { items: [], enemies, spark() {}, hurt() {} }, f => won.push(f), () => {})
  const tick = (dx = 0, ds = 0) => battle.tick(dt, dx, ds, false)
  function until(done, dx, ds) {
    for (let i = 0; i < 900; i++) {
      if (done()) return
      tick(dx, ds)
    }
    assert.fail('nothing happened')
  }
  const wait = seconds => { for (let i = 0; i < Math.round(seconds / dt); i++) tick() }
  return { p, battle, hero: battle.hero, won, tick, until, wait }
}
const running = f => f.charge && f.wind <= 0 && !f.charge.rest
test.afterEach(() => setDifficulty('easy'))

test('sidestep it and it runs off an open edge', () => {
  for (const name of names) {
    setDifficulty(name)
    const f = hog(-2, 57), v = meet(0, 57, f)
    v.until(() => f.wind > 0)
    assert.equal(f.charge.end, 'open')
    for (let i = 0; i < 18; i++) v.tick(0, 1)
    v.until(() => !f.hp)
    assert.deepEqual([v.p.hp, v.won.length], [5, 1], name)
  }
})

test('jump over it and it runs off an open edge', () => {
  for (const name of names) {
    setDifficulty(name)
    const f = hog(-3.5, 57), v = meet(1, 57, f)
    v.until(() => running(f) && (v.p.x - f.x) / tuning.enemies.shovehog.chargeSpeed < 0.25)
    v.battle.jump()
    v.until(() => !f.hp)
    assert.deepEqual([v.p.hp, v.p.x, v.won.length], [5, 1, 1], name)
  }
})

test('roll through it and it runs off an open edge', () => {
  for (const name of names) {
    setDifficulty(name)
    const f = hog(-3.5, 57), v = meet(1, 57, f)
    v.until(() => running(f) && v.p.x - f.x < 3)
    v.battle.dodge(-1, 0)
    v.until(() => !f.hp)
    assert.deepEqual([v.p.hp, v.won.length], [5, 1], name)
    assert.ok(v.p.x < 1)
  }
})

// Bait it into the railing on the left of this landing, and step aside.
function crashed(f, name = 'easy') {
  setDifficulty(name)
  const v = meet(-6, 33, f)
  v.until(() => f.wind > 0)
  assert.equal(f.charge.end, 'rail')
  for (let i = 0; i < 18; i++) v.tick(0, -1)
  v.until(() => f.charge?.rest || !f.hp)
  return v
}

test('a railing hurts it and leaves it dizzy for a second, then it turns and charges again', () => {
  for (const name of names) {
    const f = hog(-4, 33), v = crashed(f, name), { x, s } = f
    assert.ok(f.charge.dizzy && area.floor(x, s, 0.4), name)
    assert.deepEqual([f.hp, v.p.hp, v.won.length], [3, 5, 0], name)
    let dizzy = 0
    while (f.charge?.rest) {
      assert.deepEqual([f.x, f.s], [x, s], name)
      v.tick()
      dizzy += dt
    }
    assert.ok(dizzy > 0.6 && dizzy < 1.2, name + ' ' + dizzy)
    v.until(() => f.charge)
    assert.ok(!v.hero.fall && f.wind > 0)
    const d = Math.hypot(v.p.x - f.x, v.p.s - f.s)
    assert.ok(f.charge.x * (v.p.x - f.x) + f.charge.s * (v.p.s - f.s) > d * 0.99, name)
  }
})

test('it trots home after a crash if the knight has gone', () => {
  const f = hog(-4, 33), v = crashed(f)
  Object.assign(v.p, { x: 0, s: 42 })
  assert.ok(area.floor(0, 42) && Math.hypot(4, 9) > f.range)
  v.until(() => {
    assert.ok(!v.hero.fall && area.floor(f.x, f.s))
    return Math.hypot(f.x - f.home.x, f.s - f.home.s) < 0.1
  })
})

test('the last crash beats it', () => {
  const f = { ...hog(-4, 33), hp: 2 }, v = crashed(f)
  assert.deepEqual([f.hp, v.won.length, v.won[0]], [0, 1, f])
  v.wait(1)
  assert.equal(v.won.length, 1)
})

test('two hogs that collide are both hurt and dizzy, and neither goes over the edge', () => {
  for (const name of names) for (const asleep of [true, false]) {
    setDifficulty(name)
    // The second is asleep, or facing the first across the landing.
    const f = hog(-3.5, 57), g = hog(3, 57, asleep ? { beat: [0, 1] } : {}), v = meet(asleep ? 0 : -0.3, 57, f, g)
    v.until(() => f.wind > 0)
    for (let i = 0; i < 24; i++) v.tick(0, 1)
    v.until(() => f.charge?.dizzy || f.fall)
    assert.ok(g.charge?.dizzy && !f.fall && !g.fall, name)
    assert.deepEqual([f.hp, g.hp, v.p.hp, v.won.length], [3, 3, 5, 0], name)
    assert.ok(g.x - f.x > 1.9 && area.floor(f.x, f.s) && area.floor(g.x, g.s), name)
    // Even the one that was asleep is after the knight now.
    v.until(() => running(f) || running(g))
    assert.ok(f.awake && g.awake)
  }
})

test('a hog can finish off another', () => {
  const f = hog(-3.5, 57), g = { ...hog(3, 57, { beat: [0, 1] }), hp: 1 }, v = meet(0, 57, f, g)
  v.until(() => f.wind > 0)
  for (let i = 0; i < 24; i++) v.tick(0, 1)
  v.until(() => f.charge?.dizzy)
  assert.deepEqual([f.hp, g.hp, v.won.length, v.won[0]], [3, 0, 1, g])
})

test('a hog behind another makes room before it charges', () => {
  const f = hog(-3, 57), g = hog(1.7, 57, { beat: [0, 1] }), v = meet(3, 57, f, g)
  Object.assign(f, { x: -0.6 })
  v.hero.safe = 9
  for (let i = 0; i < 20; i++) {
    v.tick()
    assert.ok(!f.charge)
  }
  assert.ok(f.x < -0.9)
})

test('a hit shoves 3.5 m without costing a heart, and one on Hard', () => {
  for (const [name, hearts] of [['easy', 5], ['normal', 5], ['hard', 4]]) {
    setDifficulty(name)
    const f = hog(-3, 57), v = meet(0, 57, f)
    v.until(() => f.charge?.hit)
    v.wait(0.5)
    assert.ok(Math.abs(v.p.x - 3.5) < 0.3, name + ' ' + v.p.x)
    assert.deepEqual([v.p.hp, v.hero.fall, v.won.length], [hearts, 0, 0], name)
  }
})

test('the boots shorten the shove by 35%', () => {
  const f = hog(-3, 57), v = meet(0, 57, f)
  v.p.flags.foremanBoots = true
  v.until(() => f.charge?.hit)
  v.wait(0.5)
  assert.ok(Math.abs(v.p.x - 2.275) < 0.3, v.p.x)
})

test('a hit near the lip sends the knight over and leaves the hog on the ledge', () => {
  const f = hog(-1, 57), v = meet(3.6, 57, f)
  v.until(() => f.charge?.hit)
  v.wait(0.2)
  assert.ok(v.hero.fall)
  assert.ok(area.floor(f.x, f.s, 0.5) && !f.fall)
  v.wait(1)
  assert.equal(v.p.hp, 4)
  assert.deepEqual([f.x, f.s], [f.home.x, f.home.s])
})

test('it will not charge across a drop to another bend', t => {
  t.after(() => { tuning.enemies.shovehog.range = 9 })
  tuning.enemies.shovehog.range = 14
  const f = hog(-2, 28), v = meet(0, 40, f)
  for (let i = 0; i < 300; i++) {
    v.tick()
    assert.ok(!f.charge)
  }
})

test('it minds only its own beat', () => {
  const f = hog(0, 58, { beat: [56, 60] }), v = meet(0, 53, f)
  v.wait(2)
  assert.ok(!f.charge && !f.awake)
  v.until(() => f.charge, 0, 1)
  assert.ok(f.awake && v.p.s >= 56)
})

test('a hog on a track charges only along it', () => {
  const lane = { x: 1, s: 0 }, f = hog(-3, 57, { lane }), v = meet(0, 55, f)
  v.wait(2)
  assert.ok(!f.charge)
  v.until(() => f.charge, 0, 1)
  assert.deepEqual([f.charge.x, f.charge.s, f.charge.end], [1, 0, 'open'])
  assert.ok(Math.abs(v.p.s - 57) < 1.2)
  // Nor does it turn on a knight behind it.
  const g = hog(0, 57, { lane }), w = meet(-3, 57, g)
  w.wait(2)
  assert.ok(!g.charge)
})

test('two hogs charge without waiting for each other', () => {
  for (const name of names) {
    setDifficulty(name)
    const a = hog(-3, 57), b = hog(3, 59), v = meet(0, 57, a, b), { windup } = tuning.enemies.shovehog
    v.until(() => a.charge)
    let gap = 0
    while (!b.charge) {
      v.tick(0, 1)
      gap += dt
      assert.ok(gap < 1, name)
    }
    // The second warns while the first still does, at wherever the knight has moved to.
    assert.ok(a.wind > 0 && gap > windup * 0.25 && gap < windup * 0.6, name + ' ' + gap)
    assert.ok(Math.abs((v.p.x - b.x) * b.charge.s - (v.p.s - b.s) * b.charge.x) < 0.1, name)
  }
})

test('two hogs cannot shove the knight twice in a row', () => {
  const a = hog(-3, 57), b = hog(-3, 59), v = meet(0, 58, a, b)
  let last = -9
  for (let i = 0; i < 900; i++) {
    const before = [a, b].map(f => !!f.charge?.hit)
    v.tick()
    if ([a, b].some((f, n) => f.charge?.hit && !before[n])) {
      assert.ok(i * dt - last > 0.65, i * dt - last)
      last = i * dt
    }
    if (!v.hero.fall && Math.abs(v.p.x) > 2.5) Object.assign(v.p, { x: 0, s: 58 })
    a.hp = b.hp = v.p.hp = 5
  }
  assert.ok(last > 0)
})

test('a knight pinned on a railing walks free before the next charge', () => {
  for (const name of names) {
    setDifficulty(name)
    const f = hog(-6, 33), v = meet(-9, 33, f)
    v.until(() => f.charge?.hit)
    v.wait(0.3)
    let free = 0
    while (!(f.charge && !f.charge.rest) && free < 5) {
      v.tick()
      free += dt
    }
    // Long enough to walk well clear of its line, even before counting the warning.
    assert.ok(free > 0.35 && !v.hero.fall, name + ' ' + free)
  }
})

test('it can be beaten with the sword while it is dizzy', () => {
  const f = { ...hog(-4, 33), hp: 4 }, v = crashed(f)
  Object.assign(v.p, { x: f.x + 1.2, s: f.s })
  for (let i = 0; f.charge?.rest && f.hp; i++) v.battle.tick(dt, 0, 0, true)
  assert.deepEqual([f.hp, v.won.length], [0, 1])
})

test('it turns around as its head clears', () => {
  const { face } = looks.shovehog, knight = { x: 3, s: 57.001 }
  const at = rest => face({ ...hog(0, 57), awake: true, charge: { x: -1, s: 0, rest, dizzy: true } }, knight)
  assert.equal(at(1), -Math.PI / 2)
  assert.equal(at(0.35), -Math.PI / 2)
  const half = at(0.175), last = at(0.001), apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))
  assert.ok(apart(half, -Math.PI / 2) > 1 && apart(half, Math.PI / 2) > 1)
  assert.ok(apart(last, Math.PI / 2) < 0.05)
})

test('its warning lane runs out past an open edge and stops at a railing', () => {
  const f = { ...hog(0, 57), wind: 0.5, ...makeEnemy(new Group(), 'shovehog', 9) }
  const { placeWarning } = looks.shovehog
  f.charge = { x: 1, s: 0, length: 4, end: 'open' }
  assert.ok(placeWarning(f, f.ring))
  assert.equal(f.ring.scale.z, 5.5)
  f.charge = { x: 1, s: 0, length: 4, end: 'rail' }
  placeWarning(f, f.ring)
  assert.equal(f.ring.scale.z, 4.6)
  // Or at another hog, 2 m past the room it has.
  f.charge.room = 1.2
  placeWarning(f, f.ring)
  assert.ok(f.ring.scale.z > 2.4 && f.ring.scale.z < 3.2)
  f.wind = 0
  assert.ok(!placeWarning(f, f.ring))
})

test('it dozes along its track, watches a knight who comes close and holds the line of a charge', () => {
  const { face } = looks.shovehog, knight = { x: 3, s: 57 }, east = Math.PI / 2
  assert.equal(face(hog(0, 57), knight), 0)
  assert.equal(face(hog(0, 57, { lane: { x: 1, s: 0 } }), { x: 0, s: 40 }), east)
  assert.equal(face({ ...hog(0, 57), awake: true }, knight), east)
  assert.equal(face({ ...hog(0, 57), awake: true, trot: { x: -1, s: 0 } }, knight), -east)
  assert.equal(face({ ...hog(0, 57), awake: true, charge: { x: -1, s: 0 } }, knight), -east)
})

test('every stage reads from its pose, with or without motion', () => {
  const f = { ...hog(0, 57), ...makeEnemy(new Group(), 'shovehog', 9) }
  const part = name => f.root.getObjectByName(name)
  const pose = (state, reduce) => {
    Object.assign(f, { awake: true, wind: 0, charge: null, fall: 0 }, state)
    f.walk(f, 1 / 60, 1, reduce)
    return { eyes: part('eyes').visible, stars: part('stars').visible, snout: part('snout').position.y }
  }
  for (const reduce of [false, true]) {
    assert.ok(!pose({ awake: false }, reduce).eyes)
    const idle = pose({}, reduce), warn = pose({ wind: 0.1, charge: { rest: 0 } }, reduce)
    assert.ok(idle.eyes && !idle.stars)
    assert.ok(warn.snout < idle.snout - 0.15)
    assert.ok(pose({ charge: { rest: 2, dizzy: true } }, reduce).stars)
    assert.ok(!pose({ charge: { rest: 1 } }, reduce).stars)
  }
  const stride = f.walked
  pose({ fall: 0.5 }, false)
  assert.ok(f.walked > stride)
})

test('a hit at the last moment still leaves the hog on the ledge', () => {
  for (const name of names) for (let x = 3; x < 4; x += 0.05) for (const late of [0.05, 0.3, 0.6]) {
    setDifficulty(name)
    const f = hog(-3, 57), v = meet(x, 57, f)
    v.until(() => f.charge)
    // Out of reach, until it is about to go over.
    v.hero.safe = 9
    v.until(() => f.fall || running(f) && f.charge.remaining < late)
    v.hero.safe = 0
    v.tick()
    if (!f.charge?.hit) continue
    const spot = () => [name, x.toFixed(2), late, f.x.toFixed(2)].join(' ')
    // Solid ground at once, even while the knight falls. Then it scrambles back from the lip.
    for (let i = 0; i < 90; i++) {
      assert.ok(area.floor(f.x, f.s), spot())
      v.tick()
    }
    assert.ok(area.floor(f.x, f.s, 0.55), spot())
  }
})

test('it runs on into the air before it drops, facing the way it was going', () => {
  const f = hog(-2, 57), v = meet(0, 57, f), { face } = looks.shovehog
  v.until(() => f.wind > 0)
  for (let i = 0; i < 18; i++) v.tick(0, 1)
  v.until(() => f.fall)
  const lip = area.section(57)[3]
  assert.ok(Math.abs(f.x - lip) < 0.25)
  while (f.fall > dropTime - 0.25) v.tick()
  // Clear of the rock, and short of the far side of a crack.
  assert.ok(f.x > lip + 0.8 && f.x < lip + 1.3, f.x)
  const { x } = f
  assert.equal(face(f, { x: -3, s: 57 }), Math.PI / 2)
  v.until(() => !f.hp)
  assert.ok(f.x - x < 0.1)
})
