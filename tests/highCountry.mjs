import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { foes, initial } from '../src/story.js'

// Run against the built site with node tests/highCountry.mjs. SHOTS names a folder for screenshots.
const server = await preview({ preview: { host: '127.0.0.1', port: 4219 } })
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 560 } })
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
  async function go(dir, name) {
    await page.keyboard.down(dir)
    await action('Enter ' + name)
    await page.keyboard.up(dir)
    await shot('to-' + name.replaceAll(' ', '-'))
    await key('e')
    await page.waitForFunction(label => document.querySelector('h1').textContent === label, name)
    const p = await saved()
    assert.deepEqual([p.unlocked, p.hp, p.potions], [0, 2, 0])
    return p
  }
  const cleared = Object.fromEntries(foes(38).map(o => [o.id, true]))
  async function load(zone, x, s, previous = {}) {
    const data = { ...initial(), hp: 2, potions: 0, cleared, ...previous, zone, x, s }
    await page.evaluate(p => sessionStorage.setItem('seed', JSON.stringify(p)), data)
    await page.reload()
    await ready()
  }
  await page.goto(server.resolvedUrls.local[0])
  await ready()

  await load(27, 0.5, 15)
  await go('w', 'Windmill Hill')
  await shot('hill')
  await go('s', 'Wheatfields')
  const hill = await go('w', 'Windmill Hill')
  assert.ok(hill.paths.hillPasture && hill.marks[37])
  await load(37, -13.5, 8, hill)
  await go('a', 'Quarry Shelf')
  await page.reload()
  await ready()
  assert.equal(await title(), 'Windmill Hill')
  await go('a', 'Quarry Shelf')
  // The road winds, so steer along it.
  const loft = await go('w', 'Sack Loft')
  assert.ok(loft.paths.quarryShelf && loft.marks[39])
  assert.equal(loft.check, 0)
  await page.reload()
  await ready()
  assert.equal(await title(), 'Sack Loft')
  await go('a', 'Quarry Shelf')
  await go('s', 'Sack Loft')
  console.log('Fields to the loft window and back, with reloads, passed')

  await load(28, 8.2, 12, loft)
  await shot('yard')
  const attic = await go('w', 'Sack Loft')
  assert.equal(attic.check, 76)
  await shot('landing')
  assert.match(await page.locator('#quest').innerText(), /Climb to the bell/)
  await load(39, 0, 76, { ...attic, flags: { ...attic.flags, '39bell': true } })
  assert.match(await page.locator('#quest').innerText(), /Left to Quarry Shelf · Right to Mill Yard/)
  // The bell saves no place, so the knight is back at the stairs.
  await go('d', 'Mill Yard')
  await key('m')
  assert.equal(await page.locator('#caption').innerText(), 'Mosswater')
  assert.equal(await page.locator('.map-lines path').count(), 3)
  await shot('map')
  await page.getByRole('button', { name: 'Sack Loft' }).click()
  assert.equal(await title(), 'Sack Loft')

  await load(28, 1, 4.3)
  await action('Rest at fountain')
  await shot('fountain')
  await key('e')
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('paperworld-1')).hp > 2)
  const rested = await saved()
  assert.equal(rested.potions, 3)
  await page.reload()
  await ready()
  await action('Rest at fountain')
  assert.deepEqual([(await saved()).check, (await saved()).hp], [rested.check, rested.hp])
  // Follow the ducks around the pond.
  for (let n = 0; process.env.SHOTS && n < 4; n++) {
    await page.waitForTimeout(4000)
    await shot('ducks-' + n)
  }
  assert.deepEqual(errors, [])
  console.log('Rest at the yard fountain, with a reload, passed')
  console.log('Outside stairs, bell, map lines and map travel passed')
} finally {
  await browser.close()
  await server.close()
}
