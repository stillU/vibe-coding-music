<template>
  <div
    class="volume-widget"
    @mouseenter="expanded = true"
    @mouseleave="expanded = false"
  >
    <div class="volume-slider-container" :class="{ visible: expanded }">
      <input
        type="range"
        class="volume-slider"
        min="0"
        max="100"
        :value="Math.round(volume * 100)"
        @input="onInput"
      />
    </div>
    <button class="btn-icon volume-icon" :class="{ active: expanded }">
      {{ volumeIcon }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  volume: number
}>()

const emit = defineEmits<{
  (e: 'volumeChange', value: number): void
}>()

const expanded = ref(false)

const volumeIcon = computed(() => {
  if (props.volume === 0) return '🔇'
  if (props.volume < 0.5) return '🔉'
  return '🔊'
})

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement
  emit('volumeChange', parseInt(target.value, 10) / 100)
}
</script>

<style scoped>
.volume-widget {
  display: flex;
  align-items: center;
  gap: 0;
  position: relative;
}

.volume-slider-container {
  width: 0;
  overflow: hidden;
  opacity: 0;
  transition: width 150ms ease-out, opacity 100ms ease-out;
}

.volume-slider-container.visible {
  width: 108px;
  opacity: 1;
}

.volume-slider {
  width: 100px;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: var(--progress-bg);
  border-radius: 2px;
  outline: none;
  cursor: pointer;
  margin-left: 8px;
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
