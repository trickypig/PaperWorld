import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { arrive, initial } from '../src/story.js'

// Run after npm run build. Use real controls and the standalone game loop.
// Step its clock explicitly so slow software rendering can't miss the dodge.
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 570 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const shot = name => process.env.SHOTS && page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
  const ready = () => page.waitForSelector('#loading', { state: 'hidden' })
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('paperworld-1')))
  const game = pathToFileURL('dist/Paperworld.html').href
  await page.goto(pathToFileURL('dist/CuttingFloor.html').href)
  await page.waitForURL(game + '?practice=cuttingFloor')
  await ready()
  assert.equal(await page.locator('h1').textContent(), 'The Cutting Floor')
  await shot('cutting-floor')
  await page.keyboard.press('w')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  assert.equal(await saved(), null)

  const p = initial()
  arrive(p, 44, 0, 'boulderRun')
  await page.evaluate(data => localStorage.setItem('paperworld-1', JSON.stringify(data)), p)
  const button = name => page.getByRole('button', { name, exact: true })
  for (const [current, next] of [['Normal', 'Hard'], ['Hard', 'Easy'], ['Easy', 'Normal']]) {
    await page.keyboard.press('Escape')
    await button('Difficulty · ' + current).click()
    assert.match(await page.locator('#panel').innerText(), /2.5s stuck/)
    await shot('foreman-difficulty-' + current)
    await button(next).click()
    await page.waitForURL(game + '?practice=cuttingFloor&difficulty=' + next.toLowerCase())
    await ready()
    assert.equal(await page.locator('h1').textContent(), 'The Cutting Floor')
    if (next === 'Hard') {
      await page.keyboard.press('Escape')
      await Promise.all([page.waitForEvent('load'), button('Restart level').click()])
      await ready()
      await page.keyboard.down('w')
      await page.getByText(/Stand clear/).waitFor()
      await page.keyboard.up('w')
      await page.locator('#hearts .lost').first().waitFor()
      assert.equal(await page.locator('#hearts .lost').count(), 2)
    }
    assert.deepEqual(await saved(), JSON.parse(JSON.stringify(p)))
  }
  await page.goto(game)
  await ready()
  await page.evaluate(() => new Promise(resolve => {
    const real = window.requestAnimationFrame
    window.requestAnimationFrame = callback => { window.frame = callback }
    real(now => {
      window.advance = ms => window.frame(now += ms)
      resolve()
    })
  }))
  const move = async (key, ms) => {
    if (key) await page.keyboard.down(key)
    await page.evaluate(ms => {
      for (; ms > 0; ms -= 125) window.advance(Math.min(ms, 125))
    }, ms)
    if (key) await page.keyboard.up(key)
  }
  const until = text => page.evaluate(text => {
    const hint = document.querySelector('#quest small')
    for (let i = 0; i < 160; i++) {
      if (hint.textContent.includes(text)) return
      window.advance(125)
    }
    throw new Error('Expected ' + text + ', saw ' + hint.textContent)
  }, text)

  await move('w', 200)
  await until('Jump over')
  await move(null, 950)
  await shot('foreman-hammer')
  await move(null, 500)
  await page.keyboard.press('Space')
  await until('crack')
  await until('Those are steps')
  await until('stairs are clear')
  await move('w', 680)
  await until('Dodge sideways')
  await move(null, 1050)
  await shot('foreman-charge')
  await page.keyboard.down('a')
  await page.keyboard.press('k')
  await move('a', 710)
  await until('stuck')
  await shot('foreman-stuck')
  await move('w', 2800)
  await until('Swing your sword')
  await page.keyboard.press('j')
  assert.ok((await saved()).flags.foremanResting)
  await move(null, 3300)
  await shot('foreman-watch')
  await move(null, 4600)
  await shot('foreman-bird')
  await move(null, 2100)
  await page.keyboard.press('j')
  await until('first time')
  await move('s', 1570)
  await move('d', 940)
  await page.keyboard.press('e')
  await page.getByRole('button', { name: 'Take the boots' }).click()
  assert.ok((await saved()).flags.foremanBoots)
  await page.getByText(/digging back/).waitFor()
  await page.reload()
  await ready()
  assert.match(await page.locator('#quest').innerText(), /shift is over/)
  await page.keyboard.down('s')
  await page.getByText('Enter Boulder Run').waitFor()
  await page.keyboard.up('s')
  await page.keyboard.press('e')
  await page.waitForFunction(() => document.querySelector('h1').textContent === 'Boulder Run')
  assert.equal((await saved()).origin, 44)
  await page.keyboard.down('s')
  await page.getByText('Enter The Cutting Floor').waitFor()
  await page.keyboard.up('s')
  await page.keyboard.press('e')
  assert.equal((await saved()).zone, 44)
  assert.ok((await saved()).flags.foremanResting)
  assert.deepEqual(errors, [])
  console.log('The Last Foreman, boots, reload, practice and uphill gate passed.')
} finally {
  await browser.close()
}
