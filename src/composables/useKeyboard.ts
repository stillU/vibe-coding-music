import { onMounted, onUnmounted } from 'vue'
import { usePlayerStore } from '../stores/player'
import { useUIStore } from '../stores/ui'

export function useKeyboard(): void {
  const player = usePlayerStore()
  const ui = useUIStore()

  function onKeyDown(event: KeyboardEvent): void {
    if ((event.target as HTMLElement)?.tagName === 'INPUT') return

    switch (event.code) {
      case 'Space':
        event.preventDefault()
        if (player.isPlaying) {
          player.pause()
        } else {
          player.resume()
        }
        break
      case 'ArrowLeft':
        event.preventDefault()
        player.seek(Math.max(0, player.currentTime - 5))
        break
      case 'ArrowRight':
        event.preventDefault()
        player.seek(Math.min(player.duration, player.currentTime + 5))
        break
      case 'Escape':
        if (ui.isFullscreen) {
          ui.setFullscreen(false)
        }
        break
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', onKeyDown)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', onKeyDown)
  })
}
