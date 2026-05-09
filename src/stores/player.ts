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

  const audioDuration = ref(0)

  const engine = new AudioEngine()

  engine.onTimeUpdate(() => {
    currentTime.value = engine.currentTime
  })

  engine.onDurationChange((d) => {
    audioDuration.value = d
  })

  engine.onEnded(() => {
    next()
  })

  async function play(track: Track): Promise<void> {
    currentTrack.value = track
    engine.load(track.filePath)
    try {
      await engine.play()
      isPlaying.value = true
    } catch {
      isPlaying.value = false
    }
  }

  function pause(): void {
    engine.pause()
    isPlaying.value = false
  }

  async function resume(): Promise<void> {
    try {
      await engine.play()
      isPlaying.value = true
    } catch {
      isPlaying.value = false
    }
  }

  async function next(): Promise<void> {
    const playlist = usePlaylistStore()
    if (playlist.tracks.length === 0) return
    const idx = playlist.tracks.findIndex(t => t.id === currentTrack.value?.id)
    const nextIdx = (idx + 1) % playlist.tracks.length
    await play(playlist.tracks[nextIdx])
  }

  async function prev(): Promise<void> {
    const playlist = usePlaylistStore()
    if (playlist.tracks.length === 0) return
    const idx = playlist.tracks.findIndex(t => t.id === currentTrack.value?.id)
    const prevIdx = (idx - 1 + playlist.tracks.length) % playlist.tracks.length
    await play(playlist.tracks[prevIdx])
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

  async function playTrackById(id: string): Promise<void> {
    const playlist = usePlaylistStore()
    const track = playlist.tracks.find(t => t.id === id)
    if (track) await play(track)
  }

  const duration = computed(() =>
    audioDuration.value > 0 ? audioDuration.value : (currentTrack.value?.duration ?? 0)
  )

  return {
    currentTrack, isPlaying, currentTime, volume, duration,
    play, pause, resume, next, prev, seek, setVolume, playTrackById
  }
})
