# Western Road Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans for the tasks below.

**Goal** — Walk from Badger Village through Wheatfields and Flour Cart Road into Mill Yard and back.

**Architecture** — Add two clearing layouts and one reversible passage. Use the existing path, combat, map and save systems, with shared paper models for the countryside.

**Tech stack** — Three.js, Vite, node:test and Playwright.

**Spec** — [Mosswater Mill, stage 1](../specs/2026-12-29-mosswater-mill-design.md)

## Global constraints

Preserve saved progress and the old mill campaign. Keep later exits closed. Use existing quiet cues, keyboard and touch interactions.

## Review focus

- Old passage saves restore at the correct origin.
- Turning around at either road end works.
- West travel reveals no campaign stops.
- A player can reach every item without walking on water.
- The map fits narrow screens.

## 1. Route and discovery

- [x] Extend tests/paths.test.js to walk both ways with two hearts and zero tonics. Check reload, map access, facing and reachable items. Check passage saves in tests/passages.test.js.
- [x] Run node --test tests/paths.test.js tests/passages.test.js and expect missing exits.
- [x] Define wheatfields and millYard with floor(x, s) and points in src/clearings/west/layout.js. Register paths and map positions in src/clearings/layout.js and a flourRoad passage in src/passages.js. Update src/zones.js, the village fence, map grid and corner in src/game/menus.js and src/style.css.
- [x] Repeat the tests and expect all paths to pass.

## 2. Scenery and play

- [x] Exercise both scenery builders and the passage from both directions in tests/west.test.js. Check the missing builders fail.
- [x] In src/clearings/west/ build the farm, water, mill and roadside models. Register scenery in src/clearings/scenery.js and src/passageScenery.js. Return the standard update(s, dt, x, reduce) callback.
- [x] Run npm test and npm run build. Check the route, the mill approach and the narrow map in a browser. Document controls and the campaign distinction in README.md.
- [x] Commit the working route on western-road.
