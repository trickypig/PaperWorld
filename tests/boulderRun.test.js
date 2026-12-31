import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group, Raycaster, Vector3 } from 'three'
import { bell, foot as stairs, post, seat } from '../src/clearings/cuttingFloor/layout.js'
import { floorScenery } from '../src/clearings/cuttingFloor/scenery.js'
import { opening } from '../src/clearings/cuttingFloor/shift.js'
import { floor } from '../src/passages/boulderRun/foot.js'
import { scenery } from '../src/passages/boulderRun/scenery.js'
import { boulderRun } from '../src/passages/boulderRun/area.js'
import { along, bays, bin, broken, danger, gaps, height, inBay, lanes, pitch, roll, source, visit } from '../src/passages/boulderRun/visit.js'
import { tuning } from '../src/tuning.js'

const hp = tuning.knight.hearts
function walk(run, until, ds = 0, dt = 1 / 60) {
  for (let i = 0; i < 15 / dt; i++) {
    if (until()) return
    run.tick(dt, 0, ds)
  }
  assert.fail('Stalled at ' + run.p.s)
}

test('the road descends with level landings and straight accelerating deliveries into the bins', () => {
  assert.ok(height(2.5) === 0 && pitch(2.5) === 0)
  assert.equal(height(boulderRun.length), -18)
  assert.ok(pitch(boulderRun.length) === 0)
  for (let s = 0; s < boulderRun.length; s += 0.5) assert.ok(height(s + 0.5) <= height(s))
  for (const lane of lanes) {
    let last = roll(lane, 0), speed = 0
    assert.equal(last.x, source)
    for (let frame = 1; frame <= 154; frame++) {
      const b = roll(lane, frame / 60)
      assert.equal(b.s, along(lane, b.x))
      assert.ok(b.s > last.s && b.y < last.y)
      const next = (last.x - b.x) * 60
      assert.ok(next >= speed - 1e-8 && next <= 4.81)
      speed = next
      last = b
    }
    assert.ok(Math.abs(last.x - bin) < 0.5 && last.y < height(lane) - 1.5)
  }
})

test('both stop bars hold the knight clear until the demonstrations pass', () => {
  const run = visit()
  for (const m of run.machines.slice(0, 2)) {
    assert.ok(m.blocked)
    walk(run, () => {
      if (m.ball) assert.ok(Math.hypot(run.p.s - m.ball.s, m.ball.x) > 1.58)
      return !m.blocked
    }, 1)
    assert.ok(m.ball.x < -3)
  }
  assert.ok(run.clear && run.debris)
  assert.equal(run.p.hp, hp)
})

test('all bays are outside the sweep, including the far edges', () => {
  for (const at of bays) {
    for (const s of [at - 1, at, at + 1]) {
      assert.ok(inBay(s) && !broken(s))
      for (const lane of lanes) {
        for (let x = -3.6; x <= 3.6; x += 0.1)
          assert.ok(Math.abs(s - along(lane, x)) / Math.hypot(1, 0.23) > 1.58)
      }
    }
  }
})

test('a loaded chute lifts its stop, sends pebbles first and reloads after impact', () => {
  const run = visit(true), m = run.machines.at(-1)
  run.p.s = 53
  for (let cycle = 0; cycle < 2; cycle++) {
    walk(run, () => danger(m) && m.gate > 0)
    assert.equal(m.ball.x, source)
    walk(run, () => run.pebbles.some(b => b.lane === m.lane && Math.abs(b.x) < 0.2))
    assert.ok(m.ball.x > 2)
    walk(run, () => m.dust > 0)
    assert.ok(m.ball.x < -4)
    assert.equal(run.p.hp, hp)
    walk(run, () => !m.dust)
  }
})

test('all four regular chutes cycle while the knight stays at either entrance', () => {
  for (const turned of [false, true]) {
    const run = visit(turned)
    const deliveries = [0, 0, 0, 0]
    for (let i = 0; i < 260; i++) {
      const old = run.machines.slice(2).map(m => m.ball.x)
      run.tick(0.05)
      run.machines.slice(2).forEach((m, j) => {
        if (old[j] > 0 && m.ball.x <= 0) deliveries[j]++
      })
    }
    assert.ok(deliveries.every(n => n >= 2))
    assert.ok(run.machines.slice(0, 2).every(m => m.clock === null && !m.recoil))
  }
})

test('a reloaded stone bangs against the closed gate, rebounds uphill and settles', () => {
  const sounds = [], run = visit(true, sound => sounds.push(sound))
  const m = run.machines.at(-1)
  run.p.s = 53
  const load = () => m.incoming ?? m.ball
  walk(run, () => load().x > source + 3)
  walk(run, () => m.recoil > 0)
  assert.equal(sounds.at(-1), 'hit')
  assert.equal(m.gate, 0)
  assert.ok(Math.abs(load().x - source) < 0.06)
  const y = load().y
  for (let i = 0; i < 16; i++) run.tick(1 / 60)
  assert.ok(load().x > source + 0.35 && load().y > y)
  for (let i = 0; i < 30; i++) run.tick(1 / 60)
  assert.equal(m.ball.x, source)
  assert.equal(m.gate, 0)
  assert.equal(sounds.filter(s => s === 'hit').length, 1)
})

test('delaying an uphill sprint cannot align all four clear crossings', () => {
  for (const x of [-1.25, 0, 1.25]) {
    for (let delay = 0; delay < 4; delay += 0.025) {
      const run = visit(true)
      run.p.x = x
      for (let i = 0; i < Math.round(delay * 40); i++) run.tick(0.025)
      for (let frame = 0; frame < 480 && !run.hit && !run.exit; frame++) {
        if (gaps.some(g => Math.abs(run.p.s - g - 2) < 0.1)) run.jump()
        run.tick(0.025, 0, -1)
        assert.ok(!run.fall)
      }
      assert.ok(run.hit, 'Clear sprint at x=' + x + ', delay=' + delay)
    }
  }
})

test('a hit costs hearts immediately and slides the knight back along the ground before control returns', () => {
  const sounds = [], run = visit(false, s => sounds.push(s))
  walk(run, () => run.hit, 1)
  assert.equal(run.p.hp, hp - 2)
  assert.equal(sounds.at(-1), 'hurt')
  const contact = run.p.s
  run.tick(0.05, 0, 1)
  assert.equal(run.p.s, contact)
  const reset = run.hit.to
  while (run.hit) {
    const before = run.p.s
    run.tick(0.05, 0, 1)
    assert.ok(run.p.s <= before && run.p.s >= reset)
    assert.equal(run.p.x, 0)
    assert.equal(run.p.y, 0)
  }
  assert.equal(run.p.s, reset)
  assert.ok(inBay(run.p.s) && run.safe && !run.fall)
})

test('a missed jump returns to the original entrance facing the route with the rubble cleared', () => {
  for (const turned of [false, true]) {
    for (const gap of gaps) {
      const run = visit(turned)
      const sign = turned ? -1 : 1
      const { s, angle } = run.p
      if (!turned) walk(run, () => run.p.s >= 16, 1)
      run.p.s = gap - sign * 2
      walk(run, () => run.fall, sign)
      walk(run, () => !run.fall)
      assert.equal(run.p.hp, hp - 1)
      assert.equal(run.p.s, s)
      assert.equal(run.p.angle, angle)
      assert.equal(run.turned, turned)
      assert.ok(run.clear)
      assert.ok(run.machines.slice(2).every(m => m.clock !== null))
      walk(run, () => (run.p.s - s) * sign > 5, sign)
    }
  }
})

for (const turned of [false, true]) {
  const sign = turned ? -1 : 1
  const origin = turned ? 'floor' : 'camp'
  test('turn back at the ' + origin + ' entrance', () => {
    const run = visit(turned)
    walk(run, () => run.exit, -sign)
    assert.equal(run.exit, turned ? 'cuttingFloor' : 'oldQuarry')
  })

  test('sprinting from ' + origin + ' with perfect gap jumps cannot tank every delivery', () => {
    for (const dt of [1 / 60, 0.05]) for (const x of [-1.25, 0, 1.25]) {
      const run = visit(turned)
      run.p.x = x
      for (let i = 0; i < 20 / dt && run.p.hp && !run.exit; i++) {
        if (gaps.some(g => Math.abs((g - run.p.s) * sign - 2) < 0.17)) run.jump()
        run.tick(dt, 0, sign)
        assert.ok(!run.fall)
      }
      assert.ok(run.hit && !run.p.hp && !run.exit)
    }
  })

  test('waiting for green at the bays allows a clean crossing from ' + origin, () => {
    for (const dt of [1 / 60, 0.05]) {
      const run = visit(turned)
      const advance = to => walk(run, () => sign * (run.p.s - to) >= 0, sign, dt)
      const obstacles = [...gaps, ...lanes.slice(2)].sort((a, b) => sign * (a - b))
      for (const at of obstacles) {
        if (gaps.includes(at)) {
          advance(at - sign * 2.2)
          run.jump()
          advance(at + sign * 2.3)
        } else {
          advance(at - sign * 3.5)
          const m = run.machines.find(m => m.lane === at)
          walk(run, () => !danger(m), 0, dt)
          advance(at + sign * 2)
        }
      }
      walk(run, () => run.exit, sign, dt)
      assert.equal(run.p.hp, hp)
      assert.equal(run.exit, turned ? 'oldQuarry' : 'cuttingFloor')
    }
  })
}

// The height of the highest visible paper at a spot, or -Infinity over a drop.
function surface(root) {
  root.updateMatrixWorld(true)
  const meshes = []
  root.traverseVisible(o => { if (o.isMesh && o.geometry.attributes.color) meshes.push(o) })
  const ray = new Raycaster(), down = new Vector3(0, -1, 0)
  return (x, s) => {
    ray.set(new Vector3(x, 40, -s), down)
    return ray.intersectObjects(meshes, false)[0]?.point.y ?? -Infinity
  }
}

function road(flags, s = 66, turned = false) {
  const root = new Group(), run = visit(turned)
  run.p.s = s
  scenery(root, flags)(run, false, 0)
  return surface(root)
}

test('the same rails run from the road onto the Cutting Floor', () => {
  const yard = new Group()
  floorScenery(yard)(0, 0, 0, false, { shift: opening(false) }, { x: 0, s: 2.7, flags: {} })
  const level = surface(yard), run = road()
  for (const at of [(x, s) => level(x, s), (x, s) => run(x, s + floor) - height(floor)]) {
    for (const side of [-1, 1]) {
      assert.ok(at(side * 0.48, 1) > 0.1, 'a rail at 0.48')
      assert.ok(at(side, 1) < 0.1, 'no rail at 1')
    }
  }
})

test('solid ground continues through the lower gate and leaves the last refuge, chute and bin alone', () => {
  const at = road(), low = height(boulderRun.length)
  // Start past the last chute's signal and stop short of the Foreman's hammer.
  for (let s = 52; s < 71; s += 0.23) {
    // The lower gate stands over the road.
    if (Math.abs(s - boulderRun.length) < 0.5) continue
    for (const x of [-1.6, -0.8, 0, 0.8, 1.6])
      assert.ok(Math.abs(at(x, s) - low) < 0.2, 'height ' + at(x, s) + ' at ' + [x, s])
  }
  const lane = lanes.at(-1)
  assert.ok(at(bin, along(lane, bin)) < low - 3)
  for (const x of [-3.2, 3.2]) assert.ok(Math.abs(at(x, bays.at(-1)) - low) < 0.2)
})

test('the Foreman is at his post until his shift ends, then sits beside the cleared stairs', () => {
  const working = road(), resting = road({ foremanResting: true }), low = height(boulderRun.length)
  const above = (at, o) => at(o.x, floor + o.s) - low
  const step = { x: bell.x, s: stairs - 0.45 }
  assert.ok(above(working, post) > 4)
  assert.ok(above(resting, seat) > 3 && above(resting, seat) < 4)
  assert.ok(above(working, { x: 3, s: seat.s }) < 0.1)
  assert.ok(above(working, step) > 0.8)
  assert.ok(above(resting, step) < 0.4)
})

test('on the climb the pull chain is out of the way and the floor is dropped once out of sight', () => {
  const low = height(boulderRun.length), chain = [2.2, floor + 6.1]
  assert.ok(road()(...chain) - low > 5)
  assert.ok(Math.abs(road({}, 65, true)(...chain) - low) < 0.1)
  assert.ok(road({}, 40, true)(0, floor + 4) < low - 10)
})
