import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { build } from 'vite'

// Optional offline preview. Keep it outside the game's build and site uploads.
const [{ output }] = await build({
  publicDir: false,
  build: {
    write: false,
    lib: { entry: 'src/clearings/pool/preview.js', formats: ['es'] },
  },
})
const js = output.find(file => file.type === 'chunk').code
const css = output.find(file => file.fileName.endsWith('.css')).source
const licenses = ['three', '@fontsource/alegreya', '@fontsource/alegreya-sans']
  .map(name => readFileSync('node_modules/' + name + '/LICENSE', 'utf8')).join('\n')
const html = readFileSync('frog-pond.html', 'utf8')
  .replace('</head>', () => '<!--\n' + licenses + '\n-->\n<style>' + css + '</style></head>')
  .replace(/<script type="module" src="[^"]+"><\/script>/, () =>
    '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>')
mkdirSync('.playwright', { recursive: true })
writeFileSync('.playwright/FrogPond.html', html)
console.log('Open .playwright/FrogPond.html in Chrome or Edge.')
