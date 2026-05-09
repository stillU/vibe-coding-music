<template>
  <div
    class="app-container"
    :class="['theme-' + ui.theme, { fullscreen: ui.isFullscreen }]"
    @dblclick="onFullscreenDblClick"
  >
    <div class="app-background"></div>
    <div class="app-content">
      <div class="titlebar">
        <div class="window-controls">
          <button class="win-btn win-min" @click="onMinimize" title="最小化">
            <svg width="10" height="10" viewBox="0 0 10 2"><rect width="10" height="2" fill="currentColor" /></svg>
          </button>
          <button class="win-btn win-close" @click="onClose" title="关闭">
            <svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 1l8 8M9 1l-8 8" stroke="currentColor" stroke-width="1.5" /></svg>
          </button>
        </div>
      </div>

      <MainStage />

      <PlayerControls
        :isPlaying="player.isPlaying"
        :volume="player.volume"
        :currentTime="player.currentTime"
        :duration="player.duration"
        :isFullscreen="ui.isFullscreen"
        @prev="player.prev"
        @next="player.next"
        @togglePlay="togglePlay"
        @togglePlaylist="ui.togglePlaylist"
        @toggleFullscreen="onToggleFullscreen"
        @toggleSettings="ui.toggleSettings"
        @volumeChange="player.setVolume"
        @seek="onSeek"
      />

      <PlaylistPanel :isOpen="ui.isPlaylistOpen" @importFolder="onImportFolder" @close="ui.togglePlaylist" />
      <SettingsPanel :isOpen="ui.isSettingsOpen" @close="ui.toggleSettings" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { watch, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { usePlayerStore } from './stores/player'
import { usePlaylistStore } from './stores/playlist'
import { useUIStore } from './stores/ui'
import { useLyricsStore } from './stores/lyrics'
import { useKeyboard } from './composables/useKeyboard'
import MainStage from './components/MainStage.vue'
import PlayerControls from './components/PlayerControls.vue'
import PlaylistPanel from './components/PlaylistPanel.vue'
import SettingsPanel from './components/SettingsPanel.vue'

const player = usePlayerStore()
const { currentTrack } = storeToRefs(player)
const playlist = usePlaylistStore()
const ui = useUIStore()
const lyrics = useLyricsStore()

useKeyboard()

onMounted(async () => {
  if (window.electronAPI) {
    window.electronAPI.onFullscreenChanged((isFs) => {
      ui.setFullscreen(isFs)
    })
    const saved = localStorage.getItem('music-folder')
    if (saved && playlist.isEmpty) {
      try {
        const tracks = await window.electronAPI.scanFolderPath(saved)
        if (tracks.length > 0) playlist.addTracks(tracks)
      } catch { /* folder no longer exists */ }
    }
  }
})

async function togglePlay(): Promise<void> {
  if (player.currentTrack) {
    player.isPlaying ? player.pause() : await player.resume()
  } else if (playlist.tracks.length > 0) {
    await player.play(playlist.tracks[0])
  }
}

function extractDir(fileUrl: string): string {
  const p = fileUrl.replace(/^media:\/\/file\//, '').replace(/^file:\/\/\//, '')
  const sep = p.includes('\\') ? '\\' : '/'
  return p.slice(0, p.lastIndexOf(sep))
}

async function onImportFolder(): Promise<void> {
  try {
    if (window.electronAPI) {
      const tracks = await window.electronAPI.scanFolder()
      if (tracks.length > 0) {
        playlist.clear()
        playlist.addTracks(tracks)
        localStorage.setItem('music-folder', extractDir(tracks[0].filePath))
      }
    } else {
      console.warn('electronAPI not available - running outside Electron?')
    }
  } catch (err) {
    // Dialog was cancelled or error occurred
  }
}

function onFullscreenDblClick(): void {
  if (ui.isFullscreen) {
    onToggleFullscreen()
  }
}

async function onToggleFullscreen(): Promise<void> {
  const newVal = !ui.isFullscreen
  ui.setFullscreen(newVal)
  if (window.electronAPI) {
    try {
      await window.electronAPI.setFullscreen(newVal)
    } catch {
      // running outside Electron or IPC failed
    }
  }
}

function onMinimize(): void {
  window.electronAPI?.minimizeWindow()
}

function onClose(): void {
  window.electronAPI?.closeWindow()
}

function onSeek(percent: number): void {
  player.seek(percent * player.duration)
}

watch(currentTrack, async (track) => {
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

.app-container.fullscreen .titlebar {
  display: none;
}

.app-container.fullscreen .app-content {
  -webkit-app-region: no-drag;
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
  justify-content: flex-end;
  align-items: center;
  padding: 4px 8px;
  -webkit-app-region: drag;
  height: 32px;
}

.window-controls {
  display: flex;
  gap: 6px;
  -webkit-app-region: no-drag;
}

.win-btn {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: transparent;
  color: var(--text-secondary);
  transition: background 150ms ease, color 150ms ease;
}

.win-btn:hover {
  color: var(--text-primary);
  background: var(--btn-hover-bg);
}

.win-close:hover {
  background: #e63946;
  color: #fff;
}
</style>
