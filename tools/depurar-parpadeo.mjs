// Reproduce los dos parpadeos que ha visto el usuario:
//   1. Win+Shift+S (recorte de Windows) hace desaparecer y volver la barra.
//   2. El boton de la lista parpadea al abrir.
//
// Muestrea el estado de la app cada 100 ms y apunta cada cambio. No juzga: saca
// las transiciones para saber que pasa de verdad.
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const puerto = 9449
const electron = path.join(raiz, 'node_modules', 'electron', 'dist', 'electron.exe')
const datos = path.join(raiz, 'build', '_parpadeo')
const pomodoro = path.join(datos, 'pomodoro.json')

fs.rmSync(datos, { recursive: true, force: true })
fs.mkdirSync(datos, { recursive: true })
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
    }
  }
}

/** Muestrea el estado cada 100 ms y devuelve SOLO los cambios. */
async function muestrear(barra, ms, etiqueta) {
  const fin = Date.now() + ms
  const cambios = []
  let previo = null
  while (Date.now() < fin) {
    const n = await barra.evaluar('window.puente.nativo()')
    const actual = {
      oculto: n.ocultoPorJuego,
      visible: n.visible,
      panel: n.panelAbierto,
      panelVisible: n.panelVisible,
      quns: n.vigilante && n.vigilante.quns,
      motivo: n.vigilante && n.vigilante.motivo,
      delante: n.vigilante && n.vigilante.proceso
    }
    const firma = JSON.stringify(actual)
    if (firma !== previo) {
      cambios.push({ t: Date.now(), ...actual })
      previo = firma
    }
    await esperar(100)
  }
  console.log(`\n=== ${etiqueta} (${cambios.length} cambios)`)
  for (const c of cambios) console.log('  ' + JSON.stringify(c))
  return cambios
}

const entorno = { ...process.env, RADIO_DATOS: datos, RADIO_CDP: String(puerto), RADIO_POMODORO: pomodoro }
delete entorno.ELECTRON_RUN_AS_NODE

const app = spawn(electron, ['.'], { cwd: raiz, stdio: 'ignore', windowsHide: false, env: entorno })
const barra = conectar(await buscar('barra.html'))
await esperar(2500)

try {
  // ---------- 1. El recorte de Windows ----------
  console.log('lanzando el recorte de Windows (ms-screenclip:)')
  spawn('cmd.exe', ['/c', 'start', 'ms-screenclip:'], { stdio: 'ignore', windowsHide: true, detached: true })
  const trasRecorte = await muestrear(barra, 6000, 'con el recorte abierto')
  // Cerrar el recorte
  spawn('powershell.exe', ['-NoProfile', '-Command', "Get-Process ScreenClippingHost,SnippingTool -ErrorAction SilentlyContinue | Stop-Process -Force"], { stdio: 'ignore', windowsHide: true })
  await esperar(2500)
  await muestrear(barra, 2500, 'tras cerrar el recorte')

  // ---------- 2. El boton de la lista, con clic de verdad ----------
  const metricas = await barra.evaluar('window.puente.metricas()')
  const caja = await barra.evaluar("(() => { const r = document.getElementById('lista').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })()")
  const x = Math.round(metricas.x + caja.x)
  const y = Math.round(metricas.y + caja.y)
  console.log(`\nclic de verdad en ${x},${y}`)
  spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(raiz, 'tools', 'clic.ps1'), '-X', String(x), '-Y', String(y)], { stdio: 'ignore', windowsHide: true })
  const trasClic = await muestrear(barra, 3500, 'tras el clic en la lista')
  console.log('cambios de panel: ' + trasClic.filter((c) => c.panel !== undefined).map((c) => c.panel).join(' -> '))
} catch (error) {
  console.log('SE CORTO: ' + (error && error.message))
} finally {
  try { app.kill() } catch { }
  await esperar(1200)
}
