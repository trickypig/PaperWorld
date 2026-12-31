import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

// Run against the built files with node tests/oldQuarry.mjs. SHOTS names a folder for screenshots.
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 560 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(20000)
  const action = name => page.waitForFunction(label => {
    const el = document.querySelector('#interact')
    return !el.hidden && el.dataset.action === label
  }, name)
  const hold = async (keys, until) => {
    for (const k of keys) await page.keyboard.down(k)
    await until()
    for (const k of keys) await page.keyboard.up(k)
  }
  // Count seconds as the game loop does, so slow frames don't shorten a walk.
  const walked = seconds => page.evaluate(seconds => new Promise(done => {
    let last = performance.now(), sum = 0
    const frame = now => {
      sum += Math.min(0.15, Math.max(0, (now - last) / 1000))
      last = now
      sum < seconds ? requestAnimationFrame(frame) : done()
    }
    requestAnimationFrame(frame)
  }), seconds)
  const shot = name => process.env.SHOTS && page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
  await page.goto(pathToFileURL('dist/QuarryCamp.html').href)
  await page.waitForURL(/Paperworld\.html\?practice=oldQuarry/)
  await page.waitForSelector('#loading', { state: 'hidden' })
  assert.equal(await page.locator('h1').textContent(), 'Quarry Camp')
  await shot('camp')

  await hold(['a', 'w'], () => action('Read the sundial'))
  await page.keyboard.press('e')
  await page.getByText('look beneath the mountain').waitFor()
  await page.keyboard.press('Escape')
  await hold(['s'], () => walked(0.5))
  await hold(['a'], () => walked(1.35))
  await hold(['w'], () => action('Talk to the miner'))
  await page.keyboard.press('e')
  await page.getByText('The rails lead on to Boulder Run').waitFor()
  await page.keyboard.press('Escape')
  await shot('miner')

  // The map shows the camp, and nothing was saved.
  await page.keyboard.press('m')
  assert.equal(await page.locator('#caption').innerText(), 'Old Quarry')
  assert.ok(await page.getByRole('button', { name: 'Quarry Camp' }).isVisible())
  await shot('map')
  await page.keyboard.press('m')
  await page.reload()
  await page.waitForSelector('#loading', { state: 'hidden' })
  assert.equal(await page.evaluate(() => localStorage.getItem('paperworld-1')), null)
  assert.deepEqual(errors, [])
  console.log('The Quarry Camp shortcut works from disk.')
} finally {
  await browser.close()
}
