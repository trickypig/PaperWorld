import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { zones, points, initial, center, foes, destination } from '../src/story.js'
import { passageOn } from '../src/clearings/layout.js'
import { levels } from '../src/side/levels/index.js'
import { jammed, mailboxes } from '../src/clearings/post/layout.js'

const server = await preview({ preview: { host: '127.0.0.1', port: 4199 } })
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const errors = []
  const page = await browser.newPage({ viewport: { width: 720, height: 425 } })
  page.setDefaultTimeout(60000)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    const data = sessionStorage.getItem('seed')
    if (data) localStorage.setItem('paperworld-1', data)
  })
  const press = (key) => page.keyboard.press(key)
  const read = (selector) => page.locator(selector).innerText()
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('paperworld-1')))
  async function walkToBram() {
    // Release the movement key in the same frame that the conversation becomes available.
    // On software WebGL the next browser automation command can arrive several frames later.
    await page.evaluate(() => {
      const prompt = document.querySelector('#interact')
      const observer = new MutationObserver(() => {
        if (prompt.hidden || !prompt.textContent.includes('Bram')) return
        window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }))
        window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyD' }))
        observer.disconnect()
      })
      observer.observe(prompt, { attributes: true, childList: true })
    })
    await page.keyboard.down('d')
    await page.keyboard.down('w')
    await page.waitForSelector('#interact')
    await page.keyboard.up('w')
    await page.keyboard.up('d')
    assert.match(await read('#interact'), /Bram/)
    await press('e')
  }
  async function load(zone, s, options = {}) {
    const state = { ...initial(), zone, s, x: center(zone, s), unlocked: Math.min(zone, 8), ...options }
    // Without a difficulty this is an older save, which plays on Easy.
    delete state.difficulty
    await page.evaluate((data) => sessionStorage.setItem('seed', JSON.stringify(data)), state)
    await page.reload()
    await page.waitForSelector('#loading', { state: 'hidden' })
    assert.equal(await read('h1'), zones[zone].name)
  }
  // Turn the knight toward a way out until its prompt shows.
  async function face({ dx, ds }) {
    const key = dx ? (dx > 0 ? 'd' : 'a') : ds > 0 ? 'w' : 's'
    await page.keyboard.down(key)
    await page.waitForSelector('#interact[data-action^="Enter "]:not([hidden])')
    await page.keyboard.up(key)
  }
  for (const [name, title, hearts] of [['river', 'Mosswater River', false], ['sentinel', 'The Sleeping Sentinel', true]]) {
    await page.goto(server.resolvedUrls.local[0] + '?practice=' + name)
    await page.waitForSelector('#loading', { state: 'hidden' })
    assert.equal(await read('h1'), title)
    assert.equal(await page.locator('#life').isVisible(), hearts)
    assert.equal(await saved(), null)
  }
  assert.deepEqual(errors, [])
  console.log('Side-scrolling practice passed')
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForSelector('#loading', { state: 'hidden' })
  await walkToBram()
  assert.match(await read('#caption'), /Bram/)
  await press('e')
  assert.match(await read('#panel'), /Easy[^]*◆ Normal[^]*Hard/)
  if (process.env.SCREENSHOT) await page.screenshot({ path: process.env.SCREENSHOT })
  await page.getByRole('button', { name: 'Hard' }).click()
  assert.ok(await page.locator('#overlay').isHidden())
  assert.equal((await saved()).difficulty, 'hard')
  await press('i')
  assert.match(await read('#panel'), /Sun tonics/)
  await press('Escape')
  await page.reload()
  await page.waitForSelector('#loading', { state: 'hidden' })
  assert.equal(await read('#coins'), '8')
  assert.match(await read('#quest'), /Lantern Wood/)
  await press('Escape')
  await page.getByRole('button', { name: /Difficulty.*Hard/ }).click()
  await page.getByRole('button', { name: 'Easy' }).click()
  assert.ok(await page.getByRole('button', { name: /Difficulty.*Easy/ }).isVisible())
  assert.equal((await saved()).difficulty, 'easy')
  await press('Escape')
  await press('m')
  assert.ok(await page.getByRole('button', { name: /Glowcap Grotto/ }).isDisabled())
  await press('Escape')
  console.log('Walking, dialogue, difficulty, satchel and save recovery passed')
  await load(0, 0, { coins: 120 })
  await press('i')
  const bladePreview = page.locator('.sword-preview svg')
  const sharpen = page.getByRole('button', { name: /Sharpen blade/ })
  assert.match(await read('#panel'), /Papersteel/)
  const designs = new Set([await bladePreview.innerHTML()])
  for (const name of ['Frostbite', 'Briar', 'Nightfall', 'Sunfire']) {
    await sharpen.click()
    assert.ok((await read('#panel')).includes(name))
    designs.add(await bladePreview.innerHTML())
  }
  assert.equal(await sharpen.count(), 0)
  assert.equal((await saved()).coins, 0)
  assert.equal((await saved()).difficulty, 'easy')
  await page.evaluate(() => sessionStorage.removeItem('seed'))
  await page.reload()
  await page.waitForSelector('#loading', { state: 'hidden' })
  await press('i')
  assert.match(await read('#panel'), /Sunfire/)
  const pip = points(0).find((o) => o.type === 'pip')
  const pages = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [i + 'page', true]))
  await load(0, pip.s, { x: pip.x, flags: pages, damage: 5 })
  await press('e')
  assert.equal((await saved()).damage, 6)
  await press('e')
  await press('i')
  assert.match(await read('#panel'), /Dawnstar/)
  designs.add(await bladePreview.innerHTML())
  assert.equal(designs.size, 6)
  console.log('Sword upgrades, previews, save recovery and Pip’s reward passed')
  const approach = zones[0].length - 3
  await load(0, approach, { flags: { bram: true } })
  assert.ok(await page.locator('#interact').isHidden())
  await page.keyboard.down('w')
  await press('k')
  await page.evaluate(async () => {
    for (let n = 0; n < 12; n++) await new Promise(requestAnimationFrame)
    window.dispatchEvent(new Event('blur'))
  })
  await page.keyboard.up('w')
  const stopped = (await saved()).s
  assert.ok(stopped > approach && stopped < zones[0].length - 1)
  const bell = points(0).find((o) => o.type === 'bell')
  await load(0, bell.s - 1, { x: bell.x, flags: { bram: true } })
  await press('e')
  assert.ok((await saved()).flags.bell)
  await load(0, 3.4, { x: -13, flags: { bram: true } })
  assert.match(await read('#quest'), /East to Lantern Wood\s*→/)
  await load(28, 12, { x: 6, unlocked: 0 })
  await press('e')
  assert.equal(await read('#caption'), 'The miller')
  await press('e')
  // Exercise the real prompts and saved arrivals on every path in both directions.
  const clearedRoad = Object.fromEntries(foes(passageOn('flourRoad'), 27).map(f => [f.id, true]))
  let previous = { ...initial(), hp: 2, potions: 0, cleared: clearedRoad }
  for (const to of [27, 28, 27, 0, 20, 21, 23, 22, 20, 0, 20, 22, 23, 1, 21, 1, 23, 21, 20, 24, 25, 21, 25, 26, 1, 26, 25, 24, 20]) {
    const from = previous.zone
    const exit = points(from).find(o => o.to === to)
    await load(from, exit.s, { ...previous, x: exit.x, s: exit.s })
    const road = zones.find(z => z.passage?.path === exit.path)?.name
    await face(exit)
    assert.equal(await page.locator('#interact').getAttribute('data-action'), 'Enter ' + (road ?? zones[to].name))
    if (from === 22 || from === 27) await page.locator('#interact').click()
    else await press('e')
    if (road) {
      assert.equal(await read('h1'), road)
      // Turn around on the spot to go back.
      assert.ok(await page.locator('#interact').isHidden())
      await face({ dx: 0, ds: -1 })
      assert.equal(await page.locator('#interact').getAttribute('data-action'), 'Enter ' + zones[from].name)
      const { hp, potions } = await saved()
      assert.deepEqual([hp, potions], [2, 0])
      // The unnamed road stays off the map, and leaving returns the knight to the last exit.
      await press('m')
      assert.equal(await page.getByRole('button', { name: road }).count(), 0)
      await press('Escape')
      if (exit.path === 'flourRoad') {
        await page.keyboard.down('w')
        await page.waitForSelector('#interact[data-action="Enter ' + zones[to].name + '"]:not([hidden])')
        await page.keyboard.up('w')
        await press('e')
        previous = await saved()
        assert.equal(previous.zone, to)
        assert.ok(previous.paths.flourRoad && previous.marks[to])
        assert.deepEqual([previous.hp, previous.potions, previous.unlocked], [2, 0, 0])
        continue
      }
      await page.evaluate(() => sessionStorage.removeItem('seed'))
      await page.reload()
      await page.waitForSelector('#loading', { state: 'hidden' })
      assert.equal(await read('h1'), zones[from].name)
      previous = { ...await saved(), zone: to, paths: { ...previous.paths, [exit.path]: true } }
      const { arrival } = points(to).find(o => o.path === exit.path)
      Object.assign(previous, { x: arrival.x, s: arrival.s, check: arrival.s, entrance: exit.path, origin: null })
      continue
    }
    assert.equal(await read('h1'), zones[to].name)
    previous = await saved()
    assert.equal(previous.zone, to)
    assert.ok(previous.paths[exit.path])
    assert.deepEqual([previous.hp, previous.potions], [2, 0])
  }
  await press('m')
  assert.equal(await page.locator('.east-map i').count(), 14)
  assert.ok(await page.getByRole('button', { name: /Mosswater Mill/ }).isDisabled())
  await page.getByRole('button', { name: 'Frog Pool' }).click()
  assert.equal(await read('h1'), 'Frog Pool')
  console.log('Village boundaries, fourteen two-way paths, map discovery and travel passed')
  // Knock open the jammed mailbox while the wind pulls at it, then show Pip the letter.
  const [boxX, boxS] = mailboxes[jammed]
  await load(26, boxS - 1.7, { x: boxX, flags: { bram: true } })
  await press('e')
  assert.match(await read('#toast'), /Stuck fast/)
  for (let n = 0; n < 20 && !(await saved()).flags.postbox; n++) {
    await press('j')
    await page.waitForTimeout(1050)
  }
  assert.ok((await saved()).flags.postbox)
  assert.equal(await page.locator('#interact').getAttribute('data-action'), 'Take the sealed letter')
  await press('e')
  assert.match(await read('#panel'), /first fold/)
  await press('e')
  const { flags: carried } = await saved()
  assert.ok(carried.smithFold)
  await press('q')
  assert.match(await read('#panel'), /1 of 3 found/)
  await press('Escape')
  const binder = points(0).find(o => o.type === 'pip')
  await load(0, binder.s - 1, { x: binder.x, flags: carried })
  await press('e')
  assert.match(await read('#panel'), /red anvil/)
  await press('e')
  assert.ok((await saved()).flags.pipSmith)
  console.log('Jammed mailbox, smith’s letter, journal and Pip passed')
  for (const i of [1, 6]) {
    const lamp = points(i).find((o) => o.type === 'lamp')
    const cleared = Object.fromEntries(zones[i].enemies.map((_, n) => [i + '-' + n, true]))
    await load(i, lamp.s - 1.5, { x: lamp.x + (i === 1 ? 1.5 : -1.5), cleared })
    assert.match(await read('#interact'), i === 1 ? /Light lantern/ : /Silence lantern/)
    await press('e')
    assert.ok((await saved()).flags[lamp.id])
    await page.evaluate(() => sessionStorage.removeItem('seed'))
    await page.reload()
    await page.waitForSelector('#loading', { state: 'hidden' })
    assert.match(await read('#quest'), /1 \/ 3/)
    assert.ok(await page.locator('#interact').isHidden())
  }
  console.log('Lighting, silencing and saving quest lanterns passed')
  const spider = foes(1).find((f) => f.type === 'spider')
  const cleared = Object.fromEntries(foes(1).filter((f) => f.id !== spider.id).map((f) => [f.id, true]))
  await load(1, spider.s - 7, { cleared })
  // Stand still for the web, take one bite while pinned, then counterattack once free.
  await page.keyboard.down('j')
  await page.waitForFunction((id) => JSON.parse(localStorage.getItem('paperworld-1')).cleared[id], spider.id)
  await page.keyboard.up('j')
  const victory = await saved()
  assert.equal(victory.hp, 4)
  assert.equal(victory.webbed, undefined)
  console.log('Spider encounter, counterattack and saved victory passed')
  const boar = foes(1).find((f) => f.type === 'boar')
  await load(1, boar.s - 6, {
    x: -3.5,
    cleared: Object.fromEntries(foes(1).filter((f) => f.id !== boar.id).map((f) => [f.id, true])),
  })
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('paperworld-1')).hp === 3)
  const impact = await saved()
  assert.ok(impact.s < boar.s - 7 && impact.x < -3.5)
  console.log('Bramble Boar charge and knockback passed')
  const bat = foes(6).find((f) => f.type === 'bat')
  await load(6, bat.s, {
    damage: 5,
    // An old save with every moth cleared should still see the new Bat.
    cleared: Object.fromEntries(zones[6].enemies.map((_, n) => ['6-' + n, true])),
  })
  assert.ok(!(await saved()).cleared[bat.id])
  await page.keyboard.down('j')
  await page.waitForFunction((id) => JSON.parse(localStorage.getItem('paperworld-1')).cleared[id], bat.id)
  await page.keyboard.up('j')
  console.log('Bat swoop, sword hit and saved victory passed')
  for (const i of [2, 3, 5, 7]) {
    await load(i, 0)
    assert.ok((await read('#quest')).includes(zones[i].title))
  }
  console.log('Mill, bridge, garden and nave loaded')
  const river = destination(2), riverBell = levels.river.bell
  await load(2, zones[2].length - 2, {
    cleared: Object.fromEntries(foes(2).map(f => [f.id, true])), damage: 3, coins: 13,
  })
  assert.match(await read('#interact'), /Enter Mosswater River/)
  await press('e')
  assert.equal(await read('h1'), 'Mosswater River')
  assert.ok(await page.locator('#jump').isVisible())
  assert.equal((await saved()).zone, river)
  await press('m')
  assert.ok(await page.getByRole('button', { name: /The Long Bridge/ }).isDisabled())
  await press('Escape')
  await press('q')
  assert.match(await read('#panel'), /Strike the bell/)
  await press('Escape')
  await load(river, riverBell.x, { unlocked: river, check: riverBell.x, coins: 13, damage: 3 })
  await page.evaluate(() => sessionStorage.removeItem('seed'))
  assert.match(await read('#interact'), /Strike the bell/)
  await press('j')
  await page.waitForSelector('#interact:has-text("Enter The Long Bridge")')
  await page.reload()
  await page.waitForSelector('#loading', { state: 'hidden' })
  assert.match(await read('#interact'), /Enter The Long Bridge/)
  await press('e')
  assert.equal(await read('h1'), 'The Long Bridge')
  assert.ok(await page.locator('#jump').isHidden())
  const crossed = await saved()
  assert.equal(crossed.unlocked, 3)
  assert.equal(crossed.coins, 13)
  assert.equal(crossed.damage, 3)
  console.log('Mill exit, river map lock, bell save and bridge entry passed')
  const guardian = destination(3), climb = levels.sentinel
  const [hand] = climb.ledges.filter(l => l.checkpoint)
  await load(3, zones[3].length - 2, {
    unlocked: 3, flags: Object.fromEntries(points(3).filter(o => o.type === 'chime').map(o => [o.id, true])),
  })
  assert.match(await read('#interact'), /Enter The Sleeping Sentinel/)
  await press('e')
  assert.equal(await read('h1'), 'The Sleeping Sentinel')
  assert.ok(await page.locator('#jump').isVisible())
  assert.equal((await saved()).unlocked, guardian)
  await press('q')
  assert.match(await read('#panel'), /snore/)
  await press('Escape')
  await load(guardian, hand.x, { unlocked: guardian, check: hand.x, hp: 2 })
  await page.evaluate(() => sessionStorage.removeItem('seed'))
  assert.equal(await page.locator('#hearts .lost').count(), 3)
  await page.keyboard.down('a')
  await page.waitForFunction(() => document.querySelectorAll('#hearts .lost').length === 4)
  await page.keyboard.up('a')
  assert.equal((await saved()).hp, 1)
  await page.keyboard.down('a')
  await page.waitForSelector('#overlay')
  await page.keyboard.up('a')
  assert.equal(await read('#caption'), 'A crease in the tale')
  await page.getByRole('button', { name: /Rise at the last checkpoint/ }).click()
  assert.equal(await read('h1'), 'The Sleeping Sentinel')
  const risen = await saved()
  assert.equal(risen.hp, 5)
  assert.equal(risen.check, hand.x)
  assert.ok(Math.abs(risen.s - hand.x) < 1)
  await load(guardian, climb.bell.x, { unlocked: guardian, check: climb.bell.x })
  await press('j')
  await page.waitForSelector('#interact:has-text("Enter Sentinel Vale")')
  await press('e')
  assert.equal(await read('h1'), 'Sentinel Vale')
  assert.equal((await saved()).unlocked, 4)
  console.log('Bridge exit, falls, defeat, lantern return and vale entry passed')
  for (const i of [9, 10, 11]) {
    const z = zones[i],
      fork = points(z.from).find((o) => o.type === 'fork')
    await load(z.from, fork.s, { x: fork.x + 0.4 })
    await press('e')
    assert.equal(await read('#caption'), z.name)
    await press('e')
    assert.equal(await read('h1'), z.name)
    const fromFork = await saved()
    assert.ok(fromFork.marks[i])
    assert.equal(fromFork.unlocked, z.from)
    const cleared = Object.fromEntries(z.enemies.map((_, n) => [i + '-' + n, true]))
    let flags = { '10chime0': true, '10chime1': true, '10chime2': true }
    if (i === 9) {
      const embers = points(i).filter((o) => o.type === 'ember')
      flags = {}
      for (const [j, ember] of embers.entries()) {
        // Reproduce the old save on the second stop, then continue with the actual saved flags.
        if (j === 1) flags = { '9ember': true }
        await load(i, ember.s, { x: ember.x, cleared, flags })
        assert.ok((await read('#quest')).includes(j + ' / 3'))
        assert.match(await read('#interact'), /Gather ember/)
        await press('e')
        flags = (await saved()).flags
        assert.equal(flags['9ember'], undefined)
        assert.ok(flags[ember.id])
        assert.equal(await page.locator('#interact').isVisible(), false)
      }
      assert.match(await read('#quest'), /Claim the Ember brooch/)
    }
    await load(i, z.length - 1, { marks: { [i]: true }, cleared, flags, unlocked: z.from })
    await press('e')
    assert.equal(await read('#caption'), z.relic)
    await press('e')
    assert.equal(await read('h1'), zones[z.from].name)
    assert.ok((await saved()).flags[z.relic])
    console.log(z.name, 'signpost, reward and return passed')
  }
  await load(8, 28.8, { hearts: 3, hp: 8, damage: 5, flags: { 'Moon clasp': true } })
  await page.keyboard.down('j')
  await page.waitForSelector('#overlay')
  await page.keyboard.up('j')
  assert.equal(await read('#caption'), 'The fallen crown')
  assert.ok(await page.getByRole('button', { name: 'Explore the Crystal Caves' }).isEnabled())
  await press('e')
  assert.equal(await read('h1'), zones[0].name)
  assert.ok((await saved()).flags['8heron'])
  await walkToBram()
  assert.equal(await read('#caption'), 'A new dawn')
  assert.ok((await saved()).finished)
  console.log('Crowned Heron combat and ending passed')
  await press('e')
  await press('m')
  assert.ok(await page.getByRole('button', { name: /Echo Narrows/ }).isDisabled())
  assert.ok(await page.getByRole('button', { name: /Cloudbell Walk/ }).isDisabled())
  await page.getByRole('button', { name: /Glowcap Grotto/ }).click()
  assert.equal(await read('h1'), zones[12].name)
  assert.match(await read('#quest'), /Light the three cave lanterns/)
  const flags = (await saved()).flags
  for (const o of points(12)) if (o.type === 'lamp') flags[o.id] = true
  const caveCleared = Object.fromEntries([12, 13, 14].flatMap(foes)
    .filter(f => f.type !== 'king' && f.type !== 'bat').map(f => [f.id, true]))
  for (const i of [12, 13]) {
    await load(i, zones[i].length - 2, { flags, finished: true, cleared: caveCleared })
    assert.match(await read('#interact'), /Enter/)
    await press('e')
    assert.equal(await read('h1'), zones[i + 1].name)
    assert.ok((await saved()).marks[i + 1])
    assert.equal((await saved()).unlocked, 8)
  }
  const king = foes(14).find(f => f.type === 'king')
  await load(14, king.s - 2, { hearts: 3, hp: 8, damage: 5, flags, cleared: caveCleared })
  await page.keyboard.down('j')
  await page.waitForSelector('#overlay')
  await page.keyboard.up('j')
  assert.equal(await read('#caption'), 'Crystal Caves complete')
  assert.ok(await page.getByRole('button', { name: /Continue to Cloudbell Walk/ }).isEnabled())
  const complete = await saved()
  assert.ok(complete.flags['14king'] && complete.cleared[king.id])
  await load(14, zones[14].length - 2, { flags: complete.flags, cleared: complete.cleared })
  assert.match(await read('#interact'), /Cloudbell Walk/)
  await press('e')
  assert.equal(await read('h1'), zones[15].name)
  assert.match(await read('#quest'), /Ring the bells/)
  console.log('Cave unlock, both crossings, Geode King combat and ascent passed')
  const skyFlags = complete.flags
  const skyCleared = Object.fromEntries([15, 16, 17].flatMap(foes)
    .filter(f => f.type !== 'roc').map(f => [f.id, true]))
  await load(15, 14, { flags: skyFlags, cleared: skyCleared })
  await page.keyboard.down('w')
  await page.waitForSelector('#hearts .lost')
  await page.keyboard.up('w')
  await press('m')
  assert.ok(await page.getByRole('button', { name: /Squall Strait/ }).isDisabled())
  await press('Escape')
  for (const bell of points(15).filter(o => o.type === 'chime')) {
    await load(15, bell.s - 1.5, { x: bell.x, flags: skyFlags, cleared: skyCleared, finished: true })
    assert.match(await read('#interact'), /Ring bell/)
    await press('e')
    skyFlags[bell.id] = (await saved()).flags[bell.id]
    assert.ok(skyFlags[bell.id])
  }
  for (const i of [15, 16]) {
    await load(i, zones[i].length - 2, { flags: skyFlags, finished: true, cleared: skyCleared })
    assert.match(await read('#interact'), /Enter/)
    await press('e')
    assert.equal(await read('h1'), zones[i + 1].name)
    assert.ok((await saved()).marks[i + 1])
    assert.equal((await saved()).unlocked, 8)
  }
  const roc = foes(17).find(f => f.type === 'roc')
  await load(17, roc.s - 1.8, { hp: 8, hearts: 3, damage: 5, flags: { ...skyFlags, 'Gale feather': true }, cleared: skyCleared })
  await page.keyboard.down('j')
  await page.waitForSelector('#overlay')
  await page.keyboard.up('j')
  assert.equal(await read('#caption'), 'Cloud Isles complete')
  const skyComplete = await saved()
  assert.ok(skyComplete.flags['17roc'] && skyComplete.cleared[roc.id])
  await load(17, zones[17].length - 2, { flags: skyComplete.flags, cleared: skyComplete.cleared })
  assert.match(await read('#interact'), /Badger Village/)
  await press('e')
  assert.equal(await read('h1'), zones[0].name)
  assert.match(await read('#quest'), /Bring the crown/)
  console.log('Cloud Isles fall, bells, crossings, Tempest Roc combat and return passed')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
