import { fx } from '../../audio.js'
import { lookoutOak } from './diorama.js'

export const oakSounds = { owl: () => fx('cup', 294), birds: () => fx('gust'), leaves: () => fx('roll') }
export const oakScenery = parent => lookoutOak(parent, kind => oakSounds[kind]())
