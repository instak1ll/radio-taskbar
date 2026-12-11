# Fase 2 · applet de KDE Plasma

No se instala Plasma en esta fase. Este documento deja el contrato cerrado para
que el applet QML hable con el mismo motor que ya usa la extensión de GNOME.

## Qué hay que hacer

1. Arrancar el motor igual que en GNOME:
   `node_modules/electron/dist/electron --no-sandbox /ruta/a/proyecto --fondo`
2. Crear un applet de Plasma (Plasma 6, QML) que pinte una píldora en el panel y
   abra un menú hacia abajo.
3. El applet NO reproduce audio ni guarda estado: lee `/api/estado`, pide el
   catálogo una vez y manda acciones a `/api/accion`.

## Contrato HTTP

Base: `http://127.0.0.1:4875` (solo loopback, sin autenticación).

### `GET /api/salud`

```json
{ "ok": true, "servicio": "radio-taskbar", "plataforma": "linux", "puerto": 4875 }
```

### `GET /api/estado`

Estado ligero, pensado para consultarlo cada segundo:

```json
{
  "estacion": 12,
  "volumen": 70,
  "sonando": true,
  "nombre": "FIP",
  "corto": "FIP",
  "genero": "jazz",
  "generoNombre": "Jazz",
  "etiqueta": "jazz",
  "descripcion": "…",
  "total": 833,
  "idioma": "es",
  "idiomas": [{ "codigo": "es", "nombre": "Español" }],
  "ajustes": { "idioma": "auto", "seguirEmisora": true, "reanudar": true },
  "favoritos": [12, 40],
  "generos": [{ "id": "chillout", "total": 42 }],
  "textos": { "reproducir": "Reproducir", "pausar": "Pausar", "…": "…" },
  "generoNombres": { "chillout": "Chillout", "…": "…" },
  "plataforma": "linux",
  "modo": "fondo",
  "servidor": { "puerto": 4875 }
}
```

`favoritos` son índices del catálogo. `textos` es el diccionario del idioma
activo (12 idiomas); `generoNombres` traduce los géneros.

### `GET /api/catalogo`

Se pide una vez al arrancar el applet (y cuando cambie el idioma, para los
nombres de género):

```json
{
  "emisoras": [
    { "indice": 0, "nombre": "Groove Salad", "genero": "chillout", "etiqueta": "ambient", "descripcion": "…" }
  ],
  "generos": [{ "id": "chillout", "total": 42, "nombre": "Chillout" }],
  "total": 833,
  "fechaCatalogo": "2026-…",
  "idioma": "es",
  "idiomas": [{ "codigo": "es", "nombre": "Español" }],
  "favoritos": [],
  "textos": { "…": "…" }
}
```

### `POST /api/accion`

Cuerpo JSON. Respuesta: `{ "ok": true, …, "estado": { … } }` (el mismo estado
ligero de `/api/estado`).

| Acción | Cuerpo | Efecto |
|---|---|---|
| `play` | `{ "accion": "play" }` | reproducir sin alternar |
| `pausa` | `{ "accion": "pausa" }` | pausar sin alternar |
| `alternar` | `{ "accion": "alternar" }` | play/pausa |
| `siguiente` | `{ "accion": "siguiente" }` | siguiente emisora |
| `anterior` | `{ "accion": "anterior" }` | anterior emisora |
| `elegir` | `{ "accion": "elegir", "indice": 12 }` | poner esa emisora y sonar |
| `volumen` | `{ "accion": "volumen", "valor": 0..100 }` | volumen |
| `favorito` | `{ "accion": "favorito", "indice": 12 }` | alternar favorito |
| `ajustes` | `{ "accion": "ajustes", "clave": "reanudar", "valor": false }` | ajuste |
| `idioma` | `{ "accion": "idioma", "idioma": "auto" }` | idioma (`auto` o código) |

## Esqueleto QML

`plasmoid/metadata.json` y `plasmoid/contents/ui/main.qml` dejan el enganche
mínimo: una píldora con el nombre y un botón play/pausa, y un temporizador que
consulta `/api/estado`. El menú completo (buscador, géneros, favoritos,
volumen, idioma) se construye en la fase 2 reutilizando exactamente el contrato
de arriba.

## Lo que NO hay que hacer

- No duplicar el catálogo ni el estado en el applet: la fuente es el motor.
- No abrir un segundo `<audio>`: el sonido lo posee Electron.
- No escuchar en `0.0.0.0`: el servidor es de la sesión, no de la red.
