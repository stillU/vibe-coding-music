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
  </div>
</template>

<script setup lang="ts">
import type { Track } from '../types'

defineProps<{
  track: Track | null
}>()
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
  box-shadow: 0 12px 40px color-mix(in srgb, var(--bg-start) 60%, transparent);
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
  background: linear-gradient(135deg, var(--bg-mid), var(--bg-end));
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
</style>
