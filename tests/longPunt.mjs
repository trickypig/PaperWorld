import assert from 'node:assert/strict'
import { aboard } from '../src/behaviors/blot.js'
import { bars, punts, watching } from '../src/clearings/longPunt/layout.js'
import { arrive, initial } from '../src/story.js'
import { press, rider, setOut } from './puntRider.js'
import { blank, built, game, launch, visit } from './sidePage.js'

// Run against the built files with node tests/longPunt.mjs. SHOTS names a folder for screenshots. It is quicker
// as three commands at once, each with the name of a visit: desktop, phone or extra.
//
// The page only moves when told to, 25 ms at a time. A copy of the same ride in Node says which keys to press, and
// the page is then given the same ones. They stay in step.
const dt = 0.025
const browser = await launch()
const prompt = v => v.page.evaluate(() => { const o = document.querySelector('#interact'); return o && !o.hidden && o.offsetParent ? o.dataset.action : '' })

// A copy of the ride that the page has just begun from `save`.
function alongside(v, save) {
  const w = setOut(structuredClone(save)), decide = rider(w)
  let list = []
  const o = {
    ...w,
    async catchUp(spot) {
      await v.page.evaluate(frames => {
        const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }))
        let held = []
        for (const { dx, ds, tap } of frames) {
          const now = [dx > 0 ? 'KeyD' : dx < 0 ? 'KeyA' : '', ds > 0 ? 'KeyW' : ds < 0 ? 'KeyS' : ''].filter(Boolean)
          for (const code of held) if (!now.includes(code)) key('keyup', code)
          for (const code of now) if (!held.includes(code)) key('keydown', code)
          held = now
          if (tap) key('keydown', tap)
          window.play([[0, 1]])
          if (tap) key('keyup', tap)
        }
        for (const code of held) key('keyup', code)
      }, list)
      list = []
      if (spot) await v.shot(spot)
      // Nothing is saved on the way into the water.
      if (w.hero.fall) return w.p
      const now = await v.saved()
      assert.ok(Math.hypot(now.x - w.p.x, now.s - w.p.s) < 0.05, `page at ${now.x}, ${now.s} and copy at ${w.p.x}, ${w.p.s}, ${w.ride.at.toFixed(1)} down`)
      assert.equal(now.hp, w.p.hp)
      return now
    },
    // Ride until something, doing what the line at the top says unless told otherwise.
    async until(ready, spot, act = decide) {
      for (let i = 0; !ready(); i++) {
        assert.ok(i < 5200, `waited for ${spot} at ${w.ride.at.toFixed(1)}: ${w.hero.hint}`)
        assert.ok(w.p.hp > 0, `down at ${w.ride.at.toFixed(1)}`)
        const keys = act(dt)
        press(w, keys, dt)
        list.push(keys)
      }
      return o.catchUp(spot)
    },
    blot: mood => w.world.enemies.some(f => f.hp && f.raft && (mood ? f.mood === mood : aboard(f))),
  }
  return o
}
const still = () => ({ dx: 0, ds: 0 })

// All the way down, from the Heronry's stage to Withy, and back up on the end of her rope.
async function down(name, size) {
  const v = await visit(browser, name, size), { page, play, shot, saved } = v
  let p = initial()
  arrive(p, 61, 0, 'inkChannel')
  await v.plant(p)
  await v.where('The Heronry')
  await play([[0, 20]])
  await shot('above')
  await page.keyboard.down('s')
  await play([[0, 14]])
  await page.keyboard.up('s')
  await v.enter('The Long Punt')
  p = await saved()
  assert.deepEqual([p.zone, p.entrance, !!p.paths.inkChannel], [62, 'inkChannel', true])
  // From a fresh page, so that the copy starts at the same moment.
  p = { ...p, difficulty: 'easy' }
  await v.plant(p)
  await v.hint(/Take a punt down the channel/)
  await shot('arrival')
  const o = alongside(v, p), { ride, hero } = o
  await o.until(() => ride.on === 0 && o.p.s > punts[0].from - 2.9, 'aboard')
  await v.hint(/Cast off/)
  assert.equal(await prompt(v), 'Cast off')
  await o.until(() => ride.at > punts[0].from + 1)
  assert.equal(await prompt(v), '', 'only once')
  await o.until(() => /low branch/.test(hero.hint) && bars[0].s - o.p.s < 4.5, 'bough')
  await v.hint(/Roll under it/)
  await o.until(() => hero.dodge > 0.2, 'roll')
  await o.until(() => hero.height > 1, 'trunk')
  await o.until(() => o.blot('climb'), 'climbing')
  await o.until(() => /circle/.test(hero.hint), 'wind', still)
  await v.hint(/Get out of the circle/)
  const aside = () => ({ dx: 0, ds: o.world.enemies.find(f => f.raft && f.aim).aim.v > 0 ? -1 : 1 })
  await o.until(() => o.blot('leap'), 'leap', aside)
  await o.until(() => !o.blot('leap'), 'missed', aside)
  await o.until(() => !o.blot(), 'rid-of-it')
  await o.until(() => ride.at > 90 && !hero.height, 'middle')
  p = await o.until(() => ride.part === 2, 'halfway')
  assert.ok(p.check > 130 && p.entrance === null && p.hp >= 3)
  assert.match(await page.locator('#toast').innerText(), /Halfway/)

  // The kettle, and then the next one.
  const walk = (x, s) => () => ({ dx: Math.abs(x - o.p.x) > 0.16 ? Math.sign(x - o.p.x) : 0, ds: Math.abs(s - o.p.s) > 0.16 ? Math.sign(s - o.p.s) : 0 })
  const near = (x, s) => () => Math.hypot(x - o.p.x, s - o.p.s) < 0.3
  await o.until(near(-1.3, 138.9), 'ashore', walk(-1.3, 138.9))
  assert.equal(await prompt(v), 'Put the kettle on')
  await page.keyboard.press('e')
  o.p.hp = 5
  p = await saved()
  assert.equal(p.hp, 5)
  await o.until(near(0, 140.6), 'kettle', walk(0, 140.6))
  const second = ride
  await o.until(() => second.part === 3 && second.at > 156 && o.blot(), 'second')
  await o.until(() => second.at > 172, 'seen')
  await o.until(() => o.ride.decks[1].leak > 0.25 && o.ride.decks[2].level, 'leak')
  await v.hint(/Jump across/)
  await o.until(() => o.hero.height > 1.1, 'across')
  await o.until(() => second.on === 2 && !o.hero.height && second.at > 206, 'sinking')
  await o.until(() => second.at > bars[8].s - 5, 'briar')
  await o.until(() => second.at > 262, 'between')
  await o.until(() => second.at > 284, 'alone')
  await o.until(() => second.at > watching.at(-1)[0] - 9, 'watching', still)
  await v.hint(/standing on the ink/)
  p = await o.until(() => second.part === 4, 'landed', still)
  assert.ok(p.flags['62down'] && p.flags['62seen'] && p.hp > 0)
  await play([[0, 60]])
  await shot('south')

  // Ashore, and everything there is to say and open.
  const at = async (x, s) => { await v.plant({ ...await saved(), x, s }); await play([[0, 2]]) }
  await at(1.7, 345.6)
  const { coins } = await saved()
  const talk = async (text, label) => {
    assert.equal(await prompt(v), 'Talk to Withy')
    await page.keyboard.press('e')
    assert.match(await page.locator('#panel').innerText(), text)
    await page.getByRole('button', { name: label }).click()
    await play([[0, 2]])
  }
  await talk(/They mostly come down empty/, 'Stay a while')
  const { flags } = await saved()
  if (flags['62clean']) {
    await talk(/Not a drop on her/, 'Continue')
    assert.equal((await saved()).coins, coins + 10)
  }
  await talk(/I thought that was only me/, 'Stay a while')
  await at(2.2, 350.6)
  assert.equal(await prompt(v), 'Open chest')
  await page.keyboard.press('e')
  assert.ok((await saved()).flags['62chest'])
  // On to the Blotting Beds, for a look.
  await at(-2.6, 351.6)
  await page.keyboard.down('w')
  await play([[0, 8]])
  await page.keyboard.up('w')
  await shot('onward')
  await v.enter('The Blotting Beds')
  await play([[0, 4], [-1, 14]])
  await v.enter('The Long Punt')
  p = await saved()
  assert.deepEqual([p.zone, p.entrance], [62, 'blottingBank'])
  await page.keyboard.press('m')
  for (const path of ['inkChannel', 'blottingBank']) assert.equal(await page.locator(`[data-route="${path}"]`).count(), 1)
  if (process.env.SHOTS) await page.waitForTimeout(500)
  await shot('map')
  await page.keyboard.press('m')
  await at(1.7, 345.6)
  await talk(/blotting beds, along the boards/, 'Ask for a tow back up')
  await v.where('The Heronry')
  p = await saved()
  assert.deepEqual([p.zone, p.entrance], [61, 'inkChannel'])
  await play([[0, 10]])
  await shot('back')
  assert.deepEqual(v.errors, [])
}

// What happens to somebody who stands there. Then a fall between two punts, a stain, and practice.
async function mishaps(name, size) {
  const v = await visit(browser, name, size), { page, play, shot, saved } = v
  let p = initial()
  arrive(p, 62, 0, 'inkChannel')
  Object.assign(p, { difficulty: 'easy', x: -0.9, s: 5.5 })
  await v.plant(p)
  await play([[0, 2]])
  assert.equal(await prompt(v), 'Read the notice')
  await page.keyboard.press('e')
  assert.match(await page.locator('#panel').innerText(), /Blots can’t abide clean water[\s\S]*Withy/)
  await shot('notice')
  await page.locator('#panel button').last().click()

  await v.plant(p = { ...await saved(), x: 0, s: 5.6 })
  let o = alongside(v, p)
  const idle = () => o.ride.part ? still() : o.p.s < 9 ? { dx: 0, ds: 1 } : { ...still(), tap: 'KeyE' }
  await o.until(() => o.ride.bars[0].hit, 'caught', idle)
  await o.until(() => o.ride.bars[1].hit, 'tripped', idle)
  assert.equal(o.p.hp, 5, 'the first of each is soft')
  await o.until(() => o.p.hp === 4, 'hurt', idle)
  await o.until(() => o.p.hp < 3, 'splashed', idle)

  // Halfway down the middle of the boards, and off into the gap between the two.
  await v.plant(p = { ...p, x: 0, s: 141, check: 137.4, entrance: null, hp: 5 })
  o = alongside(v, p)
  const rides = rider(o)
  await o.until(() => o.ride.at > 199 && o.ride.decks[2].level, 'both', dt => {
    const keys = rides(dt)
    return /Jump across/.test(o.hero.hint) ? still() : keys
  })
  const hp = o.p.hp
  const gap = () => (o.ride.decks[1].x + o.ride.decks[2].x) / 2
  const aim = () => { const d = gap() - o.p.x; return { dx: Math.abs(d) > 0.14 ? Math.sign(d) : 0, ds: 0 } }
  await o.until(() => o.p.x - gap() < 0.9, 'edge', () => ({ dx: -1, ds: 0 }))
  await o.until(() => o.hero.fall > 0 && o.hero.fall < 0.4, 'overboard', () => ({ ...aim(), tap: o.hero.height ? undefined : 'Space' }))
  await o.until(() => !o.hero.fall, 'fished-out', still)
  assert.equal(o.p.hp, hp - 1)
  assert.equal(o.ride.on, 2)

  // A save from the middle of the water wakes at the kettle.
  p = await saved()
  assert.ok(p.s > 190)
  await page.reload()
  await v.ready()
  p = await saved()
  assert.ok(Math.abs(p.s - 137.4) < 4, 'at ' + p.s)
  await shot('woken')

  await page.goto(blank)
  const kept = { ...initial(), coins: 7 }
  await page.evaluate(data => localStorage.setItem('paperworld-1', JSON.stringify(data)), kept)
  await page.goto(built('LongPunt.html'))
  await page.waitForURL(game + '?practice=longPunt')
  await v.ready()
  await v.where('The Long Punt')
  await play([[0, 20]])
  await saved()
  assert.deepEqual(await v.stored(), kept)
  assert.deepEqual(v.errors, [])
}

const visits = {
  desktop: name => down(name, { width: 1040, height: 630 }),
  phone: name => down(name, { width: 390, height: 844 }),
  extra: name => mishaps(name, { width: 1040, height: 630 }),
}
const ridden = 'From the Heronry to the end of the rope, over and under everything, and a tow back up'
const told = { desktop: ridden, phone: ridden, extra: 'Every kind of knock, a fall between two punts, waking by the kettle and practice' }
const chosen = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(visits)
try {
  await Promise.all(chosen.map(async name => {
    await visits[name](name)
    console.log(name + ': ' + told[name] + ', passed.')
  }))
} finally {
  await browser.close()
}
