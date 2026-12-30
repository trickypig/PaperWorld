import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { letters, open } from '../src/clearings/wheatfields/letters.js'
import { fieldsScenery } from '../src/clearings/wheatfields/scenery.js'
import { walkable } from '../src/clearings/layout.js'
import { restore } from '../src/game/save.js'
import { cutSash } from '../src/millRepair.js'
import { initial, points } from '../src/story.js'

const fields = 27

test('twelve different letters are read before any comes up again, across reloads', () => {
  assert.equal(new Set(letters).size, 12)
  let p = initial()
  const read = new Set()
  for (let pass = 0; pass < 12; pass++) {
    read.add(open(p, {}, { n: 0, pass }))
    p = restore(JSON.parse(JSON.stringify(p)))
  }
  assert.equal(read.size, 12)
  assert.ok(letters.includes(open(p, {}, { n: 0, pass: 12 })))
})

test('the order is random, and looking at the same boat again shows the same letter', () => {
  const first = random => open(initial(), {}, { n: 1, pass: 0 }, () => random)
  assert.notEqual(first(0), first(0.99))
  const p = initial(), hero = {}, boat = { n: 1, pass: 0 }
  assert.equal(open(p, hero, boat), open(p, hero, boat))
  assert.notEqual(open(p, hero, boat), open(p, hero, { n: 2, pass: 0 }))
})

test('every boat that can be seen can be read from the bank as it passes', async () => {
  document.querySelector = () => ({ style: {} })
  const { session } = await import('../src/game/session.js')
  const { findNear } = await import('../src/game/quest.js')
  const root = new Group(), draw = fieldsScenery(root), hero = { angle: 0 }
  const p = { ...initial(), zone: fields, x: -4, s: 5.4 }
  Object.assign(session, { p, world: { items: points(fields), enemies: [] }, battle: { hero } })
  assert.ok(walkable(fields, p.x, p.s))
  assert.equal(findNear(), undefined)
  const passes = new Set()
  let seen = 0
  for (let t = 0; t < 60; t += 0.1) {
    draw(p.s, 0.1, p.x, false, hero, p)
    const meshes = root.getObjectByName('boats').children.filter(o => o.visible)
    assert.deepEqual(hero.boats.map(o => [o.x, -o.s]), meshes.map(o => [o.position.x, o.position.z]))
    const beside = meshes.some(o => Math.hypot(o.position.x - p.x, -o.position.z - p.s) < 2)
    if (beside) assert.equal(findNear(), 'Look at the paper boat')
    if (session.near?.type === 'boat') { seen++; passes.add(session.near.n + '-' + session.near.pass) }
  }
  // Long enough to stop beside, and each trip downstream is a new boat.
  assert.ok(seen / passes.size > 30, 'about three seconds each')
  assert.ok(passes.size > 3)
  cutSash(p)
  draw(p.s, 0.1, p.x, false, hero, p)
  assert.deepEqual(hero.boats, [])
  assert.equal(findNear(), undefined)
})
