import { fx } from '../../audio.js'
import { jammed, mailboxes } from './layout.js'

// The wind on the mailboxes, and the one that has to be knocked open.
export const period = 6
const pull = 1.5, reach = 2.2
// A swing only counts if the knight has let the box be for a moment.
const rest = 0.9

// How long ago this round's gust reached a mailbox, in seconds. Negative before it arrives.
export const since = (time, n) => (time % period) - 1.4 - (mailboxes[n][0] - 2) * 0.13
export const straining = (time, n = jammed) => since(time, n) > 0 && since(time, n) < pull
// How far a door stands open, from 0 to 1. The jammed one only rattles.
export function flap(time, n) {
  const t = since(time, n)
  if (t <= 0 || t >= pull) return 0
  return Math.min(1, t * 4, (pull - t) * 3) * (0.78 + 0.22 * Math.sin(t * 15))
}

export function mailRound({ p, hero, found }) {
  // `knock` is the last mailbox hit, and `opened` is when the jammed one gave way.
  const mail = { time: 0, knock: null, opened: null }
  let last = -Infinity
  hero.mail = mail
  return {
    advance(dt) {
      const before = (mail.time + period - 1.2) % period
      mail.time += dt
      if ((mail.time + period - 1.2) % period < before && p.x > -4) fx('gust')
    },
    // The knight swings. Any mailbox in reach rings, so the ear gives nothing away.
    struck() {
      const [n, d] = mailboxes.map(([x, s], n) => [n, Math.hypot(x - p.x, s - p.s)]).sort((a, b) => a[1] - b[1])[0]
      if (d > reach) return false
      const [x, s] = mailboxes[n]
      hero.angle = Math.atan2(x - p.x, p.s - s)
      mail.knock = { n, time: mail.time }
      if (n === jammed && !p.flags.postbox) {
        const fresh = mail.time - last > rest
        last = mail.time
        if (fresh && straining(mail.time)) {
          p.flags.postbox = true
          mail.opened = mail.time
          fx('crash')
          found(0, 'The little door springs open')
          return true
        }
      }
      fx('cup', 740 + n * 22)
      return true
    },
  }
}
