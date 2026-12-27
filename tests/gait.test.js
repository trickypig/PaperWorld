import test from 'node:test'
import assert from 'node:assert/strict'
import { stride, pawStep, pawSwipe, legAngles, boneLength, jog, footfalls } from '../src/gait.js'

test('planted paws hold their ground while the other diagonal swings', () => {
  for (let frame = 0; frame < 30; frame++) {
    const phase = frame / 60
    const stance = pawStep(phase)
    assert.equal(stance.lift, 0)
    assert.ok(Math.abs(phase * stride + stance.reach - stride / 4) < 1e-8)
    if (phase > 0) assert.ok(pawStep(phase + 0.5).lift > 0)
  }
})

test('the two leg joints reach the paw throughout the stride', () => {
  for (const front of [true, false]) {
    for (let frame = 0; frame < 60; frame++) {
      const step = pawStep(frame / 60)
      const drop = 0.49 - step.lift
      const reach = (front ? 0.1 : -0.1) + step.reach
      const { shoulder, knee } = legAngles(drop, reach, front)
      const end = shoulder + knee
      assert.ok(Math.abs(boneLength * (Math.cos(shoulder) + Math.cos(end)) - drop) < 1e-8)
      assert.ok(Math.abs(-boneLength * (Math.sin(shoulder) + Math.sin(end)) - reach) < 1e-8)
    }
  }
})

test('a swipe lifts outside, crosses the target at impact and returns to the ground', () => {
  const raised = pawSwipe(-0.24)
  const strike = pawSwipe(0)
  assert.equal(pawSwipe(-0.631).amount, 0)
  assert.equal(raised.amount, 1)
  assert.ok(raised.yaw > 0 && raised.lift > strike.lift)
  assert.ok(strike.yaw < 0 && strike.radius > raised.radius)
  assert.equal(strike.trail, 1)
  assert.equal(pawSwipe(0.34).amount, 0)
  assert.equal(pawSwipe(0.34).trail, 0)
  for (let frame = -40; frame <= 21; frame++) {
    const { amount, radius, lift } = pawSwipe(frame / 60)
    const reach = 0.1 * (1 - amount) + radius * amount
    assert.ok(Math.hypot(0.49 - lift * amount, reach) <= 2 * boneLength)
  }
})

test('the knight lifts and bends a leg only while it swings forward', () => {
  for (let frame = 0; frame < 60; frame++) {
    const pace = (frame / 60) * Math.PI * 2
    const forward = jog(pace + 1e-4).hip < jog(pace).hip
    const { lift, knee } = jog(pace)
    assert.ok(lift >= 0 && knee >= 0)
    if (!forward) assert.ok(lift < 1e-6)
  }
  assert.ok(jog(Math.PI).knee > jog(0).knee + 0.5)
})

test('each arm swings against the leg on its own side and folds as it comes forward', () => {
  const back = jog(Math.PI / 2)
  const front = jog(-Math.PI / 2)
  // Negative angles point forward for hips, shoulders and elbows.
  assert.ok(back.hip > 0 && back.shoulder < 0)
  assert.ok(front.hip < 0 && front.shoulder > 0)
  assert.ok(back.elbow < front.elbow && front.elbow <= 0)
})

test('a footstep lands once per leg at the front of its swing', () => {
  assert.equal(footfalls(Math.PI * 2) - footfalls(0), 2)
  assert.equal(footfalls(Math.PI / 2 + 0.01) - footfalls(Math.PI / 2 - 0.01), 1)
  assert.equal(footfalls((Math.PI * 3) / 2 + 0.01) - footfalls((Math.PI * 3) / 2 - 0.01), 1)
})
