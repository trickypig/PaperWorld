import assert from 'node:assert/strict'
import { boards, end, ledges } from '../src/side/levels/highBoards/level.js'
import { arrive, initial } from '../src/story.js'
import { blank, built, game, launch, twin as copy, visit } from './sidePage.js'

// Run against the built files with node tests/highBoards.mjs. SHOTS names a folder for screenshots. It is
// quicker as three commands at once, each with the name of a visit: desktop, phone or extra.
const browser = await launch()
const twin = (v, save) => copy(v, save, boards, { back: 'nestStair' })
const all = part => ledges.filter(l => l.part === part), only = part => all(part)[0]
const [shelf, rest, summit, view, eyrie, yard, foot] = ['shelf', 'rest', 'summit', 'view', 'eyrie', 'yard', 'end'].map(only)
const nests = all('nest'), right = l => l.x + l.width / 2
const verb = async (v, text) => assert.equal(await v.page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), text)

async function cross(name, size) {
  const v = await visit(browser, name, size), { page, hint, ready } = v
  const p = initial()
  p.flags['58bell'] = true
  arrive(p, 65, 0, 'highStair')
  Object.assign(p, { damage: 5, paths: { southSteps: true, stiltWalk: true, highStair: true } })
  await v.plant(p)
  await v.where('The High Boards')
  let save = await v.saved(), o = twin(v, save)
  const wind = n => o.run.level.winds[n]
  o.move(0, 20)
  await o.catchUp('landing')
  await hint(/dark boards/)
  o.until(1, () => o.p.x > 8.2, 'a dark board')
  assert.equal(o.p.floor.part, 'dark')
  await o.catchUp('dark')
  o.go(1, shelf.x + 0.8)
  o.until(0, () => wind(0).due(o.p.time), 'her call')
  await o.catchUp('call')
  await hint(/Too wide to jump/)
  o.until(1, () => o.p.x > right(shelf) - 0.25, 'the edge')
  o.until(0, () => wind(0).strength(o.p.time) > 0.9, 'her')
  o.run.jump()
  o.until(1, () => o.p.x > 23.4, 'the middle')
  await o.catchUp('over')
  o.until(1, () => o.p.floor, 'the far side')
  o.go(1, rest.x)
  save = await o.catchUp('lantern')
  assert.ok(save.check === rest.x && save.hp === p.hp && save.coins > p.coins)

  // Hold still for the Bittern, as for everybody else around here.
  const [bird] = o.run.foes
  o.until(1, () => bird.wind > 0, 'a beak')
  o.move(0, 2)
  await o.catchUp('beak')
  o.until(0, () => !bird.wind, 'it to forget')
  o.go(1, nests[0].x)
  await o.catchUp('nest')
  await hint(/up as well as across/)
  o.go(1, nests[1].x)
  o.until(0, () => wind(2).strength(o.p.time) > 0.9, 'her')
  await o.catchUp('climb')
  o.go(1, summit.x)
  save = await o.catchUp('summit')
  assert.ok(save.check === summit.x && !o.harm)

  await page.reload()
  await ready()
  save = await v.saved()
  assert.deepEqual([save.check, save.s], [summit.x, summit.x])
  o = twin(v, save)
  o.until(1, () => o.p.x > 73.6, 'the sheet')
  o.move(0, 60)
  await o.catchUp('sheet')
  await hint(/smaller his shadow/)
  // Up to the chest, and down the other side.
  o.until(1, () => o.p.x > right(view) - 0.5, 'the last sound board')
  o.move(0, 2)
  await o.catchUp()
  await hint(/run when you hear her/)
  o.until(0, () => wind(3).due(o.p.time), 'her call')
  o.move(0, 26)
  o.until(1, () => o.p.x > 79.9, 'the edge')
  o.run.jump()
  o.until(1, () => o.p.x > boards.chest.x - 0.9, 'the nest')
  o.until(0, () => o.p.floor, 'a landing')
  assert.equal(o.p.floor, eyrie)
  save = await o.catchUp('eyrie')
  const { coins } = save
  await verb(v, 'Open chest')
  await page.keyboard.press('e')
  save = await v.saved()
  assert.ok(save.flags['65chest'] && save.coins > coins)
  o.go(1, 104.5)
  save = await o.catchUp('bell')
  assert.ok(save.check === yard.x && !o.harm)
  await hint(/fish to spare/)
  await verb(v, 'Ring the fish bell')
  o.run.attack()
  o.until(0, () => o.p.won, 'the bell')
  o.move(0, 64)
  save = await o.catchUp('supper')
  assert.ok(save.flags['65bell'])
  await hint(/supper/)
  o.until(1, () => o.p.x > right(yard) - 0.25, 'the edge')
  o.run.jump()
  o.until(1, () => o.p.x > 112.5, 'the middle')
  await o.catchUp('colony')
  o.until(1, () => o.p.floor, 'the far side')
  assert.equal(o.p.floor, foot)
  o.until(1, () => o.p.x > end + 0.9, 'the top of the stair')
  save = await o.catchUp('stair')
  assert.deepEqual([save.check, save.hp, o.harm], [end, p.hp, 0])
  await v.play([[1, 24]])
  await v.enter('The Heronry')
  await v.play([[0, 10]])
  await v.shot('heronry')
  save = await v.saved()
  assert.deepEqual([save.zone, save.entrance, save.hp], [61, 'nestStair', p.hp])

  // Back up, and all the way home. They're still waiting for supper.
  arrive(save, 65, 0, 'nestStair')
  await v.plant(save)
  await v.where('The High Boards')
  o = twin(v, await v.saved())
  assert.ok(o.p.won && o.p.x > foot.x - 1)
  o.go(-1, 0)
  o.until(-1, () => o.p.x < -1.4, 'the stair')
  save = await o.catchUp('home')
  assert.deepEqual([save.hp, o.harm], [p.hp, 0])
  await v.enter('The Stilt Walk')
  await v.play([[0, 30]])
  await v.shot('stiltwalk')
  save = await v.saved()
  assert.deepEqual([save.zone, save.entrance], [58, 'highStair'])
  await page.keyboard.press('m')
  assert.ok(await page.getByRole('button', { name: 'The High Boards' }).isVisible())
  for (const path of ['highStair', 'nestStair']) assert.equal(await page.locator(`[data-route="${path}"]`).count(), 1)
  if (process.env.SHOTS) await page.waitForTimeout(500)
  await v.shot('map')
  assert.deepEqual(v.errors, [])
}

// Practice, which never touches the save. Then into the net and out, through a dark board, and in from the far end.
async function mishaps(name, size) {
  const v = await visit(browser, name, size), { page } = v
  await page.goto(blank)
  const kept = { ...initial(), coins: 7 }
  await page.evaluate(data => localStorage.setItem('paperworld-1', JSON.stringify(data)), kept)
  await page.goto(built('HighBoards.html'))
  await page.waitForURL(game + '?practice=highBoards')
  await v.ready()
  await v.where('The High Boards')
  await v.play([[1, 20]])
  await v.saved()
  assert.deepEqual(await v.stored(), kept)

  const p = initial()
  arrive(p, 65, 0, 'highStair')
  await v.plant(p)
  let o = twin(v, await v.saved())
  o.go(1, shelf.x)
  o.until(0, () => o.run.level.winds[0].due(o.p.time + 1), 'a quiet spell')
  o.until(1, () => o.p.floor?.part === 'net', 'the net')
  o.until(1, () => o.p.x > 24.6, 'the end of it')
  await o.catchUp('net')
  await v.hint(/out of the net as well/)
  o.until(0, () => o.run.level.winds[0].strength(o.p.time) > 0.9, 'her')
  o.run.jump()
  o.move(1, 4)
  o.until(1, () => o.p.floor, 'the boards')
  assert.equal(o.p.floor, rest)
  await o.catchUp('out')
  assert.equal(o.harm, 0)

  // Stop on a dark board with nothing under it.
  Object.assign(p, { check: summit.x, s: summit.x })
  await v.plant(p)
  o = twin(v, await v.saved())
  o.until(1, () => o.p.x > 79, 'the middle of it')
  o.until(0, () => !o.p.floor, 'it to go')
  o.move(0, 8)
  await o.catchUp('dropped')
  o.until(0, () => o.p.floor && !o.p.fall, 'the lantern')
  let save = await o.catchUp('woken')
  assert.deepEqual([save.hp, o.p.x, o.harm], [p.hp - 1, summit.x, 1])

  // Anybody who comes up from the Heronry first has a bell of their own.
  arrive(p, 65, 0, 'nestStair')
  await v.plant(p)
  o = twin(v, await v.saved())
  await v.play([[0, 2]])
  await v.hint(/fish to spare/)
  o = twin(v, await v.saved())
  o.until(-1, () => o.run.nearBell(), 'the bell')
  await o.catchUp('second')
  await verb(v, 'Ring the fish bell')
  o.run.attack()
  o.until(0, () => o.p.won, 'the bell')
  o.move(0, 64)
  o.go(-1, yard.x)
  save = await o.catchUp('across')
  assert.ok(save.flags['65bell'] && save.check === yard.x && !o.harm)
  assert.deepEqual(v.errors, [])
}

const visits = {
  desktop: name => cross(name, { width: 1040, height: 630 }),
  phone: name => cross(name, { width: 390, height: 844 }),
  extra: name => mishaps(name, { width: 1040, height: 630 }),
}
const crossed = 'The Stilt Walk to the Heronry and back over the High Boards, with dark boards, herons, a Bittern, the chest, the bell, a reload and the map'
const told = { desktop: crossed, phone: crossed, extra: 'The net, a dark board, the second bell and practice' }
const chosen = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(visits)
try {
  await Promise.all(chosen.map(async name => {
    await visits[name](name)
    console.log(name + ': ' + told[name] + ', passed.')
  }))
} finally {
  await browser.close()
}
