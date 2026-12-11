# Diagnóstico — «la Radio Taskbar se pausa sola»

Fecha: 11/12/2026 01:45 (Europe/Madrid)
Máquina: Windows, plan de energía Alto rendimiento
Petición del Creador: «revisa mi ordenador, creo que tengo un virus porque se me pausa la radio taskbar»

## 1. Resumen ejecutivo

- **Virus: NO.** La máquina está limpia. No hay indicios de malware activo.
- **Nivel de confianza: ALTO.**
- **Causa real de la pausa: un fallo de la propia app Radio Taskbar.** El `<audio>` no reintenta nunca cuando el stream se corta, el servidor cierra la conexión o Windows cambia de dispositivo de audio. Se queda en pausa para siempre y hay que darle a play a mano.
- **Arreglo: hecho en el código** (ver punto 4). Falta reiniciar la app para que entre en vigor.

## 2. Barrido antivirus — qué se comprobó

| Comprobación | Resultado |
|---|---|
| Windows Defender activo y actualizado | Sí. Protección en tiempo real ON. Firmas del 10/12/2026 12:01 |
| Amenazas activas | Ninguna. Las dos únicas detecciones son PUA viejas y ya neutralizadas |
| Arranque automático (Run/RunOnce HKLM+HKCU) | Solo programas legítimos (Steam, Discord, OneDrive, NZXT CAM, LGHUB, Riot, Cloudflare WARP) |
| Servicios fuera de `C:\Windows` | Todos firmados y conocidos (Brave, Edge, Samsung USB, VirtualBox, MySQL, BattlEye, Vanguard…) |
| Persistencia WMI | 1 filtro, el estándar de Windows (`SCM Event Log Filter`). 0 consumidores |
| Tareas programadas sospechosas | Ninguna. Las raras son del propio enjambre (`D:\Agentes`) |
| Ejecutables recientes en Temp | Solo scripts del enjambre, instaladores de VS Code y un instalador de opencode |
| Procesos en rutas raras | DeepSeek Harness, Telegram y la propia Radio Taskbar. Nada anómalo |
| Conexiones de red | Brave, Telegram, DeepSeek, Edge WebView2, svchost. Ningún C2 ni IP rara |
| Archivo hosts | Solo bloquea webs falsas de FitGirl (protección, no infección) |
| Extensiones/extorsiones de Defender | No se pudo leer sin administrador. Pendiente si se quiere cerrar del todo |

### Las dos únicas detecciones del historial (inactivas)

| Fecha | Amenaza | Archivo | Estado |
|---|---|---|---|
| 24/06/2026 | `PUA:Win32/GameHack` | `C:\Users\Linux\Desktop\Windrose-SteamRIP.com\Windrose\R5\Binaries\Win64\OnlineFix64.dll` | Neutralizada (`ActionSuccess: True`) |
| 17/07/2026 | `PUA:Win32/FRProxy` | `C:\Users\Linux\.cache\huggingface\gradio\frpc\frpc_windows_amd64_v0.3` | Neutralizada (`ActionSuccess: True`) |

Son dos falsos positivos de software (un crack de juego y el túnel de Gradio en Hugging Face). Ninguna está activa.

## 3. Por qué se pausa — la prueba

El log real de la app (`C:\Users\Linux\AppData\Roaming\Radio Taskbar\registro.log`) tiene UNA línea a la hora exacta de la queja:

```
2026-12-11T00:44:38.824Z emisora 783 en pausa · volumen 9
```

Esa línea solo la escribe el proceso principal cuando la barra le reporta `sonando = false`. Y en `barra.js` eso solo pasa por los eventos `pause` o `error` del `<audio>`.

Código antes del arreglo:

```js
audio.addEventListener('pause', () => { pintar(); reportar() })
audio.addEventListener('error', () => { pintar(); reportar() })
```

No había **ni un solo** `setTimeout`, reintento, `ended` ni vigilante de silencio. Es decir: cualquier corte deja la radio muda hasta que el usuario pulsa play.

Comprobaciones hechas:

- El stream de la emisora 783 (`https://mediagw.e-tiger.net/stream/zc01?ver=753658`) **está vivo ahora**: HTTP 200, `audio/mpeg`, 125 KB descargados en 8 s.
- La emisora sonó 28 minutos seguidos (00:16:42 → 00:44:38). Un corte a los ~28 min encaja con un cierre de conexión del servidor o con el token `ver=` caducando.
- El dispositivo de audio no da errores en el Visor de eventos.
- La app estaba visible y respondiendo (`Responding: True`).

Conclusión: no es un virus, es que la radio no sabía volver a conectarse.

## 4. Arreglo aplicado (causa raíz)

### `src/barra.js`

- Nuevo estado `quieroSonar` que distingue «la ha pausado el usuario» de «se ha caído sola».
- `pausar()` apaga `quieroSonar` ANTES de tocar el audio, para que su propio evento `pause` no dispare un reintento.
- `reintentar(motivo)` con espera creciente (0,7 s → 15 s) y tope, para no martillear un servidor caído.
- Se reintenta en `pause` externo, `error`, `ended` y `play()` rechazado.
- Vigilante de silencio: si el usuario quiere radio y pasan 12 s sin un solo byte (`readyState < 2`), reconecta. Va con `setTimeout` autorreprogramado cada 4 s, no con `setInterval`, para respetar la regla del proyecto.
- El `reportar()` ahora manda el motivo, y el log lo escribe.

### `src/main.mjs`

- El log distingue una pausa a mano de un corte: `· motivo error`, `· motivo ended`, `· motivo pause`…

### Verificación

```
pnpm verificar  ->  254 comprobaciones pasadas, 0 fallos. RESULTADO: OK
```

## 5. Qué falta

1. **Reiniciar Radio Taskbar** para que cargue el código nuevo. La app en marcha sigue con el código viejo en memoria.
2. Si al reiniciar quieres seguir oyendo, comprueba el volumen: está guardado a **9 %**.
3. (Opcional) Para cerrar el barrido al 100 %: leer las exclusiones de Defender como administrador.

## 6. Avisos

- No subir archivos personales a VirusTotal. Aquí no hizo falta.
- El informe no ha ejecutado ni modificado nada fuera del proyecto `radio-taskbar`.
