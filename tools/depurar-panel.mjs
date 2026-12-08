// Reproduce el caso del usuario: la app arranca con el panel guardado como
// abierto y despues pulsa la lista. Vuelca lo que ve el proceso principal y lo
// que ve de verdad la ventana del panel.
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const puerto = 9450
const electron = path.join(raiz, 'node_modules', 'electron', 'dist', 'electron.exe')
const datos = path.join(raiz, 'build', '_panel')
const pomodoro = path.join(datos, 'pomodoro.json')

fs.rmSync(datos, { recursive: true, force: true })
fs.mkdirSync(datos, { recursive: true })
fs.writeFileSync(pomodoro, JSON.stringify({ ventana: { x: 1000 } }), 'utf8')
// Estado igual al de su equipo: el panel estaba abierto al cerrar.
fs.writeFileSync(path.join(datos, 'radio.json'), JSON.stringify({ version: 1, estacion: 5, volumen: 70, sonando: false, ventana: { x: 1200 }, panel: true }), 'utf8')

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

async function listaPaginas(limite = 20000) {
  const fin = Date.now() + limite
  while (Date.now() < fin) {
    try { return await pedirJson(`http://127.0.0.1:${puerto}/json/list`) } catch { }
    await esperar(250)
  }
  throw new Error('CDP no responde')
}

async function buscar(filtro) {
  const fin = Date.now() + 20000
  while (Date.now() < fin) {
    const lista = await listaPaginas()
    const p = lista.find((x) => x.type === 'page' && x.url.includes(filtro))
    if (p) return p
    await esperar(250)
  }
  throw new Error('no aparece ' + filtro)
}

function conectar(pagina) {
  const ws = new WebSocket(pagina.webSocketDebuggerUrl)
  let n = 1
  const pend = new Map()
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data)
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id) }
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
    async evaluar(expr) {
      await listo
      if (!habilitado) { await enviar('Runtime.enable'); habilitado = true }
      const r = await enviar('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
      return r.result.value
    },
    cerrar() { try { ws.close() } catch { } }
  }
}

const entorno = { ...process.env, RADIO_DATOS: datos, RADIO_CDP: String(puerto), RADIO_POMODORO: pomodoro }
delete entorno.ELECTRON_RUN_AS_NODE

const app = spawn(electron, ['.'], { cwd: raiz, stdio: 'ignore', windowsHide: false, env: entorno })
const barra = conectar(await buscar('barra.html'))
await esperar(4000)

async function volcar(titulo) {
  const n = await barra.evaluar('window.puente.nativo()')
  const paginas = await listaPaginas()
  const tienePanel = paginas.some((p) => p.url.includes('panel.html'))
  console.log(`\n${titulo}`)
  console.log(`  panelAbierto=${n.panelAbierto} panelVisible=${n.panelVisible} panelMedida=${JSON.stringify(n.panelMedida)}`)
  console.log(`  pagina del panel cargada en Chromium: ${tienePanel}`)
}

try {
  await volcar('1. recien arrancada (radio.json decia panel abierto)')

  // Pulsar la lista, como el usuario.
  await barra.evaluar("document.getElementById('lista').click()")
  await esperar(1500)
  await volcar('2. tras pulsar la lista')

  // Otra vez.
  await barra.evaluar("document.getElementById('lista').click()")
  await esperar(1500)
  await volcar('3. segunda pulsacion')

  await barra.evaluar("document.getElementById('lista').click()")
  await esperar(1500)
  await volcar('4. tercera pulsacion')
} catch (error) {
  console.log('SE CORTO: ' + (error && error.message))
} finally {
  try { app.kill() } catch { }
  barra.cerrar()
  await esperar(1500)
}
