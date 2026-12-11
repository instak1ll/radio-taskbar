// La barra es la dueña del sonido: aqui vive el <audio>.
// El proceso principal guarda el estado y el panel manda ordenes, pero el que
// reproduce y el que sabe si suena algo es este archivo.
import { ESTACIONES, TOTAL, indiceSiguiente, indiceValido } from './logica.mjs'
import { textos, nombreGenero } from './idiomas.mjs'

const puente = window.puente
const audio = new Audio()
audio.preload = 'none'

let estacion = 0
let volumen = 70
let arrancado = false
let idioma = 'es'

// ---------- Red de seguridad del directo ----------
// Un stream en directo se corta solo: la red parpadea, el servidor cierra la
// conexion al cabo de un rato, cambia el dispositivo de audio de Windows...
// Antes de esto el <audio> se quedaba en pausa PARA SIEMPRE y habia que darle
// a play a mano: el usuario lo vive como "la radio se me ha pausado sola".
// Mientras quieroSonar sea true (la quiere oir el, no la ha pausado el), un
// vigilante vuelve a conectar con espera creciente. Una pausa a mano nunca se
// deshace sola: pausar() apaga quieroSonar antes de tocar el audio.
let quieroSonar = false
let ultimoDato = 0
let reintento = null
let intentosReintento = 0
const ESPERA_MAXIMA = 15000
const SILENCIO_MAXIMO = 12000

// Rastro de lo que va pasando, para que una prueba pueda decir POR QUE una
// emisora cambio sola. Se guarda solo lo ultimo.
const historial = []
function anotar(que, datos) {
  historial.push({ que, ...(datos || {}), t: Date.now() })
  if (historial.length > 40) historial.shift()
}

const el = {
  barra: document.getElementById('barra'),
  play: document.getElementById('play'),
  playIcono: document.getElementById('playIcono'),
  nombre: document.getElementById('nombre'),
  pista: document.getElementById('pista'),
  nombreTexto: document.getElementById('nombreTexto'),
  nombreEco: document.getElementById('nombreEco'),
  anterior: document.getElementById('anterior'),
  siguiente: document.getElementById('siguiente'),
  lista: document.getElementById('lista'),
  volumen: document.getElementById('volumen'),
  vol: document.getElementById('vol')
}

const ICONO_PLAY = '<path d="M8 5v14l11-7z"/>'
const ICONO_PAUSA = '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>'

// El latido y la cinta del nombre los mueve el compositor con CSS (barra.html):
// aqui solo se encienden o apagan con la clase 'sonando'. Con timers de JS el
// hilo principal los atrasaba y se veian a tirones.

function sonando() {
  return !audio.paused && audio.readyState > 1
}

// En la barra caben unas pocas letras. Si el nombre es mas largo, se desliza
// en cinta: el texto se duplica y el compositor mueve #pista de 0 a -50%, asi
// que el bucle no se corta ni depende de lo liado que este el hilo principal.
// La duracion sale de medir el texto de verdad, no de contar letras.
const LETRAS_NOMBRE = 4
const VELOCIDAD_CINTA = 30 // px por segundo
let nombrePintado = ''

function pintarNombre(texto) {
  const t = String(texto || 'Radio')
  if (t === nombrePintado) return
  nombrePintado = t
  if (t.length <= LETRAS_NOMBRE) {
    el.nombre.classList.remove('cinta')
    el.nombreEco.textContent = ''
    el.nombreTexto.textContent = t
    return
  }
  const ciclo = t + ' · '
  el.nombreTexto.textContent = ciclo
  el.nombreEco.textContent = ciclo
  // Se quita y se vuelve a poner para que arranque desde el principio, y no
  // continue a medias de la cinta de la emisora anterior.
  el.nombre.classList.remove('cinta')
  void el.pista.offsetWidth
  el.nombre.classList.add('cinta')
  const ancho = el.nombreTexto.getBoundingClientRect().width || ciclo.length * 7
  el.pista.style.animationDuration = `${Math.max(6, Math.round(ancho / VELOCIDAD_CINTA))}s`
}

function pintar() {
  const activa = sonando()
  const t = textos(idioma)
  el.barra.classList.toggle('sonando', activa)
  el.barra.classList.toggle('apagada', !activa)
  el.playIcono.innerHTML = activa ? ICONO_PAUSA : ICONO_PLAY
  el.play.setAttribute('aria-label', activa ? t.pausar : t.reproducir)
  el.play.title = activa ? t.pausar : t.reproducir
  // Los tooltips de la barra tambien son interfaz: se repintan con el idioma.
  // Antes solo se ponia el de play, y al cambiar a ingles estos cuatro seguian
  // en castellano hasta reiniciar (o para siempre).
  el.anterior.title = t.anterior
  el.anterior.setAttribute('aria-label', t.anterior)
  el.siguiente.title = t.siguiente
  el.siguiente.setAttribute('aria-label', t.siguiente)
  el.lista.title = t.listaEmisoras
  el.lista.setAttribute('aria-label', t.listaEmisoras)
  el.volumen.title = `${t.volumen} · ${t.ruedaVolumen}`
  el.vol.setAttribute('aria-label', t.volumen)
  const actual = ESTACIONES[indiceValido(estacion)]
  pintarNombre(actual.nombre)
  el.barra.title = `${actual.nombre} · ${nombreGenero(idioma, actual.genero)}\n${t.menuAyuda}`
  // El deslizador no se toca mientras el usuario lo esta arrastrando.
  if (document.activeElement !== el.vol) el.vol.value = String(volumen)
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
        album: nombreGenero(idioma, actual.genero)
      })
    } catch { }
  }
}

function pararReintento() {
  if (reintento) { clearTimeout(reintento); reintento = null }
}

// Espera creciente: 0,7 s, 1,2 s, 2 s... hasta 15 s. Un corte de red de dos
// segundos se recupera casi sin que se note. Un servidor caido no se martillea.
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
  // Se cuenta como "recien pedido": el vigilante le da margen antes de volver
  // a quejarse de silencio, o se pisaria con la propia carga del stream.
  ultimoDato = Date.now()
  const promesa = audio.play()
  if (promesa && promesa.catch) {
    promesa.catch((error) => {
      pintar()
      reportar()
      // Un play() rechazado no siempre dispara 'error' (pasa cuando Windows
      // cambia de dispositivo de audio). Se pide reintento explicitamente.
      anotar('play-rechazado', { error: String((error && error.name) || error) })
      reintentar('play-rechazado')
    })
  }
  ponerMeta()
}

function pausar() {
  // Primero se apaga el deseo, despues el audio: asi el evento 'pause' que
  // dispara audio.pause() ya sabe que esta pausa la ha pedido el usuario.
  quieroSonar = false
  pararReintento()
  intentosReintento = 0
  audio.pause()
  pintar()
  reportar()
}

function alternar() {
  if (sonando()) pausar()
  else reproducir()
}

function elegir(indice, forzarSonar) {
  estacion = indiceValido(indice)
  anotar('elegir', { estacion, forzarSonar })
  pintar()
  if (forzarSonar || sonando()) reproducir()
  else reportar()
}

function mover(delta) {
  anotar('mover', { desde: estacion, delta })
  // "En marcha" no es lo mismo que "sonando": mientras un stream carga,
  // readyState es 0 y paused ya es false. Si se mira sonando(), al cambiar de
  // emisora con el stream cargando el nombre cambia y el sonido no.
  elegir(indiceSiguiente(estacion, delta), !audio.paused)
}

// ---------- Lo que llega del proceso principal ----------

function aplicarEstado(ui) {
  if (!ui) return
  const cambioEstacion = ui.estacion !== undefined && indiceValido(ui.estacion) !== estacion
  anotar('estado', { pedia: ui.estacion, tenia: estacion, cambioEstacion, sonando: ui.sonando })
  estacion = ui.estacion !== undefined ? indiceValido(ui.estacion) : estacion
  if (ui.idioma) idioma = ui.idioma
  if (ui.volumen !== undefined) {
    volumen = Math.round(Math.min(100, Math.max(0, Number(ui.volumen) || 0)))
    audio.volume = volumen / 100
  }
  // Si el panel cambia de emisora, la barra tiene que sonar esa. Se mira si el
  // audio esta en marcha (paused), no si ya suena: un stream que carga tiene
  // readyState 0 y aun asi el usuario quiere oir la nueva.
  if (cambioEstacion && !audio.paused) reproducir()
  pintar()
}

puente.alEstado(aplicarEstado)

puente.alMando(({ tipo, datos }) => {
  switch (tipo) {
    case 'play-pausa': alternar(); break
    case 'siguiente': mover(1); break
    case 'anterior': mover(-1); break
    case 'elegir': elegir(Number(datos && datos.indice), true); break
    case 'volumen': {
      const valor = Math.round(Math.min(100, Math.max(0, Number(datos && datos.valor) || 0)))
      volumen = valor
      audio.volume = valor / 100
      pintar()
      reportar()
      break
    }
    default: break
  }
})

// ---------- Arrastre ----------
// Se arrastra desde el fondo de la pildora, nunca desde un boton. Y NO se usa
// -webkit-app-region: eso deja que Windows mueva la ventana en las dos
// direcciones y la barra se escapa de la barra de tareas. Aqui solo se pide el
// cambio de X: la Y la fija el proceso principal, siempre pegada abajo.
let arrastre = null
let rafArrastre = 0
let xArrastre = 0

el.barra.addEventListener('pointerdown', async (evento) => {
  if (evento.target.closest('button, input')) return
  evento.preventDefault()
  const posicion = await puente.metricas()
  if (!posicion) return
  arrastre = { inicio: evento.screenX, base: posicion.x, id: evento.pointerId }
  xArrastre = evento.screenX
  el.barra.setPointerCapture(evento.pointerId)
})

el.barra.addEventListener('pointermove', (evento) => {
  if (!arrastre) return
  // Un solo mando por fotograma: antes se mandaba uno por cada evento de raton
  // (mas de 120 por segundo) y el proceso principal no daba abasto a mover la
  // ventana y consultar la pantalla en cada uno. El arrastre iba a tirones y,
  // de paso, se comia el hilo que pinta el latido y la cinta.
  xArrastre = evento.screenX
  if (rafArrastre) return
  rafArrastre = requestAnimationFrame(() => {
    rafArrastre = 0
    if (!arrastre) return
    const delta = xArrastre - arrastre.inicio
    if (Math.abs(delta) >= 1) void puente.moverA(arrastre.base + delta)
  })
})

function terminarArrastre(evento) {
  if (!arrastre) return
  arrastre = null
  if (rafArrastre) { cancelAnimationFrame(rafArrastre); rafArrastre = 0 }
  if (el.barra.hasPointerCapture(evento.pointerId)) el.barra.releasePointerCapture(evento.pointerId)
}

el.barra.addEventListener('pointerup', terminarArrastre)
el.barra.addEventListener('pointercancel', terminarArrastre)

function ponerVolumen(valor) {
  const nuevo = Math.round(Math.min(100, Math.max(0, Number(valor) || 0)))
  if (nuevo === volumen) return
  volumen = nuevo
  audio.volume = nuevo / 100
  el.vol.value = String(nuevo)
  pintar()
  reportar()
}

// ---------- Botones ----------

el.play.addEventListener('click', alternar)
el.anterior.addEventListener('click', () => mover(-1))
el.siguiente.addEventListener('click', () => mover(1))
el.lista.addEventListener('click', () => { void puente.mando('panel:alternar') })

el.vol.addEventListener('input', () => ponerVolumen(Number(el.vol.value)))
// La rueda del raton encima de la barra tambien sube y baja el volumen.
el.barra.addEventListener('wheel', (evento) => {
  evento.preventDefault()
  ponerVolumen(volumen + (evento.deltaY < 0 ? 5 : -5))
}, { passive: false })
el.barra.addEventListener('contextmenu', (evento) => {
  evento.preventDefault()
  void puente.menu()
})

document.addEventListener('keydown', (evento) => {
  const destino = evento.target
  if (destino && (destino.tagName === 'INPUT' || destino.tagName === 'TEXTAREA')) return
  if (evento.code === 'Space') { evento.preventDefault(); alternar() }
  else if (evento.code === 'ArrowRight') { evento.preventDefault(); mover(1) }
  else if (evento.code === 'ArrowLeft') { evento.preventDefault(); mover(-1) }
})

// ---------- Eventos del audio ----------

audio.addEventListener('playing', () => {
  // Llego audio de verdad: se cerro el bucle de reintentos.
  intentosReintento = 0
  ultimoDato = Date.now()
  pararReintento()
  pintar()
  reportar('playing')
})
audio.addEventListener('play', () => { pintar(); reportar('play') })
audio.addEventListener('pause', () => {
  // Cuidado: audio.load() (cada vez que se pide una emisora) aborta lo que
  // sonaba y dispara un 'pause' NUESTRO. Si se tomara por un corte, se
  // reintentaria en bucle contra un stream que solo estaba cargando. Por eso
  // solo cuenta como externo si ha pasado un rato desde que pedimos el stream.
  if (quieroSonar && Date.now() - ultimoDato > 2000) reintentar('pausa-externa')
  pintar()
  reportar('pause')
})
audio.addEventListener('waiting', () => { pintar() })
audio.addEventListener('stalled', () => { pintar() })
audio.addEventListener('ended', () => {
  // Un directo no "termina" nunca: esto es el servidor cerrando la conexión.
  reintentar('fin-del-stream')
  pintar()
  reportar('ended')
})
audio.addEventListener('error', () => {
  reintentar('error-de-stream')
  pintar()
  reportar('error')
})
// El latido real de la conexión: mientras lleguen fotogramas de tiempo, hay datos.
audio.addEventListener('timeupdate', () => { ultimoDato = Date.now() })
audio.addEventListener('canplay', () => { ultimoDato = Date.now() })

// Vigilante: cubre los cortes que no avisan con ningún evento. Si el usuario
// quiere radio y llevamos SILENCIO_MAXIMO sin que entre un solo byte, se
// vuelve a conectar. Cada 4 s, que es barato y reacciona rápido.
// Se reprograma solo con setTimeout: la regla del proyecto veta setInterval en
// la barra porque era lo que animaba a 1 fps, y esto no anima nada.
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

// ---------- Gancho de pruebas ----------
// La prueba viva necesita ver lo que el <audio> esta haciendo de verdad.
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
    pintar()
    // Si se cerro la app con la radio puesta, sigue donde estaba, salvo que el
    // usuario haya apagado "Reanudar al abrir" en Ajustes.
    const reanudar = !ui.ajustes || ui.ajustes.reanudar !== false
    if (ui.sonando === true && reanudar && !arrancado) {
      arrancado = true
      reproducir()
    }
  } else {
    pintar()
  }
}

void arrancar()
