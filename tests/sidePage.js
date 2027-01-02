import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { setDifficulty } from '../src/difficulty.js'
import { enlist } from '../src/side/enlist.js'
import { tuned } from '../src/side/levels/index.js'
import { startRun } from '../src/side/run.js'
import { beat, pickWay } from './sideMoves.js'

// Play side-on levels in the built game, for the browser scripts.
//
// The page only moves when told to, 25 ms at a time. A copy of the same run in Node, made from the
// same save, plans each move, and the page is then given the same keys. They stay in step.
const dt = 1 / 120
export const built = file => pathToFileURL('dist/' + file).href
export const game = built('Paperworld.html')
// Any page of the same origin that doesn't run the game.
export const blank = pathToFileURL('package.json').href
export const launch = () => chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})

// SHOTS names a folder for screenshots.
export async function visit(browser, name, size) {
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

// A copy of the run of `side` that the page has just made from `save`. Its moves reach the page when it
// is told to catchUp(). `back` is the way in from the far end, and `sight` is how far ahead it looks.
export function twin(v, save, side, { back, sight } = {}) {
  choose(save.difficulty)
  const level = tuned(side, save.difficulty), zone = save.zone
  const options = {
    check: save.check, won: !!save.flags[zone + 'bell'],
    burning: id => !!save.flags[zone + 'kiln' + id],
    foes: enlist(save), strength: save.damage, facing: save.entrance === back ? -1 : 1,
    taken: id => !!save.flags[zone + 'coin' + id],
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
    go: (dir, goal) => assert.ok(pickWay(run, dir, goal, build, { sight }), `stuck at ${p.x.toFixed(1)} on the way to ${goal.toFixed(1)}`),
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
