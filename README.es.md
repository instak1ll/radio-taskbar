# Radio Taskbar — Radio gratis en la barra de tareas de Windows

<p align="center">
  <strong>🇪🇸 Español</strong> ·
  <a href="README.md">🇬🇧 English</a> ·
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

<img src="assets/logo.png" alt="Radio Taskbar: radio gratis en la barra de tareas de Windows" width="132" height="132" />

**Radio gratis y música gratis en la barra de tareas de Windows.**
833 emisoras reales de radio online, 19 géneros y 12 idiomas, en una píldora de
280 px pegada a la barra de tareas. Sin cuenta, sin anuncios, sin telemetría y
sin abrir el navegador.

![Radio Taskbar](https://img.shields.io/badge/Radio%20Taskbar-internet%20radio-7c5cff)
![Estaciones](https://img.shields.io/badge/emisoras-833-22d3ee)
![Géneros](https://img.shields.io/badge/generos-19-3ed598)
![Idiomas](https://img.shields.io/badge/idiomas-12-ffb020)
![Windows](https://img.shields.io/badge/plataforma-Windows%2010%20%7C%2011-0078d4)
![Electron](https://img.shields.io/badge/Electron-45-24c8db)
![License](https://img.shields.io/badge/license-MIT-3a3a3a)

[![Web](https://img.shields.io/badge/web-live-3ed598)](https://instak1ll.github.io/radio-taskbar/)
[![Microsoft Store](https://img.shields.io/badge/Microsoft%20Store-en%20camino-brightgreen)](docs/STORE.md)
[![Issues](https://img.shields.io/badge/issues-abiertas-blue)](https://github.com/instak1ll/radio-taskbar/issues)

</div>

![Radio Taskbar con la lista de emisoras abierta](assets/app.png)

## ¿Qué es Radio Taskbar?

Radio Taskbar es un **reproductor de radio online gratis para Windows** que vive
dentro de la barra de tareas. No es una pestaña del navegador, no es una ventana
que se pierde detrás de todo y no pide registro. Es una píldora pequeña, del
tamaño de un icono, con play, pausa, emisora anterior, siguiente, volumen y una
lista con **833 emisoras** de **radio por internet** ordenadas en **19 géneros**.

Piensa en la radio de tu coche, pero en la barra de tareas del ordenador:
**música gratis mientras trabajas**, sin anuncios de la app, sin cuenta y sin
suscripción. La música la pone cada emisora, la app solo la reproduce.

Si has llegado buscando **radio gratis para PC**, **música gratis para trabajar**,
**radio online sin registrarse** o un **reproductor de radio ligero para
Windows**, esto es exactamente eso.

## Por qué otra app de radio

Porque las de siempre tienen algo que molesta:

| Lo habitual | Radio Taskbar |
|---|---|
| Una pestaña más del navegador, con la radio mezclada entre 40 pestañas | Una píldora de 280 px en la barra de tareas, siempre a la vista |
| Registro, cuenta, anuncios o suscripción | Nada. Abres y suena |
| Catálogos de tres géneros con cuatro emisoras muertas | 833 emisoras comprobadas una a una antes de entrar al catálogo |
| Solo en inglés | 12 idiomas, siguiendo el idioma de Windows |
| Se te come la pantalla cuando juegas | Se esconde sola si un juego o un vídeo ocupa la pantalla completa |
| 300 MB de RAM para reproducir un MP3 | Ligera, hecha con Electron y una barra nativa de C# para el anclaje |

## Características

- **833 emisoras de radio online**, cada una comprobada antes de entrar al
  catálogo. Se pide la URL, tiene que ser HTTPS, contestar 200 y devolver audio
  en los primeros 8 segundos. Lo que devuelve HTML, la lista HLS o un token que
  caduca, se queda fuera.
- **19 géneros**: Chillout, Ambient, Lounge, Jazz, Clásica, Electrónica, House y
  techno, Rock, Pop, Hip hop y R&B, Soul y funk, World y latina, Reggae y dub,
  Folk y acústica, Blues, Country y americana, Oldies y clásicos, Bandas sonoras,
  Indie y alternativa. Más **Favoritos** y **Todas**.
- **Barra de tareas de verdad**. La píldora se ancla a la barra con
  `Shell_TrayWnd` desde un vigilante nativo en C#, no con trucos de z-order.
- **Se esconde sola** cuando un juego o un vídeo ocupa la pantalla completa, y
  vuelve al salir.
- **12 idiomas** con detección del idioma de Windows: español, English, Français,
  Deutsch, Italiano, Português, Русский, 中文, 日本語, 한국어, العربية y हिन्दी.
  El árabe se escribe de derecha a izquierda y el panel se espeja solo.
- **Buscador sin tildes**: `electronica` encuentra `Electrónica`.
- **Favoritos** con un corazón, para tener tus emisoras a mano.
- **Continuidad**: si cierras con música, al abrir sigue sonando la misma
  emisora. La emisora se guarda por su URL, no por su número, así que actualizar
  el catálogo no te cambia lo que suena.
- **Volumen con la rueda del ratón** encima de la píldora, sin abrir nada.
- **Dos temas**: oscuro y claro.
- **Local y gratis**: sin cuenta, sin anuncios, sin analítica y sin telemetría.
  Todo se guarda en tu equipo, en `%APPDATA%\Radio Taskbar\radio.json`.

## Capturas

| La lista, por géneros | Dentro de un género |
|---|---|
| ![Géneros](assets/genres.png) | ![Emisoras de un género](assets/stations.png) |

| Ajustes e idiomas | La píldora en la barra |
|---|---|
| ![Ajustes](assets/settings.png) | ![Barra](assets/bar.png) |

## Descargar y usar radio gratis en Windows

**Instalador para Windows 10 y 11 (x64):** en
[Releases](https://github.com/instak1ll/radio-taskbar/releases) está el instalador
`Radio-Taskbar-2.0.0-setup.exe` y su `SHA256SUMS.txt`.

Si prefieres no instalar, también vale clonar y arrancar con `pnpm start`.

> El instalador va firmado con un certificado de desarrollo local, así que
> Windows SmartScreen puede avisar. Elige **Más información** y después
> **Ejecutar de todas formas**. Un certificado de confianza o la Microsoft Store
> quitan ese aviso. Los pasos para publicarla en la Store están en
> [docs/STORE.md](docs/STORE.md).

### Microsoft Store

La ficha está preparada y esperando la cuenta de Partner Center: el paquete, el
texto de la ficha, las capturas y los logos viven en `store/`. El tutorial
completo, paso a paso, está en **[docs/STORE.md](docs/STORE.md)**.

## Atajos

| Tecla | Qué hace |
|---|---|
| `Espacio` | play y pausa |
| `←` `→` | emisora anterior y siguiente |
| `Esc` | sale del género, después cierra el panel |
| Rueda del ratón | volumen, con el cursor encima de la píldora |

## Compilar desde el código

```bash
pnpm install
pnpm start
```

No hay paso de compilación: la app es HTML, CSS y JavaScript sin framework.

El instalador se hace con electron-builder:

```bash
pnpm exec electron-builder --win nsis --x64
```

Y el paquete de la Microsoft Store:

```bash
pnpm exec electron-builder --win appx --x64
```

## Pruebas

```bash
pnpm run verificar   # 254 comprobaciones de la lógica, sin Electron y sin GPU
pnpm run vivo        # 113 comprobaciones con la app arrancada de verdad
```

`verificar` cubre el catálogo, los géneros, el estado, los ajustes, los 12
idiomas y la geometría. `vivo` arranca Electron, da al play, cambia de emisora,
mueve el volumen, reinicia la app para comprobar que sigue donde estaba y mete un
`radio.json` envenenado para ver que el saneado lo limpia.

## Linux (GNOME)

Radio Taskbar también funciona en Linux con GNOME. El widget de la barra
superior es una extensión de GNOME Shell; el motor sigue en Electron en modo
`--fondo` (sin ventanas, servidor local en 127.0.0.1:4875).

```bash
./instalar.sh      # extensión, icono y comando
radio-taskbar      # abre el panel (o pulsa el icono del dock)
```

No arranca nada al iniciar sesión: la app se abre solo al ejecutar
`radio-taskbar` o al pulsar el icono.

## Hoja de ruta

La app de Windows ya está hecha y es la que se usa. El plan es llevarla a todas
partes, y el destino final es **Rust**.

- [x] **Windows** — v2.0.0, Electron, 833 emisoras, 12 idiomas. Publicada aquí.
  - [ ] **Microsoft Store** — empaquetar la app para la Microsoft Store.
- [ ] **App Android** — app con servicio en primer plano y controles en la
  notificación. No habrá "píldora en la barra" porque Android no tiene barra de
  tareas. La música tiene que seguir con la pantalla apagada.
- [ ] **App iOS** — app de audio con controles en el centro de control y
  reproducción en segundo plano.
- [x] **App Linux** — extensión de GNOME Shell en la barra superior, motor
  Electron en modo `--fondo`, instalador, icono en el dock y el comando
  `radio-taskbar`. No arranca nada al iniciar sesión. Ver
  [docs/LINUX.md](docs/LINUX.md).
  - [ ] **Panel de KDE Plasma** — el mismo motor, con un applet de Plasma en el
    panel de KDE.
  - [ ] **Pacman / AUR** — publicar el paquete para distribuciones Arch.
  - [ ] **Flatpak** — paquete Flatpak que funcione en cualquier distribución.
  - [ ] **Otras tiendas de Linux** — Flathub y el resto de catálogos de Linux.
- [ ] **Migración a Rust** — cuando Android, iOS y Linux estén de una pieza, el
  núcleo (catálogo, estado, ajustes, idiomas, audio y anclaje) pasa a Rust con
  Tauri 2. Una sola base de código para Windows, Linux, Android e iOS.
- [ ] **Migración total a Rust (final final)** — la interfaz deja de ser web y
  pasa a dibujado nativo. Es la última fase, cuando el resto esté terminado.

Cada fase tiene su límite honesto: fuera de Windows no hay barra de tareas, y
eso no lo arregla ningún lenguaje. Lo que arregla Rust es el peso, la memoria y
el arranque: de los ~150 MB de Electron a la mitad o menos.

## Tecnología

- **Electron 45** — ventanas, bandeja, IPC y las dos ventanas de la app.
- **HTML, CSS y JavaScript sin framework** — la barra y el panel.
- **C# nativo** (`tools/vigilante/Program.cs`) — anclaje a `Shell_TrayWnd`,
  detección de pantalla completa y bandeja. Compilado a `build/vigilante.exe`.
- **Node 24** — proceso principal y el generador del catálogo.
- **Sin dependencias de interfaz** — nada de React, nada de Tailwind, cero
  librerías en tiempo de ejecución.

## Catálogo

**833 emisoras, 19 géneros.** No están escritas a mano: las genera
`tools/catalogo.mjs` desde tres fuentes públicas.

1. **SomaFM**: su lista oficial de canales (`channels.json`), 51 canales.
2. **Una lista corta escrita a mano**: FIP entera, France Musique, Radio Swiss,
   Radio Paradise, KEXP, NTS, Venice Classic, Classic FM, Smooth Chill, Smooth
   Jazz, Jazz Radio, Nightride FM, LOS40, Cadena Dial y Rock FM.
3. **radio-browser.info**: directorio público (datos CC0) consultado por
   etiqueta y ordenado por votos.

Para regenerarlo:

```bash
node tools/catalogo.mjs
node tools/comprobar-catalogo.mjs
```

Tarda alrededor de un minuto, necesita internet y reescribe `src/emisoras.mjs`.

## Privacidad

Radio Taskbar no manda nada a ningún servidor propio. No hay cuentas, ni
analítica, ni telemetría, ni anuncios. Lee la política completa en
[PRIVACY.md](PRIVACY.md).

## Contribuir

Las ideas y los fallos se cuentan en
[Issues](https://github.com/instak1ll/radio-taskbar/issues). Antes de abrir una
PR, pasa las dos pruebas y di qué has cambiado y cómo lo has comprobado.

## Licencia

MIT. Ver [LICENSE](LICENSE).

## Palabras clave

Para que quien busca lo encuentre, que es de lo que se trata. Radio Taskbar
responde a estas búsquedas:

`radio gratis` · `música gratis` · `radio online` · `escuchar radio por internet`
· `radio para PC` · `radio para Windows` · `emisoras online gratis` · `radio sin
anuncios` · `radio sin registrarse` · `reproductor de radio para Windows` ·
`música gratis para trabajar` · `radio de fondo` · `radio chillout` · `radio
jazz` · `radio clásica` · `radio electrónica` · `radio rock` · `radio de los 80`

Y en inglés: `free internet radio` · `free music player` · `radio player for
Windows` · `taskbar radio` · `taskbar widget` · `listen to radio online free` ·
`streaming radio app` · `open source radio player`

#radio #musica #musica-gratis #radio-gratis #radio-online #internet-radio
#radio-player #free-radio #free-music #music-player #streaming-audio #taskbar
#taskbar-widget #windows #electron #desktop-app #i18n #chillout #ambient #jazz
#open-source #rust

---

## Otros idiomas

**Radio Taskbar es un reproductor de radio gratis para la barra de tareas de
Windows.** 833 emisoras verificadas en 19 géneros, 12 idiomas, una píldora de
280 px anclada dentro de la barra de tareas, sin cuenta, sin anuncios y sin
telemetría. Se esconde cuando un juego o un vídeo está a pantalla completa. Hecha
con Electron, HTML, CSS y JavaScript sin framework y un pequeño vigilante nativo
en C#. Licencia MIT.

El mismo README en los otros idiomas de la app:

| Idioma | Archivo |
|---|---|
| 🇬🇧 English | [README.md](README.md) |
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
