import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { startRun } from '../src/side/run.js'
import { ahead } from '../src/side/leapers.js'
import { tuned } from '../src/side/levels/index.js'
import { stiltWalk } from '../src/side/levels/stiltWalk/area.js'
import { end, ledges, movers, walk } from '../src/side/levels/stiltWalk/level.js'
import { enlist } from '../src/side/enlist.js'
import { sideExit } from '../src/side/exits.js'
import { exits, mapLinks } from '../src/clearings/layout.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { restore } from '../src/game/save.js'
import { accessible, arrive, crossPath, defeat, initial, points } from '../src/story.js'
import { tuning } from '../src/tuning.js'
import { leap, pickWay } from './sideMoves.js'

const dt = 1 / 120, names = Object.keys(difficulties)
afterEach(() => setDifficulty('easy'))
const at = name => { setDifficulty(name); return tuned(walk, name) }
const all = part => ledges.filter(l => l.part === part), only = part => all(part)[0]
const [landing, dock, sand, porch, rest, before, between, after, far] = ['landing', 'dock', 'sand', 'porch', 'rest', 'before', 'between', 'after', 'end'].map(only)
const nests = all('nest'), rafts = all('raft'), drums = all('drum'), pads = movers.filter(m => m.part === 'pad')
const left = l => l.x - l.width / 2, right = l => l.x + l.width / 2
const stand = (run, ledge, x = ledge.x) => Object.assign(run.player, { x, y: ledge.y, vy: 0, floor: ledge, shove: 0 })
const step = (run, seconds, dir = 0) => { for (let i = 0; i < Math.round(seconds / dt); i++) run.step(dt, dir, true, false) }
function until(run, ready, limit = 15, way = () => 0) {
  for (let i = 0; i < limit / dt; i++) {
    if (ready()) return i * dt
    run.step(dt, way(), true, false)
  }
  assert.fail('waited too long at ' + run.player.x.toFixed(1))
}
const quiet = { ...walk, foes: [], leapers: [] }

test('a careful starting knight crosses both ways unhurt on every difficulty', () => {
  for (const name of names) for (const dir of [1, -1]) {
    const level = at(name), label = name + (dir > 0 ? ' out' : ' back')
    let harm = 0
    const note = () => harm++
    const build = (run, hurt) => startRun(level, { won: run.player.won, hurt, fell: hurt })
    const run = startRun(level, { hurt: note, fell: note, check: dir > 0 ? 0 : end, won: dir < 0 }), p = run.player
    // Out, they stop to cut the cord, and wait for the mat to finish unrolling.
    assert.ok(pickWay(run, dir, dir > 0 ? walk.bell.x - 1 : 0, build), label + ' stuck at ' + p.x.toFixed(1))
    if (dir > 0) {
      run.attack()
      step(run, walk.settled + 0.3)
      assert.ok(p.won && pickWay(run, dir, end, build), label + ' stuck at ' + p.x.toFixed(1))
    }
    assert.equal(harm, 0, label)
    assert.equal(p.check, dir > 0 ? end : 0, label)
  }
})

test('gaps are 2 to 3.9 m and rises at most 1.6 m, apart from the drums', () => {
  for (const way of [
    [landing, dock, ...pads.slice(0, 3), porch, rest], nests,
    [drums[0], rafts[0], ...pads.slice(3), rafts[1], drums[1]], [before, between, after], [sand, porch],
  ]) for (let i = 1; i < way.length; i++) {
    const gap = left(way[i]) - right(way[i - 1]), rise = Math.abs(way[i].y - way[i - 1].y)
    assert.ok(gap < 0.11 || gap >= 2 - 1e-9 && gap <= 3.9, way[i].part + ' gap ' + gap)
    assert.ok(rise <= 1.6, way[i].part + ' rise ' + rise)
  }
  assert.ok(nests[0].y - rest.y > 2.6, 'nobody reaches a nest without a drum')
})

test('bubbles run a full second ahead of every leap, always from the same place', () => {
  for (const name of names) for (const [i, pike] of at(name).leapers.entries()) {
    let warned = 0, leaps = 0, out = false
    for (let t = 0; t < 40; t += dt) {
      const spot = pike.path(t), bubbles = pike.bubbles(t)
      if (bubbles) warned += dt
      if (spot && !out) {
        leaps++
        // One may already be under way when the knight arrives, a long walk from here.
        const late = leaps === 1 && i
        assert.ok(late || Math.abs(warned - ahead) < 0.02, name + i + ' warned ' + warned)
        const start = pike.heads(t) > 0 ? pike.from : pike.to
        assert.ok(late || Math.hypot(spot[0] - start[0], spot[1] - start[1]) < 0.5)
      }
      if (spot) warned = 0
      out = !!spot
    }
    assert.ok(leaps > 7)
  }
  const gaps = names.map(name => at(name).leapers[0].every)
  assert.ok(gaps[0] > gaps[1] && gaps[1] > gaps[2])
})

test('a pike knocks a knight back, costs a heart only on Hard, and one swat sends it home', () => {
  for (const name of names) {
    let hits = 0
    // Jump at every moment from just before it comes up to just after it lands.
    for (let late = -0.3; late < 1; late += 0.05) {
      let lost = 0
      const run = startRun({ ...at(name), foes: [] }, { hurt: n => { lost += n } }), p = run.player, [pike] = run.leapers
      stand(run, landing, 6.8)
      until(run, () => pike.path(p.time - late))
      run.jump()
      until(run, () => p.shove || p.floor && p.vy === 0 && p.x > 7.5 || p.fall, 2, () => 1)
      assert.equal(lost, p.shove && name === 'hard' ? 1 : 0, name + late)
      if (p.shove) hits++
    }
    assert.ok(hits > 3 && hits < 20, name + ' ' + hits)
    // Swing as it comes up, and it isn't seen again until its next leap.
    const ready = startRun({ ...at(name), foes: [] }), q = ready.player
    stand(ready, landing, 6.6)
    until(ready, () => ready.leapers[0].out && ready.leapers[0].y > 0.2)
    q.safe = 0.6
    ready.attack()
    until(ready, () => ready.leapers[0].sent !== null, 0.5)
    const [pike] = ready.leapers, turn = pike.turn(q.time)
    while (pike.turn(q.time) === turn) {
      assert.ok(!pike.out)
      step(ready, dt)
    }
    until(ready, () => ready.leapers[0].out, 3)
  }
})

test('the first pads cannot drown anyone, and the deeper ones give fair warning', () => {
  const run = startRun(quiet, { fell: () => assert.fail('fell') }), p = run.player
  for (const pad of run.movers.slice(0, 3)) {
    stand(run, pad)
    step(run, 6)
    assert.ok(p.floor === run.level.ledges.find(l => l.part === 'sand') || p.floor === pad && pad.y > walk.bottom)
  }
  // Out again at either end.
  for (const [x, next] of [[28, porch], [16, dock]]) {
    const again = startRun(quiet)
    stand(again, sand, x)
    assert.ok(leap(again, next), next.part)
  }
  for (const n of [3, 4]) {
    let falls = 0
    const deep = startRun(quiet, { fell: () => falls++ }), pad = deep.movers[n], q = deep.player
    stand(deep, pad)
    step(deep, 0.3)
    assert.equal(pad.y, pad.rest)
    step(deep, 0.3)
    assert.ok(pad.y < pad.rest - 0.1, 'it has started down')
    // Long enough to land, look and jump.
    step(deep, 0.9)
    assert.ok(!falls && q.floor === pad)
    step(deep, 1)
    assert.equal(falls, 1)
    // It comes back up without them.
    step(deep, 3)
    assert.equal(pad.y, pad.rest)
  }
})

test('holding still when a Bittern lowers its beak always works, and moving costs hearts but never ground', () => {
  for (const name of names) for (const n of [0, 1]) for (const gap of [1.2, 2, 3, 5]) for (const side of [-1, 1]) {
    let lost = 0
    const run = startRun({ ...at(name), leapers: [] }, { hurt: h => { lost += h }, fell: () => assert.fail('fell') }), p = run.player, bird = run.foes[n]
    if (Math.abs(bird.x + side * gap - bird.ledge.x) > bird.ledge.width / 2 - 0.8) continue
    stand(run, bird.ledge, bird.x + side * gap)
    // Pace on the spot until it raises its head, then stop.
    const fidget = () => Math.floor(p.time * 16) % 2 ? 1 : -1
    until(run, () => bird.wind > 0, 12, fidget)
    step(run, 3)
    assert.ok(!lost && !bird.wind && !bird.rest, [name, n, gap, side].join(' '))
    until(run, () => lost, 20, fidget)
    assert.equal(lost, tuning.enemies.bittern.damage)
    assert.ok(bird.rest > 0 && p.floor === bird.ledge)
  }
})

// Run at a Bittern from the end of its deck. `act(run, bird, gap)` can jump, and returns which way to go.
function charge(name, n, dir, act) {
  let lost = 0
  const run = startRun({ ...at(name), leapers: [] }, { hurt: h => { lost += h } }), p = run.player, bird = run.foes[n]
  stand(run, bird.ledge, dir > 0 ? left(bird.ledge) + 0.3 : right(bird.ledge) - 0.3)
  // Nothing is ready to strike in the first moment of a visit.
  step(run, 1)
  let struck = null
  for (let i = 0; i < 4 / dt && struck === null; i++) {
    run.step(dt, act(run, bird, (bird.x - p.x) * dir) * dir, true, false)
    if (bird.rest > 0) struck = (bird.x - p.x) * dir
  }
  return { struck, lost }
}

test('a Bittern strikes before a running knight has got past it', () => {
  for (const name of names) for (const dir of [1, -1]) for (let lead = 1; lead < 3.3; lead += 0.2) {
    let jumped = false
    const { struck } = charge(name, 0, dir, (run, bird, gap) => {
      if (!jumped && gap < lead) { run.jump(); jumped = true }
      return 1
    })
    assert.ok(struck > 0 && struck < tuning.enemies.bittern.range, [name, dir, lead.toFixed(1), struck].join(' '))
  }
})

test('a running knight has time to see the beak come up and stop', () => {
  for (const name of names) for (const n of [0, 1]) for (const dir of [1, -1]) {
    let seen = 0
    const { lost } = charge(name, n, dir, (run, bird) => {
      if (bird.wind > 0) seen += dt
      return seen < 0.3 ? 1 : 0
    })
    assert.ok(seen && !lost, [name, n, dir].join(' '))
  }
})

test('the low road can be crossed both ways past the pike on every difficulty', () => {
  for (const name of names) for (const dir of [1, -1]) {
    let harm = 0
    const note = () => harm++, level = { ...at(name), foes: [] }
    const build = (run, hurt) => startRun(level, { hurt, fell: hurt })
    const run = startRun(level, { hurt: note, fell: note }), ends = dir > 0 ? rafts : [...rafts].reverse()
    stand(run, ends[0])
    assert.ok(pickWay(run, dir, ends[1].x - dir, build, { limit: 40 }), name + dir + ' stuck at ' + run.player.x.toFixed(1))
    assert.ok(!harm && run.player.floor === ends[1], name + dir)
  }
})

test('a Bittern can be beaten while its beak is stuck, and stays beaten', () => {
  setDifficulty('normal')
  const p = initial()
  arrive(p, stiltWalk.id, 0, 'stiltWalk')
  const run = startRun(tuned(walk, 'normal'), { foes: enlist(p), victory: f => defeat(p, f), strength: 2 }), [bird] = run.foes, k = run.player
  stand(run, porch, bird.x - 1.3)
  until(run, () => {
    k.safe = 1
    if (bird.rest > 0 && !k.swing) run.attack()
    return !bird.hp
  }, 30, () => bird.rest > 0 ? 0 : Math.floor(k.time * 6) % 2 ? 1 : -1)
  assert.deepEqual(enlist(p).map(f => !!f.gone), [true, false])
})

test('nothing notices or touches a knight at either end or at a lantern', () => {
  for (const name of names) for (const ledge of [landing, rest, after, far]) {
    // The pike in the first gap reaches the lip of the landing, but not the way in.
    const [from, to] = ledge === landing ? [-3, 4] : ledge === after ? [95, 98] : [left(ledge), Math.min(end + 2, right(ledge))]
    for (const x of [from + 0.05, (from + to) / 2, to - 0.05]) {
      const run = startRun(at(name), { hurt: () => assert.fail('hurt'), won: ledge === far }), p = run.player
      stand(run, ledge, x)
      for (let i = 0; i < 9 / dt; i++) {
        run.step(dt, 0, false, false)
        p.safe = 0
        assert.ok(!p.shove && run.foes.every(f => !f.awake), [name, ledge.part, x].join(' '))
      }
    }
  }
  assert.deepEqual(ledges.filter(l => l.checkpoint), [rest, after])
})

test('there is somewhere on the slotted deck that neither the pike nor a still Bittern can reach', () => {
  for (const name of names) {
    const run = startRun(at(name), { hurt: () => assert.fail('hurt') }), p = run.player
    stand(run, between, 84.2)
    for (let i = 0; i < 14 / dt; i++) {
      run.step(dt, 0, false, false)
      p.safe = 0
      assert.ok(!p.shove, name)
    }
  }
})

test('a drum throws the knight to the nests from either side, and the pads are a way past below', () => {
  for (const [drum, nest] of [[0, 0], [1, 2]]) for (const held of [true, false]) {
    const run = startRun(quiet), p = run.player, heard = drums[drum]
    stand(run, heard)
    run.step(dt, 0, held, false)
    assert.ok(p.drum === heard && p.vy > 14)
    const dir = Math.sign(nests[nest].x - heard.x)
    do run.step(dt, Math.abs(p.x - nests[nest].x) < 0.2 ? 0 : dir, held, false); while (!p.floor && !p.fall)
    assert.equal(p.floor, nests[nest])
  }
  // The low road, both ways, with the pike over the middle of it.
  const low = [rafts[0], ...[3, 4], rafts[1]]
  for (const order of [low, [...low].reverse()]) {
    const run = startRun(quiet, { fell: () => assert.fail('fell') }), spot = o => typeof o === 'number' ? run.movers[o] : o
    stand(run, order[0])
    for (const next of order.slice(1)) {
      const p = run.player, to = spot(next), dir = Math.sign(to.x - p.x)
      until(run, () => (p.x - (p.floor.x + dir * (p.floor.width / 2 - 0.15))) * dir >= 0, 3, () => dir)
      run.jump()
      do run.step(dt, Math.abs(to.x - p.x) < 0.2 ? 0 : dir, true, false); while (!p.floor && !p.fall)
      assert.equal(p.floor, to)
    }
  }
  // Out of the low road at each end, straight over the drum or by way of it.
  for (const [from, out, dir] of [[rafts[1], before, 1], [rafts[0], rest, -1]]) {
    const run = startRun(quiet), p = run.player
    stand(run, from)
    until(run, () => (p.x - (from.x + dir * (from.width / 2 - 0.15))) * dir >= 0, 3, () => dir)
    run.jump()
    until(run, () => p.floor === out, 4, () => dir)
  }
})

test('the mat unrolls from the cord outward, and stays down for a later visit', () => {
  const run = startRun(quiet, { fell: () => assert.fail('fell') }), p = run.player, mat = run.movers.filter(m => m.part === 'mat')
  stand(run, after, walk.bell.x - 1)
  assert.ok(mat.every(m => m.y < walk.bottom))
  run.attack()
  until(run, () => p.won)
  const order = []
  for (let i = 0; i < walk.settled / dt; i++) {
    run.step(dt, 0, false, false)
    for (const m of mat) if (m.y > 0 && !order.includes(m)) order.push(m)
  }
  assert.deepEqual(order, mat)
  assert.ok(Math.abs(left(mat[0]) - right(after)) < 1e-9 && Math.abs(right(mat.at(-1)) - left(far)) < 1e-9)
  // Nobody can outrun it, as it goes faster than the knight.
  const race = startRun(quiet, { fell: () => assert.fail('fell') })
  stand(race, after, walk.bell.x - 1)
  race.attack()
  until(race, () => race.player.x >= end, 8, () => 1)
  const later = startRun(quiet, { won: true, check: end })
  until(later, () => later.player.x < 97, 8, () => -1)
})

test('the cord can be cut from the far side too, for a knight who comes back over the High Boards first', () => {
  const run = startRun(quiet, { check: end, facing: -1, fell: () => assert.fail('fell') }), { player } = run
  until(run, () => player.x < walk.secondLever.x + 1.5, 4, () => -1)
  assert.ok(run.nearBell() && player.floor === far && !player.won)
  run.attack()
  until(run, () => player.won, 1)
  until(run, () => player.power > walk.settled, 4)
  until(run, () => player.x < 97, 6, () => -1)
  // It's made fast on the boards themselves, out of reach of the chest, the sheet and anybody on the other side.
  const { x, y } = walk.secondLever
  assert.ok(y === far.y && x > left(far) + 0.4 && walk.chest.x - x > 1.6 && Math.abs(x - walk.bell.x) > 8)
})

test('a fall costs one heart and returns to the last end or lantern', () => {
  for (const [ledge, home] of [[landing, 0], [after, after.x]]) {
    let falls = 0
    const run = startRun(quiet, { fell: () => falls++ }), p = run.player
    stand(run, ledge, right(ledge) - 0.3)
    until(run, () => falls, 4, () => p.fall ? 0 : 1)
    assert.deepEqual([falls, p.x, p.check], [1, home, home])
  }
})

test('the walk joins the landing to the stair up to the High Boards', () => {
  const p = initial()
  arrive(p, 57, 0, 'southSteps')
  crossPath(p, exits(57).find(o => o.path === 'stiltWalk'))
  assert.deepEqual([p.zone, p.entrance, p.s], [stiltWalk.id, 'stiltWalk', 0])
  assert.ok(accessible(p, stiltWalk.id) && mapLinks(p).some(([key]) => key === 'stiltWalk'))
  assert.deepEqual(exits(stiltWalk.id).map(o => o.path), ['stiltWalk', 'highStair'])
  assert.equal(sideExit(stiltWalk.id, -1.3, landing).path, 'stiltWalk')
  assert.ok(!sideExit(stiltWalk.id, end + 0.9, far))
  assert.equal(sideExit(stiltWalk.id, end + 1.3, far).path, 'highStair')
  assert.deepEqual(restore(structuredClone(p)), p)
  crossPath(p, exits(stiltWalk.id)[0])
  assert.deepEqual([p.zone, p.entrance], [57, 'stiltWalk'])
  // Coins stand over something, so that nobody has to guess.
  const deckAt = x => [...ledges, ...movers].some(l => Math.abs(x - l.x) < l.width / 2 + 2)
  for (const o of points(stiltWalk.id).filter(o => o.type === 'coin')) assert.ok(deckAt(o.s) || o.s > 98 && o.s < 110, o.id)
})
