import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ViewMode, SlideDirection } from '../types'

export const useUIStore = defineStore('ui', () => {
  const viewMode = ref<ViewMode>('album')
  const isPlaylistOpen = ref(false)
  const isFullscreen = ref(false)
  const slideDirection = ref<SlideDirection>(null)

  function toggleView(): void {
    viewMode.value = viewMode.value === 'album' ? 'lyrics' : 'album'
  }

  function togglePlaylist(): void {
    isPlaylistOpen.value = !isPlaylistOpen.value
  }

  function setFullscreen(val: boolean): void {
    isFullscreen.value = val
  }

  function setSlideDirection(dir: SlideDirection): void {
    slideDirection.value = dir
  }

  return {
    viewMode, isPlaylistOpen, isFullscreen, slideDirection,
    toggleView, togglePlaylist, setFullscreen, setSlideDirection
  }
})
