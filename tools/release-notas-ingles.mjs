// Reescribe las notas de la release v2.0.0 en ingles, que es el idioma del repo.
// Uso: node tools/release-notas-ingles.mjs
import fs from 'node:fs'

const auth = JSON.parse(fs.readFileSync('D:/Agentes/tools/.gh-auth.json', 'utf8'))
const token = auth.token || auth.access_token || auth.oauth_token || auth.gh_token
const repo = 'instak1ll/radio-taskbar'
const version = '2.0.0'

const cuerpo = [
  `Radio Taskbar ${version} — free internet radio in your Windows taskbar.`,
  '',
  '- **833 internet radio stations**, each one checked before it enters the catalogue.',
  '- **19 genres** plus Favourites and All.',
  '- **A 280 px pill anchored to the taskbar** with `Shell_TrayWnd`, no z-order tricks.',
  '- **12 languages** with Windows detection. Arabic is right to left and the panel mirrors itself.',
  '- **Favourites**, accent-free search, volume with the mouse wheel and resume on start.',
  '- **Hides itself** while a game or a video is fullscreen.',
  '- **No account, no ads, no telemetry.** Everything stays in `%APPDATA%\\Radio Taskbar\\radio.json`.',
  '',
  '![Radio Taskbar](https://instak1ll.github.io/radio-taskbar/assets/social-preview.png)',
  '',
  '**Install:** run `Radio-Taskbar-2.0.0-setup.exe`. It installs per user and creates a Desktop shortcut.',
  '',
  'The build is signed with a local development certificate, so Windows SmartScreen will warn. Choose **More info** and then **Run anyway**. A trusted certificate or the Microsoft Store removes that warning.',
  '',
  'Requires Windows 10 or 11, x64.',
  '',
  'Website: https://instak1ll.github.io/radio-taskbar/ · Privacy: https://instak1ll.github.io/radio-taskbar/privacy.html',
  '',
  'SHA-256: `3a035b950e90f7555135ae742d244120a8a5a6f6d35caba4bb27247a8c6c9845`'
].join('\n')

const respuesta = await fetch(`https://api.github.com/repos/${repo}/releases/tags/v${version}`, {
  headers: {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'radio-taskbar-release'
  }
})
const release = await respuesta.json()
if (!release.id) {
  console.error('no encuentro la release:', JSON.stringify(release).slice(0, 300))
  process.exit(1)
}

const patch = await fetch(`https://api.github.com/repos/${repo}/releases/${release.id}`, {
  method: 'PATCH',
  headers: {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'User-Agent': 'radio-taskbar-release'
  },
  body: JSON.stringify({ name: `Radio Taskbar ${version}`, body: cuerpo })
})
const datos = await patch.json()
const ingles = !/[áéíóúñ¿¡]/.test(datos.body || '')
console.log('release:', patch.status, datos.html_url)
console.log('notas en ingles:', ingles, '·', (datos.body || '').length, 'caracteres')
