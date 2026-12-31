import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { initial } from '../src/story.js'
import { crane } from '../src/side/levels/highCrane/level.js'

// Run against the built site with node tests/highCrane.mjs. SHOTS names a folder for screenshots.
const server = await preview({ preview: { host: '127.0.0.1', port: 4226 } })
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
const [deck, mast] = crane.ledges.filter(l => l.checkpoint)

// Each trip has its own page and save, so they can run side by side.
async function trip(data, play, { path = '', ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 960, height: 560 }, ...options })
  const page = await context.newPage()
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(60000)
  const start = { ...initial(), hp: 2, potions: 0, ...data }
  await page.addInitScript(p => localStorage.getItem('paperworld-1') ?? localStorage.setItem('paperworld-1', p), JSON.stringify(start))
  const ready = () => page.waitForSelector('#loading', { state: 'hidden' })
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('paperworld-1')))
  const title = () => page.locator('h1').innerText()
  const shot = name => process.env.SHOTS && page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
  const action = label => page.waitForFunction(text => {
    const el = document.querySelector('#interact')
    return !el.hidden && el.dataset.action === text
  }, label)
  const quest = text => page.waitForFunction(want => document.querySelector('#quest').textContent.includes(want), text)
  const toast = text => page.waitForFunction(want => document.querySelector('#toast').textContent.includes(want), text)
  async function hold(dir, until) {
    await page.keyboard.down(dir)
    await until
    await page.keyboard.up(dir)
  }
  async function go(dir, name, touch) {
    await hold(dir, action('Enter ' + name))
    await shot('to-' + name.replaceAll(' ', '-'))
    if (touch) await page.locator('#interact').tap()
    else await page.keyboard.press('e')
    await page.waitForFunction(label => document.querySelector('h1').textContent === label, name)
    const p = await saved()
    assert.deepEqual([p.unlocked, p.hp, p.potions], [0, 2, 0])
    return p
  }
  async function reload() {
    await page.reload()
    await ready()
  }
  await page.goto(server.resolvedUrls.local[0] + path)
  await ready()
  await play({ page, saved, title, shot, action, quest, toast, hold, go, reload, start })
  await context.close()
}
const high = { zone: 45, entrance: 'craneSteps', marks: { 42: true, 45: true }, paths: { craneSteps: true } }

try {
  await Promise.all([
    trip({ zone: 42, x: 12, s: 6.5, marks: { 42: true } }, async ({ page, title, quest, go, reload, shot }) => {
      const up = await go('d', 'The High Crane')
      assert.ok(up.paths.craneSteps && up.marks[45] && up.check === 0)
      await quest('Climb the crane and release its brake')
      await reload()
      assert.equal(await title(), 'The High Crane')
      await shot('crane-landing')
      const down = await go('a', 'Quarry Camp', true)
      assert.equal(down.entrance, 'craneSteps')
      await page.keyboard.press('m')
      assert.equal(await page.locator('#caption').innerText(), 'Old Quarry')
      assert.equal(await page.locator('[data-route="craneSteps"]').count(), 1)
      await shot('crane-map')
      await page.getByRole('button', { name: 'The High Crane' }).click()
      assert.equal(await title(), 'The High Crane')
      await page.keyboard.press('Escape')
      assert.match(await page.locator('#panel').innerText(), /Press E at the left end to leave/)
      console.log('Camp to the crane and back, by key and touch, with a reload and the map, passed')
    }, { hasTouch: true }),

    trip({ ...high, check: mast.x, hp: 3 }, async ({ page, saved, title, action, quest, toast, hold, reload, shot }) => {
      // The slab holds still, and the jib says why.
      await hold('d', quest('held by the brake'))
      await shot('crane-held')
      await hold('a', action('Release the brake'))
      await shot('crane-brake')
      await page.keyboard.press('e')
      await toast('The great slab swings free')
      await quest('Left to Quarry Camp · Ride the great slab to the right')
      assert.ok((await saved()).flags['45bell'])
      await hold('d', quest('A brass anchor glints'))
      await shot('crane-view')
      // Walking off the end of the jib costs a heart and returns to the lantern.
      await hold('d', page.waitForFunction(() => JSON.parse(localStorage.getItem('paperworld-1')).hp === 2))
      const fallen = await saved()
      assert.deepEqual([fallen.zone, fallen.check, fallen.entrance], [45, mast.x, 'craneSteps'])
      await reload()
      assert.equal(await title(), 'The High Crane')
      await quest('Ride the great slab to the right')
      assert.ok((await saved()).flags['45bell'])
      console.log('Brake, view, fall and reload from the lantern passed')
    }),

    trip({ ...high, check: crane.end, flags: { '45bell': true } }, async ({ page, saved, quest, hold, shot }) => {
      await quest('The trail to the Fox Shrine is fenced off for now')
      await hold('d', page.waitForTimeout(700))
      await page.keyboard.press('e')
      await shot('crane-trail')
      assert.ok(await page.locator('#interact').isHidden())
      assert.equal((await saved()).zone, 45)
      console.log('Barred shrine trail passed')
    }),

    trip({ zone: 0 }, async ({ page, saved, title, quest, start }) => {
      assert.equal(await title(), 'The High Crane')
      await quest('Climb the crane and release its brake')
      const p = await saved()
      assert.deepEqual([p.zone, p.marks[45]], [start.zone, undefined])
      console.log('Practice link passed')
    }, { path: '?practice=highCrane' }),

    trip({ ...high, check: deck.x }, async ({ quest, shot }) => {
      await quest('Climb the crane')
      await shot('crane-portrait')
    }, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }),
  ])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
