<template>
  <div class="lyrics-view">
    <div v-if="!hasLyrics" class="no-lyrics">
      <p>暂无歌词</p>
      <span>请将 .lrc 文件放在音乐同目录下</span>
    </div>
    <div v-else class="lyrics-stage" ref="stageRef">
      <div
        ref="trackRef"
        class="lyrics-track"
        :style="{ transform: `translateY(${offset}px)` }"
      >
        <div
          v-for="line in displayLines"
          :key="line.index"
          class="lyric-line"
          :class="{
            active: line.isActive,
            past: line.isPast,
            future: line.isFuture
          }"
          :style="{ fontSize: line.fontSize + 'px' }"
        >
          <span v-if="line.isActive" class="lyric-text active-text">
            <span class="lyric-done" :style="{ width: line.progress + '%' }">{{ line.text }}</span>
            <span class="lyric-remain">{{ line.text }}</span>
          </span>
          <span v-else class="lyric-text">{{ line.text }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useLyricsStore } from '../stores/lyrics'
import { usePlayerStore } from '../stores/player'

const lyricsStore = useLyricsStore()
const playerStore = usePlayerStore()
const stageRef = ref<HTMLElement | null>(null)
const trackRef = ref<HTMLElement | null>(null)
const offset = ref(0)

const hasLyrics = computed(() => lyricsStore.hasLyrics)

const displayLines = computed(() => {
  const context = lyricsStore.contextLines(5, 5)
  const activeIdx = lyricsStore.activeIndex
  const lines = lyricsStore.lyricLines

  return context.map((line) => {
    const lineIndex = lines.indexOf(line)
    const dist = Math.abs(lineIndex - activeIdx)
    const isActive = dist === 0
    const isPast = lineIndex < activeIdx
    const isFuture = lineIndex > activeIdx

    const fontSize = isActive ? 16 : Math.max(12, 15 - dist * 1.2)
    const opacity = isActive ? 1 : isPast ? 0.6 : Math.max(0.18, 0.65 - dist * 0.12)

    // Progress within current line
    let progress = 0
    if (isActive) {
      const currentTime = playerStore.currentTime
      const lineStart = line.time
      const nextLine = lines[activeIdx + 1]
      const lineEnd = nextLine ? nextLine.time : lineStart + 5
      const duration = lineEnd - lineStart
      if (duration > 0) {
        progress = Math.min(100, ((currentTime - lineStart) / duration) * 100)
      }
    }

    return { index: lineIndex, text: line.text, isActive, isPast, isFuture, fontSize, opacity, progress }
  })
})

function recalcOffset(): void {
  const track = trackRef.value
  const activeEl = track?.querySelector('.lyric-line.active') as HTMLElement | null
  if (!track || !activeEl) return

  const trackH = track.scrollHeight
  const activeCenter = activeEl.offsetTop + activeEl.offsetHeight / 2

  offset.value = trackH / 2 - activeCenter
}

let resizeObs: ResizeObserver | null = null

watch(() => lyricsStore.activeIndex, async () => {
  await nextTick()
  recalcOffset()
})

onMounted(() => {
  if (stageRef.value) {
    resizeObs = new ResizeObserver(() => recalcOffset())
    resizeObs.observe(stageRef.value)
  }
})

onUnmounted(() => {
  resizeObs?.disconnect()
  resizeObs = null
})
</script>

<style scoped>
.lyrics-view {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  overflow: hidden;
}

.no-lyrics {
  text-align: center;
  color: var(--text-secondary);
}

.no-lyrics p {
  font-size: 16px;
  margin-bottom: 8px;
}

.no-lyrics span {
  font-size: 12px;
  color: var(--text-tertiary);
}

.lyrics-stage {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  mask-image: linear-gradient(
    to bottom,
    transparent 0%,
    black 20%,
    black 80%,
    transparent 100%
  );
  -webkit-mask-image: linear-gradient(
    to bottom,
    transparent 0%,
    black 20%,
    black 80%,
    transparent 100%
  );
}

.lyrics-track {
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: transform 800ms cubic-bezier(0.25, 0.08, 0.25, 1);
}

.lyric-line {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56px;
  text-align: center;
  white-space: nowrap;
  transition:
    font-size 500ms ease,
    opacity   500ms ease;
}

.lyric-text {
  display: block;
  color: var(--lyric-inactive);
  transition: color 500ms ease;
}

.lyric-line.past .lyric-text {
  color: var(--lyric-past);
}

.lyric-line.future .lyric-text {
  color: var(--lyric-future);
}

.lyric-line.active .lyric-text {
  font-weight: 600;
}

/* Stacked overlap technique for sung-progress fill */
.active-text {
  position: relative;
  display: inline-block;
}

.lyric-done {
  position: absolute;
  left: 0;
  top: 0;
  overflow: hidden;
  white-space: nowrap;
  color: var(--accent);
  z-index: 1;
}

.lyric-remain {
  color: var(--lyric-active);
}
</style>
