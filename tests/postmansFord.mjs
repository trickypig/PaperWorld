import assert from 'node:assert/strict'
import { counter, gate, lanes, legs, rush, snail, stops, stump } from '../src/clearings/postmansFord/layout.js'
import { steps } from '../src/clearings/postmansFord/round.js'
import { arrive, initial } from '../src/story.js'
import { blank, built, game, launch, visit } from './sidePage.js'

// Run against the built files with node tests/postmansFord.mjs. SHOTS names a folder for screenshots. It is
// quicker as three commands at once, each with the name of a visit: desktop, phone or extra.
const browser = await launch()
const upTo = key => Object.fromEntries(steps.slice(0, steps.indexOf(key)).map(k => [k, true]))

const hint = v => v.page.locator('#quest small').innerText()
const prompt = v => v.page.evaluate(() => { const o = document.querySelector('#interact'); return o && !o.hidden && o.offsetParent ? o.dataset.action : '' })
async function press(v, dx, ds, frames) {
  const far = Math.hypot(dx, ds) || 1
  const keys = [dx / far > 0.38 ? 'd' : dx / far < -0.38 ? 'a' : '', ds / far > 0.38 ? 'w' : ds / far < -0.38 ? 's' : ''].filter(Boolean)
  for (const key of keys) await v.page.keyboard.down(key)
  await v.play([[0, frames]])
  for (const key of keys) await v.page.keyboard.up(key)
}
// Walk through some points, in short bursts. It stops for bubbles, as the hint says to, unless it's already in the
// way. `hold` is anything else to wait for, and `done` ends the walk early.
async function go(v, route, { hold, done, near = 0.3 } = {}) {
  for (const [x, s] of route) for (let i = 0; ; i++) {
    const p = await v.saved(), dx = x - p.x, ds = s - p.s, far = Math.hypot(dx, ds)
    if (await done?.(p)) return p
    if (far < near) break
    assert.ok(i < 300, `never reached ${x}, ${s} from ${p.x.toFixed(1)}, ${p.s.toFixed(1)}: ${await hint(v)}`)
    const inLane = lanes.some(o => Math.abs(o.x - p.x) < 0.85 && (p.s - o.from) * (p.s - o.to) < 0)
    if (!inLane && (/go over$|letting the pike/.test(await hint(v)) || await hold?.(p))) await v.play([[0, 3]])
    else await press(v, dx, ds, far > 1.6 ? 5 : far > 0.7 ? 3 : 1)
  }
  return v.saved()
}
// A little behind Mr. Dace, who is near enough to talk to until he sets off.
async function follow(v, n, flag) {
  const route = legs[n].slice(1), done = p => !!p.flags[flag]
  const p = await go(v, route, { hold: async () => /Talk to Mr/.test(await prompt(v)), done })
  for (let i = 0; i < 90 && !(await v.saved()).flags[flag]; i++) await v.play([[0, 4]])
  assert.ok((await v.saved()).flags[flag], flag)
  return p
}
async function use(v, verb, text, label, shot) {
  await v.play([[0, 2]])
  assert.equal(await prompt(v), verb)
  await v.page.keyboard.press('e')
  assert.match(await v.page.locator('#panel').innerText(), text)
  if (shot) await v.shot(shot)
  await v.page.getByRole('button', { name: label }).click()
}
const talk = async (v, text, label = 'Continue', shot) => { await use(v, 'Talk to Mr. Dace', text, label, shot); await v.play([[0, 2]]) }
const east = legs[0].slice(1, -2).toReversed()

// The evening round, from the post road to his front door and out by both of the other ways.
async function evening(name, size) {
  const v = await visit(browser, name, size), { page, play, shot, saved } = v
  let p = initial()
  arrive(p, 60, 0, 'soddenMile')
  await v.plant(p)
  await v.where("Postman's Ford")
  await play([[0, 20]])
  await shot('arrival')
  await v.hint(/See who’s in at the post office/)
  await go(v, [[-10, 13.6], ...east, [10.6, 13.9]])
  assert.equal((await saved()).hp, 5, 'nobody who waits for the bubbles is hurt')
  await shot('office')
  await talk(v, /no evening to do it in/, 'Leave it at that')
  assert.ok(!(await saved()).flags['60round'])
  await talk(v, /no evening to do it in/, 'Say that it’s evening', 'dace')
  assert.match(await page.locator('#panel').innerText(), /step where I step/)
  await page.getByRole('button', { name: 'Continue' }).click()
  assert.ok((await saved()).flags['60round'])

  await follow(v, 0, '60ask')
  await shot('bittern')
  await go(v, [[-11, 12.2]])
  await talk(v, /only signs for what moves/)
  await go(v, [[-12.3, 9.3]])
  await v.hint(/until he strikes|Here it comes/)
  for (let i = 0; !(await saved()).flags['60sign']; i++) {
    assert.ok(i < 120, 'it never signed')
    if (/Here it comes/.test(await hint(v))) { await shot('strike'); await press(v, 1, 1, 8) }
    else await press(v, i % 2 ? 1 : -1, 0, 4)
  }
  p = await saved()
  assert.ok(p.hp >= 4)
  await shot('signed')
  // Leaving now and coming back finds him where he was.
  await page.reload()
  await v.ready()
  await v.hint(/Step where he steps|wherever it’s got to/)
  p = await saved()
  assert.ok(p.zone === 60 && p.flags['60sign'] && !p.flags['60moved'])

  await go(v, [[-10.4, 12.7]])
  await follow(v, 1, '60moved')
  await go(v, [[0.9, 10.8]])
  await talk(v, /Moved again/)
  // Not stopping.
  await go(v, [[1.1, 12.5], [0.9, 14.2], [1.1, 15.9], [1.3, 17]], { near: 0.5 })
  await shot('snail')
  await use(v, 'Hand over the letter', /HURRY HOME/, 'Continue')
  await go(v, [[0.6, 17.3]])
  await play([[0, 2]])
  assert.equal(await prompt(v), 'Open chest')
  await page.keyboard.press('e')
  p = await saved()
  assert.ok(p.flags['60snail'] && p.flags['60chest'])
  await go(v, [[1.1, 15.9], [0.9, 14.2], [1.1, 12.5], [0.9, 10.8]], { near: 0.5 })
  const { hp } = p
  await follow(v, 2, '60knock')
  await play([[0, 20]])
  await shot('knocked')
  await go(v, [[3.3, -1.4]])
  await talk(v, /I can’t leave it with nobody/, 'Sign for it', 'somebody')
  await go(v, [[rush.x - 0.4, rush.s - 0.9]])
  await play([[0, 2]])
  assert.equal(await prompt(v), 'Light the rush')
  await page.keyboard.press('e')
  await play([[0, 40]])
  await shot('sheet')
  await play([[0, 80]])
  await v.hint(/one shadow too many/)
  await shot('shadow')

  await go(v, [[8.4, -1.4], ...legs[3].slice(2, -1), [10.4, 13.6]])
  for (let i = 0; i < 60 && !(await saved()).flags['60home']; i++) await play([[0, 10]])
  await go(v, [[counter.x + 0.2, counter.s - 1.4]])
  await use(v, 'Read the ledger', /Called at dusk\. Nobody in\.[\s\S]*Somebody in/, 'Leave it open', 'ledger')
  await go(v, [[10.9, 13.9]])
  const { coins } = await saved()
  await talk(v, /taking a light with me/, 'Continue', 'light')
  p = await saved()
  assert.equal(p.coins, coins + 15)
  assert.ok(steps.every(key => p.flags[key]) && p.hp === hp)
  await play([[0, 10]])
  await shot('home')
  await v.hint(/South to the Heronry/)
  await page.keyboard.press('i')
  assert.match(await page.locator('#panel').innerText(), /Relief postman’s badge/)
  await page.keyboard.press('i')

  // The letter in the nest, and what's under the old walk.
  await go(v, [[10.6, 9.4], [10, 7.6], [8.5, 7.4], ...[7, 4.9, 3.1, 1.3].map(x => [x, 7.4])])
  await go(v, [[1.1, 9.1], [0.9, 10.8], [-4.5, 10.8], [-4.7, 12.5], [-4.5, 14.2], [-8.1, 14.2], [-10, 12], [-9.6, 8.4], [-7.2, 7.4], [-3.9, 7.2]])
  await use(v, 'Take the sealed letter', /The slow fire[\s\S]*letters: 1 of 3/, 'Continue', 'letter')
  await play([[0, 4]])
  assert.ok((await saved()).flags['60sealed'])
  await page.keyboard.press('q')
  assert.match(await page.locator('#panel').innerText(), /1 of 3 found[\s\S]*The slow fire/)
  await page.keyboard.press('q')
  await go(v, [[-7.2, 7.4], [-9.6, 8.4], [-10, 12], ...east, [10, 7.6], [10.3, 5], [8.1, 4.5], [2.9, 4.5]])
  await play([[0, 10]])
  p = await saved()
  assert.ok(p.flags['60heartPiece'] && p.heartPieces === 1)
  await shot('under')

  // South and back, then east and back.
  await go(v, [[8.1, 4.5], [10.3, 3], [8.4, -1.5], [3.5, -1.5], [-4.2, -1.6]])
  await shot('south')
  await v.enter('The Heronry')
  p = await saved()
  assert.deepEqual([p.zone, p.entrance, !!p.paths.nestPath], [61, 'nestPath', true])
  await play([[0, 10]])
  await shot('heronry')
  await press(v, 1, 0, 12)
  await v.enter("Postman's Ford")
  await go(v, [[3.5, -1.5], [8.4, -1.5], [10.4, 2], [10.5, 7], [12.6, 12.9], [17.4, 13]])
  await v.enter('Lantern Wood')
  p = await saved()
  assert.deepEqual([p.zone, p.entrance, !!p.paths.lowerBridge, p.unlocked], [1, 'lowerBridge', true, 1])
  await play([[0, 10]])
  await shot('wood')
  await press(v, 1, 0, 14)
  await v.enter("Postman's Ford")
  await play([[0, 10]])
  await page.keyboard.press('m')
  for (const path of ['nestPath', 'lowerBridge']) assert.equal(await page.locator(`[data-route="${path}"]`).count(), 1)
  if (process.env.SHOTS) await page.waitForTimeout(500)
  await shot('map')
  assert.deepEqual(v.errors, [])
}

// What happens to somebody who stops on a dark stone, stands in front of a pike, and has already beaten the Bittern.
// Then practice, which never touches the save.
async function mishaps(name, size) {
  const v = await visit(browser, name, size), { page, play, shot, saved } = v
  const at = async (x, s, flags = {}, rest = {}) => {
    const p = initial()
    arrive(p, 60, 0, 'lowerBridge')
    await v.plant(Object.assign(p, { x, s, flags: { ...flags } }, rest))
    await play([[0, 2]])
  }
  await at(0.9, 10.8)
  await go(v, [[1.1, 12.3]], { near: 0.4 })
  await v.hint(/dark stones/)
  for (let i = 0; i < 60 && (await saved()).hp === 5; i++) { await play([[0, 4]]); if (i === 6) await shot('tipped') }
  let p = await saved()
  assert.ok(p.hp === 4 && Math.hypot(p.x - 1.1, p.s - 12.5) > 0.9, 'back on a sound stone')

  await at(-0.9, 10.8)
  await v.hint(/Bubbles/)
  await go(v, [[-1.6, 10.8]], { near: 0.15 })
  for (let i = 0; i < 90 && (await saved()).hp === 5; i++) await play([[0, 2]])
  assert.equal((await saved()).hp, 4)
  await shot('bitten')
  // From one side, a swing at the right moment sends it home.
  await at(-0.7, 10.8)
  for (let i = 0; !/^Bubbles/.test(await hint(v)); i++) { assert.ok(i < 120); await play([[0, 2]]) }
  for (let i = 0; /^Bubbles/.test(await hint(v)); i++) { assert.ok(i < 120); await play([[0, 1]]) }
  await play([[0, 8], 'KeyJ', [0, 3]])
  await shot('swat')
  assert.equal((await saved()).hp, 5)

  // He waits for anybody who falls behind.
  await at(10.6, 13.9, upTo('60ask'))
  await play([[0, 260]])
  await v.hint(/waiting for you/)
  // Nobody to sign for it.
  await at(-11, 12.4, upTo('60sign'), { cleared: { '60-0': true } })
  await play([[0, 90]])
  p = await saved()
  assert.ok(p.flags['60sign'] && p.hp === 5)
  await shot('neighbour')

  await page.goto(blank)
  const kept = { ...initial(), coins: 7 }
  await page.evaluate(data => localStorage.setItem('paperworld-1', JSON.stringify(data)), kept)
  await page.goto(built('PostmansFord.html'))
  await page.waitForURL(game + '?practice=postmansFord')
  await v.ready()
  await v.where("Postman's Ford")
  await play([[0, 20]])
  await saved()
  assert.deepEqual(await v.stored(), kept)
  assert.ok(Math.hypot(gate.x - stops[2].x, gate.s - stops[2].s) < 1.2 && snail.s > 17 && stump.s < 6)
  assert.deepEqual(v.errors, [])
}

const visits = {
  desktop: name => evening(name, { width: 1040, height: 630 }),
  phone: name => evening(name, { width: 390, height: 844 }),
  extra: name => mishaps(name, { width: 1040, height: 630 }),
}
const walked = 'The evening round from the post road to the ledger, the letter, the heart and both other ways out'
const told = { desktop: walked, phone: walked, extra: 'A tipped stone, a bite, a swat, a neighbour and practice' }
const chosen = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(visits)
try {
  await Promise.all(chosen.map(async name => {
    await visits[name](name)
    console.log(name + ': ' + told[name] + ', passed.')
  }))
} finally {
  await browser.close()
}
