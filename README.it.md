# Radio Taskbar — Radio gratis nella barra delle applicazioni di Windows

<p align="center">
  <a href="README.es.md">🇪🇸 Español</a> ·
  <a href="README.md">🇬🇧 English</a> ·
  <a href="README.fr.md">🇫🇷 Français</a> ·
  <a href="README.de.md">🇩🇪 Deutsch</a> ·
  <strong>🇮🇹 Italiano</strong> ·
  <a href="README.pt.md">🇵🇹 Português</a> ·
  <a href="README.ru.md">🇷🇺 Русский</a> ·
  <a href="README.zh.md">🇨🇳 中文</a> ·
  <a href="README.ja.md">🇯🇵 日本語</a> ·
  <a href="README.ko.md">🇰🇷 한국어</a> ·
  <a href="README.ar.md">🇸🇦 العربية</a> ·
  <a href="README.hi.md">🇮🇳 हिन्दी</a>
</p>

<div align="center">

<img src="assets/logo.png" alt="Radio Taskbar: radio gratis su Internet nella barra delle applicazioni di Windows" width="132" height="132" />

**Radio gratis e musica gratis nella barra delle applicazioni di Windows.**
833 stazioni reali, 19 generi e 12 lingue in una pillola da 280 px ancorata alla
barra delle applicazioni. Senza account, senza pubblicità, senza telemetria e
senza aprire il browser.

![Radio Taskbar](https://img.shields.io/badge/Radio%20Taskbar-radio%20internet-7c5cff)
![Stazioni](https://img.shields.io/badge/stazioni-833-22d3ee)
![Generi](https://img.shields.io/badge/generi-19-3ed598)
![Lingue](https://img.shields.io/badge/lingue-12-ffb020)
![Windows](https://img.shields.io/badge/piattaforma-Windows%2010%20%7C%2011-0078d4)
![Electron](https://img.shields.io/badge/Electron-45-24c8db)
![License](https://img.shields.io/badge/license-MIT-3a3a3a)

[![Web](https://img.shields.io/badge/sito-online-3ed598)](https://instak1ll.github.io/radio-taskbar/)
[![Microsoft Store](https://img.shields.io/badge/Microsoft%20Store-in%20arrivo-brightgreen)](docs/STORE.md)
[![Issues](https://img.shields.io/badge/issues-aperte-blue)](https://github.com/instak1ll/radio-taskbar/issues)

</div>

![Radio Taskbar con la lista delle stazioni aperta](assets/app.png)

## Che cos'è Radio Taskbar

Radio Taskbar è un **lettore di radio gratis per Windows** che vive dentro la
barra delle applicazioni. Non è l'ennesima scheda del browser e non è una
finestra che si perde dietro a tutto. È una pillola piccola come un'icona con
play, pausa, stazione precedente, successiva, volume e una lista di **833
stazioni** di **radio su Internet** ordinate in **19 generi**.

Pensa alla radio dell'auto, ma nella barra delle applicazioni del computer:
**musica gratis mentre lavori**, senza pubblicità, senza account e senza
abbonamento. La musica la mette ogni stazione, l'app la riproduce soltanto.

Se cercavi **radio gratis per PC**, **musica gratis per lavorare**, **radio
online senza registrarti** o un **lettore di radio leggero per Windows**, è
esattamente questo.

## Perché un'altra app di radio

Perché quelle di sempre danno fastidio:

| Il solito | Radio Taskbar |
|---|---|
| Un'altra scheda del browser, la radio tra 40 schede | Una pillola da 280 px nella barra, sempre in vista |
| Registrazione, account, pubblicità o abbonamento | Niente. Apri e suona |
| Cataloghi con tre generi e quattro stazioni morte | 833 stazioni, ognuna controllata prima di entrare |
| Solo in inglese | 12 lingue, seguendo la lingua di Windows |
| Ti mangia lo schermo quando giochi | Si nasconde da sola se un gioco o un video è a schermo intero |
| 300 MB di RAM per un MP3 | Leggera, fatta con Electron e una piccola sentinella nativa in C# |

## Funzioni

- **833 stazioni radio su Internet**, ognuna controllata prima di entrare nel
  catalogo. L'URL deve essere HTTPS, rispondere 200 e mandare audio entro otto
  secondi. Quello che risponde con HTML, una lista HLS o un token che scade resta
  fuori.
- **19 generi**: Chillout, Ambient, Lounge, Jazz, Classica, Elettronica, House e
  techno, Rock, Pop, Hip hop e R&B, Soul e funk, World e latina, Reggae e dub,
  Folk e acustica, Blues, Country e americana, Oldies e classici, Colonne sonore,
  Indie e alternativa. Più **Preferiti** e **Tutte**.
- **Un vero widget della barra delle applicazioni.** La pillola è ancorata alla
  barra con `Shell_TrayWnd` da una sentinella nativa in C#, non con trucchi di
  z-order.
- **Si nasconde da sola** quando un gioco o un video è a schermo intero, e torna
  quando esci.
- **12 lingue** con rilevamento di Windows: spagnolo, inglese, francese, tedesco,
  italiano, portoghese, russo, cinese semplificato, giapponese, coreano, arabo e
  hindi. L'arabo si scrive da destra a sinistra e il pannello si specchia.
- **Ricerca senza accenti**: `electronica` trova `Electrónica`.
- **Preferiti** con un cuore, per avere le tue stazioni a portata di clic.
- **Riprende da dove eri**: se chiudi con la musica accesa, all'apertura suona la
  stessa stazione. La stazione si salva per URL, non per numero, così aggiornare
  il catalogo non cambia mai quello che suona.
- **Volume con la rotella del mouse** sopra la pillola, senza aprire nulla.
- **Tema scuro e chiaro.**
- **Locale e gratis**: senza account, senza pubblicità, senza analisi e senza
  telemetria. Tutto resta sul tuo PC in
  `%APPDATA%\Radio Taskbar\radio.json`.

## Schermate

| La lista, per generi | Dentro un genere |
|---|---|
| ![Generi](assets/genres.png) | ![Stazioni di un genere](assets/stations.png) |

| Impostazioni e lingue | La pillola nella barra |
|---|---|
| ![Impostazioni](assets/settings.png) | ![Barra delle applicazioni](assets/bar.png) |

## Scaricare e ascoltare radio gratis su Windows

**Installer per Windows 10 e 11 (x64):** la pagina
[Releases](https://github.com/instak1ll/radio-taskbar/releases) ha
`Radio-Taskbar-2.0.0-setup.exe` e il suo `SHA256SUMS.txt`.

Se preferisci non installare, clona il repo e avvia con `pnpm start`.

> L'installer è firmato con un certificato di sviluppo locale, quindi Windows
> SmartScreen può avvisare. Scegli **Ulteriori informazioni** e poi **Esegui
> comunque**. Un certificato fidato o il Microsoft Store tolgono quell'avviso. I
> passi per lo Store sono in [docs/STORE.md](docs/STORE.md).

### Microsoft Store

La scheda è pronta e aspetta un account Partner Center: il pacchetto, il testo
della scheda, le schermate e i loghi stanno in `store/`. Il tutorial completo,
passo per passo, è in **[docs/STORE.md](docs/STORE.md)**.

## Scorciatoie

| Tasto | Cosa fa |
|---|---|
| `Spazio` | play e pausa |
| `←` `→` | stazione precedente e successiva |
| `Esc` | esce dal genere, poi chiude il pannello |
| Rotella | volume, con il cursore sopra la pillola |

## Compilare dal codice

```bash
pnpm install
pnpm start
```

Non c'è nessuna fase di compilazione: l'app è HTML, CSS e JavaScript senza
framework.

L'installer si fa con electron-builder:

```bash
pnpm exec electron-builder --win nsis --x64
```

E il pacchetto per il Microsoft Store:

```bash
pnpm exec electron-builder --win appx --x64
```

## Test

```bash
pnpm run verificar   # 254 controlli della logica, senza Electron e senza GPU
pnpm run vivo        # 113 controlli con l'app avviata davvero
```

`verificar` copre il catalogo, i generi, lo stato, le impostazioni, le 12 lingue
e la geometria. `vivo` avvia Electron, preme play, cambia stazione, muove il
volume, riavvia l'app per controllare che riprenda e le dà un `radio.json`
avvelenato per vedere che la pulizia lo sistemi.

## Linux (GNOME)

Radio Taskbar funziona anche su Linux con GNOME. Il widget della barra superiore
è un'estensione di GNOME Shell; il motore resta in Electron in modalità `--fondo`
(senza finestre, server locale su 127.0.0.1:4875).

```bash
./instalar.sh      # estensione, icona e comando
radio-taskbar      # apre il pannello (o clicca l'icona nel dock)
```

All'accesso non parte niente: l'app si apre solo quando lanci `radio-taskbar` o
clicchi l'icona.

## Roadmap

L'app per Windows è fatta ed è quella che si usa. Il piano è portarla ovunque, e
la destinazione finale è **Rust**.

- [x] **Windows** — v2.0.0, Electron, 833 stazioni, 12 lingue. Pubblicata qui.
  - [ ] **Microsoft Store** — impacchettare l'app per il Microsoft Store.
- [ ] **App Android** — servizio in primo piano e comandi nella notifica. Non ci
  sarà una «pillola nella barra» perché Android non ha una barra delle
  applicazioni. La musica deve continuare con lo schermo spento.
- [ ] **App iOS** — app audio con comandi nel centro di controllo e riproduzione
  in background.
- [x] **App Linux** — estensione GNOME Shell nella barra superiore, motore
  Electron in modalità `--fondo`, installer, icona nel dock e comando
  `radio-taskbar`. Non parte niente all'accesso. Vedi
  [docs/LINUX.md](docs/LINUX.md).
  - [ ] **Pannello KDE Plasma** — lo stesso motore, con un applet Plasma nel
    pannello KDE.
  - [ ] **Pacman / AUR** — pubblicare il pacchetto per le distribuzioni Arch.
  - [ ] **Flatpak** — pacchetto Flatpak che funziona su qualsiasi distribuzione.
  - [ ] **Altri store Linux** — Flathub e gli altri cataloghi Linux.
- [ ] **Migrazione a Rust** — quando Android, iOS e Linux stanno in piedi, il
  nucleo (catalogo, stato, impostazioni, lingue, audio e ancoraggio) passa a Rust
  con Tauri 2. Una sola base di codice per Windows, Linux, Android e iOS.
- [ ] **Migrazione totale a Rust (la fine finale)** — l'interfaccia smette di
  essere web e passa al disegno nativo. L'ultima fase, quando tutto il resto è
  chiuso.

Ogni fase ha il suo limite onesto: fuori da Windows non c'è una barra delle
applicazioni, e nessun linguaggio lo aggiusta. Quello che Rust aggiusta è il
peso, la memoria e l'avvio: dai ~150 MB di Electron alla metà o meno.

## Tecnologia

- **Electron 45** — finestre, tray, IPC e le due finestre dell'app.
- **HTML, CSS e JavaScript senza framework** — la barra e il pannello.
- **C# nativo** (`tools/vigilante/Program.cs`) — ancoraggio a `Shell_TrayWnd`,
  rilevamento dello schermo intero e tray. Compilato in `build/vigilante.exe`.
- **Node 24** — processo principale e generatore del catalogo.
- **Nessuna dipendenza di interfaccia** — niente React, niente Tailwind, zero
  librerie a runtime.

## Catalogo

**833 stazioni, 19 generi.** Non sono scritte a mano: `tools/catalogo.mjs` le
costruisce da tre fonti pubbliche.

1. **SomaFM**: la sua lista ufficiale di canali (`channels.json`), 51 canali.
2. **Una lista corta scritta a mano**: FIP, France Musique, Radio Swiss, Radio
   Paradise, KEXP, NTS, Venice Classic, Classic FM, Smooth Chill, Smooth Jazz,
   Jazz Radio, Nightride FM, LOS40, Cadena Dial e Rock FM.
3. **radio-browser.info**: directory pubblica (dati CC0) interrogata per
   etichetta e ordinata per voti.

Per rigenerarlo:

```bash
node tools/catalogo.mjs
node tools/comprobar-catalogo.mjs
```

Ci mette circa un minuto, serve Internet e riscrive `src/emisoras.mjs`.

## Privacy

Radio Taskbar non manda niente a nessun server suo. Nessun account, nessuna
analisi, nessuna telemetria, nessuna pubblicità. La politica completa è in
[PRIVACY.md](PRIVACY.md).

## Contribuire

Le idee e i bug si raccontano in
[Issues](https://github.com/instak1ll/radio-taskbar/issues). Prima di aprire una
PR, passa le due suite di test e di' cosa hai cambiato e come lo hai
controllato.

## Licenza

MIT. Vedi [LICENSE](LICENSE).

## Parole chiave

Perché chi cerca lo trovi. Radio Taskbar risponde a queste ricerche:

`radio gratis` · `musica gratis` · `radio online` · `ascoltare la radio online` ·
`radio gratis per PC` · `radio per Windows` · `stazioni radio online gratis` ·
`radio senza pubblicità` · `radio senza registrazione` · `lettore di radio per
Windows` · `musica gratis per lavorare` · `radio di sottofondo` · `radio
chillout` · `radio jazz` · `radio classica` · `radio elettronica` · `radio rock` ·
`radio anni 80`

E in inglese: `free internet radio` · `free music player` · `taskbar radio`

#radio #musica #musica-gratis #radio-gratis #radio-online #internet-radio
#lettore-radio #taskbar #windows #electron #open-source #rust
