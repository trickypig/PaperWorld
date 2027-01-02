import { holds } from '../src/side/sheets.js'

// Somebody crossing the Blotting Beds by looking at them. They wait until a whole row is pale, light whatever kiln
// they're standing at, keep off the low boards unless the ink is out, and stay clear of pikes and Blots. Both the
// unit tests and the browser test cross with them.
//
// Returns () => { dir, hold, swing, jump }, for the next step of the run. `way` is 1 for right and -1 for left.
export function walker(run, way = 1) {
  const { player: p, level, movers, leapers, foes, kilns } = run, sea = level.tide
  const left = o => o.x - o.width / 2, right = o => o.x + o.width / 2
  const lip = o => way > 0 ? right(o) : left(o), near = o => way > 0 ? left(o) : right(o)
  // In the order that they're met. The net is only for falling into, and the hollow is out of the way.
  const aside = ['net', 'hollow'], stops = [...level.ledges.filter(l => !aside.includes(l.part)), ...movers].sort((a, b) => way * (near(a) - near(b)))
  const falling = () => sea.share(p.time + 0.1) <= sea.share(p.time)
  let aim = null
  const pale = row => row.every(o => holds(o) && (o.baked || o.wet < 0.45 && falling()))
  // The row of paper that starts at `o`, as far as something solid.
  const row = o => {
    const from = stops.indexOf(o), n = stops.slice(from).findIndex(s => !s.soak)
    return stops.slice(from, n < 0 ? undefined : from + n)
  }
  const soon = (o, time) => [0.15, 0.3, 0.45, 0.6, 0.8].some(k => { const at = o.path(p.time + k * time); return at && o.sent !== o.turn(p.time + k * time) })
  // Whether it's all right to set out for `o`.
  const open = o => {
    if (o.soak && !p.floor?.soak) return pale(row(o))
    if (o.soak) return holds(o)
    if (o.part === 'shoal') return sea.share(p.time) < 0.2 && sea.share(p.time + 2.2) < 0.25
    if (o.part === 'raft') return o.y > -1.4 || way > 0 && falling()
    if (o.part === 'sail') return p.won && Math.abs(near(o) - lip(p.floor)) < 3 && o.y < p.y + 1.6
    return true
  }
  return () => {
    const idle = { dir: 0, hold: false, swing: false, jump: false }, { floor } = p
    if (p.fall) { aim = null; return idle }
    if (!floor) {
      if (!aim) return { ...idle, dir: way }
      const to = Math.max(left(aim) + 0.45, Math.min(right(aim) - 0.45, near(aim) + way * 0.9)), off = to - p.x
      return { ...idle, dir: Math.abs(off) < 0.12 ? 0 : Math.sign(off), hold: p.y < aim.y + 0.9 }
    }
    if (floor.part === 'net') return { ...idle, dir: way, hold: true, jump: true }
    if (floor.part === 'hollow') return { ...idle, dir: -1, hold: true, jump: p.x < left(floor) + 1.4 }
    const kiln = run.nearKiln()
    if (kiln) return { ...idle, swing: true }
    if (run.nearBell() && !p.won) return { ...idle, swing: true }
    const at = stops.indexOf(floor), next = stops[at + 1]
    if (!next) return { ...idle, dir: way }
    // A ring around them. Get out of it toward the middle of the boards, and not off the end.
    const ringed = foes.find(f => f.hp && ['wind', 'leap'].includes(f.mood) && Math.abs(f.aim.x - p.x) < 1.5 && Math.abs(f.aim.y - p.y) < 0.5)
    if (ringed && !floor.soak && floor.width > 3) return { ...idle, dir: Math.sign(floor.x - ringed.aim.x) || way }
    // A Blot in the way is jumped over, or left alone until it has jumped.
    const blot = foes.find(f => f.type === 'blot' && f.hp && !['lost', 'under', 'drunk'].includes(f.mood) && Math.abs(f.y - p.y) < 0.3 && Math.abs(f.x - p.x) < 5 && (f.ledge === floor || f.ledge === next) && (f.x - p.x) * way > -0.3)
    if (blot) {
      const gap = (blot.x - p.x) * way
      if (gap < 2 && gap > 0.2 && ['prowl', 'rest'].includes(blot.mood)) return { ...idle, dir: way, hold: true, jump: true }
      if (blot.mood === 'leap') return { ...idle, dir: 0 }
    }
    const short = (lip(floor) - p.x) * way, pike = leapers.some(o => o.part !== 'far' && (o.from[0] - p.x) * way > -1.5 && (o.from[0] - p.x) * way < 5 && (o.out || o.rising || soon(o, 1.4)))
    // Ride the raft up, and the sail over. The middle of the raft is under the top of a pike's leap.
    const middle = { ...idle, dir: Math.sign(Math.round((floor.x - p.x) * 2)) }
    if (floor.part === 'raft' && (pike || floor.y < next.y - 2.3)) return middle
    if (floor.part === 'sail' && Math.abs(near(next) - lip(floor)) > 0.4) return middle
    const ready = open(next) && !pike, apart = (near(next) - lip(floor)) * way, rise = next.y - floor.y
    aim = next
    if (!ready) return short > (next.soak || next.part === 'shoal' ? 0.7 : 0.5) ? { ...idle, dir: way } : { ...idle, dir: short < 0.3 ? -way : 0 }
    if (short > 0.35 && !(next.part === 'shoal')) return { ...idle, dir: way }
    const jump = rise > 0.1 || apart > 0.45 && !(rise < -0.3 && apart < 0.9)
    return { dir: way, hold: true, swing: false, jump }
  }
}
