import { tuning } from './tuning.js'

// `scale` multiplies groups of numbers in tuning.js. 1 leaves them alone.
//   health    enemy health, after the bonus for later areas
//   speed     pursuit, charges, dives and projectiles
//   windup    warning time before an attack. Lower is harder.
//   cooldown  pauses between attacks and openings after a charge. Lower is harder.
//   gold      gold from enemies and chests
// `enemies` replaces single values. Set damage here, since hearts don't divide.
// The Foreman runs his own encounter. Warnings and stuck times are in
// seconds, charge speed in metres per second, and damage in hearts.
export const difficulties = {
  // Easy is the balance written in tuning.js.
  easy: {
    name: 'Easy',
    summary: 'A gentle adventure with forgiving monsters.',
    foreman: { warning: 1.8, chargeSpeed: 12, stuck: 3.5, damage: 1 },
    scale: { health: 1, speed: 1, windup: 1, cooldown: 1, gold: 1 },
    enemies: {},
  },
  normal: {
    name: 'Normal',
    summary: 'Tougher, faster monsters. Expect to dodge.',
    foreman: { warning: 1.35, chargeSpeed: 15, stuck: 3, damage: 1 },
    scale: { health: 1.3, speed: 1.15, windup: 0.85, cooldown: 0.8, gold: 1 },
    enemies: {
      stone: { damage: 2 },
      heron: { damage: 3 },
      king: { damage: 3 },
    },
  },
  hard: {
    name: 'Hard',
    summary: 'Relentless monsters, crushing blows and less gold.',
    foreman: { warning: 0.95, chargeSpeed: 19, stuck: 2.5, damage: 2 },
    scale: { health: 1.6, speed: 1.3, windup: 0.7, cooldown: 0.65, gold: 0.8 },
    enemies: {
      bellcat: { damage: 2 },
      fox: { damage: 2 },
      stone: { damage: 2 },
      spider: { damage: 2 },
      iceSpider: { damage: 2 },
      boar: { damage: 3 },
      frostRam: { damage: 3 },
      crab: { damage: 3 },
      shovehog: { damage: 1 },
      slateCrab: { damage: 1 },
      snowGolem: { damage: 2 },
      bittern: { damage: 2 },
      swift: { damage: 2 },
      jelly: { damage: 2 },
      stag: { damage: 3 },
      heron: { damage: 4 },
      king: { damage: 4 },
      roc: { damage: 2 },
    },
  },
}

// Scaling never makes a warning shorter than this, so every attack can still be dodged.
export const minWindup = 0.3

const scaling = {
  speed: (value, scale) => value * scale.speed,
  // Crossings and flights get shorter as they speed up, which keeps their distance the same.
  duration: (value, scale) => value / scale.speed,
  windup: (value, scale) => Math.max(Math.min(value, minWindup), value * scale.windup),
  cooldown: (value, scale) => value * scale.cooldown,
  gold: (value, scale) => Math.round(value * scale.gold),
}
const enemyFields = {
  speed: scaling.speed,
  flightSpeed: scaling.speed,
  chargeSpeed: scaling.speed,
  pass: scaling.duration,
  windup: scaling.windup,
  fallTime: scaling.windup,
  wake: scaling.windup,
  cooldown: scaling.cooldown,
  reload: scaling.cooldown,
  rest: scaling.cooldown,
  turnTime: scaling.cooldown,
  gold: scaling.gold,
}

const base = structuredClone(tuning)

// Writes into the existing objects, because other modules hold references to them.
function write(target, source, change = (key, value) => value) {
  for (const [key, value] of Object.entries(source)) {
    if (typeof value === 'object') write(target[key], value, change)
    else target[key] = change(key, value)
  }
}

export const difficultyOf = (name) => (Object.hasOwn(difficulties, name) ? name : 'normal')

// Call this between areas. Enemies already on the road keep the health they started with.
export function setDifficulty(name) {
  const { scale, enemies } = difficulties[difficultyOf(name)]
  write(tuning, base)
  write(tuning.enemies, base.enemies, (key, value) => enemyFields[key]?.(value, scale) ?? value)
  write(tuning.enemies, enemies)
  const { hazards, rewards } = tuning
  hazards.healthScale = scale.health
  hazards.shotSpeed = scaling.speed(base.hazards.shotSpeed, scale)
  hazards.webSpeed = scaling.speed(base.hazards.webSpeed, scale)
  hazards.shotLife = scaling.duration(base.hazards.shotLife, scale)
  rewards.chest.gold = scaling.gold(base.rewards.chest.gold, scale)
}
