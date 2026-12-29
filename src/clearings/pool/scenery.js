import { fx } from '../../audio.js'
import { frogPond } from './diorama.js'

export const poolScenery = parent => frogPond(parent, hz => fx('frog', hz))
