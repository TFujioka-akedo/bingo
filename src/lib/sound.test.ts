import { afterEach, describe, expect, it, vi } from 'vitest'
import { resetSoundForTest, sound } from './sound'

type Call = { node: string; method: string }

function fakeAudioContext(calls: Call[]) {
  const param = () => ({
    value: 1,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  })
  const node = (name: string, extra: Record<string, unknown> = {}) => ({
    connect: vi.fn(),
    start: vi.fn(() => calls.push({ node: name, method: 'start' })),
    stop: vi.fn(() => calls.push({ node: name, method: 'stop' })),
    gain: param(),
    frequency: param(),
    Q: param(),
    ...extra,
  })
  return class {
    state = 'running'
    currentTime = 0
    sampleRate = 8000
    destination = {}
    resume = vi.fn(() => Promise.resolve())
    createGain = () => node('gain')
    createDynamicsCompressor = () => node('compressor')
    createBiquadFilter = () => node('filter')
    createOscillator = () => node('oscillator')
    createBufferSource = () => node('source')
    createBuffer = (_ch: number, len: number) => {
      const data = new Float32Array(len)
      return { getChannelData: () => data, data }
    }
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  resetSoundForTest()
})

describe('sound', () => {
  it('[002/AC11.1] does nothing and throws nothing without AudioContext', () => {
    vi.stubGlobal('AudioContext', undefined)
    vi.stubGlobal('webkitAudioContext', undefined)
    expect(() => {
      sound.startRoll()
      sound.stopRoll()
      sound.hit()
    }).not.toThrow()
  })

  it('starts a looping roll, stops it, and plays a hit with Web Audio', () => {
    const calls: Call[] = []
    vi.stubGlobal('AudioContext', fakeAudioContext(calls))
    sound.startRoll()
    expect(calls).toEqual([{ node: 'source', method: 'start' }])
    sound.stopRoll()
    expect(calls.at(-1)).toEqual({ node: 'source', method: 'stop' })
    calls.length = 0
    sound.hit()
    expect(calls.filter((c) => c.method === 'start').map((c) => c.node).sort()).toEqual([
      'oscillator', 'oscillator', 'oscillator', 'source',
    ])
  })

  it('plays the fanfare as rising notes with Web Audio, and nothing without it', () => {
    const calls: Call[] = []
    vi.stubGlobal('AudioContext', fakeAudioContext(calls))
    sound.fanfare()
    expect(calls.filter((c) => c.node === 'oscillator' && c.method === 'start').length).toBeGreaterThanOrEqual(4)
    resetSoundForTest()
    vi.stubGlobal('AudioContext', undefined)
    vi.stubGlobal('webkitAudioContext', undefined)
    expect(() => sound.fanfare()).not.toThrow()
  })
})
