import { glacierSky } from './side/levels/glacier/sky.js'
import { winterSky } from './clearings/snowbell/sky.js'
import { evening } from './passages/shrine/sky.js'
import { gold, red } from './paper.js'

const autumn = ['#c75725', '#fad261', '#b39a38', '#9b4333', '#e78628']
const scraps = [red, '#dc3424', '#a22529', '#f38824', gold]
const day = { near: 11, far: 45, sun: '#ffdfad', glow: 1.61, above: '#fff1f3' }
const dark = { near: 9, far: 39, sun: '#ffedcc', glow: 1.45, above: '#c1dbff' }

// A color theme for each backdrop. An area can replace `fog` and `paving`.
//   near, far, fog                 where the fog starts and ends, and its color
//   sun, power, fill               main light and its strength, and the light from the front
//   above, below, glow             soft light from the sky and the ground, and its strength
//   span, tall, drop               how the backdrop image is cropped
//   paving, base, stone, bank      road tiles, the ground under them, walls and curbs, and hills
//   grass, maple, scraps           plants on the verge and paper blowing across the road
//   arch, door, water              the gate at the end and the water below
//   leaf, dust                     what drifts through the air
//   blown                          optional. What the wind carries along a way out
export const skies = {
  sunset: {
    ...day, fog: '#b96972', power: 2.46, fill: '#ffe5cf', below: '#f5adad',
    span: 0.489, tall: 1.68, drop: -0.823,
    paving: ['#ad7b70', '#aa7972', '#c08c77', '#ce9577', '#cd9380', '#b58171', '#986e6e', '#e1a483'],
    base: '#754747', stone: '#955c52', bank: '#8b4229', grass: autumn, maple: '#d81724', scraps,
    arch: '#ab8062', door: '#9e3037', water: '#38788b', leaf: '#f33726',
  },
  // Open water under a low, pale sun. Seeds drift instead of maple leaves.
  reeds: {
    ...day, fog: '#c3d8bf', sun: '#fff0c4', power: 2.3, fill: '#eef3dc', above: '#f3fbf0', below: '#a3b893', glow: 1.5,
    span: 0.522, tall: 1.58, drop: -0.759,
    paving: ['#d9b56b', '#c9a055', '#e3c27a', '#b98f4a'],
    base: '#6d6a44', stone: '#8c8a63', bank: '#8e9a45', grass: ['#8e9a45', '#e3b557', '#b7ad4f', '#5f7f4b'],
    scraps: ['#f7ebcb', '#e3b557', '#8e9a45', '#7c93a0'],
    arch: '#b98f4a', door: '#3f5f4a', water: '#2f7476', dust: '#fff6da', blown: ['#f7ebcb', '#e3b557', '#b7ad4f', '#fff6da'],
  },
  sentinel: {
    ...day, fog: '#99aba2', power: 2.46, fill: '#ffe5cf', below: '#f5adad',
    span: 0.522, tall: 1.58, drop: -0.759,
    paving: ['#989783', '#b1a588', '#96917e', '#c2b092', '#ba9b79'],
    base: '#786954', stone: '#807868', bank: '#c49336', grass: autumn, maple: '#d81724', scraps,
    arch: '#ab8062', door: '#24615c', water: '#38788b', leaf: '#f33726',
  },
  chapel: {
    ...dark, fog: '#315979', power: 1.88, fill: '#ffe5cf', below: '#7d709b',
    span: 0.61, tall: 1.48, drop: -0.59,
    paving: ['#5c647b', '#6a7385', '#554e6c', '#808499', '#73697e'],
    base: '#292b43', stone: '#4d5269', bank: '#8b4229', grass: ['#43807c', '#192f49', '#28556e'], maple: '#a11c36', scraps,
    arch: '#52536e', door: '#39417c', water: '#195077', leaf: '#ffbe54',
  },
  cave: {
    ...dark, fog: '#43497a', power: 1.88, fill: '#acfafa', below: '#7d709b',
    span: 0.61, tall: 1.63, drop: -0.65,
    paving: ['#485975', '#526085', '#596889', '#46667a', '#635f87'],
    base: '#292b43', scraps: ['#66acab', '#9986df', '#91eada', '#384059'],
    arch: '#52536e', door: '#15717c', water: '#124467', dust: '#89fff5',
  },
  firefly: {
    ...dark, backdrop: evening, fog: '#586389', sun: '#ffd8aa', power: 1.58, fill: '#b9c0ee', below: '#77598c',
    span: 0.535, tall: 0.95, drop: 0.025, leaf: '#ffba41',
    paving: ['#996341', '#b08b6a', '#b07847'],
  },
  mapleDusk: {
    ...dark, backdrop: evening, fog: '#987592', sun: '#ffc184', power: 2.16, fill: '#ffe0c3', below: '#935578',
    span: 0.535, tall: 0.95, drop: 0.025, leaf: '#fd7c2c', paving: ['#cf975c'],
  },
  hush: {
    ...dark, backdrop: () => winterSky(true), fog: '#596c92', sun: '#e5deff', power: 1.39, fill: '#9db9ee',
    below: '#756896', span: 0.42, tall: 0.97, drop: 0.02, dust: '#d9faff', paving: ['#9694ac'],
  },
  alpenglow: {
    ...dark, backdrop: () => winterSky(false, true), fog: '#a39cc3', near: 13, far: 47,
    sun: '#ffd6ac', power: 1.88, fill: '#cfcdff', above: '#bedbff', below: '#84669e',
    span: 0.46, tall: 0.9, drop: 0.05, dust: '#ffffff', paving: ['#a5b8d3'], blown: ['#fffafa', '#ceeafa'],
  },
  aurora: {
    ...dark, backdrop: glacierSky, fog: '#637eaf', sun: '#d2edff', power: 1.68, fill: '#a2c7ff',
    above: '#c7eaff', below: '#8272b4', span: 0.43, tall: 0.96, drop: 0.02, dust: '#e7fcff', paving: ['#a8dafa'],
  },
  lamplight: {
    ...dark, sun: '#e2e6ff', power: 1.16, fill: '#b7bdff', above: '#a3c7ff', below: '#91679b',
    dust: '#fff2eb', paving: ['#7790b1'], blown: ['#fffafa', '#ceeafa'],
  },
  snowlight: {
    ...dark, backdrop: () => winterSky(false), fog: '#aaaecd', sun: '#ffdfbf', power: 1.8, fill: '#bcc9ff',
    above: '#bddaff', below: '#7888b0', span: 0.42, tall: 0.97, drop: 0.02, dust: '#ffffff', paving: ['#b0becc'],
    blown: ['#c8e2f4', '#bbd8ff', '#fffafa'],
  },
  foxShrine: {
    ...dark, sun: '#ffdb9c', power: 2.05, fill: '#f7cfe2', above: '#bfd1ff', below: '#9d6885',
    paving: ['#678691', '#789692', '#9fafa1'], leaf: '#ffac46',
  },
  // An open quarry with warm light from the lip and cool reflected light below.
  shadedCut: {
    ...dark, power: 1.1, fill: '#aba6d1', below: '#614565', dust: '#b8a5bf',
    paving: ['#ad7971', '#926172', '#746183', '#585175'],
  },
  starPit: {
    ...dark, power: 0.12, glow: 0.38, above: '#8998d9', fill: '#434b7a', below: '#241e49', dust: '#647092',
    paving: ['#d69a74', '#bd8075', '#946786', '#646184'],
  },
  // clouds.js builds the ground here.
  clouds: {
    ...day, fog: '#c0d6ed', power: 1.55, fill: '#e2f6ff', below: '#819aea',
    span: 0.489, tall: 1.75, drop: -0.81,
    arch: '#cadce6', door: '#14628b', leaf: '#fffbe1',
  },
}
