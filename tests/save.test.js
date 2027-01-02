import test from 'node:test'
import assert from 'node:assert/strict'
import { restore } from '../src/game/save.js'
import { initial, zones } from '../src/story.js'

test('the first western build keeps its discoveries, checkpoints and collected items', () => {
  const save = {
    ...initial(), zone: 30, x: 6, s: 12, entrance: 'flourRoad',
    marks: { 29: true, 30: true }, paths: { westBridge: true, flourRoad: true },
    flags: { '29chest': true, '30coin2': true, 'flourRoadcoin1-0': true },
    cleared: { 'flourRoad-0': true },
  }
  const yard = restore(structuredClone(save))
  assert.deepEqual([yard.zone, yard.x, yard.s], [28, 6, 12])
  assert.deepEqual(yard.marks, { 27: true, 28: true })
  assert.deepEqual(yard.flags, { '27chest': true, '28coin2': true, 'flourRoadcoin1-0': true })
  assert.deepEqual(yard.cleared, save.cleared)
  assert.deepEqual(restore(structuredClone(yard)), yard)
  for (const origin of [29, 30]) {
    const road = restore({ ...structuredClone(save), zone: 31, origin })
    assert.equal(road.zone, origin - 2)
    assert.equal(road.entrance, 'flourRoad')
  }
})

test('old passage numbers alone never discover a clearing or move the smith’s letter', () => {
  for (const [zone, origin, entrance] of [[26, 0, 'market'], [27, 20, 'hillRoad'], [28, 21, 'riverRoad'],
    [29, 25, 'riverRoad'], [30, 26, 'postRoad']]) {
    const restored = restore({
      ...initial(), zone, origin, entrance, marks: { 26: true },
      flags: { postbox: true, smithFold: true, '26coin0': true },
    })
    assert.equal(restored.zone, origin)
    assert.deepEqual(restored.marks, { 26: true, ...(origin ? { [origin]: true } : {}) })
    assert.deepEqual(restored.flags, { postbox: true, smithFold: true, '26coin0': true })
  }
})

test('saves that cannot be played are rejected', () => {
  const broken = [null, 5, {}, { zone: zones.length }, { hp: 0 }, { hp: undefined }, { flags: null }, { x: null }, { s: NaN }]
  for (const change of broken)
    assert.equal(restore(change && typeof change === 'object' && Object.keys(change).length ? { ...initial(), ...change } : change), null)
})

test('a current save loads unchanged', () => {
  const save = { ...initial(), zone: 4, s: 20, coins: 31, difficulty: 'hard', flags: { bram: true } }
  assert.deepEqual(restore(structuredClone(save)), save)
})

test('older saves gain missing fields, keep their balance and keep their first ember', () => {
  const save = { zone: 9, x: 0, s: 5, hp: 3, xp: 40, flags: { '9ember': true, bell: true } }
  assert.deepEqual(restore(save), {
    ...initial(), zone: 9, s: 5, hp: 3, xp: 40, difficulty: 'easy', flags: { '9ember0': true, bell: true },
  })
})

test('saves from when levels added hearts keep their upgrades and lose only the extra hearts', () => {
  const save = { ...initial(), xp: 2500, hp: 10, hearts: 3, damage: 5 }
  assert.deepEqual(restore(structuredClone(save)), { ...save, hp: 8 })
  assert.equal(restore({ ...save, hp: 6 }).hp, 6)
})

test('side-on practice links take a difficulty too, and never save', async t => {
  t.after(() => { delete globalThis.location; delete globalThis.localStorage })
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { setItem: () => assert.fail('saved') } })
  for (const [query, zone, difficulty] of [
    ['practice=slateSteps&difficulty=hard', 53, 'hard'], ['practice=slateSteps', 53, 'normal'], ['practice=highCrane', 45, 'normal'],
  ]) {
    globalThis.location = { search: '?' + query }
    const { load, store, sidePractice } = await import('../src/game/save.js?' + query)
    const p = load()
    assert.deepEqual([p.zone, p.difficulty], [zone, difficulty])
    assert.ok(sidePractice && store(p))
  }
})

test('the shrine and both Frostpeak routes can be practiced without accessing campaign storage', async t => {
  t.after(() => { delete globalThis.location; delete globalThis.localStorage })
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: () => assert.fail('loaded campaign'), setItem: () => assert.fail('saved practice'),
  } })
  for (const [mode, id, origin] of [
    ['foxShrine', 54, null], ['shrineTrail', 55, 45], ['fireflyPath', 56, 54],
    ['mapleAscent', 66, 54], ['snowbellHollow', 67, null], ['snowbellPass', 68, 67],
    ['longBough', 69, null], ['hushwood', 70, 69], ['rimefall', 71, null], ['frostpeak', 72, null],
    ['whiteRoad', 73, 72], ['highlandVillage', 74, null], ['hangingGlacier', 75, null],
  ]) {
    globalThis.location = { search: '?practice=' + mode }
    const { load, store, shrinePractice } = await import('../src/game/save.js?' + mode)
    const p = load()
    assert.deepEqual([p.zone, p.origin], [id, origin])
    assert.ok(shrinePractice && store(p))
  }
})

test('quarry practice links open their own level at a chosen difficulty and never save', async t => {
  t.after(() => { delete globalThis.location; delete globalThis.localStorage })
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { setItem: () => assert.fail('saved') } })
  for (const [query, zone, entrance, difficulty] of [
    ['practice=hogbackLedge&difficulty=hard', 52, 'ridgeClimb', 'hard'], ['practice=hogbackLedge', 52, 'ridgeClimb', 'normal'],
    ['practice=starPit&difficulty=easy', 50, 'pitDescent', 'easy'], ['practice=oldQuarry', 42, 'marketClimb', 'normal'],
    ['practice=cuttingFloor&difficulty=hard', 44, 'boulderRun', 'hard'],
  ]) {
    globalThis.location = { search: '?' + query }
    const { load, store, quarryPractice } = await import('../src/game/save.js?' + query)
    const p = load()
    assert.deepEqual([p.zone, p.entrance, p.difficulty], [zone, entrance, difficulty])
    assert.ok(quarryPractice && store(p))
  }
})
