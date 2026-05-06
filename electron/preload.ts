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
