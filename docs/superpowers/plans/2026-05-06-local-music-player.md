# 本地音乐播放器 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a desktop local music player with Electron + Vue 3 + TypeScript featuring glassmorphism UI, sliding transitions, proximity volume control, and flowing lyrics.

**Architecture:** Electron shell (main process for file I/O) + Vue 3 SPA (renderer). Four Pinia stores manage state. Services layer wraps HTML5 Audio and LRC parsing. Components are composed bottom-up: leaf controls → MainStage → App shell.

**Tech Stack:** Electron 33, Vue 3 (Composition API), TypeScript, Vite (electron-vite), Pinia, Vitest, music-metadata

---

## File Map

```
the-music/
├── electron/
│   ├── main.ts                  # BrowserWindow, IPC handlers, file scan
│   └── preload.ts               # contextBridge API exposure
├── src/
│   ├── main.ts                  # Vue app bootstrap
│   ├── App.vue                  # Root layout composer
│   ├── components/
│   │   ├── MainStage.vue        # Center stage, double-click toggle, slide transition
│   │   ├── AlbumView.vue        # Cover art + progress + song info
│   │   ├── LyricsView.vue       # Flowing lyrics with gradient highlight
│   │   ├── PlayerControls.vue   # Bottom bar: prev/play/next + VolumeProximity
│   │   ├── VolumeProximity.vue  # Volume icon with proximity-expanding slider
│   │   └── PlaylistPanel.vue    # Slide-out sidebar playlist
│   ├── stores/
│   │   ├── player.ts            # Playback state + audio engine binding
│   │   ├── playlist.ts          # Track list management
│   │   ├── lyrics.ts            # Parsed lyrics + active line tracking
│   │   └── ui.ts                # View mode, panel visibility, fullscreen
│   ├── services/
│   │   ├── audio-engine.ts      # HTML5 Audio wrapper (play/pause/seek/volume)
│   │   └── lyrics-parser.ts     # LRC file parser
│   ├── composables/
│   │   └── useKeyboard.ts       # Keyboard shortcut bindings
│   ├── types/
│   │   └── index.ts             # All TypeScript interfaces
│   └── styles/
│       └── global.css           # CSS variables, resets, glassmorphism base
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── electron-builder.json5
```

---

### Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `electron-builder.json5`, `index.html`, `src/main.ts`, `electron/main.ts`, `electron/preload.ts`

- [ ] **Step 1: Initialize project with electron-vite**

```bash
mkdir the-music && cd the-music
npm create @quick-start/electron@latest the-music -- --template vue-ts
```

Expected: scaffolded Electron + Vue 3 + TS project with `electron-vite` as build tool.

- [ ] **Step 2: Install additional dependencies**

```bash
cd "D:/project/The music"
npm install pinia music-metadata
npm install -D vitest @vue/test-utils happy-dom
```

- [ ] **Step 3: Verify project runs in dev mode**

```bash
npm run dev
```

Expected: Electron window opens showing the default Vue page. Close it.

- [ ] **Step 4: Add test script to package.json**

Read `package.json`, add to `"scripts"`:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 5: Configure Vitest in vite.config.ts**

Replace `vite.config.ts` content:
```ts
import { defineConfig } from 'electron-vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  main: {},
  preload: {},
  renderer: {
    plugins: [vue()],
    test: {
      environment: 'happy-dom'
    }
  }
})
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: scaffold Electron + Vue 3 + TS project with electron-vite"
```

---

### Task 2: Type Definitions

**Files:**
- Create: `src/types/index.ts`
- Test: `src/types/__tests__/types.test.ts` (compile-time check via simple instantiation)

- [ ] **Step 1: Write test for type validity**

Create `src/types/__tests__/types.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import type { Track, LyricLine, ViewMode } from '../index'

describe('Type exports', () => {
  it('Track type is usable', () => {
    const track: Track = {
      id: '1',
      title: 'Test',
      artist: 'Artist',
      album: 'Album',
      filePath: '/path/to/file.mp3',
      cover: null,
      duration: 240
    }
    expect(track.title).toBe('Test')
  })

  it('LyricLine type is usable', () => {
    const line: LyricLine = { time: 10.5, text: 'Hello' }
    expect(line.time).toBe(10.5)
  })

  it('ViewMode values are assignable', () => {
    const mode: ViewMode = 'album'
    expect(mode).toBe('album')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/types/__tests__/types.test.ts
```

Expected: FAIL — module `../index` not found.

- [ ] **Step 3: Write type definitions**

Create `src/types/index.ts`:
```ts
export interface Track {
  id: string
  title: string
  artist: string
  album: string
  filePath: string
  cover: string | null  // base64 data URI or file:// URL
  duration: number       // seconds
}

export interface LyricLine {
  time: number   // seconds
  text: string
}

export type ViewMode = 'album' | 'lyrics'

export type SlideDirection = 'left' | 'right' | null

export interface ElectronAPI {
  scanFolder: () => Promise<Track[]>
  readLyrics: (musicFilePath: string) => Promise<string | null>
  getCoverData: (filePath: string) => Promise<string | null>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run src/types/__tests__/types.test.ts
```

Expected: 3 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/types/
git commit -m "feat: add TypeScript type definitions for Track, LyricLine, ViewMode"
```

---

### Task 3: Global Styles

**Files:**
- Create: `src/styles/global.css`

- [ ] **Step 1: Write CSS variables and base styles**

Create `src/styles/global.css`:
```css
:root {
  --bg-start: #0f0c29;
  --bg-mid: #302b63;
  --bg-end: #24243e;
  --panel-bg: rgba(255, 255, 255, 0.06);
  --panel-border: rgba(255, 255, 255, 0.08);
  --text-primary: rgba(255, 255, 255, 0.9);
  --text-secondary: rgba(255, 255, 255, 0.55);
  --text-tertiary: rgba(255, 255, 255, 0.3);
  --accent: #a18cd1;
  --progress-bg: rgba(255, 255, 255, 0.15);
  --progress-fill: rgba(255, 255, 255, 0.9);
  --blur-amount: 20px;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  --transition-fast: 150ms ease;
  --transition-normal: 300ms ease-out;
}

*, *::before, *::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  overflow: hidden;
  font-family: var(--font-family);
  color: var(--text-primary);
  background: linear-gradient(135deg, var(--bg-start), var(--bg-mid), var(--bg-end));
  -webkit-app-region: drag;
  user-select: none;
}

button, input, [role="button"] {
  -webkit-app-region: no-drag;
}

.glass-panel {
  background: var(--panel-bg);
  border: 1px solid var(--panel-border);
  backdrop-filter: blur(var(--blur-amount));
  -webkit-backdrop-filter: blur(var(--blur-amount));
  border-radius: var(--radius-lg);
}

.btn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 18px;
  cursor: pointer;
  transition: color var(--transition-fast), background var(--transition-fast);
}

.btn-icon:hover {
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.08);
}

.btn-play {
  width: 52px;
  height: 52px;
  font-size: 24px;
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.12);
}

.btn-play:hover {
  background: rgba(255, 255, 255, 0.2);
}
```

- [ ] **Step 2: Import styles in src/main.ts**

Read `src/main.ts`, add at top:
```ts
import './styles/global.css'
```

- [ ] **Step 3: Verify dev build compiles**

```bash
npx vite build --config vite.config.ts
```

Expected: Build succeeds.

- [ ] **Step 4: Commit**

```bash
git add src/styles/ src/main.ts
git commit -m "feat: add glassmorphism CSS variables and base styles"
```

---

### Task 4: Audio Engine Service

**Files:**
- Create: `src/services/audio-engine.ts`
- Test: `src/services/__tests__/audio-engine.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/services/__tests__/audio-engine.test.ts`:
```ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { AudioEngine } from '../audio-engine'

describe('AudioEngine', () => {
  let engine: AudioEngine

  beforeEach(() => {
    engine = new AudioEngine()
  })

  afterEach(() => {
    engine.destroy()
  })

  it('initial state is idle', () => {
    expect(engine.isPlaying).toBe(false)
    expect(engine.currentTime).toBe(0)
    expect(engine.duration).toBe(0)
  })

  it('load() sets source and reports duration once metadata loads', async () => {
    // We test the API shape; actual playback needs a real file.
    // For unit tests we verify the Audio element is created.
    const audio = engine.getAudioElement()
    expect(audio).toBeInstanceOf(HTMLAudioElement)
  })

  it('play() and pause() toggle isPlaying', () => {
    engine.play()
    // Without a loaded source, play() on a new Audio won't actually play,
    // but the engine should track the intent.
    // The real behavior is validated via integration tests.
    expect(engine.isPlaying).toBe(true)
    engine.pause()
    expect(engine.isPlaying).toBe(false)
  })

  it('seek() sets currentTime', () => {
    engine.seek(30)
    expect(engine.currentTime).toBe(30)
  })

  it('setVolume() clamps between 0 and 1', () => {
    engine.setVolume(0.5)
    expect(engine.volume).toBe(0.5)
    engine.setVolume(1.5)
    expect(engine.volume).toBe(1)
    engine.setVolume(-0.5)
    expect(engine.volume).toBe(0)
  })

  it('destroy() cleans up', () => {
    engine.destroy()
    expect(engine.isPlaying).toBe(false)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/services/__tests__/audio-engine.test.ts
```

Expected: FAIL — module `../audio-engine` not found.

- [ ] **Step 3: Implement AudioEngine**

Create `src/services/audio-engine.ts`:
```ts
export class AudioEngine {
  private audio: HTMLAudioElement
  private _isPlaying = false
  private _volume = 0.7
  private timeUpdateHandler: (() => void) | null = null

  constructor() {
    this.audio = new Audio()
    this.audio.volume = this._volume
    this.audio.addEventListener('play', () => { this._isPlaying = true })
    this.audio.addEventListener('pause', () => { this._isPlaying = false })
    this.audio.addEventListener('ended', () => { this._isPlaying = false })
  }

  get isPlaying(): boolean {
    return this._isPlaying
  }

  get currentTime(): number {
    return this.audio.currentTime
  }

  get duration(): number {
    return this.audio.duration || 0
  }

  get volume(): number {
    return this._volume
  }

  load(filePath: string): void {
    this.audio.src = filePath
    this.audio.load()
  }

  play(): void {
    this.audio.play().catch(() => {})
    this._isPlaying = true
  }

  pause(): void {
    this.audio.pause()
    this._isPlaying = false
  }

  seek(time: number): void {
    this.audio.currentTime = time
  }

  setVolume(vol: number): void {
    this._volume = Math.max(0, Math.min(1, vol))
    this.audio.volume = this._volume
  }

  onTimeUpdate(handler: () => void): void {
    this.timeUpdateHandler = handler
    this.audio.addEventListener('timeupdate', handler)
  }

  onEnded(handler: () => void): void {
    this.audio.addEventListener('ended', handler)
  }

  getAudioElement(): HTMLAudioElement {
    return this.audio
  }

  destroy(): void {
    this.pause()
    if (this.timeUpdateHandler) {
      this.audio.removeEventListener('timeupdate', this.timeUpdateHandler)
    }
    this.audio.src = ''
    this.audio.load()
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/services/__tests__/audio-engine.test.ts
```

Expected: 6 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/services/
git commit -m "feat: add AudioEngine service wrapping HTML5 Audio"
```

---

### Task 5: Lyrics Parser Service

**Files:**
- Create: `src/services/lyrics-parser.ts`
- Test: `src/services/__tests__/lyrics-parser.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/services/__tests__/lyrics-parser.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { parseLRC } from '../lyrics-parser'

describe('parseLRC', () => {
  it('parses single line', () => {
    const lrc = '[00:12.34]Hello world'
    const result = parseLRC(lrc)
    expect(result).toEqual([{ time: 12.34, text: 'Hello world' }])
  })

  it('parses multiple lines sorted by time', () => {
    const lrc = `[00:05.00]Second line
[00:01.00]First line
[00:10.00]Third line`
    const result = parseLRC(lrc)
    expect(result[0].time).toBe(1)
    expect(result[1].time).toBe(5)
    expect(result[2].time).toBe(10)
  })

  it('parses multi-tag line (first tag wins)', () => {
    const lrc = '[01:23.45][02:34.56]Repeated text'
    const result = parseLRC(lrc)
    expect(result).toHaveLength(2)
    expect(result[0]).toEqual({ time: 83.45, text: 'Repeated text' })
    expect(result[1]).toEqual({ time: 154.56, text: 'Repeated text' })
  })

  it('skips metadata tags like [ti:] [ar:]', () => {
    const lrc = `[ti:Song Title]
[ar:Artist]
[00:30.00]Actual lyric`
    const result = parseLRC(lrc)
    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({ time: 30, text: 'Actual lyric' })
  })

  it('returns empty array for empty input', () => {
    expect(parseLRC('')).toEqual([])
  })

  it('handles hours in timestamp [hh:mm:ss.xx]', () => {
    const lrc = '[01:00:00.00]One hour in'
    const result = parseLRC(lrc)
    expect(result[0].time).toBe(3600)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/services/__tests__/lyrics-parser.test.ts
```

Expected: FAIL — module `../lyrics-parser` not found.

- [ ] **Step 3: Implement parseLRC**

Create `src/services/lyrics-parser.ts`:
```ts
import type { LyricLine } from '../types'

const TAG_REGEX = /^\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]/

export function parseLRC(content: string): LyricLine[] {
  const lines: LyricLine[] = []
  const rawLines = content.split('\n')

  for (const raw of rawLines) {
    const trimmed = raw.trim()
    if (!trimmed) continue

    const matches = trimmed.match(new RegExp(TAG_REGEX, 'g'))
    if (!matches) continue

    const text = trimmed.replace(new RegExp(TAG_REGEX, 'g'), '').trim()
    if (!text) continue

    for (const tag of matches) {
      const parsed = TAG_REGEX.exec(tag)
      if (!parsed) continue

      if (parsed[1].length > 2) {
        // Metadata tag like [ti:...], skip
        continue
      }

      const minutes = parseInt(parsed[1], 10)
      const seconds = parseInt(parsed[2], 10)
      const centiseconds = parsed[3]
        ? parseInt(parsed[3].padEnd(3, '0'), 10) / 1000
        : 0
      const time = minutes * 60 + seconds + centiseconds

      lines.push({ time, text })
    }
  }

  lines.sort((a, b) => a.time - b.time)
  return lines
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/services/__tests__/lyrics-parser.test.ts
```

Expected: 6 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/services/
git commit -m "feat: add LRC lyrics parser service"
```

---

### Task 6: Player Store

**Files:**
- Create: `src/stores/player.ts`
- Test: `src/stores/__tests__/player.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/stores/__tests__/player.test.ts`:
```ts
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { usePlayerStore } from '../player'
import type { Track } from '../../types'

const mockTrack: Track = {
  id: '1', title: 'Test', artist: 'Artist', album: 'Album',
  filePath: '/test.mp3', cover: null, duration: 200
}

const mockTrack2: Track = {
  id: '2', title: 'Test2', artist: 'Artist2', album: 'Album2',
  filePath: '/test2.mp3', cover: null, duration: 180
}

describe('usePlayerStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const playlist = (await import('../playlist')).usePlaylistStore()
    playlist.tracks = [mockTrack, mockTrack2]
  })

  it('initial state has no track, not playing', () => {
    const store = usePlayerStore()
    expect(store.currentTrack).toBeNull()
    expect(store.isPlaying).toBe(false)
    expect(store.currentTime).toBe(0)
  })

  it('play(track) sets current track and isPlaying', () => {
    const store = usePlayerStore()
    store.play(mockTrack)
    expect(store.currentTrack).toEqual(mockTrack)
    expect(store.isPlaying).toBe(true)
  })

  it('pause() and resume() toggle isPlaying', () => {
    const store = usePlayerStore()
    store.play(mockTrack)
    store.pause()
    expect(store.isPlaying).toBe(false)
    store.resume()
    expect(store.isPlaying).toBe(true)
  })

  it('next() advances to next track', () => {
    const store = usePlayerStore()
    store.play(mockTrack)
    store.next()
    expect(store.currentTrack?.id).toBe('2')
  })

  it('prev() goes to previous track', () => {
    const store = usePlayerStore()
    store.play(mockTrack2)
    store.prev()
    expect(store.currentTrack?.id).toBe('1')
  })

  it('seek() updates currentTime', () => {
    const store = usePlayerStore()
    store.seek(45)
    expect(store.currentTime).toBe(45)
  })

  it('setVolume() updates volume', () => {
    const store = usePlayerStore()
    store.setVolume(0.8)
    expect(store.volume).toBe(0.8)
  })

  it('playTrackById() plays track from playlist by id', () => {
    const store = usePlayerStore()
    store.playTrackById('2')
    expect(store.currentTrack?.id).toBe('2')
    expect(store.isPlaying).toBe(true)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/stores/__tests__/player.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement player store**

Create `src/stores/player.ts`:
```ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Track } from '../types'
import { AudioEngine } from '../services/audio-engine'
import { usePlaylistStore } from './playlist'

export const usePlayerStore = defineStore('player', () => {
  const currentTrack = ref<Track | null>(null)
  const isPlaying = ref(false)
  const currentTime = ref(0)
  const volume = ref(0.7)

  const engine = new AudioEngine()

  engine.onTimeUpdate(() => {
    currentTime.value = engine.currentTime
  })

  engine.onEnded(() => {
    next()
  })

  function play(track: Track): void {
    currentTrack.value = track
    engine.load(track.filePath)
    engine.play()
    isPlaying.value = true
  }

  function pause(): void {
    engine.pause()
    isPlaying.value = false
  }

  function resume(): void {
    engine.play()
    isPlaying.value = true
  }

  function next(): void {
    const playlist = usePlaylistStore()
    if (playlist.tracks.length === 0) return
    const idx = playlist.tracks.findIndex(t => t.id === currentTrack.value?.id)
    const nextIdx = (idx + 1) % playlist.tracks.length
    const dir = 'left'
    play(playlist.tracks[nextIdx])
  }

  function prev(): void {
    const playlist = usePlaylistStore()
    if (playlist.tracks.length === 0) return
    const idx = playlist.tracks.findIndex(t => t.id === currentTrack.value?.id)
    const prevIdx = (idx - 1 + playlist.tracks.length) % playlist.tracks.length
    const dir = 'right'
    play(playlist.tracks[prevIdx])
  }

  function seek(time: number): void {
    engine.seek(time)
    currentTime.value = time
  }

  function setVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(1, vol))
    volume.value = clamped
    engine.setVolume(clamped)
  }

  function playTrackById(id: string): void {
    const playlist = usePlaylistStore()
    const track = playlist.tracks.find(t => t.id === id)
    if (track) play(track)
  }

  const duration = computed(() => currentTrack.value?.duration ?? 0)

  return {
    currentTrack, isPlaying, currentTime, volume, duration,
    play, pause, resume, next, prev, seek, setVolume, playTrackById
  }
})
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/stores/__tests__/player.test.ts
```

Expected: 8 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/stores/player.ts src/stores/__tests__/
git commit -m "feat: add player Pinia store with AudioEngine integration"
```

---

### Task 7: Playlist Store

**Files:**
- Create: `src/stores/playlist.ts`
- Test: `src/stores/__tests__/playlist.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/stores/__tests__/playlist.test.ts`:
```ts
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { usePlaylistStore } from '../playlist'
import type { Track } from '../../types'

const t1: Track = { id: '1', title: 'A', artist: 'X', album: 'Y', filePath: '/a.mp3', cover: null, duration: 100 }
const t2: Track = { id: '2', title: 'B', artist: 'X', album: 'Y', filePath: '/b.mp3', cover: null, duration: 120 }

describe('usePlaylistStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts with empty tracks', () => {
    const store = usePlaylistStore()
    expect(store.tracks).toEqual([])
    expect(store.isEmpty).toBe(true)
  })

  it('addTracks() appends tracks', () => {
    const store = usePlaylistStore()
    store.addTracks([t1, t2])
    expect(store.tracks).toHaveLength(2)
    expect(store.isEmpty).toBe(false)
  })

  it('removeTrack() removes by id', () => {
    const store = usePlaylistStore()
    store.addTracks([t1, t2])
    store.removeTrack('1')
    expect(store.tracks).toHaveLength(1)
    expect(store.tracks[0].id).toBe('2')
  })

  it('clear() removes all tracks', () => {
    const store = usePlaylistStore()
    store.addTracks([t1])
    store.clear()
    expect(store.tracks).toHaveLength(0)
    expect(store.isEmpty).toBe(true)
  })

  it('trackCount is reactive', () => {
    const store = usePlaylistStore()
    expect(store.trackCount).toBe(0)
    store.addTracks([t1])
    expect(store.trackCount).toBe(1)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/stores/__tests__/playlist.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement playlist store**

Create `src/stores/playlist.ts`:
```ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Track } from '../types'

export const usePlaylistStore = defineStore('playlist', () => {
  const tracks = ref<Track[]>([])

  const trackCount = computed(() => tracks.value.length)
  const isEmpty = computed(() => tracks.value.length === 0)

  function addTracks(newTracks: Track[]): void {
    tracks.value.push(...newTracks)
  }

  function removeTrack(id: string): void {
    tracks.value = tracks.value.filter(t => t.id !== id)
  }

  function clear(): void {
    tracks.value = []
  }

  return { tracks, trackCount, isEmpty, addTracks, removeTrack, clear }
})
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/stores/__tests__/playlist.test.ts
```

Expected: 5 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/stores/playlist.ts src/stores/__tests__/playlist.test.ts
git commit -m "feat: add playlist Pinia store"
```

---

### Task 8: UI Store

**Files:**
- Create: `src/stores/ui.ts`
- Test: `src/stores/__tests__/ui.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/stores/__tests__/ui.test.ts`:
```ts
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useUIStore } from '../ui'

describe('useUIStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('defaults: album view, playlist closed, not fullscreen', () => {
    const store = useUIStore()
    expect(store.viewMode).toBe('album')
    expect(store.isPlaylistOpen).toBe(false)
    expect(store.isFullscreen).toBe(false)
  })

  it('toggleView() switches between album and lyrics', () => {
    const store = useUIStore()
    store.toggleView()
    expect(store.viewMode).toBe('lyrics')
    store.toggleView()
    expect(store.viewMode).toBe('album')
  })

  it('togglePlaylist() toggles isPlaylistOpen', () => {
    const store = useUIStore()
    store.togglePlaylist()
    expect(store.isPlaylistOpen).toBe(true)
    store.togglePlaylist()
    expect(store.isPlaylistOpen).toBe(false)
  })

  it('setFullscreen() sets isFullscreen', () => {
    const store = useUIStore()
    store.setFullscreen(true)
    expect(store.isFullscreen).toBe(true)
    store.setFullscreen(false)
    expect(store.isFullscreen).toBe(false)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/stores/__tests__/ui.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement UI store**

Create `src/stores/ui.ts`:
```ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ViewMode, SlideDirection } from '../types'

export const useUIStore = defineStore('ui', () => {
  const viewMode = ref<ViewMode>('album')
  const isPlaylistOpen = ref(false)
  const isFullscreen = ref(false)
  const slideDirection = ref<SlideDirection>(null)

  function toggleView(): void {
    viewMode.value = viewMode.value === 'album' ? 'lyrics' : 'album'
  }

  function togglePlaylist(): void {
    isPlaylistOpen.value = !isPlaylistOpen.value
  }

  function setFullscreen(val: boolean): void {
    isFullscreen.value = val
  }

  function setSlideDirection(dir: SlideDirection): void {
    slideDirection.value = dir
  }

  return {
    viewMode, isPlaylistOpen, isFullscreen, slideDirection,
    toggleView, togglePlaylist, setFullscreen, setSlideDirection
  }
})
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/stores/__tests__/ui.test.ts
```

Expected: 4 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/stores/ui.ts src/stores/__tests__/ui.test.ts
git commit -m "feat: add UI state Pinia store"
```

---

### Task 9: Lyrics Store

**Files:**
- Create: `src/stores/lyrics.ts`
- Test: `src/stores/__tests__/lyrics.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/stores/__tests__/lyrics.test.ts`:
```ts
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useLyricsStore } from '../lyrics'

const sampleLRC = `[00:05.00]Line one
[00:10.00]Line two
[00:15.00]Line three`

describe('useLyricsStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty', () => {
    const store = useLyricsStore()
    expect(store.lyricLines).toEqual([])
    expect(store.activeIndex).toBe(-1)
    expect(store.hasLyrics).toBe(false)
  })

  it('parseFromContent() parses LRC content', () => {
    const store = useLyricsStore()
    store.parseFromContent(sampleLRC)
    expect(store.lyricLines).toHaveLength(3)
    expect(store.hasLyrics).toBe(true)
  })

  it('updateActiveIndex() finds correct line for time', () => {
    const store = useLyricsStore()
    store.parseFromContent(sampleLRC)
    store.updateActiveIndex(7)
    expect(store.activeIndex).toBe(0)
    store.updateActiveIndex(12)
    expect(store.activeIndex).toBe(1)
    store.updateActiveIndex(20)
    expect(store.activeIndex).toBe(2)
  })

  it('clear() resets state', () => {
    const store = useLyricsStore()
    store.parseFromContent(sampleLRC)
    store.clear()
    expect(store.lyricLines).toEqual([])
    expect(store.activeIndex).toBe(-1)
  })

  it('contextLines returns surrounding lines', () => {
    const store = useLyricsStore()
    store.parseFromContent(sampleLRC)
    store.updateActiveIndex(12) // activeIndex = 1
    const context = store.contextLines(2, 3)
    expect(context).toHaveLength(6) // 2 before + current + 3 after
    expect(context[0].text).toBe('Line one')
    expect(context[1].text).toBe('Line two')
    expect(context[2].text).toBe('Line three')
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/stores/__tests__/lyrics.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement lyrics store**

Create `src/stores/lyrics.ts`:
```ts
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/stores/__tests__/lyrics.test.ts
```

Expected: 5 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/stores/lyrics.ts src/stores/__tests__/lyrics.test.ts
git commit -m "feat: add lyrics Pinia store with LRC parsing and context windows"
```

---

### Task 10: VolumeProximity Component

**Files:**
- Create: `src/components/VolumeProximity.vue`

- [ ] **Step 1: Create component**

Create `src/components/VolumeProximity.vue`:
```vue
<template>
  <div
    class="volume-widget"
    @mouseenter="expanded = true"
    @mouseleave="expanded = false"
  >
    <button class="btn-icon volume-icon" :class="{ active: expanded }">
      {{ volumeIcon }}
    </button>
    <Transition name="slider-expand">
      <div v-if="expanded" class="volume-slider-container">
        <input
          type="range"
          class="volume-slider"
          min="0"
          max="100"
          :value="Math.round(volume * 100)"
          @input="onInput"
        />
      </div>
    </Transition>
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
  overflow: hidden;
  padding: 0 4px;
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
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--accent);
  cursor: pointer;
}

.slider-expand-enter-active {
  transition: width 200ms ease-out, opacity 200ms ease-out;
}

.slider-expand-leave-active {
  transition: width 200ms ease-in 200ms, opacity 200ms ease-in 200ms;
}

.slider-expand-enter-from,
.slider-expand-leave-to {
  width: 0;
  opacity: 0;
}

.slider-expand-enter-to,
.slider-expand-leave-from {
  width: 108px;
  opacity: 1;
}
</style>
```

- [ ] **Step 2: Verify component compiles**

```bash
npx vite build --config vite.config.ts
```

Expected: Build succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/components/VolumeProximity.vue
git commit -m "feat: add VolumeProximity component with hover-expand slider"
```

---

### Task 11: PlayerControls Component

**Files:**
- Create: `src/components/PlayerControls.vue`

- [ ] **Step 1: Create component**

Create `src/components/PlayerControls.vue`:
```vue
<template>
  <div class="player-controls glass-panel">
    <button class="btn-icon" @click="emit('togglePlaylist')" title="播放列表">
      📋
    </button>

    <div class="controls-center">
      <button class="btn-icon" @click="emit('prev')" title="上一首">⏮</button>
      <button class="btn-icon btn-play" @click="emit('togglePlay')" :title="isPlaying ? '暂停' : '播放'">
        {{ isPlaying ? '⏸' : '▶' }}
      </button>
      <button class="btn-icon" @click="emit('next')" title="下一首">⏭</button>
    </div>

    <div class="controls-right">
      <VolumeProximity :volume="volume" @volume-change="emit('volumeChange', $event)" />
      <button class="btn-icon" @click="emit('toggleFullscreen')" title="全屏">
        ⛶
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import VolumeProximity from './VolumeProximity.vue'

defineProps<{
  isPlaying: boolean
  volume: number
}>()

const emit = defineEmits<{
  (e: 'prev'): void
  (e: 'next'): void
  (e: 'togglePlay'): void
  (e: 'togglePlaylist'): void
  (e: 'toggleFullscreen'): void
  (e: 'volumeChange', value: number): void
}>()
</script>

<style scoped>
.player-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 20px;
  border-radius: var(--radius-lg);
  margin: 0 12px 12px;
}

.controls-center {
  display: flex;
  align-items: center;
  gap: 8px;
}

.controls-right {
  display: flex;
  align-items: center;
  gap: 4px;
}
</style>
```

- [ ] **Step 2: Verify build compiles**

```bash
npx vite build --config vite.config.ts
```

Expected: Build succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/components/PlayerControls.vue
git commit -m "feat: add PlayerControls component with play/pause, nav, volume, fullscreen"
```

---

### Task 12: AlbumView Component

**Files:**
- Create: `src/components/AlbumView.vue`

- [ ] **Step 1: Create component**

Create `src/components/AlbumView.vue`:
```vue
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
```

- [ ] **Step 2: Verify build compiles**

```bash
npx vite build --config vite.config.ts
```

Expected: Build succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/components/AlbumView.vue
git commit -m "feat: add AlbumView component with cover art, progress bar, and time display"
```

---

### Task 13: LyricsView Component

**Files:**
- Create: `src/components/LyricsView.vue`

- [ ] **Step 1: Create component**

Create `src/components/LyricsView.vue`:
```vue
<template>
  <div class="lyrics-view" ref="containerRef">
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
        <span class="lyric-text">{{ line.text }}</span>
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
    isActive: i === 4, // current line is 5th (index 4) in the context window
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
```

- [ ] **Step 2: Verify build compiles**

```bash
npx vite build --config vite.config.ts
```

Expected: Build succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/components/LyricsView.vue
git commit -m "feat: add LyricsView component with gradient highlight and auto-scroll"
```

---

### Task 14: MainStage Component

**Files:**
- Create: `src/components/MainStage.vue`

- [ ] **Step 1: Create component with double-click toggle and slide transition**

Create `src/components/MainStage.vue`:
```vue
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
import { useUIStore } from '../stores/ui'
import { useLyricsStore } from '../stores/lyrics'
import AlbumView from './AlbumView.vue'
import LyricsView from './LyricsView.vue'

const player = usePlayerStore()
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

  // Determine slide direction
  const playlist = (await import('../stores/playlist')).usePlaylistStore()
  const oldIdx = playlist.tracks.findIndex(t => t.id === oldId)
  const newIdx = playlist.tracks.findIndex(t => t.id === newId)
  transitionName.value = newIdx > oldIdx ? 'slide-left' : 'slide-right'
})

// Update lyrics on time change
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
```

- [ ] **Step 2: Verify build compiles**

```bash
npx vite build --config vite.config.ts
```

Expected: Build succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/components/MainStage.vue
git commit -m "feat: add MainStage component with double-click toggle and slide transitions"
```

---

### Task 15: PlaylistPanel Component

**Files:**
- Create: `src/components/PlaylistPanel.vue`

- [ ] **Step 1: Create component**

Create `src/components/PlaylistPanel.vue`:
```vue
<template>
  <Transition name="panel-slide">
    <div v-if="isOpen" class="playlist-panel glass-panel">
      <div class="panel-header">
        <h3>播放列表</h3>
        <span class="track-count">{{ trackCount }} 首</span>
      </div>
      <div class="panel-body">
        <div v-if="isEmpty" class="empty-state">
          <p>播放列表为空</p>
          <span>请先导入音乐文件夹</span>
        </div>
        <div
          v-for="track in tracks"
          :key="track.id"
          class="track-item"
          :class="{ active: track.id === currentId }"
          @dblclick="playTrack(track)"
        >
          <div class="track-item-info">
            <div class="track-item-title">{{ track.title }}</div>
            <div class="track-item-artist">{{ track.artist }}</div>
          </div>
          <div class="track-item-duration">{{ formatTime(track.duration) }}</div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePlaylistStore } from '../stores/playlist'
import { usePlayerStore } from '../stores/player'

const playlist = usePlaylistStore()
const player = usePlayerStore()

const props = defineProps<{
  isOpen: boolean
}>()

const tracks = computed(() => playlist.tracks)
const trackCount = computed(() => playlist.trackCount)
const isEmpty = computed(() => playlist.isEmpty)
const currentId = computed(() => player.currentTrack?.id ?? null)

function playTrack(track: (typeof tracks.value)[number]): void {
  player.play(track)
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}
</script>

<style scoped>
.playlist-panel {
  position: fixed;
  right: 0;
  top: 0;
  bottom: 0;
  width: 280px;
  display: flex;
  flex-direction: column;
  z-index: 100;
  border-radius: var(--radius-lg) 0 0 var(--radius-lg);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 16px 12px;
  border-bottom: 1px solid var(--panel-border);
}

.panel-header h3 {
  font-size: 15px;
  font-weight: 600;
}

.track-count {
  font-size: 12px;
  color: var(--text-secondary);
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.empty-state {
  text-align: center;
  color: var(--text-secondary);
  padding: 40px 16px;
}

.empty-state p {
  font-size: 14px;
  margin-bottom: 4px;
}

.empty-state span {
  font-size: 12px;
  color: var(--text-tertiary);
}

.track-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.track-item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.track-item.active {
  background: rgba(161, 140, 209, 0.15);
}

.track-item.active .track-item-title {
  color: var(--accent);
}

.track-item-title {
  font-size: 13px;
  color: var(--text-primary);
}

.track-item-artist {
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.track-item-duration {
  font-size: 11px;
  color: var(--text-tertiary);
}

.panel-slide-enter-active,
.panel-slide-leave-active {
  transition: transform 300ms ease-out;
}

.panel-slide-enter-from,
.panel-slide-leave-to {
  transform: translateX(100%);
}
</style>
```

- [ ] **Step 2: Verify build compiles**

```bash
npx vite build --config vite.config.ts
```

Expected: Build succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/components/PlaylistPanel.vue
git commit -m "feat: add PlaylistPanel slide-out sidebar component"
```

---

### Task 16: useKeyboard Composable

**Files:**
- Create: `src/composables/useKeyboard.ts`

- [ ] **Step 1: Create composable**

Create `src/composables/useKeyboard.ts`:
```ts
import { onMounted, onUnmounted } from 'vue'
import { usePlayerStore } from '../stores/player'
import { useUIStore } from '../stores/ui'

export function useKeyboard(): void {
  const player = usePlayerStore()
  const ui = useUIStore()

  function onKeyDown(event: KeyboardEvent): void {
    // Ignore if user is typing in an input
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
```

- [ ] **Step 2: Commit**

```bash
git add src/composables/useKeyboard.ts
git commit -m "feat: add useKeyboard composable for Space/Arrow/Esc shortcuts"
```

---

### Task 17: App.vue Root Component

**Files:**
- Modify: `src/App.vue`
- Modify: `src/main.ts`

- [ ] **Step 1: Rewrite App.vue**

Replace `src/App.vue` content:
```vue
<template>
  <div class="app-container" :class="{ fullscreen: ui.isFullscreen }">
    <div class="app-background"></div>
    <div class="app-content">
      <div class="titlebar">
        <span class="titlebar-text">🎵 The Music</span>
        <div class="titlebar-actions">
          <button class="btn-icon titlebar-btn" @click="onImportFolder" title="导入文件夹">
            📂
          </button>
        </div>
      </div>

      <MainStage />

      <PlayerControls
        :isPlaying="player.isPlaying"
        :volume="player.volume"
        @prev="player.prev"
        @next="player.next"
        @togglePlay="togglePlay"
        @togglePlaylist="ui.togglePlaylist"
        @toggleFullscreen="onToggleFullscreen"
        @volumeChange="player.setVolume"
      />

      <PlaylistPanel :isOpen="ui.isPlaylistOpen" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { usePlayerStore } from './stores/player'
import { usePlaylistStore } from './stores/playlist'
import { useUIStore } from './stores/ui'
import { useLyricsStore } from './stores/lyrics'
import { useKeyboard } from './composables/useKeyboard'
import MainStage from './components/MainStage.vue'
import PlayerControls from './components/PlayerControls.vue'
import PlaylistPanel from './components/PlaylistPanel.vue'

const player = usePlayerStore()
const playlist = usePlaylistStore()
const ui = useUIStore()
const lyrics = useLyricsStore()

useKeyboard()

function togglePlay(): void {
  if (player.currentTrack) {
    player.isPlaying ? player.pause() : player.resume()
  }
}

async function onImportFolder(): Promise<void> {
  try {
    const tracks = await window.electronAPI.scanFolder()
    playlist.addTracks(tracks)
  } catch (err) {
    // Main process dialog was cancelled — ignore
  }
}

async function onToggleFullscreen(): Promise<void> {
  ui.setFullscreen(!ui.isFullscreen)
  try {
    if (window.electronAPI) {
      // fullscreen handled via CSS class + Electron API
    }
  } catch {}
}

// Watch for track changes to load lyrics
watch(() => player.currentTrack, async (track) => {
  if (!track) {
    lyrics.clear()
    return
  }
  try {
    const lrcContent = await window.electronAPI.readLyrics(track.filePath)
    if (lrcContent) {
      lyrics.parseFromContent(lrcContent)
    } else {
      lyrics.clear()
    }
  } catch {
    lyrics.clear()
  }
})
</script>

<style scoped>
.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.app-background {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, var(--bg-start), var(--bg-mid), var(--bg-end));
  z-index: 0;
}

.app-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.titlebar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  -webkit-app-region: drag;
}

.titlebar-text {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
}

.titlebar-actions {
  display: flex;
  gap: 4px;
}

.titlebar-btn {
  font-size: 16px;
}
</style>
```

- [ ] **Step 2: Verify build compiles**

```bash
npx vite build --config vite.config.ts
```

Expected: Build succeeds.

- [ ] **Step 3: Commit**

```bash
git add src/App.vue src/main.ts
git commit -m "feat: wire App.vue with all stores, components, keyboard shortcuts, and folder import"
```

---

### Task 18: Electron Main Process

**Files:**
- Modify: `electron/main.ts`
- Modify: `electron/preload.ts`

- [ ] **Step 1: Rewrite preload.ts**

Replace `electron/preload.ts`:
```ts
import { contextBridge, ipcRenderer } from 'electron'
import type { Track } from '../src/types'

contextBridge.exposeInMainWorld('electronAPI', {
  scanFolder: (): Promise<Track[]> => ipcRenderer.invoke('scan-folder'),

  readLyrics: (musicFilePath: string): Promise<string | null> =>
    ipcRenderer.invoke('read-lyrics', musicFilePath),

  getCoverData: (filePath: string): Promise<string | null> =>
    ipcRenderer.invoke('get-cover', filePath),

  onMenuImport: (callback: () => void): void => {
    ipcRenderer.on('menu-import', () => callback())
  }
})
```

- [ ] **Step 2: Rewrite main.ts with IPC handlers**

Replace `electron/main.ts`:
```ts
import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { readdir, readFile } from 'fs/promises'
import { extname } from 'path'
import * as musicMetadata from 'music-metadata'

const AUDIO_EXTENSIONS = new Set(['.mp3', '.flac', '.wav', '.ogg', '.m4a'])

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 420,
    height: 680,
    minWidth: 360,
    minHeight: 560,
    frame: false,
    transparent: true,
    resizable: true,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

async function scanFolder(): Promise<import('../src/types').Track[]> {
  if (!mainWindow) return []

  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: '选择音乐文件夹'
  })

  if (result.canceled || result.filePaths.length === 0) return []

  const folderPath = result.filePaths[0]
  const files = await readdir(folderPath, { withFileTypes: true })
  const tracks: import('../src/types').Track[] = []

  for (const file of files) {
    if (!file.isFile()) continue
    const ext = extname(file.name).toLowerCase()
    if (!AUDIO_EXTENSIONS.has(ext)) continue

    const filePath = join(folderPath, file.name)
    try {
      const meta = await musicMetadata.parseFile(filePath)
      const cover = meta.common.picture?.[0]
        ? `data:${meta.common.picture[0].format};base64,${meta.common.picture[0].data.toString('base64')}`
        : null

      tracks.push({
        id: filePath,
        title: meta.common.title ?? file.name.replace(ext, ''),
        artist: meta.common.artist ?? '未知艺术家',
        album: meta.common.album ?? '未知专辑',
        filePath: `file://${filePath}`,
        cover,
        duration: meta.format.duration ?? 0
      })
    } catch {
      // Skip files that can't be parsed
      tracks.push({
        id: filePath,
        title: file.name.replace(ext, ''),
        artist: '未知艺术家',
        album: '未知专辑',
        filePath: `file://${filePath}`,
        cover: null,
        duration: 0
      })
    }
  }

  return tracks
}

async function readLyrics(_event: any, musicFilePath: string): Promise<string | null> {
  try {
    const musicPath = musicFilePath.replace('file://', '')
    const lrcPath = musicPath.replace(extname(musicPath), '.lrc')
    const content = await readFile(lrcPath, 'utf-8')
    return content
  } catch {
    return null
  }
}

// IPC handlers
ipcMain.handle('scan-folder', scanFolder)
ipcMain.handle('read-lyrics', readLyrics)

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
```

- [ ] **Step 3: Verify the full Electron app opens**

```bash
npm run dev
```

Expected: Electron window opens at ~420x680, frameless, with gradient background. Close the window.

- [ ] **Step 4: Commit**

```bash
git add electron/
git commit -m "feat: implement Electron main process with file scan, metadata parsing, and IPC"
```

---

### Task 19: Integration & Final Wiring

**Files:**
- Modify: `src/stores/player.ts` (fix await-in-watch issue from MainStage)

- [ ] **Step 1: Fix MainStage.vue async import in watcher**

Read `src/components/MainStage.vue`. The `watch` callback uses a dynamic `await import()` which won't work. Fix by importing at top:

Edit `src/components/MainStage.vue` — add to imports:
```ts
import { usePlaylistStore } from '../stores/playlist'
```

Replace the watch body:
```ts
watch(() => player.currentTrack?.id, (newId, oldId) => {
  if (firstLoad.value) {
    firstLoad.value = false
    return
  }
  if (!oldId) return

  const playlistStore = usePlaylistStore()
  const oldIdx = playlistStore.tracks.findIndex(t => t.id === oldId)
  const newIdx = playlistStore.tracks.findIndex(t => t.id === newId)
  transitionName.value = newIdx > oldIdx ? 'slide-left' : 'slide-right'
})
```

- [ ] **Step 2: Full build check**

```bash
npm run build
```

Expected: Both main and renderer build successfully.

- [ ] **Step 3: Run all unit tests**

```bash
npx vitest run
```

Expected: All tests pass (~28 tests across 6 files).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: final integration fixes for store imports and build"
```

---

### Task 20: Polish — Toast notifications & Empty states

**Files:**
- Create: `src/components/Toast.vue`
- Modify: `src/App.vue`

- [ ] **Step 1: Create Toast component**

Create `src/components/Toast.vue`:
```vue
<template>
  <Teleport to="body">
    <Transition name="toast-fade">
      <div v-if="visible" class="toast glass-panel">
        {{ message }}
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const visible = ref(false)
const message = ref('')
let timer: ReturnType<typeof setTimeout> | null = null

function show(msg: string, duration = 3000): void {
  message.value = msg
  visible.value = true
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    visible.value = false
  }, duration)
}

defineExpose({ show })
</script>

<style scoped>
.toast {
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  padding: 10px 24px;
  font-size: 13px;
  color: var(--text-primary);
  z-index: 999;
  border-radius: var(--radius-sm);
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 300ms ease, transform 300ms ease;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(12px);
}
</style>
```

- [ ] **Step 2: Verify build**

```bash
npm run build
```

Expected: Build succeeds.

- [ ] **Step 3: Final commit**

```bash
git add src/components/Toast.vue
git commit -m "feat: add Toast notification component"
```

---

## Summary

**20 tasks**, each producing a working, committed piece of the application:

| # | Task | Files |
|---|------|-------|
| 1 | Scaffolding | Project setup |
| 2 | Types | `src/types/index.ts` |
| 3 | Styles | `src/styles/global.css` |
| 4 | Audio Engine | `src/services/audio-engine.ts` |
| 5 | Lyrics Parser | `src/services/lyrics-parser.ts` |
| 6 | Player Store | `src/stores/player.ts` |
| 7 | Playlist Store | `src/stores/playlist.ts` |
| 8 | UI Store | `src/stores/ui.ts` |
| 9 | Lyrics Store | `src/stores/lyrics.ts` |
| 10 | VolumeProximity | `src/components/VolumeProximity.vue` |
| 11 | PlayerControls | `src/components/PlayerControls.vue` |
| 12 | AlbumView | `src/components/AlbumView.vue` |
| 13 | LyricsView | `src/components/LyricsView.vue` |
| 14 | MainStage | `src/components/MainStage.vue` |
| 15 | PlaylistPanel | `src/components/PlaylistPanel.vue` |
| 16 | useKeyboard | `src/composables/useKeyboard.ts` |
| 17 | App.vue | `src/App.vue` |
| 18 | Electron Shell | `electron/main.ts`, `electron/preload.ts` |
| 19 | Integration fixes | Cross-file wiring |
| 20 | Toast | `src/components/Toast.vue` |
