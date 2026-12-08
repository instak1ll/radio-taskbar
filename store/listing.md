# Ficha de Microsoft Store — Radio Taskbar

Texto listo para copiar y pegar en Partner Center. La ficha base va en inglés
porque el listado de la Store es internacional, y debajo está la versión en
español para añadirla como idioma adicional.

## Identidad

| Campo | Valor |
|---|---|
| Nombre de la app | Radio Taskbar — Radio gratis |
| Categoría | Música |
| Precio | Gratis |
| Clasificación de edad | Todos los públicos (Everyone) |
| Idiomas soportados | Español, English, Français, Deutsch, Italiano, Português, Русский, 中文, 日本語, 한국어, العربية, हिन्दी |
| Requisitos | Windows 10 o 11, x64 |
| Web | https://instak1ll.github.io/radio-taskbar/ |
| Soporte | https://github.com/instak1ll/radio-taskbar/issues |
| Privacidad | https://instak1ll.github.io/radio-taskbar/privacy.html |

## Descripción corta (máximo 270 caracteres)

Radio gratis en la barra de tareas de Windows: 833 emisoras de música en 19
géneros, 12 idiomas, sin cuenta y sin anuncios. Internet radio, free music and a
taskbar pill.

## Descripción larga (máximo 10.000 caracteres)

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

## Palabras clave (máximo 7)

radio, música gratis, radio online, internet radio, reproductor de música,
emisoras, windows

## Novedades de la 2.0.0

Primera versión pública. 833 emisoras comprobadas en 19 géneros, píldora anclada
a la barra de tareas, 12 idiomas con detección del sistema, favoritos, buscador
sin tildes, volumen con la rueda, reanudar al abrir, temas oscuro y claro, y
190 comprobaciones de lógica más 82 con la app arrancada de verdad.

## Capturas

Sube los seis archivos de `store/assets/screenshots` en este orden. Los seis son
PNG de 1366x768, que es el mínimo que pide la Store para escritorio.

1. `01-panel.png` — el panel con los géneros, en español.
2. `02-ingles.png` — el mismo panel en inglés.
3. `03-emisoras.png` — las emisoras de un género, con la que suena marcada.
4. `04-idiomas.png` — el panel en chino, con el selector de 12 idiomas.
5. `05-ajustes.png` — ajustes: idioma, seguir a la emisora y reanudar.
6. `06-barra.png` — la píldora sola, sobre una barra de tareas.

## Logo y mosaicos

- `logo-300.png` — logo de la ficha (300x300).
- `logo-150.png`, `logo-50.png`, `logo-44.png` — iconos de la app.
- `tile-310x150.png`, `tile-620x300.png` — mosaicos anchos.
- `logo-620.png`, `logo-1080.png` — arte cuadrado de reserva.

Los genera `tools/imagenes-tienda.py` desde el mismo código que dibuja el icono
de la app, así que no hay ninguna imagen que se separe del icono real.

## Notas

- La Store firma el paquete con su propio certificado: eso quita el aviso de
  SmartScreen que tiene el instalador de GitHub.
- La identidad del paquete que da Partner Center tiene que sustituir a los
  valores de prueba de `electron-builder.yml` antes de enviar. Los pasos están en
  `docs/STORE.md`.
- La app es gratis y open source. Publicarla en la Store es gratis.
- Clasificación de edad: todos los públicos. La app no controla lo que emiten las
  emisoras, y eso se dice en la política de privacidad.
