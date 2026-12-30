# Building Mosswater Mill in parallel

[District design](superpowers/specs/2026-12-29-mosswater-mill-design.md) · [Level definitions and route keys](../src/mosswater.js) · [Registry tests](../tests/mosswater.test.js)

Start each level branch from the commit that reserves the district. Give each worker one folder below and its own `tests/<key>.test.js`. Each `area.js` exports the level under the key in this table. Keep the ID, key, kind and existing pickup order stable. The registry uses explicit IDs, so merging one level first cannot move another.

| ID | Key | Level | View | State | Owned folder |
| --- | --- | --- | --- | --- | --- |
| 27 | `wheatfields` | Wheatfields | Diorama | Playable | [clearings/wheatfields](../src/clearings/wheatfields/area.js) |
| 33 | `flourRoad` | Flour Cart Road | Road | Playable | [passages/flourRoad](../src/passages/flourRoad/area.js) |
| 28 | `millYard` | Mill Yard | Diorama | Playable | [clearings/millYard](../src/clearings/millYard/area.js) |
| 34 | `willowLane` | Willow Lane | Road | Playable | [passages/willowLane](../src/passages/willowLane/area.js) |
| 35 | `millersPond` | Miller's Pond | Diorama | Playable | [clearings/millersPond](../src/clearings/millersPond/area.js) |
| 18 | `river` | Mosswater River | Side view | Campaign and southern route | [side/levels/river](../src/side/levels/river/area.js) |
| 36 | `underwheel` | The Underwheel | Diorama | Playable | [clearings/underwheel](../src/clearings/underwheel/area.js) |
| 37 | `windmillHill` | Windmill Hill | Diorama | Playable | [clearings/windmillHill](../src/clearings/windmillHill/area.js) |
| 38 | `quarryShelf` | Quarry Shelf | Road | Playable | [passages/quarryShelf](../src/passages/quarryShelf/area.js) |
| 39 | `sackLoft` | Sack Loft | Side view | Playable | [side/levels/sackLoft](../src/side/levels/sackLoft/area.js) |
| 40 | `grindingFloor` | Grinding Floor | Diorama | Playable | [clearings/grindingFloor](../src/clearings/grindingFloor/area.js) |
| 41 | `gearworks` | Gearworks | Side view | Playable | [side/levels/gearworks](../src/side/levels/gearworks/area.js) |

## Level work

- Edit the level's own `area.js` and add local files beside it. Keep the definition usable from Node without a canvas or browser. Put rendering in `scenery.js`. Shared terrain and props in `src/clearings/west/` can be imported by multiple levels.
- **Dioramas** follow Wheatfields. Supply the walkable floor, points, camera focus and any local routine. Export a scenery builder that accepts the parent and returns an update function.
- **Roads** follow Flour Cart Road. Keep the `path` key for enemy and coin saves. Add the length, width, surfaces, encounters and roadside scenery. The first endpoint in the route is the forward direction.
- **Side views** follow Mosswater River. Keep `sideView` stable. Build the platforms, movers and checkpoint in `level.js` and the visuals in `scenery.js`. The campaign river remains at 18 with its existing bell and practice link.
- Use the route keys in `millRoutes` for local entrances. An array with three entries means the middle entry is a playable road. The two outside entries are its endpoints. Keep arrival positions, facing and boundaries in the owning level. Include a safe place to turn back. A route in this plan does not open a live exit.
- Keep `planned: true` during independent development. Test the local module directly. Give any standalone preview a unique name based on the key. Run `node --test tests/mosswater.test.js` alongside the level's own tests.

## Previewing the northern route

Run `npm run dev` and open `/northern-route.html?level=windmillHill`, `quarryShelf` or `sackLoft`. Add `&from=sackLoft` to walk the shelf the other way, or `&difficulty=easy` or `hard`. Sack Loft's moving parts depend on the difficulty. The preview plays the real game without touching your save.

## How the northern route connects

- `hillPasture`, `quarryShelf` and `loftStairs` are live in `clearings/layout.js`. `millPath` reads both ends from `entrances` in the two levels' `area.js`.
- `offRoad` keeps Sack Loft off the campaign road and opens it onto its paths. `side/exits.js` decides when the knight has reached an end. The bell is optional. It stands at the top of the climb in the middle, with a hook on each side.
- The loft has no lantern. With `twoWay` in `level.js`, a fall returns the knight to the last end they reached. `end` is the far end, since the bell isn't there.
- The spur to the Old Quarry is blocked by a rockfall at `shelf.spur`.
- Run `node tests/highCountry.mjs` after a build to walk the joins in a browser.

## How the Grinding Floor connects

- `loadingDock` climbs two steps from the yard's bank to the mill door. `dock` in `millYard/area.js` sets its boards, and `elevation` raises the knight onto them.
- `hoist` links the floor to Sack Loft. Its loft entrance has a `ride`, so `side/exits.js` offers it only while the knight stands on that moving platform and it is down at its `exitBelow`. Coming up, the knight starts on the landing at one of the level's `arrivals`.
- Striking the star stones' spout pays its gold once, under the flag `40stardust`.
- `millChute` is the open trapdoor at `hatch`, down to Gearworks.
- Run `node tests/grindingFloor.mjs` after a build to walk the joins in a browser.

## How Gearworks connects

- `millChute` comes in at the upper left, under the trapdoor. `maintenanceTunnel` leaves at the lower right for a low opening in the Underwheel’s west wall, out of the newts’ reach.
- The machinery is a climb over the shift bell, with a tunnel underneath. The tunnel has a pit to hop under each big gear, and catches falls from everything else.
- Three stone platforms ride the left gear. They stand still until the repair, with the bottom one level with the tunnel. After it they go around with the gear, so crossing the first pit takes timing. `geared` in `level.js` marks them. The landing stops short enough that running off it never reaches the pit, and a `buffer` stops the knight at the left end of the belt and lift.
- Movers marked `powered` in `level.js` wait at `path(0)` until the bell is struck. The lift and pistons then reach the two cabinets of coins. Tests check that no jump gets there sooner at any difficulty.
- The bell and the repair are separate. The counterweights drive only the brass gears, and the big ones wait for the sash around the hub at `gears[1]` to be cut.
- Practice at `/?practice=gearworks`. Run `node tests/gearworks.mjs` after a build to check the doors in a browser.

## How the repair connects

- [millRepair.js](../src/millRepair.js) holds the shared flag `millRepair`, the three places to cut and the payment. The miller pays once, under `millThanks`, when the knight next talks to them in the yard or on the Grinding Floor. Ask `repaired(p)` rather than reading the flag. It imports nothing from the story or zones, so that level files can use it.
- The yard and the Underwheel cut through `sashRoutine` in their `area.js`. A newt in reach takes the swing instead, but popping a bubble doesn’t use it up. The loft uses `sash` in its `level.js`, at the bell’s frame in the middle, so it takes the climb from either end. One swing close to the bell can ring it and cut the sash together.
- Scenery checks the flag every frame, so the wheel starts as the sash falls. The paper boats go, a full cart waits on Flour Cart Road and a shop in Badger Village opens as a bakery.
- The boats in Wheatfields carry twelve letters from the miller, in [letters.js](../src/clearings/wheatfields/letters.js). The knight reads them in a random order, without repeats until all twelve are read.
- Still to come: the towboat, which needs the Reedlands, and guards returning to work.
- Run `node tests/millRepair.mjs` after a build to cut the sash from each place in a browser.

## Integration

The southern route uses the existing river at 18. Entering by `spillway` or `paddleLanding` keeps the knight in the mill district. The two approaches share coin IDs and the lantern, with separate `spillwayPlank` and campaign `18bell` flags. Walking across the spillway preserves supplies and campaign locks. The lower grate is one of the three places to cut the sash. After building, run `node tests/waterways.mjs` to check the southern loop in Chrome.

One integration pass handles shared paths, map positions, scenery registration, side-view registration, campaign changes and shared quest flags. Connect an entrance only when the destination and return path both work. Remove the planned flag when the route can ship. The registry already reserves all twelve numbers. Do not append a second copy of a level to `zones`.

Mosswater Mill at 2 is still the legacy combat road. Old Post stays at 26. Keep the river in the existing campaign until its replacement links are ready. The quarry spur, the Reedlands, the Long Bridge and the post-repair towboat are future connections.

Run `npm test`, `npm run build` and `npm run test:browser`. Check travel in both directions and reload on the road, in each new clearing and with the reward already collected.
