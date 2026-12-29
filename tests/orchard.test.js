import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { cottage, cups, exits, orchardFloor, ring, treasures, trees } from '../src/clearings/orchard/grove.js'
import { appleOrchard } from '../src/clearings/orchard/diorama.js'

// Everywhere the knight can reach from Cider Gate, in quarter-metre steps.
const step = 0.25, key = (x, s) => Math.round(x / step) + ',' + Math.round(s / step)
const start = [exits[0].x, Math.round(exits[0].s / step) * step]
const seen = new Set([key(...start)]), queue = [start]
for (const [x, s] of queue)
  for (const [u, v] of [[x + step, s], [x - step, s], [x, s + step], [x, s - step]])
    if (!seen.has(key(u, v)) && orchardFloor(u, v)) {
      seen.add(key(u, v))
      queue.push([u, v])
    }
const reach = (x, s, within) => queue.some(([u, v]) => Math.hypot(u - x, v - s) < within)

test('both exits, both treasures, the ring and every cup can be reached on foot', () => {
  for (const o of exits) assert.ok(orchardFloor(o.x, o.s) && reach(o.x, o.s, 0.3), o.to)
  assert.ok(reach(exits[0].x, exits[0].edge, 0.3))
  assert.ok(reach(exits[1].edge, exits[1].s, 0.3))
  for (const [type, x, s] of treasures) assert.ok(reach(x, s, 1.5), type)
  assert.ok(reach(ring.x, ring.s, 0.3))
  for (const { x, s, note } of cups) assert.ok(reach(x, s, 1), 'cup ' + note)
})

test('no open ground is cut off, and the boundary holds', () => {
  const pockets = []
  for (let i = -80; i <= 80; i++)
    for (let j = -24; j <= 88; j++)
      if (orchardFloor(i * step, j * step) && !seen.has(i + ',' + j)) pockets.push([i * step, j * step])
  assert.deepEqual(pockets, [])
  for (const [x, s] of [[0, -3], [-17, 5], [16.5, 10], [5, 17], [-6, 19.5], [19, 4], [cottage.x, cottage.s + 2]])
    assert.ok(!orchardFloor(x, s), x + ',' + s)
  for (const { x, s } of trees) assert.ok(!orchardFloor(x, s))
})

test('walking the ring from west to east plays the cups as a rising tune', () => {
  const heard = []
  const update = appleOrchard(new Group(), (kind, note) => kind === 'cup' && heard.push(note))
  // Stay under each cup just long enough to hear it, before any apple falls by itself.
  for (const { x, s } of cups) for (let i = 0; i < 16; i++) update(s, 0.033, x, false)
  assert.deepEqual(heard, cups.map(o => o.note))
  assert.deepEqual(heard, [...heard].sort((a, b) => a - b))
})

test('the cottage and trees fold down behind the knight, then stand again', () => {
  const parent = new Group(), update = appleOrchard(parent)
  const at = ({ x, s }) => parent.children.find(o => o.isGroup && o.position.x === x && o.position.z === -s)
  const [house, tree] = [cottage, trees[0]].map(at)
  update(ring.s, 0.033, ring.x, true)
  const tall = [house.scale.y, tree.scale.y]
  update(treasures[0][2], 0.033, treasures[0][1], true)
  assert.ok(house.scale.y < 0.2)
  update(trees[0].s + 1.5, 0.033, trees[0].x, true)
  assert.ok(tree.scale.y < 0.3)
  update(ring.s, 0.033, ring.x, true)
  assert.deepEqual([house.scale.y, tree.scale.y], tall)
})
