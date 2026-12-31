import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { clearingScenery } from '../src/clearings/scenery.js'
import { tub } from '../src/clearings/hogbackLedge/layout.js'
import { startBattle } from '../src/battle.js'
import { exits, mapLinks } from '../src/clearings/layout.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { restore } from '../src/game/save.js'
import { quarryLevels } from '../src/quarry.js'
import { arrive, crossPath, defeat, foes, gone, initial, points, zones } from '../src/story.js'
import { enemyHealth, tuning } from '../src/tuning.js'

const area = quarryLevels.hogbackLedge, ledge = 52, camp = quarryLevels.oldQuarry.id, dt = 1 / 60
const [yard, hole, spine, left, right] = area.foes.map(([, x, s, extra]) => ({ x, s, ...extra }))
const bottom = { x: 0, s: 3 }, top = { x: 0, s: area.length - 3 }
const names = Object.keys(difficulties)
let level = 'easy'
test.afterEach(() => setDifficulty(level = 'easy'))

// Everyone in their place, less those beaten already.
function visit({ x, s }, name = 'easy', p = initial()) {
  if (name !== level) setDifficulty(level = name)
  if (p.zone !== ledge) arrive(p, ledge, 0, 'ridgeClimb')
  Object.assign(p, { x, s, check: s })
  const enemies = foes(ledge).filter(f => !gone(p, f)).map(f => {
    const hp = enemyHealth(f.type, zones[ledge].healthArea)
    return { ...f, hp, max: hp, range: tuning.enemies[f.type].range, walked: 0, cd: 0.4, stun: 0, wind: 0, flash: 0 }
  })
  const battle = startBattle(p, { items: [], enemies, spark() {}, hurt() {} }, f => defeat(p, f), () => assert.fail('beaten'))
  const tick = (dx = 0, ds = 0) => battle.tick(dt, dx, ds, false)
  const wait = seconds => { for (let i = 0; i < Math.round(seconds / dt); i++) tick() }
  return { p, battle, hero: battle.hero, enemies, tick, wait }
}

test('camp opens onto the ledge, and a reload wakes the knight at the end they used', () => {
  const p = initial()
  arrive(p, camp, 0, 'marketClimb')
  p.hp = 2
  assert.ok(!quarryLevels.oldQuarry.entrances.ridgeClimb.barred)
  crossPath(p, exits(camp).find(o => o.path === 'ridgeClimb'))
  assert.deepEqual([p.zone, p.entrance, p.x, p.s, p.hp], [ledge, 'ridgeClimb', bottom.x, bottom.s, 2])
  assert.ok(mapLinks(p).some(([key]) => key === 'ridgeClimb'))
  // Saved over a drop, so there is nowhere to stand.
  const back = restore({ ...structuredClone(p), x: 9, s: 45 })
  assert.deepEqual([back.zone, back.x, back.s], [ledge, bottom.x, bottom.s])
  crossPath(p, exits(ledge)[0])
  assert.deepEqual([p.zone, p.entrance, p.hp], [camp, 'ridgeClimb', 2])
  // The slate stairs aren't built yet.
  assert.deepEqual(exits(ledge).map(o => o.path), ['ridgeClimb'])
  assert.ok(area.entrances.slateStair.barred)
})

test('no hog notices a knight at either end', () => {
  for (const spot of [bottom, top]) {
    assert.ok(area.floor(spot.x, spot.s, 1))
    for (const hog of area.foes.map(([, x, s, extra]) => ({ x, s, ...extra })))
      assert.ok(Math.hypot(hog.x - spot.x, hog.s - spot.s) > tuning.enemies.shovehog.range ||
        spot.s < hog.beat[0] || spot.s > hog.beat[1])
    const v = visit(spot)
    // A small step ends the quiet moment on arrival.
    v.tick(0.3, 0)
    v.wait(3)
    assert.ok(v.enemies.every(f => !f.awake && !f.charge))
  }
})

test('each hog stands on its own ground, and every landing after a jump is clear', () => {
  for (const { x, s, beat } of [yard, hole, spine, left, right]) {
    assert.ok(area.floor(x, s, 0.6) && s > beat[0] && s < beat[1])
    for (const [a, b] of area.cracks) assert.ok(s < a - 3 || s > b + 3)
  }
})

test('the first shove cannot cause a fall', () => {
  // The tub shelters a few spots beside it.
  let sheltered = 0
  for (const name of names) for (let s = yard.beat[0]; s <= yard.beat[1]; s += 0.5) for (let x = -5.5; x <= 5.5; x += 0.5) {
    if (!area.floor(x, s, 0.3) || area.brink(x, s) || Math.hypot(x - yard.x, s - yard.s) > 8.9) continue
    const v = visit({ x, s }, name), [hog] = v.enemies, spot = [name, x, s].join(' ')
    // Nor can the second, wherever the first one leaves them.
    let shoves = 0, last = null, after = 0
    for (let i = 0; i < 9 / dt && after < 0.4; i++) {
      v.tick()
      assert.ok(!v.hero.fall, spot)
      if (hog.charge?.hit && hog.charge !== last) {
        last = hog.charge
        shoves++
      }
      if (shoves === 2) after += dt
    }
    assert.ok(hog.hp && area.floor(hog.x, hog.s), spot)
    if (!shoves) sheltered++
  }
  assert.ok(sheltered < 5 * names.length, sheltered)
})

test('the track runs out through the hole in the railing', () => {
  const rail = hole.s, out = area.edge(rail, 1) + 0.5
  assert.equal(area.brink(out, rail), 'open')
  assert.equal(area.brink(out, rail - 2.5), 'rail')
  assert.equal(area.brink(out, rail + 2.5), 'rail')
  // Step off the track and the hog goes through it again.
  const v = visit({ x: 4, s: rail - 1 }), hog = v.enemies[1]
  while (!hog.charge) v.tick(0, 0.3)
  for (let i = 0; i < 20; i++) v.tick(0, -1)
  v.wait(3)
  assert.ok(!hog.hp && v.p.cleared['52-1'])
  assert.equal(v.p.hp, 5)
})

// Walk the middle of the path. Stand still and jump over a hog when it is a quarter second away,
// and jump each crack from just short of its lip.
function cross(from, to, name) {
  const v = visit(from, name), { p, hero, battle, enemies } = v, dir = Math.sign(to.s - from.s)
  const { chargeSpeed } = tuning.enemies.shovehog
  for (let i = 0; i < 120 / dt; i++) {
    if ((to.s - p.s) * dir <= 0) return v
    const hog = enemies.find(f => f.hp && !f.fall && f.charge && !f.charge.rest)
    const crack = area.cracks.find(([a, b]) => (dir > 0 ? a - p.s : p.s - b) * dir > -9 && p.s > a - 0.6 && p.s < b + 0.6)
    if (hog && !hero.height) {
      const { x, s } = hog.charge
      const away = (p.x - hog.x) * x + (p.s - hog.s) * s
      if (away > -0.5 && Math.max(0, hog.wind) + (away - 1.2) / chargeSpeed < 0.25) battle.jump()
      if (away > -0.5) { v.tick(); continue }
    }
    if (crack && !hero.height) battle.jump()
    const s = p.s + dir, dx = area.section(s)[1] - p.x, d = Math.hypot(dx, 1)
    v.tick(dx / d, dir / d)
    assert.ok(!hero.fall, `${name} fell at ${p.x.toFixed(1)}, ${p.s.toFixed(1)}`)
  }
  assert.fail(`${name} stuck at ${p.x.toFixed(1)}, ${p.s.toFixed(1)}`)
}

test('a starting knight crosses both ways on every difficulty', () => {
  for (const name of names) for (const [from, to] of [[bottom, top], [top, bottom]]) {
    const { p, enemies } = cross(from, to, name)
    assert.equal(p.hp, initial().hp, name)
    assert.ok(enemies.some(f => !f.hp), 'at least one hog runs off')
  }
})

test('a fallen hog stays away after a reload, and one in midair is back at its post', () => {
  const v = visit({ x: 0, s: 60 }), hog = v.enemies[1]
  Object.assign(hog, { x: 11, s: 33, fall: 0.5 })
  const saved = restore(structuredClone(v.p))
  assert.deepEqual(visit({ x: 0, s: 60 }, 'easy', saved).enemies.map(f => f.id), ['52-0', '52-1', '52-2', '52-3', '52-4'])
  const { wins } = v.p
  v.tick(0.3, 0)
  v.wait(1)
  assert.ok(v.p.cleared['52-1'] && v.p.wins === wins + 1)
  const later = restore(structuredClone(v.p))
  assert.ok(!visit({ x: 0, s: 60 }, 'easy', later).enemies.some(f => f.id === '52-1'))
})

test('every coin can be reached and none hangs over a drop', () => {
  const coins = points(ledge).filter(o => o.type === 'coin')
  assert.equal(coins.length, 13)
  for (const { x, s } of coins) assert.ok(area.floor(x, s, 0.5), x + ',' + s)
  for (const [side, s] of area.bays) {
    const v = visit({ x: area.section(s)[1], s }), coin = coins.find(o => Math.abs(o.s - s) < 1 && (o.x - v.p.x) * side > 1)
    for (let i = 0; i < 40 && Math.hypot(coin.x - v.p.x, coin.s - v.p.s) > 0.5; i++) v.tick(side, 0)
    assert.ok(Math.hypot(coin.x - v.p.x, coin.s - v.p.s) <= 0.5 && !v.hero.fall)
  }
})

test('hints follow the knight, and the goal follows the way they came', () => {
  const hint = (x, s, change) => {
    const v = visit({ x, s })
    change?.(v)
    v.tick(0.1, 0)
    return v.hero.hint
  }
  assert.match(hint(0, 4), /scrapes a hoof/)
  assert.ok(!hint(0, 4, v => { v.enemies[0].hp = 0 }))
  assert.match(hint(area.section(19)[1], 19), /Jump the crack/)
  assert.match(hint(5, 28.5), /through that railing/)
  assert.ok(!hint(5, 28.5, v => { v.enemies[1].hp = 0 }))
  assert.ok(!hint(0, 65))
  assert.match(hint(0, 73), /closed for now/)
  assert.match(area.objective({ entrance: 'ridgeClimb' })[1], /slate stairs/)
  assert.match(area.objective({ entrance: 'slateStair' })[1], /Quarry Camp/)
})

test('the railings and the far gate hold the knight', () => {
  for (const [side, a, b] of area.rails) for (let s = Math.max(1, a + 0.5); s < Math.min(b, area.length - 1); s++) {
    const v = visit({ x: area.edge(s, side) - side * 1.3, s })
    v.enemies.length = 0
    for (let i = 0; i < 27; i++) v.tick(side, 0)
    assert.ok(!v.hero.fall, side + ' ' + s)
  }
  for (const [spot, ds] of [[bottom, -1], [top, 1]]) for (const dx of [-0.5, 0, 0.5]) {
    const v = visit(spot)
    for (let i = 0; i < 120; i++) v.tick(dx, ds)
    assert.ok(!v.hero.fall && v.p.s > 0 && v.p.s < area.length)
  }
})

test('the ore tub stops the knight and a charging hog', () => {
  assert.equal(area.brink(tub.x, tub.s), 'rail')
  const v = visit({ x: tub.x, s: tub.s - 3 }), [hog] = v.enemies
  v.enemies.length = 0
  for (let i = 0; i < 60; i++) v.tick(0, 1)
  assert.ok(Math.hypot(v.p.x - tub.x, v.p.s - tub.s) >= tub.radius && v.p.s < tub.s)
  // There is no pocket between it and the railing to be pinned in.
  assert.ok(area.edge(tub.s, 1) - tub.x - tub.radius < 0.5)
  const w = visit({ x: 3.3, s: 11.6 }), [charging] = w.enemies
  Object.assign(charging, { x: 1.2, s: 9.6, home: { x: hog.x, s: hog.s } })
  while (!charging.charge) w.tick(0.01, 0)
  assert.equal(charging.charge.end, 'rail')
})

test('the ledge is drawn under every step, with its landmarks', () => {
  const scene = new Group(), draw = clearingScenery(scene, ledge, area), ray = new Raycaster(), down = new Vector3(0, -1, 0)
  for (const reduce of [false, true]) draw(33, 0.1, 5, reduce, {}, { entrance: 'ridgeClimb' })
  scene.updateMatrixWorld(true)
  for (const name of ['track', 'hole', 'tub', 'spoil', 'barrier', 'stairs']) assert.ok(scene.getObjectByName(name), name)
  scene.traverse(o => { if (o.isMesh) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite), o.name) })
  const meshes = []
  scene.traverse(o => { if (o.isMesh && o.castShadow) meshes.push(o) })
  const spots = area.bays.map(([side, s]) => [area.section(s)[1] + side * (area.section(s)[3] + 0.8), s + 0.2])
  for (let s = 1.5; s < area.length - 1; s += 1.5) if (!area.broken(s, 0.3)) for (const k of [-0.75, 0, 0.75]) {
    const [, x, , w] = area.section(s)
    if (!area.brink(x + k * w, s)) spots.push([x + k * w, s])
  }
  for (const [x, s] of spots) {
    const y = area.elevation(x, s)
    ray.set(new Vector3(x, y + 0.5, -s), down)
    // Grass and pebbles may lie on top.
    assert.ok(ray.intersectObjects(meshes, false).some(hit => Math.abs(hit.point.y - y) < 0.15), [x.toFixed(1), s].join(' '))
  }
})

test('both edges of a landing stay on screen beside the knight, on a phone too', () => {
  for (const aspect of [390 / 844, 1040 / 630]) for (const entrance of ['ridgeClimb', 'slateStair']) {
    const camera = new PerspectiveCamera(aspect < 1 ? 57 : 44, aspect, 0.05, 200)
    for (let s = 2; s < area.length - 1; s++) for (const k of [-0.9, 0, 0.9]) {
      const [, center, y, w] = area.section(s), x = center + k * w, hero = {}
      for (let i = 0; i < 90; i++) area.camera(camera, { x, s, entrance }, hero, 1 / 30)
      camera.updateMatrixWorld()
      const across = u => Math.abs(new Vector3(u, y, -s).project(camera).x)
      assert.ok(across(x) < 0.9, ['knight', aspect, x, s].join(' '))
      for (const side of [-1, 1]) assert.ok(across(center + side * w) < 1, ['edge', side, aspect.toFixed(2), x.toFixed(1), s].join(' '))
    }
  }
})

// The panel and title cover the bottom and top of the screen.
test('a hog about to charge is on screen from anywhere on its beat, going up or down', () => {
  for (const [w, h] of [[1920, 1080], [1040, 630], [390, 844], [360, 640]]) for (const entrance of ['ridgeClimb', 'slateStair']) {
    const camera = new PerspectiveCamera(w < h ? 57 : 44, w / h, 0.05, 200)
    const see = (x, s) => new Vector3(x, area.elevation(x, s) + 0.4, -s).project(camera)
    let lanes = 0, hidden = 0
    for (const hog of [yard, hole, spine, left, right]) for (let s = hog.beat[0]; s <= hog.beat[1]; s += 0.5) for (let x = -6; x <= 11; x += 0.5) {
      const d = Math.hypot(x - hog.x, s - hog.s)
      if (!area.floor(x, s, 0.4) || d < 0.5 || d > 9 || hog.lane && (x < hog.x || Math.abs(s - hog.s) > 1.2)) continue
      area.camera(camera, { x, s, entrance }, {}, 1 / 60)
      camera.updateMatrixWorld()
      const at = see(hog.x, hog.s), spot = [w, entrance, x, s, at.x.toFixed(2), at.y.toFixed(2)].join(' ')
      assert.ok(Math.abs(at.x) < 0.9 && at.y > -0.6 && at.y < 0.85, spot)
      // The open edge it is heading for, too.
      const aim = hog.lane ?? { x: (x - hog.x) / d, s: (s - hog.s) / d }
      let i = 1
      while (i < 140 && !area.brink(hog.x + aim.x * i / 10, hog.s + aim.s * i / 10)) i++
      if (area.brink(hog.x + aim.x * i / 10, hog.s + aim.s * i / 10) !== 'open') continue
      const end = see(hog.x + aim.x * i / 10, hog.s + aim.s * i / 10)
      lanes++
      if (Math.abs(end.x) > 1 || Math.abs(end.y) > 1) hidden++
    }
    assert.ok(lanes > 400 && hidden < lanes / 100, [w, entrance, hidden, lanes].join(' '))
  }
})

test('no hog can be beaten in its sleep, on its beat or off it', () => {
  for (const name of names) for (const feather of [false, true]) for (const [n, hog] of [yard, hole, spine, left, right].entries())
    for (let a = 0; a < 16; a++) {
      const d = 2, x = hog.x + d * Math.sin(a * Math.PI / 8), s = hog.s + d * Math.cos(a * Math.PI / 8)
      if (!area.floor(x, s, 0.4) || area.brink(x, s)) continue
      const p = initial()
      if (feather) p.flags['Gale feather'] = true
      const v = visit({ x, s }, name, p), f = v.enemies[n]
      v.enemies.splice(0, 5, f)
      let charged = false
      for (let i = 0; i < 6 / dt && f.hp && !charged; i++) {
        v.battle.tick(dt, 0, 0, true)
        charged = !!f.charge && f.wind <= 0
      }
      assert.ok(charged, [name, feather, n, x.toFixed(1), s.toFixed(1)].join(' '))
    }
})

test('the way back down has its own goal', () => {
  const v = visit({ x: 0, s: 74 })
  v.enemies.length = 0
  v.tick(0, -1)
  assert.match(v.hero.hint, /closed for now/)
  for (let i = 0; i < 90; i++) v.tick(0, -1)
  assert.ok(v.p.s < 68)
  assert.match(v.hero.hint, /Climb down to Quarry Camp/)
})
