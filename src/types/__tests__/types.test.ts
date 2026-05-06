import { describe, it, expect } from 'vitest'
import type { Track, LyricLine, ViewMode } from '../index'

describe('Type exports', () => {
  it('Track type is usable', () => {
    const track: Track = {
      id: '1',
      title: 'Test',
      artist: 'Artist',
      album: 'Album',
      filePath: '/path/to/file.mp3',
      cover: null,
      duration: 240
    }
    expect(track.title).toBe('Test')
  })

  it('LyricLine type is usable', () => {
    const line: LyricLine = { time: 10.5, text: 'Hello' }
    expect(line.time).toBe(10.5)
  })

  it('ViewMode values are assignable', () => {
    const mode: ViewMode = 'album'
    expect(mode).toBe('album')
  })
})
