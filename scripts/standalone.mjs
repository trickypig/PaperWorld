import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

// Bundle the same production build for browsers that disallow local module requests.
const data = (file, mime) => 'data:' + mime + ';base64,' + readFileSync(join('dist', file)).toString('base64')
const art = Object.fromEntries(
  ['sunset', 'sentinel', 'chapel', 'cave', 'clouds', 'reeds'].map((name) => [name, data(name + '.png', 'image/png')]),
)
const html = readFileSync('dist/index.html', 'utf8')
const entry = html.match(/<script type="module"[^>]*src="([^"]+)"><\/script>/)
const style = html.match(/<link rel="stylesheet"[^>]*href="([^"]+)">/)
if (!entry || !style) throw new Error('Expected one script and stylesheet in the production build.')
const css = readFileSync(join('dist', style[1]), 'utf8').replace(
  /url\(([^)]+\.woff2)\)/g,
  (_, file) => 'url(' + data(join(dirname(style[1]), file), 'font/woff2') + ')',
)
const js = readFileSync(join('dist', entry[1]), 'utf8').replace(/<\/script/gi, '<\\/script')
const notices = ['three', '@fontsource/alegreya', '@fontsource/alegreya-sans']
  .map((name) => name + '\n' + readFileSync(join('node_modules', name, 'LICENSE'), 'utf8'))
  .join('\n\n')
writeFileSync('dist/third-party-licenses.txt', notices)
const game = html
  .replace('</head>', () => '<!--\n' + notices + '\n-->\n</head>')
  .replace(style[0], () => '<style>' + css + '</style>')
  .replace(
    entry[0],
    () => '<script type="module">window.paperworldArt=' + JSON.stringify(art) + ';\n' + js + '</script>',
  )
writeFileSync('dist/Paperworld.html', game)
writeFileSync('dist/GeodeKing.html', '<!doctype html><meta charset="utf-8"><title>Geode King practice</title><meta http-equiv="refresh" content="0;url=Paperworld.html?practice=geode-king">')
for (const [file, title, name] of [
  ['MosswaterRiver', 'Mosswater River', 'river'], ['SleepingSentinel', 'The Sleeping Sentinel', 'sentinel'],
  ['QuarryCamp', 'Quarry Camp', 'oldQuarry'], ['CuttingFloor', 'The Cutting Floor', 'cuttingFloor'],
  ['SnowbellPass', 'Snowbell Pass', 'foxShrine'],
  ['WhiteRoad', 'The White Road', 'whiteRoad'], ['HighlandVillage', 'Highland Village', 'highlandVillage'],
  ['HangingGlacier', 'The Hanging Glacier', 'hangingGlacier'],
  ['FoxShrine', 'Fox Shrine', 'foxShrine'],
  ['HighCrane', 'The High Crane', 'highCrane'], ['HogbackLedge', 'Hogback Ledge', 'hogbackLedge'],
  ['SlateSteps', 'Slate Steps', 'slateSteps'], ['BrokenRidge', 'The Broken Ridge', 'brokenRidge'],
  ['StarPit', 'Quarry Rim', 'starPit'], ['StarPit2', 'Shaded Cut', 'starPit&depth=2'],
  ['StarPit3', 'The Star Pit', 'starPit&depth=3'],
  ['RushlightLanding', 'Rushlight Landing', 'rushlightLanding'], ['StiltWalk', 'The Stilt Walk', 'stiltWalk'],
  ['HighBoards', 'The High Boards', 'highBoards'],
  ['Heronry', 'The Heronry', 'heronry'], ['SoddenMile', 'The Sodden Mile', 'soddenMile'],
  ['PostmansFord', "Postman's Ford", 'postmansFord'], ['LongPunt', 'The Long Punt', 'longPunt'],
  ['BlottingBeds', 'The Blotting Beds', 'blottingBeds'],
])
  writeFileSync('dist/' + file + '.html', '<!doctype html><meta charset="utf-8"><title>' + title + '</title><meta http-equiv="refresh" content="0;url=Paperworld.html?practice=' + name + '">')
console.log('Standalone game written to dist/Paperworld.html')
