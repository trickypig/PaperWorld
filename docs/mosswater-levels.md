# Building Mosswater Mill in parallel

[District design](superpowers/specs/2026-12-29-mosswater-mill-design.md) · [Level definitions and route keys](../src/mosswater.js) · [Registry tests](../tests/mosswater.test.js)

Start each level branch from the commit that reserves the district. Give each worker one folder below and its own `tests/<key>.test.js`. Each `area.js` exports the level under the key in this table. Keep the ID, key, kind and existing pickup order stable. The registry uses explicit IDs, so merging one level first cannot move another.

| ID | Key | Level | View | State | Owned folder |
| --- | --- | --- | --- | --- | --- |
| 27 | `wheatfields` | Wheatfields | Diorama | Playable | [clearings/wheatfields](../src/clearings/wheatfields/area.js) |
| 33 | `flourRoad` | Flour Cart Road | Road | Playable | [passages/flourRoad](../src/passages/flourRoad/area.js) |
| 28 | `millYard` | Mill Yard | Diorama | Playable | [clearings/millYard](../src/clearings/millYard/area.js) |
| 34 | `willowLane` | Willow Lane | Road | Reserved | [passages/willowLane](../src/passages/willowLane/area.js) |
| 35 | `millersPond` | Miller's Pond | Diorama | Reserved | [clearings/millersPond](../src/clearings/millersPond/area.js) |
| 18 | `river` | Mosswater River | Side view | Campaign | [side/levels/river](../src/side/levels/river/area.js) |
| 36 | `underwheel` | The Underwheel | Diorama | Reserved | [clearings/underwheel](../src/clearings/underwheel/area.js) |
| 37 | `windmillHill` | Windmill Hill | Diorama | Built, not connected | [clearings/windmillHill](../src/clearings/windmillHill/area.js) |
| 38 | `quarryShelf` | Quarry Shelf | Road | Built, not connected | [passages/quarryShelf](../src/passages/quarryShelf/area.js) |
| 39 | `sackLoft` | Sack Loft | Side view | Built, not connected | [side/levels/sackLoft](../src/side/levels/sackLoft/area.js) |
| 40 | `grindingFloor` | Grinding Floor | Diorama | Reserved | [clearings/grindingFloor](../src/clearings/grindingFloor/area.js) |
| 41 | `gearworks` | Gearworks | Side view | Reserved | [side/levels/gearworks](../src/side/levels/gearworks/area.js) |

## Level work

- Edit the level's own `area.js` and add local files beside it. Keep the definition usable from Node without a canvas or browser. Put rendering in `scenery.js`. Shared terrain and props in `src/clearings/west/` can be imported by multiple levels.
- **Dioramas** follow Wheatfields. Supply the walkable floor, points, camera focus and any local routine. Export a scenery builder that accepts the parent and returns an update function.
- **Roads** follow Flour Cart Road. Keep the `path` key for enemy and coin saves. Add the length, width, surfaces, encounters and roadside scenery. The first endpoint in the route is the forward direction.
- **Side views** follow Mosswater River. Keep `sideView` stable. Build the platforms, movers and checkpoint in `level.js` and the visuals in `scenery.js`. The campaign river remains at 18 with its existing bell and practice link.
- Use the route keys in `millRoutes` for local entrances. An array with three entries means the middle entry is a playable road. The two outside entries are its endpoints. Keep arrival positions, facing and boundaries in the owning level. Include a safe place to turn back. A route in this plan does not open a live exit.
- Keep `planned: true` during independent development. Test the local module directly. Give any standalone preview a unique name based on the key. Run `node --test tests/mosswater.test.js` alongside the level's own tests.

## Previewing the northern route

Run `npm run dev` and open `/northern-route.html?level=windmillHill`, `quarryShelf` or `sackLoft`. Add `&from=sackLoft` to walk the shelf the other way, or `&difficulty=easy` or `hard`. Sack Loft's moving parts depend on the difficulty. The preview plays the real game without touching your save. The ways out of the hill stay shut until integration.

## Connecting the northern route

- Register `hillScenery` in `clearings/scenery.js`, `shelf` in `roadsides`, and `loft` and `loftScenery` in `side/levels`. `previews/northernRoute.js` does the same at run time.
- Take the hill's ends of `hillPasture` and `quarryShelf` from `exits` in its `layout.js`. Wheatfields still needs a way up.
- Side views have no paths, only a gate to `exit`. The shelf needs a way in at the loft's window and back out of it. The loft's gate leads to the Mill Yard.
- Keep Sack Loft off the main road. `onMainRoad` currently counts every side view that isn't planned.
- The spur to the Old Quarry is blocked by a rockfall at `shelf.spur`. The prize sash is only scenery until the shared repair exists.

## Integration

One integration pass handles shared paths, map positions, scenery registration, side-view registration, campaign changes and shared quest flags. Connect an entrance only when the destination and return path both work. Remove the planned flag when the route can ship. The registry already reserves all twelve numbers. Do not append a second copy of a level to `zones`.

Mosswater Mill at 2 is still the legacy combat road. Old Post stays at 26. Keep the river in the existing campaign until its replacement links are ready. The quarry spur, the Reedlands, the Long Bridge and the post-repair towboat are future connections. Check the shared repair reward from the yard, loft and grate before enabling it.

Run `npm test`, `npm run build` and `npm run test:browser`. Check travel in both directions and reload on the road, in each new clearing and with the reward already collected.
