# Radio Taskbar — Radio gratuite dans la barre des tâches de Windows

<p align="center">
  <a href="README.es.md">🇪🇸 Español</a> ·
  <a href="README.md">🇬🇧 English</a> ·
  <strong>🇫🇷 Français</strong> ·
  <a href="README.de.md">🇩🇪 Deutsch</a> ·
  <a href="README.it.md">🇮🇹 Italiano</a> ·
  <a href="README.pt.md">🇵🇹 Português</a> ·
  <a href="README.ru.md">🇷🇺 Русский</a> ·
  <a href="README.zh.md">🇨🇳 中文</a> ·
  <a href="README.ja.md">🇯🇵 日本語</a> ·
  <a href="README.ko.md">🇰🇷 한국어</a> ·
  <a href="README.ar.md">🇸🇦 العربية</a> ·
  <a href="README.hi.md">🇮🇳 हिन्दी</a>
</p>

<div align="center">

<img src="assets/logo.png" alt="Radio Taskbar : radio gratuite sur Internet dans la barre des tâches de Windows" width="132" height="132" />

**Radio gratuite et musique gratuite dans la barre des tâches de Windows.**
833 vraies radios, 19 genres et 12 langues dans une pastille de 280 px ancrée
dans la barre des tâches. Sans compte, sans publicité, sans télémétrie et sans
onglet de navigateur.

![Radio Taskbar](https://img.shields.io/badge/Radio%20Taskbar-radio%20internet-7c5cff)
![Radios](https://img.shields.io/badge/radios-833-22d3ee)
![Genres](https://img.shields.io/badge/genres-19-3ed598)
![Langues](https://img.shields.io/badge/langues-12-ffb020)
![Windows](https://img.shields.io/badge/plateforme-Windows%2010%20%7C%2011-0078d4)
![Electron](https://img.shields.io/badge/Electron-45-24c8db)
![License](https://img.shields.io/badge/license-MIT-3a3a3a)

[![Web](https://img.shields.io/badge/site-en%20ligne-3ed598)](https://instak1ll.github.io/radio-taskbar/)
[![Microsoft Store](https://img.shields.io/badge/Microsoft%20Store-bient%C3%B4t-brightgreen)](docs/STORE.md)
[![Issues](https://img.shields.io/badge/issues-ouvertes-blue)](https://github.com/instak1ll/radio-taskbar/issues)

</div>

![Radio Taskbar avec la liste des radios ouverte](assets/app.png)

## Qu'est-ce que Radio Taskbar ?

Radio Taskbar est un **lecteur de radio gratuite pour Windows** qui vit dans la
barre des tâches. Ce n'est ni un onglet de navigateur de plus, ni une fenêtre qui
se perd derrière les autres. C'est une petite pastille de la taille d'une icône
avec lecture, pause, radio précédente, radio suivante, volume et une liste de
**833 radios** de **radio sur Internet** rangées en **19 genres**.

Pensez à la radio de la voiture, mais dans la barre des tâches de l'ordinateur :
**musique gratuite pendant que vous travaillez**, sans publicité, sans compte et
sans abonnement. La musique vient de chaque radio, l'application ne fait que la
lire.

Si vous cherchiez **radio gratuite pour PC**, **musique gratuite pour travailler**,
**radio en ligne sans inscription** ou un **lecteur de radio léger pour Windows**,
c'est exactement cela.

## Pourquoi une autre application de radio

Parce que les habituelles gênent toujours :

| L'habituel | Radio Taskbar |
|---|---|
| Un onglet de plus, la radio noyée entre 40 onglets | Une pastille de 280 px dans la barre des tâches, toujours visible |
| Inscription, compte, publicité ou abonnement | Rien. On ouvre et ça joue |
| Des catalogues à trois genres avec quatre radios mortes | 833 radios, chacune vérifiée avant d'entrer dans le catalogue |
| Anglais seulement | 12 langues, en suivant la langue de Windows |
| Mange l'écran quand un jeu passe devant | Se cache seule quand un jeu ou une vidéo est en plein écran |
| 300 Mo de RAM pour lire un MP3 | Légère, faite avec Electron et un petit veilleur natif en C# |

## Fonctionnalités

- **833 radios Internet**, chacune vérifiée avant d'entrer au catalogue. L'URL
  doit être HTTPS, répondre 200 et envoyer de l'audio dans les huit premières
  secondes. Ce qui répond du HTML, une liste HLS ou un jeton qui expire est
  écarté.
- **19 genres** : Chillout, Ambient, Lounge, Jazz, Classique, Électronique, House
  et techno, Rock, Pop, Hip hop et R&B, Soul et funk, World et latine, Reggae et
  dub, Folk et acoustique, Blues, Country et americana, Oldies et classiques,
  Bandes originales, Indie et alternative. Plus **Favoris** et **Toutes**.
- **Un vrai widget de barre des tâches.** La pastille est ancrée à la barre avec
  `Shell_TrayWnd` depuis un veilleur natif en C#, pas avec des astuces de
  z-order.
- **Se cache seule** quand un jeu ou une vidéo est en plein écran, et revient à
  la sortie.
- **12 langues** avec détection de Windows : espagnol, anglais, français,
  allemand, italien, portugais, russe, chinois simplifié, japonais, coréen, arabe
  et hindi. L'arabe s'écrit de droite à gauche et le panneau se met en miroir.
- **Recherche sans accents** : `electronica` trouve `Electrónica`.
- **Favoris** avec un cœur, pour garder ses radios à portée de clic.
- **Reprend où vous en étiez** : si vous fermez avec de la musique, à l'ouverture
  la même radio joue. La radio est enregistrée par son URL, pas par son numéro,
  donc mettre à jour le catalogue ne change jamais ce qui joue.
- **Volume avec la molette de la souris** au-dessus de la pastille, sans rien
  ouvrir.
- **Thèmes sombre et clair.**
- **Local et gratuit** : sans compte, sans publicité, sans analyse et sans
  télémétrie. Tout reste sur votre PC dans
  `%APPDATA%\Radio Taskbar\radio.json`.

## Captures d'écran

| La liste, par genres | Dans un genre |
|---|---|
| ![Genres](assets/genres.png) | ![Radios d'un genre](assets/stations.png) |

| Réglages et langues | La pastille dans la barre |
|---|---|
| ![Réglages](assets/settings.png) | ![Barre des tâches](assets/bar.png) |

## Télécharger et écouter la radio gratuite sous Windows

**Installateur pour Windows 10 et 11 (x64) :** la page
[Releases](https://github.com/instak1ll/radio-taskbar/releases) contient
`Radio-Taskbar-2.0.0-setup.exe` et son `SHA256SUMS.txt`.

Si vous préférez ne pas installer, clonez le dépôt et lancez `pnpm start`.

> L'installateur est signé avec un certificat de développement local, donc
> Windows SmartScreen peut prévenir. Choisissez **Informations
> complémentaires** puis **Exécuter quand même**. Un certificat de confiance ou
> le Microsoft Store suppriment cet avertissement. Les étapes pour le Store sont
> dans [docs/STORE.md](docs/STORE.md).

### Microsoft Store

La fiche est prête et attend un compte Partner Center : le paquet, le texte de la
fiche, les captures et les logos sont dans `store/`. Le tutoriel complet, pas à
pas, est dans **[docs/STORE.md](docs/STORE.md)**.

## Raccourcis

| Touche | Action |
|---|---|
| `Espace` | lecture et pause |
| `←` `→` | radio précédente et suivante |
| `Échap` | sort du genre, puis ferme le panneau |
| Molette | volume, avec le curseur sur la pastille |

## Compiler depuis le code

```bash
pnpm install
pnpm start
```

Il n'y a pas d'étape de compilation : l'application est en HTML, CSS et
JavaScript sans framework.

L'installateur se fait avec electron-builder :

```bash
pnpm exec electron-builder --win nsis --x64
```

Et le paquet du Microsoft Store :

```bash
pnpm exec electron-builder --win appx --x64
```

## Tests

```bash
pnpm run verificar   # 254 vérifications de la logique, sans Electron ni GPU
pnpm run vivo        # 113 vérifications avec l'application vraiment lancée
```

`verificar` couvre le catalogue, les genres, l'état, les réglages, les 12 langues
et la géométrie. `vivo` lance Electron, appuie sur lecture, change de radio,
bouge le volume, redémarre l'application pour vérifier qu'elle reprend et lui
donne un `radio.json` piégé pour voir le nettoyage le corriger.

## Linux (GNOME)

Radio Taskbar fonctionne aussi sous Linux avec GNOME. Le widget de la barre
supérieure est une extension GNOME Shell ; le moteur reste dans Electron en mode
`--fondo` (sans fenêtres, serveur local sur 127.0.0.1:4875).

```bash
./instalar.sh      # extension, icône et commande
radio-taskbar      # ouvre le panneau (ou clique sur l'icône du dock)
```

Rien ne démarre à la connexion : l'app s'ouvre seulement quand tu lances
`radio-taskbar` ou que tu cliques sur l'icône.

## Feuille de route

L'application Windows est faite et c'est celle qui sert. Le plan est de la porter
partout, et la destination finale est **Rust**.

- [x] **Windows** — v2.0.0, Electron, 833 radios, 12 langues. Publiée ici.
  - [ ] **Microsoft Store** — empaqueter l'app pour le Microsoft Store.
- [ ] **Application Android** — service au premier plan et commandes dans la
  notification. Il n'y aura pas de « pastille dans la barre » parce qu'Android
  n'a pas de barre des tâches. La musique doit continuer écran éteint.
- [ ] **Application iOS** — application audio avec commandes dans le centre de
  contrôle et lecture en arrière-plan.
- [x] **Application Linux** — extension GNOME Shell dans la barre supérieure,
  moteur Electron en mode `--fondo`, installateur, icône dans le dock et commande
  `radio-taskbar`. Rien ne démarre à la connexion. Voir
  [docs/LINUX.md](docs/LINUX.md).
  - [ ] **Panneau KDE Plasma** — le même moteur, avec un applet Plasma dans le
    panneau KDE.
  - [ ] **Pacman / AUR** — publier le paquet pour les distributions Arch.
  - [ ] **Flatpak** — paquet Flatpak qui marche sur n'importe quelle distribution.
  - [ ] **Autres boutiques Linux** — Flathub et les autres catalogues Linux.
- [ ] **Migration vers Rust** — quand Android, iOS et Linux tiennent debout, le
  cœur (catalogue, état, réglages, langues, audio et ancrage) passe à Rust avec
  Tauri 2. Une seule base de code pour Windows, Linux, Android et iOS.
- [ ] **Migration totale vers Rust (la toute fin)** — l'interface cesse d'être
  web et devient du dessin natif. La dernière phase, quand tout le reste est
  terminé.

Chaque phase a sa limite honnête : hors de Windows il n'y a pas de barre des
tâches, et aucun langage ne corrige cela. Ce que Rust corrige, c'est le poids, la
mémoire et le démarrage : des ~150 Mo d'Electron à la moitié ou moins.

## Technologies

- **Electron 45** — fenêtres, zone de notification, IPC et les deux fenêtres.
- **HTML, CSS et JavaScript sans framework** — la barre et le panneau.
- **C# natif** (`tools/vigilante/Program.cs`) — ancrage à `Shell_TrayWnd`,
  détection du plein écran et zone de notification. Compilé en
  `build/vigilante.exe`.
- **Node 24** — processus principal et générateur du catalogue.
- **Sans dépendances d'interface** — ni React, ni Tailwind, zéro bibliothèque à
  l'exécution.

## Catalogue

**833 radios, 19 genres.** Elles ne sont pas écrites à la main :
`tools/catalogo.mjs` les construit depuis trois sources publiques.

1. **SomaFM** : sa liste officielle de canaux (`channels.json`), 51 canaux.
2. **Une courte liste écrite à la main** : FIP, France Musique, Radio Swiss,
   Radio Paradise, KEXP, NTS, Venice Classic, Classic FM, Smooth Chill, Smooth
   Jazz, Jazz Radio, Nightride FM, LOS40, Cadena Dial et Rock FM.
3. **radio-browser.info** : annuaire public (données CC0) interrogé par étiquette
   et trié par votes.

Pour le régénérer :

```bash
node tools/catalogo.mjs
node tools/comprobar-catalogo.mjs
```

Cela prend environ une minute, demande Internet et réécrit `src/emisoras.mjs`.

## Confidentialité

Radio Taskbar n'envoie rien à aucun serveur qui lui appartienne. Pas de compte,
pas d'analyse, pas de télémétrie, pas de publicité. La politique complète est
dans [PRIVACY.md](PRIVACY.md).

## Contribuer

Les idées et les bugs se racontent dans
[Issues](https://github.com/instak1ll/radio-taskbar/issues). Avant d'ouvrir une
PR, passez les deux suites de tests et dites ce que vous avez changé et comment
vous l'avez vérifié.

## Licence

MIT. Voir [LICENSE](LICENSE).

## Mots-clés

Pour que ceux qui cherchent trouvent. Radio Taskbar répond à ces recherches :

`radio gratuite` · `musique gratuite` · `radio en ligne` · `écouter la radio en
ligne` · `radio gratuite pour PC` · `radio pour Windows` · `radios en ligne
gratuites` · `radio sans publicité` · `radio sans inscription` · `lecteur de
radio pour Windows` · `musique gratuite pour travailler` · `radio de fond` ·
`radio chillout` · `radio jazz` · `radio classique` · `radio électro` · `radio
rock` · `radio années 80`

Et en anglais : `free internet radio` · `free music player` · `radio player for
Windows` · `taskbar radio`

#radio #musique #musique-gratuite #radio-gratuite #radio-en-ligne
#radio-internet #lecteur-radio #taskbar #windows #electron #open-source #rust
