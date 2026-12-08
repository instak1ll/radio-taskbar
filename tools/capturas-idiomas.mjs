// Captura el panel en varios idiomas para el README y la ficha de la Store.
// Arranca la app de verdad con datos aislados y cambia el idioma desde el
// selector, igual que haria el usuario. No toca su radio.json.
//
// Uso: node tools/capturas-idiomas.mjs
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const puerto = Number(process.env.PRUEBA_CDP || 9451)
const electron = path.join(raiz, 'node_modules', 'electron', 'dist', 'electron.exe')
const cajon = path.join(raiz, 'build', '_prueba')
const datos = path.join(cajon, 'datos-idiomas')
const salida = path.join(raiz, 'docs')

const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

function pedirJson(url) {
  return new Promise((resolver, rechazar) => {
    const peticion = http.get(url, { agent: false, timeout: 2000 }, (respuesta) => {
      let cuerpo = ''
      respuesta.setEncoding('utf8')
      respuesta.on('data', (t) => { cuerpo += t })
      respuesta.on('end', () => {
        try { resolver(JSON.parse(cuerpo)) } catch (error) { rechazar(error) }
      })
    })
    peticion.on('timeout', () => peticion.destroy(new Error('tiempo agotado')))
    peticion.on('error', rechazar)
  })
}

async function paginas() {
  for (let i = 0; i < 80; i += 1) {
    try { return await pedirJson(`http://127.0.0.1:${puerto}/json/list`) } catch { }
    await esperar(250)
  }
  throw new Error('CDP no responde')
}

async function buscarPagina(filtro) {
  for (let i = 0; i < 80; i += 1) {
    const lista = await paginas()
    const pagina = lista.find((p) => p.type === 'page' && p.url.includes(filtro))
    if (pagina) return pagina
    await esperar(250)
  }
  throw new Error(`no aparece ${filtro}`)
}

function conectar(pagina) {
  const ws = new WebSocket(pagina.webSocketDebuggerUrl)
  let siguiente = 1
  const pendientes = new Map()
  ws.addEventListener('message', (evento) => {
    const mensaje = JSON.parse(evento.data)
    if (mensaje.id && pendientes.has(mensaje.id)) {
      pendientes.get(mensaje.id)(mensaje)
      pendientes.delete(mensaje.id)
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
    async evaluar(expresion) {
      await listo
      await enviar('Runtime.enable')
      const resultado = await enviar('Runtime.evaluate', { expression: expresion, returnByValue: true, awaitPromise: true })
      if (resultado.exceptionDetails) throw new Error(resultado.exceptionDetails.exception?.description || resultado.exceptionDetails.text)
      return resultado.result.value
    },
    async capturar(ruta) {
      await listo
      await enviar('Page.enable')
      await enviar('Emulation.setDefaultBackgroundColorOverride', { color: { r: 13, g: 17, b: 23, a: 255 } })
      const captura = await enviar('Page.captureScreenshot', { format: 'png' })
      fs.writeFileSync(ruta, Buffer.from(captura.data, 'base64'))
    },
    cerrar() { try { ws.close() } catch { } }
  }
}

let app = null
let barra = null
let panel = null

try {
  fs.rmSync(datos, { recursive: true, force: true })
  fs.mkdirSync(datos, { recursive: true })
  const entorno = { ...process.env, RADIO_DATOS: datos, RADIO_CDP: String(puerto) }
  delete entorno.ELECTRON_RUN_AS_NODE
  app = spawn(electron, ['.'], { cwd: raiz, stdio: 'ignore', windowsHide: false, env: entorno })

  barra = conectar(await buscarPagina('barra.html'))
  await esperar(2200)
  // La pildora de la cabecera solo se lee entera con un nombre de cuatro letras
  // o menos: el resto desfila en bucle. Se busca una corta antes de capturar.
  let nombrePildora = ''
  for (let i = 0; i < 60; i += 1) {
    nombrePildora = await barra.evaluar("document.getElementById('nombreTexto').textContent")
    const corto = String(nombrePildora).split('·')[0].trim()
    if (corto.length > 0 && corto.length <= 4) break
    await barra.evaluar("document.getElementById('siguiente').click()")
    await esperar(320)
  }
  await esperar(400)
  await barra.capturar(path.join(salida, 'radio-0-barra.png'))
  console.log('captura radio-0-barra.png con', nombrePildora)
  await barra.evaluar("document.getElementById('lista').click()")
  panel = conectar(await buscarPagina('panel.html'))
  await esperar(1400)

  const idiomas = [
    ['en', 'radio-6-ingles.png'],
    ['zh', 'radio-7-chino.png'],
    ['ar', 'radio-8-arabe.png'],
    ['ja', 'radio-9-japones.png']
  ]
  for (const [idioma, archivo] of idiomas) {
    await panel.evaluar(`(() => { const s = document.getElementById('ajustes'); s.click(); return true })()`)
    await esperar(400)
    const cambiado = await panel.evaluar(`(() => {
      const s = document.getElementById('selIdioma')
      if (!s) return 'sin selector'
      s.value = '${idioma}'
      s.dispatchEvent(new Event('change'))
      return s.value
    })()`)
    await esperar(900)
    await panel.evaluar("(() => { const v = document.getElementById('volver'); if (v) { v.click(); return true } return false })()")
    await esperar(700)
    await panel.capturar(path.join(salida, archivo))
    console.log('captura', archivo, 'idioma', cambiado)
  }

  // El ingles es el idioma de las fotos publicas: se capturan las tres vistas
  // (generos, emisoras de un genero y ajustes) con la interfaz en ingles.
  await panel.evaluar("document.getElementById('ajustes').click()")
  await esperar(400)
  await panel.evaluar("(() => { const s = document.getElementById('selIdioma'); s.value = 'en'; s.dispatchEvent(new Event('change')) })()")
  await esperar(900)
  await panel.evaluar("(() => { const v = document.getElementById('volver'); if (v) { v.click(); return true } return false })()")
  await esperar(700)
  await panel.capturar(path.join(salida, 'radio-6-ingles.png'))
  console.log('captura radio-6-ingles.png (generos)')

  await panel.evaluar("document.querySelector('.tarjeta.genero[data-genero=\"chillout\"]').click()")
  await esperar(800)
  await panel.capturar(path.join(salida, 'radio-10-ingles-genero.png'))
  console.log('captura radio-10-ingles-genero.png (emisoras)')

  await panel.evaluar("document.getElementById('ajustes').click()")
  await esperar(600)
  await panel.capturar(path.join(salida, 'radio-11-ingles-ajustes.png'))
  console.log('captura radio-11-ingles-ajustes.png (ajustes)')
  await panel.evaluar("(() => { const v = document.getElementById('volver'); if (v) { v.click(); return true } return false })()")
  await esperar(500)

  // Se deja el estado como estaba: espanol.
  await panel.evaluar("document.getElementById('ajustes').click()")
  await esperar(300)
  await panel.evaluar("(() => { const s = document.getElementById('selIdioma'); s.value = 'es'; s.dispatchEvent(new Event('change')) })()")
  await esperar(500)
} finally {
  if (panel) panel.cerrar()
  if (barra) barra.cerrar()
  if (app) {
    try { app.kill() } catch { }
    await esperar(1200)
  }
}
