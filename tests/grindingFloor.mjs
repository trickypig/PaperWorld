import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { initial } from '../src/story.js'

// Run against the built site with node tests/grindingFloor.mjs. SHOTS names a folder for screenshots.
const server = await preview({ preview: { host: '127.0.0.1', port: 4220 } })
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 560 }, hasTouch: true })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(20000)
  await page.addInitScript(() => {
    const seed = sessionStorage.getItem('seed')
    if (seed) localStorage.setItem('paperworld-1', seed)
    sessionStorage.removeItem('seed')
  })
  const key = code => page.keyboard.press(code)
  const ready = () => page.waitForSelector('#loading', { state: 'hidden' })
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('paperworld-1')))
  const title = () => page.locator('h1').innerText()
  const shot = name => process.env.SHOTS && page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
  const action = name => page.waitForFunction(label => {
    const el = document.querySelector('#interact')
    return !el.hidden && el.dataset.action === label
  }, name)
  async function enter(name, touch) {
    await action('Enter ' + name)
    if (touch) await page.locator('#interact').tap()
    else await key('e')
    await page.waitForFunction(label => document.querySelector('h1').textContent === label, name)
    const p = await saved()
    assert.deepEqual([p.unlocked, p.hp, p.potions], [0, 2, 0])
    return p
  }
  async function go(dir, name, touch) {
    await page.keyboard.down(dir)
    await action('Enter ' + name)
    await page.keyboard.up(dir)
    return enter(name, touch)
  }
  async function reload() {
    await page.reload()
    await ready()
  }
  async function load(zone, x, s, previous = {}) {
    const data = { ...initial(), hp: 2, potions: 0, ...previous, zone, x, s }
    await page.evaluate(p => sessionStorage.setItem('seed', JSON.stringify(p)), data)
    await reload()
  }
  await page.goto(server.resolvedUrls.local[0])
  await ready()

  // Up the steps from the bank, then in at the mill door.
  await load(28, 6, 11.5)
  await shot('yard')
  await page.keyboard.down('a')
  // The game saves every couple of seconds. The dock's sacks stop the knight there.
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('paperworld-1')).x < 0.6)
  await page.keyboard.up('a')
  await shot('dock')
  await load(28, 2, 11.3)
  const inside = await go('w', 'Grinding Floor')
  assert.ok(inside.marks[40] && inside.paths.loadingDock)
  await shot('floor')
  await reload()
  assert.equal(await title(), 'Grinding Floor')
  await go('s', 'Mill Yard', true)
  await shot('door')
  await go('w', 'Grinding Floor', true)
  console.log('Loading dock in both directions, by key and touch, with a reload, passed')

  await load(40, 4.4, 3.6, inside)
  await action('Talk to the miller')
  await key('e')
  assert.match(await page.locator('#panel').innerText(), /good knock/)
  await shot('miller')
  await key('Escape')
  await load(40, 0, 7.6, inside)
  await key('j')
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('paperworld-1')).flags['40stardust'])
  await page.waitForTimeout(500)
  await shot('stardust')
  const paid = await saved()
  assert.equal(paid.coins, 14)
  await reload()
  await key('j')
  await page.waitForTimeout(600)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  assert.equal((await saved()).coins, 14)
  console.log('Miller and one-time stardust passed')

  await load(40, 10, 12.6, paid)
  await shot('hoist')
  const up = await go('w', 'Sack Loft')
  assert.ok(up.paths.hoist && up.check === 73.4)
  await shot('landing')
  await reload()
  assert.equal(await title(), 'Sack Loft')
  // Jump back onto the cage, wherever it is, and wait for it to reach the bottom.
  await page.keyboard.down('a')
  await page.waitForTimeout(180)
  await page.keyboard.down('Space')
  await page.waitForTimeout(600)
  await page.keyboard.up('a')
  await page.keyboard.up('Space')
  await action('Enter Grinding Floor')
  await shot('ride')
  const down = await enter('Grinding Floor')
  assert.ok(down.s < 13 && down.x === 10)
  await key('m')
  assert.equal(await page.locator('#caption').innerText(), 'Mosswater')
  assert.equal(await page.locator('.map-lines path').count(), 2)
  await page.getByRole('button', { name: 'Grinding Floor' }).click()
  assert.equal(await title(), 'Grinding Floor')
  console.log('Hoist up and down, map lines and map travel passed')

  if (process.env.SHOTS) {
    const paths = Object.fromEntries(['westBridge', 'flourRoad', 'loadingDock', 'hoist', 'loftStairs', 'hillPasture', 'quarryShelf', 'waterside', 'market'].map(k => [k, true]))
    const marks = Object.fromEntries([20, 27, 28, 36, 37, 39, 40].map(i => [i, true]))
    await load(40, 0, 4, { paths, marks })
    await key('m')
    await shot('map')
    await page.setViewportSize({ width: 390, height: 780 })
    await shot('map-phone')
    await key('m')
    await page.waitForTimeout(300)
    await shot('phone')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
