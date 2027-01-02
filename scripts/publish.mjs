// Publishes the game to https://paper.trickypig.com/.
//   npm run publish:site              test, build and preview; writes nothing to the server
//   npm run publish:site -- --push    the same, then upload and check the live site
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(import.meta.dirname, '..')
const dist = join(root, 'dist')
const site = 'https://paper.trickypig.com/'
// Relative to the ssh home folder, because RemoteCommand (which enters trickypig/) is turned off.
const target = 'trickypig/paper'
const staging = 'trickypig/.paper-upload'
// The host entry in ~/.ssh/config sets a RemoteCommand and a TTY, which block scripted commands.
const sshArgs = ['-T', '-o', 'RemoteCommand=none', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=20', 'trickypig']
// The offline copy is for opening from disk; the site doesn't use it.
const localOnly = ['Paperworld.html', 'GeodeKing.html', 'MosswaterRiver.html', 'SleepingSentinel.html', 'QuarryCamp.html', 'CuttingFloor.html', 'HighCrane.html', 'FoxShrine.html', 'SnowbellPass.html', 'WhiteRoad.html', 'HighlandVillage.html', 'HangingGlacier.html', 'HogbackLedge.html', 'SlateSteps.html', 'BrokenRidge.html', 'StarPit.html', 'StarPit2.html', 'StarPit3.html', 'RushlightLanding.html', 'StiltWalk.html', 'HighBoards.html', 'Heronry.html', 'SoddenMile.html', 'PostmansFord.html', 'LongPunt.html', 'BlottingBeds.html']

// Only stale build files in assets/ are ever deleted; anything else on the server is left alone.
export function plan(local, remote) {
  const upload = [...local.keys()].filter((file) => local.get(file) !== remote.get(file)).sort()
  const remove = [...remote.keys()].filter((file) => file.startsWith('assets/') && !local.has(file)).sort()
  for (const file of [...upload, ...remove])
    if (!/^[\w][\w./-]*$/.test(file) || file.includes('..')) throw new Error('Unexpected file name: ' + file)
  return { upload, remove }
}

export function parseHashes(text) {
  return new Map(
    [...text.matchAll(/^([0-9a-f]{64}) [ *]\.\/(.+)$/gm)].map(([, hash, file]) => [file, hash]),
  )
}

// Unpack beside the site, check every file arrived intact, then move into place with index.html last.
export function applyScript({ upload, remove }, hashes, to = target, temp = staging) {
  const pages = [...upload.filter((f) => f !== 'index.html'), ...upload.filter((f) => f === 'index.html')]
  const sums = upload.map((file) => `${hashes.get(file)}  ${temp}/${file}`).join('\\n')
  return [
    'set -e',
    `test -d ${to}`,
    `rm -rf ${temp}`,
    `mkdir ${temp}`,
    `trap 'rm -rf ${temp}' EXIT`,
    `tar -xmf - -C ${temp}`,
    ...(upload.length ? [`printf '${sums}\\n' | sha256sum -c --quiet -`] : []),
    `mkdir -p ${to}/assets`,
    `chmod 755 ${to}/assets`,
    ...pages.flatMap((file) => [`chmod 644 ${temp}/${file}`, `mv -f ${temp}/${file} ${to}/${file}`]),
    ...remove.map((file) => `rm -f ${to}/${file}`),
  ].join('\n')
}

function run(command, args, { input, shell } = {}) {
  return new Promise((done, fail) => {
    const child = spawn(command, args, { cwd: root, shell, stdio: [input ? 'pipe' : 'ignore', 'pipe', 'pipe'] })
    let out = ''
    let log = ''
    child.stdout.on('data', (data) => ((out += data), (log += data)))
    child.stderr.on('data', (data) => (log += data))
    child.on('error', fail)
    child.on('close', (code) =>
      code === 0 ? done(out) : fail(new Error(`${command} failed (exit ${code}):\n${log.trim()}`)),
    )
    if (input) {
      child.stdin.on('error', () => {}) // The exit code reports a dropped connection.
      input.pipe(child.stdin)
    }
  })
}

const ssh = (script, input) => run('ssh', [...sshArgs, script], { input })

function localHashes() {
  const files = readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(dist.length + 1).replaceAll('\\', '/'))
    .filter((file) => !localOnly.includes(file))
  return new Map(
    files.map((file) => [file, createHash('sha256').update(readFileSync(join(dist, file))).digest('hex')]),
  )
}

async function upload(changes, hashes) {
  const tar = spawn('tar', ['-cf', '-', ...changes.upload], { cwd: dist, stdio: ['ignore', 'pipe', 'inherit'] })
  const packed = new Promise((done, fail) => {
    tar.on('error', fail)
    tar.on('close', (code) => (code === 0 ? done() : fail(new Error('tar failed (exit ' + code + ')'))))
  })
  await Promise.all([packed, ssh(applyScript(changes, hashes), tar.stdout)])
}

async function checkLive(hashes) {
  const results = await Promise.all(
    [...hashes].map(async ([file, hash]) => {
      const url = site + (file === 'index.html' ? '' : file)
      try {
        const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(60000) })
        const body = Buffer.from(await response.arrayBuffer())
        if (!response.ok) return `${url} returned ${response.status}`
        if (createHash('sha256').update(body).digest('hex') !== hash) return `${url} differs from the build`
      } catch (error) {
        return `${url}: ${error.cause?.message || error.message}`
      }
    }),
  )
  const problems = results.filter(Boolean)
  if (problems.length) throw new Error('Files were uploaded, but the live check failed:\n  ' + problems.join('\n  '))
}

async function main(args) {
  const unknown = args.filter((arg) => arg !== '--push')
  if (unknown.length) throw new Error('Unknown option: ' + unknown.join(' ') + '. The only option is --push.')

  console.log('Testing and building...')
  const [changed] = await Promise.all([
    run('git', ['status', '--porcelain']),
    run('npm test', [], { shell: true }),
    run('npm run build', [], { shell: true }),
  ])
  if (changed) console.log('\nWarning: uncommitted changes will be included:\n' + changed.trimEnd())

  const hashes = localHashes()
  for (const needed of ['index.html', 'sunset.png', 'sentinel.png', 'chapel.png', 'cave.png', 'clouds.png', 'reeds.png'])
    if (!hashes.has(needed)) throw new Error('The build is missing ' + needed)
  if (![...hashes.keys()].some((file) => /^assets\/.+\.js$/.test(file))) throw new Error('The build has no script')

  const remote = await ssh(`cd ${target} && find . -type f -exec sha256sum {} +`)
  const changes = plan(hashes, parseHashes(remote))
  console.log(`\n${changes.upload.length} to upload, ${changes.remove.length} to delete in ${target}/`)
  for (const file of changes.upload) console.log('  + ' + file)
  for (const file of changes.remove) console.log('  - ' + file)

  if (!args.includes('--push')) return console.log('\nPreview only. Nothing was written to the server.')
  if (changes.upload.length || changes.remove.length) {
    console.log('\nUploading...')
    // tar refuses to make an empty archive, so a delete-only publish resends index.html.
    if (!changes.upload.length) changes.upload.push('index.html')
    await upload(changes, hashes)
  }
  await checkLive(hashes)
  console.log(`\nLive and verified: ${site}`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  main(process.argv.slice(2)).catch((error) => {
    console.error('\n' + error.message)
    process.exitCode = 1
  })
