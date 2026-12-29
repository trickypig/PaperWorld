import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import {
  cider, ciderFloor, exits, gate, gatePosts, hedgeGap, merchant, mill, orchardPath, pasture, road,
} from '../src/clearings/cider/layout.js'
import { ciderGate } from '../src/clearings/cider/diorama.js'

// Everywhere the knight can reach from the village, in quarter-metre steps.
const step = 0.25, key = (x, s) => Math.round(x / step) + ',' + Math.round(s / step)
const seen = new Set([key(exits[0].x, exits[0].s)]), queue = [[exits[0].x, exits[0].s]]
for (const [x, s] of queue)
  for (const [u, v] of [[x + step, s], [x - step, s], [x, s + step], [x, s - step]])
    if (!seen.has(key(u, v)) && ciderFloor(u, v)) {
      seen.add(key(u, v))
      queue.push([u, v])
    }
const reach = (x, s, within) => queue.some(([u, v]) => Math.hypot(u - x, v - s) < within)

test('the exits, coins, gate, merchant, hedge gap and mill can all be reached on foot', () => {
  for (const o of exits) assert.ok(reach(o.x, o.s, 0.2), o.to)
  for (const [, x, s] of cider.points) assert.ok(reach(x, s, 0.2), x + ',' + s)
  assert.ok(reach(gate.x, gate.s, 0.2))
  assert.ok(reach(merchant.x, merchant.s, 1.2))
  assert.ok(reach(hedgeGap.x, hedgeGap.s, 1.6))
  // There is room to walk the whole way around the mill.
  for (let a = 0; a < 6.3; a += 0.1)
    assert.ok(ciderFloor(mill.x + Math.sin(a) * 3.2, mill.s + Math.cos(a) * 3.2), 'angle ' + a)
})

test('the road and the orchard path are clear, and passing the gate means going between its posts', () => {
  for (const line of [road, orchardPath])
    for (let i = 1; i < line.length; i++)
      for (let t = 0; t <= 1; t += 0.05) {
        const x = line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t, s = line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t
        if (Math.abs(x) < 16 && s > 0) assert.ok(ciderFloor(x, s), x + ',' + s)
      }
  for (const { x, s } of gatePosts) assert.ok(!ciderFloor(x, s))
})

test('no open ground is cut off, and the boundary holds', () => {
  const pockets = []
  for (let i = -72; i <= 72; i++)
    for (let j = -10; j <= 82; j++)
      if (ciderFloor(i * step, j * step) && !seen.has(i + ',' + j)) pockets.push([i * step, j * step])
  assert.deepEqual(pockets, [])
  for (const [x, s] of [[-17, 7.5], [17, 14.5], [0, -1.1], [6, -0.5], [hedgeGap.x - 1.2, hedgeGap.s], [hedgeGap.x, hedgeGap.s + 0.5], [15.8, 6.5], [mill.x, mill.s], [merchant.x, merchant.s],
    [(pasture.west + pasture.east) / 2, 14.5]]) assert.ok(!ciderFloor(x, s), x + ',' + s)
})

test('pushing the pole all the way around fills the trough, from either side', () => {
  for (const way of [1, -1]) {
    const heard = [], update = ciderGate(new Group(), kind => heard.push(kind))
    let a = mill.start - way, filled = 0
    for (let i = 0; i < 330; i++) {
      update(mill.s + Math.cos(a) * 3, 0.033, mill.x + Math.sin(a) * 3, false)
      a += way * 0.03
      filled = Math.max(filled, update.press.fill)
    }
    assert.ok(heard.includes('mill'))
    assert.equal(heard.filter(o => o === 'brim').length, 1)
    assert.ok(filled > 0.95)
    assert.ok(way * (update.press.angle - mill.start) > Math.PI * 2)
    // It runs out into the tub and can be filled again.
    for (let i = 0; i < 200; i++) update(0, 0.033, 0, false)
    assert.equal(update.press.fill, 0)
  }
})

test('the mill stays still unless it is pushed', () => {
  const update = ciderGate(new Group())
  for (const [x, s] of [[0, 7.5], [mill.x, mill.s - 3], [mill.x + 3, mill.s], [mill.x, mill.s + 5]]) update(s, 0.033, x, false)
  assert.equal(update.press.angle, mill.start)
})
