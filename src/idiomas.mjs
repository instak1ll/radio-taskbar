// Idiomas de Radio Taskbar.
//
// Todo el texto de la interfaz vive aqui: el panel, la barra, los menus y los
// avisos. El catalogo de emisoras NO se traduce (los nombres de las emisoras y
// su pais son datos), pero los generos si, porque son parte de la interfaz.
//
// El idioma efectivo lo decide el proceso principal: si el ajuste esta en
// 'auto' se usa el del sistema, y si el sistema habla uno que no tenemos, se
// cae al ingles.

import { DESCRIPCIONES_ESTACION } from './descripciones.mjs'

export const IDIOMA_POR_DEFECTO = 'es'

// El nombre de cada idioma va en su propio idioma: asi lo encuentra cualquiera
// aunque la app este en otro.
export const IDIOMAS = [
  { codigo: 'es', nombre: 'Español' },
  { codigo: 'en', nombre: 'English' },
  { codigo: 'fr', nombre: 'Français' },
  { codigo: 'de', nombre: 'Deutsch' },
  { codigo: 'it', nombre: 'Italiano' },
  { codigo: 'pt', nombre: 'Português' },
  { codigo: 'ru', nombre: 'Русский' },
  { codigo: 'zh', nombre: '中文' },
  { codigo: 'ja', nombre: '日本語' },
  { codigo: 'ko', nombre: '한국어' },
  { codigo: 'ar', nombre: 'العربية' },
  { codigo: 'hi', nombre: 'हिन्दी' }
]

export const CODIGOS = IDIOMAS.map((i) => i.codigo)

export const TEXTOS = {
  es: {
    todas: 'Todas',
    generos: 'géneros',
    emisoras: 'emisoras',
    buscarGenero: 'Buscar género',
    buscarEmisora: 'Buscar emisora',
    volverGeneros: 'Volver a los géneros',
    cerrar: 'Cerrar',
    ajustes: 'Ajustes',
    ahoraSuena: 'AHORA SUENA',
    enPausa: 'En pausa',
    sonando: 'Sonando',
    listoParaSonar: 'Listo para sonar',
    pausar: 'Pausar',
    reproducir: 'Reproducir',
    anterior: 'Emisora anterior',
    siguiente: 'Emisora siguiente',
    listaEmisoras: 'Lista de emisoras',
    ocultarBarra: 'Ocultar la barra',
    salir: 'Cerrar Radio Taskbar',
    menuAyuda: 'Clic derecho para el menú · arrastra para mover',
    idioma: 'Idioma',
    automatico: 'Automático',
    seguirEmisora: 'La lista sigue a la emisora',
    seguirEmisoraDetalle: 'Si cambias de emisora desde la barra, el panel entra en su género',
    reanudar: 'Reanudar al abrir',
    reanudarDetalle: 'Si cierras con música sonando, vuelve a sonar al arrancar',
    acercaDe: 'Acerca de',
    version: 'Versión',
    catalogo: 'Catálogo',
    fechaCatalogo: 'Fecha del catálogo',
    emisorasPorGenero: 'Emisoras por género',
    vacioGeneros: 'Ningún género se llama así.',
    vacioEmisoras: 'Ninguna emisora se llama así en este género.',
    elegirParaSonar: 'elige una para sonar',
    volumen: 'Volumen',
    ruedaVolumen: 'también con la rueda del ratón',
    internet: 'Internet',
    marcarFavorito: 'Añadir a favoritos',
    quitarFavorito: 'Quitar de favoritos',
    favoritos: 'Favoritos',
    favoritosVacio: 'Todavía no hay favoritos: toca el corazón de una emisora'
  },
  en: {
    todas: 'All',
    generos: 'genres',
    emisoras: 'stations',
    buscarGenero: 'Search genre',
    buscarEmisora: 'Search station',
    volverGeneros: 'Back to genres',
    cerrar: 'Close',
    ajustes: 'Settings',
    ahoraSuena: 'NOW PLAYING',
    enPausa: 'Paused',
    sonando: 'Playing',
    listoParaSonar: 'Ready to play',
    pausar: 'Pause',
    reproducir: 'Play',
    anterior: 'Previous station',
    siguiente: 'Next station',
    listaEmisoras: 'Station list',
    ocultarBarra: 'Hide the bar',
    salir: 'Quit Radio Taskbar',
    menuAyuda: 'Right-click for the menu · drag to move',
    idioma: 'Language',
    automatico: 'Automatic',
    seguirEmisora: 'The list follows the station',
    seguirEmisoraDetalle: 'When you change station from the bar, the panel opens its genre',
    reanudar: 'Resume on start',
    reanudarDetalle: 'If you close it with music playing, it starts again on launch',
    acercaDe: 'About',
    version: 'Version',
    catalogo: 'Catalogue',
    fechaCatalogo: 'Catalogue date',
    emisorasPorGenero: 'Stations per genre',
    vacioGeneros: 'No genre has that name.',
    vacioEmisoras: 'No station with that name in this genre.',
    elegirParaSonar: 'pick one to play',
    volumen: 'Volume',
    ruedaVolumen: 'also with the mouse wheel',
    internet: 'Internet',
    marcarFavorito: 'Add to favorites',
    quitarFavorito: 'Remove from favorites',
    favoritos: 'Favorites',
    favoritosVacio: 'No favorites yet: tap the heart of a station'
  },
  fr: {
    todas: 'Toutes',
    generos: 'genres',
    emisoras: 'stations',
    buscarGenero: 'Chercher un genre',
    buscarEmisora: 'Chercher une station',
    volverGeneros: 'Retour aux genres',
    cerrar: 'Fermer',
    ajustes: 'Réglages',
    ahoraSuena: 'EN DIRECT',
    enPausa: 'En pause',
    sonando: 'En lecture',
    listoParaSonar: 'Prêt à jouer',
    pausar: 'Pause',
    reproducir: 'Lecture',
    anterior: 'Station précédente',
    siguiente: 'Station suivante',
    listaEmisoras: 'Liste des stations',
    ocultarBarra: 'Masquer la barre',
    salir: 'Quitter Radio Taskbar',
    menuAyuda: 'Clic droit pour le menu · glisser pour déplacer',
    idioma: 'Langue',
    automatico: 'Automatique',
    seguirEmisora: 'La liste suit la station',
    seguirEmisoraDetalle: 'Si tu changes de station depuis la barre, le panneau ouvre son genre',
    reanudar: 'Reprendre au démarrage',
    reanudarDetalle: 'Si tu fermes avec de la musique, elle repart au lancement',
    acercaDe: 'À propos',
    version: 'Version',
    catalogo: 'Catalogue',
    fechaCatalogo: 'Date du catalogue',
    emisorasPorGenero: 'Stations par genre',
    vacioGeneros: 'Aucun genre ne porte ce nom.',
    vacioEmisoras: 'Aucune station de ce nom dans ce genre.',
    elegirParaSonar: 'choisis-en une',
    volumen: 'Volume',
    ruedaVolumen: 'aussi à la molette',
    internet: 'Internet',
    marcarFavorito: 'Ajouter aux favoris',
    quitarFavorito: 'Retirer des favoris',
    favoritos: 'Favoris',
    favoritosVacio: "Pas encore de favoris : touchez le cœur d'une station"
  },
  de: {
    todas: 'Alle',
    generos: 'Genres',
    emisoras: 'Sender',
    buscarGenero: 'Genre suchen',
    buscarEmisora: 'Sender suchen',
    volverGeneros: 'Zurück zu den Genres',
    cerrar: 'Schließen',
    ajustes: 'Einstellungen',
    ahoraSuena: 'JETZT LÄUFT',
    enPausa: 'Pausiert',
    sonando: 'Spielt',
    listoParaSonar: 'Bereit zum Abspielen',
    pausar: 'Pause',
    reproducir: 'Abspielen',
    anterior: 'Vorheriger Sender',
    siguiente: 'Nächster Sender',
    listaEmisoras: 'Senderliste',
    ocultarBarra: 'Leiste ausblenden',
    salir: 'Radio Taskbar beenden',
    menuAyuda: 'Rechtsklick für das Menü · ziehen zum Verschieben',
    idioma: 'Sprache',
    automatico: 'Automatisch',
    seguirEmisora: 'Die Liste folgt dem Sender',
    seguirEmisoraDetalle: 'Wenn du den Sender über die Leiste wechselst, öffnet das Panel sein Genre',
    reanudar: 'Beim Start fortsetzen',
    reanudarDetalle: 'Wenn du mit Musik schließt, spielt sie beim Start weiter',
    acercaDe: 'Über',
    version: 'Version',
    catalogo: 'Katalog',
    fechaCatalogo: 'Katalogdatum',
    emisorasPorGenero: 'Sender pro Genre',
    vacioGeneros: 'Kein Genre heißt so.',
    vacioEmisoras: 'Kein Sender mit diesem Namen in diesem Genre.',
    elegirParaSonar: 'wähle einen',
    volumen: 'Lautstärke',
    ruedaVolumen: 'auch mit dem Mausrad',
    internet: 'Internet',
    marcarFavorito: 'Zu Favoriten hinzufügen',
    quitarFavorito: 'Aus Favoriten entfernen',
    favoritos: 'Favoriten',
    favoritosVacio: 'Noch keine Favoriten: Tippe auf das Herz eines Senders'
  },
  it: {
    todas: 'Tutte',
    generos: 'generi',
    emisoras: 'stazioni',
    buscarGenero: 'Cerca un genere',
    buscarEmisora: 'Cerca una stazione',
    volverGeneros: 'Torna ai generi',
    cerrar: 'Chiudi',
    ajustes: 'Impostazioni',
    ahoraSuena: 'IN RIPRODUZIONE',
    enPausa: 'In pausa',
    sonando: 'In riproduzione',
    listoParaSonar: 'Pronta a suonare',
    pausar: 'Pausa',
    reproducir: 'Riproduci',
    anterior: 'Stazione precedente',
    siguiente: 'Stazione successiva',
    listaEmisoras: 'Elenco stazioni',
    ocultarBarra: 'Nascondi la barra',
    salir: 'Chiudi Radio Taskbar',
    menuAyuda: 'Clic destro per il menu · trascina per spostare',
    idioma: 'Lingua',
    automatico: 'Automatica',
    seguirEmisora: "L'elenco segue la stazione",
    seguirEmisoraDetalle: 'Se cambi stazione dalla barra, il pannello apre il suo genere',
    reanudar: 'Riprendi all\'avvio',
    reanudarDetalle: 'Se chiudi con la musica, riparte all\'avvio',
    acercaDe: 'Informazioni',
    version: 'Versione',
    catalogo: 'Catalogo',
    fechaCatalogo: 'Data del catalogo',
    emisorasPorGenero: 'Stazioni per genere',
    vacioGeneros: 'Nessun genere si chiama così.',
    vacioEmisoras: 'Nessuna stazione con questo nome in questo genere.',
    elegirParaSonar: 'scegline una',
    volumen: 'Volume',
    ruedaVolumen: 'anche con la rotella del mouse',
    internet: 'Internet',
    marcarFavorito: 'Aggiungi ai preferiti',
    quitarFavorito: 'Rimuovi dai preferiti',
    favoritos: 'Preferiti',
    favoritosVacio: 'Ancora nessun preferito: tocca il cuore di una stazione'
  },
  pt: {
    todas: 'Todas',
    generos: 'géneros',
    emisoras: 'estações',
    buscarGenero: 'Procurar género',
    buscarEmisora: 'Procurar estação',
    volverGeneros: 'Voltar aos géneros',
    cerrar: 'Fechar',
    ajustes: 'Definições',
    ahoraSuena: 'A TOCAR',
    enPausa: 'Em pausa',
    sonando: 'A tocar',
    listoParaSonar: 'Pronta a tocar',
    pausar: 'Pausa',
    reproducir: 'Reproduzir',
    anterior: 'Estação anterior',
    siguiente: 'Estação seguinte',
    listaEmisoras: 'Lista de estações',
    ocultarBarra: 'Ocultar a barra',
    salir: 'Fechar Radio Taskbar',
    menuAyuda: 'Clique direito para o menu · arrasta para mover',
    idioma: 'Idioma',
    automatico: 'Automático',
    seguirEmisora: 'A lista segue a estação',
    seguirEmisoraDetalle: 'Se mudas de estação na barra, o painel abre o género dela',
    reanudar: 'Retomar ao abrir',
    reanudarDetalle: 'Se fechas com música, volta a tocar ao arrancar',
    acercaDe: 'Sobre',
    version: 'Versão',
    catalogo: 'Catálogo',
    fechaCatalogo: 'Data do catálogo',
    emisorasPorGenero: 'Estações por género',
    vacioGeneros: 'Nenhum género tem esse nome.',
    vacioEmisoras: 'Nenhuma estação com esse nome neste género.',
    elegirParaSonar: 'escolhe uma',
    volumen: 'Volume',
    ruedaVolumen: 'também com a roda do rato',
    internet: 'Internet',
    marcarFavorito: 'Adicionar aos favoritos',
    quitarFavorito: 'Remover dos favoritos',
    favoritos: 'Favoritos',
    favoritosVacio: 'Ainda não há favoritos: toca no coração de uma estação'
  },
  ru: {
    todas: 'Все',
    generos: 'жанров',
    emisoras: 'станций',
    buscarGenero: 'Найти жанр',
    buscarEmisora: 'Найти станцию',
    volverGeneros: 'Назад к жанрам',
    cerrar: 'Закрыть',
    ajustes: 'Настройки',
    ahoraSuena: 'СЕЙЧАС ИГРАЕТ',
    enPausa: 'Пауза',
    sonando: 'Играет',
    listoParaSonar: 'Готова к воспроизведению',
    pausar: 'Пауза',
    reproducir: 'Включить',
    anterior: 'Предыдущая станция',
    siguiente: 'Следующая станция',
    listaEmisoras: 'Список станций',
    ocultarBarra: 'Скрыть панель',
    salir: 'Закрыть Radio Taskbar',
    menuAyuda: 'Правый клик — меню · тяни, чтобы сдвинуть',
    idioma: 'Язык',
    automatico: 'Автоматически',
    seguirEmisora: 'Список следует за станцией',
    seguirEmisoraDetalle: 'Если сменить станцию с панели, список открывает её жанр',
    reanudar: 'Продолжать при запуске',
    reanudarDetalle: 'Если закрыть с музыкой, она снова заиграет при запуске',
    acercaDe: 'О программе',
    version: 'Версия',
    catalogo: 'Каталог',
    fechaCatalogo: 'Дата каталога',
    emisorasPorGenero: 'Станций в жанре',
    vacioGeneros: 'Жанра с таким названием нет.',
    vacioEmisoras: 'В этом жанре нет станции с таким названием.',
    elegirParaSonar: 'выбери одну',
    volumen: 'Громкость',
    ruedaVolumen: 'также колесом мыши',
    internet: 'Интернет',
    marcarFavorito: 'Добавить в избранное',
    quitarFavorito: 'Убрать из избранного',
    favoritos: 'Избранное',
    favoritosVacio: 'Пока нет избранного: нажмите на сердечко станции'
  },
  zh: {
    todas: '全部',
    generos: '个类型',
    emisoras: '个电台',
    buscarGenero: '搜索类型',
    buscarEmisora: '搜索电台',
    volverGeneros: '返回类型',
    cerrar: '关闭',
    ajustes: '设置',
    ahoraSuena: '正在播放',
    enPausa: '已暂停',
    sonando: '播放中',
    listoParaSonar: '准备播放',
    pausar: '暂停',
    reproducir: '播放',
    anterior: '上一个电台',
    siguiente: '下一个电台',
    listaEmisoras: '电台列表',
    ocultarBarra: '隐藏栏',
    salir: '关闭 Radio Taskbar',
    menuAyuda: '右键打开菜单 · 拖动可移动',
    idioma: '语言',
    automatico: '自动',
    seguirEmisora: '列表跟随电台',
    seguirEmisoraDetalle: '从栏切换电台时，面板会打开它的类型',
    reanudar: '启动时继续播放',
    reanudarDetalle: '如果关闭时正在播放，启动后会继续',
    acercaDe: '关于',
    version: '版本',
    catalogo: '目录',
    fechaCatalogo: '目录日期',
    emisorasPorGenero: '每个类型的电台',
    vacioGeneros: '没有这个名称的类型。',
    vacioEmisoras: '这个类型里没有这个名称的电台。',
    elegirParaSonar: '选一个播放',
    volumen: '音量',
    ruedaVolumen: '也可用鼠标滚轮',
    internet: '网络',
    marcarFavorito: '添加到收藏',
    quitarFavorito: '从收藏中移除',
    favoritos: '收藏',
    favoritosVacio: '还没有收藏：点一下电台的心形'
  },
  ja: {
    todas: 'すべて',
    generos: 'ジャンル',
    emisoras: '局',
    buscarGenero: 'ジャンルを検索',
    buscarEmisora: '局を検索',
    volverGeneros: 'ジャンルに戻る',
    cerrar: '閉じる',
    ajustes: '設定',
    ahoraSuena: '再生中',
    enPausa: '一時停止',
    sonando: '再生中',
    listoParaSonar: '再生できます',
    pausar: '一時停止',
    reproducir: '再生',
    anterior: '前の局',
    siguiente: '次の局',
    listaEmisoras: '局の一覧',
    ocultarBarra: 'バーを隠す',
    salir: 'Radio Taskbar を終了',
    menuAyuda: '右クリックでメニュー · ドラッグで移動',
    idioma: '言語',
    automatico: '自動',
    seguirEmisora: '一覧は局に追従します',
    seguirEmisoraDetalle: 'バーから局を変えると、パネルがそのジャンルを開きます',
    reanudar: '起動時に再開',
    reanudarDetalle: '音楽を流したまま閉じると、起動時に再び鳴ります',
    acercaDe: '情報',
    version: 'バージョン',
    catalogo: 'カタログ',
    fechaCatalogo: 'カタログの日付',
    emisorasPorGenero: 'ジャンルごとの局',
    vacioGeneros: 'その名前のジャンルはありません。',
    vacioEmisoras: 'このジャンルにその名前の局はありません。',
    elegirParaSonar: '選んで再生',
    volumen: '音量',
    ruedaVolumen: 'マウスホイールでも',
    internet: 'インターネット',
    marcarFavorito: 'お気に入りに追加',
    quitarFavorito: 'お気に入りから削除',
    favoritos: 'お気に入り',
    favoritosVacio: 'お気に入りはまだありません：局のハートをタップ'
  },
  ko: {
    todas: '전체',
    generos: '개 장르',
    emisoras: '개 방송국',
    buscarGenero: '장르 검색',
    buscarEmisora: '방송국 검색',
    volverGeneros: '장르로 돌아가기',
    cerrar: '닫기',
    ajustes: '설정',
    ahoraSuena: '지금 재생',
    enPausa: '일시 정지',
    sonando: '재생 중',
    listoParaSonar: '재생 준비됨',
    pausar: '일시 정지',
    reproducir: '재생',
    anterior: '이전 방송국',
    siguiente: '다음 방송국',
    listaEmisoras: '방송국 목록',
    ocultarBarra: '바 숨기기',
    salir: 'Radio Taskbar 종료',
    menuAyuda: '오른쪽 클릭은 메뉴 · 끌어서 이동',
    idioma: '언어',
    automatico: '자동',
    seguirEmisora: '목록이 방송국을 따라갑니다',
    seguirEmisoraDetalle: '바에서 방송국을 바꾸면 패널이 그 장르를 엽니다',
    reanudar: '시작 시 이어서 재생',
    reanudarDetalle: '음악이 켜진 채로 닫으면 시작할 때 다시 재생합니다',
    acercaDe: '정보',
    version: '버전',
    catalogo: '카탈로그',
    fechaCatalogo: '카탈로그 날짜',
    emisorasPorGenero: '장르별 방송국',
    vacioGeneros: '그런 이름의 장르가 없습니다.',
    vacioEmisoras: '이 장르에 그런 이름의 방송국이 없습니다.',
    elegirParaSonar: '하나 골라 재생',
    volumen: '음량',
    ruedaVolumen: '마우스 휠로도',
    internet: '인터넷',
    marcarFavorito: '즐겨찾기에 추가',
    quitarFavorito: '즐겨찾기에서 제거',
    favoritos: '즐겨찾기',
    favoritosVacio: '아직 즐겨찾기가 없습니다: 방송의 하트를 누르세요'
  },
  ar: {
    todas: 'الكل',
    generos: 'أنواع',
    emisoras: 'محطات',
    buscarGenero: 'ابحث عن نوع',
    buscarEmisora: 'ابحث عن محطة',
    volverGeneros: 'رجوع إلى الأنواع',
    cerrar: 'إغلاق',
    ajustes: 'الإعدادات',
    ahoraSuena: 'يُبَث الآن',
    enPausa: 'متوقفة',
    sonando: 'تُبَث',
    listoParaSonar: 'جاهزة للتشغيل',
    pausar: 'إيقاف مؤقت',
    reproducir: 'تشغيل',
    anterior: 'المحطة السابقة',
    siguiente: 'المحطة التالية',
    listaEmisoras: 'قائمة المحطات',
    ocultarBarra: 'إخفاء الشريط',
    salir: 'إغلاق Radio Taskbar',
    menuAyuda: 'نقرة يمنى للقائمة · اسحب للتحريك',
    idioma: 'اللغة',
    automatico: 'تلقائي',
    seguirEmisora: 'القائمة تتبع المحطة',
    seguirEmisoraDetalle: 'عند تغيير المحطة من الشريط يفتح اللوح نوعها',
    reanudar: 'المتابعة عند البدء',
    reanudarDetalle: 'إذا أغلقت والموسيقى تعمل تعود عند التشغيل',
    acercaDe: 'حول',
    version: 'الإصدار',
    catalogo: 'الدليل',
    fechaCatalogo: 'تاريخ الدليل',
    emisorasPorGenero: 'محطات لكل نوع',
    vacioGeneros: 'لا يوجد نوع بهذا الاسم.',
    vacioEmisoras: 'لا توجد محطة بهذا الاسم في هذا النوع.',
    elegirParaSonar: 'اختر واحدة للتشغيل',
    volumen: 'مستوى الصوت',
    ruedaVolumen: 'أيضًا بعجلة الفأرة',
    internet: 'الإنترنت',
    marcarFavorito: 'إضافة إلى المفضلة',
    quitarFavorito: 'إزالة من المفضلة',
    favoritos: 'المفضلة',
    favoritosVacio: 'لا توجد مفضلة بعد: اضغط على قلب محطة'
  },
  hi: {
    todas: 'सभी',
    generos: 'शैलियाँ',
    emisoras: 'स्टेशन',
    buscarGenero: 'शैली खोजें',
    buscarEmisora: 'स्टेशन खोजें',
    volverGeneros: 'शैलियों पर वापस',
    cerrar: 'बंद करें',
    ajustes: 'सेटिंग्स',
    ahoraSuena: 'अभी चल रहा है',
    enPausa: 'रुका हुआ',
    sonando: 'चल रहा है',
    listoParaSonar: 'चलाने के लिए तैयार',
    pausar: 'रोकें',
    reproducir: 'चलाएँ',
    anterior: 'पिछला स्टेशन',
    siguiente: 'अगला स्टेशन',
    listaEmisoras: 'स्टेशन सूची',
    ocultarBarra: 'बार छिपाएँ',
    salir: 'Radio Taskbar बंद करें',
    menuAyuda: 'मेन्यू के लिए राइट क्लिक · खिसकाने के लिए खींचें',
    idioma: 'भाषा',
    automatico: 'स्वचालित',
    seguirEmisora: 'सूची स्टेशन के साथ चलती है',
    seguirEmisoraDetalle: 'बार से स्टेशन बदलने पर पैनल उसकी शैली खोलता है',
    reanudar: 'खुलते समय फिर चलाएँ',
    reanudarDetalle: 'संगीत चालू रहते बंद करें तो खुलते समय फिर चलेगा',
    acercaDe: 'परिचय',
    version: 'संस्करण',
    catalogo: 'कैटलॉग',
    fechaCatalogo: 'कैटलॉग की तारीख',
    emisorasPorGenero: 'हर शैली में स्टेशन',
    vacioGeneros: 'इस नाम की कोई शैली नहीं।',
    vacioEmisoras: 'इस शैली में इस नाम का कोई स्टेशन नहीं।',
    elegirParaSonar: 'चलाने के लिए चुनें',
    volumen: 'वॉल्यूम',
    ruedaVolumen: 'माउस व्हील से भी',
    internet: 'इंटरनेट',
    marcarFavorito: 'पसंदीदा में जोड़ें',
    quitarFavorito: 'पसंदीदा से हटाएँ',
    favoritos: 'पसंदीदा',
    favoritosVacio: 'अभी कोई पसंदीदा नहीं: किसी स्टेशन का दिल दबाएँ'
  }
}

// Los generos son interfaz, no dato: se traducen. La clave es el id del
// catalogo (src/emisoras.mjs).
export const GENEROS_TEXTO = {
  es: {
    chillout: 'Chillout', ambient: 'Ambient', lounge: 'Lounge', jazz: 'Jazz', clasica: 'Clásica',
    electronica: 'Electrónica', house: 'House y techno', rock: 'Rock', pop: 'Pop', indie: 'Indie y alternativa',
    hiphop: 'Hip hop y R&B', soul: 'Soul y funk', world: 'World y latina', reggae: 'Reggae y dub',
    folk: 'Folk y acústica', blues: 'Blues', country: 'Country y americana', oldies: 'Oldies y clásicos',
    bandas: 'Bandas sonoras'
  },
  en: {
    chillout: 'Chillout', ambient: 'Ambient', lounge: 'Lounge', jazz: 'Jazz', clasica: 'Classical',
    electronica: 'Electronic', house: 'House & techno', rock: 'Rock', pop: 'Pop', indie: 'Indie & alternative',
    hiphop: 'Hip hop & R&B', soul: 'Soul & funk', world: 'World & Latin', reggae: 'Reggae & dub',
    folk: 'Folk & acoustic', blues: 'Blues', country: 'Country & Americana', oldies: 'Oldies & classics',
    bandas: 'Soundtracks'
  },
  fr: {
    chillout: 'Chillout', ambient: 'Ambient', lounge: 'Lounge', jazz: 'Jazz', clasica: 'Classique',
    electronica: 'Électronique', house: 'House et techno', rock: 'Rock', pop: 'Pop', indie: 'Indie et alternative',
    hiphop: 'Hip-hop et R&B', soul: 'Soul et funk', world: 'World et latina', reggae: 'Reggae et dub',
    folk: 'Folk et acoustique', blues: 'Blues', country: 'Country et americana', oldies: 'Oldies et classiques',
    bandas: 'Bandes originales'
  },
  de: {
    chillout: 'Chillout', ambient: 'Ambient', lounge: 'Lounge', jazz: 'Jazz', clasica: 'Klassik',
    electronica: 'Elektronik', house: 'House & Techno', rock: 'Rock', pop: 'Pop', indie: 'Indie & Alternative',
    hiphop: 'Hip-Hop & R&B', soul: 'Soul & Funk', world: 'Weltmusik & Latin', reggae: 'Reggae & Dub',
    folk: 'Folk & Akustik', blues: 'Blues', country: 'Country & Americana', oldies: 'Oldies & Klassiker',
    bandas: 'Soundtracks'
  },
  it: {
    chillout: 'Chillout', ambient: 'Ambient', lounge: 'Lounge', jazz: 'Jazz', clasica: 'Classica',
    electronica: 'Elettronica', house: 'House e techno', rock: 'Rock', pop: 'Pop', indie: 'Indie e alternativa',
    hiphop: 'Hip hop e R&B', soul: 'Soul e funk', world: 'World e latina', reggae: 'Reggae e dub',
    folk: 'Folk e acustica', blues: 'Blues', country: 'Country e americana', oldies: 'Oldies e classici',
    bandas: 'Colonne sonore'
  },
  pt: {
    chillout: 'Chillout', ambient: 'Ambient', lounge: 'Lounge', jazz: 'Jazz', clasica: 'Clássica',
    electronica: 'Eletrónica', house: 'House e techno', rock: 'Rock', pop: 'Pop', indie: 'Indie e alternativa',
    hiphop: 'Hip hop e R&B', soul: 'Soul e funk', world: 'World e latina', reggae: 'Reggae e dub',
    folk: 'Folk e acústica', blues: 'Blues', country: 'Country e americana', oldies: 'Oldies e clássicos',
    bandas: 'Bandas sonoras'
  },
  ru: {
    chillout: 'Чиллаут', ambient: 'Эмбиент', lounge: 'Лаунж', jazz: 'Джаз', clasica: 'Классика',
    electronica: 'Электроника', house: 'Хаус и техно', rock: 'Рок', pop: 'Поп', indie: 'Инди и альтернатива',
    hiphop: 'Хип-хоп и R&B', soul: 'Соул и фанк', world: 'Этника и латина', reggae: 'Регги и даб',
    folk: 'Фолк и акустика', blues: 'Блюз', country: 'Кантри и американа', oldies: 'Олдскул и классика',
    bandas: 'Саундтреки'
  },
  zh: {
    chillout: '休闲', ambient: '氛围', lounge: '酒廊', jazz: '爵士', clasica: '古典',
    electronica: '电子', house: '浩室与科技舞曲', rock: '摇滚', pop: '流行', indie: '独立与另类',
    hiphop: '嘻哈与节奏布鲁斯', soul: '灵魂与放克', world: '世界与拉丁', reggae: '雷鬼与达布',
    folk: '民谣与原声', blues: '蓝调', country: '乡村与美式', oldies: '老歌与经典',
    bandas: '原声带'
  },
  ja: {
    chillout: 'チルアウト', ambient: 'アンビエント', lounge: 'ラウンジ', jazz: 'ジャズ', clasica: 'クラシック',
    electronica: 'エレクトロニック', house: 'ハウス＆テクノ', rock: 'ロック', pop: 'ポップ', indie: 'インディー＆オルタナティブ',
    hiphop: 'ヒップホップ＆R&B', soul: 'ソウル＆ファンク', world: 'ワールド＆ラテン', reggae: 'レゲエ＆ダブ',
    folk: 'フォーク＆アコースティック', blues: 'ブルース', country: 'カントリー＆アメリカーナ', oldies: 'オールディーズ＆クラシック',
    bandas: 'サウンドトラック'
  },
  ko: {
    chillout: '칠아웃', ambient: '앰비언트', lounge: '라운지', jazz: '재즈', clasica: '클래식',
    electronica: '일렉트로닉', house: '하우스 & 테크노', rock: '록', pop: '팝', indie: '인디 & 얼터너티브',
    hiphop: '힙합 & R&B', soul: '소울 & 펑크', world: '월드 & 라틴', reggae: '레게 & 덥',
    folk: '포크 & 어쿠스틱', blues: '블루스', country: '컨트리 & 아메리카나', oldies: '올디즈 & 클래식',
    bandas: '사운드트랙'
  },
  ar: {
    chillout: 'تشيل أوت', ambient: 'أمبينت', lounge: 'لاونج', jazz: 'جاز', clasica: 'كلاسيكي',
    electronica: 'إلكتروني', house: 'هاوس وتكنو', rock: 'روك', pop: 'بوب', indie: 'إندي وبديل',
    hiphop: 'هيب هوب و R&B', soul: 'سول وفانك', world: 'عالمي ولاتيني', reggae: 'ريغي وداب',
    folk: 'فولك وأكوستيك', blues: 'بلوز', country: 'كانتري وأمريكانا', oldies: 'أغاني قديمة وكلاسيكيات',
    bandas: 'موسيقى تصويرية'
  },
  hi: {
    chillout: 'चिलआउट', ambient: 'एम्बिएंट', lounge: 'लाउंज', jazz: 'जैज़', clasica: 'शास्त्रीय',
    electronica: 'इलेक्ट्रॉनिक', house: 'हाउस और टेक्नो', rock: 'रॉक', pop: 'पॉप', indie: 'इंडी और वैकल्पिक',
    hiphop: 'हिप हॉप और R&B', soul: 'सोल और फंक', world: 'विश्व और लैटिन', reggae: 'रेगे और डब',
    folk: 'फोक और ध्वनिक', blues: 'ब्लूज़', country: 'कंट्री और अमेरिकाना', oldies: 'ओल्डीज़ और क्लासिक्स',
    bandas: 'साउंडट्रैक'
  }
}

// 'es-ES' -> 'es', 'zh-CN' -> 'zh', 'pt_BR' -> 'pt'. Lo que no conocemos, null.
export function normalizarIdioma(locale) {
  const limpio = String(locale || '').trim().toLowerCase().replace('_', '-')
  if (!limpio) return null
  const base = limpio.split('-')[0]
  return CODIGOS.includes(base) ? base : null
}

// La lista de locales del sistema, en orden de preferencia. El primero que
// hablemos gana. Si ninguno, ingles.
export function resolverIdioma(locales) {
  const lista = Array.isArray(locales) ? locales : [locales]
  for (const locale of lista) {
    const codigo = normalizarIdioma(locale)
    if (codigo) return codigo
  }
  return 'en'
}

export function textos(idioma) {
  return TEXTOS[idioma] || TEXTOS[IDIOMA_POR_DEFECTO]
}

export function nombreGenero(idioma, id) {
  const tabla = GENEROS_TEXTO[idioma] || GENEROS_TEXTO[IDIOMA_POR_DEFECTO]
  return tabla[id] || (GENEROS_TEXTO[IDIOMA_POR_DEFECTO][id] || id)
}

// El arabe se escribe de derecha a izquierda: el panel se espeja.
export function esRTL(idioma) {
  return idioma === 'ar'
}

export function nombreIdioma(codigo) {
  const idioma = IDIOMAS.find((i) => i.codigo === codigo)
  return idioma ? idioma.nombre : codigo
}

// ---------- Paises y descripciones de emisora ----------
//
// El catalogo escribe el pais en castellano ("Estados Unidos"). Para no
// mantener 85 nombres x 12 idiomas a mano, se guarda solo el codigo ISO y el
// nombre en cada idioma lo pone Intl.DisplayNames, que Electron trae con ICU
// completo: "United States", "États-Unis", "Vereinigte Staaten", "美国"...
const PAIS_ISO = {
  'Estados Unidos': 'US',
  Alemania: 'DE',
  'United Arab Emirates': 'AE',
  'Reino Unido': 'GB',
  Francia: 'FR',
  México: 'MX',
  Hungría: 'HU',
  Rusia: 'RU',
  Grecia: 'GR',
  Canadá: 'CA',
  'Países Bajos': 'NL',
  Italia: 'IT',
  España: 'ES',
  Polonia: 'PL',
  Colombia: 'CO',
  Rumanía: 'RO',
  Brasil: 'BR',
  Ucrania: 'UA',
  Austria: 'AT',
  Bulgaria: 'BG',
  Bélgica: 'BE',
  Perú: 'PE',
  Bolivia: 'BO',
  Guatemala: 'GT',
  Türkiye: 'TR',
  Suiza: 'CH',
  Sudáfrica: 'ZA',
  Czechia: 'CZ',
  Indonesia: 'ID',
  Argentina: 'AR',
  Noruega: 'NO',
  Latvia: 'LV',
  Chile: 'CL',
  Suecia: 'SE',
  Australia: 'AU',
  'Islamic Republic Of Iran': 'IR',
  Marruecos: 'MA',
  'Republic Of Moldova': 'MD',
  Irlanda: 'IE',
  Serbia: 'RS',
  Portugal: 'PT',
  Ecuador: 'EC',
  Croacia: 'HR',
  Slovenia: 'SI',
  Finlandia: 'FI',
  Japón: 'JP',
  'Nueva Zelanda': 'NZ',
  China: 'CN',
  Kazakhstan: 'KZ',
  Tailandia: 'TH',
  'New Caledonia': 'NC',
  Azerbaijan: 'AZ',
  Israel: 'IL',
  'República Dominicana': 'DO',
  Grenada: 'GD',
  Lithuania: 'LT',
  'Republic Of North Macedonia': 'MK',
  'Puerto Rico': 'PR',
  Mozambique: 'MZ',
  Malaysia: 'MY',
  Estonia: 'EE',
  Slovakia: 'SK',
  Macao: 'MO',
  'American Samoa': 'AS',
  Afghanistan: 'AF',
  Kyrgyzstan: 'KG',
  Albania: 'AL',
  Algeria: 'DZ',
  'United Republic Of Tanzania': 'TZ',
  'United States Minor Outlying Islands': 'UM',
  'Costa Rica': 'CR',
  Namibia: 'NA',
  Jamaica: 'JM',
  Qatar: 'QA',
  Curacao: 'CW',
  Haiti: 'HT',
  Honduras: 'HN',
  Barbados: 'BB',
  'Saint Lucia': 'LC',
  Panama: 'PA',
  Lebanon: 'LB',
  Bangladesh: 'BD',
  'Saudi Arabia': 'SA',
  Antarctica: 'AQ',
  Monaco: 'MC'
}

// Una instancia de Intl.DisplayNames por idioma, creada la primera vez.
const REGIONES = new Map()

function regionesDe(idioma) {
  if (REGIONES.has(idioma)) return REGIONES.get(idioma)
  let nombres = null
  try {
    nombres = new Intl.DisplayNames([idioma], { type: 'region' })
  } catch {
    nombres = null
  }
  REGIONES.set(idioma, nombres)
  return nombres
}

// La etiqueta de la tarjeta: un pais se traduce, una marca (SomaFM, KEXP,
// Radio France) se queda tal cual.
export function etiquetaEstacion(idioma, etiqueta) {
  const iso = PAIS_ISO[etiqueta]
  if (!iso) return etiqueta
  const nombres = regionesDe(idioma)
  return (nombres && nombres.of(iso)) || etiqueta
}

// Nombre castellano de genero -> id, para reconocer prefijos "Genero · SomaFM".
let generosPorNombre = null

function idDeGenero(prefijo) {
  if (!generosPorNombre) {
    generosPorNombre = new Map(Object.entries(GENEROS_TEXTO.es).map(([id, nombre]) => [nombre, id]))
  }
  return generosPorNombre.get(prefijo) || null
}

// Descripcion de una emisora en el idioma de la interfaz. Tres casos:
//  1) escrita a mano -> tabla de descripciones.mjs (el castellano es el catalogo)
//  2) "Pais · MP3 128 kbps" -> se traduce el pais; el codec es igual en todos
//  3) "Genero · SomaFM" -> se traduce el genero
export function descripcionEstacion(idioma, emisora) {
  const nombre = emisora && emisora.nombre
  const curada = nombre && DESCRIPCIONES_ESTACION[nombre]
  if (idioma !== IDIOMA_POR_DEFECTO && curada && curada[idioma]) return curada[idioma]

  const texto = String((emisora && emisora.descripcion) || '')
  const corte = texto.indexOf(' · ')
  if (corte < 0) return texto
  const prefijo = texto.slice(0, corte)
  const resto = texto.slice(corte + 3)

  let traducido = etiquetaEstacion(idioma, prefijo)
  if (traducido === prefijo) {
    const id = idDeGenero(prefijo)
    if (id) traducido = nombreGenero(idioma, id)
    else if (prefijo === 'internet') traducido = textos(idioma).internet || prefijo
  }
  return traducido === prefijo ? texto : `${traducido} · ${resto}`
}
