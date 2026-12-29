import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { windmillHill } from '../src/clearings/windmillHill/area.js'
import { deck, exits, land, solids, tower } from '../src/clearings/windmillHill/layout.js'
import { hillScenery } from '../src/clearings/windmillHill/scenery.js'

const { floor, elevation, outlook, points } = windmillHill
const [pasture, shelf] = exits

// Everywhere the knight can reach from the path up from the fields, in quarter-metre steps.
const step = 0.25, key = (x, s) => Math.round(x / step) + ',' + Math.round(s / step)
const seen = new Set([key(pasture.x, pasture.s)]), queue = [[pasture.x, pasture.s]], jolts = []
for (const [x, s] of queue)
  for (const [u, v] of [[x + step, s], [x - step, s], [x, s + step], [x, s - step]])
    if (floor(u, v)) {
      if (Math.abs(elevation(u, v) - elevation(x, s)) > 0.4) jolts.push([x, s, u, v])
      if (seen.has(key(u, v))) continue
      seen.add(key(u, v))
      queue.push([u, v])
    }
const reach = (x, s, within) => queue.some(([u, v]) => Math.hypot(u - x, v - s) < within)

test('both ways out, the coins and the chest can be reached on foot', () => {
  for (const o of exits) {
    assert.ok(floor(o.x, o.s) && reach(o.x, o.s, 0.3), o.path)
    // Arrivals stand 3.5 inside, facing in.
    assert.ok(reach(o.x - o.dx * 3.5, o.s - o.ds * 3.5, 0.3), o.path + ' arrival')
  }
  for (const [type, x, s] of points) assert.ok(reach(x, s, 0.3), type + ' ' + x + ',' + s)
})

test('the steps are the only way up, without a sudden change of height', () => {
  assert.deepEqual(jolts, [])
  for (const o of exits) assert.equal(elevation(o.x, o.s), 0)
  const [, x, s] = points.find(([type]) => type === 'chest')
  assert.equal(elevation(x, s), deck)
})

test('no open ground is cut off, and the tower, props and brink are solid', () => {
  const pockets = []
  for (let i = -72; i <= 72; i++)
    for (let j = -20; j <= 84; j++)
      if (floor(i * step, j * step) && !seen.has(i + ',' + j)) pockets.push([i * step, j * step])
  assert.deepEqual(pockets, [])
  assert.ok(!floor(tower.x, tower.s))
  for (const [x, s] of solids) assert.ok(!floor(x, s))
  for (const [x, s] of [[-17, 9], [17, 9], [0, -2], [-6, 20]]) assert.ok(!floor(x, s))
  for (const [x, s] of queue) assert.ok(elevation(x, s) > 0 || land(x, s) === 0, x + ',' + s)
  assert.ok(land(-30, 9) < -5)
})

test('the climb turns the camera west, over the pond and the cable', () => {
  const [, x, s] = points.find(([type]) => type === 'chest')
  assert.ok(outlook(x, s).yaw < -0.8)
  for (const o of exits) assert.ok(Math.abs(outlook(o.x, o.s).yaw) < 0.01)
})

test('the mill never stands between the camera and a knight on the steps or the gallery', () => {
  const hidden = queue.filter(([x, s]) => {
    if (elevation(x, s) < 1.5) return false
    const { yaw } = outlook(x, s), back = [-Math.sin(yaw), -Math.cos(yaw)], dx = tower.x - x, ds = tower.s - s
    const along = dx * back[0] + ds * back[1]
    return along > 0 && Math.abs(dx * back[1] - ds * back[0]) < tower.radius
  })
  assert.deepEqual(hidden, [])
})

test('the hill draws with and without motion, and only motion turns the sails', () => {
  const scene = new Group(), draw = hillScenery(scene)
  const sails = scene.getObjectByName('sails'), still = sails.rotation.z
  draw(5, 0.1, 0, true)
  assert.equal(sails.rotation.z, still)
  draw(5, 0.1, 0, false)
  assert.notEqual(sails.rotation.z, still)
  scene.updateMatrixWorld()
  scene.traverse(o => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
})
