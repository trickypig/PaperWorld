# The two climbs to Frostpeak

The [district registry](../src/snowbell.js) gives the roads, side views and dioramas permanent save IDs. The [path table](../src/clearings/layout.js) connects them in both directions.

| ID | Practice key | Place | Kind |
| --- | --- | --- | --- |
| 66 | `mapleAscent` | Maple Ascent | Path |
| 67 | `snowbellHollow` | Snowbell Hollow | Diorama |
| 68 | `snowbellPass` | Snowbell Pass | Path |
| 69 | `longBough` | The Long Bough | Side-scroller |
| 70 | `hushwood` | Hushwood | Path |
| 71 | `rimefall` | Rimefall | Side-scroller |
| 72 | `frostpeak` | Frostpeak | Diorama |
| 73 | `whiteRoad` | The White Road | Path |
| 74 | `highlandVillage` | Highland Village | Diorama |
| 75 | `hangingGlacier` | The Hanging Glacier | Side-scroller |

The red gate and wooden walk share the east bank of Fox Shrine. The paths are open regardless of the fox’s memory. Snowbell Hollow, Frostpeak and Highland Village each have a fountain. The Frostpeak sheet shows the six places the knight can travel to directly. The roads appear as lines after a complete crossing.

- [Road scenery](../src/passages/snowbell/scenery.js) measures the onset of winter from the lower end of each path. The whole scene turns around on the way downhill.
- [The Long Bough and Rimefall](../src/side/levels/snowbell/level.js) use the existing side-view controls and checkpoints. Difficulty changes swing speed and the time before the ice breaks. The bells are optional in either direction.
- [The two dioramas](../src/clearings/snowbell/area.js) record the bridge chimes and the sighting at the lake separately. The quarry shortcut through Broken Ridge remains barred. Retrieving the bell and taking it to the mill are future story events.

- [The White Road](../src/passages/whiteRoad/scenery.js) starts on the east end of the upper shelf. The two Frost Rams use the Bramble Boar’s charge with their own warning, speed and recovery times. The smaller goats on the crags are friendly.
- [Highland Village](../src/clearings/highland/area.js) has two waystars that work in either order, even before meeting Oona. Lighting both brings the goats home and illuminates the road in both directions. Oona’s story changes if the knight has already visited the cairn.
- [The Hanging Glacier](../src/side/levels/glacier/level.js) starts beside the stream on the east side of the village square. The first [Snow Golem](../src/side/foes/snowGolem.js) wakes on a wide shelf. Cracked ice flanks the second one. The bell above the falls silences the icicles for the return trip. The trail ends here for now.

## Testing

Start at `/?practice=foxShrine` or substitute any key above. Press Esc to jump to another level. Practice leaves the saved campaign untouched.

To fight both winter creatures right away, open `/?practice=snowbellPass`. The Ice Spider and Snowquill are the first two encounters. In Hushwood the Snowquill comes first on the way uphill, past the chest. The early spider still spins silk. [Combat tests](../tests/winterFoes.test.js) cover both roads, the freeze timer on all difficulties, dodging, and the owl's aim and interruption.

After building, run `node tests/highland.mjs` to check both practice pages, the journey up and down the pass and a reload after the first star. The replay keeps the ram on the practice page and clears enemies for the round trip. The [level tests](../tests/highland.test.js) also check a sidestep on the bend, the bridge and the fountain checkpoint.

Run `node tests/glacier.mjs` after building to check the standalone launcher, the turn out of the village, the first fight and the chest and bell across reloads. The [glacier tests](../tests/glacier.test.js) cover each attack and play the round trip with both golems on Easy, Normal and Hard.

Run `npm test` for the loop, checkpoints and full platform crossings in both directions on all three difficulties. Run `npm run build` and then `node tests/snowbell.mjs` to play through the fork, both crossings, the bridge and the lookout in a browser. The browser replay uses cleared combat roads so it can check navigation separately from combat. Run `node tests/foxShrine.mjs` for the original quest and `node tests/atlas.mjs` for map travel and phone layouts.
