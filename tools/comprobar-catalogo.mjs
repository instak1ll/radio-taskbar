// Comprobaciones rapidas del catalogo generado: sin red.
import { EMISORAS, GENEROS } from '../src/emisoras.mjs'

const problemas = []
const urls = new Set()
const nombres = new Set()
for (const e of EMISORAS) {
  if (!e.url.startsWith('https://')) problemas.push(`url no https: ${e.nombre} ${e.url}`)
  if (/\.m3u8?(\?|$)/i.test(e.url)) problemas.push(`lista HLS: ${e.nombre}`)
  if (/[?&](zt|rj-tok)=/.test(e.url)) problemas.push(`token caducable: ${e.nombre}`)
  if (!e.nombre || !e.genero || !e.etiqueta || !e.descripcion) problemas.push(`campo vacio: ${JSON.stringify(e)}`)
  if (urls.has(e.url)) problemas.push(`url repetida: ${e.url}`)
  urls.add(e.url)
  const clave = e.nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '')
  if (nombres.has(clave)) problemas.push(`nombre repetido: ${e.nombre}`)
  nombres.add(clave)
}
const ids = new Set(GENEROS.map((g) => g.id))
for (const e of EMISORAS) if (!ids.has(e.genero)) problemas.push(`genero raro: ${e.genero}`)
for (const g of GENEROS) {
  const cuantas = EMISORAS.filter((e) => e.genero === g.id).length
  if (cuantas !== g.total) problemas.push(`cuenta mal en ${g.nombre}: dice ${g.total} y hay ${cuantas}`)
}
console.log(`emisoras: ${EMISORAS.length}`)
console.log(`generos: ${GENEROS.length}`)
console.log(`sin genero asignado: ${EMISORAS.filter((e) => !ids.has(e.genero)).length}`)
console.log(`problemas: ${problemas.length}`)
for (const p of problemas.slice(0, 30)) console.log('  -', p)
