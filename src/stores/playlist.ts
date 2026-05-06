import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Track } from '../types'

export const usePlaylistStore = defineStore('playlist', () => {
  const tracks = ref<Track[]>([])

  const trackCount = computed(() => tracks.value.length)
  const isEmpty = computed(() => tracks.value.length === 0)

  function addTracks(newTracks: Track[]): void {
    tracks.value.push(...newTracks)
  }

  function removeTrack(id: string): void {
    tracks.value = tracks.value.filter(t => t.id !== id)
  }

  function clear(): void {
    tracks.value = []
  }

  return { tracks, trackCount, isEmpty, addTracks, removeTrack, clear }
})
