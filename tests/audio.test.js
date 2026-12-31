import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { levels } from '../src/side/levels/index.js'
import { startRun } from '../src/side/run.js'

const read = file => readFileSync(new URL('../src/' + file, import.meta.url), 'utf8')

test('every sound the game plays exists', () => {
  const sounds = new Set([...read('audio.js').matchAll(/^ {4}(\w+): \[/gm)].map(([, name]) => name))
  assert.ok(sounds.has('triumph'))
  for (const file of readdirSync(new URL('../src/', import.meta.url), { recursive: true }))
    if (file.endsWith('.js'))
      for (const [, name] of read(file.replaceAll('\\', '/')).matchAll(/\b(?:fx|sound)\('(\w+)'/g))
        assert.ok(sounds.has(name), file + ' plays ' + name)
})

// The browser refuses a pitch or loudness that isn't a number, and the game stops with it.
test('the bell of every side-on level, and a passing boulder, can be heard', async t => {
  t.after(() => { delete globalThis.window; delete globalThis.AudioContext })
  let played = 0
  const ramp = value => assert.ok(Number.isFinite(value), 'played ' + value)
  const param = { setValueAtTime: ramp, exponentialRampToValueAtTime: ramp }
  class AudioContext {
    state = 'running'
    currentTime = 0
    createOscillator() { return { frequency: param, connect() {}, start() { played++ }, stop() {} } }
    createGain() { return { gain: param, connect() {} } }
  }
  globalThis.AudioContext = AudioContext
  globalThis.window = { AudioContext }
  const { fx, unlock } = await import('../src/audio.js')
  unlock()
  for (const [name, level] of Object.entries(levels)) {
    const run = startRun(level, { sound: (...args) => { try { fx(...args) } catch (e) { assert.fail(`${name} plays ${args}: ${e.message}`) } } }), p = run.player
    const under = level.ledges.find(l => Math.abs(l.x - level.bell.x) <= l.width / 2 && Math.abs(l.y - level.bell.y) < 1.5)
    if (!under) continue
    for (let i = 0; i < 1400; i++) run.step(1 / 120, 0, false, false)
    Object.assign(p, { x: level.bell.x, y: under.y, vy: 0, floor: under, fall: 0, shove: 0 })
    run.attack()
    for (let i = 0; i < 400; i++) run.step(1 / 120, 0, false, false)
    assert.ok(p.won, name)
  }
  assert.ok(played > 10)
})
