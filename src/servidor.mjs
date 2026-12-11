// Servidor HTTP local del modo --fondo.
//
// En GNOME Wayland una aplicacion normal no puede dibujar en la barra superior:
// la barra es el shell. El motor de audio se queda en Electron (una ventana
// oculta con el <audio>) y este servidor es la puerta que usa la extension del
// shell (y, en la fase 2, el applet de Plasma) para leer el estado y mandar
// acciones.
//
// Escucha SOLO en 127.0.0.1. No hay autenticacion: es un servicio de la sesion
// del usuario, no de la red.
import http from 'node:http'

const LIMITE_CUERPO = 64 * 1024

const CABECERAS = {
  'Cache-Control': 'no-store'
}

function responder(res, codigo, datos) {
  if (datos === null || datos === undefined) {
    res.writeHead(codigo, CABECERAS)
    res.end()
    return
  }
  const cuerpo = JSON.stringify(datos)
  res.writeHead(codigo, {
    ...CABECERAS,
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(cuerpo)
  })
  res.end(cuerpo)
}

function leerCuerpo(req) {
  return new Promise((resolve, reject) => {
    let total = 0
    const trozos = []
    req.on('data', (trozo) => {
      total += trozo.length
      if (total > LIMITE_CUERPO) {
        reject(new Error('cuerpo-demasiado-grande'))
        req.destroy()
        return
      }
      trozos.push(trozo)
    })
    req.on('end', () => resolve(Buffer.concat(trozos).toString('utf8')))
    req.on('error', reject)
  })
}

export function crearServidor({
  puerto = 4875,
  alEstado,
  alCatalogo,
  alAccion,
  registrar = () => { }
}) {
  let servidor = null

  async function manejar(req, res) {
    const url = new URL(req.url || '/', `http://127.0.0.1:${puerto}`)

    if (req.method === 'OPTIONS') {
      responder(res, 204, null)
      return
    }

    if (req.method === 'GET' && url.pathname === '/api/salud') {
      responder(res, 200, {
        ok: true,
        servicio: 'radio-taskbar',
        plataforma: process.platform,
        puerto
      })
      return
    }

    if (req.method === 'GET' && url.pathname === '/api/estado') {
      responder(res, 200, alEstado())
      return
    }

    if (req.method === 'GET' && url.pathname === '/api/catalogo') {
      responder(res, 200, alCatalogo())
      return
    }

    if (req.method === 'POST' && url.pathname === '/api/accion') {
      let datos
      try {
        const texto = await leerCuerpo(req)
        datos = texto ? JSON.parse(texto) : {}
      } catch (error) {
        responder(res, 400, { ok: false, motivo: 'json-invalido', detalle: String(error && error.message ? error.message : error) })
        return
      }
      if (!datos || typeof datos !== 'object' || typeof datos.accion !== 'string') {
        responder(res, 400, { ok: false, motivo: 'accion-invalida' })
        return
      }
      let resultado
      try {
        resultado = await alAccion(datos.accion, datos)
      } catch (error) {
        responder(res, 500, { ok: false, motivo: 'error-accion', detalle: String(error && error.message ? error.message : error) })
        return
      }
      const codigo = resultado && resultado.ok === false ? 400 : 200
      responder(res, codigo, { ...(resultado || {}), estado: alEstado() })
      return
    }

    responder(res, 404, { ok: false, motivo: 'ruta-desconocida', ruta: url.pathname })
  }

  return {
    escuchar() {
      return new Promise((resolve, reject) => {
        servidor = http.createServer((req, res) => {
          manejar(req, res).catch((error) => {
            registrar(`servidor: error atendiendo ${req.method} ${req.url}: ${error && error.message ? error.message : error}`)
            try {
              responder(res, 500, { ok: false, motivo: 'error-interno' })
            } catch { }
          })
        })
        servidor.on('error', (error) => reject(error))
        servidor.listen(puerto, '127.0.0.1', () => {
          registrar(`servidor HTTP escuchando en http://127.0.0.1:${puerto}`)
          resolve({ puerto })
        })
      })
    },
    cerrar() {
      return new Promise((resolve) => {
        if (!servidor) { resolve(); return }
        try {
          servidor.closeAllConnections?.()
        } catch { }
        servidor.close(() => {
          servidor = null
          resolve()
        })
      })
    }
  }
}
