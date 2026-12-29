import { mailboxes, postFloor } from './layout.js'
import { mailRound } from './mail.js'

export const post = {
  name: 'Old Post',
  goal: 'West to Boar Run · Down to Lantern Wood',
  width: 14,
  focus: { x: 1, s: 8 },
  floor: postFloor,
  routine: mailRound,
  points: [
    ['coin', -3, 6.4], ['coin', 0, 5.7], ['coin', 2.4, 4.9],
    ...mailboxes.map(([x, s], n) => ['mailbox', x, s, n]),
  ],
}
