import assert from 'node:assert/strict'
import { sheets, sedge, teasel } from '../src/clearings/rushlightLanding/layout.js'
import { initial } from '../src/story.js'
import { blank, built, game, launch, visit } from './sidePage.js'

// Run against the built files with node tests/rushlightLanding.mjs. SHOTS names a folder for screenshots.
const browser = await launch()

// Walk to a spot in short bursts, holding still in between, so that a Bittern always loses sight of the knight.
async function go(v, x, s, { wary = false } = {}) {
  for (let i = 0; i < 160; i++) {
    const p = await v.saved(), dx = x - p.x, ds = s - p.s, far = Math.hypot(dx, ds)
    if (far < 0.35) return p
    const keys = [dx > 0.2 ? 'd' : dx < -0.2 ? 'a' : '', ds > 0.2 ? 'w' : ds < -0.2 ? 's' : ''].filter(Boolean)
    for (const key of keys) await v.page.keyboard.down(key)
    await v.play([[0, far > 2 ? 10 : far > 0.8 ? 4 : 2]])
    for (const key of keys) await v.page.keyboard.up(key)
    if (wary) await v.play([[0, 24]])
  }
  assert.fail(`never reached ${x}, ${s}`)
}
const verb = async (v, text) => assert.equal(await v.page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), text)

async function cross(name, size) {
  const v = await visit(browser, name, size), { page, play, shot, saved, hint } = v
  await v.plant({ ...initial(), x: 0.3, s: -1.2 })
  await v.where('Badger Village')
  await play([[0, 8]])
  await shot('village')
  await go(v, 0.3, -2.3)
  await v.enter('Rushlight Landing')
  await play([[0, 20]])
  await shot('arrival')
  await hint(/Light a rush beside each old sheet.*0 \/ 3/)

  // The sheet by the yard.
  const light = async (n, wary) => {
    // The last one is reached from the north.
    await go(v, sheets[n].rush.x, sheets[n].rush.s + (n === 2 ? 0.9 : -0.9), { wary })
    await play([[0, 2]])
    await verb(v, 'Light the rush')
    await page.keyboard.press('e')
    await play([[0, 70]])
    await shot('sheet' + n)
    await hint(new RegExp(sheets[n].text.slice(0, 20)))
    assert.ok((await saved()).flags['57rush' + n])
  }
  const talk = async (spot, verbs, text) => {
    await go(v, spot.x, spot.s - 1.1)
    await play([[0, 2]])
    await verb(v, verbs)
    await page.keyboard.press('e')
    assert.match(await page.locator('#panel').innerText(), text)
    await shot(verbs.split(' ').at(-1).toLowerCase())
    await page.getByRole('button', { name: 'Continue' }).click()
    await play([[0, 2]])
  }
  await go(v, 1, 14)
  await light(0)
  await go(v, 4, 12.2)
  await go(v, 9, 12.2)
  await talk(sedge, 'Talk to Sedge', /Reed paper remembers/)
  // Down onto the mud, where one of the reeds has an eye.
  await go(v, 12.8, 9.4)
  await go(v, 12.6, 6.4, { wary: true })
  await hint(/has an eye/)
  await light(2, true)
  let p = await saved()
  assert.equal(p.hp, 5, 'holding still is enough')
  await go(v, 12.6, 6.4, { wary: true })
  await go(v, 12.8, 9.4, { wary: true })
  await go(v, 9.9, 12.2)
  await go(v, 0, 12.1)
  await go(v, -9.9, 12.2)
  await talk(teasel, 'Talk to Teasel', /a whole sandwich/)
  await light(1)
  await play([[0, 40]])
  await go(v, -9.9, 12.2)
  await go(v, 0, 12.1)
  await shot('lit')
  await hint(/See what Sedge makes of it/)
  await go(v, 9.9, 12.2)
  await talk(sedge, 'Talk to Sedge', /They wait for you to light something/)
  p = await saved()
  assert.ok(p.flags.rushBundle)
  await hint(/South along the pier/)
  await page.reload()
  await v.ready()
  p = await saved()
  assert.ok(p.zone === 57 && p.flags.rushBundle)
  await go(v, p.x > 5 ? 9.9 : 0, 12.2)
  await go(v, 0, 12.1)
  await go(v, 0, 3)
  await shot('pier')
  await go(v, 0, 0.1)
  await v.enter('The Stilt Walk')
  p = await saved()
  assert.deepEqual([p.zone, p.entrance, p.s, p.hp], [58, 'stiltWalk', 0, 5])
  await play([[-1, 20]])
  await v.enter('Rushlight Landing')
  p = await saved()
  assert.deepEqual([p.zone, p.entrance], [57, 'stiltWalk'])
  await page.keyboard.press('m')
  assert.ok(await page.getByRole('button', { name: 'The Stilt Walk' }).isVisible())
  for (const path of ['southSteps', 'stiltWalk']) assert.equal(await page.locator(`[data-route="${path}"]`).count(), 1)
  if (process.env.SHOTS) await page.waitForTimeout(500)
  await shot('map')
  assert.deepEqual(v.errors, [])
}

// The quiet corner by way of the stones, a beak in the boards, and practice, which never touches the save.
async function corner(name, size) {
  const v = await visit(browser, name, size), { page, play, shot, saved } = v
  await page.goto(blank)
  const kept = { ...initial(), coins: 7 }
  await page.evaluate(data => localStorage.setItem('paperworld-1', JSON.stringify(data)), kept)
  await page.goto(built('RushlightLanding.html'))
  await page.waitForURL(game + '?practice=rushlightLanding')
  await v.ready()
  await v.where('Rushlight Landing')
  await play([[0, 20]])
  // Straight down the pier. Practice here carries on into the Stilt Walk and back.
  await page.keyboard.down('s')
  await play([[0, 150]])
  await page.keyboard.up('s')
  await v.enter('The Stilt Walk')
  await play([[1, 20], [-1, 60]])
  await v.enter('Rushlight Landing')
  await v.saved()
  assert.deepEqual(await v.stored(), kept)

  const start = { ...initial(), zone: 57, entrance: 'southSteps', marks: { 57: true }, x: 0, s: 2.6, check: 2.6 }
  await v.plant(start)
  for (const [x, s] of [[-1.95, 2.6], [-3.7, 3], [-5.5, 2.5], [-7.3, 2.2], [-9.1, 2.6], [-10.7, 2.1], [-12.4, 1.7]]) await go(v, x, s, { wary: true })
  await verb(v, 'Open chest')
  const { coins } = await saved()
  await page.keyboard.press('e')
  let p = await saved()
  assert.ok(p.flags['57chest'] && p.coins > coins && p.hp === 5)
  // Shuffle on the spot until it has had enough. Any wider would step out from under its beak.
  const key = { a: -1, d: 1 }
  let was
  for (let i = 0; i < 90 && p.hp === 5; i++) {
    for (const k of Object.keys(key)) {
      await page.keyboard.down(k)
      await play([[0, 2]])
      await page.keyboard.up(k)
    }
    was = p
    p = await saved()
    if (i === 14) await shot('warning')
  }
  assert.equal(p.hp, was.hp - 1)
  await shot('stuck')
  assert.deepEqual(v.errors, [])
}

const visits = {
  desktop: name => cross(name, { width: 1040, height: 630 }),
  phone: name => cross(name, { width: 390, height: 844 }),
  extra: name => corner(name, { width: 1040, height: 630 }),
}
const crossed = 'Village to the Stilt Walk and back, with three sheets, both otters, a Bittern, a reload and the map'
const told = { desktop: crossed, phone: crossed, extra: 'Practice through both levels, the stones, the chest and a jab' }
const chosen = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(visits)
try {
  await Promise.all(chosen.map(async name => {
    await visits[name](name)
    console.log(name + ': ' + told[name] + ', passed.')
  }))
} finally {
  await browser.close()
}
