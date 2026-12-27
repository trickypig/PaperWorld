import test from 'node:test'
import assert from 'node:assert/strict'
import { Object3D } from 'three'
import { startBattle } from '../src/battle.js'
import { heronStride, heronStrike, legAngles, pawStep } from '../src/gait.js'
import { initial, foes } from '../src/story.js'
import { tuning } from '../src/tuning.js'

test('the heron plants one foot while the other clears the floor', () => {
  const length = 0.92
  for (let frame = 0; frame < 60; frame++) {
    const phase = frame / 60
    const { lift, reach } = pawStep(phase, heronStride, 0.38)
    if (phase < 0.5) {
      assert.equal(lift, 0)
      assert.ok(Math.abs(reach + phase * heronStride - heronStride / 4) < 1e-8)
    } else if (phase > 0.5) assert.ok(lift > 0)
    const drop = 1.62 - lift
    const { shoulder, knee } = legAngles(drop, reach, true, length)
    assert.ok(knee < 0)
    assert.ok(Math.abs(length * (Math.cos(shoulder) + Math.cos(shoulder + knee)) - drop) < 1e-8)
    assert.ok(Math.abs(-length * (Math.sin(shoulder) + Math.sin(shoulder + knee)) - reach) < 1e-8)
  }
})

test('the heron coils, strikes with its volley and recovers before its next attack', () => {
  for (const [hp, distance, count] of [[88, 2.5, 8], [40, 4, 12]]) {
    const heron = {
      ...foes(8).find((f) => f.type === 'heron'),
      boss: true, hp, max: 88, range: 3.42, walked: 0, wind: 0, cd: 0, stun: 0, flash: 0,
    }
    const p = { ...initial(), zone: 8, s: heron.s - 2.5 }
    let shots = 0
    const battle = startBattle(p, {
      enemies: [heron], items: [], hurt() {}, spark() {},
      shot() {
        shots++
        return new Object3D()
      },
    })
    const tick = () => battle.tick(1 / 60, 0, 0, false)
    tick()
    assert.equal(heron.wind, tuning.enemies.heron.windup)
    assert.deepEqual(heronStrike(-heron.wind), { coil: 0, lunge: 0 })
    for (let i = 0; i < 41; i++) tick()
    assert.deepEqual(heronStrike(-heron.wind), { coil: 1, lunge: 0 })
    assert.equal(shots, 0)
    assert.equal(p.hp, 5)
    p.s = heron.s - distance
    for (let i = 0; i < 16 && heron.wind > 0; i++) tick()
    assert.equal(heron.swipeAge, 0)
    assert.deepEqual(heronStrike(heron.swipeAge), { coil: 0, lunge: 1 })
    assert.equal(heron.strikeReach, Math.min(distance, heron.range))
    assert.equal(shots, count)
    assert.equal(p.hp, distance < heron.range ? 3 : 5)
    for (let i = 0; i < 35; i++) tick()
    assert.ok(heron.cd > 0)
    assert.deepEqual(heronStrike(heron.swipeAge), { coil: 0, lunge: 0 })
  }
})
