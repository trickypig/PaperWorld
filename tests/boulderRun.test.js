import test from 'node:test'
import assert from 'node:assert/strict'
import { bays, broken, crossing, gaps, height, pitch, inBay, runs, visit } from '../src/passages/boulderRun/visit.js'
import { tuning } from '../src/tuning.js'

test('the rails drop all the way through both deliveries and level out at each entrance', () => {
  assert.ok(height(2.5) === 0)
  assert.equal(height(53.5), -18)
  assert.ok(pitch(2.5) === 0)
  assert.ok(pitch(53.5) === 0)
  for (let s = 0; s < 56; s += 0.5) assert.ok(height(s + 0.5) <= height(s))
  for (const { from, to } of runs) assert.ok(height(from) > height(to))
})

function walk(run, until, dx = 0, ds = 0, dt = 1 / 60) {
  for (let i = 0; i < 10 / dt; i++) {
    if (until()) return
    run.tick(dt, dx, ds)
  }
  assert.fail('Stalled at ' + run.p.s)
}

test('sprinting cannot overtake the demonstration or bypass the rubble', () => {
  const sounds = [], run = visit(false, sound => sounds.push(sound))
  let first = false
  walk(run, () => {
    for (const ball of run.stones) {
      if (ball.s === crossing) first = true
      assert.ok(Math.hypot(run.p.s - ball.s, Math.max(0, Math.abs(ball.x) - 1.25)) > 1.55)
    }
    return run.clear
  }, 0, 1)
  assert.ok(first && run.debris && Math.abs(run.stones[0].x) < 1.3)
  assert.deepEqual(sounds, ['rumble', 'rumble', 'crash'])
  assert.equal(run.p.hp, tuning.knight.hearts)
})

test('each turquoise refuge is clear of gaps and rolling stones through repeated deliveries', () => {
  for (const at of bays) {
    for (const s of [at - 1, at, at + 1]) {
      assert.ok(inBay(s) && !broken(s))
      const run = visit(true)
      run.p.s = s
      for (let frame = 0; frame < 600; frame++) {
        run.tick(1 / 60, 1)
        for (const b of run.stones) {
          for (const side of [-1, 1])
            assert.ok(Math.hypot(s - b.s, side * 2.4 - b.x) > 1.55)
        }
      }
      assert.equal(run.p.hp, tuning.knight.hearts)
      assert.equal(run.p.x, 3.6)
    }
  }
})

test('a boulder hit costs a heart and returns the knight to shelter', () => {
  const run = visit(true)
  walk(run, () => run.p.s < 47, 0, -1)
  assert.ok(run.warnings.length)
  walk(run, () => run.safe)
  assert.equal(run.p.hp, tuning.knight.hearts - 1)
  assert.ok(inBay(run.p.s))
})

test('harmless pebbles roll downhill before every delivery, including repeats', () => {
  for (const lane of runs) {
    const run = visit(true)
    run.p.s = lane.from + 2
    for (let cycle = 0; cycle < 2; cycle++) {
      walk(run, () => run.pebbles.length === 6)
      const first = run.pebbles[0].s
      run.tick(0.05)
      assert.ok(run.pebbles[0].s > first)
      assert.equal(run.stones.length, 0)
      walk(run, () => run.stones.length)
      assert.equal(run.p.hp, tuning.knight.hearts)
      assert.ok(run.pebbles.every(p => p.s > run.stones[0].s))
      run.p.s = lane.from - 2
      walk(run, () => !run.stones.length)
    }
  }
})

test('falling at either gap resets to the top with cleared rails, even on the uphill trip', () => {
  for (const turned of [false, true]) {
    for (const gap of gaps) {
      const run = visit(turned)
      walk(run, () => run.p.s >= 16, 0, 1)
      run.p.s = gap - 2
      run.tick(0.05, 1)
      walk(run, () => run.fall, 0, 1)
      walk(run, () => !run.fall)
      assert.equal(run.p.hp, tuning.knight.hearts - 1)
      assert.equal(run.p.s, visit().p.s)
      assert.equal(run.p.x, 0)
      assert.ok(!run.turned && run.clear && !run.stones.length && !run.pebbles.length)
      walk(run, () => run.p.s > 15, 0, 1)
      assert.equal(run.stones.length, 0)
    }
  }
})

for (const turned of [false, true]) {
  const sign = turned ? -1 : 1
  test('turn back at the ' + (turned ? 'floor' : 'camp') + ' entrance', () => {
    const run = visit(turned)
    walk(run, () => run.exit, 0, -sign)
    assert.equal(run.exit, turned ? 'cuttingFloor' : 'oldQuarry')
  })

  test('cross without damage from ' + (turned ? 'floor' : 'camp'), () => {
    for (const dt of [1 / 60, 0.05]) {
      const run = visit(turned)
      const advance = to => walk(run, () => sign * (run.p.s - to) >= 0, 0, sign, dt)
      const jump = at => {
        advance(at - sign * 2.2)
        run.jump()
        advance(at + sign * 2.3)
      }
      for (const lane of turned ? [...runs].reverse() : runs) {
        advance(turned ? lane.to + 2.5 : lane.from - 3)
        walk(run, () => run.stones.length, 0, 0, dt)
        walk(run, () => !run.stones.length, 0, 0, dt)
        if (lane === runs[1]) jump(43)
        if (lane === (turned ? runs[1] : runs[0])) jump(33)
      }
      walk(run, () => run.exit, 0, sign, dt)
      assert.equal(run.p.hp, tuning.knight.hearts)
      assert.equal(run.exit, turned ? 'oldQuarry' : 'cuttingFloor')
    }
  })
}
