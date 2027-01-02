import assert from 'node:assert/strict'
import { end, kilns, ledges, sheets } from '../src/side/levels/blottingBeds/level.js'
import { holds } from '../src/side/sheets.js'
import { arrive, initial } from '../src/story.js'
import { walker } from './bedsWalker.js'
import { blank, built, game, launch, twin as copy, visit } from './sidePage.js'

// Run against the built files with node tests/blottingBeds.mjs. SHOTS names a folder for screenshots. It is
// quicker as three commands at once, each with the name of a visit: desktop, phone or extra.
const browser = await launch()
const twin = (v, save) => copy(v, save, sheets, { back: 'stillwater' })
const only = part => ledges.find(l => l.part === part)
const [bank, net, shelf, rest, landing, pier, hollow, loft, view, yard, works, foot] =
  ['bank', 'net', 'shelf', 'rest', 'landing', 'pier', 'hollow', 'loft', 'view', 'yard', 'works', 'end'].map(only)
const left = l => l.x - l.width / 2, right = l => l.x + l.width / 2
const verb = async (v, text) => assert.equal(await v.page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), text)

// Cross with somebody who looks before they step, until `ready`. Bringing the page up to date lets go of its keys,
// which would cut a jump short, so wait for a landing first.
function follow(o, way, ready, what) {
  const next = walker(o.run, way)
  for (let i = 0; !ready(); i++) {
    assert.ok(i < 40 * 110, 'waiting for ' + what + ' at ' + o.p.x.toFixed(1))
    const { dir, swing, jump } = next()
    if (jump) o.run.jump()
    if (swing) o.run.attack()
    o.move(dir)
  }
}

async function cross(name, size) {
  const v = await visit(browser, name, size), { page, hint, ready } = v
  const p = initial()
  arrive(p, 63, 0, 'blottingBank')
  p.paths = { southSteps: true, stiltWalk: true, highStair: true, nestStair: true, inkChannel: true, blottingBank: true }
  await v.plant(p)
  await v.where('The Blotting Beds')
  let save = await v.saved(), o = twin(v, save)
  const ink = () => o.run.level.tide.share(o.p.time), papers = () => o.run.movers.filter(m => m.soak), to = (x, what) => follow(o, 1, () => o.p.x > x && o.p.floor, what)
  o.move(0, 4)
  await o.catchUp('bank')
  await hint(/Watch the post/)
  to(9, 'a pale sheet')
  await o.catchUp('pale')
  await hint(/Dark means wet/)

  // Go back to the paper, with a Blot behind.
  const [big] = o.run.foes
  follow(o, 1, () => big.wind > 0 && o.p.floor, 'a Blot')
  await o.catchUp('blot')
  await hint(/drinks ink/)
  o.until(-1, () => o.p.x < 13.4 || big.mood === 'drunk', 'the paper')
  o.until(0, () => big.mood === 'drunk' || !o.p.floor, 'a drink')
  assert.equal(big.mood, 'drunk')
  await o.catchUp('drunk')
  to(rest.x, 'the lantern')
  save = await o.catchUp('lantern')
  assert.ok(save.check === rest.x && save.coins > p.coins)

  // Nobody has lit the next one.
  o.until(1, () => o.p.x > kilns[1].x - 0.6, 'the kiln')
  await o.catchUp('kiln')
  await hint(/Nobody’s got to this one/)
  await verb(v, 'Light the kiln')
  o.run.attack()
  o.until(0, () => o.run.kilns[1].lit, 'a flame')
  o.move(0, 66)
  save = await o.catchUp('lit')
  assert.ok(save.flags['63kiln1'] && papers().filter(s => s.soak.kiln === 1).every(holds))
  assert.ok(!await page.locator('#interact').isVisible())
  to(48, 'a dry row')
  o.until(0, () => o.run.leapers.some(l => l.rising && l.from[0] < 56), 'a ring')
  o.move(0, 18)
  await o.catchUp('ring')
  await hint(/Look for a ring/)
  follow(o, 1, () => o.p.floor?.part === 'raft', 'the raft')
  await o.catchUp('raft')
  await hint(/comes up when the ink does/)
  to(landing.x - 1.2, 'the landing')
  save = await o.catchUp('landing')
  assert.equal(save.check, landing.x)

  // They keep their place, and so does the kiln.
  await page.reload()
  await ready()
  save = await v.saved()
  assert.deepEqual([save.check, save.s, save.flags['63kiln1']], [landing.x, landing.x, true])
  o = twin(v, save)
  assert.ok(o.run.kilns[1].lit && papers().filter(s => s.soak.kiln === 1).every(holds))
  to(77, 'the low boards')
  await o.catchUp('low')
  to(pier.x - 2, 'the pier')
  follow(o, 1, () => o.run.kilns[2].lit, 'the next kiln')
  o.move(0, 60)
  await o.catchUp('rising')
  await hint(/somewhere dry/)
  // Up onto the first of them, with the Blot behind, and back.
  const next = o.run.foes.find(f => f.pair === 1)
  to(93, 'a dry sheet')
  o.until(0, () => o.p.floor?.soak, 'a footing')
  o.until(0, () => next.mood === 'drunk', 'another drink')
  await o.catchUp('gulp')
  // It's no use to them either, for a moment.
  o.until(-1, () => o.p.floor === pier, 'the pier again')
  o.until(0, () => !next.hp, 'the last of it')
  o.until(1, () => o.p.x > right(pier) - 0.5, 'the end of the pier')
  await o.catchUp()
  await hint(/something down there/)
  o.until(0, () => ink() < 0.05 && o.run.level.tide.share(o.p.time + 3) < 0.05, 'the ink to go out')
  o.until(1, () => o.run.nearChest(), 'the chest')
  save = await o.catchUp('chest')
  const { coins } = save
  await verb(v, 'Open chest')
  await page.keyboard.press('e')
  save = await v.saved()
  assert.ok(save.flags['63chest'] && save.coins > coins)
  o.until(-1, () => o.p.x < left(hollow) + 1.2, 'the way out')
  o.run.jump()
  o.move(-1, 2)
  o.until(-1, () => o.p.floor, 'the pier')
  assert.equal(o.p.floor, pier)
  to(loft.x, 'the loft')
  save = await o.catchUp('loft')
  assert.equal(save.check, loft.x)
  to(view.x + 0.6, 'the picture')
  o.move(0, 70)
  await o.catchUp('crown')
  await hint(/gold crown/)
  to(118, 'the long row')
  await o.catchUp('row')
  await hint(/don’t stop/)
  to(yard.x - 0.5, 'the yard')
  save = await o.catchUp('yard')
  assert.equal(save.check, yard.x)
  follow(o, 1, () => o.run.nearBell() && o.p.floor, 'the great kiln')
  await o.catchUp('great')
  await hint(/biggest sheet/)
  await verb(v, 'Light the great kiln')
  o.run.attack()
  o.until(0, () => o.p.won, 'the fire')
  o.move(0, 40)
  save = await o.catchUp('fire')
  assert.ok(save.flags['63bell'])
  await hint(/warm air/)
  to(158, 'the middle')
  await o.catchUp('sail')
  to(foot.x - 1, 'the far boards')
  save = await o.catchUp('far')
  await hint(/He walks when you walk/)
  assert.equal(save.check, end)
  o.until(1, () => o.p.x > end + 1.8, 'the hurdle')
  await o.catchUp('stillwater')
  assert.ok(!await page.locator('#interact').isVisible(), 'the way on is shut')
  assert.ok(save.hp >= p.hp - 2, 'lost ' + (p.hp - save.hp))

  // All the way home. Everything that was lit still is.
  arrive(save, 63, 0, 'blottingBank')
  Object.assign(save, { s: end, check: end, entrance: 'blottingBank' })
  await v.plant(save)
  save = await v.saved()
  o = twin(v, save)
  assert.ok(o.p.won && o.p.x > foot.x - 1 && o.run.kilns.every(k => k.lit))
  follow(o, -1, () => o.p.x < 120 && o.p.floor, 'the long row, going home')
  await o.catchUp('home')
  follow(o, -1, () => o.p.x < 0.4, 'the bank')
  o.until(-1, () => o.p.x < -1.4, 'the way out')
  save = await o.catchUp()
  assert.ok(save.hp > 1)
  await v.enter('The Long Punt')
  await v.play([[0, 20]])
  await v.shot('longpunt')
  save = await v.saved()
  assert.deepEqual([save.zone, save.entrance], [62, 'blottingBank'])
  await page.keyboard.press('m')
  assert.ok(await page.getByRole('button', { name: 'The Blotting Beds' }).isVisible())
  assert.equal(await page.locator('[data-route="blottingBank"]').count(), 1)
  if (process.env.SHOTS) await page.waitForTimeout(500)
  await v.shot('map')
  assert.deepEqual(v.errors, [])
}

// Practice, which never touches the save. Then into the net, through a wet sheet, and a sword that makes two of a Blot.
async function mishaps(name, size) {
  const v = await visit(browser, name, size), { page } = v
  await page.goto(blank)
  const kept = { ...initial(), coins: 7 }
  await page.evaluate(data => localStorage.setItem('paperworld-1', JSON.stringify(data)), kept)
  await page.goto(built('BlottingBeds.html'))
  await page.waitForURL(game + '?practice=blottingBeds')
  await v.ready()
  await v.where('The Blotting Beds')
  await v.play([[1, 20]])
  await v.saved()
  assert.deepEqual(await v.stored(), kept)

  // Stand on a sheet until it gives way. The net is under the first two.
  const p = initial()
  arrive(p, 63, 0, 'blottingBank')
  await v.plant(p)
  let o = twin(v, await v.saved())
  follow(o, 1, () => o.p.floor?.soak && o.p.x > 8.6, 'a pale sheet')
  const [paper] = o.run.movers
  o.until(0, () => paper.worn > 0.1, 'it to go dark')
  await o.catchUp('dark')
  o.until(0, () => o.p.floor === net, 'the net')
  await o.catchUp('net')
  o.until(1, () => o.p.x > right(net) - 0.9, 'the end of it')
  o.run.jump()
  o.move(1, 2)
  o.until(1, () => o.p.floor === shelf, 'the shelf')
  assert.equal(o.harm, 0)

  // A sword only makes two of it.
  const [big, half] = o.run.foes
  o.until(0, () => big.mood === 'prowl' && Math.abs(big.x - o.p.x) < 1.7, 'the Blot')
  o.run.attack()
  o.until(0, () => half.mood === 'slide' && half.age > 0.1, 'two of them')
  await o.catchUp('two')
  assert.ok(big.small && half.small)

  // Too far out on the low boards when the ink comes back.
  Object.assign(p, { check: landing.x, s: landing.x })
  await v.plant(p)
  o = twin(v, await v.saved())
  follow(o, 1, () => o.p.floor?.part === 'shoal' && o.p.x > 77, 'the low boards')
  o.until(0, () => o.p.fall, 'the ink')
  await o.catchUp('caught')
  o.until(0, () => o.p.floor && !o.p.fall, 'the lantern')
  let save = await o.catchUp('woken')
  // There's a Blot on the pier that may have had something to do with it.
  assert.deepEqual([save.hp, o.p.x], [p.hp - o.harm, landing.x])
  assert.ok(o.harm === 1 || o.harm === 2)

  // The last of them, led onto the biggest sheet.
  Object.assign(p, { check: yard.x, s: yard.x })
  await v.plant(p)
  o = twin(v, await v.saved())
  const last = o.run.foes.find(f => f.pair === 2), sail = o.run.movers.find(m => m.part === 'sail')
  follow(o, 1, () => o.run.nearBell(), 'the great kiln')
  o.until(1, () => o.p.floor === sail && o.p.x > sail.x + 0.6, 'the sheet')
  o.until(0, () => last.mood === 'drunk', 'it to follow')
  await o.catchUp('spotless')
  o.until(0, () => !last.hp, 'it to go')
  save = await o.catchUp()
  assert.ok(Object.keys(save.cleared).length === 1 && !save.flags['63bell'])
  assert.deepEqual(v.errors, [])
}

const visits = {
  desktop: name => cross(name, { width: 1040, height: 630 }),
  phone: name => cross(name, { width: 390, height: 844 }),
  extra: name => mishaps(name, { width: 1040, height: 630 }),
}
const crossed = 'Over the Blotting Beds and back, with the ink coming and going, three kilns, a Blot, the raft, the chest, the great sheet, a reload and the map'
const told = { desktop: crossed, phone: crossed, extra: 'Practice, the net, two of a Blot, a fall on the low boards and the last Blot' }
const chosen = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(visits)
try {
  await Promise.all(chosen.map(async name => {
    await visits[name](name)
    console.log(name + ': ' + told[name] + ', passed.')
  }))
} finally {
  await browser.close()
}
