<template>
  <div class="app-container" :class="{ fullscreen: ui.isFullscreen }">
    <div class="app-background"></div>
    <div class="app-content">
      <div class="titlebar">
        <span class="titlebar-text">🎵 The Music</span>
        <div class="titlebar-actions">
          <button class="btn-icon titlebar-btn" @click="onImportFolder" title="导入文件夹">
            📂
          </button>
        </div>
      </div>

      <MainStage />

      <PlayerControls
        :isPlaying="player.isPlaying"
        :volume="player.volume"
        @prev="player.prev"
        @next="player.next"
        @togglePlay="togglePlay"
        @togglePlaylist="ui.togglePlaylist"
        @toggleFullscreen="onToggleFullscreen"
        @volumeChange="player.setVolume"
      />

      <PlaylistPanel :isOpen="ui.isPlaylistOpen" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { watch } from 'vue'
import { usePlayerStore } from './stores/player'
import { usePlaylistStore } from './stores/playlist'
import { useUIStore } from './stores/ui'
import { useLyricsStore } from './stores/lyrics'
import { useKeyboard } from './composables/useKeyboard'
import MainStage from './components/MainStage.vue'
import PlayerControls from './components/PlayerControls.vue'
import PlaylistPanel from './components/PlaylistPanel.vue'

const player = usePlayerStore()
const playlist = usePlaylistStore()
const ui = useUIStore()
const lyrics = useLyricsStore()

useKeyboard()

function togglePlay(): void {
  if (player.currentTrack) {
    player.isPlaying ? player.pause() : player.resume()
  } else if (playlist.tracks.length > 0) {
    player.play(playlist.tracks[0])
  }
}

async function onImportFolder(): Promise<void> {
  try {
    if (window.electronAPI) {
      const tracks = await window.electronAPI.scanFolder()
      if (tracks.length > 0) {
        playlist.addTracks(tracks)
      }
    } else {
      console.warn('electronAPI not available - running outside Electron?')
    }
  } catch (err) {
    // Dialog was cancelled or error occurred
  }
}

async function onToggleFullscreen(): Promise<void> {
  ui.setFullscreen(!ui.isFullscreen)
}

watch(() => player.currentTrack, async (track) => {
  if (!track) {
    lyrics.clear()
    return
  }
  try {
    if (window.electronAPI) {
      const lrcContent = await window.electronAPI.readLyrics(track.filePath)
      if (lrcContent) {
        lyrics.parseFromContent(lrcContent)
      } else {
        lyrics.clear()
      }
    }
  } catch {
    lyrics.clear()
  }
})
</script>

<style scoped>
.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.app-background {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, var(--bg-start), var(--bg-mid), var(--bg-end));
  z-index: 0;
}

.app-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.titlebar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  -webkit-app-region: drag;
}

.titlebar-text {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
}

.titlebar-actions {
  display: flex;
  gap: 4px;
}

.titlebar-btn {
  font-size: 16px;
}
</style>
