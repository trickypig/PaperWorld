# Hogback Ledge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Open the ridge trail from Quarry Camp onto Hogback Ledge, where Shovehogs try to shove the knight off a cliff and can be tricked into running off it themselves.

**Architecture:** Lift the winding-cliff geometry out of the Star Pit approaches so a third trail can use it. Teach the shared combat that enemies can stand in a clearing, stay off open edges and fall. The Shovehog is then an ordinary behavior and look, and Hogback Ledge is a clearing whose layout lists its path, railings, cracks, bays and hogs.

**Tech Stack:** Three.js 0.180, Vite 7, node:test, Playwright 1.63.

**Spec:** [The Ridge Trail](../specs/2026-12-30-quarry-ridge-design.md), stage 1. Slate Steps and the Broken Ridge get their own plans once this stage has been played.

## Global Constraints

- IDs are permanent. Hogback Ledge is 52 with key `hogbackLedge`. Don't register 53 yet.
- Easy values go in `tuning.js`. Normal and Hard come from the scaling in `difficulty.js`, plus `shovehog: { damage: 1 }` on Hard.
- A shove moves the knight about 3.5 m, costs no hearts on Easy or Normal, and gives 0.7 s of grace. Foreman's Boots shorten it by 35%.
- The first shove can't cause a fall. No hog can notice a knight at an entrance or exit. Landings after a jump have 3 m clear.
- Warnings read from a pose and a sound with reduced motion on.
- Layout, behavior and movement import in Node without a canvas.
- The knight's other levels play as before, and Quarry Rim and the Shaded Cut look as before.
- Another branch is changing `src/game/menus.js`, `src/style.css` and `src/clearings/layout.js`. Leave the first two alone. In `layout.js`, only add the `ridgeClimb` path, its `at` helper and one `positions` entry.
- Use the existing colors from `clearings/oldQuarry/stone.js`. New comments are short and in the voice of the files around them.

## Review Focus

1. **A hog sees the knight on another bend.** It must not charge across a drop to reach them. (Task 3)
2. **The knight is pinned between a hog and a railing.** They can walk free before the next charge. (Task 3)
3. **A reload while a hog is in midair, or a second visit after it fell.** A fallen hog stays away and pays once. One caught in midair is back at its post. (Tasks 2 and 4)
4. **A knight walking back down with every hog awake again.** The descent is as fair as the climb. (Task 4)
5. **A narrow phone screen.** The hog's warning lane and the edge it leads to are both visible. (Task 5)

---

### Task 1: Share the cliff path

**Files:**
- Create: `src/clearings/cliffPath.js`, `src/clearings/cliffStone.js`
- Modify: `src/clearings/starPit/approaches.js`, `src/clearings/starPit/approachScenery.js`
- Test: `tests/cliffPath.test.js`

**Interfaces — produces:**
- `cliffPath({ sections, rails, cracks = [], bays = [] })` returns `{ length, sections, rails, cracks, bays, section(s), edge(s, side), elevation(x, s), broken(s, margin = 0), floor(x, s, margin = 0), brink(x, s), guarded(p, x, s) }`.
  - `sections` are `[s, x, height, halfWidth]`, `rails` are `[side, from, to]` and `cracks` are `[from, to]`, as today.
  - `bays` are `[side, s]`. Each is a railed balcony 2.4 m long that reaches 1.5 m past the path's edge.
  - `brink` returns `null` on solid ground, `'rail'` where a railing, a bay or either end of the path stops a charge, and `'open'` where nothing does.
  - `guarded` is true when a railing or a bay stops the knight at `p` from stepping to `x, s`.
- `cliffStone(m, r, area, { colors, top, lip, post, beam })` draws the path, its torn sides, crack lips and railings.

- [ ] **Step 1: Write the failing tests** in `tests/cliffPath.test.js`, on a straight path 20 long and 3 wide each side, with a rail on the right from 4 to 10, a crack from 12 to 14 and a bay on the left at 7.

```js
const path = cliffPath({ sections: [[0, 0, 0, 3], [20, 0, 4, 3]], rails: [[1, 4, 10]], cracks: [[12, 14]], bays: [[-1, 7]] })
test('a brink is railed or open', () => {
  assert.equal(path.brink(0, 7), null)
  assert.equal(path.brink(3.2, 7), 'rail')
  assert.equal(path.brink(3.2, 11), 'open')
  assert.equal(path.brink(0, 13), 'open')
  assert.equal(path.brink(-4.6, 7), 'rail')
  assert.equal(path.brink(-3.2, 11), 'open')
  assert.equal(path.brink(0, -0.2), 'rail')
  assert.equal(path.brink(0, 20.2), 'rail')
})
test('a bay widens the path and holds the knight', () => {
  assert.ok(path.floor(-4.2, 7) && !path.floor(-4.2, 9))
  assert.ok(path.guarded({ x: -4.2, s: 7 }, -4.8, 7) && path.guarded({ x: -4.2, s: 7 }, -4.2, 8.4))
  assert.ok(!path.guarded({ x: -4.2, s: 7 }, -2, 7))
  assert.ok(!path.guarded({ x: -2.8, s: 10 }, -3.2, 10))
})
```

- [ ] **Step 2:** Run `node --test tests/cliffPath.test.js`. Expect a missing module.
- [ ] **Step 3:** Before touching the scenery, write a scratch script outside the repository that builds `approachScenery` for areas 50 and 51 and hashes their triangles, sorted so that drawing order doesn't matter. Record both hashes.
- [ ] **Step 4:** Implement `cliffPath.js` from the geometry now inside `trail()`, and have `trail()` use it. The Golden Thread shelf stays in `approaches.js`.
- [ ] **Step 5:** Move the stone, crack and railing drawing from `trail()` in `approachScenery.js` into `cliffStone.js`. Keep every call to `r()` in its present order. The rails and gold seams on top stay where they are.
- [ ] **Step 6:** Run `node --test tests/cliffPath.test.js tests/starPit.test.js`. Expect all to pass, and both hashes from Step 3 to match.
- [ ] **Step 7:** Commit `Share the winding cliff path between quarry trails`.

### Task 2: Enemies that live on a cliff

**Files:**
- Modify: `src/story.js` (`foes`), `src/zones.js` (`clearingZone`), `src/battle.js`, `src/behaviors/shared.js`, `src/view.js`
- Test: `tests/cliffFoes.test.js`

**Interfaces:**
- Consumes: `brink` and `floor(x, s, margin)` from Task 1.
- Produces:
  - `clearing.foes`, a list of `[type, x, s, extra]`. `foes(i)` returns `{ type, x, s, ...extra, home: { x, s }, id: i + '-' + n }` for each.
  - `f.fall`, the seconds an enemy has left to fall. `arena.drop(f)` starts it.
  - `dropTime = 0.9` and `sunk(f)` in `behaviors/shared.js`. `sunk` is how far below the ledge to draw it: 0 for the first quarter second, then `14 * u ** 2` where `u` is the share of `dropTime` since then.

- [ ] **Step 1: Write the failing tests.** Use area 50 with enemies put straight into `world.enemies`, as `tests/difficulty.test.js` does. Give `zones[50].clearing.foes` a value inside the first test and delete it afterwards.

```js
test('a clearing can list ordinary enemies with fixed save IDs', () => {
  // foes = [['fox', 0, 20, { beat: [18, 24] }]]
  assert.deepEqual(foes(50), [{ type: 'fox', x: 0, s: 20, beat: [18, 24], home: { x: 0, s: 20 }, id: '50-0' }])
})
test('a pursuing enemy never leaves solid ground', () => {
  // A fox at x -1, s 28 chases a knight at x 0, s 40 for ten seconds. The straight line crosses a drop.
  assert.ok(area.floor(fox.x, fox.s, 0.5))   // on every tick
})
test('an enemy that falls is beaten once and pays once', () => {
  // arena.drop(fox) through a stub behavior, then two seconds of ticks.
  assert.equal(wins, 1)
  assert.equal(fox.hp, 0)
  // Swinging at it in midair neither hits it nor pays again.
})
test('the others go home when the knight falls', () => {
  assert.deepEqual([fox.x, fox.s, fox.charge, fox.wind], [fox.home.x, fox.home.s, null, 0])
})
```

- [ ] **Step 2:** Run `node --test tests/cliffFoes.test.js`. Expect failures on the missing list.
- [ ] **Step 3:** In `story.js` and `zones.js`, read `clearing.foes` for enemies and for `enemies` in the zone.
- [ ] **Step 4:** In `battle.js`:
  - `move` keeps an enemy in an `exposed` clearing at least 0.6 m from every edge. The knight's movement is unchanged.
  - A falling enemy skips its behavior and can't be hit. When `f.fall` runs out, set `f.hp = 0`, throw dust 6 m below the ledge and call `onWin(f)`.
  - When the knight's own fall ends, enemies with a `home` that are still standing return to it with `charge: null`, `wind: 0` and `cd: 0.6`.
- [ ] **Step 5:** In `view.js`, lower `f.root` by `sunk(f)`, hide its shadow while it falls, and drape warnings over `elevation` when `z.clearing?.foes` is set, as roads with a climb do.
- [ ] **Step 6:** Run `node --test tests/cliffFoes.test.js tests/boar-run.test.js tests/old-post.test.js tests/clouds.test.js tests/respawn.test.js`. Expect all to pass.
- [ ] **Step 7:** Commit `Let enemies stand on a cliff and fall from it`.

### Task 3: The Shovehog

**Files:**
- Create: `src/behaviors/shovehog.js`, `src/looks/shovehog.js`
- Modify: `src/behaviors/index.js`, `src/looks/index.js`, `src/tuning.js`, `src/difficulty.js`, `src/audio.js`
- Test: `tests/shovehog.test.js`

**Interfaces:**
- Consumes: `arena.drop(f)`, `f.home`, `z.clearing.brink`.
- Produces: enemy type `shovehog`. In a `foes` list, `extra` may hold `beat: [from, to]`, the stretch of path it guards, and `lane: { x, s }`, a unit vector for a hog that only charges along its track.
- Stats: `{ health: 5, range: 9, damage: 0, windup: 0.95, chargeSpeed: 10, rest: 2.2, knockback: 0.265, speed: 2, keepDistance: 20, steady: true, gold: 5 }`. It never pursues, so `speed` is only for trotting home.

**Behavior, decided:**
- `prepare` charges only if the knight is within `range`, inside `beat`, and every step of the line to them is solid. With a `lane`, they must also be ahead of the hog and within 1.2 m of its line.
- `f.awake` is true while the knight is within `range` and `beat`. Until then the hog dozes, facing the way it was placed.
- The line is fixed when the warning starts. It runs on past the knight to the first `brink`, or 14 m. `f.charge` is `{ x, s, length, remaining, end, rest, hit }`, where `end` is `'open'`, `'rail'` or `'spent'`.
- It waits while another hog is warning or charging, so two never come at once.
- With nobody to charge, it trots home at `speed`.
- **Contact** uses `hazards.chargeRadius`, as the boar does. It misses a knight who is `safe` or higher than 0.8 m. On a hit it shoves for `knockback`, deals `damage` if there is any, sets `hero.safe` to at least 0.7 and stops within 0.84 m, always 0.6 m short of an open edge. It then rests for half of `rest`.
- **Miss:** `'open'` calls `arena.drop(f)`. `'rail'` rests for `rest`, dizzy. `'spent'` rests for half.

- [ ] **Step 1: Write the failing tests** in area 50, on all three difficulties where it matters.

```js
test('sidestep, jump or roll, and it runs off an open edge')      // hog -2,57 · knight 0,57 → hp 5, hog beaten, 1 win
test('a railing stops it and leaves it dizzy')                     // hog -4,33 · knight -6,33 → charge.end 'rail', rest === stats.rest
test('a hit shoves 3.5 m without costing a heart, and one on Hard') // distance within 0.3 of 3.5, hp 5 / 5 / 4
test('the boots shorten the shove by 35%')                         // within 0.3 of 2.275
test('a hit near the lip leaves the hog on the ledge')             // floor(hog.x, hog.s, 0.5)
test('it will not charge across a drop to another bend')           // hog -1,28 · knight 0,40 with range raised to 14 → no charge
test('it minds only its own beat, and a hog on a track only its lane')
test('two hogs never warn or charge together')                     // checked on every tick for 20 s
test('a knight pinned on a railing walks free before the next charge')
```

- [ ] **Step 2:** Run `node --test tests/shovehog.test.js`. Expect an unknown enemy type.
- [ ] **Step 3:** Add the stats, the Hard override and the sounds `snort: [210, 88, 0.17, 0.1, 'sawtooth']` and `grunt: [148, 66, 0.3, 0.12, 'square']`. Implement the behavior as `prepare` and `busy`. Play `snort` with the warning, `grunt` on a fall and `crash` on a railing.
- [ ] **Step 4:** Build the look with `walkingBeast`: a stout body in clay and rose, a broad flat turquoise-edged snout like a shovel, small tusks, and a dark harness with a brass ring. `warning: 'lane'`. Where `end` is `'open'`, the lane runs 1.5 m past the edge. Asleep, its eyes are shut and it breathes slowly. The snout drops during the warning, dizzy stars turn while it rests against a railing, and the legs keep running while `f.fall` is set.
- [ ] **Step 5:** Run `node --test tests/shovehog.test.js tests/behaviors.test.js tests/difficulty.test.js tests/boar.test.js`. Expect all to pass.
- [ ] **Step 6:** Commit `Add the Shovehog, which pushes whatever is on the track`.

### Task 4: Hogback Ledge

**Files:**
- Create: `src/clearings/hogbackLedge/layout.js`, `src/clearings/hogbackLedge/area.js`
- Modify: `src/quarry.js`, `src/clearings/layout.js`, `src/clearings/oldQuarry/layout.js`, `src/game/save.js`
- Test: `tests/hogbackLedge.test.js`, `tests/quarry.test.js`

**Interfaces — produces:** `hogbackLedge` (area 52) with `entrances.ridgeClimb` at `s: 0` and `entrances.slateStair` at `s: 78`, the latter `barred: true`. Both stand 3 m inside on arrival.

**Layout, decided:**

```js
sections = [
  [0, 0, 0, 3], [2, 0, 0, 6], [15, 0, 0.6, 6], [18, 2, 1.6, 2.6], [25, 5, 3.8, 2.6], [28, 5, 4.4, 5.5],
  [37, 5, 5.2, 5.5], [40, 3, 6.2, 2.2], [52, 3, 9.6, 2.2], [55, 0, 10.2, 5], [64, 0, 11.4, 5], [67, 0, 12.2, 3], [78, 0, 14, 3],
]
rails = [[-1, 0, 19], [1, 0, 19], [-1, 28, 37], [1, 28, 31.9], [1, 34.1, 37], [-1, 68, 78], [1, 68, 78]]
cracks = [[20.5, 22.5], [44, 46]]
bays = [[-1, 42], [1, 48.5]]
foes = [
  ['shovehog', 2.5, 13, { beat: [2, 15.5] }],                        // the yard
  ['shovehog', 0.8, 33, { beat: [31.8, 34.2], lane: { x: 1, s: 0 } }], // the hole
  ['shovehog', 3, 51.5, { beat: [46, 52] }],                         // the hog's back
  ['shovehog', -2.6, 60, { beat: [55, 66] }], ['shovehog', 2.6, 62, { beat: [55, 66] }],
]
```

Coins, in this order because saves number them: on the path's center at 6, 10, 18, 25, 30, 36, 41, 48, 58, 65 and 70, then one in each bay.

Title `The ridge trail`. Goal `Climb past the Shovehogs to the slate stairs`, or `Climb down to Quarry Camp` for a knight who came from the top. Hints, first match wins:

| Where | Hint |
| --- | --- |
| Past 72 | `The slate stairs are closed for now` |
| Within 3 of a crack | `Jump the crack while moving toward the far lip.` |
| 27 to 31.8, hog standing | `Something went through that railing in a hurry.` |
| Before 11, yard hog standing | `It scrapes a hoof before it charges. Step aside or jump over it.` |

- [ ] **Step 1: Write the failing tests** in `tests/hogbackLedge.test.js`.

```js
test('camp opens onto the ledge, and a reload wakes the knight at the end they used')
test('no hog notices a knight at either end, and landings are clear')
  // distance from each arrival to each hog > 9, or outside its beat; hogs ≥ 3 from every crack
test('the first shove cannot cause a fall')
  // knight at every half metre of the yard, shoved by the yard hog on each difficulty → hero.fall stays 0
test('the track runs through the hole in the railing')              // brink along the lane is 'open'
test('a starting knight crosses both ways on every difficulty')     // hp 5 at the far end, no fall
test('a fallen hog stays away after a reload, and one in midair is back at its post')
test('every coin can be reached and none hangs over a drop')
```

  The crossing uses a scripted player: walk the path's center, jump each crack from 0.6 m short, and stand still and jump when a charging hog is a quarter of a second away. The descent starts with every hog back in its place.

- [ ] **Step 2:** Update `tests/quarry.test.js`: `hogbackLedge: [52, 'diorama']`, a live `ridgeClimb` from 42 to 52, and `slateSteps` among the stops that don't exist yet.
- [ ] **Step 3:** Run `node --test tests/hogbackLedge.test.js tests/quarry.test.js`. Expect a missing module.
- [ ] **Step 4:** Implement the layout and area. The camera follows Quarry Rim's, looking 4.2 ahead going up and 2.4 back coming down. `routine.floor` refuses a step that `guarded` stops.
- [ ] **Step 5:** Register it. In `quarry.js`, `ridgeClimb` is `['oldQuarry', 'hogbackLedge']`, `slateStair` is `['hogbackLedge', 'slateSteps']` and `ridgeTop` is `['slateSteps', 'brokenRidge']`. Leave `oreSlide` for stage 3, because camp has no end for it yet. Drop `barred` from `ridgeClimb` in camp and place the level on the map at `[5, 3]`.
- [ ] **Step 6:** Add the `hogbackLedge` practice mode to `save.js`, arriving by `ridgeClimb`. Let any quarry practice link take `&difficulty=`.
- [ ] **Step 7:** Run `node --test tests/hogbackLedge.test.js tests/quarry.test.js tests/oldQuarry.test.js tests/paths.test.js tests/save.test.js`. Expect all to pass. If the crossing fails on a fairness rule, move a hog or a beat, not the rule.
- [ ] **Step 8:** Commit `Open Hogback Ledge from Quarry Camp`.

### Task 5: Fold it out of paper and play it

**Files:**
- Create: `src/clearings/hogbackLedge/scenery.js`, `tests/hogbackLedge.mjs`, `docs/hogback-ledge.jpg`
- Modify: `src/clearings/scenery.js`, `scripts/standalone.mjs`, `scripts/publish.mjs`, `README.md`, `docs/quarry-levels.md`
- Test: `tests/hogbackLedge.test.js`

**Interfaces — consumes:** `cliffStone`, `barrier` from `oldQuarry/camp.js`, `rubble`, `sheet` and `torn` from `oldQuarry/stone.js`. **Produces:** `hogbackScenery(parent)`, which returns the usual `(s, dt, x, reduce, hero, p) => {}`.

- [ ] **Step 1: Write the failing test.** Build the scenery in Node, draw it with and without motion, and check that every coordinate is finite and that objects named `track`, `hole`, `tub`, `spoil` and `barrier` exist.
- [ ] **Step 2:** Run `node --test tests/hogbackLedge.test.js`. Expect the missing builder.
- [ ] **Step 3:** Build it: dusty rose cliffs below and paler mauve above, an ore tub in the yard, a short track across the landing that ends at a hole shaped like a Shovehog with its snout and ears, splintered boards around it, a spoil heap far below, timber around both bays, and a striped barrier in front of the slate stairs. Add a first cold note near the top: slate-blue stone and dry grass bent by wind.
- [ ] **Step 4:** Run the test again. Expect it to pass.
- [ ] **Step 5:** Write `dist/HogbackLedge.html` from `standalone.mjs` and add it to `localOnly` in `publish.mjs`, so the practice page stays off the site. Run `npm run build` and `node --test tests/publish.test.js`.
- [ ] **Step 6:** Write `tests/hogbackLedge.mjs` on the pattern of `tests/starPit.mjs`: walk up from camp in a campaign save, bait the hog through the hole, cross to the barrier, reload, and walk back to camp. Check that a practice visit leaves the save alone and that the console has no errors. Take screenshots with `SHOTS`, including the yard and the hole at 390 × 844.
- [ ] **Step 7:** Look at every screenshot. The warning lane and the edge it leads to must both be on screen, on desktop and phone. The snout must read as a shovel and the hole as a hog. Fix what doesn't.
- [ ] **Step 8:** Update the README's Old Quarry paragraph and add a Hogback Ledge section to `docs/quarry-levels.md` with the practice link, how to add a hog, and the tests. Save a screenshot as `docs/hogback-ledge.jpg`.
- [ ] **Step 9:** Run `npm test`, `npm run build`, `node tests/hogbackLedge.mjs`, `node tests/starPit.mjs` and `node tests/oldQuarry.mjs`. Expect all to pass.
- [ ] **Step 10:** Commit `Build Hogback Ledge out of paper and walk it in a browser`.
