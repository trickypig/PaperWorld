import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { oldQuarry } from '../src/clearings/oldQuarry/area.js'
import { exits, solids, sundial, trails } from '../src/clearings/oldQuarry/layout.js'
import { campScenery } from '../src/clearings/oldQuarry/scenery.js'
import { paths } from '../src/clearings/layout.js'
import { quarryRoutes } from '../src/quarry.js'

const { floor, outlook, points, entrances } = oldQuarry
const start = { x: 6, s: 3.5 }

// Everywhere the knight can reach from the start, in quarter-metre steps.
const step = 0.25, key = (x, s) => Math.round(x / step) + ',' + Math.round(s / step)
const seen = new Set([key(start.x, start.s)]), queue = [[start.x, start.s]]
for (const [x, s] of queue)
  for (const [u, v] of [[x + step, s], [x - step, s], [x, s + step], [x, s - step]])
    if (floor(u, v) && !seen.has(key(u, v))) {
      seen.add(key(u, v))
      queue.push([u, v])
    }
const reach = (x, s, within) => queue.some(([u, v]) => Math.hypot(u - x, v - s) < within)

test('camp has an end for each of its routes, with room to arrive and turn around', () => {
  const routes = Object.keys(quarryRoutes).filter(k => quarryRoutes[k].includes('oldQuarry'))
  assert.deepEqual(Object.keys(entrances).sort(), routes.sort())
  for (const o of exits) {
    assert.ok(floor(o.x, o.s) && reach(o.x, o.s, 0.3), o.path)
    // Arrivals stand 3.5 inside, facing in. There is less room below the slide.
    const { distance = 3.5 } = o
    assert.ok(distance === 3.5 || o.path === 'oreSlide' && distance >= 1.2)
    assert.ok(floor(o.x - o.dx * distance, o.s - o.ds * distance) && reach(o.x - o.dx * distance, o.s - o.ds * distance, 0.3), o.path + ' arrival')
    assert.ok(!floor(o.x + o.dx * 2, o.s + o.ds * 2), o.path + ' stops the knight')
    assert.deepEqual(trails[o.path][0], [o.x, o.s, 0])
  }
})

test('the sundial, the miner and the coins are in reach', () => {
  for (const [type, x, s] of points) assert.ok(reach(x, s, type === 'sundial' ? 2.5 : type === 'miner' ? 1.5 : 0.3), type + ' ' + x + ',' + s)
})

test('no open ground is cut off, and the props are solid', () => {
  const pockets = []
  for (let i = -80; i <= 80; i++)
    for (let j = -20; j <= 84; j++)
      if (floor(i * step, j * step) && !seen.has(i + ',' + j)) pockets.push([i * step, j * step])
  assert.deepEqual(pockets, [])
  for (const [x, s] of solids) assert.ok(!floor(x, s))
})

test('the camera faces north at the dial, turns west over the mill and sinks at the brink', () => {
  assert.ok(Math.abs(outlook(sundial.x, sundial.s - 2.5).yaw) < 0.01)
  assert.ok(outlook(-14, 7).yaw < -0.9)
  assert.ok(outlook(7, 15.5).tilt < 0.45)
  // It never swings quickly enough to disorient a walking knight.
  for (const [x, s] of queue)
    if (floor(x + step, s)) assert.ok(Math.abs(outlook(x + step, s).yaw - outlook(x, s).yaw) < 0.12, x + ',' + s)
})

test('the scenery draws with and without motion, and only motion moves the crane', () => {
  const scene = new Group(), draw = campScenery(scene), load = scene.getObjectByName('jib').children.at(-1)
  const still = load.rotation.y
  draw(5, 0.5, 0, true)
  assert.equal(load.rotation.y, still)
  draw(5, 0.5, 0, false)
  assert.notEqual(load.rotation.y, still)
  scene.updateMatrixWorld()
  scene.traverse(o => {
    assert.ok(o.matrixWorld.elements.every(Number.isFinite))
    if (o.isMesh) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
  })
})

test('a trail is barred until its next level opens', () => {
  const live = paths.map(([key]) => key), scene = new Group()
  for (const o of exits) assert.equal(!!o.barred, !live.includes(o.path), o.path)
  campScenery(scene)
  let barriers = 0
  scene.traverse(o => { barriers += o.name === 'barrier' })
  assert.equal(barriers, exits.filter(o => o.barred).length)
})

test('the ore slide is barred until its tub is released, and then the tub stands at its foot', () => {
  const scene = new Group(), draw = campScenery(scene), bar = scene.getObjectByName('slideBar'), tub = scene.getObjectByName('slideTub')
  for (const [flags, open] of [[{}, false], [{ '47bell': true }, true], [{ foremanResting: true }, false]]) {
    draw(5, 0.1, 0, true, undefined, { flags, paths: {} })
    assert.deepEqual([bar.visible, tub.visible], [!open, open])
  }
})
