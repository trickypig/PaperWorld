import { birchScenery } from './birch/scenery.js'
import { ciderScenery } from './cider/scenery.js'
import { orchardScenery } from './orchard/scenery.js'
import { poolScenery } from './pool/scenery.js'
import { birch } from './birch/layout.js'
import { cider } from './cider/layout.js'
import { orchard } from './orchard/layout.js'
import { pool } from './pool/layout.js'

const builders = new Map([
  [cider, ciderScenery], [birch, birchScenery], [orchard, orchardScenery], [pool, poolScenery],
])

export const clearingScenery = (parent, i, area) => builders.get(area)(parent)
