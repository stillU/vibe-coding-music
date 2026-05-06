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
    electronAPI?: ElectronAPI
  }
}
