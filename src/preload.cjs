// Puente seguro entre las ventanas y el proceso principal.
// Las paginas no tienen acceso a node: solo a estos metodos.
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('puente', {
  pedirEstado: () => ipcRenderer.invoke('estado:pedir'),
  reportar: (datos) => ipcRenderer.invoke('reportar', datos),
  mando: (tipo, datos) => ipcRenderer.invoke('mando', tipo, datos),
  alEstado: (funcion) => ipcRenderer.on('estado', (_evento, datos) => funcion(datos)),
  alMando: (funcion) => ipcRenderer.on('mando', (_evento, datos) => funcion(datos)),
  metricas: () => ipcRenderer.invoke('barra:metricas'),
  moverA: (x) => ipcRenderer.invoke('barra:mover-a', x),
  menu: () => ipcRenderer.invoke('barra:menu'),
  nativo: () => ipcRenderer.invoke('nativo'),
  pruebaJuego: (valor) => ipcRenderer.invoke('prueba:juego', valor)
})
