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

The red gate and wooden walk share the east bank of Fox Shrine. The paths are open regardless of the fox’s memory. Snowbell Hollow and Frostpeak each have a fountain. The Frostpeak sheet shows the four places the knight can travel to directly. The roads appear as lines after a complete crossing.

- [Road scenery](../src/passages/snowbell/scenery.js) measures the onset of winter from the lower end of each path. The whole scene turns around on the way downhill.
- [The Long Bough and Rimefall](../src/side/levels/snowbell/level.js) use the existing side-view controls and checkpoints. Difficulty changes swing speed and the time before the ice breaks. The bells are optional in either direction.
- [The two dioramas](../src/clearings/snowbell/area.js) record the bridge chimes and the sighting at the lake separately. The quarry shortcut through Broken Ridge remains barred. Retrieving the bell and taking it to the mill are future story events.

## Testing

Start at `/?practice=foxShrine` or substitute any key above. Press Esc to jump to another level. Practice leaves the saved campaign untouched.

To fight both winter creatures right away, open `/?practice=snowbellPass`. The Ice Spider and Snowquill are the first two encounters. In Hushwood the Snowquill comes first on the way uphill, past the chest. The early spider still spins silk. [Combat tests](../tests/winterFoes.test.js) cover both roads, the freeze timer on all difficulties, dodging, and the owl's aim and interruption.

Run `npm test` for the loop, checkpoints and full platform crossings in both directions on all three difficulties. Run `npm run build` and then `node tests/snowbell.mjs` to play through the fork, both crossings, the bridge and the lookout in a browser. The browser replay uses cleared combat roads so it can check navigation separately from combat. Run `node tests/foxShrine.mjs` for the original quest and `node tests/atlas.mjs` for map travel and phone layouts.
