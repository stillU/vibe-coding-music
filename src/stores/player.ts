import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Track } from '../types'
import { AudioEngine } from '../services/audio-engine'
import { usePlaylistStore } from './playlist'

export const usePlayerStore = defineStore('player', () => {
  const currentTrack = ref<Track | null>(null)
  const isPlaying = ref(false)
  const currentTime = ref(0)
  const volume = ref(0.7)

  const engine = new AudioEngine()

  engine.onTimeUpdate(() => {
    currentTime.value = engine.currentTime
  })

  engine.onEnded(() => {
    next()
  })

  function play(track: Track): void {
    currentTrack.value = track
    engine.load(track.filePath)
    engine.play()
    isPlaying.value = true
  }

  function pause(): void {
    engine.pause()
    isPlaying.value = false
  }

  function resume(): void {
    engine.play()
    isPlaying.value = true
  }

  function next(): void {
    const playlist = usePlaylistStore()
    if (playlist.tracks.length === 0) return
    const idx = playlist.tracks.findIndex(t => t.id === currentTrack.value?.id)
    const nextIdx = (idx + 1) % playlist.tracks.length
    play(playlist.tracks[nextIdx])
  }

  function prev(): void {
    const playlist = usePlaylistStore()
    if (playlist.tracks.length === 0) return
    const idx = playlist.tracks.findIndex(t => t.id === currentTrack.value?.id)
    const prevIdx = (idx - 1 + playlist.tracks.length) % playlist.tracks.length
    play(playlist.tracks[prevIdx])
  }

  function seek(time: number): void {
    engine.seek(time)
    currentTime.value = time
  }

  function setVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(1, vol))
    volume.value = clamped
    engine.setVolume(clamped)
  }

  function playTrackById(id: string): void {
    const playlist = usePlaylistStore()
    const track = playlist.tracks.find(t => t.id === id)
    if (track) play(track)
  }

  const duration = computed(() => currentTrack.value?.duration ?? 0)

  return {
    currentTrack, isPlaying, currentTime, volume, duration,
    play, pause, resume, next, prev, seek, setVolume, playTrackById
  }
})
