// Motor de audio del modo --fondo.
//
// Es la version sin interfaz de barra.js: mismo <audio>, misma reconexion y
// mismas ordenes, pero no pinta nada. La ventana que lo contiene esta oculta;
// la UI de GNOME es la extension del shell, que habla con el servidor HTTP.
import { ESTACIONES, indiceSiguiente, indiceValido } from './logica.mjs'

const puente = window.puente
const audio = document.getElementById('audio')
audio.preload = 'none'

let estacion = 0
let volumen = 70
let idioma = 'es'
let arrancado = false

let quieroSonar = false
let ultimoDato = 0
let reintento = null
let intentosReintento = 0
const ESPERA_MAXIMA = 15000
const SILENCIO_MAXIMO = 12000

const historial = []
function anotar(que, datos) {
  historial.push({ que, ...(datos || {}), t: Date.now() })
  if (historial.length > 40) historial.shift()
}

function sonando() {
  return !audio.paused && audio.readyState > 1
}

function reportar(motivo) {
  anotar('reportar', { estacion, sonando: sonando(), volumen, motivo })
  void puente.reportar({ estacion, sonando: sonando(), volumen, motivo })
}

function ponerMeta() {
  const actual = ESTACIONES[indiceValido(estacion)]
  if ('mediaSession' in navigator && window.MediaMetadata) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: actual.nombre,
        artist: 'Radio Chill',
        album: actual.genero
      })
    } catch { }
  }
}

function pararReintento() {
  if (reintento) { clearTimeout(reintento); reintento = null }
}

function reintentar(motivo) {
  if (!quieroSonar || reintento) return
  intentosReintento += 1
  const espera = Math.min(ESPERA_MAXIMA, 700 * Math.pow(1.7, Math.min(intentosReintento - 1, 6)))
  anotar('reintento', { motivo, intentos: intentosReintento, espera: Math.round(espera) })
  reintento = setTimeout(() => {
    reintento = null
    if (!quieroSonar) return
    reproducir()
  }, espera)
}

function reproducir() {
  quieroSonar = true
  const actual = ESTACIONES[indiceValido(estacion)]
  audio.volume = volumen / 100
  audio.src = actual.url
  audio.load()
  ultimoDato = Date.now()
  const promesa = audio.play()
  if (promesa && promesa.catch) {
    promesa.catch((error) => {
      reportar()
      anotar('play-rechazado', { error: String((error && error.name) || error) })
      reintentar('play-rechazado')
    })
  }
  ponerMeta()
}

function pausar() {
  quieroSonar = false
  pararReintento()
  intentosReintento = 0
  audio.pause()
  reportar()
}

function alternar() {
  if (sonando()) pausar()
  else reproducir()
}

function elegir(indice, forzarSonar) {
  estacion = indiceValido(indice)
  anotar('elegir', { estacion, forzarSonar })
  if (forzarSonar || sonando()) reproducir()
  else reportar()
}

function mover(delta) {
  anotar('mover', { desde: estacion, delta })
  elegir(indiceSiguiente(estacion, delta), !audio.paused)
}

// ---------- Lo que llega del proceso principal ----------

function aplicarEstado(ui) {
  if (!ui) return
  const cambioEstacion = ui.estacion !== undefined && indiceValido(ui.estacion) !== estacion
  estacion = ui.estacion !== undefined ? indiceValido(ui.estacion) : estacion
  if (ui.idioma) idioma = ui.idioma
  if (ui.volumen !== undefined) {
    volumen = Math.round(Math.min(100, Math.max(0, Number(ui.volumen) || 0)))
    audio.volume = volumen / 100
  }
  if (cambioEstacion && !audio.paused) reproducir()
}

puente.alEstado(aplicarEstado)

puente.alMando(({ tipo, datos }) => {
  switch (tipo) {
    case 'play-pausa': alternar(); break
    case 'reproducir': reproducir(); break
    case 'pausar': pausar(); break
    case 'siguiente': mover(1); break
    case 'anterior': mover(-1); break
    case 'elegir': elegir(Number(datos && datos.indice), true); break
    case 'volumen': {
      const valor = Math.round(Math.min(100, Math.max(0, Number(datos && datos.valor) || 0)))
      volumen = valor
      audio.volume = valor / 100
      reportar()
      break
    }
    default: break
  }
})

// ---------- Eventos del audio ----------

audio.addEventListener('playing', () => {
  intentosReintento = 0
  ultimoDato = Date.now()
  pararReintento()
  reportar('playing')
})
audio.addEventListener('play', () => { reportar('play') })
audio.addEventListener('pause', () => {
  if (quieroSonar && Date.now() - ultimoDato > 2000) reintentar('pausa-externa')
  reportar('pause')
})
audio.addEventListener('waiting', () => { })
audio.addEventListener('stalled', () => { })
audio.addEventListener('ended', () => {
  reintentar('fin-del-stream')
  reportar('ended')
})
audio.addEventListener('error', () => {
  reintentar('error-de-stream')
  reportar('error')
})
audio.addEventListener('timeupdate', () => { ultimoDato = Date.now() })
audio.addEventListener('canplay', () => { ultimoDato = Date.now() })

function vigilarAudio() {
  setTimeout(vigilarAudio, 4000)
  if (!quieroSonar || reintento) return
  if (audio.readyState < 2 && Date.now() - ultimoDato > SILENCIO_MAXIMO) reintentar('silencio')
}
setTimeout(vigilarAudio, 4000)

if ('mediaSession' in navigator && navigator.mediaSession.setActionHandler) {
  try {
    navigator.mediaSession.setActionHandler('play', reproducir)
    navigator.mediaSession.setActionHandler('pause', pausar)
    navigator.mediaSession.setActionHandler('nexttrack', () => mover(1))
    navigator.mediaSession.setActionHandler('previoustrack', () => mover(-1))
  } catch { }
}

// Gancho de depuracion por si hace falta mirar el motor desde CDP.
window.__radio = {
  estado: () => ({ estacion, volumen, sonando: sonando(), nombre: ESTACIONES[indiceValido(estacion)].nombre, src: audio.src, paused: audio.paused, readyState: audio.readyState, idioma }),
  historial: () => historial.slice()
}

// ---------- Arranque ----------

async function arrancar() {
  const ui = await puente.pedirEstado()
  if (ui) {
    estacion = indiceValido(ui.estacion)
    idioma = ui.idioma || idioma
    volumen = Math.round(Math.min(100, Math.max(0, Number(ui.volumen) || 0)))
    audio.volume = volumen / 100
    const reanudar = !ui.ajustes || ui.ajustes.reanudar !== false
    if (ui.sonando === true && reanudar && !arrancado) {
      arrancado = true
      reproducir()
    }
  }
}

void arrancar()

