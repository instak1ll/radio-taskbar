# Radio Taskbar — Windows のタスクバーで無料ラジオ

<p align="center">
  <a href="README.es.md">🇪🇸 Español</a> ·
  <a href="README.md">🇬🇧 English</a> ·
  <a href="README.fr.md">🇫🇷 Français</a> ·
  <a href="README.de.md">🇩🇪 Deutsch</a> ·
  <a href="README.it.md">🇮🇹 Italiano</a> ·
  <a href="README.pt.md">🇵🇹 Português</a> ·
  <a href="README.ru.md">🇷🇺 Русский</a> ·
  <a href="README.zh.md">🇨🇳 中文</a> ·
  <strong>🇯🇵 日本語</strong> ·
  <a href="README.ko.md">🇰🇷 한국어</a> ·
  <a href="README.ar.md">🇸🇦 العربية</a> ·
  <a href="README.hi.md">🇮🇳 हिन्दी</a>
</p>

<div align="center">

<img src="assets/logo.png" alt="Radio Taskbar: Windows のタスクバーで無料インターネットラジオ" width="132" height="132" />

**Windows のタスクバーで、無料のインターネットラジオと無料の音楽。**
833 の実在する局、19 のジャンル、12 の言語を、タスクバーに貼り付いた
280 px のピルに。アカウント不要、広告なし、テレメトリなし、ブラウザのタブも
開かない。

![Radio Taskbar](https://img.shields.io/badge/Radio%20Taskbar-%E3%82%A4%E3%83%B3%E3%82%BF%E3%83%BC%E3%83%8D%E3%83%83%E3%83%88%E3%83%A9%E3%82%B8%E3%82%AA-7c5cff)
![局](https://img.shields.io/badge/%E5%B1%80-833-22d3ee)
![ジャンル](https://img.shields.io/badge/%E3%82%B8%E3%83%A3%E3%83%B3%E3%83%AB-19-3ed598)
![言語](https://img.shields.io/badge/%E8%A8%80%E8%AA%9E-12-ffb020)
![Windows](https://img.shields.io/badge/%E3%83%97%E3%83%A9%E3%83%83%E3%83%88%E3%83%95%E3%82%A9%E3%83%BC%E3%83%A0-Windows%2010%20%7C%2011-0078d4)
![Electron](https://img.shields.io/badge/Electron-45-24c8db)
![License](https://img.shields.io/badge/license-MIT-3a3a3a)

[![Web](https://img.shields.io/badge/%E3%82%B5%E3%82%A4%E3%83%88-%E5%85%AC%E9%96%8B%E4%B8%AD-3ed598)](https://instak1ll.github.io/radio-taskbar/)
[![Microsoft Store](https://img.shields.io/badge/Microsoft%20Store-%E8%BF%91%E6%97%A5-brightgreen)](docs/STORE.md)
[![Issues](https://img.shields.io/badge/issues-%E5%8F%97%E4%BB%98%E4%B8%AD-blue)](https://github.com/instak1ll/radio-taskbar/issues)

</div>

![Radio Taskbar の局リストを開いたところ](assets/app.png)

## Radio Taskbar とは

Radio Taskbar は、タスクバーの中に住む **Windows 用の無料インターネットラジオ
プレーヤー**です。ブラウザのタブが増えるわけでも、他のウィンドウに隠れる
ウィンドウが増えるわけでもありません。アイコンくらいの小さなピルに、再生、
一時停止、前の局、次の局、音量、そして **833 局**のリストが入っています。
局は **19 のジャンル**に分かれています。

車のラジオを、パソコンのタスクバーに置いたと思ってください。
**仕事をしながら無料の音楽**、広告なし、アカウントなし、サブスクなし。
音楽は各局が流し、このアプリはそれを再生するだけです。

**PC で無料ラジオ**、**作業中の無料音楽**、**登録なしのオンラインラジオ**、
**軽い Windows のラジオプレーヤー**を探していたなら、まさにこれです。

## なぜまたラジオアプリなのか

いつものアプリは、どれも邪魔をするからです。

| よくあるもの | Radio Taskbar |
|---|---|
| ブラウザのタブがまた一つ、ラジオは 40 のタブに埋もれる | タスクバーの 280 px のピル、いつも見える |
| 登録、アカウント、広告、サブスク | 何もなし。開けば鳴る |
| ジャンル三つに死んだ局が四つのカタログ | 833 局、カタログに入る前に一局ずつ確認 |
| 英語だけ | Windows の言語に追従する 12 言語 |
| ゲーム中に画面を食べる | ゲームや動画が全画面なら自分で隠れる |
| MP3 一曲に 300 MB のメモリ | 軽い。Electron と小さなネイティブ C# の見張りで作った |

## 機能

- **833 局のインターネットラジオ**。どれもカタログに入る前に確認しています。
  URL は HTTPS で、200 を返し、最初の 8 秒で音声を流すこと。
  HTML、HLS のプレイリスト、期限切れのトークンを返すものは外します。
- **19 のジャンル**: Chillout、Ambient、Lounge、Jazz、クラシック、エレクトロ、
  House とテクノ、Rock、Pop、ヒップホップと R&B、ソウルとファンク、
  ワールドとラテン、レゲエとダブ、フォークとアコースティック、ブルース、
  カントリーとアメリカーナ、オールディーズとクラシック、
  サウンドトラック、インディーとオルタナティブ。
  さらに **お気に入り**と**すべて**。
- **本物のタスクバーウィジェット。** ピルは `Shell_TrayWnd` で、ネイティブ
  C# の見張りからタスクバーに貼り付けます。z-order の小細工は使いません。
- **自分で隠れる**。ゲームや動画が全画面のときは隠れ、終われば戻ります。
- **12 の言語**、Windows の言語を自動判定: スペイン語、英語、フランス語、
  ドイツ語、イタリア語、ポルトガル語、ロシア語、簡体字中国語、日本語、
  韓国語、アラビア語、ヒンディー語。アラビア語は右から左で、パネルも反転します。
- **アクセント記号なしで検索**: `electronica` で `Electrónica` が見つかる。
- **お気に入り**、ハートを押せばワンクリックで。
- **前回の続きから**。音楽を流したまま閉じれば、次に開いたとき同じ局が鳴ります。
  局は番号ではなく URL で保存するので、カタログを更新しても流れる局は変わりません。
- **マウスホイールで音量**、ピルの上で転がすだけ。
- **ダークテーマとライトテーマ。**
- **ローカルで無料**: アカウントなし、広告なし、分析なし、テレメトリなし。
  すべては `%APPDATA%\Radio Taskbar\radio.json` に残ります。

## スクリーンショット

| ジャンルごとのリスト | ジャンルの中 |
|---|---|
| ![ジャンル](assets/genres.png) | ![ジャンルの局](assets/stations.png) |

| 設定と言語 | タスクバーのピル |
|---|---|
| ![設定](assets/settings.png) | ![タスクバー](assets/bar.png) |

## Windows で無料ラジオをダウンロードして聴く

**Windows 10 / 11（x64）のインストーラー:**
[Releases](https://github.com/instak1ll/radio-taskbar/releases) ページに
`Radio-Taskbar-2.0.0-setup.exe` と `SHA256SUMS.txt` があります。

インストールしたくない場合は、リポジトリをクローンして `pnpm start`。

> インストーラーはローカルの開発用証明書で署名しているため、Windows
> SmartScreen が警告することがあります。
> **詳細情報** を選び、次に **実行** を選んでください。
> 信頼された証明書か Microsoft Store なら警告は出ません。
> Store の手順は [docs/STORE.md](docs/STORE.md)。

### Microsoft Store

ストアの掲載情報は準備済みで、あとは Partner Center のアカウントだけです。
パッケージ、掲載文、スクリーンショット、ロゴは `store/` にあります。
完全な手順書は **[docs/STORE.md](docs/STORE.md)**。

## ショートカット

| キー | 動作 |
|---|---|
| `スペース` | 再生と一時停止 |
| `←` `→` | 前の局、次の局 |
| `Esc` | ジャンルを抜け、次にパネルを閉じる |
| ホイール | 音量、ピルの上で |

## ソースからビルド

```bash
pnpm install
pnpm start
```

ビルド手順はありません。HTML、CSS、JavaScript だけで、フレームワークは
使っていません。

インストーラーは electron-builder で作ります。

```bash
pnpm exec electron-builder --win nsis --x64
```

Microsoft Store のパッケージはこちら。

```bash
pnpm exec electron-builder --win appx --x64
```

## テスト

```bash
pnpm run verificar   # 254 のロジック検査、Electron も GPU も不要
pnpm run vivo        # 113 の検査、アプリを本当に起動して
```

`verificar` はカタログ、ジャンル、状態、設定、12 言語、ジオメトリを
カバーします。`vivo` は Electron を起動し、再生を押し、局を変え、音量を
動かし、アプリを再起動して再開を確かめ、汚した `radio.json` を渡して
掃除が効くか見ます。

## Linux (GNOME)

Radio Taskbar は GNOME の Linux でも動きます。トップバーのウィジェットは
GNOME Shell 拡張で、エンジンは Electron の `--fondo` モードのままです
(ウィンドウなし、127.0.0.1:4875 のローカルサーバー)。

```bash
./instalar.sh      # 拡張、アイコン、コマンド
radio-taskbar      # パネルを開く (ドックのアイコンでも可)
```

ログイン時に何も起動しません。`radio-taskbar` を実行するか、アイコンを
クリックしたときだけアプリが開きます。

## ロードマップ

Windows 版は完成していて、実際に使われているものです。
計画はすべての環境へ持っていくことで、最終地点は **Rust** です。

- [x] **Windows** — v2.0.0、Electron、833 局、12 言語。ここで公開済み。
  - [ ] **Microsoft Store** — Microsoft Store 用にパッケージ化する。
- [ ] **Android アプリ** — フォアグラウンドサービスと通知の操作。
  Android にタスクバーはないので「タスクバーのピル」はありません。
  画面を消しても音楽は続く必要があります。
- [ ] **iOS アプリ** — コントロールセンターに操作があるオーディオアプリ、
  バックグラウンド再生。
- [x] **Linux アプリ** — トップバーの GNOME Shell 拡張、`--fondo` モードの
  Electron エンジン、インストーラー、ドックのアイコン、`radio-taskbar`
  コマンド。ログイン時に何も起動しません。詳しくは
  [docs/LINUX.md](docs/LINUX.md)。
  - [ ] **KDE Plasma パネル** — 同じエンジンで、KDE パネルの Plasma アプレット。
  - [ ] **Pacman / AUR** — Arch 系ディストリビューション向けにパッケージを公開。
  - [ ] **Flatpak** — どのディストリビューションでも動く Flatpak パッケージ。
  - [ ] **その他の Linux ストア** — Flathub など Linux のカタログ。
- [ ] **Rust への移行** — Android、iOS、Linux がそろったら、核（カタログ、
  状態、設定、言語、音声、貼り付け）を Tauri 2 で Rust に移します。
  Windows、Linux、Android、iOS で一つのコードベースに。
- [ ] **完全な Rust 移行（最後の最後）** — 画面はウェブをやめて、ネイティブ
  描画になります。他がすべて終わったあとの最終段階です。

どの段階にも正直な限界があります。Windows の外にタスクバーはなく、
それはどの言語でも直りません。Rust が直すのは重さ、メモリ、起動時間です。

## 技術

- **Electron 45** — ウィンドウ、トレイ、IPC、アプリの二つのウィンドウ。
- **フレームワークなしの HTML、CSS、JavaScript** — バーとパネル。
- **ネイティブ C#**（`tools/vigilante/Program.cs`）— `Shell_TrayWnd` への
  貼り付け、全画面の検出、トレイ。`build/vigilante.exe` にコンパイル。
- **Node 24** — メインプロセスとカタログ生成。
- **UI の依存なし** — React なし、Tailwind なし、実行時のライブラリはゼロ。

## カタログ

**833 局、19 ジャンル。** 手書きではありません。`tools/catalogo.mjs` が
三つの公開ソースから組み立てます。

1. **SomaFM**: 公式のチャンネル一覧（`channels.json`）、51 チャンネル。
2. **手書きの短いリスト**: FIP、France Musique、Radio Swiss、Radio Paradise、
   KEXP、NTS、Venice Classic、Classic FM、Smooth Chill、Smooth Jazz、
   Jazz Radio、Nightride FM、LOS40、Cadena Dial、Rock FM。
3. **radio-browser.info**: 公開ディレクトリ（CC0 データ）。タグで問い合わせ、
   票の多い順に並べます。

作り直すには:

```bash
node tools/catalogo.mjs
node tools/comprobar-catalogo.mjs
```

1 分ほどかかり、インターネットが必要で、`src/emisoras.mjs` を書き換えます。

## プライバシー

Radio Taskbar は自分のサーバーに何も送りません。アカウントなし、分析なし、
テレメトリなし、広告なし。方針の全文は [PRIVACY.md](PRIVACY.md)。

## 参加する

アイデアと不具合は
[Issues](https://github.com/instak1ll/radio-taskbar/issues) へ。PR を出す前に
二つのテストを通し、何を変えてどう確かめたかを書いてください。

## ライセンス

MIT。[LICENSE](LICENSE) を見てください。

## キーワード

探している人に見つけてもらうために。Radio Taskbar はこうした検索に応えます:

`無料ラジオ` · `無料音楽` · `オンラインラジオ` · `インターネットラジオ` ·
`PC ラジオ` · `Windows ラジオ` · `無料ラジオ局` · `広告なしラジオ` ·
`登録不要のラジオ` · `Windows ラジオプレーヤー` · `作業用 BGM` ·
`作業用音楽` · `チルアウト ラジオ` · `ジャズ ラジオ` · `クラシック ラジオ` ·
`エレクトロ ラジオ` · `ロック ラジオ` · `80年代 ラジオ`

英語でも: `free internet radio` · `free music player` · `taskbar radio`

#ラジオ #音楽 #無料音楽 #無料ラジオ #オンラインラジオ #タスクバー #Windows
#Electron #オープンソース #Rust
