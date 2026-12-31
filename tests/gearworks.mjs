import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { initial } from '../src/story.js'

// Run against the built site with node tests/gearworks.mjs. SHOTS names a folder for screenshots.
const server = await preview({ preview: { host: '127.0.0.1', port: 4221 } })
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

  // Down through the trapdoor, and back up by key and touch.
  await load(40, -5.2, 11.6)
  await shot('trapdoor')
  const top = await go('w', 'Gearworks')
  assert.ok(top.marks[41] && top.paths.millChute && top.check === 0)
  assert.match(await page.locator('#quest').innerText(), /shift bell/)
  await shot('landing')
  await reload()
  assert.equal(await title(), 'Gearworks')
  await go('a', 'Grinding Floor', true)
  await go('w', 'Gearworks', true)
  console.log('Trapdoor in both directions, by key and touch, with a reload, passed')

  // From the Underwheel, and back again.
  await load(36, -11.5, 3, top)
  await shot('tunnel-door')
  const low = await go('a', 'Gearworks')
  assert.ok(low.paths.maintenanceTunnel && low.check === 67)
  await shot('tunnel')
  await go('d', 'The Underwheel')
  await go('a', 'Gearworks')
  console.log('Tunnel door in both directions passed')

  // The practice link plays the level without touching the save.
  const before = await saved()
  await page.goto(server.resolvedUrls.local[0] + '?practice=gearworks')
  await ready()
  assert.equal(await title(), 'Gearworks')
  assert.deepEqual(await saved(), before)
  await page.goto(server.resolvedUrls.local[0])
  await ready()

  await load(40, 0, 4, { ...before, flags: { '41bell': true } })
  await key('m')
  assert.equal(await page.locator('#caption').innerText(), 'Mosswater')
  assert.equal(await page.locator('.map-lines path').count(), 2)
  await shot('map')
  await page.getByRole('button', { name: 'Gearworks' }).click()
  assert.equal(await title(), 'Gearworks')
  assert.match(await page.locator('#quest').innerText(), /Left to Grinding Floor · Right to The Underwheel/)
  console.log('Practice link, map lines and map travel passed')

  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
