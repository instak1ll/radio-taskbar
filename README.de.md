# Radio Taskbar — Kostenloses Radio in der Windows-Taskleiste

<p align="center">
  <a href="README.es.md">🇪🇸 Español</a> ·
  <a href="README.md">🇬🇧 English</a> ·
  <a href="README.fr.md">🇫🇷 Français</a> ·
  <strong>🇩🇪 Deutsch</strong> ·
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

<img src="assets/logo.png" alt="Radio Taskbar: kostenloses Internetradio in der Windows-Taskleiste" width="132" height="132" />

**Kostenloses Internetradio und kostenlose Musik in der Windows-Taskleiste.**
833 echte Sender, 19 Genres und 12 Sprachen in einer 280 px breiten Pille, die
in der Taskleiste verankert ist. Kein Konto, keine Werbung, keine Telemetrie und
kein Browser-Tab.

![Radio Taskbar](https://img.shields.io/badge/Radio%20Taskbar-Internetradio-7c5cff)
![Sender](https://img.shields.io/badge/sender-833-22d3ee)
![Genres](https://img.shields.io/badge/genres-19-3ed598)
![Sprachen](https://img.shields.io/badge/sprachen-12-ffb020)
![Windows](https://img.shields.io/badge/plattform-Windows%2010%20%7C%2011-0078d4)
![Electron](https://img.shields.io/badge/Electron-45-24c8db)
![License](https://img.shields.io/badge/license-MIT-3a3a3a)

[![Web](https://img.shields.io/badge/website-online-3ed598)](https://instak1ll.github.io/radio-taskbar/)
[![Microsoft Store](https://img.shields.io/badge/Microsoft%20Store-bald-brightgreen)](docs/STORE.md)
[![Issues](https://img.shields.io/badge/issues-offen-blue)](https://github.com/instak1ll/radio-taskbar/issues)

</div>

![Radio Taskbar mit offener Senderliste](assets/app.png)

## Was ist Radio Taskbar?

Radio Taskbar ist ein **kostenloser Internetradio-Player für Windows**, der in
der Taskleiste lebt. Er ist kein weiterer Browser-Tab und kein Fenster, das
hinter allem verschwindet. Er ist eine kleine Pille von der Größe eines Symbols
mit Play, Pause, vorheriger Sender, nächster Sender, Lautstärke und einer Liste
mit **833 Sendern** aus **Internetradio**, sortiert in **19 Genres**.

Denk an das Radio im Auto, nur in der Taskleiste des Computers: **kostenlose
Musik bei der Arbeit**, ohne Werbung, ohne Konto und ohne Abo. Die Musik kommt
von den Sendern, die App spielt sie nur ab.

Wer nach **kostenlosem Radio für den PC**, **kostenloser Musik zum Arbeiten**,
**Online-Radio ohne Anmeldung** oder einem **leichten Radio-Player für Windows**
gesucht hat, ist hier genau richtig.

## Warum eine weitere Radio-App

Weil die üblichen immer stören:

| Das Übliche | Radio Taskbar |
|---|---|
| Noch ein Browser-Tab, Radio zwischen 40 Tabs begraben | Eine 280 px breite Pille in der Taskleiste, immer sichtbar |
| Anmeldung, Konto, Werbung oder Abo | Nichts. Öffnen und es spielt |
| Kataloge mit drei Genres und vier toten Sendern | 833 Sender, jeder vor der Aufnahme geprüft |
| Nur Englisch | 12 Sprachen, folgt der Windows-Sprache |
| Frisst den Bildschirm, wenn ein Spiel vorne ist | Versteckt sich, wenn ein Spiel oder Video im Vollbild läuft |
| 300 MB RAM für eine MP3 | Leicht, gebaut mit Electron und einem kleinen nativen C#-Wächter |

## Funktionen

- **833 Internetradio-Sender**, jeder vor der Aufnahme ins Katalog geprüft. Die
  URL muss HTTPS sein, 200 antworten und innerhalb von acht Sekunden Audio
  senden. Was HTML, eine HLS-Liste oder ein ablaufendes Token liefert, bleibt
  draußen.
- **19 Genres**: Chillout, Ambient, Lounge, Jazz, Klassik, Elektronik, House und
  Techno, Rock, Pop, Hip hop und R&B, Soul und Funk, World und Latin, Reggae und
  Dub, Folk und Akustik, Blues, Country und Americana, Oldies und Klassiker,
  Soundtracks, Indie und Alternative. Dazu **Favoriten** und **Alle**.
- **Ein echtes Taskleisten-Widget.** Die Pille wird mit `Shell_TrayWnd` von einem
  nativen C#-Wächter an die Taskleiste gehängt, nicht mit z-order-Tricks.
- **Versteckt sich selbst**, wenn ein Spiel oder ein Video im Vollbild läuft, und
  kommt zurück, wenn man es verlässt.
- **12 Sprachen** mit Windows-Erkennung: Spanisch, Englisch, Französisch,
  Deutsch, Italienisch, Portugiesisch, Russisch, vereinfachtes Chinesisch,
  Japanisch, Koreanisch, Arabisch und Hindi. Arabisch läuft von rechts nach links
  und das Panel spiegelt sich.
- **Suche ohne Akzente**: `electronica` findet `Electrónica`.
- **Favoriten** mit einem Herz, damit die eigenen Sender einen Klick entfernt
  sind.
- **Macht da weiter, wo man war**: schließt man mit Musik, spielt beim Öffnen
  derselbe Sender. Der Sender wird über seine URL gespeichert, nicht über seine
  Nummer, deshalb ändert ein neuer Katalog nie, was läuft.
- **Lautstärke mit dem Mausrad** über der Pille, ohne etwas zu öffnen.
- **Dunkles und helles Design.**
- **Lokal und kostenlos**: kein Konto, keine Werbung, keine Analyse, keine
  Telemetrie. Alles bleibt auf dem PC in
  `%APPDATA%\Radio Taskbar\radio.json`.

## Screenshots

| Die Liste nach Genres | In einem Genre |
|---|---|
| ![Genres](assets/genres.png) | ![Sender eines Genres](assets/stations.png) |

| Einstellungen und Sprachen | Die Pille in der Taskleiste |
|---|---|
| ![Einstellungen](assets/settings.png) | ![Taskleiste](assets/bar.png) |

## Kostenloses Radio unter Windows laden und hören

**Installer für Windows 10 und 11 (x64):** die
[Releases](https://github.com/instak1ll/radio-taskbar/releases)-Seite hat
`Radio-Taskbar-2.0.0-setup.exe` und die `SHA256SUMS.txt`.

Wer nicht installieren will, klont das Repo und startet mit `pnpm start`.

> Der Installer ist mit einem lokalen Entwicklerzertifikat signiert, deshalb kann
> Windows SmartScreen warnen. **Weitere Informationen** und dann **Trotzdem
> ausführen** wählen. Ein vertrauenswürdiges Zertifikat oder der Microsoft Store
> beseitigen die Warnung. Die Schritte für den Store stehen in
> [docs/STORE.md](docs/STORE.md).

### Microsoft Store

Die Fiche ist fertig und wartet auf ein Partner-Center-Konto: Paket, Text,
Screenshots und Logos liegen in `store/`. Die vollständige Anleitung steht in
**[docs/STORE.md](docs/STORE.md)**.

## Tastenkürzel

| Taste | Wirkung |
|---|---|
| `Leertaste` | Play und Pause |
| `←` `→` | vorheriger und nächster Sender |
| `Esc` | verlässt das Genre, dann schließt das Panel |
| Mausrad | Lautstärke, mit dem Zeiger über der Pille |

## Aus dem Quellcode bauen

```bash
pnpm install
pnpm start
```

Es gibt keinen Build-Schritt: die App ist HTML, CSS und JavaScript ohne
Framework.

Der Installer entsteht mit electron-builder:

```bash
pnpm exec electron-builder --win nsis --x64
```

Und das Microsoft-Store-Paket:

```bash
pnpm exec electron-builder --win appx --x64
```

## Tests

```bash
pnpm run verificar   # 254 Prüfungen der Logik, ohne Electron und ohne GPU
pnpm run vivo        # 113 Prüfungen mit der wirklich gestarteten App
```

`verificar` deckt Katalog, Genres, Zustand, Einstellungen, die 12 Sprachen und
die Geometrie ab. `vivo` startet Electron, drückt Play, wechselt den Sender,
bewegt die Lautstärke, startet die App neu, um das Fortsetzen zu prüfen, und gibt
ihr eine vergiftete `radio.json`, um zu sehen, dass die Bereinigung sie putzt.

## Linux (GNOME)

Radio Taskbar läuft auch unter Linux mit GNOME. Das Widget in der oberen Leiste
ist eine GNOME-Shell-Erweiterung; der Motor bleibt in Electron im `--fondo`-Modus
(keine Fenster, lokaler Server auf 127.0.0.1:4875).

```bash
./instalar.sh      # Erweiterung, Symbol und Befehl
radio-taskbar      # öffnet das Panel (oder das Dock-Symbol anklicken)
```

Beim Anmelden startet nichts: die App öffnet sich nur, wenn du `radio-taskbar`
ausführst oder auf das Symbol klickst.

## Roadmap

Die Windows-App ist fertig und die, die benutzt wird. Der Plan ist, sie überall
hin zu bringen, und das Ziel ist **Rust**.

- [x] **Windows** — v2.0.0, Electron, 833 Sender, 12 Sprachen. Hier
  veröffentlicht.
  - [ ] **Microsoft Store** — die App für den Microsoft Store paketieren.
- [ ] **Android-App** — Vordergrunddienst und Steuerung in der Benachrichtigung.
  Es wird keine „Pille in der Leiste" geben, weil Android keine Taskleiste hat.
  Die Musik muss mit ausgeschaltetem Bildschirm weiterlaufen.
- [ ] **iOS-App** — Audio-App mit Steuerung im Kontrollzentrum und Wiedergabe im
  Hintergrund.
- [x] **Linux-App** — GNOME-Shell-Erweiterung in der oberen Leiste, Electron-Motor
  im `--fondo`-Modus, Installer, Dock-Symbol und der Befehl `radio-taskbar`.
  Startet beim Anmelden nichts. Siehe [docs/LINUX.md](docs/LINUX.md).
  - [ ] **KDE-Plasma-Leiste** — derselbe Motor, mit einem Plasma-Applet in der
    KDE-Leiste.
  - [ ] **Pacman / AUR** — das Paket für Arch-Distributionen veröffentlichen.
  - [ ] **Flatpak** — Flatpak-Paket, das auf jeder Distribution läuft.
  - [ ] **Weitere Linux-Stores** — Flathub und die übrigen Linux-Kataloge.
- [ ] **Migration zu Rust** — wenn Android, iOS und Linux stehen, wandert der
  Kern (Katalog, Zustand, Einstellungen, Sprachen, Audio und Verankerung) mit
  Tauri 2 nach Rust. Eine Codebasis für Windows, Linux, Android und iOS.
- [ ] **Komplette Migration zu Rust (das allerletzte)** — die Oberfläche ist
  nicht mehr Web, sondern nativ gezeichnet. Die letzte Phase, wenn alles andere
  fertig ist.

Jede Phase hat ihre ehrliche Grenze: außerhalb von Windows gibt es keine
Taskleiste, und keine Sprache ändert das. Was Rust ändert, sind Gewicht, Speicher
und Startzeit: von rund 150 MB Electron auf die Hälfte oder weniger.

## Technik

- **Electron 45** — Fenster, Tray, IPC und die beiden App-Fenster.
- **HTML, CSS und JavaScript ohne Framework** — Leiste und Panel.
- **Natives C#** (`tools/vigilante/Program.cs`) — Verankerung an
  `Shell_TrayWnd`, Vollbild-Erkennung und Tray. Kompiliert zu
  `build/vigilante.exe`.
- **Node 24** — Hauptprozess und Katalog-Generator.
- **Keine UI-Abhängigkeiten** — kein React, kein Tailwind, null
  Laufzeitbibliotheken.

## Katalog

**833 Sender, 19 Genres.** Sie sind nicht von Hand geschrieben:
`tools/catalogo.mjs` baut sie aus drei öffentlichen Quellen.

1. **SomaFM**: die offizielle Kanalliste (`channels.json`), 51 Kanäle.
2. **Eine kurze handgeschriebene Liste**: FIP, France Musique, Radio Swiss, Radio
   Paradise, KEXP, NTS, Venice Classic, Classic FM, Smooth Chill, Smooth Jazz,
   Jazz Radio, Nightride FM, LOS40, Cadena Dial und Rock FM.
3. **radio-browser.info**: öffentliches Verzeichnis (CC0-Daten), nach Tag
   abgefragt und nach Stimmen sortiert.

Neu bauen:

```bash
node tools/catalogo.mjs
node tools/comprobar-catalogo.mjs
```

Das dauert etwa eine Minute, braucht Internet und schreibt `src/emisoras.mjs`
neu.

## Datenschutz

Radio Taskbar sendet nichts an einen eigenen Server. Keine Konten, keine
Analyse, keine Telemetrie, keine Werbung. Die vollständige Erklärung steht in
[PRIVACY.md](PRIVACY.md).

## Mitmachen

Ideen und Fehler kommen in
[Issues](https://github.com/instak1ll/radio-taskbar/issues). Vor einer PR beide
Testsuiten laufen lassen und sagen, was geändert wurde und wie es geprüft wurde.

## Lizenz

MIT. Siehe [LICENSE](LICENSE).

## Stichwörter

Damit es gefunden wird. Radio Taskbar antwortet auf diese Suchen:

`kostenloses Radio` · `kostenlose Musik` · `Online-Radio` · `Internetradio
kostenlos` · `Radio für PC` · `Radio für Windows` · `Radiosender online
kostenlos` · `Radio ohne Werbung` · `Radio ohne Anmeldung` · `Radio-Player für
Windows` · `Musik zum Arbeiten` · `Hintergrundmusik` · `Chillout Radio` ·
`Jazz Radio` · `Klassik Radio` · `Elektro Radio` · `Rock Radio` · `80er Radio`

Und auf Englisch: `free internet radio` · `free music player` · `taskbar radio`

#radio #musik #kostenlose-musik #kostenloses-radio #internetradio
#online-radio #taskbar #windows #electron #open-source #rust
