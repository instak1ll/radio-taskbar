// Logica pura de Radio Taskbar: sin Electron, sin DOM y sin estado global.
// La usan el proceso principal, las dos ventanas y las pruebas con node.
//
// Las emisoras ya no viven aqui: las escribe tools/catalogo.mjs en emisoras.mjs
// despues de comprobar una a una que el stream responde. Aqui solo estan las
// reglas del estado guardado, los ajustes y como se agrupa el catalogo.

import { GENEROS, EMISORAS, CATALOGO_FECHA } from './emisoras.mjs'
import { CODIGOS, IDIOMAS, IDIOMA_POR_DEFECTO, descripcionEstacion, etiquetaEstacion } from './idiomas.mjs'

// El catalogo, tal cual.
export const ESTACIONES = EMISORAS
export const TOTAL = ESTACIONES.length
export const FECHA_CATALOGO = CATALOGO_FECHA

// Los generos en el orden en que se pintan.
export const CATALOGO_GENEROS = GENEROS

// Medidas de la barra. Tienen que cuadrar con el CSS de barra.html.
export const ALTO_BARRA = 46
export const ANCHO_BARRA = 280
export const MARGEN = 8
export const HUECO = 6

// Medidas del panel de emisoras (la ventana que se despliega encima).
export const ANCHO_PANEL = 470
export const ALTO_PANEL = 640

export const VOLUMEN_POR_DEFECTO = 70

export function limitar(valor, minimo, maximo) {
  const numero = Number(valor)
  if (!Number.isFinite(numero)) return minimo
  return Math.min(maximo, Math.max(minimo, numero))
}

export function anchoBarra() {
  return ANCHO_BARRA
}

// Indice de emisora saneado: entero y dentro de la lista.
export function indiceValido(valor) {
  const numero = Number(valor)
  if (!Number.isInteger(numero)) return 0
  if (TOTAL < 1) return 0
  return Math.min(TOTAL - 1, Math.max(0, numero))
}

// Siguiente o anterior, dando la vuelta al llegar a un extremo.
export function indiceSiguiente(actual, delta) {
  if (TOTAL < 1) return 0
  const base = indiceValido(actual)
  const salto = Math.trunc(Number(delta) || 0)
  return (base + salto + TOTAL) % TOTAL
}

export function estacionDe(indice) {
  return ESTACIONES[indiceValido(indice)]
}

// La emisora se guarda por URL, no por indice: cambiar el catalogo no puede
// hacer que al volver a abrir suene otra cosa.
export function indicePorUrl(url, porDefecto = 0) {
  const buscada = String(url || '')
  if (!buscada) return indiceValido(porDefecto)
  const encontrada = ESTACIONES.findIndex((e) => e.url === buscada)
  return encontrada >= 0 ? encontrada : indiceValido(porDefecto)
}

// La version 1 guardaba solo el numero de emisora, y el catalogo tenia diez.
// Estas eran, en orden, para que actualizar no cambie la musica del usuario.
const LEGADO_V1 = [
  'Groove Salad', 'Drone Zone', 'Lush', 'Deep Space One', 'Suburbs of Goa',
  'Fluid', 'FIP', 'FIP Jazz', 'FIP Groove', 'Radio Paradise Mellow'
]

export function migrarIndice(version, estacion) {
  if (Number(version) >= 2) return indiceValido(estacion)
  const nombre = LEGADO_V1[indiceValido(estacion)]
  const encontrada = ESTACIONES.findIndex((e) => e.nombre === nombre)
  return encontrada >= 0 ? encontrada : indiceValido(estacion)
}

export function generoDe(indice) {
  return estacionDe(indice).genero
}

export function nombreDeGenero(id) {
  const genero = GENEROS.find((g) => g.id === id)
  return genero ? genero.nombre : 'Otros'
}

// Un genero con sus emisoras, cada una con su indice global.
export function emisorasDeGenero(id) {
  const lista = []
  ESTACIONES.forEach((emisora, indice) => {
    if (emisora.genero === id) lista.push({ indice, emisora })
  })
  return lista
}

// Cuantos generos hay y cuantas emisoras tiene cada uno.
export function generosDe() {
  return GENEROS.map((genero) => ({ id: genero.id, total: genero.total }))
}

// ---------- Ajustes ----------

export function ajustesPorDefecto() {
  return { idioma: 'auto', seguirEmisora: true, reanudar: true }
}

// Nada raro entra en los ajustes, venga del disco o de una ventana.
export function sanearAjustes(bruto) {
  const entrada = bruto && typeof bruto === 'object' && !Array.isArray(bruto) ? bruto : {}
  const idioma = entrada.idioma === 'auto' || CODIGOS.includes(entrada.idioma) ? entrada.idioma : 'auto'
  return {
    idioma,
    seguirEmisora: entrada.seguirEmisora !== false,
    reanudar: entrada.reanudar !== false
  }
}

// El idioma que se usa de verdad: el elegido, o el del sistema si esta en auto.
export function idiomaEfectivo(estado, idiomaSistema = IDIOMA_POR_DEFECTO) {
  const elegido = estado && estado.ajustes ? estado.ajustes.idioma : 'auto'
  if (elegido && elegido !== 'auto' && CODIGOS.includes(elegido)) return elegido
  return CODIGOS.includes(idiomaSistema) ? idiomaSistema : 'en'
}

export function volumenValido(valor) {
  return Math.round(limitar(Number(valor) === 0 ? 0 : (Number(valor) || VOLUMEN_POR_DEFECTO), 0, 100))
}

// Texto corto para la barra: cuatro letras enteras.
export function nombreCorto(nombre, largo = 18) {
  const texto = typeof nombre === 'string' ? nombre.trim() : ''
  if (!texto) return 'Radio'
  return texto.length > largo ? texto.slice(0, largo - 1).trimEnd() + '…' : texto
}

export function estadoPorDefecto() {
  return {
    version: 3,
    estacion: 0,
    url: ESTACIONES[0] ? ESTACIONES[0].url : null,
    volumen: VOLUMEN_POR_DEFECTO,
    sonando: false,
    ventana: { x: null },
    panel: false,
    favoritos: [],
    ajustes: ajustesPorDefecto()
  }
}

// Los favoritos se guardan por URL, igual que la emisora activa: si manana se
// regenera el catalogo, el corazon sigue en la misma emisora y no en la que
// ocupe su indice. Se limpia lo que venga del disco sin fiarse.
export function sanearFavoritos(bruto) {
  if (!Array.isArray(bruto)) return []
  const vistos = new Set()
  const limpios = []
  for (const url of bruto) {
    if (typeof url !== 'string' || !url.startsWith('https://') || vistos.has(url)) continue
    vistos.add(url)
    limpios.push(url)
    if (limpios.length >= 1000) break
  }
  return limpios
}

export function alternarFavorito(lista, url) {
  const limpios = sanearFavoritos(lista)
  if (typeof url !== 'string' || !url.startsWith('https://')) return limpios
  return limpios.includes(url) ? limpios.filter((u) => u !== url) : [...limpios, url]
}

// Nada de lo que llega del disco se usa a ciegas.
export function sanearEstado(bruto) {
  const entrada = bruto && typeof bruto === 'object' && !Array.isArray(bruto) ? bruto : {}
  const x = Number(entrada.ventana && entrada.ventana.x)
  return {
    version: 3,
    estacion: indiceValido(entrada.estacion),
    url: typeof entrada.url === 'string' && entrada.url.startsWith('https://') ? entrada.url : null,
    volumen: volumenValido(entrada.volumen),
    sonando: entrada.sonando === true,
    ventana: { x: Number.isFinite(x) ? x : null },
    panel: entrada.panel === true,
    favoritos: sanearFavoritos(entrada.favoritos),
    ajustes: sanearAjustes(entrada.ajustes)
  }
}

// Lo que se manda a las ventanas.
// El catalogo entero (833 emisoras) solo viaja cuando se pide: en cada cambio
// de volumen o de emisora no hace falta repetirlo, y eran cientos de KB por
// segundo mientras se arrastraba el deslizador.
// URL -> indice, para pasar los favoritos a las ventanas como indices: la UI
// nunca lleva las URL de los streams (ver la comprobacion en verificar.mjs).
const INDICE_POR_URL = new Map(ESTACIONES.map((e, i) => [e.url, i]))

function indicesFavoritos(lista) {
  const indices = []
  for (const url of sanearFavoritos(lista)) {
    const indice = INDICE_POR_URL.get(url)
    if (indice !== undefined) indices.push(indice)
  }
  return indices
}

export function datosUI(estado, opciones = {}) {
  const conCatalogo = opciones.catalogo !== false
  const actual = estacionDe(estado.estacion)
  const idioma = opciones.idioma || idiomaEfectivo(estado, opciones.idiomaSistema)
  const ui = {
    estacion: indiceValido(estado.estacion),
    volumen: volumenValido(estado.volumen),
    sonando: estado.sonando === true,
    nombre: actual.nombre,
    corto: nombreCorto(actual.nombre),
    genero: actual.genero,
    generoNombre: nombreDeGenero(actual.genero),
    etiqueta: etiquetaEstacion(idioma, actual.etiqueta),
    descripcion: descripcionEstacion(idioma, actual),
    total: TOTAL,
    idioma,
    idiomas: IDIOMAS.map((i) => ({ codigo: i.codigo, nombre: i.nombre })),
    ajustes: { ...ajustesPorDefecto(), ...(estado.ajustes || {}) },
    favoritos: indicesFavoritos(estado.favoritos),
    fechaCatalogo: FECHA_CATALOGO,
    generos: generosDe()
  }
  if (conCatalogo) {
    ui.emisoras = ESTACIONES.map((e, i) => ({
      indice: i,
      nombre: e.nombre,
      genero: e.genero,
      etiqueta: e.etiqueta,
      descripcion: e.descripcion
    }))
  }
  return ui
}
