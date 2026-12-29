import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { build } from 'vite'

// Optional offline preview. Keep it outside the game's build and site uploads.
const [{ output }] = await build({
  publicDir: false,
  build: {
    write: false,
    lib: { entry: 'src/clearings/oak/preview.js', formats: ['es'] },
  },
})
const js = output.find(file => file.type === 'chunk').code
const css = output.find(file => file.fileName.endsWith('.css')).source
// A git worktree borrows the packages of the checkout above it.
let root = resolve('.')
while (!existsSync(resolve(root, 'node_modules/three'))) {
  if (root === resolve(root, '..')) throw new Error('Run npm ci first')
  root = resolve(root, '..')
}
const licenses = ['three', '@fontsource/alegreya', '@fontsource/alegreya-sans']
  .map(name => readFileSync(resolve(root, 'node_modules', name, 'LICENSE'), 'utf8')).join('\n')
const html = readFileSync('lookout-oak.html', 'utf8')
  .replace('</head>', () => '<!--\n' + licenses + '\n-->\n<style>' + css + '</style></head>')
  .replace(/<script type="module" src="[^"]+"><\/script>/, () =>
    '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>')
mkdirSync('.playwright', { recursive: true })
writeFileSync('.playwright/LookoutOak.html', html)
console.log('Open .playwright/LookoutOak.html in Chrome or Edge.')
