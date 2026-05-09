import { contextBridge, ipcRenderer } from 'electron'
import type { Track } from '../src/types'

contextBridge.exposeInMainWorld('electronAPI', {
  scanFolder: (): Promise<Track[]> => ipcRenderer.invoke('scan-folder'),

  scanFolderPath: (path: string): Promise<Track[]> =>
    ipcRenderer.invoke('scan-folder-path', path),

  readLyrics: (musicFilePath: string): Promise<string | null> =>
    ipcRenderer.invoke('read-lyrics', musicFilePath),

  getCoverData: (filePath: string): Promise<string | null> =>
    ipcRenderer.invoke('get-cover', filePath),

  setFullscreen: (val: boolean): Promise<void> =>
    ipcRenderer.invoke('set-fullscreen', val),

  minimizeWindow: (): Promise<void> => ipcRenderer.invoke('window-minimize'),
  closeWindow: (): Promise<void> => ipcRenderer.invoke('window-close'),

  onFullscreenChanged: (callback: (isFullscreen: boolean) => void): void => {
    ipcRenderer.on('fullscreen-changed', (_event, isFullscreen) => callback(isFullscreen))
  },

  onMenuImport: (callback: () => void): void => {
    ipcRenderer.on('menu-import', () => callback())
  }
})
