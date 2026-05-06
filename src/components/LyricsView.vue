<template>
  <div class="lyrics-view">
    <div v-if="!hasLyrics" class="no-lyrics">
      <p>暂无歌词</p>
      <span>请将 .lrc 文件放在音乐同目录下</span>
    </div>
    <div v-else class="lyrics-scroll" ref="scrollRef">
      <div
        v-for="(line, index) in displayLines"
        :key="index"
        class="lyric-line"
        :class="{ active: line.isActive, past: line.isPast }"
      >
        {{ line.text }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'
import { useLyricsStore } from '../stores/lyrics'

const lyricsStore = useLyricsStore()
const scrollRef = ref<HTMLElement | null>(null)

const hasLyrics = computed(() => lyricsStore.hasLyrics)

const displayLines = computed(() => {
  const context = lyricsStore.contextLines(4, 5)
  return context.map((line, i) => ({
    text: line.text,
    isActive: i === 4,
    isPast: lyricsStore.lyricLines.indexOf(line) < lyricsStore.activeIndex
  }))
})

watch(() => lyricsStore.activeIndex, async () => {
  await nextTick()
  const activeEl = scrollRef.value?.querySelector('.lyric-line.active')
  if (activeEl) {
    activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
})
</script>

<style scoped>
.lyrics-view {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 24px;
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

.lyrics-scroll {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  max-height: 100%;
  overflow-y: auto;
  scrollbar-width: none;
}

.lyrics-scroll::-webkit-scrollbar {
  display: none;
}

.lyric-line {
  font-size: 14px;
  color: var(--text-tertiary);
  transition: all 300ms ease;
  text-align: center;
  padding: 2px 0;
}

.lyric-line.active {
  font-size: 22px;
  font-weight: 600;
  color: var(--text-primary);
  background: linear-gradient(90deg, var(--accent), var(--text-primary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.lyric-line.past {
  color: var(--text-secondary);
}
</style>
