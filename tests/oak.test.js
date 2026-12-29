import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import {
  bench, climbed, deck, elevation, exits, land, nest, oak, oakFloor, platform, stairs, trunk,
} from '../src/clearings/oak/layout.js'
import { lookoutOak } from '../src/clearings/oak/diorama.js'
import { distantOak } from '../src/clearings/oak/tree.js'
import { random } from '../src/paper.js'

test('the Hill Road oak has no unpainted white faces', () => {
  const scene = new Group()
  distantOak(scene, 0, 0, 0, random(2424))
  scene.traverse(o => {
    if (!o.isMesh) return
    const colors = o.geometry.attributes.color
    for (let i = 0; i < colors.count; i++)
      assert.ok(colors.getX(i) < 1 || colors.getY(i) < 1 || colors.getZ(i) < 1)
  })
})

// Everywhere the knight can reach from the southern path, in quarter-metre steps.
const step = 0.25, key = (x, s) => Math.round(x / step) + ',' + Math.round(s / step)
const seen = new Set([key(0, 0)]), queue = [[0, 0]], jolts = []
for (const [x, s] of queue)
  for (const [u, v] of [[x + step, s], [x - step, s], [x, s + step], [x, s - step]])
    if (oakFloor(u, v)) {
      if (Math.abs(elevation(u, v) - elevation(x, s)) > 0.4) jolts.push([x, s, u, v])
      if (seen.has(key(u, v))) continue
      seen.add(key(u, v))
      queue.push([u, v])
    }
const reach = (x, s, within) => queue.some(([u, v]) => Math.hypot(u - x, v - s) < within)

test('both paths, the coins, the lookout and the hidden chest can be reached on foot', () => {
  for (const o of exits) assert.ok(reach(o.x, o.s, 0.8), o.to)
  for (const [, x, s] of oak.points) assert.ok(reach(x, s, 0.3), x + ',' + s)
  assert.ok(reach(platform.east - 0.3, platform.north - 0.3, 0.3))
  assert.ok(reach(nest.x, nest.s, 0.2))
})

test('the only way up is the steps, with no sudden change of height', () => {
  assert.deepEqual(jolts, [])
  assert.equal(elevation(0, 2), 0)
  assert.equal(elevation(7, 12), deck)
  assert.equal(climbed(0, 2), 0)
  assert.equal(climbed(7, 12), 1)
  const below = queue.filter(([x, s]) => !oakFloor(x, s) || elevation(x, s) < 0)
  assert.deepEqual(below, [])
})

test('no open ground is cut off, and the brink, trunk and rails hold', () => {
  const pockets = []
  for (let i = -72; i <= 80; i++)
    for (let j = -20; j <= 82; j++)
      if (oakFloor(i * step, j * step) && !seen.has(i + ',' + j)) pockets.push([i * step, j * step])
  assert.deepEqual(pockets, [])
  const beside = a => [trunk.x - (stairs.outer + 0.3) * Math.cos(a), trunk.s - (stairs.outer + 0.3) * Math.sin(a)]
  for (const [x, s] of [[trunk.x, trunk.s], [bench.x, bench.s], beside(1), beside(2), [12, 10.5], [7, 9.4], [-15, 8], [0, -4], [7, 15.2], [12, 14.6]])
    assert.ok(!oakFloor(x, s), x + ',' + s)
  assert.ok(land(12, 14) < -4)
})

test('the leaves part, the birds take off and the boar keeps to its run', () => {
  const heard = [], draw = lookoutOak(new Group(), kind => heard.push(kind))
  const run = (s, x, n = 90) => { for (let i = 0; i < n; i++) draw(s, 0.033, x, false) }
  run(2, 0)
  assert.equal(draw.canopy.parted, 0)
  assert.ok(draw.canopy.hidden > 0.95)
  assert.ok(!heard.includes('birds'))
  run(12, 7)
  assert.ok(draw.canopy.parted > 0.95)
  assert.ok(draw.canopy.hidden > 0.95)
  assert.equal(heard.filter(o => o === 'birds').length, 1)
  run(nest.s, nest.x)
  assert.ok(draw.canopy.hidden < 0.05)
  const xs = []
  for (let i = 0; i < 900; i++) {
    draw(12, 0.033, 7, false)
    xs.push(draw.boar.x)
  }
  assert.ok(Math.max(...xs) - Math.min(...xs) > 10)
})
