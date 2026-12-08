# Política de privacidad de Radio Taskbar

Última actualización: 2026-12-08.

Radio Taskbar es un reproductor de radio para Windows. Este documento dice, sin
rodeos, qué datos toca y qué no.

## Lo que la app NO hace

- No crea cuentas y no pide correo, nombre ni contraseña.
- No tiene anuncios, ni analítica, ni telemetría, ni identificadores de usuario.
- No manda datos a ningún servidor del autor. El autor no tiene servidor.
- No lee tus documentos, tus fotos, tus contactos ni tu historial.
- No accede a la red más allá de las emisoras que tú pones a sonar.

## Lo que se guarda en tu equipo

Un único archivo:

`%APPDATA%\Radio Taskbar\radio.json`

Contiene la emisora que sonaba (por su URL), el volumen, si estaba sonando, la
posición de la píldora en la barra y los ajustes (idioma, seguir a la emisora,
reanudar al abrir). Nada más. Si borras ese archivo, la app vuelve a su estado
inicial.

La app también escribe `registro.log` en la misma carpeta con sus propios
mensajes de diagnóstico (por ejemplo, si detectó un juego en pantalla completa).
Ese archivo no sale de tu equipo.

## Conexiones de red

Cuando pulsas play, la app pide el flujo de audio a la URL de la emisora
seleccionada. Esa emisora recibe tu dirección IP, como cualquier reproductor de
radio, y puede aplicar su propia política de privacidad. Radio Taskbar no
intercepta, no graba y no reenvía ese audio.

El catálogo se genera una sola vez, en el equipo del desarrollador, con
`tools/catalogo.mjs`. La app instalada no consulta directorios de emisoras en
segundo plano.

## Menores

La app no recoge datos de nadie, así que no recoge datos de menores. Algunas
emisoras pueden emitir contenido para adultos por su cuenta. Radio Taskbar no
controla la programación de las emisoras.

## Cambios

Si esta política cambia, se actualiza este archivo y la fecha de arriba.

## Contacto

Abre un issue en
https://github.com/instak1ll/radio-taskbar/issues
