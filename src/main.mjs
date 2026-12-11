// Proceso principal de Radio Taskbar.
// Hermana de Notas Taskbar: misma barra pegada a la barra de tareas, mismo
// anclaje nativo y misma deteccion de pantalla completa. Lo que cambia es lo de
// dentro: no hay notas, hay un reproductor con diez emisoras.
//
// Quien manda sobre el audio es la BARRA, no el proceso principal: el <audio>
// vive en barra.js, que es la ventana que no se cierra nunca. El panel de
// emisoras solo manda ordenes y pinta lo que la barra le cuenta.
import { app, BrowserWindow, ipcMain, Menu, Tray, nativeImage, protocol, screen, powerMonitor } from 'electron'
import path from 'node:path'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import {
  ALTO_BARRA, ANCHO_PANEL, ALTO_PANEL, HUECO, TOTAL,
  anchoBarra, datosUI, estadoPorDefecto, estacionDe, idiomaEfectivo, indicePorUrl, indiceValido, migrarIndice, sanearAjustes, sanearEstado,
  alternarFavorito, volumenValido, CATALOGO_GENEROS
} from './logica.mjs'
import { resolverIdioma, textos, nombreGenero, etiquetaEstacion, descripcionEstacion } from './idiomas.mjs'
import { crearVigilante, hwndDe } from './vigilante.mjs'
import { crearServidor } from './servidor.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const RUTA_VIGILANTE = path.join(__dirname, '..', 'build', 'vigilante.exe')
const ANCHO_POMODORO = 430

// En Linux (o con --fondo) la app no intenta anclarse a Shell_TrayWnd: no hay
// barra de tareas de Windows que anclar. El motor queda sin ventanas visibles y
// la UI la pone la extension de GNOME (o el applet de Plasma) por HTTP.
const MODO_FONDO = process.argv.includes('--fondo') || process.platform === 'linux'
const PUERTO_SERVIDOR = Number(process.env.RADIO_PUERTO) || 4875

// Las pruebas viven en su propio cajon: no tocan la radio del usuario.
if (process.env.RADIO_DATOS) app.setPath('userData', path.resolve(process.env.RADIO_DATOS))
if (process.env.RADIO_CDP) app.commandLine.appendSwitch('remote-debugging-port', String(process.env.RADIO_CDP))

let ventanaBarra = null
let ventanaPanel = null
let bandeja = null
let estado = null
let idiomaSistema = 'es'
let xBarra = 0
let panelAbierto = false
let guardadoPendiente = null
let cerrando = false
let ultimoCierre = 0
let vigilante = null
let ultimoVigilante = null
let servidorLocal = null
let ocultoPorJuego = false
let ocultoPorUsuario = false
// Solo para las pruebas (RADIO_DATOS): fuerza el estado de "tapada por un
// juego" sin depender de que Windows deje enfocar la ventana de prueba.
let pruebaJuegoForzado = null
let esperaJuego = null
let panelMostradoEn = 0

// El recorte de Windows (Win+Shift+S) se anuncia como "busy" y ponia la barra a
// parpadear: no es un juego. Se ignora salvo que el shell diga foco exclusivo.
const RECORTE = /snipping|screenclip|screenclipping|snip|screenshot/i

function rutaDatos() {
  return path.join(app.getPath('userData'), 'radio.json')
}

// Idioma que se usa de verdad ahora mismo: el elegido en Ajustes o el del
// sistema si esta en automatico.
function idiomaActual() {
  return idiomaEfectivo(estado, idiomaSistema)
}

// Lo que se manda a las ventanas, con el idioma resuelto.
function interfazUI(opciones = {}) {
  return { ...datosUI(estado, { idiomaSistema, ...opciones }), version: app.getVersion() }
}

function rutaRegistro() {
  return path.join(app.getPath('userData'), 'registro.log')
}

// Diario de vida de la app: mañana se sabe por que se cerro o que paso.
function registrar(mensaje) {
  const linea = `${new Date().toISOString()} ${mensaje}\n`
  try {
    const archivo = rutaRegistro()
    try {
      if (fs.statSync(archivo).size > 200000) fs.writeFileSync(archivo, '')
    } catch { }
    fs.appendFileSync(archivo, linea)
  } catch { }
  if (process.env.RADIO_DEBUG) console.log(linea.trim())
}

async function cargarEstado() {
  try {
    const bruto = JSON.parse(await fsp.readFile(rutaDatos(), 'utf8'))
    estado = sanearEstado(bruto)
    // El catalogo cambio de tamano y de orden: la emisora se reconoce por su
    // URL. Si viene de la version 1 (solo numero), se traduce por nombre.
    estado.estacion = estado.url
      ? indicePorUrl(estado.url, estado.estacion)
      : migrarIndice(bruto && bruto.version, estado.estacion)
    estado.url = estacionDe(estado.estacion).url
  } catch {
    estado = estadoPorDefecto()
  }
}

function guardarPronto() {
  if (guardadoPendiente) clearTimeout(guardadoPendiente)
  guardadoPendiente = setTimeout(() => {
    guardadoPendiente = null
    void guardarAhora()
  }, 250)
}

async function guardarAhora() {
  if (!estado) return
  try {
    await fsp.mkdir(path.dirname(rutaDatos()), { recursive: true })
    await fsp.writeFile(rutaDatos(), JSON.stringify(estado, null, 2), 'utf8')
  } catch (error) {
    console.error('No se pudo guardar la radio:', error)
  }
}

// ---------- Barra de tareas ----------

function metricasDe(pantalla) {
  const bounds = pantalla.bounds
  const work = pantalla.workArea
  const altoInferior = (bounds.y + bounds.height) - (work.y + work.height)
  if (altoInferior >= 30 && altoInferior <= 120) return { top: bounds.y + bounds.height - altoInferior, alto: altoInferior }
  const altoSuperior = work.y - bounds.y
  if (altoSuperior >= 30 && altoSuperior <= 120) return { top: bounds.y, alto: altoSuperior }
  return { top: work.y + work.height - ALTO_BARRA, alto: ALTO_BARRA }
}

function pantallaDeLaBarra() {
  const principal = screen.getPrimaryDisplay()
  const punto = { x: Math.round(xBarra), y: principal.bounds.y + principal.bounds.height - 30 }
  return screen.getDisplayNearestPoint(punto)
}

// La caja de la barra para una X pedida, con UNA sola consulta a pantalla.
// En el arrastre cada evento usaba xPermitido() y topBarra(), y cada una
// preguntaba al sistema por el monitor (IPC sincrono con el proceso GPU):
// dos o cuatro consultas por cuadro mientras el hilo principal tenia que
// atender ademas la ventana. Aqui se resuelve todo de una vez y encima se
// mira la pantalla de la X de destino, que es la honesta.
function cajaEn(x, ancho) {
  const principal = screen.getPrimaryDisplay()
  const d = screen.getDisplayNearestPoint({
    x: Math.round(Number(x) || xBarra),
    y: principal.bounds.y + principal.bounds.height - 30
  })
  const minimo = d.bounds.x + 8
  const maximo = d.bounds.x + d.bounds.width - ancho - 8
  const metricas = metricasDe(d)
  return {
    x: Math.round(Math.min(Math.max(Number(x) || 0, minimo), Math.max(minimo, maximo))),
    y: Math.round(metricas.top + Math.max(0, (metricas.alto - ALTO_BARRA) / 2)),
    width: ancho,
    height: ALTO_BARRA
  }
}

function topBarra() {
  const metricas = metricasDe(pantallaDeLaBarra())
  return Math.round(metricas.top + Math.max(0, (metricas.alto - ALTO_BARRA) / 2))
}

function xPermitido(x, ancho) {
  const d = pantallaDeLaBarra()
  const minimo = d.bounds.x + 8
  const maximo = d.bounds.x + d.bounds.width - ancho - 8
  return Math.round(Math.min(Math.max(Number(x) || 0, minimo), Math.max(minimo, maximo)))
}

// Ruta del estado del Pomodoro: la barra se pone a su lado, como la de notas.
function rutaPomodoro() {
  if (process.env.RADIO_POMODORO) return path.resolve(process.env.RADIO_POMODORO)
  return path.join(app.getPath('appData'), 'Pomodoro Taskbar', 'estado.json')
}

function xJuntoAlPomodoro() {
  try {
    const pomodoro = JSON.parse(fs.readFileSync(rutaPomodoro(), 'utf8'))
    const x = Number(pomodoro && pomodoro.ventana && pomodoro.ventana.x)
    if (Number.isFinite(x)) return x + ANCHO_POMODORO + HUECO
  } catch { }
  return 300 + ANCHO_POMODORO + HUECO
}

function anchoActual() {
  return anchoBarra()
}

function ajustarBarra() {
  if (!ventanaBarra || ventanaBarra.isDestroyed()) return
  const ancho = anchoActual()
  xBarra = xPermitido(xBarra, ancho)
  ventanaBarra.setBounds({ x: xBarra, y: topBarra(), width: ancho, height: ALTO_BARRA })
  if (!ventanaBarra.isDestroyed()) ventanaBarra.webContents.send('estado', interfazUI())
}

function crearBarra() {
  const ancho = anchoActual()
  const guardada = estado.ventana && estado.ventana.x !== null && estado.ventana.x !== undefined && Number.isFinite(Number(estado.ventana.x))
    ? Number(estado.ventana.x)
    : xJuntoAlPomodoro()
  xBarra = xPermitido(guardada, ancho)

  ventanaBarra = new BrowserWindow({
    width: ancho,
    height: ALTO_BARRA,
    x: xBarra,
    y: topBarra(),
    show: false,
    frame: false,
    transparent: true,
    resizable: false,
    movable: true,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    alwaysOnTop: true,
    type: 'toolbar',
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: false,
      backgroundThrottling: false,
      spellcheck: false
    }
  })
  ventanaBarra.setAlwaysOnTop(true, 'screen-saver')
  ventanaBarra.loadURL('radio://app/barra.html')

  ventanaBarra.once('ready-to-show', () => {
    if (!ventanaBarra) return
    // Primero el anclaje nativo y despues enseñarla: la barra aparece ya pegada
    // a la barra de tareas, sin un parpadeo en mitad de la pantalla.
    arrancarVigilante()
    aplicarVisibilidad()
    if (estado.panel) abrirPanel()
  })

  ventanaBarra.on('moved', () => {
    if (!ventanaBarra) return
    const [x, y] = ventanaBarra.getPosition()
    const caja = cajaEn(x, anchoActual())
    xBarra = caja.x
    estado.ventana.x = xBarra
    // La Y no se negocia: si algo ha movido la ventana, vuelve a su barra.
    if (y !== caja.y) ventanaBarra.setBounds(caja)
    guardarPronto()
    colocarPanel()
  })

  ventanaBarra.on('closed', () => {
    ventanaBarra = null
    if (!cerrando) void salir()
  })

  ventanaBarra.webContents.on('render-process-gone', (_evento, detalle) => {
    registrar(`renderer de la barra caido: ${detalle && detalle.reason}`)
    if (ventanaBarra && !ventanaBarra.isDestroyed()) ventanaBarra.reload()
  })

  ventanaBarra.on('focus', () => reafirmarEncima())
}

// ---------- Panel de emisoras ----------

function crearPanel() {
  if (ventanaPanel && !ventanaPanel.isDestroyed()) return ventanaPanel
  ventanaPanel = new BrowserWindow({
    width: ANCHO_PANEL,
    height: ALTO_PANEL,
    show: false,
    frame: false,
    transparent: true,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    alwaysOnTop: true,
    type: 'toolbar',
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: false,
      backgroundThrottling: false,
      spellcheck: false
    }
  })
  ventanaPanel.setAlwaysOnTop(true, 'pop-up-menu')
  ventanaPanel.loadURL('radio://app/panel.html')

  ventanaPanel.on('blur', () => {
    // Perder el foco NO cierra el panel. Antes si: y era el bug de "pasa un
    // tiempo y la lista no abre", porque al pulsar ☰ el panel perdia el foco a
    // los 120 ms y se cerraba solo. Se cierra con Esc, con la ✕, con ☰, o
    // cuando la barra se esconde. Y con eso se acabo la carrera de foco.
    registrar('panel: ha perdido el foco (se queda abierto)')
  })

  // La primera vez la pagina aun no esta pintada. Si se enseña antes de tiempo
  // se ve un parpadeo en blanco y parece que se abre y se cierra.
  ventanaPanel.once('ready-to-show', () => {
    if (!ventanaPanel || ventanaPanel.isDestroyed()) return
    // Se mira lo que se QUIERE (estado.panel), no la bandera de turno: entre el
    // clic y el primer pintado de la pagina la bandera puede ir y venir, y el
    // panel se quedaba cargado pero invisible. Ese era el "no se abre".
    if (estado.panel !== true) { registrar('panel: listo, pero ya no se queria abrir'); return }
    panelAbierto = true
    ventanaPanel.setBounds(posicionPanel())
    ventanaPanel.show()
    ventanaPanel.focus()
    panelMostradoEn = Date.now()
    ventanaPanel.webContents.send('estado', interfazUI())
    registrar('panel abierto (ready-to-show)')
  })

  ventanaPanel.on('closed', () => {
    ventanaPanel = null
    panelAbierto = false
  })

  ventanaPanel.webContents.on('did-finish-load', () => {
    if (ventanaPanel && !ventanaPanel.isDestroyed()) ventanaPanel.webContents.send('estado', interfazUI())
  })

  ventanaPanel.webContents.on('render-process-gone', () => {
    registrar('renderer del panel caido: se tira la ventana para que la proxima abra limpia')
    // Una ventana con el renderer muerto se enseña en blanco y no pinta nada.
    // Se destruye: la proxima vez se crea nueva.
    try { ventanaPanel.destroy() } catch { }
    ventanaPanel = null
    panelAbierto = false
    estado.panel = false
  })

  return ventanaPanel
}

function posicionPanel() {
  const d = pantallaDeLaBarra()
  const centro = xBarra + anchoActual() / 2
  const minimo = d.bounds.x + 8
  const maximo = d.bounds.x + d.bounds.width - ANCHO_PANEL - 8
  const x = Math.round(Math.min(Math.max(centro - ANCHO_PANEL / 2, minimo), Math.max(minimo, maximo)))
  return { x, y: Math.max(d.bounds.y + 8, topBarra() - ALTO_PANEL - HUECO), width: ANCHO_PANEL, height: ALTO_PANEL }
}

function abrirPanel() {
  if (ocultoPorJuego) return false
  const ventana = crearPanel()
  panelAbierto = true
  estado.panel = true
  guardarPronto()
  // Si la pagina todavia se esta cargando, se enseña sola al terminar
  // (ready-to-show). Sin esto se ve el parpadeo en blanco del primer uso.
  if (ventana.webContents.isLoading()) {
    registrar('panel: aun cargando, se enseñara al terminar')
    return true
  }
  ventana.setBounds(posicionPanel())
  ventana.show()
  ventana.focus()
  ventana.webContents.send('estado', interfazUI())
  // Si despues de enseñarla no se ve, la ventana esta rota (renderer muerto o
  // ventana sin pintar). Se tira y se crea otra: mejor eso que un boton muerto.
  if (!ventana.isVisible()) {
    registrar('panel: se ha enseñado y no se ve, se recrea')
    try { ventana.destroy() } catch { }
    ventanaPanel = null
    panelAbierto = false
    return abrirPanel()
  }
  registrar('panel abierto')
  return true
}

function cerrarPanel(porFoco) {
  if (ventanaPanel && !ventanaPanel.isDestroyed()) ventanaPanel.hide()
  panelAbierto = false
  estado.panel = false
  if (porFoco) ultimoCierre = Date.now()
  registrar('panel cerrado')
  guardarPronto()
}

function alternarPanel() {
  if (panelAbierto && ventanaPanel && !ventanaPanel.isDestroyed() && ventanaPanel.isVisible()) { cerrarPanel(true); return }
  abrirPanel()
}

function colocarPanel() {
  if (!ventanaPanel || ventanaPanel.isDestroyed() || !panelAbierto) return
  ventanaPanel.setBounds(posicionPanel())
}

// ---------- Visibilidad ----------

// Un empujon puntual de z-order, solo cuando de verdad hace falta (al mostrarse,
// al volver del sueno, al desbloquear). Nada de repetirlo cada cinco segundos:
// era justo lo que peleaba con el menu Inicio y lo que hacia el bucle.
function reafirmarEncima() {
  if (!ventanaBarra || ventanaBarra.isDestroyed()) return
  if (!ventanaBarra.isVisible()) return
  try {
    ventanaBarra.setAlwaysOnTop(true, 'screen-saver')
    ventanaBarra.moveTop()
    ventanaBarra.webContents.invalidate()
  } catch { }
  // El panel es un desplegable: va por encima mientras esta abierto.
  if (ventanaPanel && !ventanaPanel.isDestroyed() && ventanaPanel.isVisible()) {
    try {
      ventanaPanel.setAlwaysOnTop(true, 'pop-up-menu')
      ventanaPanel.moveTop()
      ventanaPanel.webContents.invalidate()
    } catch { }
  }
}


// Un solo sitio decide si la ventana se ve. Los motivos se suman: si el usuario
// la oculto desde la bandeja, un juego que se cierra no la vuelve a sacar.
function aplicarVisibilidad() {
  if (!ventanaBarra || ventanaBarra.isDestroyed()) return
  const oculta = ocultoPorJuego || ocultoPorUsuario
  if (oculta) {
    if (panelAbierto) cerrarPanel(false)
    if (ventanaBarra.isVisible()) {
      ventanaBarra.hide()
      registrar(`barra oculta (juego=${ocultoPorJuego} usuario=${ocultoPorUsuario})`)
    }
    return
  }
  if (!ventanaBarra.isVisible()) {
    // showInactive: al salir de un juego no se roba el foco a lo que estabas haciendo.
    ventanaBarra.showInactive()
    // Y un empujon de z-order: una ventana oculta y vuelta a mostrar puede
    // reaparecer detras de la barra de tareas.
    reafirmarEncima()
    registrar('barra visible')
  }
}

function mostrarBarra(forzar) {
  ocultoPorUsuario = false
  // Si el usuario la pide a mano desde el icono o la bandeja, se enseña aunque
  // una medida anterior la hubiera apartado. Es su orden, no la del vigilante.
  if (forzar === true) {
    if (esperaJuego) { clearTimeout(esperaJuego); esperaJuego = null }
    ocultoPorJuego = false
    registrar('barra forzada a la vista')
  }
  aplicarVisibilidad()
}

function alternarBarra() {
  if (!ventanaBarra) return
  if (ventanaBarra.isVisible()) {
    ocultoPorUsuario = true
    aplicarVisibilidad()
  } else {
    mostrarBarra()
  }
}

// ---------- Vigilante nativo ----------

function arrancarVigilante() {
  if (vigilante || !ventanaBarra || ventanaBarra.isDestroyed()) return
  const hwnd = hwndDe(ventanaBarra)
  if (!hwnd || !fs.existsSync(RUTA_VIGILANTE)) {
    registrar('vigilante: no disponible, se sigue sin anclaje ni deteccion de juegos')
    return
  }
  vigilante = crearVigilante({
    exe: RUTA_VIGILANTE,
    hwnd,
    intervalo: 400,
    alLog: (texto) => registrar(texto),
    alEstado: (datos) => aplicarVigilante(datos)
  })
  registrar(`vigilante arrancado (hwnd ${hwnd})`)
}

function aplicarVigilante(datos) {
  if (!datos || typeof datos !== 'object') return
  // La prueba puede fijar el estado para comprobarlo sin depender del foco.
  if (pruebaJuegoForzado !== null) return
  const antes = ultimoVigilante
  ultimoVigilante = datos
  const proceso = String(datos.proceso || '')
  const motivo = String(datos.motivo || 'nada')
  // El recorte de Windows (Win+Shift+S) pide pantalla completa al shell y ponia
  // la barra a parpadear. No es un juego: se queda quieta.
  const esRecorte = RECORTE.test(proceso)
  // "busy" (quns 2) lo pone Windows para media docena de cosas, entre ellas el
  // recorte. No basta por si solo: la ventana de delante tiene que tapar el
  // monitor, o que el shell diga d3d/presentacion.
  // QUNS_APP (7) lo pone Windows para cualquier app de la tienda en primer plano,
  // incluido un video a pantalla completa. Antes se descartaba entero y el video
  // se quedaba con la barra flotando encima. Lo que no puede llevarse la barra
  // son los flyouts del shell (Inicio, busqueda, vista de tareas): eso ya lo
  // filtran esVentanaDeShell y menuInicio dentro de cubreMonitor.
  const juego = !esRecorte && (
    motivo === 'd3d' ||
    motivo === 'presentacion' ||
    cubreMonitor(datos)
  )
  const antesJuego = !!(antes && antes.pantallaCompleta === true)
  if (!antes || antesJuego !== datos.pantallaCompleta) {
    const decision = juego
      ? 'la barra se aparta'
      : (esRecorte ? 'recorte de pantalla, la barra se queda' : 'la barra se queda')
    registrar(`pantalla completa: ${datos.pantallaCompleta ? 'si' : 'no'} (${motivo}, quns ${datos.quns}, delante ${proceso || '?'}) -> ${decision}`)
  }
  if (!antes || antes.anclado !== datos.anclado) registrar(`anclado a la barra de tareas: ${datos.anclado ? 'si' : 'no'}`)

  // Un juego de verdad se queda en pantalla completa; un flyout del shell
  // (Inicio, busqueda, vista de tareas, miniatura de la barra) dura menos de un
  // segundo y no puede hacer parpadear el widget. Cuando la pista es "cubre el
  // monitor" (la que falla) se exige 1,5 s; d3d es fiable y basta medio segundo.
  // Para volver a mostrarla, en cambio, se hace rapido.
  const espera = juego
    ? (motivo === 'd3d' ? 400 : (motivo === 'presentacion' ? 700 : 1500))
    : 250
  if (esperaJuego) clearTimeout(esperaJuego)
  esperaJuego = setTimeout(() => {
    esperaJuego = null
    if (juego === ocultoPorJuego) return
    ocultoPorJuego = juego
    aplicarVisibilidad()
  }, espera)
}

// La ventana de delante tapa el monitor entero. El vigilante manda el rectangulo
// y el del monitor, asi que no hace falta creerselo: se compara aqui.
//
// OJO: las ventanas del propio Windows (menu Inicio, buscador, escritorio) tambien
// tapan el monitor. Sin esta exclusion, pulsar la tecla Windows hacia desaparecer
// la barra. Es la misma lista que usa tools\vigilante\Programa.cs.
const PROCESOS_SHELL = new Set([
  'explorer', 'StartMenuExperienceHost', 'SearchHost', 'SearchApp', 'ShellExperienceHost', 'TextInputHost'
])
const CLASES_SHELL = new Set([
  'Progman', 'WorkerW', 'Shell_TrayWnd', 'Shell_SecondaryTrayWnd', 'Windows.UI.Core.CoreWindow'
])

function esVentanaDeShell(datos) {
  return CLASES_SHELL.has(String(datos.primero || '')) || PROCESOS_SHELL.has(String(datos.proceso || ''))
}

function cubreMonitor(datos) {
  if (esVentanaDeShell(datos)) return false
  if (datos.menuInicio === true) return false
  const r = datos.rect
  const m = datos.monitor
  if (!Array.isArray(r) || !Array.isArray(m) || r.length < 4 || m.length < 4) return false
  return r[0] <= m[0] + 1 && r[1] <= m[1] + 1 && r[2] >= m[2] - 1 && r[3] >= m[3] - 1
}

// ---------- Bandeja ----------

function icono() {
  try {
    const imagen = nativeImage.createFromPath(path.join(__dirname, '..', 'build', 'icono.png'))
    return imagen.isEmpty() ? nativeImage.createEmpty() : imagen.resize({ width: 16, height: 16 })
  } catch {
    return nativeImage.createEmpty()
  }
}

function crearBandeja() {
  try {
    bandeja = new Tray(icono())
    bandeja.setToolTip('Radio')
    bandeja.on('click', () => {
      mostrarBarra(true)
    })
    actualizarBandeja()
  } catch (error) {
    console.warn('Sin icono de bandeja:', error)
  }
}

function actualizarBandeja() {
  if (!bandeja || !estado) return
  const actual = estacionDe(estado.estacion)
  const t = textos(idiomaActual())
  const menu = Menu.buildFromTemplate([
    { label: `${estado.sonando ? t.pausar : t.reproducir} ${actual.nombre}`, click: () => mandar('play-pausa') },
    { label: t.siguiente, click: () => mandar('siguiente') },
    { label: t.anterior, click: () => mandar('anterior') },
    { type: 'separator' },
    { label: t.listaEmisoras, click: () => abrirPanel() },
    { label: t.ocultarBarra, click: () => alternarBarra() },
    { type: 'separator' },
    { label: t.salir, click: () => void salir() }
  ])
  bandeja.setContextMenu(menu)
  bandeja.setToolTip(`Radio · ${actual.nombre}`)
}

// ---------- Mandos ----------

// El estado que se manda a las ventanas Electron (barra/panel) y, en modo
// fondo, tambien a la ventana oculta del audio.
function enviarEstadoUI(ui) {
  if (ventanaPanel && !ventanaPanel.isDestroyed()) ventanaPanel.webContents.send('estado', ui)
  if (ventanaBarra && !ventanaBarra.isDestroyed()) ventanaBarra.webContents.send('estado', ui)
}

function aplicarAjuste(clave, valor) {
  // Solo se tocan las claves conocidas, y cada valor pasa por el saneado.
  if (typeof clave !== 'string') return { ok: false, motivo: 'ajuste-invalido' }
  estado.ajustes = sanearAjustes({ ...estado.ajustes, [clave]: valor })
  guardarPronto()
  actualizarBandeja()
  const ui = interfazUI({ catalogo: false })
  enviarEstadoUI(ui)
  registrar(`ajuste ${clave} = ${JSON.stringify(estado.ajustes[clave])} · idioma ${idiomaActual()}`)
  return { ok: true, ajustes: estado.ajustes, idioma: idiomaActual() }
}

function aplicarFavorito(indice) {
  // El panel manda el indice; aqui se guarda por URL. Un indice inventado no
  // puede convertir en favorita la emisora 0: se rechaza tal cual.
  if (!Number.isInteger(indice) || indice < 0 || indice >= TOTAL) {
    return { ok: false, motivo: 'indice-invalido' }
  }
  const emisora = estacionDe(indice)
  estado.favoritos = alternarFavorito(estado.favoritos, emisora.url)
  guardarPronto()
  const ui = interfazUI({ catalogo: false })
  enviarEstadoUI(ui)
  registrar(`${estado.favoritos.includes(emisora.url) ? 'favorito anadido' : 'favorito quitado'}: ${emisora.nombre}`)
  return { ok: true, favoritos: ui.favoritos }
}

// Todo lo que cambia el audio pasa por aqui y acaba en la barra, que es quien
// tiene el <audio>. Cuando la barra aplica el cambio, avisa con 'reportar'.
function mandar(tipo, datos) {
  if (!ventanaBarra || ventanaBarra.isDestroyed()) return { ok: false, motivo: 'sin-barra' }
  ventanaBarra.webContents.send('mando', { tipo, datos: datos || null })
  return { ok: true }
}

function aplicarReporte(datos) {
  if (!datos || typeof datos !== 'object') return
  const antes = `${estado.estacion}|${estado.sonando}|${estado.volumen}`
  estado.estacion = indiceValido(datos.estacion)
  estado.url = estacionDe(estado.estacion).url
  estado.sonando = datos.sonando === true
  if (datos.volumen !== undefined) estado.volumen = Math.round(Math.min(100, Math.max(0, Number(datos.volumen) || 0)))
  const despues = `${estado.estacion}|${estado.sonando}|${estado.volumen}`
  if (antes === despues) return
  guardarPronto()
  actualizarBandeja()
  // El catalogo entero no viaja en cada cambio: son 833 emisoras y el
  // deslizador de volumen manda decenas de avisos por segundo.
  enviarEstadoUI(interfazUI({ catalogo: false }))
  // El motivo lo manda la barra ('error', 'pause', 'ended', 'playing'...): sin el,
  // mañana no se distingue una pausa a mano de un stream que se cayo.
  const porque = datos.motivo ? ` · motivo ${datos.motivo}` : ''
  registrar(`emisora ${estado.estacion} ${estado.sonando ? 'sonando' : 'en pausa'} · volumen ${estado.volumen}${porque}`)
}

// ---------- Servidor local (modo --fondo) ----------

function datosServidor() {
  const ui = interfazUI({ catalogo: false })
  return {
    ...ui,
    textos: textos(ui.idioma),
    generoNombres: Object.fromEntries(CATALOGO_GENEROS.map((g) => [g.id, nombreGenero(ui.idioma, g.id)])),
    plataforma: process.platform,
    modo: 'fondo',
    servidor: { puerto: PUERTO_SERVIDOR }
  }
}

function datosCatalogoServidor() {
  const ui = interfazUI({ catalogo: true })
  // La extension del shell no lleva el diccionario de idiomas: recibe las
  // etiquetas y descripciones ya traducidas, igual que las pinta panel.js.
  const emisoras = ui.emisoras.map((e) => ({
    ...e,
    etiqueta: etiquetaEstacion(ui.idioma, e.etiqueta),
    descripcion: descripcionEstacion(ui.idioma, e)
  }))
  return {
    emisoras,
    generos: CATALOGO_GENEROS.map((g) => ({ id: g.id, total: g.total, nombre: nombreGenero(ui.idioma, g.id) })),
    total: ui.total,
    fechaCatalogo: ui.fechaCatalogo,
    idioma: ui.idioma,
    idiomas: ui.idiomas,
    favoritos: ui.favoritos,
    textos: textos(ui.idioma)
  }
}

function accionServidor(accion, datos = {}) {
  if (!estado) return { ok: false, motivo: 'sin-estado' }
  switch (accion) {
    case 'estado': return { ok: true }
    // En el motor de fondo el <audio> entiende 'reproducir' y 'pausar' sin
    // ambiguedad; 'alternar' se queda para el boton unico de la UI.
    // El estado se apunta en el acto para que la pildora no parpadee durante
    // el viaje de ida y vuelta; el 'reportar' del motor lo confirma despues.
    case 'play': {
      const resultado = mandar('reproducir')
      if (resultado.ok) {
        estado.sonando = true
        guardarPronto()
        enviarEstadoUI(interfazUI({ catalogo: false }))
      }
      return resultado
    }
    case 'pausa': {
      const resultado = mandar('pausar')
      if (resultado.ok) {
        estado.sonando = false
        guardarPronto()
        enviarEstadoUI(interfazUI({ catalogo: false }))
      }
      return resultado
    }
    case 'alternar': {
      const resultado = mandar('play-pausa')
      if (resultado.ok) {
        estado.sonando = !estado.sonando
        guardarPronto()
        enviarEstadoUI(interfazUI({ catalogo: false }))
      }
      return resultado
    }
    case 'siguiente': return mandar('siguiente')
    case 'anterior': return mandar('anterior')
    case 'elegir': {
      const indice = Number(datos.indice)
      if (!Number.isInteger(indice) || indice < 0 || indice >= TOTAL) {
        return { ok: false, motivo: 'indice-invalido' }
      }
      estado.estacion = indice
      estado.url = estacionDe(indice).url
      guardarPronto()
      const resultado = mandar('elegir', { indice })
      return { ...resultado, estacion: indice }
    }
    case 'volumen': {
      const valor = volumenValido(datos.valor)
      estado.volumen = valor
      guardarPronto()
      enviarEstadoUI(interfazUI({ catalogo: false }))
      const resultado = mandar('volumen', { valor })
      return { ...resultado, volumen: valor }
    }
    case 'favorito': return aplicarFavorito(Number(datos.indice))
    case 'ajustes': return aplicarAjuste(datos.clave, datos.valor)
    case 'idioma': return aplicarAjuste('idioma', datos.idioma)
    default: return { ok: false, motivo: 'accion-desconocida' }
  }
}

// Ventana oculta que solo existe para que Chromium tenga un <audio> real. Sin
// una ventana no hay reproduccion: el proceso principal de Electron no tiene
// motor de audio propio.
function crearAudioFondo() {
  ventanaBarra = new BrowserWindow({
    width: 320,
    height: 120,
    show: false,
    frame: false,
    transparent: true,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: false,
      backgroundThrottling: false,
      spellcheck: false
    }
  })
  ventanaBarra.loadURL('radio://app/fondo.html')
  ventanaBarra.webContents.on('did-finish-load', () => registrar('motor de audio de fondo listo'))
  ventanaBarra.webContents.on('render-process-gone', (_evento, detalle) => {
    registrar(`renderer del motor caido: ${detalle && detalle.reason}`)
    if (ventanaBarra && !ventanaBarra.isDestroyed()) ventanaBarra.reload()
  })
  ventanaBarra.on('closed', () => {
    ventanaBarra = null
    if (!cerrando) void salir()
  })
}

async function iniciarServidorLocal() {
  servidorLocal = crearServidor({
    puerto: PUERTO_SERVIDOR,
    alEstado: datosServidor,
    alCatalogo: datosCatalogoServidor,
    alAccion: accionServidor,
    registrar
  })
  try {
    await servidorLocal.escuchar()
  } catch (error) {
    servidorLocal = null
    registrar(`servidor: no se pudo abrir 127.0.0.1:${PUERTO_SERVIDOR}: ${error && error.message ? error.message : error}`)
    console.error(`Radio Taskbar: no se pudo abrir el puerto ${PUERTO_SERVIDOR}:`, error)
  }
}

async function salir() {
  cerrando = true
  registrar('app cerrada')
  if (estado) {
    try {
      await fsp.mkdir(path.dirname(rutaDatos()), { recursive: true })
      await fsp.writeFile(rutaDatos(), JSON.stringify(estado, null, 2), 'utf8')
    } catch (error) {
      console.error('No se pudo guardar al salir:', error)
    }
  }
  if (vigilante) vigilante.cerrar()
  if (bandeja) bandeja.destroy()
  if (servidorLocal) {
    try { await servidorLocal.cerrar() } catch { }
    servidorLocal = null
  }
  app.quit()
}

// ---------- Protocolo y arranque ----------

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
}

function registrarProtocolo() {
  protocol.handle('radio', async (peticion) => {
    try {
      const url = new URL(peticion.url)
      const relativa = decodeURIComponent(url.pathname).replace(/^\/+/, '')
      const destino = path.normalize(path.join(__dirname, relativa))
      if (destino !== __dirname && !destino.startsWith(__dirname + path.sep)) {
        return new Response('Prohibido', { status: 403 })
      }
      const contenido = await fsp.readFile(destino)
      return new Response(contenido, { headers: { 'content-type': TIPOS[path.extname(destino).toLowerCase()] || 'application/octet-stream' } })
    } catch {
      return new Response('No encontrado', { status: 404 })
    }
  })
}

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required')
// Windows decide por su cuenta si una ventana esta "ocluida" (tapada) y, si se
// equivoca con una transparente siempre-encima, DEJA DE PINTARLA: el contenido
// desaparece entero y vuelve al mover el raton o tocar algo, y al mover la
// ventana quedan restos del fotograma anterior. Es un falso positivo conocido
// de Chromium en Windows (electron#29280), y pasa hasta al abrir el recorte de
// pantalla encima. Se apaga ese calculo nativo sin pisar otras features.
const featuresApagadas = app.commandLine.getSwitchValue('disable-features')
app.commandLine.appendSwitch('disable-features',
  [featuresApagadas, 'CalculateNativeWinOcclusion'].filter(Boolean).join(','))
// La barra es siempre-encima y transparente. Windows/Chromium marca esa ventana
// como "ocluida" en cuanto algo la roza y deja de mandarle fotogramas: las
// animaciones bajaban a ~1 fps CON LA CPU CASI PARADA (3%), y no habia forma de
// verlo en el consumo. Estos interruptores apagan ese ahorro de energia: la
// barra pinta siempre. Cuesta poquisimo (tres barritas y una cinta de texto).
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows')
app.commandLine.appendSwitch('disable-renderer-backgrounding')
app.commandLine.appendSwitch('disable-background-timer-throttling')
app.setAppUserModelId('com.artem.radio.taskbar')
app.setName('Radio Taskbar')

protocol.registerSchemesAsPrivileged([
  { scheme: 'radio', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }
])

// ---------- IPC ----------

ipcMain.handle('estado:pedir', () => (estado ? interfazUI() : null))

ipcMain.handle('reportar', (_evento, datos) => {
  if (!estado) return { ok: false }
  aplicarReporte(datos)
  return { ok: true, estado: interfazUI() }
})

ipcMain.handle('mando', (_evento, tipo, datos) => {
  if (!estado) return { ok: false, motivo: 'sin-estado' }
  switch (tipo) {
    case 'panel:abrir': return { ok: abrirPanel() }
    case 'panel:cerrar': cerrarPanel(true); return { ok: true }
    case 'panel:alternar': alternarPanel(); return { ok: true }
    case 'ajustes': {
      if (!datos || typeof datos !== 'object') return { ok: false, motivo: 'ajuste-invalido' }
      return aplicarAjuste(datos.clave, datos.valor)
    }
    case 'favorito': return aplicarFavorito(Number(datos && datos.indice))
    case 'play-pausa':
    case 'siguiente':
    case 'anterior':
    case 'elegir':
    case 'volumen':
      return mandar(tipo, datos)
    default: return { ok: false, motivo: 'mando-desconocido' }
  }
})

ipcMain.handle('barra:mover-a', (_evento, x) => {
  if (!ventanaBarra || ventanaBarra.isDestroyed()) return
  const caja = cajaEn(Number(x), anchoActual())
  xBarra = caja.x
  ventanaBarra.setBounds(caja)
  estado.ventana.x = xBarra
  guardarPronto()
  colocarPanel()
})

ipcMain.handle('barra:metricas', () => {
  if (!ventanaBarra) return null
  const bounds = ventanaBarra.getBounds()
  return {
    x: bounds.x,
    y: bounds.y,
    ancho: bounds.width,
    alto: bounds.height,
    anchoBarra: anchoActual(),
    topBarra: topBarra(),
    panelAbierto,
    panel: ventanaPanel && !ventanaPanel.isDestroyed() ? ventanaPanel.getBounds() : null
  }
})

ipcMain.handle('barra:menu', () => {
  if (!ventanaBarra || ventanaBarra.isDestroyed()) return { ok: false }
  const actual = estacionDe(estado.estacion)
  const t = textos(idiomaActual())
  const menu = Menu.buildFromTemplate([
    { label: `${estado.sonando ? t.pausar : t.reproducir} ${actual.nombre}`, click: () => mandar('play-pausa') },
    { label: t.siguiente, click: () => mandar('siguiente') },
    { label: t.anterior, click: () => mandar('anterior') },
    { type: 'separator' },
    { label: t.listaEmisoras, click: () => abrirPanel() },
    { label: t.ocultarBarra, click: () => alternarBarra() },
    { type: 'separator' },
    { label: t.salir, click: () => void salir() }
  ])
  menu.popup({ window: ventanaBarra })
  return { ok: true }
})

function datosNativos() {
  return {
    ocultoPorJuego,
    ocultoPorUsuario,
    visible: ventanaBarra ? ventanaBarra.isVisible() : false,
    encima: ventanaBarra ? ventanaBarra.isAlwaysOnTop() : false,
    panelAbierto,
    panelVisible: ventanaPanel && !ventanaPanel.isDestroyed() ? ventanaPanel.isVisible() : false,
    panelMedida: ventanaPanel && !ventanaPanel.isDestroyed() ? ventanaPanel.getBounds() : null,
    vigilante: ultimoVigilante,
    emisoras: TOTAL
  }
}

ipcMain.handle('nativo', () => datosNativos())

// Gancho de pruebas: solo existe cuando la app corre con su cajon aislado.
// Fuerza "hay un juego delante" (=true), "no lo hay" (=false) o suelta (=null)
// para poder comprobar la capa sin que Windows tenga que dar el foco.
ipcMain.handle('prueba:juego', (_evento, valor) => {
  if (!process.env.RADIO_DATOS) return { ok: false }
  pruebaJuegoForzado = valor === null || valor === undefined ? null : valor === true
  if (esperaJuego) { clearTimeout(esperaJuego); esperaJuego = null }
  if (pruebaJuegoForzado !== null) ocultoPorJuego = pruebaJuegoForzado
  aplicarVisibilidad()
  return { ok: true, ...datosNativos() }
})

// ---------- Ciclo de vida ----------

const bloqueo = app.requestSingleInstanceLock()
if (!bloqueo) {
  app.quit()
} else {
  app.on('second-instance', () => {
    // En modo fondo no hay barra visible que enseñar: el motor ya esta vivo y
    // la UI es la extension del shell. En Windows, volver a pulsar el icono
    // sigue queriendo decir "enseñala".
    if (MODO_FONDO) return
    mostrarBarra(true)
  })

  app.whenReady().then(async () => {
    // El idioma del sistema, en orden de preferencia. getLocale() primero
    // porque es el que Windows tiene elegido para la interfaz.
    const preferidos = typeof app.getPreferredSystemLanguages === 'function' ? app.getPreferredSystemLanguages() : []
    idiomaSistema = resolverIdioma([app.getLocale(), ...preferidos])
    registrar(`idioma del sistema: ${app.getLocale()} -> ${idiomaSistema}`)
    await cargarEstado()
    registrarProtocolo()
    if (MODO_FONDO) {
      // Linux/GNOME: no se crea barra visible, ni bandeja, ni vigilante.exe.
      // Solo el motor de audio oculto y el servidor local para la extension.
      crearAudioFondo()
      await iniciarServidorLocal()
      registrar(`app iniciada en modo fondo (${process.platform}) · puerto ${PUERTO_SERVIDOR}`)
      registrar(`features apagadas: ${app.commandLine.getSwitchValue('disable-features') || '(ninguna)'}`)
      return
    }
    crearBarra()
    crearBandeja()
    registrar('app iniciada')
    registrar(`features apagadas: ${app.commandLine.getSwitchValue('disable-features') || '(ninguna)'}`)

    const alCambiarPantalla = () => {
      if (!ventanaBarra || ventanaBarra.isDestroyed()) return
      ventanaBarra.setBounds({ x: xPermitido(xBarra, anchoActual()), y: topBarra(), width: anchoActual(), height: ALTO_BARRA })
      colocarPanel()
    }

    powerMonitor.on('resume', () => {
      registrar('sistema despierta')
      alCambiarPantalla()
      reafirmarEncima()
    })
    powerMonitor.on('unlock-screen', () => {
      registrar('sesion desbloqueada')
      alCambiarPantalla()
      reafirmarEncima()
    })
    screen.on('display-metrics-changed', alCambiarPantalla)
    screen.on('display-added', alCambiarPantalla)
    screen.on('display-removed', alCambiarPantalla)
  })

  app.on('window-all-closed', () => {
    // La barra vive aunque no haya ventanas visibles.
  })

  app.on('before-quit', () => {
    if (!estado) return
    try {
      fs.mkdirSync(path.dirname(rutaDatos()), { recursive: true })
      fs.writeFileSync(rutaDatos(), JSON.stringify(estado, null, 2), 'utf8')
    } catch (error) {
      console.error('No se pudo guardar al cerrar:', error)
    }
  })
}
