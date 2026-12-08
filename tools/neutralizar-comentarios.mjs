// Deja neutros los comentarios que hablaban del autor del encargo en primera
// persona, para que el codigo publicado no lleve notas de desarrollo privadas.
// Solo toca comentarios: ni una linea de logica.
// Uso: node tools/neutralizar-comentarios.mjs
import fs from 'node:fs'
import path from 'node:path'

const raiz = path.dirname(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')))
const carpetas = ['src', 'tools', 'build']
const extensiones = new Set(['.mjs', '.js', '.cjs', '.cs', '.py', '.ps1', '.vbs', '.cmd', '.html'])
const cambios = [
  [/el usuario/g, 'el usuario'],
  [/El usuario/g, 'El usuario'],
  [/del usuario/g, 'del usuario'],
  [/al usuario/g, 'al usuario'],
  [/lo que se pidió/g, 'lo que se pidió'],
  [/Lo que se pidió/g, 'Lo que se pidió']
]

let tocados = 0
function recorrer(carpeta) {
  for (const entrada of fs.readdirSync(carpeta, { withFileTypes: true })) {
    const ruta = path.join(carpeta, entrada.name)
    if (entrada.isDirectory()) {
      if (entrada.name === 'node_modules' || entrada.name === 'target' || entrada.name === 'release') continue
      recorrer(ruta)
      continue
    }
    if (!extensiones.has(path.extname(entrada.name))) continue
    const original = fs.readFileSync(ruta, 'utf8')
    let texto = original
    for (const [patron, sustituto] of cambios) texto = texto.replace(patron, sustituto)
    if (texto !== original) {
      fs.writeFileSync(ruta, texto, 'utf8')
      tocados += 1
      console.log('tocado:', path.relative(raiz, ruta))
    }
  }
}

for (const carpeta of carpetas) {
  const ruta = path.join(raiz, carpeta)
  if (fs.existsSync(ruta)) recorrer(ruta)
}
console.log('archivos tocados:', tocados)
