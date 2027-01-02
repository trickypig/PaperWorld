import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { startRun } from '../src/side/run.js'
import { ahead, loop } from '../src/side/wakes.js'
import { tuned } from '../src/side/levels/index.js'
import { highBoards } from '../src/side/levels/highBoards/area.js'
import { boards, end, ledges } from '../src/side/levels/highBoards/level.js'
import { mend, settings } from '../src/clearings/heronry/watch.js'
import { sideExit } from '../src/side/exits.js'
import { exits, mapLinks } from '../src/clearings/layout.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { restore } from '../src/game/save.js'
import { accessible, arrive, crossPath, initial, points, zones } from '../src/story.js'
import { tuning } from '../src/tuning.js'
import { pickWay } from './sideMoves.js'

const dt = 1 / 120, here = highBoards.id, names = Object.keys(difficulties)
afterEach(() => setDifficulty('easy'))
const at = name => { setDifficulty(name); return tuned(boards, name) }
const quiet = name => ({ ...at(name), foes: [] })
const all = part => ledges.filter(l => l.part === part)
const [landing, shelf, rest, porch, summit, view, eyrie, far, yard, foot] = ['landing', 'shelf', 'rest', 'porch', 'summit', 'view', 'eyrie', 'far', 'yard', 'end'].map(part => all(part)[0])
const nests = all('nest'), nets = all('net')
const left = l => l.x - l.width / 2, right = l => l.x + l.width / 2
const stand = (run, ledge, x = ledge.x) => Object.assign(run.player, { x, y: ledge.y, vy: 0, floor: ledge, shove: 0 })
const step = (run, seconds, dir = 0) => { for (let i = 0; i < Math.round(seconds / dt); i++) run.step(dt, dir, false, false) }
function until(run, ready, limit = 15, way = () => 0) {
  for (let i = 0; i < limit / dt; i++) {
    if (ready()) return i * dt
    run.step(dt, way(), true, false)
  }
  assert.fail('waited too long at ' + run.player.x.toFixed(1))
}

// Jump from the lip of one place toward another at a time of the herons' choosing, and say where the knight comes down.
function jump(level, from, to, time, { held = true, x, won = false, roll = false, late = 0 } = {}) {
  const run = startRun(level, { won }), p = run.player, dir = Math.sign(to.x - from.x), lip = from.x + dir * (from.width / 2 - 0.1)
  stand(run, run.movers.find(m => m.x === from.x && m.y === from.y) ?? from, x ?? lip - dir * (roll ? 0.9 : 0))
  Object.assign(p, { time, power: won ? 20 : p.power })
  if (roll) {
    run.dodge(dir)
    until(run, () => (p.x - lip) * dir >= 0 || !p.roll, 1, () => dir)
  }
  // A late jump, from just past the edge.
  for (let t = 0; t < late; t += dt) run.step(dt, dir, held, false)
  run.jump()
  for (let i = 0; i < 480; i++) {
    run.step(dt, (p.x - to.x) * dir > to.width / 2 - 0.6 ? 0 : dir, held, false)
    if (p.floor || p.fall) break
  }
  return p.floor && p.floor.x === to.x && p.floor.y === to.y
}
// The gaps that need a heron: which wind is over each, where it starts and where it ends.
const crossings = level => {
  const lip = level.movers.find(m => m.y === view.y), ledge = level.movers.find(m => m.y === far.y)
  return [[0, shelf, rest], [1, porch, nests[0]], [2, nests[0], nests[1]], [2, nests[1], summit], [3, lip, ledge]]
}
// How long each pass leaves to jump in, in seconds.
function opening(level, wind, from, to, options) {
  const { every } = level.winds[wind], tries = Math.round(every / 0.05)
  let hits = 0
  for (let i = 0; i < tries; i++) if (jump(level, from, to, 20 + i * every / tries, options)) hits++
  return hits / tries * every
}

for (const name of names) test('a careful starting knight crosses both ways unhurt on ' + name, () => {
  const level = at(name)
  for (const dir of [1, -1]) {
    let harm = 0
    const note = () => harm++, label = dir > 0 ? 'out' : 'back'
    const build = (run, hurt) => startRun(level, { won: run.player.won, hurt, fell: hurt })
    const run = startRun(level, { hurt: note, fell: note, check: dir > 0 ? 0 : end }), p = run.player
    // From either end, they stop and ring whichever bell they come to first.
    const bell = dir > 0 ? boards.bell.x - 1 : boards.secondLever.x + 1
    assert.ok(pickWay(run, dir, bell, build, { limit: 70 }), label + ' stuck at ' + p.x.toFixed(1))
    run.attack()
    step(run, boards.settled + 0.5)
    assert.ok(p.won && pickWay(run, dir, dir > 0 ? end : 0, build, { limit: 70 }), label + ' stuck at ' + p.x.toFixed(1))
    assert.equal(harm, 0, label)
    assert.equal(p.check, dir > 0 ? end : 0, label)
  }
})

test('she circles in one smooth loop, and calls a full second before the air lifts', () => {
  const ring = loop(10, 6, 3)
  for (let d = 0; d < ring.long * 2; d += 0.1) {
    const a = ring.at(d), b = ring.at(d + 0.1)
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.101, 'a jolt at ' + d)
    assert.ok(Math.cos(a.turn) * (b.x - a.x) - Math.sin(a.turn) * (b.z - a.z) > 0.09, 'facing the wrong way at ' + d)
  }
  for (const name of names) for (const wind of at(name).winds.filter(w => w.bird)) {
    let called = null, due = true, passes = 0, up = true, still = 0
    for (let t = 0; t < 40; t += dt) {
      if (wind.due(t) && !due) called = t
      due = wind.due(t)
      const now = wind.strength(t) > 0
      if (now && !up && passes++) {
        assert.ok(Math.abs(t - called - ahead) < 0.03, name + ' warned ' + (t - called))
        // The air is never up for so long that it stops mattering when they go.
        assert.ok(still > 0.6, name + ' still for ' + still)
      }
      still = now ? 0 : still + dt
      up = now
      // She is over the gap whenever the lift starts.
      if (wind.strength(t) > 0.99) {
        const { speed, linger } = { easy: { speed: 5.4, linger: 0.55 }, normal: { speed: 6.2, linger: 0.45 }, hard: { speed: 7.4, linger: 0.35 } }[name]
        assert.ok(Array.from({ length: wind.birds }, (_, n) => wind.bird(t, n)).some(o => o.front && o.x > wind.gap[0] - 0.9 && o.x < wind.gap[1] + 0.9 + speed * linger))
      }
    }
    assert.ok(passes > 5)
  }
  // The knight hears her from either side of the gap, and not from a long way off.
  for (const [x, heard] of [[19, true], [28, true], [2, false]]) {
    const calls = [], run = startRun(quiet('normal'), { sound: s => calls.push(s) })
    stand(run, ledges.find(l => Math.abs(x - l.x) < l.width / 2), x)
    step(run, 9)
    assert.equal(calls.includes('kraak'), heard)
    assert.equal(calls.includes('gust'), heard)
  }
})

test('the wide gaps and the climbs need a heron, and every pass leaves time to jump', () => {
  const spare = { easy: 1.6, normal: 1.35, hard: 1 }
  for (const name of names) {
    const level = quiet(name), calm = { ...level, winds: [] }
    for (const [wind, a, b] of crossings(level)) for (const [from, to] of [[a, b], [b, a]]) {
      const label = [name, from.part, from.x, '>', to.x].join(' ')
      assert.ok(opening(level, wind, from, to) >= spare[name], label)
      // Coming down from a nest, nobody needs her.
      const drop = from.y - to.y > 2
      for (const late of [0, 0.08]) assert.equal(!!jump(calm, from, to, 20, { late }), drop, label + ' without her')
    }
  }
  const gaps = names.map(name => at(name).winds[0].every)
  assert.ok(gaps[0] > gaps[1] && gaps[1] > gaps[2])
})

test('there is a net under everything new, and she lifts the knight out of it', () => {
  for (const name of names) {
    const level = quiet(name)
    // Off the lip of the first wide gap with nobody over it, and through each of the first dark boards.
    for (const [x, ledge, part] of [[19.7, shelf, nets[1]], [8.2, landing, nets[0]], [13.6, shelf, nets[0]]]) {
      const run = startRun({ ...level, winds: [] }, { hurt: () => assert.fail('hurt'), fell: () => assert.fail('fell') }), p = run.player
      stand(run, run.movers.find(m => Math.abs(m.x - x) < m.width / 2) ?? ledge, x)
      until(run, () => p.floor === part, 6, () => ledge === shelf && x > 15 ? 1 : 0)
    }
    assert.ok(opening(level, 0, nets[1], rest, { x: 25 }) > 0.9, name)
    // The first is low enough to climb out of without help, at both ends.
    for (const [x, to] of [[6.2, landing], [16.2, shelf]]) {
      const run = startRun({ ...level, winds: [] }), p = run.player, dir = Math.sign(x - 11)
      stand(run, nets[0], x - dir * 0.6)
      until(run, () => p.floor === nets[1] || (p.x - x) * dir > 0, 3, () => dir)
      run.jump()
      until(run, () => p.floor === to || p.floor === nets[1], 3, () => dir)
      assert.ok(p.floor === to || to === shelf, name + x)
    }
  }
})

test('a dark board holds whoever keeps walking, drops whoever stops, and comes back', () => {
  for (const name of names) {
    const level = quiet(name), { hold } = settings[name]
    for (const [n, board] of level.movers.entries()) {
      assert.deepEqual([board.rot.hold, board.rot.mend], [hold, mend], 'the same boards as the Heronry')
      for (const dir of [1, -1]) {
        const from = ledges.find(l => Math.abs((dir > 0 ? right(l) - left(board) : left(l) - right(board))) < 0.01)
        if (!from) continue
        const run = startRun({ ...level, winds: [] }), p = run.player, deck = run.movers[n]
        stand(run, from, from.x + dir * (from.width / 2 - 0.5))
        until(run, () => (p.x - deck.x) * dir > deck.width / 2 - 0.1, 3, () => dir)
        assert.ok(p.floor && !deck.gone && deck.worn < hold * 0.75, [name, n, dir, deck.worn].join(' '))
      }
      // Stop on it, and it gives way when it said it would.
      const run = startRun({ ...level, winds: [] }), p = run.player, deck = run.movers[n]
      stand(run, deck)
      const held = until(run, () => deck.gone, 3)
      assert.ok(Math.abs(held - hold) < 0.05 && !p.floor)
      until(run, () => p.floor && p.floor !== deck, 4)
      until(run, () => !deck.gone, 3)
      stand(run, deck)
      step(run, 0.3)
      assert.equal(p.floor, deck)
    }
    // It gets its strength back when they step off.
    const run = startRun({ ...level, winds: [] }), p = run.player, [deck] = run.movers
    stand(run, deck)
    step(run, hold * 0.8)
    stand(run, landing, 2)
    step(run, 1)
    assert.ok(!deck.worn && !deck.gone && p.floor === landing)
  }
})

test('nobody can be on the last dark boards when she calls, and still be there when she comes', () => {
  for (const name of names) {
    const level = quiet(name), run = startRun(level), p = run.player, wind = level.winds[3]
    stand(run, view, right(view) - 0.4)
    // The sound boards are the place to wait. From there, her call is enough warning to run and jump.
    until(run, () => wind.due(p.time))
    step(run, 0.25)
    const edge = run.movers.find(m => m.y === view.y)
    until(run, () => p.x > right(edge) - 0.25, 2, () => 1)
    until(run, () => wind.strength(p.time) > 0.5 || edge.gone, 2)
    assert.ok(!edge.gone && p.floor === edge, name)
    run.jump()
    until(run, () => p.floor || p.fall, 4, () => 1)
    assert.ok(p.floor?.part === 'dark' || p.floor === eyrie || p.floor === far, name + ' ' + p.floor?.part)
  }
})

test('the chest in the high nest can be reached with her, never without, and left again', () => {
  for (const name of names) {
    const level = quiet(name), lip = level.movers.find(m => m.y === view.y), across = level.movers.find(m => m.y === far.y)
    assert.ok(opening(level, 3, lip, eyrie) > 0.9, name)
    for (const roll of [false, true]) assert.ok(!jump({ ...level, winds: [] }, lip, eyrie, 20, { roll }), name)
    for (const to of [lip, across]) assert.ok(jump(level, eyrie, to, 20) || opening(level, 3, eyrie, to) > 0.9, name)
  }
  assert.ok(Math.abs(boards.chest.x - eyrie.x) < eyrie.width / 2 && boards.chest.y === eyrie.y)
})

test('only the bell brings the whole colony, from either side, and they stay up for a later visit', () => {
  for (const name of names) {
    const level = quiet(name)
    for (const [from, to] of [[yard, foot], [foot, yard]]) {
      for (const roll of [false, true]) assert.ok(!jump(level, from, to, 20, { roll }), name + ' before the bell')
      // It doesn't matter when they go, or from quite where.
      for (const back of [0, 0.5, 1]) for (let t = 20; t < 25; t += 0.7) {
        const dir = Math.sign(to.x - from.x)
        assert.ok(jump(level, from, to, t, { won: true, x: from.x + dir * (from.width / 2 - 0.1 - back) }), [name, from.part, back, t].join(' '))
      }
    }
    for (const spot of [boards.bell, boards.secondLever]) {
      const run = startRun(level), p = run.player, side = spot === boards.bell ? -1 : 1
      stand(run, spot === boards.bell ? yard : foot, spot.x + side)
      assert.ok(run.nearBell())
      run.attack()
      until(run, () => p.won, 1)
      until(run, () => p.power > boards.settled, 3)
    }
    const later = startRun(level, { won: true, check: end })
    until(later, () => later.player.x < left(foot) + 0.15, 5, () => -1)
    later.jump()
    later.step(dt, -1, true, false)
    until(later, () => later.player.floor || later.player.fall, 6, () => -1)
    assert.equal(later.player.floor, yard, name)
  }
})

test('holding still when a Bittern lowers its beak always works, and moving costs hearts but never ground', () => {
  for (const name of names) for (const n of [0, 1]) for (const gap of [1.2, 2, 3]) for (const side of [-1, 1]) {
    let lost = 0
    const run = startRun(at(name), { hurt: h => { lost += h }, fell: () => assert.fail('fell') }), p = run.player, bird = run.foes[n]
    stand(run, bird.ledge, bird.x + side * gap)
    const fidget = () => Math.floor(p.time * 16) % 2 ? 1 : -1
    until(run, () => bird.wind > 0, 12, fidget)
    step(run, 3)
    assert.ok(!lost && !bird.wind && !bird.rest, [name, n, gap, side].join(' '))
    until(run, () => lost, 20, fidget)
    assert.equal(lost, tuning.enemies.bittern.damage)
    assert.ok(bird.rest > 0 && p.floor === bird.ledge)
  }
})

test('nothing notices or touches a knight at either end or at a lantern', () => {
  for (const name of names) for (const ledge of [landing, rest, summit, yard, foot]) {
    const [from, to] = [Math.max(-3, left(ledge)), Math.min(end + 2, right(ledge))]
    // A little in from the end, as the boards on the other side of a join count for a few centimetres more.
    for (const x of [from + 0.1, (from + to) / 2, to - 0.1]) {
      const run = startRun(at(name), { hurt: () => assert.fail('hurt'), won: ledge === foot }), p = run.player
      stand(run, ledge, x)
      for (let i = 0; i < 9 / dt; i++) {
        run.step(dt, 0, false, false)
        p.safe = 0
        assert.ok(!p.shove && p.floor === ledge && run.foes.every(f => !f.awake), [name, ledge.part, x].join(' '))
      }
    }
  }
  assert.deepEqual(ledges.filter(l => l.checkpoint), [rest, summit, yard])
})

test('a fall costs one heart and returns to the last end or lantern', () => {
  for (const [ledge, home] of [[porch, rest.x], [nests[1], summit.x], [yard, yard.x], [foot, end]]) {
    let falls = 0
    const run = startRun({ ...quiet('easy'), winds: [] }, { fell: () => falls++, check: home }), p = run.player, dir = ledge === foot ? -1 : 1
    stand(run, ledge, ledge.x + dir * (ledge.width / 2 - 0.3))
    until(run, () => falls, 5, () => p.fall ? 0 : dir)
    until(run, () => p.floor && !p.fall, 3)
    assert.deepEqual([falls, p.x, p.check], [1, home, home])
  }
})

test('one stair comes up from the Stilt Walk, and the other goes down to the Heronry', () => {
  const p = initial()
  arrive(p, 58, 0, 'stiltWalk')
  crossPath(p, exits(58).find(o => o.path === 'highStair'))
  assert.deepEqual([p.zone, p.entrance, p.s], [here, 'highStair', 0])
  assert.ok(accessible(p, here) && mapLinks(p).some(([key]) => key === 'highStair'))
  assert.deepEqual(exits(here).map(o => o.path), ['highStair', 'nestStair'])
  assert.equal(sideExit(here, -1.3, landing).path, 'highStair')
  assert.ok(!sideExit(here, -0.9, landing) && !sideExit(here, end + 0.9, foot))
  assert.equal(sideExit(here, end + 1.3, foot).path, 'nestStair')
  assert.deepEqual(restore(structuredClone(p)), p)
  crossPath(p, exits(here)[1])
  assert.deepEqual([p.zone, p.entrance], [61, 'nestStair'])
  crossPath(p, exits(61)[0])
  assert.deepEqual([p.zone, p.entrance, p.s], [here, 'nestStair', end])
  crossPath(p, exits(here)[0])
  assert.deepEqual([p.zone, p.entrance, p.s], [58, 'highStair', zones[58].length])
})

test('every coin is within reach of somewhere to stand, or of a jump with a heron', () => {
  const level = quiet('easy'), decks = [...ledges, ...level.movers]
  for (const o of points(here).filter(o => o.type === 'coin')) {
    const [, y] = boards.coins.find(([x]) => x === o.s), near = decks.some(l => Math.abs(o.s - l.x) < l.width / 2 + 0.5 && y - l.y > 0 && y - l.y < 3.4)
    const lifted = level.winds.some(w => o.s > w.from && o.s < w.to)
    assert.ok(near || lifted, o.id)
  }
  assert.equal(new Set(boards.coins.map(String)).size, boards.coins.length)
})
