import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { LyricLine } from '../types'
import { parseLRC } from '../services/lyrics-parser'

export const useLyricsStore = defineStore('lyrics', () => {
  const lyricLines = ref<LyricLine[]>([])
  const activeIndex = ref(-1)
  const rawContent = ref('')

  const hasLyrics = computed(() => lyricLines.value.length > 0)

  function parseFromContent(content: string): void {
    rawContent.value = content
    lyricLines.value = parseLRC(content)
  }

  function updateActiveIndex(currentTime: number): void {
    const lines = lyricLines.value
    if (lines.length === 0) {
      activeIndex.value = -1
      return
    }
    let lo = 0
    let hi = lines.length - 1
    while (lo < hi) {
      const mid = Math.floor((lo + hi + 1) / 2)
      if (lines[mid].time <= currentTime) {
        lo = mid
      } else {
        hi = mid - 1
      }
    }
    if (lines[lo].time <= currentTime) {
      activeIndex.value = lo
    } else {
      activeIndex.value = -1
    }
  }

  function contextLines(before: number, after: number): LyricLine[] {
    if (activeIndex.value < 0) return lyricLines.value.slice(0, Math.max(before, after) + 1)
    const start = Math.max(0, activeIndex.value - before)
    const end = Math.min(lyricLines.value.length, activeIndex.value + after + 1)
    return lyricLines.value.slice(start, end)
  }

  function clear(): void {
    lyricLines.value = []
    activeIndex.value = -1
    rawContent.value = ''
  }

  return { lyricLines, activeIndex, hasLyrics, parseFromContent, updateActiveIndex, contextLines, clear }
})
