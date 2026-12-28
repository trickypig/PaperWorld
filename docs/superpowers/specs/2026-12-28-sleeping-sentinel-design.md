# The Sleeping Sentinel

A second side-scrolling area, on the main road between The Long Bridge and Sentinel Vale. The knight climbs over the guardian who "laid down his sword and became a bridge". It also turns the Mosswater River prototype into a base for more side-scrolling areas.

## What it should do

- Cross the fingers of a stone gauntlet, ride armor plates that rise and fall with the guardian's breath, then leap on his snores across gaps too wide to jump. Strike a bell to open the way to Sentinel Vale.
- Falling costs a heart, here and by default in every later side-scrolling area. Losing the last heart shows the usual defeat panel and returns the knight to the last lantern. Mosswater River keeps its free falls.
- Saves that are already past the bridge keep their progress. Area IDs don't change.
- Reward no XP, because levels are being removed. No enemies: side-view combat comes later.

## Approaches

- **Chosen: share one engine.** Each area supplies its layout, moving platforms, wind, words and scenery.
- Copy the river's code. Leaves the river alone, but every fix is needed twice.
- Add combat as well. More variety, but enemies only work on the roads today.

## Structure

- `src/side/run.js`: movement, platforms, wind, coins, checkpoints and falls. No drawing, so it runs in tests.
- `src/side/area.js`: connects a run to the save, sounds and defeat panel.
- `src/side/view.js`: camera, knight, lanterns, coins and bell.
- `src/side/levels/`: one folder per area with `level.js` (plain data) and `scenery.js`. `index.js` lists them and documents the fields.
- `zones.js` names the level with `sideView`. Menus, directions, practice links and offline launchers use the level's own words.

## Build order

1. Move the river onto the shared structure. Its existing crossing tests must still pass with the same timings.
2. Add falls that cost hearts, wind, and several lanterns to the engine, each with tests.
3. Add the level with a test that crosses it, and one that shows the snore gaps can't be crossed without a snore.
4. Add scenery, then check it in the browser at desktop and phone sizes.
5. Update the browser playthrough, README and offline launchers.
