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
