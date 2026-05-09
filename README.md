# The Music — 本地音乐播放器

基于 Electron + Vue 3 + TypeScript 的桌面端本地音乐播放器。支持扫描本地音乐文件夹、播放控制、流动歌词、毛玻璃界面和多主题配色。

## 技术栈

| 层 | 技术 |
|---|------|
| 桌面壳 | Electron 30 |
| 前端框架 | Vue 3 (Composition API) + TypeScript |
| 构建工具 | Vite + vite-plugin-electron |
| 状态管理 | Pinia |
| 音频播放 | HTML5 Audio (自定义 media:// 协议) |
| 元数据解析 | music-metadata |
| 测试 | Vitest + happy-dom |

## 功能

### 音乐播放
- 导入本地音乐文件夹，支持 `.mp3` `.flac` `.wav` `.ogg` `.m4a` 格式
- 播放/暂停、上一首/下一首、音量调节、进度拖拽
- 自定义 `media://` 协议实现 Range 请求，支持精准拖拽定位
- 自动播放下一首

### 歌词系统
- 自动识别同目录下 `.lrc` 歌词文件
- 网易云风格歌词展示：已唱部分渐进上色、当前句高亮居中
- 垂直比例对齐，切换时丝滑缓动
- 窗口大小变化自适应居中

### 界面交互
- 专辑视图 / 歌词视图双击切换（带滑动动画）
- 侧边播放列表（单击外部关闭）
- 底部控制栏 3 秒无操作自动隐藏，悬停复现
- 全屏模式：双击任意位置退出，ESC 键退出并恢复窗口尺寸
- 6 种配色方案：优雅紫、象牙白、中国红、深海蓝、森林绿、曜石黑

### 窗口管理
- 无边框毛玻璃窗口
- 右上角最小化 / 关闭按钮
- 音量图标单击静音切换，悬停展开滑块

### 记忆功能
- 记住上次导入的音乐文件夹，启动时自动加载
- 配色方案即时切换全局生效

### 键盘快捷键
| 按键 | 功能 |
|------|------|
| 空格 | 播放 / 暂停 |
| ← | 快退 5 秒 |
| → | 快进 5 秒 |
| Esc | 退出全屏 |

## 项目结构

```
Themusic/
├── electron/
│   ├── main.ts              # 主进程：窗口管理、IPC、文件扫描、媒体协议
│   └── preload.ts            # 预加载：contextBridge API
├── src/
│   ├── main.ts               # Vue 应用入口
│   ├── App.vue               # 根组件：布局、全屏、自动隐藏、主题切换
│   ├── components/
│   │   ├── MainStage.vue      # 中心舞台：视图切换、滑动动画
│   │   ├── AlbumView.vue      # 专辑视图：封面、歌曲信息
│   │   ├── LyricsView.vue     # 歌词视图：渐进上色、自动居中
│   │   ├── PlayerControls.vue # 底部控制栏：播放控制、进度条
│   │   ├── VolumeProximity.vue# 音量控件：悬停展开、点击静音
│   │   ├── PlaylistPanel.vue  # 播放列表：侧边滑出
│   │   └── SettingsPanel.vue  # 设置面板：配色方案
│   ├── stores/
│   │   ├── player.ts          # 播放状态、音频引擎绑定
│   │   ├── playlist.ts        # 播放列表管理
│   │   ├── lyrics.ts          # 歌词解析、当前句定位
│   │   └── ui.ts              # 视图模式、面板状态、主题
│   ├── services/
│   │   ├── audio-engine.ts    # HTML5 Audio 封装
│   │   └── lyrics-parser.ts   # LRC 文件解析器
│   ├── composables/
│   │   └── useKeyboard.ts     # 键盘快捷键
│   ├── types/
│   │   └── index.ts           # TypeScript 类型定义
│   └── styles/
│       └── global.css         # CSS 变量、毛玻璃基础样式、6 套主题
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── electron-builder.json5
```

## 开发

```bash
# 安装依赖
npm install

# 启动开发服务器（Vite + Electron 热重载）
npm run dev

# 运行测试
npm test

# 构建生产版本
npm run build
```
