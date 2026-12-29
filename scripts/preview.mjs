import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { build } from 'vite'

export async function buildPreview(name, entry, filename) {
  const [{ output }] = await build({
    publicDir: false,
    build: {
      write: false,
      lib: { entry, formats: ['es'] },
    },
  })
  const js = output.find(file => file.type === 'chunk').code
  const css = output.find(file => file.fileName.endsWith('.css')).source
  const licenses = ['three', '@fontsource/alegreya', '@fontsource/alegreya-sans']
    .map(name => readFileSync('node_modules/' + name + '/LICENSE', 'utf8')).join('\n')
  const html = readFileSync(name + '.html', 'utf8')
    .replace('</head>', () => '<!--\n' + licenses + '\n-->\n<style>' + css + '</style></head>')
    .replace(/<script type="module" src="[^"]+"><\/script>/, () =>
      '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>')
  mkdirSync('.playwright', { recursive: true })
  writeFileSync('.playwright/' + filename, html)
  console.log('Open .playwright/' + filename + ' in Chrome or Edge.')
}
