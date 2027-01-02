import assert from 'node:assert/strict'
import { milestones, soddenMile as area } from '../src/passages/soddenMile/area.js'
import { arrive, center, initial } from '../src/story.js'
import { blank, built, game, launch, visit } from './sidePage.js'

// Run against the built files with node tests/soddenMile.mjs. SHOTS names a folder for screenshots. It is
// quicker as three commands at once, each with the name of a visit: desktop, phone or extra.
const browser = await launch()
const here = area.id, [, rushX, rushS] = area.points.find(([type]) => type === 'rush')
const stones = area.points.filter(([type]) => type === 'milestone')
const chest = area.points.find(([type]) => type === 'chest')

const hint = v => v.page.locator('#quest small').innerText()
const verb = async (v, text) => assert.equal(await v.page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), text)
async function press(v, dx, ds, frames) {
  const far = Math.hypot(dx, ds) || 1
  const keys = [dx / far > 0.38 ? 'd' : dx / far < -0.38 ? 'a' : '', ds / far > 0.38 ? 'w' : ds / far < -0.38 ? 's' : ''].filter(Boolean)
  for (const key of keys) await v.page.keyboard.down(key)
  await v.play([[0, frames]])
  for (const key of keys) await v.page.keyboard.up(key)
}
// Walk to a point, measured across the road from its middle. `act` can do something else for a moment instead.
async function go(v, x, s, { near = 0.45, act } = {}) {
  for (let i = 0; i < 500; i++) {
    const p = await v.saved(), dx = center(here, s) + x - p.x, ds = s - p.s, far = Math.hypot(dx, ds)
    if (far < near) return p
    if (await act?.(p)) continue
    // Follow the bends on a long walk, and don't drift to one side.
    const to = Math.abs(ds) > 3 ? center(here, p.s + Math.sign(ds) * 2) + x * Math.min(1, 6 / Math.abs(ds)) - p.x : dx
    await press(v, to, Math.abs(ds) > 3 ? Math.sign(ds) * 2 : ds, far > 3 ? 8 : far > 0.9 ? 4 : 1)
  }
  assert.fail(`never reached ${x}, ${s}: ${JSON.stringify(await v.saved().then(({ x, s, zone }) => [x, s, zone]))}`)
}
// Stand beside something at the edge of the road.
const beside = ([, x, s]) => [x - Math.sign(x) * 1.1, s - 0.3]
async function read(v, n) {
  await go(v, ...beside(stones[n]))
  await v.play([[0, 2]])
  await verb(v, 'Read the milestone')
  await v.page.keyboard.press('e')
  assert.ok((await v.page.locator('body').innerText()).includes(milestones[n]))
  if (!n) await v.shot('milestone')
  await v.page.getByRole('button', { name: 'Walk on' }).click()
  await v.play([[0, 2]])
}
// What the hints say to do about wasps and a Bittern, a fifth of a second late.
function heed(v, seen) {
  let still = 0
  return async () => {
    const text = await hint(v)
    if (!seen.has(text)) {
      seen.add(text)
      const shown = { 'They can hear': 'stirring', 'Stop running': 'swarm', 'Smoke makes': 'smoke', 'Hold still': 'bittern', 'Wading is': 'wading' }
      for (const [start, name] of Object.entries(shown)) if (text.startsWith(start)) await v.shot(name)
    }
    still = /They can hear|Stop running|Hold still/.test(text) ? still + 1 : 0
    if (still < 2) return false
    await v.play([[0, 6]])
    return true
  }
}

async function walk(name, size) {
  const v = await visit(browser, name, size), { page, play, shot, saved } = v
  const p = initial()
  p.paths.southSteps = true
  arrive(p, 57, 0, 'soddenMile')
  await v.plant(p)
  await v.where('Rushlight Landing')
  await press(v, 1, 0, 6)
  await shot('landing')
  await v.enter('The Sodden Mile')
  await play([[0, 20]])
  await shot('start')
  await read(v, 0)

  // One key, all the way through the water under the nest.
  const seen = new Set()
  let save = await go(v, 0, 41, { act: heed(v, seen) })
  assert.ok(seen.has('Wading is slow enough. They don’t mind'))
  assert.ok(![...seen].some(text => /hear you|Stop/.test(text)))
  assert.equal(save.hp, p.hp)
  await read(v, 1)

  // Run under the second nest without lighting the rush, stop when they come out, and they go home.
  await go(v, 0, 45)
  await page.keyboard.down('w')
  for (let i = 0; !/Stop running/.test(await hint(v)); i++) { assert.ok(i < 60, 'never woke'); await play([[0, 2]]) }
  await play([[0, 10]])
  await shot('out')
  await page.keyboard.up('w')
  await play([[0, 70]])
  assert.doesNotMatch(await hint(v), /Stop running/)
  save = await saved()
  assert.equal(save.hp, p.hp)
  // Then go back for the rush, a little at a time.
  await go(v, rushX - 1.1, rushS, { act: heed(v, seen) })
  await play([[0, 2]])
  await verb(v, 'Light the rush')
  await page.keyboard.press('e')
  await play([[0, 50]])
  await shot('lit')
  assert.ok((await saved()).flags['59rush0'])
  seen.clear()
  await go(v, 0, 54, { act: heed(v, seen) })
  assert.ok(seen.has('Smoke makes them drowsy. Go as fast as you like'))
  assert.ok(![...seen].some(text => /hear you|Stop/.test(text)))

  // Up the lane to the orchard, and straight back.
  await go(v, -2.4, area.spur)
  await press(v, -1, 0, 3)
  await shot('gate')
  await v.enter('Apple Orchard')
  save = await saved()
  assert.deepEqual([save.zone, save.entrance, !!save.paths.fieldGate], [22, 'fieldGate', true])
  await play([[0, 20]])
  await shot('orchard')
  await page.keyboard.press('m')
  assert.equal(await page.locator('[data-route="fieldGate"]').count(), 1)
  if (process.env.SHOTS) await page.waitForTimeout(500)
  await shot('map')
  await page.keyboard.press('m')
  await press(v, 0, -1, 8)
  await v.enter('The Sodden Mile')
  await play([[0, 10]])
  assert.ok(Math.abs((await saved()).s - area.spur) < 2)

  // Then on to the Ford, for the post and whatever he left on the way.
  await read(v, 2)
  seen.clear()
  await go(v, 0, 89.5, { act: heed(v, seen) })
  assert.ok([...seen].some(text => /has an eye|Hold still/.test(text)))
  await read(v, 3)
  const second = area.points.filter(([type]) => type === 'rush')[1]
  await go(v, ...beside(second))
  await play([[0, 2]])
  await verb(v, 'Light the rush')
  await page.keyboard.press('e')
  const { coins } = await saved()
  await go(v, ...beside(chest))
  await play([[0, 2]])
  await verb(v, 'Open chest')
  await page.keyboard.press('e')
  save = await saved()
  assert.ok(save.flags['59chest'] && save.coins > coins)
  await read(v, 4)
  await go(v, 0, area.length - 1)
  await press(v, 0, 1, 2)
  await shot('end')
  await v.enter("Postman's Ford")
  save = await saved()
  // Coming back in by the orchard walked only part of the road, so the map doesn't show the whole of it yet.
  assert.deepEqual([save.zone, save.entrance, !!save.paths.soddenMile], [60, 'soddenMile', false])
  assert.equal(save.hp, p.hp, 'nobody who listens is hurt')
  // And back the way the postman comes, which starts at the other end.
  await play([[0, 10]])
  await press(v, -1, 0, 14)
  await v.enter('The Sodden Mile')
  await play([[0, 10]])
  await shot('back')
  save = await saved()
  assert.deepEqual([save.zone, save.origin], [here, 60])
  await press(v, 0, -1, 14)
  await v.enter("Postman's Ford")
  assert.deepEqual(v.errors, [])
}

// Somebody who doesn't listen, then practice, which never touches the save.
async function mishaps(name, size) {
  const v = await visit(browser, name, size), { page, play, shot, saved } = v
  const p = initial()
  arrive(p, 57, 0, 'soddenMile')
  await v.plant(p)
  await press(v, 1, 0, 6)
  await v.enter('The Sodden Mile')
  await go(v, 0, 47)
  let warned = false, hurt = p.hp
  for (let i = 0; i < 400 && hurt === p.hp; i++) {
    await press(v, i % 20 < 10 ? 1 : -1, 0, 2)
    if (!warned && /Stop running/.test(await hint(v))) { warned = true; await shot('chase') }
    if (process.env.SHOTS && i % 2 === 0) await shot('dart' + i)
    hurt = (await saved()).hp
  }
  assert.ok(warned)
  assert.equal(hurt, p.hp - 1)
  await shot('stung')
  // Run for it, home to the landing.
  await go(v, 0, 2.4)
  await press(v, 0, -1, 3)
  await v.enter('Rushlight Landing')
  const save = await saved()
  assert.deepEqual([save.zone, save.entrance, save.hp > 0], [57, 'soddenMile', true])

  await page.goto(blank)
  const kept = { ...initial(), coins: 7 }
  await page.evaluate(data => localStorage.setItem('paperworld-1', JSON.stringify(data)), kept)
  await page.goto(built('SoddenMile.html'))
  await page.waitForURL(game + '?practice=soddenMile')
  await v.ready()
  await v.where('The Sodden Mile')
  await play([[0, 20]])
  await saved()
  assert.deepEqual(await v.stored(), kept)
  assert.deepEqual(v.errors, [])
}

const visits = {
  desktop: name => walk(name, { width: 1040, height: 630 }),
  phone: name => walk(name, { width: 390, height: 844 }),
  extra: name => mishaps(name, { width: 1040, height: 630 }),
}
const only = process.argv[2]
try {
  await Promise.all(Object.entries(visits).filter(([name]) => !only || name === only).map(([name, act]) => act(name)))
  console.log('The Sodden Mile can be walked, run and reloaded' + (only ? ' (' + only + ')' : ''))
} finally {
  await browser.close()
}
