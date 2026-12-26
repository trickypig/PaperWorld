import test from 'node:test'
import assert from 'node:assert/strict'
import { applyScript, parseHashes, plan } from '../scripts/publish.mjs'

test('publishing uploads changes and deletes only stale assets', () => {
  const local = new Map([['index.html', 'new'], ['sunset.png', 'same'], ['assets/b.js', 'b']])
  const remote = new Map([['index.html', 'old'], ['sunset.png', 'same'], ['assets/a.js', 'a'], ['.htaccess', 'x']])
  assert.deepEqual(plan(local, remote), { upload: ['assets/b.js', 'index.html'], remove: ['assets/a.js'] })
})

test('publishing refuses file names that are unsafe in a shell', () => {
  for (const name of ['assets/a b.js', 'assets/$(x).js', 'assets/../../x'])
    assert.throws(() => plan(new Map(), new Map([[name, 'a']])), /Unexpected file name/)
})

test('publishing reads remote hashes', () => {
  const hash = 'a'.repeat(64)
  assert.deepEqual([...parseHashes(hash + '  ./assets/a.js\n')], [['assets/a.js', hash]])
})

test('publishing replaces index.html after other files and before deletions', () => {
  const script = applyScript({ upload: ['index.html', 'sunset.png'], remove: ['assets/a.js'] }, new Map())
  const order = ['paper/sunset.png', 'paper/index.html', 'rm -f trickypig/paper/assets/a.js'].map((s) => script.indexOf(s))
  assert.ok(order[0] > 0 && order[0] < order[1] && order[1] < order[2])
})
