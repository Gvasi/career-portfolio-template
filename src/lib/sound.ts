// A tab-local preference, independent of analytics. Never open audio on load.
const key = 'portfolio:sound'
const listeners = new Set<() => void>()
let enabled: boolean | undefined
let context: AudioContext | undefined
let lastTone = -Infinity

export function soundEnabled() {
  if (enabled === undefined) {
    try { enabled = sessionStorage.getItem(key) !== 'off' }
    catch { enabled = true }
  }
  return enabled
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function setSoundEnabled(value: boolean) {
  enabled = value
  listeners.forEach(listener => listener())
  try {
    if (value) sessionStorage.removeItem(key)
    else sessionStorage.setItem(key, 'off')
  } catch { /* The in-memory choice still applies on this page. */ }
  if (value) {
    playSound('select')
  } else {
    void context?.close().catch(() => {})
    context = undefined
    lastTone = -Infinity
  }
}

/** Called only from explicit controls. A short, quiet tap, never a loop. */
export function playSound(action: 'select' | 'open') {
  if (document.hidden || !soundEnabled() || typeof AudioContext === 'undefined') return
  try {
    context ??= new AudioContext()
    const audio = context
    if (audio.state === 'suspended') void audio.resume().catch(() => {})
    const now = audio.currentTime
    if (now - lastTone < .1) return
    lastTone = now
    const oscillator = audio.createOscillator()
    const envelope = audio.createGain()
    const frequency = action === 'open' ? 510 : 680
    oscillator.frequency.setValueAtTime(frequency, now)
    oscillator.frequency.exponentialRampToValueAtTime(frequency * .55, now + .045)
    envelope.gain.setValueAtTime(0, now)
    envelope.gain.linearRampToValueAtTime(.024, now + .003)
    envelope.gain.exponentialRampToValueAtTime(.0001, now + .066)
    oscillator.connect(envelope).connect(audio.destination)
    oscillator.start(now)
    oscillator.stop(now + .068)
  } catch {
    // A browser may block Web Audio even after input. The control still works.
  }
}
