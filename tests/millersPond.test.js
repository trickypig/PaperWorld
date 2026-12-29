import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { initial, points } from '../src/story.js'
import { startBattle } from '../src/battle.js'
import { restore } from '../src/game/save.js'
import { pondScenery } from '../src/clearings/millersPond/scenery.js'
import { millersPond } from '../src/clearings/millersPond/area.js'

test('the dam opens a temporary path, waits for a safe return and pays once', () => {
  const p = { ...initial(), zone: 35, entrance: 'willowLane', x: 11, s: 9 }
  const battle = startBattle(p, { items: points(35), enemies: [] })
  const draw = pondScenery(new Group())
  const walk = (n, dx) => {
    for (let i = 0; i < n; i++) battle.tick(0.025, dx, 0, false)
    draw(p.s, 0.025, p.x, false, battle.hero, p)
  }
  walk(60, -1)
  assert.ok(p.x > 10 && !p.flags.pondPearl)
  battle.attack()
  walk(80, 0)
  walk(60, -1)
  assert.ok(p.x < 5 && p.flags.pondPearl)
  walk(400, 0)
  assert.equal(battle.hero.drawdown, 1)
  const back = restore(structuredClone(p))
  assert.ok(back.flags.pondPearl && millersPond.floor(back.x, back.s))
  walk(50, 1)
  walk(60, 0)
  assert.equal(battle.hero.drawdown, 0)
  walk(50, -1)
  assert.ok(p.x > 10)
  const found = []
  const second = millersPond.routine({ p, hero: {}, found: (...args) => found.push(args) })
  second.struck()
  p.x = 4
  second.advance(1)
  assert.equal(found.length, 1)
  assert.match(found[0][1], /drains/)
})
