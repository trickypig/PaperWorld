import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startBattle } from '../src/battle.js'
import { rushlightLanding as area } from '../src/clearings/rushlightLanding/area.js'
import { elevation, floor, sheets, solid, stones } from '../src/clearings/rushlightLanding/layout.js'
import { sedgeSays, teaselSays } from '../src/clearings/rushlightLanding/people.js'
import { clearingScenery } from '../src/clearings/scenery.js'
import { exits, leaving, mapLinks, walkable } from '../src/clearings/layout.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { restore } from '../src/game/save.js'
import { arrive, crossPath, defeat, foes, gone, initial, points, progress, zones } from '../src/story.js'
import { enemyHealth, tuning } from '../src/tuning.js'

const here = 57, dt = 1 / 60, names = Object.keys(difficulties)
afterEach(() => setDifficulty('easy'))
const north = { x: 0, s: area.entrances.southSteps.s - area.entrances.southSteps.distance }
const south = { x: 0, s: area.entrances.stiltWalk.s + area.entrances.stiltWalk.distance }
const east = { x: area.entrances.soddenMile.x - area.entrances.soddenMile.distance, s: area.entrances.soddenMile.s }

function visit({ x, s }, name = 'easy') {
  setDifficulty(name)
  const p = initial()
  arrive(p, here, 0, 'southSteps')
  Object.assign(p, { x, s, check: s })
  const enemies = foes(here).filter(f => !gone(p, f)).map(f => {
    const hp = enemyHealth(f.type, zones[here].healthArea)
    return { ...f, hp, max: hp, range: tuning.enemies[f.type].range, walked: 0, cd: 0.4, stun: 0, wind: 0, flash: 0 }
  })
  const world = { items: [], enemies, spark() {}, hurt() {} }
  const battle = startBattle(p, world, f => defeat(p, f), () => {})
  const tick = (dx = 0, ds = 0, swing = false) => battle.tick(dt, dx, ds, swing)
  const until = (ready, limit = 20, act = () => tick()) => {
    for (let i = 0; i < limit / dt; i++) {
      if (ready()) return
      act(i * dt)
    }
    assert.fail('waited too long')
  }
  return { p, world, battle, hero: battle.hero, enemies, tick, until }
}
// Everywhere the knight can walk from the steps, as a grid of half metres.
function flood(from) {
  const seen = new Map(), key = (a, b) => a + ',' + b, queue = [[Math.round(from.x * 4), Math.round(from.s * 4), 0]]
  while (queue.length) {
    const [a, b] = queue.shift()
    if (seen.has(key(a, b)) || !floor(a / 4, b / 4)) continue
    seen.set(key(a, b), [a / 4, b / 4])
    queue.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1])
  }
  return [...seen.values()]
}

test('the village steps lead down to the landing and back, and the walk leads on', () => {
  const p = initial()
  const way = exits(0).find(o => o.path === 'southSteps')
  assert.deepEqual(way.to, here)
  // It isn't offered to a knight who has just started, whichever way they face.
  for (let a = 0; a < 6.3; a += 0.2) assert.ok(!leaving(p, way, a))
  p.hp = 2
  crossPath(p, way)
  assert.deepEqual([p.zone, p.entrance, p.hp], [here, 'southSteps', 2])
  assert.ok(Math.abs(p.s - north.s) < 1e-9 && walkable(here, p.x, p.s) && mapLinks(p).some(([key]) => key === 'southSteps'))
  assert.deepEqual(restore(structuredClone(p)), p)
  assert.deepEqual(exits(here).map(o => o.path), ['southSteps', 'stiltWalk', 'soddenMile'])
  crossPath(p, exits(here)[0])
  assert.deepEqual([p.zone, p.entrance], [0, 'southSteps'])
  assert.ok(walkable(0, p.x, p.s))
})

test('everything can be walked up to, and both banks lead somewhere', () => {
  const ground = flood(north), near = (x, s, gap) => ground.some(([a, b]) => Math.hypot(a - x, b - s) < gap)
  for (const o of points(here)) assert.ok(near(o.x, o.s, o.type === 'coin' ? 0.5 : 1.3), o.id)
  for (const { x, s } of [north, south, east]) assert.ok(near(x, s, 0.3))
  // The stones are a second way out of the quiet corner.
  const landed = stones.every(([x, s]) => near(x, s, 0.3))
  assert.ok(landed)
  for (const [x, s] of solid) assert.ok(!floor(x, s))
  for (let s = 18; s < 22; s += 0.25) assert.ok(elevation(0, s + 0.25) >= elevation(0, s))
})

test('no Bittern notices a knight at either way out, at the yard, or beside the otters', () => {
  for (const name of names) for (const spot of [north, south, east, { x: 0, s: 9 }, { x: 10.2, s: 12.6 }, { x: -12.4, s: 12 }]) {
    const v = visit(spot, name)
    assert.ok(floor(spot.x, spot.s), JSON.stringify(spot))
    for (let i = 0; i < 4 / dt; i++) {
      v.tick(i % 20 < 10 ? 0.4 : -0.4, 0)
      assert.ok(v.enemies.every(f => !f.awake && !f.wind), name + JSON.stringify(spot))
    }
  }
})

test('holding still once the beak comes up always works, from every side and on every difficulty', () => {
  for (const name of names) for (const n of [0, 1]) for (let k = 0; k < 8; k++) for (const gap of [1.6, 3.2]) {
    const [, x, s] = area.foes[n], spot = { x: x + Math.sin(k * Math.PI / 4) * gap, s: s + Math.cos(k * Math.PI / 4) * gap }
    if (!floor(spot.x, spot.s)) continue
    const v = visit(spot, name), f = v.enemies[n], label = [name, n, k, gap].join(' ')
    const fidget = t => v.tick(Math.floor(t * 5) % 2 ? 0.5 : -0.5, 0)
    v.until(() => f.wind > 0, 20, fidget)
    for (let i = 0; i < 3 / dt; i++) v.tick()
    assert.ok(v.p.hp === 5 && !f.wind && !(f.rest > 0), label)
    // Carry on fidgeting and the beak comes down, after which it's stuck there for a while.
    v.until(() => f.rest > 0, 20, fidget)
    assert.ok(v.p.hp >= 5 - tuning.enemies.bittern.damage, label)
  }
})

test('it strikes in front of a knight who runs at it, and one who stops in time is safe', () => {
  for (const name of names) for (const n of [0, 1]) for (const stops of [false, true]) {
    const [, x, s] = area.foes[n], v = visit({ x, s: s + 6.4 }, name), f = v.enemies[n]
    assert.ok(floor(v.p.x, v.p.s))
    // Look around first, for as long as anybody does on arriving.
    for (let i = 0; i < 1 / dt; i++) v.tick()
    let seen = 0
    v.until(() => f.rest > 0 || stops && seen && !f.wind, 5, () => {
      if (f.wind > 0) seen += dt
      v.tick(0, stops && seen > 0.3 ? 0 : -1)
    })
    if (stops) assert.ok(v.p.hp === 5 && !(f.rest > 0), name + n)
    // The one in the quiet corner can't see as far as Teasel, so it always starts late.
    else if (!n) assert.ok(v.p.s > f.s && v.p.s - f.s < tuning.enemies.bittern.range && v.p.hp < 5, [name, n, v.p.s - f.s, v.p.hp].join(' '))
  }
})

test('a Bittern that has followed the knight to the edge of its bank can still get around it', () => {
  for (const [n, first, then] of [[1, { x: -9.1, s: 2.6 }, { x: -12.4, s: 1.7 }], [1, { x: -10.7, s: 2.1 }, { x: -14.6, s: 1.4 }], [0, { x: 9.9, s: 4.6 }, { x: 12.8, s: 6.6 }]]) {
    const v = visit(first), f = v.enemies[n], fidget = t => v.tick(Math.floor(t * 10) % 2 ? 0.5 : -0.5, 0)
    for (let t = 0; t < 4; t += dt) fidget(t)
    Object.assign(v.p, then)
    v.until(() => f.rest > 0, 8, fidget)
    assert.ok(floor(f.x, f.s))
  }
})

test('its warning is longer on Easy, and its beak stays stuck for longer', () => {
  const [easy, normal, hard] = names.map(name => { setDifficulty(name); return { ...tuning.enemies.bittern } })
  for (const field of ['windup', 'rest', 'gold']) assert.ok(easy[field] >= normal[field] && normal[field] >= hard[field], field)
  assert.ok(easy.windup > easy.forget * 1.6 && hard.windup > hard.forget * 1.6)
  assert.deepEqual([easy.damage, normal.damage, hard.damage], [1, 1, 2])
})

test('three rushes, then Sedge, then the pier', () => {
  const p = initial()
  arrive(p, here, 0, 'southSteps')
  const rushes = points(here).filter(o => o.type === 'rush')
  assert.deepEqual(rushes.map(o => o.id), ['57rush0', '57rush1', '57rush2'])
  for (const [n, o] of rushes.entries()) {
    assert.match(progress(p)[1], new RegExp(n + ' / 3'))
    assert.equal(progress(p)[2], 'rush')
    assert.ok(!sedgeSays(p.flags).gift)
    p.flags[o.id] = true
  }
  assert.equal(progress(p)[2], 'sedge')
  assert.ok(sedgeSays(p.flags).gift)
  p.flags.rushBundle = true
  assert.ok(!sedgeSays(p.flags).gift)
  assert.match(progress(p)[1], /Stilt Walk/)
  assert.notEqual(teaselSays({}), teaselSays({ metTeasel: true }))
  const saved = restore(structuredClone(p))
  assert.ok(saved.flags.rushBundle && saved.flags['57rush1'])
})

test('a lit sheet tells its story to whoever stands beside it, and a dark one keeps quiet', () => {
  const v = visit({ x: sheets[0].rush.x, s: sheets[0].rush.s - 1 }), { advance } = area.routine({ ...v, hero: v.hero })
  assert.equal(v.hero.hint, '')
  v.p.flags['57rush0'] = true
  advance(dt)
  assert.equal(v.hero.hint, sheets[0].text)
  Object.assign(v.p, { x: 13, s: 6.5 })
  advance(dt)
  assert.match(v.hero.hint, /eye/)
})

test('the landing draws with and without motion, before and after the rushes are lit', () => {
  const g = new Group(), draw = clearingScenery(g, here, area), v = visit(north), sheetsIn = []
  g.traverse(o => { if (o.name === 'picture') sheetsIn.push(o) })
  assert.equal(sheetsIn.length, 3)
  const play = (seconds, reduce) => { for (let t = 0; t < seconds; t += 0.1) draw(v.p.s, 0.1, v.p.x, reduce, v.hero, v.p) }
  play(0.3, false)
  assert.ok(sheetsIn.every(o => !o.visible))
  v.p.flags['57rush1'] = true
  play(0.3, false)
  assert.ok(sheetsIn[1].visible && !sheetsIn[0].visible && sheetsIn[1].material.opacity < 1)
  for (const n of [0, 2]) v.p.flags['57rush' + n] = true
  play(4, true)
  assert.ok(sheetsIn.every(o => o.visible && o.material.opacity === 1))
  const lamps = []
  g.traverse(o => {
    for (const k of ['x', 'y', 'z']) assert.ok(Number.isFinite(o.position[k]) && Number.isFinite(o.rotation[k]) && Number.isFinite(o.scale[k]), o.name)
    if (o.name === 'rushlight') lamps.push(o)
  })
  assert.ok(lamps.length >= 12)
})
