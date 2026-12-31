# The Foot of Boulder Run Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Boulder Run's track arrives at the real Cutting Floor instead of stopping over an empty pit.

**Architecture:** One shared `track` lays the rails on Boulder Run and the Cutting Floor. The Cutting Floor's `quarry` learns to leave out everything in front of its entrance. A new `foot.js` places that yard and the Foreman at the end of the road.

**Tech Stack:** three 0.180.0, node:test, Playwright with Chrome.

**Spec:** [2026-12-30-boulder-run-foot-design.md](../specs/2026-12-30-boulder-run-foot-design.md)

## Global Constraints

- Hazards, timing, exits, prompts, saves and the encounter don't change.
- The Cutting Floor's rocks keep their places, so the track must not draw from its random sequence.
- Cutting Floor `s = 0` sits at Boulder Run `s = 67`, 18 m down. Its entrance posts then share the lower gate's posts at 67.5.
- Leave the uncommitted map work alone. Ryan commits.

## Review Focus

- A save with the shift finished: Foreman seated, stairs clear.
- The last chute, bin and refuge are not buried by the new ground.
- The climb back, on tall screens: nothing stands between the camera and the knight.
- No hole between the deck and the floor.

### Task 1: One track design

**Files:** `src/clearings/oldQuarry/stone.js`, `src/passages/boulderRun/scenery.js`, `src/clearings/cuttingFloor/quarry.js`, test `tests/boulderRun.test.js`

**Produces:** `track(m, r, from, to)` in `stone.js`. Straight track along `s`: rails at x = ±0.48, a sleeper every 0.62 starting 0.62 after `from`.

- [x] Test that both levels have a rail top above 0.1 at x = ±0.48 and nothing above 0.1 at x = ±1. It fails for the Cutting Floor.
- [x] Move Boulder Run's loop into `track` and use it on the Cutting Floor with its own `random` seed.
- [x] `node --test tests/boulderRun.test.js tests/cuttingFloor.test.js` passes.

### Task 2: The Cutting Floor below the gate

**Files:** create `src/passages/boulderRun/foot.js`; modify `scenery.js`, `view.js` and `campaign.js` beside it, plus `src/clearings/cuttingFloor/quarry.js` and `shift.js`; test `tests/boulderRun.test.js`; docs `docs/quarry-levels.md`

**Produces:**
- `opening(done)` in `shift.js`, the Foreman's state on arrival, used by `shift` too.
- `quarry(parent, r, ahead = false)` returning `{ hoist, draw }`. With `ahead` it leaves out whatever lies at `s < 0`. The `hoist` is hidden on the climb.
- `foot(parent, flags)` returning `(state, reduce, time) => void`, and `floor = 67`.
- `scenery(parent, flags = {})` and `boulderView(renderer, damage, flags = {})`.

- [x] Test solid ground at -18 from the last refuge to well past the gate, along the whole deck width.
- [x] Test that the last bin is still open and the deck is uncovered from 52 to the gate.
- [x] Test that the Foreman stands at his post at first, and is seated with the stairs clear once `foremanResting` is set.
- [x] Build it until they pass.
- [x] Screenshots going down and up at desktop, tablet and phone sizes. Hide what blocks the view on the climb.
- [x] Compare frame time with the foot shown and hidden.
- [x] Full unit tests, a build, then the Cutting Floor and quarry road browser runs.
