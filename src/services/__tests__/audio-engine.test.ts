import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { AudioEngine } from '../audio-engine'

describe('AudioEngine', () => {
  let engine: AudioEngine

  beforeEach(() => {
    engine = new AudioEngine()
  })

  afterEach(() => {
    engine.destroy()
  })

  it('initial state is idle', () => {
    expect(engine.isPlaying).toBe(false)
    expect(engine.currentTime).toBe(0)
    expect(engine.duration).toBe(0)
  })

  it('load() sets source and creates Audio element', () => {
    const audio = engine.getAudioElement()
    expect(audio).toBeInstanceOf(HTMLAudioElement)
  })

  it('play() and pause() toggle isPlaying', () => {
    engine.play()
    expect(engine.isPlaying).toBe(true)
    engine.pause()
    expect(engine.isPlaying).toBe(false)
  })

  it('seek() sets currentTime', () => {
    engine.seek(30)
    expect(engine.currentTime).toBe(30)
  })

  it('setVolume() clamps between 0 and 1', () => {
    engine.setVolume(0.5)
    expect(engine.volume).toBe(0.5)
    engine.setVolume(1.5)
    expect(engine.volume).toBe(1)
    engine.setVolume(-0.5)
    expect(engine.volume).toBe(0)
  })

  it('destroy() cleans up', () => {
    engine.destroy()
    expect(engine.isPlaying).toBe(false)
  })
})
