import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Box3, Group, Raycaster, Vector3 } from 'three'
import { hazardView } from '../src/side/hazards.js'
import { ridgeScenery } from '../src/side/levels/brokenRidge/scenery.js'
import { sceneries } from '../src/side/levels/scenery.js'
import { startRun } from '../src/side/run.js'
import { touches } from '../src/side/boulders.js'
import { brokenRidge } from '../src/side/levels/brokenRidge/area.js'
import { chest, end, landing as foot, ledges, ridge } from '../src/side/levels/brokenRidge/level.js'
import { tuned } from '../src/side/levels/index.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { leap, pickWay } from './sideMoves.js'
import { enlist } from '../src/side/enlist.js'
import { sideExit } from '../src/side/exits.js'
import { accessible, arrive, checkpoint, crossPath, defeat, foes, gone, initial, onMainRoad, pathOpen, points, progress } from '../src/story.js'
import { exits, mapLinks, positions } from '../src/clearings/layout.js'
import { regionOf } from '../src/game/map/atlas.js'
import { restore } from '../src/game/save.js'

const dt = 1 / 120, names = Object.keys(difficulties)
afterEach(() => setDifficulty('easy'))
const at = name => { setDifficulty(name); return tuned(ridge, name) }
const only = part => ledges.find(l => l.part === part)
const [landing, pit, track, sump, siding, block, halt, long, first, second, top, perch, crown, spit] =
  ['landing', 'catch', 'track', 'sump', 'siding', 'block', 'halt', 'long', 'first', 'second', 'top', 'perch', 'crown', 'spit'].map(only)
const left = l => l.x - l.width / 2, right = l => l.x + l.width / 2
const step = (run, seconds, dir = 0) => { for (let i = 0; i < Math.round(seconds / dt); i++) run.step(dt, dir, true, false) }
const stand = (run, ledge, x = ledge.x) => Object.assign(run.player, { x, y: ledge.y, vy: 0, floor: ledge, shove: 0 })
function until(run, ready, limit = 15, act = () => 0) {
  for (let i = 0; i < limit / dt; i++) {
    if (ready()) return i * dt
    run.step(dt, act() ?? 0, true, false)
  }
  assert.fail('waited too long')
}
const rushing = f => !!f.charge && !f.wind && !f.charge.rest
function release(run) {
  const p = run.player
  stand(run, spit, ridge.bell.x - 1)
  run.attack()
  step(run, 0.4)
  assert.ok(p.won)
}

test('a careful starting knight crosses both ways on every difficulty, past every hog, crab and boulder', () => {
  for (const name of names) for (const dir of [1, -1]) {
    const level = at(name), label = name + (dir > 0 ? ' out' : ' back')
    let harm = 0
    const options = { hurt: () => harm++, fell: () => harm++ }
    const build = (run, hurt) => startRun(level, { won: run.player.won, hurt, fell: hurt })
    const run = startRun(level, { ...options, check: dir > 0 ? 0 : foot, won: dir < 0 }), p = run.player
    assert.ok(pickWay(run, dir, dir > 0 ? end : 0, build, { sight: 1.5 }), label + ' stuck at ' + p.x.toFixed(1))
    assert.equal(harm, 0, label)
    assert.equal(p.check, dir > 0 ? end : 0, label)
  }
})

test('gaps are 2 to 3.9 m and rises at most 1.6 m', () => {
  const way = [landing, track, siding, halt, long, first, second, top, perch, crown, spit]
  for (let i = 1; i < way.length; i++) {
    const gap = left(way[i]) - right(way[i - 1]), rise = way[i].y - way[i - 1].y
    assert.ok(Math.abs(gap) <= 1e-9 || (gap >= 2 && gap <= 3.9), way[i].part + ' gap ' + gap)
    assert.ok(rise >= -1e-9 && rise <= 1.6 + 1e-9, way[i].part + ' rise ' + rise)
  }
  assert.ok(block.solid && block.y - track.y <= 1.6 && Math.abs(left(block) - left(siding)) < 1e-9)
  assert.ok(spit.y - landing.y > 8)
  // Out of a pit that has a floor, back the way they came.
  for (const [low, up] of [[pit, landing], [pit, track], [sump, track]]) {
    const run = startRun({ ...ridge, foes: [], boulders: [] })
    stand(run, low)
    assert.ok(leap(run, up), low.part + ' to ' + up.part)
  }
})

test('the first hog can never cost a heart on Easy or Normal with its first shove, from anywhere on its ledge', () => {
  for (const name of ['easy', 'normal']) for (const boots of [false, true]) for (let x = left(track) + 0.1; x < right(track); x += 0.2) {
    let harm = 0
    const run = startRun(at(name), { boots, fell: () => harm++, hurt: () => harm++ }), [hog] = run.foes, p = run.player
    if (Math.abs(hog.x - x) < 1.1) continue
    stand(run, track, x)
    until(run, () => p.shove)
    const way = Math.sign(p.x - hog.x)
    // Hold on toward the drop, the worst thing to do.
    step(run, 0.3, way)
    until(run, () => p.floor || p.fall, 2, () => way)
    assert.ok(!harm && [landing, pit, track, sump].includes(p.floor), name + ' from ' + x.toFixed(1) + ' ends on ' + p.floor?.part)
  }
})

test('the second hog cannot push anyone off its ledge', () => {
  for (const name of names) for (let x = right(block) + 0.25; x < right(siding) - 0.2; x += 0.3) {
    const run = startRun(at(name), { fell: () => assert.fail('fell from ' + x) }), hog = run.foes[1], p = run.player
    if (Math.abs(hog.x - x) < 1.1) continue
    stand(run, siding, x)
    for (let i = 0; i < 9 / dt; i++) {
      run.step(dt, 0, false, false)
      assert.ok([siding, block].includes(p.floor) || p.y >= siding.y && p.x > left(block) && p.x < right(siding), name + ' from ' + x + ' at ' + p.x)
    }
  }
})

test('nobody notices, and no boulder touches, a knight at either end or at a lantern', () => {
  for (const name of names) for (const ledge of [landing, halt, perch, crown, spit])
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
  assert.deepEqual(ledges.filter(l => l.checkpoint), [halt, perch])
  assert.ok(foot > left(spit) + 1 && end + 2 < right(spit))
})

test('landings have 3 m clear of a waiting hog or crab', () => {
  const run = startRun(ridge)
  assert.deepEqual(run.foes.map(f => [f.type, f.ledge.part]), [['shovehog', 'track'], ['shovehog', 'siding'], ['slateCrab', 'long'], ['shovehog', 'long'], ['shovehog', 'top']])
  for (const f of run.foes) for (const edge of [left(f.ledge), right(f.ledge)]) assert.ok(Math.abs(f.x - edge) > 3 + 1, f.type + ' at ' + f.x)
})

test('a miss sends the first hog over onto the shelf below, and the second into its stop block', () => {
  for (const name of names) {
    const run = startRun(at(name)), [one, two] = run.foes, p = run.player
    stand(run, track, 13)
    until(run, () => rushing(one) && one.x - p.x < 4)
    run.jump()
    until(run, () => one.fall)
    until(run, () => one.z > 0)
    assert.ok(Math.abs(one.y - pit.y) < 0.3, name + ' lands at ' + one.y)
    stand(run, siding, 30)
    until(run, () => rushing(two) && two.x - p.x < 4)
    run.jump()
    until(run, () => two.charge?.dizzy)
    assert.ok(two.hp === two.max - 2 && Math.abs(two.x - 1 - right(block)) < 0.15, name)
  }
})

test('draw the third hog and it clears the crab away', () => {
  for (const name of names) {
    const beaten = [], run = startRun(at(name), { victory: f => beaten.push(f.n) }), [,, crab, hog] = run.foes, p = run.player
    // Far enough along to be seen, and back again before the crab arrives.
    stand(run, long, hog.x - 8.9)
    until(run, () => hog.wind > 0)
    for (let i = 0; i < 9 / dt && !beaten.length; i++) {
      const near = Math.abs(crab.x - p.x)
      if (p.floor && !p.shove && near < 4.2 && rushing(hog) && hog.x - crab.x < 2.2) run.jump()
      run.step(dt, p.x > left(long) + 1 && !rushing(hog) ? -1 : 0, true, false)
    }
    assert.deepEqual(beaten, [2], name + ' the crab goes first')
    until(run, () => hog.fall)
    assert.ok(beaten.includes(3) && p.floor !== null | p.y > long.y - 1, name)
  }
})

test('a hog at home is safe under the bounce, and one that runs into the wall can be flattened there', () => {
  for (const name of names) {
    const level = at(name), home = startRun(level)
    stand(home, perch)
    step(home, 40)
    assert.ok(home.foes.every(f => f.hp), name)
    const won = [], run = startRun(level, { victory: f => won.push(f) }), hog = run.foes[4], p = run.player
    // Hold it at the wall, where the boulders come out.
    for (let i = 0; i < 40 / dt && hog.hp; i++) {
      Object.assign(p, { x: right(top) - 0.3, y: top.y, vy: 0, floor: top, shove: 0, safe: 1 })
      run.step(dt, 0, false, false)
      if (hog.hp) assert.ok(hog.flat === 0)
    }
    assert.deepEqual(won, [hog], name)
  }
})

test('boulders never stop, and each one passes above the first lantern’s way up', () => {
  const run = startRun(at('easy'), { won: true })
  step(run, 20)
  assert.ok(run.boulders.some(b => b.out))
  // How long the middle step stays clear between them.
  const clear = names.map(name => {
    const level = at(name), times = []
    let was = false
    for (let t = 0; t < 40; t += dt) {
      const now = level.boulders.some(b => b.path(t) && touches({ x: b.path(t)[0], y: b.path(t)[1] }, { x: 82, y: second.y }))
      if (now && !was) times.push(t)
      was = now
    }
    return times[2] - times[1]
  })
  assert.ok(clear[0] > clear[1] && clear[1] > clear[2] && clear[2] > 3, clear.join(' '))
})

test('the tub is a bridge until the brake is released, and then runs down and back', () => {
  const run = startRun(ridge), [tub] = run.movers
  assert.ok(Math.abs(left(tub) - right(crown)) < 1e-9 && Math.abs(right(tub) - left(spit)) < 1e-9 && tub.y === spit.y)
  stand(run, crown, right(crown) - 1)
  let lowest = Infinity
  for (let i = 0; i < 1 / dt; i++) { run.step(dt, 1, false, false); lowest = Math.min(lowest, run.player.y) }
  assert.ok(run.player.floor === spit && lowest === spit.y, 'walks straight across')
  step(run, 5)
  assert.deepEqual([tub.x, tub.y], ridge.movers[0].path(0))
  release(run)
  const ys = []
  for (let i = 0; i < 40 / dt; i++) { run.step(dt, 0, false, false); ys.push(tub.y) }
  assert.ok(Math.min(...ys) < tub.exitBelow && tub.exitBelow < crown.y - 5)
  // Long enough at each end to step on or off.
  const held = y => { let best = 0, n = 0; for (const v of ys) { n = Math.abs(v - y) < 0.02 ? n + 1 : 0; best = Math.max(best, n) } return best * dt }
  assert.ok(held(spit.y) >= 2, 'top for ' + held(spit.y))
  // It never jumps.
  for (let i = 1; i < ys.length; i++) assert.ok(Math.abs(ys[i] - ys[i - 1]) < 0.12)
})

test('the tub carries a knight who stands still down and up again, from any spot on it', () => {
  // Right at the lip they are standing on the ridge as well, and stay there.
  for (const offset of [-1.4, -0.7, 0, 0.7, 1.4]) {
    const run = startRun(ridge, { won: true, check: foot, fell: () => assert.fail('fell at ' + offset) }), [tub] = run.movers, p = run.player
    Object.assign(p, { x: tub.x + offset, y: tub.y, floor: tub })
    let low = Infinity
    for (let i = 0; i < 14 / dt; i++) {
      run.step(dt, 0, false, false)
      // The rock beside it may nudge them in a little.
      assert.ok(p.floor === tub && Math.abs(p.x - tub.x - offset) < 0.15, offset + ' at ' + p.time)
      low = Math.min(low, p.y)
      // Out of the way of the spit before it slides beneath.
      if (p.x + 0.3 > left(spit) + 0.3) assert.ok(p.y + 1.9 < spit.y - 0.5 || p.y === spit.y || tub.x - tub.path(0)[0] < 0.3, 'bumps its head at ' + [p.x, p.y])
    }
    assert.ok(low < tub.exitBelow)
  }
})

test('the gap can be jumped both ways while the tub is away', () => {
  for (const [from, to, dir] of [[crown, spit, 1], [spit, crown, -1]]) {
    const run = startRun(ridge, { won: true, check: foot, fell: () => assert.fail('fell') }), [tub] = run.movers, p = run.player
    until(run, () => tub.y < 3)
    stand(run, from, from.x + dir * (from.width / 2 - 0.3))
    run.jump()
    step(run, 0.1, dir)
    until(run, () => p.floor, 3, () => dir)
    assert.equal(p.floor, to)
  }
})

test('every coin can be reached, and the chest stands clear of the brake and the rockfall', () => {
  for (const [x, y] of ridge.coins)
    assert.ok([...ledges, { x: 116.5, y: spit.y, width: 3 }].some(o => Math.abs(x - o.x) < o.width / 2 + 2.4 && y - o.y > 0.5 && y - o.y < 3.6), x + ',' + y)
  assert.equal(new Set(ridge.coins.map(String)).size, ridge.coins.length)
  assert.equal(chest.y, spit.y)
  assert.ok(chest.x - ridge.bell.x > 2 && chest.x < right(spit) - 4)
})

test('difficulty changes only the boulders, and scuffs stay where they were', () => {
  const versions = names.map(at)
  for (const level of versions) {
    for (const key of ['ledges', 'coins', 'bell', 'bottom', 'end', 'movers', 'foes', 'arrivals', 'chest']) assert.equal(level[key], ridge[key])
    assert.deepEqual(level.boulders[0].scuffs, ridge.boulders[0].scuffs)
  }
  assert.deepEqual(versions.map(l => l.boulders[0].damage), [1, 1, 2])
})

test('the signs explain the hog, the crab, the brake and the rockfall', () => {
  const read = (ledge, x, options) => { const run = startRun(ridge, options); stand(run, ledge, x); return run.sign() }
  assert.match(read(landing, 5), /turn/i)
  assert.match(read(siding, 29), /block|stop/i)
  assert.match(read(long, 51), /crab/i)
  assert.match(read(crown, 113), /brake/i)
  assert.doesNotMatch(read(crown, 113, { won: true }) ?? '', /brake/i)
  assert.match(read(spit, 125.6), /hammer/i)
  assert.match(read(spit, 125.6, { won: true }), /hammer/i)
  // Once the hog has gone, so has its advice.
  const hogs = startRun(ridge).foes.filter(f => f.n !== 0)
  assert.equal(read(track, 12, { foes: hogs.map(f => ({ ...f })) }), undefined)
})

test('the level matches its area, and has room to turn around at both ends', () => {
  assert.equal(brokenRidge.length, end)
  assert.deepEqual(brokenRidge.points, [['bell', 0, ridge.bell.x], ['chest', 0, chest.x]])
  assert.equal(brokenRidge.healthArea, 1)
  assert.deepEqual(brokenRidge.foes.map(([type, x, s]) => ({ type, x: s })), ridge.foes)
  assert.deepEqual(brokenRidge.enemies, ridge.foes.map(f => f.type))
  assert.ok(ridge.bell.built && ridge.bell.sound !== 'bell')
  for (const text of [brokenRidge.goal, brokenRidge.onward, ridge.directions, ridge.hint, ridge.rung, ridge.verb]) {
    assert.ok(text)
    assert.doesNotMatch(text, /bell/i)
  }
  for (const x of [-2, 2, foot - 1, end + 2]) assert.ok(ledges.some(l => l.x - l.width / 2 < x && l.x + l.width / 2 > x))
})

const camp = 42, place = 47, stairs = 53, brake = '47bell'
const reload = p => restore(JSON.parse(JSON.stringify(p)))
const tubAt = y => ({ ...ridge.movers[0], y })

test('Slate Steps opens onto the ridge and back, keeping hearts and tonics', () => {
  const p = { ...initial(), hp: 2, potions: 0 }
  arrive(p, stairs, 106, 'ridgeTop')
  crossPath(p, exits(stairs).find(o => o.path === 'ridgeTop'))
  assert.deepEqual([p.zone, p.check, p.entrance, p.hp, p.potions], [place, 0, 'ridgeTop', 2, 0])
  assert.ok(p.paths.ridgeTop && accessible(p, place) && !onMainRoad(place))
  assert.deepEqual(reload(p), p)
  assert.match(progress(p)[1], /ore slide/)
  assert.equal(sideExit(place, 0, ledges[0]), undefined)
  // Frostpeak is past the rockfall.
  assert.equal(sideExit(place, end + 2, spit), undefined)
  crossPath(p, sideExit(place, -1.3, ledges[0]))
  assert.deepEqual([p.zone, p.entrance, p.check, p.hp], [stairs, 'ridgeTop', 106, 2])
})

test('the slide is shut at both ends until the brake is released, and then works both ways', () => {
  const p = initial()
  arrive(p, camp, 0, 'marketClimb')
  const up = exits(camp).find(o => o.path === 'oreSlide')
  assert.ok(up && !pathOpen(p, 'oreSlide'))
  crossPath(p, up)
  assert.ok(p.zone === camp && !p.paths.oreSlide)
  // The tub can't get low enough before then.
  assert.equal(sideExit(place, 116.5, tubAt(spit.y)), undefined)
  p.flags[brake] = true
  const down = sideExit(place, 122, tubAt(1))
  assert.equal(down.path, 'oreSlide')
  arrive(p, place, foot, 'ridgeTop')
  crossPath(p, down)
  assert.deepEqual([p.zone, p.entrance], [camp, 'oreSlide'])
  const { arrival } = exits(camp).find(o => o.path === 'oreSlide')
  assert.deepEqual([p.x, p.s], [arrival.x, arrival.s])
  assert.deepEqual(reload(p), p)
  crossPath(p, up)
  // It sets them down beside the tub, and a reload wakes them there too.
  assert.deepEqual([p.zone, p.entrance, p.check, p.s], [place, 'oreSlide', foot, foot])
  for (const q of [p, reload(p)]) {
    const run = startRun(ridge, { check: q.check, won: true, facing: -1, fell() {} })
    assert.deepEqual([run.player.x, run.player.floor, run.player.facing], [foot, spit, -1])
    // So does a fall through the gap.
    Object.assign(run.player, { x: 116.5, y: -5, floor: null })
    until(run, () => run.player.fall)
    until(run, () => !run.player.fall)
    assert.deepEqual([run.player.x, run.player.facing], [foot, -1])
  }
  assert.deepEqual(checkpoint(p), [place, foot, 'oreSlide'])
  assert.match(progress(p)[1], /Left to Slate Steps · Ride the ore tub down to Quarry Camp/)
  assert.ok(brokenRidge.rideName)
})

test('the chest is in reach only from its own ledge, and the brake only from beside it', () => {
  const run = startRun(ridge), p = run.player
  for (const [x, y, near] of [[chest.x, spit.y, true], [chest.x - 1.4, spit.y, true], [chest.x - 1.8, spit.y, false], [chest.x + 1.4, spit.y, true], [chest.x, 1, false]]) {
    Object.assign(p, { x, y, floor: y === spit.y ? spit : run.movers[0] })
    assert.equal(run.nearChest(), near, x + ',' + y)
  }
  Object.assign(p, { x: chest.x, y: spit.y + 0.4, floor: null })
  assert.equal(run.nearChest(), false)
  assert.equal(startRun({ ...ridge, chest: undefined }).nearChest(), false)
})

test('the brake, the chest, beaten creatures and the lantern survive a reload', () => {
  const p = initial()
  arrive(p, place, 0, 'ridgeTop')
  setDifficulty('normal')
  assert.deepEqual(foes(place).map(f => f.id), ['47-0', '47-1', '47-2', '47-3', '47-4'])
  assert.deepEqual(enlist(p).map(f => f.hp), [7, 7, 4, 7, 7])
  for (const n of [0, 2, 3]) defeat(p, foes(place)[n])
  for (const type of ['bell', 'chest']) {
    const { id } = points(place).find(o => o.type === type)
    assert.equal(id, '47' + type)
    p.flags[id] = true
  }
  Object.assign(p, { check: halt.x, s: halt.x + 1, x: 0 })
  const back = reload(p)
  assert.deepEqual([back.zone, back.check, back.flags[brake], back.flags['47chest']], [place, halt.x, true, true])
  assert.ok(gone(back, foes(place)[3]) && !gone(back, foes(place)[1]))
  const run = startRun(ridge, { check: back.check, won: true, foes: enlist(back) })
  assert.deepEqual(run.foes.map(f => f.id), ['47-1', '47-4'])
  // Advice for a hog that has gone is gone as well, and the rest still fits who it is about.
  assert.match((stand(run, siding, 29), run.sign()), /block/)
  assert.deepEqual([run.player.time, halt.checkpoint], [0, true])
})

test('it is on the Old Quarry sheet, with its routes drawn once walked', () => {
  const p = initial(), drawn = () => mapLinks(p).map(([key]) => key)
  assert.equal(regionOf(place), 'quarry')
  assert.deepEqual(positions.get(place), [3, 3])
  for (const key of ['ridgeTop', 'oreSlide']) {
    assert.ok(!drawn().includes(key))
    p.paths[key] = true
    assert.ok(drawn().includes(key))
  }
})

test('the way up the slide can never lead a knight to a gap on Slate Steps that nobody has filled', () => {
  // The brake is past the ridge's only other way in, and that is past the wedge.
  const p = initial()
  assert.ok(!pathOpen(p, 'oreSlide') && !accessible(p, place))
  assert.deepEqual(exits(place).map(o => o.path), ['ridgeTop', 'oreSlide'])
})

test('the ridge is drawn with its landmarks through everything that happens there, with and without motion', () => {
  assert.equal(sceneries.brokenRidge, ridgeScenery)
  for (const reduce of [false, true]) {
    const scene = new Group(), run = startRun(at('normal'), { hurt() {}, fell() {} }), p = run.player
    const animate = ridgeScenery(scene, run), draw = hazardView(scene, run), find = name => scene.getObjectByName(name)
    for (const name of ['rails', 'block', 'chute', 'tub', 'slide', 'brake', 'rockfall', 'camp', 'peak', 'scuffs', 'boulder', 'shovehog', 'slateCrab']) assert.ok(find(name), name)
    scene.traverse(o => { for (const v of o.geometry?.attributes.position?.array ?? []) if (!Number.isFinite(v)) assert.fail('a corner of ' + o.name) })
    const frames = (seconds, ready = () => false) => {
      for (let t = 0; t < seconds && !ready(); t += 0.05) {
        step(run, 0.05)
        animate(0.05, reduce)
        draw(0.05, p.time, reduce)
        scene.traverse(o => assert.ok([...o.position.toArray(), ...o.scale.toArray(), o.rotation.x, o.rotation.y, o.rotation.z].every(Number.isFinite), o.name))
      }
    }
    const [one, two, crab, three, four] = run.foes
    // Over the edge, into the block, a hit, a crab carried off, and one under a boulder.
    for (const [hog, ledge, x, ready] of [[one, track, 13, () => one.fall], [two, siding, 30, () => two.charge?.dizzy], [three, long, 52.9, () => crab.fall || !crab.hp]]) {
      stand(run, ledge, x)
      frames(6, () => rushing(hog) && Math.abs(hog.x - p.x) < 5.4)
      run.jump()
      frames(3, ready)
      assert.ok(ready(), 'hog ' + hog.n)
      frames(1)
    }
    for (let i = 0; i < 900 && four.hp; i++) {
      Object.assign(p, { x: right(top) - 0.3, y: top.y, vy: 0, floor: top, shove: 0, safe: 1 })
      frames(0.05)
    }
    assert.ok(four.flat > 0)
    frames(0.5)
    const tub = find('tub'), lever = find('lever').rotation.z
    release(run)
    frames(5)
    assert.ok(Math.abs(tub.position.x - run.movers[0].x) < 1e-6 && Math.abs(tub.position.y - run.movers[0].y) < 1e-6 && tub.position.y < 8)
    assert.ok(Math.abs(find('lever').rotation.z - lever) > 0.5)
    frames(9)
  }
})

test('what is drawn agrees with what stops the knight', () => {
  const scene = new Group(), run = startRun(ridge)
  ridgeScenery(scene, run)
  scene.updateMatrixWorld(true)
  const box = name => new Box3().setFromObject(scene.getObjectByName(name))
  const stop = box('block')
  assert.ok(Math.abs(stop.min.x - left(block)) < 0.25 && Math.abs(stop.max.x - right(block)) < 0.25 && Math.abs(stop.max.y - block.y) < 0.15)
  const tub = box('tub')
  assert.ok(Math.abs(tub.min.x - right(crown)) < 0.15 && Math.abs(tub.max.x - left(spit)) < 0.15)
  // The rockfall stands just past the furthest that anyone can walk, and is taller than they can jump.
  const fall = box('rockfall')
  assert.ok(fall.min.x > end + 2 && fall.min.x < end + 3.2 && fall.max.y > spit.y + 5)
  // Nothing in front of the path hides it.
  for (const name of ['brake', 'slide', 'chute']) assert.ok(box(name).max.z < 1.6, name)
  // The slide's rails run behind whoever is riding, and every crack is on the outside of the rock.
  assert.ok(box('slideRails').max.z < tub.min.z + 0.05)
  const cracks = scene.getObjectByName('cracks'), slab = scene.getObjectByName('slab'), { position } = cracks.geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const spot = new Vector3().fromBufferAttribute(position, i).applyMatrix4(cracks.matrixWorld)
    const [hit] = new Raycaster(new Vector3(spot.x, spot.y, 20), new Vector3(0, 0, -1)).intersectObject(slab)
    assert.ok(!hit || hit.point.z < spot.z, 'a crack is buried at ' + spot.toArray())
  }
  // Camp is a long way down.
  assert.ok(box('camp').max.y < spit.y - 4)
})
