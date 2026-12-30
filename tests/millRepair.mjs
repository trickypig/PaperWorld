import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer, preview } from 'vite'
import { hub, grate } from '../src/millRepair.js'
import { loft } from '../src/side/levels/sackLoft/level.js'
import { initial } from '../src/story.js'

// Run against the built site with node tests/millRepair.mjs. SHOTS names a folder for screenshots,
// and takes those instead of running the checks.
const server = await preview({ preview: { host: '127.0.0.1', port: 4222 } })
// The loft's bell is a climb from either end, so that check needs the source to set the knight there.
const dev = await createServer({ server: { host: '127.0.0.1', port: 4223 } })
await dev.listen()
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const sites = [
  { name: 'yard', zone: 28, x: hub.x, s: hub.s - 2.4 },
  { name: 'grate', zone: 36, x: grate.x, s: grate.s, touch: true },
  { name: 'loft', zone: 39, x: 0, s: 0, entrance: 'quarryShelf', climb: true },
]
// Each page has its own save, so the checks can run side by side.
async function play(check) {
  const context = await browser.newContext({ viewport: { width: 960, height: 560 }, hasTouch: true })
  const page = await context.newPage(), errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(30000)
  await page.addInitScript(() => {
    const seed = sessionStorage.getItem('seed')
    if (seed) localStorage.setItem('paperworld-1', seed)
    sessionStorage.removeItem('seed')
  })
  const key = code => page.keyboard.press(code)
  const ready = () => page.waitForSelector('#loading', { state: 'hidden' })
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('paperworld-1')))
  const shot = name => process.env.SHOTS && page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
  const action = name => page.waitForFunction(label => {
    const el = document.querySelector('#interact')
    return !el.hidden && el.dataset.action === label
  }, name)
  async function load(zone, x, s, previous = {}) {
    const data = { ...initial(), hp: 2, potions: 0, ...previous, zone, x, s, check: s }
    await page.evaluate(p => sessionStorage.setItem('seed', JSON.stringify(p)), data)
    await page.reload()
    await ready()
  }
  // Leaving the window saves right away.
  const settle = async () => {
    await page.waitForTimeout(450)
    await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    return saved()
  }
  // Set the knight down at the left end of the bell's ledge, too far from the bell to ring it.
  const visit = async ({ zone, x, s, entrance = null, climb }, p) => {
    await load(zone, x, s, { ...p, entrance })
    if (!climb) return
    await page.evaluate(async at => {
      const { session } = await import('/src/game/session.js')
      Object.assign(session.battle.hero, at, { floor: null })
    }, { x: loft.bell.x - 2.6, y: loft.bell.y + 0.1 })
    await page.waitForTimeout(500)
  }
  const swing = touch => touch ? page.locator('#hit').tap() : key('j')
  await page.goto(dev.resolvedUrls.local[0])
  await ready()

  await check({ page, key, action, load, saved, settle, visit, swing, shot, ready })
  assert.deepEqual(errors, [])
  await context.close()
}

const cutAt = first => async ({ page, settle, visit, swing, ready }) => {
  await visit(first)
  await swing(first.touch)
  await page.waitForFunction(() => /sash comes free/.test(document.querySelector('#toast').textContent))
  let p = await settle()
  assert.deepEqual([p.coins, p.hp, p.potions, p.unlocked], [0, 2, 0, 0], first.name)
  assert.deepEqual(p.flags, { millRepair: true })
  // The sash stays cut after a reload, here and at the other two places.
  await page.reload()
  await ready()
  for (const next of [first, ...sites.filter(o => o !== first)]) {
    if (next !== first) await visit(next, p)
    await swing(next.touch)
    p = await settle()
    assert.deepEqual([p.coins, p.hp, p.potions, p.unlocked], [0, 2, 0, 0], first.name + ' then ' + next.name)
    assert.deepEqual(p.flags, { millRepair: true })
  }
  console.log('One cut frees the sash from the ' + first.name + ' passed')
}

async function talk({ page, key, action, load, saved }) {
  const flags = { millRepair: true }
  await load(28, 4.2, 11.6, { marks: { 28: true } })
  await action('Talk to the miller')
  await key('e')
  assert.match(await page.locator('#panel').innerText(), /One cut anywhere/)
  await key('Escape')
  await key('q')
  assert.match(await page.locator('#panel').innerText(), /jammed the wheel/)
  // A letter drifts by in the wheat.
  await load(27, -4, 5.4)
  await action('Look at the paper boat')
  await key('e')
  assert.match(await page.locator('#panel').innerText(), /It’s a letter[^“]*“.+”/)
  if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/letter.png' })
  await key('Escape')
  // Whichever room the miller is met in first, they pay there and only there.
  for (const spots of [[[28, 4.2, 11.6], [40, 4.4, 3.6]], [[40, 4.4, 3.6], [28, 4.2, 11.6]]]) {
    let p = { marks: { 28: true }, flags }
    for (const [i, spot] of spots.entries()) {
      await load(...spot, p)
      await action('Talk to the miller')
      await key('e')
      const words = await page.locator('#panel').innerText()
      assert.equal(/You earned 25 gold/.test(words), !i)
      p = await saved()
      assert.equal(p.coins, 25)
    }
  }
  await key('Escape')
  await key('q')
  assert.match(await page.locator('#panel').innerText(), /turning again/)
  await load(36, 0, 13, { flags })
  await page.waitForTimeout(300)
  assert.ok(await page.locator('#interact').isHidden())
  console.log('Letter, miller, journal and grate before and after passed')
}

async function pictures({ page, key, action, load, visit, swing, shot }) {
  const flags = { millRepair: true }
  for (const site of sites) {
    await visit(site)
    await shot(site.name + '-before')
    await swing(site.touch)
    await page.waitForTimeout(300)
    await shot(site.name + '-cut')
  }
  await load(0, 5.4, 5.4, { flags: { ...flags, bram: true } })
  await shot('bakery')
  await load(40, -5, 5, { flags })
  await shot('stones')
  for (const [name, repaired] of [['gears-before', {}], ['gears-after', flags]]) {
    await load(41, 0, 0, { flags: repaired, entrance: 'millChute' })
    await page.keyboard.down('d')
    await page.waitForTimeout(330)
    await page.keyboard.up('d')
    await page.waitForTimeout(1200)
    await shot(name)
  }
  // A road can only be walked into, not loaded.
  await load(28, 11.5, 5, { flags })
  await page.keyboard.down('d')
  await action('Enter Flour Cart Road')
  await page.keyboard.up('d')
  await key('e')
  await page.waitForFunction(() => document.querySelector('h1').textContent === 'Flour Cart Road')
  await page.keyboard.down('w')
  await page.waitForTimeout(900)
  await page.keyboard.up('w')
  await shot('delivery')
}

try {
  await Promise.all(process.env.SHOTS ? [play(pictures), play(talk)] : [...sites.map(site => play(cutAt(site))), play(talk)])
} finally {
  await browser.close()
  await server.close()
  await dev.close()
}
