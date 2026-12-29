import { fx } from '../../audio.js'
import { ciderGate } from './diorama.js'

// The mill thuds as it turns, and rings when the trough brims over.
export const ciderScenery = parent => ciderGate(parent, kind => (kind === 'brim' ? fx('cup', 523) : fx('step')))
