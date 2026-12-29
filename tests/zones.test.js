import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { decor } from '../src/decor.js'
import { itemLooks } from '../src/items.js'
import { skies } from '../src/skies.js'
import { beaten, bossFlag, entrance, points, regions, zones } from '../src/story.js'

const features = ['curb', 'walls', 'banks', 'lanterns', 'tallLanterns', 'columns', 'manyBanners']
const collected = ['lamp', 'chime', 'letter', 'ember']

test('every area uses themes, scenery and goals that exist', () => {
  for (const z of zones) {
    assert.ok(skies[z.sky], z.name + ' sky')
    assert.ok(z.paving ?? skies[z.sky].paving, z.name + ' paving')
    assert.ok(!z.decor || decor[z.decor], z.name + ' decor')
    assert.ok((z.road ?? []).every((f) => features.includes(f)), z.name + ' road')
    if (z.noGate) assert.equal(z.target, z.offRoad ? 'bell' : 'explore')
    else assert.ok(z.boss || [...collected, 'enemy', 'bell'].includes(z.target), z.name + ' needs a target or a boss')
    if (collected.includes(z.target))
      assert.equal(z.points.filter(([type]) => type === z.target).length, 3, z.name + ' ' + z.target)
    if (z.from !== undefined) {
      assert.ok(z.relic && z.effect, z.name + ' reward')
      assert.ok(zones[z.from].points.some(([type, , , n]) => type === 'fork' && zones[n] === z), z.name + ' signpost')
    }
    if (z.region) assert.ok(regions[z.region] && z.stage, z.name + ' region')
  }
})

test('regions open after their boss and save keys keep their names', () => {
  assert.deepEqual(['stag', 'heron', 'king', 'roc'].map(bossFlag), ['4stag', '8heron', '14king', '17roc'])
  assert.deepEqual(Object.keys(regions).map(entrance), [12, 15])
  for (const { after } of Object.values(regions)) {
    assert.ok(!beaten({ flags: {} }, after))
    assert.ok(beaten({ flags: { [bossFlag(after)]: true } }, after))
  }
})

test('every item placed on a road has a look', () => {
  for (const [i, z] of zones.entries())
    for (const { type } of points(i)) assert.ok(itemLooks[type], z.name + ' ' + type)
})
