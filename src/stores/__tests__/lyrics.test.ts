import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useLyricsStore } from '../lyrics'

const sampleLRC = `[00:05.00]Line one
[00:10.00]Line two
[00:15.00]Line three`

describe('useLyricsStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty', () => {
    const store = useLyricsStore()
    expect(store.lyricLines).toEqual([])
    expect(store.activeIndex).toBe(-1)
    expect(store.hasLyrics).toBe(false)
  })

  it('parseFromContent() parses LRC content', () => {
    const store = useLyricsStore()
    store.parseFromContent(sampleLRC)
    expect(store.lyricLines).toHaveLength(3)
    expect(store.hasLyrics).toBe(true)
  })

  it('updateActiveIndex() finds correct line for time', () => {
    const store = useLyricsStore()
    store.parseFromContent(sampleLRC)
    store.updateActiveIndex(7)
    expect(store.activeIndex).toBe(0)
    store.updateActiveIndex(12)
    expect(store.activeIndex).toBe(1)
    store.updateActiveIndex(20)
    expect(store.activeIndex).toBe(2)
  })

  it('clear() resets state', () => {
    const store = useLyricsStore()
    store.parseFromContent(sampleLRC)
    store.clear()
    expect(store.lyricLines).toEqual([])
    expect(store.activeIndex).toBe(-1)
  })

  it('contextLines returns surrounding lines', () => {
    const store = useLyricsStore()
    store.parseFromContent(sampleLRC)
    store.updateActiveIndex(12)
    const context = store.contextLines(2, 3)
    expect(context).toHaveLength(3) // only 3 total lines exist
    expect(context[0].text).toBe('Line one')
    expect(context[1].text).toBe('Line two')
    expect(context[2].text).toBe('Line three')
  })
})
