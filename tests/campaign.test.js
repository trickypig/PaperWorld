import test from 'node:test'
import assert from 'node:assert/strict'
import { canOpenGate, gateProgress, constrainAtGate } from '../src/gate.js'
import {
  zones,
  initial,
  maxHP,
  progress,
  foes,
  points,
  center,
  accessible,
  destination,
  discover,
  mapOrder,
  relics,
  pages,
  count,
  bellOrder,
} from '../src/story.js'

test('Mosswater River sits between the mill and bridge without renumbering saves', () => {
  const river = destination(2)
  assert.equal(zones[river].name, 'Mosswater River')
  assert.equal(destination(river), 3)
  assert.deepEqual(mapOrder.slice(2, 5), [2, river, 3])
  const p = { ...initial(), zone: 2, unlocked: 2 }
  assert.equal(accessible(p, river), false)
  for (const f of foes(2)) p.cleared[f.id] = true
  assert.equal(progress(p)[1], 'Travel to Mosswater River')
  p.zone = river
  discover(p, river)
  assert.ok(accessible(p, river))
  for (let i = 3; i <= 8; i++) assert.ok(!accessible(p, i))
  p.flags.bell = true // Badger Village's bell does not open the river crossing.
  assert.equal(canOpenGate(p), false)
  p.flags[river + 'bell'] = true
  assert.ok(canOpenGate(p))
  assert.equal(progress(p)[1], 'Enter The Long Bridge')
  discover(p, 3)
  assert.equal(p.unlocked, 3)
  assert.ok(accessible(p, 3))
  assert.ok(!accessible(p, 4))
  const older = { ...initial(), unlocked: 5 }
  assert.ok(accessible(older, river))
  discover(older, river)
  assert.equal(older.unlocked, 5)
})

test('every encounter and collectible lies on a playable trail', () => {
  const ids = new Set()
  zones.forEach((zone, i) => {
    for (const obj of [...points(i), ...foes(i)]) {
      // A side road leads off the main one. Its exit is covered by paths.test.js.
      if (obj.path !== 'lanterns')
        assert.ok(Math.abs(obj.x - center(i, obj.s)) < zone.width - 0.5, zone.name + ' ' + obj.type)
      // Signs can stand just past the edge of a clearing.
      assert.ok(obj.type === 'path' ? obj.s > -2 && obj.s < zone.length + 1 : obj.s > 0 && obj.s <= zone.length)
      assert.ok(obj.id, zone.name + ' ' + obj.type + ' needs a save ID')
      assert.ok(!ids.has(obj.id), 'Duplicate save ID ' + obj.id)
      ids.add(obj.id)
    }
    assert.equal(points(i).filter((o) => o.type === 'page').length, i < 9 ? 1 : 0)
    assert.equal(points(i).filter((o) => o.type === 'gate').length, i === 8 || zone.noGate ? 0 : 1)
  })
})
test('Ember Hollow counts each pickup once and opens the arch after all three', () => {
  const p = { ...initial(), zone: 9 }
  const embers = points(p.zone).filter((o) => o.type === 'ember')
  assert.equal(embers.length, 3)
  for (const [n, index] of [2, 0, 1].entries()) {
    assert.equal(progress(p)[2], 'ember')
    const ember = embers[index]
    assert.ok(!p.flags[ember.id])
    p.flags[ember.id] = true
    assert.equal(count(p, 'ember'), n + 1)
  }
  assert.equal(progress(p)[2], 'gate')
})
test('gates wait for the quest and approach, then stay open for the visit', () => {
  const p = { ...initial(), zone: 9, marks: { 9: true }, unlocked: 8 }
  const gate = { ...points(9).find((o) => o.type === 'gate'), open: 0, halfWidth: 3.9 }
  p.x = gate.x
  p.s = gate.s - 4
  assert.equal(gateProgress(gate, p, 2, false), 0)
  assert.equal(gateProgress(gate, p, 2, true), 0)
  function approach(x) {
    const actor = { x, s: gate.s }
    constrainAtGate(gate, actor, gate.s - 2)
    return actor.s
  }
  assert.ok(approach(p.x) < gate.s)
  for (const o of points(9).filter((o) => o.type === 'ember')) p.flags[o.id] = true
  p.s = gate.s - 20
  assert.equal(gateProgress(gate, p, 1, false), 0)
  p.s = gate.s - 8
  assert.equal(gateProgress(gate, p, 0.03, true), 1)
  gate.open = gateProgress(gate, p, 0.5, false)
  assert.ok(gate.open > 0 && gate.open < 1)
  assert.ok(approach(p.x) < gate.s)
  gate.open = gateProgress(gate, p, 0.6, false)
  assert.equal(gate.open, 1)
  assert.equal(approach(p.x), gate.s)
  assert.ok(approach(p.x + gate.halfWidth) < gate.s)
  p.s = 0
  assert.equal(gateProgress(gate, p, 0.1, false), 1)
})
test('unlocked roads stay passable when the journal points home or to optional pages', () => {
  const p = { ...initial(), unlocked: 8, flags: { '8heron': true } }
  for (const finished of [false, true]) {
    p.finished = finished
    for (p.zone = 1; p.zone < 8; p.zone++) assert.ok(canOpenGate(p))
    assert.equal(canOpenGate(p), false)
  }
})
test('the nine main regions lead back to Bram and end with the page quest', () => {
  const p = initial()
  assert.equal(progress(p)[2], 'bram')
  p.flags.bram = true
  assert.equal(progress(p)[2], 'path')
  assert.equal(points(0).find(o => o.type === 'path').to, 20)
  for (let i = 0; i <= 8; i++) {
    p.zone = i
    assert.equal(canOpenGate(p), false)
    if (i) assert.notEqual(progress(p)[2], 'gate')
    p.flags[i + 'page'] = true
    const goal = progress(p)[2]
    if (['lamp', 'letter', 'chime'].includes(goal)) {
      for (let j = 0; j < 3; j++) {
        assert.equal(progress(p)[2], goal)
        p.flags[i + goal + j] = true
      }
    }
    for (const f of foes(i)) p.cleared[f.id] = true
    if (zones[i].boss) p.flags[i + zones[i].boss] = true
    assert.equal(progress(p)[2], i === 8 ? 'bram' : i === 0 ? 'path' : 'gate', zones[i].name)
    assert.equal(canOpenGate(p), i !== 8 && i !== 0)
  }
  p.finished = true
  assert.equal(pages(p), 9)
  assert.equal(progress(p)[0], 'Keeper of Dawn')
})
test('discovering a side trail cannot skip main regions', () => {
  const p = initial()
  for (let i = 9; i < zones.length; i++) {
    const z = zones[i]
    if (z.from === undefined) continue
    p.zone = i
    assert.equal(accessible(p, i), false)
    assert.ok(points(z.from).some((o) => o.type === 'fork' && o.n === i))
    p.marks[i] = true
    assert.ok(accessible(p, i))
    assert.equal(accessible(p, 8), false)
    const t = progress(p)[2]
    assert.equal(canOpenGate(p), false)
    assert.notEqual(t, 'gate')
    if (t === 'enemy') for (const f of foes(i)) p.cleared[f.id] = true
    else for (let j = 0; j < 3; j++) p.flags[i + t + j] = true
    assert.equal(progress(p)[2], 'gate')
    p.flags[z.relic] = true
    assert.ok(canOpenGate(p))
    assert.match(progress(p)[1], /Return/)
  }
  assert.equal(relics(p).length, 3)
})
test('bells have distinct solutions on the bridge and on the rise', () => {
  for (const i of [3, 10]) {
    const bells = points(i).filter((o) => o.type === 'chime')
    assert.deepEqual(
      [0, 1, 2].map((step) => bells.find((o) => o.n === bellOrder(i, step)).n),
      i === 3 ? [1, 2, 3] : [3, 2, 1],
    )
  }
})
test('upgrades add hearts and survive save roundtrips', () => {
  const p = initial()
  assert.equal(maxHP(p), 5)
  p.hearts = 2
  const saved = JSON.parse(JSON.stringify(p))
  assert.equal(maxHP(saved), 7)
})

test('The Sleeping Sentinel sits between the bridge and the vale, and older saves keep their place', () => {
  const guardian = destination(3)
  assert.equal(zones[guardian].name, 'The Sleeping Sentinel')
  assert.equal(destination(guardian), 4)
  const p = { ...initial(), zone: guardian, unlocked: 3 }
  assert.ok(!accessible(p, guardian))
  discover(p, guardian)
  assert.ok(accessible(p, guardian) && !accessible(p, 4))
  assert.equal(canOpenGate(p), false)
  p.flags[guardian + 'bell'] = true
  assert.ok(canOpenGate(p))
  assert.equal(progress(p)[1], 'Enter Sentinel Vale')
  const older = { ...initial(), unlocked: 4 }
  assert.ok(accessible(older, guardian) && accessible(older, 4))
  discover(older, guardian)
  assert.equal(older.unlocked, 4)
})
