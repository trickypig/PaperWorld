import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Fog, Group, Scene } from 'three'
import { startBattle } from '../src/battle.js'
import { heronry as area } from '../src/clearings/heronry/area.js'
import {
  atop, elevation, floor, guards, height, nests, outlook, progress, radius, rotten, rush, solid, spot, stair, top, treadAt, tree,
} from '../src/clearings/heronry/layout.js'
import { mend, patience, rhythms, settings } from '../src/clearings/heronry/watch.js'
import { lookoutCamera } from '../src/clearings/camera.js'
import { clearingScenery } from '../src/clearings/scenery.js'
import { exits, mapLinks, walkable } from '../src/clearings/layout.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { restore } from '../src/game/save.js'
import { arrive, crossPath, defeat, foes, gone, initial, points, progress as journal, zones } from '../src/story.js'
import { enemyHealth, tuning } from '../src/tuning.js'

document.querySelector = () => ({ style: {}, classList: { toggle() {}, add() {}, remove() {} }, addEventListener() {} })
document.querySelectorAll = () => []
const { villageBearing } = await import('../src/game/quest.js')

const here = 61, dt = 1 / 60, names = Object.keys(difficulties)
afterEach(() => setDifficulty('easy'))
const foot = { x: area.entrances.nestStair.x, s: area.entrances.nestStair.s - area.entrances.nestStair.distance }

function visit(where, name = 'easy', { birds = true, flags = {} } = {}) {
  setDifficulty(name)
  const p = initial()
  arrive(p, here, 0, 'nestStair')
  Object.assign(p, where, { difficulty: name })
  Object.assign(p.flags, flags)
  const enemies = birds ? foes(here).filter(f => !gone(p, f)).map(f => {
    const hp = enemyHealth(f.type, zones[here].healthArea)
    return { ...f, hp, max: hp, range: tuning.enemies[f.type].range, walked: 0, cd: 0.4, stun: 0, wind: 0, flash: 0 }
  }) : []
  const view = lookoutCamera(area, p.x, p.s), world = { items: [], enemies, spark() {}, hurt() {}, yaw: 0 }
  const battle = startBattle(p, world, f => defeat(p, f), () => {}), { hero } = battle
  const tick = (dx = 0, ds = 0, swing = false) => battle.tick(dt, dx, ds, swing)
  // Along the stair, up or down, keeping to the middle of it. Nothing may put the knight anywhere they can't stand.
  const climb = (way = 1) => {
    const u = progress(p.x, p.s), to = spot(Math.min(stair.to, Math.max(0, u + way * 0.9 / radius(u)))), far = Math.hypot(to.x - p.x, to.s - p.s) || 1
    tick((to.x - p.x) / far, (to.s - p.s) / far)
  }
  const until = (ready, act = () => tick(), limit = 30) => {
    for (let t = 0; t < limit; t += dt) {
      if (ready()) return t
      act(t)
    }
    assert.fail('waited too long at ' + progress(p.x, p.s).toFixed(2))
  }
  // Hold keys down, as the player does, and let the camera catch up at its own pace.
  const lens = { aspect: 1.6, position: { set() {} }, rotation: { set() {} } }
  const press = (right, up = 0) => { world.yaw = view.yaw; tick(right, up); view.follow(lens, p.x, p.s, dt) }
  return { p, battle, hero, enemies, tick, climb, until, press, get u() { return progress(p.x, p.s) }, get birds() { return hero.heronry.birds }, get treads() { return hero.heronry.treads } }
}
// Everywhere the knight can walk from the way in, in quarter metres, and any sudden step on the way.
const key = (a, b) => a + ',' + b, seen = new Map(), jolts = []
for (const queue = [[Math.round(foot.x * 4), Math.round(foot.s * 4)]]; queue.length;) {
  const [a, b] = queue.shift()
  if (seen.has(key(a, b)) || !floor(a / 4, b / 4)) continue
  seen.set(key(a, b), [a / 4, b / 4])
  for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
    if (floor(c / 4, d / 4) && Math.abs(elevation(c / 4, d / 4) - elevation(a / 4, b / 4)) > 0.45) jolts.push([a / 4, b / 4])
    queue.push([c, d])
  }
}
const near = (x, s, gap) => [...seen.values()].some(([a, b]) => Math.hypot(a - x, b - s) < gap)

test('the stair from the High Boards leads here and back', () => {
  const p = initial()
  arrive(p, 65, 0, 'highStair')
  p.hp = 2
  crossPath(p, exits(65).find(o => o.path === 'nestStair'))
  assert.deepEqual([p.zone, p.entrance, p.hp, p.x, p.s], [here, 'nestStair', 2, foot.x, foot.s])
  assert.ok(walkable(here, p.x, p.s) && mapLinks(p).some(([path]) => path === 'nestStair'))
  assert.deepEqual(restore(structuredClone(p)), p)
  assert.deepEqual(exits(here).map(o => o.path), ['nestStair'])
  for (const path of ['nestPath', 'inkChannel']) assert.ok(area.entrances[path].barred)
  crossPath(p, exits(here)[0])
  assert.deepEqual([p.zone, p.entrance, p.s], [65, 'nestStair', zones[65].length])
})

test('everything can be walked to, all in one piece and with no sudden steps', () => {
  assert.deepEqual(jolts, [])
  for (const o of points(here)) assert.ok(near(o.x, o.s, o.type === 'coin' ? 0.5 : 1.3), o.id)
  for (let a = -90; a <= 90; a++) for (let b = -40; b <= 140; b++) assert.ok(!floor(a / 4, b / 4) || seen.has(key(a, b)), key(a / 4, b / 4))
  for (const [x, s] of solid) assert.ok(!floor(x, s))
  for (const o of area.foes) assert.ok(floor(o[1], o[2]))
  assert.ok(!floor(tree.x + 2.5, 8) && near(top.x, top.s, 0.3))
})

test('the stair climbs all the way, and no turn of it lies over another', () => {
  for (let u = 0; u < stair.to; u += 0.02) {
    assert.ok(height(u + 0.02) >= height(u))
    const { x, s } = spot(u)
    assert.ok(atop(x, s, 0.1) || Math.abs(progress(x, s) - Math.max(0, u)) < 0.01, 'at ' + u)
    assert.ok(Math.abs(elevation(x, s) - height(u)) < 0.35, 'height at ' + u)
  }
  for (const a of nests) for (const b of nests) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.s - b.s) > a.size + b.size + 0.5)
  assert.equal(height(stair.to), top.y)
})

test('nothing stops the knight short of either edge of the stair, all the way round', () => {
  const flags = { '61calm0': true, '61calm1': true }
  for (const off of [-0.8, 0.8]) for (let u = 0.1; u < 8.9; u += 0.1) {
    const at = spot(u, off)
    if (!floor(at.x, at.s) || treadAt(u, 0.2) >= 0) continue
    const v = visit(spot(u), 'easy', { birds: false, flags }), far = Math.hypot(at.x - v.p.x, at.s - v.p.s)
    for (let t = 0; t < 0.3 && Math.hypot(at.x - v.p.x, at.s - v.p.s) > 0.12; t += dt) v.tick((at.x - v.p.x) / far, (at.s - v.p.s) / far)
    assert.ok(Math.hypot(at.x - v.p.x, at.s - v.p.s) < 0.2, `${off} at ${u.toFixed(1)}`)
  }
})

test('holding right is enough to go all the way up, and holding left all the way down', () => {
  const flags = { '61calm0': true, '61calm1': true }, v = visit(spot(0.05), 'easy', { birds: false, flags })
  const up = v.until(() => v.u > 9, () => v.press(1), 30)
  assert.ok(up < 20 && v.p.hp === 5, 'up in ' + up)
  const down = v.until(() => v.u < 0.2, () => v.press(-1), 30)
  assert.ok(down < 20 && v.p.hp === 5, 'down in ' + down)
})

test('the camera goes around with the knight, without a jump, and ends up facing south', () => {
  let last = outlook(...Object.values(spot(0)))
  for (let u = 0.02; u < stair.to - 0.05; u += 0.02) {
    const { x, s } = spot(u), eye = outlook(x, s)
    for (const k of ['yaw', 'tilt', 'distance', 'ahead', 'aside', 'lift']) assert.ok(Number.isFinite(eye[k]) && Math.abs(eye[k] - last[k]) < 1.1, k + ' at ' + u)
    // Right on the screen is always up the stair.
    const on = spot(u + 0.02), right = [Math.cos(eye.yaw), -Math.sin(eye.yaw)]
    assert.ok((on.x - x) * right[0] + (on.s - s) * right[1] > 0, 'right at ' + u)
    last = eye
  }
  assert.ok(Math.abs(Math.cos(outlook(top.x, top.s).yaw) + 1) < 1e-9)
  assert.ok(Math.abs(outlook(foot.x, foot.s).yaw) < 1e-9)
  // The quest arrow turns with it.
  assert.equal(villageBearing({ x: 0, s: 0 }, { x: 0, s: 5 }), '↑')
  assert.equal(villageBearing({ x: 0, s: 0 }, { x: 0, s: 5 }, -3 * Math.PI), '↓')
  assert.equal(villageBearing({ x: 0, s: 0 }, { x: 5, s: 0 }, -3 * Math.PI), '←')
})

test('stopping when her head starts to come up is always soon enough, even halfway through a roll', () => {
  for (const name of names) for (const n of [0, 1]) for (const roll of [false, true]) {
    // A roll from here ends on sound boards.
    const at = n ? 5.28 : 1.9, v = visit(spot(at), name, { birds: false, flags: n ? { '61calm0': true } : {} }), her = v.birds[n]
    for (let round = 0; round < rhythms[n].length + 1; round++) {
      // Fidget about on the spot until she stirs, then take a fifth of a second to notice.
      v.until(() => her.mood === 'stir', t => v.tick(Math.floor(t * 6) % 2 ? 0.25 : -0.25, 0))
      for (let t = 0; t < 0.15; t += dt) v.tick(t % 0.1 < 0.05 ? 0.3 : -0.3, 0)
      if (roll) v.battle.dodge(Math.cos(at), Math.sin(at))
      v.until(() => her.mood === 'tucked', () => {
        v.tick()
        assert.notEqual(her.mood, 'flap', [name, n, roll].join(' '))
      })
      if (roll) Object.assign(v.p, spot(at))
    }
    assert.ok(v.p.hp === 5)
  }
})

test('moving while she looks sends the knight back to where her stretch begins, and costs nothing', () => {
  for (const name of names) for (const [n, { from, to }] of guards.entries()) for (const how of ['walk', 'roll', 'swing']) {
    const v = visit(spot(n ? 6.35 : to - 0.15), name, { birds: false }), her = v.birds[n], was = v.u
    v.until(() => her.mood === 'watch' && her.age > 0.2)
    how === 'walk' ? v.climb() : how === 'roll' ? v.battle.dodge(1, 0) : v.battle.attack()
    v.until(() => v.hero.carried, () => v.tick(), 0.2)
    // Nothing the player presses makes any difference in the air.
    v.until(() => !v.hero.carried, () => { v.climb(); v.battle.dodge(1, 0); v.battle.attack() }, 3)
    assert.ok(Math.abs(v.u - from) < 0.12 && v.u < was, [name, n, how, v.u].join(' '))
    assert.ok(v.p.hp === 5 && !v.hero.height && walkable(here, v.p.x, v.p.s))
    assert.equal(her.mood, 'tucked')
  }
})

// Goes up when her head is down and stops when it isn't. Never stops on a dark board unless there's no choice.
function careful(v, goal) {
  let pause = 0
  return () => {
    const u = v.u, her = v.birds.find(o => o.mood !== 'calm' && u > o.from - 0.4 && u <= o.to), slack = radius(u)
    if (!her || her.mood === 'tucked') pause = 0
    else pause += dt
    // The next sound board, if the one underfoot isn't.
    const shaky = treadAt(u, 0.35) >= 0
    if (pause > 0.2 && !shaky || goal !== undefined && u > goal) return v.tick()
    // Don't set off across dark boards late in a lull.
    const ahead = treadAt(u + 0.5 / slack, 0.3) >= 0 && !shaky
    if (ahead && her && !(her.mood === 'tucked' && her.age < 0.3)) return v.tick()
    v.climb()
  }
}

test('a careful knight gets past both herons without being caught, on every difficulty', () => {
  for (const name of names) {
    const v = visit(spot(1.5), name, { birds: false })
    let caught = 0, was = false
    const act = careful(v)
    const took = v.until(() => v.birds.every(o => o.mood === 'calm'), () => {
      act()
      if (v.hero.carried && !was) caught++
      was = !!v.hero.carried
    }, 90)
    assert.ok(caught === 0 && v.p.hp === 5, `${name}: caught ${caught}, ${v.p.hp} hearts`)
    assert.ok(took > 12 && took < 60, name + ' took ' + took.toFixed(1))
    assert.ok(v.p.flags['61calm0'] && v.p.flags['61calm1'])
  }
})

test('running straight at either heron never works, with or without rolling', () => {
  for (const name of names) for (const n of [0, 1]) for (const rolls of [false, true]) {
    const v = visit(spot(guards[n].from - 0.35), name, { birds: false, flags: n ? { '61calm0': true } : {} })
    const got = v.until(() => v.hero.carried || v.birds[n].mood === 'calm', () => {
      const a = v.u
      if (rolls) v.battle.dodge(Math.cos(a), Math.sin(a))
      v.climb()
    }, 20)
    assert.ok(v.hero.carried, [name, n, rolls, got.toFixed(2)].join(' '))
  }
})

test('once she has sat down she never looks again, this visit or the next', () => {
  const v = visit(spot(2.9), 'hard', { birds: false })
  v.until(() => v.birds[0].mood === 'calm', careful(v, 3.15))
  const again = visit(spot(1.7), 'hard', { birds: false, flags: v.p.flags })
  again.until(() => again.u > 3.1, () => { again.climb(); assert.ok(!again.hero.carried) }, 10)
  again.until(() => again.u < 1.6, () => { again.climb(-1); assert.ok(!again.hero.carried) }, 10)
})

test('a dark board holds whoever walks straight across, and drops whoever stops on it', () => {
  for (const name of names) for (const [n, [from, to]] of rotten.entries()) for (const way of [1, -1]) {
    const flags = { '61calm0': true, '61calm1': true }, v = visit(spot(way > 0 ? from - 0.1 : to + 0.1), name, { birds: false, flags })
    v.until(() => way > 0 ? v.u > to + 0.03 : v.u < from - 0.03, () => { v.climb(way); assert.ok(!v.hero.fall, [name, n, way].join(' ')) }, 3)
    // Give it time to settle, then stop in the middle.
    v.until(() => !v.treads[n].worn, () => v.tick(), 2)
    v.until(() => way < 0 ? v.u > (from + to) / 2 : v.u < (from + to) / 2, () => v.climb(-way), 3)
    const held = v.until(() => v.hero.fall > 0, () => v.tick(), 3)
    assert.ok(held > settings[name].hold - 0.25 && held <= settings[name].hold + 0.05, held)
    v.until(() => !v.hero.fall)
    assert.equal(v.p.hp, 4)
    assert.ok(walkable(here, v.p.x, v.p.s) && treadAt(v.u, 0.3) < 0 && Math.abs(v.u - from) < 0.5)
    // It swings back up, and holds again.
    for (let t = 0; t < mend + 0.1; t += dt) v.tick()
    assert.ok(!v.treads[n].gone && !v.hero.fall)
  }
})

test('a save made on a dark board costs one heart at most, and puts the knight back on sound boards', () => {
  for (const name of names) for (const [from, to] of rotten) {
    const v = visit(spot((from + to) / 2), name, { birds: false, flags: { '61calm0': true, '61calm1': true } })
    for (let t = 0; t < 8; t += dt) v.tick()
    assert.equal(v.p.hp, 4)
    assert.ok(walkable(here, v.p.x, v.p.s) && treadAt(v.u, 0.3) < 0 && v.u < from)
  }
})

test('between the dark boards there is always room to stand', () => {
  const sound = [[guards[1].from, rotten[2][0]], [rotten[2][1], rotten[3][0]], [rotten[3][1], rotten[4][0]], [rotten[4][1], guards[1].to]]
  for (const [a, b] of sound) assert.ok((b - a) * radius(b) > 1.6, [a, b].join(' to '))
  // The first ones are met with nobody looking.
  assert.ok(rotten[0][0] > guards[0].to && rotten[1][1] < guards[1].from)
})

test('each Bittern only minds its own nest, and holding still works there too', () => {
  for (const name of names) for (const [n, f] of area.foes.entries()) {
    const u = progress(f[1], f[2])
    for (const at of [u - 0.75, u + 0.75, 7.48, n ? 1.2 : 4.75]) {
      if (at > stair.to || Math.abs(at - u) < 0.4) continue
      const v = visit(spot(at), name, { flags: { '61calm0': true, '61calm1': true } })
      for (let t = 0; t < 3; t += dt) { v.tick(Math.floor(t * 5) % 2 ? 0.3 : -0.3, 0); assert.ok(!v.enemies[n].awake && !v.enemies[n].wind, [name, n, at].join(' ')) }
    }
    const v = visit(spot(u, 0.6), name)
    v.until(() => v.enemies[n].wind > 0, t => v.tick(Math.floor(t * 5) % 2 ? 0.4 : -0.4, 0))
    for (let t = 0; t < 2; t += dt) v.tick()
    assert.ok(v.p.hp === 5 && !v.enemies[n].wind && !(v.enemies[n].rest > 0))
  }
})

test('the way up, the lining of the nest, the rush and the way home', () => {
  const p = initial()
  arrive(p, here, 0, 'nestStair')
  assert.match(journal(p)[1], /Climb to the nest/)
  assert.equal(journal(p)[2], null)
  Object.assign(p, { x: top.x, s: top.s })
  assert.equal(journal(p)[2], 'drafts')
  p.flags.heronDrafts = true
  assert.equal(journal(p)[2], 'rush')
  p.flags['61rush'] = true
  assert.match(journal(p)[1], /High Boards/)
  assert.ok(points(here).some(o => o.id === '61rush') && !points(here).some(o => o.id === 'heronDrafts'))
  assert.ok(restore(structuredClone(p)).flags.heronDrafts)
})

test('somebody stands out on the ink for a knight who waits at the top, and is gone when they move', () => {
  const v = visit({ x: 0, s: top.s + 1 }), { heronry } = v.hero
  v.tick(0.5, 0)
  for (let t = 0; t < patience * 0.8; t += dt) v.tick()
  assert.equal(heronry.seen, 0)
  for (let t = 0; t < 2; t += dt) v.tick()
  assert.equal(heronry.seen, 1)
  assert.match(v.hero.hint, /on the ink/)
  for (let t = 0; t < 0.4; t += dt) v.tick(0.5, 0)
  assert.equal(heronry.seen, 0)
  // Nobody is there for a knight waiting lower down.
  const low = visit(spot(7.4))
  for (let t = 0; t < 5; t += dt) low.tick()
  assert.equal(low.hero.heronry.seen, 0)
})

test('the Heronry draws in every mood, with and without motion, and counts forty nests', () => {
  const scene = new Scene(), g = new Group()
  scene.fog = new Fog('#fff', 30, 74)
  scene.add(g)
  const draw = clearingScenery(g, here, area), named = name => { const all = []; g.traverse(o => { if (o.name === name) all.push(o) }); return all }
  assert.equal(named('roost').length + 1, 7)
  assert.equal(nests.length + 1 + 35, 40)
  assert.equal(named('greyHeron').length, 2)
  assert.equal(named('tread').length, rotten.length)
  const [young] = named('young'), [picture] = named('picture'), gaze = named('gaze')
  const play = (v, seconds, reduce) => { for (let t = 0; t < seconds; t += 0.05) draw(v.p.s, 0.05, v.p.x, reduce, v.hero, v.p) }
  const v = visit(spot(2.4), 'easy', { birds: false })
  for (const reduce of [false, true]) for (const mood of ['tucked', 'stir', 'watch', 'flap', 'calm']) {
    v.birds[0].mood = mood
    v.treads[0].worn = 0.4
    v.treads[1].gone = mend - 0.3
    play(v, 1, reduce)
    assert.equal(gaze[0].visible, ['watch', 'flap'].includes(mood) || mood === 'stir', mood)
    assert.ok(!gaze[1].visible)
  }
  const mist = scene.fog.far
  assert.ok(mist < 80 && !young.visible && !picture.visible)
  Object.assign(v.p, { x: rush.x, s: rush.s + 1 })
  v.p.flags['61rush'] = true
  v.hero.heronry.seen = 1
  play(v, 6, false)
  assert.ok(scene.fog.far > 180 && young.visible && picture.visible)
  g.traverse(o => { for (const k of ['x', 'y', 'z']) assert.ok(Number.isFinite(o.position[k]) && Number.isFinite(o.rotation[k]) && Number.isFinite(o.scale[k]), o.name) })
})
