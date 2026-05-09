<template>
  <div
    class="controls-wrapper"
    :class="{ hidden: hidden }"
    @mouseenter="onWrapperEnter"
    @mouseleave="onWrapperLeave"
  >
    <div class="player-controls glass-panel" :class="{ fullscreen: isFullscreen }">
      <div class="progress-area">
        <div class="progress-bar" @mousedown="onProgressMouseDown">
          <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
          <div class="progress-thumb" :style="{ left: progressPercent + '%' }"></div>
        </div>
        <div class="time-labels">
          <span>{{ formatTime(currentTime) }}</span>
          <span>{{ formatTime(duration) }}</span>
        </div>
      </div>

      <div class="controls-row">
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
          <VolumeProximity
          :volume="volume"
          @volume-change="emit('volumeChange', $event)"
          @mouseenter="volSliderOpen = true; resetTimer()"
          @mouseleave="volSliderOpen = false; resetTimer()"
        />
        </div>

        <div class="controls-right">
          <button class="btn-icon" @click="emit('toggleSettings')" title="设置">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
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
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import VolumeProximity from './VolumeProximity.vue'

const props = defineProps<{
  isPlaying: boolean
  volume: number
  currentTime: number
  duration: number
  isFullscreen: boolean
}>()

const emit = defineEmits<{
  (e: 'prev'): void
  (e: 'next'): void
  (e: 'togglePlay'): void
  (e: 'togglePlaylist'): void
  (e: 'toggleSettings'): void
  (e: 'toggleFullscreen'): void
  (e: 'volumeChange', value: number): void
  (e: 'seek', percent: number): void
}>()

const hidden = ref(false)
const volSliderOpen = ref(false)
let hideTimer: ReturnType<typeof setTimeout> | null = null
const HIDE_DELAY = 3000

function resetTimer(): void {
  hidden.value = false
  if (hideTimer) clearTimeout(hideTimer)
  if (isDragging.value || volSliderOpen.value) return
  hideTimer = setTimeout(() => { hidden.value = true }, HIDE_DELAY)
}

function onWrapperEnter(): void {
  resetTimer()
}

function onWrapperLeave(): void {
  if (isDragging.value || volSliderOpen.value) return
  hidden.value = true
  if (hideTimer) clearTimeout(hideTimer)
}

const isDragging = ref(false)

const progressPercent = computed(() => props.duration > 0
  ? (props.currentTime / props.duration) * 100
  : 0)

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

function calcPercent(event: MouseEvent, el: HTMLElement): number {
  const rect = el.getBoundingClientRect()
  return Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
}

function onProgressMouseDown(event: MouseEvent): void {
  const bar = event.currentTarget as HTMLElement
  isDragging.value = true
  emit('seek', calcPercent(event, bar))

  const onMove = (e: MouseEvent) => emit('seek', calcPercent(e, bar))
  const onUp = () => {
    isDragging.value = false
    document.removeEventListener('mousemove', onMove)
    document.removeEventListener('mouseup', onUp)
    resetTimer()
  }
  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onUp)
}

onMounted(() => { resetTimer() })

onUnmounted(() => {
  isDragging.value = false
  if (hideTimer) clearTimeout(hideTimer)
})
</script>

<style scoped>
.controls-wrapper {
  flex-shrink: 0;
  -webkit-app-region: no-drag;
}

.player-controls {
  display: flex;
  flex-direction: column;
  padding: 8px 24px 10px;
  border-radius: var(--radius-lg);
  margin: 0 12px 12px;
  transition: transform 400ms cubic-bezier(0.4, 0, 0.2, 1), opacity 400ms ease;
}

.controls-wrapper.hidden .player-controls {
  transform: translateY(calc(100% + 12px));
  opacity: 0;
}

.progress-area {
  width: 100%;
  padding: 0 0 8px;
}

.progress-bar {
  width: 100%;
  height: 4px;
  background: var(--progress-bg);
  border-radius: 2px;
  cursor: pointer;
  overflow: visible;
  position: relative;
  -webkit-app-region: no-drag;
}

.progress-fill {
  height: 100%;
  background: var(--progress-fill);
  border-radius: 2px;
  transition: width 100ms linear;
}

.progress-thumb {
  position: absolute;
  top: 50%;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--progress-fill);
  transform: translate(-50%, -50%);
  opacity: 0;
  transition: opacity 150ms ease;
  pointer-events: none;
}

.progress-bar:hover .progress-thumb,
.progress-bar:active .progress-thumb {
  opacity: 1;
}

.time-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 4px;
  font-size: 11px;
  color: var(--text-tertiary);
}

.controls-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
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

.player-controls.fullscreen {
  margin: 0;
  border-radius: 0;
}
</style>
