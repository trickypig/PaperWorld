import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group, Vector3 } from 'three'
import { startRun } from '../src/side/run.js'
import { hazardView } from '../src/side/hazards.js'
import { slateScenery } from '../src/side/levels/slateSteps/scenery.js'
import { touches } from '../src/side/boulders.js'
import { enlist } from '../src/side/enlist.js'
import { sideExit } from '../src/side/exits.js'
import { slateSteps } from '../src/side/levels/slateSteps/area.js'
import { end, ledges, resting, steps } from '../src/side/levels/slateSteps/level.js'
import { tuned } from '../src/side/levels/index.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { tuning } from '../src/tuning.js'
import { leap, pickWay } from './sideMoves.js'
import { accessible, arrive, checkpoint, crossPath, defeat, foes, gone, initial, onMainRoad, points, progress } from '../src/story.js'
import { exits, mapLinks, positions } from '../src/clearings/layout.js'
import { regionOf } from '../src/game/map/atlas.js'
import { restore } from '../src/game/save.js'

const dt = 1 / 120, names = Object.keys(difficulties)
afterEach(() => setDifficulty('easy'))
const at = name => { setDifficulty(name); return tuned(steps, name) }
const only = part => ledges.find(l => l.part === part)
const [landing, one, nook, two, hood, shelf, terrace, middle, three, crest, brink, ridge] =
  ['landing', 'one', 'nook', 'two', 'hood', 'shelf', 'terrace', 'middle', 'three', 'crest', 'brink', 'ridge'].map(only)
const left = l => l.x - l.width / 2, right = l => l.x + l.width / 2
const step = (run, seconds, dir = 0) => { for (let i = 0; i < Math.round(seconds / dt); i++) run.step(dt, dir, false, false) }
const stand = (run, ledge, x = ledge.x) => Object.assign(run.player, { x, y: ledge.y, vy: 0, floor: ledge })
function strike(run) {
  const p = run.player
  while (!run.nearBell()) run.step(dt, Math.sign(steps.bell.x - p.x), false, false)
  run.attack()
  step(run, 0.4)
  assert.ok(p.won)
}

test('a careful starting knight crosses both ways on every difficulty, past every boulder and crab', () => {
  for (const name of names) for (const dir of [1, -1]) {
    const level = at(name), label = name + (dir > 0 ? ' up' : ' down')
    let harm = 0
    const options = { hurt: () => harm++, fell: () => harm++ }
    const build = (run, hurt) => startRun(level, { won: run.player.won, hurt, fell: hurt })
    const run = startRun(level, { ...options, check: dir > 0 ? 0 : end, won: dir < 0 }), p = run.player
    if (dir > 0) {
      assert.ok(pickWay(run, 1, crest.x, build), label + ' stuck at ' + p.x.toFixed(1))
      strike(run)
      step(run, steps.settled + 0.6)
      assert.ok(pickWay(run, 1, end, build), label + ' stuck at ' + p.x.toFixed(1))
    } else assert.ok(pickWay(run, -1, 0, build), label + ' stuck at ' + p.x.toFixed(1))
    assert.equal(harm, 0, label)
    assert.equal(p.check, dir > 0 ? end : 0, label)
    assert.ok(run.foes.length === 2 && run.foes.every(f => f.hp), label + ' leaves both crabs standing')
  }
})

test('gaps are 2 to 3.9 m and rises at most 1.6 m, except the gap past the crest', () => {
  const way = [landing, one, two, hood, shelf, terrace, middle, three, crest, brink]
  for (let i = 1; i < way.length; i++) {
    const gap = left(way[i]) - right(way[i - 1]), rise = way[i].y - way[i - 1].y
    assert.ok(gap <= 1e-9 || (gap >= 2 && gap <= 3.9), way[i].part + ' gap ' + gap)
    assert.ok(rise >= -1e-9 && rise <= 1.6 + 1e-9, way[i].part + ' rise ' + rise)
  }
  assert.ok(Math.abs(left(ridge) - right(brink) - 9) < 1e-9)
  assert.ok(ridge.y - landing.y > 8.5)
  assert.ok(one.y - nook.y <= 1.6)
})

test('nobody walks, jumps or is pushed into the rock', () => {
  const run = startRun({ ...steps, boulders: [], foes: [] }), p = run.player
  for (const [ledge, wall] of [[two, left(shelf)], [three, left(crest)]]) {
    stand(run, ledge, wall - 1)
    step(run, 1, 1)
    assert.ok(p.x < wall && p.floor === ledge, ledge.part + ' at ' + p.x)
    run.jump()
    for (let i = 0; i < 0.3 / dt; i++) { run.step(dt, 1, false, false); assert.ok(p.x < wall || p.y >= only(ledge === two ? 'shelf' : 'crest').y - 0.13) }
  }
  // Down a pit, the far wall stops the knight's drift.
  stand(run, landing, right(landing) - 0.1)
  for (let i = 0; i < 2 / dt && !p.fall; i++) { run.step(dt, 1, false, false); if (!p.fall && p.y < 0) assert.ok(p.x < left(one)) }
  assert.ok(p.fall)
})

test('no jump or dodge crosses the last gap until the wedge is struck', () => {
  let furthest = 0
  for (const [from, dir] of [[brink, 1], [ridge, -1]])
    for (let back = 0; back < 3.4; back += 0.2) for (let roll = 0; roll <= 48; roll += 3) {
      const run = startRun(steps), p = run.player
      stand(run, from, from.x + dir * (from.width / 2 - back))
      if (roll) { run.dodge(dir); assert.ok(p.roll) }
      for (let i = 0; i < roll; i++) run.step(dt, dir, true, false)
      run.jump()
      for (let i = 0; i < 200 && !p.fall; i++) {
        run.step(dt, dir, true, false)
        assert.ok(!p.floor || p.floor === from, [from.part, back, roll, p.floor?.part].join(' '))
        if (p.y >= from.y) furthest = Math.max(furthest, (p.x - from.x) * dir - from.width / 2)
      }
    }
  assert.ok(9 - furthest > 1.5, 'jumps ' + furthest.toFixed(2))
})

test('the wedge drops the last boulder into the gap, with a 3.2 m jump on each side', () => {
  const run = startRun(steps), [last] = run.movers, heard = []
  assert.ok(last.y - brink.y > 2.7, 'nobody can climb it in the loader')
  step(run, 3)
  const [x, y] = [last.x, last.y]
  assert.deepEqual([x, y], steps.movers[0].path(0))
  const struck = startRun(steps, { sound: kind => heard.push(kind) }), [stone] = struck.movers
  stand(struck, crest)
  strike(struck)
  step(struck, steps.settled + 0.5)
  assert.ok(heard.includes('crash'))
  assert.deepEqual([stone.x, stone.y], resting)
  for (const gap of [resting[0] - stone.width / 2 - right(brink), left(ridge) - resting[0] - stone.width / 2]) assert.ok(Math.abs(gap - 3.2) < 1e-9)
  assert.ok(ridge.y - resting[1] <= 1.6 && resting[1] < brink.y)
  // From then on it stays, and the loader is empty.
  const later = startRun(steps, { won: true })
  assert.deepEqual([later.movers[0].x, later.movers[0].y], resting)
  step(later, 15)
  assert.deepEqual([later.movers[0].x, later.movers[0].y], resting)
  assert.ok(later.boulders.filter(b => b.loader).every(b => !b.out) && later.boulders.some(b => b.out))
  for (const [from, to] of [[brink, ridge], [ridge, brink]]) {
    stand(later, from)
    assert.ok(leap(later, later.movers[0]) && leap(later, to))
  }
})

test('the last boulder harms nobody as it rolls off, wherever they stand', () => {
  for (let x = left(brink) + 0.1; x < right(brink); x += 0.4) {
    let harm = 0
    const run = startRun(steps, { hurt: () => harm++, fell: () => harm++ }), p = run.player
    stand(run, brink, x)
    p.won = true
    step(run, 4)
    assert.ok(!harm && p.floor === brink && Math.abs(p.x - x) < 0.01, 'at ' + x)
  }
})

test('no crab notices, and no boulder touches, a knight at either end or at a lantern', () => {
  for (const name of names) for (const ledge of [landing, terrace, crest, brink, ridge])
    for (const x of [Math.max(-3, left(ledge) + 0.05), ledge.x, Math.min(end + 2, right(ledge) - 0.05)]) {
      let harm = 0
      const run = startRun(at(name), { hurt: () => harm++ }), p = run.player
      stand(run, ledge, x)
      for (let i = 0; i < 12 / dt; i++) {
        run.step(dt, 0, false, false)
        p.safe = 0
        assert.ok(!p.shove && run.foes.every(f => !f.awake), [name, ledge.part, x].join(' '))
      }
      assert.equal(harm, 0, [name, ledge.part, x].join(' '))
    }
  assert.deepEqual(ledges.filter(l => l.checkpoint), [terrace, crest])
})

test('landings have 3 m clear of a waiting crab', () => {
  const run = startRun(steps)
  assert.deepEqual(run.foes.map(f => f.ledge), [shelf, middle])
  for (const f of run.foes) for (const edge of [left(f.ledge), right(f.ledge)]) assert.ok(Math.abs(f.x - edge) > 3 + 0.85)
})

test('the first shove cannot cost a heart, from anywhere on the shelf', () => {
  for (const name of ['easy', 'normal']) for (const boots of [false, true]) for (let x = left(shelf) + 0.1; x < right(shelf); x += 0.25) {
    let falls = 0
    const run = startRun(at(name), { boots, fell: () => falls++ }), [crab] = run.foes, p = run.player
    if (Math.abs(crab.x - x) < 1) continue
    stand(run, shelf, x)
    for (let i = 0; i < 12 / dt && !p.shove; i++) run.step(dt, 0, false, false)
    assert.ok(p.shove, name + ' shoved from ' + x)
    // Hold on toward the drop, the worst thing to do.
    const way = Math.sign(p.x - crab.x)
    for (let i = 0; i < 0.6 / dt; i++) run.step(dt, p.floor ? 0 : way, false, false)
    assert.ok(!falls && p.floor && [hood, shelf, terrace, two].includes(p.floor), name + ' from ' + x + ' ends on ' + p.floor?.part)
  }
})

test('a crab at home is safe under the bounce, and one drawn onto either scuff is flattened', () => {
  for (const name of names) {
    const level = at(name), home = startRun(level)
    stand(home, terrace)
    step(home, 40)
    assert.ok(home.foes.every(f => f.hp), name)
    const upper = level.boulders.find(b => b.loader), scuffs = upper.scuffs.filter(([, y]) => y === middle.y)
    assert.equal(scuffs.length, 2)
    for (const [x] of scuffs) {
      const won = [], run = startRun(level, { victory: f => won.push(f) }), crab = run.foes[1]
      // Stand past the scuff, near enough to hold it there, and keep out of harm.
      const side = Math.sign(x - middle.x)
      for (let i = 0; i < 30 / dt && crab.hp; i++) {
        Object.assign(run.player, { x: x + side * 1.8, y: middle.y, vy: 0, floor: middle, shove: 0, safe: 1 })
        run.step(dt, 0, false, false)
      }
      assert.deepEqual(won, [crab], name + ' at ' + x)
    }
  }
})

test('whoever follows the Star Mite over the edge lands on its shelf, finds the coins and can climb back', () => {
  const quiet = { ...steps, boulders: [] }
  // Over either edge at a run with the key held down, at a dodge, or letting go at any point on the way.
  for (const [from, dir] of [[one, 1], [two, -1]]) for (const dodge of [false, true]) for (let hold = 0.2; hold < 1.6; hold += 0.1) {
    const label = `${from.part} ${dodge ? 'dodge' : 'run'} ${hold.toFixed(1)}`
    const run = startRun(quiet, { fell: () => assert.fail('fell from ' + label) }), p = run.player
    stand(run, from, from.x + dir * (from.width / 2 - 0.4))
    if (dodge) run.dodge(dir)
    step(run, hold, dir)
    step(run, 1)
    // A dodge off the higher side can carry right across to the first step.
    assert.ok(p.floor === nook || dodge && from === two && p.floor === one, label)
  }
  const run = startRun(quiet), p = run.player
  stand(run, one, right(one) - 0.4)
  step(run, 1.5, 1)
  step(run, 1, -1)
  assert.equal(p.collected, 3)
  assert.ok(leap(run, one))
  // Boulders cross above all of it.
  for (let x = left(nook) + 0.25; x < right(nook); x += 0.5) {
    const under = startRun(at('hard'), { hurt: () => assert.fail('hit on the shelf at ' + x) })
    stand(under, nook, x)
    for (let i = 0; i < 15 / dt; i++) { under.step(dt, 0, false, false); under.player.safe = 0 }
  }
})

test('the Star Mite lands on the shelf and turns back into the crack between the rocks', () => {
  const scene = new Group(), run = startRun(steps), draw = slateScenery(scene, run), mite = scene.getObjectByName('mite')
  const seen = []
  for (let t = 0; t < 7; t += 0.02) {
    run.player.time = t
    draw(0.02, false)
    if (mite.visible) seen.push([mite.position.x, mite.position.y])
  }
  const down = seen.filter(([, y]) => Math.abs(y - nook.y) < 0.05).map(([x]) => x), turn = down.indexOf(Math.max(...down))
  assert.ok(down[turn] > left(nook) + 0.8 && down[turn] < nook.x, 'turns at ' + down[turn])
  assert.ok(turn < down.length - 10 && down.at(-1) < left(nook) + 0.3, 'last seen on the shelf at ' + down.at(-1))
  const [x, y] = seen.at(-1)
  assert.ok(Math.abs(x - left(nook)) < 0.2 && y < nook.y - 0.4, 'goes in at ' + [x, y])
  // Without motion it waits on the shelf.
  draw(0.02, true)
  assert.ok(mite.visible && Math.abs(mite.position.y - nook.y) < 0.01 && mite.position.x > left(nook))
})

test('every coin can be reached, and a reload never offers one twice', () => {
  const tops = [...ledges, { x: resting[0], y: resting[1], width: 2.6 }]
  for (const [x, y] of steps.coins)
    assert.ok(tops.some(o => Math.abs(x - o.x) < o.width / 2 + 2.4 && y - o.y > 0.5 && y - o.y < 3.6), x + ',' + y)
  assert.equal(new Set(steps.coins.map(String)).size, steps.coins.length)
})

test('difficulty changes only the boulders, and scuffs stay where they were', () => {
  const versions = names.map(at)
  for (const level of versions) {
    for (const key of ['ledges', 'coins', 'bell', 'bottom', 'end', 'movers', 'foes', 'settled']) assert.equal(level[key], steps[key])
    assert.deepEqual(level.boulders[0].scuffs, steps.boulders[0].scuffs)
  }
  assert.deepEqual(versions.map(l => l.boulders[0].damage), [1, 1, 2])
  // How long a stretch of path stays clear between boulders.
  const clear = versions.map(l => { const times = []; let was = false; for (let t = 0; t < 40; t += dt) { const now = l.boulders.some(b => b.path(t) && touches({ x: b.path(t)[0], y: b.path(t)[1] }, { x: 28, y: two.y })); if (now && !was) times.push(t); was = now } return times[2] - times[1] })
  assert.ok(clear[0] > clear[1] && clear[1] > clear[2] && clear[2] > 3, clear.join(' '))
})

test('the signs explain the scuffs, the crab, the wedge and the closed ridge', () => {
  const read = (ledge, options) => { const run = startRun(steps, options); stand(run, ledge, Math.min(end, ledge.x)); return run.sign() }
  assert.match(read(landing), /scuffs/i)
  assert.match(read(shelf), /slates/i)
  const [, second] = startRun(steps).foes
  assert.equal(read(shelf, { foes: [second] }), undefined)
  assert.match(read(brink), /wedge/)
  assert.doesNotMatch(read(brink, { won: true }) ?? '', /wedge/)
  assert.match(read(ridge), /closed for now/)
})

test('the level matches its area, and has room to turn around at both ends', () => {
  assert.equal(slateSteps.length, end)
  assert.deepEqual(slateSteps.points, [['bell', 0, steps.bell.x]])
  assert.equal(slateSteps.healthArea, 1)
  assert.deepEqual(slateSteps.foes.map(([type, x, s]) => ({ type, x: s })), steps.foes)
  assert.deepEqual(slateSteps.enemies, steps.foes.map(f => f.type))
  assert.ok(steps.bell.built && steps.bell.sound !== 'bell')
  for (const text of [slateSteps.goal, slateSteps.onward, steps.directions, steps.hint, steps.rung, steps.verb]) {
    assert.ok(text)
    assert.doesNotMatch(text, /bell/i)
  }
  for (const [ledge, x] of [[landing, 0], [ridge, end]]) for (const side of [-2, 2]) assert.ok(Math.abs(x + side - ledge.x) < ledge.width / 2)
})

const ledge = 52, stairs = 53
const reload = p => restore(JSON.parse(JSON.stringify(p)))

test('Hogback opens onto the steps and back, keeping hearts and tonics', () => {
  const p = { ...initial(), hp: 2, potions: 0 }
  arrive(p, ledge, 0, 'ridgeClimb')
  crossPath(p, exits(ledge).find(o => o.path === 'slateStair'))
  assert.deepEqual([p.zone, p.check, p.entrance, p.hp, p.potions], [stairs, 0, 'slateStair', 2, 0])
  assert.ok(p.paths.slateStair && accessible(p, stairs) && !onMainRoad(stairs))
  assert.deepEqual(reload(p), p)
  assert.equal(sideExit(stairs, 0), undefined)
  crossPath(p, sideExit(stairs, -1.3))
  assert.deepEqual([p.zone, p.entrance, p.hp], [ledge, 'slateStair', 2])
  // The ridge isn't built yet.
  assert.equal(sideExit(stairs, end + 1.5), undefined)
  assert.ok(slateSteps.entrances.ridgeTop.barred)
})

test('it is on the Old Quarry sheet, with its route drawn once walked', () => {
  const p = initial()
  assert.equal(regionOf(stairs), 'quarry')
  assert.deepEqual(positions.get(stairs), [5, 1])
  assert.ok(!mapLinks(p).some(([key]) => key === 'slateStair'))
  p.paths.slateStair = true
  assert.ok(mapLinks(p).some(([key]) => key === 'slateStair'))
})

test('the wedge, a beaten crab and the lantern survive a reload', () => {
  const p = initial()
  arrive(p, stairs, 0, 'slateStair')
  assert.deepEqual(foes(stairs).map(f => f.id), ['53-0', '53-1'])
  setDifficulty('normal')
  assert.deepEqual(enlist(p).map(f => [f.type, f.id, f.x, f.hp, f.max, f.gone]), [
    ['slateCrab', '53-0', steps.foes[0].x, 4, 4, false], ['slateCrab', '53-1', steps.foes[1].x, 4, 4, false],
  ])
  defeat(p, foes(stairs)[0])
  p.flags[points(stairs).find(o => o.type === 'bell').id] = true
  Object.assign(p, { check: crest.x, s: crest.x + 3, x: 0 })
  const back = reload(p)
  assert.deepEqual([back.check, back.zone], [crest.x, stairs])
  assert.ok(gone(back, foes(stairs)[0]) && !gone(back, foes(stairs)[1]))
  const run = startRun(steps, { check: back.check, won: true, foes: enlist(back) })
  assert.deepEqual(run.foes.map(f => f.id), ['53-1'])
  assert.deepEqual([run.player.x, run.player.floor], [crest.x, crest])
  assert.match(progress(back)[1], /Left to Hogback Ledge/)
  assert.deepEqual(checkpoint(back), [stairs, crest.x, 'slateStair'])
  // Enough visits elsewhere, and it is back in its place.
  back.trips += tuning.respawn.visits
  arrive(back, ledge, 0, 'slateStair')
  arrive(back, stairs, 0, 'slateStair')
  assert.ok(enlist(back).every(f => !f.gone))
})

const finite = scene => scene.traverse(o => {
  assert.ok([...o.position.toArray(), ...o.scale.toArray(), o.rotation.x, o.rotation.y, o.rotation.z].every(Number.isFinite), o.name)
  const at = o.geometry?.attributes.position?.array
  if (at) for (const v of at) if (!Number.isFinite(v)) assert.fail('a corner of ' + o.name)
})

test('the steps are drawn with their landmarks, and move with and without motion', () => {
  for (const reduce of [false, true]) {
    const scene = new Group(), run = startRun(at('normal')), animate = slateScenery(scene, run), draw = hazardView(scene, run)
    for (const name of ['chute', 'loader', 'wedge', 'last', 'scuffs', 'mite', 'boulder', 'pebbles', 'slateCrab']) assert.ok(scene.getObjectByName(name), name)
    finite(scene)
    const frames = seconds => {
      for (let t = 0; t < seconds; t += 0.05) {
        step(run, 0.05)
        animate(0.05, reduce)
        draw(0.05, run.player.time, reduce)
      }
      scene.traverse(o => assert.ok(o.position.toArray().every(Number.isFinite), o.name))
    }
    frames(12)
    // Warned, turned around, struck, then flattened.
    stand(run, shelf, 39.6)
    frames(1.2)
    run.player.safe = 9
    stand(run, shelf, 43)
    run.attack()
    frames(2)
    run.foes[0].hp = 0
    stand(run, terrace)
    // Hold the second one on a scuff until a boulder comes down on it.
    for (let i = 0; i < 200 && run.foes[1].hp; i++) {
      run.foes[1].x = 60.6
      frames(0.05)
    }
    assert.ok(!run.foes[1].hp && run.foes[1].flat > 0)
    frames(2)
    stand(run, brink, steps.bell.x)
    run.player.won = true
    frames(5)
    const last = scene.getObjectByName('last')
    assert.ok(Math.abs(last.position.x - resting[0]) < 0.01)
    assert.ok(!scene.getObjectByName('wedge').visible)
  }
})

test('boulders and their pebbles are drawn where they are, and the crab faces where it looks', () => {
  const scene = new Group(), run = startRun(at('easy'), { hurt() {} }), draw = hazardView(scene, run), named = name => { const all = []; scene.traverse(o => o.name === name && all.push(o)); return all }
  stand(run, landing)
  for (let i = 0; i < 200; i++) {
    step(run, 0.05)
    draw(0.05, run.player.time, true)
    named('boulder').forEach((mesh, n) => {
      const b = run.boulders[n]
      assert.equal(mesh.visible, b.out)
      if (b.out) assert.ok(Math.hypot(mesh.position.x - b.x, mesh.position.y - b.y) < 1e-6)
    })
    named('pebbles').forEach((stones, n) => { if (run.boulders[n].pebbles) assert.ok(stones.visible) })
  }
  const [crab] = named('slateCrab'), way = new Vector3()
  const looks = () => new Vector3(0, 0, 1).applyQuaternion(crab.getWorldQuaternion(crab.quaternion.clone())).x
  assert.ok(looks() < -0.9, way + looks())
  Object.assign(run.foes[0], { facing: 1 })
  draw(0.05, run.player.time, true)
  assert.ok(looks() > 0.9)
  // Nothing at all on a level without either.
  const bare = new Group(), plain = startRun({ ...steps, foes: [], boulders: [] })
  hazardView(bare, plain)(0.05, 0, false)
  assert.equal(bare.children.length, 0)
})
