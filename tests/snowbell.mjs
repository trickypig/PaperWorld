import assert from 'node:assert/strict'
import { arrive, foes, initial, zones } from '../src/story.js'
import { levels } from '../src/side/levels/index.js'
import { built, launch, twin, visit } from './sidePage.js'

// Run after building. Each game has its own storage. Walk the lantern road,
// then replay real jumps and fights from both directions in the deep woods.
const browser = await launch()
try {
  const v = await visit(browser, 'snowbell', { width: 1060, height: 650 })
  const { page } = v
  page.setDefaultTimeout(30000)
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
  async function talk(title) {
    await key('e')
    assert.equal(await page.locator('#caption').innerText(), title)
    await key('e')
  }
  const p = initial()
  arrive(p, 54, 0, 'fireflyPath')
  for (const i of [66, 68, 70]) for (const f of foes(i)) p.cleared[f.id] = true
  await v.plant(p)
  const before = await v.saved()
  await page.goto(built('SnowbellPass.html'))
  await page.waitForURL(/practice=foxShrine/)
  await v.ready()
  await walk('w', 1.2)
  await walk('d', 1.28)
  await walk('w', 1.2)
  await v.enter('The Long Bough')
  await walk('a', 0.45)
  await v.enter('Fox Shrine')
  await key('Escape')
  await page.getByRole('button', { name: 'Start at Hushwood' }).click()
  await page.waitForURL(/practice=hushwood/)
  await v.ready()
  await v.where('Hushwood')
  await v.shot('hushwood')
  await walk('s', 0.5)
  await v.enter('The Long Bough')
  assert.deepEqual(await v.saved(), before)
  console.log('Forest fork and practice menu preserve the campaign')

  await v.plant(p)
  await walk('w', 1.2)
  await walk('d', 2.3)
  await v.enter('Maple Ascent')
  await walk('w', 18)
  await v.enter('Snowbell Hollow')
  await walk('w', 1.05)
  await walk('d', 1.48)
  await talk('The first snow')
  await walk('d', 1.48)
  await walk('w', 1.98)
  await v.enter('Snowbell Pass')
  await walk('w', 19)
  await v.enter('Frostpeak')
  await walk('w', 0.5)
  await walk('d', 1.86)
  await walk('w', 1.86)
  await walk('a', 1.03)
  await v.shot('lake')
  await talk('The sleeping lake')
  const top = await v.saved()
  assert.ok(top.flags.snowbells && top.flags.lakeSeen && top.paths.mapleAscent && top.paths.snowbellPass)
  await walk('d', 1.03)
  await walk('s', 1.86)
  await walk('d', 1.5)
  await v.enter('Rimefall')
  console.log('Lantern road, bridge bells, lake and turn onto Rimefall passed')

  for (const [id, dir, door, next] of [[71, -1, 'iceSteps', 'Hushwood'], [69, -1, 'hushwood', 'Fox Shrine'],
    [69, 1, 'boughSteps', 'Hushwood'], [71, 1, 'hushwood', 'Frostpeak']]) {
    const save = initial()
    arrive(save, id, 0, door)
    for (const f of foes(70)) save.cleared[f.id] = true
    await v.plant(save)
    const level = levels[zones[id].sideView]
    const crossing = twin(v, save, level, { back: Object.keys(zones[id].entrances)[1] })
    crossing.go(dir, dir > 0 ? level.end + 1.3 : -1.3)
    await crossing.catchUp(id + '-' + dir)
    assert.equal(crossing.harm, 0)
    await v.enter(next)
    console.log(zones[id].name, 'to', next, 'passed')
    if (next === 'Hushwood') {
      // The last call to play() advanced the fixed frame clock.
      await page.evaluate(t => { window.lastFrame = t }, crossing.p.time * 1000)
      await walk('w', 21)
      await v.enter(dir > 0 ? 'Rimefall' : 'The Long Bough')
    }
  }
  assert.deepEqual(v.errors, [])
} finally {
  await browser.close()
}
