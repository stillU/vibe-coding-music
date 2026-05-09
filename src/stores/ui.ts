import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ViewMode, SlideDirection } from '../types'

export const useUIStore = defineStore('ui', () => {
  const viewMode = ref<ViewMode>('album')
  const isPlaylistOpen = ref(false)
  const isSettingsOpen = ref(false)
  const isFullscreen = ref(false)
  const slideDirection = ref<SlideDirection>(null)
  const theme = ref('purple')

  function toggleView(): void {
    viewMode.value = viewMode.value === 'album' ? 'lyrics' : 'album'
  }

  function togglePlaylist(): void {
    isPlaylistOpen.value = !isPlaylistOpen.value
  }

  function toggleSettings(): void {
    isSettingsOpen.value = !isSettingsOpen.value
  }

  function setFullscreen(val: boolean): void {
    isFullscreen.value = val
  }

  function setSlideDirection(dir: SlideDirection): void {
    slideDirection.value = dir
  }

  function setTheme(key: string): void {
    theme.value = key
  }

  return {
    viewMode, isPlaylistOpen, isSettingsOpen, isFullscreen, slideDirection, theme,
    toggleView, togglePlaylist, toggleSettings, setFullscreen, setSlideDirection, setTheme
  }
})
