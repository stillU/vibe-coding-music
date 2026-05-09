import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { usePlayerStore } from '../player'
import { usePlaylistStore } from '../playlist'
import type { Track } from '../../types'

const mockTrack: Track = {
  id: '1', title: 'Test', artist: 'Artist', album: 'Album',
  filePath: '/test.mp3', cover: null, duration: 200
}

const mockTrack2: Track = {
  id: '2', title: 'Test2', artist: 'Artist2', album: 'Album2',
  filePath: '/test2.mp3', cover: null, duration: 180
}

describe('usePlayerStore', () => {
  beforeEach(() => {
    vi.spyOn(HTMLAudioElement.prototype, 'play').mockImplementation(function (this: HTMLAudioElement) {
      this.dispatchEvent(new Event('play'))
      return Promise.resolve()
    })
    vi.spyOn(HTMLAudioElement.prototype, 'pause').mockImplementation(function (this: HTMLAudioElement) {
      this.dispatchEvent(new Event('pause'))
    })
    setActivePinia(createPinia())
    const playlist = usePlaylistStore()
    playlist.tracks = [mockTrack, mockTrack2]
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('initial state has no track, not playing', () => {
    const store = usePlayerStore()
    expect(store.currentTrack).toBeNull()
    expect(store.isPlaying).toBe(false)
    expect(store.currentTime).toBe(0)
  })

  it('play(track) sets current track and isPlaying', async () => {
    const store = usePlayerStore()
    await store.play(mockTrack)
    expect(store.currentTrack).toEqual(mockTrack)
    expect(store.isPlaying).toBe(true)
  })

  it('pause() and resume() toggle isPlaying', async () => {
    const store = usePlayerStore()
    await store.play(mockTrack)
    store.pause()
    expect(store.isPlaying).toBe(false)
    await store.resume()
    expect(store.isPlaying).toBe(true)
  })

  it('next() advances to next track', async () => {
    const store = usePlayerStore()
    await store.play(mockTrack)
    await store.next()
    expect(store.currentTrack?.id).toBe('2')
  })

  it('prev() goes to previous track', async () => {
    const store = usePlayerStore()
    await store.play(mockTrack2)
    await store.prev()
    expect(store.currentTrack?.id).toBe('1')
  })

  it('seek() updates currentTime', () => {
    const store = usePlayerStore()
    store.seek(45)
    expect(store.currentTime).toBe(45)
  })

  it('setVolume() updates volume', () => {
    const store = usePlayerStore()
    store.setVolume(0.8)
    expect(store.volume).toBe(0.8)
  })

  it('playTrackById() plays track from playlist by id', async () => {
    const store = usePlayerStore()
    await store.playTrackById('2')
    expect(store.currentTrack?.id).toBe('2')
    expect(store.isPlaying).toBe(true)
  })
})
