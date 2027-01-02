import { dist } from '../battle.js'
import { leaving, passageOn } from '../clearings/layout.js'
import { canOpenGate } from '../gate.js'
import { beaten, bellOrder, count, destination, pathOpen, progress, zones } from '../story.js'
import { session } from './session.js'
import { sidePractice } from './save.js'
import { repaired } from '../millRepair.js'
import { jammed } from '../clearings/post/layout.js'
import { levels } from '../side/levels/index.js'
import { sideExit } from '../side/exits.js'
import { onSpillway } from '../side/levels/river/area.js'

// Point the quest marker at the closest thing that moves the current goal along.
export function findTarget() {
  const { p, world } = session,
    i = p.zone,
    type = progress(p)[2]
  const options =
    type === 'enemy' || zones[i].boss === type
      ? world.enemies.filter((f) => f.hp && (type === 'enemy' ? f.type !== 'bat' : f.type === type))
      : world.items.filter(
          (o) =>
            o.type === type &&
            (i !== 0 || type !== 'path' || o.path === 'market') &&
            !p.flags[o.id] &&
            (o.type !== 'chime' || o.n === bellOrder(i, count(p, 'chime'))),
        )
  session.target = options.sort((a, b) => dist(a, p) - dist(b, p))[0]
}

// Whether the smith's letter is lying in this mailbox, free to take.
export const sealedLetter = (p, o) => o.n === jammed && p.flags.postbox && !p.flags.smithFold

// What the area is keeping back for now.
const withheld = (p, type) => zones[p.zone].clearing?.withheld?.(p, session.battle?.hero).includes(type)

// The very next place along a path: the road it runs along, if it has one.
const beyond = o => zones[(zones[session.p.zone].passage?.path === o.path ? null : passageOn(o.path)) ?? o.to].name

// Find the closest item in reach. Returns the prompt for it.
export function findNear() {
  const { p, world } = session,
    i = p.zone,
    type = progress(p)[2]
  const verbs = {
    bram: 'Talk to Bram',
    pip: 'Talk to Pip',
    miller: 'Talk to the miller',
    bell: 'Ring bell',
    well: 'Rest at fountain',
    lamp: zones[i].inkLamps ? 'Silence lantern' : 'Light lantern',
    page: 'Read lost page',
    chest: 'Open chest',
    chime: 'Ring bell',
    gate: 'Enter ' + zones[destination(i)]?.name,
    letter: 'Take letter',
    fork: 'Read blue signpost',
    path: 'Enter',
    apple: 'Eat golden apple',
    ember: 'Gather ember',
    mailbox: 'Look in mailbox',
    grate: repaired(p) ? undefined : 'Inspect the sash',
    starfall: 'Read the carving',
    boat: 'Look at the paper boat',
    sundial: 'Read the sundial',
    miner: 'Talk to the miner',
    rush: 'Light the rush',
    drafts: 'Read the lining of the nest',
    milestone: 'Read the milestone',
    sedge: 'Talk to Sedge',
    teasel: 'Talk to Teasel',
    dace: 'Talk to Mr. Dace',
    snail: 'Hand over the letter',
    ledger: 'Read the ledger',
    sealed: 'Take the sealed letter',
    mooring: 'Cast off',
    notice: 'Read the notice',
    kettle: 'Put the kettle on',
    withy: 'Talk to Withy',
    guardian: p.flags.sunLeaf && !p.flags.foxMemory ? 'Show the fox the leaf' : 'Talk to the fox',
    snowbells: 'Ring the snowbells',
    cairn: 'Look across the ice',
    oona: 'Talk to Oona',
    waystar: 'Light the waystar',
    sunLeaf: p.flags.sunLeaf ? undefined : 'Hold the leaf to the light',
  }
  if (zones[i].from !== undefined)
    verbs.gate = p.flags[zones[i].relic] ? 'Return to main road' : 'Claim relic'
  if (zones[i].sideView) {
    const way = !sidePractice && session.battle.hero.floor && sideExit(i, p.s, session.battle.hero.floor)
    if (way) {
      session.near = world.items.find(o => o.path === way.path)
      return 'Enter ' + beyond(way)
    }
    const chest = session.battle.nearChest() && world.items.find(o => o.type === 'chest' && !p.flags[o.id])
    if (chest) {
      session.near = chest
      return verbs.chest
    }
    const kiln = session.battle.nearKiln()
    if (kiln) {
      session.near = world.items.filter(o => o.type === 'kiln')[kiln.id]
      return 'Light the kiln'
    }
    if (sidePractice && zones[i].offRoad && session.battle.hero.won && session.battle.nearBell()) {
      session.near = world.items.find(o => o.type === 'bell')
      return 'Cross again'
    }
    if (onSpillway(p)) {
      const hero = session.battle.hero
      const landing = p.s >= zones[i].length + 1.2 || (hero.won && session.battle.nearBell())
      const path = p.s <= 1 ? 'spillway' : landing ? 'paddleLanding' : null
      session.near = hero.floor && path ? world.items.find(o => o.path === path) : null
      if (session.near) return 'Enter ' + beyond(session.near)
      if (hero.won) return
    }
    session.near = session.battle.nearBell() ? world.items.find(o => o.type === type) : null
    if (!session.near) return
    if (type === 'bell') return levels[zones[i].sideView].verb ?? 'Strike the bell'
    return sidePractice ? 'Cross again' : verbs.gate
  }
  if (!canOpenGate(p, type)) verbs.gate = 'Check locked gate'
  const speaker = session.battle.hero.speaker
  if (speaker && dist(p, speaker) < 3.2) {
    session.near = speaker
    return speaker.prompt
  }
  // The chest below the bridge is in reach only from the landing.
  const elevation = zones[i].clearing?.elevation
  // Boats drift past, so the scenery keeps their places on the hero.
  session.near = [...world.items, ...session.battle.hero.boats ?? []]
    .filter(
      (o) =>
        verbs[o.type] && !withheld(p, o.type) &&
        (!elevation || Math.abs(elevation(o.x, o.s) - elevation(p.x, p.s)) < 1) &&
        (!p.flags[o.id] || o.type === 'bram' || o.type === 'pip') &&
        (o.type === 'path' ? pathOpen(p, o.path) && leaving(p, o, session.battle.hero.angle) :
          dist(o, p) < (o.type === 'well' ? 3.2 : o.type === 'mooring' ? 4 : o.type === 'gate' ? (zones[i].gateWidth ?? zones[i].width) : 2.55)),
    )
    .sort((a, b) => dist(a, p) - dist(b, p))[0]
  if (session.near?.type === 'path') return 'Enter ' + beyond(session.near)
  if (session.near?.type === 'mailbox' && sealedLetter(p, session.near)) return 'Take the sealed letter'
  return verbs[session.near?.type]
}

// Screen-relative directions also work when a shop or the edge of a phone hides the marker. `yaw` is how far
// the camera has turned.
export function villageBearing(p, target, yaw = 0) {
  const angle = Math.atan2(target.x - p.x, target.s - p.s) - yaw
  const octant = Math.round(Math.atan2(Math.sin(angle), Math.cos(angle)) * 4 / Math.PI)
  return ['↓', '↙', '←', '↖', '↑', '↗', '→', '↘', '↓'][octant + 4]
}

// The way to the target, in words.
export function directions() {
  const { p, target } = session
  if (onSpillway(p)) return 'The mill is on the left and the pond is on the right. Ring the bell for a dry crossing.'
  const { sideView } = zones[p.zone]
  if (sideView) return levels[sideView].directions
  if (!target) return beaten(p, 'heron') && !p.finished ? 'Travel home using the map.' : ''
  const delta = target.s - p.s
  if (zones[p.zone].diorama) {
    const steps = Math.round(dist(p, target))
    return steps <= 2 ? 'You’re here.' : villageBearing(p, target, session.world.yaw) + ' About ' + steps + ' paces ' + (p.zone ? 'away.' : 'across the village.')
  }
  return Math.abs(delta) < 2.5
    ? Math.abs(target.x - p.x) < 2
      ? 'You’re here.'
      : target.x > p.x
        ? 'Look to your right.'
        : 'Look to your left.'
    : Math.round(Math.abs(delta)) + ' paces ' + (delta < 0 ? 'back toward the entrance.' : 'up the path.')
}
