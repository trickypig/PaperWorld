import test from 'node:test'
import assert from 'node:assert/strict'
import { startBattle } from '../src/battle.js'
import { jammed, mailboxes } from '../src/clearings/post/layout.js'
import { flap, period, straining } from '../src/clearings/post/mail.js'
import { restore } from '../src/game/save.js'
import { foes, initial, points, smithFound } from '../src/story.js'

const zone = 26, dt = 0.025
function visit(n = jammed) {
  const [x, s] = mailboxes[n], news = []
  const p = { ...initial(), zone, x, s: s - 1.6 }
  const battle = startBattle(p, { items: points(zone), enemies: [], spark() {}, hurt() {} }, () => {}, () => {}, (gold, text) => news.push(text))
  const { mail } = battle.hero
  const until = done => { for (let i = 0; i < 1000 && !done(mail.time); i++) battle.tick(dt, 0, 0, false) }
  return { p, battle, mail, news, until }
}

test('the wind opens every mailbox in turn, except that one only strains', () => {
  assert.deepEqual(foes(zone), [])
  const opens = mailboxes.map((_, n) => {
    for (let t = 0; t < period; t += dt) if (flap(t, n) > 0.5) return t
  })
  assert.ok(opens.every(Number.isFinite))
  assert.ok(opens[0] < opens[4] && opens[5] < opens[8])
  // Each door is shut again well before the next gust.
  for (let n = 0; n < mailboxes.length; n++) assert.equal(flap(period - 0.1, n), 0)
})

test('one fresh swing while the door strains opens it, and it stays open', () => {
  const { p, battle, mail, news, until } = visit()
  until(t => straining(t) && !straining(t - 0.3))
  battle.attack()
  assert.ok(p.flags.postbox)
  assert.deepEqual(news, ['The little door springs open'])
  assert.equal(mail.knock.n, jammed)
  assert.ok(restore(structuredClone(p)).flags.postbox)
  assert.equal(smithFound(p).length, 0)
})

test('swinging in the calm only rings the door', () => {
  const { p, battle, mail, until } = visit()
  until(t => t > 0.5)
  assert.ok(!straining(mail.time))
  battle.attack()
  assert.equal(mail.knock.n, jammed)
  assert.ok(!p.flags.postbox)
})

test('holding the attack button through several gusts does not open it', () => {
  const { p, battle, mail } = visit()
  while (mail.time < period * 3) battle.tick(dt, 0, 0, true)
  assert.ok(!p.flags.postbox)
})

test('the other mailboxes ring at any time and never open for a sword', () => {
  for (const n of [0, 6]) {
    const { p, battle, mail, until } = visit(n)
    until(t => straining(t, n))
    battle.attack()
    assert.equal(mail.knock.n, n)
    assert.ok(!p.flags.postbox)
  }
})
