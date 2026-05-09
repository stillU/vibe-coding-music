export class AudioEngine {
  private audio: HTMLAudioElement
  private _isPlaying = false
  private _volume = 0.7
  private _duration = 0
  private timeUpdateHandler: (() => void) | null = null
  private durationChangeHandler: ((d: number) => void) | null = null

  constructor() {
    this.audio = new Audio()
    this.audio.volume = this._volume
    this.audio.addEventListener('play', () => { this._isPlaying = true })
    this.audio.addEventListener('pause', () => { this._isPlaying = false })
    this.audio.addEventListener('ended', () => { this._isPlaying = false })
    this.audio.addEventListener('loadedmetadata', () => {
      this._duration = this.audio.duration || 0
      this.durationChangeHandler?.(this._duration)
    })
    this.audio.addEventListener('durationchange', () => {
      this._duration = this.audio.duration || 0
      this.durationChangeHandler?.(this._duration)
    })
  }

  get isPlaying(): boolean {
    return this._isPlaying
  }

  get currentTime(): number {
    return this.audio.currentTime
  }

  get duration(): number {
    return this._duration
  }

  get volume(): number {
    return this._volume
  }

  load(filePath: string): void {
    this.audio.src = filePath
    this.audio.load()
  }

  async play(): Promise<void> {
    try {
      await this.audio.play()
    } catch (err) {
      console.error('Audio playback failed:', err)
      throw err
    }
  }

  pause(): void {
    this.audio.pause()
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

  onDurationChange(handler: (d: number) => void): void {
    this.durationChangeHandler = handler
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
