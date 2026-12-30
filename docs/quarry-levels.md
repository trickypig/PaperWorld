# Building Old Quarry in parallel

[Level design](superpowers/specs/2026-12-29-old-quarry-design.md) · [Levels and routes](../src/quarry.js) · [Registry tests](../tests/quarry.test.js)

Start each branch from the reservation commit. Each agent owns one folder below and `tests/<key>.test.js`. All six slots are already registered. Keep the named export, ID, kind, road path and side view keys stable. Leave `planned: true` in place until integration.

| ID | Key | Area | Kind | Owned folder |
| --- | --- | --- | --- | --- |
| 42 | `oldQuarry` | Quarry Camp | diorama | [clearings/oldQuarry](../src/clearings/oldQuarry/area.js) |
| 43 | `boulderRun` | Boulder Run | road | [passages/boulderRun](../src/passages/boulderRun/area.js) |
| 44 | `cuttingFloor` | The Cutting Floor | diorama | [clearings/cuttingFloor](../src/clearings/cuttingFloor/area.js) |
| 45 | `highCrane` | The High Crane | side | [side/levels/highCrane](../src/side/levels/highCrane/area.js) |
| 46 | `starPit` | The Star Pit | diorama | [clearings/starPit](../src/clearings/starPit/area.js) |
| 47 | `brokenRidge` | The Broken Ridge | side | [side/levels/brokenRidge](../src/side/levels/brokenRidge/area.js) |

## Playable approaches

Market Climb (48) leaves Badger Village through the north market lane. Quarry Spur (49) branches off Quarry Shelf at the rails, 46 paces from either end. Both roads stop at striped barriers. Their definitions are in [quarryApproaches.js](../src/passages/quarryApproaches.js).

When camp is ready, replace the closed endpoints in [layout.js](../src/clearings/layout.js) with the camp entrances for each route, remove the barricades and update the goals. Test the spur from both ends of the shelf and from camp.

## Boundaries

Use the route names in `quarryRoutes` for local entrances. Store coordinates and facing in the destination's folder. Make room to turn around. Keep `area.js` importable in Node without a canvas. Add local layout, scenery and behavior modules beside it.

- **Quarry Camp** keeps the existing `oldQuarry` endpoint. Own the camp ends of `marketClimb`, `quarrySpur`, `boulderRun`, `craneSteps` and `ridgeClimb`, plus the sundial.
- **Boulder Run** runs from camp to the Cutting Floor. Reserve `boulderRun` as its two-way save path. Teach the player that rolling stones clear rubble.
- **Cutting Floor** owns the Foreman, rubble, Bell Hill, work bell and the opening of `pitDescent`. Use `foremanResting` for the persistent outcome. Test the full encounter locally with no special items.
- **High Crane** connects `craneSteps` to `shrineTrail`. Keep the Hanging Office on this level as an optional branch.
- **Star Pit** connects `pitDescent` to `grottoMouth`. Reuse Glowcap Grotto at 12. Leave the current Crystal Caves unlock rules intact.
- **Broken Ridge** owns the hammer barrier between `ridgeClimb` and `frostPass`. Leave the alternative woodland route independent of this shortcut.

## Integration

Run `node --test tests/quarry.test.js tests/<key>.test.js` with your level key. Use a unique preview name if needed. Follow [Mosswater's examples](mosswater-levels.md) for each view.

One integration pass owns the shared files, map positions, live paths, side and scenery registration, shared items and flags. Keep the Windmill Hill and Sack Loft exits available when returning from the spur. Fox Shrine and Frostpeak are future endpoints. Coordinate the cave entrance with campaign progression before opening it.

Remove the planned flag only for ready levels. Update route tests to check both ends of newly live paths. Verify both travel directions, checkpoint reloads and the settled Foreman. Run `npm test` and `npm run build`.
