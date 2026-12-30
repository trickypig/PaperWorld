# Shared Mill Repair Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One cut with the sword at the yard hub, the loft hoist or the lower grate frees the whole prize sash, pays once and sets the mill working.

**Architecture:** `src/millRepair.js` owns one saved flag, the three places to cut and the single payment. Dioramas cut through the existing clearing `routine` hook, and Sack Loft through a new optional `sash` on side-view levels. Scenery reads the flag every frame, so the wheel starts as the sash falls.

**Tech Stack:** Three.js, Vite, node:test and Playwright. No new dependencies.

**Spec:** [Mosswater Mill, stage 4](../specs/2026-12-29-mosswater-mill-design.md), with the connection notes in [mosswater-levels.md](../../mosswater-levels.md)

## Choices the spec leaves open

- **Reward (timing decided by Ryan after playing):** the miller pays when the knight next talks to them, not at the cut. This replaces the payment steps below. 25 gold. A chest pays 14 and returning the crown pays 50.
- **Loft cut (moved by Ryan after playing):** the sash is cut at the bell in the middle, so the player has to climb there from either end. This replaces the hoist post described here and below. Originally, a new tail of the sash runs from the bell frame to a post beside the hoist landing, at `{ x: 74.6, y: 3.2 }`. The spec asks for the hoist, and this keeps one swing from both ringing the bell and cutting the sash.
- **Gearworks (decided by Ryan):** both big gears turn after the repair. The left one hangs over an open pit like the right one and carries three stone platforms, at the upper left, upper right and bottom. They are fixed before the repair and go round with the gear after it. The wooden step to its left becomes a small crate, the one to its right goes, and so do all the streetlights. The shift bell still runs the brass machinery.
- **Bakery:** a pie stall appears in Badger Village. There is no bakery building or baker yet.
- **Left for later:** the towboat (the Reedlands do not exist yet), "guards return to work" (the spec doesn't say which guards or where) and Frostpeak's brass bell, which is a separate errand.

## Global Constraints

- One cut frees every end. Pay once, regardless of visit order.
- Any sword strength works, including the starting sword.
- Track repair, plank, discoveries and Sentinel separately. The repair must not touch `unlocked`, `spillwayPlank`, `18bell` or `41bell`.
- Leave saved area IDs, item IDs, and the order of ledges and coins unchanged. A save without the flag means the mill is not repaired.
- Every route that is open today stays open before and after the repair. Crossing under the left gear takes timing once it turns.
- Moving scenery respects `reduce`.

## Review Focus

- Cutting while a crab is in reach: the crab takes the hit, and the next clear swing cuts the sash. (Task 2)
- Crabs still patrol and attack once the Underwheel has a `routine`. (Task 2)
- Swinging at the loft bell never cuts the sash, and cutting the sash never rings the bell. (Task 3)
- Reloading straight after the cut keeps both the gold and the repair. (Tasks 1 and 6)
- Entering any mill level for the first time after the repair shows no sash and no prompt to cut it. (Tasks 2 to 5)

---

### Task 1: The shared repair

**Files:**
- Create: `src/millRepair.js`
- Modify: `src/tuning.js` (`rewards`)
- Test: `tests/millRepair.test.js`

**Interfaces:**
- Produces: `repaired(p): boolean`, true when `p.flags.millRepair` is set
- Produces: `cutSash(p): number`, which sets the flag, adds the gold and returns it, or returns 0 if already repaired
- Produces: `hub = { x: -4.9, s: 9.4, range: 2.9 }`, `grate = { x: 0, s: 13.4, range: 2.45 }`, `hoistPost = { x: 74.6, y: 3.2 }`
- Produces: `freed(gold): string`, giving `'The sash comes free  ·  25 gold'`
- Produces: `tuning.rewards.millRepair = { gold: 25 }`

Import only `tuning.js` and `audio.js` here. The level files import this module, so importing `story.js` or `zones.js` would make a cycle.

- [ ] **Step 1: Write the failing test** `the repair pays once and survives a reload`

```js
const p = initial()
assert.equal(repaired(p), false)
assert.equal(cutSash(p), 25)
const again = restore(JSON.parse(JSON.stringify(p)))
assert.ok(repaired(again))
assert.equal(cutSash(again), 0)
assert.equal(again.coins, 25)
assert.deepEqual(again.flags, { millRepair: true })
assert.equal(again.unlocked, 0)
```

- [ ] **Step 2:** Run `node --test tests/millRepair.test.js`. Expect a missing module.
- [ ] **Step 3:** Implement the module and the reward.
- [ ] **Step 4:** Run it again. Expect a pass.
- [ ] **Step 5:** Commit.

### Task 2: Cut it at the yard and the grate

**Files:**
- Modify: `src/millRepair.js`, `src/battle.js` (enemy loop), `src/clearings/millYard/area.js`, `src/clearings/underwheel/area.js`
- Test: `tests/millRepair.test.js`

**Interfaces:**
- Consumes: Task 1
- Produces: `sashRoutine(site)`, a clearing `routine` factory: `({ p, hero, found }) => ({ struck() })`. Both areas set `routine: sashRoutine(hub)` or `sashRoutine(grate)`.

- [ ] **Step 1: Write the failing tests.** Use `startBattle` with a stub world, as `tests/grindingFloor.test.js` does.
  - `either end can be cut first`: for `[28, -4.9, 6.9]` and `[36, 0, 13.3]`, assert the spot is `walkable`, attack with `damage: 1`, then assert `repaired(p)`, `p.coins === 25` and one `found` call. Attack at the other site and assert the coins are unchanged.
  - `a swing out of reach leaves the sash alone`: attack from `(6, 5)` in the yard and `(10, 7)` in the Underwheel. Assert `!repaired(p)`.
  - `a crab in reach takes the hit first`: put a live crab beside the knight at the grate. After one attack, assert the crab lost health and `!repaired(p)`. Set its `hp` to 0, tick past `swingTime`, attack again and assert `repaired(p)`.
  - `crabs keep fighting in the Underwheel`: tick for 3 seconds with the knight at `(2, 6)`. Assert that no error is thrown and that a crab winds up or moves.
- [ ] **Step 2:** Run `node --test tests/millRepair.test.js`. Expect failures.
- [ ] **Step 3:** In `battle.js`, take the `routine.tick` branch only when the routine has a `tick`. Other enemies then fall through to `behavior.patrol` and the default. Implement `sashRoutine`: `struck()` returns false when repaired or out of range. Otherwise it faces the knight to the site, plays `crash`, calls `found(gold, freed(gold))` and returns true.
- [ ] **Step 4:** Run `node --test tests/millRepair.test.js tests/boar-run.test.js tests/old-post.test.js tests/millersPond.test.js tests/grindingFloor.test.js`. Expect a pass, since these cover the other routines.
- [ ] **Step 5:** Commit.

### Task 3: Cut it at the loft

**Files:**
- Modify: `src/side/run.js`, `src/side/area.js`, `src/side/levels/index.js` (field comment), `src/side/levels/sackLoft/level.js`, `src/side/levels/sackLoft/scenery.js`, `src/side/levels/gearworks/scenery.js`
- Test: `tests/millRepair.test.js`

**Interfaces:**
- Consumes: `repaired`, `cutSash`, `freed`, `hoistPost`
- Produces: optional level field `sash: { x, y }`; `startRun` options `repaired = false` and `cut()`; and `player.repaired`, which side scenery reads

- [ ] **Step 1: Write the failing tests** with `startRun(loft, …)`.
  - `the loft sash is cut beside the hoist, apart from the bell`: start at `check: landing`, walk to within reach of `hoistPost`, attack, and step past the swing. Assert `cut` was called once, `player.repaired` and `!player.won`. Attack again and assert there is still one call.
  - `ringing the loft bell leaves the sash alone`: ring the bell and assert `player.won` and no `cut` call.
  - `side views draw before and after the repair`: build both sceneries with `player.repaired` false, then true, with `reduce` both ways.
- [ ] **Step 2:** Run it. Expect failures.
- [ ] **Step 3:** In `run.js`, use the bell's reach, height and swing-timing test for `level.sash`. In `area.js`, pass `repaired: repaired(p)`, and have `cut` call `cutSash(p)`, show `toast(freed(gold))` and save. Set `loft.sash = hoistPost`.
- [ ] **Step 4:** In both sceneries, move the sash into its own group and hide it when `player.repaired`. Extend the loft's sash from the bell frame, over the hoist, to a post at `hoistPost`.
- [ ] **Step 5:** Run `node --test tests/millRepair.test.js tests/sackLoft.test.js tests/gearworks.test.js tests/river.test.js tests/sentinel.test.js`. Expect a pass. Commit.

### Task 4: Gearworks turns

**Files:**
- Modify: `src/side/run.js`, `src/side/levels/index.js` (field comment), `src/side/levels/gearworks/{area,level,scenery}.js`
- Test: `tests/gearworks.test.js`, `tests/sideMoves.js`

**Interfaces:**
- Consumes: `player.repaired` from Task 3
- Produces: a mover field `geared: true`, which waits at `path(0)` until the mill is repaired, then runs on `player.time`
- Produces: `gears[0] = { x: 9.7, y: 2.9, radius: 3 }`, three `tooth` movers level on a circle of radius 2.9 around it, starting at -60, 60 and 180 degrees from the top and going clockwise; `turn` (radians a second) on the tuned level, for the scenery; and `pits`, two `{ from, to }`, the first `{ from: 6.2, to: 13.2 }`
- Produces: ledge part `crate`; ledge part `step` is gone

- [ ] **Step 1: Write the failing tests.**
  - `the left gear holds three stone platforms still until the mill is repaired`: positions `[7.19, 4.35]`, `[12.21, 4.35]`, `[9.7, 0]` to 0.01, unchanged after 3 seconds; with `repaired: true` each stays 2.9 from the hub and moves.
  - `the turning gear can be ridden from either end`: over the top and across the pit, both ways, at every difficulty, with no falls.
  - `a crate leads from the tunnel up to the landing`.
  - `the big gears turn only after the repair`: find the meshes by name (`gear0`, `gear1`) and check `rotation.z`; the hub's `sash` is hidden after.
  - Extend the no-early-treasure test to `repaired: true`.
- [ ] **Step 2:** Run `node --test tests/gearworks.test.js`. Expect failures.
- [ ] **Step 3:** Implement. Remove every lantern from the scenery. Update the goal, directions and hint.
- [ ] **Step 4:** Run it again. Expect a pass. Commit.

### Task 5: The mill at work

**Files:**
- Modify: `src/clearings/west/mill.js`, and `scenery.js` in `millYard`, `underwheel`, `grindingFloor` and `wheatfields`
- Modify: `src/passageRoad.js` (pass `p` to `ends`), and `scenery.js` in `passages/flourRoad` and `passages/willowLane`
- Modify: `src/villageSquare.js`, `src/game/interactions.js`, `src/game/quest.js`, `src/game/menus.js`
- Test: `tests/millRepair.test.js`

**Interfaces:**
- Consumes: `repaired(p)`. `view.js` already passes `p` as the sixth argument to every land update.
- Produces: `mill(parent, r)` returns `{ spray, wheel, sash }`. Name the groups `wheel`, `sash`, `boats`, `delivery` and `pies` so that tests can find them.

| Place | Before | After |
| --- | --- | --- |
| Mill Yard, Underwheel | Still wheel, red sash | Wheel turns and sprays, no sash |
| Grinding Floor | Still stones | Stones turn |
| Wheatfields, Willow Lane | Paper boats | No boats |
| Flour Cart Road | No deliveries | A loaded cart stands on the verge, clear of the road |
| Badger Village | No stall | Pie stall beside a shop, off every walkable spot |

- [ ] **Step 1: Write the failing tests.**
  - `the mill starts as soon as the sash is cut`: for each row, draw with an unrepaired `p` and assert the "before" visibility. Set the flag, draw the same scenery again and assert the "after". Assert the wheel's rotation changes only when repaired and `reduce` is false.
  - `the grate offers nothing once the sash is gone`: assert `findNear()` returns `'Inspect the sash'` before and `undefined` after.
- [ ] **Step 2:** Run it. Expect failures.
- [ ] **Step 3:** Put the moving parts in groups that turn about their own axles, then apply the table.
- [ ] **Step 4:** Add the copy.
  - Grate, before: append `One good cut would free it.`
  - Miller in the yard, before: append `“It’s pulled tight at the hub, up by the hoist and down at the grate. One cut anywhere would do it.”`
  - Miller in the yard, after: `“Listen to that! She’s turning! Flour by noon and pies by supper. I can stop folding apologies.”`
  - Miller on the Grinding Floor, after: `“Mind your fingers, the stones are awake. No stars to grind yet, but there’s wheat enough to be getting on with.”` Keep the stardust line first until the stardust is found.
  - Journal, once Mill Yard is discovered: heading `Mosswater Mill`, with `The prize sash has jammed the wheel. Cut it at the yard, the loft or the grate.` or `The wheel is turning again.`
- [ ] **Step 5:** Run `npm test`. Expect a pass. Commit.

### Task 6: Walk it in a browser and document it

**Files:**
- Create: `tests/millRepair.mjs` (port 4222, same helpers as `tests/grindingFloor.mjs`)
- Modify: `README.md`, `docs/mosswater-levels.md`

- [ ] **Step 1:** Write the browser check. Cut once each from the yard (key), the grate (touch attack button) and the loft (key), using a fresh save each time. After each cut, reload, visit the other two sites, swing again and assert `coins === 25`. Assert that hearts, tonics and `unlocked` are unchanged and that there are no page errors.
- [ ] **Step 2:** Run `npm run build`. Then run `node tests/millRepair.mjs`, `grindingFloor.mjs`, `gearworks.mjs`, `highCountry.mjs`, `waterways.mjs` and `npm run test:browser`. They use separate ports, so run two or three at once. Expect all to pass.
- [ ] **Step 3:** Look at screenshots of all three sites before and after the cut, and of the village stall. The sash must read as cuttable, with nothing floating or clipping.
- [ ] **Step 4:** Retake `docs/gearworks.jpg` without the streetlights. In `mosswater-levels.md`, replace the "until the shared repair exists" notes with how the repair connects. Keep the towboat listed as future work. Add the quest to the README's western road section.
- [ ] **Step 5:** Commit.
