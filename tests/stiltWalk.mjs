import assert from 'node:assert/strict'
import { end, ledges, walk } from '../src/side/levels/stiltWalk/level.js'
import { arrive, initial } from '../src/story.js'
import { blank, built, game, launch, twin as copy, visit } from './sidePage.js'

// Run against the built files with node tests/stiltWalk.mjs. SHOTS names a folder for screenshots. It is
// quicker as three commands at once, each with the name of a visit: desktop, phone or extra.
const browser = await launch()
const twin = (v, save) => copy(v, save, walk, { back: 'highStair' })
const only = part => ledges.find(l => l.part === part)
const [dock, porch, rest, before, between, after, far] = ['dock', 'porch', 'rest', 'before', 'between', 'after', 'end'].map(only)
const nests = ledges.filter(l => l.part === 'nest'), left = l => l.x - l.width / 2, right = l => l.x + l.width / 2
const near = (o, x) => () => Math.abs(o.p.x - x) < 0.2

async function cross(name, size) {
  const v = await visit(browser, name, size), { page, shot, hint, ready } = v
  const p = initial()
  arrive(p, 58, 0, 'stiltWalk')
  Object.assign(p, { damage: 5, paths: { southSteps: true, stiltWalk: true } })
  await v.plant(p)
  await v.where('The Stilt Walk')
  let save = await v.saved(), o = twin(v, save), { run } = o
  const [bird] = run.foes, [pike] = run.leapers
  o.move(0, 20)
  await o.catchUp('landing')
  await hint(/Bubbles come up/)
  o.until(1, () => o.p.x > 4.5, 'the lip')
  o.until(0, () => pike.out && pike.y > 1.9, 'a pike')
  await o.catchUp('pike')
  o.go(1, dock.x)
  await o.catchUp('pads')
  await hint(/lily pad/)
  o.go(1, left(porch) + 1)
  await o.catchUp('reeds')
  await hint(/only see you when you move/)
  // Let it start, then hold still until it forgets.
  o.until(1, () => bird.wind > 0 && bird.wind < 0.9, 'a beak')
  o.move(0, 2)
  await o.catchUp('warning')
  o.until(0, () => !bird.wind, 'it to forget')
  o.move(0, 10)
  await o.catchUp('forgotten')
  assert.ok(!o.harm && !bird.rest)
  // Set it off again and step back out of reach.
  o.until(1, () => bird.wind > 0, 'a beak')
  o.until(-1, () => bird.rest > 0, 'a jab')
  o.move(0, 3)
  await o.catchUp('stuck')
  o.until(1, () => Math.abs(bird.x - o.p.x) < 1.5, 'the bird')
  run.attack()
  o.until(0, () => !bird.hp || !o.p.swing, 'the blow')
  assert.ok(!bird.hp && !o.harm)
  o.go(1, rest.x)
  save = await o.catchUp('lantern')
  assert.ok(save.cleared['58-0'] && save.check === rest.x && save.hp === p.hp)

  await page.reload()
  await ready()
  save = await v.saved()
  assert.deepEqual([save.check, save.s], [rest.x, rest.x])
  o = twin(v, save)
  run = o.run
  assert.deepEqual(run.foes.map(f => f.id), ['58-1'])
  // The high road.
  o.until(1, () => o.p.drum, 'the drum')
  o.move(1, 12)
  await o.catchUp('drum')
  o.until(1, () => o.p.floor === nests[0], 'the nest')
  o.move(0, 6)
  await o.catchUp('nest')
  o.go(1, before.x)
  await o.catchUp('slots')
  await hint(/boards are wet/)
  o.until(0, () => run.leapers[2].out && Math.abs(run.leapers[2].x - 84) < 0.6, 'the long pike')
  await o.catchUp('over')
  o.go(1, after.x)
  o.until(1, () => run.nearBell(), 'the cord')
  save = await o.catchUp('cord')
  assert.ok(save.check === after.x && !o.harm)
  assert.equal(await page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), 'Cut the cord')
  run.attack()
  o.until(0, () => o.p.won, 'the cord')
  o.move(0, 32)
  save = await o.catchUp('unrolling')
  assert.ok(save.flags['58bell'])
  o.until(1, near(o, 104), 'the mat')
  await o.catchUp('mat')
  o.until(1, () => o.p.x > walk.chest.x - 0.5, 'the chest')
  await o.catchUp('chest')
  const { coins } = save
  assert.equal(await page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), 'Open chest')
  await page.keyboard.press('e')
  save = await v.saved()
  assert.ok(save.flags['58chest'] && save.coins > coins)
  o.until(1, () => o.p.x > 114.6, 'the sheet')
  o.move(0, 60)
  await o.catchUp('sheet')
  await hint(/crown of rushes/)
  o.until(1, () => o.p.x > end + 0.9, 'the foot of the stair')
  save = await o.catchUp('stair')
  assert.deepEqual([save.check, save.hp, o.harm], [end, p.hp, 0])
  // Up to the High Boards, and straight back down again.
  await v.play([[1, 24]])
  await v.enter('The High Boards')
  await v.play([[0, 10]])
  await v.shot('highboards')
  save = await v.saved()
  assert.deepEqual([save.zone, save.entrance, save.hp], [65, 'highStair', p.hp])
  arrive(save, 58, 0, 'highStair')
  await v.plant(save)
  await v.where('The Stilt Walk')

  // All the way back, by whichever road looks best.
  o = twin(v, await v.saved())
  assert.ok(o.p.won && o.p.x > after.x)
  o.go(-1, 0)
  o.until(-1, () => o.p.x < -1.4, 'the pier')
  save = await o.catchUp()
  assert.deepEqual([save.hp, o.harm], [p.hp, 0])
  await v.enter('Rushlight Landing')
  assert.deepEqual(v.errors, [])
}

// Under on a lily pad, along the low road, and practice, which never touches the save.
async function mishaps(name, size) {
  const v = await visit(browser, name, size), { page } = v
  await page.goto(blank)
  const kept = { ...initial(), coins: 7 }
  await page.evaluate(data => localStorage.setItem('paperworld-1', JSON.stringify(data)), kept)
  await page.goto(built('StiltWalk.html'))
  await page.waitForURL(game + '?practice=stiltWalk')
  await v.ready()
  await v.where('The Stilt Walk')
  await v.play([[1, 20]])
  await v.saved()
  assert.deepEqual(await v.stored(), kept)

  const p = initial()
  arrive(p, 58, 0, 'stiltWalk')
  Object.assign(p, { check: rest.x, s: rest.x })
  await v.plant(p)
  let o = twin(v, await v.saved())
  const pads = o.run.movers.filter(m => m.sink)
  // Over the drum to the raft, and out onto the first deep pad.
  o.until(1, () => o.p.x > right(rest) - 0.3, 'the edge')
  o.run.jump()
  o.until(1, () => o.p.floor?.part === 'raft' || o.p.drum && o.p.x > 53.4, 'the raft')
  o.until(0, () => o.p.floor, 'a landing')
  if (o.p.floor.part === 'nest') {
    o.until(-1, () => !o.p.floor, 'the edge of the nest')
    o.until(1, () => o.p.floor || o.p.fall, 'the raft')
  }
  await o.catchUp('low')
  assert.equal(o.p.floor?.part, 'raft')
  o.until(1, () => o.p.x > 54.9, 'the end of the raft')
  o.run.jump()
  o.until(1, near(o, pads[3].x), 'the pad')
  o.until(0, () => o.p.floor, 'a landing')
  assert.equal(o.p.floor, pads[3])
  o.until(0, () => pads[3].y < pads[3].rest - 0.6, 'it to sink')
  await o.catchUp('sinking')
  o.until(0, () => o.p.fall, 'the water')
  o.until(0, () => o.p.floor && !o.p.fall, 'the lantern')
  const save = await o.catchUp('woken')
  assert.deepEqual([save.hp, o.p.x, o.harm], [p.hp - 1, rest.x, 1])
  // Past the lantern with the mat still rolled, the way on is shut.
  Object.assign(p, { check: after.x, s: after.x })
  await v.plant(p)
  o = twin(v, await v.saved())
  await v.play([[0, 2]])
  await v.hint(/rolled up and tied/)
  // From the far side there's the other end of the cord.
  const back = initial()
  arrive(back, 58, end, 'highStair')
  await v.plant(back)
  o = twin(v, await v.saved())
  o.until(-1, () => o.p.x < walk.secondLever.x + 0.2, 'the second post')
  await o.catchUp('farcord')
  await v.hint(/runs all the way back to the roll/)
  assert.equal(await page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), 'Cut the cord')
  o.run.attack()
  o.until(0, () => o.p.won, 'the cord')
  o.until(0, () => o.p.power > walk.settled, 'the mat')
  o.until(-1, () => o.p.x < right(after) - 1, 'the other side')
  const home = await o.catchUp()
  assert.ok(home.flags['58bell'] && home.hp === back.hp && far.x > between.x)
  assert.deepEqual(v.errors, [])
}

const visits = {
  desktop: name => cross(name, { width: 1040, height: 630 }),
  phone: name => cross(name, { width: 390, height: 844 }),
  extra: name => mishaps(name, { width: 1040, height: 630 }),
}
const crossed = 'The landing to the High Boards and back, with pikes, a Bittern, both drums, the slots, the mat, the chest and a reload'
const told = { desktop: crossed, phone: crossed, extra: 'The low road, a sinking pad, the far end of the cord and practice' }
const chosen = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(visits)
try {
  await Promise.all(chosen.map(async name => {
    await visits[name](name)
    console.log(name + ': ' + told[name] + ', passed.')
  }))
} finally {
  await browser.close()
}
