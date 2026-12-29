# Paperworld Roadmap

Design snapshot · 27 December 2026

[Questions for next time](brainstorming.md) · [Lore](lore.md) · [Backlog](backlog.md)

## The experience we want

A player finds a cracked wall on the way to the mill. Much later, deep in the caves, they find a hammer. Before anyone tells them what to do with it, they remember that wall.

Build a mostly open, interconnected valley around moments like that. The early Zelda games are the touchstone for the freedom to wander, piece together a story and find equipment that changes where you can go. Keep Paperworld’s folded scenery, red-hooded knight and close-up road combat.

**Where we are today.** The 18 existing areas form a main road, three side trails that return to their forks, and two regions unlocked in succession after the Heron. The map supports revisits. The next step is to give players reasons to return and a choice of ways through the story.

**What we settled on.** Use distinct views for different activities, give the knight a basic jump, let equipment expand movement, and remove XP and character levels. Traversal belongs to weapons, tools and relics. For now, every relic takes a slot. Blessings give permanent abilities outside that limit. Specific routes, item lists, numbers and the revised story are still proposals.

## One valley, several ways to play

| View | What the player does | Places to try it |
| --- | --- | --- |
| Open diorama | Explore in several directions from a raised camera, talk, look behind buildings and find exits. Leave room for occasional fights. | A market square, woodland clearing, temple courtyard or underground chamber |
| Adventure road | Keep the original forward-facing camera for travel, dodging, combat and bosses. Give selected roads forks, hidden exits and shortcuts. | The Long Bridge, a mountain pass or the approach to Crown Hall |
| Side view, proposed | Move horizontally through layered scenery. Time jumps, operate mechanisms and solve spatial puzzles. | Waterwheel paddles at the mill, mine carts, ice ledges, rising lava or lifts in the clouds |
| World map | See how places connect and plan a return trip. A folded map from Pip could gain roads, rumors, obstacle notes and travel points as the knight explores. | The whole valley |
| Interior, proposed | Frame a specific interaction closely. A shop might allow inspection and conversation, while a story scene could use a fixed composition. | Bram’s forge, a library, a fisherman’s cottage or a throne room |

The knight carries the same health, gear, discoveries and world changes between views. Choose a view because it helps the player read a particular place. A quest can stay in one view for its entire duration.

**Example journey through the mill.** Explore Badger Village, step inside Bram’s forge for a lead, fight along the western road, then walk around the millpond. Inside the mill, cross the paddles in side view and fight in the cellar. Return to the diorama to see the wheel turning and a canal open.

Paper gives the changes of view a common language. A shop wall could fold down, the camera could descend behind the knight at the start of a road, or a stage could turn sideways to reveal the mill machinery. Keep repeated trips quick.

### Visual references

These are concept screens from the browser mockups. The labels and clickable markers helped demonstrate routes. Their visibility in the game is still open.

| [Badger Village](concept-village.jpg) | [Lantern Wood](concept-wood.jpg) |
| --- | --- |
| ![A fountain square with a bridge to the west, a market and four exits](concept-village.jpg) | ![Two bridges around a forest pool, a shrine and a guarded path](concept-wood.jpg) |

[View the full valley concept](concept-valley.jpg)

![Miniature valley with paths between eight landmarks and a shortcut along the northern ridge](concept-valley.jpg)

## How exploration works

- **Suggest a destination.** Bram can send the knight west to Mosswater Mill. A player who heads north first should still find a worthwhile adventure.
- **Let danger guide.** Tougher enemies, local warnings and visible terrain can signal risk. Reward a skilled player who gets through early.
- **Reserve hard barriers for specific reasons.** Ice needs heat, a sleeping guardian needs a bell, and a drawbridge might depend on a village being freed. Distinguish a blocked shortcut from an unreachable destination.
- **Remember discoveries in any order.** A player who already has a required tool should be able to use it immediately. Dialogue and the journal should recognize what happened. Let players follow more than one lead.
- **Make the way back interesting.** Let a cleared road become safer, a merchant return, or a new connection shorten a familiar trip. Hide heart pieces, shrines, treasure maps, optional fights and other rewards along the way.
- **Let changes persist.** Restoring the mill might open a canal. Freeing the caves could bring the miners back. Relighting a forge might draw a specialist to another village. A rescued bookbinder could set up shop at home.

### A route worth testing

In the mockup, roads lead west from Badger Village to the mill, east to Lantern Wood, north to the Crystal Caves and south to the Reedlands. The wood leads toward both Frostpeak and the volcano. Other candidate destinations include Highland Village, the Old Quarry, Ember Hollow, the Starlit Archive and the Cloud Isles.

1. The miller says the bridge to Crown Hall is asleep. At Frostpeak, the knight finds its brass bell trapped under the ice.
2. The Lava Wand at the volcano melts the ice. A player who went there first can free the bell on their first visit to the lake.
3. The Rock Hammer from the caves opens a short way across the ridge. Without it, the player can take the longer route through Lantern Wood. The wand is required here. The hammer is optional.
4. Ring the recovered bell at the mill. The guardian unfolds into a bridge and the map changes. Returning to the north with the wand might also reveal a heart piece behind a frozen waterfall.

An earlier version required the hammer to reach the volcano. The mockup made it a shortcut to show how a necessary item and an optional advantage can coexist. Neither route fixes the final geography or ending.

## Movement and equipment

Start with walking, attacking, dodging and a modest jump across the main playable views. Let the knight hop onto a crate, clear a gap or jump a low attack. Try variable jump height, a short grace period at ledges, buffered input before landing and a visible landing shadow. Check depth perception on roads as well as precision from the side. Keep keyboard and touch controls usable.

| Category | Working rule |
| --- | --- |
| Active weapons and tools | Equip two at once and switch quickly. Change the pair through the inventory. Aim for both a combat and a world use. |
| Passive relics | Every equipped relic uses a limited slot, including movement abilities. Try three slots growing to six and saved sets for exploring, fighting and jumping. Counts and swap rules are open. |
| Quest items | Carry keys, letters and artifacts in the satchel. Recognize them when needed without using equipment slots. |
| Blessings | Earn permanent improvements from significant discoveries, shrines, guardians or quests. They work without equipment slots. |

Traversal is a use for an item. For example, aim the Golden Thread like a tool, equip the Gale Feather like a relic and retain the basic jump regardless of gear. Provide a safe way back if a player changes gear beyond an obstacle.

### Candidate weapons and tools

| Item | In a fight | In the world |
| --- | --- | --- |
| Sword | Quick close attacks | Cut vines, grass and ropes |
| Rock Hammer | Slow heavy blows, break armor or slam down | Break boulders, cracked walls and weak floors |
| Bow | Strike at range | Hit a distant switch |
| Lava Wand | Burn a target | Melt ice and light braziers |
| Frost Wand | Slow or freeze enemies | Make platforms on water |
| Golden Thread | Pull an enemy closer | Grapple or swing from an anchor |
| Boomerang | Stun a foe | Retrieve something out of reach |
| Bombs | Damage a group | Break a weakened wall |
| Ink Brush | Draw a barrier | Restore an erased bridge |
| Mirror Shield | Reflect projectiles | Redirect light |

Additional sketches included a spear, Silver Scissors for paper vines and a Paper Boat for waterways. Start with a few tools that each matter in several places.

### Candidate relics and blessings

- **Movement relics.** Gale Feather for a double jump, Paper Wings for gliding, Wind Boots for speed or a dash, Iron Claws for climbing, River Charm for swimming and Frost Band for sure footing on ice. Today the Gale Feather extends sword reach. Changing it would need a decision about that existing benefit.
- **Combat and discovery relics.** Keep the Ember Brooch’s healing and Moon Clasp’s protection in mind. Other ideas include a Sun Pendant for full-health attacks, Lantern Beetle for light, Treasure Compass for nearby secrets and Magnet Stone for gold.
- **Blessings.** The Hearth could improve tonics, Wind could improve airborne control, Stone could reduce knockback and the Forge could teach charged attacks. The Forest might hide healing in grass, the Moon could protect the last heart and Dawn might avert defeat once per rest. The First Fold remains a story idea.

## Progress without levels

**Remove XP and character leveling entirely.** The player should be able to recall where a new strength came from. Keep selectable difficulty separate from character growth. Let familiar enemies feel easier as the player gains tools and skill.

- Hide heart pieces in secrets and optional challenges. Try four pieces per permanent heart and whole containers for major victories. Distinguish permanent health from healing drops.
- Let specialists improve individual weapons. A second blacksmith in a remote village should offer a reason to make the journey. One possible sword path runs from tempered steel through crystal ore and sunsteel to a legendary forge quest.
- Reward exploration with relic slots and more room for tonics, arrows or bombs. Let encounters provide gold, healing, supplies and occasional materials. Keep recipes modest enough to avoid repeated farming.
- Give settlements useful services. Try blacksmiths, apothecaries, general stores, cartographers, relic sellers and travelling merchants. Decide which purchases move out of the satchel.

## Suggested order of work

1. **Protect current adventures.** Capture representative saves, current combat strength, shortcuts and rewards before changing progression. Existing save keys depend on area positions.
2. **Try one change at a time.** Test a jump on an existing road, a hidden heart reward, a visit to Bram for sharpening and a second way out of an area. These can proceed while the larger story is undecided.
3. **Connect a small part of the valley.** Build one hub, one familiar road and a destination with a return shortcut. Try the same objective in two orders, reload midway and verify that the change to the world persists.
4. **Expand what works.** Test a side-view challenge and a focused interior before committing whole regions to them. Use the [open questions](brainstorming.md) to settle the wider geography and story.
