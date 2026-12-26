# Paperworld · The Stolen Sun

Play a red-hooded paper knight in a valley where the sun has stood still for seven days. Start at the market in Badger Village, talk to Bram, and follow the road to the Crowned Heron.

![The knight and Bram in Badger Village](docs/village.jpg)

## Play

After building, open **dist/Paperworld.html** directly in Chrome or Edge. The single file includes all graphics, fonts and code. Use a browser with WebGL 2 enabled. You can also serve the contents of `dist/` with `index.html` as the entry point.

Progress saves in the current browser. Opening the standalone file and playing on a web server use separate saves. A fountain restores hearts and tonics and sets a respawn point. Use the map to revisit discovered areas, including the three blue signpost trails. Each trail rewards a different permanent ability.

| Action | Controls |
| --- | --- |
| Move | WASD or arrow keys |
| Talk, ring a bell, open a chest, or travel | E or Enter |
| Attack nearby enemies | J or left click, hold to repeat |
| Dodge | Space and a direction |
| Drink a sun tonic | H |
| Map, satchel, quest journal | M, I, Q |
| Pause, options, help | Esc |

Touch devices have a joystick, action buttons, and a contextual interaction prompt. Use the satchel for tonics and to spend gold on your blade and health. Red circles warn of an incoming strike. The gold ring shows when you are safe from damage.

## Development

Use Node.js 22.12 or newer and npm. In Windows PowerShell you can use `npm.cmd` for each command.

```sh
npm ci
npm run dev
npm test
npm run build
npm run test:browser
```

The browser tests use Playwright with installed Chrome by default. Set `BROWSER_CHANNEL=msedge` to use Edge. They exercise the production build in a temporary browser profile, using prepared saves for later areas, side-route returns, and the final battle.

## Publish

`npm run publish:site` tests, builds and previews what would change at [paper.trickypig.com](https://paper.trickypig.com/). Add `-- --push` to publish. It needs the `trickypig` host in your ssh config.

## Project guide

- `src/story.js` defines the nine main areas, three optional routes, enemies, collectibles and progression.
- `src/game.js` handles interactions, menus, input and saves. `src/battle.js` handles movement and combat.
- `src/paper.js` builds folded geometry and paper textures. `src/actors.js`, `src/village.js`, `src/world.js` and `src/view.js` construct and animate the Three.js scenes.
- [Landscape art and generation prompts](docs/landscapes.md) document the three background illustrations. The original concept art is not needed to run the game.
- `scripts/standalone.mjs` packages the Vite output for offline play. Third-party notices are included with the build.
