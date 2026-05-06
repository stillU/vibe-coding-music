import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useUIStore } from '../ui'

describe('useUIStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('defaults: album view, playlist closed, not fullscreen', () => {
    const store = useUIStore()
    expect(store.viewMode).toBe('album')
    expect(store.isPlaylistOpen).toBe(false)
    expect(store.isFullscreen).toBe(false)
  })

  it('toggleView() switches between album and lyrics', () => {
    const store = useUIStore()
    store.toggleView()
    expect(store.viewMode).toBe('lyrics')
    store.toggleView()
    expect(store.viewMode).toBe('album')
  })

  it('togglePlaylist() toggles isPlaylistOpen', () => {
    const store = useUIStore()
    store.togglePlaylist()
    expect(store.isPlaylistOpen).toBe(true)
    store.togglePlaylist()
    expect(store.isPlaylistOpen).toBe(false)
  })

  it('setFullscreen() sets isFullscreen', () => {
    const store = useUIStore()
    store.setFullscreen(true)
    expect(store.isFullscreen).toBe(true)
    store.setFullscreen(false)
    expect(store.isFullscreen).toBe(false)
  })
})
