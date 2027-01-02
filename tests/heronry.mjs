import assert from 'node:assert/strict'
import { entrances, guards, outlook, points, progress, radius, rotten, rush, cradle, spot, top, treadAt } from '../src/clearings/heronry/layout.js'
import { arrive, initial } from '../src/story.js'
import { blank, built, game, launch, visit } from './sidePage.js'

// Run against the built files with node tests/heronry.mjs. SHOTS names a folder for screenshots. It is
// quicker as three commands at once, each with the name of a visit: desktop, phone or extra.
const browser = await launch()
const frame = 0.025, late = 0.2
const way = entrances.nestStair, chest = points.find(([type]) => type === 'chest')

// Hold keys for a few frames. They follow the screen, so turn them with the camera.
async function press(v, dx, ds, frames, p) {
  const { yaw } = outlook(p.x, p.s), far = Math.hypot(dx, ds) || 1
  const right = (dx * Math.cos(yaw) - ds * Math.sin(yaw)) / far, up = (dx * Math.sin(yaw) + ds * Math.cos(yaw)) / far
  const keys = [right > 0.38 ? 'd' : right < -0.38 ? 'a' : '', up > 0.38 ? 'w' : up < -0.38 ? 's' : ''].filter(Boolean)
  for (const key of keys) await v.page.keyboard.down(key)
  await v.play([[0, frames]])
  for (const key of keys) await v.page.keyboard.up(key)
}
async function go(v, x, s, near = 0.35) {
  for (let i = 0; i < 200; i++) {
    const p = await v.saved(), dx = x - p.x, ds = s - p.s, far = Math.hypot(dx, ds)
    if (far < near) return p
    await press(v, dx, ds, far > 2 ? 10 : far > 0.8 ? 4 : 2, p)
  }
  assert.fail(`never reached ${x}, ${s}`)
}
const hint = v => v.page.locator('#quest small').innerText()
const verb = async (v, text) => assert.equal(await v.page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), text)

// Up or down the stair to `goal`, going by nothing but what the screen says, a fifth of a second late. Returns
// every hint that came up. `see` is called the first time each one does.
async function climb(v, goal, { to = 1, see } = {}) {
  const seen = new Set()
  let still = 0, lull = 0
  for (let i = 0; i < 2400; i++) {
    const p = await v.saved(), u = progress(p.x, p.s), text = await hint(v)
    if (to > 0 ? u >= goal : u <= goal) return seen
    if (!seen.has(text)) {
      seen.add(text)
      await see?.(text, p)
    }
    const stop = /Stop!|Hold still/.test(text), down = /Go on/.test(text), shaky = treadAt(u, 0.35) >= 0
    still = stop ? still + 2 * frame : 0
    lull = down ? lull + 2 * frame : 0
    // Keep off the dark boards late in a lull, and never wait on one.
    const wait = stop && still >= late && !(shaky && /Her|she/.test(text)) || down && !shaky && lull > 0.45 && treadAt(u + 0.5 / radius(u), 0.3) >= 0
    const on = spot(u + to * 0.9 / radius(u))
    await (wait ? v.play([[0, 2]]) : press(v, on.x - p.x, on.s - p.s, 2, p))
  }
  assert.fail('never reached ' + goal)
}

async function cross(name, size) {
  const v = await visit(browser, name, size), { page, play, shot, saved } = v
  const p = initial()
  p.flags['58bell'] = p.flags['65bell'] = true
  Object.assign(p, { paths: { southSteps: true, stiltWalk: true, highStair: true, nestStair: true } })
  arrive(p, 61, 0, 'nestStair')
  await v.plant(p)
  await v.where('The Heronry')
  await play([[0, 10]])
  await shot('arrival')
  await v.hint(/Climb to the nest at the top/)
  await go(v, way.x, 2)
  await go(v, -2, 2)
  await play([[0, 24]])
  await shot('dock')
  const look = { Hold: 'watch', 'The dark': 'dark', 'One of the sticks': 'bittern', 'Her head is coming': 'stir' }
  const see = prefix => async text => { for (const [start, shown] of Object.entries(look)) if (text.startsWith(start)) await shot(prefix + shown) }
  let seen = await climb(v, 3.12, { see: see('one-') })
  for (const text of [/has an eye/, /Go on/, /Stop!/, /while she looks/]) assert.ok([...seen].some(o => text.test(o)), String(text))
  assert.ok(![...seen].some(o => /saw you/.test(o)), 'never seen')
  await play([[0, 4]])
  await v.hint(/decided you’re a reed/)
  let save = await saved()
  assert.ok(save.flags['61calm0'] && save.hp === p.hp)
  await page.reload()
  await v.ready()
  assert.ok((await saved()).flags['61calm0'])

  // Over the dark boards, or back up to them if the reload went back down.
  seen = await climb(v, 4.5, { see: see('two-') })
  assert.ok(![...seen].some(o => /Go on|saw you/.test(o)), 'she has stopped looking')
  save = await saved()
  const { coins } = save
  const beside = spot(4.66, -0.55)
  await go(v, beside.x, beside.s, 0.5)
  await play([[0, 2]])
  await verb(v, 'Open chest')
  await page.keyboard.press('e')
  save = await saved()
  assert.ok(save.flags['61chest'] && save.coins > coins && chest)

  // Let the second one see something move.
  await climb(v, guards[1].from + 0.1)
  for (let i = 0; !/while she looks/.test(await hint(v)); i++) { assert.ok(i < 200); await play([[0, 2]]) }
  await play([[0, 6]])
  const { hp } = await saved()
  await play([[1, 12]])
  await v.hint(/She saw you move/)
  await shot('caught')
  await play([[0, 40]])
  save = await saved()
  assert.equal(save.hp, hp, 'being seen costs nothing')
  assert.ok(Math.abs(progress(save.x, save.s) - guards[1].from) < 0.15)
  // Then do it properly.
  await climb(v, 7.2, { see: see('three-') })
  save = await saved()
  assert.ok(save.flags['61calm1'])
  await play([[0, 2]])
  await v.hint(/chicks does whatever you do/)
  await shot('chicks')
  await climb(v, 9.3)
  await go(v, top.x, top.s + 2.4)
  await play([[0, 60]])
  await v.hint(/See what his nest is lined with/)
  await shot('top')

  await go(v, cradle.x + 0.95, cradle.s + 1.15, 0.3)
  await play([[0, 2]])
  await verb(v, 'Read the lining of the nest')
  await page.keyboard.press('e')
  await shot('drafts')
  await page.getByRole('button', { name: 'Put them back' }).click()
  await play([[0, 2]])
  assert.ok((await saved()).flags.heronDrafts)
  await go(v, rush.x, rush.s + 0.95, 0.3)
  await play([[0, 2]])
  await verb(v, 'Light the rush')
  await page.keyboard.press('e')
  await play([[0, 60]])
  await v.hint(/flying off to the north/)
  await shot('sheet')
  assert.ok((await saved()).flags['61rush'])
  await play([[0, 120]])
  await v.hint(/standing out on the ink/)
  await shot('ink')

  // Nobody minds on the way down.
  await go(v, top.x, top.s + 2.6)
  seen = await climb(v, 0.25, { to: -1 })
  assert.ok(![...seen].some(o => /Go on|saw you|coming up/.test(o)))
  await go(v, way.x + 2, 2)
  await go(v, way.x, 3)
  await go(v, way.x, way.s - 0.6, 0.5)
  await play([[0, 2]])
  await page.keyboard.press('m')
  assert.ok(await page.getByRole('button', { name: 'The Heronry' }).isVisible())
  assert.equal(await page.locator('[data-route="nestStair"]').count(), 1)
  if (process.env.SHOTS) await page.waitForTimeout(500)
  await shot('map')
  await page.keyboard.press('m')
  await play([[0, 2]])
  await v.enter('The High Boards')
  save = await saved()
  assert.deepEqual([save.zone, save.entrance], [65, 'nestStair'])
  await play([[0, 10]])
  await shot('highboards')
  assert.deepEqual(v.errors, [])
}

// Down through a dark board, and practice, which never touches the save.
async function mishaps(name, size) {
  const v = await visit(browser, name, size), { page, play, shot, saved } = v
  await page.goto(blank)
  const kept = { ...initial(), coins: 7 }
  await page.evaluate(data => localStorage.setItem('paperworld-1', JSON.stringify(data)), kept)
  await page.goto(built('Heronry.html'))
  await page.waitForURL(game + '?practice=heronry')
  await v.ready()
  await v.where('The Heronry')
  await play([[-1, 20]])
  await saved()
  assert.deepEqual(await v.stored(), kept)

  const p = initial()
  Object.assign(p.flags, { '61calm0': true, '61calm1': true })
  arrive(p, 61, 0, 'nestStair')
  Object.assign(p, spot((rotten[0][0] + rotten[0][1]) / 2))
  await v.plant(p)
  await play([[0, 30]])
  await shot('creaking')
  await play([[0, 22]])
  await shot('falling')
  await play([[0, 50]])
  const save = await saved()
  assert.equal(save.hp, p.hp - 1)
  assert.ok(Math.abs(progress(save.x, save.s) - rotten[0][0]) < 0.5 && treadAt(progress(save.x, save.s), 0.2) < 0)
  await play([[0, 60]])
  await shot('mended')
  assert.equal((await saved()).hp, save.hp)
  assert.deepEqual(v.errors, [])
}

const visits = {
  desktop: name => cross(name, { width: 1040, height: 630 }),
  phone: name => cross(name, { width: 390, height: 844 }),
  extra: name => mishaps(name, { width: 1040, height: 630 }),
}
const climbed = 'To the top and back, past both herons, the dark boards, the chest, the nest, the sheet and a reload'
const told = { desktop: climbed, phone: climbed, extra: 'A fall through a dark board and practice' }
const chosen = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(visits)
try {
  await Promise.all(chosen.map(async name => {
    await visits[name](name)
    console.log(name + ': ' + told[name] + ', passed.')
  }))
} finally {
  await browser.close()
}
