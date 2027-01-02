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
| 50 | `quarryRim` | Quarry Rim | diorama | [clearings/starPit](../src/clearings/starPit/approaches.js) |
| 51 | `shadedCut` | Shaded Cut | diorama | [clearings/starPit](../src/clearings/starPit/approaches.js) |
| 52 | `hogbackLedge` | Hogback Ledge | diorama | [clearings/hogbackLedge](../src/clearings/hogbackLedge/area.js) |
| 53 | `slateSteps` | Slate Steps | side | [side/levels/slateSteps](../src/side/levels/slateSteps/area.js) |
| 54 | `foxShrine` | Fox Shrine | diorama | [clearings/foxShrine](../src/clearings/foxShrine/area.js) |
| 55 | `shrineTrail` | Shrine Trail | road | [passages/shrine](../src/passages/shrine/area.js) |
| 56 | `fireflyPath` | Firefly Path | road | [passages/shrine](../src/passages/shrine/area.js) |

Hogback Ledge, Slate Steps and The Broken Ridge make up [the Ridge Trail](superpowers/specs/2026-12-30-quarry-ridge-design.md).

## Playable approaches

Market Climb (48) leaves Badger Village through the north market lane. Quarry Spur (49) branches off Quarry Shelf at the rails, 46 paces from either end. Both reach Quarry Camp and work in both directions. Their definitions are in [quarryApproaches.js](../src/passages/quarryApproaches.js).

A knight who comes down the spur from camp joins the shelf partway. `joined` in the save remembers that, so a fall or reload there wakes them in camp and not at an end of the shelf they may never have seen. Walking on to either end doesn't count the whole shelf as walked.

## Boundaries

Use the route names in `quarryRoutes` for local entrances. Store coordinates and facing in the destination's folder. Make room to turn around. Keep `area.js` importable in Node without a canvas. Add local layout, scenery and behavior modules beside it.

- **Quarry Camp** keeps the existing `oldQuarry` endpoint. Own the camp ends of `marketClimb`, `quarrySpur`, `boulderRun`, `craneSteps` and `ridgeClimb`, plus the sundial.
- **Boulder Run** runs from camp to the Cutting Floor. Reserve `boulderRun` as its two-way save path. Teach the player that rolling stones clear rubble.
- **Cutting Floor** owns the Foreman, rubble, Bell Hill, work bell and the opening of `pitDescent`. Use `foremanResting` for the persistent outcome. Test the full encounter locally with no special items.
- **High Crane** connects `craneSteps` to `shrineTrail`, the road east to Fox Shrine. The Hanging Office is on this level as an optional branch for the Golden Thread.
- **Star Pit** connects `pitDescent` to `grottoMouth` via `lowerCut` and `deepShaft`. Reuse Glowcap Grotto at 12. Leave the current Crystal Caves unlock rules intact.
- **Broken Ridge** connects `ridgeTop` to `oreSlide`, and owns the hammer barrier before `frostPass`. Leave the alternative woodland route independent of this shortcut.

## Quarry Camp

Playable, and on the map north of Badger Village. To visit without touching a save, open `/?practice=oldQuarry` on the dev server or **dist/QuarryCamp.html** after building.

- `exits` in `layout.js` holds the five ends and `trails` continues them past the edge. The pit lies north-east, so Boulder Run leaves to the north where the camera can look down it.
- `barred` puts a striped barrier across a trail whose next level isn't ready. Drop it when adding the path to `clearings/layout.js`. Boulder Run is open and the miner explains its signals.
- `outlook` turns the camera west at the edge above Mill Yard and lowers it at the brink of the pit. Bell Hill, the chute and the Star Pit are in view from there.
- The mill below shows whether the sash has been cut.
- After a build, run `node tests/oldQuarry.mjs` to try the shortcut and `node tests/quarryRoads.mjs` to walk the roads around camp in a browser.

## Boulder Run

Follow the rails north from camp and interact at the striped gate. Wait for green, then jump the broken rails with Space. At the lower landing, enter the Cutting Floor. Return south for the uphill crossing. Reloading on either leg returns to the gate where the knight entered the road.

Both ends of the road draw the real levels. [foot.js](../src/passages/boulderRun/foot.js) places the Cutting Floor's yard and Foreman below the lower gate, at work or resting as the save has him. Changes to the yard show up there too. `track` in `oldQuarry/stone.js` lays the rails for both levels.

The campaign and [standalone preview](../src/passages/boulderRun/index.html) share the same scenery, camera and hazards. For the standalone preview open `/src/passages/boulderRun/` on the dev server. Run `node --test tests/boulderRun.test.js tests/quarry.test.js` for the crossings and checkpoint rules.

## The Cutting Floor

Open `/?practice=cuttingFloor` or **dist/CuttingFloor.html** to try the fight without touching a save. Choose **Pause → Difficulty** to restart on Easy, Normal or Hard. The practice URL remembers the choice, for example `/?practice=cuttingFloor&difficulty=hard`. In the campaign the new difficulty applies on the next visit.

Step forward to begin. Space jumps the shockwave, K dodges the sweep and the striped lane warns of a delivery. Three impacts clear the stairs. Move sideways after the whistle to dodge the charge. A miss gives 3.5 seconds on Easy, 3 on Normal and 2.5 on Hard to reach the stairs. From the far right, dodge diagonally toward the stairs to save time. Once on the stairs the knight can finish the climb safely. Strike the bell with J or click.

Reloading an unfinished fight starts at the entrance. The first ring saves `foremanResting`, awards gold once and opens the lift at `pitDescent`. Talk to the seated Foreman for the optional boots. Taking them saves `foremanBoots` and shortens knockback by 35%.

Run `node --test tests/cuttingFloor.test.js tests/quarry.test.js` for timing and route checks. After building, `node tests/cuttingFloor.mjs` plays through the encounter in Chrome, checks the reward and reloads the save. Set `SHOTS` to a folder for screenshots.

## The Star Pit

Open **dist/StarPit.html** to play all three levels after building. Practice starts with the Foreman resting and the Heron beaten and leaves your campaign save alone. Each level has its own map stop and checkpoint.

| Level | Practice page | Dev server |
| --- | --- | --- |
| Quarry Rim | StarPit.html | /?practice=starPit |
| Shaded Cut | StarPit2.html | /?practice=starPit&depth=2 |
| The Star Pit | StarPit3.html | /?practice=starPit&depth=3 |

Take the lift to the rim, follow the rails into the bends and look for two short gold seams near the first tunnel. Press E facing a tunnel or return rope to travel. The first crystals, mushrooms and faint lights appear in the Shaded Cut. In the Star Pit, listen for a reply to your footsteps.

Ropes stop the knight. Walking or rolling off an open edge costs a heart and returns you to the last safe footing. In the Shaded Cut, follow the coins through three crumbling bends. Hold forward and press Space just before each broken edge. Jump both cracks on the way back, too.

Look left at the long fenced bend for a hanging brass hook above a chest. The shelf is beyond jumping range. With the Golden Thread, press E near the brass post to pull across, E to open the chest and E again to return. The relic is not awarded in the quarry or in practice.

The main route on the bottom level needs no jumps. To follow the Star Mite, run toward the broken spur on the right and press Space just before the gap. Open the chest with E and jump back.

In the campaign the lift opens when the Foreman rests. The passage between the pit and Glowcap Grotto also requires the Heron’s defeat. The original Crystal Caves map unlock still only requires the Heron.

Run `node --test tests/starPit.test.js tests/quarry.test.js` for traversal and progression. After a build, run `node tests/starPit.mjs` for all three practice pages, a round trip and save checks in Chrome.

## The High Crane

Playable from the timber steps on the eastern side of camp, and on the map north-east of it. To visit without touching a save, open `/?practice=highCrane` on the dev server or **dist/HighCrane.html** after building.

- `ledges`, `moving` and `glide` in `level.js` hold the whole layout. The first slab swings over a shelf that catches a miss. After that each moving part is met alone before a jump combines two.
- Easy, Normal and Hard change the width, speed and reach of the slabs, the size, speed and number of buckets, and how fast the great slab glides.
- The only work bell is on Bell Hill, so the thing to strike here is the crane's brake. `bell.built` leaves drawing it to `scenery.js`. The first release saves `45bell` and the great slab keeps gliding from then on. Nothing else crosses the last gap, and a test checks that no jump or dodge does.
- The crossing works in both directions. The two ends and the two lanterns are checkpoints, and a fall returns the knight to whichever they reached last.
- `vista` pulls the camera back between the mast and the shrine trail, for the Fox Shrine, Crown Hall and the sleeping guardian.

The lever by the trail releases the same brake as the one beside the mast. The shrine is on the Badger Valley map. Both roads work before and after meeting the fox. Run `node tests/foxShrine.mjs` after building to check the full route and practice menu.

When the Golden Thread is ready, let it swing from `anchor` to reach `office`. A test checks that no ordinary jump gets there.

Run `node --test tests/highCrane.test.js tests/quarry.test.js` for the crossings, timing and checkpoints. After a build, `node tests/highCrane.mjs` walks up from camp, releases the brake and falls from the jib in a browser.

## Hogback Ledge

Playable from the northern trail out of camp, and on the map north-west of it. To visit without touching a save, open `/?practice=hogbackLedge` on the dev server or **dist/HogbackLedge.html** after building. Add `&difficulty=hard` or `easy` to change the balance. The other quarry practice links take it too.

- `path` in `layout.js` holds the bends, railings, cracks and bays. The rock, the footing and the hogs all read it. [cliffPath.js](../src/clearings/cliffPath.js) does the geometry and [cliffStone.js](../src/clearings/cliffStone.js) draws it. Quarry Rim and the Shaded Cut use both.
- `foes` places the hogs as `[type, x, s, { beat, lane }]`. `beat` is the stretch of path a hog guards. With a `lane` it charges only along that line. Add new ones at the end, because their order is part of the save IDs.
- Any enemy can be listed in `foes` on a clearing with `exposed` set. It keeps 0.6 m back from every edge, goes home when the knight falls, and is beaten if its behavior calls `drop`.
- `brink(x, s)` says what a charge meets beyond the path: `'rail'` or `'open'`. The ore tub counts as a railing.
- The camera looks as far down the climb as up it, so no hog can warn from off screen in either direction. On a narrow screen it steps back on the landings to keep both edges in view.
- A hog that is struck, or runs into something, turns on the knight for four seconds, even off its beat or its track.
- Running into a railing, the tub or another hog costs a hog `crash` health and leaves it dizzy for `rest` seconds. Both hogs pay in a collision. Hogs that share a beat charge together, the second about 0.4 seconds after the first.

Run `node --test tests/hogbackLedge.test.js tests/shovehog.test.js tests/cliffFoes.test.js tests/cliffPath.test.js` for fairness, crossings both ways on every difficulty, and saves. After a build, `node tests/hogbackLedge.mjs` climbs from camp, baits the hog through its hole and walks back down in a browser.

## Slate Steps

Playable from the slate stairs at the top of Hogback Ledge, and on the map north of it. To visit without touching a save, open `/?practice=slateSteps` on the dev server or **dist/SlateSteps.html** after building. Add `&difficulty=hard` or `easy` to change the balance. The other side-on practice links take it too.

- **Boulders.** `stream` in [boulders.js](../src/side/boulders.js) turns a course of `[x, y, hop]` points into evenly spaced boulders. A hop of 0 rolls, a number is how high it bounces on the way to that point, and `'drop'` falls. The scuffs, pebbles, rumble and thuds all follow from the course. Put its start inside rock and its end down a pit.
- **Foes.** List them in a level's `foes` as `{ type, x }`, and copy them into `foes` in `area.js` so that the save can remember who is beaten. Add new ones at the end, because their order is part of the save IDs. Each type needs a behavior in [side/foes](../src/side/foes/index.js), numbers in `tuning.js` and a look in `looks/`.
- Boulder speed, spacing and damage are in `settings` in `level.js`, because the scuffs must stay where they are on every difficulty. The crab's numbers are in `tuning.js`.
- A ledge with `solid` has rock under it that nobody can walk or jump into from the side. Use it wherever the way goes up without a gap.
- The first crab stands over the roof of the chute, so its first shove can't cost a heart on Easy or Normal. The second waits between two scuffs, and a boulder flattens it if it is drawn onto either one.
- The Star Mite between the first two steps shows that the low shelf there is safe. Boulders pass over all of it, and it holds three coins. The shelf reaches the far wall, because a knight who runs off the edge comes down 2.2 m out.
- The thing to strike is the wedge, which saves `53bell`. `settled` is how long the last boulder takes to jam in the gap. A test checks that no jump or dodge gets across before that.

The wedge can only be reached from below. That is safe, because the brake that opens the ore slide is past the only other way onto the ridge, so nobody arrives from above before filling the gap.

Run `node --test tests/slateSteps.test.js tests/sideBoulders.test.js tests/slateCrab.test.js` for fairness, crossings both ways on every difficulty, and saves. After a build, `node tests/slateSteps.mjs` climbs from Hogback Ledge, strikes the crab and the wedge, and walks back down in a browser.

## The Broken Ridge

Playable from the top of Slate Steps and, once the brake is released, from the ore slide at Quarry Camp. To visit without touching a save, open `/?practice=brokenRidge` on the dev server or **dist/BrokenRidge.html** after building. Add `&difficulty=hard` or `easy` to change the balance.

- **Shovehogs, side-on.** The behavior is in [side/foes/shovehog.js](../src/side/foes/shovehog.js). `arena.limit` finds what ends a charge: the edge of its ledge, a `solid` ledge beside it, or something standing on it. It runs over an open edge and is beaten. A wall, a block or another hog costs it `crash` health and leaves it dizzy for `rest` seconds.
- A creature with `rushes(f)` carries off whatever it meets, the knight or a crab. A crab that goes over the edge in front of a hog is beaten too.
- The first hog's track has floors under the pits on both sides, so its first shove can't cost a heart on Easy or Normal. The second's ledge is closed at both ends. Keep both so.
- The high bounce on the top step comes down by the fourth hog. Draw it there and a boulder flattens it.
- **The ore slide.** The tub is a `powered` mover with `part: 'tub'`. The `oreSlide` entrance names it in `ride`, and a knight can leave from it once it is below `exitBelow`. The thing to strike is the brake, which saves `47bell` and opens the slide at both ends.
- **The chest.** `chest` in `level.js` is where it stands, and a `chest` point in `area.js` saves `47chest`. Any side-on level can have one.
- `vista` pulls the camera back over the crown. [heights.js](../src/side/levels/brokenRidge/heights.js) builds what it shows.
- The rockfall waits for the forge hammer. To open it, drop `barred` from `frostPass` in `area.js`, add its path to `clearings/layout.js`, let the hammer break `rockfall` in `scenery.js`, and move `end` and the last two `signs`.

Run `node --test tests/brokenRidge.test.js tests/sideShovehog.test.js` for fairness, crossings both ways on every difficulty, and saves. After a build, `node tests/brokenRidge.mjs` crosses from Slate Steps, rides down to camp and back, and walks back down in a browser. [sidePage.js](../tests/sidePage.js) holds what the side-on browser scripts share.

## Integration

Run `node --test tests/quarry.test.js tests/<key>.test.js` with your level key. Use a unique preview name if needed. Follow [Mosswater's examples](mosswater-levels.md) for each view.

One integration pass owns the shared files, map positions, live paths, side and scenery registration, shared items and flags. Keep the Windmill Hill and Sack Loft exits available when returning from the spur. The [Frostpeak overlook](snowbell-levels.md) is open from Fox Shrine. The Broken Ridge shortcut is still reserved. Coordinate the cave entrance with campaign progression before opening it.

Remove the planned flag only for ready levels. Update route tests to check both ends of newly live paths. Verify both travel directions, checkpoint reloads and the settled Foreman. Run `npm test` and `npm run build`.
