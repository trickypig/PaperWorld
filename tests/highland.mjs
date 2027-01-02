import assert from 'node:assert/strict'
import { arrive, foes, initial } from '../src/story.js'
import { built, launch, visit } from './sidePage.js'

// Play the built game with a private save. Only the travel check clears the road.
const browser = await launch()
try {
  const v = await visit(browser, 'highland', { width: 1000, height: 630 }), { page } = v
  const move = async (key, frames) => {
    if (key) await page.keyboard.down(key)
    await page.evaluate(n => {
      window.now ??= 0
      for (let i = 0; i < n; i++) window.frame(window.now += 100)
    }, frames)
    if (key) await page.keyboard.up(key)
  }
  const use = async prompt => {
    assert.equal(await page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), prompt)
    await page.keyboard.press('e')
  }
  const talk = async words => {
    await use('Talk to Oona')
    assert.match(await page.locator('#panel').innerText(), words)
    await page.keyboard.press('e')
  }
  const practice = async (file, name) => {
    await page.goto(built(file + '.html'))
    await page.waitForURL(/practice=/)
    await v.ready()
    await v.where(name)
    await move('', 2)
  }

  const p = initial()
  arrive(p, 72, 0, 'whiteRoad')
  for (const f of foes(73)) p.cleared[f.id] = true
  await v.plant(p)
  const before = await v.saved()
  await practice('WhiteRoad', 'The White Road')
  await v.shot('climb')
  await move('w', 18)
  await v.shot('charge')
  await page.setViewportSize({ width: 390, height: 844 })
  await practice('HighlandVillage', 'Highland Village')
  await v.shot('phone')
  await move('w', 23)
  await talk(/goats/)
  assert.deepEqual(await v.saved(), before)
  console.log('Both practice launchers preserve the campaign')

  await page.setViewportSize({ width: 1000, height: 630 })
  await v.plant(p)
  await move('d', 6)
  await v.enter('The White Road')
  await move('w', 194)
  await v.shot('approach')
  await move('w', 19)
  await v.enter('Highland Village')
  await move('', 2)
  await v.shot('village')
  await move('w', 23)
  await talk(/goats/)
  await move('s', 3)
  await move('a', 10)
  await use('Light the waystar')
  const half = await v.saved()
  assert.ok(half.flags['74waystar0'] && !half.flags['74waystar1'])
  await v.plant(half)
  await v.hint(/1 \/ 2/)
  await move('d', 20)
  await use('Light the waystar')
  await move('a', 10)
  await move('', 34)
  await v.hint(/Tell Oona/)
  await move('w', 3)
  await talk(/miller/)
  const done = await v.saved()
  assert.ok(done.paths.whiteRoad && done.flags.oonaBell && done.flags['74waystar1'])
  console.log('Oona and both waystars passed across a save and reload')

  await v.plant(done)
  await move('s', 22)
  await v.shot('home')
  await v.enter('The White Road')
  await move('w', 60)
  await v.shot('downhill')
  await move('w', 153)
  await v.enter('Frostpeak')
  const back = await v.saved()
  assert.equal(back.entrance, 'whiteRoad')
  assert.ok(back.flags.oonaBell)
  assert.deepEqual(v.errors, [])
  console.log('The return trip ends on the high shelf at Frostpeak')
} finally {
  await browser.close()
}
