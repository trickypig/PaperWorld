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
  await where('The Star Pit')
  await shot('star-pit')
  const campaign = initial()
  await save(campaign)
  await move('d', 1500)
  await shot('pit-rails')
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
  arrive(campaign, 46, 0, 'pitDescent')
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
  await interact('Enter The Cutting Floor')
  await where('The Cutting Floor')
  await move('w', 400)
  await interact('Enter The Star Pit')
  assert.equal((await saved()).zone, 46)
  await page.reload()
  await ready()
  await where('The Star Pit')
  await page.setViewportSize({ width: 390, height: 844 })
  await move(null, 600)
  await shot('pit-phone')
  assert.deepEqual(errors, [])
  console.log('Star Pit practice, shelf jump, return route, cave seal, save and reload passed.')
} finally {
  await browser.close()
}
