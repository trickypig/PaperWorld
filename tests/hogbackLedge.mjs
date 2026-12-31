import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { arrive, initial } from '../src/story.js'
import { hogbackLedge as area } from '../src/clearings/hogbackLedge/area.js'
import { track } from '../src/clearings/hogbackLedge/layout.js'

// Run against the built files with node tests/hogbackLedge.mjs. SHOTS names a folder for screenshots.
// Frames advance on demand, as in the Star Pit's playtest, so a slow renderer can't miss a jump.
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const game = pathToFileURL('dist/Paperworld.html').href
// Any small file shares the game's storage.
const blank = pathToFileURL('package.json').href

async function visit(size) {
  const page = await (await browser.newContext({ viewport: size })).newPage(), errors = []
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  page.on('pageerror', e => errors.push(e.message))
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
  const v = {
    page, errors, ready,
    open: async (query = '') => { await page.goto(game + query); await ready() },
    // Leave the game before planting a save, or its parting save would replace it.
    plant: async p => {
      await page.goto(blank)
      await page.evaluate(data => localStorage.setItem('paperworld-1', JSON.stringify(data)), p)
      await v.open()
    },
    stored: () => page.evaluate(() => JSON.parse(localStorage.getItem('paperworld-1'))),
    // Losing focus saves the game.
    saved: async () => {
      await page.evaluate(() => window.dispatchEvent(new Event('blur')))
      return v.stored()
    },
    wait: ms => page.evaluate(left => { for (; left > 0; left -= 50) window.advance(Math.min(left, 50)) }, ms),
    hold: async (keys, ms) => {
      for (const key of keys) await page.keyboard.down(key)
      await v.wait(ms)
      for (const key of keys) await page.keyboard.up(key)
    },
    // Walk to a spot a little at a time.
    go: async (x, s) => {
      for (let i = 0; i < 200; i++) {
        const p = await v.saved(), dx = x - p.x, ds = s - p.s
        if (Math.hypot(dx, ds) < 0.3) return
        const keys = [dx > 0.2 ? 'd' : dx < -0.2 ? 'a' : '', ds > 0.2 ? 'w' : ds < -0.2 ? 's' : ''].filter(Boolean)
        await v.hold(keys, keys.length > 1 || Math.hypot(dx, ds) > 0.6 ? 50 : 25)
      }
      const p = await v.saved()
      assert.fail(`stuck at ${p.x}, ${p.s} on the way to ${x}, ${s}`)
    },
    jump: async (key, ms) => {
      await page.keyboard.down(key)
      await page.keyboard.press('Space')
      await v.wait(ms)
      await page.keyboard.up(key)
    },
    where: async name => assert.equal(await page.locator('h1').textContent(), name),
    hint: async text => assert.match(await page.locator('#quest').innerText(), text),
    enter: async name => {
      assert.equal(await page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), 'Enter ' + name)
      await page.keyboard.press('e')
      await v.wait(200)
      await v.where(name)
    },
    shot: name => process.env.SHOTS && page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' }),
  }
  return v
}

async function climb() {
  const v = await visit({ width: 1040, height: 630 }), { page, go, wait, hold, jump, shot, saved, hint } = v
  const p = initial()
  arrive(p, 42, 0, 'marketClimb')
  Object.assign(p, { x: -5, s: 13.4, damage: 5 })
  await v.plant(p)
  await v.where('Quarry Camp')
  await hold(['w'], 400)
  await shot('camp-gate')
  await v.enter('Hogback Ledge')

  // The yard. Step out of the lane, then strike while it sees stars.
  await hint(/scrapes a hoof/)
  await shot('yard')
  await go(0, 6)
  await wait(250)
  await shot('yard-warning')
  await go(3.6, 6.4)
  await wait(1150)
  await shot('yard-dizzy')
  let save = await saved()
  assert.equal(save.hp, p.hp)
  assert.ok(!save.cleared['52-0'])

  // The bend, with nobody about.
  await go(...toward(19.6))
  await hint(/Jump the crack/)
  await shot('crack')
  await jump('w', 720)
  assert.ok((await saved()).s > area.cracks[0][1])

  // Bait the hog on the track, and let it go through the railing again.
  await go(5, 30.5)
  await hint(/through that railing/)
  await shot('hole')
  await go(5, track.s - 0.4)
  await wait(300)
  await shot('hole-warning')
  await go(5, 30)
  await wait(600)
  await shot('hole-again')
  await wait(1500)
  save = await saved()
  assert.ok(save.cleared['52-1'])
  assert.equal(save.hp, p.hp)

  // The hog's back. Step into the bay as it comes down.
  await go(...toward(42.9))
  await jump('w', 720)
  await go(3.2, 48.5)
  await shot('spine-warning')
  await go(5.7, 48.5)
  await wait(500)
  await shot('spine')
  await wait(1500)
  save = await saved()
  assert.ok(save.cleared['52-2'])
  assert.equal(save.hp, p.hp)
  await shot('landing')

  // Leave the last pair for the Node tests.
  Object.assign(save.cleared, { '52-3': true, '52-4': true })
  await v.plant(save)
  await v.where('Hogback Ledge')
  await go(...toward(48.5))
  await go(...toward(53))
  await go(0, 56)
  await go(0, area.length - 1)
  assert.equal(await page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), 'Enter Slate Steps')
  await shot('stairs')
  await page.reload()
  await v.ready()
  save = await saved()
  assert.deepEqual([save.zone, Object.keys(save.cleared).sort()], [52, ['52-1', '52-2', '52-3', '52-4']])
  assert.ok(save.s > 70)

  // All the way back down to camp, keeping left of the first hog.
  for (const [s, end] of [[53, 47], [27, 23.6]]) {
    for (let at = (await saved()).s - 6; at > s; at -= 6) await go(...toward(at))
    await go(...toward(end))
    await jump('s', 720)
  }
  await go(...toward(19))
  await go(-4.6, 13)
  await wait(900)
  await go(-4.6, 9)
  await go(0, 2)
  await hold(['s'], 200)
  await v.enter('Quarry Camp')
  save = await saved()
  assert.ok(save.paths.ridgeClimb && save.marks[52])
  assert.equal(save.entrance, 'ridgeClimb')
  await page.keyboard.press('m')
  assert.ok(await page.getByRole('button', { name: 'Hogback Ledge' }).isVisible())
  await shot('map')
  await page.keyboard.press('Escape')

  // Practice never touches the save.
  await page.goto(pathToFileURL('dist/HogbackLedge.html').href)
  await page.waitForURL(game + '?practice=hogbackLedge')
  await v.ready()
  await v.where('Hogback Ledge')
  const kept = await v.stored()
  await hold(['w'], 600)
  assert.deepEqual(await saved(), kept)
  assert.deepEqual(v.errors, [])
}
const toward = s => [area.section(s)[1], s]

// Each stretch with its hog about to charge, and the landing again from above.
async function warnings(name, size) {
  const v = await visit(size), { hold, wait, shot } = v
  await v.open('?practice=hogbackLedge&difficulty=easy')
  await v.where('Hogback Ledge')
  await hold(['w'], 500)
  await wait(350)
  await shot(name + '-yard')
  for (const [spot, x, s, ms] of [['hole', 5, track.s, 450], ['spine', 3, 46.9, 450], ['landing', 0, 56, 450], ['descent', 0, 66, 450], ['fall', 3, 48.5, 0], ['pair', 0, 60.5, 900], ['collide', 0, 60.9, 0]]) {
    const p = initial()
    arrive(p, 52, 0, 'ridgeClimb')
    Object.assign(p, { x, s, difficulty: 'easy' })
    await v.plant(p)
    if (spot === 'fall') {
      // Into the bay, and watch it go by.
      await wait(200)
      await hold(['d'], 500)
      await wait(850)
    }
    if (spot === 'collide') {
      // Between the two, then out from between them.
      await wait(900)
      await hold(['w'], 420)
      await wait(250)
      await shot(name + '-collide-1')
      await wait(350)
      await shot(name + '-collide-2')
      await wait(450)
    }
    await wait(ms)
    await shot(name + '-' + spot)
    assert.equal((await v.saved()).hp, p.hp)
  }
  assert.deepEqual(v.errors, [])
}

try {
  await Promise.all([climb(), warnings('phone', { width: 390, height: 844 }), warnings('desktop', { width: 1040, height: 630 })])
  console.log('Camp to the slate stairs and back, the hole, the bay, reload and practice passed.')
} finally {
  await browser.close()
}
