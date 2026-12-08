// Generador del catalogo de emisoras de Radio Taskbar.
//
// Junta tres fuentes publicas, las ordena por genero y COMPRUEBA una a una que
// el stream responde de verdad antes de meterla en la app:
//
//   1. La lista oficial de canales de SomaFM (channels.json).
//   2. Una lista corta escrita a mano: FIP, Radio France, Radio Swiss, Radio
//      Paradise, KEXP, NTS y unas cuantas espanolas.
//   3. El directorio publico radio-browser.info, consultado por etiqueta y
//      ordenado por votos (los primeros de cada genero).
//
// Lo que no contesta, lo que devuelve HTML, lo que es http (contenido mixto) o
// lo que se repite, se queda fuera. El resultado va a src/emisoras.mjs.
//
// Uso: node tools/catalogo.mjs
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const UA = 'RadioTaskbar/2.0 (https://github.com/instak1ll/radio-taskbar)'
const MINIMO_POR_GENERO = 4
const MAXIMO_POR_GENERO = 50
const CANDIDATOS_POR_GENERO = 80
const CONCURRENCIA = 24
const ESPERA_MS = 8000

// ---------- Generos ----------
// El orden manda: asi se pintan las tarjetas y asi se recorre la lista con los
// botones de la barra (siguiente/anterior se quedan dentro del genero).
const GENEROS = [
  { id: 'chillout', nombre: 'Chillout', descripcion: 'Chill, downtempo y electrónica suave', tags: ['chillout', 'chill', 'downtempo', 'relax'] },
  { id: 'ambient', nombre: 'Ambient', descripcion: 'Drones, texturas y música de fondo', tags: ['ambient', 'space music', 'drone'] },
  { id: 'lounge', nombre: 'Lounge', descripcion: 'Lounge, bossa y cocktail', tags: ['lounge', 'bossanova', 'bossa nova', 'easy listening'] },
  { id: 'jazz', nombre: 'Jazz', descripcion: 'Jazz clásico, smooth y contemporáneo', tags: ['jazz', 'smooth jazz'] },
  { id: 'clasica', nombre: 'Clásica', descripcion: 'Sinfónica, ópera y piano', tags: ['classical', 'opera'] },
  { id: 'electronica', nombre: 'Electrónica', descripcion: 'Electrónica, IDM y experimental', tags: ['electronic', 'electronica'] },
  { id: 'house', nombre: 'House y techno', descripcion: 'Club, house, techno y dance', tags: ['house', 'techno', 'dance'] },
  { id: 'rock', nombre: 'Rock', descripcion: 'Rock, metal y clásicos del género', tags: ['rock', 'metal'] },
  { id: 'pop', nombre: 'Pop', descripcion: 'Pop, hits y listas de éxitos', tags: ['pop', 'pop music', 'top 40', 'hits'] },
  { id: 'indie', nombre: 'Indie y alternativa', descripcion: 'Indie, alternativa y sonidos nuevos', tags: ['indie', 'alternative'] },
  { id: 'hiphop', nombre: 'Hip hop y R&B', descripcion: 'Rap, hip hop, R&B y urban', tags: ['hip hop', 'rap', 'rnb', 'r&b'] },
  { id: 'soul', nombre: 'Soul y funk', descripcion: 'Soul, funk, disco y groove', tags: ['soul', 'funk', 'disco'] },
  { id: 'world', nombre: 'World y latina', descripcion: 'Músicas del mundo y latina', tags: ['world', 'latin', 'world music'] },
  { id: 'reggae', nombre: 'Reggae y dub', descripcion: 'Reggae, dub, ska y dancehall', tags: ['reggae', 'dub'] },
  { id: 'folk', nombre: 'Folk y acústica', descripcion: 'Folk, cantautores y acústico', tags: ['folk', 'acoustic'] },
  { id: 'blues', nombre: 'Blues', descripcion: 'Blues, rhythm and blues y boogie', tags: ['blues', 'rhythm and blues', 'boogie'] },
  { id: 'country', nombre: 'Country y americana', descripcion: 'Country, americana y bluegrass', tags: ['country', 'americana'] },
  { id: 'oldies', nombre: 'Oldies y clásicos', descripcion: 'De los 60 a los 90 y clásicos de siempre', tags: ['oldies', '60s', '70s', '80s', '90s'] },
  { id: 'bandas', nombre: 'Bandas sonoras', descripcion: 'Cine, series y videojuegos', tags: ['soundtrack', 'soundtracks', 'film music', 'game music', 'score'] }
]

// Etiqueta de las fuentes -> genero. Sirve para colocar los canales de SomaFM,
// cuyo campo genre es una lista separada por barras.
const MAPA_TAG = new Map()
for (const genero of GENEROS) {
  for (const tag of genero.tags) MAPA_TAG.set(tag.toLowerCase(), genero.id)
}
MAPA_TAG.set('chill', 'chillout')
MAPA_TAG.set('downtempo', 'chillout')
MAPA_TAG.set('eclectic', 'indie')
MAPA_TAG.set('americana', 'country')
MAPA_TAG.set('jazz fusion', 'jazz')
MAPA_TAG.set('bossa nova', 'lounge')
MAPA_TAG.set('latin jazz', 'jazz')
MAPA_TAG.set('space music', 'ambient')
MAPA_TAG.set('drone', 'ambient')
MAPA_TAG.set('synthwave', 'electronica')
MAPA_TAG.set('chiptune', 'bandas')
MAPA_TAG.set('video game music', 'bandas')

// ---------- Lista escrita a mano ----------
// Las que el usuario ya tenia, mas las que se probaron para esta version.
const CURADO = [
  { nombre: 'FIP', genero: 'jazz', etiqueta: 'Radio France', descripcion: 'La radio pública francesa: jazz, soul y descubrimientos', url: 'https://icecast.radiofrance.fr/fip-midfi.mp3' },
  { nombre: 'FIP Jazz', genero: 'jazz', etiqueta: 'Radio France', descripcion: 'Solo jazz, del clásico al contemporáneo', url: 'https://icecast.radiofrance.fr/fipjazz-midfi.mp3' },
  { nombre: 'FIP Groove', genero: 'soul', etiqueta: 'Radio France', descripcion: 'Soul, funk y groove tranquilo sin interrupciones', url: 'https://icecast.radiofrance.fr/fipgroove-midfi.mp3' },
  { nombre: 'FIP Rock', genero: 'rock', etiqueta: 'Radio France', descripcion: 'Rock en todas sus épocas, sin anuncios', url: 'https://icecast.radiofrance.fr/fiprock-midfi.mp3' },
  { nombre: 'FIP World', genero: 'world', etiqueta: 'Radio France', descripcion: 'Músicas del mundo elegidas una a una', url: 'https://icecast.radiofrance.fr/fipworld-midfi.mp3' },
  { nombre: 'FIP Electro', genero: 'electronica', etiqueta: 'Radio France', descripcion: 'Electrónica de baile y de sofá', url: 'https://icecast.radiofrance.fr/fipelectro-midfi.mp3' },
  { nombre: 'FIP Hip-Hop', genero: 'hiphop', etiqueta: 'Radio France', descripcion: 'Rap y hip hop de los dos lados del Atlántico', url: 'https://icecast.radiofrance.fr/fiphiphop-midfi.mp3' },
  { nombre: 'FIP Reggae', genero: 'reggae', etiqueta: 'Radio France', descripcion: 'Reggae, dub y raíces jamaicanas', url: 'https://icecast.radiofrance.fr/fipreggae-midfi.mp3' },
  { nombre: 'FIP Metal', genero: 'rock', etiqueta: 'Radio France', descripcion: 'Metal en todas sus ramas', url: 'https://icecast.radiofrance.fr/fipmetal-midfi.mp3' },
  { nombre: 'FIP Pop', genero: 'pop', etiqueta: 'Radio France', descripcion: 'Pop francesa e internacional', url: 'https://icecast.radiofrance.fr/fipnouveautes-midfi.mp3' },
  { nombre: 'France Musique', genero: 'clasica', etiqueta: 'Radio France', descripcion: 'Clásica, ópera y música de cámara', url: 'https://icecast.radiofrance.fr/francemusique-midfi.mp3' },
  { nombre: 'Radio Swiss Jazz', genero: 'jazz', etiqueta: 'SRG SSR', descripcion: 'Jazz suizo e internacional las 24 horas', url: 'https://livestreaming-node-1.srg-ssr.ch/srgssr/rsj/mp3/128' },
  { nombre: 'Radio Swiss Pop', genero: 'pop', etiqueta: 'SRG SSR', descripcion: 'Pop suiza de los 80 hasta hoy', url: 'https://livestreaming-node-2.srg-ssr.ch/srgssr/rsp/mp3/128' },
  { nombre: 'Radio Paradise', genero: 'pop', etiqueta: 'Radio Paradise', descripcion: 'Rock, pop y folk elegidos por humanos', url: 'https://stream.radioparadise.com/aac-320' },
  { nombre: 'Radio Paradise Mellow', genero: 'chillout', etiqueta: 'Radio Paradise', descripcion: 'Selección tranquila de rock, folk y electrónica', url: 'https://stream.radioparadise.com/mellow-192' },
  { nombre: 'Radio Paradise Rock', genero: 'rock', etiqueta: 'Radio Paradise', descripcion: 'Solo rock, del clásico al alternativo', url: 'https://stream.radioparadise.com/rock-192' },
  { nombre: 'Radio Paradise Global', genero: 'world', etiqueta: 'Radio Paradise', descripcion: 'World music mezclada con electrónica', url: 'https://stream.radioparadise.com/global-192' },
  { nombre: 'Radio Paradise Eclectic', genero: 'indie', etiqueta: 'Radio Paradise', descripcion: 'Lo que no cabe en las otras: rarezas y mezclas', url: 'https://stream.radioparadise.com/eclectic-192' },
  { nombre: 'KEXP', genero: 'indie', etiqueta: 'KEXP', descripcion: 'La radio independiente de Seattle, en directo', url: 'https://kexp.streamguys1.com/kexp160.aac' },
  { nombre: 'NTS Radio 1', genero: 'indie', etiqueta: 'NTS', descripcion: 'La emisora de Londres: sesiones y rarezas', url: 'https://stream-relay-geo.ntslive.net/stream' },
  { nombre: 'NTS Radio 2', genero: 'electronica', etiqueta: 'NTS', descripcion: 'El segundo canal de NTS: club y experimental', url: 'https://stream-relay-geo.ntslive.net/stream2' },
  { nombre: 'Venice Classic Radio', genero: 'clasica', etiqueta: 'Venice Classic', descripcion: 'Clásica veneciana con sonido cuidado', url: 'https://uk2.streamingpulse.com/ssl/vcr1' },
  { nombre: 'Classic FM', genero: 'clasica', etiqueta: 'Global', descripcion: 'La clásica más escuchada del Reino Unido', url: 'https://media-ssl.musicradio.com/ClassicFMMP3' },
  { nombre: 'Smooth Chill', genero: 'chillout', etiqueta: 'Global', descripcion: 'Chill y downtempo sin sobresaltos', url: 'https://media-ssl.musicradio.com/ChillMP3' },
  { nombre: 'Smooth Jazz', genero: 'jazz', etiqueta: 'Global', descripcion: 'Jazz suave para trabajar o leer', url: 'https://media-ssl.musicradio.com/SmoothJazzMP3' },
  { nombre: 'Jazz Radio', genero: 'jazz', etiqueta: 'Jazz Radio', descripcion: 'Jazz, soul y lounge desde París', url: 'https://jazzradio.ice.infomaniak.ch/jazzradio-high.mp3' },
  { nombre: 'Nightride FM', genero: 'electronica', etiqueta: 'Nightride', descripcion: 'Synthwave y retrowave toda la noche', url: 'https://stream.nightride.fm/nightride.mp3' },
  { nombre: 'LOS40', genero: 'pop', etiqueta: 'España', descripcion: 'Los éxitos del momento en España', url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/LOS40.mp3' },
  { nombre: 'LOS40 Classic', genero: 'oldies', etiqueta: 'España', descripcion: 'Los clásicos de LOS40, de los 80 en adelante', url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/LOS40_CLASSIC.mp3' },
  { nombre: 'Cadena Dial', genero: 'pop', etiqueta: 'España', descripcion: 'Pop y música en español', url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/CADENADIAL.mp3' },
  { nombre: 'Rock FM', genero: 'rock', etiqueta: 'España', descripcion: 'El rock de siempre, en español e inglés', url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/ROCKFM.mp3' }
]

// ---------- Utilidades ----------

function limpiarNombre(texto) {
  let limpio = String(texto || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    // "SomaFM Groove Salad" es Groove Salad
    .replace(/^somafm[\s:·-]+/i, '')
    // "Groove Salad (128k MP3)", "Chill (320 kbps AAC)", "[64k]"
    .replace(/\s*[([/]\s*\d{2,3}\s*k(?:b(?:it)?s?)?\s*(?:mp3|aac\+?|ogg|opus|flac)?\s*[)\]\/]/gi, '')
    .replace(/\s*[-–·]\s*\d{2,3}\s*k(?:b(?:it)?s?)?\s*(?:mp3|aac\+?|ogg|opus|flac)\b/gi, '')
    .replace(/\b\d{2,3}\s*kbps\b/gi, '')
    .replace(/\b\d{2,3}\s*k\s*(?:mp3|aac\+?|ogg|opus|flac)\b/gi, '')
    .replace(/\b(?:mp3|aac\+?|ogg|opus|flac)\s*$/gi, '')
    // "Rock Mix FLAC", "Mellow Mix 320k AAC": el mismo canal con otro envase
    .replace(/\s+(?:mix\s+)?(?:flac|lossless)\s*$/gi, '')
    .replace(/\s+mix\s*$/gi, '')
    .replace(/[\s\-–·|]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (limpio.length < 2) limpio = String(texto || '').replace(/\s+/g, ' ').trim()
  // Nombres kilometricos de radio-browser: se cortan por palabra, con puntos suspensivos.
  if (limpio.length > 52) {
    const corte = limpio.lastIndexOf(' ', 52)
    limpio = (corte > 24 ? limpio.slice(0, corte) : limpio.slice(0, 52)).trim() + '…'
  }
  return limpio
}

function normalizarUrl(texto) {
  try {
    const url = new URL(String(texto || '').trim())
    if (!/^https?:$/.test(url.protocol)) return null
    url.hash = ''
    return url.toString()
  } catch {
    return null
  }
}

function claveUrl(url) {
  try {
    const u = new URL(url)
    const ruta = u.pathname.replace(/\/+$/, '')
    return `${u.hostname.toLowerCase()}${ruta}${u.search}`
  } catch {
    return url
  }
}

function claveNombre(nombre) {
  return nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '')
}

async function pedir(url, opciones = {}) {
  const respuesta = await fetch(url, {
    headers: { 'user-agent': UA, accept: 'application/json,text/plain,*/*' },
    redirect: 'follow',
    signal: AbortSignal.timeout(opciones.espera || 25000)
  })
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status} en ${url}`)
  return opciones.binario ? respuesta : respuesta.text()
}

const PAISES = {
  'spain': 'España', 'france': 'Francia', 'united states': 'Estados Unidos', 'united states of america': 'Estados Unidos',
  'germany': 'Alemania', 'united kingdom': 'Reino Unido', 'italy': 'Italia', 'mexico': 'México', 'argentina': 'Argentina',
  'colombia': 'Colombia', 'chile': 'Chile', 'brazil': 'Brasil', 'netherlands': 'Países Bajos', 'canada': 'Canadá',
  'japan': 'Japón', 'portugal': 'Portugal', 'belgium': 'Bélgica', 'switzerland': 'Suiza', 'austria': 'Austria',
  'sweden': 'Suecia', 'norway': 'Noruega', 'denmark': 'Dinamarca', 'finland': 'Finlandia', 'poland': 'Polonia',
  'greece': 'Grecia', 'ireland': 'Irlanda', 'australia': 'Australia', 'new zealand': 'Nueva Zelanda',
  'russia': 'Rusia', 'russian federation': 'Rusia', 'ukraine': 'Ucrania', 'turkey': 'Turquía', 'india': 'India', 'china': 'China', 'korea': 'Corea',
  'south korea': 'Corea', 'peru': 'Perú', 'uruguay': 'Uruguay', 'venezuela': 'Venezuela', 'ecuador': 'Ecuador',
  'cuba': 'Cuba', 'dominican republic': 'República Dominicana', 'puerto rico': 'Puerto Rico', 'czech republic': 'Chequia',
  'hungary': 'Hungría', 'romania': 'Rumanía', 'bulgaria': 'Bulgaria', 'croatia': 'Croacia', 'serbia': 'Serbia',
  'israel': 'Israel', 'south africa': 'Sudáfrica', 'nigeria': 'Nigeria', 'egypt': 'Egipto', 'morocco': 'Marruecos',
  'indonesia': 'Indonesia', 'philippines': 'Filipinas', 'thailand': 'Tailandia', 'vietnam': 'Vietnam', 'singapore': 'Singapur'
}

function paisBonito(pais) {
  const clave = String(pais || '').trim().toLowerCase().replace(/^the\s+/, '')
  if (!clave) return 'internet'
  if (PAISES[clave]) return PAISES[clave]
  // "United Kingdom Of Great Britain And Northern Ireland" y parientes largos
  const corto = clave.split(/\s+of\s+/)[0]
  if (PAISES[corto]) return PAISES[corto]
  return String(pais).trim().replace(/^The\s+/, '')
}

// ---------- Fuente 1: SomaFM ----------

async function catalogoSomaFM() {
  const datos = JSON.parse(await pedir('https://somafm.com/channels.json'))
  const canales = Array.isArray(datos.channels) ? datos.channels : []
  const salida = []
  for (const canal of canales) {
    const listas = (canal.playlists || []).filter((p) => p && p.url)
    if (!listas.length) continue
    // La lista de mas calidad que exista, y de ella la primera URL del .pls.
    listas.sort((a, b) => Number(b.quality || 0) - Number(a.quality || 0))
    let url = null
    for (const lista of listas) {
      if (!lista.url.includes('.pls')) { url = lista.url; break }
      try {
        const texto = await pedir(lista.url, { espera: 12000 })
        const linea = texto.split(/\r?\n/).find((l) => /^File\d+=/i.test(l.trim()))
        if (linea) { url = linea.replace(/^File\d+=/i, '').trim(); break }
      } catch { }
    }
    if (!url) continue
    const etiquetas = String(canal.genre || '').toLowerCase().split('|').map((t) => t.trim()).filter(Boolean)
    let genero = null
    for (const etiqueta of etiquetas) {
      if (MAPA_TAG.has(etiqueta)) { genero = MAPA_TAG.get(etiqueta); break }
    }
    if (!genero) genero = 'electronica'
    const nombreGenero = (GENEROS.find((g) => g.id === genero) || {}).nombre || 'Electrónica'
    salida.push({
      nombre: limpiarNombre(canal.title || canal.id),
      genero,
      etiqueta: 'SomaFM',
      descripcion: `${nombreGenero} · SomaFM`,
      url: normalizarUrl(url),
      prioridad: 1,
      votos: 1000
    })
  }
  console.log(`SomaFM: ${salida.length} canales`)
  return salida
}

// ---------- Fuente 2: radio-browser ----------

async function catalogoRadioBrowser() {
  const salida = []
  const porTag = new Map()
  for (const genero of GENEROS) {
    for (const tag of genero.tags) {
      const url = `https://de1.api.radio-browser.info/json/stations/search?tag=${encodeURIComponent(tag)}&order=votes&reverse=true&limit=100&hidebroken=true`
      try {
        const lista = JSON.parse(await pedir(url, { espera: 25000 }))
        for (const s of Array.isArray(lista) ? lista : []) {
          const codec = String(s.codec || '').toUpperCase()
          if (!/^(MP3|AAC|AAC\+|OGG|OPUS)$/.test(codec)) continue
          if (Number(s.bitrate) && Number(s.bitrate) < 48) continue
          const urlStream = normalizarUrl(s.url_resolved || s.url)
          if (!urlStream || !urlStream.startsWith('https://')) continue
          // Listas HLS: Chromium no las reproduce en un <audio>.
          if (/\.m3u8?(\?|$)|mpegurl/i.test(urlStream)) continue
          // Enlaces con token que caduca en minutos: manana estarian muertos.
          if (/[?&](zt|rj-tok|rj-ttl|rj-org)=/.test(urlStream)) continue
          const nombre = limpiarNombre(s.name)
          if (!nombre || nombre.length < 2) continue
          const clave = claveUrl(urlStream)
          if (porTag.has(clave)) continue
          porTag.set(clave, true)
          const pais = paisBonito(s.country)
          const codecBonito = codec === 'AAC+' ? 'AAC' : codec
          const bitrate = Number(s.bitrate) || 0
          salida.push({
            nombre,
            genero: genero.id,
            etiqueta: pais,
            descripcion: bitrate ? `${pais} · ${codecBonito} ${bitrate} kbps` : `${pais} · ${codecBonito}`,
            url: urlStream,
            prioridad: 2,
            votos: Number(s.votes) || 0
          })
        }
      } catch (error) {
        console.log(`aviso: radio-browser no dio "${tag}" -> ${error.message}`)
      }
    }
  }
  console.log(`radio-browser: ${salida.length} candidatas`)
  return salida
}

// ---------- Verificacion ----------

async function verificar(url) {
  const control = new AbortController()
  const reloj = setTimeout(() => control.abort(), ESPERA_MS)
  try {
    const respuesta = await fetch(url, {
      headers: { 'user-agent': UA, 'icy-metadata': '0', accept: 'audio/*,*/*;q=0.5' },
      redirect: 'follow',
      signal: control.signal
    })
    if (!respuesta.ok) return { ok: false, motivo: `http ${respuesta.status}` }
    const tipo = String(respuesta.headers.get('content-type') || '').toLowerCase()
    if (/text\/|html|xml|json/.test(tipo)) return { ok: false, motivo: `tipo ${tipo}` }
    if (/mpegurl|m3u/.test(tipo)) return { ok: false, motivo: 'es una lista HLS' }
    if (!respuesta.body) return { ok: false, motivo: 'sin cuerpo' }
    const lector = respuesta.body.getReader()
    const trozo = await lector.read()
    try { await lector.cancel() } catch { }
    const bytes = trozo && trozo.value ? trozo.value.length : 0
    if (bytes < 200) return { ok: false, motivo: `solo ${bytes} bytes` }
    // Contenido mixto: la pagina es segura, un stream http no se reproduce.
    if (!String(respuesta.url).startsWith('https://')) return { ok: false, motivo: 'acaba en http' }
    if (/\.m3u8?(\?|$)/i.test(respuesta.url)) return { ok: false, motivo: 'es una lista HLS' }
    // Hay servidores que añaden su token en la redireccion: eso caduca en minutos.
    if (/[?&](zt|rj-tok|rj-ttl)=/.test(respuesta.url)) return { ok: false, motivo: 'token que caduca' }
    return { ok: true, tipo, final: respuesta.url }
  } catch (error) {
    return { ok: false, motivo: String(error && (error.cause?.code || error.message) || error) }
  } finally {
    clearTimeout(reloj)
  }
}

async function verificarLote(lista) {
  const salida = new Array(lista.length)
  let siguiente = 0
  let hechas = 0
  async function trabajador() {
    while (siguiente < lista.length) {
      const i = siguiente
      siguiente += 1
      salida[i] = await verificar(lista[i].url)
      hechas += 1
      if (hechas % 100 === 0) console.log(`  verificadas ${hechas}/${lista.length}`)
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCIA, lista.length) }, trabajador))
  return salida
}

// ---------- Programa ----------

async function principal() {
  console.log('Bajando fuentes...')
  const [soma, radio] = await Promise.all([catalogoSomaFM(), catalogoRadioBrowser()])
  const curado = CURADO.map((e) => ({
    ...e,
    url: normalizarUrl(e.url),
    prioridad: 0,
    votos: 100000
  })).filter((e) => e.url)

  const candidatos = [...curado, ...soma, ...radio].filter((e) => e.url && e.url.startsWith('https://'))

  // Una emisora, una vez: primero la curada, luego SomaFM, luego la mejor votada.
  candidatos.sort((a, b) => a.prioridad - b.prioridad || b.votos - a.votos || a.nombre.localeCompare(b.nombre))
  const porUrl = new Set()
  const porNombre = new Set()
  const unicas = []
  for (const e of candidatos) {
    const cu = claveUrl(e.url)
    const cn = claveNombre(e.nombre)
    if (porUrl.has(cu) || porNombre.has(cn)) continue
    porUrl.add(cu)
    porNombre.add(cn)
    unicas.push(e)
  }
  console.log(`Candidatas unicas: ${unicas.length}`)

  // Se corta por genero antes de verificar: asi la espera es acotada.
  const porGenero = new Map()
  for (const e of unicas) {
    if (!porGenero.has(e.genero)) porGenero.set(e.genero, [])
    porGenero.get(e.genero).push(e)
  }
  const aVerificar = []
  for (const genero of GENEROS) {
    const lista = porGenero.get(genero.id) || []
    aVerificar.push(...lista.slice(0, CANDIDATOS_POR_GENERO))
  }
  console.log(`A verificar: ${aVerificar.length} streams...`)
  const veredictos = await verificarLote(aVerificar)

  const buenas = []
  const muertas = []
  aVerificar.forEach((e, i) => {
    const v = veredictos[i]
    if (v && v.ok) buenas.push({ ...e, url: normalizarUrl(v.final) || e.url })
    else muertas.push({ nombre: e.nombre, url: e.url, motivo: v ? v.motivo : 'sin respuesta' })
  })
  console.log(`Verificadas: ${buenas.length} buenas, ${muertas.length} muertas`)

  // Se vuelve a ordenar (la URL final puede cambiar) y se corta por genero.
  const usadasUrl = new Set()
  const usadasNombre = new Set()
  const porGeneroBuenas = new Map()
  buenas.sort((a, b) => a.prioridad - b.prioridad || b.votos - a.votos || a.nombre.localeCompare(b.nombre))
  for (const e of buenas) {
    const cu = claveUrl(e.url)
    const cn = claveNombre(e.nombre)
    if (usadasUrl.has(cu) || usadasNombre.has(cn)) continue
    if (!porGeneroBuenas.has(e.genero)) porGeneroBuenas.set(e.genero, [])
    const lista = porGeneroBuenas.get(e.genero)
    if (lista.length >= MAXIMO_POR_GENERO) continue
    usadasUrl.add(cu)
    usadasNombre.add(cn)
    lista.push(e)
  }

  const final = []
  const generosFinales = []
  for (const genero of GENEROS) {
    const lista = porGeneroBuenas.get(genero.id) || []
    if (lista.length < MINIMO_POR_GENERO) {
      console.log(`aviso: se cae el genero ${genero.id} (${lista.length} emisoras)`)
      continue
    }
    generosFinales.push({ id: genero.id, nombre: genero.nombre, descripcion: genero.descripcion, total: lista.length })
    for (const e of lista) {
      final.push({
        nombre: e.nombre,
        genero: genero.id,
        etiqueta: e.etiqueta,
        descripcion: e.descripcion,
        url: e.url
      })
    }
  }

  if (!final.length) throw new Error('el catalogo se ha quedado vacio')

  // ---------- src/emisoras.mjs ----------
  const lineas = []
  lineas.push('// GENERADO por tools/catalogo.mjs: no se edita a mano.')
  lineas.push(`// ${final.length} emisoras comprobadas una a una el ${new Date().toISOString().slice(0, 10)}.`)
  lineas.push('// Orden: por genero, y dentro del genero primero las curadas, despues las mas votadas.')
  lineas.push('')
  lineas.push(`export const CATALOGO_FECHA = ${JSON.stringify(new Date().toISOString().slice(0, 10))}`)
  lineas.push('')
  lineas.push('export const GENEROS = [')
  for (const g of generosFinales) {
    lineas.push(`  { id: ${JSON.stringify(g.id)}, nombre: ${JSON.stringify(g.nombre)}, descripcion: ${JSON.stringify(g.descripcion)}, total: ${g.total} },`)
  }
  lineas.push(']')
  lineas.push('')
  lineas.push('export const EMISORAS = [')
  for (const e of final) {
    lineas.push(`  { nombre: ${JSON.stringify(e.nombre)}, genero: ${JSON.stringify(e.genero)}, etiqueta: ${JSON.stringify(e.etiqueta)}, descripcion: ${JSON.stringify(e.descripcion)}, url: ${JSON.stringify(e.url)} },`)
  }
  lineas.push(']')
  lineas.push('')
  const destino = path.join(raiz, 'src', 'emisoras.mjs')
  await fs.writeFile(destino, lineas.join('\n'), 'utf8')

  // ---------- Informe ----------
  const informe = []
  informe.push('# Catalogo de emisoras: como se hizo')
  informe.push('')
  informe.push(`Generado el ${new Date().toISOString().slice(0, 10)} por tools/catalogo.mjs.`)
  informe.push('')
  informe.push(`- Emisoras en la app: ${final.length}`)
  informe.push(`- Candidatas unicas: ${unicas.length}`)
  informe.push(`- Comprobadas: ${aVerificar.length}`)
  informe.push(`- Buenas: ${buenas.length}`)
  informe.push(`- Muertas o ilegibles: ${muertas.length}`)
  informe.push('')
  informe.push('| Genero | Emisoras |')
  informe.push('|---|---|')
  for (const g of generosFinales) informe.push(`| ${g.nombre} | ${g.total} |`)
  informe.push('')
  informe.push('## Comprobacion')
  informe.push('')
  informe.push('Cada URL se pide de verdad, exige HTTPS y respuesta 200 con bytes de audio en los primeros 8 segundos. Se descarta lo que devuelve HTML, XML o JSON, lo que redirige a otro sitio sin audio y lo que no contesta. No se incluye ninguna emisora por fe.')
  informe.push('')
  informe.push('## Fuentes')
  informe.push('')
  informe.push('- SomaFM: https://somafm.com/channels.json (catalogo oficial, 51 canales)')
  informe.push('- radio-browser.info: directorio publico, datos CC0, consultado por etiqueta y ordenado por votos')
  informe.push('- Lista curada: Radio France (FIP y France Musique), SRG SSR (Radio Swiss), Radio Paradise, KEXP, NTS, Jazz24, Venice Classic, Global (Classic FM, Smooth), Jazz Radio y emisoras espanolas')
  informe.push('')
  if (muertas.length) {
    informe.push('## Descartadas (primeras 60)')
    informe.push('')
    for (const m of muertas.slice(0, 60)) informe.push(`- ${m.nombre}: ${m.motivo}`)
    informe.push('')
  }
  await fs.writeFile(path.join(raiz, 'docs', 'catalogo-informe.md'), informe.join('\n'), 'utf8')
  await fs.writeFile(path.join(raiz, 'docs', 'catalogo-verificado.json'), JSON.stringify(final, null, 2), 'utf8')

  console.log('')
  for (const g of generosFinales) console.log(`  ${g.nombre}: ${g.total}`)
  console.log(`\nEscrito src/emisoras.mjs con ${final.length} emisoras`)
}

principal().catch((error) => {
  console.error('FALLO:', error && error.stack ? error.stack : error)
  process.exit(1)
})
