<template>
  <div class="album-view">
    <div class="cover-container">
      <img v-if="track?.cover" :src="track.cover" class="cover-image" />
      <div v-else class="cover-placeholder">🎵</div>
    </div>
    <div class="track-info">
      <h2 class="track-title">{{ track?.title ?? '未选择歌曲' }}</h2>
      <p class="track-artist">{{ track?.artist ?? '' }}</p>
    </div>
    <div class="progress-area">
      <div class="progress-bar" @click="onProgressClick">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      </div>
      <div class="time-labels">
        <span>{{ formatTime(currentTime) }}</span>
        <span>{{ formatTime(duration) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Track } from '../types'

const props = defineProps<{
  track: Track | null
  currentTime: number
  duration: number
}>()

const emit = defineEmits<{
  (e: 'seek', percent: number): void
}>()

const progressPercent = computed(() => props.duration > 0
  ? (props.currentTime / props.duration) * 100
  : 0)

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

function onProgressClick(event: MouseEvent): void {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const percent = (event.clientX - rect.left) / rect.width
  emit('seek', Math.max(0, Math.min(1, percent)))
}
</script>

<style scoped>
.album-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 24px;
  height: 100%;
}

.cover-container {
  width: 200px;
  height: 200px;
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 64px;
  background: linear-gradient(135deg, #1e1e3a, #2d1b69);
}

.track-info {
  text-align: center;
}

.track-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.track-artist {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.progress-area {
  width: 280px;
}

.progress-bar {
  width: 100%;
  height: 4px;
  background: var(--progress-bg);
  border-radius: 2px;
  cursor: pointer;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--progress-fill);
  border-radius: 2px;
  transition: width 100ms linear;
}

.time-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 6px;
  font-size: 11px;
  color: var(--text-tertiary);
}
</style>
