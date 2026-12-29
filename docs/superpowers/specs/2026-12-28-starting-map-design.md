# Remaking the starting map

Design proposal · 28 December 2026 · [Opening story and valley](../../starting-valley.md) · [Interactive map](../../valley.html) · [Roadmap](../../roadmap.md)

## The first playable stretch

Start east of Badger Village. A player in a hurry can follow painted lanterns all the way to Lantern Wood. A curious player can follow a rolling apple through a broken fence, listen for frogs and reach the same forest from below. Someone who changes their mind halfway can still get back to the road.

Build the **four new areas between two existing places** first. Add the dangerous northern route once the first loop is enjoyable to walk in both directions. Keep the adventure roads and side-scrolling levels for journeys that benefit from their particular cameras and controls.

## Phase 1 — The road and the orchard

**Stage 1 is playable locally.** Open [the standalone game](../../../dist/Paperworld.html) after building. Head east past Bram and interact with the red signs. The four new areas have terrain, pickups, collision and two-way travel. The NPCs, combat in the clearings, jumping and environmental secrets below are planned for later passes.

![The first playable junction at Cider Gate, looking east to Birch Bridge and south to Apple Orchard](../../cider-gate.jpg)

~~~text
Badger Village ─── Cider Gate ───── Birch Bridge ───── Lantern Wood
                       │                 │                 │
                  Apple Orchard ──── Frog Pool ────────────┘
~~~

Every line is a two-way passage the knight can walk through. The map is a record of discoveries. A player should be able to complete the trip without opening it.

The earlier [east road sketch](../../east-road.png) groups the scenery into three broad clearings. For the first playable version, give each of the four areas below its own layout, entrances and persistent state. They should still feel like neighbouring pieces of countryside. Fold the sketch’s Flat Stones into Frog Pool’s eastern exit.

| Area | What happens here | How the player finds the next path |
| --- | --- | --- |
| **Cider Gate** | A safe place to learn how to wander. A merchant rests by a cart, animals graze behind fences and wildflowers edge the lane. | Look through the signposted gate to see the white bridge. A rolling apple leads through a broken fence to the south. Leave a gap in the northern hedge for later. |
| **Birch Bridge** | Introduce light combat in an open diorama. A fisherman watches the river. A chest sits under the arch. | The first woodland lantern shines across the bridge. Steps by the rail descend to the sound of frogs. Leave space for a trail up the bank. |
| **Apple Orchard** | The rows wind around an abandoned cottage. Find a healing apple, a hidden chest and a curious ring of stones. Give the orchard no required objective. | See the gate above the trees. Listen for the pool to the east. Keep room beyond the southern boundary for the Reedlands. |
| **Frog Pool** | Reeds, dragonflies and stepping stones introduce traversal. Hide a heart piece. If the knight waits quietly, the lily pads unfold into a family of turtles. Let that moment be its own reward. | Look upstream to the bridge, follow the grass west to the orchard or cross the shallows to enter the wood below the fox. |

Adapt both existing endpoints. Open the east lane past Bram’s awning in **Badger Village** and retire the old north gate’s direct trip to the wood for this layout. Give **Lantern Wood** two recognizable arrivals, facing the fox from the road or slipping in under the roots from the shallows. Both must work in reverse. Preserve the onward adventure and the Ember Hollow fork.

### First milestone

Walk **Badger Village → Cider Gate → Birch Bridge → Frog Pool → Apple Orchard → Cider Gate → Badger Village**. Reverse the loop. Then reach Lantern Wood by each approach and come back by the other. The orchard returns home through Cider Gate. A separate village shortcut can wait until playtesting shows a reason for one.

Start with simple ground shapes, signs and landmarks. Make the shallows walkable while testing connections. Add jumping after movement, retreat and safe landing work in the open view. Keep a way through if repeated jumps prove frustrating.

## Phase 2 — The northern woods

~~~text
                   Lookout Oak ────── Boar Run ──────── Old Post
                       │                 │                 │
Badger Village ─── Cider Gate ───── Birch Bridge ───── Lantern Wood
                       │                 │                 │
                  Apple Orchard ──── Frog Pool ────────────┘
~~~

These three additions bring the starting region to nine areas. Open the hedge at Cider Gate, the uphill trail at Birch Bridge and a third entrance on the high bank of Lantern Wood.

- **Lookout Oak.** Climb above the trees. Spot the post office roof, watch the boar’s patrol and recognize the bridge below. Hide something in the branches.
- **Boar Run.** Dodge a charging boar or lure it into a hollow stump for treasure. The broken rail marks a retreat to the bridge. A fallen trunk leads to the post office.
- **Old Post.** Explore abandoned mailboxes and find a lost letter bearing a red anvil seal. The upper path emerges behind the fox.

Keep the three story threads independent. The frozen sun and wandering shadow introduce the mystery immediately. The miller’s festival sash is a local errand. The smith’s three letters lead to a new sword, separate from Pip’s nine lore pages. Recognize the Old Post letter even if the knight has never spoken to Pip. None of these threads controls access to the starting grid.

## Phase 3 — Expand the valley

| Direction | Next places | Connection to try |
| --- | --- | --- |
| West | Farmland and Mosswater Mill | Reach the wheel from the yard, quarry shelf or river paddles. |
| North | Old Quarry and Crystal Caves | Link the high ground back to the woodland shrine. |
| South | Reedlands, marshes and fishing settlements | Open the orchard boundary and reconnect with Lantern Wood at Postman’s Ford. |
| East | Deeper Lantern Wood, Fox Shrine and Ember Hollow | Branch toward Frostpeak and the volcano. |

Look for chances to connect two familiar places whenever adding a new region. Let terrain shape the boundaries. A narrow pass can still be a single road.

## Build the connections first

1. **Protect existing progress.** Capture saves from the village, wood, a side trail and beyond the Sentinel. Keep the existing numeric area IDs in `src/zones.js`. Append new areas and give them explicit early difficulty. In `src/story.js`, distinguish discoveries in the grid from progress along the existing adventure road.
2. **Define both ends of every path.** Record the source exit, destination area and named entrance. Each entrance owns a safe position, facing direction and space to step away without triggering an immediate return. Agree on the path width, ground height and landmark visible from each side before making scenery.
3. **Build a rough connected loop.** Generalize the square’s movement boundaries and camera for reuse. Make one simple layout per area. In `src/game/journey.js`, support arriving off the road centre. Carry hearts and tonics across ordinary walking transitions so crossing a boundary cannot refill supplies. Keep healing at the fountain. Check defeat, reload and arrival from both directions.
4. **Add activity to the loop.** Use Cider Gate as the example for scenery and exits. Test pursuit, attack and retreat at Birch Bridge. Persist claimed items, cleared encounters and discovered paths. Reveal each connection on the map when travelled. Keep an early detour from unlocking unrelated story areas.
5. **Add vertical movement and polish.** Try jumping at Frog Pool with keyboard and touch controls. Check landing shadows, recovery and whether trees block sightlines. Keep the bridge recognizable from the water and the gate visible from the orchard. Retest the existing road and side-view levels.

## Who owns what

**One integration agent should carry the first loop from start to finish.** Give that agent ownership of shared movement, travel, area registration, saves, discovery and the two existing endpoints. Build all seven Phase 1 connections with simple scenery before handing off detailed level work.

Once the loop works, split the work by neighbouring areas. Keep a small example area and a list of paired entrances available to everyone.

| Owner | Scope | Check before integrating |
| --- | --- | --- |
| Integration agent | Shared systems, Badger Village, Lantern Wood and whole-route tests | Load an old save and walk every boundary both ways. |
| Road agent | Cider Gate and Birch Bridge layouts, scenery, signs and encounters | Follow the signed route without a map. See both southern detours and retreat from combat. |
| Countryside agent | Apple Orchard and Frog Pool layouts, scenery, secrets and traversal | Reach both the road and the wood from below. Return after collecting treasure and reload near the water. |

Keep area-specific layout and scenery in separate files, following the existing side-view levels’ arrangement. The integration agent handles changes to shared files. Bring each finished area into the working loop as it lands. Play its approaches from the neighbouring areas before starting another batch.

## Ready for the northern route when

- All seven Phase 1 connections work in both directions, including after saving and reloading. No arrival puts the knight in scenery, water, an enemy or another exit.
- A new player can follow the signs to Lantern Wood, wander off halfway and find the road again without a map prompt.
- The two forest arrivals feel different. Both allow retreat, and the southern route works without clearing the road fight.
- A collected chest stays empty, defeated enemies follow the agreed persistence rules and crossing boundaries never grants free healing or unrelated discoveries.
- Keyboard and touch play both work. Older saves, adventure roads, Mosswater River and the Sleeping Sentinel still work.
- A playtester can name something they enjoyed finding that carried no quest or equipment reward.
