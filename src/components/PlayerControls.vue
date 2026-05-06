<template>
  <div class="player-controls glass-panel">
    <button class="btn-icon" @click="emit('togglePlaylist')" title="播放列表">
      📋
    </button>

    <div class="controls-center">
      <button class="btn-icon" @click="emit('prev')" title="上一首">⏮</button>
      <VolumeProximity :volume="volume" @volume-change="emit('volumeChange', $event)" />
      <button class="btn-icon btn-play" @click="emit('togglePlay')" :title="isPlaying ? '暂停' : '播放'">
        {{ isPlaying ? '⏸' : '▶' }}
      </button>
      <button class="btn-icon" @click="emit('next')" title="下一首">⏭</button>
    </div>

    <div class="controls-right">
      <button class="btn-icon" @click="emit('toggleFullscreen')" title="全屏">
        ⛶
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
  padding: 8px 20px;
  border-radius: var(--radius-lg);
  margin: 0 12px 12px;
}

.controls-center {
  display: flex;
  align-items: center;
  gap: 8px;
}

.controls-right {
  display: flex;
  align-items: center;
  gap: 4px;
}
</style>
