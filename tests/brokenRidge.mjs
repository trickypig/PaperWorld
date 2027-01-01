import assert from 'node:assert/strict'
import { chest, end, landing, ledges, ridge } from '../src/side/levels/brokenRidge/level.js'
import { arrive, initial } from '../src/story.js'
import { blank, built, game, launch, twin as copy, visit } from './sidePage.js'

// Run against the built files with node tests/brokenRidge.mjs. SHOTS names a folder for screenshots. It is
// quicker as three commands at once, each with the name of a visit: desktop, phone or extra.
const browser = await launch()
const twin = (v, save) => copy(v, save, ridge, { back: 'oreSlide', sight: 1.5 })
const only = part => ledges.find(l => l.part === part)
const [track, siding, halt, long, second, top, perch, crown, spit] = ['track', 'siding', 'halt', 'long', 'second', 'top', 'perch', 'crown', 'spit'].map(only)
const left = l => l.x - l.width / 2, right = l => l.x + l.width / 2

// Wait for a hog to snort and charge, then jump it.
async function bait(o, hog, spot) {
  o.until(0, () => hog.wind && hog.wind < 0.3, 'a snort')
  if (spot) await o.catchUp(spot)
  o.until(0, () => hog.charge && !hog.wind && !hog.charge.rest && Math.abs(hog.x - o.p.x) < 5.4, 'its charge')
  o.run.jump()
}
const over = { '53bell': true }

// Up from Slate Steps, over the top, down the slide to camp, up again and all the way back.
async function cross(name, size) {
  const v = await visit(browser, name, size), { page, plant, play, saved, shot, enter, hint, where, ready } = v
  const p = initial()
  arrive(p, 53, 0, 'slateStair')
  Object.assign(p, { s: 106, check: 106, damage: 5, cleared: { '53-0': true, '53-1': true }, flags: { ...p.flags, ...over } })
  await plant(p)
  await where('Slate Steps')
  await play([[1, 12]])
  await enter('The Broken Ridge')
  let save = await saved()
  assert.deepEqual([save.zone, save.entrance, save.check, save.hp], [47, 'ridgeTop', 0, p.hp])

  let o = twin(v, save), run = o.run
  const [one, two, crab, three] = run.foes
  await play([[0, 0]])
  o.move(0, 20)
  await o.catchUp('landing')
  await hint(/can’t turn/)
  // Over the edge.
  o.go(1, left(track) + 2.4)
  await bait(o, one, 'warning')
  o.until(0, () => one.fall, 'a fall')
  o.move(0, 6)
  await o.catchUp('plummet')
  o.until(0, () => o.p.floor, 'a landing')
  save = await o.catchUp()
  assert.ok(save.cleared['47-0'] && !o.harm)
  // Into the stop block, and then the sword while it is dizzy.
  o.go(1, left(siding) + 2.4)
  await o.catchUp()
  await hint(/stop block/)
  await bait(o, two)
  o.until(0, () => two.charge?.dizzy, 'a bump')
  o.move(0, 3)
  await o.catchUp('block')
  o.until(Math.sign(two.x - o.p.x), () => o.p.floor && Math.abs(two.x - o.p.x) < 1.5, 'the hog')
  o.run.attack()
  o.until(0, () => !two.hp || !o.p.swing, 'the blow')
  assert.ok(!two.hp, 'one blow after a bump')
  o.go(1, halt.x)
  save = await o.catchUp('halt')
  assert.ok(save.cleared['47-1'] && save.check === halt.x && save.hp === p.hp)

  await page.reload()
  await ready()
  await where('The Broken Ridge')
  save = await saved()
  assert.deepEqual([save.check, save.s], [halt.x, halt.x])
  o = twin(v, save)
  run = o.run
  assert.deepEqual(run.foes.map(f => f.id), ['47-2', '47-3', '47-4'])
  const [snipper, pusher, last] = run.foes
  assert.deepEqual([snipper.type, pusher.type], [crab.type, three.type])
  // A hog carries the crab off.
  o.go(1, left(long) + 2)
  await o.catchUp()
  await hint(/even a crab/)
  await bait(o, pusher)
  o.until(0, () => snipper.carried || snipper.fall || !snipper.hp, 'a shove')
  o.move(0, 8)
  await o.catchUp('crab')
  o.go(1, left(second) + 1)
  o.until(0, () => run.boulders.some(b => b.out && b.x > o.p.x && b.x - o.p.x < 5), 'a boulder')
  await o.catchUp('stair')
  o.go(1, left(top) + 0.6)
  await o.catchUp('top')
  o.go(1, perch.x)
  save = await o.catchUp('perch')
  assert.ok(save.check === perch.x && save.hp === p.hp && !o.harm)

  o.go(1, crown.x + 1)
  o.move(0, 8)
  await o.catchUp('view')
  await hint(/ore tub up here with its brake on/)
  o.until(1, () => run.nearBell(), 'the brake')
  await o.catchUp('brake')
  assert.equal(await page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), 'Release the brake')
  run.attack()
  o.until(0, () => o.p.won, 'the brake')
  o.move(0, 12)
  save = await o.catchUp('released')
  assert.ok(save.flags['47bell'])
  // What the quarrymen left, and why nobody goes further.
  o.until(1, () => o.p.x > chest.x - 0.5, 'the chest')
  save = await o.catchUp('chest')
  const { coins } = save
  assert.equal(await page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), 'Open chest')
  await page.keyboard.press('e')
  save = await saved()
  assert.ok(save.flags['47chest'] && save.coins > coins)
  o.until(1, () => o.p.x > end + 1.8, 'the rockfall')
  save = await o.catchUp('rockfall')
  await hint(/A proper hammer would do it/)
  assert.ok(await page.locator('#interact').isHidden())
  assert.deepEqual([save.check, save.hp, o.harm], [end, p.hp, 0])

  // Aboard while the tub is at the top, and out at the bottom.
  const [tub] = run.movers
  o.until(-1, () => o.p.x < left(spit) + 0.5, 'the edge')
  o.until(0, () => tub.y < 3, 'the tub to leave')
  o.until(0, () => tub.y > spit.y - 0.01, 'the tub to come back')
  o.until(-1, () => o.p.x < tub.x + 0.2, 'the tub')
  o.until(0, () => tub.y < 5.6, 'the ride')
  assert.equal(o.p.floor?.part, 'tub')
  await o.catchUp('ride')
  assert.ok(await page.locator('#interact').isHidden())
  o.until(0, () => tub.y < 1, 'the bottom')
  await o.catchUp('tunnel')
  await enter('Quarry Camp')
  save = await saved()
  assert.deepEqual([save.zone, save.entrance, save.hp, o.harm], [42, 'oreSlide', p.hp, 0])
  await play([[0, 30]])
  await shot('camp')

  await page.keyboard.down('w')
  await play([[0, 16]])
  await page.keyboard.up('w')
  await enter('The Broken Ridge')
  save = await saved()
  assert.deepEqual([save.zone, save.entrance, save.s], [47, 'oreSlide', landing])
  await play([[0, 20]])
  await shot('arrival')
  await page.reload()
  await ready()
  save = await saved()
  assert.equal(save.s, landing)
  o = twin(v, save)
  assert.ok(o.p.won && o.p.facing < 0)
  o.go(-1, 0)
  o.until(-1, () => o.p.x < -1.4, 'the stairs')
  save = await o.catchUp()
  assert.deepEqual([save.hp, o.harm], [p.hp, 0])
  await enter('Slate Steps')
  save = await saved()
  assert.deepEqual([save.zone, save.entrance, save.check], [53, 'ridgeTop', 106])
  assert.ok(save.paths.ridgeTop && save.paths.oreSlide && save.marks[47])
  await page.keyboard.press('m')
  assert.ok(await page.getByRole('button', { name: 'The Broken Ridge' }).isVisible())
  for (const path of ['ridgeTop', 'oreSlide']) assert.equal(await page.locator(`[data-route="${path}"]`).count(), 1)
  if (process.env.SHOTS) await page.waitForTimeout(500)
  await shot('map')
  assert.deepEqual(v.errors, [])
}

// Shoved into a pit with a floor, dropped down one without, and the slide before anyone frees it.
// Practice never touches the save.
async function mishaps(name, size) {
  const v = await visit(browser, name, size), { page } = v
  await page.goto(blank)
  const kept = { ...initial(), coins: 7 }
  await page.evaluate(data => localStorage.setItem('paperworld-1', JSON.stringify(data)), kept)
  await page.goto(built('BrokenRidge.html'))
  await page.waitForURL(game + '?practice=brokenRidge')
  await v.ready()
  await v.where('The Broken Ridge')
  await v.play([[1, 20]])
  await v.saved()
  assert.deepEqual(await v.stored(), kept)

  const p = initial()
  arrive(p, 47, 0, 'ridgeTop')
  await v.plant(p)
  let o = twin(v, await v.saved())
  const [hog] = o.run.foes
  o.go(1, left(track) + 1.5)
  o.until(0, () => o.p.shove, 'a shove')
  o.move(0, 4)
  await o.catchUp('shoved')
  o.until(0, () => o.p.floor && !o.p.shove, 'a landing')
  let save = await o.catchUp('caught')
  assert.ok(['catch', 'landing'].includes(o.p.floor.part) && !o.harm && save.hp === p.hp && hog.hp)

  Object.assign(p, { check: halt.x, s: halt.x })
  await v.plant(p)
  o = twin(v, await v.saved())
  o.until(1, () => o.p.fall, 'a fall')
  o.until(0, () => o.p.floor && !o.p.fall, 'the lantern')
  save = await o.catchUp('woken')
  assert.deepEqual([save.hp, o.p.x, o.harm], [p.hp - 1, halt.x, 1])

  // Past the brake, by the chest, the way back to it is on the left.
  Object.assign(p, { check: end, s: end, hp: save.hp })
  await v.plant(p)
  await v.play([[0, 2]])
  await v.hint(/free the ore slide.*← 3 m/)

  arrive(p, 42, 0, 'ridgeClimb')
  Object.assign(p, { x: -13, s: 10.4, hp: save.hp })
  await v.plant(p)
  await v.where('Quarry Camp')
  await v.play([[0, 20]])
  await v.shot('shut')
  Object.assign(p, { x: -14.4, s: 13 })
  await v.plant(p)
  await page.keyboard.down('w')
  await v.play([[0, 20]])
  await page.keyboard.up('w')
  save = await v.saved()
  assert.ok(save.zone === 42 && save.s > 13.1, 'at the foot of the slide')
  assert.ok(await page.locator('#interact').isHidden())
  assert.deepEqual(v.errors, [])
}

const visits = {
  desktop: name => cross(name, { width: 1040, height: 630 }),
  phone: name => cross(name, { width: 390, height: 844 }),
  extra: name => mishaps(name, { width: 1040, height: 630 }),
}
const crossed = 'Slate Steps to the rockfall, down the slide to camp and back, with hogs, a crab, the brake, the chest and two reloads'
const told = { desktop: crossed, phone: crossed, extra: 'A shove, a fall, the shut slide and practice' }
const chosen = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(visits)
try {
  await Promise.all(chosen.map(async name => {
    await visits[name](name)
    console.log(name + ': ' + told[name] + ', passed.')
  }))
} finally {
  await browser.close()
}
