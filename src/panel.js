// Panel de emisoras: primero los generos, y al entrar en uno, sus emisoras.
// La rueda de arriba abre Ajustes: idioma y lo que se anada mas adelante.
// No reproduce nada: el sonido es de la barra.
import { textos, nombreGenero, nombreIdioma, esRTL, IDIOMAS, descripcionEstacion, etiquetaEstacion } from './idiomas.mjs'

const puente = window.puente

// El eco de "Ahora suena" lo mueve el compositor con CSS (panel.html), encendido
// con la clase 'sonando' del panel. Con el setInterval de antes, cada tanda de
// tarjetas o cada tecla del buscador se comia el hilo y el baile se atrasaba.

let emisoras = []        // catalogo con indice global
let generos = []         // generos con su cuenta
let idiomas = IDIOMAS
let idioma = 'es'
let ajustes = { idioma: 'auto', seguirEmisora: true, reanudar: true }
let version = ''
let fechaCatalogo = ''
let modo = 'generos'     // 'generos', 'emisoras' o 'ajustes'
let volviendo = 'generos'
let generoAbierto = 'todas'
let filtro = ''
let estacionActual = 0
let favoritos = new Set()   // indices de emisora con corazon
let firma = ''

// Tarjetas por tanda y retardo del buscador: escribir no debe reconstruir las
// 833 emisoras de "Todas" en cada tecla.
const LOTE = 200
let limite = LOTE

const el = {
  panel: document.getElementById('panel'),
  nombre: document.getElementById('nombre'),
  etiqueta: document.getElementById('etiqueta'),
  estado: document.getElementById('estado'),
  estadoTexto: document.getElementById('estadoTexto'),
  vol: document.getElementById('vol'),
  rejilla: document.getElementById('rejilla'),
  cuenta: document.getElementById('cuenta'),
  cerrar: document.getElementById('cerrar'),
  ajustes: document.getElementById('ajustes'),
  volver: document.getElementById('volver'),
  rotulo: document.getElementById('rotulo'),
  buscar: document.getElementById('buscar'),
  subtitulo: document.getElementById('subtitulo'),
  tAhora: document.getElementById('tAhora'),
  ajustesPanel: document.getElementById('ajustesPanel'),
  selIdioma: document.getElementById('selIdioma'),
  chkSeguir: document.getElementById('chkSeguir'),
  chkReanudar: document.getElementById('chkReanudar'),
  tIdioma: document.getElementById('tIdioma'),
  tSeguir: document.getElementById('tSeguir'),
  tSeguirDetalle: document.getElementById('tSeguirDetalle'),
  tReanudar: document.getElementById('tReanudar'),
  tReanudarDetalle: document.getElementById('tReanudarDetalle'),
  tAcerca: document.getElementById('tAcerca'),
  lVersion: document.getElementById('lVersion'),
  lCatalogo: document.getElementById('lCatalogo'),
  lFecha: document.getElementById('lFecha'),
  vVersion: document.getElementById('vVersion'),
  vCatalogo: document.getElementById('vCatalogo'),
  vFecha: document.getElementById('vFecha')
}

let t = textos(idioma)

// Comparar sin tildes: "electronica" tiene que encontrar "Electrónica".
function sinAcentos(texto) {
  return String(texto || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function coincide(texto) {
  const buscado = sinAcentos(filtro).trim()
  if (!buscado) return true
  return sinAcentos(texto).includes(buscado)
}

function nombreDeGeneroUI(id) {
  if (id === 'todas') return t.todas
  if (id === 'favoritos') return t.favoritos
  return nombreGenero(idioma, id)
}

function emisorasVisibles() {
  let base
  if (generoAbierto === 'todas') base = emisoras
  else if (generoAbierto === 'favoritos') base = emisoras.filter((e) => favoritos.has(e.indice))
  else base = emisoras.filter((e) => e.genero === generoAbierto)
  if (!filtro.trim()) return base
  return base.filter((e) => coincide(e.nombre) || coincide(e.etiqueta))
}

function cuentaEmisoras(n) {
  return `${n} ${t.emisoras}`
}

function tarjetaGenero(id, cuenta, descripcion) {
  const boton = document.createElement('button')
  boton.type = 'button'
  boton.className = 'tarjeta genero'
  boton.dataset.genero = id
  if (id === 'todas') boton.classList.add('todas')
  else if (id === 'favoritos') {
    boton.classList.add('favoritos')
    if (favoritos.has(estacionActual)) boton.classList.add('suena')
  }
  else if (emisoras[estacionActual] && emisoras[estacionActual].genero === id) boton.classList.add('suena')

  const tag = document.createElement('div')
  tag.className = 'tag'
  tag.textContent = cuentaEmisoras(cuenta)

  const titulo = document.createElement('h3')
  titulo.textContent = nombreDeGeneroUI(id)

  const texto = document.createElement('p')
  texto.textContent = descripcion

  boton.append(tag, titulo, texto)
  return boton
}

function ejemplosDeGenero(id) {
  return emisoras.filter((e) => e.genero === id).slice(0, 3).map((e) => e.nombre).join(' · ')
}

// Corazon de favorito. Va al lado de la tarjeta (no dentro del boton, que seria
// HTML invalido) y solo manda el indice: la lista de favoritos se guarda por URL
// en el proceso principal, y la UI nunca recibe los streams.
function corazonDe(emisora) {
  const dentro = favoritos.has(emisora.indice)
  const boton = document.createElement('button')
  boton.type = 'button'
  boton.className = `corazon${dentro ? ' activo' : ''}`
  boton.dataset.indice = String(emisora.indice)
  boton.setAttribute('aria-pressed', dentro ? 'true' : 'false')
  boton.title = dentro ? t.quitarFavorito : t.marcarFavorito
  boton.setAttribute('aria-label', boton.title)

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  const forma = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  forma.setAttribute('d', 'M12 20.5S4.7 16.1 2.6 11.7C1.1 8.4 2.8 4.9 6.2 4.1c2-.5 4 .3 5.1 2l.7 1 .7-1c1.1-1.7 3.1-2.5 5.1-2 3.4.8 5.1 4.3 3.6 7.6C19.3 16.1 12 20.5 12 20.5z')
  svg.append(forma)
  boton.append(svg)
  return boton
}

function tarjetaEmisora(emisora) {
  const caja = document.createElement('div')
  caja.className = 'tarjeta-caja'

  const boton = document.createElement('button')
  boton.type = 'button'
  boton.className = 'tarjeta'
  boton.dataset.indice = String(emisora.indice)
  const activa = emisora.indice === estacionActual
  boton.classList.toggle('activa', activa)
  boton.setAttribute('aria-pressed', activa ? 'true' : 'false')

  const tag = document.createElement('div')
  tag.className = 'tag'
  tag.textContent = etiquetaEstacion(idioma, emisora.etiqueta)

  const titulo = document.createElement('h3')
  titulo.textContent = emisora.nombre

  const desc = document.createElement('p')
  desc.textContent = descripcionEstacion(idioma, emisora)

  boton.append(tag, titulo, desc)
  caja.append(boton, corazonDe(emisora))
  return caja
}

function ejemplosDeFavoritos() {
  const nombres = emisoras.filter((e) => favoritos.has(e.indice)).slice(0, 3).map((e) => e.nombre)
  return nombres.length ? nombres.join(' · ') : t.favoritosVacio
}

function pintarGeneros() {
  const buscando = filtro.trim()
  const muestraFavoritos = !buscando || coincide(t.favoritos)
  const visibles = generos.filter((g) => coincide(nombreDeGeneroUI(g.id)))
  // Favoritos va primero, como una vista mas junto a Todas.
  if (muestraFavoritos) el.rejilla.appendChild(tarjetaGenero('favoritos', favoritos.size, ejemplosDeFavoritos()))
  if (!buscando) {
    const ejemplosTodas = emisoras.slice(0, 3).map((e) => e.nombre).join(' · ')
    el.rejilla.appendChild(tarjetaGenero('todas', emisoras.length, ejemplosTodas))
  }
  for (const genero of visibles) {
    el.rejilla.appendChild(tarjetaGenero(genero.id, genero.total, ejemplosDeGenero(genero.id)))
  }
  if (!visibles.length && !muestraFavoritos) {
    const vacio = document.createElement('div')
    vacio.className = 'vacio'
    vacio.textContent = t.vacioGeneros
    el.rejilla.appendChild(vacio)
  }
}

function pintarEmisoras() {
  const visibles = emisorasVisibles()
  // De una en una, 833 tarjetas eran 833 reflows en la ventana transparente.
  // Con un fragment se mete todo en un solo golpe de DOM, y ademas se pinta
  // solo un puñado: el resto aparece al pedirlo, para que escribir y rodar la
  // rueda siga siendo fluido.
  const muestra = visibles.slice(0, limite)
  const frag = document.createDocumentFragment()
  for (const emisora of muestra) frag.appendChild(tarjetaEmisora(emisora))
  if (visibles.length > muestra.length) {
    const boton = document.createElement('button')
    boton.type = 'button'
    boton.className = 'tarjeta mas'
    boton.textContent = `⌄ ${visibles.length - muestra.length} ${t.emisoras}`
    boton.addEventListener('click', () => {
      limite += LOTE
      pintarRejilla(true)
      el.rejilla.scrollTop += 40
    })
    frag.appendChild(boton)
  }
  if (!visibles.length) {
    const vacio = document.createElement('div')
    vacio.className = 'vacio'
    vacio.textContent = generoAbierto === 'favoritos' && !favoritos.size ? t.favoritosVacio : t.vacioEmisoras
    frag.appendChild(vacio)
  }
  el.rejilla.appendChild(frag)
}

function pintarRotulo() {
  const enGeneros = modo === 'generos'
  const enAjustes = modo === 'ajustes'
  el.volver.hidden = enGeneros
  el.buscar.hidden = enAjustes
  el.rotulo.textContent = enAjustes ? t.ajustes.toUpperCase() : (enGeneros ? t.generos.toUpperCase() : nombreDeGeneroUI(generoAbierto))
  el.cuenta.textContent = enAjustes ? '' : (enGeneros ? `${generos.length} ${t.generos}` : cuentaEmisoras(emisorasVisibles().length))
  el.buscar.placeholder = enGeneros ? t.buscarGenero : t.buscarEmisora
  el.subtitulo.textContent = enAjustes
    ? t.ajustes
    : (enGeneros
      ? `${cuentaEmisoras(emisoras.length)} · ${generos.length} ${t.generos}`
      : `${nombreDeGeneroUI(generoAbierto)} · ${t.elegirParaSonar}`)
}

function pintarRejilla(forzar) {
  const huella = JSON.stringify([modo, generoAbierto, filtro, estacionActual, emisoras.length, generos.length, idioma, [...favoritos].sort((a, b) => a - b)])
  if (!forzar && huella === firma) {
    pintarRotulo()
    return
  }
  firma = huella
  el.rejilla.innerHTML = ''
  if (modo === 'generos') pintarGeneros()
  else if (modo === 'emisoras') pintarEmisoras()
  pintarRotulo()
}

// Todo el texto fijo del panel, en el idioma que toque.
function pintarTextos() {
  t = textos(idioma)
  document.title = t.emisoras
  document.documentElement.lang = idioma
  document.documentElement.dir = esRTL(idioma) ? 'rtl' : 'ltr'
  el.cerrar.title = t.cerrar
  el.cerrar.setAttribute('aria-label', t.cerrar)
  el.ajustes.title = t.ajustes
  el.ajustes.setAttribute('aria-label', t.ajustes)
  el.ajustes.classList.toggle('activo', modo === 'ajustes')
  el.volver.title = t.volverGeneros
  el.volver.setAttribute('aria-label', t.volverGeneros)
  el.vol.setAttribute('aria-label', t.volumen)
  el.buscar.setAttribute('aria-label', t.buscarEmisora)
  el.rejilla.setAttribute('aria-label', t.listaEmisoras)
  el.tAhora.textContent = t.ahoraSuena
  el.tIdioma.textContent = t.idioma
  el.tSeguir.textContent = t.seguirEmisora
  el.tSeguirDetalle.textContent = t.seguirEmisoraDetalle
  el.tReanudar.textContent = t.reanudar
  el.tReanudarDetalle.textContent = t.reanudarDetalle
  el.tAcerca.textContent = t.acercaDe.toUpperCase()
  el.lVersion.textContent = t.version
  el.lCatalogo.textContent = t.catalogo
  el.lFecha.textContent = t.fechaCatalogo
  el.vVersion.textContent = version || '—'
  el.vCatalogo.textContent = `${cuentaEmisoras(emisoras.length)} · ${generos.length} ${t.generos}`
  el.vFecha.textContent = fechaCatalogo || '—'
  pintarOpcionesIdioma()
  el.chkSeguir.checked = ajustes.seguirEmisora !== false
  el.chkReanudar.checked = ajustes.reanudar !== false
  el.ajustesPanel.setAttribute('aria-label', t.ajustes)
}

function pintarOpcionesIdioma() {
  const elegido = ajustes.idioma || 'auto'
  const codigos = idiomas.map((i) => i.codigo).join(',')
  if (el.selIdioma.dataset.huella !== `${codigos}|${idioma}`) {
    el.selIdioma.innerHTML = ''
    const automatico = document.createElement('option')
    automatico.value = 'auto'
    automatico.textContent = `${t.automatico} (${nombreIdioma(idioma)})`
    el.selIdioma.appendChild(automatico)
    for (const opcion of idiomas) {
      const item = document.createElement('option')
      item.value = opcion.codigo
      item.textContent = opcion.nombre
      el.selIdioma.appendChild(item)
    }
    el.selIdioma.dataset.huella = `${codigos}|${idioma}`
  }
  el.selIdioma.value = codigos.split(',').includes(elegido) || elegido === 'auto' ? elegido : 'auto'
}

function aplicarModo() {
  const enAjustes = modo === 'ajustes'
  el.rejilla.hidden = enAjustes
  el.ajustesPanel.hidden = !enAjustes
  el.ajustes.classList.toggle('activo', enAjustes)
}

function ir(modoNuevo, genero) {
  modo = modoNuevo
  if (genero) generoAbierto = genero
  filtro = ''
  limite = LOTE
  if (busqueda) { clearTimeout(busqueda); busqueda = null }
  el.buscar.value = ''
  firma = ''
  aplicarModo()
  pintarRejilla(true)
  pintarTextos()
  el.rejilla.scrollTop = 0
}

function alternarAjustes() {
  if (modo === 'ajustes') {
    modo = volviendo
  } else {
    volviendo = modo
    modo = 'ajustes'
  }
  firma = ''
  aplicarModo()
  pintarRejilla(true)
  pintarTextos()
}

function pintar(ui) {
  if (!ui) return
  if (Array.isArray(ui.emisoras) && ui.emisoras.length) {
    emisoras = ui.emisoras
    firma = ''
  }
  if (Array.isArray(ui.generos) && ui.generos.length) {
    generos = ui.generos
    firma = ''
  }
  if (Array.isArray(ui.idiomas) && ui.idiomas.length) idiomas = ui.idiomas
  const idiomaAntes = idioma
  if (ui.idioma) idioma = ui.idioma
  if (ui.ajustes) ajustes = ui.ajustes
  if (ui.version) version = ui.version
  if (ui.fechaCatalogo) fechaCatalogo = ui.fechaCatalogo
  // Los favoritos vienen en cada aviso (tambien en los ligeros de volumen). Solo
  // se repinta la rejilla si de verdad cambian: si no, cada tic del volumen
  // reconstruiria las tarjetas.
  if (Array.isArray(ui.favoritos)) {
    const nuevos = new Set(ui.favoritos)
    const cambian = nuevos.size !== favoritos.size || [...nuevos].some((i) => !favoritos.has(i))
    favoritos = nuevos
    if (cambian) firma = ''
  }

  // El idioma cambia el diccionario ademas del texto fijo: si se deja para el
  // final, la linea de estado se pinta con el idioma anterior y queda una
  // palabra en el idioma viejo (paso medido en las capturas de la Store).
  if (ui.idioma && ui.idioma !== idiomaAntes) pintarTextos()

  const cambio = ui.estacion !== undefined && ui.estacion !== estacionActual
  if (ui.estacion !== undefined) estacionActual = ui.estacion
  // Si la emisora cambia desde la barra y se esta mirando un genero, la lista te
  // sigue (salvo que se apague en Ajustes): nunca te deja mirando otro genero.
  // "Todas" y "Favoritos" son vistas, no generos: no se salta fuera de ellas.
  const sigue = ajustes.seguirEmisora !== false
  if (cambio && sigue && modo === 'emisoras' && generoAbierto !== 'todas' && generoAbierto !== 'favoritos' && emisoras[estacionActual] &&
      emisoras[estacionActual].genero !== generoAbierto) {
    generoAbierto = emisoras[estacionActual].genero
    filtro = ''
    el.buscar.value = ''
    firma = ''
  }

  el.nombre.textContent = ui.nombre || '—'
  el.etiqueta.textContent = ui.generoNombre ? `${nombreGenero(idioma, ui.genero)} · ${ui.etiqueta}` : (ui.descripcion || '—')
  el.panel.classList.toggle('sonando', ui.sonando === true)

  if (ui.sonando) {
    el.estado.className = 'ok'
    el.estadoTexto.textContent = `${t.sonando} · ${nombreGenero(idioma, ui.genero)}`
  } else {
    el.estado.className = ''
    el.estadoTexto.textContent = t.enPausa
  }

  if (ui.volumen !== undefined) el.vol.value = String(ui.volumen)

  aplicarModo()
  pintarTextos()
  pintarRejilla(false)
}

// Un solo punto de entrada para los clics de la rejilla: genero o emisora.
el.rejilla.addEventListener('click', (evento) => {
  const corazon = evento.target.closest('.corazon')
  if (corazon) {
    // El corazon no reproduce: solo cambia el favorito en el proceso principal.
    evento.stopPropagation()
    const indice = Number(corazon.dataset.indice)
    if (Number.isInteger(indice)) void puente.mando('favorito', { indice })
    return
  }
  const tarjeta = evento.target.closest('.tarjeta')
  if (!tarjeta) return
  if (tarjeta.dataset.genero) {
    ir('emisoras', tarjeta.dataset.genero)
    return
  }
  const indice = Number(tarjeta.dataset.indice)
  if (Number.isInteger(indice)) void puente.mando('elegir', { indice })
})

el.vol.addEventListener('input', () => {
  void puente.mando('volumen', { valor: Number(el.vol.value) })
})

el.volver.addEventListener('click', () => {
  if (modo === 'ajustes') {
    modo = volviendo
    firma = ''
    aplicarModo()
    pintarRejilla(true)
    pintarTextos()
    return
  }
  ir('generos')
})

el.ajustes.addEventListener('click', () => alternarAjustes())

el.selIdioma.addEventListener('change', () => {
  void puente.mando('ajustes', { clave: 'idioma', valor: el.selIdioma.value })
})

el.chkSeguir.addEventListener('change', () => {
  void puente.mando('ajustes', { clave: 'seguirEmisora', valor: el.chkSeguir.checked })
})

el.chkReanudar.addEventListener('change', () => {
  void puente.mando('ajustes', { clave: 'reanudar', valor: el.chkReanudar.checked })
})

let busqueda = null
el.buscar.addEventListener('input', () => {
  const valor = el.buscar.value
  // Cada tecla reconstruia la rejilla entera. Con este retardo, "electronica"
  // son diez pulsaciones por el precio de una.
  if (busqueda) clearTimeout(busqueda)
  busqueda = setTimeout(() => {
    busqueda = null
    filtro = valor
    limite = LOTE
    firma = ''
    pintarRejilla(true)
  }, 120)
})

el.cerrar.addEventListener('click', () => { void puente.mando('panel:cerrar') })

document.addEventListener('keydown', (evento) => {
  if (evento.code === 'Escape') {
    evento.preventDefault()
    // Primero se sale de Ajustes, despues del genero, y al final se cierra.
    if (modo === 'ajustes') {
      modo = volviendo
      firma = ''
      aplicarModo()
      pintarRejilla(true)
      pintarTextos()
      return
    }
    if (modo === 'emisoras') { ir('generos'); return }
    if (filtro) {
      filtro = ''
      limite = LOTE
      if (busqueda) { clearTimeout(busqueda); busqueda = null }
      el.buscar.value = ''
      firma = ''
      pintarRejilla(true)
      return
    }
    void puente.mando('panel:cerrar')
    return
  }
  if (evento.code === 'Space' && evento.target === document.body) {
    evento.preventDefault()
    void puente.mando('play-pausa')
  }
})

// Lo que usan las pruebas vivas: en que pantalla esta el panel y en que idioma.
window.__panel = {
  estado: () => ({ modo, volviendo, generoAbierto, filtro, idioma, ajustes, emisoras: emisoras.length, generos: generos.length, favoritos: [...favoritos].sort((a, b) => a - b) })
}

puente.alEstado(pintar)

async function arrancar() {
  const ui = await puente.pedirEstado()
  pintar(ui)
}

void arrancar()
