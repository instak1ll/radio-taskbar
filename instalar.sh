#!/usr/bin/env bash
# Instalador de Radio Taskbar para GNOME (fase 1 Linux).
#
# Instala el motor, la extension del shell y el icono de la app. NO deja nada
# arrancando al iniciar sesion: la app solo se enciende cuando el usuario la
# abre con el icono o con el comando `radio-taskbar`.
set -euo pipefail

AQUI="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
UUID="radio-taskbar@artem"
PUERTO="${RADIO_PUERTO:-4875}"

log() { printf '\033[1;35m[radio]\033[0m %s\n' "$*"; }
error() { printf '\033[1;31m[radio]\033[0m %s\n' "$*" >&2; }

if [[ "$(uname -s)" != "Linux" ]]; then
    error "Este instalador es solo para Linux/GNOME."
    exit 1
fi

if ! command -v gnome-shell >/dev/null 2>&1; then
    error "No encuentro gnome-shell. Este instalador es para GNOME."
    exit 1
fi

case "${XDG_CURRENT_DESKTOP:-}${XDG_SESSION_DESKTOP:-}" in
    *GNOME*|*gnome*|*ubuntu*) ;;
    *)
        error "La sesion actual no parece GNOME (XDG_CURRENT_DESKTOP=${XDG_CURRENT_DESKTOP:-?})."
        error "Este instalador prepara la fase 1 para GNOME; KDE sera la fase 2."
        exit 1
        ;;
esac

# La sesion importa para gsettings, gnome-extensions y dconf.
export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"
if [[ -z "${DBUS_SESSION_BUS_ADDRESS:-}" && -S "${XDG_RUNTIME_DIR}/bus" ]]; then
    export DBUS_SESSION_BUS_ADDRESS="unix:path=${XDG_RUNTIME_DIR}/bus"
fi

log "GNOME detectado: $(gnome-shell --version 2>/dev/null | head -1)"

# pnpm siempre. Si no esta, instalador oficial (no npm/npx).
export PNPM_HOME="${PNPM_HOME:-$HOME/.local/share/pnpm}"
case ":$PATH:" in
    *":$PNPM_HOME/bin:"*) ;;
    *) export PATH="$PNPM_HOME/bin:$PATH" ;;
esac

if ! command -v pnpm >/dev/null 2>&1; then
    log "pnpm no esta; instalando con el instalador oficial..."
    curl -fsSL https://get.pnpm.io/install.sh | sh -
    export PATH="$PNPM_HOME/bin:$PATH"
fi

if ! command -v node >/dev/null 2>&1; then
    log "Node no esta; pnpm lo instala como runtime..."
    pnpm env use --global 22 >/dev/null
    export PATH="$PNPM_HOME/bin:$PATH"
fi

log "pnpm $(pnpm --version) · node $(node --version)"

cd "$AQUI"
log "Instalando dependencias..."
pnpm install

# Electron 45 trae el binario en un paso aparte (install-electron). pnpm no lo
# ejecuta solo, asi que nos aseguramos de que exista.
if [[ ! -x "$AQUI/node_modules/electron/dist/electron" ]]; then
    log "Descargando el binario de Electron..."
    node node_modules/electron/install.js
fi

# Extension del shell.
DESTINO="$HOME/.local/share/gnome-shell/extensions/$UUID"
log "Instalando extension en $DESTINO"
mkdir -p "$DESTINO"
cp -f "$AQUI/gnome-extension/$UUID/"* "$DESTINO/"

# Nada de autostart: la app no se enciende sola. Se borran los lanzadores de
# versiones anteriores si existian.
AUTOSTART="$HOME/.config/autostart"
rm -f "$AUTOSTART/radio-taskbar-backend.desktop" "$AUTOSTART/radio-taskbar-extension.desktop" 2>/dev/null || true

if command -v gnome-extensions >/dev/null 2>&1; then
    log "Activando la extension (la pildora queda oculta hasta que abras la app)..."
    gnome-extensions enable "$UUID" 2>/dev/null || {
        log "El shell aun no conoce la extension. Se activara al cerrar y volver a entrar."
    }
fi

# ---------------------------------------------------------------------------
# Icono de la app y comando `radio-taskbar`
# ---------------------------------------------------------------------------
ELECTRON="$AQUI/node_modules/electron/dist/electron"

cat > "$AQUI/lanzar.sh" <<'EOF'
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
EOF
chmod 755 "$AQUI/lanzar.sh"

# Comando `radio-taskbar` en el PATH del usuario.
mkdir -p "$HOME/.local/bin"
ln -sf "$AQUI/lanzar.sh" "$HOME/.local/bin/radio-taskbar"

ICONO="$AQUI/assets/logo-256.png"
[[ -f "$ICONO" ]] || ICONO="$AQUI/build/icono.png"
[[ -f "$ICONO" ]] || ICONO="$AQUI/src/icono.png"

APPS="$HOME/.local/share/applications"
mkdir -p "$APPS"
cat > "$APPS/radio-taskbar.desktop" <<EOF
[Desktop Entry]
Type=Application
Version=1.0
Name=Radio Taskbar
GenericName=Radio
Comment=Radio en la barra superior de GNOME
Exec=$AQUI/lanzar.sh
Path=$AQUI
Icon=$ICONO
Terminal=false
Categories=AudioVideo;Audio;Player;
Keywords=radio;taskbar;emisoras;
StartupNotify=false
EOF
chmod 644 "$APPS/radio-taskbar.desktop"

# Anclar el icono al dock sin duplicar.
if command -v gsettings >/dev/null 2>&1; then
    FAV="$(gsettings get org.gnome.shell favorite-apps 2>/dev/null || true)"
    if [[ -n "$FAV" && "$FAV" != *"radio-taskbar.desktop"* ]]; then
        case "$FAV" in
            "@as []"|"[]") NUEVO="['radio-taskbar.desktop']" ;;
            *) NUEVO="${FAV%]*}, 'radio-taskbar.desktop']" ;;
        esac
        gsettings set org.gnome.shell favorite-apps "$NUEVO" 2>/dev/null || true
        log "Icono anclado al dock."
    fi
fi

cat <<EOF

Listo. La app NO arranca sola: se enciende cuando tu la abres.

  - Con el icono de Radio Taskbar (dock o menu de aplicaciones).
  - O con el comando:  radio-taskbar

Al abrirla, el motor arranca, la pildora aparece en la barra superior y el
panel se despliega. Al cerrar sesion no queda nada encendido.

Comprobaciones utiles:
  curl -s http://127.0.0.1:$PUERTO/api/salud
  gnome-extensions info $UUID
  journalctl --user -b -f | grep -i radio
EOF
