// Small sounds made in the browser. Nothing plays before a tap or key press,
// and the choice to mute lasts only until the page is closed.
let context: AudioContext | null = null
let muted = false
let last = 0

export function setMuted(next: boolean) {
  muted = next
}

function tone(from: number, to: number, length: number, volume: number) {
  if (muted || typeof AudioContext === 'undefined') return
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  const t = context.currentTime
  const osc = context.createOscillator()
  const gain = context.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(from, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + length)
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(volume, t + 0.005)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
  osc.connect(gain).connect(context.destination)
  osc.start(t)
  osc.stop(t + length + 0.02)
}

/** At most one sound every 45 ms, so a fast drag ticks instead of buzzing. */
function spaced(play: () => void) {
  const now = performance.now()
  if (now - last < 45) return
  last = now
  play()
}

export const sound = {
  drop: () => spaced(() => tone(320, 150, 0.12, 0.2)),
  lift: () => spaced(() => tone(240, 520, 0.1, 0.14)),
  tick: () => spaced(() => tone(880, 700, 0.03, 0.06)),
  tap: () => spaced(() => tone(520, 430, 0.06, 0.12)),
}
