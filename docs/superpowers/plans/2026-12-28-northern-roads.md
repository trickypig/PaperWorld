# Northern Roads Implementation Plan

**Goal:** Connect Lookout Oak and Boar Run with two climbing roads and a direct crossing.

**Architecture:** `passages.js` gives each road a height. `story.js` exposes it by direction of travel, and `view.js` and `battle.js` place everything on it. Both dioramas become clearings 24 and 25. The boar's patrol moves into a routine shared by the game and the preview.

**Spec:** [2026-12-28-northern-roads-design.md](../specs/2026-12-28-northern-roads-design.md)

**Constraints:** Never renumber areas or rename save keys. The Eastern Paths stays exactly as it is. Reduced motion is respected.

## Tasks

- [x] **1. Height.** `rise(area, s)` and `slope(area, s)` in `passages.js`, `ground(i, s, origin)` and `incline(i, s, origin)` in `story.js`. Test: north climbs, south descends, both ends are level, and Eastern Paths is flat.
- [x] **2. Routes.** Paths `hillRoad`, `riverRoad` and `ridge`, clearings 24 and 25, exits at Cider Gate and Birch Bridge, map positions. Test: every connection both ways, on foot, with saves intact.
- [x] **3. Boar.** `boar/routine.js` used by `visit.js` and `battle.js`. Test: gold once, damage to the knight, sword damage, and the boar's return until the stump breaks.
- [x] **4. View.** Height for the camera, monsters, warnings, shots and items. Oak's camera and screen-relative movement. Check in the browser.
- [x] **5. Scenery.** `passageScenery.js` for both roads. Check screenshots in both directions.
- [x] **6. Whole game.** Unit tests, browser test, build and README.

## Review focus

- A charge lane or strike circle on a slope must not sink into the hill.
- Reloading halfway along a road returns to the sign that led there.
- Beating the boar before breaking the stump must not lose the treasure.
- Movement at Lookout Oak follows the screen while the camera turns.
- Old saves with a passage index in `zone` still load.
