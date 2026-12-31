import test from 'node:test'
import assert from 'node:assert/strict'
import { ahead, course, radius, stream } from '../src/side/boulders.js'
import { startRun } from '../src/side/run.js'
import { tuning } from '../src/tuning.js'

const dt = 1 / 120
// Rolls left from 30 to 20, bounces to 12 and rolls on to a pit past 0.
const points = [[30, 0], [20, 0, 0], [12, 0, 2.6], [0, 0, 0], [-2.2, -8, 'drop']]
const plain = {
  bell: { x: 60, y: 0 }, end: 60, twoWay: true, bottom: -20, coins: [],
  ledges: [{ x: -10, y: 0, width: 12 }, { x: 30, y: 0, width: 60 }],
}
const level = (extra = {}) => ({ ...plain, boulders: stream(points, { speed: 5, every: 9, damage: 1, ...extra }) })
const stand = (run, x) => Object.assign(run.player, { x, y: 0, vy: 0, floor: run.level.ledges.find(l => Math.abs(x - l.x) <= l.width / 2) })
const wait = (run, seconds, dir = 0) => { for (let i = 0; i < Math.round(seconds / dt); i++) run.step(dt, dir, false, false) }
// Step until a boulder is this far from the knight, on the way toward them.
function until(run, gap) {
  const near = () => run.boulders.some(b => b.out && b.x > run.player.x && b.x - run.player.x < gap)
  for (let i = 0; i < 20 / dt && !near(); i++) run.step(dt, 0, false, false)
  assert.ok(near(), 'a boulder comes')
}

test('a boulder follows the same course every time, and bounces as high at any speed', () => {
  const slow = course(points, 4), fast = course(points, 8)
  assert.deepEqual(slow.scuffs, fast.scuffs)
  assert.deepEqual(slow.scuffs, [[20, 0], [12, 0]])
  const top = c => Math.max(...Array.from({ length: 2000 }, (_, i) => c.at(i / 2000 * c.time)[1]))
  assert.ok(Math.abs(top(slow) - top(fast)) < 0.01)
  assert.ok(Math.abs(top(slow) - 2.6 - radius) < 0.01)
  assert.equal(slow.at(-0.01), null)
  assert.equal(slow.at(slow.time + 0.01), null)
  // It never jumps from one spot to another.
  for (let t = dt; t < slow.time; t += dt) {
    const a = slow.at(t - dt), b = slow.at(t)
    assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.25, 'at ' + t)
  }
  const [boulder] = stream(points, { speed: 5, every: 9, damage: 1 })
  for (const t of [0.5, 2, 4.4]) assert.deepEqual(boulder.path(t), boulder.path(t + 9))
})

test('boulders keep their distance, and each finishes before it is sent again', () => {
  const quick = stream(points, { speed: 5, every: 2.5, damage: 1 }), { time } = course(points, 5)
  assert.ok(quick.length >= Math.ceil(time / 2.5))
  const starts = []
  for (const b of quick) {
    let was = b.path(0), first = !was
    for (let t = dt; t < 2.5 * quick.length; t += dt) {
      const now = b.path(t)
      if (now && !was) { starts.push(t); assert.ok(Math.abs(now[0] - 30) < 0.1) }
      if (now && was) assert.ok(Math.abs(now[0] - was[0]) < 0.2)
      was = now
      first = false
    }
    assert.ok(!first)
  }
  starts.sort((a, b) => a - b)
  for (let i = 1; i < starts.length; i++) assert.ok(Math.abs(starts[i] - starts[i - 1] - 2.5) < 0.05)
})

test('pebbles pass every spot a full second before the boulder', () => {
  const run = startRun(level()), seen = []
  assert.equal(ahead, 1)
  for (let t = 0; t < 20; t += dt) {
    run.step(dt, 0, false, false)
    run.player.safe = 1
    const [b] = run.boulders
    seen.push(b.pebbles && [...b.pebbles])
    const then = seen[seen.length - 1 - 120]
    if (b.out && seen.length > 120) assert.ok(then && Math.hypot(then[0] - b.x, then[1] - b.y) < 0.01)
  }
})

test('a rolling boulder costs its damage once, knocks the knight 2.5 m downhill and leaves them safe', () => {
  for (const damage of [1, 2]) {
    const hits = [], run = startRun(level({ damage }), { hurt: n => hits.push(n) }), p = run.player
    stand(run, 6)
    for (let i = 0; i < 9 / dt && !hits.length; i++) run.step(dt, 0, false, false)
    assert.deepEqual(hits, [damage])
    assert.ok(p.safe > 1)
    wait(run, 0.6)
    assert.ok(p.x > 6 - 2.7 && p.x < 6 - 2.3, 'knocked to ' + p.x)
    wait(run, 2)
    assert.deepEqual(hits, [damage])
  }
})

test('the boots shorten the knock by 35%', () => {
  const run = startRun(level(), { boots: true }), p = run.player
  stand(run, 6)
  until(run, 0.7)
  wait(run, 0.6)
  assert.ok(Math.abs(6 - p.x - 2.5 * 0.65) < 0.2, 'knocked to ' + p.x)
})

test('a knight can jump a rolling boulder, stand under a bounce, or roll through', () => {
  const hits = []
  const start = x => {
    const run = startRun(level(), { hurt: n => hits.push(n) })
    stand(run, x)
    return run
  }
  let run = start(6)
  until(run, 2.4)
  run.jump()
  for (let i = 0; i < 1 / dt; i++) run.step(dt, 0, true, false)
  assert.ok(run.boulders.every(b => !b.out || b.x < 6))
  run = start(16)
  until(run, 3)
  wait(run, 2)
  run = start(6)
  until(run, 1.6)
  run.dodge(1)
  wait(run, 1)
  assert.deepEqual(hits, [])
  // The same three spots without moving, to show the first and last needed it.
  for (const [x, hurt] of [[6, 1], [16, 0]]) {
    hits.length = 0
    wait(start(x), 8)
    assert.equal(hits.length, hurt, 'standing at ' + x)
  }
})

test('a rumble sounds at least a second before a boulder reaches a waiting knight, anywhere on its course', () => {
  for (let x = 1; x < 29; x += 0.5) {
    let time = 0, rumble, hit
    const run = startRun(level(), { sound: name => { if (name === 'rumble') rumble ??= time }, hurt: () => { hit ??= time } })
    stand(run, x)
    for (; time < 9 && hit === undefined; time += dt) run.step(dt, 0, false, false)
    if (hit !== undefined) assert.ok(hit - rumble >= 0.98, x + ' had ' + (hit - rumble))
  }
})

test('each bounce thuds, louder up close, and out of earshot is silent', () => {
  const near = [], far = []
  for (const [x, heard] of [[14, near], [50, far]]) {
    const run = startRun(level(), { sound: (name, loud) => name === 'thud' && heard.push(loud) })
    stand(run, x)
    for (let i = 0; i < 9 / dt; i++) { run.step(dt, 0, false, false); run.player.safe = 1 }
  }
  assert.equal(near.length, 2)
  assert.ok(near.every(v => v > 0 && v <= 1) && near[1] > near[0])
  assert.deepEqual(far, [])
})

test('nothing hits a knight who is falling, or has just climbed back', () => {
  let hits = 0
  // Falls bring the knight back to the start, in the way of a stream that never lets up.
  const run = startRun({
    ...plain, ledges: [{ x: 0, y: 0, width: 12 }, { x: 30, y: 0, width: 40 }],
    boulders: stream([[9, 0], [-6, 0, 0], [-8, -8, 'drop']], { speed: 5, every: 1.2, damage: 1 }),
  }, { hurt: () => hits++ }), p = run.player
  Object.assign(p, { y: -21, floor: null })
  run.step(dt, 0, false, false)
  assert.ok(p.fall)
  while (p.fall) run.step(dt, 0, false, false)
  assert.equal(p.safe, tuning.knight.fallSafe)
  wait(run, 1.5)
  assert.equal(hits, 0)
  wait(run, 3)
  assert.ok(hits)
})

test('striking the bell empties the loader: boulders that are out finish, and none come after', () => {
  const run = startRun(level({ loader: true, every: 2.5 })), p = run.player
  stand(run, 45)
  wait(run, 3)
  const out = run.boulders.filter(b => b.out)
  assert.ok(out.length && out.length < run.boulders.length)
  p.won = true
  let last = 0
  for (let i = 0; i < 25 / dt; i++) {
    run.step(dt, 0, false, false)
    for (const b of run.boulders) if (b.out) { assert.ok(out.includes(b)); last = i * dt }
    if (i * dt > 12) assert.ok(run.boulders.every(b => !b.out && !b.pebbles))
  }
  assert.ok(last > 1)
  // Boulders from elsewhere keep coming.
  const other = startRun(level(), { won: true })
  stand(other, 45)
  wait(other, 4)
  assert.ok(other.boulders.some(b => b.out))
})

test('a crossing already won starts with the machinery settled and the loader empty', () => {
  const deck = { width: 3, powered: true, path: time => [Math.min(3, time) + 40, 1] }, heard = []
  const stage = { ...level({ loader: true }), movers: [deck], settled: 3 }
  const done = startRun(stage, { won: true })
  assert.equal(done.movers[0].x, 43)
  wait(done, 12)
  assert.ok(done.boulders.every(b => !b.out && !b.pebbles))
  const run = startRun(stage, { sound: name => heard.push(name) })
  assert.equal(run.movers[0].x, 40)
  run.player.won = true
  wait(run, 2.8)
  assert.ok(!heard.includes('crash'))
  wait(run, 0.4)
  assert.ok(heard.includes('crash'))
})

test('a level without boulders or foes steps exactly as before', () => {
  const paths = [plain, { ...plain, boulders: [], foes: [] }].map(o => {
    const run = startRun(o), p = run.player, trace = []
    for (let i = 0; i < 20 / dt; i++) {
      if (i % 170 === 0) run.jump()
      if (i % 410 === 0) run.dodge(1)
      run.step(dt, i % 900 < 700 ? 1 : -1, i % 3 === 0, i % 50 === 0)
      trace.push([p.x, p.y, p.vy, p.fall])
    }
    return trace
  })
  assert.deepEqual(paths[0], paths[1])
})
