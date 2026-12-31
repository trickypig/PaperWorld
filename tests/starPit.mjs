import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { arrive, initial } from '../src/story.js'

// Run against the offline build. Advance the same clock used by the
// Cutting Floor playtest so slower renderers can still make the jump.
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1040, height: 630 } })
  const errors = []
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  page.on('pageerror', e => { errors.push(e.message); console.error(e.message) })
  const shot = name => process.env.SHOTS && page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
  const game = pathToFileURL('dist/Paperworld.html').href
  const save = async p => page.evaluate(data => localStorage.setItem('paperworld-1', JSON.stringify(data)), p)
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('paperworld-1')))
  const ready = async () => {
    await page.waitForSelector('#loading', { state: 'hidden' })
    await page.evaluate(() => new Promise(resolve => {
      const real = window.requestAnimationFrame
      window.requestAnimationFrame = callback => { window.frame = callback }
      real(now => {
        window.advance = ms => window.frame(now += ms)
        resolve()
      })
    }))
  }
  async function move(key, ms) {
    if (key) await page.keyboard.down(key)
    await page.evaluate(duration => {
      for (; duration > 0; duration -= 140) window.advance(Math.min(duration, 140))
    }, ms)
    if (key) await page.keyboard.up(key)
  }
  const interact = async text => {
    assert.equal(await page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), text)
    await page.keyboard.press('e')
    await move(null, 200)
  }
  const where = async name => assert.equal(await page.locator('h1').textContent(), name)
  await page.goto(pathToFileURL('dist/StarPit.html').href)
  await page.waitForURL(game + '?practice=starPit')
  await ready()
  const campaign = initial()
  await save(campaign)
  const walk = async (key, distance) => move(key, 1000 * distance / 6.1)
  async function approach(name, segments, reverse = false) {
    await where(name)
    await move(null, 400)
    await shot(name + (reverse ? '-back' : ''))
    const dir = reverse ? 's' : 'w'
    for (const [i, [forward, side]] of (reverse ? segments.toReversed() : segments).entries()) {
      const across = (reverse ? -side : side) > 0 ? 'd' : 'a'
      if (side) await page.keyboard.down(across)
      if (segments === cut && (i === 2 || i === 6)) {
        const run = forward === 6 ? 1 : 0
        if (run) await walk(dir, run)
        await shot(name + '-crack-' + i)
        await page.keyboard.press('Space')
        await walk(dir, forward - run)
      } else if (segments === cut && i === 4) {
        await walk(dir, 3.5)
        await move(null, 300)
        await shot(name + '-hook')
        await walk(dir, 3.5)
      } else await walk(dir, forward * (side ? Math.SQRT2 : 1))
      if (side) await page.keyboard.up(across)
      if (i === 4) await shot(name + '-bend')
    }
    await walk(dir, 1.8)
    await move(null, 380)
    await shot(name + '-exit')
  }
  const rim = [[3,0],[6,1],[6,0],[12,-1],[6,0],[12,1],[6,-1],[3,0]]
  const cut = [[2,0],[8,-1],[4,0],[14,1],[7,0],[10,-1],[6,0],[4,1],[3,0]]
  await approach('Quarry Rim', rim)
  await interact('Enter Shaded Cut')
  await approach('Shaded Cut', cut)
  await interact('Enter The Star Pit')
  await where('The Star Pit')
  await shot('star-pit')
  await move('d', 1500)
  await shot('pit-first-cut')
  await move('d', 1450)
  await move('w', 2280)
  await move(null, 450)
  await shot('pit-mite')
  await move('d', 395)
  await page.keyboard.press('Space')
  await move('d', 1050)
  await shot('pit-cache')
  await interact('Open chest')
  await move('a', 440)
  await page.keyboard.press('Space')
  await move('a', 2500)
  await shot('pit-middle')
  await move('a', 1450)
  await move('w', 2300)
  await move(null, 920)
  assert.match(await page.locator('#quest').innerText(), /digging back/)
  await shot('pit-listen')
  await move('d', 2800)
  await move(null, 340)
  await shot('pit-print')
  await move('w', 1700)
  await move(null, 450)
  await shot('pit-mouth')
  await interact('Enter Glowcap Grotto')
  await where('Glowcap Grotto')
  await move('s', 320)
  await interact('Enter The Star Pit')
  await where('The Star Pit')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  assert.deepEqual(await saved(), campaign)
  assert.equal(await page.locator('#hearts .lost').count(), 0)

  campaign.flags.foremanResting = true
  arrive(campaign, 46, 0, 'deepShaft')
  campaign.x = 9
  campaign.s = 42
  await save(campaign)
  await page.goto(game)
  await ready()
  await move('w', 200)
  assert.match(await page.locator('#quest').innerText(), /Heron/)
  assert.ok(await page.locator('#interact').isHidden())
  await shot('pit-locked')
  await move('s', 1770)
  await move('a', 2950)
  await move('s', 2300)
  await move('d', 2950)
  await move('s', 2280)
  await move('a', 2950)
  await move('s', 450)
  await interact('Enter Shaded Cut')
  await approach('Shaded Cut', cut, true)
  await interact('Enter Quarry Rim')
  await approach('Quarry Rim', rim, true)
  await interact('Enter The Cutting Floor')
  await where('The Cutting Floor')
  await move('w', 400)
  await interact('Enter Quarry Rim')
  assert.equal((await saved()).zone, 50)
  await page.reload()
  await ready()
  await where('Quarry Rim')
  // Switch to practice first so the departing campaign's blur save cannot overwrite the fixture.
  await page.goto(game + '?practice=starPit&depth=2')
  await ready()
  // Simulate a later visit with the relic. Practice never grants it.
  arrive(campaign, 51, 0, 'lowerCut')
  Object.assign(campaign, { x: 5, s: 35 })
  campaign.flags['Golden Thread'] = true
  await save(campaign)
  await page.goto(game)
  await ready()
  await move(null, 300)
  await interact('Use Golden Thread')
  await move(null, 260)
  await shot('thread-crossing')
  await move(null, 700)
  await interact('Open chest')
  assert.ok((await saved()).flags['51chest'])
  await page.reload()
  await ready()
  await move(null, 300)
  await interact('Pull back to the trail')
  await move(null, 1000)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  assert.equal((await saved()).x, 5)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(150)
  await move(null, 800)
  await shot('thread-phone')
  for (const [depth, name] of [[1, 'Quarry Rim'], [2, 'Shaded Cut'], [3, 'The Star Pit']]) {
    await page.goto(pathToFileURL('dist/StarPit' + (depth === 1 ? '' : depth) + '.html').href)
    await page.waitForURL(game + '?practice=starPit' + (depth === 1 ? '' : '&depth=' + depth))
    await ready()
    await where(name)
    await shot('pit-phone-' + depth)
  }
  assert.deepEqual(errors, [])
  console.log('Star Pit practice, both cracks, Golden Thread round trip, shelf jump, return route, cave seal, save and reload passed.')
} finally {
  await browser.close()
}
