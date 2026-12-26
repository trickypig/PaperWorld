import test from 'node:test'
import assert from 'node:assert/strict'
import {
  zones,
  initial,
  level,
  power,
  maxHP,
  progress,
  foes,
  points,
  center,
  accessible,
  relics,
  pages,
  count,
  bellOrder,
} from '../src/story.js'

test('every encounter and collectible lies on a playable trail', () => {
  const ids = new Set()
  zones.forEach((zone, i) => {
    for (const obj of [...points(i), ...foes(i)]) {
      assert.ok(Math.abs(obj.x - center(i, obj.s)) < zone.width - 0.5, zone.name + ' ' + obj.type)
      assert.ok(obj.s > 0 && obj.s <= zone.length)
      assert.ok(obj.id, zone.name + ' ' + obj.type + ' needs a save ID')
      assert.ok(!ids.has(obj.id), 'Duplicate save ID ' + obj.id)
      ids.add(obj.id)
    }
    assert.equal(points(i).filter((o) => o.type === 'page').length, i < 9 ? 1 : 0)
    assert.equal(points(i).filter((o) => o.type === 'gate').length, i === 8 ? 0 : 1)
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
test('the nine main regions lead back to Bram and end with the page quest', () => {
  const p = initial()
  assert.equal(progress(p)[2], 'bram')
  p.flags.bram = true
  assert.equal(progress(p)[2], 'bell')
  p.flags.bell = true
  for (let i = 0; i <= 8; i++) {
    p.zone = i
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
    assert.equal(progress(p)[2], i === 8 ? 'bram' : 'gate', zones[i].name)
  }
  p.finished = true
  assert.equal(pages(p), 9)
  assert.equal(progress(p)[0], 'Keeper of Dawn')
})
test('discovering a side trail cannot skip main regions', () => {
  const p = initial()
  for (let i = 9; i < zones.length; i++) {
    const z = zones[i]
    p.zone = i
    assert.equal(accessible(p, i), false)
    assert.ok(points(z.from).some((o) => o.type === 'fork' && o.n === i))
    p.marks[i] = true
    assert.ok(accessible(p, i))
    assert.equal(accessible(p, 8), false)
    const t = progress(p)[2]
    assert.notEqual(t, 'gate')
    if (t === 'enemy') for (const f of foes(i)) p.cleared[f.id] = true
    else for (let j = 0; j < 3; j++) p.flags[i + t + j] = true
    assert.equal(progress(p)[2], 'gate')
    p.flags[z.relic] = true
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
test('upgrades stack with experience and survive save roundtrips', () => {
  const p = initial()
  assert.equal(maxHP(p), 5)
  assert.equal(power(p), 1)
  p.xp = 450
  p.damage = 3
  p.hearts = 2
  const saved = JSON.parse(JSON.stringify(p))
  assert.equal(level(saved), 4)
  assert.equal(maxHP(saved), 8)
  assert.equal(power(saved), 5)
})
