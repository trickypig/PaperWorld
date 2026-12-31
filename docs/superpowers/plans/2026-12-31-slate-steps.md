# Slate Steps Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Open the slate stairs from Hogback Ledge onto Slate Steps, a side-on climb past bouncing boulders and Slate Crabs that shove.

**Architecture:** Boulders are fixed paths over time, like the moving platforms, so their pebbles are the same path read a second early. The side-on run gains two optional lists, `boulders` and `foes`. Each creature's behavior is a small module the run calls, so the Shovehog can join it in stage 3. The level itself is data in `level.js`, as in the High Crane.

**Tech Stack:** Three.js 0.180, Vite 7, node:test, Playwright 1.63.

**Spec:** [The Ridge Trail](../specs/2026-12-30-quarry-ridge-design.md), stage 2.

## Global Constraints

- IDs are permanent. Slate Steps is 53 with key `slateSteps`. `ridgeTop` stays barred until stage 3.
- A level without `foes` or `boulders` plays exactly as now. The tests of the five existing side-on levels don't change.
- Easy values for the crab go in `tuning.js`. Normal and Hard come from the scaling in `difficulty.js`, plus `slateCrab: { damage: 1 }` on Hard.
- Crab: health 3/4/5, warning 0.8/0.68/0.56 s, walk 1.6/1.8/2.1 m/s, turn 0.9/0.72/0.59 s in a field named `turnTime`, shove 2 m, notices at 6 m, gold 5.
- Boulders cost one heart, two on Hard, and knock the knight 2.5 m downhill. Usual safe time after a hit.
- 0.7 s of grace after a shove. Foreman's Boots shorten the crab's shove and a boulder's knock by 35%. The hooks stay as they are.
- Gaps are 2 to 3.9 m and rises at most 1.6 m, except the crest's 9 m gap before the wedge is struck.
- Rumble and pebbles run a full second ahead of each boulder.
- Warnings read from a pose and a sound with reduced motion on.
- Movement, foes and boulders import in Node without a canvas.
- The map comes from `positions` in `clearings/layout.js` and the atlas. Don't add anything to the old map.

## Review Focus

1. **The knight is in the air when a hit lands, or already falling.** One hit counts once, and a fall can't also be a hit. (Tasks 1 and 2)
2. **A boulder reaches the knight during a crab's shove.** The grace covers both, so the two can't stack. (Task 2)
3. **The wedge is struck with boulders still rolling.** Those finish their run, no more come, and a reload finds the steps empty and the stone in the gap. (Tasks 1 and 3)
4. **The knight stands where the last boulder rolls off.** It passes behind them and does no harm. (Task 3)
5. **A narrow phone screen on the way down.** Boulders come from behind with about 3 m in view, so pebbles and sound must carry the warning. (Tasks 1 and 4)

---

### Task 1: Boulders in the side-on run

**Files:**
- Create: `src/side/boulders.js`
- Modify: `src/side/run.js`, `src/side/levels/index.js` (field comments), `src/audio.js`
- Test: `tests/sideBoulders.test.js`

**Interfaces — produces:**
- `course(points, speed)` returns `{ time, scuffs, at(t) }`. Points are `[x, y, hop]`: the ground under the boulder, and how high it bounces on the way there (0 rolls, `'drop'` falls). `at` returns `[x, y]` of its middle, or `null` before 0 and after `time`. Bounce heights don't change with speed, so scuffs are the same on every difficulty.
- `stream(points, { speed, every, damage, loader })` returns the boulders on that course, spaced `every` seconds apart, each `{ radius, damage, loader, path(time) }`.
- `ahead = 1`, the seconds pebbles lead by, and `radius = 0.6`.
- `startRun(level, options)` gains `hurt(amount)` and `boots`. The run returns `boulders`, each with `x`, `y`, `out`, and `pebbles` (`[x, y]` or `null`). `player.safe` counts down.
- A `loader` boulder that isn't out when the bell is struck never comes out again. `level.settled` is how many seconds the bell's machinery needs. A crossing already won starts from there.

- [ ] **Step 1: Write the failing tests.**

```js
test('a boulder follows the same course every time, and bounces as high at any speed')
test('pebbles pass every spot a full second before the boulder')
test('a rolling boulder costs its damage once, knocks the knight 2.5 m downhill and leaves them safe') // 2.3–2.7 m, safe > 1
test('boots shorten the knock by 35%')
test('a knight can jump a rolling boulder, stand under a bounce, or roll through')
test('a rumble sounds a second before a boulder reaches a waiting knight, at any spot on the course')
test('nothing hits a knight who is falling, or has just climbed back')
test('striking the bell empties the loader: boulders that are out finish, and none come after')
test('a crossing already won starts with the machinery settled and the loader empty')
test('a level without boulders or foes steps exactly as before') // same positions over a scripted 20 s as a copy with empty lists
```

- [ ] **Step 2:** Run `node --test tests/sideBoulders.test.js`. Expect a missing module.
- [ ] **Step 3:** Implement `boulders.js`. In `run.js`, turn the hook's shove into `push(way, distance, time, hop)` and use it for the hook, a boulder's knock and later a crab. Sounds: `rumble` when the pebbles reach the knight, `thud` on each bounce near them. Add `thud: [96, 31, 0.26, 0.19 * freq, 'triangle']`.
- [ ] **Step 4:** Run `node --test tests/sideBoulders.test.js tests/river.test.js tests/sentinel.test.js tests/sackLoft.test.js tests/gearworks.test.js tests/highCrane.test.js tests/audio.test.js`. Expect all to pass.
- [ ] **Step 5:** Commit `Let boulders bounce down side-on levels`.

### Task 2: The Slate Crab

**Files:**
- Create: `src/side/foes/index.js`, `src/side/foes/slateCrab.js`
- Modify: `src/side/run.js`, `src/tuning.js`, `src/difficulty.js`, `src/story.js`, `src/audio.js`
- Test: `tests/slateCrab.test.js`, `tests/behaviors.test.js`

**Interfaces:**
- Consumes: `push`, `player.safe`, `hurt` and `boots` from Task 1.
- Produces:
  - `level.foes`: `{ type, x }` from left to right. Each belongs to the highest ledge under its x.
  - `foes(i)` in `story.js` also reads `zones[i].foes` on a side-on area, as `[type, 0, x]`, with IDs `53-0`, `53-1`.
  - `enlist(p)` in `side/foes/index.js` returns those as `{ ...f, hp, max, gone }` for the run.
  - `startRun` option `foes` (default: fresh ones from the level) and `victory(f)`. The run returns `foes`, each `{ type, id, x, y, s, facing, hp, max, wind, turn, walked, flash, flat, ledge, home }`.
  - `sideFoes[type]`: `{ width, height, tick(f, dt, arena), struck(f, way), crushed(f) }`.

- [ ] **Step 1: Write the failing tests.**

```js
test('it notices only a knight on its own ledge, within 6 m')
test('it walks up, stops about 2 m away, raises its claws and shoves 2 m') // no heart on Easy or Normal, one on Hard
test('its warning lasts 0.8, 0.68 and 0.56 s, and a jump or a roll beats the shove')
test('0.7 s of grace: neither the crab nor a boulder can hit straight after a shove')
test('the sword clinks off its front and hurts it from behind')
test('it takes 0.9, 0.72 and 0.59 s to turn around')
test('a starting knight beats one from behind on every difficulty') // damage 1
test('it stays on its ledge, however the knight tempts it')
test('its body stops a walk and a dodge, but not a jump over it')
test('landing on it bounces the knight clear and hurts nobody')
test('a boulder flattens it from any side, and it counts as a victory once')
test('after a fall a standing crab goes home, and a beaten one stays beaten')
```

- [ ] **Step 2:** Run `node --test tests/slateCrab.test.js`. Expect a missing module.
- [ ] **Step 3:** Implement the behavior and add its numbers, `turnTime: scaling.cooldown`, and the sound `clack: [640, 380, 0.1, 0.1, 'square']` for the raised claws. In `behaviors.test.js`, the stats and looks must match the behaviors from above plus `sideFoes`.
- [ ] **Step 4:** Run `node --test tests/slateCrab.test.js tests/sideBoulders.test.js tests/difficulty.test.js tests/respawn.test.js tests/highCrane.test.js`. Expect all to pass. `behaviors.test.js` waits for the look in Task 4.
- [ ] **Step 5:** Commit `Add the Slate Crab, which shoves from behind its slates`.

### Task 3: Slate Steps

**Files:**
- Create: `src/side/levels/slateSteps/level.js`, `src/side/levels/slateSteps/area.js`
- Modify: `src/side/levels/index.js`, `src/quarry.js`, `src/clearings/layout.js`, `src/clearings/hogbackLedge/{layout,area}.js`, `src/side/area.js`, `src/game/journey.js`, `src/game/save.js`, `tests/sideMoves.js`
- Test: `tests/slateSteps.test.js`, `tests/quarry.test.js`, `tests/hogbackLedge.test.js`, `tests/save.test.js`, `tests/atlas.test.js`

**Interfaces — produces:** `slateSteps` (area 53), `steps` (the level), `end = 104`.

**Layout, decided.** Each ledge is `part: from–to, height`:

| Part | Across | Height | |
| --- | --- | --- | --- |
| `landing` | −5 to 7 | 0 | start |
| `one` | 10.2 to 20.2 | 1.2 | |
| `nook` | 20.6 to 22.8 | −0.3 | below the second pit, three coins |
| `two` | 23.8 to 35.4 | 2.4 | the chute opens at its right end |
| `hood` | 32 to 35.4 | 4 | timber roof over the chute, catches the first shove |
| `shelf` | 35.4 to 47.4 | 5.2 | first crab, at 41.4 |
| `terrace` | 47.4 to 55 | 5.2 | lantern |
| `middle` | 58.2 to 69.4 | 6.4 | second crab, at 63.9 |
| `three` | 72.8 to 82 | 7.6 | |
| `crest` | 82 to 92 | 9.2 | lantern, loader, wedge at 91 |
| `ridge` | 101 to 110 | 9.2 | end |

Lower course: `[37, 2.4], [24.6, 2.4, 0], [18.4, 1.2, 1.7], [12.9, 1.2, 2.6], [10.2, 1.2, 0], [7.9, -7, 'drop']`. Upper course, from the loader: `[83.6, 7.6], [73.6, 7.6, 0], [67.2, 6.4, 1.7], [60.6, 6.4, 2.6], [58.2, 6.4, 0], [55.9, -2, 'drop']`. Speed 4.4/5/5.8 m/s, one every 5/4.2/3.4 s.

The last boulder is a powered mover 2.6 m wide at the top. It waits in the loader beside the path, rolls right when the wedge is struck, and settles at `[96.5, 8.6]`, 3.2 m from each side.

Title `Loose slate`. Goal `Climb the steps and knock out the wedge`. Prompt `Knock out the wedge`. Message `The last boulder jams in the gap`. Signs: the scuffs on the landing, the crab's front on its shelf, the wedge on the crest, and `The way onto the ridge is closed for now` at the end.

- [ ] **Step 1: Write the failing tests** in `tests/slateSteps.test.js`.

```js
test('a careful starting knight crosses both ways on every difficulty') // hp 5 at the far end, no fall, no hit; up with both crabs, down with both back
test('gaps are 2 to 3.9 m and rises at most 1.6 m, except the crest gap')
test('no jump or dodge crosses the crest gap until the wedge is struck')
test('the wedge drops the last boulder into the gap, with a 3.2 m jump on each side')
test('the last boulder harms nobody as it rolls off')
test('no crab notices, and no boulder touches, a knight at either end or at a lantern') // anywhere on those ledges
test('landings have 3 m clear of a waiting crab')
test('the first shove cannot cause a fall') // from every quarter metre of the shelf, both sides, every difficulty
test('a crab at home is safe under the bounce, and one drawn onto either scuff is flattened')
test('the drop to the nook finds its coins and a way back')
test('every coin can be reached')
test('Hogback opens onto the steps and back, keeping hearts and tonics')
test('the wedge, a beaten crab and the checkpoint survive a reload')
test('it is on the Old Quarry sheet, with its route drawn once walked')
```

  The careful player predicts each boulder with `path(time)`, simulates a jump before making it, and goes only if the way is clear. It jumps over each crab. It lives in `tests/sideMoves.js`.

- [ ] **Step 2:** Update `tests/quarry.test.js` (`slateSteps: [53, 'side']`, a live `slateStair` from 52 to 53), `tests/save.test.js` (`practice=slateSteps&difficulty=hard`) and `tests/hogbackLedge.test.js` (the stairs lead on, no closed hint, home goal only from the top).
- [ ] **Step 3:** Run those four files. Expect failures for the missing level.
- [ ] **Step 4:** Implement the level and area, register both, drop `barred` and its hint from Hogback's `slateStair`, and place 53 at `[5, 1]`. In `side/area.js`, pass `enlist(p)`, `hurt`, `boots` and `victory`, and give the world its foes. The Moon clasp softens a two-heart hit by one. Side practice takes `&difficulty=`.
- [ ] **Step 5:** Run `node --test tests/slateSteps.test.js tests/quarry.test.js tests/hogbackLedge.test.js tests/save.test.js tests/atlas.test.js tests/paths.test.js tests/zones.test.js`. Expect all to pass. If a fairness rule fails, move a ledge, crab or scuff, not the rule.
- [ ] **Step 6:** Commit `Open Slate Steps above Hogback Ledge`.

### Task 4: Fold it out of paper and play it

**Files:**
- Create: `src/looks/slateCrab.js`, `src/side/hazards.js`, `src/side/levels/slateSteps/scenery.js`, `src/side/levels/slateSteps/rock.js`, `tests/slateSteps.mjs`, `docs/slate-steps.jpg`
- Modify: `src/looks/index.js`, `src/side/view.js`, `src/view.js` (export `marker` and `project`), `src/side/levels/scenery.js`, `src/clearings/hogbackLedge/scenery.js`, `src/side/levels/highCrane/*` (share the Star Mite), `scripts/standalone.mjs`, `scripts/publish.mjs`, `README.md`, `docs/quarry-levels.md`
- Test: `tests/slateSteps.test.js`, `tests/behaviors.test.js`

**Interfaces — produces:** `hazardView(stage, run)` in `side/hazards.js`, which draws foes with `makeEnemy`, their health bars, boulders, pebbles, dust and a safety ring, and returns `(dt, t, reduce) => {}`. It does nothing on a level with neither list. `slateScenery(scene, run)` returns `animate(dt, reduce)`.

- [ ] **Step 1: Write the failing tests.** Build and draw the level in Node with and without motion through a whole boulder cycle, a crab's warning, turn, hit and flattening, and the wedge. Every coordinate is finite, and objects named `chute`, `loader`, `wedge`, `last`, `scuffs` and `mite` exist.
- [ ] **Step 2:** Run them. Expect the missing look and scenery.
- [ ] **Step 3:** Build the crab: overlapping blue slates from brow to ground over the front half, a round pink back with nothing on it, claws that rise above the slates in a warning, and stubby legs. It turns through the camera with its claws up. Flattened, it is a paper pancake with stars.
- [ ] **Step 4:** Build the steps: slate-blue torn sheets, white scuffs at each bounce, a timber hood over a dark chute, the same under the crest, a loader with the last boulder set back from the path and a red-tipped wedge in front, walls that lean in to hold the boulder, Hogback's cliffs far below and a first white peak behind.
- [ ] **Step 5:** Add `SlateSteps.html` to `standalone.mjs` and to `localOnly` in `publish.mjs`. Run `npm run build` and the tests again. Expect all to pass.
- [ ] **Step 6:** Write `tests/slateSteps.mjs` on the pattern of `tests/hogbackLedge.mjs`: up from Hogback in a campaign save, past a boulder, over a crab, strike the wedge, cross the gap, reload, and back down to Hogback. Check practice leaves the save alone and the console is clean. Take screenshots with `SHOTS`, each scene also at 390 × 844.
- [ ] **Step 7:** Look at every screenshot. The pebbles must show ahead of each boulder, the crab's bare back must be obvious, and the gap must read as too wide to jump. Fix what doesn't.
- [ ] **Step 8:** Update the README and `docs/quarry-levels.md`: how to add a boulder or a foe to a side-on level, the practice link, and the tests. Save a screenshot as `docs/slate-steps.jpg`.
- [ ] **Step 9:** Run `npm test`, `npm run build`, and the browser scripts `slateSteps`, `hogbackLedge`, `highCrane`, `oldQuarry`, `gearworks` and `atlas`. Expect all to pass.
- [ ] **Step 10:** Commit `Build Slate Steps out of paper and walk it in a browser`.
