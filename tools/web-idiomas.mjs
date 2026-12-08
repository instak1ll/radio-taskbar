// Genera la web de Radio Taskbar en 12 idiomas:
//   site/index.html        -> ingles (el principal, en la raiz)
//   site/es/index.html     -> espanol
//   site/fr/index.html ... -> el resto
//   site/privacy.html      -> privacidad en ingles (la que pide la Store)
//   site/es/privacy.html   -> privacidad en espanol
//   site/sitemap.xml, site/robots.txt
//
// Cada pagina lleva hreflang a las doce, canonical propio, Open Graph, datos
// estructurados y su bloque de palabras clave en su idioma. El ingles conserva
// ademas el texto largo de la ficha.
//
// Uso: node tools/web-idiomas.mjs
import fs from 'node:fs'
import path from 'node:path'

const raiz = path.dirname(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')))
const sitio = path.join(raiz, 'site')
const BASE = 'https://instak1ll.github.io/radio-taskbar/'
const FECHA = '2026-12-08'

const IDIOMAS = [
  { c: 'en', n: 'English', dir: 'ltr' },
  { c: 'es', n: 'Español', dir: 'ltr' },
  { c: 'fr', n: 'Français', dir: 'ltr' },
  { c: 'de', n: 'Deutsch', dir: 'ltr' },
  { c: 'it', n: 'Italiano', dir: 'ltr' },
  { c: 'pt', n: 'Português', dir: 'ltr' },
  { c: 'ru', n: 'Русский', dir: 'ltr' },
  { c: 'zh', n: '中文', dir: 'ltr' },
  { c: 'ja', n: '日本語', dir: 'ltr' },
  { c: 'ko', n: '한국어', dir: 'ltr' },
  { c: 'ar', n: 'العربية', dir: 'rtl' },
  { c: 'hi', n: 'हिन्दी', dir: 'ltr' }
]

// Locale de Open Graph y cabeceras de la tabla de la hoja de ruta.
const LOCALES = {
  en: 'en_US', es: 'es_ES', fr: 'fr_FR', de: 'de_DE', it: 'it_IT', pt: 'pt_PT',
  ru: 'ru_RU', zh: 'zh_CN', ja: 'ja_JP', ko: 'ko_KR', ar: 'ar_SA', hi: 'hi_IN'
}

const CABECERAS = {
  en: ['Phase', 'Status', 'What it brings'],
  es: ['Fase', 'Estado', 'Qué lleva'],
  fr: ['Phase', 'État', 'Contenu'],
  de: ['Phase', 'Status', 'Inhalt'],
  it: ['Fase', 'Stato', 'Contenuto'],
  pt: ['Fase', 'Estado', 'O que traz'],
  ru: ['Фаза', 'Состояние', 'Что даёт'],
  zh: ['阶段', '状态', '内容'],
  ja: ['段階', '状態', '内容'],
  ko: ['단계', '상태', '내용'],
  ar: ['المرحلة', 'الحالة', 'ماذا تقدّم'],
  hi: ['चरण', 'स्थिति', 'क्या देता है']
}

const T = {
  en: {
    titulo: 'Radio Taskbar — Free radio in your Windows taskbar',
    desc: 'Free internet radio and free music in your Windows taskbar: 833 verified stations, 19 genres and 12 languages. No account, no ads, no telemetry. Free download for Windows 10 and 11.',
    claves: 'free internet radio, free music, online radio, radio player for Windows, taskbar radio, internet radio app, free radio without ads, radio gratis',
    htmlLang: 'en',
    h1: 'Free radio in your <span>taskbar</span>',
    lead: '833 internet radio stations in 19 genres and 12 languages, in a 280 px pill anchored to the Windows taskbar. No account, no ads and no browser tabs.',
    linea: '833 stations · 19 genres · 12 languages · Windows 10 and 11 · MIT',
    descargar: 'Download for free',
    codigo: 'View the code',
    privacidad: 'Privacy',
    nav: ['What it is', 'Screenshots', 'Roadmap', 'Questions', 'GitHub'],
    fTitulo: 'Free music while you work',
    fSub: 'If you were looking for free radio for PC, free music to work to or online radio without signing up, this is exactly that.',
    f: [
      ['833 verified stations', 'Every URL is requested before it enters the catalogue: HTTPS, 200 and audio within 8 seconds. What does not play, does not get in.'],
      ['19 genres', 'Chillout, ambient, lounge, jazz, classical, electronic, house, rock, pop, hip hop, soul, latin, reggae, folk, blues, country, oldies, soundtracks and indie.'],
      ['One pill, nothing else', 'Play, pause, previous station, next station, volume and the list. All from the taskbar, without opening windows.'],
      ['12 languages', 'Spanish, English, French, German, Italian, Portuguese, Russian, Chinese, Japanese, Korean, Arabic and Hindi. It follows the Windows language.'],
      ['It gets out of the way', 'If a game or a video is fullscreen, the pill hides itself and comes back when you leave.'],
      ['No account, no ads', 'No sign-up, no analytics, no telemetry. Settings live on your PC. The music comes from each station.']
    ],
    sTitulo: 'This is how it looks',
    sSub: 'Real captures of the app, no mock-ups.',
    s: ['The genres come first, then the stations.', 'Inside a genre, with the playing station marked.', 'Settings, language and resume on open.', 'Arabic, written right to left.'],
    rTitulo: 'Roadmap',
    rSub: 'Windows is done. The rest goes in this order and the end is Rust.',
    r: [
      ['Windows', 'Done, v2.0.0', 'Electron, 833 stations, 12 languages, taskbar pill.'],
      ['Android app', 'Planned', 'Foreground service and notification controls. No taskbar pill, because Android has no taskbar.'],
      ['iOS app', 'Planned', 'Background audio and controls in Control Center.'],
      ['Linux app', 'Planned', 'Always-on-top floating window and AppIndicator tray. No standard taskbar, so no universal anchoring.'],
      ['Rust migration', 'Later', 'Shared core in Rust with Tauri 2 for Windows, Linux, Android and iOS.'],
      ['Full Rust rewrite', 'The end', 'The interface stops being web and is drawn natively. The last phase.']
    ],
    qTitulo: 'Frequent questions',
    q: [
      ['Is it really free?', 'Yes. No paid version, no in-app purchases and no ads. The music comes from the public and private stations in the catalogue.'],
      ['Do I need an account?', 'No. Open it, pick a station and it plays. No sign-up and no email.'],
      ['Does it work offline?', 'No, it is internet radio. What is saved on your PC are your settings and the last station.'],
      ['Why does Windows warn when installing?', 'The installer is signed with a development certificate. Choose More info and then Run anyway. The Microsoft Store version has no warning.']
    ],
    dTitulo: 'Download Radio Taskbar',
    dSub: 'Windows 10 or 11, 64 bits. Installer and source code on GitHub.',
    tags: '#radio #music #free-music #free-radio #internet-radio #radio-player #taskbar #windows #electron #open-source',
    pie: 'Radio Taskbar 2.0.0 · MIT · 2026 Artem',
    idioma: 'Language',
    instalar: 'Windows installer'
  },
  es: {
    titulo: 'Radio Taskbar — Radio gratis en la barra de tareas de Windows',
    desc: 'Radio gratis y música gratis en la barra de tareas de Windows: 833 emisoras verificadas, 19 géneros y 12 idiomas. Sin cuenta, sin anuncios y sin telemetría. Descarga gratis para Windows 10 y 11.',
    claves: 'radio gratis, música gratis, radio online, escuchar radio por internet, radio para PC, radio para Windows, emisoras online gratis, reproductor de radio, free internet radio',
    htmlLang: 'es',
    h1: 'Radio gratis en tu <span>barra de tareas</span>',
    lead: '833 emisoras de radio online en 19 géneros y 12 idiomas, en una píldora de 280 px pegada a la barra de tareas de Windows. Sin cuenta, sin anuncios y sin abrir el navegador.',
    linea: '833 emisoras · 19 géneros · 12 idiomas · Windows 10 y 11 · MIT',
    descargar: 'Descargar gratis',
    codigo: 'Ver el código',
    privacidad: 'Privacidad',
    nav: ['Qué es', 'Capturas', 'Hoja de ruta', 'Preguntas', 'GitHub'],
    fTitulo: 'Música gratis mientras trabajas',
    fSub: 'Si buscabas radio gratis para PC, música gratis para trabajar o radio online sin registrarte, esto es exactamente eso.',
    f: [
      ['833 emisoras comprobadas', 'Cada URL se pide antes de entrar al catálogo: HTTPS, 200 y audio en 8 segundos. Lo que no suena, no entra.'],
      ['19 géneros', 'Chillout, ambient, lounge, jazz, clásica, electrónica, house, rock, pop, hip hop, soul, latina, reggae, folk, blues, country, oldies, bandas sonoras e indie.'],
      ['Una píldora, nada más', 'Play, pausa, emisora anterior, siguiente, volumen y la lista. Todo desde la barra de tareas, sin abrir ventanas.'],
      ['12 idiomas', 'Español, English, Français, Deutsch, Italiano, Português, Русский, 中文, 日本語, 한국어, العربية y हिन्दी. Sigue el idioma de Windows.'],
      ['Se aparta cuando juegas', 'Si un juego o un vídeo ocupa la pantalla completa, la píldora se esconde y vuelve al salir.'],
      ['Sin cuenta y sin anuncios', 'No hay registro, ni analítica, ni telemetría. Los ajustes viven en tu equipo. La música la pone cada emisora.']
    ],
    sTitulo: 'Así se ve',
    sSub: 'Capturas reales de la app, sin montajes.',
    s: ['Primero los géneros, después las emisoras.', 'Dentro de un género, con la que suena marcada.', 'Ajustes, idioma y reanudar al abrir.', 'Árabe, escrito de derecha a izquierda.'],
    rTitulo: 'Hoja de ruta',
    rSub: 'Windows está hecho. Lo demás va en este orden y el final es Rust.',
    r: [
      ['Windows', 'Hecho, v2.0.0', 'Electron, 833 emisoras, 12 idiomas, píldora en la barra de tareas.'],
      ['App Android', 'Pendiente', 'Servicio en primer plano y controles en la notificación. Sin píldora en la barra, porque Android no la tiene.'],
      ['App iOS', 'Pendiente', 'Audio en segundo plano y controles en el centro de control.'],
      ['App Linux', 'Pendiente', 'Ventana flotante siempre encima y bandeja AppIndicator. Sin barra estándar, así que sin anclaje universal.'],
      ['Migración a Rust', 'Después', 'Núcleo compartido en Rust con Tauri 2 para Windows, Linux, Android e iOS.'],
      ['Migración total a Rust', 'El final', 'La interfaz deja de ser web y se dibuja nativa. La última fase.']
    ],
    qTitulo: 'Preguntas frecuentes',
    q: [
      ['¿Es gratis de verdad?', 'Sí. No hay versión de pago, ni compras dentro de la app, ni anuncios. La música la emiten las radios del catálogo.'],
      ['¿Necesito cuenta?', 'No. Abres, eliges emisora y suena. No hay registro ni correo.'],
      ['¿Funciona sin internet?', 'No, es radio por internet. Lo que sí se guarda en tu equipo son tus ajustes y la última emisora.'],
      ['¿Por qué Windows avisa al instalar?', 'El instalador va firmado con un certificado de desarrollo. Elige Más información y después Ejecutar de todas formas. La versión de la Microsoft Store no avisa.']
    ],
    dTitulo: 'Descargar Radio Taskbar',
    dSub: 'Windows 10 u 11, 64 bits. Instalador y código en GitHub.',
    tags: '#radio #musica #musica-gratis #radio-gratis #radio-online #internet-radio #taskbar #windows #electron #open-source',
    pie: 'Radio Taskbar 2.0.0 · MIT · 2026 Artem',
    idioma: 'Idioma',
    instalar: 'Instalador para Windows'
  },
  fr: {
    titulo: 'Radio Taskbar — Radio gratuite dans la barre des tâches de Windows',
    desc: 'Radio gratuite et musique gratuite dans la barre des tâches de Windows : 833 radios vérifiées, 19 genres et 12 langues. Sans compte, sans publicité et sans télémétrie. Téléchargement gratuit pour Windows 10 et 11.',
    claves: 'radio gratuite, musique gratuite, radio en ligne, écouter la radio en ligne, radio pour PC, radio pour Windows, radios en ligne gratuites, lecteur de radio, free internet radio',
    htmlLang: 'fr',
    h1: 'Radio gratuite dans votre <span>barre des tâches</span>',
    lead: '833 radios en ligne en 19 genres et 12 langues, dans une pastille de 280 px ancrée à la barre des tâches de Windows. Sans compte, sans publicité et sans onglet de navigateur.',
    linea: '833 radios · 19 genres · 12 langues · Windows 10 et 11 · MIT',
    descargar: 'Télécharger gratuitement',
    codigo: 'Voir le code',
    privacidad: 'Confidentialité',
    nav: ['Présentation', 'Captures', 'Feuille de route', 'Questions', 'GitHub'],
    fTitulo: 'Musique gratuite pendant que vous travaillez',
    fSub: 'Si vous cherchiez radio gratuite pour PC, musique gratuite pour travailler ou radio en ligne sans inscription, c\'est exactement cela.',
    f: [
      ['833 radios vérifiées', 'Chaque URL est demandée avant d\'entrer au catalogue : HTTPS, 200 et de l\'audio en 8 secondes. Ce qui ne joue pas n\'entre pas.'],
      ['19 genres', 'Chillout, ambient, lounge, jazz, classique, électronique, house, rock, pop, hip hop, soul, latine, reggae, folk, blues, country, oldies, bandes originales et indie.'],
      ['Une pastille, rien de plus', 'Lecture, pause, radio précédente, suivante, volume et la liste. Tout depuis la barre des tâches, sans ouvrir de fenêtres.'],
      ['12 langues', 'Espagnol, anglais, français, allemand, italien, portugais, russe, chinois, japonais, coréen, arabe et hindi. Elle suit la langue de Windows.'],
      ['Elle se retire quand vous jouez', 'Si un jeu ou une vidéo est en plein écran, la pastille se cache et revient à la sortie.'],
      ['Sans compte ni publicité', 'Pas d\'inscription, pas d\'analyse, pas de télémétrie. Les réglages restent sur votre PC. La musique vient de chaque radio.']
    ],
    sTitulo: 'Voilà à quoi ça ressemble',
    sSub: 'Captures réelles de l\'application, sans montage.',
    s: ['D\'abord les genres, ensuite les radios.', 'Dans un genre, avec la radio en cours marquée.', 'Réglages, langue et reprise à l\'ouverture.', 'Arabe, écrit de droite à gauche.'],
    rTitulo: 'Feuille de route',
    rSub: 'Windows est fait. Le reste suit cet ordre et la fin est Rust.',
    r: [
      ['Windows', 'Fait, v2.0.0', 'Electron, 833 radios, 12 langues, pastille dans la barre des tâches.'],
      ['Application Android', 'Prévue', 'Service au premier plan et commandes dans la notification. Pas de pastille, Android n\'a pas de barre des tâches.'],
      ['Application iOS', 'Prévue', 'Audio en arrière-plan et commandes dans le centre de contrôle.'],
      ['Application Linux', 'Prévue', 'Fenêtre flottante toujours au-dessus et zone AppIndicator. Pas de barre standard, donc pas d\'ancrage universel.'],
      ['Migration vers Rust', 'Ensuite', 'Cœur partagé en Rust avec Tauri 2 pour Windows, Linux, Android et iOS.'],
      ['Migration totale vers Rust', 'La fin', 'L\'interface cesse d\'être web et devient du dessin natif. La dernière phase.']
    ],
    qTitulo: 'Questions fréquentes',
    q: [
      ['Est-ce vraiment gratuit ?', 'Oui. Pas de version payante, pas d\'achats intégrés et pas de publicité. La musique vient des radios du catalogue.'],
      ['Faut-il un compte ?', 'Non. Vous ouvrez, vous choisissez une radio et ça joue. Sans inscription et sans e-mail.'],
      ['Ça marche hors ligne ?', 'Non, c\'est de la radio par Internet. Ce qui reste sur votre PC, ce sont vos réglages et la dernière radio.'],
      ['Pourquoi Windows prévient-il à l\'installation ?', 'L\'installateur est signé avec un certificat de développement. Choisissez Informations complémentaires puis Exécuter quand même. La version Microsoft Store ne prévient pas.']
    ],
    dTitulo: 'Télécharger Radio Taskbar',
    dSub: 'Windows 10 ou 11, 64 bits. Installateur et code sur GitHub.',
    tags: '#radio #musique #musique-gratuite #radio-gratuite #radio-en-ligne #taskbar #windows #electron #open-source',
    pie: 'Radio Taskbar 2.0.0 · MIT · 2026 Artem',
    idioma: 'Langue',
    instalar: 'Installateur Windows'
  },
  de: {
    titulo: 'Radio Taskbar — Kostenloses Radio in der Windows-Taskleiste',
    desc: 'Kostenloses Internetradio und kostenlose Musik in der Windows-Taskleiste: 833 geprüfte Sender, 19 Genres und 12 Sprachen. Kein Konto, keine Werbung, keine Telemetrie. Gratis-Download für Windows 10 und 11.',
    claves: 'kostenloses Radio, kostenlose Musik, Online-Radio, Internetradio kostenlos, Radio für PC, Radio für Windows, Radiosender online kostenlos, Radio-Player, free internet radio',
    htmlLang: 'de',
    h1: 'Kostenloses Radio in deiner <span>Taskleiste</span>',
    lead: '833 Internetradio-Sender in 19 Genres und 12 Sprachen, in einer 280 px breiten Pille, die in der Windows-Taskleiste verankert ist. Kein Konto, keine Werbung und kein Browser-Tab.',
    linea: '833 Sender · 19 Genres · 12 Sprachen · Windows 10 und 11 · MIT',
    descargar: 'Gratis herunterladen',
    codigo: 'Code ansehen',
    privacidad: 'Datenschutz',
    nav: ['Was ist es', 'Screenshots', 'Roadmap', 'Fragen', 'GitHub'],
    fTitulo: 'Kostenlose Musik bei der Arbeit',
    fSub: 'Wer kostenloses Radio für den PC, kostenlose Musik zum Arbeiten oder Online-Radio ohne Anmeldung gesucht hat, ist hier richtig.',
    f: [
      ['833 geprüfte Sender', 'Jede URL wird vor der Aufnahme geprüft: HTTPS, 200 und Audio in 8 Sekunden. Was nicht spielt, kommt nicht rein.'],
      ['19 Genres', 'Chillout, Ambient, Lounge, Jazz, Klassik, Elektronik, House, Rock, Pop, Hip hop, Soul, Latin, Reggae, Folk, Blues, Country, Oldies, Soundtracks und Indie.'],
      ['Eine Pille, nichts weiter', 'Play, Pause, vorheriger Sender, nächster, Lautstärke und die Liste. Alles aus der Taskleiste, ohne Fenster.'],
      ['12 Sprachen', 'Spanisch, Englisch, Französisch, Deutsch, Italienisch, Portugiesisch, Russisch, Chinesisch, Japanisch, Koreanisch, Arabisch und Hindi. Folgt der Windows-Sprache.'],
      ['Sie verschwindet beim Spielen', 'Läuft ein Spiel oder Video im Vollbild, versteckt sich die Pille und kommt danach zurück.'],
      ['Kein Konto, keine Werbung', 'Keine Anmeldung, keine Analyse, keine Telemetrie. Einstellungen bleiben auf dem PC. Die Musik kommt von den Sendern.']
    ],
    sTitulo: 'So sieht es aus',
    sSub: 'Echte Aufnahmen der App, keine Montage.',
    s: ['Erst die Genres, dann die Sender.', 'In einem Genre, mit markiertem laufenden Sender.', 'Einstellungen, Sprache und Fortsetzen beim Öffnen.', 'Arabisch, von rechts nach links geschrieben.'],
    rTitulo: 'Roadmap',
    rSub: 'Windows ist fertig. Der Rest kommt in dieser Reihenfolge, das Ende ist Rust.',
    r: [
      ['Windows', 'Fertig, v2.0.0', 'Electron, 833 Sender, 12 Sprachen, Pille in der Taskleiste.'],
      ['Android-App', 'Geplant', 'Vordergrunddienst und Steuerung in der Benachrichtigung. Keine Pille, Android hat keine Taskleiste.'],
      ['iOS-App', 'Geplant', 'Audio im Hintergrund und Steuerung im Kontrollzentrum.'],
      ['Linux-App', 'Geplant', 'Immer sichtbares schwebendes Fenster und AppIndicator-Tray. Keine Standard-Taskleiste, also keine universelle Verankerung.'],
      ['Migration zu Rust', 'Danach', 'Gemeinsamer Kern in Rust mit Tauri 2 für Windows, Linux, Android und iOS.'],
      ['Komplette Migration zu Rust', 'Das Ende', 'Die Oberfläche ist nicht mehr Web, sondern nativ gezeichnet. Die letzte Phase.']
    ],
    qTitulo: 'Häufige Fragen',
    q: [
      ['Ist es wirklich kostenlos?', 'Ja. Keine Bezahlversion, keine Käufe in der App und keine Werbung. Die Musik kommt von den Sendern im Katalog.'],
      ['Brauche ich ein Konto?', 'Nein. Öffnen, Sender wählen, es spielt. Keine Anmeldung und keine E-Mail.'],
      ['Funktioniert es offline?', 'Nein, es ist Internetradio. Auf dem PC bleiben nur die Einstellungen und der letzte Sender.'],
      ['Warum warnt Windows bei der Installation?', 'Der Installer ist mit einem Entwicklerzertifikat signiert. Weitere Informationen und dann Trotzdem ausführen wählen. Die Microsoft-Store-Version warnt nicht.']
    ],
    dTitulo: 'Radio Taskbar herunterladen',
    dSub: 'Windows 10 oder 11, 64 Bit. Installer und Quellcode auf GitHub.',
    tags: '#radio #musik #kostenlose-musik #kostenloses-radio #internetradio #taskbar #windows #electron #open-source',
    pie: 'Radio Taskbar 2.0.0 · MIT · 2026 Artem',
    idioma: 'Sprache',
    instalar: 'Windows-Installer'
  },
  it: {
    titolo: 'Radio Taskbar — Radio gratis nella barra delle applicazioni di Windows',
    desc: 'Radio gratis e musica gratis nella barra delle applicazioni di Windows: 833 stazioni verificate, 19 generi e 12 lingue. Senza account, senza pubblicità e senza telemetria. Download gratuito per Windows 10 e 11.',
    claves: 'radio gratis, musica gratis, radio online, ascoltare la radio online, radio per PC, radio per Windows, stazioni radio online gratis, lettore di radio, free internet radio',
    htmlLang: 'it',
    h1: 'Radio gratis nella tua <span>barra delle applicazioni</span>',
    lead: '833 stazioni radio online in 19 generi e 12 lingue, in una pillola da 280 px ancorata alla barra delle applicazioni di Windows. Senza account, senza pubblicità e senza aprire il browser.',
    linea: '833 stazioni · 19 generi · 12 lingue · Windows 10 e 11 · MIT',
    descargar: 'Scarica gratis',
    codigo: 'Vedi il codice',
    privacidad: 'Privacy',
    nav: ['Cos\'è', 'Schermate', 'Roadmap', 'Domande', 'GitHub'],
    fTitulo: 'Musica gratis mentre lavori',
    fSub: 'Se cercavi radio gratis per PC, musica gratis per lavorare o radio online senza registrazione, è esattamente questo.',
    f: [
      ['833 stazioni verificate', 'Ogni URL viene richiesta prima di entrare nel catalogo: HTTPS, 200 e audio entro 8 secondi. Quello che non suona non entra.'],
      ['19 generi', 'Chillout, ambient, lounge, jazz, classica, elettronica, house, rock, pop, hip hop, soul, latina, reggae, folk, blues, country, oldies, colonne sonore e indie.'],
      ['Una pillola, niente altro', 'Play, pausa, stazione precedente, successiva, volume e la lista. Tutto dalla barra, senza aprire finestre.'],
      ['12 lingue', 'Spagnolo, inglese, francese, tedesco, italiano, portoghese, russo, cinese, giapponese, coreano, arabo e hindi. Segue la lingua di Windows.'],
      ['Si toglie quando giochi', 'Se un gioco o un video è a schermo intero, la pillola si nasconde e torna quando esci.'],
      ['Senza account e senza pubblicità', 'Nessuna registrazione, nessuna analisi, nessuna telemetria. Le impostazioni restano sul PC. La musica la mette ogni stazione.']
    ],
    sTitulo: 'Ecco come si vede',
    sSub: 'Schermate reali dell\'app, senza montaggi.',
    s: ['Prima i generi, poi le stazioni.', 'Dentro un genere, con quella in ascolto segnata.', 'Impostazioni, lingua e ripresa all\'apertura.', 'Arabo, scritto da destra a sinistra.'],
    rTitulo: 'Roadmap',
    rSub: 'Windows è fatto. Il resto segue questo ordine e la fine è Rust.',
    r: [
      ['Windows', 'Fatto, v2.0.0', 'Electron, 833 stazioni, 12 lingue, pillola nella barra.'],
      ['App Android', 'Prevista', 'Servizio in primo piano e comandi nella notifica. Niente pillola, Android non ha barra delle applicazioni.'],
      ['App iOS', 'Prevista', 'Audio in background e comandi nel centro di controllo.'],
      ['App Linux', 'Prevista', 'Finestra flottante sempre sopra e tray AppIndicator. Nessuna barra standard, quindi nessun ancoraggio universale.'],
      ['Migrazione a Rust', 'Dopo', 'Nucleo condiviso in Rust con Tauri 2 per Windows, Linux, Android e iOS.'],
      ['Migrazione totale a Rust', 'La fine', 'L\'interfaccia smette di essere web e diventa disegno nativo. L\'ultima fase.']
    ],
    qTitulo: 'Domande frequenti',
    q: [
      ['È davvero gratis?', 'Sì. Nessuna versione a pagamento, nessun acquisto in-app e nessuna pubblicità. La musica viene dalle stazioni del catalogo.'],
      ['Serve un account?', 'No. Apri, scegli la stazione e suona. Nessuna registrazione e nessuna email.'],
      ['Funziona offline?', 'No, è radio su Internet. Sul PC restano le impostazioni e l\'ultima stazione.'],
      ['Perché Windows avvisa durante l\'installazione?', 'L\'installer è firmato con un certificato di sviluppo. Scegli Ulteriori informazioni e poi Esegui comunque. La versione Microsoft Store non avvisa.']
    ],
    dTitulo: 'Scaricare Radio Taskbar',
    dSub: 'Windows 10 o 11, 64 bit. Installer e codice su GitHub.',
    tags: '#radio #musica #musica-gratis #radio-gratis #radio-online #taskbar #windows #electron #open-source',
    pie: 'Radio Taskbar 2.0.0 · MIT · 2026 Artem',
    idioma: 'Lingua',
    instalar: 'Installer per Windows'
  },
  pt: {
    titulo: 'Radio Taskbar — Rádio grátis na barra de tarefas do Windows',
    desc: 'Rádio grátis e música grátis na barra de tarefas do Windows: 833 estações verificadas, 19 géneros e 12 idiomas. Sem conta, sem anúncios e sem telemetria. Download grátis para Windows 10 e 11.',
    claves: 'rádio grátis, música grátis, rádio online, ouvir rádio na internet, rádio para PC, rádio para Windows, estações de rádio online grátis, leitor de rádio, free internet radio',
    htmlLang: 'pt',
    h1: 'Rádio grátis na tua <span>barra de tarefas</span>',
    lead: '833 estações de rádio online em 19 géneros e 12 idiomas, numa pílula de 280 px ancorada à barra de tarefas do Windows. Sem conta, sem anúncios e sem abrir o navegador.',
    linea: '833 estações · 19 géneros · 12 idiomas · Windows 10 e 11 · MIT',
    descargar: 'Descarregar grátis',
    codigo: 'Ver o código',
    privacidad: 'Privacidade',
    nav: ['O que é', 'Capturas', 'Roteiro', 'Perguntas', 'GitHub'],
    fTitulo: 'Música grátis enquanto trabalhas',
    fSub: 'Se procuravas rádio grátis para PC, música grátis para trabalhar ou rádio online sem registo, é exatamente isto.',
    f: [
      ['833 estações verificadas', 'Cada URL é pedido antes de entrar no catálogo: HTTPS, 200 e áudio em 8 segundos. O que não toca não entra.'],
      ['19 géneros', 'Chillout, ambient, lounge, jazz, clássica, eletrónica, house, rock, pop, hip hop, soul, latina, reggae, folk, blues, country, oldies, bandas sonoras e indie.'],
      ['Uma pílula, nada mais', 'Play, pausa, estação anterior, seguinte, volume e a lista. Tudo desde a barra, sem abrir janelas.'],
      ['12 idiomas', 'Espanhol, inglês, francês, alemão, italiano, português, russo, chinês, japonês, coreano, árabe e hindi. Segue o idioma do Windows.'],
      ['Sai da frente quando jogas', 'Se um jogo ou um vídeo está em ecrã inteiro, a pílula esconde-se e volta quando sais.'],
      ['Sem conta e sem anúncios', 'Sem registo, sem análise, sem telemetria. As definições ficam no teu PC. A música vem de cada estação.']
    ],
    sTitulo: 'É assim que se vê',
    sSub: 'Capturas reais da aplicação, sem montagens.',
    s: ['Primeiro os géneros, depois as estações.', 'Dentro de um género, com a que toca marcada.', 'Definições, idioma e retomar ao abrir.', 'Árabe, escrito da direita para a esquerda.'],
    rTitulo: 'Roteiro',
    rSub: 'O Windows está feito. O resto segue esta ordem e o fim é Rust.',
    r: [
      ['Windows', 'Feito, v2.0.0', 'Electron, 833 estações, 12 idiomas, pílula na barra.'],
      ['Aplicação Android', 'Prevista', 'Serviço em primeiro plano e controlos na notificação. Sem pílula, o Android não tem barra de tarefas.'],
      ['Aplicação iOS', 'Prevista', 'Áudio em segundo plano e controlos no centro de controlo.'],
      ['Aplicação Linux', 'Prevista', 'Janela flutuante sempre por cima e tray AppIndicator. Sem barra padrão, por isso sem ancoragem universal.'],
      ['Migração para Rust', 'Depois', 'Núcleo partilhado em Rust com Tauri 2 para Windows, Linux, Android e iOS.'],
      ['Migração total para Rust', 'O fim', 'A interface deixa de ser web e passa a desenho nativo. A última fase.']
    ],
    qTitulo: 'Perguntas frequentes',
    q: [
      ['É mesmo grátis?', 'Sim. Sem versão paga, sem compras dentro da aplicação e sem anúncios. A música vem das estações do catálogo.'],
      ['Preciso de conta?', 'Não. Abres, escolhes estação e toca. Sem registo e sem email.'],
      ['Funciona sem internet?', 'Não, é rádio pela internet. No PC ficam as definições e a última estação.'],
      ['Porque o Windows avisa ao instalar?', 'O instalador está assinado com um certificado de desenvolvimento. Escolhe Mais informações e depois Executar mesmo assim. A versão da Microsoft Store não avisa.']
    ],
    dTitulo: 'Descarregar o Radio Taskbar',
    dSub: 'Windows 10 ou 11, 64 bits. Instalador e código no GitHub.',
    tags: '#rádio #musica #musica-gratis #radio-gratis #radio-online #taskbar #windows #electron #open-source',
    pie: 'Radio Taskbar 2.0.0 · MIT · 2026 Artem',
    idioma: 'Idioma',
    instalar: 'Instalador para Windows'
  },
  ru: {
    titulo: 'Radio Taskbar — Бесплатное радио на панели задач Windows',
    desc: 'Бесплатное интернет-радио и бесплатная музыка на панели задач Windows: 833 проверенные станции, 19 жанров и 12 языков. Без аккаунта, без рекламы и без телеметрии. Бесплатная загрузка для Windows 10 и 11.',
    claves: 'бесплатное радио, бесплатная музыка, онлайн-радио, слушать радио онлайн, радио для ПК, радио для Windows, радиостанции онлайн бесплатно, радиоплеер, free internet radio',
    htmlLang: 'ru',
    h1: 'Бесплатное радио в вашей <span>панели задач</span>',
    lead: '833 станции интернет-радио в 19 жанрах и на 12 языках, в пилюле шириной 280 px, закреплённой на панели задач Windows. Без аккаунта, без рекламы и без вкладок браузера.',
    linea: '833 станции · 19 жанров · 12 языков · Windows 10 и 11 · MIT',
    descargar: 'Скачать бесплатно',
    codigo: 'Посмотреть код',
    privacidad: 'Конфиденциальность',
    nav: ['Что это', 'Скриншоты', 'План', 'Вопросы', 'GitHub'],
    fTitulo: 'Бесплатная музыка во время работы',
    fSub: 'Если вы искали бесплатное радио для ПК, бесплатную музыку для работы или онлайн-радио без регистрации, это именно оно.',
    f: [
      ['833 проверенные станции', 'Каждый адрес проверяется до попадания в каталог: HTTPS, 200 и звук за 8 секунд. Что не играет, то не входит.'],
      ['19 жанров', 'Chillout, ambient, lounge, jazz, классика, электроника, house, rock, pop, хип-хоп, соул, латина, регги, фолк, блюз, кантри, oldies, саундтреки и инди.'],
      ['Одна пилюля, больше ничего', 'Плей, пауза, предыдущая станция, следующая, громкость и список. Всё с панели задач, без окон.'],
      ['12 языков', 'Испанский, английский, французский, немецкий, итальянский, португальский, русский, китайский, японский, корейский, арабский и хинди. Следует языку Windows.'],
      ['Уходит с дороги в игре', 'Если игра или видео на весь экран, пилюля прячется и возвращается после выхода.'],
      ['Без аккаунта и рекламы', 'Без регистрации, без аналитики, без телеметрии. Настройки остаются на ПК. Музыку даёт каждая станция.']
    ],
    sTitulo: 'Как это выглядит',
    sSub: 'Настоящие снимки приложения, без монтажа.',
    s: ['Сначала жанры, потом станции.', 'Внутри жанра, с отмеченной играющей станцией.', 'Настройки, язык и продолжение при открытии.', 'Арабский, справа налево.'],
    rTitulo: 'План',
    rSub: 'Windows готов. Остальное идёт в этом порядке, и финал — Rust.',
    r: [
      ['Windows', 'Готово, v2.0.0', 'Electron, 833 станции, 12 языков, пилюля на панели задач.'],
      ['Приложение Android', 'В планах', 'Служба переднего плана и управление в уведомлении. Без пилюли: в Android нет панели задач.'],
      ['Приложение iOS', 'В планах', 'Фоновое аудио и управление в пункте управления.'],
      ['Приложение Linux', 'В планах', 'Плавающее окно поверх всех и лоток AppIndicator. Без стандартной панели, поэтому без универсального крепления.'],
      ['Переход на Rust', 'Потом', 'Общее ядро на Rust с Tauri 2 для Windows, Linux, Android и iOS.'],
      ['Полный переход на Rust', 'Финал', 'Интерфейс перестаёт быть веб и рисуется нативно. Последняя фаза.']
    ],
    qTitulo: 'Частые вопросы',
    q: [
      ['Это правда бесплатно?', 'Да. Нет платной версии, покупок внутри и рекламы. Музыку дают станции из каталога.'],
      ['Нужен аккаунт?', 'Нет. Открыли, выбрали станцию, играет. Без регистрации и почты.'],
      ['Работает без интернета?', 'Нет, это радио по интернету. На ПК остаются настройки и последняя станция.'],
      ['Почему Windows предупреждает при установке?', 'Установщик подписан сертификатом разработчика. Выберите Подробнее и затем Выполнить всё равно. Версия из Microsoft Store не предупреждает.']
    ],
    dTitulo: 'Скачать Radio Taskbar',
    dSub: 'Windows 10 или 11, 64 бита. Установщик и код на GitHub.',
    tags: '#радио #музыка #бесплатная-музыка #бесплатное-радио #онлайн-радио #taskbar #windows #electron #open-source',
    pie: 'Radio Taskbar 2.0.0 · MIT · 2026 Artem',
    idioma: 'Язык',
    instalar: 'Установщик для Windows'
  },
  zh: {
    titulo: 'Radio Taskbar — Windows 任务栏里的免费电台',
    desc: 'Windows 任务栏里的免费网络电台和免费音乐：833 个经过验证的电台、19 种风格和 12 种语言。无账号、无广告、无遥测。适用于 Windows 10 和 11，免费下载。',
    claves: '免费电台, 免费音乐, 在线电台, 网上听电台, 电脑电台, Windows 电台, 免费电台在线听, 电台播放器, free internet radio',
    htmlLang: 'zh',
    h1: '免费电台，就在你的<span>任务栏</span>里',
    lead: '833 个网络电台、19 种风格、12 种语言，装在贴在 Windows 任务栏上的 280 px 胶囊里。不用账号，没有广告，也不用打开浏览器。',
    linea: '833 个电台 · 19 种风格 · 12 种语言 · Windows 10 和 11 · MIT',
    descargar: '免费下载',
    codigo: '查看代码',
    privacidad: '隐私',
    nav: ['是什么', '截图', '路线图', '问题', 'GitHub'],
    fTitulo: '工作时的免费音乐',
    fSub: '如果你在找电脑免费电台、工作时听的免费音乐，或者不用注册的在线电台，那就是它。',
    f: [
      ['833 个验证过的电台', '每个地址进目录前都要请求：HTTPS、返回 200、8 秒内送出音频。放不出来的，就不要。'],
      ['19 种风格', 'Chillout、Ambient、Lounge、Jazz、古典、电子、House、Rock、Pop、嘻哈、灵魂、拉丁、雷鬼、民谣、布鲁斯、乡村、老歌、电影原声和独立。'],
      ['一个胶囊，别的没有', '播放、暂停、上一个、下一个、音量和列表。全在任务栏里，不打开窗口。'],
      ['12 种语言', '西班牙语、英语、法语、德语、意大利语、葡萄牙语、俄语、中文、日语、韩语、阿拉伯语和印地语。跟着 Windows 的语言走。'],
      ['玩游戏时让开', '有游戏或视频全屏时，胶囊自己躲起来，退出后回来。'],
      ['无账号、无广告', '不注册、不分析、不遥测。设置留在你的电脑上。音乐由各个电台提供。']
    ],
    sTitulo: '界面长这样',
    sSub: '真实截图，没有拼接。',
    s: ['先看风格，再看电台。', '进入某个风格，正在播放的会被标记。', '设置、语言和打开时继续播放。', '阿拉伯语，从右往左写。'],
    rTitulo: '路线图',
    rSub: 'Windows 版已完成。其他按这个顺序来，终点是 Rust。',
    r: [
      ['Windows', '已完成，v2.0.0', 'Electron、833 个电台、12 种语言、任务栏胶囊。'],
      ['Android 应用', '计划中', '前台服务和通知里的按钮。没有任务栏胶囊，因为 Android 没有任务栏。'],
      ['iOS 应用', '计划中', '后台播放和控制中心里的按钮。'],
      ['Linux 应用', '计划中', '一直置顶的浮动窗口和 AppIndicator 托盘。没有标准任务栏，所以没有通用挂载。'],
      ['迁移到 Rust', '之后', '用 Tauri 2 把共用内核迁到 Rust，覆盖 Windows、Linux、Android 和 iOS。'],
      ['完全迁移到 Rust', '最终', '界面不再是网页，改成本地绘制。最后一个阶段。']
    ],
    qTitulo: '常见问题',
    q: [
      ['真的免费吗？', '真的。没有付费版、没有内购、没有广告。音乐来自目录里的电台。'],
      ['需要账号吗？', '不需要。打开、选电台就响。不用注册，也不要邮箱。'],
      ['断网能用吗？', '不能，这是网络电台。电脑里留下的是设置和最后一个电台。'],
      ['为什么安装时 Windows 会提示？', '安装包用开发证书签名。选择"更多信息"，再选"仍要运行"。Microsoft Store 的版本不会有提示。']
    ],
    dTitulo: '下载 Radio Taskbar',
    dSub: 'Windows 10 或 11，64 位。安装包和源码在 GitHub。',
    tags: '#电台 #音乐 #免费音乐 #免费电台 #在线电台 #taskbar #windows #electron #开源',
    pie: 'Radio Taskbar 2.0.0 · MIT · 2026 Artem',
    idioma: '语言',
    instalar: 'Windows 安装包'
  },
  ja: {
    titulo: 'Radio Taskbar — Windows のタスクバーで無料ラジオ',
    desc: 'Windows のタスクバーで無料のインターネットラジオと無料の音楽。833 の検証済み局、19 のジャンル、12 の言語。アカウント不要、広告なし、テレメトリなし。Windows 10 / 11 で無料ダウンロード。',
    claves: '無料ラジオ, 無料音楽, オンラインラジオ, インターネットラジオ, PC ラジオ, Windows ラジオ, 無料ラジオ局, ラジオプレーヤー, free internet radio',
    htmlLang: 'ja',
    h1: '無料ラジオを<span>タスクバー</span>に',
    lead: '833 のインターネットラジオ局を 19 のジャンルと 12 の言語で、Windows のタスクバーに貼り付いた 280 px のピルに。アカウント不要、広告なし、ブラウザのタブも開きません。',
    linea: '833 局 · 19 ジャンル · 12 言語 · Windows 10 / 11 · MIT',
    descargar: '無料でダウンロード',
    codigo: 'コードを見る',
    privacidad: 'プライバシー',
    nav: ['概要', 'スクリーンショット', 'ロードマップ', '質問', 'GitHub'],
    fTitulo: '作業しながら無料の音楽',
    fSub: 'PC で無料ラジオ、作業中の無料音楽、登録なしのオンラインラジオを探していたなら、まさにこれです。',
    f: [
      ['833 の検証済み局', 'カタログに入る前に URL を確認します。HTTPS、200、8 秒以内に音声。鳴らないものは入れません。'],
      ['19 のジャンル', 'Chillout、Ambient、Lounge、Jazz、クラシック、エレクトロ、House、Rock、Pop、ヒップホップ、ソウル、ラテン、レゲエ、フォーク、ブルース、カントリー、オールディーズ、サウンドトラック、インディー。'],
      ['ピルひとつ、それだけ', '再生、一時停止、前の局、次の局、音量、リスト。すべてタスクバーから、窓を開かずに。'],
      ['12 の言語', 'スペイン語、英語、フランス語、ドイツ語、イタリア語、ポルトガル語、ロシア語、中国語、日本語、韓国語、アラビア語、ヒンディー語。Windows の言語に従います。'],
      ['ゲーム中はどきます', 'ゲームや動画が全画面なら、ピルは隠れて、終わると戻ります。'],
      ['アカウントなし、広告なし', '登録なし、分析なし、テレメトリなし。設定は PC に残ります。音楽は各局が流します。']
    ],
    sTitulo: 'こんな見た目です',
    sSub: 'アプリの実際のスクリーンショットです。',
    s: ['まずジャンル、次に局。', 'ジャンルの中、再生中の局に印。', '設定、言語、開いたときに続ける。', 'アラビア語、右から左。'],
    rTitulo: 'ロードマップ',
    rSub: 'Windows は完成。残りはこの順番で、最後は Rust です。',
    r: [
      ['Windows', '完成、v2.0.0', 'Electron、833 局、12 言語、タスクバーのピル。'],
      ['Android アプリ', '予定', 'フォアグラウンドサービスと通知の操作。タスクバーがないのでピルはありません。'],
      ['iOS アプリ', '予定', 'バックグラウンド再生とコントロールセンターの操作。'],
      ['Linux アプリ', '予定', '常に最前面のフローティングウィンドウと AppIndicator トレイ。標準のタスクバーがないため汎用の貼り付けはありません。'],
      ['Rust への移行', 'その後', 'Tauri 2 で共通の核を Rust に。Windows、Linux、Android、iOS を一つのコードベースに。'],
      ['完全な Rust 移行', '最後', '画面はウェブをやめてネイティブ描画に。最終段階です。']
    ],
    qTitulo: 'よくある質問',
    q: [
      ['本当に無料ですか', 'はい。有料版もアプリ内課金も広告もありません。音楽はカタログの各局が流します。'],
      ['アカウントは必要ですか', 'いいえ。開いて局を選べば鳴ります。登録もメールも不要です。'],
      ['オフラインでも使えますか', 'いいえ、インターネットラジオです。PC に残るのは設定と最後の局だけです。'],
      ['インストール時に Windows が警告するのはなぜ', '開発用証明書で署名しているためです。詳細情報を選び、実行を選んでください。Microsoft Store 版は警告しません。']
    ],
    dTitulo: 'Radio Taskbar をダウンロード',
    dSub: 'Windows 10 / 11、64 ビット。インストーラーとコードは GitHub に。',
    tags: '#ラジオ #音楽 #無料音楽 #無料ラジオ #オンラインラジオ #taskbar #windows #electron #オープンソース',
    pie: 'Radio Taskbar 2.0.0 · MIT · 2026 Artem',
    idioma: '言語',
    instalar: 'Windows インストーラー'
  },
  ko: {
    titulo: 'Radio Taskbar — Windows 작업 표시줄의 무료 라디오',
    desc: 'Windows 작업 표시줄의 무료 인터넷 라디오와 무료 음악. 검증된 833개 방송국, 19개 장르, 12개 언어. 계정 없음, 광고 없음, 텔레메트리 없음. Windows 10/11 무료 다운로드.',
    claves: '무료 라디오, 무료 음악, 온라인 라디오, 인터넷 라디오, PC 라디오, Windows 라디오, 무료 라디오 방송국, 라디오 플레이어, free internet radio',
    htmlLang: 'ko',
    h1: '무료 라디오를 <span>작업 표시줄</span>에',
    lead: '833개 인터넷 라디오 방송국을 19개 장르와 12개 언어로, Windows 작업 표시줄에 붙은 280 px 알약 하나에. 계정 없음, 광고 없음, 브라우저 탭도 없음.',
    linea: '833개 방송국 · 19개 장르 · 12개 언어 · Windows 10/11 · MIT',
    descargar: '무료로 내려받기',
    codigo: '코드 보기',
    privacidad: '개인정보',
    nav: ['소개', '스크린숏', '로드맵', '질문', 'GitHub'],
    fTitulo: '일하면서 듣는 무료 음악',
    fSub: 'PC 무료 라디오, 작업할 때 듣는 무료 음악, 가입 없는 온라인 라디오를 찾고 있었다면 바로 이겁니다.',
    f: [
      ['검증된 833개 방송국', '목록에 들어가기 전에 주소를 확인합니다. HTTPS, 200, 8초 안에 오디오. 나오지 않으면 넣지 않습니다.'],
      ['19개 장르', 'Chillout, Ambient, Lounge, Jazz, 클래식, 일렉트로닉, House, Rock, Pop, 힙합, 소울, 라틴, 레게, 포크, 블루스, 컨트리, 올디스, 사운드트랙, 인디.'],
      ['알약 하나, 그게 전부', '재생, 일시정지, 이전 방송국, 다음, 볼륨, 목록. 모두 작업 표시줄에서, 창 없이.'],
      ['12개 언어', '스페인어, 영어, 프랑스어, 독일어, 이탈리아어, 포르투갈어, 러시아어, 중국어, 일본어, 한국어, 아랍어, 힌디어. Windows 언어를 따릅니다.'],
      ['게임할 때 비켜줍니다', '게임이나 영상이 전체 화면이면 알약이 숨고, 끝나면 돌아옵니다.'],
      ['계정 없음, 광고 없음', '가입 없음, 분석 없음, 텔레메트리 없음. 설정은 PC에 남습니다. 음악은 각 방송국이 보냅니다.']
    ],
    sTitulo: '이렇게 생겼습니다',
    sSub: '앱을 실제로 찍은 화면입니다.',
    s: ['먼저 장르, 다음 방송국.', '장르 안에서 재생 중인 방송국 표시.', '설정, 언어, 열 때 이어 재생.', '아랍어, 오른쪽에서 왼쪽.'],
    rTitulo: '로드맵',
    rSub: 'Windows는 끝났습니다. 나머지는 이 순서로, 마지막은 Rust입니다.',
    r: [
      ['Windows', '완료, v2.0.0', 'Electron, 833개 방송국, 12개 언어, 작업 표시줄 알약.'],
      ['Android 앱', '예정', '포그라운드 서비스와 알림 조작. 작업 표시줄이 없으니 알약도 없습니다.'],
      ['iOS 앱', '예정', '백그라운드 재생과 제어 센터 조작.'],
      ['Linux 앱', '예정', '항상 위에 뜨는 창과 AppIndicator 트레이. 표준 작업 표시줄이 없어 보편적 붙이기는 없습니다.'],
      ['Rust 이전', '그다음', 'Tauri 2로 공통 핵심을 Rust로. Windows, Linux, Android, iOS를 한 코드베이스로.'],
      ['완전한 Rust 이전', '마지막', '화면이 웹을 그치고 네이티브 그리기로. 마지막 단계.']
    ],
    qTitulo: '자주 묻는 질문',
    q: [
      ['정말 무료인가요', '네. 유료 버전도, 앱 내 구매도, 광고도 없습니다. 음악은 목록의 방송국이 보냅니다.'],
      ['계정이 필요한가요', '아니요. 열고 방송국을 고르면 나옵니다. 가입도 이메일도 없습니다.'],
      ['오프라인에서 되나요', '아니요, 인터넷 라디오입니다. PC에 남는 것은 설정과 마지막 방송국입니다.'],
      ['왜 설치할 때 Windows가 경고하나요', '개발용 인증서로 서명했기 때문입니다. 추가 정보를 고르고 그래도 실행을 누르세요. Microsoft Store 버전은 경고하지 않습니다.']
    ],
    dTitulo: 'Radio Taskbar 내려받기',
    dSub: 'Windows 10/11, 64비트. 설치 프로그램과 코드는 GitHub에.',
    tags: '#라디오 #음악 #무료음악 #무료라디오 #온라인라디오 #taskbar #windows #electron #오픈소스',
    pie: 'Radio Taskbar 2.0.0 · MIT · 2026 Artem',
    idioma: '언어',
    instalar: 'Windows 설치 프로그램'
  },
  ar: {
    titulo: 'Radio Taskbar — راديو مجاني في شريط مهام ويندوز',
    desc: 'راديو إنترنت مجاني وموسيقى مجانية في شريط مهام ويندوز: ٨٣٣ محطة مفحوصة، و١٩ نوعاً، و١٢ لغة. بلا حساب، بلا إعلانات، بلا قياسات. تنزيل مجاني لويندوز ١٠ و١١.',
    claves: 'راديو مجاني, موسيقى مجانية, راديو إنترنت, استماع راديو أونلاين, راديو للحاسوب, راديو لويندوز, محطات راديو مجانية, مشغل راديو, free internet radio',
    htmlLang: 'ar',
    h1: 'راديو مجاني في <span>شريط المهام</span>',
    lead: '٨٣٣ محطة راديو إنترنت في ١٩ نوعاً و١٢ لغة، داخل كبسولة بعرض ٢٨٠ بكسل ملتصقة بشريط مهام ويندوز. بلا حساب، بلا إعلانات، وبلا فتح المتصفح.',
    linea: '٨٣٣ محطة · ١٩ نوعاً · ١٢ لغة · ويندوز ١٠ و١١ · MIT',
    descargar: 'تنزيل مجاني',
    codigo: 'عرض الشيفرة',
    privacidad: 'الخصوصية',
    nav: ['ما هو', 'لقطات', 'خارطة الطريق', 'أسئلة', 'GitHub'],
    fTitulo: 'موسيقى مجانية أثناء العمل',
    fSub: 'إن كنت تبحث عن راديو مجاني للحاسوب، أو موسيقى مجانية للعمل، أو راديو إنترنت بلا تسجيل، فهذا هو بالضبط.',
    f: [
      ['٨٣٣ محطة مفحوصة', 'يُطلب كل عنوان قبل دخول القائمة: HTTPS، و200، وصوت في ٨ ثوان. ما لا يعمل لا يدخل.'],
      ['١٩ نوعاً', 'تشيل آوت، أمبيانت، لاونج، جاز، كلاسيكي، إلكتروني، هاوس، روك، بوب، هيب هوب، سول، لاتيني، ريغي، فولك، بلوز، كانتري، أولديز، موسيقى أفلام، وإندي.'],
      ['كبسولة واحدة، لا أكثر', 'تشغيل، إيقاف مؤقت، المحطة السابقة، التالية، الصوت، والقائمة. كل ذلك من شريط المهام بلا نوافذ.'],
      ['١٢ لغة', 'الإسبانية والإنجليزية والفرنسية والألمانية والإيطالية والبرتغالية والروسية والصينية واليابانية والكورية والعربية والهندية. تتبع لغة ويندوز.'],
      ['تتنحى أثناء اللعب', 'إذا كان لعبة أو فيديو بملء الشاشة، تختفي الكبسولة وتعود بعد الخروج.'],
      ['بلا حساب وبلا إعلانات', 'بلا تسجيل، بلا تحليل، بلا قياسات. الإعدادات تبقى في حاسوبك. الموسيقى من كل محطة.']
    ],
    sTitulo: 'هكذا يبدو',
    sSub: 'لقطات حقيقية للتطبيق، بلا تركيب.',
    s: ['أولاً الأنواع، ثم المحطات.', 'داخل نوع، مع تمييز المحطة التي تعمل.', 'الإعدادات واللغة والاستئناف عند الفتح.', 'العربية، من اليمين إلى اليسار.'],
    rTitulo: 'خارطة الطريق',
    rSub: 'ويندوز جاهز. والباقي بهذا الترتيب، والنهاية Rust.',
    r: [
      ['ويندوز', 'مكتمل، 2.0.0', 'Electron، ٨٣٣ محطة، ١٢ لغة، كبسولة في شريط المهام.'],
      ['تطبيق Android', 'مخطط', 'خدمة في المقدمة وأزرار في الإشعار. بلا كبسولة لأن Android لا يملك شريط مهام.'],
      ['تطبيق iOS', 'مخطط', 'صوت في الخلفية وأزرار في مركز التحكم.'],
      ['تطبيق Linux', 'مخطط', 'نافذة عائمة دائماً في المقدمة وصينية AppIndicator. لا شريط مهام قياسي، فالتثبيت الشامل غير موجود.'],
      ['الانتقال إلى Rust', 'بعد ذلك', 'نواة مشتركة بـ Rust مع Tauri 2 لويندوز ولينكس وأندرويد وiOS.'],
      ['الانتقال الكامل إلى Rust', 'النهاية', 'الواجهة تتوقف عن كونها ويب وتُرسم أصلياً. المرحلة الأخيرة.']
    ],
    qTitulo: 'أسئلة متكررة',
    q: [
      ['هل هو مجاني حقاً؟', 'نعم. لا نسخة مدفوعة، ولا شراء داخل التطبيق، ولا إعلانات. الموسيقى من المحطات في القائمة.'],
      ['هل أحتاج حساباً؟', 'لا. تفتح وتختار محطة فيعمل. بلا تسجيل وبلا بريد.'],
      ['هل يعمل بلا إنترنت؟', 'لا، هو راديو إنترنت. الذي يبقى في حاسوبك هو الإعدادات وآخر محطة.'],
      ['لماذا ينبّه ويندوز عند التثبيت؟', 'المثبّت موقّع بشهادة تطوير. اختر مزيد من المعلومات ثم التشغيل على أي حال. نسخة متجر Microsoft لا تنبّه.']
    ],
    dTitulo: 'تنزيل Radio Taskbar',
    dSub: 'ويندوز ١٠ أو ١١، ٦٤ بت. المثبّت والشيفرة على GitHub.',
    tags: '#راديو #موسيقى #موسيقى_مجانية #راديو_مجاني #راديو_إنترنت #taskbar #windows #electron #مفتوح_المصدر',
    pie: 'Radio Taskbar 2.0.0 · MIT · 2026 Artem',
    idioma: 'اللغة',
    instalar: 'مثبّت ويندوز'
  },
  hi: {
    titulo: 'Radio Taskbar — Windows टास्कबार में मुफ़्त रेडियो',
    desc: 'Windows टास्कबार में मुफ़्त इंटरनेट रेडियो और मुफ़्त संगीत: ८३३ जाँचे हुए स्टेशन, १९ शैलियाँ और १२ भाषाएँ। बिना खाता, बिना विज्ञापन, बिना टेलीमेट्री। Windows 10 और 11 के लिए मुफ़्त डाउनलोड।',
    claves: 'मुफ़्त रेडियो, मुफ़्त संगीत, ऑनलाइन रेडियो, इंटरनेट रेडियो, PC रेडियो, Windows रेडियो, मुफ़्त रेडियो स्टेशन, रेडियो प्लेयर, free internet radio',
    htmlLang: 'hi',
    h1: 'मुफ़्त रेडियो, आपके <span>टास्कबार</span> में',
    lead: '८३३ इंटरनेट रेडियो स्टेशन, १९ शैलियों और १२ भाषाओं में, Windows टास्कबार से चिपकी २८० px की गोली में। बिना खाता, बिना विज्ञापन और बिना ब्राउज़र खोले।',
    linea: '८३३ स्टेशन · १९ शैलियाँ · १२ भाषाएँ · Windows 10 और 11 · MIT',
    descargar: 'मुफ़्त डाउनलोड करें',
    codigo: 'कोड देखें',
    privacidad: 'निजता',
    nav: ['क्या है', 'स्क्रीनशॉट', 'रोडमैप', 'सवाल', 'GitHub'],
    fTitulo: 'काम करते हुए मुफ़्त संगीत',
    fSub: 'अगर आप PC के लिए मुफ़्त रेडियो, काम के लिए मुफ़्त संगीत या बिना रजिस्ट्रेशन ऑनलाइन रेडियो ढूँढ रहे थे, तो यह ठीक वही है।',
    f: [
      ['८३३ जाँचे हुए स्टेशन', 'हर पता सूची में आने से पहले जाँचा जाता है: HTTPS, 200 और ८ सेकंड में ऑडियो। जो नहीं बजता, वह अंदर नहीं आता।'],
      ['१९ शैलियाँ', 'चिलआउट, एम्बिएंट, लाउंज, जैज़, क्लासिकल, इलेक्ट्रॉनिक, हाउस, रॉक, पॉप, हिप हॉप, सोल, लैटिन, रेगे, फ़ोक, ब्लूज़, कंट्री, ओल्डीज़, साउंडट्रैक और इंडी।'],
      ['एक गोली, बस इतना', 'प्ले, पॉज़, पिछला स्टेशन, अगला, वॉल्यूम और सूची। सब टास्कबार से, बिना खिड़कियाँ खोले।'],
      ['१२ भाषाएँ', 'स्पेनिश, अंग्रेज़ी, फ़्रेंच, जर्मन, इतालवी, पुर्तगाली, रूसी, चीनी, जापानी, कोरियाई, अरबी और हिन्दी। Windows की भाषा के अनुसार।'],
      ['खेलते समय हट जाती है', 'गेम या वीडियो फ़ुलस्क्रीन हो तो गोली छिप जाती है और बाहर आने पर लौट आती है।'],
      ['बिना खाता, बिना विज्ञापन', 'न रजिस्ट्रेशन, न विश्लेषण, न टेलीमेट्री। सेटिंग्स आपके PC में रहती हैं। संगीत हर स्टेशन देता है।']
    ],
    sTitulo: 'ऐसा दिखता है',
    sSub: 'ऐप के सच्चे स्क्रीनशॉट, बिना किसी जोड़-तोड़ के।',
    s: ['पहले शैलियाँ, फिर स्टेशन।', 'किसी शैली के अंदर, बजते स्टेशन पर निशान।', 'सेटिंग्स, भाषा और खोलने पर जारी रखना।', 'अरबी, दाएँ से बाएँ।'],
    rTitulo: 'रोडमैप',
    rSub: 'Windows हो गया। बाकी इसी क्रम में, और अंत में Rust।',
    r: [
      ['Windows', 'पूरा, v2.0.0', 'Electron, ८३३ स्टेशन, १२ भाषाएँ, टास्कबार में गोली।'],
      ['Android ऐप', 'योजना में', 'फ़ोरग्राउंड सेवा और सूचना में नियंत्रण। गोली नहीं, क्योंकि Android में टास्कबार नहीं है।'],
      ['iOS ऐप', 'योजना में', 'बैकग्राउंड ऑडियो और कंट्रोल सेंटर में नियंत्रण।'],
      ['Linux ऐप', 'योजना में', 'हमेशा ऊपर रहने वाली खिड़की और AppIndicator ट्रे। मानक टास्कबार नहीं, इसलिए सार्वभौमिक चिपकाव नहीं।'],
      ['Rust में माइग्रेशन', 'उसके बाद', 'Tauri 2 के साथ साझा कोर Rust में, Windows, Linux, Android और iOS के लिए।'],
      ['पूरा Rust माइग्रेशन', 'अंतिम', 'इंटरफ़ेस वेब रहना छोड़कर नेटिव ड्राइंग बनेगा। आख़िरी चरण।']
    ],
    qTitulo: 'अक्सर पूछे जाने वाले सवाल',
    q: [
      ['क्या सच में मुफ़्त है?', 'हाँ। कोई पेड वर्ज़न नहीं, कोई इन-ऐप खरीद नहीं और कोई विज्ञापन नहीं। संगीत सूची के स्टेशन देते हैं।'],
      ['खाता चाहिए?', 'नहीं। खोलिए, स्टेशन चुनिए और बजने लगेगा। न रजिस्ट्रेशन, न ईमेल।'],
      ['बिना इंटरनेट चलेगा?', 'नहीं, यह इंटरनेट रेडियो है। PC में सेटिंग्स और आख़िरी स्टेशन रहते हैं।'],
      ['इंस्टॉल करते समय Windows चेतावनी क्यों देता है?', 'इंस्टॉलर डेवलपमेंट सर्टिफ़िकेट से साइन है। अधिक जानकारी चुनें और फिर भी चलाएँ। Microsoft Store वाला वर्ज़न चेतावनी नहीं देता।']
    ],
    dTitulo: 'Radio Taskbar डाउनलोड करें',
    dSub: 'Windows 10 या 11, 64 बिट। इंस्टॉलर और कोड GitHub पर।',
    tags: '#रेडियो #संगीत #मुफ़्त_संगीत #मुफ़्त_रेडियो #ऑनलाइन_रेडियो #taskbar #windows #electron #ओपन_सोर्स',
    pie: 'Radio Taskbar 2.0.0 · MIT · 2026 Artem',
    idioma: 'भाषा',
    instalar: 'Windows इंस्टॉलर'
  }
}

const CSS = `
  :root{--fondo:#0b0b16;--tarjeta:#14141f;--borde:#262640;--texto:#f0f6fc;--gris:#9aa3b2;--morado:#7c5cff;--cian:#22d3ee;--verde:#3ed598}
  *{box-sizing:border-box}
  html{scroll-behavior:smooth}
  body{margin:0;background:radial-gradient(1200px 700px at 15% -10%,#241a4d 0%,transparent 60%),radial-gradient(900px 600px at 95% 0%,#0c3b46 0%,transparent 55%),var(--fondo);color:var(--texto);font-family:"Segoe UI",system-ui,-apple-system,sans-serif;line-height:1.6}
  a{color:var(--cian);text-decoration:none}
  a:hover{text-decoration:underline}
  .envoltorio{max-width:1080px;margin:0 auto;padding:0 24px}
  header nav{display:flex;align-items:center;gap:16px;padding:18px 0;flex-wrap:wrap}
  header nav img{width:34px;height:34px;border-radius:9px}
  header nav strong{font-size:18px;margin-right:auto}
  header nav a{color:var(--gris);font-size:14px}
  header nav a:hover{color:var(--texto)}
  .idiomas{display:flex;gap:6px;flex-wrap:wrap;margin:3rem 0 0;padding-top:22px;border-top:1px solid var(--borde);color:var(--gris);font-size:13px}
  .idiomas b{color:var(--texto)}
  .idiomas a{color:var(--gris);font-size:13px}
  .hero{display:grid;grid-template-columns:1.05fr 1fr;gap:48px;align-items:center;padding:48px 0 24px}
  .hero h1{font-size:52px;line-height:1.08;margin:0 0 16px;letter-spacing:-1px}
  .hero h1 span{background:linear-gradient(90deg,var(--morado),var(--cian));-webkit-background-clip:text;background-clip:text;color:transparent}
  .hero p{font-size:19px;color:var(--gris);margin:0 0 12px}
  .hero .detalle{font-size:15px;color:var(--cian);margin-bottom:26px}
  .botones{display:flex;gap:14px;flex-wrap:wrap}
  .boton{display:inline-block;padding:13px 26px;border-radius:11px;background:linear-gradient(90deg,var(--morado),var(--cian));color:#0b0b16;font-weight:700;font-size:16px}
  .boton:hover{text-decoration:none;filter:brightness(1.08)}
  .boton.secundario{background:transparent;color:var(--texto);border:1px solid var(--borde)}
  .hero img{width:100%;height:auto;border-radius:14px;border:1px solid var(--borde);display:block}
  section{padding:54px 0}
  h2{font-size:32px;margin:0 0 10px;letter-spacing:-.5px}
  .sub{color:var(--gris);margin:0 0 28px;font-size:17px}
  .rejilla{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
  .tarjeta{background:var(--tarjeta);border:1px solid var(--borde);border-radius:13px;padding:20px}
  .tarjeta h3{margin:0 0 8px;font-size:17px}
  .tarjeta p{margin:0;color:var(--gris);font-size:15px}
  .capturas{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px}
  .capturas figure{margin:0}
  .capturas img{width:100%;border-radius:12px;border:1px solid var(--borde);display:block}
  .capturas figcaption{color:var(--gris);font-size:14px;margin-top:8px}
  table{width:100%;border-collapse:collapse;font-size:15px}
  th,td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--borde);vertical-align:top}
  th{color:var(--gris);font-weight:600}
  code{background:#1b1b2c;padding:2px 7px;border-radius:6px;font-size:14px}
  footer{border-top:1px solid var(--borde);padding:34px 0 48px;color:var(--gris);font-size:14px}
  footer .pie{display:flex;gap:20px;flex-wrap:wrap}
  .etiquetas{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
  .etiquetas span{border:1px solid var(--borde);border-radius:999px;padding:5px 12px;font-size:13px;color:var(--gris)}
  @media(max-width:860px){.hero{grid-template-columns:1fr}.hero h1{font-size:38px}}
`

function enlacesIdioma(actual, prefijo) {
  return IDIOMAS.map((i) => {
    if (i.c === actual) return `<b>${i.n}</b>`
    const destino = i.c === 'en' ? `${prefijo}` : `${prefijo}${i.c}/`
    return `<a href="${destino}" hreflang="${i.c}" lang="${i.c}">${i.n}</a>`
  }).join(' · ')
}

function hreflang(codigo) {
  const lineas = IDIOMAS.map((i) => {
    const url = i.c === 'en' ? BASE : `${BASE}${i.c}/`
    return `  <link rel="alternate" hreflang="${i.c}" href="${url}" />`
  })
  lineas.push(`  <link rel="alternate" hreflang="x-default" href="${BASE}" />`)
  return lineas.join('\n')
}

function jsonLd(codigo, t) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Radio Taskbar',
    alternateName: ['Radio Chill Taskbar', 'Radio gratis para Windows'],
    applicationCategory: 'MultimediaApplication',
    applicationSubCategory: 'Internet radio player',
    operatingSystem: 'Windows 10, Windows 11',
    softwareVersion: '2.0.0',
    url: codigo === 'en' ? BASE : `${BASE}${codigo}/`,
    downloadUrl: 'https://github.com/instak1ll/radio-taskbar/releases',
    codeRepository: 'https://github.com/instak1ll/radio-taskbar',
    license: 'https://opensource.org/licenses/MIT',
    inLanguage: IDIOMAS.map((i) => i.c),
    description: t.desc,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    featureList: t.f.slice(0, 4).map(([titulo]) => titulo),
    author: { '@type': 'Person', name: 'Artem', url: 'https://github.com/instak1ll' }
  }
}

function pagina(codigo) {
  const t = T[codigo]
  const idioma = IDIOMAS.find((i) => i.c === codigo)
  const prefijo = codigo === 'en' ? '' : '../'
  const url = codigo === 'en' ? BASE : `${BASE}${codigo}/`
  const privacy = codigo === 'es' ? 'privacy.html' : `${prefijo}privacy.html`
  const localesAlternos = IDIOMAS.filter((i) => i.c !== codigo)
    .map((i) => `<meta property="og:locale:alternate" content="${LOCALES[i.c]}" />`)
    .join('\n')
  const cab = CABECERAS[codigo]
  // La captura de la rejilla en el idioma de la pagina cuando existe.
  const CAPTURA_IDIOMA = { en: 'english.png', zh: 'chinese.png', ar: 'arabic.png', ja: 'japanese.png' }
  const capturas = [CAPTURA_IDIOMA[codigo] || 'genres.png', 'stations.png', 'settings.png', 'arabic.png']
  const hero = ['en', 'zh', 'ar', 'ja'].includes(codigo) ? `hero-${codigo}.png` : 'hero.png'
  const alt = ['Radio Taskbar — ' + t.s[0], 'Radio Taskbar — ' + t.s[1], 'Radio Taskbar — ' + t.s[2], 'Radio Taskbar — ' + t.s[3]]

  return `<!DOCTYPE html>
<html lang="${t.htmlLang}" dir="${idioma.dir}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${t.titulo}</title>
<meta name="description" content="${t.desc}" />
<meta name="keywords" content="${t.claves}" />
<meta name="author" content="Artem" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<meta name="theme-color" content="#0b0b16" />
<link rel="canonical" href="${url}" />
${hreflang(codigo)}
<link rel="icon" href="${prefijo}assets/logo-256.png" type="image/png" />
<link rel="apple-touch-icon" href="${prefijo}assets/logo-256.png" />

<meta property="og:type" content="website" />
<meta property="og:site_name" content="Radio Taskbar" />
<meta property="og:title" content="${t.titulo}" />
<meta property="og:description" content="${t.desc}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${BASE}assets/banner.png" />
<meta property="og:image:alt" content="${t.titulo}" />
<meta property="og:locale" content="${LOCALES[codigo]}" />
${localesAlternos}
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${t.titulo}" />
<meta name="twitter:description" content="${t.desc}" />
<meta name="twitter:image" content="${BASE}assets/banner.png" />

<script type="application/ld+json">
${JSON.stringify(jsonLd(codigo, t), null, 2)}
</script>

<style>${CSS}</style>
</head>
<body>

<header class="envoltorio">
  <nav>
    <img src="${prefijo}assets/logo-256.png" alt="${t.titulo}" />
    <strong>Radio Taskbar</strong>
    <a href="#que-es">${t.nav[0]}</a>
    <a href="#capturas">${t.nav[1]}</a>
    <a href="#ruta">${t.nav[2]}</a>
    <a href="#faq">${t.nav[3]}</a>
    <a href="https://github.com/instak1ll/radio-taskbar">${t.nav[4]}</a>
  </nav>
</header>

<main class="envoltorio">

  <div class="hero" id="que-es">
    <div>
      <h1>${t.h1}</h1>
      <p>${t.lead}</p>
      <p class="detalle">${t.linea}</p>
      <div class="botones">
        <a class="boton" href="https://github.com/instak1ll/radio-taskbar/releases">${t.descargar}</a>
        <a class="boton secundario" href="https://github.com/instak1ll/radio-taskbar">${t.codigo}</a>
      </div>
    </div>
    <img src="${prefijo}assets/${hero}" alt="${t.titulo}" width="760" height="900" />
  </div>

  <section>
    <h2>${t.fTitulo}</h2>
    <p class="sub">${t.fSub}</p>
    <div class="rejilla">
${t.f.map(([titulo, texto]) => `      <div class="tarjeta">
        <h3>${titulo}</h3>
        <p>${texto}</p>
      </div>`).join('\n')}
    </div>
  </section>

  <section id="capturas">
    <h2>${t.sTitulo}</h2>
    <p class="sub">${t.sSub}</p>
    <div class="capturas">
${capturas.map((img, i) => `      <figure>
        <img src="${prefijo}assets/${img}" alt="${alt[i]}" loading="lazy" />
        <figcaption>${t.s[i]}</figcaption>
      </figure>`).join('\n')}
    </div>
  </section>

  <section id="ruta">
    <h2>${t.rTitulo}</h2>
    <p class="sub">${t.rSub}</p>
    <table>
      <thead><tr><th>${cab[0]}</th><th>${cab[1]}</th><th>${cab[2]}</th></tr></thead>
      <tbody>
${t.r.map(([fase, estado, detalle]) => `        <tr><td><strong>${fase}</strong></td><td>${estado}</td><td>${detalle}</td></tr>`).join('\n')}
      </tbody>
    </table>
  </section>

  <section id="faq">
    <h2>${t.qTitulo}</h2>
    <div class="rejilla">
${t.q.map(([p, r]) => `      <div class="tarjeta">
        <h3>${p}</h3>
        <p>${r}</p>
      </div>`).join('\n')}
    </div>
  </section>

  <section>
    <h2>${t.dTitulo}</h2>
    <p class="sub">${t.dSub}</p>
    <div class="botones">
      <a class="boton" href="https://github.com/instak1ll/radio-taskbar/releases">${t.instalar}</a>
      <a class="boton secundario" href="https://github.com/instak1ll/radio-taskbar">${t.codigo}</a>
      <a class="boton secundario" href="${privacy}">${t.privacidad}</a>
    </div>
    <div class="etiquetas"><span>${t.tags}</span></div>
    <div class="idiomas">
      <span>${t.idioma}:</span> ${enlacesIdioma(codigo, prefijo)}
    </div>
  </section>

</main>

<footer>
  <div class="envoltorio pie">
    <span>${t.pie}</span>
    <a href="https://github.com/instak1ll/radio-taskbar">GitHub</a>
    <a href="https://github.com/instak1ll/radio-taskbar/releases">Releases</a>
    <a href="https://github.com/instak1ll/radio-taskbar/issues">Issues</a>
    <a href="${privacy}">${t.privacidad}</a>
  </div>
</footer>

</body>
</html>
`
}

function privacidad(codigo) {
  const es = codigo === 'es'
  const prefijo = es ? '../' : ''
  const url = es ? `${BASE}es/privacy.html` : `${BASE}privacy.html`
  const t = {
    titulo: es ? 'Privacidad — Radio Taskbar' : 'Privacy — Radio Taskbar',
    desc: es
      ? 'Política de privacidad de Radio Taskbar: sin cuentas, sin anuncios, sin analítica y sin telemetría. Lo único que se guarda vive en tu equipo.'
      : 'Radio Taskbar privacy policy: no accounts, no ads, no analytics and no telemetry. What is saved stays on your computer.',
    h1: es ? 'Política de privacidad de Radio Taskbar' : 'Radio Taskbar privacy policy',
    fecha: es ? 'Última actualización: 2026-12-08' : 'Last updated: 2026-12-08',
    volver: es ? 'Volver a la web' : 'Back to the site',
    bloques: es ? [
      ['Lo que la app NO hace', ['No crea cuentas y no pide correo, nombre ni contraseña.', 'No tiene anuncios, ni analítica, ni telemetría, ni identificadores de usuario.', 'No manda datos a ningún servidor del autor. El autor no tiene servidor.', 'No lee tus documentos, tus fotos, tus contactos ni tu historial.', 'No accede a la red más allá de las emisoras que tú pones a sonar.']],
      ['Lo que se guarda en tu equipo', ['Un único archivo: %APPDATA%\\Radio Taskbar\\radio.json', 'Contiene la emisora que sonaba (por su URL), el volumen, si estaba sonando, la posición de la píldora y los ajustes. Nada más. Si borras ese archivo, la app vuelve a su estado inicial.', 'La app también escribe registro.log en la misma carpeta con sus propios mensajes de diagnóstico. Ese archivo no sale de tu equipo.']],
      ['Conexiones de red', ['Cuando pulsas play, la app pide el flujo de audio a la URL de la emisora seleccionada. Esa emisora recibe tu dirección IP, como cualquier reproductor de radio, y puede aplicar su propia política de privacidad. Radio Taskbar no intercepta, no graba y no reenvía ese audio.', 'El catálogo se genera una sola vez, en el equipo del desarrollador. La app instalada no consulta directorios de emisoras en segundo plano.']],
      ['Menores', ['La app no recoge datos de nadie, así que no recoge datos de menores. Algunas emisoras pueden emitir contenido para adultos por su cuenta. Radio Taskbar no controla la programación de las emisoras.']],
      ['Cambios y contacto', ['Si esta política cambia, se actualiza esta página y la fecha de arriba.', 'Para cualquier cosa, abre un issue en el repositorio.']]
    ] : [
      ['What the app does NOT do', ['It does not create accounts and does not ask for your email, name or password.', 'It has no ads, no analytics, no telemetry and no user identifiers.', 'It does not send data to any server of the author. The author has no server.', 'It does not read your documents, photos, contacts or history.', 'It does not reach the network beyond the stations you choose to play.']],
      ['What is saved on your computer', ['A single file: %APPDATA%\\Radio Taskbar\\radio.json', 'It holds the station that was playing (by its URL), the volume, whether it was playing, the position of the pill and the settings. Nothing else. Delete that file and the app goes back to its initial state.', 'The app also writes registro.log in the same folder with its own diagnostic messages. That file does not leave your computer.']],
      ['Network connections', ['When you press play, the app requests the audio stream from the URL of the chosen station. That station receives your IP address, like any radio player, and may apply its own privacy policy. Radio Taskbar does not intercept, record or forward that audio.', 'The catalogue is built once, on the developer machine. The installed app does not query station directories in the background.']],
      ['Minors', ['The app collects nobody\'s data, so it collects no data from minors. Some stations may broadcast adult content on their own. Radio Taskbar does not control what the stations air.']],
      ['Changes and contact', ['If this policy changes, this page and the date above are updated.', 'For anything at all, open an issue in the repository.']]
    ]
  }

  return `<!DOCTYPE html>
<html lang="${es ? 'es' : 'en'}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${t.titulo}</title>
<meta name="description" content="${t.desc}" />
<meta name="robots" content="index, follow" />
<link rel="canonical" href="${url}" />
${es ? `  <link rel="alternate" hreflang="es" href="${BASE}es/privacy.html" />\n  <link rel="alternate" hreflang="en" href="${BASE}privacy.html" />\n  <link rel="alternate" hreflang="x-default" href="${BASE}privacy.html" />` : `  <link rel="alternate" hreflang="en" href="${BASE}privacy.html" />\n  <link rel="alternate" hreflang="es" href="${BASE}es/privacy.html" />\n  <link rel="alternate" hreflang="x-default" href="${BASE}privacy.html" />`}
<link rel="icon" href="${prefijo}assets/logo-256.png" type="image/png" />
<style>
  body{margin:0;background:#0b0b16;color:#f0f6fc;font-family:"Segoe UI",system-ui,-apple-system,sans-serif;line-height:1.7}
  .envoltorio{max-width:760px;margin:0 auto;padding:48px 24px 80px}
  h1{font-size:34px;margin:0 0 6px}
  h2{font-size:21px;margin:34px 0 8px;color:#22d3ee}
  p,li{color:#c3c9d4}
  a{color:#22d3ee}
  .fecha{color:#9aa3b2;font-size:14px;margin-bottom:28px}
  code{background:#1b1b2c;padding:2px 7px;border-radius:6px}
  footer{margin-top:48px;border-top:1px solid #262640;padding-top:20px;color:#9aa3b2;font-size:14px}
</style>
</head>
<body>
<div class="envoltorio">
  <h1>${t.h1}</h1>
  <p class="fecha">${t.fecha}</p>
${t.bloques.map(([titulo, parrafos]) => `  <h2>${titulo}</h2>\n${parrafos.map((p) => (p.length > 60 ? `  <p>${p}</p>` : `  <p><code>${p}</code></p>`)).join('\n')}`).join('\n')}
  <footer>
    Radio Taskbar · MIT · <a href="${es ? '../' : './'}">${t.volver}</a> · <a href="${es ? '../privacy.html' : 'es/privacy.html'}">${es ? 'English' : 'Español'}</a> · <a href="https://github.com/instak1ll/radio-taskbar">GitHub</a>
  </footer>
</div>
</body>
</html>
`
}

// ---------- escritura ----------
function escribir(relativa, contenido) {
  const ruta = path.join(sitio, relativa)
  fs.mkdirSync(path.dirname(ruta), { recursive: true })
  fs.writeFileSync(ruta, contenido, 'utf8')
  console.log('escrito:', path.relative(raiz, ruta))
}

escribir('index.html', pagina('en'))
for (const i of IDIOMAS) {
  if (i.c === 'en') continue
  escribir(path.join(i.c, 'index.html'), pagina(i.c))
}

escribir('privacy.html', privacidad('en'))
escribir(path.join('es', 'privacy.html'), privacidad('es'))

// sitemap: las doce portadas y las dos de privacidad.
const entradas = [BASE, ...IDIOMAS.filter((i) => i.c !== 'en').map((i) => `${BASE}${i.c}/`), `${BASE}privacy.html`, `${BASE}es/privacy.html`]
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entradas.map((u) => `  <url>
    <loc>${u}</loc>
    <lastmod>${FECHA}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${u === BASE ? '1.0' : u.endsWith('privacy.html') ? '0.4' : '0.9'}</priority>
${IDIOMAS.map((i) => `    <xhtml:link rel="alternate" hreflang="${i.c}" href="${i.c === 'en' ? BASE : `${BASE}${i.c}/`}" />`).join('\n')}
  </url>`).join('\n')}
</urlset>
`
escribir('sitemap.xml', sitemap)
escribir('robots.txt', `User-agent: *
Allow: /

Sitemap: ${BASE}sitemap.xml
`)
console.log('listo: 13 portadas, 2 privacidades, sitemap y robots')
