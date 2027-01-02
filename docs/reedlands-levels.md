# Building the Reedlands

[Level design](superpowers/specs/2027-01-01-reedlands-design.md) · [Levels and routes](../src/reedlands.js) · [Shared marsh art](../src/clearings/reeds/plants.js) · [Registry tests](../tests/reedlands.test.js)

| ID | Key | Area | Kind | Folder |
| --- | --- | --- | --- | --- |
| 57 | `rushlightLanding` | Rushlight Landing | diorama | [clearings/rushlightLanding](../src/clearings/rushlightLanding/area.js) |
| 58 | `stiltWalk` | The Stilt Walk | side | [side/levels/stiltWalk](../src/side/levels/stiltWalk/area.js) |
| 59 | `soddenMile` | The Sodden Mile | road | [passages/soddenMile](../src/passages/soddenMile/area.js) |
| 60 | `postmansFord` | Postman's Ford | diorama | [clearings/postmansFord](../src/clearings/postmansFord/area.js) |
| 61 | `heronry` | The Heronry | diorama | [clearings/heronry](../src/clearings/heronry/area.js) |
| 62 | `longPunt` | The Long Punt | diorama | [clearings/longPunt](../src/clearings/longPunt/area.js) |
| 63 | `blottingBeds` | The Blotting Beds | side | [side/levels/blottingBeds](../src/side/levels/blottingBeds/area.js) |
| 64 | `stillwater` | The Stillwater | diorama | planned |
| 65 | `highBoards` | The High Boards | side | [side/levels/highBoards](../src/side/levels/highBoards/area.js) |

[Fox Shrine and its two roads](quarry-levels.md) use IDs 54 to 56. The Reedlands start at 57. The [district registry](../src/districts.js) rejects duplicate IDs.

To add a level, replace its draft in `reedlands.js` with the real one, give it a place in `positions` and its paths in `paths` in `clearings/layout.js`, and drop `barred` from the entrance that leads to it. It then appears on the Reedlands map by itself. Update the lists in `tests/reedlands.test.js`, which say what is open so far.

## Shared by the region

- **Colors and plants** are in [plants.js](../src/clearings/reeds/plants.js), with water, nests and dead trees. `roost` is a nest wide enough to stand in. Nothing in there is red. `ink` in `water` says how much of the south has reached a spot.
- **Things people made** are in [craft.js](../src/clearings/reeds/craft.js): boardwalks, stairs, rushlights, huts, the vat, drying racks and paper boats. [punt.js](../src/clearings/reeds/punt.js) is the `raft`, for anything that floats and carries people. `mudbank` and `flatStone` are the ground between them.
- **Shadow sheets** are in [picture.js](../src/clearings/reeds/picture.js). Each picture is drawn from two outlines, a grown heron and a chick. Ink is the bird and grey is his shadow. Add one to `pictures` and pass its name to `shadowSheet`.
- **The sky** is cut by `node scripts/reedsBackdrop.mjs`, which writes `public/reeds.png`. The `reeds` theme in `skies.js` holds its light. `blown` there keeps the village's red leaves out of the ways out.

## The Bittern

One set of numbers in `tuning.js` and one model in [looks/bittern.js](../src/looks/bittern.js), with a behavior for each view: [from above](../src/behaviors/bittern.js) and [side-on](../src/side/foes/bittern.js).

- `hero.still` in a clearing and `p.still` side-on count how long the knight has held still. `hero.vx`, `hero.vs` and `p.vx` are how fast they are going. Any creature can read them.
- It notices movement within `notice` metres and creeps up to `keepDistance`. If the knight is running at it, `due` raises the beak early enough to come down in front of them. Otherwise they would be past before it landed. Its aim is fixed from the moment the beak comes up, so stepping out of the lane works too.
- Holding still for `forget` seconds calls off the jab. `forget` must stay well under the shortest `windup`, which is the one on Hard.
- After a jab its beak is stuck for `rest` seconds. Hit it then.
- In a clearing, `beat` is the stretch of ground it can see. Keep ways out, people and the yard outside it.

## Rushlight Landing

Playable from the southern steps of Badger Village, and on the Reedlands map. To visit without touching a save, open `/?practice=rushlightLanding` on the dev server or **dist/RushlightLanding.html** after building. Add `&difficulty=hard` or `easy` to change the balance.

- `boards`, `yard`, `banks` and `stones` in `layout.js` are the whole floor, and the scenery is built from the same numbers. Where two meet they must overlap by more than a knight's width. A test walks to everything.
- `sheets` holds each sheet, its rush, its picture and its line of text. Lighting one saves `57rush0` to `57rush2`. With all three lit, Sedge gives the knight the bundle and saves `rushBundle`.
- [people.js](../src/clearings/rushlightLanding/people.js) has what Sedge and Teasel say.
- Reeds south of anywhere the knight can stand are kept short, or they would hide them from the camera.

Run `node --test tests/rushlightLanding.test.js`. After a build, `node tests/rushlightLanding.mjs` walks down from the village, lights the sheets, talks to both otters and goes on to the Stilt Walk in a browser.

## The Stilt Walk

Playable from the pier at the landing, and on the map south of it. To visit without touching a save, open `/?practice=stiltWalk` on the dev server or **dist/StiltWalk.html** after building. `&difficulty` works here too.

It adds three things that any side-on level can use. They are described in [side/levels/index.js](../src/side/levels/index.js).

- **`bounce`** on a ledge makes it a drum. At 15 m/s the knight rises 4.3 m, enough to reach a nest 3.3 m above it.
- **`sink`** on a moving platform makes it a pad. It goes down by `depth` once somebody has stood on it for `after` seconds. If that takes it below `bottom`, the knight goes in. Otherwise it only dips.
- **`leapers`** are pikes, made with `leaper()` in [leapers.js](../src/side/leapers.js). The bubbles are the same arc read a second early, so they can't disagree. [pikes.js](../src/side/pikes.js) draws them.

About the level itself:

- `brace` on a boardwalk crosses braces between its posts, down to that height. Keep it above the water, or the feet seem to miss.
- The second Bittern stands close to both slots, so somebody who clears one at a full run can still get past before it strikes. Don't let it notice a knight in the air, because they can't stop there.
- Each part is met alone first. The first pads are over a sandbar, and the first Bittern has a deck to itself. Keep both so.
- Only `every` and `damage` change with the difficulty. The wet boards stay where they are.
- The thing to strike is the cord, which saves `58bell`. The mat is eight `powered` platforms that wait out of reach until the roll has passed them.
- The sheet at the end lights itself as the knight comes off the mat.

The cord is made fast on both sides of the water. Somebody who reaches the Heronry from Postman's Ford comes back over the High Boards and down the stair with the mat still rolled, and cuts it at the `secondLever`. Both ends save `58bell`.

Run `node --test tests/stiltWalk.test.js` for fairness, crossings both ways on every difficulty, and saves. After a build, `node tests/stiltWalk.mjs` crosses to the High Boards and back in a browser. Add `desktop`, `phone` or `extra` to run one visit.

## The High Boards

Playable from the stair at the far end of the Stilt Walk, and on the map beside it. To visit without touching a save, open `/?practice=highBoards` on the dev server or **dist/HighBoards.html** after building. `&difficulty` works here too.

It adds four things that any side-on level can use. They are described in [side/levels/index.js](../src/side/levels/index.js).

- **`wake()`** in [wakes.js](../src/side/wakes.js) makes one of a level's `winds` out of herons on a fixed loop. The air, her call and the drawing all come from the same place on the loop, so they can't disagree. [herons.js](../src/side/herons.js) draws them.
- **`powered`** on a wind keeps it still until the bell. Its time starts then.
- **`rot`** on a moving platform makes it a dark board, which holds for `hold` seconds and is gone for `mend`.
- **`wide`** and **`follow`** set how far back the camera stands and how much of the climb it follows.

About the level itself:

- Wide gaps are 7 m. A jump is 3.9 m and a roll off the edge adds about a metre, so keep any new one at 6 m or more. Tests try every gap with nobody flying over it.
- A lift starts a little before the gap, so that a jump from the last board is caught. Herons over two nests in a row follow each other closely, because the knight has to wait twice.
- `hold` and `mend` have to match `settings` and `mend` in the Heronry's [watch.js](../src/clearings/heronry/watch.js). A test compares them.
- The bell and the `secondLever` both save `65bell`. Anybody who comes up from the Heronry first rings the second one.
- The colony sits wherever `deadTree` put a nest, and takes off from there.
- The marsh is a long way below, and ends before the painting of the sky begins. Two banks of mist follow the camera to cover the join. The level also pushes the fog back each frame.

Run `node --test tests/highBoards.test.js` for the herons' timing, the gaps, the boards and crossings both ways on every difficulty. After a build, `node tests/highBoards.mjs` goes from the Stilt Walk to the Heronry and back in a browser. It takes `desktop`, `phone` or `extra` too.

## The Heronry

Playable from the stair at the far end of the High Boards, and on the map south of them. To visit without touching a save, open `/?practice=heronry` on the dev server or **dist/Heronry.html** after building. `&difficulty` works here too.

- **Where things are.** [layout.js](../src/clearings/heronry/layout.js) gives a place on the stair by `u`, how far around the tree it is in radians, and `off`, how far outside the middle. Each turn lies inside the one below, so a spot on the map only ever has one height.
- **The camera** turns with `u`, so holding right climbs and holding left goes down. A test holds one key all the way in each direction. Keep it passing if you change a nest or the width.
- **`slide`** turns the knight along the rails and the rims of the nests. Without it they stick, because walls elsewhere only slide along north, south, east and west. Any clearing with curved walls can have one.
- **The herons** are in [watch.js](../src/clearings/heronry/watch.js). `rhythms` says how long each head stays down, and a `feint` comes up and goes straight back. `settings` has what changes with the difficulty. Her warning must stay longer than a roll, or somebody who has just rolled can't stop in time.
- **Being seen** costs no hearts. `hero.carried` holds the knight while she blows them back to `from`. Once passed, a heron sits down for good and saves `61calm0` or `61calm1`.
- **Dark boards** are `rotten`. One holds for `hold` seconds, which is always longer than it takes to walk across. Between two of them there has to be room to stand, because a heron is looking at some of them.
- **The Bitterns** each have a nest, and `beat` is a function of the knight here. Keep it clear of the herons' stretches.
- **Waiting** at the top for `patience` seconds brings somebody out onto the ink. Nothing else depends on it.
- **The mist** thins out as the knight climbs, so the ink is first seen from the top. `heronryScenery` changes the fog of the scene it is in.

`nestPath` leads to Postman's Ford, and `inkChannel` to the Long Punt.

Run `node --test tests/heronry.test.js` for the rules on every difficulty, the floor and the climb. After a build, `node tests/heronry.mjs` climbs to the top and back in a browser, going by what the screen says. It takes `desktop`, `phone` or `extra` too.

## The Sodden Mile

Playable from the boardwalk east of Sedge's hut at Rushlight Landing, from the gate at the bottom of the Apple Orchard, and from Postman's Ford. To visit without touching a save, open `/?practice=soddenMile` on the dev server or **dist/SoddenMile.html** after building. `&difficulty` works here too.

- **Where things are.** [area.js](../src/passages/soddenMile/area.js) measures across from the middle of the road, and along it from the landing. Saves number the nests, rushes and milestones in order, so add new ones at the end.
- **`dips`** take the road down and back up, on any passage. Each bank is 5 m long and both have to fit. `water` is how high the water stands, and warnings are drawn on top of it.
- **A passage can have a `routine`** now, as well as `points`, a `title` and a `fog`. [round.js](../src/passages/soddenMile/round.js) is this one's. Its `pace` slows the knight down by the height of the road, and its hints go in the quest box.
- **Paper Wasps** have their numbers in `tuning.js`, a [behavior](../src/behaviors/wasps.js) and a [model](../src/looks/wasps.js). One enemy is a whole nest. `loudness` decides what they can hear. Wading has to stay under `quiet` and running over it, so check all three if you change the knight's speed. A test does.
- **On a touch screen** a knight can also walk slowly by not pushing the stick all the way. On a keyboard the answer on dry road is to stop and start, or to light the rush.
- **A rush** belongs to a nest by its save ID, such as `59rush0`. Once it's lit, that nest stays drowsy for good.
- **The orchard gate** joins the road at `spur`, like the one on the Quarry Shelf. The gate is drawn at both ends, in `gateway` in [scenery.js](../src/passages/soddenMile/scenery.js) and in the orchard's `diorama.js`.
- **From the Ford** the road is turned round, so each nest over dry road comes before its rush. It has to be fair without one. A test walks the whole road that way on every difficulty, going only by the hints.

Run `node --test tests/soddenMile.test.js` for the rules on every difficulty, and the ways in and out. After a build, `node tests/soddenMile.mjs` walks the road in a browser, going by what the screen says, then again as somebody who doesn't listen. It takes `desktop`, `phone` or `extra` too.

## Postman's Ford

Playable from the far end of the Sodden Mile, from the boards east of the Heronry, and from the lower bridge in Lantern Wood. To visit without touching a save, open `/?practice=postmansFord` on the dev server or **dist/PostmansFord.html** after building. `&difficulty` works here too.

- **The round** is in [round.js](../src/clearings/postmansFord/round.js). `steps` are its saved steps in order, each a flag such as `60round`, and `stage` is how many are done. What Mr. Dace says, where he is, the quest line and what can be used all follow from the stage. To add a step, add it to `steps`, `plan`, the `lines` in `people.js` and the `goals` in `area.js`, all at the same place.
- **Mr. Dace** walks the `legs` in [layout.js](../src/clearings/postmansFord/layout.js) at `pace`. He stops for any pike that's due where he's about to step, and waits once the knight is `patience` metres behind him. Legs must never touch a dark stone or a solid thing. Tests check both, and that he can't be hit.
- **Leaving** partway keeps every finished step. He's at the start of his next leg when the knight comes back.
- **The pikes** are the Stilt Walk's `leaper`, seen from above. `lanes` says where each one crosses, and it has to be between two stones and never over one.
- **Dark stones** tip after `hold` seconds and come back after `mend`. These aren't the Heronry's boards, but they hold for about as long.
- **The Bittern** signs by jabbing, so here the knight has to move about in front of it. Once it has signed it leaves the knight alone for good. If somebody beat it first, the post goes to a neighbor and the round carries on.
- **The camera** leans towards the middle of the ford, and towards the water's edge once the knight is down there. `focus` can be a function of where the knight is, in any clearing.
- **`withheld`** hides the prompts for things the round hasn't got to. Any clearing can have one.
- **The smith's second letter** saves `60sealed`, and is read in the journal beside the first. They can be found in either order.
- **The lower bridge** is drawn by `bridge.js` at both ends. Its place in the wood is `lowerBridge` in [turning.js](../src/turning.js).

Run `node --test tests/postmansFord.test.js` for the rules on every difficulty, the route and the saves. After a build, `node tests/postmansFord.mjs` walks the round in a browser with a reload partway, and leaves by both of the other ways. It takes `desktop`, `phone` or `extra` too.

## The Long Punt

Playable from the south side of the Heronry. To visit without touching a save, open `/?practice=longPunt` on the dev server or **dist/LongPunt.html** after building. `&difficulty` works here too.

- **Everything goes by `at`**, which is how far down the ride has got. Nothing that floats or crosses the water has a clock of its own, so nobody can be left without a punt. [layout.js](../src/clearings/longPunt/layout.js) says what happens and where, and `pose` in [ride.js](../src/clearings/longPunt/ride.js) says where punt `n` is. To move something, change its `s`, and the scenery and the tests follow.
- **The ride has five parts:** north, first half, halfway, second half, down. `hero.punt` holds its state, for the camera, the scenery and the prompts.
- **A deck** is a `raft`. `place(x, s)` turns a spot in the world into `u` across and `v` along, and `spot(u, v)` turns it back. The knight and the Blots are carried by their `u` and `v`, so a punt can turn under them.
- **Nobody falls off.** `floor` and `slide` hold the knight to the deck. In the air they're held to both decks, if two are side by side. `unsupported` is only ever true between those two, and `rescue` puts the knight on the soundest punt there is.
- **`bars`** are boughs, trunks and briars. Each is judged once, as it reaches the knight. `from` and `to` are how much of the channel it reaches across, `gentle` ones cost nothing, and all of them sweep Blots off the stern.
- **Blots** have their numbers in `tuning.js`, a [behavior](../src/behaviors/blot.js) and a [model](../src/looks/blot.js). They can live on any `raft`. Each one in `boarders` makes two enemies, and the second only turns up if the first is split. Saves number them in order, so add new ones at the end.
- **`lane`, `joins`, `leak` and `under`** belong to each punt. If you change them, a punt that leaks still needs a sound one beside it in good time. A test checks.
- **The ink** is `edge`, which is how far to the right of the middle it begins. `wide` is how far it is to the reeds.
- **The young heron** is the Heronry's, and both draw him with `onTheInk` in [birds.js](../src/clearings/heronry/birds.js). `watching` is where he stands.
- **Withy's** lines are in [people.js](../src/clearings/longPunt/people.js). `62clean` is set by landing with no stains on the last punt and nothing aboard.

Run `node --test tests/longPunt.test.js` for the rules on every difficulty. [puntRider.js](../tests/puntRider.js) is somebody who only does what the line at the top says, and both kinds of test ride with them. After a build, `node tests/longPunt.mjs` goes all the way down in a browser and is towed back up. It takes `desktop`, `phone` or `extra` too.

## The Blotting Beds

Playable from the south end of the Long Punt. To visit without touching a save, open `/?practice=blottingBeds` on the dev server or **dist/BlottingBeds.html** after building. `&difficulty` works here too.

It adds these to the side-on engine. They are described in [side/levels/index.js](../src/side/levels/index.js).

- **`tide()`** in [tide.js](../src/side/tide.js) is ink that comes up and goes back down. `share(t)` is how far in it is, from 0 to 1, and `level(t)` is its height. It only depends on the time, like the pikes and the platforms. Anybody who goes under it falls.
- **`soak`** on a moving platform makes it a sheet of blotting paper. The rules are in [sheets.js](../src/side/sheets.js). `hem` is how far in the ink has to be to reach it, and -1 hangs in it always. `kiln` is the one that dries it, `late` is how long the warmth takes to get there, and `holds(deck)` says whether it will bear anybody.
- **`kilns`** are lit with the sword. Each saves `63kiln` and its number. `'bell'` as a sheet's `kiln` means the great one.
- **`leaper({ sea })`** makes a pike black. Its heights are then measured from wherever the ink is when it sets out.
- **`holes`** on a ledge lets a Blot through it, and **`paper`** on a moving platform drinks one without getting wet.
- **The Blot** has a side-on [behavior](../src/side/foes/blot.js) and shares its numbers and its model with the Long Punt's. `pair` and `half` join the two that a sword makes of one. It won't go onto a ledge with a `checkpoint`.

About the level itself:

- Everything is laid out in [level.js](../src/side/levels/blottingBeds/level.js), and the scenery reads it from there. Each wave is in `settings`, one for each difficulty.
- **Two surfaces at the same height need to be less than 0.1 m apart,** or a walking knight drops through the crack.
- The landing, the step and the pier are `solid`. Without that, the low boards would be a way past them.
- In the long row, each `hem` is a little higher than the last, so the sheets get wet in the order that the knight meets them. If you change those or the waves, a test says how long is left to cross.
- The great kiln is the only way to the far end, so there's no second lever. If the Stillwater ever gets another way in, it will need a `secondLever`, and the kilns something like it.
- [bedsWalker.js](../tests/bedsWalker.js) is somebody who looks before they step. They go by what can be seen, and both kinds of test cross with them.
- **To open the Stillwater,** drop `barred` from `stillwater`, take the hurdle out of `decks()`, and take `onward` out of `area.js`.

Run `node --test tests/blottingBeds.test.js` for the paper, the ink, the kilns, the Blots and crossings both ways on every difficulty. After a build, `node tests/blottingBeds.mjs` crosses and comes back in a browser with a reload partway. It takes `desktop`, `phone` or `extra` too.
