# Old Quarry and the Last Foreman

29 December 2026 · [Starting valley](../../starting-valley.md) · [Mosswater Mill](2026-12-29-mosswater-mill-design.md) · [Lore](../../lore.md) · [Roadmap](../../roadmap.md)

**Working level design.** The increase in danger and the Last Foreman's resolution are agreed. The layout, names, story details, rewards, dialogue and encounter timings below are proposals for playtesting. Only the approach along Quarry Shelf exists today. See the [Mosswater level inventory](../../mosswater-levels.md).

## The Last Foreman

**Combat can never defeat him.** His own stone deliveries gradually clear the path to the work bell on the hill. Dodge his attacks, wait for him to get stuck, then sprint up and ring it. The sound breaks his rage. He realizes his shift is over and sits down.

The pleasure of the encounter is recognizing that the most dangerous thing he does is helping you. A damage race would lose that discovery. Having the knight break the obstruction with the Rock Hammer would also make an optional cave expedition compulsory.

### Stage the reveal

```text
                                      Work bell on Bell Hill
                                                 /
                                      exposed stairs
                                               /
    Chute  >>>  boulder lane  >>>  rockfall at ramp foot
                 |                       |
    rock wall    |    open work floor    |    rock wall
                 |       Foreman         |
            refuge                    refuge
                         entrance
```

Frame the bell against clear sky from the entrance. Show the buried railing leading up to it. Keep the chute, impact point and hill in the same view when possible. The Foreman wears a brass helmet and carries a whistle. The only work bell is on the hill.

1. **Survive the shift.** Sword and hammer blows glance off with a metallic clink. Omit the health bar. He lifts his hammer for a jumpable shockwave, sweeps the ground to shove the knight away and pulls a chain to release stones. Deliveries recur even if the player never attacks or stands near the rubble.
2. **Watch the path emerge.** Try three deliveries. The first cracks the pile and exposes a railing. The second uncovers steps. The third clears the ramp. Each impact shakes the bell into a faint, unfinished chime. Keep control with the player while rocks are moving.
3. **Make an opening.** Once the rubble clears, he plants himself across the narrow ramp entrance. He lowers his helmet and charges straight out, dragging his broad hammer across the threshold. On a miss he wedges himself in the opposite wall, pulling the hammer clear. His feet scrabble and his helmet slips over his eyes. The knight must dodge and get him stuck to pass. Allow time to reach the stairs from either side of the floor, climb and strike the bell with the starting sword.
4. **Let the player retry.** If he pulls free, repeat the charge opportunity. Leave the stairs open. Keep a clear landing at the foot of the hill so a shove cannot trap the knight in repeated hits. Use the stuck interval as the safe opening. A successful bell strike always counts.
5. **End the shift.** On the first ring, stop the machinery, cancel attacks and make remaining stones harmless. His hammer lowers. He checks a tiny pocket watch, taps it twice and looks at the sky.

> “Oh.”
>
> “Is it that late already?”

He takes off his helmet, wipes his brow and sits down with a dusty **thump**. A paper bird lands on the helmet.

> “That's enough for today.”

### After the bell

Proposed default for the first build — stage the encounter on the Cutting Floor, guarding the descent to the Star Pit. Sitting down clears the way. Keep the upper roads open for travelers passing between the village, mill and shrine. Save the completed shift. On return, leave the ramp clear, the machinery quiet and the Foreman seated. Ringing again gets “I heard you the first time.”

He might offer **Foreman's Boots** to reduce knockback and improve footing on gravel. He takes them off to reveal striped socks. “Here. Take these. I've been on my feet long enough.” Leave the boots optional. His other gift is a warning about the caves.

> “Funny thing about that last tunnel. We could hear someone digging back.”

## Where the valley used to dig up the dawn

The sun has stood still for seven days. Mosswater Mill once ground fallen stars into the gold that gilded each new day. What if badger miners cut that starlight out of the quarry and sent it down in the ore buckets we already see from Windmill Hill?

The shadow of the camp sundial hasn't moved. Nobody rang the end-of-shift bell. The miners eventually went home, leaving the stone workers to follow their last orders. Keep digging. Keep loading. Keep everyone away from the blasting grounds.

### Approaches

An abandoned industrial quarry gives us readable cranes, chutes and hazards. A living mountain offers stranger discoveries but reveals the mystery early. The proposed **Starfall Quarry** starts with ordinary tools and exposes more gold foil, odd echoes and impossible geology with each terrace. Leave the source of the knocking open. A buried star, older excavations or a sleeping creature could all fit. Save the Geode King for Amethyst Deep.

## Routes and level beats

See [Building Old Quarry in parallel](../../quarry-levels.md) for reserved IDs, level folders and entrance keys.

Build the region around a stepped open pit. Show the player at least one future destination above and one below. These are proposed connections, independent of level IDs.

```text
                       Broken Ridge → Frostpeak route
                            |
    Badger Village ─── Quarry Camp ─── High Crane ─── Fox Shrine
                       /    |                            |
             Quarry Shelf   Boulder Run              Lantern Wood
                            |
                       Cutting Floor ─── Bell Hill
                            |
                         Star Pit
                            |
                      Glowcap Grotto → Echo Narrows → Amethyst Deep
```

| Place | What the player does | What to show |
|---|---|---|
| Quarry Camp | Get oriented at the sundial and talk to a remaining miner. | Follow the ore cable up from behind the market stalls. Look down into Mill Yard. |
| Boulder Run | Step into alcoves, then jump broken track between deliveries. | Let the first boulder cross safely ahead. Show the next one breaking a small rubble pile to teach the Foreman solution. |
| Cutting Floor | Dodge the Last Foreman and climb Bell Hill. | Use an empty work floor and clear wall targets. Keep ordinary enemies out of the encounter. |
| High Crane | Cross suspended slabs, timber beams and moving buckets to the shrine path. | Reveal the shrine roof, Crown Hall and the enormous sleeping guardian in the same climb. |
| Star Pit | Descend past the richest exposed seams into Glowcap Grotto. | Let the machinery fade until a second tapping answers the knight's footsteps. |

Open the existing rockfall at `shelf.spur` when connecting Quarry Shelf to camp. Preserve travel between Windmill Hill and Sack Loft. Distinguish this entrance from the Foreman's rubble and the hammer shortcut. No cave item should be needed to enter the quarry.

### A step up from the countryside

[The Ridge Trail](2026-12-30-quarry-ridge-design.md) proposes three levels north of camp for the Shovehog and Slate Crab.

Teach each hazard on generous footing before combining it with a jump. Loose pebbles, dust, rumbling and a moving shadow warn of falling stone. Give the first shove a broad landing, then introduce exposed edges. Try a one-heart loss and a return to the last safe ledge for deep falls. A few clearly visible lower shelves can reward a deliberate drop.

| Creature | Readable tell and response |
|---|---|
| Pebble Pelt | Long ears pop up behind cover before a high throw. Move out of the landing shadow and close in while it reloads its basket. |
| Shovehog | Scrapes a hoof and snorts. Sidestep the flat snout and let its momentum carry it over the edge. |
| Slate Crab | Overlapping plates protect its front. Jump past it before it crowds the knight off a ledge. |
| Rumble Roll | Tucks tiny feet into a round shell and rolls downhill. Lure it into a wall to leave it dizzy. |
| Star Mite | A harmless speck of gold scurries into cracks. Follow it to a hidden shelf. |

## Reasons to return

| First visit | Later payoff |
|---|---|
| A cracked barrier blocks the Broken Ridge. | Find the optional **Rock Hammer** on a risky spur in Glowcap Grotto. Break through for a shorter Frostpeak route. Preserve the longer Lantern Wood route and the roadmap's wand requirement. |
| The Hanging Office hangs across a gap beyond the High Crane. A brass anchor catches the light. | Swing over with **Golden Thread** for the foreman's journal and treasure. |
| The sundial's shadow falls short of a small inlaid star. | If play continues after dawn returns, the moving shadow reveals a chamber beneath camp. It could hold a remnant of the star that gave the valley its three bells. |

Suggested sundial inscription — “When the long hand touches the little star, look beneath the mountain.”

## Art direction

Carry the mauve cliffs visible from Windmill Hill into stacked sheets of torn cardstock. Curl exposed edges. Sandwich thin gold foil between layers so a broken rock reveals how the mountain is made.

| Palette | Use |
|---|---|
| Dusty rose `#B98276` and clay `#C99577` | Sunlit sandstone, tracks and loose rubble |
| Mauve `#83677B` and slate `#41445F` | Receding terraces, deep shadows and cave mouths |
| Faded turquoise `#67958F` and brass `#C99A45` | Painted machinery, pulleys, anchors and the bell |
| Parchment `#E8D2AA` and starlight gold `#FFE39A` | Torn edges, tents, notices and luminous seams |

Repeat the pit's stepped outline in stone piles. Echo the sundial in wheels, pulleys and boulders. Use triangular trusses to frame destinations, diagonal warning stripes beside active hazards and five-pointed stars on ore buckets, the dial and mineral seams.

At camp, hang helmets on pegs above an unfinished card game and an unopened lunch. Put a flattened warning sign below the chute. Down in the pit, leave one enormous footprint pressed into a layer of stone.

## First playtest

- Can a first-time player spot the bell, understand what broke the rubble and finish without dealing damage or owning special gear?
- Does the ramp stay guarded until he gets stuck? Can the knight dodge to either side and reach the bell before recovery? Can they miss the opening and try again?
- Does ringing the bell feel like giving someone a rest? Check that a return visit preserves the resolution.
- Can a player coming from the shrine or mill recognize the way home and remember at least one place to revisit?

Leave platform spacing, recovery time, delivery count and enemy placement to playtesting. Decide the exact reward and what lies beneath the mountain before writing final dialogue.
