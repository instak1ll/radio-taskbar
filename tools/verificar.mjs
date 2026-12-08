// Pruebas de la logica pura de Radio Taskbar. Sin Electron y sin GPU.
// Uso: node tools/verificar.mjs
import {
  ESTACIONES, TOTAL, CATALOGO_GENEROS, FECHA_CATALOGO, ALTO_BARRA, ANCHO_BARRA, indiceValido, indiceSiguiente,
  indicePorUrl, estacionDe, generoDe, nombreDeGenero, emisorasDeGenero, generosDe, migrarIndice,
  ajustesPorDefecto, sanearAjustes, idiomaEfectivo,
  volumenValido, nombreCorto, sanearEstado, estadoPorDefecto, datosUI, anchoBarra,
  sanearFavoritos, alternarFavorito
} from '../src/logica.mjs'
import {
  IDIOMAS, CODIGOS, TEXTOS, GENEROS_TEXTO, normalizarIdioma, resolverIdioma, textos, nombreGenero, esRTL,
  etiquetaEstacion, descripcionEstacion
} from '../src/idiomas.mjs'
import { DESCRIPCIONES_ESTACION } from '../src/descripciones.mjs'

let pasadas = 0
let fallos = 0

function igual(nombre, obtenido, esperado) {
  const a = JSON.stringify(obtenido)
  const b = JSON.stringify(esperado)
  if (a === b) { pasadas += 1; return }
  fallos += 1
  console.log(`FALLO ${nombre}\n  obtenido: ${a}\n  esperado: ${b}`)
}

function cierto(nombre, valor) {
  if (valor === true) { pasadas += 1; return }
  fallos += 1
  console.log(`FALLO ${nombre}: se esperaba true y salio ${JSON.stringify(valor)}`)
}

// --- El catalogo ---
cierto('el catalogo trae emisoras de verdad (300 o mas)', TOTAL >= 300)
cierto('todas tienen url https', ESTACIONES.every((e) => String(e.url).startsWith('https://')))
cierto('todas tienen nombre, genero y descripcion', ESTACIONES.every((e) => e.nombre && e.genero && e.descripcion))
cierto('ninguna url repetida', new Set(ESTACIONES.map((e) => e.url)).size === TOTAL)
cierto('ningun nombre repetido', new Set(ESTACIONES.map((e) => e.nombre.toLowerCase())).size === TOTAL)
cierto('ninguna url es una lista HLS', ESTACIONES.every((e) => !/\.m3u8?(\?|$)/i.test(e.url)))
cierto('ninguna url lleva token que caduca', ESTACIONES.every((e) => !/[?&](zt|rj-tok)=/.test(e.url)))

// --- Generos ---
const idsGeneros = new Set(CATALOGO_GENEROS.map((g) => g.id))
cierto('todos los generos tienen id, nombre y descripcion', CATALOGO_GENEROS.every((g) => g.id && g.nombre && g.descripcion))
cierto('cada emisora pertenece a un genero del catalogo', ESTACIONES.every((e) => idsGeneros.has(e.genero)))
igual('la suma de los generos es el total', CATALOGO_GENEROS.reduce((suma, g) => suma + g.total, 0), TOTAL)
cierto('ningun genero se queda vacio', CATALOGO_GENEROS.every((g) => g.total >= 4))
igual('generosDe devuelve el mismo numero de generos', generosDe().length, CATALOGO_GENEROS.length)
igual('emisorasDeGenero cuenta bien', emisorasDeGenero('jazz').length, CATALOGO_GENEROS.find((g) => g.id === 'jazz').total)
cierto('emisorasDeGenero guarda el indice global', emisorasDeGenero('jazz').every(({ indice, emisora }) => ESTACIONES[indice] === emisora))
igual('nombreDeGenero traduce el id', nombreDeGenero('jazz'), 'Jazz')
igual('un genero que no existe no rompe', nombreDeGenero('inventado'), 'Otros')
igual('generoDe devuelve el genero de la emisora', generoDe(0), ESTACIONES[0].genero)

// --- Indices ---
igual('indice 0 vale', indiceValido(0), 0)
igual('indice negativo cae a 0', indiceValido(-5), 0)
igual('indice fuera de rango cae al ultimo', indiceValido(999999), TOTAL - 1)
igual('indice no numerico cae a 0', indiceValido('hola'), 0)
igual('siguiente del ultimo da la vuelta', indiceSiguiente(TOTAL - 1, 1), 0)
igual('anterior del primero da la vuelta', indiceSiguiente(0, -1), TOTAL - 1)
igual('siguiente normal', indiceSiguiente(3, 1), 4)
igual('anterior normal', indiceSiguiente(3, -1), 2)
igual('estacionDe devuelve la emisora', estacionDe(2).nombre, ESTACIONES[2].nombre)

// --- La emisora se guarda por URL, no por numero ---
igual('la url encuentra su indice', indicePorUrl(ESTACIONES[5].url), 5)
igual('una url desconocida cae en el indice por defecto', indicePorUrl('https://no-existe.example/x', 7), 7)
igual('sin url se respeta el indice', indicePorUrl(null, 4), 4)

// --- Actualizar de la version 1 sin cambiar la musica ---
const LAS_DIEZ_DE_ANTES = ['Groove Salad', 'Drone Zone', 'Lush', 'Deep Space One', 'Suburbs of Goa',
  'Fluid', 'FIP', 'FIP Jazz', 'FIP Groove', 'Radio Paradise Mellow']
for (const nombre of LAS_DIEZ_DE_ANTES) {
  cierto(`la emisora de antes "${nombre}" sigue en el catalogo`, ESTACIONES.some((e) => e.nombre === nombre))
}
igual('migrar la version 1 lleva a la misma emisora por nombre', ESTACIONES[migrarIndice(1, 0)].nombre, 'Groove Salad')
igual('migrar la version 1 con el indice 9', ESTACIONES[migrarIndice(1, 9)].nombre, 'Radio Paradise Mellow')
igual('la version 2 no se migra', migrarIndice(2, 5), 5)

// --- Volumen ---
igual('volumen normal', volumenValido(70), 70)
igual('volumen alto se corta', volumenValido(180), 100)
igual('volumen negativo cae a 0', volumenValido(-20), 0)
igual('volumen basura es el de por defecto', volumenValido('x'), 70)
igual('volumen 0 se respeta', volumenValido(0), 0)

// --- Nombre corto ---
igual('nombre corto se queda igual', nombreCorto('Lush'), 'Lush')
igual('nombre largo se recorta', nombreCorto('Radio Paradise Mellow', 18).endsWith('…'), true)
cierto('el recorte no pasa del largo pedido', nombreCorto('Radio Paradise Mellow', 18).length <= 18)

// --- Estado guardado ---
const AJUSTES = { idioma: 'auto', seguirEmisora: true, reanudar: true }
igual('estado por defecto', estadoPorDefecto(), { version: 3, estacion: 0, url: ESTACIONES[0].url, volumen: 70, sonando: false, ventana: { x: null }, panel: false, favoritos: [], ajustes: AJUSTES })
igual('estado con basura vuelve al defecto', sanearEstado(null), { ...estadoPorDefecto(), url: null })
igual('estado con texto no rompe', sanearEstado('esto no es un objeto'), { ...estadoPorDefecto(), url: null })
igual('estado saneado de un objeto real', sanearEstado({ estacion: 4, volumen: 40, sonando: true, ventana: { x: 1200 }, panel: true }),
  { version: 3, estacion: 4, url: null, volumen: 40, sonando: true, ventana: { x: 1200 }, panel: true, favoritos: [], ajustes: AJUSTES })
igual('x no numerica queda a null', sanearEstado({ ventana: { x: 'aqui' } }).ventana.x, null)
igual('sonando solo es true si lo es de verdad', sanearEstado({ sonando: 'si' }).sonando, false)
igual('una url http guardada no vale', sanearEstado({ url: 'http://inseguro.example/x' }).url, null)
igual('una url buena se conserva', sanearEstado({ url: ESTACIONES[3].url }).url, ESTACIONES[3].url)

// --- Ajustes ---
igual('los ajustes por defecto', ajustesPorDefecto(), AJUSTES)
igual('un idioma inventado cae en automatico', sanearAjustes({ idioma: 'kl' }).idioma, 'auto')
igual('un idioma bueno se respeta', sanearAjustes({ idioma: 'fr' }).idioma, 'fr')
igual('automatico se respeta', sanearAjustes({ idioma: 'auto' }).idioma, 'auto')
igual('seguirEmisora solo se apaga con false', sanearAjustes({ seguirEmisora: 'no' }).seguirEmisora, true)
igual('seguirEmisora se apaga con false', sanearAjustes({ seguirEmisora: false }).seguirEmisora, false)
igual('reanudar se apaga con false', sanearAjustes({ reanudar: false }).reanudar, false)
igual('el idioma efectivo es el del sistema en automatico', idiomaEfectivo(sanearEstado({}), 'fr'), 'fr')
igual('el idioma elegido manda sobre el sistema', idiomaEfectivo(sanearEstado({ ajustes: { idioma: 'de' } }), 'fr'), 'de')
igual('un sistema que no hablamos cae en ingles', idiomaEfectivo(sanearEstado({}), 'kl'), 'en')

// --- Idiomas ---
igual('hay doce idiomas', IDIOMAS.length, 12)
cierto('cada idioma tiene su nombre', IDIOMAS.every((i) => i.codigo && i.nombre))
cierto('cada idioma tiene su tabla de textos', CODIGOS.every((c) => TEXTOS[c] && typeof TEXTOS[c] === 'object'))
cierto('todas las tablas tienen las mismas claves', CODIGOS.every((c) => {
  const claves = Object.keys(TEXTOS[c]).sort()
  return JSON.stringify(claves) === JSON.stringify(Object.keys(TEXTOS.es).sort())
}))
cierto('ningun texto esta vacio', CODIGOS.every((c) => Object.values(TEXTOS[c]).every((v) => typeof v === 'string' && v.trim().length > 0)))
cierto('cada idioma traduce todos los generos', CODIGOS.every((c) => CATALOGO_GENEROS.every((g) => GENEROS_TEXTO[c] && GENEROS_TEXTO[c][g.id])))
cierto('los 19 generos tienen nombre en cada idioma', CODIGOS.every((c) => Object.keys(GENEROS_TEXTO[c]).length === CATALOGO_GENEROS.length))
igual('es-ES es espanol', normalizarIdioma('es-ES'), 'es')
igual('zh-CN es chino', normalizarIdioma('zh-CN'), 'zh')
igual('pt_BR es portugues', normalizarIdioma('pt_BR'), 'pt')
igual('un idioma que no tenemos no se inventa', normalizarIdioma('kl-GL'), null)
igual('la lista del sistema gana por orden', resolverIdioma(['fr-FR', 'en-US']), 'fr')
igual('sin idiomas conocidos, ingles', resolverIdioma([]), 'en')
igual('el texto cae al espanol si el idioma no existe', textos('kl'), TEXTOS.es)
igual('el nombre del genero se traduce', nombreGenero('en', 'clasica'), 'Classical')
igual('un genero desconocido no rompe', nombreGenero('en', 'inventado'), 'inventado')
igual('el arabe va de derecha a izquierda', esRTL('ar'), true)
igual('el espanol va de izquierda a derecha', esRTL('es'), false)

// --- Datos que se mandan a las ventanas ---
const ui = datosUI(sanearEstado({ estacion: 2, volumen: 55, sonando: true }))
igual('la ui lleva todas las emisoras', ui.emisoras.length, TOTAL)
igual('la ui dice la emisora actual', ui.nombre, ESTACIONES[2].nombre)
igual('la ui lleva el genero de la emisora', ui.genero, ESTACIONES[2].genero)
igual('la ui lleva el nombre del genero', ui.generoNombre, nombreDeGenero(ESTACIONES[2].genero))
igual('la ui lleva el indice', ui.estacion, 2)
igual('la ui lleva el volumen', ui.volumen, 55)
igual('la ui lleva el estado', ui.sonando, true)
igual('la ui lleva los generos', ui.generos.length, CATALOGO_GENEROS.length)
igual('la ui lleva el idioma efectivo', ui.idioma, 'es')
igual('la ui lleva los doce idiomas', ui.idiomas.length, IDIOMAS.length)
igual('la ui lleva los ajustes', ui.ajustes, AJUSTES)
igual('la ui lleva la fecha del catalogo', ui.fechaCatalogo, FECHA_CATALOGO)
const uiFrances = datosUI(sanearEstado({ ajustes: { idioma: 'fr' } }))
igual('el idioma elegido en ajustes llega a la ui', uiFrances.idioma, 'fr')
const uiSistema = datosUI(sanearEstado({}), { idiomaSistema: 'de' })
igual('el idioma del sistema llega a la ui cuando esta en automatico', uiSistema.idioma, 'de')
cierto('la ui no manda las url de los streams', ui.emisoras.every((e) => e.url === undefined))
cierto('la ui dice el genero de cada emisora', ui.emisoras.every((e) => idsGeneros.has(e.genero)))
// El aviso de cada cambio de volumen NO puede llevar 833 emisoras dentro.
const uiCorta = datosUI(sanearEstado({ estacion: 2, volumen: 55 }), { catalogo: false })
cierto('el aviso ligero no repite el catalogo', uiCorta.emisoras === undefined)
igual('el aviso ligero si lleva la emisora actual', uiCorta.nombre, ESTACIONES[2].nombre)
igual('el aviso ligero lleva los generos', uiCorta.generos.length, CATALOGO_GENEROS.length)

// --- Favoritos ---
// Se guardan por URL (para sobrevivir a regenerar el catalogo) y la UI los
// recibe como indices, nunca con los streams dentro.
igual('sin favoritos por defecto', estadoPorDefecto().favoritos, [])
igual('el saneado tira lo que no es https y los repetidos',
  sanearFavoritos(['https://a', 'https://a', 'http://b', 3, null, 'https://c']), ['https://a', 'https://c'])
igual('poner un favorito', alternarFavorito([], 'https://a'), ['https://a'])
igual('quitar el mismo favorito', alternarFavorito(['https://a'], 'https://a'), [])
cierto('alternar no muta la lista original', (() => {
  const lista = ['https://a']
  alternarFavorito(lista, 'https://b')
  return lista.length === 1 && lista[0] === 'https://a'
})())
igual('un estado viejo arranca sin favoritos', sanearEstado({}).favoritos, [])
igual('el estado sanea los favoritos del disco',
  sanearEstado({ favoritos: [ESTACIONES[3].url, 'http://x', ESTACIONES[3].url] }).favoritos, [ESTACIONES[3].url])
igual('la ui manda los favoritos como indices', datosUI(sanearEstado({ favoritos: [ESTACIONES[4].url] })).favoritos, [4])
igual('la ui descarta favoritos que ya no estan en el catalogo',
  datosUI(sanearEstado({ favoritos: ['https://fantasma'] })).favoritos, [])
igual('el aviso ligero tambien lleva los favoritos',
  datosUI(sanearEstado({ favoritos: [ESTACIONES[4].url] }), { catalogo: false }).favoritos, [4])
cierto('la ui sigue sin mandar las url de los streams',
  datosUI(sanearEstado({ favoritos: [ESTACIONES[4].url] })).emisoras.every((e) => e.url === undefined))

// --- Medidas ---
igual('alto de la barra', ALTO_BARRA, 46)
igual('ancho de la barra', anchoBarra(), ANCHO_BARRA)

// ---------- Comprobaciones estaticas sobre el codigo ----------
// Las mismas que se le hacen a Notas Taskbar: que los ficheros esten, que la
// app no se salga de la barra de tareas y que las dos ventanas no se pisen.
import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const leer = (relativa) => readFileSync(path.join(raiz, relativa), 'utf8')
const hay = (relativa) => existsSync(path.join(raiz, relativa))

for (const fichero of [
  'package.json', 'src/main.mjs', 'src/logica.mjs', 'src/emisoras.mjs', 'src/idiomas.mjs', 'src/preload.cjs',
  'src/barra.html', 'src/barra.js', 'src/panel.html', 'src/panel.js',
  'src/vigilante.mjs', 'build/vigilante.exe', 'build/icono.png', 'build/icono.ico',
  'build/hacer-icono.py', 'tools/vigilante/Programa.cs', 'tools/catalogo.mjs', 'Lanzar.cmd', 'Radio Taskbar.vbs'
]) {
  cierto(`existe ${fichero}`, hay(fichero))
}

const paquete = JSON.parse(leer('package.json'))
igual('package.json apunta al proceso principal', paquete.main, 'src/main.mjs')
cierto('electron esta declarado', Boolean(paquete.devDependencies && paquete.devDependencies.electron))

const main = leer('src/main.mjs')
const logica = leer('src/logica.mjs')
const emisorasFuente = leer('src/emisoras.mjs')
const idiomasFuente = leer('src/idiomas.mjs')
const barraHtml = leer('src/barra.html')
const barraJs = leer('src/barra.js')
const panelJs = leer('src/panel.js')
const panelHtml = leer('src/panel.html')
const descripcionesFuente = leer('src/descripciones.mjs')
const vigilanteFuente = leer('tools/vigilante/Programa.cs')
const preload = leer('src/preload.cjs')

cierto('la barra no aparece como ventana en la barra de tareas', main.includes('skipTaskbar: true'))
cierto('la barra va por encima de la barra de tareas', main.includes("setAlwaysOnTop(true, 'screen-saver')"))
cierto('hay protocolo propio para las paginas', main.includes("protocol.handle('radio'"))
cierto('el estado se guarda en radio.json', main.includes("'radio.json'"))
cierto('la barra se coloca junto al Pomodoro', main.includes('xJuntoAlPomodoro'))
cierto('el vigilante ancla la barra y detecta juegos', main.includes('crearVigilante') && main.includes('pantallaCompleta'))
// El menu Inicio, la busqueda y la miniatura de la barra de tareas hacen que
// Windows diga "pantalla completa". No son juegos y no pueden llevarse la barra.
// Un video de la tienda a pantalla completa SI: por eso no se descarta quns 7 a
// lo bruto, se mira si tapa el monitor y si es una ventana del shell.
cierto('el menu Inicio o la busqueda no cuentan como juego',
  main.includes('function esVentanaDeShell') && main.includes('datos.menuInicio === true') &&
  !main.includes('datos.quns !== 7'))
cierto('una app a pantalla completa (aunque sea quns 7) si aparta la barra',
  /const juego = [\s\S]{0,200}cubreMonitor\(datos\)/.test(main))
const esperaJuegoFuente = (main.match(/const espera = juego[\s\S]{0,260}/) || [''])[0]
cierto('esconder la barra exige que la pantalla completa aguante',
  esperaJuegoFuente.includes('1500') && esperaJuegoFuente.includes("motivo === 'd3d'"))
cierto('volver a mostrar la barra es rapido', esperaJuegoFuente.includes(': 250'))
// Con un juego a pantalla completa la barra se esconde entera (como la de Pomodoro)
// y al cerrarlo reaparece sola. Un solo sitio decide: aplicarVisibilidad.
const visibilidadFuente = main.slice(main.indexOf('function aplicarVisibilidad'), main.indexOf('function mostrarBarra'))
cierto('solo se esconde si lo pide el usuario o hay pantalla completa',
  (visibilidadFuente.match(/\.hide\(\)/g) || []).length === 1 &&
  visibilidadFuente.includes('ocultoPorJuego || ocultoPorUsuario'))
cierto('al volver se le pide a Windows que la enseñe (una vez, no en bucle)',
  visibilidadFuente.includes('ventanaBarra.showInactive()') &&
  !/setInterval\(\(\) => \{[\s\S]{0,500}showInactive\(\)/.test(main))
cierto('la barra se esconde entera, no se suelta de la barra de tareas',
  !main.includes('capaDeLaBarra') && !main.includes('capaBajada'))
cierto('las pruebas no tocan la radio real', main.includes('RADIO_DATOS'))
cierto('la Y nunca se negocia: se fuerza la de la barra', main.includes('if (y !== caja.y)') && main.includes('function cajaEn('))

// Las animaciones viven en el compositor (CSS), no en timers del hilo principal:
// los setInterval eran la causa del latido y la cinta "a 1 fps" cuando el hilo
// andaba liado. Se vetan las LLAMADAS setInterval( (no la palabra en
// comentarios). El requestAnimationFrame del arrastre es legitimo: agrupa
// mandos por cuadro, no pinta nada, y lo vigila su propia comprobacion abajo.
// El ritmo de verdad se mide en la barra y en el panel vivos, en tools\vivo.mjs
// (comprobaciones de latido, eco y cinta con el hilo atascado a proposito).
const animaConTimers = (fuente) => /setInterval\s*\(/.test(fuente.replace(/\/\/[^\n]*/g, ''))
cierto('la barra no anima nada con timers de JS', !animaConTimers(barraJs))
cierto('el panel no anima nada con timers de JS', !animaConTimers(panelJs))
cierto('el latido lo anima el compositor', barraHtml.includes('animation: latido1') && barraHtml.includes('will-change: transform'))
cierto('la cinta del nombre la anima el compositor', barraHtml.includes('@keyframes cinta') && barraJs.includes("classList.add('cinta')"))
cierto('el eco del panel lo anima el compositor', panelHtml.includes('animation: eco1') && panelHtml.includes('will-change:transform'))
// Cuando la ventana "desaparece y vuelve": Windows marcaba la ventana
// transparente como tapada y Chromium dejaba de pintarla (electron#29280).
cierto('la oclusion nativa de Windows esta apagada', main.includes("'CalculateNativeWinOcclusion'") && main.includes("getSwitchValue('disable-features')"))
cierto('ese interruptor se pone antes de arrancar la app', main.indexOf('CalculateNativeWinOcclusion') < main.indexOf('app.whenReady('))
cierto('al reafirmar la barra se fuerza un repintado', main.includes('webContents.invalidate()'))
// Arrastrar la barra no puede volver a mandar un IPC por cada evento de raton:
// era la otra causa del lag (y del latido a tirones, porque saturaba el hilo).
// En el handler de pointermove, todo moverA tiene que estar DENTRO del cuadro
// de requestAnimationFrame, nunca suelto.
const moveBlock = (barraJs.match(/addEventListener\('pointermove'[\s\S]*?\n\}\)/) || [''])[0]
cierto('el arrastre de la barra va a un mando por cuadro', /requestAnimationFrame/.test(moveBlock) && !/moverA/.test(moveBlock.replace(/requestAnimationFrame[\s\S]*/, '')))
// El buscador del panel no puede reconstruir la rejilla en cada tecla: el
// pintarRejilla tiene que ir dentro del retardo del setTimeout.
const buscaBlock = (panelJs.match(/el\.buscar\.addEventListener\('input'[\s\S]*?\n\}\)/) || [''])[0]
cierto('el buscador del panel va con retardo', /setTimeout/.test(buscaBlock) && !/pintarRejilla/.test(buscaBlock.replace(/setTimeout\([\s\S]*/, '')))

// La interfaz no puede quedarse a medias en un idioma: los tooltips de la barra
// y las descripciones de las tarjetas se pintan desde idiomas.mjs, no desde el
// HTML ni desde el catalogo (que esta en castellano). Si alguien vuelve a poner
// un title fijo o a leer emisora.descripcion cruda, esto lo caza.
cierto('los tooltips de la barra salen de los textos', ['anterior', 'siguiente', 'listaEmisoras', 'volumen'].every((k) => barraJs.includes(`t.${k}`)))
cierto('las descripciones de emisora se traducen', idiomasFuente.includes('export function descripcionEstacion') && idiomasFuente.includes('Intl.DisplayNames'))
cierto('las tarjetas traducen etiqueta y descripcion', panelJs.includes('etiquetaEstacion(idioma,') && panelJs.includes('descripcionEstacion(idioma,'))
cierto('la emisora activa viaja traducida al panel', logica.includes('etiquetaEstacion(idioma, actual.etiqueta)') && logica.includes('descripcionEstacion(idioma, actual)'))
cierto('las descripciones curadas viven en su tabla', descripcionesFuente.includes('DESCRIPCIONES_ESTACION'))
cierto('los doce idiomas traen volumen y su ayuda', (idiomasFuente.match(/volumen:/g) || []).length >= 12 && (idiomasFuente.match(/ruedaVolumen:/g) || []).length >= 12)

// ---------- Que no se quede nada sin traducir nunca ----------
// El usuario pidio que, si manana se anade un texto o una emisora con
// descripcion escrita a mano, la prueba FALLE mientras no este en los doce
// idiomas. Estas comprobaciones trabajan sobre los datos reales, no sobre el
// codigo: el catalogo se genera y la tabla de descripciones se escribe a mano.

// 1) Cada clave de texto que usan las ventanas tiene que existir en el motor.
//    Si alguien escribe `t.textoNuevo` y se olvida de traducirlo, esto lo caza.
const clavesUsadas = new Set()
for (const fuente of [barraJs, panelJs, main]) {
  for (const m of fuente.matchAll(/\bt\.([A-Za-z_][A-Za-z0-9_]*)/g)) {
    if (m[1] !== 'length') clavesUsadas.add(m[1])
  }
}
const clavesEs = new Set(Object.keys(TEXTOS.es))
const clavesSinTraducir = [...clavesUsadas].filter((k) => !clavesEs.has(k))
igual('todo texto t.* que usa la interfaz existe en los doce idiomas', clavesSinTraducir, [])

// 2) Cualquier descripcion escrita a mano en el catalogo tiene que estar en la
//    tabla de descripciones.mjs (y sobrar entradas tambien es un descuido).
const aMano = ESTACIONES.filter((e) => !String(e.descripcion || '').includes(' · '))
igual('las descripciones escritas a mano estan todas en la tabla',
  aMano.filter((e) => !DESCRIPCIONES_ESTACION[e.nombre]).map((e) => e.nombre), [])
igual('la tabla de descripciones no guarda emisoras que no existen',
  Object.keys(DESCRIPCIONES_ESTACION).filter((n) => !ESTACIONES.some((e) => e.nombre === n)), [])

// 3) Y cada una tiene sus once traducciones, sin huecos ni cadenas vacias.
const idiomasNoEs = CODIGOS.filter((c) => c !== 'es')
const curadasIncompletas = Object.entries(DESCRIPCIONES_ESTACION).filter(([, tabla]) =>
  idiomasNoEs.some((c) => typeof tabla[c] !== 'string' || !tabla[c].trim()))
igual('cada descripcion curada esta en los once idiomas', curadasIncompletas.map(([n]) => n), [])

// 4) En castellano la descripcion es exactamente la del catalogo (la tabla no
//    repite el castellano y nadie la pisa).
igual('en espanol la descripcion sale del catalogo',
  aMano.filter((e) => descripcionEstacion('es', e) !== e.descripcion).map((e) => e.nombre), [])

// 5) Todo prefijo "X · codec" del catalogo tiene que traducirse en algun
//    idioma. Si manana el generador inventa un prefijo nuevo (un pais que no
//    esta en el mapa o un genero sin nombre), se queda igual en los doce y esta
//    comprobacion falla: hay que anadirlo a idiomas.mjs.
const prefijos = [...new Set(ESTACIONES
  .map((e) => { const d = String(e.descripcion || ''); return d.includes(' · ') ? d.split(' · ')[0] : null })
  .filter(Boolean))]
const prefijosMudos = prefijos.filter((p) => {
  const salidas = new Set(CODIGOS.map((c) => descripcionEstacion(c, { nombre: '__prueba__', descripcion: `${p} · MP3 128 kbps` })))
  // "internet" se traduce en todos los idiomas menos en los que la palabra es
  // la misma; se compara contra el prefijo en cada idioma.
  return salidas.size === 1 && [...salidas][0].startsWith(`${p} · `)
})
igual('todo prefijo del catalogo se traduce en algun idioma', prefijosMudos, [])

// 6) Un pais se pinta con el nombre que da Intl en ese idioma, no con el del
//    catalogo (que esta en castellano). Los generos y las marcas no se tocan.
const paisesMal = []
for (const e of ESTACIONES) {
  const d = String(e.descripcion || '')
  if (!d.includes(' · ')) continue
  const prefijo = d.split(' · ')[0]
  if (etiquetaEstacion('es', prefijo) === prefijo) continue // no es un pais
  for (const codigo of idiomasNoEs) {
    const traducido = descripcionEstacion(codigo, { nombre: '__prueba__', descripcion: `${prefijo} · MP3 128 kbps` }).split(' · ')[0]
    if (traducido !== etiquetaEstacion(codigo, prefijo)) paisesMal.push([codigo, prefijo])
  }
}
igual('los paises de las tarjetas se traducen con Intl', paisesMal, [])

// 7) Las dos paginas no llevan texto de interfaz fijo: todo sale de idiomas.mjs.
const atributosFijos = (html) => (html.match(/\s(?:title|aria-label|placeholder)\s*=\s*"/g) || []).length
igual('la barra no lleva tooltips fijos en el HTML', atributosFijos(barraHtml), 0)
igual('el panel no lleva tooltips ni placeholder fijos en el HTML', atributosFijos(panelHtml), 0)

// Y tampoco texto visible fijo: los rotulos se rellenan desde idiomas.mjs al
// arrancar. Solo se permite la marca (que no se traduce). Si manana alguien
// escribe un texto suelto en el HTML, esto falla hasta que lo pase a TEXTOS.
const MARCAS = new Set(['Radio', 'Radio Chill'])
const textosFijos = (html) => [...html
  .replace(/<script[\s\S]*?<\/script>/gi, '')
  .replace(/<style[\s\S]*?<\/style>/gi, '')
  .replace(/<!--[\s\S]*?-->/g, '')
  .matchAll(/>([^<>]+)</g)]
  .map((m) => m[1].trim())
  .filter((t) => /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,}/.test(t) && !MARCAS.has(t))
igual('la barra no lleva texto fijo en el HTML', textosFijos(barraHtml), [])
igual('el panel no lleva texto fijo en el HTML', textosFijos(panelHtml), [])
cierto('el titulo de la ventana del panel se traduce', panelJs.includes('document.title = t.'))
const crudos = [...panelJs.matchAll(/emisora\.(etiqueta|descripcion)/g)].filter((m) => {
  const antes = panelJs.slice(Math.max(0, m.index - 32), m.index)
  return !/etiquetaEstacion\(idioma,\s*$/.test(antes) && !/descripcionEstacion\(idioma,\s*$/.test(antes)
})
igual('las tarjetas no pintan la etiqueta ni la descripcion crudas', crudos.map((m) => m[0]), [])

// Favoritos: corazon por emisora, guardado por URL en el principal y sin que
// pulsarlo cambie de emisora. El titulo del corazon sale de los textos, asi que
// las claves nuevas ya pasan por la comprobacion de los doce idiomas.
const clicRejilla = panelJs.slice(
  panelJs.indexOf("el.rejilla.addEventListener('click'"),
  panelJs.indexOf("el.vol.addEventListener('input'")
)
cierto('cada emisora lleva su corazon', panelJs.includes('function corazonDe(') && panelJs.includes('caja.append(boton, corazonDe(emisora))'))
cierto('el corazon se manda como favorito', panelJs.includes("puente.mando('favorito'"))
cierto('el corazon se atiende antes que la tarjeta',
  clicRejilla.includes("closest('.corazon')") && clicRejilla.indexOf("closest('.corazon')") < clicRejilla.indexOf("closest('.tarjeta')"))
cierto('el corazon usa los textos traducidos', panelJs.includes('t.marcarFavorito') && panelJs.includes('t.quitarFavorito'))
cierto('el panel no manda las url de los streams', !panelJs.includes("mando('favorito', { url"))
cierto('el principal guarda los favoritos por url', main.includes("case 'favorito'") && main.includes('alternarFavorito(estado.favoritos'))
cierto('el principal rechaza indices inventados', main.includes("motivo: 'indice-invalido'"))
cierto('el corazon tiene estilos y estado encendido', panelHtml.includes('.corazon{') && panelHtml.includes('.corazon.activo'))
cierto('la tarjeta y el corazon comparten caja', panelHtml.includes('.tarjeta-caja{'))
// El hover sube la tarjeta 1px. Si la rejilla no tiene aire arriba, la primera
// fila se recorta y desaparece la linea del borde superior (bug visual cazado).
const saltoHover = Number((panelHtml.match(/\.tarjeta:hover\{[^}]*translateY\(-?(\d+)px\)/) || [])[1] || 0)
const rellenoRejilla = (panelHtml.match(/#rejilla\{[\s\S]*?padding:([^;]+);/) || [])[1] || ''
const aireArriba = Number(String(rellenoRejilla).trim().split(/\s+/)[0].replace('px', '')) || 0
cierto('la primera fila no se recorta al hacer hover', aireArriba > saltoHover)
cierto('la prueba viva puede leer los favoritos', panelJs.includes('favoritos: [...favoritos]'))
cierto('favoritos es una vista mas, junto a todas',
  panelJs.includes("generoAbierto === 'favoritos'") && panelJs.includes("tarjetaGenero('favoritos'"))
cierto('favoritos se pinta antes que todas',
  panelJs.indexOf("tarjetaGenero('favoritos'") < panelJs.indexOf("tarjetaGenero('todas'"))
cierto('favoritos solo ensena las marcadas', panelJs.includes('favoritos.has(e.indice)'))
cierto('el vacio de favoritos se explica', panelJs.includes('t.favoritosVacio'))
cierto('la vista favoritos no salta a un genero', panelJs.includes("generoAbierto !== 'favoritos'"))

// El catalogo se genera, no se escribe a mano, y la logica lo importa.
cierto('la logica importa el catalogo generado', logica.includes("from './emisoras.mjs'"))
cierto('el catalogo dice que es generado', emisorasFuente.startsWith('// GENERADO por tools/catalogo.mjs'))
cierto('el catalogo guarda la fecha de la comprobacion', /\d{4}-\d{2}-\d{2}/.test(emisorasFuente.split('\n')[1] || ''))
// La emisora se reconoce por URL al arrancar: cambiar el catalogo no puede
// hacer que al volver a abrir suene otra emisora.
cierto('al cargar se traduce la url al indice', main.includes('indicePorUrl(estado.url'))
cierto('al guardar se apunta la url de la emisora', main.includes('estado.url = estacionDe(estado.estacion).url'))
// Mandar 833 emisoras en cada tic del volumen era medio mega por segundo.
cierto('los avisos de estado no repiten el catalogo', main.includes('{ catalogo: false }'))

// --- Idiomas y ajustes ---
cierto('el motor de idiomas declara los textos', idiomasFuente.includes('export const TEXTOS'))
cierto('el motor de idiomas traduce los generos', idiomasFuente.includes('export const GENEROS_TEXTO'))
cierto('el panel pinta con el motor de idiomas', panelJs.includes("from './idiomas.mjs'") && panelJs.includes('esRTL('))
cierto('la barra se traduce', barraJs.includes("from './idiomas.mjs'") && barraJs.includes('textos(idioma)'))
cierto('la rueda de ajustes esta en el panel', panelHtml.includes('id="ajustes"') && panelJs.includes('alternarAjustes'))
cierto('el panel tiene selector de idioma', panelHtml.includes('id="selIdioma"'))
cierto('el panel tiene los dos interruptores', panelHtml.includes('id="chkSeguir"') && panelHtml.includes('id="chkReanudar"'))
cierto('los ajustes se mandan al proceso principal', panelJs.includes("puente.mando('ajustes'"))
cierto('el proceso principal guarda los ajustes', main.includes("case 'ajustes'") && main.includes('sanearAjustes'))
cierto('el idioma sale del sistema al arrancar', main.includes('getPreferredSystemLanguages') && main.includes('resolverIdioma'))
cierto('los menus se traducen', main.includes('textos(idiomaActual())'))
cierto('reanudar al abrir se respeta', barraJs.includes('ui.ajustes.reanudar'))
cierto('el arabe se escribe de derecha a izquierda', panelJs.includes('document.documentElement.dir'))

// El panel: primero generos, y las emisoras dentro del genero.
cierto('el panel tiene boton de volver a los generos', panelHtml.includes('id="volver"'))
cierto('el panel tiene rotulo de donde estas', panelHtml.includes('id="rotulo"'))
cierto('el panel tiene buscador', panelHtml.includes('id="buscar"'))
cierto('el panel navega por genero', panelJs.includes('generoAbierto') && panelJs.includes('dataset.genero'))
cierto('el panel entra al genero al pulsarlo', panelJs.includes("ir('emisoras', tarjeta.dataset.genero)"))
cierto('el panel vuelve a los generos', panelJs.includes("ir('generos')"))
cierto('el panel filtra sin tildes', panelJs.includes('normalize(\'NFD\')'))

// El fallo que el usuario cazo: con arrastre nativo, Windows se lleva la ventana.
cierto('la barra NO usa arrastre nativo de ventana', !barraHtml.includes('app-region'))
cierto('la barra se arrastra desde el fondo con el puntero', barraJs.includes('pointerdown') && barraJs.includes("closest('button, input')"))
cierto('el arrastre solo pide la X al proceso principal', barraJs.includes('moverA('))

// El otro fallo: el boton que volvia a desplegar el panel.
cierto('el boton de la lista alterna el panel', barraJs.includes("'panel:alternar'"))
cierto('el menu del boton ⚙ no existe: el de la lista es el unico', !barraJs.includes('panel:abrir'))

// El CSP: sin media-src el audio no conecta y no da error visible.
cierto('el CSP de la barra deja pasar el audio', barraHtml.includes('media-src'))

// Un solo audio: el de la barra.
igual('la barra crea un solo reproductor', (barraJs.match(/new Audio\(/g) || []).length, 1)
igual('el panel no crea reproductor', (panelJs.match(/new Audio\(/g) || []).length, 0)
cierto('el panel manda mandos y no reproduce', panelJs.includes("puente.mando('elegir'"))
cierto('el puente expone lo que usan las dos ventanas', ['pedirEstado', 'reportar', 'mando', 'alEstado', 'alMando', 'metricas', 'moverA', 'menu'].every((m) => preload.includes(m)))
// El gancho que fuerza "juego delante" existe solo con el cajon de pruebas.
cierto('el gancho de pantalla completa solo vive en las pruebas',
  main.includes("if (!process.env.RADIO_DATOS) return { ok: false }") && preload.includes('pruebaJuego'))
// El panel vacia con innerHTML = '' y escribe SIEMPRE con textContent: ningun
// texto de fuera se interpreta como HTML.
const usosInner = panelJs.match(/innerHTML\s*=\s*[^;\n]+/g) || []
cierto('el panel solo vacia con innerHTML, escribe con textContent', usosInner.every((uso) => /innerHTML\s*=\s*''/.test(uso)))
cierto('el panel se cierra con Escape', panelJs.includes("'Escape'"))
cierto('Escape primero sale del genero y despues cierra', panelJs.includes("if (modo === 'emisoras')"))

// La barra tiene que tener sus seis controles.
for (const id of ['play', 'nombre', 'anterior', 'siguiente', 'vol', 'lista']) {
  cierto(`la barra tiene el control ${id}`, barraHtml.includes(`id="${id}"`))
}
cierto('las flechas de la barra mueven en los dos sentidos', barraJs.includes('mover(-1)') && barraJs.includes('mover(1)'))
cierto('el volumen se toca desde la barra', barraJs.includes("el.vol.addEventListener('input'"))
cierto('la rueda del raton cambia el volumen', barraJs.includes("addEventListener('wheel'"))
cierto('arrastrar no se dispara desde el deslizador', barraJs.includes("closest('button, input')"))
// El "pasa un tiempo y no abre": el panel se cerraba solo al perder el foco.
cierto('el panel NO se cierra al perder el foco', !main.includes('Date.now() - ultimoCierre < 450') && main.includes('se queda abierto'))
// Y si la ventana no se ve despues de enseñarla, se recrea en vez de quedarse muda.
cierto('si el panel no se ve, se recrea', main.includes('se ha enseñado y no se ve, se recrea'))
// El "no se abre": entre el clic y el primer pintado la bandera va y viene, asi
// que la decision de enseñar el panel mira el estado guardado, no la bandera.
cierto('el panel se enseña mirando lo que se quiere, no la bandera de turno', main.includes('if (estado.panel !== true)'))

// El detector de pantalla completa tiene que ser EXACTAMENTE el de las otras
// apps: si un juego se traga la barra en Notas, aqui igual. Se compara el binario.
{
  const { createHash } = await import('node:crypto')
  const hash = (ruta) => createHash('sha256').update(readFileSync(ruta)).digest('hex').toUpperCase()
  const propio = hash(path.join(raiz, 'build', 'vigilante.exe'))
  for (const otra of ['notas-taskbar', 'pomodoro-taskbar']) {
    const ruta = path.join(raiz, '..', otra, 'build', 'vigilante.exe')
    if (!existsSync(ruta)) continue
    igual(`el vigilante es el mismo binario que el de ${otra}`, propio, hash(ruta))
  }
}

console.log(`\n${pasadas} comprobaciones pasadas, ${fallos} fallos`)
if (fallos > 0) {
  console.log('RESULTADO: FALLO')
  process.exit(1)
}
console.log('RESULTADO: OK')
