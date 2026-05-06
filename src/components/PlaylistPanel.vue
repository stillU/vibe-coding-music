<template>
  <Transition name="panel-slide">
    <div v-if="isOpen" class="playlist-panel glass-panel">
      <div class="panel-header">
        <h3>播放列表</h3>
        <span class="track-count">{{ trackCount }} 首</span>
      </div>
      <div class="panel-body">
        <div v-if="isEmpty" class="empty-state">
          <p>播放列表为空</p>
          <span>请先导入音乐文件夹</span>
        </div>
        <div
          v-for="track in tracks"
          :key="track.id"
          class="track-item"
          :class="{ active: track.id === currentId }"
          @dblclick="playTrack(track)"
        >
          <div class="track-item-info">
            <div class="track-item-title">{{ track.title }}</div>
            <div class="track-item-artist">{{ track.artist }}</div>
          </div>
          <div class="track-item-duration">{{ formatTime(track.duration) }}</div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePlaylistStore } from '../stores/playlist'
import { usePlayerStore } from '../stores/player'
import type { Track } from '../types'

const playlist = usePlaylistStore()
const player = usePlayerStore()

defineProps<{
  isOpen: boolean
}>()

const tracks = computed(() => playlist.tracks)
const trackCount = computed(() => playlist.trackCount)
const isEmpty = computed(() => playlist.isEmpty)
const currentId = computed(() => player.currentTrack?.id ?? null)

function playTrack(track: Track): void {
  player.play(track)
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}
</script>

<style scoped>
.playlist-panel {
  position: fixed;
  right: 0;
  top: 0;
  bottom: 0;
  width: 280px;
  display: flex;
  flex-direction: column;
  z-index: 100;
  border-radius: var(--radius-lg) 0 0 var(--radius-lg);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 16px 12px;
  border-bottom: 1px solid var(--panel-border);
}

.panel-header h3 {
  font-size: 15px;
  font-weight: 600;
}

.track-count {
  font-size: 12px;
  color: var(--text-secondary);
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.empty-state {
  text-align: center;
  color: var(--text-secondary);
  padding: 40px 16px;
}

.empty-state p {
  font-size: 14px;
  margin-bottom: 4px;
}

.empty-state span {
  font-size: 12px;
  color: var(--text-tertiary);
}

.track-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.track-item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.track-item.active {
  background: rgba(161, 140, 209, 0.15);
}

.track-item.active .track-item-title {
  color: var(--accent);
}

.track-item-title {
  font-size: 13px;
  color: var(--text-primary);
}

.track-item-artist {
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.track-item-duration {
  font-size: 11px;
  color: var(--text-tertiary);
}

.panel-slide-enter-active,
.panel-slide-leave-active {
  transition: transform 300ms ease-out;
}

.panel-slide-enter-from,
.panel-slide-leave-to {
  transform: translateX(100%);
}
</style>
