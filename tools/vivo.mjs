// Prueba de la app VIVA: arranca Electron de verdad y hace con la radio lo
// mismo que haria el usuario: mira la barra, le da a play, abre la lista,
// cambia de emisora, mueve el volumen, cierra el panel, reinicia la app para
// ver que sigue sonando donde estaba y mete un radio.json envenenado para
// comprobar que el saneado lo limpia.
//
// Uso: node tools/vivo.mjs
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { ESTACIONES, TOTAL, CATALOGO_GENEROS } from '../src/logica.mjs'
import { textos, IDIOMAS, etiquetaEstacion, descripcionEstacion } from '../src/idiomas.mjs'
import { DESCRIPCIONES_ESTACION } from '../src/descripciones.mjs'

// Datos reales del catalogo: la prueba no repite a mano ni nombres ni indices.
const INDICE_INICIAL = 0
const INDICE_LUSH = ESTACIONES.findIndex((e) => e.url.includes('/lush'))
const GENERO_LUSH = ESTACIONES[INDICE_LUSH].genero
const NOMBRE_INICIAL = ESTACIONES[INDICE_INICIAL].nombre

if (INDICE_LUSH < 0) {
  console.log('FALLO datos: no hay ninguna emisora Lush en el catalogo')
  process.exit(1)
}

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const puerto = Number(process.env.PRUEBA_CDP || 9447)
const electron = path.join(raiz, 'node_modules', 'electron', 'dist', 'electron.exe')
const cajon = path.join(raiz, 'build', '_prueba')
const datos = path.join(cajon, 'datos')
const archivoRadio = path.join(datos, 'radio.json')
const pomodoro = path.join(cajon, 'pomodoro.json')

let pasan = 0
let fallan = 0
const fallos = []
let app = null
let barra = null
let panel = null

function comprobar(nombre, condicion, detalle) {
  if (condicion) {
    pasan += 1
    console.log(`ok    ${nombre}`)
  } else {
    fallan += 1
    fallos.push(nombre)
    console.log(`FALLO ${nombre}${detalle ? ' -> ' + detalle : ''}`)
  }
}

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

function pedirJson(url) {
  return new Promise((resolver, rechazar) => {
    const peticion = http.get(url, { agent: false, timeout: 2000 }, (respuesta) => {
      let cuerpo = ''
      respuesta.setEncoding('utf8')
      respuesta.on('data', (trozo) => { cuerpo += trozo })
      respuesta.on('end', () => {
        try { resolver(JSON.parse(cuerpo)) } catch (error) { rechazar(error) }
      })
    })
    peticion.on('timeout', () => peticion.destroy(new Error('tiempo agotado')))
    peticion.on('error', rechazar)
  })
}

async function paginas(limite = 25000) {
  const final = Date.now() + limite
  while (Date.now() < final) {
    try { return await pedirJson(`http://127.0.0.1:${puerto}/json/list`) } catch { }
    await esperar(250)
  }
  throw new Error('CDP no responde')
}

async function buscarPagina(filtro, limite = 20000) {
  const final = Date.now() + limite
  while (Date.now() < final) {
    const lista = await paginas()
    const pagina = lista.find((p) => p.type === 'page' && p.url.includes(filtro))
    if (pagina) return pagina
    await esperar(250)
  }
  throw new Error(`no aparece la pagina ${filtro}`)
}

function conectar(pagina) {
  const ws = new WebSocket(pagina.webSocketDebuggerUrl)
  let siguiente = 1
  const pendientes = new Map()
  const logs = []
  ws.addEventListener('message', (evento) => {
    const mensaje = JSON.parse(evento.data)
    if (mensaje.id && pendientes.has(mensaje.id)) {
      pendientes.get(mensaje.id)(mensaje)
      pendientes.delete(mensaje.id)
    }
    if (mensaje.method === 'Runtime.consoleAPICalled') {
      logs.push('[consola] ' + mensaje.params.args.map((a) => a.value ?? a.description ?? '').join(' '))
    }
    if (mensaje.method === 'Runtime.exceptionThrown') {
      logs.push('[excepcion] ' + (mensaje.params.exceptionDetails.exception?.description || mensaje.params.exceptionDetails.text))
    }
  })
  function enviar(metodo, params) {
    return new Promise((resolver, rechazar) => {
      const id = siguiente++
      pendientes.set(id, (mensaje) => {
        if (mensaje.error) rechazar(new Error(JSON.stringify(mensaje.error)))
        else resolver(mensaje.result)
      })
      ws.send(JSON.stringify({ id, method: metodo, params }))
      setTimeout(() => {
        if (pendientes.has(id)) {
          pendientes.delete(id)
          rechazar(new Error(`tiempo agotado en ${metodo}`))
        }
      }, 20000)
    })
  }
  const listo = new Promise((resolver, rechazar) => {
    ws.addEventListener('open', resolver)
    ws.addEventListener('error', rechazar)
  })
  return {
    logs,
    async evaluar(expresion) {
      await listo
      await enviar('Runtime.enable')
      const resultado = await enviar('Runtime.evaluate', { expression: expresion, returnByValue: true, awaitPromise: true })
      if (resultado.exceptionDetails) throw new Error(resultado.exceptionDetails.exception?.description || resultado.exceptionDetails.text)
      return resultado.result.value
    },
    async capturar(ruta, color) {
      try {
        await listo
        await enviar('Page.enable')
        await enviar('Emulation.setDefaultBackgroundColorOverride', { color: color || { r: 13, g: 17, b: 23, a: 255 } })
        const captura = await enviar('Page.captureScreenshot', { format: 'png' })
        fs.writeFileSync(ruta, Buffer.from(captura.data, 'base64'))
      } catch (error) {
        console.log('aviso: no se pudo capturar ->', error && error.message ? error.message : error)
      }
    },
    cerrar() {
      try { ws.close() } catch { }
    }
  }
}

async function arrancar() {
  const entorno = { ...process.env, RADIO_DATOS: datos, RADIO_CDP: String(puerto), RADIO_POMODORO: pomodoro }
  delete entorno.ELECTRON_RUN_AS_NODE
  app = spawn(electron, ['.'], { cwd: raiz, stdio: 'ignore', windowsHide: false, env: entorno })
  const pagina = await buscarPagina('barra.html')
  await esperar(1800)
  barra = conectar(pagina)
  return barra
}

async function parar() {
  if (app) {
    try { app.kill() } catch { }
    await esperar(1600)
    app = null
  }
  for (const c of [barra, panel]) if (c) c.cerrar()
  barra = null
  panel = null
}

function leerRadio() {
  try { return JSON.parse(fs.readFileSync(archivoRadio, 'utf8')) } catch { return null }
}

function prepararCajon(estadoInicial) {
  fs.rmSync(cajon, { recursive: true, force: true })
  fs.mkdirSync(datos, { recursive: true })
  // Un Pomodoro de mentira a 1000 px: la barra se tiene que poner al lado.
  fs.writeFileSync(pomodoro, JSON.stringify({ version: 3, ventana: { x: 1000 } }, null, 2), 'utf8')
  if (estadoInicial) fs.writeFileSync(archivoRadio, JSON.stringify(estadoInicial, null, 2), 'utf8')
}

try {
  prepararCajon(null)
  await arrancar()

  // ---------- 1. La barra ----------
  const inicio = await barra.evaluar('window.puente.metricas()')
  comprobar('la barra mide 280 px de ancho', inicio.ancho === 280, JSON.stringify({ ancho: inicio.ancho }))
  comprobar('la barra se coloca al lado del Pomodoro (1000 + 430 + 6)', inicio.x === 1436, JSON.stringify({ x: inicio.x }))
  comprobar('la barra esta pegada a la barra de tareas', inicio.y === inicio.topBarra, JSON.stringify({ y: inicio.y }))
  const nativo = await barra.evaluar('window.puente.nativo()')
  // El vigilante es un proceso aparte y tarda en dar su primera medida: se le
  // da hasta 15 s. Si no llega, se avisa pero no tumba la prueba.
  let anclado = nativo.vigilante && nativo.vigilante.anclado === true
  for (let i = 0; i < 30 && !anclado; i += 1) {
    await esperar(500)
    const visto = await barra.evaluar('window.puente.nativo()')
    anclado = !!(visto.vigilante && visto.vigilante.anclado === true)
  }
  comprobar('el vigilante ancla la barra a la barra de tareas', anclado, JSON.stringify(nativo.vigilante))
  comprobar('la barra no abre el panel al arrancar', nativo.panelAbierto === false)
  const estadoInicialNombre = (await barra.evaluar('window.__radio.estado()')).nombre
  comprobar('la barra muestra la primera emisora del catalogo', estadoInicialNombre === NOMBRE_INICIAL, JSON.stringify({ estadoInicialNombre, NOMBRE_INICIAL }))

  // La cinta del nombre: texto completo duplicado, deslizado por el compositor
  // (CSS animation). Antes era un setInterval que recortaba cuatro letras, y se
  // veia a tirones cuando el hilo principal andaba liado. Se comprueba que la
  // animacion existe, avanza con el tiempo, y que NO queda ningun timer JS de
  // nombre o latido en el hilo (eso era la causa del lag).
  const nombre1 = await barra.evaluar("document.getElementById('nombreTexto').textContent")
  comprobar('la ventana del nombre lleva el ciclo completo', nombre1.includes(' · ') && nombre1.length > 4, JSON.stringify({ nombre1 }))
  comprobar('la ventana del nombre mide cuatro letras de ancho', (await barra.evaluar("document.getElementById('nombre').clientWidth")) <= 34)
  comprobar('el texto esta duplicado para cerrar el bucle', (await barra.evaluar("document.getElementById('nombreEco').textContent")) === nombre1)
  const cinta1 = await barra.evaluar("(() => { const a = document.getAnimations().find(x => x.animationName === 'cinta'); return a ? { t: a.currentTime, d: a.effect.getTiming().duration } : null })()")
  comprobar('la cinta del nombre la mueve una animacion CSS', cinta1 && cinta1.t !== null && cinta1.d >= 6000, JSON.stringify({ cinta1 }))
  await esperar(1100)
  const cinta2 = await barra.evaluar("(() => { const a = document.getAnimations().find(x => x.animationName === 'cinta'); return a ? a.currentTime : null })()")
  comprobar('la cinta avanza sola y a ritmo (compositor)', typeof cinta1?.t === 'number' && typeof cinta2 === 'number' && cinta2 - cinta1.t >= 900, JSON.stringify({ t1: cinta1 && cinta1.t, t2: cinta2 }))

  // El layout no se mueve entre pausa y reproduccion: el ecualizador reserva su sitio.
  const cajaPausa = await barra.evaluar("(() => { const r = document.getElementById('anterior').getBoundingClientRect(); return { x: Math.round(r.left), w: Math.round(document.getElementById('barra').getBoundingClientRect().width) } })()")

  const estadoInicial = await barra.evaluar('window.__radio.estado()')
  comprobar('arranca parada', estadoInicial.sonando === false, JSON.stringify(estadoInicial))
  comprobar('arranca con volumen 70', estadoInicial.volumen === 70, JSON.stringify(estadoInicial))

  // Arrastrar no puede sacarla de la barra de tareas: la Y la manda el proceso.
  await barra.evaluar('window.puente.moverA(999999)')
  await esperar(500)
  const trasMover = await barra.evaluar('window.puente.metricas()')
  comprobar('al arrastrarla sigue pegada a la barra de tareas', trasMover.y === trasMover.topBarra, JSON.stringify({ y: trasMover.y, topBarra: trasMover.topBarra }))
  comprobar('al arrastrarla contra el borde no se sale de la pantalla', trasMover.x < 999999 && trasMover.x > 0, JSON.stringify({ x: trasMover.x }))
  await barra.evaluar('window.puente.moverA(1436)')
  await esperar(400)
  await barra.capturar(path.join(raiz, 'docs', 'radio-1-barra.png'))

  // ---------- 2. Play ----------
  await barra.evaluar("document.getElementById('play').click()")
  await esperar(9000)
  const trasPlay = await barra.evaluar('window.__radio.estado()')
  const guardadoPlay = leerRadio()
  comprobar('al darle a play se pide el stream de la emisora', String(trasPlay.src) === ESTACIONES[INDICE_INICIAL].url, JSON.stringify({ src: trasPlay.src, esperado: ESTACIONES[INDICE_INICIAL].url }))
  comprobar('el estado sonando se guarda en el disco', guardadoPlay && guardadoPlay.sonando === true, JSON.stringify(guardadoPlay))
  comprobar('el boton se pone en pausa', (await barra.evaluar("document.getElementById('playIcono').innerHTML.includes('M7 5h4')")) === true)
  comprobar('la barra se marca como sonando', (await barra.evaluar("document.getElementById('barra').classList.contains('sonando')")) === true)

  // Con el ecualizador visible la barra NO puede recolocarse.
  const cajaSonando = await barra.evaluar("(() => { const r = document.getElementById('anterior').getBoundingClientRect(); return { x: Math.round(r.left), w: Math.round(document.getElementById('barra').getBoundingClientRect().width) } })()")
  comprobar('la barra no se recoloca al darle a play', cajaSonando.x === cajaPausa.x && cajaSonando.w === cajaPausa.w,
    JSON.stringify({ enPausa: cajaPausa, sonando: cajaSonando }))
  if (trasPlay.sonando !== true) console.log('aviso: el stream no llego a sonar en 9 s (puede ser la red, no la app)')
  await barra.capturar(path.join(raiz, 'docs', 'radio-2-sonando.png'))

  // ---------- 2.b El latido lo mueve el compositor, no el hilo principal ----------
  // Red viva contra la regresion del "1 fps": si alguien vuelve a animar con
  // timers de JS, estas animaciones desaparecen de getAnimations o su reloj se
  // atrasa cuando el hilo andaba liado. El currentTime de una animacion CSS
  // avanza 1:1 con el reloj del documento; el de un setInterval, no.
  if (trasPlay.sonando === true) {
    const latidoA = await barra.evaluar("(() => { const a = document.getAnimations().filter(x => x.animationName && x.animationName.startsWith('latido')); return { n: a.length, p: a[0] ? a[0].playState : null, t: a[0] ? a[0].currentTime : null } })()")
    comprobar('el latido son tres animaciones CSS vivas', latidoA.n === 3 && latidoA.p === 'running', JSON.stringify(latidoA))
    await esperar(600)
    const tB = await barra.evaluar("(() => { const a = document.getAnimations().find(x => x.animationName && x.animationName.startsWith('latido')); return a ? a.currentTime : null })()")
    comprobar('el latido avanza al ritmo del reloj', typeof latidoA.t === 'number' && typeof tB === 'number' && tB - latidoA.t >= 500, JSON.stringify({ tA: latidoA.t, tB }))
    // El hilo principal puede estar saturado y el baile no debe enterarse.
    const tAtascoA = await barra.evaluar("(() => { const a = document.getAnimations().find(x => x.animationName && x.animationName.startsWith('latido')); return a ? a.currentTime : null })()")
    await barra.evaluar("(() => { const fin = Date.now() + 500; while (Date.now() < fin) { } return true })()")
    const tAtascoB = await barra.evaluar("(() => { const a = document.getAnimations().find(x => x.animationName && x.animationName.startsWith('latido')); return a ? a.currentTime : null })()")
    comprobar('con el hilo principal atascado 500 ms el latido sigue a su rollo', typeof tAtascoA === 'number' && typeof tAtascoB === 'number' && tAtascoB - tAtascoA >= 350, JSON.stringify({ a: tAtascoA, b: tAtascoB }))
  } else {
    console.log('aviso: sin stream no se comprueba el ritmo del latido')
  }

  // ---------- 3. El panel: primero los generos ----------
  await barra.evaluar("document.getElementById('lista').click()")
  const paginaPanel = await buscarPagina('panel.html')
  panel = conectar(paginaPanel)
  await esperar(1200)
  const IDIOMA = (await barra.evaluar('window.__radio.estado()')).idioma
  const T = textos(IDIOMA)

  // El interruptor que impide que Windows deje de pintar las ventanas
  // transparentes tiene que estar activo de verdad en la app arrancada.
  const arranqueLog = (() => {
    try { return fs.readFileSync(path.join(datos, 'registro.log'), 'utf8') } catch { return '' }
  })()
  comprobar('la app arranca con la oclusion nativa de Windows apagada',
    arranqueLog.includes('CalculateNativeWinOcclusion'), arranqueLog.slice(-240))

  const tarjetasGenero = await panel.evaluar("document.querySelectorAll('.tarjeta.genero').length")
  comprobar('el panel abre con los generos, no con las emisoras', tarjetasGenero === CATALOGO_GENEROS.length + 2,
    JSON.stringify({ tarjetasGenero, generos: CATALOGO_GENEROS.length, esperado: CATALOGO_GENEROS.length + 2 }))
  comprobar('el panel arranca en la pantalla de generos', (await panel.evaluar('window.__panel.estado()')).modo === 'generos')
  const rotulo = await panel.evaluar("document.getElementById('rotulo').textContent")
  comprobar('el panel dice que estas en los generos', rotulo === T.generos.toUpperCase(), JSON.stringify({ rotulo, esperado: T.generos.toUpperCase() }))

  // El buscador de generos.
  await panel.evaluar("(() => { const b=document.getElementById('buscar'); b.value='jazz'; b.dispatchEvent(new Event('input')) })()")
  await esperar(400)
  const filtrados = await panel.evaluar("document.querySelectorAll('.tarjeta.genero').length")
  comprobar('el buscador filtra los generos', filtrados >= 1 && filtrados < CATALOGO_GENEROS.length,
    JSON.stringify({ filtrados, generos: CATALOGO_GENEROS.length }))
  await panel.evaluar("(() => { const b=document.getElementById('buscar'); b.value=''; b.dispatchEvent(new Event('input')) })()")
  await esperar(300)

  // Entrar en el genero de la emisora que esta sonando.
  const generoPrimera = ESTACIONES[INDICE_INICIAL].genero
  const totalGenero = CATALOGO_GENEROS.find((g) => g.id === generoPrimera).total
  await panel.evaluar(`document.querySelector('.tarjeta.genero[data-genero="${generoPrimera}"]').click()`)
  await esperar(500)
  const tarjetasEmisora = await panel.evaluar("document.querySelectorAll('.tarjeta:not(.genero)').length")
  comprobar('al entrar en un genero salen SUS emisoras', tarjetasEmisora === totalGenero, JSON.stringify({ tarjetasEmisora, totalGenero }))
  const activa = await panel.evaluar("document.querySelector('.tarjeta.activa h3').textContent")
  comprobar('el panel marca la emisora que suena', activa === NOMBRE_INICIAL, JSON.stringify({ activa, NOMBRE_INICIAL }))
  comprobar('el panel esta abierto segun el proceso principal', (await barra.evaluar('window.puente.nativo()')).panelAbierto === true)
  await panel.capturar(path.join(raiz, 'docs', 'radio-4-genero.png'))

  // ---------- 3.b tandas y animaciones del panel, contra el lag de render ----------
  // El genero grande ("todas") no puede volver a pintarse entero: 833 tarjetas
  // en la ventana transparente eran el scroll a tirones. Y el buscador no puede
  // reconstruir la rejilla en cada tecla.
  const totalCatalogo = await panel.evaluar('window.__panel.estado().emisoras')
  await panel.evaluar("document.getElementById('volver').click()")
  await esperar(400)
  await panel.evaluar("document.querySelector('.tarjeta.todas').click()")
  await esperar(600)
  const pintadas = await panel.evaluar("document.querySelectorAll('#rejilla .tarjeta:not(.genero)').length")
  comprobar('la lista grande se pinta por tandas, no entera', pintadas >= 200 && pintadas < totalCatalogo,
    JSON.stringify({ pintadas, totalCatalogo }))
  await panel.evaluar("document.querySelector('#rejilla .tarjeta.mas').click()")
  await esperar(600)
  const pintadas2 = await panel.evaluar("document.querySelectorAll('#rejilla .tarjeta:not(.genero)').length")
  comprobar('"ver mas" anade la siguiente tanda', pintadas2 > pintadas, JSON.stringify({ pintadas, pintadas2 }))
  const tEcobuscar1 = await panel.evaluar("(() => { const t0 = performance.now(); const b = document.getElementById('buscar'); b.value = 'a'; b.dispatchEvent(new Event('input')); const t1 = performance.now(); return t1 - t0 })()")
  comprobar('escribir en el buscador no reconstruye la rejilla en la tecla', tEcobuscar1 < 16, JSON.stringify({ ms: Math.round(tEcobuscar1) }))
  await esperar(300)
  const buscadas = await panel.evaluar("document.querySelectorAll('#rejilla .tarjeta:not(.genero)').length")
  comprobar('el filtro del buscador llega a su sitio tras el retardo', buscadas > 0 && buscadas < pintadas2, JSON.stringify({ buscadas, pintadas2 }))
  await panel.evaluar("(() => { const b=document.getElementById('buscar'); b.value=''; b.dispatchEvent(new Event('input')) })()")
  await esperar(300)

  if ((await barra.evaluar('window.__radio.estado()')).sonando === true) {
    const ecoA = await panel.evaluar("(() => { const a = document.getAnimations().filter(x => x.animationName && x.animationName.startsWith('eco')); return { n: a.length, p: a[0] ? a[0].playState : null, t: a[0] ? a[0].currentTime : null } })()")
    comprobar('el eco del panel son cinco animaciones CSS vivas', ecoA.n === 5 && ecoA.p === 'running', JSON.stringify(ecoA))
    // Atascar el hilo del panel pintando tarjetas no debe congelar el eco.
    await panel.evaluar("(() => { const fin = Date.now() + 400; while (Date.now() < fin) { } return true })()")
    const ecoB = await panel.evaluar("(() => { const a = document.getAnimations().find(x => x.animationName && x.animationName.startsWith('eco')); return a ? a.currentTime : null })()")
    comprobar('el eco avanza aunque el hilo del panel este atascado', typeof ecoA.t === 'number' && typeof ecoB === 'number' && ecoB - ecoA.t >= 300, JSON.stringify({ a: ecoA.t, b: ecoB }))
  }

  // El boton de atras vuelve a la pantalla de generos.
  await panel.evaluar("document.getElementById('volver').click()")
  await esperar(400)
  comprobar('el boton de atras regresa a los generos', (await panel.evaluar('window.__panel.estado()')).modo === 'generos')
  await panel.capturar(path.join(raiz, 'docs', 'radio-3-panel.png'))

  // ---------- 3.e. La rueda de ajustes y el idioma ----------
  await panel.evaluar("document.getElementById('ajustes').click()")
  await esperar(500)
  let panelEstado = await panel.evaluar('window.__panel.estado()')
  comprobar('la rueda abre Ajustes', panelEstado.modo === 'ajustes', JSON.stringify(panelEstado))
  const opcionesIdioma = await panel.evaluar("document.getElementById('selIdioma').options.length")
  comprobar('el selector trae el automatico y los doce idiomas', opcionesIdioma === IDIOMAS.length + 1,
    JSON.stringify({ opcionesIdioma, esperado: IDIOMAS.length + 1 }))
  await panel.capturar(path.join(raiz, 'docs', 'radio-5-ajustes.png'))

  // Cambiar a ingles desde la propia app.
  await panel.evaluar("(() => { const s=document.getElementById('selIdioma'); s.value='en'; s.dispatchEvent(new Event('change')) })()")
  await esperar(900)
  panelEstado = await panel.evaluar('window.__panel.estado()')
  comprobar('cambiar a ingles cambia el idioma del panel', panelEstado.idioma === 'en', JSON.stringify(panelEstado))
  const rotuloIngles = await panel.evaluar("document.getElementById('rotulo').textContent")
  comprobar('el panel se repinta en ingles', rotuloIngles === textos('en').ajustes.toUpperCase(), JSON.stringify({ rotuloIngles }))
  comprobar('la barra tambien se entera del idioma', (await barra.evaluar('window.__radio.estado()')).idioma === 'en')

  // Los tooltips de la barra se repintan con el idioma: antes solo lo hacia el
  // de play, y al pasar a ingles estos cuatro se quedaban en castellano.
  const tooltipsEn = await barra.evaluar("(() => ({ lista: document.getElementById('lista').title, anterior: document.getElementById('anterior').title, siguiente: document.getElementById('siguiente').title, volumen: document.getElementById('volumen').title }))()")
  comprobar('los tooltips de la barra cambian a ingles',
    tooltipsEn.lista === textos('en').listaEmisoras && tooltipsEn.anterior === textos('en').anterior &&
    tooltipsEn.siguiente === textos('en').siguiente && tooltipsEn.volumen.includes(textos('en').volumen),
    JSON.stringify(tooltipsEn))

  // El idioma elegido se guarda en el disco.
  let guardadoIdioma = leerRadio()
  for (let i = 0; i < 12 && !(guardadoIdioma && guardadoIdioma.ajustes && guardadoIdioma.ajustes.idioma === 'en'); i += 1) {
    await esperar(250)
    guardadoIdioma = leerRadio()
  }
  comprobar('el idioma se guarda en el disco', guardadoIdioma && guardadoIdioma.ajustes && guardadoIdioma.ajustes.idioma === 'en',
    JSON.stringify(guardadoIdioma && guardadoIdioma.ajustes))

  // A la lista de generos y de ahi a Chillout, que mezcla paises (Rusia,
  // Ucrania, Alemania...) con curadas (Smooth Chill).
  await panel.evaluar("document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }))")
  await esperar(500)
  await panel.evaluar("document.querySelector('.tarjeta.genero[data-genero=\"chillout\"]').click()")
  await esperar(900)
  const leerTarjetas = "(() => [...document.querySelectorAll('#rejilla .tarjeta:not(.genero):not(.mas)')].map((c) => ({ nombre: c.querySelector('h3').textContent, tag: c.querySelector('.tag').textContent, desc: c.querySelector('p').textContent })))()"
  const tarjetasEn = await panel.evaluar(leerTarjetas)
  const curadaEn = tarjetasEn.find((x) => x.nombre === 'Smooth Chill')
  comprobar('una descripcion curada se traduce al ingles', Boolean(curadaEn) && curadaEn.desc === DESCRIPCIONES_ESTACION['Smooth Chill'].en,
    JSON.stringify(curadaEn))
  comprobar('los paises de las tarjetas se traducen',
    tarjetasEn.some((x) => /^(United States|Germany|Russia|Ukraine|Canada|France|Italy|Spain)\b/.test(x.tag)) &&
    !tarjetasEn.some((x) => /Estados Unidos|Alemania|Rusia|Ucrania|Canadá|Francia|Italia|España/.test(`${x.tag} ${x.desc}`)),
    JSON.stringify(tarjetasEn.slice(0, 6)))

  // ---------- 3.f. Los doce idiomas, uno por uno, en la app viva ----------
  // Nada de muestras a mano: se recorre el catalogo real y se compara CADA
  // tarjeta de Chillout (etiqueta y descripcion) con lo que debe salir en ese
  // idioma. Si manana una emisora nueva no se traduce, aqui se ve. Tambien se
  // comprueban los cuatro tooltips de la barra en cada idioma.
  const catalogoPorNombre = new Map(ESTACIONES.map((e) => [e.nombre, e]))
  const fallosIdioma = []
  for (const codigo of IDIOMAS.map((i) => i.codigo)) {
    await panel.evaluar("document.getElementById('ajustes').click()")
    await esperar(400)
    await panel.evaluar(`(() => { const s=document.getElementById('selIdioma'); s.value=${JSON.stringify(codigo)}; s.dispatchEvent(new Event('change')) })()`)
    await esperar(600)
    await panel.evaluar("document.getElementById('volver').click()")
    await esperar(700)

    const idiomaPanel = (await panel.evaluar('window.__panel.estado()')).idioma
    if (idiomaPanel !== codigo) fallosIdioma.push(`${codigo}: el panel sigue en ${idiomaPanel}`)

    const T = textos(codigo)
    const tips = await barra.evaluar("(() => ({ lista: document.getElementById('lista').title, anterior: document.getElementById('anterior').title, siguiente: document.getElementById('siguiente').title, volumen: document.getElementById('volumen').title }))()")
    if (tips.lista !== T.listaEmisoras || tips.anterior !== T.anterior || tips.siguiente !== T.siguiente || !tips.volumen.includes(T.volumen)) {
      fallosIdioma.push(`${codigo}: tooltips ${JSON.stringify(tips)}`)
    }

    // Los rotulos de Ajustes y el titulo de la ventana ya no estan en el HTML:
    // los pone pintarTextos. Se comprueba que de verdad llegan traducidos.
    const rotulos = await panel.evaluar("(() => ({ idioma: document.getElementById('tIdioma').textContent, ahora: document.getElementById('tAhora').textContent, acerca: document.getElementById('tAcerca').textContent, version: document.getElementById('lVersion').textContent, titulo: document.title }))()")
    if (rotulos.idioma !== T.idioma || rotulos.ahora !== T.ahoraSuena ||
      rotulos.acerca !== T.acercaDe.toUpperCase() || rotulos.version !== T.version ||
      rotulos.titulo !== T.emisoras) {
      fallosIdioma.push(`${codigo}: rotulos ${JSON.stringify(rotulos)}`)
    }

    const tarjetas = await panel.evaluar(leerTarjetas)
    if (!tarjetas.length) fallosIdioma.push(`${codigo}: no se pintaron tarjetas`)
    for (const t of tarjetas) {
      const base = catalogoPorNombre.get(t.nombre)
      if (!base) continue
      const tagEsperado = etiquetaEstacion(codigo, base.etiqueta)
      const descEsperada = descripcionEstacion(codigo, base)
      if (t.tag !== tagEsperado) fallosIdioma.push(`${codigo}: ${t.nombre} etiqueta "${t.tag}" != "${tagEsperado}"`)
      if (t.desc !== descEsperada) fallosIdioma.push(`${codigo}: ${t.nombre} descripcion "${t.desc}" != "${descEsperada}"`)
    }

    // El corazon tambien es interfaz: su titulo y su aria cambian de idioma.
    const corazon = await panel.evaluar("(() => { const c = document.querySelector('#rejilla .tarjeta-caja .corazon'); if (!c) return null; return { indice: Number(c.dataset.indice), title: c.title, aria: c.getAttribute('aria-label'), pressed: c.getAttribute('aria-pressed'), activo: c.classList.contains('activo') } })()")
    if (!corazon || corazon.title !== T.marcarFavorito || corazon.aria !== T.marcarFavorito ||
      corazon.pressed !== 'false' || corazon.activo) {
      fallosIdioma.push(`${codigo}: corazon ${JSON.stringify(corazon)}`)
    }
  }
  comprobar('los doce idiomas traducen tooltips y tarjetas', fallosIdioma.length === 0, JSON.stringify(fallosIdioma.slice(0, 8)))

  // De vuelta al espanol (el bucle termina en el ultimo idioma) para probar los
  // favoritos y el resto de la prueba como antes.
  await panel.evaluar("(() => { const s=document.getElementById('selIdioma'); s.value='es'; s.dispatchEvent(new Event('change')) })()")
  await esperar(600)
  comprobar('se puede volver al espanol', (await panel.evaluar('window.__panel.estado()')).idioma === 'es')

  // ---------- 3.g. Favoritos ----------
  // Se marca la primera emisora de Chillout con el corazon de verdad: tiene que
  // encenderse, guardarse por URL, no cambiar de emisora, aparecer en una vista
  // "Favoritos" como Todas y sobrevivir a recargar el panel.
  const tarjetaFav = await panel.evaluar("(() => { const c = document.querySelector('#rejilla .tarjeta-caja'); if (!c) return null; const t = c.querySelector('.tarjeta'); const f = c.querySelector('.corazon'); return { indice: Number(t.dataset.indice), nombre: t.querySelector('h3').textContent, activo: f.classList.contains('activo'), pressed: f.getAttribute('aria-pressed') } })()")
  comprobar('hay una tarjeta con corazon para probar', Boolean(tarjetaFav) && tarjetaFav.activo === false && tarjetaFav.pressed === 'false',
    JSON.stringify(tarjetaFav))
  const estacionAntesDelCorazon = (await barra.evaluar('window.__radio.estado()')).estacion

  await panel.evaluar("document.querySelector('#rejilla .tarjeta-caja .corazon').click()")
  await esperar(700)
  const favTrasPulsar = await panel.evaluar('window.__panel.estado()')
  const corazonEncendido = await panel.evaluar("(() => { const f = document.querySelector('#rejilla .tarjeta-caja .corazon'); return { activo: f.classList.contains('activo'), pressed: f.getAttribute('aria-pressed'), titulo: f.title } })()")
  comprobar('el corazon marca la emisora como favorita', favTrasPulsar.favoritos.includes(tarjetaFav.indice), JSON.stringify(favTrasPulsar))
  comprobar('el corazon se enciende y se anuncia bien',
    corazonEncendido.activo && corazonEncendido.pressed === 'true' && corazonEncendido.titulo === textos('es').quitarFavorito,
    JSON.stringify(corazonEncendido))
  comprobar('dar al corazon no cambia la emisora',
    (await barra.evaluar('window.__radio.estado()')).estacion === estacionAntesDelCorazon)
  let favEnDisco = leerRadio()
  for (let i = 0; i < 12 && !(favEnDisco && Array.isArray(favEnDisco.favoritos) && favEnDisco.favoritos.includes(ESTACIONES[tarjetaFav.indice].url)); i += 1) {
    await esperar(250)
    favEnDisco = leerRadio()
  }
  comprobar('el favorito se guarda por URL',
    Boolean(favEnDisco) && Array.isArray(favEnDisco.favoritos) && favEnDisco.favoritos.includes(ESTACIONES[tarjetaFav.indice].url),
    JSON.stringify(favEnDisco && favEnDisco.favoritos))

  // La seccion "Favoritos" aparece en la lista de generos, cuenta la emisora y
  // abre solo las marcadas.
  await panel.evaluar("document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }))")
  await esperar(600)
  const seccionFavoritos = await panel.evaluar("(() => { const c = document.querySelector('.tarjeta.genero[data-genero=\"favoritos\"]'); if (!c) return null; return { titulo: c.querySelector('h3').textContent, cuenta: c.querySelector('.tag').textContent, texto: c.querySelector('p').textContent } })()")
  comprobar('la seccion Favoritos aparece como una vista mas',
    Boolean(seccionFavoritos) && seccionFavoritos.titulo === textos('es').favoritos &&
    /^1\b/.test(seccionFavoritos.cuenta) && seccionFavoritos.texto.includes(tarjetaFav.nombre),
    JSON.stringify(seccionFavoritos))
  await panel.evaluar("document.querySelector('.tarjeta.genero[data-genero=\"favoritos\"]').click()")
  await esperar(900)
  const enFavoritos = await panel.evaluar('window.__panel.estado()')
  const tarjetasEnFavoritos = await panel.evaluar(leerTarjetas)
  comprobar('Favoritos abre solo las emisoras marcadas',
    enFavoritos.modo === 'emisoras' && enFavoritos.generoAbierto === 'favoritos' &&
    tarjetasEnFavoritos.length === 1 && tarjetasEnFavoritos[0].nombre === tarjetaFav.nombre,
    JSON.stringify({ enFavoritos, tarjetasEnFavoritos }))
  comprobar('dentro de Favoritos el corazon sigue encendido',
    (await panel.evaluar("document.querySelector('#rejilla .tarjeta-caja .corazon').classList.contains('activo')")) === true)

  // Recargar el panel estando en Favoritos: vuelve a pedir el estado al principal.
  await panel.evaluar('setTimeout(() => location.reload(), 0); true')
  await esperar(1200)
  let favTrasRecarga = null
  for (let i = 0; i < 20; i += 1) {
    try {
      favTrasRecarga = await panel.evaluar('window.__panel && window.__panel.estado()')
    } catch {
      favTrasRecarga = null
    }
    if (favTrasRecarga && favTrasRecarga.favoritos.includes(tarjetaFav.indice)) break
    await esperar(300)
  }
  comprobar('al recargar el panel el favorito sigue',
    Boolean(favTrasRecarga) && favTrasRecarga.favoritos.includes(tarjetaFav.indice), JSON.stringify(favTrasRecarga))
  let corazonTrasRecarga = null
  for (let i = 0; i < 20; i += 1) {
    try {
      const haySeccion = await panel.evaluar("Boolean(document.querySelector('.tarjeta.genero[data-genero=\"favoritos\"]'))")
      if (haySeccion) await panel.evaluar("document.querySelector('.tarjeta.genero[data-genero=\"favoritos\"]').click()")
      await esperar(400)
      corazonTrasRecarga = await panel.evaluar("(() => { const f = document.querySelector('#rejilla .tarjeta-caja .corazon'); return f ? { indice: Number(f.dataset.indice), activo: f.classList.contains('activo') } : null })()")
    } catch {
      corazonTrasRecarga = null
    }
    if (corazonTrasRecarga) break
    await esperar(300)
  }
  comprobar('al volver a Favoritos el corazon sigue encendido',
    Boolean(corazonTrasRecarga) && corazonTrasRecarga.indice === tarjetaFav.indice && corazonTrasRecarga.activo,
    JSON.stringify(corazonTrasRecarga))

  // Quitar el corazon desde Favoritos: la emisora sale de la vista y queda el aviso.
  await panel.evaluar("document.querySelector('#rejilla .tarjeta-caja .corazon').click()")
  await esperar(700)
  const favQuitado = await panel.evaluar('window.__panel.estado()')
  const vacioFavoritos = await panel.evaluar("(() => { const v = document.querySelector('#rejilla .vacio'); return { texto: v ? v.textContent : null, tarjetas: document.querySelectorAll('#rejilla .tarjeta-caja').length } })()")
  comprobar('quitar el corazon saca la emisora de Favoritos',
    !favQuitado.favoritos.includes(tarjetaFav.indice) && vacioFavoritos.tarjetas === 0 &&
    vacioFavoritos.texto === textos('es').favoritosVacio,
    JSON.stringify({ favQuitado, vacioFavoritos }))
  let favLimpio = leerRadio()
  for (let i = 0; i < 12 && !(favLimpio && Array.isArray(favLimpio.favoritos) && !favLimpio.favoritos.includes(ESTACIONES[tarjetaFav.indice].url)); i += 1) {
    await esperar(250)
    favLimpio = leerRadio()
  }
  comprobar('el favorito se borra del disco',
    Boolean(favLimpio) && !favLimpio.favoritos.includes(ESTACIONES[tarjetaFav.indice].url),
    JSON.stringify(favLimpio && favLimpio.favoritos))

  // Vuelta a la lista de generos y a Ajustes, para que Escape (y el resto de la
  // prueba) vuelva a caer en la lista de generos como antes.
  await panel.evaluar("document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }))")
  await esperar(500)
  await panel.evaluar("document.getElementById('ajustes').click()")
  await esperar(400)

  // El interruptor de "la lista sigue a la emisora".
  await panel.evaluar("(() => { const c=document.getElementById('chkSeguir'); c.checked=false; c.dispatchEvent(new Event('change')) })()")
  await esperar(600)
  let guardadoSeguir = leerRadio()
  for (let i = 0; i < 12 && !(guardadoSeguir && guardadoSeguir.ajustes && guardadoSeguir.ajustes.seguirEmisora === false); i += 1) {
    await esperar(250)
    guardadoSeguir = leerRadio()
  }
  comprobar('apagar "la lista sigue a la emisora" se guarda', guardadoSeguir && guardadoSeguir.ajustes && guardadoSeguir.ajustes.seguirEmisora === false,
    JSON.stringify(guardadoSeguir && guardadoSeguir.ajustes))
  await panel.evaluar("(() => { const c=document.getElementById('chkSeguir'); c.checked=true; c.dispatchEvent(new Event('change')) })()")
  await esperar(500)
  comprobar('la lista vuelve a seguir a la emisora', (await leerRadio()).ajustes.seguirEmisora === true)

  // Escape sale de Ajustes y vuelve a donde estaba.
  await panel.evaluar("document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }))")
  await esperar(500)
  comprobar('Escape sale de Ajustes', (await panel.evaluar('window.__panel.estado()')).modo === 'generos')

  // ---------- 3.b. El boton de la barra contrae el panel ----------
  const esperarPanel = async (valor, ms = 4000) => {
    for (let i = 0; i < ms / 150; i += 1) {
      if ((await barra.evaluar('window.puente.nativo()')).panelAbierto === valor) return true
      await esperar(150)
    }
    return false
  }
  await barra.evaluar("document.getElementById('lista').click()")
  comprobar('el boton de la barra contrae el panel abierto', await esperarPanel(false))

  // ---------- 3.c. El panel aguanta el paso del tiempo ----------
  // Antes se cerraba solo al perder el foco: el clic en ☰ le quitaba el foco y
  // el panel se plegaba a los 120 ms. Ese era el "pasa un tiempo y no abre".
  await esperar(500)
  await barra.evaluar("document.getElementById('lista').click()")
  await esperarPanel(true)
  await esperar(2600)
  const trasEspera = await barra.evaluar('window.puente.nativo()')
  comprobar('el panel sigue abierto sin tocarlo 2,6 s', trasEspera.panelAbierto === true && trasEspera.panelVisible === true,
    JSON.stringify({ panelAbierto: trasEspera.panelAbierto, panelVisible: trasEspera.panelVisible }))

  // Y sigue abierto despues de cambiar de emisora con la barra.
  await barra.evaluar("document.getElementById('siguiente').click()")
  await esperar(1200)
  const trasSiguiente = await barra.evaluar('window.puente.nativo()')
  comprobar('el panel sigue abierto tras usar la barra', trasSiguiente.panelAbierto === true && trasSiguiente.panelVisible === true,
    JSON.stringify({ panelAbierto: trasSiguiente.panelAbierto, panelVisible: trasSiguiente.panelVisible }))

  // ---------- 3.d. El boton abre y cierra ----------
  await barra.evaluar("document.getElementById('lista').click()")
  comprobar('el boton de la barra cierra el panel', await esperarPanel(false))
  await esperar(400)
  await barra.evaluar("document.getElementById('lista').click()")
  comprobar('el boton lo vuelve a abrir', await esperarPanel(true))

  // ---------- 4. Cambiar de emisora desde el panel ----------
  await panel.evaluar(`document.querySelector('.tarjeta.genero[data-genero="${GENERO_LUSH}"]').click()`)
  await esperar(400)
  await panel.evaluar(`document.querySelector('.tarjeta[data-indice="${INDICE_LUSH}"]').click()`)
  // El stream tarda en abrir: se espera a que la barra pida el de Lush.
  let srcLush = await barra.evaluar('window.__radio.estado()')
  for (let i = 0; i < 20 && String(srcLush.src) !== ESTACIONES[INDICE_LUSH].url; i += 1) {
    await esperar(300)
    srcLush = await barra.evaluar('window.__radio.estado()')
  }
  const nombreBarra = srcLush.nombre
  comprobar('al elegir Lush en su genero, la barra cambia de emisora', nombreBarra === ESTACIONES[INDICE_LUSH].nombre,
    JSON.stringify({ nombreBarra, esperado: ESTACIONES[INDICE_LUSH].nombre }))
  comprobar('la barra pide el stream de Lush', String(srcLush.src) === ESTACIONES[INDICE_LUSH].url, JSON.stringify({ src: srcLush.src }))
  let guardadoLush = leerRadio()
  for (let i = 0; i < 20 && !(guardadoLush && guardadoLush.estacion === INDICE_LUSH); i += 1) {
    await esperar(300)
    guardadoLush = leerRadio()
  }
  comprobar('la emisora elegida se guarda en el disco', guardadoLush && guardadoLush.estacion === INDICE_LUSH, JSON.stringify(guardadoLush))
  comprobar('en el disco queda la url, no solo el numero', guardadoLush && guardadoLush.url === ESTACIONES[INDICE_LUSH].url, JSON.stringify(guardadoLush))

  // ---------- 4.b. El boton de volver atras ----------
  const INDICE_ANTERIOR = (INDICE_LUSH - 1 + TOTAL) % TOTAL
  await barra.evaluar("document.getElementById('anterior').click()")
  let nombreAtras = ''
  for (let i = 0; i < 20 && nombreAtras !== ESTACIONES[INDICE_ANTERIOR].nombre; i += 1) {
    await esperar(300)
    nombreAtras = (await barra.evaluar('window.__radio.estado()')).nombre
  }
  const estadoAtras = await barra.evaluar('window.__radio.estado()')
  comprobar('el boton de atras pone la emisora anterior', nombreAtras === ESTACIONES[INDICE_ANTERIOR].nombre,
    JSON.stringify({ nombreAtras, esperado: ESTACIONES[INDICE_ANTERIOR].nombre }))
  comprobar('atras deja el indice correcto', estadoAtras.estacion === INDICE_ANTERIOR, JSON.stringify(estadoAtras))
  let srcAtras = estadoAtras
  for (let i = 0; i < 15 && String(srcAtras.src) !== ESTACIONES[INDICE_ANTERIOR].url; i += 1) {
    await esperar(300)
    srcAtras = await barra.evaluar('window.__radio.estado()')
  }
  comprobar('atras pide el stream de la emisora anterior', String(srcAtras.src) === ESTACIONES[INDICE_ANTERIOR].url, JSON.stringify({ src: srcAtras.src }))

  // Lo que se pidió: mover la emisora desde la barra NO pliega el panel.
  const trasAtras = await barra.evaluar('window.puente.nativo()')
  comprobar('el panel sigue abierto al cambiar de emisora desde la barra', trasAtras.panelAbierto === true && trasAtras.panelVisible === true,
    JSON.stringify({ panelAbierto: trasAtras.panelAbierto, panelVisible: trasAtras.panelVisible }))
  // Y la lista te sigue: si la emisora nueva es de otro genero, el panel entra en el.
  const estadoPanel = await panel.evaluar('window.__panel.estado()')
  comprobar('la lista se mueve al genero de la emisora nueva', estadoPanel.generoAbierto === ESTACIONES[INDICE_ANTERIOR].genero,
    JSON.stringify(estadoPanel))
  const activaEnPanel = await panel.evaluar("document.querySelector('.tarjeta.activa h3').textContent")
  comprobar('el panel se entera del cambio hecho desde la barra', activaEnPanel === ESTACIONES[INDICE_ANTERIOR].nombre,
    JSON.stringify({ activaEnPanel }))

  // Se vuelve a Lush para el resto de la prueba (primero se sale del genero).
  await panel.evaluar("document.getElementById('volver').click()")
  await esperar(300)
  await panel.evaluar(`document.querySelector('.tarjeta.genero[data-genero="${GENERO_LUSH}"]').click()`)
  await esperar(300)
  await panel.evaluar(`document.querySelector('.tarjeta[data-indice="${INDICE_LUSH}"]').click()`)
  await esperar(1400)

  // ---------- 5. Volumen ----------
  await panel.evaluar("const v = document.getElementById('vol'); v.value = '35'; v.dispatchEvent(new Event('input'))")
  await esperar(1200)
  const estadoVol = await barra.evaluar('window.__radio.estado()')
  comprobar('el volumen del panel llega a la barra', Math.abs(estadoVol.volumen - 35) < 1, JSON.stringify({ volumen: estadoVol.volumen }))
  await esperar(600)
  const guardadoVol = leerRadio()
  comprobar('el volumen se guarda en el disco', guardadoVol && Math.abs(guardadoVol.volumen - 35) < 1, JSON.stringify(guardadoVol))

  // ---------- 5.b. Volumen en la propia barra, sin desplegar nada ----------
  await barra.evaluar("const v = document.getElementById('vol'); v.value = '18'; v.dispatchEvent(new Event('input'))")
  await esperar(700)
  const volBarra = await barra.evaluar('window.__radio.estado()')
  comprobar('el deslizador de la barra cambia el volumen', Math.abs(volBarra.volumen - 18) < 1, JSON.stringify(volBarra))
  let guardadoBarra = leerRadio()
  for (let i = 0; i < 10 && !(guardadoBarra && Math.abs(guardadoBarra.volumen - 18) < 1); i += 1) {
    await esperar(300)
    guardadoBarra = leerRadio()
  }
  comprobar('el volumen puesto en la barra se guarda', guardadoBarra && Math.abs(guardadoBarra.volumen - 18) < 1, JSON.stringify(guardadoBarra))
  comprobar('el panel se entera del volumen puesto en la barra',
    Math.abs(Number(await panel.evaluar("document.getElementById('vol').value")) - 18) < 1)

  // La rueda del raton encima de la barra: cinco arriba, cinco abajo.
  await barra.evaluar("document.getElementById('barra').dispatchEvent(new WheelEvent('wheel', { deltaY: -120, bubbles: true, cancelable: true }))")
  await esperar(500)
  const trasRueda = await barra.evaluar('window.__radio.estado()')
  comprobar('la rueda del raton sube el volumen', Math.abs(trasRueda.volumen - 23) < 1, JSON.stringify(trasRueda))
  await barra.evaluar("document.getElementById('barra').dispatchEvent(new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true }))")
  await esperar(500)
  const trasRuedaAbajo = await barra.evaluar('window.__radio.estado()')
  comprobar('la rueda del raton baja el volumen', Math.abs(trasRuedaAbajo.volumen - 18) < 1, JSON.stringify(trasRuedaAbajo))

  // ---------- 6. Cerrar el panel con Escape ----------
  // Primero se sale del genero, despues se cierra: dos Escapes.
  await panel.evaluar("document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }))")
  await esperar(500)
  comprobar('Escape primero sale del genero abierto', (await panel.evaluar('window.__panel.estado()')).modo === 'generos')
  await panel.evaluar("document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }))")
  comprobar('el segundo Escape cierra el panel', await esperarPanel(false))
  panel.cerrar()
  panel = null

  // ---------- 7. Reinicio: sigue donde estaba ----------
  await parar()
  await esperar(600)
  const antesDelReinicio = leerRadio()
  comprobar('antes de reiniciar el disco dice Lush, sonando y 18', antesDelReinicio.estacion === INDICE_LUSH && antesDelReinicio.sonando === true && Math.abs(antesDelReinicio.volumen - 18) < 1, JSON.stringify(antesDelReinicio))
  await arrancar()
  const trasReinicio = await barra.evaluar('window.__radio.estado()')
  comprobar('al reiniciar sigue en Lush', trasReinicio.estacion === INDICE_LUSH, JSON.stringify(trasReinicio))
  comprobar('al reiniciar el volumen sigue en 18', Math.abs(trasReinicio.volumen - 18) < 1, JSON.stringify(trasReinicio))
  // El stream tarda en abrir: se le da hasta 12 s para que suene de verdad.
  let suenaTrasReinicio = trasReinicio.sonando === true
  for (let i = 0; i < 24 && !suenaTrasReinicio; i += 1) {
    await esperar(500)
    suenaTrasReinicio = (await barra.evaluar('window.__radio.estado()')).sonando === true
  }
  comprobar('al reiniciar vuelve a sonar sola', suenaTrasReinicio === true, JSON.stringify(await barra.evaluar('window.__radio.estado()')))

  // ---------- 7.a. Un pantallazo corto no puede esconder la barra ----------
  // Menu Inicio, busqueda, miniatura de la barra de tareas o el recorte duran
  // menos de un segundo. Antes bastaban 300 ms para ocultar el widget y volver
  // a mostrarlo: el parpadeo que se ve en el video. Ahora se exige 1,5 s.
  comprobar('antes del pantallazo corto la barra esta visible',
    (await barra.evaluar('window.puente.nativo()')).visible === true)
  const pantallazo = spawn('powershell.exe', [
    '-NoProfile', '-ExecutionPolicy', 'Bypass',
    '-File', path.join(raiz, 'tools', 'pantalla-completa.ps1'), '-Segundos', '1'
  ], { cwd: raiz, stdio: 'ignore', windowsHide: true })
  let seEscondioEnPantallazo = false
  for (let i = 0; i < 22; i += 1) {
    await esperar(200)
    const n = await barra.evaluar('window.puente.nativo()')
    if (n.ocultoPorJuego === true || n.visible === false) {
      seEscondioEnPantallazo = true
      break
    }
  }
  comprobar('un pantallazo corto no esconde la barra', seEscondioEnPantallazo === false)
  await new Promise((resolver) => {
    if (pantallazo.exitCode !== null) return resolver()
    pantallazo.once('exit', resolver)
    setTimeout(resolver, 4000)
  })
  await esperar(500)

  // ---------- 7.a-bis. La capa, forzada y sin depender del foco ----------
  // Windows no siempre deja que la ventana de prueba se ponga delante (el foco
  // se queda en Electron), asi que el detector real no es fiable al 100 %.
  // Este gancho (solo con RADIO_DATOS) fija "juego delante" y comprueba que la
  // barra se esconde, y que reaparece al quitarlo.
  await barra.evaluar('window.puente.pruebaJuego(true)')
  await esperar(800)
  const conJuegoForzado = await barra.evaluar('window.puente.nativo()')
  comprobar('con juego la barra se esconde',
    conJuegoForzado.visible === false && conJuegoForzado.ocultoPorJuego === true,
    JSON.stringify({ visible: conJuegoForzado.visible, encima: conJuegoForzado.encima, ocultoPorJuego: conJuegoForzado.ocultoPorJuego }))
  await barra.evaluar('window.puente.pruebaJuego(false)')
  await esperar(800)
  const sinJuegoForzado = await barra.evaluar('window.puente.nativo()')
  comprobar('sin juego la barra reaparece',
    sinJuegoForzado.visible === true && sinJuegoForzado.ocultoPorJuego === false,
    JSON.stringify({ visible: sinJuegoForzado.visible, encima: sinJuegoForzado.encima, ocultoPorJuego: sinJuegoForzado.ocultoPorJuego }))
  await barra.evaluar('window.puente.pruebaJuego(null)')
  await esperar(600)

  // ---------- 7.b. Pantalla completa: la barra se deja tapar y la radio sigue ----------
  // Se usa tools\pantalla-completa.ps1, el MISMO que Pomodoro y Notas: una
  // ventana real sin bordes que ocupa el monitor y se pone en primer plano. Es
  // el caso de Valorant y de cualquier juego: si el detector se tragase eso, la
  // barra se quedaria encima del juego.
  comprobar('la app sabe si hay un juego a pantalla completa al arrancar', (await barra.evaluar('window.puente.nativo()')).ocultoPorJuego === false)
  const juego = spawn('powershell.exe', [
    '-NoProfile', '-ExecutionPolicy', 'Bypass',
    '-File', path.join(raiz, 'tools', 'pantalla-completa.ps1'), '-Segundos', '20'
  ], { cwd: raiz, stdio: 'ignore', windowsHide: true })

  // Se espera a que la barra se aparte y despues se toma una muestra ESTABLE:
  // la app exige 1,5 s de pantalla completa (o 400 ms si es d3d), asi que
  // comparar un pico con una foto suelta da falsos negativos.
  const muestraEstable = async (ms = 6000) => {
    let previa = null
    let iguales = 0
    const fin = Date.now() + ms
    while (Date.now() < fin) {
      const n = await barra.evaluar('window.puente.nativo()')
      const v = n.vigilante || {}
      const firma = JSON.stringify([n.ocultoPorJuego, n.visible, v.pantallaCompleta, v.motivo, v.proceso])
      if (firma === previa) iguales += 1
      else { previa = firma; iguales = 0 }
      if (iguales >= 3) return n
      await esperar(250)
    }
    return null
  }

  let oculto = false
  for (let i = 0; i < 24 && !oculto; i += 1) {
    await esperar(500)
    oculto = (await barra.evaluar('window.puente.nativo()')).ocultoPorJuego === true
  }
  const conJuego = await muestraEstable()
  if (!conJuego) {
    comprobar('la barra se aparta exactamente cuando toca', false, 'no hubo muestra estable')
  } else {
  const v = conJuego.vigilante || {}
  const cubre = Array.isArray(v.rect) && Array.isArray(v.monitor) &&
    v.rect[0] <= v.monitor[0] + 1 && v.rect[1] <= v.monitor[1] + 1 &&
    v.rect[2] >= v.monitor[2] - 1 && v.rect[3] >= v.monitor[3] - 1
  const procesoDelante = String(v.proceso || '')
  const claseDelante = String(v.primero || '')
  const esRecorte = /snipping|screenclip|screenclipping|snip|screenshot/i.test(procesoDelante)
  const esShell = ['explorer', 'StartMenuExperienceHost', 'SearchHost', 'SearchApp', 'ShellExperienceHost', 'TextInputHost'].includes(procesoDelante) ||
    ['Progman', 'WorkerW', 'Shell_TrayWnd', 'Shell_SecondaryTrayWnd', 'Windows.UI.Core.CoreWindow'].includes(claseDelante)
  const debeApartarse = v.pantallaCompleta === true && !esRecorte && !esShell &&
    (v.motivo === 'd3d' || v.motivo === 'presentacion' || cubre)
  comprobar('la barra se deja tapar exactamente cuando toca', conJuego.ocultoPorJuego === debeApartarse,
    JSON.stringify({ dijo: conJuego.ocultoPorJuego, tocaba: debeApartarse, motivo: v.motivo, cubre, delante: procesoDelante }))
  if (debeApartarse) {
    comprobar('la barra se esconde entera',
      conJuego.visible === false,
      JSON.stringify({ visible: conJuego.visible, encima: conJuego.encima }))
  }
  comprobar('el detector dice POR QUE (d3d, busy, presentacion o tapa el monitor)',
    Boolean(v.motivo && v.motivo !== 'nada'), JSON.stringify(v.motivo))
  comprobar('una ventana del sistema (menu Inicio, buscador) no aparta la barra', debeApartarse || conJuego.ocultoPorJuego === false,
    JSON.stringify({ motivo: v.motivo, delante: procesoDelante }))
  }
  comprobar('con la barra tapada la radio sigue sonando', (await barra.evaluar('window.__radio.estado()')).sonando === true)

  try { juego.kill() } catch { }
  let volvio = false
  for (let i = 0; i < 20 && !volvio; i += 1) {
    await esperar(500)
    const m = await barra.evaluar('window.puente.nativo()')
    volvio = m.visible === true && m.ocultoPorJuego === false
  }
  comprobar('al cerrar el juego la barra vuelve sola', volvio === true)

  // ---------- 7.c. Pulsar la tecla Windows no aparta la barra ----------
  // El menu Inicio tambien tapa el monitor y tambien pide "pantalla completa" al
  // shell. Antes, pulsar Windows hacia desaparecer el widget un instante.
  const pulsar = (tecla) => spawn('powershell.exe', [
    '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(raiz, 'tools', 'tecla.ps1'), '-Tecla', tecla
  ], { cwd: raiz, stdio: 'ignore', windowsHide: true })

  pulsar('inicio')
  await esperar(1500)
  const conMenu = await barra.evaluar('window.puente.nativo()')
  comprobar('con el menu Inicio abierto la barra sigue visible', conMenu.visible === true && conMenu.ocultoPorJuego === false,
    JSON.stringify({ visible: conMenu.visible, ocultoPorJuego: conMenu.ocultoPorJuego, vigilante: conMenu.vigilante }))
  pulsar('escape')
  await esperar(1200)
  const trasMenu = await barra.evaluar('window.puente.nativo()')
  comprobar('al cerrar el menu Inicio la barra sigue donde estaba', trasMenu.visible === true, JSON.stringify({ visible: trasMenu.visible }))

  // ---------- 8. radio.json envenenado ----------
  await parar()
  await esperar(600)
  fs.writeFileSync(archivoRadio, JSON.stringify({ estacion: 999, url: 'http://inseguro.example/x', volumen: 'x', sonando: 'si', ventana: { x: 'aqui' }, ajustes: { idioma: 'fr' } }), 'utf8')
  await arrancar()
  const trasVeneno = await barra.evaluar('window.__radio.estado()')
  comprobar('un indice imposible cae en la ultima emisora', trasVeneno.estacion === TOTAL - 1, JSON.stringify(trasVeneno))
  comprobar('una url guardada por http no se usa', trasVeneno.nombre === ESTACIONES[TOTAL - 1].nombre, JSON.stringify({ nombre: trasVeneno.nombre }))
  comprobar('un volumen basura vuelve a 70', trasVeneno.volumen === 70, JSON.stringify(trasVeneno))
  comprobar('un sonando que no es true deja la radio parada', trasVeneno.sonando === false, JSON.stringify(trasVeneno))
  comprobar('el idioma guardado se aplica al arrancar', trasVeneno.idioma === 'fr', JSON.stringify({ idioma: trasVeneno.idioma }))
  const metricasVeneno = await barra.evaluar('window.puente.metricas()')
  comprobar('una x imposible no saca la barra de la pantalla', metricasVeneno.x >= 8, JSON.stringify({ x: metricasVeneno.x }))

  // ---------- 8.b. La emisora guardada se reconoce por su URL ----------
  // Si el catalogo cambia de orden, el numero guardado ya no vale: la URL si.
  await parar()
  await esperar(600)
  const indiceGuardado = INDICE_LUSH
  fs.writeFileSync(archivoRadio, JSON.stringify({ estacion: 0, url: ESTACIONES[indiceGuardado].url, volumen: 60, sonando: false, ventana: { x: 1200 } }), 'utf8')
  await arrancar()
  const trasUrl = await barra.evaluar('window.__radio.estado()')
  comprobar('al arrancar se respeta la emisora guardada por url', trasUrl.estacion === indiceGuardado, JSON.stringify({ estacion: trasUrl.estacion, esperado: indiceGuardado }))

  // ---------- 8.c. "Reanudar al abrir" apagado ----------
  await parar()
  await esperar(600)
  fs.writeFileSync(archivoRadio, JSON.stringify({
    estacion: INDICE_LUSH,
    url: ESTACIONES[INDICE_LUSH].url,
    volumen: 50,
    sonando: true,
    ventana: { x: 1200 },
    ajustes: { reanudar: false }
  }), 'utf8')
  await arrancar()
  await esperar(1500)
  const trasNoReanudar = await barra.evaluar('window.__radio.estado()')
  comprobar('con "Reanudar al abrir" apagado no arranca sola',
    trasNoReanudar.sonando === false && trasNoReanudar.paused === true, JSON.stringify(trasNoReanudar))

  // ---------- 9. Sin excepciones en consola ----------
  const erroresBarra = (barra.logs || []).filter((l) => l.startsWith('[excepcion]'))
  comprobar('la barra no lanza excepciones', erroresBarra.length === 0, erroresBarra.join(' | '))
} catch (error) {
  fallan += 1
  fallos.push('la prueba se corto')
  console.log('FALLO la prueba se corto ->', error && error.message ? error.message : error)
} finally {
  await parar()
}

console.log(`\n${pasan} comprobaciones pasadas, ${fallan} fallos`)
if (fallan > 0) {
  console.log('RESULTADO: FALLO -> ' + fallos.join(', '))
  process.exit(1)
}
console.log('RESULTADO: OK')
