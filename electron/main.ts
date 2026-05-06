import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { fileURLToPath } from 'node:url'
import { join, extname } from 'node:path'
import { readdir, readFile } from 'node:fs/promises'
import * as musicMetadata from 'music-metadata'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? join(process.env.APP_ROOT, 'public') : RENDERER_DIST

const AUDIO_EXTENSIONS = new Set(['.mp3', '.flac', '.wav', '.ogg', '.m4a'])

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 460,
    height: 680,
    minWidth: 360,
    minHeight: 560,
    frame: false,
    transparent: true,
    resizable: true,
    webPreferences: {
      preload: join(__dirname, 'preload.mjs'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(join(RENDERER_DIST, 'index.html'))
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
        ? `data:${meta.common.picture[0].format};base64,${Buffer.from(meta.common.picture[0].data).toString('base64')}`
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

async function readLyrics(_event: Electron.IpcMainInvokeEvent, musicFilePath: string): Promise<string | null> {
  try {
    const musicPath = musicFilePath.replace('file://', '')
    const lrcPath = musicPath.replace(extname(musicPath), '.lrc')
    const content = await readFile(lrcPath, 'utf-8')
    return content
  } catch {
    return null
  }
}

async function getCoverData(_event: Electron.IpcMainInvokeEvent, filePath: string): Promise<string | null> {
  try {
    const cleanPath = filePath.replace('file://', '')
    const meta = await musicMetadata.parseFile(cleanPath)
    const cover = meta.common.picture?.[0]
    if (cover) {
      return `data:${cover.format};base64,${Buffer.from(cover.data).toString('base64')}`
    }
    return null
  } catch {
    return null
  }
}

ipcMain.handle('scan-folder', scanFolder)
ipcMain.handle('read-lyrics', readLyrics)
ipcMain.handle('get-cover', getCoverData)

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
