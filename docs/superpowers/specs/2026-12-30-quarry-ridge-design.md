# The Ridge Trail

30 December 2026 · [Old Quarry and the Last Foreman](2026-12-29-old-quarry-design.md) · [Building Old Quarry in parallel](../../quarry-levels.md)

**Status:** approved by Ryan on 30 December 2026, including the [calls made while writing this up](#calls-made-while-writing-this-up). Numbers are starting points for playtesting.

## Why

Ryan wants more platforming with pits and boulders to avoid, and enemies that try to shove the knight off a cliff. The quarry has each of these somewhere, but never together. Boulder Run has boulders and broken rails with no enemies. The High Crane, Quarry Rim, Shaded Cut and Star Pit have deadly drops with nobody there to push. The Shovehog and Slate Crab were designed on 29 December and never built.

**Goals**

- Three levels that climb north from Quarry Camp, each adding one idea before the last combines them.
- A Shovehog and a Slate Crab that are dangerous because of where the knight is standing.
- Enemies and rolling boulders that later side-on levels can reuse.

**Not in this design:** Frostpeak, the Rock Hammer, new relics, bosses, crumbling floors and new music.

**It has failed if** a player falls and can't say why, if fighting with the sword is always easier than using the cliff, or if a shove can follow another before the knight can move.

## Approaches

1. **Mixed cameras (picked).** Hogback Ledge is seen from above, because sidestepping needs room to move sideways. Slate Steps and Broken Ridge are side-on, where jumps are easiest to judge. It means teaching the side-on engine about enemies and boulders.
2. **All side-on.** Closest to a classic platformer, but the Shovehog could only be jumped and the first level would wait for all the engine work.
3. **All from above.** Least work, since fighting and falling already work there. Jumps are harder to judge, so pits would have to stay simple.

## The route

```text
                                   (Frostpeak, later)
                                          ┆ cracked rockfall
   Slate Steps ─── ridgeTop ─── Broken Ridge
        │                             ╲
    slateStair                      oreSlide (opens from the top)
        │                               ╲
  Hogback Ledge ── ridgeClimb ── Quarry Camp
```

| ID | Key | Level | Kind | Folder |
| --- | --- | --- | --- | --- |
| 52 | `hogbackLedge` | Hogback Ledge | diorama | `src/clearings/hogbackLedge` |
| 53 | `slateSteps` | Slate Steps | side | `src/side/levels/slateSteps` |
| 47 | `brokenRidge` | The Broken Ridge | side | `src/side/levels/brokenRidge` (reserved) |

`ridgeClimb` now leads to Hogback Ledge. `slateStair`, `ridgeTop` and `oreSlide` are new routes. `frostPass` stays reserved and barred. Every path works in both directions, and each level is a stop on the map.

The pit goes down into the dark, so this trail goes up into the cold. Hogback Ledge is dusty rose, Slate Steps turns to slate blue, and the first snow lies on the Broken Ridge.

## The Shovehog

A stout pit hog with a snout like a flat shovel and a miner's harness. It spent its working life pushing ore tubs. Its last order was to keep the track clear, and nobody has told it to stop. Anything on the track gets pushed.

| Stage | What the player sees |
| --- | --- |
| Notice | It looks up and turns to face the knight. |
| Warn | It scrapes a hoof, snorts two puffs of dust and lowers its snout. From above, a lane shows its path. Where nothing will stop it, the lane runs out past the edge. |
| Charge | A straight run. It can't turn. |
| Miss, open edge | Its legs keep running in the air for a moment, then it drops. It counts as a victory and pays its gold. |
| Miss, rail, stop block or another hog | It hits its head, loses 2 health and sits dizzy for about a second. This is the opening for the sword. Then it turns around and charges again. A hog that gets run into is hurt and dizzy too. |
| Hit | It shoves the knight along its path and stops short of the edge itself. |

- Sidestep it, roll through it or jump over it. All three work in both views, except that there's no sidestep in a side-on level.
- **It pushes whatever is in the way.** A charging hog carries a Slate Crab over the edge with it.
- A hog that falls lands in the spoil heap below with a puff of dust and an indignant grunt. It comes back under the usual rule for beaten monsters.
- It never walks off an edge. Only a charge can take it over.
- Two on the same stretch don't take turns. The second starts its warning about 0.4 seconds after the first, so they can be baited into each other.
- Each one guards its own stretch of the path, and never charges across a drop to reach the knight.
- Side-on, both creatures notice only a knight who is on their own ledge.

## The Slate Crab

Overlapping roof slates cover its front like a shield. Behind them it's soft and pink. It walks sideways, which in a side-on level is straight at you.

- **Front.** The sword clinks off and the crab keeps coming.
- **Crowd.** It walks toward the knight, stops about two metres away, raises both claws and shoves.
- **Behind.** Jump over it and strike before it turns around. Turning is slow, and it lifts its claws to do it.
- **Edges.** It stays on its own ledge and stops at the lip.
- **Rock beats slate.** A boulder flattens it from any side.

Side-on, landing on either creature bounces the knight clear with a short hop and hurts nobody. That settles what happens when a jump falls short.

## Starting numbers

Easy values belong in `tuning.js`. Normal and Hard come from the existing scaling in `difficulty.js`.

| | Shovehog | Slate Crab |
| --- | --- | --- |
| Health on Easy / Normal / Hard | 5 / 7 / 8 | 3 / 4 / 5 |
| Warning (seconds) | 0.95 / 0.81 / 0.67 | 0.8 / 0.68 / 0.56 |
| Speed (m/s) | charge 10 / 11.5 / 13 | walk 1.6 / 1.8 / 2.1 |
| Opening (seconds) | dizzy 1.1 / 0.9 / 0.7 | turning 0.9 / 0.72 / 0.59 |
| Shove (metres) | about 3.5 | about 2 |
| Notices the knight at (metres) | 9 | 6 |
| Gold | 5 | 5 |

- **A shove costs no hearts** on Easy and Normal, and one on Hard. The fall costs one heart, as it does now.
- **Boulders cost one heart**, two on Hard, and knock the knight about 2.5 m downhill.
- **0.7 seconds of grace** follow every shove, so two hogs can't juggle the knight.
- **Foreman's Boots** shorten these shoves by 35% in both views. The hooks in the Sack Loft stay as they are.

The crab's turn needs its own name, such as `turnTime`. The Drip Newt's bubble already has a `turn`, and scaling that by name would change it.

## Fairness rules

These hold for all three levels, and tests should check them.

1. The first shove from each creature can't cause a fall that costs a heart.
2. No enemy can notice a knight who is standing at an entrance, exit or lantern, and no boulder rolls there.
3. Every landing after a jump has 3 m clear of a waiting enemy.
4. After a fall, any enemies still standing go back to their places. Beaten ones stay beaten.
5. A rumble and a stream of pebbles run a full second ahead of each boulder. On the way back down, boulders come from behind, and a phone shows only about 3 m in that direction.
6. Side-on gaps are 2 to 3.9 m and rises are at most 1.6 m. A walking jump clears 5.4 m on the level and 3.9 m onto a ledge 2 m higher. A roll adds 1.3 m.
7. No gap needs a relic, the boots or an enemy's help.
8. Every warning can be read from a pose and a sound, so it still works with reduced motion.

## 1. Hogback Ledge

*From above, 78 paces, climbing 14 m. Teaches the Shovehog.*

```text
 up to Slate Steps
        ║
   ┌────╨─────┐   5  Two hogs, one after the other. Both edges open.
   └─╥────────┘
     ║▐ bay       4  The hog's back: a narrow spine, a crack to jump,
   ▌ ║               passing bays and one hog at the top.
     ║▐ bay
   ┌─╨────────┐
   │   hog    ·   3  The right railing has a hog-shaped hole in it.
   └────────╥─┘
      ~crack~     2  A bend with one crack to jump. Nobody about.
   ╔════╨═════╗
   ║   hog    ║   1  The yard: wide and railed on both sides.
   ╚════╥═════╝
        ║
   from Quarry Camp
```

1. **The yard.** Twelve metres wide with sound railings. The first hog dozes beside an ore tub and wakes as the knight comes close. A shove ends at the railing. So does the hog, which shows the dizzy opening.
2. **The bend.** A two-metre crack, jumped as in the Shaded Cut.
3. **The hole.** The railing has a hole the shape of a Shovehog, snout and all. A short stretch of track crosses the landing and runs straight out through it. The hog here only charges along the track. Step aside and it goes through again.
4. **The hog's back.** The path narrows to 4.4 m with a drop on each side. The passing bays are cut like the shelters on Boulder Run. The hog waits at the top end.
5. **The landing.** Two hogs whose charges are staggered, so there's always time to read the second. Beyond it the slate stairs begin.

The camera follows the bends as it does on Quarry Rim, but looks as far down the climb as up it. Coins mark the safe line, and a few sit in the bays. A fall returns the knight to their last safe footing.

## 2. Slate Steps

*Side-on, about 100 m, climbing 9 m. Teaches bouncing boulders, then the Slate Crab.*

```text
                                                        wedge
                                             L ────────── ▲ ─╮         ╭── Broken Ridge
                                      ___◯___│   crest       │  9 m    │
                              ___◯___│ crab   upper run      │  gap    │
        L          ___________│                              ╰─────────╯
        │   crab shelf        lantern
  ___◯__│
 │ lower run
─╯
Hogback
```

1. **Watch one go by.** A boulder bounces down two steps and drops into the first pit, well short of the landing. White scuffs mark where it hits the stone, and it lands in the same places every time.
2. **The lower run.** Two steps with pits between them. Jump a boulder while it rolls, or let it bounce overhead. A Star Mite scurries down to a shelf below the second pit, where coins reward a deliberate drop.
3. **The crab shelf.** Twelve metres wide with no boulders. The lower run comes out of a chute underneath it. The first Slate Crab waits in the middle, and a shelf below the near edge catches the first shove. A lantern follows.
4. **The upper run.** Three steps, two pits, and a crab on the middle step. It can be jumped, or drawn onto a scuff mark for the next boulder to flatten. Another lantern stands at the top.
5. **The crest.** The last boulder sits in a loader held by a wooden wedge. Beyond it is a 9 m gap that no jump crosses. Strike the wedge and the boulder rolls off the far side, drops and jams in the gap. Its top is the stepping stone, with a 3.2 m jump on each side.

The wedge plays the part of this level's bell. With the loader empty, the upper run stops for good and the jammed boulder stays put on later visits. This repeats the Foreman's lesson that the danger can also make the path.

## 3. The Broken Ridge

*Side-on, about 104 m. Combines everything.*

```text
                                                    snow
                                            L ─────────────┐ ┌─ lever, chest ▓▓▓
                               ___◯___◯___│ vista          │U│               ▓▓▓ rockfall
                 L   crab  hog │  boulder stair            tub
  hog shelf   ▌hog │___________│                            ╲
─╮ ┌────────┐ ┌────┘                                         ╲ to Quarry Camp
 ╰▁╯        ╰─╯
 catch shelf
```

1. **The hog shelf.** Fourteen metres wide. The hog stands toward the far end, clear of both landings, and charges back at the pit the knight just jumped. Hop it and it runs off. If it connects, a shelf below catches the knight.
2. **The stop block.** This hog's ledge ends at a striped block, so it's dizzy instead of gone. The player learns to look at the edge first. A lantern follows.
3. **Hog behind crab.** A crab holds the middle of a long shelf with a hog waiting behind it. Draw the charge, jump, and the hog clears the crab away. Each can also be beaten on its own.
4. **The boulder stair.** Three pits with boulders bouncing over them and a hog on the top step. A boulder can flatten it. A lantern stands at the end.
5. **The ridge.** No enemies. Snow lies on the stone and the camera pulls back to show the camp and the pit below on one side and a white peak on the other.
6. **The rockfall.** Cracks run through the last boulder, with cold blue light behind them. “Cracked right through. A proper hammer would do it.” Beside it are a chest and the brake lever for the ore slide.

**The ore slide.** Release the brake and a tub runs down to Quarry Camp and winches back up. Ride it down and press E near the bottom, as with the hoist in the Sack Loft. From then on it works both ways, so the climb never has to be repeated. In camp it arrives at the old chute in the north-west corner. Until the brake is released the camp end stays closed, and the miner says it's stuck at the top.

## What has to be built

| Part | Today | Change |
| --- | --- | --- |
| Clearings, `story.js`, `zones.js` | Enemies come from `guards` or `beasts`, each with special rules | An ordinary `foes` list like the one roads have, with stable save IDs |
| Falling, `battle.js`, `view.js` | Only the knight falls. An enemy could walk out over an open edge | Keep walking enemies on solid ground and let a charge carry one over |
| Shovehog and Slate Crab | Nothing | One set of numbers and one paper model each. The hog's behavior is written once per view. The crab only appears side-on |
| Side-on enemies, `side/run.js` | None. `side/area.js` passes an empty list | Optional `foes` in `level.js`: patrol, warn, shove, get hit, fall, reset |
| Side-on boulders, `side/run.js` | None | Optional `boulders`, each a fixed path over time like the movers and hooks, so tests can time them |
| Enemy health, `area.js` of each level | Clearings and roads set `healthArea: 1`. Other areas add health by ID, which would give 26 extra in area 53 | Set `healthArea: 1` on both side-on levels |
| Damage side-on, `side/area.js` | Only falls cost hearts | Hits from boulders and Hard shoves, with the usual safe time after them |
| Side-on drawing, `side/view.js` | Knight, coins and scenery | Enemies using the shared models and small health bars, plus boulders, pebbles and dust |
| Chest side-on, `quest.js`, `interactions.js` | The prompt only knows bells and exits, and there is no `spark` | Let a side-on level offer a chest |
| Quarry Camp | `ridgeClimb` is barred and the chute is decoration | Open the trail, add the slide's exit and a line for the miner |

Levels without `foes` or `boulders` must play exactly as they do now. Movement, enemies and boulders stay importable in Node without a canvas, as the crossings are today.

**The map.** The [atlas](../../../src/game/map/atlas.js) puts any quarry level with a position on the Old Quarry sheet, crops the sheet to fit and draws the routes the knight has walked. So each level only needs its entry in `positions`: Hogback `[5, 3]`, Slate Steps `[5, 1]` and Broken Ridge `[3, 3]`.

## Order of work

Each stage can be played, tested and merged by itself. The way on stays barred until the next stage is ready.

1. **Shovehog and Hogback Ledge.** Opens the ridge trail from camp.
2. **Side-on enemies and boulders, the Slate Crab and Slate Steps.**
3. **The Broken Ridge and the ore slide.** Adds the side-on Shovehog, the chest and the camp end of the slide.

Each level gets a practice link and a page in `dist` that leave the campaign save alone: `hogbackLedge`, `slateSteps` and `brokenRidge`.

## Calls made while writing this up

- Shoves don't hurt on Easy or Normal. The cliff is the threat.
- Boulders cost one heart, as on the Cutting Floor, instead of Boulder Run's two. Here a hit often leads to a fall as well.
- Fallen hogs land safely in a spoil heap. It suits the tone and explains why they return.
- The hog can be jumped from above as well as side-on, so the rule is the same everywhere.
- Slate Steps needed something to strike, because every side-on level has a bell or a lever. The wedge does that job.
- The ore slide runs both ways once it's released.
- The chest holds the usual 14 gold and a tonic. The smith's second letter could go here instead, but the [backlog](../../backlog.md) leaves that choice open.
- A knight who one day arrives from Frostpeak can reach Slate Steps before the wedge is struck. The gap turns them back, and the slide still takes them to camp.

## Left to the builder

Exact coordinates, boulder periods, coin placement, prop detail and the wording of hints. Take creature poses and silhouettes as far as the paper style allows. The Shovehog should read as a shovel on legs, and the crab's bare back should be obvious from across a ledge.

## Done when

- A starting knight can finish all three levels in both directions on Easy, Normal and Hard without relics or boots. A scripted player proves it for the two side-on levels.
- Every fairness rule above has a test.
- A Shovehog can be beaten by the edge, by the sword and, side-on, by a boulder. A Slate Crab can be beaten from behind, by a boulder and by a hog.
- The wedge, slide, chest and beaten enemies survive a reload, and a reload never wakes the knight in danger.
- The existing side-on levels pass their tests unchanged.
- The README and the [quarry guide](../../quarry-levels.md) describe the new levels, practice pages and tests.
- `npm test` and `npm run build` pass, and a browser run walks from camp to the rockfall and rides back down.
- Ryan has played each stage. Watch whether first-time players step aside for the second hog without being told, and whether they notice the hole in the railing.
