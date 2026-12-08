// Instrumento de depuracion: reproduce el caso del boton de atras y del Escape
// y saca el rastro interno de la barra (window.__radio.historial()).
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const puerto = 9448
const electron = path.join(raiz, 'node_modules', 'electron', 'dist', 'electron.exe')
const datos = path.join(raiz, 'build', '_depura')
const archivo = path.join(datos, 'radio.json')

fs.rmSync(datos, { recursive: true, force: true })
fs.mkdirSync(datos, { recursive: true })
const pomodoro = path.join(datos, 'pomodoro.json')
fs.writeFileSync(pomodoro, JSON.stringify({ ventana: { x: 1000 } }), 'utf8')

const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

function pedirJson(url) {
  return new Promise((resolver, rechazar) => {
    const p = http.get(url, { agent: false, timeout: 2000 }, (r) => {
      let c = ''
      r.setEncoding('utf8')
      r.on('data', (t) => { c += t })
      r.on('end', () => { try { resolver(JSON.parse(c)) } catch (e) { rechazar(e) } })
    })
    p.on('timeout', () => p.destroy(new Error('timeout')))
    p.on('error', rechazar)
  })
}

async function buscar(filtro, limite = 25000) {
  const fin = Date.now() + limite
  while (Date.now() < fin) {
    try {
      const lista = await pedirJson(`http://127.0.0.1:${puerto}/json/list`)
      const p = lista.find((x) => x.type === 'page' && x.url.includes(filtro))
      if (p) return p
    } catch { }
    await esperar(250)
  }
  throw new Error('no aparece ' + filtro)
}

function conectar(pagina) {
  const ws = new WebSocket(pagina.webSocketDebuggerUrl)
  let n = 1
  const pend = new Map()
  const logs = []
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data)
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id) }
    if (m.method === 'Runtime.consoleAPICalled') logs.push('[consola] ' + m.params.args.map((a) => a.value ?? a.description ?? '').join(' '))
    if (m.method === 'Runtime.exceptionThrown') logs.push('[excepcion] ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text))
  })
  const enviar = (metodo, params) => new Promise((res, rej) => {
    const id = n++
    pend.set(id, (m) => (m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result)))
    ws.send(JSON.stringify({ id, method: metodo, params }))
    setTimeout(() => { if (pend.has(id)) { pend.delete(id); rej(new Error('timeout ' + metodo)) } }, 15000)
  })
  const listo = new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej) })
  let habilitado = false
  return {
    logs,
    async evaluar(expr) {
      await listo
      if (!habilitado) { await enviar('Runtime.enable'); habilitado = true }
      const r = await enviar('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
      return r.result.value
    }
  }
}

const entorno = { ...process.env, RADIO_DATOS: datos, RADIO_CDP: String(puerto), RADIO_POMODORO: pomodoro }
delete entorno.ELECTRON_RUN_AS_NODE

const app = spawn(electron, ['.'], { cwd: raiz, stdio: 'ignore', windowsHide: false, env: entorno })
const barra = conectar(await buscar('barra.html'))
await esperar(2500)

const volcar = async (titulo) => {
  const e = await barra.evaluar('window.__radio.estado()')
  const m = await barra.evaluar('window.puente.nativo()')
  let disco = null
  try { disco = JSON.parse(fs.readFileSync(archivo, 'utf8')) } catch { }
  console.log(`\n${titulo}`)
  console.log(`  barra: estacion=${e.estacion} sonando=${e.sonando} src=${e.src.split('/').pop()} ready=${e.readyState}`)
  console.log(`  disco: estacion=${disco && disco.estacion} sonando=${disco && disco.sonando}`)
  console.log(`  panelAbierto=${m.panelAbierto} visible=${m.visible}`)
}

try {
  await volcar('0. arranque')

  await barra.evaluar("document.getElementById('play').click()")
  await esperar(5000)
  await volcar('1. tras play')

  await barra.evaluar("document.getElementById('lista').click()")
  await esperar(2500)
  await volcar('2. panel abierto')
  const panel = conectar(await buscar('panel.html'))
  await esperar(1200)
  console.log('  tarjetas en el panel: ' + await panel.evaluar("document.querySelectorAll('.tarjeta').length"))

  await panel.evaluar("document.querySelector('.tarjeta[data-indice=\"2\"]').click()")
  await esperar(2500)
  await volcar('3. elegida Lush (2)')

  await barra.evaluar("document.getElementById('anterior').click()")
  await esperar(400)
  await volcar('4. atras +400ms')
  await esperar(1800)
  await volcar('5. atras +2,2s')

  console.log('\n--- rastro de la barra ---')
  for (const linea of await barra.evaluar('window.__radio.historial()')) {
    console.log('  ' + JSON.stringify(linea))
  }

  await panel.evaluar("document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }))")
  await esperar(1500)
  await volcar('6. tras Escape')

  console.log('\n--- consola de la barra ---')
  for (const l of barra.logs.slice(-20)) console.log('  ' + l)
} catch (error) {
  console.log('SE CORTO: ' + (error && error.message))
} finally {
  try { app.kill() } catch { }
  await esperar(1500)
}
