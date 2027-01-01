import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { paths } from '../src/clearings/layout.js'
import { bossFlag, initial, mapOrder, maxHP, zones } from '../src/story.js'

// Run after building with node tests/atlas.mjs. SHOTS names a screenshot folder.
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ hasTouch: true, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const tap = name => page.getByRole('button', { name }).tap()
  const ready = () => page.waitForSelector('#loading', { state: 'hidden' })
  const shot = name => process.env.SHOTS && page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
  const world = page.locator('[data-region="world"]')
  await page.goto(pathToFileURL('dist/Paperworld.html').href)
  await ready()
  await tap('Quest journal')
  await tap('World map')
  assert.equal(await page.locator('#caption').innerText(), 'Badger Valley')
  assert.equal(await page.locator('.stop:enabled').count(), 1)
  assert.equal(await page.locator('.unknown').count(), 9)
  assert.equal(await page.locator('.map-link').count(), 0)
  await tap('Back to world map')
  await tap(/Crown Road/)
  assert.equal(await page.locator('.stop:enabled').count(), 0)
  await tap('Close')
  assert.ok(await page.locator('#overlay').isHidden())

  const save = {
    ...initial(), hp: 2, unlocked: 8,
    marks: Object.fromEntries(mapOrder.map(i => [i, true])),
    paths: Object.fromEntries(paths.map(([key]) => [key, true])),
    flags: { [bossFlag('heron')]: true, [bossFlag('king')]: true },
  }
  await page.evaluate(data => sessionStorage.setItem('atlas', JSON.stringify(data)), save)
  await page.addInitScript(() => localStorage.setItem('paperworld-1', sessionStorage.getItem('atlas')))
  await page.reload()
  await ready()
  await tap('World map')
  assert.equal(await page.locator('#caption').innerText(), 'Badger Valley')
  // Follow the blue signs in both directions without travelling to a stop.
  const follow = async (path, region) => {
    assert.equal(await page.locator(`.map-lines .crossing[data-route="${path}"]`).count(), 1)
    await tap(`Open ${region} map`)
    assert.equal(await page.locator('#caption').innerText(), region)
  }
  await follow('southSteps', 'Reedlands')
  await follow('southSteps', 'Badger Valley')
  await follow('westBridge', 'Mosswater')
  await follow('quarrySpur', 'Old Quarry')
  await follow('grottoMouth', 'Crystal Caves')
  await follow('grottoMouth', 'Old Quarry')
  await follow('marketClimb', 'Badger Valley')
  await follow('marketClimb', 'Old Quarry')
  await follow('shrineTrail', 'Badger Valley')
  await follow('shrineTrail', 'Old Quarry')
  await follow('quarrySpur', 'Mosswater')
  await tap('Show current region')
  assert.equal(await page.locator('#caption').innerText(), 'Badger Valley')
  await follow('westBridge', 'Mosswater')
  await follow('westBridge', 'Badger Valley')
  const staying = await page.evaluate(() => JSON.parse(localStorage.getItem('paperworld-1')))
  assert.deepEqual([staying.zone, staying.hp, staying.trips], [save.zone, save.hp, save.trips])
  await tap('Back to world map')
  const areas = await world.locator('[data-area]').evaluateAll(buttons => buttons.map(b => b.dataset.area))
  const seen = []
  for (const [width, height] of [[1200, 800], [320, 568], [568, 320], [390, 780]]) {
    await page.setViewportSize({ width, height })
    const fits = async () => {
      const clipped = await page.locator('.map-sheet').evaluate(sheet => {
        const box = sheet.getBoundingClientRect()
        return [...sheet.querySelectorAll('button, .stop span, .map-link span, .region strong, .region small')].filter(el => {
          const r = el.getBoundingClientRect()
          return r.top < box.top || r.left < box.left || r.right > box.right || r.bottom > box.bottom
        }).map(el => el.innerText)
      })
      assert.deepEqual(clipped, [], 'Clipped at ' + width + ' × ' + height + ': ' + clipped)
    }
    await fits()
    await shot('kingdom-' + width)
    for (const key of areas) {
      await world.locator(`[data-area="${key}"]`).tap()
      await fits()
      if (width === 1200) seen.push(...await page.locator('.stop:enabled span').allTextContents())
      await shot(key + '-' + width)
      await tap('Back to world map')
    }
  }
  assert.deepEqual(seen.sort(), mapOrder.map(i => zones[i].name).sort())
  await tap(/Crown Road/)
  await tap(/Ember Hollow/)
  assert.equal(await page.locator('h1').innerText(), 'Ember Hollow')
  const moved = await page.evaluate(() => JSON.parse(localStorage.getItem('paperworld-1')))
  assert.equal(moved.hp, maxHP(save))
  assert.equal(moved.unlocked, save.unlocked)
  await page.keyboard.press('m')
  assert.equal(await page.locator('#caption').innerText(), 'Crown Road')
  assert.match(await page.locator('.stop[aria-current]').innerText(), /Ember Hollow/)
  await page.keyboard.press('Escape')
  assert.ok(await world.isVisible())
  await page.getByRole('button', { name: 'Show current region' }).press('Enter')
  assert.equal(await page.locator('#caption').innerText(), 'Crown Road')
  await page.keyboard.press('Escape')
  await tap(/Old Quarry/)
  await page.keyboard.press('m')
  await tap('World map')
  assert.equal(await page.locator('#caption').innerText(), 'Crown Road')
  assert.deepEqual(errors, [])
  console.log('Offline map, touch navigation, every destination, phone layouts and side-trail travel passed')
} finally {
  await browser.close()
}
