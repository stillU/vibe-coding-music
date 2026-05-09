<template>
  <div
    class="volume-widget"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
  >
    <div class="volume-slider-wrap" :class="{ visible: expanded }">
      <input
        type="range"
        class="volume-slider"
        min="0"
        max="100"
        :value="Math.round(volume * 100)"
        @input="onInput"
        orient="vertical"
      />
    </div>
    <button class="btn-icon volume-icon" :class="{ active: expanded }" @click.stop="onToggleMute">
      <!-- Muted -->
      <svg v-if="volume === 0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <line x1="23" y1="9" x2="17" y2="15" />
        <line x1="17" y1="9" x2="23" y2="15" />
      </svg>
      <!-- Low volume -->
      <svg v-else-if="volume < 0.5" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      </svg>
      <!-- High volume -->
      <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  volume: number
}>()

const emit = defineEmits<{
  (e: 'volumeChange', value: number): void
}>()

const expanded = ref(false)
let collapseTimer: ReturnType<typeof setTimeout> | null = null
const lastVolume = ref(0.7)

function onEnter(): void {
  if (collapseTimer) clearTimeout(collapseTimer)
  expanded.value = true
}

function onLeave(): void {
  collapseTimer = setTimeout(() => { expanded.value = false }, 800)
}

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement
  const val = parseInt(target.value, 10) / 100
  if (val > 0) lastVolume.value = val
  emit('volumeChange', val)
}

function onToggleMute(): void {
  if (props.volume > 0) {
    lastVolume.value = props.volume
    emit('volumeChange', 0)
  } else {
    emit('volumeChange', lastVolume.value)
  }
}
</script>

<style scoped>
.volume-widget {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
}

.volume-icon {
  flex-shrink: 0;
}

.volume-slider-wrap {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  height: 0;
  overflow: hidden;
  opacity: 0;
  transition: height 150ms ease-out, opacity 100ms ease-out;
  padding-bottom: 6px;
  display: flex;
  justify-content: center;
}

.volume-slider-wrap.visible {
  height: 90px;
  opacity: 1;
}

.volume-slider {
  -webkit-appearance: slider-vertical;
  appearance: slider-vertical;
  width: 8px;
  height: 80px;
  background: var(--progress-bg);
  border-radius: 4px;
  outline: none;
  cursor: pointer;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--accent);
  cursor: pointer;
}
</style>
