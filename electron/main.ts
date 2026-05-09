import { app, BrowserWindow, ipcMain, dialog, protocol } from 'electron'
import { fileURLToPath } from 'node:url'
import { join, extname } from 'node:path'
import { readdir, readFile, open } from 'node:fs/promises'
import { statSync } from 'node:fs'
import * as musicMetadata from 'music-metadata'

protocol.registerSchemesAsPrivileged([
  { scheme: 'media', privileges: { standard: true, secure: true, stream: true, supportFetchAPI: true } }
])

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

const MIME_TYPES: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.flac': 'audio/flac',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
}

function getMimeType(filePath: string): string {
  return MIME_TYPES[extname(filePath).toLowerCase()] || 'audio/mpeg'
}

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

  mainWindow.on('leave-full-screen', () => {
    if (savedBounds) {
      mainWindow?.setBounds(savedBounds)
      savedBounds = null
    }
    mainWindow?.webContents.send('fullscreen-changed', false)
  })

  if (VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(join(RENDERER_DIST, 'index.html'))
  }
}

async function scanFolderPath(folderPath: string): Promise<import('../src/types').Track[]> {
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
        filePath: `media://file/${filePath}`,
        cover,
        duration: meta.format.duration ?? 0
      })
    } catch {
      tracks.push({
        id: filePath,
        title: file.name.replace(ext, ''),
        artist: '未知艺术家',
        album: '未知专辑',
        filePath: `media://file/${filePath}`,
        cover: null,
        duration: 0
      })
    }
  }

  return tracks
}

async function scanFolder(): Promise<import('../src/types').Track[]> {
  if (!mainWindow) return []

  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: '选择音乐文件夹'
  })

  if (result.canceled || result.filePaths.length === 0) return []
  return scanFolderPath(result.filePaths[0])
}

async function readLyrics(_event: Electron.IpcMainInvokeEvent, musicFilePath: string): Promise<string | null> {
  try {
    let musicPath = musicFilePath
      .replace(/^media:\/\/file\//, '')
      .replace(/^file:\/\/\//, '')
    musicPath = decodeURIComponent(musicPath)
    const lrcPath = musicPath.replace(extname(musicPath), '.lrc')
    const content = await readFile(lrcPath, 'utf-8')
    return content
  } catch {
    return null
  }
}

async function getCoverData(_event: Electron.IpcMainInvokeEvent, filePath: string): Promise<string | null> {
  try {
    const cleanPath = filePath
      .replace(/^media:\/\/file\//, '')
      .replace(/^file:\/\/\//, '')
    const meta = await musicMetadata.parseFile(decodeURIComponent(cleanPath))
    const cover = meta.common.picture?.[0]
    if (cover) {
      return `data:${cover.format};base64,${Buffer.from(cover.data).toString('base64')}`
    }
    return null
  } catch {
    return null
  }
}

let savedBounds: { x: number; y: number; width: number; height: number } | null = null

function setFullscreen(_event: Electron.IpcMainInvokeEvent, val: boolean): void {
  if (!mainWindow) return
  if (val) {
    savedBounds = mainWindow.getBounds()
    mainWindow.setFullScreen(true)
  } else {
    if (savedBounds) {
      mainWindow.setFullScreen(false)
      mainWindow.setBounds(savedBounds)
    } else {
      mainWindow.setFullScreen(false)
    }
  }
}

function minimizeWindow(): void { mainWindow?.minimize() }
function closeWindow(): void { mainWindow?.close() }

ipcMain.handle('scan-folder', scanFolder)
ipcMain.handle('scan-folder-path', (_e, path: string) => scanFolderPath(path))
ipcMain.handle('read-lyrics', readLyrics)
ipcMain.handle('get-cover', getCoverData)
ipcMain.handle('set-fullscreen', setFullscreen)
ipcMain.handle('window-minimize', minimizeWindow)
ipcMain.handle('window-close', closeWindow)

app.whenReady().then(() => {
  protocol.handle('media', async (request) => {
    try {
      const url = new URL(request.url)
      const filePath = decodeURIComponent(url.pathname.slice(1))
      const fileSize = statSync(filePath).size
      const mime = getMimeType(filePath)
      const rangeHeader = request.headers['range'] || request.headers['Range'] as string | undefined

      if (rangeHeader) {
        const parts = rangeHeader.replace(/bytes=/, '').split('-')
        const start = parseInt(parts[0], 10)
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1
        const chunkSize = end - start + 1

        const fd = await open(filePath, 'r')
        const buf = Buffer.alloc(chunkSize)
        const { bytesRead } = await fd.read(buf, 0, chunkSize, start)
        await fd.close()

        return new Response(buf.subarray(0, bytesRead), {
          status: 206,
          headers: {
            'Content-Range': `bytes ${start}-${start + bytesRead - 1}/${fileSize}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': String(bytesRead),
            'Content-Type': mime,
          },
        })
      }

      // Read entire file
      const buf = await readFile(filePath)
      return new Response(buf, {
        headers: {
          'Content-Length': String(fileSize),
          'Accept-Ranges': 'bytes',
          'Content-Type': mime,
        },
      })
    } catch {
      return new Response(null, { status: 404 })
    }
  })

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
