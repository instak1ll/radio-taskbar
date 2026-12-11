# Radio Taskbar en Linux/GNOME

Fase 1: el motor de audio sigue siendo Electron; la interfaz vive en la barra
superior de GNOME Shell mediante una extensión. En Windows no cambia nada: el
modo Linux se activa con `--fondo` o cuando `process.platform === 'linux'`.

## Piezas

| Pieza | Archivo | Qué hace |
| --- | --- | --- |
| Motor | `src/main.mjs`, `src/fondo.html`, `src/fondo.js` | Ventana oculta con el `<audio>`, estado, favoritos, ajustes e idiomas. Sin ventanas visibles. |
| Servidor | `src/servidor.mjs` | HTTP en `127.0.0.1:4875`, solo para la sesión del usuario. |
| Extensión GNOME | `gnome-extension/radio-taskbar@artem/` | Píldora de 24 px y panel desplegable. No reproduce audio. |
| Instalador | `instalar.sh` | Dependencias, binario de Electron, extensión y autostart. |
| Fase 2 KDE | `kde/` | Contrato de la API y esqueleto del applet. |

La extensión copia la interfaz de la app, no la rediseña:

- `src/barra.html` → píldora de 24 px: play, latido, nombre de cuatro letras,
  anterior, siguiente, volumen y menú.
- `src/panel.html` → panel de 475×640: cabecera, «Ahora suena», volumen,
  navegación, rejilla de dos columnas, tarjetas, favoritos, ajustes y scroll
  interno.

## API

```
GET  /api/salud
GET  /api/estado      estado + textos + nombres de género
GET  /api/catalogo    833 emisoras + 19 géneros, etiquetas y descripciones ya traducidas
POST /api/accion      { "accion": "play" | "pausa" | "alternar" | "siguiente" |
                        "anterior" | "elegir" | "volumen" | "favorito" |
                        "idioma" | "ajustes", ... }
```

Acciones usadas por la extensión:

```json
{"accion":"elegir","indice":272}
{"accion":"volumen","valor":35}
{"accion":"favorito","indice":272}
{"accion":"idioma","idioma":"en"}
{"accion":"ajustes","clave":"reanudar","valor":false}
```

## Instalación

```bash
cd proyecto
./instalar.sh
```

El instalador:

1. comprueba que la sesión sea GNOME;
2. usa pnpm y Node (nunca npm/npx);
3. descarga el binario de Electron si falta;
4. copia la extensión a `~/.local/share/gnome-shell/extensions/radio-taskbar@artem`;
5. crea `~/.config/autostart/radio-taskbar-backend.desktop`;
6. intenta activar la extensión.

En Wayland no se puede recargar una extensión recién instalada en caliente. Hay
que **cerrar sesión y volver a entrar**. Después:

```bash
gnome-extensions info radio-taskbar@artem
curl -s http://127.0.0.1:4875/api/salud
```

La extensión también queda en `org.gnome.shell enabled-extensions` para que el
shell la cargue al iniciar.

## Uso

- La píldora se arrastra con el ratón por el fondo o por el nombre. En GNOME un
  elemento del panel no puede cambiar de sitio en el layout; se desplaza el
  actor con `translation_x`. Es un arrastre visual, no reordena los iconos del
  panel.
- El nombre muestra cuatro letras enteras y el resto pasa como cinta.
- El botón de menú (☰) abre el panel. Un clic en el fondo también lo abre.
- Play/pausa, anterior y siguiente están en la píldora. El panel no lleva botón
  de play, igual que `panel.html`.
- El volumen se puede cambiar desde la píldora y desde el panel.
- El buscador se enfoca al hacer clic, no al abrir el panel (igual que la app).
- Ajustes: idioma (12 idiomas), «La lista sigue a la emisora» y «Reanudar al
  abrir».

## Diferencias inevitables de St/GNOME

- **Gradientes**: St solo tiene gradientes lineales de dos paradas y radiales de
  una. Los dos brillos radiales del panel y el degradado de tres colores del
  logo se dibujan con Cairo (`St.DrawingArea`) con los mismos colores y paradas
  de `panel.html`.
- **Animaciones**: el ecualizador se mueve con transiciones de Clutter; la cinta
  del nombre con `translation_x`. No hay `@keyframes` CSS.
- **Pseudo-elementos**: los puntos de «suena»/«activa» son actores pequeños,
  no `::before`/`::after`.
- **Texto a dos líneas**: St no tiene `-webkit-line-clamp`; se fija el alto de
  dos líneas y se recorta la allocation.
- **Fuente**: `Segoe UI` no existe en Linux. Se usa la fuente del shell
  (Cantarell/Ubuntu) con los mismos tamaños y pesos.
- **Arrastre**: no se puede mover libremente un elemento dentro del layout del
  panel de GNOME; se desplaza visualmente. Para que el icono cambie de orden
  haría falta un actor flotante fuera del panel, que taparía la barra.
- **RTL**: se cambia la dirección de texto para árabe, pero no se espeja toda la
  rejilla.
- **Popups**: el panel se ancla al botón y se limita al área de trabajo. Con
  475 px en una pantalla de 1024 queda a 8 px del borde derecho.

## Pruebas sin cerrar sesión

Se puede levantar un GNOME Shell anidado (Mutter devkit) y cargar la extensión
allí:

```bash
gnome-shell --devkit --wayland-display=radio-nested --no-x11
```

Con `RADIO_TEST=1` la extensión exporta en DBus
`org.gnome.Shell.Extensions.RadioTaskbar`:

```
OpenMenu, CloseMenu, ToggleMenu, GetState, Escribir, AbrirGenero,
AbrirAjustes, Volver, Alternar, Capture
```

`Capture` usa `Shell.Screenshot` y solo existe con `RADIO_TEST=1`.

Capturas de la fase 1:

- `docs/linux-panel.png` — panel abierto, vista de géneros.
- `docs/linux-genero.png` — panel abierto, vista de emisoras de un género.
- `docs/linux-barra.png` — píldora de 24 px.

## Arranque y parada

El motor arranca con la sesión desde
`~/.config/autostart/radio-taskbar-backend.desktop`. Para probarlo a mano:

```bash
cd proyecto
./node_modules/electron/dist/electron --no-sandbox . --fondo
```

Para que no suene al abrir, desactiva «Reanudar al abrir» en Ajustes. La pausa
desde la píldora apaga el audio y no se deshace sola.

## Audio en una VM: presupuesto de animación

En una VM sin GPU (VirtualBox, llvmpipe) el compositor compite con el motor de
audio. La extensión tiene que animar poco:

- El ecualizador del panel solo se anima con el panel abierto.
- Con el panel cerrado solo se mueven las 3 barras de la píldora, a ~10 fps.
- La cinta del nombre va a 20 fps (tick de 50 ms).

Con el timer anterior (16 ms y 8 barras, incluidas las 5 del panel cerrado)
`gnome-shell` subía al ~190 % de CPU y Chromium rebufferizaba cada ~20 s: se
oían microcortes aunque el stream llegase perfecto. Si se toca `_animarEco` o
`_animarMarquesina`, medir antes de darlo por bueno:

```bash
top -b -n1 -o %CPU | head -8
```

y comprobar que el `<audio>` no dispara eventos `waiting`/`stalled` (con CDP:
`RADIO_CDP=9222` + `Runtime.evaluate` sobre `document.getElementById('audio')`).

En GNOME Wayland el código de una extensión no se recarga con
`gnome-extensions disable/enable` (el módulo queda cacheado). Para aplicar
cambios hay que cerrar sesión y volver a entrar.

## Fase 2: KDE

`kde/README.md` describe el mismo contrato HTTP. El applet de Plasma solo tiene
que leer `/api/estado` y `/api/catalogo` y mandar acciones a `/api/accion`.
