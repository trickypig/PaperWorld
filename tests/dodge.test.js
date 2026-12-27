import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Scene } from 'three'
import { startBattle } from '../src/battle.js'
import { dodgeMove, dodgePose, dodgeTime } from '../src/dodge.js'
import { initial } from '../src/story.js'

// Paper textures are painted on a canvas at import. The pose checks only need the geometry.
const paint = new Proxy({}, {
  get: (_, key) =>
    key === 'createImageData' || key === 'getImageData'
      ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })
      : () => paint,
  set: () => true,
})
globalThis.document = { createElement: () => ({ getContext: () => paint }) }
const { knight } = await import('../src/actors.js')

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} is not close to ${b}`)
const turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))

function setup() {
  const p = { ...initial(), zone: 1, x: 0, s: 12 }
  const battle = startBattle(p, { enemies: [], items: [], spark() {}, hurt() {} })
  const advance = (frames, x = 0, s = 0, held = false) => {
    for (let i = 0; i < frames; i++) battle.tick(1 / 60, x, s, held)
  }
  return { p, battle, hero: battle.hero, advance }
}

test('the pressed direction picks the dodge', () => {
  assert.equal(dodgeMove(0, 1), 'roll')
  assert.equal(dodgeMove(0, -1), 'hop')
  assert.equal(dodgeMove(1, 0), 'side')
  assert.equal(dodgeMove(-1, 0), 'side')
  assert.equal(dodgeMove(0.7, 0.7), 'roll')
  assert.equal(dodgeMove(-0.7, -0.7), 'hop')
  // A thumb on the touch stick is rarely perfectly level.
  assert.equal(dodgeMove(0.95, -0.2), 'side')
})

test('hops and sidesteps face up the road even after walking the other way', () => {
  for (const [x, s] of [[0, -1], [1, 0], [-1, 0]]) {
    const { p, battle, hero, advance } = setup()
    advance(12, x, s)
    assert.ok(turn(hero.angle, Math.PI) > 1)
    const from = { x: p.x, s: p.s }
    battle.dodge(x, s)
    advance(14, x, s)
    assert.ok(turn(hero.angle, Math.PI) < 0.01)
    assert.equal(Math.sign(p.x - from.x), x)
    assert.equal(Math.sign(p.s - from.s), s)
  }
})

test('every dodge travels the original distance', () => {
  for (const [x, s] of [[0, 1], [0, -1], [0.6, 0.8]]) {
    const { p, battle, hero, advance } = setup()
    const from = { x: p.x, s: p.s }
    battle.dodge(x, s)
    advance(40)
    near(Math.hypot(p.x - from.x, p.s - from.s), 14 * 0.248)
    assert.equal(hero.dodge, 0)
  }
})

test('a dodge without a direction rolls the way the knight faces', () => {
  const { p, battle, hero, advance } = setup()
  hero.angle = 0
  battle.dodge(0, 0)
  advance(40)
  assert.equal(hero.move, 'roll')
  assert.ok(p.s < 12)
  near(hero.angle, 0)
})

test('walking or striking cuts the landing short without delaying control', () => {
  const landing = (x, held) => {
    const { p, battle, hero, advance } = setup()
    battle.dodge(0, 1)
    advance(15)
    const from = p.x
    advance(1, x, 0, held)
    if (x) assert.ok(p.x > from)
    if (held) assert.ok(hero.attack >= 0 && hero.dodge > 0)
    let frames = 1
    while (hero.dodge) {
      advance(1, x, 0, held)
      frames++
    }
    return frames
  }
  const still = landing(0, false)
  assert.ok(landing(1, false) < still / 2)
  assert.ok(landing(0, true) < still / 2)
})

test('poses start and end at rest, and reduced motion never flips or jumps', () => {
  for (const move of ['roll', 'hop', 'side']) {
    assert.equal(dodgePose(move, 1, 0).weight, 0)
    near(dodgePose(move, 1, 1).weight, 0)
    for (let q = 0; q <= 1; q += 0.05) {
      const calm = dodgePose(move, 1, q, true)
      assert.equal(calm.spin, 0)
      assert.equal(calm.lift, 0)
    }
  }
  near(dodgePose('roll', 0, 1).spin, Math.PI * 2)
  assert.equal(dodgePose('side', 1, 0.3).lean, -dodgePose('side', -1, 0.3).lean)
})

test('the knight stays above the ground throughout every dodge', () => {
  const hero = knight(new Scene())
  hero.equip(1)
  const tumble = hero.pivot.children[0]
  const [body, ...legs] = tumble.children
  const solid = [body.children[0], ...body.children.filter((o) => o.isMesh), ...legs]
  for (const move of ['roll', 'hop', 'side'])
    for (let q = 0.02; q < 1; q += 0.02) {
      hero.animate(q * dodgeTime, 0, 0, 0, q, move, 1)
      hero.root.updateMatrixWorld(true)
      const box = new Box3()
      for (const part of solid) box.expandByObject(part, true)
      assert.ok(box.min.y > -0.08, `${move} sinks to ${box.min.y} at ${q}`)
      assert.ok(box.min.y < 0.6, `${move} floats at ${box.min.y} at ${q}`)
    }
})
