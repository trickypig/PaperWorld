import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { foes, initial } from '../src/story.js'

// Run against the built site with node tests/quarryRoads.mjs. SHOTS names a folder for screenshots.
const server = await preview({ preview: { host: '127.0.0.1', port: 4223 } })
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const cleared = Object.fromEntries([38, 48, 49].flatMap(i => foes(i)).map(o => [o.id, true]))
const errors = []

// Each trip has its own page and save, so they can run side by side.
async function trip(zone, x, s, previous, walk) {
  const context = await browser.newContext({ viewport: { width: 960, height: 560 } })
  const page = await context.newPage()
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(90000)
  const data = { ...initial(), hp: 2, potions: 0, cleared, ...previous, zone, x, s }
  await page.addInitScript(p => localStorage.getItem('paperworld-1') ?? localStorage.setItem('paperworld-1', p), JSON.stringify(data))
  const ready = () => page.waitForSelector('#loading', { state: 'hidden' })
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('paperworld-1')))
  const shot = name => process.env.SHOTS && page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
  async function go(dir, name) {
    await page.keyboard.down(dir)
    await page.waitForFunction(label => {
      const el = document.querySelector('#interact')
      return !el.hidden && el.dataset.action === label
    }, 'Enter ' + name)
    await page.keyboard.up(dir)
    await shot('to-' + name.replaceAll(' ', '-') + '-' + zone)
    await page.keyboard.press('e')
    await page.waitForFunction(label => document.querySelector('h1').textContent === label, name)
    const p = await saved()
    assert.deepEqual([p.unlocked, p.hp, p.potions], [0, 2, 0])
    return p
  }
  async function reload(name) {
    await page.reload()
    await ready()
    assert.equal(await page.locator('h1').innerText(), name)
  }
  await page.goto(server.resolvedUrls.local[0])
  await ready()
  await walk({ page, go, reload, shot })
  await context.close()
}

try {
  await Promise.all([
    trip(0, 0, 13, {}, async ({ page, go, reload, shot }) => {
      await go('w', 'Market Climb')
      await reload('Badger Village')
      await go('w', 'Market Climb')
      const p = await go('w', 'Quarry Camp')
      assert.ok(p.paths.marketClimb && p.marks[42])
      await shot('camp-from-village')
      await page.keyboard.press('m')
      assert.ok(await page.getByRole('button', { name: 'Quarry Camp' }).isEnabled())
      assert.equal(await page.locator('.map-lines .crossing[data-route="marketClimb"]').count(), 1)
      assert.ok(await page.getByRole('button', { name: 'Open Badger Valley map' }).isVisible())
      await shot('camp-map')
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('.map-lines:visible [data-route="marketClimb"]').count(), 1)
      await page.keyboard.press('m')
      await reload('Quarry Camp')
      await go('s', 'Market Climb')
      await go('w', 'Badger Village')
      console.log('Village to camp and back, with reloads and the map, passed')
    }),
    trip(42, 9, 14.1, { marks: { 42: true } }, async ({ page, go, reload, shot }) => {
      const outbound = await go('w', 'Boulder Run')
      assert.deepEqual([outbound.zone, outbound.origin], [43, 42])
      assert.equal(await page.locator('#jump').evaluate(el => el.hidden), false)
      await shot('boulder-run')
      await reload('Quarry Camp')
      await go('w', 'Boulder Run')
      const back = await go('s', 'Quarry Camp')
      assert.equal(back.entrance, 'boulderRun')
      assert.ok(!back.paths.boulderRun)
      console.log('Camp to Boulder Run, reload and turn back passed')
    }),
    trip(42, -11.5, 3.6, { marks: { 42: true }, paths: { marketClimb: true } }, async ({ page, go, reload, shot }) => {
      await go('a', 'Quarry Spur')
      const shelf = await go('w', 'Quarry Shelf')
      assert.deepEqual([shelf.zone, shelf.s, shelf.marks], [38, 46, { 42: true }])
      await shot('junction')
      assert.match(await page.locator('#quest').innerText(), /Windmill Hill or Sack Loft/)
      await reload('Quarry Camp')
      await go('a', 'Quarry Spur')
      await go('w', 'Quarry Shelf')
      await go('d', 'Quarry Spur')
      const p = await go('w', 'Quarry Camp')
      assert.ok(p.paths.quarrySpur)
      console.log('Camp to the shelf and back up the spur, with reloads, passed')
    }),
  ])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
