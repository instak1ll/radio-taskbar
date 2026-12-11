# Radio Taskbar — Rádio grátis na barra de tarefas do Windows

<p align="center">
  <a href="README.es.md">🇪🇸 Español</a> ·
  <a href="README.md">🇬🇧 English</a> ·
  <a href="README.fr.md">🇫🇷 Français</a> ·
  <a href="README.de.md">🇩🇪 Deutsch</a> ·
  <a href="README.it.md">🇮🇹 Italiano</a> ·
  <strong>🇵🇹 Português</strong> ·
  <a href="README.ru.md">🇷🇺 Русский</a> ·
  <a href="README.zh.md">🇨🇳 中文</a> ·
  <a href="README.ja.md">🇯🇵 日本語</a> ·
  <a href="README.ko.md">🇰🇷 한국어</a> ·
  <a href="README.ar.md">🇸🇦 العربية</a> ·
  <a href="README.hi.md">🇮🇳 हिन्दी</a>
</p>

<div align="center">

<img src="assets/logo.png" alt="Radio Taskbar: rádio grátis na Internet na barra de tarefas do Windows" width="132" height="132" />

**Rádio grátis e música grátis na barra de tarefas do Windows.**
833 estações reais, 19 géneros e 12 idiomas numa pílula de 280 px ancorada na
barra de tarefas. Sem conta, sem anúncios, sem telemetria e sem abrir o
navegador.

![Radio Taskbar](https://img.shields.io/badge/Radio%20Taskbar-r%C3%A1dio%20internet-7c5cff)
![Estações](https://img.shields.io/badge/esta%C3%A7%C3%B5es-833-22d3ee)
![Géneros](https://img.shields.io/badge/g%C3%A9neros-19-3ed598)
![Idiomas](https://img.shields.io/badge/idiomas-12-ffb020)
![Windows](https://img.shields.io/badge/plataforma-Windows%2010%20%7C%2011-0078d4)
![Electron](https://img.shields.io/badge/Electron-45-24c8db)
![License](https://img.shields.io/badge/license-MIT-3a3a3a)

[![Web](https://img.shields.io/badge/site-online-3ed598)](https://instak1ll.github.io/radio-taskbar/)
[![Microsoft Store](https://img.shields.io/badge/Microsoft%20Store-em%20breve-brightgreen)](docs/STORE.md)
[![Issues](https://img.shields.io/badge/issues-abertas-blue)](https://github.com/instak1ll/radio-taskbar/issues)

</div>

![Radio Taskbar com a lista de estações aberta](assets/app.png)

## O que é o Radio Taskbar

O Radio Taskbar é um **leitor de rádio grátis para Windows** que vive dentro da
barra de tarefas. Não é mais um separador do navegador nem uma janela que se
perde atrás de tudo. É uma pílula pequena como um ícone com play, pausa, estação
anterior, seguinte, volume e uma lista com **833 estações** de **rádio na
Internet** organizadas em **19 géneros**.

Pensa no rádio do carro, mas na barra de tarefas do computador: **música grátis
enquanto trabalhas**, sem anúncios, sem conta e sem subscrição. A música vem de
cada estação, a aplicação apenas a reproduz.

Se procuravas **rádio grátis para PC**, **música grátis para trabalhar**, **rádio
online sem registo** ou um **leitor de rádio leve para Windows**, é exatamente
isto.

## Porquê outra aplicação de rádio

Porque as de sempre incomodam:

| O costume | Radio Taskbar |
|---|---|
| Mais um separador do navegador, a rádio entre 40 separadores | Uma pílula de 280 px na barra, sempre à vista |
| Registo, conta, anúncios ou subscrição | Nada. Abres e toca |
| Catálogos com três géneros e quatro estações mortas | 833 estações, cada uma verificada antes de entrar |
| Só em inglês | 12 idiomas, seguindo o idioma do Windows |
| Come-te o ecrã quando jogas | Esconde-se sozinha se um jogo ou um vídeo está em ecrã inteiro |
| 300 MB de RAM para um MP3 | Leve, feita com Electron e um pequeno vigilante nativo em C# |

## Funcionalidades

- **833 estações de rádio na Internet**, cada uma verificada antes de entrar no
  catálogo. O URL tem de ser HTTPS, responder 200 e enviar áudio nos primeiros
  oito segundos. O que responde com HTML, uma lista HLS ou um token que expira
  fica de fora.
- **19 géneros**: Chillout, Ambient, Lounge, Jazz, Clássica, Eletrónica, House e
  techno, Rock, Pop, Hip hop e R&B, Soul e funk, World e latina, Reggae e dub,
  Folk e acústica, Blues, Country e americana, Oldies e clássicos, Bandas
  sonoras, Indie e alternativa. Mais **Favoritos** e **Todas**.
- **Um widget de verdade da barra de tarefas.** A pílula é ancorada à barra com
  `Shell_TrayWnd` por um vigilante nativo em C#, não com truques de z-order.
- **Esconde-se sozinha** quando um jogo ou um vídeo está em ecrã inteiro, e volta
  quando sais.
- **12 idiomas** com deteção do Windows: espanhol, inglês, francês, alemão,
  italiano, português, russo, chinês simplificado, japonês, coreano, árabe e
  hindi. O árabe escreve-se da direita para a esquerda e o painel espelha-se.
- **Pesquisa sem acentos**: `electronica` encontra `Electrónica`.
- **Favoritos** com um coração, para teres as tuas estações a um clique.
- **Continua onde estavas**: se fechas com música, ao abrir volta a tocar a mesma
  estação. A estação é guardada pelo URL, não pelo número, por isso atualizar o
  catálogo nunca muda o que toca.
- **Volume com a roda do rato** em cima da pílula, sem abrir nada.
- **Tema escuro e claro.**
- **Local e grátis**: sem conta, sem anúncios, sem análise e sem telemetria. Tudo
  fica no teu PC em `%APPDATA%\Radio Taskbar\radio.json`.

## Capturas

| A lista, por géneros | Dentro de um género |
|---|---|
| ![Géneros](assets/genres.png) | ![Estações de um género](assets/stations.png) |

| Definições e idiomas | A pílula na barra |
|---|---|
| ![Definições](assets/settings.png) | ![Barra de tarefas](assets/bar.png) |

## Descarregar e ouvir rádio grátis no Windows

**Instalador para Windows 10 e 11 (x64):** a página
[Releases](https://github.com/instak1ll/radio-taskbar/releases) tem
`Radio-Taskbar-2.0.0-setup.exe` e o seu `SHA256SUMS.txt`.

Se preferires não instalar, clona o repositório e arranca com `pnpm start`.

> O instalador está assinado com um certificado de desenvolvimento local, por
> isso o Windows SmartScreen pode avisar. Escolhe **Mais informações** e depois
> **Executar mesmo assim**. Um certificado de confiança ou o Microsoft Store
> tiram esse aviso. Os passos para a Store estão em
> [docs/STORE.md](docs/STORE.md).

### Microsoft Store

A ficha está pronta e à espera de uma conta Partner Center: o pacote, o texto da
ficha, as capturas e os logótipos estão em `store/`. O tutorial completo, passo
a passo, está em **[docs/STORE.md](docs/STORE.md)**.

## Atalhos

| Tecla | O que faz |
|---|---|
| `Espaço` | play e pausa |
| `←` `→` | estação anterior e seguinte |
| `Esc` | sai do género, depois fecha o painel |
| Roda do rato | volume, com o cursor em cima da pílula |

## Compilar a partir do código

```bash
pnpm install
pnpm start
```

Não há passo de compilação: a aplicação é HTML, CSS e JavaScript sem framework.

O instalador faz-se com electron-builder:

```bash
pnpm exec electron-builder --win nsis --x64
```

E o pacote do Microsoft Store:

```bash
pnpm exec electron-builder --win appx --x64
```

## Testes

```bash
pnpm run verificar   # 254 verificações da lógica, sem Electron e sem GPU
pnpm run vivo        # 113 verificações com a aplicação mesmo arrancada
```

`verificar` cobre o catálogo, os géneros, o estado, as definições, os 12 idiomas
e a geometria. `vivo` arranca o Electron, carrega no play, muda de estação, move
o volume, reinicia a aplicação para ver se retoma e dá-lhe um `radio.json`
envenenado para ver se a limpeza o corrige.

## Linux (GNOME)

O Radio Taskbar também funciona em Linux com GNOME. O widget da barra superior é
uma extensão do GNOME Shell; o motor continua em Electron no modo `--fondo` (sem
janelas, servidor local em 127.0.0.1:4875).

```bash
./instalar.sh      # extensão, ícone e comando
radio-taskbar      # abre o painel (ou clica no ícone do dock)
```

Ao iniciar sessão não arranca nada: a app abre só quando executas
`radio-taskbar` ou clicas no ícone.

## Roteiro

A aplicação para Windows está feita e é a que se usa. O plano é levá-la a todo o
lado, e o destino final é **Rust**.

- [x] **Windows** — v2.0.0, Electron, 833 estações, 12 idiomas. Publicada aqui.
  - [ ] **Microsoft Store** — empacotar a app para a Microsoft Store.
- [ ] **Aplicação Android** — serviço em primeiro plano e controlos na
  notificação. Não haverá «pílula na barra» porque o Android não tem barra de
  tarefas. A música tem de continuar com o ecrã desligado.
- [ ] **Aplicação iOS** — aplicação de áudio com controlos no centro de controlo
  e reprodução em segundo plano.
- [x] **Aplicação Linux** — extensão GNOME Shell na barra superior, motor
  Electron em modo `--fondo`, instalador, ícone no dock e o comando
  `radio-taskbar`. Não arranca nada ao iniciar sessão. Ver
  [docs/LINUX.md](docs/LINUX.md).
  - [ ] **Painel KDE Plasma** — o mesmo motor, com um applet Plasma no painel
    do KDE.
  - [ ] **Pacman / AUR** — publicar o pacote para distribuições Arch.
  - [ ] **Flatpak** — pacote Flatpak que funcione em qualquer distribuição.
  - [ ] **Outras lojas Linux** — Flathub e os restantes catálogos Linux.
- [ ] **Migração para Rust** — quando Android, iOS e Linux estiverem de pé, o
  núcleo (catálogo, estado, definições, idiomas, áudio e ancoragem) passa para
  Rust com Tauri 2. Uma só base de código para Windows, Linux, Android e iOS.
- [ ] **Migração total para Rust (o fim final)** — a interface deixa de ser web e
  passa a desenho nativo. A última fase, quando tudo o resto estiver fechado.

Cada fase tem o seu limite honesto: fora do Windows não há barra de tarefas, e
nenhuma linguagem corrige isso. O que o Rust corrige é o peso, a memória e o
arranque: dos ~150 MB de Electron para metade ou menos.

## Tecnologia

- **Electron 45** — janelas, tray, IPC e as duas janelas da aplicação.
- **HTML, CSS e JavaScript sem framework** — a barra e o painel.
- **C# nativo** (`tools/vigilante/Program.cs`) — ancoragem a `Shell_TrayWnd`,
  deteção de ecrã inteiro e tray. Compilado para `build/vigilante.exe`.
- **Node 24** — processo principal e gerador do catálogo.
- **Sem dependências de interface** — sem React, sem Tailwind, zero bibliotecas
  em execução.

## Catálogo

**833 estações, 19 géneros.** Não estão escritas à mão: `tools/catalogo.mjs`
constrói-as a partir de três fontes públicas.

1. **SomaFM**: a sua lista oficial de canais (`channels.json`), 51 canais.
2. **Uma lista curta escrita à mão**: FIP, France Musique, Radio Swiss, Radio
   Paradise, KEXP, NTS, Venice Classic, Classic FM, Smooth Chill, Smooth Jazz,
   Jazz Radio, Nightride FM, LOS40, Cadena Dial e Rock FM.
3. **radio-browser.info**: diretório público (dados CC0) consultado por etiqueta
   e ordenado por votos.

Para o regenerar:

```bash
node tools/catalogo.mjs
node tools/comprobar-catalogo.mjs
```

Demora cerca de um minuto, precisa de Internet e reescreve `src/emisoras.mjs`.

## Privacidade

O Radio Taskbar não manda nada para nenhum servidor seu. Sem contas, sem análise,
sem telemetria, sem anúncios. A política completa está em
[PRIVACY.md](PRIVACY.md).

## Contribuir

As ideias e os erros contam-se em
[Issues](https://github.com/instak1ll/radio-taskbar/issues). Antes de abrir uma
PR, passa as duas suites de testes e diz o que mudaste e como o verificaste.

## Licença

MIT. Ver [LICENSE](LICENSE).

## Palavras-chave

Para que quem procura encontre. O Radio Taskbar responde a estas pesquisas:

`rádio grátis` · `música grátis` · `rádio online` · `ouvir rádio na internet` ·
`rádio grátis para PC` · `rádio para Windows` · `estações de rádio online
grátis` · `rádio sem anúncios` · `rádio sem registo` · `leitor de rádio para
Windows` · `música grátis para trabalhar` · `rádio de fundo` · `rádio chillout` ·
`rádio jazz` · `rádio clássica` · `rádio eletrónica` · `rádio rock` · `rádio
anos 80`

E em inglês: `free internet radio` · `free music player` · `taskbar radio`

#rádio #musica #musica-gratis #radio-gratis #radio-online #internet-radio
#taskbar #windows #electron #open-source #rust
