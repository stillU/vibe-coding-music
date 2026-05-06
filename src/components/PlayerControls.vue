<template>
  <div class="player-controls glass-panel">
    <button class="btn-icon" @click="emit('togglePlaylist')" title="播放列表">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <line x1="8" y1="6" x2="21" y2="6" />
        <line x1="8" y1="12" x2="21" y2="12" />
        <line x1="8" y1="18" x2="21" y2="18" />
        <line x1="3" y1="6" x2="3.01" y2="6" />
        <line x1="3" y1="12" x2="3.01" y2="12" />
        <line x1="3" y1="18" x2="3.01" y2="18" />
      </svg>
    </button>

    <div class="controls-center">
      <button class="btn-icon" @click="emit('prev')" title="上一首">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="19 20 9 12 19 4 19 20" />
          <line x1="5" y1="19" x2="5" y2="5" />
        </svg>
      </button>
      <button class="btn-icon btn-play" @click="emit('togglePlay')" :title="isPlaying ? '暂停' : '播放'">
        <svg v-if="!isPlaying" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="none">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
        <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="none">
          <rect x="5" y="4" width="5" height="16" rx="1" />
          <rect x="14" y="4" width="5" height="16" rx="1" />
        </svg>
      </button>
      <button class="btn-icon" @click="emit('next')" title="下一首">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="5 4 15 12 5 20 5 4" />
          <line x1="19" y1="5" x2="19" y2="19" />
        </svg>
      </button>
      <VolumeProximity :volume="volume" @volume-change="emit('volumeChange', $event)" />
    </div>

    <div class="controls-right">
      <button class="btn-icon" @click="emit('toggleFullscreen')" title="全屏">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 3 21 3 21 9" />
          <polyline points="9 21 3 21 3 15" />
          <line x1="21" y1="3" x2="14" y2="10" />
          <line x1="3" y1="21" x2="10" y2="14" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import VolumeProximity from './VolumeProximity.vue'

defineProps<{
  isPlaying: boolean
  volume: number
}>()

const emit = defineEmits<{
  (e: 'prev'): void
  (e: 'next'): void
  (e: 'togglePlay'): void
  (e: 'togglePlaylist'): void
  (e: 'toggleFullscreen'): void
  (e: 'volumeChange', value: number): void
}>()
</script>

<style scoped>
.player-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 24px;
  border-radius: var(--radius-lg);
  margin: 0 12px 12px;
}

.controls-center {
  display: flex;
  align-items: center;
  gap: 4px;
}

.controls-right {
  display: flex;
  align-items: center;
  gap: 4px;
}
</style>
