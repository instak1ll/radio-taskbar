# Microsoft Store listing — Radio Taskbar

Copy for Partner Center. Everything is in English because the Store base listing
is in English. The Spanish version, for the extra language, is at the bottom.

## Identity

| Field | Value |
|---|---|
| App name | Radio Taskbar — Free radio |
| Category | Music |
| Price | Free |
| Age rating | Everyone |
| Supported languages | English, Spanish, French, German, Italian, Portuguese, Russian, Chinese, Japanese, Korean, Arabic, Hindi |
| Requirements | Windows 10 or 11, x64 |
| Website | https://instak1ll.github.io/radio-taskbar/ |
| Support | https://github.com/instak1ll/radio-taskbar/issues |
| Privacy policy | https://instak1ll.github.io/radio-taskbar/privacy.html |

## Short description (max 270 characters)

Free internet radio in your Windows taskbar: 833 verified stations in 19 genres,
12 languages, no account and no ads. Free music while you work, in a 280 px pill.

## Long description (max 10,000 characters)

Radio Taskbar puts free internet radio in the Windows taskbar. A small 280 px
pill sits next to your icons with play, pause, previous and next station, the
volume slider and the station list. Click it, pick a genre, pick a station, and
the music starts. No account, no ads, no telemetry, no browser tab.

**833 real stations, checked one by one**
Every station is requested before it enters the catalogue. The URL must be
HTTPS, answer 200 and send audio within the first eight seconds. Anything that
answers with HTML, an HLS playlist or an expiring token is left out. The result
is 833 working stations out of 1,171 candidates.

**19 genres, from chillout to classical**
Chillout, Ambient, Lounge, Jazz, Classical, Electronic, House and techno, Rock,
Pop, Hip hop and R&B, Soul and funk, World and latin, Reggae and dub, Folk and
acoustic, Blues, Country and americana, Oldies and classics, Soundtracks, Indie
and alternative. Plus Favourites and All.

**Free music while you work**
SomaFM, FIP, Radio Paradise, KEXP, NTS, Radio Swiss, France Musique, Classic FM,
Jazz Radio, LOS40, Cadena Dial and hundreds more. Music for the background, for
coding, for studying or for the evening.

**A real taskbar widget**
The pill is anchored inside the Windows taskbar with `Shell_TrayWnd` from a small
native C# helper, not with z-order tricks. Drag it to move it. Right-click for
the menu. It hides itself while a game or a video is fullscreen and comes back
when you leave.

**12 languages**
Spanish, English, French, German, Italian, Portuguese, Russian, Simplified
Chinese, Japanese, Korean, Arabic (right to left) and Hindi. It follows the
Windows language and you can change it in Settings.

**Search without accents**
Type `electronica` and it finds `Electrónica`. The search works in the genres and
inside a genre.

**Favourites**
Tap the heart on a station and it waits for you in Favourites.

**Picks up where you left**
Close it with music playing and it starts again with the same station. The
station is saved by its URL, not by its number, so updating the catalogue never
changes what plays.

**Volume with the mouse wheel**
Scroll over the pill to change the volume, 5 points per notch.

**Local and free**
No account, no analytics, no telemetry and no ads. Everything stays on your PC in
`%APPDATA%\Radio Taskbar\radio.json`.

**Dark and light themes**, 280 px wide, and it weighs less than most media
players.

## Keywords (max 7)

radio, free music, online radio, internet radio, music player, radio stations,
windows

## What's new in 2.0.0

First public release. 833 verified stations in 19 genres, a pill anchored to the
taskbar, 12 languages with system detection, favourites, accent-free search,
volume with the mouse wheel, resume on start, dark and light themes, and 254
logic checks plus 113 checks with the app actually running.

## Screenshots

Upload the six files in `store/assets/screenshots` in this order. All six are
1366x768 PNG, which is the minimum Microsoft asks for on desktop. The app is
shown in English because the listing is in English.

1. `01-panel.png` — the panel with the genres, the station playing.
2. `02-emisoras.png` — the stations of a genre, the playing one marked.
3. `03-ajustes.png` — settings: language, follow the station, resume on start.
4. `04-idiomas.png` — the panel in Simplified Chinese, with the 12 language selector.
5. `05-arabe.png` — the panel in Arabic, right to left.
6. `06-barra.png` — the pill alone, on a taskbar.

## Logo and tiles

- `logo-300.png` — store logo (300x300).
- `logo-150.png`, `logo-50.png`, `logo-44.png` — app icons.
- `tile-310x150.png`, `tile-620x300.png` — wide tiles.
- `logo-620.png`, `logo-1080.png` — spare square art.

`tools/imagenes-tienda.py` draws them from the same code that draws the app
icon, so no image can drift away from the real icon.

## Notes

- The Store signs the package with its own certificate. That removes the
  SmartScreen warning the GitHub installer has.
- The package identity Partner Center gives you must replace the test values in
  `electron-builder.yml` before submitting. The steps are in `docs/STORE.md`.
- The app is free and open source. Publishing it on the Store is free.
- Age rating: everyone. The app does not control what the stations air, and the
  privacy policy says so.

---

## Spanish listing

Add these as a second Store language if you want the Spanish ficha.

**Nombre:** Radio Taskbar — Radio gratis

**Descripción corta:** Radio gratis en la barra de tareas de Windows: 833
emisoras verificadas en 19 géneros, 12 idiomas, sin cuenta y sin anuncios.

**Descripción larga:** Radio Taskbar pone la radio gratis en la barra de tareas
de Windows. Una píldora de 280 px junto a tus iconos con play, pausa, emisora
anterior y siguiente, volumen y la lista de emisoras. La abres, eliges género,
eliges emisora y suena. Sin cuenta, sin anuncios y sin telemetría.

**833 emisoras reales, comprobadas una a una.** Cada URL se pide antes de entrar
al catálogo: HTTPS, 200 y audio en los primeros ocho segundos. Lo que devuelve
HTML, una lista HLS o un token que caduca, se queda fuera.

**19 géneros, del chillout a la clásica.** Chillout, ambient, lounge, jazz,
clásica, electrónica, house, rock, pop, hip hop, soul, latina, reggae, folk,
blues, country, oldies, bandas sonoras e indie. Además Favoritos y Todas.

**Música gratis mientras trabajas.** SomaFM, FIP, Radio Paradise, KEXP, NTS,
Radio Swiss, France Musique, Classic FM, Jazz Radio, LOS40, Cadena Dial y
cientos más.

**Una píldora de verdad en la barra.** Anclada con `Shell_TrayWnd` desde un
vigilante nativo en C#, no con trucos de z-order. Se arrastra, se esconde sola
con los juegos y vuelve al salir.

**12 idiomas.** Español, inglés, francés, alemán, italiano, portugués, ruso,
chino, japonés, coreano, árabe y hindi. Sigue el idioma de Windows.

**Buscador sin tildes**, favoritos con un corazón, volumen con la rueda,
reanudar al abrir y temas oscuro y claro.

**Local y gratis.** Sin cuenta, sin analítica y sin anuncios. Todo queda en
`%APPDATA%\Radio Taskbar\radio.json`.

**Palabras clave:** radio, música gratis, radio online, radio internet,
reproductor de música, emisoras, windows
