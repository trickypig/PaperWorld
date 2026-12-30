# Drip Newt

A small change: one new enemy, used in the Underwheel in place of the Quartz Crabs.

## Why

Quartz Crabs belong to the Crystal Caves. In the Underwheel they take 23 hits on Normal with the first sword and slam for 2 hearts, which is too tough for an early area, and crystals don't suit a damp mill cellar.

## What was asked for

- Three newts in the Underwheel.
- A newt scurries around for a few steps, but not toward the knight. Then it blows a bubble.
- The bubble floats toward the knight and follows them.
- A sword hit pops the bubble. If it reaches the knight, it does damage.
- It should feel different from the moth, whose bolts fly straight and can't be blocked.

## Proposed details

Values are for Easy, as in `tuning.js`. Difficulty scales them as usual.

- **Look:** a low, wide-mouthed teal newt with orange spots, feathery gills and a curling tail. The bubble is pale, glossy and larger than a bolt, and wobbles as it floats.
- **Scurry:** short darts with brief pauses, sideways or away from the knight, staying near its post and clear of the wooden supports. A cornered newt may slip past the knight at a wide angle, or it would get stuck.
- **Warning:** it stops, faces the knight and its throat swells for about 0.8 seconds. There is no red circle, because the newt has no close attack.
- **Bubble:** 1 heart. It drifts at about a third of the knight's running speed, so walking away always works. It bursts by itself after about 8 seconds, or against a wooden support.
- **One bubble per newt**, so there are never more than three in the air.
- **Popping:** any swing in reach pops every bubble near the knight, as well as hitting any newt in reach. Popping does not stop the same swing from cutting the sash.
- **Toughness:** 4 health, so 4 hits on Easy, 5 on Normal and 6 on Hard. A hit staggers it and interrupts the bubble it was blowing.
- **Awareness:** newts notice the knight almost anywhere in the room, from up to 12 metres away.
- **Leaving:** newts stop attacking when the knight reaches the stairs or doors, as the crabs did. A bubble already in the air keeps following until it is popped, lands or runs out.

## Approaches

1. **Drip Newt (picked).** The gentlest attack, and suited to the dripping ceiling. The following, poppable bubble sets it apart from the moth.
2. **Wheelback Snail.** Rolls in a straight line like a gentler boar.
3. **Sack Rat.** Suits the story, but fights much like a fox.

The bubble extends the projectiles in `battle.js` with following, popping and bursting. Treating bubbles as enemies would give sword hits for free, but they would also count toward clearing the area, pay gold and draw health bars.

## Also changes

- The miller's letter becomes "down to where the newts live".
- The README, its Underwheel picture and `mosswater-levels.md` mention newts.
- Tests cover scurrying, following, popping, damage, bursting and the three posts.

Quartz Crabs stay as they are in the Crystal Caves.
