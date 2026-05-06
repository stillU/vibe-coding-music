# 本地音乐播放器 — 设计文档

## 概述

一款基于 Electron + Vue 3 + TypeScript 的桌面端本地音乐播放器。扫描本地音乐文件夹，提供播放控制、流动歌词和简洁优雅的毛玻璃界面。

## 技术栈

| 层 | 选型 |
|---|------|
| 桌面壳 | Electron |
| 前端框架 | Vue 3 (Composition API) + TypeScript |
| 构建 | Vite + electron-vite |
| 状态管理 | Pinia |
| 音频播放 | HTML5 Audio（考虑 Howler.js 备选） |
| 样式 | CSS Variables + PostCSS（手写玻璃态样式） |

## 窗口架构

### Main Process（主进程）
- **文件扫描模块**：递归扫描用户指定的文件夹，过滤 `.mp3`、`.flac`、`.wav`、`.ogg`、`.m4a`
- **元数据解析**：使用 `music-metadata` 读取 ID3 标签（标题、歌手、专辑、封面图）
- **窗口管理**：创建 BrowserWindow（无边框 `frame: false`），响应全屏切换 IPC
- **IPC 通道**：`scan-folder`、`read-lyrics`、`set-fullscreen`

### Preload Script
- 通过 `contextBridge` 暴露安全的 API：`electronAPI.scanFolder()`、`electronAPI.readLyrics(filePath)`、`electronAPI.toggleFullscreen()`
- 不暴露任何 Node.js API 给渲染进程

### Renderer Process（渲染进程）
- Vue 3 应用，所有 UI 逻辑
- Pinia store 统一管理播放状态
- 通过 `window.electronAPI` 调用主进程

## 组件树

```
App.vue
├── MainStage.vue              ← 中心主区域，监听双击切换视图
│   ├── AlbumView.vue          ← 封面 + 歌曲信息 + 进度条
│   └── LyricsView.vue         ← 流动歌词（当前句高亮）
├── PlayerControls.vue         ← 底部控制栏（固定）
│   └── VolumeProximity.vue    ← 音量图标 + 接近衍生滑块
├── PlaylistPanel.vue          ← 侧边播放列表（可收起/展开）
└── FullscreenOverlay.vue      ← 全屏沉浸模式
```

## 数据流

```
用户选择文件夹
  → Main Process 扫描 .mp3/.flac/.wav/.ogg/.m4a
  → 解析 ID3 标签 (music-metadata)
  → IPC → Renderer 接收歌曲列表
  → Pinia playlistStore 存储 [{ id, title, artist, album, filePath, cover, duration }]
  → 用户点击播放 → playerStore.play(track)
  → HTML5 Audio 解码 → currentTime 更新
  → 驱动进度条、歌词高亮
```

### Pinia Stores

**playlistStore**
- `tracks: Track[]`
- `addFolder(path): Promise<void>`
- `removeTrack(id): void`

**playerStore**
- `currentTrack: Track | null`
- `isPlaying: boolean`
- `currentTime: number`
- `duration: number`
- `volume: number`
- `play(track): void`
- `pause(): void`
- `resume(): void`
- `next(): void`
- `prev(): void`
- `seek(time): void`

**lyricsStore**
- `lyricLines: { time: number, text: string }[]`
- `activeIndex: number`
- `loadLyrics(filePath): Promise<void>`

**uiStore**
- `viewMode: 'album' | 'lyrics'`
- `isPlaylistOpen: boolean`
- `isFullscreen: boolean`
- `slideDirection: 'left' | 'right' | null`
- `toggleView(): void`
- `setSlideDirection(dir): void`

## 交互规格

| 操作 | 行为 | 备注 |
|------|------|------|
| 双击中心区域 | 专辑视图 ↔ 歌词视图 | 使用 Vue Transition |
| 鼠标靠近 🔊 图标 | 水平衍生音量滑块 | CSS transition，延迟收缩 200ms |
| 点击 📋 图标 | 侧边播放列表滑入/滑出 | 宽度 280px，带遮罩层 |
| 点击全屏按钮 | 进入无边框全屏 | `frame: false` + `fullscreen: true` |
| Esc / 双击全屏 | 退出全屏 | |
| 空格键 | 播放/暂停 | |
| ← 方向键 | 快退 5s | |
| → 方向键 | 快进 5s | |

### 切歌滑动动画

- **下一首**：当前内容向**左**滑出（opacity 1→0），新内容从**右**侧滑入（opacity 0→1）
- **上一首**：当前内容向**右**滑出，新内容从**左**侧滑入
- **参数**：300ms ease-out，位移 ~100px
- **实现**：Vue `<Transition>` + `:key="currentTrack.id"`，动态绑定 `slide-left` / `slide-right` class
- **边界**：首次加载不触发动画；快速连切时中断上一个动画

### 播放列表行为
- 点击列表项切换歌曲，触发滑动动画
- 当前播放歌曲高亮 + 播放中图标
- 支持双击播放、右键删除

## 视觉系统

### 配色
| 用途 | 值 |
|------|-----|
| 背景渐变 | `linear-gradient(135deg, #0f0c29, #302b63, #24243e)` |
| 面板底色 | `rgba(255,255,255,0.06)` |
| 面板边框 | `rgba(255,255,255,0.08)` |
| 模糊 | `backdrop-filter: blur(20px)` |
| 主文字 | `#ffffff` (opacity 0.9) |
| 副文字 | `rgba(255,255,255,0.55)` |
| 强调色 | `#a18cd1` (淡紫) |
| 进度条 | `rgba(255,255,255,0.35)` 底 + 白色填充 |

### 字体
- 系统 UI 字体栈：`-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`
- 歌词使用稍大字重：当前句 `font-weight: 600`，其余 `font-weight: 400`

### 圆角
- 面板：`border-radius: 16px`
- 按钮：`border-radius: 50%`（圆形按钮）
- 进度条：`border-radius: 2px`

## 歌词系统

### 文件格式
- 支持 `.lrc` 文件，与音乐文件同名、同目录
- 格式：`[mm:ss.xx] 歌词文本`
- 支持多时间标签同一行（`[01:23.45][02:34.56]文本`）

### 渲染行为
- 解析为 `{ time: number, text: string }[]`
- 根据 `currentTime` 二分查找当前句
- 当前句：高亮 + 渐变着色（已唱部分用强调色，未唱部分用暗色）
- 上下文：显示前2句 + 后3句，其余淡出
- 自动滚动到当前句（smooth scroll）

### 歌词视图布局
- 当前句居中，字号最大（22px），上 2 行递减，下 3 行递减
- 背景半透明模糊层

## 错误处理

| 场景 | 处理 |
|------|------|
| 文件夹无音乐文件 | 显示空状态插图和引导文字 |
| 无 .lrc 文件 | 歌词视图显示 "暂无歌词" |
| 音频解码失败 | 跳过该文件，Toast 提示 |
| 文件被删除/移动 | 播放列表中标记为灰色不可用，跳过播放 |
| 元数据缺失 | 回退显示文件名 |

## 范围外（不做）

- 网络流媒体播放
- 均衡器
- 系统托盘 Mini 播放器
- 播放历史/统计
- 多文件夹管理（v1 仅单文件夹）
- 在线歌词搜索

---

*设计文档，2026-05-06*
