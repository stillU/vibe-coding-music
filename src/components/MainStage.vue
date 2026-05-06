<template>
  <div class="main-stage" @dblclick="onDoubleClick">
    <Transition :name="transitionName" mode="out-in">
      <AlbumView
        v-if="viewMode === 'album'"
        :key="'album-' + (currentTrack?.id ?? 'empty')"
        :track="currentTrack"
        :currentTime="currentTime"
        :duration="duration"
        @seek="onSeek"
      />
      <LyricsView
        v-else
        :key="'lyrics-' + (currentTrack?.id ?? 'empty')"
      />
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { usePlayerStore } from '../stores/player'
import { usePlaylistStore } from '../stores/playlist'
import { useUIStore } from '../stores/ui'
import { useLyricsStore } from '../stores/lyrics'
import AlbumView from './AlbumView.vue'
import LyricsView from './LyricsView.vue'

const player = usePlayerStore()
const playlist = usePlaylistStore()
const ui = useUIStore()
const lyrics = useLyricsStore()

const viewMode = computed(() => ui.viewMode)
const currentTrack = computed(() => player.currentTrack)
const currentTime = computed(() => player.currentTime)
const duration = computed(() => player.duration)

const transitionName = ref('slide-left')
const firstLoad = ref(true)

watch(() => player.currentTrack?.id, (newId, oldId) => {
  if (firstLoad.value) {
    firstLoad.value = false
    return
  }
  if (!oldId) return

  const oldIdx = playlist.tracks.findIndex(t => t.id === oldId)
  const newIdx = playlist.tracks.findIndex(t => t.id === newId)
  transitionName.value = newIdx > oldIdx ? 'slide-left' : 'slide-right'
})

watch(currentTime, (t) => {
  lyrics.updateActiveIndex(t)
})

function onDoubleClick(): void {
  if (ui.isFullscreen) {
    ui.setFullscreen(false)
  } else {
    ui.toggleView()
  }
}

function onSeek(percent: number): void {
  player.seek(percent * player.duration)
}
</script>

<style scoped>
.main-stage {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 300ms ease-out;
}

.slide-left-enter-from {
  transform: translateX(100px);
  opacity: 0;
}

.slide-left-leave-to {
  transform: translateX(-100px);
  opacity: 0;
}

.slide-right-enter-from {
  transform: translateX(-100px);
  opacity: 0;
}

.slide-right-leave-to {
  transform: translateX(100px);
  opacity: 0;
}
</style>
