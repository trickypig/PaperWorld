import assert from 'node:assert/strict'
import { arrive, initial } from '../src/story.js'
import { built, launch, visit } from './sidePage.js'

// Use a private save for the village path and the first fight. Resume at
// the middle lantern and the far end to check the prize and the bell.
const browser = await launch()
try {
  const v = await visit(browser, 'glacier', { width: 1000, height: 630 }), { page } = v
  const move = async (key, frames) => {
    if (key) await page.keyboard.down(key)
    await page.evaluate(n => {
      window.now ??= 0
      for (let i = 0; i < n; i++) window.frame(window.now += 100)
    }, frames)
    if (key) await page.keyboard.up(key)
  }
  const p = initial()
  arrive(p, 74, 0, 'whiteRoad')
  await v.plant(p)
  const before = await v.saved()
  await page.goto(built('HangingGlacier.html'))
  await page.waitForURL(/practice=hangingGlacier/)
  await v.ready()
  await v.where('The Hanging Glacier')
  await move('d', 9)
  await v.shot('eyes')
  await move('', 21)
  await v.shot('snowball')
  await move('', 5)
  await v.shot('air')
  assert.deepEqual(await v.saved(), before)
  console.log('The practice launcher leaves the campaign intact')

  await v.plant(p)
  await move('w', 17)
  await move('d', 13)
  await v.shot('door')
  await v.enter('The Hanging Glacier')
  await move('', 1)
  await v.shot('trail')
  await move('d', 19)
  await move('', 9)
  await v.shot('raised')
  await page.keyboard.press('k')
  await move('', 5)
  await v.shot('counter')
  await move('j', 26)
  await page.keyboard.press('k')
  await move('j', 14)
  const save = await v.saved()
  assert.ok(save.cleared['75-0'] && save.hp === p.hp && save.paths.glacierSteps, JSON.stringify(save))
  console.log('Reached the glacier from Highland Village and defeated the first golem unhurt')

  await v.plant({ ...save, s: 62, check: 62 })
  await move('', 2)
  await v.shot('cascade')
  await move('d', 4)
  await page.keyboard.down('Space')
  await move('d', 4)
  await move('', 4)
  await page.keyboard.up('Space')
  await page.keyboard.press('e')
  const loot = await v.saved()
  assert.ok(loot.flags['75chest'])
  await v.plant({ ...loot, s: 140, check: 140 })
  await move('', 2)
  await page.keyboard.press('e')
  await move('', 5)
  const done = await v.saved()
  assert.ok(done.flags['75bell'])
  await v.plant({ ...done, s: 0, check: 0 })
  await move('a', 4)
  await v.enter('Highland Village')
  const home = await v.saved()
  assert.ok(home.flags['75bell'] && home.flags['75chest'] && home.cleared['75-0'])
  assert.deepEqual(v.errors, [])
  console.log('The chest, bell, and return through the village entrance survived reloads')
} finally {
  await browser.close()
}
