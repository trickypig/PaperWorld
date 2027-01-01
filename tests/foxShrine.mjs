import assert from 'node:assert/strict'
import { built, launch, visit } from './sidePage.js'
import { arrive, foes, initial } from '../src/story.js'

// Run after npm run build. Step the game clock to walk the same route on
// the software renderer and on a GPU, including turns at the two landings.
const browser = await launch()
try {
  const v = await visit(browser, 'fox', { width: 1152, height: 648 })
  const { page } = v
  page.setDefaultTimeout(15000)
  const key = k => page.keyboard.press(k)
  async function walk(k, seconds) {
    await page.keyboard.down(k)
    await page.evaluate(seconds => {
      let now = Math.max(performance.now(), window.lastFrame ?? 0)
      for (let t = 0; t < seconds - 1e-6; t += 0.15) window.frame(now += Math.min(0.15, seconds - t) * 1000)
      window.lastFrame = now
    }, seconds)
    await page.keyboard.up(k)
  }
  async function interact(label, title) {
    assert.equal(await page.locator('#interact:visible').getAttribute('data-action'), label)
    await key('e')
    assert.equal(await page.locator('#caption').innerText(), title)
    await key('e')
  }
  async function start(name) {
    await key('Escape')
    const previous = page.url()
    await page.getByRole('button', { name: 'Start at ' + name }).click()
    await page.waitForURL(url => url.href !== previous)
    await v.ready()
    await v.where(name)
  }
  const save = initial()
  await v.plant(save)
  const before = await v.saved()
  await page.goto(built('FoxShrine.html'))
  await page.waitForURL(/practice=foxShrine/)
  await v.ready()
  await v.where('Fox Shrine')
  await v.shot('bridge')
  await walk('w', 2.05)
  await interact('Talk to the fox', 'The folded fox')
  await walk('s', 0.84)
  await walk('d', 1.37)
  await interact('Hold the leaf to the light', 'A letter in gold')
  await walk('a', 1.37)
  await walk('w', 0.85)
  await interact('Show the fox the leaf', 'The way to Frostpeak')
  await walk('s', 0.84)
  await v.hint(/West to the High Crane/)
  await walk('a', 2.2)
  await v.enter('Shrine Trail')
  await start('Firefly Path')
  await walk('s', 0.4)
  await v.enter('Fox Shrine')
  await start('Shrine Trail')
  await walk('s', 0.4)
  await v.enter('The High Crane')
  await walk('a', 0.17)
  await key('e')
  await walk('a', 0.24)
  await v.hint(/Right to Shrine Trail/)
  assert.deepEqual(await v.saved(), before)
  console.log('Fox, leaf, both practice starts, trail lever and unchanged campaign save passed')

  // A return visit with the road enemies cleared checks uninterrupted travel
  // from the wood, then back down through the shrine to the same fork.
  const p = initial()
  arrive(p, 1, 0, 'fireflyPath')
  for (const zone of [1, 55, 56]) for (const f of foes(zone)) p.cleared[f.id] = true
  await v.plant(p)
  await walk('d', 0.65)
  await v.enter('Firefly Path')
  await walk('w', 15)
  await v.enter('Fox Shrine')
  await walk('w', 1.2)
  await walk('a', 2.2)
  await v.enter('Shrine Trail')
  await walk('w', 14)
  await v.enter('The High Crane')
  await walk('d', 0.72)
  await v.enter('Shrine Trail')
  await walk('w', 14)
  await v.enter('Fox Shrine')
  await walk('d', 1.56)
  await walk('s', 1.74)
  await v.enter('Firefly Path')
  await walk('w', 15)
  await v.enter('Lantern Wood')
  const after = await v.saved()
  assert.ok(after.paths.fireflyPath && after.paths.shrineTrail)
  assert.equal(after.entrance, 'fireflyPath')
  assert.equal(after.hp, p.hp)
  assert.deepEqual(v.errors, [])
  console.log('Lantern Wood to the High Crane and back passed')
} finally {
  await browser.close()
}
