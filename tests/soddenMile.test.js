import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startBattle } from '../src/battle.js'
import { exits, mapLinks, passageOn, walkable } from '../src/clearings/layout.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { restore } from '../src/game/save.js'
import { makeEnemy } from '../src/looks/index.js'
import { milestones, soddenMile as area } from '../src/passages/soddenMile/area.js'
import { drag, wading } from '../src/passages/soddenMile/round.js'
import { sodden } from '../src/passages/soddenMile/scenery.js'
import { rise, slope } from '../src/passages.js'
import { passageRoad } from '../src/passageRoad.js'
import { center, checkpoint, crossPath, defeat, foes, initial, points, progress, zones } from '../src/story.js'
import { enemyHealth, tuning } from '../src/tuning.js'

const here = 59, landing = 57, orchard = 22, ford = 60, dt = 1 / 60, names = Object.keys(difficulties)
afterEach(() => setDifficulty('easy'))
const wasps = area.foes.map(([type], n) => type === 'wasps' ? n : -1).filter(n => n >= 0)
const over = ([, , s]) => wading(rise(area, s)) === 1

// On the road from the landing, or from the Ford, which turns it round. `s` is measured the way the knight walks.
function visit(s, { name = 'easy', flags = {}, x = 0, only, origin = landing } = {}) {
  setDifficulty(name)
  const p = { ...initial(), zone: here, origin, entrance: 'soddenMile', flags: { ...flags } }
  Object.assign(p, { s, x: center(here, s) + x, check: s })
  const enemies = foes(here, origin).filter((f, n) => only === undefined || n === only).map(f => {
    const hp = enemyHealth(f.type, zones[here].healthArea)
    return { ...f, hp, max: hp, range: tuning.enemies[f.type].range, walked: 0, cd: 0.4, stun: 0, wind: 0, flash: 0 }
  })
  const world = { items: [], enemies, spark() {}, hurt() {} }
  const battle = startBattle(p, world, f => defeat(p, f), () => {})
  const tick = (ds = 0, dx, swing = false) => battle.tick(dt, dx ?? (ds ? Math.max(-1, Math.min(1, center(here, p.s + ds) + x - p.x)) : 0), ds, swing)
  return { p, battle, hero: battle.hero, enemies, f: enemies[0], tick }
}
const walk = (v, to, act = () => v.tick(1), limit = 60) => {
  for (let t = 0; t < limit; t += dt) {
    if (v.p.s >= to) return t
    act(t)
  }
  assert.fail('never reached ' + to + ', got to ' + v.p.s.toFixed(1))
}

test('the road goes under twice, and is dry wherever there is something to do', () => {
  for (const s of [0, 10, area.length - 10, area.length, area.spur - 4, area.spur, area.spur + 4]) assert.equal(rise(area, s), 0)
  for (const [from, to, depth] of area.dips) {
    assert.ok(Math.abs(rise(area, (from + to) / 2) + depth) < 1e-9)
    assert.ok(to - from > 15)
  }
  for (let s = 0.5; s < area.length; s += 0.5)
    assert.ok(Math.abs((rise(area, s + 1e-4) - rise(area, s - 1e-4)) / 2e-4 - slope(area, s)) < 1e-3, 'slope at ' + s)
  for (const [type, x, s] of area.points) {
    assert.ok(Math.abs(x) < area.width && wading(rise(area, s)) === 0, type + ' ' + s)
    // Nobody is bothered while they read, light or open something.
    for (const [foe, a, b] of area.foes) {
      const { notice } = tuning.enemies[foe]
      assert.ok(Math.hypot(a - x, b - s) > notice + 0.5, [type, s, foe, b].join(' '))
    }
  }
  assert.equal(area.points.filter(([type]) => type === 'milestone').length, milestones.length)
  // The nests over dry road each have a rush, which comes first. The ones over water don't need it.
  const rushes = area.points.filter(([type]) => type === 'rush')
  for (const n of wasps) {
    const [, , s, { rush }] = area.foes[n]
    assert.equal(!rush, over(area.foes[n]))
    if (rush) assert.ok(rushes[+rush.replace(here + 'rush', '')][2] < s)
  }
  assert.deepEqual(points(here, landing).filter(o => o.type === 'rush').map(o => o.id), ['59rush0', '59rush1'])
})

test('a wading knight is slower than wasps can hear, and the road gives them their speed back', () => {
  for (const name of names) {
    const v = visit(20, { name, only: 0 })
    let slowest = Infinity
    walk(v, 42, () => { v.tick(1); slowest = Math.min(slowest, v.hero.vs) })
    assert.ok(slowest < tuning.enemies.wasps.quiet - 0.4 && slowest > tuning.knight.speed * drag - 0.2, name + ' ' + slowest)
    assert.ok(v.hero.vs > tuning.knight.speed - 0.3)
  }
})

test('holding one key down all the way through the water never wakes anybody', () => {
  for (const name of names) for (const n of wasps.filter(n => over(area.foes[n]))) for (const x of [-3, 0, 3]) {
    const s = area.foes[n][2], v = visit(s - 9, { name, x, only: n })
    walk(v, s + 9, () => { v.tick(1); assert.ok(!v.f.awake, [name, n, x].join(' ')) })
    assert.equal(v.p.hp, 5)
  }
})

test('rolling or fighting under a nest brings them out, wet or dry', () => {
  for (const name of names) for (const n of wasps) for (const act of ['roll', 'swing']) {
    const s = area.foes[n][2], v = visit(s - 3, { name, only: n })
    let woken = false
    for (let t = 0; t < 6 && !woken; t += dt) {
      if (act === 'roll' && v.hero.still > 0.1) v.battle.dodge(0, v.p.s > s ? -1 : 1)
      v.tick(0, 0, act === 'swing')
      woken = v.f.awake
    }
    assert.ok(woken, [name, n, act].join(' '))
  }
})

test('running under a nest on dry road wakes it, but short runs or smoke get a knight past', () => {
  for (const name of names) for (const n of wasps.filter(n => !over(area.foes[n]))) for (const x of [-2.5, 0, 2.5]) {
    const [, , s, { rush }] = area.foes[n], label = [name, n, x].join(' ')
    const past = (act, flags) => {
      const v = visit(s - 9, { name, x, flags, only: n })
      let woken = false
      const time = walk(v, s + 8, t => { act(v, t); woken ||= !!v.f.awake })
      return { woken, time, v }
    }
    assert.ok(past(v => v.tick(1)).woken, label)
    // Run until the nest stirs, and wait for it to settle. This is what the hints say to do.
    let wait = false
    const bursts = past(v => {
      wait = wait ? v.f.alarm > 0.1 : v.f.alarm > 0.55
      v.tick(wait ? 0 : 1)
    })
    assert.ok(!bursts.woken && bursts.time < 9, label + ' ' + bursts.time)
    const smoke = past(v => v.tick(1), { [rush]: true })
    assert.ok(!smoke.woken && smoke.time < 3.5 && smoke.v.f.dozy, label)
  }
})

test('a knight who stops as soon as they come out is never stung, and they go home', () => {
  for (const name of names) for (const n of wasps) {
    const v = visit(area.foes[n][2] - 2, { name, only: n })
    for (let t = 0; t < 8 && !v.f.awake; t += dt) v.tick(0, 0, true)
    assert.ok(v.f.awake)
    // A fifth of a second to react.
    for (let t = 0; t < 0.2; t += dt) v.tick(0, 0, true)
    for (let t = 0; t < 4; t += dt) v.tick()
    assert.ok(!v.f.awake && !v.f.out && v.p.hp === 5, name + n)
    assert.ok(Math.hypot(v.f.x - v.f.home.x, v.f.s - v.f.home.s) < 1e-6)
  }
})

test('a knight who keeps running gets stung, once a dart, and can run far enough to be left alone', () => {
  for (const name of names) {
    // Up and down under the nest.
    const v = visit(48, { name, only: 1 }), stats = tuning.enemies.wasps
    let stings = 0, hp = v.p.hp, dart = null, inDart = 0
    for (let t = 0; t < 14 && v.p.hp > 1; t += dt) {
      v.tick(Math.floor(t * 1.3) % 2 ? 1 : -1, 0)
      if (v.f.dart !== dart) { dart = v.f.dart; inDart = 0 }
      if (v.p.hp < hp) { assert.ok(v.f.dart, 'only a dart hurts'); inDart++; stings++ }
      assert.ok(inDart <= 1 && hp - v.p.hp <= stats.damage)
      hp = v.p.hp
    }
    assert.ok(stings > 0, name)
    const away = visit(48, { name, only: 1 })
    for (let t = 0; t < 8 && !away.f.awake; t += dt) away.tick(0, 0, true)
    walk(away, 65)
    assert.ok(!away.f.awake, name)
  }
})

test('their lane shows the whole of the dart, and stepping out of it in time is safe', () => {
  for (const name of names) {
    const v = visit(48, { name, only: 1 }), stats = tuning.enemies.wasps
    for (let t = 0; t < 12 && !(v.f.wind > 0); t += dt) v.tick(0, 0, true)
    assert.ok(v.f.wind > 0, name)
    const from = { x: v.f.x, s: v.f.s }, { aim } = v.f
    assert.ok(Math.hypot(v.p.x - from.x, v.p.s - from.s) < stats.reach)
    // A quarter of a second late, off to whichever side has more road.
    for (let t = 0; t < 0.25; t += dt) v.tick()
    const side = Math.sign(aim.s * (center(here, v.p.s) - v.p.x) - aim.x * 0) || 1
    v.battle.dodge(aim.s * side, -aim.x * side)
    let longest = 0
    for (let t = 0; t < 1.2; t += dt) {
      v.tick()
      if (v.f.dart) longest = Math.max(longest, Math.hypot(v.f.x - from.x, v.f.s - from.s))
    }
    assert.ok(longest > 1 && longest <= stats.reach + 1e-6)
    assert.equal(v.p.hp, 5, name)
  }
})

test('a sword can thin them out, and nobody can reach them at home', () => {
  for (const name of names) {
    const v = visit(99, { name, only: 4 })
    let swings = 0
    for (let t = 0; t < 30 && v.f.hp; t += dt) {
      // Stand and fight, rolling clear of each dart.
      if (v.f.wind > 0 && v.f.wind < 0.2) v.battle.dodge(1, 0)
      const near = Math.hypot(v.p.x - v.f.x, v.p.s - v.f.s) < 2.2
      if (!v.f.out) assert.equal(v.f.hp, v.f.max, name)
      v.tick(0, 0, !v.f.awake || near)
      swings++
    }
    assert.equal(v.f.hp, 0, name)
    assert.ok(v.p.hp > 0 && v.p.cleared[v.f.id], name)
  }
})

test('the whole road can be walked from the Ford too, by anybody who does what the hints say', () => {
  // Coming this way, each nest over dry road is met before its rush. So it has to be fair without one.
  for (const name of names) {
    const v = visit(0, { name, origin: ford })
    assert.equal(v.enemies.length, area.foes.length)
    let wait = false
    const time = walk(v, area.length - 1, () => {
      const alarm = Math.max(0, ...v.enemies.map(f => f.alarm ?? 0)), bird = v.enemies.some(f => f.type === 'bittern' && f.wind > 0)
      wait = wait ? alarm > 0.1 : alarm > 0.55
      v.tick(wait || bird || v.hero.still > 0 && v.hero.still < 0.5 && v.enemies.some(f => f.type === 'bittern' && f.awake) ? 0 : 1)
      assert.ok(!v.enemies.some(f => f.type === 'wasps' && f.awake), name + ' at ' + v.p.s.toFixed(1))
    })
    assert.ok(v.p.hp === 5 && time < 50, [name, v.p.hp, time].join(' '))
  }
})

test('the Bittern in the second dip can be beaten by holding still up to the knees', () => {
  // Beside the bird, the hint is about the bird, though there's a nest not much further on.
  const n = area.foes.findIndex(([type]) => type === 'bittern'), s = area.foes[n][2], near = visit(s - 1)
  near.tick()
  assert.match(near.hero.hint, /eye|still/)
  for (const name of names) {
    const v = visit(s - 7, { name, only: n })
    let wind = 0
    walk(v, s + 7, () => {
      if (v.f.wind > 0) wind++
      v.tick(v.f.wind > 0 || v.f.awake && v.hero.still > 0 && v.hero.still < 0.9 ? 0 : 1)
    })
    assert.ok(wind > 0 && v.p.hp === 5, name)
  }
})

test('the landing and the orchard both join the road, and the far end comes out at the Ford', () => {
  const p = initial()
  const take = path => {
    const o = exits(p.zone, p.origin).find(o => o.path === path)
    assert.ok(o, path + ' from ' + zones[p.zone].name)
    crossPath(p, o)
  }
  crossPath(p, exits(0).find(o => o.path === 'southSteps'))
  take('soddenMile')
  assert.deepEqual([p.zone, p.origin], [here, landing])
  assert.ok(!p.paths.soddenMile && zones[here].title !== 'On the road')
  assert.deepEqual(exits(here, landing).map(o => o.to).sort(), [orchard, landing, ford])
  // Through to the Ford, and back in by its end of the road.
  crossPath(p, exits(here, landing).find(o => o.to === ford))
  assert.deepEqual([p.zone, p.origin, p.entrance], [ford, null, 'soddenMile'])
  assert.ok(walkable(ford, p.x, p.s) && p.paths.soddenMile)
  take('soddenMile')
  assert.deepEqual([p.zone, p.origin], [here, ford])
  crossPath(p, exits(here, ford).find(o => o.to === landing))
  take('soddenMile')
  assert.deepEqual([p.zone, p.origin], [here, landing])
  take('fieldGate')
  assert.deepEqual([p.zone, p.origin, p.entrance], [orchard, null, 'fieldGate'])
  assert.ok(walkable(orchard, p.x, p.s) && p.paths.fieldGate)
  assert.ok(mapLinks(p).some(([key]) => key === 'fieldGate'))
  // And back down the lane.
  take('fieldGate')
  assert.equal(p.zone, here)
  assert.ok(Math.abs(p.x - center(here, p.s)) < zones[here].width - 0.73 && Math.abs(p.s - area.spur) < 0.1)
  take('soddenMile')
  assert.deepEqual([p.zone, p.origin, p.entrance], [landing, null, 'soddenMile'])
  assert.ok(walkable(landing, p.x, p.s))
  assert.equal(passageOn('soddenMile'), here)
  assert.ok(progress({ ...p, zone: here, origin: landing })[1])
})

test('quitting or falling partway leads back to whichever end the knight came in by', () => {
  for (const [from, path] of [[landing, 'soddenMile'], [orchard, 'fieldGate']]) for (const s of [30, 80, 110]) {
    const p = { ...initial(), zone: from, coins: 7, flags: { '59rush0': true } }
    crossPath(p, exits(from).find(o => o.path === path))
    assert.equal(p.zone, here)
    Object.assign(p, { s, x: center(here, s) })
    assert.deepEqual(checkpoint(p), [from, 0, path])
    const back = restore(JSON.parse(JSON.stringify(p)))
    assert.deepEqual([back.zone, back.origin, back.entrance, back.coins, back.flags], [from, null, path, 7, { '59rush0': true }])
    assert.ok(walkable(from, back.x, back.s))
  }
})

test('the road, the water and the wasps draw, with and without motion', () => {
  for (const turned of [false, true]) {
    const scene = new Group(), draw = passageRoad(scene, area, turned)
    const p = { ...initial(), flags: { '59rush0': true } }
    const hero = { mile: { wet: 1, nests: [{ id: 'soddenMile-0', alarm: 0.5, hp: 3 }] } }
    for (const reduced of [true, false]) for (const s of [2, 29, 58, 90, 110]) draw(s, 0.03, 0, reduced, hero, p)
    scene.updateMatrixWorld()
    let meshes = 0
    scene.traverse(o => {
      assert.ok(o.matrixWorld.elements.every(Number.isFinite), o.name)
      if (o.isMesh) meshes++
    })
    assert.ok(meshes > 30)
    for (const name of ['fieldGate', 'flood', 'hive']) assert.ok(scene.getObjectByName(name), name)
  }
  // The land falls away to the water on both sides, except along the lane.
  for (let s = 2; s < area.length; s += 3) {
    assert.ok(Math.abs(sodden.land(area, 0, s) - rise(area, s)) < 1e-9)
    assert.ok(sodden.land(area, 9, s) < -1)
    if (Math.abs(s - area.spur) < 2) assert.ok(sodden.land(area, -9, s) > -0.1)
    else if (Math.abs(s - area.spur) > 16) assert.ok(sodden.land(area, -9, s) < -1)
  }
  const made = makeEnemy(new Group(), 'wasps', 1.1), count = () => { let n = 0; made.root.traverse(o => { if (o.name === 'wasp' && o.visible) n++ }); return n }
  for (const [hp, state] of [[3, {}], [3, { out: true, awake: true, wind: 0.3, aim: { x: 1, s: 0 } }], [2, { out: true, awake: true, dart: { left: 1 } }], [1, { dozy: true }]]) {
    made.walk({ type: 'wasps', x: 0, s: 0, hp, max: 3, flash: 0, ...state }, 0.03, 1, false)
    assert.ok(count() > 0 && count() <= 7)
    if (hp < 3) assert.ok(count() < 7)
  }
})
