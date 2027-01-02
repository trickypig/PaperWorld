// Every number that sets how hard or generous the game is, at Easy difficulty.
// setDifficulty() in difficulty.js adjusts them for Normal and Hard.
// Distances are in metres, times in seconds, speeds in metres per second and damage in hearts.
//
// Animations read the same attack timings as combat, so a warning always matches its strike.

// Fields every enemy has:
//   health        before the bonus for later areas, see enemyHealth()
//   range         reach of the strike, and the size of the warning drawn on the ground
//   attackRange   how close the knight must be to trigger an attack (default: just inside range)
//   damage        hearts lost to the main attack
//   windup        warning time before the main attack lands
//   cooldown      pause after the main attack
//   speed         pursuit speed
//   keepDistance  where pursuit stops
//   steady        not staggered or pushed back by the sword
//   gold          reward for defeating it

// A separate set of timings per species so difficulty scaling cannot
// apply twice to shared values. The duration of a hit stays fixed.
const spider = (kind, hold) => ({
  health: 3, range: 1.63, damage: 1, windup: 0.5, cooldown: 0.75,
  speed: 3.15, keepDistance: 1.13, gold: 4,
  web: {
    kind, hold, minRange: 2.5, maxRange: 8, windup: 0.55, cooldown: 0.35, reload: 2.75, shotSize: 1.4,
  },
})

const enemies = {
  pebblePelt: {
    health: 4, range: 1.45, attackRange: 11, damage: 1, windup: 0.65, cooldown: 1.9,
    speed: 0, keepDistance: 0, gold: 6, flight: 0.95,
  },
  rumbleRoll: {
    health: 6, range: 9, damage: 1, windup: 0.92, cooldown: 1.3,
    speed: 2.4, keepDistance: 1, gold: 7, steady: true, chargeSpeed: 11, rest: 2.3,
  },
  // It never pursues. `speed` is for trotting home, `rest` is its pause after any charge and `crash`
  // is what running into something costs it. `knockback` pushes the knight about 3.5 m. Side-on,
  // `shove` is that in metres and `turnTime` is how long it takes to turn around.
  shovehog: {
    health: 5, range: 9, damage: 0, windup: 0.95, chargeSpeed: 10, rest: 1.1, crash: 2, knockback: 0.265,
    shove: 3.5, turnTime: 0.35, speed: 2, keepDistance: 20, steady: true, gold: 5,
  },
  // Only in side-on levels. `notice` is how near the knight must be, `turnTime` how long it takes to
  // turn around and `knockback` how many metres it shoves.
  slateCrab: {
    health: 3, range: 2.4, damage: 0, windup: 0.8, cooldown: 0.5, notice: 6, turnTime: 0.9, knockback: 2,
    speed: 1.6, keepDistance: 2, steady: true, gold: 5,
  },
  // The golem swings both fists inside range and throws beyond throwFrom.
  // Between the two it drives ice across the ground at speed metres per second.
  snowGolem: {
    health: 5, range: 3.2, throwFrom: 6.4, notice: 7.8, damage: 1, knockback: 3.1,
    wake: 1.12, windup: 1.08, cooldown: 1.43, rest: 2.65, flight: 0.91,
    speed: 7.3, keepDistance: 0, steady: true, gold: 9,
  },
  // It only sees what moves. `notice` is how near that must be, `forget` how long the knight must hold
  // still to be lost again, and `rest` how long its beak is stuck after a jab.
  bittern: {
    health: 4, range: 3.2, damage: 1, windup: 0.9, cooldown: 0.6, rest: 1.5, notice: 6.5, forget: 0.3,
    speed: 2.1, keepDistance: 2.6, steady: true, gold: 5,
  },
  // A nest of them. They only hear what goes faster than `quiet`. `notice` is how near the nest that must be,
  // `wake` how many seconds of running bring them out and `settle` how long they take to forget about it. They go
  // home once the knight has been quiet for `forget`, or is `leash` from the nest. `reach` is how far they dart.
  wasps: {
    health: 3, range: 0.72, attackRange: 3.3, damage: 1, windup: 0.66, cooldown: 1.5,
    speed: 4.3, keepDistance: 2.1, gold: 4, chargeSpeed: 10.5, reach: 4,
    quiet: 4, notice: 6.5, wake: 1.05, settle: 1.6, forget: 1, leash: 13,
  },
  // Ink on legs. A whole one never falls to the sword, whatever the blade. It splits, and each half falls to one hit.
  // `range` is how near it has to land, `leap` how long it's in the air, `skid` how far it slides on if it misses,
  // `knock` how far a sword sends it and `rest` how long it lies flat afterwards.
  blot: {
    health: 9, range: 0.95, attackRange: 2.9, damage: 1, windup: 0.85, cooldown: 0.9, rest: 1.1,
    speed: 1.9, keepDistance: 1.9, steady: true, gold: 3, leap: 0.34, skid: 1.1, knock: 2.4,
  },
  bellcat: {
    health: 4, range: 1.85, attackRange: 7, damage: 1, windup: 0.64, pass: 0.62, cooldown: 1.65,
    speed: 2.8, keepDistance: 1.2, gold: 6,
    // Inside this radius both lanterns swing together, even if the knight backs away.
    sweep: { range: 2.4, windup: 0.74, cooldown: 1.18 },
  },
  fox: {
    health: 3, range: 1.63, damage: 1, windup: 0.631, cooldown: 1.05,
    speed: 3.15, keepDistance: 1.13, gold: 4,
  },
  stone: {
    health: 6, range: 2.18, damage: 1, windup: 0.631, cooldown: 1.05,
    speed: 2.21, keepDistance: 1.13, steady: true, gold: 6,
  },
  moth: {
    health: 2, range: 1.63, attackRange: 8, windup: 0.38, cooldown: 1,
    speed: 2.21, keepDistance: 4.8, gold: 4,
    // Moth bolts and spider webs are drawn and collide larger than boss volleys.
    shotSize: 1.4,
  },
  // Newts never pursue. They scurry in short darts, then blow a bubble that follows the knight.
  // `roam` is how far they stray to either side. `turn` is how quickly a bubble changes course.
  newt: {
    health: 4, range: 1.63, attackRange: 12, damage: 1, windup: 0.8, cooldown: 3.5,
    speed: 3.6, gold: 4, shotSize: 1.2,
    scurry: { darts: 3, length: 1.1, pause: 0.28, roam: 2.5 },
    bubble: { speed: 2, life: 8, turn: 1.8 },
  },
  // Bats fly between perches instead of pursuing. `pass` is the time for one crossing.
  bat: {
    health: 1, range: 1.63, attackRange: 6.1, damage: 1, windup: 0.35, cooldown: 1,
    pass: 1.3, gold: 4,
  },
  spider: spider('web', 1.65),
  iceSpider: spider('ice', 1),
  // The two quills leave the wings this far to either side of the owl.
  snowquill: {
    health: 3, range: 0.87, attackRange: 8.5, windup: 0.84, cooldown: 1.73,
    speed: 2.6, keepDistance: 4.2, gold: 5, wing: 1.42, shotSize: 1.09,
  },
  // `rest` is the opening for a counterattack after a charge. `knockback` is the length of the push.
  frostRam: {
    health: 5, range: 1.63, attackRange: 9, damage: 2, windup: 1.05,
    speed: 2.2, keepDistance: 1.13, steady: true, gold: 7,
    chargeSpeed: 16, rest: 1.9, knockback: 0.19,
  },
  boar: {
    health: 8, range: 1.63, attackRange: 8, damage: 2, windup: 0.8,
    chargeSpeed: 13, rest: 1.5, knockback: 0.22,
    speed: 2.21, keepDistance: 1.13, steady: true, gold: 4,
  },
  cap: {
    health: 8, range: 1.63, attackRange: 9, windup: 0.72, cooldown: 1.45,
    speed: 2.21, keepDistance: 4.8, gold: 4, shotSize: 1.15,
  },
  crab: {
    health: 18, range: 2.85, damage: 2, windup: 0.86, cooldown: 1.55, shots: 4,
    speed: 2.21, keepDistance: 1.13, steady: true, gold: 4,
  },
  swift: {
    health: 6, range: 1.63, attackRange: 8, damage: 1, windup: 0.8,
    chargeSpeed: 13, rest: 1.5,
    speed: 2.21, keepDistance: 1.13, steady: true, gold: 4,
  },
  jelly: {
    health: 9, range: 1.65, attackRange: 8, damage: 1, windup: 1.05, cooldown: 1.55,
    speed: 2.21, keepDistance: 1.13, gold: 4,
  },
  // A gust pushes the knight for `knockback` seconds. `flightSpeed` is used to line it up.
  ram: {
    health: 15, range: 5.5, damage: 0, windup: 0.75, cooldown: 1.4, knockback: 0.31,
    speed: 2.21, flightSpeed: 4.6, keepDistance: 1.13, steady: true, gold: 4,
  },

  // Bosses. The enraged counts apply below hazards.enrageAt of full health.
  stag: {
    health: 35, range: 3.42, damage: 2, windup: 0.91, cooldown: 0.86,
    shots: 5, enragedShots: 5,
    speed: 2.8, keepDistance: 1.96, gold: 26,
  },
  heron: {
    health: 84, range: 3.42, damage: 2, windup: 0.91, cooldown: 0.86,
    shots: 8, enragedShots: 12,
    speed: 2.8, keepDistance: 1.96, gold: 26,
  },
  king: {
    health: 112, range: 4.1, damage: 2, windup: 0.86,
    // Rocks land `fallTime` after the warning. The next slam can start `cooldown` after that.
    rockfall: { fallTime: 1.35, radius: 1.52, rocks: 5, enragedRocks: 8, cooldown: 0.9 },
    speed: 2.8, keepDistance: 1.96, gold: 26,
  },
  roc: {
    health: 132, range: 6, damage: 1, windup: 0.88, cooldown: 1.4, knockback: 0.31,
    // Feathers follow each gust. The counts are for each side of the center feather.
    volley: { attackRange: 10, windup: 0.72, cooldown: 0.95, feathers: 2, enragedFeathers: 4 },
    speed: 2.8, flightSpeed: 4.6, keepDistance: 1.96, gold: 26,
  },
}

export const tuning = {
  enemies,

  hazards: {
    // Areas in each step of the enemy health bonus.
    areasPerHealth: 2,
    healthScale: 1,
    enrageAt: 0.5,
    // Half the width of charges, dives and gusts, and of the lane that warns of them.
    chargeRadius: 0.94,
    shotDamage: 1,
    shotSpeed: 5.05,
    webSpeed: 6.6,
    shotLife: 2.76,
    fallDamage: 1,
    plungeTime: 0.64,
  },

  knight: {
    hearts: 5,
    tonics: 3,
    speed: 6.1,
    // Share of normal speed kept while swinging the sword.
    swingSpeed: 0.64,
    swingTime: 0.368,
    reach: 2.45,
    bossReach: 3.12,
    dodgeSpeed: 14,
    dodgeTravel: 0.248,
    dodgeCooldown: 0.788,
    // Time safe from damage after a dodge, a hit and a fall.
    dodgeSafe: 0.45,
    hurtSafe: 1.06,
    fallSafe: 1.6,
  },

  // The relic descriptions in story.js describe these in words.
  relics: {
    emberVictories: 4,
    emberHeal: 1,
    galeReach: 1.15,
    claspBlock: 1,
  },

  // How many visits to levels, new or not, before beaten monsters return.
  respawn: { visits: 5 },

  rewards: {
    coin: 1,
    chest: { gold: 14 },
    // Bram names this amount of gold in his greeting in game.js.
    meetBram: { gold: 8 },
    returnCrown: { gold: 50 },
    millRepair: { gold: 25 },
    // Mr. Dace counts this out in clearings/postmansFord/people.js.
    relief: { gold: 15 },
    // Withy's, for a punt with no ink on it, in clearings/longPunt/people.js.
    cleanPunt: { gold: 10 },
  },

  shop: {
    // Multiplied by the blade's current strength.
    sharpen: 12,
    maxDamage: 5,
    heart: 25,
    maxHearts: 3,
    tonic: 6,
    tonicHeal: 3,
    // Tonics are topped up to these amounts.
    entranceTonics: 2,
    fountainTonics: 3,
  },
}

export const enemyHealth = (type, zone) =>
  Math.max(1, Math.round(
    (tuning.enemies[type].health + Math.floor(zone / tuning.hazards.areasPerHealth)) * tuning.hazards.healthScale,
  ))
