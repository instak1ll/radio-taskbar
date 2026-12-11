# Radio Taskbar — Free radio in your Windows taskbar

<p align="center">
  <a href="README.es.md">🇪🇸 Español</a> ·
  <strong>🇬🇧 English</strong> ·
  <a href="README.fr.md">🇫🇷 Français</a> ·
  <a href="README.de.md">🇩🇪 Deutsch</a> ·
  <a href="README.it.md">🇮🇹 Italiano</a> ·
  <a href="README.pt.md">🇵🇹 Português</a> ·
  <a href="README.ru.md">🇷🇺 Русский</a> ·
  <a href="README.zh.md">🇨🇳 中文</a> ·
  <a href="README.ja.md">🇯🇵 日本語</a> ·
  <a href="README.ko.md">🇰🇷 한국어</a> ·
  <a href="README.ar.md">🇸🇦 العربية</a> ·
  <a href="README.hi.md">🇮🇳 हिन्दी</a>
</p>

<div align="center">

<img src="assets/logo.png" alt="Radio Taskbar: free internet radio in the Windows taskbar" width="132" height="132" />

**Free internet radio and free music in the Windows taskbar.**
833 real radio stations, 19 genres and 12 languages in a 280 px pill anchored
inside the taskbar. No account, no ads, no telemetry and no browser tab.

![Radio Taskbar](https://img.shields.io/badge/Radio%20Taskbar-internet%20radio-7c5cff)
![Stations](https://img.shields.io/badge/stations-833-22d3ee)
![Genres](https://img.shields.io/badge/genres-19-3ed598)
![Languages](https://img.shields.io/badge/languages-12-ffb020)
![Windows](https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-0078d4)
![Electron](https://img.shields.io/badge/Electron-45-24c8db)
![License](https://img.shields.io/badge/license-MIT-3a3a3a)

[![Web](https://img.shields.io/badge/website-live-3ed598)](https://instak1ll.github.io/radio-taskbar/)
[![Microsoft Store](https://img.shields.io/badge/Microsoft%20Store-coming%20soon-brightgreen)](docs/STORE.md)
[![Issues](https://img.shields.io/badge/issues-open-blue)](https://github.com/instak1ll/radio-taskbar/issues)

</div>

![Radio Taskbar with the station list open](assets/app.png)

## What is Radio Taskbar?

Radio Taskbar is a **free internet radio player for Windows** that lives inside
the taskbar. It is not another browser tab and not a window that gets lost behind
everything else. It is a small pill the size of an icon with play, pause,
previous station, next station, volume and a list of **833 stations** of
**internet radio** sorted into **19 genres**.

Think of the radio in your car, but in your computer's taskbar: **free music
while you work**, with no ads, no account and no subscription. The music comes
from each station. The app only plays it.

If you were looking for **free radio for PC**, **free music to work to**,
**online radio without signing up** or a **lightweight Windows radio player**,
this is exactly that.

## Why another radio app

Because the usual ones all get in the way:

| The usual thing | Radio Taskbar |
|---|---|
| One more browser tab, radio mixed with 40 other tabs | A 280 px pill in the taskbar, always in sight |
| Sign-up, account, ads or subscription | Nothing. Open it and it plays |
| Catalogues with three genres and four dead stations | 833 stations, each checked before it enters the catalogue |
| English only | 12 languages, following the Windows language |
| Eats your screen when a game is in front | Hides itself when a game or video is fullscreen |
| 300 MB of RAM to play an MP3 | Light, built with Electron and a small native C# watchdog |

## Features

- **833 internet radio stations**, each checked before entering the catalogue.
  The URL must be HTTPS, answer 200 and send audio within the first eight
  seconds. Anything that answers with HTML, an HLS playlist or an expiring token
  is left out.
- **19 genres**: Chillout, Ambient, Lounge, Jazz, Classical, Electronic, House
  and techno, Rock, Pop, Hip hop and R&B, Soul and funk, World and latin, Reggae
  and dub, Folk and acoustic, Blues, Country and americana, Oldies and classics,
  Soundtracks, Indie and alternative. Plus **Favourites** and **All**.
- **A real taskbar widget.** The pill is anchored to the taskbar with
  `Shell_TrayWnd` from a native C# watchdog, not with z-order tricks.
- **Hides itself** when a game or a video is fullscreen, and comes back when you
  leave.
- **12 languages** with Windows detection: Spanish, English, French, German,
  Italian, Portuguese, Russian, Simplified Chinese, Japanese, Korean, Arabic and
  Hindi. Arabic is right to left and the panel mirrors itself.
- **Search without accents**: `electronica` finds `Electrónica`.
- **Favourites** with a heart, so your stations are one click away.
- **Picks up where you left**: close it with music playing and it starts again
  with the same station. Stations are saved by URL, not by number, so updating
  the catalogue never changes what plays.
- **Volume with the mouse wheel** over the pill, without opening anything.
- **Dark and light themes.**
- **Local and free**: no account, no ads, no analytics and no telemetry.
  Everything lives on your PC in `%APPDATA%\Radio Taskbar\radio.json`.

## Screenshots

| The list, by genre | Inside a genre |
|---|---|
| ![Genres](assets/genres.png) | ![Stations of a genre](assets/stations.png) |

| Settings and languages | The pill in the taskbar |
|---|---|
| ![Settings](assets/settings.png) | ![Taskbar](assets/bar.png) |

## Download and use free radio on Windows

**Installer for Windows 10 and 11 (x64):** the
[Releases](https://github.com/instak1ll/radio-taskbar/releases) page has
`Radio-Taskbar-2.0.0-setup.exe` and its `SHA256SUMS.txt`.

If you would rather not install, clone the repo and run `pnpm start`.

> The installer is signed with a local development certificate, so Windows
> SmartScreen may warn. Choose **More info** and then **Run anyway**. A trusted
> certificate or the Microsoft Store removes that warning. The steps for the
> Store are in [docs/STORE.md](docs/STORE.md).

### Microsoft Store

The listing is ready and waiting for a Partner Center account: the package, the
listing copy, the screenshots and the logos live in `store/`. The full
step-by-step tutorial is in **[docs/STORE.md](docs/STORE.md)**.

## Keyboard shortcuts

| Key | What it does |
|---|---|
| `Space` | play and pause |
| `←` `→` | previous and next station |
| `Esc` | leaves the genre, then closes the panel |
| Mouse wheel | volume, with the cursor over the pill |

## Build from source

```bash
pnpm install
pnpm start
```

There is no build step: the app is HTML, CSS and JavaScript with no framework.

The installer is built with electron-builder:

```bash
pnpm exec electron-builder --win nsis --x64
```

And the Microsoft Store package:

```bash
pnpm exec electron-builder --win appx --x64
```

## Tests

```bash
pnpm run verificar   # 254 checks of the logic, no Electron and no GPU
pnpm run vivo        # 113 checks with the app actually running
```

`verificar` covers the catalogue, the genres, the state, the settings, the 12
languages and the geometry. `vivo` starts Electron, presses play, changes
station, moves the volume, restarts the app to check it resumes and feeds it a
poisoned `radio.json` to see the sanitizer clean it.

## Linux (GNOME)

Radio Taskbar also runs on Linux with GNOME. The top-bar widget is a GNOME Shell
extension; the engine stays in Electron in `--fondo` mode (no windows, local
server on 127.0.0.1:4875).

```bash
./instalar.sh      # extension, icon and command
radio-taskbar      # opens the panel (or click the dock icon)
```

Nothing starts at login: the app opens only when you run `radio-taskbar` or
click the icon.

## Roadmap

The Windows app is done and is the one people use. The plan is to take it
everywhere, and the final destination is **Rust**.

- [x] **Windows** — v2.0.0, Electron, 833 stations, 12 languages. Published here.
  - [ ] **Microsoft Store** — package the app for the Microsoft Store.
- [ ] **Android app** — foreground service and controls in the notification.
  There will be no "taskbar pill" because Android has no taskbar. The music has
  to keep playing with the screen off.
- [ ] **iOS app** — audio app with controls in Control Center and background
  playback.
- [x] **Linux app** — GNOME Shell extension in the top bar, Electron engine in
  `--fondo` mode, installer, dock icon and the `radio-taskbar` command. Nothing
  starts at login. See [docs/LINUX.md](docs/LINUX.md).
  - [ ] **KDE Plasma panel** — the same engine, with a Plasma applet in the KDE
    panel.
  - [ ] **Pacman / AUR** — publish the package for Arch-based distributions.
  - [ ] **Flatpak** — Flatpak package that works on any distribution.
  - [ ] **Other Linux stores** — Flathub and the rest of the Linux catalogues.
- [ ] **Rust migration** — once Android, iOS and Linux are in one piece, the core
  (catalogue, state, settings, languages, audio and anchoring) moves to Rust with
  Tauri 2. One codebase for Windows, Linux, Android and iOS.
- [ ] **Full Rust migration (the very end)** — the interface stops being web and
  is drawn natively. The last phase, when everything else is finished.

Every phase has an honest limit: outside Windows there is no taskbar, and no
language fixes that. What Rust fixes is weight, memory and startup time: from
about 150 MB of Electron to half or less.

## Tech stack

- **Electron 45** — windows, tray, IPC and the two app windows.
- **Plain HTML, CSS and JavaScript** — the bar and the panel.
- **Native C#** (`tools/vigilante/Program.cs`) — anchoring to `Shell_TrayWnd`,
  fullscreen detection and tray. Compiled to `build/vigilante.exe`.
- **Node 24** — main process and the catalogue generator.
- **No UI dependencies** — no React, no Tailwind, zero runtime libraries.

## Catalogue

**833 stations, 19 genres.** They are not written by hand: `tools/catalogo.mjs`
builds them from three public sources.

1. **SomaFM**: its official channel list (`channels.json`), 51 channels.
2. **A short hand-written list**: FIP, France Musique, Radio Swiss, Radio
   Paradise, KEXP, NTS, Venice Classic, Classic FM, Smooth Chill, Smooth Jazz,
   Jazz Radio, Nightride FM, LOS40, Cadena Dial and Rock FM.
3. **radio-browser.info**: public directory (CC0 data) queried by tag and sorted
   by votes.

To rebuild it:

```bash
node tools/catalogo.mjs
node tools/comprobar-catalogo.mjs
```

It takes about a minute, needs internet and rewrites `src/emisoras.mjs`.

## Privacy

Radio Taskbar sends nothing to any server of its own. No accounts, no analytics,
no telemetry, no ads. Read the full policy in [PRIVACY.md](PRIVACY.md).

## Contributing

Ideas and bugs go in
[Issues](https://github.com/instak1ll/radio-taskbar/issues). Before opening a PR,
run both test suites and say what you changed and how you checked it.

## License

MIT. See [LICENSE](LICENSE).

## Keywords

So the people looking for it can find it. Radio Taskbar answers these searches:

`free internet radio` · `free music` · `online radio` · `listen to radio online
free` · `radio player for Windows` · `taskbar radio` · `taskbar widget` ·
`streaming radio app` · `open source radio player` · `radio without ads` ·
`radio without sign up` · `free music for work` · `background radio` ·
`chillout radio` · `jazz radio` · `classical radio` · `electronic radio` ·
`rock radio` · `80s radio`

And in Spanish: `radio gratis` · `música gratis` · `radio online` · `emisoras
online gratis` · `radio para PC` · `reproductor de radio para Windows`

#radio #music #free-music #free-radio #internet-radio #radio-player
#streaming-audio #taskbar #taskbar-widget #windows #electron #desktop-app #i18n
#chillout #ambient #jazz #open-source #rust

---

## Other languages

The same README in every language the app speaks:

| Language | File |
|---|---|
| 🇪🇸 Español | [README.es.md](README.es.md) |
| 🇫🇷 Français | [README.fr.md](README.fr.md) |
| 🇩🇪 Deutsch | [README.de.md](README.de.md) |
| 🇮🇹 Italiano | [README.it.md](README.it.md) |
| 🇵🇹 Português | [README.pt.md](README.pt.md) |
| 🇷🇺 Русский | [README.ru.md](README.ru.md) |
| 🇨🇳 中文 | [README.zh.md](README.zh.md) |
| 🇯🇵 日本語 | [README.ja.md](README.ja.md) |
| 🇰🇷 한국어 | [README.ko.md](README.ko.md) |
| 🇸🇦 العربية | [README.ar.md](README.ar.md) |
| 🇮🇳 हिन्दी | [README.hi.md](README.hi.md) |
