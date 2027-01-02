import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import './fakeCanvas.js'
import { startRun } from '../src/side/run.js'
import { bakes, dries, holds, limit, soak, soaks } from '../src/side/sheets.js'
import { tide } from '../src/side/tide.js'
import { ahead } from '../src/side/leapers.js'
import { enlist } from '../src/side/enlist.js'
import { tuned } from '../src/side/levels/index.js'
import { bedsScenery } from '../src/side/levels/blottingBeds/scenery.js'
import { blottingBeds } from '../src/side/levels/blottingBeds/area.js'
import { end, ferry, high, kilns, ledges, low, sail, sheets } from '../src/side/levels/blottingBeds/level.js'
import { sideExit } from '../src/side/exits.js'
import { exits, mapLinks } from '../src/clearings/layout.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { restore } from '../src/game/save.js'
import { accessible, arrive, crossPath, initial, points, zones } from '../src/story.js'
import { walker } from './bedsWalker.js'

const dt = 1 / 120, here = blottingBeds.id, names = Object.keys(difficulties)
afterEach(() => setDifficulty('easy'))
const at = name => { setDifficulty(name); return tuned(sheets, name) }
const quiet = name => ({ ...at(name), foes: [], leapers: [] })
const only = part => ledges.find(l => l.part === part)
const [bank, net, shelf, rest, stoke, porch, landing, step, shoal, pier, hollow, loft, view, beam, yard, works, foot] =
  ['bank', 'net', 'shelf', 'rest', 'stoke', 'porch', 'landing', 'step', 'shoal', 'pier', 'hollow', 'loft', 'view', 'beam', 'yard', 'works', 'end'].map(only)
const left = l => l.x - l.width / 2, right = l => l.x + l.width / 2
const stand = (run, ledge, x = ledge.x) => Object.assign(run.player, { x, y: ledge.y, vy: 0, floor: ledge, shove: 0 })
const wait = (run, seconds, dir = 0) => { for (let i = 0; i < Math.round(seconds / dt); i++) run.step(dt, dir, false, false) }
function until(run, ready, limit = 15, way = () => 0) {
  for (let i = 0; i < limit / dt; i++) {
    if (ready()) return i * dt
    run.step(dt, way(), true, false)
  }
  assert.fail('waited too long at ' + run.player.x.toFixed(1))
}
// Jump, and be in the air.
const hop = (run, dir) => { run.jump(); run.step(dt, dir, true, false) }
const papers = run => run.movers.filter(o => o.soak)
// Where the tide has just turned, `n` waves in.
const wave = (level, n = 3) => n * level.tide.every

for (const name of names) test('somebody who looks before they step crosses both ways on ' + name, () => {
  const level = at(name)
  let drunk = 0
  // Whenever they arrive, and whatever the ink is doing. Nobody gets to the far end without lighting the kilns.
  for (const way of [1, -1]) for (const late of [0, 4, 9]) {
    let harm = 0
    const run = startRun(level, { check: way > 0 ? 0 : end, won: way < 0, burning: () => way < 0, hurt: n => { harm += n }, fell: () => assert.fail('fell'), victory: () => drunk++ }), p = run.player
    wait(run, late)
    const next = walker(run, way), label = [name, way, late].join(' ')
    while (way > 0 ? p.x < end : p.x > 0) {
      assert.ok(p.time < 130, label + ' stuck at ' + p.x.toFixed(1))
      const o = next()
      if (o.jump) run.jump()
      run.step(1 / 60, o.dir, o.hold, o.swing)
    }
    assert.ok(harm <= 1, label + ' lost ' + harm)
    assert.ok(p.won, label)
    wait(run, 0.5)
    assert.equal(p.check, way > 0 ? end : 0, label)
  }
  // Without even trying to.
  assert.ok(drunk > 1)
})

test('the ink comes and goes in one smooth wave, and starts on its way out', () => {
  const sea = tide({ low: -3, high: -1, falling: 2, out: 4, rising: 3, full: 1 })
  assert.deepEqual([sea.every, sea.brim, sea.level(0), sea.level(3), sea.level(9.5)], [10, 9, -1, -3, -1])
  for (let t = 0; t < 30; t += 0.02) assert.ok(Math.abs(sea.level(t + 0.02) - sea.level(t)) < 0.04, 'a jolt at ' + t)
  const out = names.map(name => at(name).tide)
  for (const o of out) {
    assert.deepEqual([o.low, o.high], [low, high])
    assert.ok(o.level(0.3) < high && o.every > 10 && o.every < 15)
  }
  // Nobody has to wait as long on Hard, or gets as long.
  assert.ok(out[0].every > out[1].every && out[1].every > out[2].every)
})

test('a sheet goes dark with the ink, dries when it has gone, and always holds while it is pale', () => {
  const sheet = () => ({ soak: { hem: 0.4, hold: 0.3, mend: 2, late: 0 } }), heard = []
  const go = (deck, seconds, o) => { let torn = 0; for (let t = 0; t < seconds - dt / 2; t += dt) torn += soak(deck, dt, { share: 0, on: false, ...o }, s => heard.push(s)); return torn }
  const deck = sheet()
  soak(deck, 0, { share: 1 }, () => {})
  assert.ok(deck.wet === 1 && !holds(deck), 'soaked from the start')
  go(deck, dries * (1 - limit) + 0.02)
  assert.ok(holds(deck))
  go(deck, dries)
  assert.equal(deck.wet, 0)
  assert.equal(go(deck, 9, { on: true }), 0, 'nobody is too heavy for dry paper')
  // Going dark is the warning. It creaks, and then it goes.
  const warned = soaks * limit
  assert.equal(go(deck, warned - 0.05, { share: 1, on: true }), 0)
  assert.ok(holds(deck) && !heard.length)
  assert.equal(go(deck, 0.25, { share: 1, on: true }), 0)
  assert.deepEqual(heard, ['creak'])
  assert.equal(go(deck, 0.3, { share: 1, on: true }), 1)
  assert.deepEqual([heard.at(-1), holds(deck)], ['rip', false])
  // A new one is pulled through, and it's as wet as the ink makes it.
  go(deck, 2.1)
  assert.ok(!deck.gone && holds(deck))
  // Stepping off in time saves it.
  go(deck, dries)
  go(deck, warned + 0.2, { share: 1, on: true })
  assert.ok(deck.worn > 0.1)
  go(deck, 0.1, { share: 1 })
  assert.ok(!deck.worn && !deck.gone)
  // Nobody gets any time at all on one that was soaked before they came.
  go(deck, soaks, { share: 1 })
  assert.equal(go(deck, 0.15, { share: 1, on: true }), 1)
  // Warmth gets to it late, and then the ink can't.
  const far = { soak: { ...sheet().soak, late: 0.7 } }
  soak(far, 0, { share: 1 }, () => {})
  go(far, 0.6, { share: 1, warm: true })
  assert.ok(far.wet === 1 && !far.baked)
  go(far, 0.15 + bakes, { share: 1, warm: true })
  assert.ok(far.baked && far.wet === 0)
  go(far, 20, { share: 1, warm: true, on: true })
  assert.ok(holds(far))
})

test('the first sheets are over a net, and the net always leads out', () => {
  for (const name of names) for (const dir of [1, -1]) {
    const run = startRun(quiet(name), { fell: () => assert.fail('fell') }), p = run.player, deck = papers(run)[0]
    until(run, () => !deck.wet, 9)
    stand(run, deck)
    until(run, () => p.floor === net, 15)
    // The ink never gets up to it.
    assert.ok(net.y > high + 0.2)
    until(run, () => p.floor === net && p.time % run.level.tide.every < dt, 20)
    until(run, () => dir > 0 ? p.x > right(net) - 0.8 : p.x < left(net) + 0.8, 3, () => dir)
    run.jump()
    until(run, () => p.floor && p.floor !== net, 3, () => dir)
    assert.ok(p.floor === (dir > 0 ? shelf : bank) || p.floor.soak, name + dir)
  }
})

// Set out along a row at a moment of somebody's choosing, without stopping, and say whether they get there. They
// either hold the same way throughout, or come down with `care` near the start of each.
function dash(level, from, to, time, { lit = () => false, care = true } = {}) {
  const run = startRun(level, { burning: lit }), p = run.player, dir = Math.sign(to.x - from.x)
  const lip = o => o.x + dir * o.width / 2, near = o => o.x - dir * o.width / 2
  const row = [...level.ledges, ...run.movers].filter(o => (near(o) - lip(from)) * dir > -0.2 && !['hollow', 'net'].includes(o.part)).sort((a, b) => dir * (near(a) - near(b)))
  let last = from
  stand(run, from, lip(from) - dir * 0.9)
  // Longer than any sheet takes to get wet or dry, so that it doesn't matter how they start.
  for (p.time = time - 3; p.time < time; run.step(dt, 0, false, false)) { stand(run, from, p.x) }
  for (let i = 0; i < 12 / dt; i++) {
    if (p.floor === to) return true
    if (p.fall) return false
    last = p.floor ?? last
    if (p.floor && (lip(p.floor) - p.x) * dir < 0.3) run.jump()
    const aim = near(row[row.indexOf(last) + 1]) + dir * 0.9
    run.step(dt, p.floor || !care ? dir : Math.abs(aim - p.x) < 0.1 ? 0 : Math.sign(aim - p.x), true, false)
  }
  return false
}
// How many seconds of each wave somebody can set out in.
function opening(level, from, to, options) {
  const { every } = level.tide, tries = Math.round(every / 0.2)
  let hits = 0
  for (let i = 0; i < tries; i++) if (dash(level, from, to, 40 + i * every / tries, options)) hits++
  return hits / tries * every
}

test('every wave leaves time to cross each row, and the long one has a place to stop halfway', () => {
  const whole = { easy: 6, normal: 4.6, hard: 3.4 }, half = { easy: 4.5, normal: 3, hard: 2.2 }
  for (const name of names) {
    const level = { ...quiet(name), ledges: ledges.filter(l => l !== net) }
    for (const [from, to] of [[view, yard], [yard, view]]) {
      const time = opening(level, from, to, { care: false })
      assert.ok(time >= whole[name] && time < level.tide.every - 5, [name, from.part, time].join(' '))
    }
    for (const [from, to] of [[bank, shelf], [shelf, bank], [view, beam], [beam, yard], [yard, beam], [beam, view]]) {
      const time = opening(level, from, to)
      assert.ok(time >= half[name], [name, from.part, to.part, time].join(' '))
    }
  }
})

test('the rows that hang in the ink are no use until their kiln is lit, and always are afterward', () => {
  for (const name of names) {
    const level = quiet(name)
    for (const [id, from, to] of [[1, stoke, porch], [2, pier, loft]]) {
      assert.equal(opening(level, from, to), 0, name + id)
      const open = opening(level, from, to, { lit: n => n === id })
      assert.ok(open > level.tide.every - 0.2, [name, id, open].join(' '))
      // Back down again, with or without.
      assert.ok(opening(level, to, from, { lit: n => n === id }) > level.tide.every - 0.2, name + id + ' back')
    }
    assert.ok(opening(level, shelf, rest) > level.tide.every - 0.2, 'the otters lit this one')
  }
  // A sword does it, and it's remembered.
  const lit = [], heard = [], run = startRun(quiet('normal'), { kindle: id => lit.push(id), sound: s => heard.push(s) })
  stand(run, stoke, kilns[1].x - 1)
  assert.equal(run.nearKiln().id, 1)
  run.attack()
  until(run, () => lit.length, 1)
  assert.deepEqual([lit, heard.includes('kindle'), run.nearKiln()], [[1], true, undefined])
  const row = papers(run).filter(o => o.soak.kiln === 1)
  until(run, () => row.every(o => o.baked && !o.wet), 4)
  wait(run, 30)
  assert.ok(row.every(holds))
  // Each kiln looks after its own.
  assert.ok(papers(run).filter(o => o.soak.kiln === 2).every(o => !holds(o)))
  const later = startRun(quiet('normal'), { burning: id => id === 1 })
  assert.ok(papers(later).filter(o => o.soak.kiln === 1).every(holds))
})

test('the raft comes up with the ink, and the low boards are only there without it', () => {
  for (const name of names) {
    const level = quiet(name), run = startRun(level, { fell: () => assert.fail('fell') }), p = run.player, raft = run.movers.find(o => o.part === 'raft')
    stand(run, raft)
    let top = -9, bottom = 9
    for (let t = 0; t < level.tide.every; t += dt) { run.step(dt, 0, false, false); top = Math.max(top, raft.y); bottom = Math.min(bottom, raft.y); assert.equal(p.floor, raft) }
    assert.ok(Math.abs(top - high - 0.35) < 0.01 && Math.abs(bottom - low - 0.35) < 0.01)
    // From the top of its ride, and never from the bottom.
    for (const [time, made] of [[level.tide.brim + 0.3, true], [level.tide.brim - 4, false]]) {
      const go = startRun(level), q = go.player
      q.time = wave(level) + time
      go.step(dt, 0, false, false)
      stand(go, go.movers.find(o => o.part === 'raft'))
      until(go, () => q.x > raft.x + raft.width / 2 - 0.2, 2, () => 1)
      hop(go, 1)
      until(go, () => q.floor || q.fall, 3, () => 1)
      assert.equal(q.floor === landing, made, name + time)
    }
  }
  // Anybody on the low boards has to get off them. They fall in where they stand, and wake at the lantern.
  let falls = 0
  const run = startRun(quiet('normal'), { check: landing.x, fell: () => falls++ }), p = run.player
  p.time = wave(run.level) + 3
  stand(run, shoal)
  wait(run, 1)
  assert.equal(p.floor, shoal)
  until(run, () => falls, 9)
  assert.deepEqual([p.x, p.floor], [landing.x, landing])
  // Nobody can go by underneath.
  assert.ok(landing.solid && step.solid && pier.solid)
})

test('there is time to fetch the chest from the hollow and climb out', () => {
  assert.ok(Math.abs(sheets.chest.x - hollow.x) < hollow.width / 2 && sheets.chest.y === hollow.y)
  for (const name of names) {
    const level = quiet(name), run = startRun(level, { fell: () => assert.fail('fell on ' + name) }), p = run.player
    stand(run, pier, right(pier) - 0.5)
    until(run, () => level.tide.share(p.time) < 0.05, 20)
    until(run, () => run.nearChest(), 3, () => 1)
    // Long enough to open it.
    wait(run, 0.6)
    assert.equal(p.floor, hollow)
    until(run, () => p.x < left(hollow) + 1.2, 3, () => -1)
    run.jump()
    until(run, () => p.floor && p.floor !== hollow, 3, () => -1)
    assert.equal(p.floor, pier, name)
  }
})

test('black pikes only leap while the ink is in, send up no bubbles, and always show where', () => {
  for (const name of names) {
    const level = at(name)
    assert.deepEqual([...new Set(level.leapers.map(o => o.damage))], [name === 'hard' ? 1 : 0])
    for (const o of level.leapers) {
      assert.ok(o.black)
      let out = !!o.path(30 - dt), leaps = 0
      for (let t = 30; t < 30 + 3 * level.tide.every; t += dt) {
        const now = o.path(t)
        if (now && !out) {
          leaps++
          // The same place a second before, by which time it has been rising for a while.
          assert.ok(level.tide.share(t) > 0.9, name + ' ' + level.tide.share(t))
          assert.ok(Math.abs(now[1] - level.tide.level(t)) < 0.6)
          assert.ok(o.path(t - ahead * 0.5) === null)
        }
        out = !!now
      }
      assert.equal(leaps, 3)
    }
    const heard = [], run = startRun({ ...level, foes: [] }, { sound: s => heard.push(s) })
    stand(run, porch)
    for (let t = 0; t < level.tide.every; t += dt) { run.step(dt, 0, false, false); assert.equal(run.player.floor, porch) }
    assert.ok(heard.includes('splash') && heard.includes('ring') && !heard.includes('bubble'), heard.join())
  }
})

// A Blot and its other half on the shelf, with the knight somewhere near.
function bout(name, place, x, options = {}) {
  const run = startRun({ ...at(name), leapers: [] }, options)
  stand(run, place, x)
  return { run, p: run.player, big: run.foes.find(f => f.pair === 0), half: run.foes.find(f => f.half === 0) }
}

test('a Blot follows whoever leaves it onto dry paper, and is drunk', () => {
  for (const name of names) {
    let hurt = 0, won = 0
    const { run, p, big } = bout(name, shelf, left(shelf) + 0.6, { hurt: n => { hurt += n }, victory: () => won++ }), deck = papers(run)[1]
    // Wait until the sheet beside the shelf is pale, and then stand across it.
    Object.assign(big, { x: left(shelf) + 2.5 })
    const other = papers(run)[0]
    until(run, () => !deck.wet && !other.wet, 9, () => { stand(run, bank, -3); return 0 })
    stand(run, other)
    until(run, () => big.mood === 'drunk' || p.floor === net, 9)
    assert.equal(big.mood, 'drunk', name)
    assert.equal(hurt, 0, name)
    // That's what a sheet is for, but there's only so much room in one.
    until(run, () => !holds(deck) || !holds(other), 1)
    until(run, () => won, 1)
    assert.ok(!big.hp)
  }
})

test('a Blot goes through wet paper, comes back twice, and then gives up', () => {
  const heard = [], { run, p, big } = bout('normal', shelf, left(shelf) + 1.2, { sound: s => heard.push(s) }), deck = papers(run)[1]
  for (let n = 0; n < 3; n++) {
    until(run, () => big.mood === 'prowl', 9)
    until(run, () => !holds(deck) && !deck.gone && run.level.tide.share(p.time) === 1, 30, () => { stand(run, bank, -3); return 0 })
    Object.assign(big, { x: left(shelf) + 0.5, y: 0, ledge: shelf, mood: 'slide', push: { way: -1, left: 1.6, speed: 5, why: 'skid' } })
    until(run, () => big.mood === 'under' || big.mood === 'lost', 4, () => { stand(run, bank, -3); return 0 })
    assert.ok(deck.gone > 0 && heard.includes('rip'))
    stand(run, shelf, right(shelf) - 1)
  }
  assert.equal(big.mood, 'lost')
  assert.ok(big.hp)
  wait(run, 10)
  assert.equal(big.mood, 'lost')
})

test('a sword never finishes a Blot, and makes two of a big one', () => {
  const { run, p, big, half } = bout('easy', shelf, 20)
  assert.equal(half.mood, 'lost')
  until(run, () => big.mood === 'prowl' && Math.abs(big.x - p.x) < 1.6, 6)
  run.attack()
  until(run, () => half.mood !== 'lost', 3)
  assert.ok(big.small && half.small && big.hp === big.max && half.hp === half.max)
  until(run, () => big.mood === 'prowl' && half.mood === 'prowl', 5, () => { p.safe = 1; return 0 })
  // Falling in puts it all back the way it was.
  p.time = wave(run.level) + run.level.tide.brim
  stand(run, shoal)
  until(run, () => p.fall, 2)
  until(run, () => !p.fall, 2)
  assert.deepEqual([big.small, big.mood, half.mood], [false, 'prowl', 'lost'])
})

test('nothing touches a knight at either end or in the light of a lantern', () => {
  for (const name of names) for (const ledge of [bank, rest, landing, loft, yard, foot]) {
    const from = Math.max(-2.9, left(ledge)), to = Math.min(end + 2, right(ledge))
    for (const x of [from + 0.1, (from + to) / 2, to - 0.1]) {
      const run = startRun(at(name), { hurt: () => assert.fail('hurt'), won: ledge === foot }), p = run.player
      stand(run, ledge, x)
      for (let i = 0; i < 20 / dt; i++) {
        run.step(dt, 0, false, false)
        p.safe = 0
        assert.ok(!p.shove && p.floor === ledge, [name, ledge.part, x].join(' '))
      }
    }
  }
  assert.deepEqual(ledges.filter(l => l.checkpoint), [rest, landing, loft, yard])
})

test('the last Blot can be led onto the biggest sheet, which does not mind', () => {
  const run = startRun({ ...at('normal'), leapers: [] }), p = run.player, big = run.foes.find(f => f.pair === 2), deck = run.movers.find(o => o.part === 'sail')
  Object.assign(big, { x: 145 })
  stand(run, deck, deck.x + 1)
  until(run, () => big.mood === 'drunk', 9)
  until(run, () => !big.hp, 2)
  assert.equal(p.floor, deck)
  // It won't go into the light, even when it's pushed.
  const again = startRun({ ...at('normal'), leapers: [] }), f = again.foes.find(f => f.pair === 2)
  stand(again, yard, yard.x - 1)
  Object.assign(f, { x: left(works) + 0.4, mood: 'slide', push: { way: -1, left: 1.8, speed: 5, why: 'skid' } })
  wait(again, 1)
  assert.ok(f.ledge === works && f.x >= left(works), f.x)
})

test('only the great kiln fills the biggest sheet, and then it goes back and forth for good', () => {
  for (const name of names) {
    const level = quiet(name)
    const [a, b] = [ferry(0), ferry(sail.swells + sail.flies)]
    assert.deepEqual([a, b], [[sail.from, yard.y], [sail.to, foot.y]])
    // It meets the boards at both ends with no more than a step between.
    assert.ok(Math.abs(sail.from - sail.width / 2 - right(works)) < 0.15 && Math.abs(left(foot) - sail.to - sail.width / 2) < 0.15)
    for (let t = 0; t < 60; t += 0.05) assert.ok(Math.hypot(...ferry(t + 0.05).map((v, j) => v - ferry(t)[j])) < 0.5, 'a jolt at ' + t)
    // Before that it only lies there, and it's too far to jump.
    const cold = startRun(level, { fell: () => cold.out = true }), q = cold.player, still = cold.movers.find(o => o.part === 'sail')
    stand(cold, still, still.x + still.width / 2 - 0.3)
    wait(cold, 5)
    assert.deepEqual([still.x, still.y, q.floor], [sail.from, yard.y, still])
    cold.jump()
    until(cold, () => cold.out, 5, () => 1)
    for (const [ledge, goal] of [[works, foot], [foot, works]]) {
      const run = startRun(level, { won: ledge === foot, fell: () => assert.fail('fell') }), p = run.player, deck = run.movers.find(o => o.part === 'sail'), dir = Math.sign(goal.x - ledge.x)
      stand(run, ledge, ledge === works ? sheets.bell.x - 1 : ledge.x)
      if (!p.won) {
        assert.ok(run.nearBell())
        run.attack()
        until(run, () => p.won, 1)
      }
      const near = o => Math.abs(deck.x - o.x) - deck.width / 2 - o.width / 2
      until(run, () => near(ledge) < 0.15 && p.power > sail.swells * 0.5, 30)
      until(run, () => p.floor === deck && Math.abs(p.x - deck.x) < 0.3, 4, () => Math.sign(deck.x - p.x))
      until(run, () => near(goal) < 0.15, 12)
      until(run, () => p.floor === goal, 3, () => dir)
    }
    // A later visit finds it running.
    const later = startRun(level, { won: true, check: end })
    until(later, () => later.movers.find(o => o.part === 'sail').x > sail.to - 0.1, 30)
    // And the long row dry, for the way home.
    wait(later, 3)
    assert.ok(papers(later).filter(o => o.soak.kiln === 'bell').every(o => o.baked))
  }
})

test('a fall costs one heart and returns to the last end or lantern', () => {
  for (const [ledge, home, dir] of [[porch, rest.x, 1], [beam, loft.x, 1], [works, yard.x, 1], [foot, end, -1]]) {
    let falls = 0
    const level = quiet('easy'), run = startRun({ ...level, movers: [] }, { fell: () => falls++, check: home }), p = run.player
    stand(run, ledge, ledge.x + dir * (ledge.width / 2 - 0.3))
    until(run, () => falls, 5, () => p.fall ? 0 : dir)
    until(run, () => p.floor && !p.fall, 3)
    assert.deepEqual([falls, p.x, p.check], [1, home, home])
  }
})

test('the boards lead from the Long Punt, and the way on to the Stillwater is still shut', () => {
  const p = initial()
  arrive(p, 62, 0, 'inkChannel')
  p.hp = 3
  crossPath(p, exits(62).find(o => o.path === 'blottingBank'))
  assert.deepEqual([p.zone, p.entrance, p.s, p.hp], [here, 'blottingBank', 0, 3])
  assert.ok(accessible(p, here) && mapLinks(p).some(([key]) => key === 'blottingBank'))
  assert.deepEqual(exits(here).map(o => o.path), ['blottingBank'])
  assert.equal(sideExit(here, -1.3, bank).path, 'blottingBank')
  assert.ok(!sideExit(here, end + 1.9, foot) && zones[64].planned)
  // Kilns stay lit.
  p.flags[here + 'kiln1'] = true
  assert.deepEqual(restore(structuredClone(p)), p)
  assert.deepEqual(points(here).filter(o => o.type === 'kiln').map(o => o.id), [0, 1, 2].map(n => here + 'kiln' + n))
  crossPath(p, exits(here)[0])
  assert.deepEqual([p.zone, p.entrance], [62, 'blottingBank'])
  assert.ok(zones[62].clearing.floor(p.x, p.s))
})

test('each Blot knows its other half, and they come back for as long as the ink does', () => {
  const p = initial()
  arrive(p, here, 0, 'blottingBank')
  const foes = enlist(p)
  assert.deepEqual(foes.map(f => [f.pair, f.half]), [[0, undefined], [undefined, 0], [1, undefined], [undefined, 1], [2, undefined], [undefined, 2]])
  assert.ok(foes.every(f => f.hp === f.max && !f.gone))
  // There are always more of them, until there's no more ink.
  p.cleared[foes[0].id] = true
  assert.ok(enlist(p).every(f => !f.gone))
  p.flags.inkGone = true
  assert.ok(enlist(p)[0].gone)
})

test('every coin is within reach of somewhere to stand', () => {
  const run = startRun(quiet('easy')), fixed = [...ledges, ...papers(run)]
  const raft = run.movers.find(o => o.part === 'raft')
  for (const [x, y] of sheets.coins) {
    const near = fixed.some(l => Math.abs(x - l.x) < l.width / 2 + 0.5 && y - l.y > 0 && y - l.y < 3.6)
    const afloat = Math.abs(x - raft.x) < raft.width / 2 + 1.4 && y - (high + 0.35) < 4.2
    const flown = Array.from({ length: 200 }, (_, j) => ferry(j * 0.08)).some(([u, v]) => Math.abs(x - u) < sail.width / 2 && y - v > 0 && y - v < 3)
    assert.ok(near || afloat || flown, x + ', ' + y)
  }
  assert.equal(new Set(sheets.coins.map(String)).size, sheets.coins.length)
})

test('the scenery shows which sheets hold, where the ink is, which kilns are lit, and who walks when the knight walks', () => {
  const scene = new Group(), run = startRun(at('normal'), { sound() {} }), p = run.player, draw = bedsScenery(scene, run), { tide: sea } = run.level
  const named = name => { const all = []; scene.traverse(o => { if (o.name === name) all.push(o) }); return all }
  const [ink] = named('ink'), [gauge] = named('gauge'), [raft] = named('raft'), [him] = named('young')
  assert.deepEqual([named('paper').length, named('kiln').length], [papers(run).length, kilns.length + 1])
  const look = reduce => {
    draw(dt, reduce)
    scene.updateMatrixWorld(true)
    scene.traverse(o => { if (o.visible) assert.ok(o.matrixWorld.elements.every(Number.isFinite), o.name || o.type) })
    assert.ok(Math.abs(ink.position.y - sea.level(p.time)) < 1e-6 && gauge.position.y === ink.position.y)
    assert.equal(raft.position.y, run.movers.find(o => o.part === 'raft').y)
  }
  for (let t = 0; t < sea.every; t += 0.4) { wait(run, 0.4); look(false); look(true) }
  // Torn, mended, lit and afloat.
  Object.assign(papers(run)[3], { gone: 2.1 })
  for (const k of run.kilns) Object.assign(k, { lit: true, age: 0.1 })
  Object.assign(p, { won: true, power: 0 })
  for (let t = 0; t < 12; t += 0.5) { wait(run, 0.5); look(false) }
  // He's only there for somebody who has come all the way.
  assert.ok(!him.visible)
  const spots = [[foot.x - 2, 1], [foot.x + 2, 1], [foot.x - 2, -1]].map(([x, facing]) => {
    Object.assign(p, { x, facing, floor: foot, y: foot.y })
    for (let i = 0; i < 400; i++) draw(dt, false)
    assert.ok(him.visible)
    return [him.parent.position.x, Math.sign(him.parent.rotation.y)]
  })
  assert.ok(spots[1][0] > spots[0][0] + 2 && Math.abs(spots[2][0] - spots[0][0]) < 0.1)
  assert.deepEqual(spots.map(s => s[1]), [-1, -1, 1])
})
