// Drum roll and "hit" sounds made on the page with Web Audio (spec 002 R8, R11).
// No sound files and no network. When Web Audio is missing, every call does nothing.

type AudioContextCtor = new () => AudioContext

const MASTER_VOLUME = 0.3 // kept low on purpose; the compressor below also prevents clipping
const ROLL_LOOP_SEC = 0.48
const ROLL_HIT_EVERY_SEC = 0.04

let ctx: AudioContext | null = null
let master: AudioNode | null = null
let roll: { src: AudioBufferSourceNode; gain: GainNode } | null = null
let rollBuffer: AudioBuffer | null = null
let noiseBuffer: AudioBuffer | null = null

function getCtor(): AudioContextCtor | undefined {
  const w = window as unknown as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor }
  return w.AudioContext ?? w.webkitAudioContext
}

function audio(): { ctx: AudioContext; out: AudioNode } | null {
  try {
    if (!ctx) {
      const Ctor = getCtor()
      if (!Ctor) return null
      ctx = new Ctor()
      const gain = ctx.createGain()
      gain.gain.value = MASTER_VOLUME
      const comp = ctx.createDynamicsCompressor()
      gain.connect(comp)
      comp.connect(ctx.destination)
      master = gain
    }
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    return master ? { ctx, out: master } : null
  } catch {
    return null
  }
}

/** Deterministic noise in [-1, 1] so the sound is the same every time. */
function noise(i: number): number {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return (x - Math.floor(x)) * 2 - 1
}

/** A short loop of quick snare-like hits; looping it gives a continuous roll. */
function makeRollBuffer(c: AudioContext): AudioBuffer {
  const rate = c.sampleRate
  const len = Math.floor(rate * ROLL_LOOP_SEC)
  const buf = c.createBuffer(1, len, rate)
  const data = buf.getChannelData(0)
  const every = Math.floor(rate * ROLL_HIT_EVERY_SEC)
  for (let i = 0; i < len; i++) {
    const k = Math.floor(i / every)
    const t = (i - k * every) / rate
    const accent = k % 2 === 0 ? 1 : 0.75 // alternate sticks
    data[i] = noise(i) * accent * 0.6 * Math.exp(-t / 0.012)
  }
  return buf
}

function makeNoiseBuffer(c: AudioContext, sec: number): AudioBuffer {
  const len = Math.floor(c.sampleRate * sec)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = noise(i + 7919)
  return buf
}

export const sound = {
  startRoll() {
    const a = audio()
    if (!a) return
    try {
      sound.stopRoll()
      const { ctx: c, out } = a
      rollBuffer ??= makeRollBuffer(c)
      const src = c.createBufferSource()
      src.buffer = rollBuffer
      src.loop = true
      const band = c.createBiquadFilter()
      band.type = 'bandpass'
      band.frequency.value = 1800
      band.Q.value = 0.7
      const gain = c.createGain()
      const now = c.currentTime
      // Crescendo over the 2 second draw.
      gain.gain.setValueAtTime(0.35, now)
      gain.gain.linearRampToValueAtTime(0.8, now + 2)
      src.connect(band)
      band.connect(gain)
      gain.connect(out)
      src.start(now)
      roll = { src, gain }
    } catch {
      roll = null
    }
  },

  stopRoll() {
    const a = audio()
    const r = roll
    roll = null
    if (!a || !r) return
    try {
      const now = a.ctx.currentTime
      r.gain.gain.cancelScheduledValues(now)
      r.gain.gain.setValueAtTime(r.gain.gain.value, now)
      r.gain.gain.linearRampToValueAtTime(0, now + 0.04)
      r.src.stop(now + 0.06)
    } catch {
      // ignore
    }
  },

  /** Cymbal-like noise plus a bright tone that fades out ("ジャン"). */
  hit() {
    const a = audio()
    if (!a) return
    try {
      const { ctx: c, out } = a
      const now = c.currentTime
      noiseBuffer ??= makeNoiseBuffer(c, 1.4)

      const crash = c.createBufferSource()
      crash.buffer = noiseBuffer
      const high = c.createBiquadFilter()
      high.type = 'highpass'
      high.frequency.value = 4000
      const crashGain = c.createGain()
      crashGain.gain.setValueAtTime(0.0001, now)
      crashGain.gain.exponentialRampToValueAtTime(0.5, now + 0.005)
      crashGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.3)
      crash.connect(high)
      high.connect(crashGain)
      crashGain.connect(out)
      crash.start(now)
      crash.stop(now + 1.4)

      for (const [freq, peak] of [
        [784, 0.22],
        [1175, 0.15],
        [1568, 0.08],
      ] as const) {
        const osc = c.createOscillator()
        osc.type = 'triangle'
        osc.frequency.value = freq
        const g = c.createGain()
        g.gain.setValueAtTime(0.0001, now)
        g.gain.exponentialRampToValueAtTime(peak, now + 0.01)
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9)
        osc.connect(g)
        g.connect(out)
        osc.start(now)
        osc.stop(now + 1)
      }
    } catch {
      // ignore
    }
  },

  /** Rising fanfare when the host announces a bingo (spec 003 R7). */
  fanfare() {
    const a = audio()
    if (!a) return
    try {
      const now = a.ctx.currentTime
      for (const n of FANFARE_NOTES) playNote(a.ctx, a.out, n.freq, now + n.at, n.len, 0.22)
    } catch {
      // ignore
    }
  },
}

/** Rising fanfare (C5 E5 G5 then a held C6), about 1.5 seconds (spec 003 R7). */
export const FANFARE_NOTES: readonly { freq: number; at: number; len: number }[] = [
  { freq: 523.25, at: 0, len: 0.14 },
  { freq: 659.25, at: 0.15, len: 0.14 },
  { freq: 783.99, at: 0.3, len: 0.14 },
  { freq: 1046.5, at: 0.45, len: 1.05 },
]

function playNote(c: AudioContext, out: AudioNode, freq: number, start: number, len: number, peak: number) {
  for (const [type, mult, gainMult] of [
    ['triangle', 1, 1],
    ['sine', 0.5, 0.6], // an octave below for body
  ] as const) {
    const osc = c.createOscillator()
    osc.type = type
    osc.frequency.value = freq * mult
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, start)
    g.gain.exponentialRampToValueAtTime(peak * gainMult, start + 0.015)
    g.gain.setValueAtTime(peak * gainMult, start + Math.max(0.02, len - 0.12))
    g.gain.exponentialRampToValueAtTime(0.0001, start + len)
    osc.connect(g)
    g.connect(out)
    osc.start(start)
    osc.stop(start + len + 0.02)
  }
}


/** For tests: forget the audio context so a new fake can be installed. */
export function resetSoundForTest() {
  ctx = null
  master = null
  roll = null
  rollBuffer = null
  noiseBuffer = null
}
