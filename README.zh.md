# Radio Taskbar — 免费电台，就在 Windows 任务栏里

<p align="center">
  <a href="README.es.md">🇪🇸 Español</a> ·
  <a href="README.md">🇬🇧 English</a> ·
  <a href="README.fr.md">🇫🇷 Français</a> ·
  <a href="README.de.md">🇩🇪 Deutsch</a> ·
  <a href="README.it.md">🇮🇹 Italiano</a> ·
  <a href="README.pt.md">🇵🇹 Português</a> ·
  <a href="README.ru.md">🇷🇺 Русский</a> ·
  <strong>🇨🇳 中文</strong> ·
  <a href="README.ja.md">🇯🇵 日本語</a> ·
  <a href="README.ko.md">🇰🇷 한국어</a> ·
  <a href="README.ar.md">🇸🇦 العربية</a> ·
  <a href="README.hi.md">🇮🇳 हिन्दी</a>
</p>

<div align="center">

<img src="assets/logo.png" alt="Radio Taskbar：Windows 任务栏里的免费网络电台" width="132" height="132" />

**免费网络电台和免费音乐，就在 Windows 任务栏里。**
833 个真实电台、19 种风格和 12 种语言，装在一个 280 px 的胶囊里，贴在任务栏上。
不用注册，没有广告，没有遥测，也不用打开浏览器。

![Radio Taskbar](https://img.shields.io/badge/Radio%20Taskbar-%E7%BD%91%E7%BB%9C%E7%94%B5%E5%8F%B0-7c5cff)
![电台](https://img.shields.io/badge/%E7%94%B5%E5%8F%B0-833-22d3ee)
![风格](https://img.shields.io/badge/%E9%A3%8E%E6%A0%BC-19-3ed598)
![语言](https://img.shields.io/badge/%E8%AF%AD%E8%A8%80-12-ffb020)
![Windows](https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Windows%2010%20%7C%2011-0078d4)
![Electron](https://img.shields.io/badge/Electron-45-24c8db)
![License](https://img.shields.io/badge/license-MIT-3a3a3a)

[![Web](https://img.shields.io/badge/%E7%BD%91%E7%AB%99-%E5%9C%A8%E7%BA%BF-3ed598)](https://instak1ll.github.io/radio-taskbar/)
[![Microsoft Store](https://img.shields.io/badge/Microsoft%20Store-%E5%8D%B3%E5%B0%86-brightgreen)](docs/STORE.md)
[![Issues](https://img.shields.io/badge/issues-%E6%AC%A2%E8%BF%8E-blue)](https://github.com/instak1ll/radio-taskbar/issues)

</div>

![Radio Taskbar 打开电台列表的样子](assets/app.png)

## Radio Taskbar 是什么

Radio Taskbar 是一个**免费的 Windows 网络电台播放器**，它待在任务栏里。
它不是又一个浏览器标签页，也不是一个会被其他窗口盖住的窗口。
它是一个图标大小的胶囊：播放、暂停、上一个电台、下一个电台、音量，
还有一个装着 **833 个电台**的列表，按 **19 种风格**分好。

就像车里的收音机，只不过在电脑的任务栏里：**一边工作一边听免费音乐**，
没有广告，不用注册，不用订阅。音乐来自各个电台，这个程序只负责播放。

如果你在找**电脑免费电台**、**工作时听的免费音乐**、**不用注册的在线电台**，
或者**轻量的 Windows 电台播放器**，那就是它。

## 为什么还要再做一个电台程序

因为常用的那些总是添麻烦：

| 常见的做法 | Radio Taskbar |
|---|---|
| 又一个浏览器标签页，电台埋在四十个标签里 | 任务栏里一个 280 px 的胶囊，一直看得见 |
| 注册、账号、广告或订阅 | 什么都不用。打开就响 |
| 三个风格、四个已经死掉的电台 | 833 个电台，每一个进目录前都验过 |
| 只有英文 | 12 种语言，跟着 Windows 的语言走 |
| 玩游戏时挡屏幕 | 有游戏或视频全屏时自己躲起来 |
| 放一首 MP3 占 300 MB 内存 | 轻，用 Electron 加一小段 C# 原生看门程序写成 |

## 功能

- **833 个网络电台**，每个进目录前都检查过。地址必须是 HTTPS、返回 200，
  并在前八秒内送出音频。返回 HTML、HLS 播放列表或者会过期的令牌，一律不要。
- **19 种风格**：Chillout、Ambient、Lounge、Jazz、古典、电子、House 与 Techno、
  Rock、Pop、嘻哈与 R&B、灵魂与放克、世界与拉丁、雷鬼与 Dub、民谣与原声、
  布鲁斯、乡村与美国、老歌与经典、电影原声、独立与另类。另外还有
  **收藏**和**全部**。
- **真正的任务栏小组件。** 胶囊通过原生 C# 看门程序用 `Shell_TrayWnd`
  挂到任务栏上，不是靠 z-order 的小把戏。
- **自己躲起来**：有游戏或视频全屏时隐藏，退出后回来。
- **12 种语言**，自动识别 Windows 语言：西班牙语、英语、法语、德语、意大利语、
  葡萄牙语、俄语、简体中文、日语、韩语、阿拉伯语和印地语。
  阿拉伯语从右往左写，面板会跟着镜像。
- **搜索不吃重音符号**：输入 `electronica` 也能找到 `Electrónica`。
- **收藏**，点一下心形，常用电台就在手边。
- **接着上次放**：关掉时在放歌，打开就还是那个电台。
  电台按地址保存，不按编号，所以更新目录永远不会换掉你正在听的。
- **鼠标滚轮调音量**，光标放在胶囊上就行，不用打开任何东西。
- **深色和浅色主题。**
- **本地、免费**：不用账号，没有广告，没有分析，没有遥测。
  一切都留在你的电脑里：`%APPDATA%\Radio Taskbar\radio.json`。

## 截图

| 按风格排列的列表 | 进入某个风格 |
|---|---|
| ![风格](assets/genres.png) | ![某个风格的电台](assets/stations.png) |

| 设置和语言 | 任务栏上的胶囊 |
|---|---|
| ![设置](assets/settings.png) | ![任务栏](assets/bar.png) |

## 下载并在 Windows 上听免费电台

**Windows 10 和 11（x64）安装包：** 在
[Releases](https://github.com/instak1ll/radio-taskbar/releases) 页面上有
`Radio-Taskbar-2.0.0-setup.exe` 和它的 `SHA256SUMS.txt`。

不想安装的话，克隆仓库然后 `pnpm start`。

> 安装包用本地开发证书签名，所以 Windows SmartScreen 可能会提示。
> 选择**更多信息**，再选**仍要运行**。
> 受信任的证书或者 Microsoft Store 会去掉这个提示。
> 上架 Store 的步骤在 [docs/STORE.md](docs/STORE.md)。

### Microsoft Store

商店页面已经准备好，只等 Partner Center 账号：包、文案、截图和徽标都在
`store/` 里。完整的逐步教程在 **[docs/STORE.md](docs/STORE.md)**。

## 快捷键

| 按键 | 作用 |
|---|---|
| `空格` | 播放和暂停 |
| `←` `→` | 上一个、下一个电台 |
| `Esc` | 先退出风格，再关闭面板 |
| 滚轮 | 音量，光标放在胶囊上 |

## 从源码编译

```bash
pnpm install
pnpm start
```

没有编译步骤：程序就是 HTML、CSS 和 JavaScript，没有框架。

安装包用 electron-builder 生成：

```bash
pnpm exec electron-builder --win nsis --x64
```

Microsoft Store 的包：

```bash
pnpm exec electron-builder --win appx --x64
```

## 测试

```bash
pnpm run verificar   # 254 项逻辑检查，不需要 Electron，不需要 GPU
pnpm run vivo        # 113 项检查，真的把程序跑起来
```

`verificar` 覆盖目录、风格、状态、设置、12 种语言和几何布局。
`vivo` 启动 Electron，按播放、换电台、调音量，重启程序看它是否接着放，
还塞给它一个被污染的 `radio.json`，看清理有没有修好。

## Linux (GNOME)

Radio Taskbar 也能在 GNOME 的 Linux 上运行。顶部栏的小组件是 GNOME Shell
扩展，引擎仍是 Electron 的 `--fondo` 模式（无窗口，127.0.0.1:4875 本地服务）。

```bash
./instalar.sh      # 扩展、图标和命令
radio-taskbar      # 打开面板（或点程序坞里的图标）
```

登录时不启动任何东西：只有运行 `radio-taskbar` 或点击图标时才会打开。

## 路线图

Windows 版已经做完，也是大家在用的那个。计划是把它带到所有平台，
最终目标是 **Rust**。

- [x] **Windows** — v2.0.0，Electron，833 个电台，12 种语言。已在这里发布。
  - [ ] **Microsoft Store** — 打包上架 Microsoft Store。
- [ ] **Android 应用** — 前台服务和通知里的控制按钮。
  不会有"任务栏胶囊"，因为 Android 没有任务栏。熄屏后音乐要继续放。
- [ ] **iOS 应用** — 音频应用，控制中心里放按钮，支持后台播放。
- [x] **Linux 应用** — 顶部栏的 GNOME Shell 扩展、`--fondo` 模式的 Electron
  引擎、安装器、程序坞图标和 `radio-taskbar` 命令。登录时不启动任何东西。
  详见 [docs/LINUX.md](docs/LINUX.md)。
  - [ ] **KDE Plasma 面板** — 同一个引擎，KDE 面板里的 Plasma 小程序。
  - [ ] **Pacman / AUR** — 为 Arch 系发行版发布软件包。
  - [ ] **Flatpak** — 能在任何发行版上运行的 Flatpak 包。
  - [ ] **其他 Linux 商店** — Flathub 及其余 Linux 目录。
- [ ] **迁移到 Rust** — 等 Android、iOS 和 Linux 都齐了，
  内核（目录、状态、设置、语言、音频和挂载）用 Tauri 2 迁到 Rust。
  Windows、Linux、Android 和 iOS 共用一套代码。
- [ ] **完全迁移到 Rust（真正的最终）** — 界面不再是网页，改成本地绘制。
  最后一阶段，等其它一切都收尾之后。

每一阶段都有诚实的天花板：Windows 之外没有任务栏，这不是任何语言能解决的。
Rust 能解决的是体积、内存和启动速度：从 Electron 的约 150 MB 降到一半或更少。

## 技术

- **Electron 45** — 窗口、托盘、IPC 和两个程序窗口。
- **HTML、CSS 和 JavaScript，没有框架** — 胶囊和面板。
- **原生 C#**（`tools/vigilante/Program.cs`）— 挂到 `Shell_TrayWnd`、
  全屏检测和托盘。编译成 `build/vigilante.exe`。
- **Node 24** — 主进程和目录生成器。
- **没有界面依赖** — 没有 React，没有 Tailwind，运行时零库。

## 电台目录

**833 个电台，19 种风格。** 不是手写的：`tools/catalogo.mjs` 从三个公开来源生成。

1. **SomaFM**：官方频道列表（`channels.json`），51 个频道。
2. **一份手写的短名单**：FIP、France Musique、Radio Swiss、Radio Paradise、
   KEXP、NTS、Venice Classic、Classic FM、Smooth Chill、Smooth Jazz、
   Jazz Radio、Nightride FM、LOS40、Cadena Dial 和 Rock FM。
3. **radio-browser.info**：公开目录（CC0 数据），按标签查询并按票数排序。

重新生成：

```bash
node tools/catalogo.mjs
node tools/comprobar-catalogo.mjs
```

大约一分钟，需要联网，会重写 `src/emisoras.mjs`。

## 隐私

Radio Taskbar 不往自己的任何服务器发东西。没有账号，没有分析，没有遥测，
没有广告。完整政策在 [PRIVACY.md](PRIVACY.md)。

## 参与

想法和问题写在
[Issues](https://github.com/instak1ll/radio-taskbar/issues)。
提 PR 之前请跑过两套测试，并说明改了什么、怎么验的。

## 许可证

MIT。见 [LICENSE](LICENSE)。

## 关键词

为了让人搜得到。Radio Taskbar 回应这些搜索：

`免费电台` · `免费音乐` · `在线电台` · `网上听电台` · `电脑电台` ·
`Windows 电台` · `免费电台在线听` · `没有广告的电台` · `不用注册的电台` ·
`Windows 电台播放器` · `工作背景音乐` · `背景音乐` · `chillout 电台` ·
`爵士电台` · `古典音乐电台` · `电子音乐电台` · `摇滚电台` · `80 年代电台`

英文也可以：`free internet radio` · `free music player` · `taskbar radio`

#电台 #音乐 #免费音乐 #免费电台 #在线电台 #网络电台 #任务栏 #Windows
#Electron #开源 #Rust
