import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'

const read = file => readFileSync(new URL('../src/' + file, import.meta.url), 'utf8')

test('every sound the game plays exists', () => {
  const sounds = new Set([...read('audio.js').matchAll(/^ {4}(\w+): \[/gm)].map(([, name]) => name))
  assert.ok(sounds.has('triumph'))
  for (const file of readdirSync(new URL('../src/', import.meta.url), { recursive: true }))
    if (file.endsWith('.js'))
      for (const [, name] of read(file.replaceAll('\\', '/')).matchAll(/\b(?:fx|sound)\('(\w+)'/g))
        assert.ok(sounds.has(name), file + ' plays ' + name)
})
