#!/usr/bin/env bash
# Abre Radio Taskbar: arranca el motor si hace falta y despliega el panel.
# Nada de esto se ejecuta hasta que el usuario lanza este comando.
set -u
# readlink: el comando `radio-taskbar` es un enlace a este script; hay que
# resolverlo para dar con la carpeta real del proyecto.
AQUI="$(cd -- "$(dirname -- "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"
PUERTO="${RADIO_PUERTO:-4875}"
ELECTRON="$AQUI/node_modules/electron/dist/electron"
UUID="radio-taskbar@artem"

# Entorno de la sesion (por si se lanza desde un sitio sin el, como cron).
export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"
export DISPLAY="${DISPLAY:-:0}"
if [[ -z "${WAYLAND_DISPLAY:-}" && -S "$XDG_RUNTIME_DIR/wayland-0" ]]; then
    export WAYLAND_DISPLAY=wayland-0
fi
if [[ -z "${DBUS_SESSION_BUS_ADDRESS:-}" && -S "$XDG_RUNTIME_DIR/bus" ]]; then
    export DBUS_SESSION_BUS_ADDRESS="unix:path=$XDG_RUNTIME_DIR/bus"
fi
export XDG_SESSION_TYPE="${XDG_SESSION_TYPE:-wayland}"
export XDG_CURRENT_DESKTOP="${XDG_CURRENT_DESKTOP:-ubuntu:GNOME}"

if ! curl -fsS --max-time 1 "http://127.0.0.1:$PUERTO/api/salud" >/dev/null 2>&1; then
    if [[ -x "$ELECTRON" ]]; then
        # setsid: el motor vive fuera del proceso que lo lanza.
        ( cd "$AQUI" && setsid "$ELECTRON" --no-sandbox "$AQUI" --fondo >/dev/null 2>&1 & )
        for _ in $(seq 1 30); do
            curl -fsS --max-time 1 "http://127.0.0.1:$PUERTO/api/salud" >/dev/null 2>&1 && break
            sleep 0.3
        done
    fi
fi

if command -v gnome-extensions >/dev/null 2>&1; then
    gnome-extensions enable "$UUID" >/dev/null 2>&1 || true
fi

# Un momento para que la pildora aparezca cuando el motor ya responde.
sleep 1.2

if command -v gdbus >/dev/null 2>&1; then
    gdbus call --session \
        --dest org.gnome.Shell \
        --object-path /org/gnome/Shell/Extensions/RadioTaskbar \
        --method org.gnome.Shell.Extensions.RadioTaskbar.OpenMenu >/dev/null 2>&1 || true
fi
