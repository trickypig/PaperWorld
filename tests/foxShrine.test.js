import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startBattle } from '../src/battle.js'
import { foxShrine, fox, leaf, stairs } from '../src/clearings/foxShrine/area.js'
import { exits, leaving, walkable } from '../src/clearings/layout.js'
import { routes } from '../src/game/map/atlas.js'
import { restore } from '../src/game/save.js'
import { accessible, arrive, center, checkpoint, crossPath, foes, ground, initial, points, progress, zones } from '../src/story.js'
import { scenery } from '../src/world.js'
import { dispose } from '../src/paper.js'

const shrine = foxShrine.id, crane = 45, wood = 1
const road = (from, path) => exits(from).find(o => o.path === path)

test('both roads reverse their terrain and encounters, and only discover a path at the far end', () => {
  for (const [from, path, id, to] of [[crane, 'shrineTrail', 55, shrine], [shrine, 'fireflyPath', 56, wood]]) {
    const p = { ...initial(), hp: 3, potions: 1 }
    arrive(p, from, 0, path)
    for (const [a, b] of [[from, to], [to, from]]) {
      const entry = road(a, path)
      crossPath(p, entry)
      assert.equal(p.zone, id)
      assert.equal(progress(p)[1], 'To ' + zones[b].name)
      assert.deepEqual(checkpoint(p), [a, 0, path])
      const saved = restore(structuredClone(p))
      assert.deepEqual([saved.zone, saved.x, saved.s], [a, entry.arrival.x, entry.arrival.s])
      const [back, onward] = exits(id, a)
      assert.deepEqual([back.to, onward.to], [a, b])
      if (a === from) {
        crossPath(p, back)
        assert.ok(!p.paths[path] && !accessible(p, b))
        crossPath(p, entry)
      }
      const length = zones[id].length
      for (const f of foes(id, a)) {
        const other = foes(id, b).find(o => o.id === f.id)
        assert.ok(f.s > 15 && length - f.s > 15)
        assert.ok(Math.abs(other.x + f.x) < 1e-6 && other.s === length - f.s)
        assert.equal(ground(id, f.s, a), ground(id, other.s, b))
      }
      const battle = startBattle(p, { items: points(id, a), enemies: [] })
      for (let n = 0; n < 950 && !leaving(p, onward, battle.hero.angle); n++)
        battle.tick(0.025, Math.max(-1, Math.min(1, center(id, p.s + 1) - p.x)), 1, false)
      assert.ok(leaving(p, onward, battle.hero.angle))
      crossPath(p, onward)
      assert.equal(p.zone, b)
      assert.ok(accessible(p, b) && p.paths[path] && !accessible(p, id))
      assert.deepEqual([p.hp, p.potions], [3, 1])
      assert.ok(foes(p.zone).every(f => Math.hypot(f.x - p.x, f.s - p.s) > 4))
      assert.ok(!p.flags['45bell'] && !p.flags['1lamp0'])
      const link = routes(p, 'valley').find(([key]) => key === path)
      assert.deepEqual(link, b === wood || a === wood ? [path, shrine, wood] : [path, shrine, 'quarry'])
    }
  }
})

test('both arrivals lead to the stairs, fox, chest and maple, with rails around the water', () => {
  const p = initial()
  arrive(p, shrine, 0, 'fireflyPath')
  const b = startBattle(p, { items: points(shrine), enemies: [] })
  const move = (x, s) => {
    for (let i = 0; i < 300; i++) {
      const dx = x - p.x, ds = s - p.s, d = Math.hypot(dx, ds)
      if (d < 0.15) return
      b.tick(0.025, dx / d, ds / d, false)
    }
    assert.fail('Blocked at ' + p.x + ', ' + p.s)
  }
  b.dodge(1, 0)
  for (let i = 0; i < 40; i++) b.tick(0.025, 1, 0, false)
  assert.ok(p.x < 1.6 && !walkable(shrine, 2, p.s))
  move(0, 9.7)
  move(0, stairs.end + 0.6)
  assert.ok(Math.hypot(p.x - fox.x, p.s - fox.s) < 2.55)
  assert.ok(!walkable(shrine, fox.x, fox.s))
  move(2.5, 15.5)
  move(0, 14.6)
  move(0, 9.7)
  move(leaf.x, leaf.s)
  move(-13, 9.7)
  assert.ok(leaving(p, road(shrine, 'shrineTrail'), b.hero.angle))
  move(0, 9.7)
  move(0, 0.4)
  assert.ok(leaving(p, road(shrine, 'fireflyPath'), b.hero.angle))
})

test('the memory lights wait for the fox and the garden supports reduced motion', () => {
  const p = initial(), g = new Group(), draw = scenery(g, shrine)
  arrive(p, shrine, 0, 'fireflyPath')
  const lamps = g.getObjectsByProperty('name', 'memoryLight')
  assert.ok(lamps.length > 1 && g.getObjectByName('foldedFox'))
  draw(p.s, 0.03, 0, false, {}, p)
  assert.ok(lamps.every(o => !o.visible))
  p.flags.foxMemory = true
  draw(14.5, 0.03, 0, false, {}, p)
  assert.ok(lamps[0].visible && !lamps.at(-1).visible)
  draw(14.5, 0.03, 0, true, {}, p)
  assert.ok(lamps.every(o => o.visible))
  g.updateMatrixWorld()
  g.traverse(o => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  dispose(g)
})
