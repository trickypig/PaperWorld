import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { startRun } from '../src/side/run.js'
import { enlist } from '../src/side/enlist.js'
import { tuned } from '../src/side/levels/index.js'
import { end, ledges, steps } from '../src/side/levels/slateSteps/level.js'
import { setDifficulty } from '../src/difficulty.js'
import { arrive, initial } from '../src/story.js'
import { hogbackLedge } from '../src/clearings/hogbackLedge/area.js'
import { beat, pickWay } from './sideMoves.js'

// Run against the built files with node tests/slateSteps.mjs. SHOTS names a folder for screenshots.
//
// The page only moves when told to, 25 ms at a time. A copy of the same run in Node, made from the
// same save, plans each move, and the page is then given the same keys. They stay in step.
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const game = pathToFileURL('dist/Paperworld.html').href
const blank = pathToFileURL('package.json').href
const dt = 1 / 120, frame = 25
const only = part => ledges.find(l => l.part === part)
const [two, shelf, terrace, middle, crest, brink] = ['two', 'shelf', 'terrace', 'middle', 'crest', 'brink'].map(only)

async function visit(name, size) {
  const page = await (await browser.newContext({ viewport: size })).newPage(), errors = []
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(() => {
    let now = 0
    window.requestAnimationFrame = callback => { window.frame = callback }
    // Play a list of [direction, frames] and key presses.
    window.play = moves => {
      const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }))
      for (const move of moves) {
        if (typeof move === 'string') { key('keyup', move); key('keydown', move); if (move === 'KeyJ') key('keyup', move); continue }
        const [dir, frames] = move, code = dir > 0 ? 'KeyD' : dir < 0 ? 'KeyA' : ''
        if (code) key('keydown', code)
        for (let i = 0; i < frames; i++) window.frame(now += 25)
        if (code) key('keyup', code)
      }
    }
  })
  const v = {
    page, errors,
    ready: async () => {
      await page.waitForFunction(() => window.frame)
      await page.evaluate(() => window.frame(0))
      await page.waitForSelector('#loading', { state: 'hidden' })
    },
    open: async (query = '') => { await page.goto(game + query); await v.ready() },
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
    play: moves => page.evaluate(list => window.play(list), moves),
    where: async title => assert.equal(await page.locator('h1').textContent(), title),
    hint: async text => assert.match(await page.locator('#quest').innerText(), text),
    enter: async title => {
      assert.equal(await page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), 'Enter ' + title)
      await page.keyboard.press('e')
      await v.where(title)
    },
    shot: spot => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${name}-${spot}.png` }),
  }
  return v
}

// The visits take turns in one process and share its difficulty, so each copy sets its own again
// before it moves.
let chosen
function choose(name) {
  if (chosen !== name) setDifficulty(chosen = name)
}

// A copy of the run the page has just made from `save`. Its moves reach the page when it is told to
// catch up().
function twin(v, save) {
  choose(save.difficulty)
  const level = tuned(steps, save.difficulty)
  const options = {
    check: save.check, won: !!save.flags['53bell'],
    foes: enlist(save), strength: save.damage, facing: save.entrance === 'ridgeTop' ? -1 : 1,
    taken: id => !!save.flags['53coin' + id],
  }
  let hurt = 0, falls = 0, moves = [], idle = 0
  const real = startRun(level, { ...options, hurt: n => { hurt += n }, fell: () => falls++ })
  const run = {
    ...real,
    jump() { moves.push('Space'); real.jump() },
    attack() { moves.push('KeyJ'); real.attack() },
    step(d, dir, ...rest) {
      choose(save.difficulty)
      if (idle++ % beat === 0) {
        const last = moves.at(-1)
        if (Array.isArray(last) && last[0] === dir) last[1]++
        else moves.push([dir, 1])
      }
      real.step(d, dir, ...rest)
    },
  }
  const build = (from, harm) => {
    choose(save.difficulty)
    return startRun(level, { won: from.player.won, hurt: harm, fell: harm })
  }
  const p = run.player
  const o = {
    run, p, get harm() { return hurt + falls },
    move: (dir, frames = 1) => { for (let i = 0; i < frames * beat; i++) run.step(dt, dir, true, false) },
    until: (dir, done, what) => {
      for (let i = 0; !done(); i++) { assert.ok(i < 40 * 30, 'waiting for ' + what); o.move(dir) }
    },
    go: (dir, goal) => assert.ok(pickWay(run, dir, goal, build), `stuck at ${p.x.toFixed(1)} on the way to ${goal.toFixed(1)}`),
    // Bring the page up to date and check that it agrees.
    async catchUp(spot) {
      const list = moves
      moves = []
      await v.play(list)
      const now = await v.saved()
      assert.ok(Math.abs(now.s - p.x) < 0.02, `page at ${now.s}, copy at ${p.x}` + (spot ? ' for ' + spot : ''))
      if (spot) await v.shot(spot)
      return now
    },
  }
  return o
}
const left = l => l.x - l.width / 2, right = l => l.x + l.width / 2
// Over a crab that is about to shove, close enough to reach it with a sword.
function vault(o, crab) {
  o.run.jump()
  o.until(1, () => o.p.x > crab.x + 1.3, 'the far side')
  o.until(0, () => o.p.floor, 'a landing')
  o.move(-1)
}

// Up from Hogback Ledge, across the gap, and all the way back.
async function climb(name, size) {
  const v = await visit(name, size), { page, plant, play, saved, shot, enter, hint, where, ready } = v
  const p = initial()
  arrive(p, 52, 0, 'ridgeClimb')
  Object.assign(p, { x: 0, s: hogbackLedge.length - 2.4, damage: 5, cleared: { '52-0': true, '52-1': true, '52-2': true, '52-3': true, '52-4': true } })
  await plant(p)
  await where('Hogback Ledge')
  await page.keyboard.down('w')
  await play([[0, 16]])
  await page.keyboard.up('w')
  await play([[0, 4]])
  await shot('hogback')
  await enter('Slate Steps')
  let save = await saved()
  assert.deepEqual([save.zone, save.entrance, save.check, save.hp], [53, 'slateStair', 0, p.hp])

  let o = twin(v, save), run = o.run
  const [first] = run.foes
  await play([[0, 0]])
  o.move(0, 20)
  await o.catchUp('landing')
  await hint(/scuffs/)
  // A boulder up close, from the second step.
  o.go(1, left(two) + 1)
  o.until(0, () => run.boulders.some(b => b.out && Math.abs(b.x - o.p.x) < 3.4 && b.x > o.p.x) || run.boulders.some(b => b.pebbles && !b.loader), 'a boulder')
  await o.catchUp('steps')
  // Meet the crab from the front, jump it, and strike its back.
  o.go(1, left(shelf) + 0.2)
  o.until(1, () => o.p.x > first.x - 2.2, 'the crab')
  o.until(0, () => first.wind && first.wind < 0.45, 'its warning')
  await o.catchUp('warning')
  await hint(/slates/)
  vault(o, first)
  await o.catchUp('back')
  run.attack()
  o.until(0, () => !first.hp || !o.p.swing, 'the blow')
  o.move(0, 3)
  await o.catchUp('struck')
  assert.ok(!first.hp, 'one blow from behind')
  o.go(1, terrace.x)
  save = await o.catchUp('terrace')
  assert.ok(save.cleared['53-0'] && save.check === terrace.x && save.hp === p.hp)

  await page.reload()
  await ready()
  await where('Slate Steps')
  save = await saved()
  assert.deepEqual([save.check, save.s], [terrace.x, terrace.x])
  o = twin(v, save)
  run = o.run
  assert.deepEqual(run.foes.map(f => f.id), ['53-1'])
  o.go(1, middle.x - 4)
  await o.catchUp('middle')
  o.go(1, crest.x)
  await o.catchUp('crest')
  o.go(1, left(brink) + 0.8)
  await hint(/wedge|Climb/)
  o.until(1, () => run.nearBell(), 'the wedge')
  await o.catchUp('wedge')
  await hint(/Too wide to jump/)
  assert.match(await page.locator('#interact:visible').getAttribute('data-action', { timeout: 2000 }), /wedge/i)
  run.attack()
  o.until(0, () => o.p.won, 'the strike')
  o.move(0, 18)
  await o.catchUp('rolling')
  o.move(0, 70)
  save = await o.catchUp('settled')
  o.go(1, end)
  o.move(0, 12)
  save = await o.catchUp('ridge')
  await hint(/closed for now/)
  assert.ok(await page.locator('#interact').isHidden())
  assert.deepEqual([save.check, save.hp, o.harm], [end, p.hp, 0])

  // Wake at the far end, and go all the way back down.
  await page.reload()
  await ready()
  save = await saved()
  assert.equal(save.s, end)
  o = twin(v, save)
  assert.ok(o.p.won)
  o.go(-1, 0)
  o.until(-1, () => o.p.x < -1.4, 'the stairs')
  save = await o.catchUp()
  assert.deepEqual([save.hp, o.harm], [p.hp, 0])
  await enter('Hogback Ledge')
  save = await saved()
  assert.deepEqual([save.zone, save.entrance, save.hp], [52, 'slateStair', p.hp])
  assert.ok(save.marks[53] && save.paths.slateStair)
  await hint(/Climb down to Quarry Camp/)
  await page.keyboard.press('m')
  assert.ok(await page.getByRole('button', { name: 'Slate Steps' }).isVisible())
  assert.equal(await page.locator('[data-route="slateStair"]').count(), 1)
  if (process.env.SHOTS) await page.waitForTimeout(500)
  await shot('map')
  assert.deepEqual(v.errors, [])
}

// Stand still in front of the first crab, and then hold the second one under a boulder. Practice
// never touches the save.
async function mishaps(name, size) {
  const v = await visit(name, size), { page } = v
  await page.goto(blank)
  const kept = { ...initial(), coins: 7 }
  await page.evaluate(data => localStorage.setItem('paperworld-1', JSON.stringify(data)), kept)
  await page.goto(pathToFileURL('dist/SlateSteps.html').href)
  await page.waitForURL(game + '?practice=slateSteps')
  await v.ready()
  await v.where('Slate Steps')
  await v.play([[1, 20]])
  await v.saved()
  assert.deepEqual(await v.stored(), kept)

  const p = initial()
  arrive(p, 53, 0, 'slateStair')
  p.difficulty = 'easy'
  await v.plant(p)
  let o = twin(v, await v.saved()), crab = o.run.foes[0]
  // Shoved from the very edge, and caught by the roof of the chute.
  o.go(1, left(shelf) + 0.2)
  o.until(-1, () => o.p.x < left(shelf) + 0.5, 'the edge')
  o.until(0, () => o.p.shove, 'the shove')
  o.move(0, 5)
  await o.catchUp('shoved')
  o.until(0, () => o.p.floor && !o.p.shove, 'a landing')
  await o.catchUp('caught')
  assert.ok(['hood', 'two'].includes(o.p.floor.part) && !o.harm)
  assert.equal((await v.saved()).hp, p.hp)
  assert.equal(await page.locator('.bar:visible').count(), 0)
  // A starting sword only wounds it, which shows on its bar.
  o.go(1, left(shelf) + 0.2)
  o.until(0, () => crab.wind && crab.wind < 0.45, 'another warning')
  vault(o, crab)
  o.run.attack()
  o.until(0, () => crab.hp < crab.max, 'the blow')
  await o.catchUp('wounded')
  assert.equal(await page.locator('.bar:visible').count(), 1)
  assert.equal(await page.locator('.bar:visible i').evaluate(el => Math.round(parseFloat(el.style.width))), Math.round(crab.hp / crab.max * 100))

  Object.assign(p, { check: terrace.x, s: terrace.x })
  await v.plant(p)
  o = twin(v, await v.saved())
  crab = o.run.foes[1]
  // Draw it onto the near scuff, hopping over it whenever it is about to shove.
  o.move(0, 40)
  o.until(1, () => o.p.x >= right(terrace) - 0.3, 'the edge of the terrace')
  o.run.jump()
  o.until(1, () => o.p.x >= left(middle) + 1, 'the middle step')
  while (crab.hp) {
    assert.ok(!o.harm && o.p.time < 12, 'a boulder on the crab')
    const side = Math.sign(crab.x - o.p.x)
    if (o.p.floor && crab.wind && crab.wind < 0.3) {
      o.run.jump()
      o.move(side)
      while (!o.p.floor) o.move((o.p.x - crab.x) * side < 1.4 ? side : 0)
    } else o.move(0)
  }
  o.move(0, 2)
  const save = await o.catchUp('flattened')
  assert.ok(save.cleared['53-1'] && save.coins > 0)
  assert.deepEqual(v.errors, [])
}

try {
  await Promise.all([climb('desktop', { width: 1040, height: 630 }), climb('phone', { width: 390, height: 844 }), mishaps('extra', { width: 1040, height: 630 })])
  console.log('Hogback to the ridge and back, with a boulder, a crab, the wedge, two reloads, a shove and practice, passed.')
} finally {
  await browser.close()
}
