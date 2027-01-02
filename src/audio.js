let context
export const sound = { enabled: true }
try {
  sound.enabled = localStorage.getItem('pw-silent') !== '1'
} catch {
  /* Private windows may block storage. */
}
export function unlock() {
  if (!sound.enabled || !window.AudioContext) return
  context ??= new AudioContext()
  if (context.state === 'suspended') context.resume()
}
export function fx(kind, freq) {
  if (!sound.enabled || !context) return
  const [hz, to, length, volume, wave] = {
    step: [91, 32, 0.076, 0.053, 'triangle'],
    ratchet: [196, 48, 0.22, 0.068 * freq, 'sawtooth'],
    pick: [578, 210, 0.19, 0.16 * freq, 'triangle'],
    echo: [337, 172, 0.44, 0.065 * freq, 'sine'],
    strike: [360, 39, 0.13, 0.08, 'sawtooth'],
    hurt: [154, 43, 0.28, 0.11, 'triangle'],
    rumble: [91, 29, 1.32, 0.21, 'triangle'],
    crash: [137, 26, 0.36, 0.15, 'sawtooth'],
    hoot: [570, 288, 0.49, 0.13, 'sine'],
    freeze: [3150, 730, 0.27, 0.072, 'triangle'],
    clink: [1850, 1510, 0.38, 0.13, 'triangle'],
    whistle: [980, 1380, 0.54, 0.085, 'sine'],
    tremor: [72, 23, 0.85, 0.34, 'triangle'],
    chink: [freq, freq, 0.7, 0.074, 'sine'],
    toll: [freq, freq, 4.8, 0.23, 'sine'],
    hit: [104, 46, 0.164, 0.135, 'square'],
    roll: [320, 79, 0.218, 0.09, 'triangle'],
    jump: [190, 540, 0.16, 0.068, 'triangle'],
    fall: [680, 60, 0.61, 0.13, 'sine'],
    thud: [96, 31, 0.26, 0.19 * freq, 'triangle'],
    clack: [640, 380, 0.1, 0.1, 'square'],
    snort: [210, 88, 0.17, 0.1, 'sawtooth'],
    grunt: [148, 66, 0.3, 0.12, 'square'],
    pop: [420, 1250, 0.09, 0.1, 'sine'],
    gust: [115, 39, 0.38, 0.12, 'sawtooth'],
    pickup: [880, 1450, 0.144, 0.105, 'sine'],
    bell: [freq || 583, freq || 583, 1.76, 0.22, 'sine'],
    cup: [freq, freq, 0.85, 0.1, 'triangle'],
    bubble: [240, 620, 0.2, 0.07 * freq, 'sine'],
    ring: [330, 210, 0.7, 0.045 * freq, 'sine'],
    kraak: [212, 124, 0.3, 0.075, 'sawtooth'],
    splash: [520, 90, 0.3, 0.09 * freq, 'triangle'],
    drum: [210, 104, 0.34, 0.16, 'sine'],
    plop: [310, 84, 0.17, 0.13, 'sine'],
    fizz: [1500, 260, 0.5, 0.05, 'triangle'],
    rip: [1240, 180, 0.16, 0.085, 'sawtooth'],
    kindle: [150, 620, 0.62, 0.1, 'triangle'],
    creak: [168, 121, 0.42, 0.05 * freq, 'sawtooth'],
    boom: [124, 98, 0.7, 0.17, 'sine'],
    peck: [760, 240, 0.09, 0.1, 'square'],
    flare: [300, 940, 0.42, 0.07, 'triangle'],
    frog: [freq, freq * 0.62, 0.17, 0.06, 'square'],
    click: [510, 810, 0.09, 0.063, 'sine'],
    triumph: [262, 1048, 0.6, 0.105, 'triangle'],
    save: [490, 736, 0.287, 0.094, 'sine'],
  }[kind]
  const oscillator = context.createOscillator(),
    gain = context.createGain(),
    now = context.currentTime
  oscillator.type = wave
  oscillator.frequency.setValueAtTime(hz, now)
  oscillator.frequency.exponentialRampToValueAtTime(to, now + length)
  gain.gain.setValueAtTime(0.001, now)
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.009)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(now)
  oscillator.stop(now + length)
}
