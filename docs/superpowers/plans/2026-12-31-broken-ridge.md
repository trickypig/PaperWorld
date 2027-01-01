# The Broken Ridge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Open the ridge above Slate Steps, where side-on Shovehogs, Slate Crabs and boulders meet, and bring the knight home down the ore slide.

**Architecture:** The Shovehog joins the Slate Crab in `side/foes` as a second small module. The run gives creatures three new powers: find what ends a ledge, hurt another creature, and go over an edge. The level is data in `level.js`. The ore slide is a powered platform with a `ride` exit, like the Sack Loft hoist.

**Tech Stack:** Three.js 0.180, Vite 7, node:test, Playwright 1.63.

**Spec:** [The Ridge Trail](../specs/2026-12-30-quarry-ridge-design.md), stage 3.

## Global Constraints

- IDs are permanent. The Broken Ridge is 47 with key `brokenRidge`. New route `oreSlide`. `frostPass` stays barred.
- Levels without a Shovehog play exactly as now. The tests of the other side-on levels don't change, except where Slate Steps opens onto the ridge.
- Shovehog: health 5/7/8, warning 0.95/0.81/0.67 s, charge 10/11.5/13 m/s, dizzy 1.1/0.9/0.7 s, crash 2 health, shove 3.5 m, notices at 9 m, gold 5. Shoves cost no hearts on Easy and Normal, one on Hard.
- 0.7 s of grace after every shove. Foreman's Boots shorten it by 35%.
- Gaps on the way are 2 to 3.9 m and rises at most 1.6 m.
- The first Shovehog's first shove can't cost a heart. Nobody notices a knight at either end or at a lantern, and no boulder rolls there. Landings have 3 m clear of a waiting creature.
- Warnings read from a pose and a sound with reduced motion on.
- Movement and foes import in Node without a canvas.
- The chest holds the usual 14 gold and a tonic. Nothing here needs a relic.
- The map comes from `positions` (`[3, 3]`) and the atlas.

## Review Focus

1. **The knight is pinned between a hog and a wall.** They can always move or jump before the next charge, and never end up inside the rock. (Task 1)
2. **A hog is hit, flattened or sent over the edge in the middle of a charge, with a crab in front of it.** Each pays once, and a reload agrees. (Tasks 1 and 3)
3. **The tub is away when the knight reaches its gap, or leaves while they stand on its lip.** The gap can be jumped both ways, and the ride never drops a knight who stands still. (Task 2)
4. **The knight arrives from camp before the chest is opened, or opens it and reloads.** The chest pays once, whichever end they came by. (Task 3)
5. **The camp end before the brake is released.** No prompt, no way in, and the miner says why. Map travel can't skip it. (Task 3)

---

### Task 1: The Shovehog, side-on

**Files:**
- Create: `src/side/foes/shovehog.js`
- Modify: `src/side/run.js`, `src/side/foes/index.js`, `src/tuning.js`, `src/side/hazards.js`, `src/looks/shovehog.js`, `tests/sideMoves.js`
- Test: `tests/sideShovehog.test.js`, `tests/behaviors.test.js`

**Interfaces — produces:**
- `tuning.enemies.shovehog` gains `shove: 3.5` (metres, side-on) and `turnTime: 0.35`.
- `arena` gains `foes`, `limit(f, way)` → `{ x, open }` (where its ledge or a rock face ends its run), `wound(f, hearts)` and `drop(f, way)`. `arena.shove` returns whether it landed.
- Creature modules may add `rushes(f)` (it runs through instead of blocking the way) and `struck(f)`.
- Creature state adds `charge: { way, rest, dizzy }`, `fall` (seconds left, drawn until 0), `z` (toward the viewer) and `carried`.
- A `solid` ledge inside another one is a stop block: a hog runs into it, and the knight can stand on it.

- [ ] **Step 1: Write the failing tests.**

```js
test('it dozes until a knight is on its own ledge, within 9 m')
test('it snorts, lowers its snout and charges the way it was facing')  // 0.95, 0.81, 0.67 s; 10, 11.5, 13 m/s
test('a charge shoves the knight 3.5 m, and stops short of the edge itself') // no heart on Easy or Normal, one on Hard; boots 35% less
test('a jump or a roll beats the charge on every difficulty')
test('a miss takes it over an open edge, which counts as one victory')
test('a stop block or a rock face costs it 2 health and leaves it dizzy for 1.1, 0.9 and 0.7 s, then it turns and charges again')
test('it pushes a Slate Crab ahead of it and over the edge, and each counts once')
test('a crab between it and a wall is hurt too')
test('two that meet are both hurt and dizzy')
test('a boulder flattens it, waiting, charging or dizzy')
test('a starting knight can beat one with a sword at a stop block')
test('a hog that hits the knight never goes over after them, from any spot on the ledge')
test('a knight against a wall can always get away, and is never left inside the rock')
test('landing on its back bounces the knight clear and hurts nobody')
test('after a fall a standing hog goes home, and a beaten one stays beaten')
test('it never walks off its ledge, however the knight tempts it')
```

- [ ] **Step 2:** Run `node --test tests/sideShovehog.test.js`. Expect a missing behavior.
- [ ] **Step 3:** Implement the module and the run's new powers. A hog that leaves its ledge runs on for a moment, drops, bounces off whatever shelf is below toward the viewer, and is gone. In `hazardView`, draw `fall` and `z`, and lay its lane along the ledge. The look flattens. `match()` in `sideMoves.js` copies a creature's `charge` instead of sharing it.
- [ ] **Step 4:** Run `node --test tests/sideShovehog.test.js tests/slateCrab.test.js tests/sideBoulders.test.js tests/slateSteps.test.js tests/behaviors.test.js tests/shovehog.test.js tests/difficulty.test.js`. Expect all to pass.
- [ ] **Step 5:** Commit `Teach the Shovehog to charge in side-on levels`.

### Task 2: The Broken Ridge

**Files:**
- Create: `src/side/levels/brokenRidge/level.js`
- Modify: `src/side/levels/brokenRidge/area.js`, `src/side/levels/index.js`, `tests/sideMoves.js`
- Test: `tests/brokenRidge.test.js`

**Interfaces — produces:** `ridge` (the level), `end = 124`, `landing = 119.6` (where the slide from camp sets the knight down), `chest: { x, y }` on the level.

**Layout, decided.** Each ledge is `part: from–to, height`:

| Part | Across | Height | |
| --- | --- | --- | --- |
| `landing` | −5 to 7 | 0 | start |
| `catch` | 7 to 10 | −1.4 | floor of the first pit, catches the first shove |
| `track` | 10 to 24 | 0.6 | first hog, at 18 |
| `sump` | 24 to 26.6 | −0.8 | floor of the second pit, coins |
| `siding` | 26.6 to 40 | 1.2 | second hog, at 34 |
| `block` | 26.6 to 27.2 | 2 | striped stop block |
| `halt` | 40 to 46 | 2.6 | lantern |
| `long` | 49.2 to 67.2 | 3.6 | crab at 57.2, third hog at 61.7 |
| `first` | 70.2 to 76.6 | 4.8 | |
| `second` | 79.6 to 86 | 6 | |
| `top` | 89 to 101 | 7.2 | fourth hog, at 93.3, under the high bounce |
| `perch` | 101 to 107 | 8.8 | lantern |
| `crown` | 107 to 115 | 8.8 | the view |
| tub | 115 to 118 | 8.8 | powered, ride down |
| `spit` | 118 to 129 | 8.8 | brake at 121.4, chest at 123.9, rockfall from 126 |

Boulders: `[103, 7.2], [96.6, 7.2, 0], [90, 7.2, 2.6], [84.6, 6, 1.7], [80.6, 6, 0], [74.8, 4.8, 1.7], [70.2, 4.8, 0], [68.2, -3, 'drop']`, at the speeds and spacing of Slate Steps. They never stop.

The tub waits at the top as a bridge until the brake is released. Then it waits 2.2 s, runs down a curve to `[122.5, 0.6]` in 3.6 s, waits 1.8 s and winches up in 5.5 s. `exitBelow` is 2.2.

Title `The frost line`. Goal `Cross the ridge and free the ore slide`. Prompt `Release the brake`. Message `The ore tub rolls away down the slide`. Signs: the first hog, what a hog does to a crab, the brake, and the rockfall: `Cracked right through · A proper hammer would do it`.

- [ ] **Step 1: Write the failing tests.**

```js
test('a careful starting knight crosses both ways on every difficulty, past every hog, crab and boulder')
test('gaps are 2 to 3.9 m and rises at most 1.6 m')
test('the first hog can never cost a heart on Easy or Normal, from anywhere on its ledge, with its first shove')
test('the second hog cannot push anyone off its ledge')
test('nobody notices, and no boulder touches, a knight at either end or at a lantern')
test('landings have 3 m clear of a waiting hog or crab')
test('draw the third hog and it clears the crab away')
test('a hog at home is safe under the bounce, and one that runs into the wall can be flattened')
test('the tub is a bridge until the brake is released, and then runs down and back')
test('the tub carries a knight who stands still down and up again, and its gap can be jumped while it is away')
test('every coin can be reached, and a reload never offers one twice')
test('difficulty changes only the boulders')
test('the signs explain the hog, the crab, the brake and the rockfall')
```

- [ ] **Step 2:** Run `node --test tests/brokenRidge.test.js`. Expect a missing module.
- [ ] **Step 3:** Implement the level and area (still unreachable until Task 3). If a fairness rule fails, move a ledge, creature or scuff, not the rule.
- [ ] **Step 4:** Run `node --test tests/brokenRidge.test.js tests/slateSteps.test.js`. Expect all to pass.
- [ ] **Step 5:** Commit `Lay out the Broken Ridge`.

### Task 3: The way there, the chest and the slide home

**Files:**
- Modify: `src/quarry.js`, `src/clearings/layout.js`, `src/story.js` (`pathOpen`), `src/side/levels/slateSteps/{area,level}.js`, `src/side/area.js`, `src/side/run.js`, `src/side/view.js`, `src/game/{quest,interactions,menus}.js`, `src/side/levels/sackLoft/area.js`, `src/clearings/oldQuarry/{layout,camp}.js`
- Test: `tests/brokenRidge.test.js`, `tests/quarry.test.js`, `tests/oldQuarry.test.js`, `tests/slateSteps.test.js`, `tests/paths.test.js`

**Interfaces:**
- Consumes: `landing`, `end`, `chest` and the area from Task 2.
- Produces: `pathOpen(p, 'oreSlide')` is `!!p.flags['47bell']`. A side-on level with a `chest` gives `world.items` its height, `battle.near(o)` and `world.spark(x, s)`. An area with a ride names it in `rideName`.

- [ ] **Step 1: Write the failing tests.**

```js
test('Slate Steps opens onto the ridge and back, keeping hearts and tonics')
test('the slide is shut at both ends until the brake is released, and then works both ways')
test('the slide from camp sets the knight down beside the tub, facing back along the ridge')
test('the chest pays once, on either visit, and only from its own ledge')
test('the brake, the chest, beaten creatures and the lantern survive a reload')
test('it is on the Old Quarry sheet, with its routes drawn once walked')
```

  In `quarry.test.js`: nothing is `planned` any more, `ridgeTop` and `oreSlide` are live, `frostPass` isn't. In `oldQuarry.test.js`: an arrival may set its own distance, and the chute's foot is in reach. `paths.test.js` has 37 paths.
- [ ] **Step 2:** Run those five files. Expect failures for the missing routes.
- [ ] **Step 3:** Implement. In camp the exit is at the foot of the old chute, `(-14.4, 13.7)` facing north, with an arrival 1.2 m inside. The fallen boulder rolls west to make room. A striped bar hangs across the chute until the brake is released, and then the tub stands there. The miner: “And don’t wait on the ore slide. Somebody left the tub up on the ridge with its brake on.” Afterward: “The slide’s running! I can hear it from my bunk.”
- [ ] **Step 4:** Run the five files and `node --test tests/sackLoft.test.js tests/atlas.test.js tests/save.test.js tests/zones.test.js tests/hogbackLedge.test.js`. Expect all to pass.
- [ ] **Step 5:** Commit `Open the Broken Ridge, and the ore slide back to camp`.

### Task 4: Fold it out of paper and play it

**Files:**
- Create: `src/side/levels/brokenRidge/{scenery,heights}.js`, `tests/brokenRidge.mjs`, `docs/broken-ridge.jpg`
- Modify: `src/side/levels/scenery.js`, `src/side/levels/slateSteps/rock.js` (share the slate, with snow), `scripts/standalone.mjs`, `scripts/publish.mjs`, `README.md`, `docs/quarry-levels.md`
- Test: `tests/brokenRidge.test.js`, `tests/oldQuarry.test.js`

- [ ] **Step 1: Write the failing tests.** Build and draw the level in Node with and without motion through a charge, a hit, a fall with a crab, a crash, a flattening, the brake, a ride and the chest. Every coordinate is finite, and objects named `block`, `chute`, `tub`, `slide`, `brake`, `rockfall`, `camp`, `peak` and `chest` exist.
- [ ] **Step 2:** Run them. Expect the missing scenery.
- [ ] **Step 3:** Build it. Ore-tub rails run along `track` and `siding`, so the hogs have a track to keep clear. Slate darkens and gathers snow with height. From the crown the camera pulls back: Quarry Camp's tents, dial and lamps and the pit's rings lie small and warm down on the left, and one white peak stands on the right. The rockfall is a boulder the height of a house, split by cracks with cold blue light behind them. The slide bends away under the spit.
- [ ] **Step 4:** Add `BrokenRidge.html` to `standalone.mjs` and to `localOnly` in `publish.mjs`. Run `npm run build` and the tests. Expect all to pass.
- [ ] **Step 5:** Write `tests/brokenRidge.mjs` on the pattern of `tests/slateSteps.mjs`: up from Slate Steps in a campaign save, bait the first hog off its edge, crash the second and strike it, send the third through the crab, climb the stair, release the brake, open the chest, reload, ride down to camp, ride back up, and walk to Slate Steps. Also be shoved by the first hog and land on the catch shelf. Check practice leaves the save alone and the console is clean. Take screenshots with `SHOTS`, each scene also at 390 × 844.
- [ ] **Step 6:** Look at every screenshot. A charge must read a full warning ahead, the stop block must read as solid, the crab must visibly ride the hog's snout, and the slide must read as a way down. Fix what doesn't.
- [ ] **Step 7:** Update the README and `docs/quarry-levels.md`. Save a screenshot as `docs/broken-ridge.jpg`.
- [ ] **Step 8:** Run every unit test, `npm run build`, and the browser scripts `brokenRidge`, `slateSteps`, `hogbackLedge`, `oldQuarry`, `highCrane`, `gearworks`, `grindingFloor` and `atlas`. Expect all to pass.
- [ ] **Step 9:** Commit `Build the Broken Ridge out of paper and ride home from it in a browser`.
