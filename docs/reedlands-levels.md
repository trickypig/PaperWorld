# Building the Reedlands

[Level design](superpowers/specs/2027-01-01-reedlands-design.md) · [Levels and routes](../src/reedlands.js) · [Shared marsh art](../src/clearings/reeds/plants.js) · [Registry tests](../tests/reedlands.test.js)

| ID | Key | Area | Kind | Folder |
| --- | --- | --- | --- | --- |
| 57 | `rushlightLanding` | Rushlight Landing | diorama | [clearings/rushlightLanding](../src/clearings/rushlightLanding/area.js) |
| 58 | `stiltWalk` | The Stilt Walk | side | [side/levels/stiltWalk](../src/side/levels/stiltWalk/area.js) |
| 59 | `soddenMile` | The Sodden Mile | road | planned |
| 60 | `postmansFord` | Postman's Ford | diorama | planned |
| 61 | `heronry` | The Heronry | diorama | planned |
| 62 | `longPunt` | The Long Punt | road | planned |
| 63 | `blottingBeds` | The Blotting Beds | side | planned |
| 64 | `stillwater` | The Stillwater | diorama | planned |

IDs 54 to 56 are held in [districts.js](../src/districts.js) for the Fox Shrine, which is being built on another branch. Delete `shrine` there when that branch is merged. The registry throws on a repeated ID, so forgetting can't go unnoticed.

To add a level, replace its draft in `reedlands.js` with the real one, give it a place in `positions` and its paths in `paths` in `clearings/layout.js`, and drop `barred` from the entrance that leads to it. It then appears on the Reedlands map by itself. Update the lists in `tests/reedlands.test.js`, which say what is open so far.

## Shared by the region

- **Colors and plants** are in [plants.js](../src/clearings/reeds/plants.js), with water, nests and dead trees. Nothing in there is red. `ink` in `water` says how much of the south has reached a spot.
- **Things people made** are in [craft.js](../src/clearings/reeds/craft.js): boardwalks, rushlights, huts, the vat, drying racks and paper boats.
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

When the Heronry is ready, drop `barred` from `nestStair` in `area.js`, add its path to `clearings/layout.js`, take the hurdles off the stair in `heronry()` in `scenery.js` and remove `onward`. The cord can only be reached from the landing side, so a knight who comes down from the Heronry first needs another way to let the mat out, such as a second knot at the far end.

Run `node --test tests/stiltWalk.test.js` for fairness, crossings both ways on every difficulty, and saves. After a build, `node tests/stiltWalk.mjs` crosses to the stair and back in a browser.
