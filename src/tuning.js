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
//   gold, xp      reward for defeating it. Regular enemies add the area's number to xp.
const enemies = {
  fox: {
    health: 3, range: 1.63, damage: 1, windup: 0.631, cooldown: 1.05,
    speed: 3.15, keepDistance: 1.13, gold: 4, xp: 16,
  },
  stone: {
    health: 6, range: 2.18, damage: 1, windup: 0.631, cooldown: 1.05,
    speed: 2.21, keepDistance: 1.13, steady: true, gold: 6, xp: 16,
  },
  moth: {
    health: 2, range: 1.63, attackRange: 8, windup: 0.38, cooldown: 1,
    speed: 2.21, keepDistance: 4.8, gold: 4, xp: 16,
    // Moth bolts and spider webs are drawn and collide larger than boss volleys.
    shotSize: 1.4,
  },
  // Bats fly between perches instead of pursuing. `pass` is the time for one crossing.
  bat: {
    health: 1, range: 1.63, attackRange: 6.1, damage: 1, windup: 0.35, cooldown: 1,
    pass: 1.3, gold: 4, xp: 16,
  },
  spider: {
    health: 3, range: 1.63, damage: 1, windup: 0.5, cooldown: 0.75,
    speed: 3.15, keepDistance: 1.13, gold: 4, xp: 16,
    // `hold` is how long the web pins the knight. `reload` is the wait before the next web.
    web: {
      minRange: 2.5, maxRange: 8, windup: 0.55, cooldown: 0.35, reload: 2.75,
      hold: 1.65, shotSize: 1.4,
    },
  },
  // `rest` is the opening for a counterattack after a charge. `knockback` is the length of the push.
  boar: {
    health: 8, range: 1.63, attackRange: 8, damage: 2, windup: 0.8,
    chargeSpeed: 13, rest: 1.5, knockback: 0.22,
    speed: 2.21, keepDistance: 1.13, steady: true, gold: 4, xp: 16,
  },
  cap: {
    health: 8, range: 1.63, attackRange: 9, windup: 0.72, cooldown: 1.45,
    speed: 2.21, keepDistance: 4.8, gold: 4, xp: 16, shotSize: 1.15,
  },
  crab: {
    health: 18, range: 2.85, damage: 2, windup: 0.86, cooldown: 1.55, shots: 4,
    speed: 2.21, keepDistance: 1.13, steady: true, gold: 4, xp: 16,
  },
  swift: {
    health: 6, range: 1.63, attackRange: 8, damage: 1, windup: 0.8,
    chargeSpeed: 13, rest: 1.5,
    speed: 2.21, keepDistance: 1.13, steady: true, gold: 4, xp: 16,
  },
  jelly: {
    health: 9, range: 1.65, attackRange: 8, damage: 1, windup: 1.05, cooldown: 1.55,
    speed: 2.21, keepDistance: 1.13, gold: 4, xp: 16,
  },
  // A gust pushes the knight for `knockback` seconds. `flightSpeed` is used to line it up.
  ram: {
    health: 15, range: 5.5, damage: 0, windup: 0.75, cooldown: 1.4, knockback: 0.31,
    speed: 2.21, flightSpeed: 4.6, keepDistance: 1.13, steady: true, gold: 4, xp: 16,
  },

  // Bosses. The enraged counts apply below hazards.enrageAt of full health.
  stag: {
    health: 35, range: 3.42, damage: 2, windup: 0.91, cooldown: 0.86,
    shots: 5, enragedShots: 5,
    speed: 2.8, keepDistance: 1.96, gold: 26, xp: 95,
  },
  heron: {
    health: 84, range: 3.42, damage: 2, windup: 0.91, cooldown: 0.86,
    shots: 8, enragedShots: 12,
    speed: 2.8, keepDistance: 1.96, gold: 26, xp: 95,
  },
  king: {
    health: 112, range: 4.1, damage: 2, windup: 0.86,
    // Rocks land `fallTime` after the warning. The next slam can start `cooldown` after that.
    rockfall: { fallTime: 1.35, radius: 1.52, rocks: 5, enragedRocks: 8, cooldown: 0.9 },
    speed: 2.8, keepDistance: 1.96, gold: 26, xp: 95,
  },
  roc: {
    health: 132, range: 6, damage: 1, windup: 0.88, cooldown: 1.4, knockback: 0.31,
    // Feathers follow each gust. The counts are for each side of the center feather.
    volley: { attackRange: 10, windup: 0.72, cooldown: 0.95, feathers: 2, enragedFeathers: 4 },
    speed: 2.8, flightSpeed: 4.6, keepDistance: 1.96, gold: 26, xp: 95,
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
    // Reaching level n takes levelXP * (n - 1) squared.
    levelXP: 50,
    levelsPerHeart: 3,
    levelsPerPower: 2,
  },

  // The relic descriptions in story.js describe these in words.
  relics: {
    emberVictories: 4,
    emberHeal: 1,
    galeReach: 1.15,
    claspBlock: 1,
  },

  rewards: {
    coin: 1,
    chest: { gold: 14, xp: 10 },
    page: { xp: 15 },
    // Lanterns, letters and embers.
    questItem: { xp: 12 },
    relic: { xp: 65 },
    // Bram names this amount of gold in his greeting in game.js.
    meetBram: { gold: 8, xp: 10 },
    returnCrown: { gold: 50 },
    allPages: { xp: 80 },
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
