# Genera las imagenes del repositorio y de la ficha de Microsoft Store.
#   python tools\imagenes-tienda.py
#
# - assets\logo.png           logo para el README
# - assets\banner.png         cabecera 1280x640
# - assets\app.png            el panel tal cual
# - assets\genres.png         la rejilla de generos
# - assets\stations.png       emisoras dentro de un genero
# - assets\settings.png       ajustes e idiomas
# - assets\bar.png            la pildora de la barra
# - store\assets\logo-*.png   logos 44, 50, 150, 300, 620 y 1080
# - store\assets\tile-*.png   mosaicos 310x150 y 620x300
# - store\assets\screenshots\*.png   capturas 1366x768 para la Store
import os
import sys

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(RAIZ, 'docs')
ASSETS = os.path.join(RAIZ, 'assets')
TIENDA = os.path.join(RAIZ, 'store', 'assets')
CAPTURAS = os.path.join(TIENDA, 'screenshots')

MORADO = (124, 92, 255)
CIAN = (34, 211, 238)
FONDO_ARRIBA = (11, 12, 22)
FONDO_ABAJO = (20, 16, 44)
BLANCO = (240, 246, 252)
GRIS = (154, 163, 178)
VERDE = (62, 213, 152)

import importlib.util  # noqa: E402

_ruta_icono = os.path.join(RAIZ, 'build', 'hacer-icono.py')
_spec = importlib.util.spec_from_file_location('hacer_icono', _ruta_icono)
_hacer = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_hacer)
dibujar_icono = _hacer.dibujar


def fuente(nombre, tam):
    rutas = [
        os.path.join('C:\\Windows\\Fonts', nombre),
        os.path.join('C:\\Windows\\Fonts', 'segoeui.ttf'),
    ]
    for ruta in rutas:
        try:
            return ImageFont.truetype(ruta, tam)
        except OSError:
            continue
    return ImageFont.load_default()


def fondo(tam, arriba=FONDO_ARRIBA, abajo=FONDO_ABAJO):
    ancho, alto = tam
    img = Image.new('RGBA', tam, (0, 0, 0, 255))
    d = ImageDraw.Draw(img)
    for y in range(alto):
        t = y / max(1, alto - 1)
        color = (
            int(arriba[0] + (abajo[0] - arriba[0]) * t),
            int(arriba[1] + (abajo[1] - arriba[1]) * t),
            int(arriba[2] + (abajo[2] - arriba[2]) * t),
            255,
        )
        d.line([(0, y), (ancho, y)], fill=color)
    return img


def brillo(img, centro, radio, color, alfa_max=70):
    """Mancha de luz suave, para que el fondo no sea un plano muerto."""
    capa = Image.new('RGBA', img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    pasos = 26
    for i in range(pasos, 0, -1):
        r = int(radio * i / pasos)
        a = int(alfa_max * (1 - i / pasos) ** 2)
        d.ellipse([centro[0] - r, centro[1] - r, centro[0] + r, centro[1] + r], fill=color + (a,))
    img.alpha_composite(capa)


def pegar_texto(d, xy, texto, f, color=BLANCO, espaciado=8):
    x, y = xy
    for linea in texto.split('\n'):
        d.text((x, y), linea, font=f, fill=color)
        y += f.size + espaciado
    return y


def captura_store(destino, titulo, subtitulo, panel, barra, con_barra=True):
    W, H = 1366, 768
    img = fondo((W, H), (9, 10, 18), (24, 18, 52))
    brillo(img, (250, 620), 460, MORADO, 90)
    brillo(img, (1180, 120), 380, CIAN, 60)
    d = ImageDraw.Draw(img)

    f_titulo = fuente('segoeuib.ttf', 46)
    f_sub = fuente('segoeui.ttf', 22)
    f_pie = fuente('segoeui.ttf', 18)

    pegar_texto(d, (86, 190), titulo, f_titulo, BLANCO, 6)
    y = 190 + (f_titulo.size + 6) * (titulo.count('\n') + 1) + 14
    d.rounded_rectangle([86, y, 86 + 92, y + 5], radius=2, fill=CIAN)
    y += 34
    pegar_texto(d, (86, y), subtitulo, f_sub, GRIS, 10)

    # Marca pequena arriba a la izquierda.
    icono = dibujar_icono(44)
    img.alpha_composite(icono, (86, 96))
    d.text((142, 106), 'Radio Taskbar', font=fuente('segoeuib.ttf', 22), fill=BLANCO)

    px = W - 470 - 56
    py = 44
    if panel is not None:
        im = Image.open(os.path.join(DOCS, panel)).convert('RGBA')
        img.alpha_composite(im, (px, py))
        py += im.size[1] + 8
    if con_barra and barra:
        im = Image.open(os.path.join(DOCS, barra)).convert('RGBA')
        img.alpha_composite(im, (px, py))

    d.text((86, H - 54), 'instak1ll.github.io/radio-taskbar', font=f_pie, fill=(110, 118, 136))
    img.convert('RGB').save(destino, 'PNG', optimize=True)
    print('captura:', os.path.relpath(destino, RAIZ))


def main():
    for carpeta in (ASSETS, TIENDA, CAPTURAS):
        os.makedirs(carpeta, exist_ok=True)

    # ---------- Logos ----------
    dibujar_icono(1080).save(os.path.join(ASSETS, 'logo.png'))
    dibujar_icono(256).save(os.path.join(ASSETS, 'logo-256.png'))
    for tam in (44, 50, 150, 300, 620, 1080):
        dibujar_icono(tam).save(os.path.join(TIENDA, f'logo-{tam}.png'))
        print('logo:', tam)

    # ---------- Mosaicos de la Store ----------
    for ancho, alto, nombre in ((310, 150, 'tile-310x150.png'), (620, 300, 'tile-620x300.png')):
        base = fondo((ancho, alto), (28, 18, 62), (10, 12, 24))
        brillo(base, (int(ancho * 0.82), int(alto * 0.2)), int(alto * 0.7), CIAN, 70)
        d = ImageDraw.Draw(base)
        lado = int(alto * 0.52)
        icono = dibujar_icono(lado)
        base.alpha_composite(icono, (int(ancho * 0.07), (alto - lado) // 2))
        f1 = fuente('segoeuib.ttf', max(15, int(alto * 0.17)))
        f2 = fuente('segoeui.ttf', max(11, int(alto * 0.11)))
        x = int(ancho * 0.07) + lado + int(ancho * 0.05)
        d.text((x, int(alto * 0.30)), 'Radio Taskbar', font=f1, fill=BLANCO)
        d.text((x, int(alto * 0.30) + f1.size + 6), '833 stations · free', font=f2, fill=CIAN)
        base.convert('RGB').save(os.path.join(TIENDA, nombre), 'PNG', optimize=True)
        print('mosaico:', nombre)

    # ---------- Imagenes del README y de la web ----------
    # La interfaz de las fotos publicas va en ingles: es el idioma del repo, de
    # la ficha y el que entiende cualquiera. Las de chino, arabe y japones se
    # quedan para demostrar los 12 idiomas.
    for origen, destino in (
        ('radio-6-ingles.png', 'genres.png'),
        ('radio-10-ingles-genero.png', 'stations.png'),
        ('radio-11-ingles-ajustes.png', 'settings.png'),
        ('radio-6-ingles.png', 'english.png'),
        ('radio-7-chino.png', 'chinese.png'),
        ('radio-8-arabe.png', 'arabic.png'),
        ('radio-9-japones.png', 'japanese.png'),
    ):
        Image.open(os.path.join(DOCS, origen)).save(os.path.join(ASSETS, destino))

    panel = Image.open(os.path.join(DOCS, 'radio-6-ingles.png')).convert('RGBA')
    barra = Image.open(os.path.join(DOCS, 'radio-0-barra.png')).convert('RGBA')

    # Barra sobre una franja de barra de tareas, ampliada para que se vea.
    franja = fondo((1120, 240), (14, 16, 26), (24, 28, 44))
    brillo(franja, (560, 200), 420, MORADO, 60)
    d = ImageDraw.Draw(franja)
    d.rounded_rectangle([0, 168, 1120, 240], radius=0, fill=(20, 23, 34, 255))
    grande = barra.resize((barra.width * 2, barra.height * 2), Image.LANCZOS)
    franja.alpha_composite(grande, (int((1120 - grande.width) / 2), 168 + (72 - grande.height) // 2))
    franja.convert('RGB').save(os.path.join(ASSETS, 'bar.png'), 'PNG', optimize=True)

    # Cabecera 1280x640 para la web, sin texto de ningun idioma: la usa la
    # portada inglesa y las once traducidas, asi que solo lleva la marca y la
    # app. El texto que posiciona va en el HTML, no en el pixel.
    hero = fondo((1280, 640), (10, 11, 20), (26, 18, 54))
    brillo(hero, (300, 560), 470, MORADO, 95)
    brillo(hero, (1120, 90), 360, CIAN, 55)
    d = ImageDraw.Draw(hero)
    icono = dibujar_icono(84)
    hero.alpha_composite(icono, (64, 52))
    d.text((166, 70), 'Radio Taskbar', font=fuente('segoeuib.ttf', 34), fill=BLANCO)
    # Onda de radio decorativa detras del panel.
    for i, grosor in enumerate((10, 8, 6)):
        caja = [520 + i * 60, 150 - i * 40, 1180 + i * 60, 560 + i * 40]
        d.arc(caja, start=200, end=340, fill=(40, 32, 84), width=grosor)

    escala = 0.78
    p = panel.resize((int(panel.width * escala), int(panel.height * escala)), Image.LANCZOS)
    px = 1280 - p.width - 96
    py = (640 - p.height) // 2 - 20
    hero.alpha_composite(p, (px, py))
    b = barra.resize((int(barra.width * escala), int(barra.height * escala)), Image.LANCZOS)
    hero.alpha_composite(b, (px, py + p.height + 10))
    hero.convert('RGB').save(os.path.join(ASSETS, 'banner.png'), 'PNG', optimize=True)
    print('cabecera lista')

    # Hero vertical para la web (columna derecha): marca arriba, panel y pildora.
    # Sin una palabra de ningun idioma fuera de la propia app, para que valga en
    # las doce portadas. Se hace uno por cada captura de panel que existe.
    def hacer_hero(archivo_panel, destino, escala=1.08):
        alto, ancho = 900, 760
        poster = fondo((ancho, alto), (10, 11, 22), (30, 20, 60))
        brillo(poster, (120, 760), 420, MORADO, 90)
        brillo(poster, (700, 90), 320, CIAN, 55)
        dp = ImageDraw.Draw(poster)
        icono = dibujar_icono(64)
        poster.alpha_composite(icono, (40, 34))
        dp.text((118, 48), 'Radio Taskbar', font=fuente('segoeuib.ttf', 28), fill=BLANCO)
        p = Image.open(os.path.join(DOCS, archivo_panel)).convert('RGBA')
        p = p.resize((int(p.width * escala), int(p.height * escala)), Image.LANCZOS)
        px = (ancho - p.width) // 2
        poster.alpha_composite(p, (px, 118))
        b = barra.resize((int(barra.width * escala), int(barra.height * escala)), Image.LANCZOS)
        poster.alpha_composite(b, (px, 118 + p.height + 10))
        poster.convert('RGB').save(os.path.join(ASSETS, destino), 'PNG', optimize=True)
        print('hero:', destino)

    hacer_hero('radio-6-ingles.png', 'hero.png')
    for codigo, archivo in (('en', 'radio-6-ingles.png'), ('zh', 'radio-7-chino.png'),
                            ('ar', 'radio-8-arabe.png'), ('ja', 'radio-9-japones.png')):
        hacer_hero(archivo, f'hero-{codigo}.png')

    Image.open(os.path.join(DOCS, 'radio-6-ingles.png')).save(os.path.join(ASSETS, 'app.png'))

    # ---------- Capturas de la Store (1366x768), en ingles ----------
    captura_store(os.path.join(CAPTURAS, '01-panel.png'),
                  'Free radio in your\ntaskbar',
                  '833 verified stations · 19 genres · 12 languages',
                  'radio-6-ingles.png', 'radio-0-barra.png')
    captura_store(os.path.join(CAPTURAS, '02-emisoras.png'),
                  'Every station\nchecked one by one',
                  'If it does not play, it does not get in',
                  'radio-10-ingles-genero.png', 'radio-2-sonando.png')
    captura_store(os.path.join(CAPTURAS, '03-ajustes.png'),
                  'Yours, and quiet',
                  'Language, follow the station, resume on start',
                  'radio-11-ingles-ajustes.png', 'radio-0-barra.png')
    captura_store(os.path.join(CAPTURAS, '04-idiomas.png'),
                  '12 languages,\nyours too',
                  'English, Español, 中文, 日本語, العربية, हिन्दी…',
                  'radio-7-chino.png', 'radio-0-barra.png')
    captura_store(os.path.join(CAPTURAS, '05-arabe.png'),
                  'Arabic, right\nto left',
                  'The panel mirrors itself',
                  'radio-8-arabe.png', 'radio-0-barra.png')

    # 06: la pildora sola, grande, sobre una franja de barra de tareas.
    W, H = 1366, 768
    img = fondo((W, H), (9, 10, 18), (24, 18, 52))
    brillo(img, (300, 640), 480, MORADO, 90)
    brillo(img, (1150, 110), 360, CIAN, 55)
    d = ImageDraw.Draw(img)
    pegar_texto(d, (86, 150), 'One pill in the bar\nand nothing else', fuente('segoeuib.ttf', 46), BLANCO, 6)
    pegar_texto(d, (86, 300), 'Play, pause, station, volume.\nAll in one click, no windows.', fuente('segoeui.ttf', 22), GRIS, 10)
    icono = dibujar_icono(44)
    img.alpha_composite(icono, (86, 84))
    d.text((142, 94), 'Radio Taskbar', font=fuente('segoeuib.ttf', 22), fill=BLANCO)
    d.rounded_rectangle([0, H - 116, W, H], radius=0, fill=(20, 23, 34, 255))
    grande = barra.resize((barra.width * 2, barra.height * 2), Image.LANCZOS)
    img.alpha_composite(grande, (int((W - grande.width) / 2), H - 116 + (116 - grande.height) // 2))
    img.convert('RGB').save(os.path.join(CAPTURAS, '06-barra.png'), 'PNG', optimize=True)
    print('captura: 06-barra.png')

    # ---------- Imagen social (GitHub y Reddit) 1280x640 ----------
    social = fondo((1280, 640), (10, 11, 20), (28, 19, 56))
    brillo(social, (260, 560), 460, MORADO, 95)
    brillo(social, (1100, 90), 350, CIAN, 55)
    ds = ImageDraw.Draw(social)
    icono = dibujar_icono(96)
    social.alpha_composite(icono, (72, 66))
    ds.text((186, 92), 'Radio Taskbar', font=fuente('segoeuib.ttf', 40), fill=BLANCO)
    ds.text((72, 214), 'Free radio in your', font=fuente('segoeuib.ttf', 54), fill=BLANCO)
    ds.text((72, 276), 'Windows taskbar', font=fuente('segoeuib.ttf', 54), fill=CIAN)
    ds.text((72, 356), '833 verified stations · 19 genres · 12 languages', font=fuente('segoeui.ttf', 22), fill=GRIS)
    ds.text((72, 396), 'No account. No ads. No telemetry.', font=fuente('segoeuib.ttf', 22), fill=BLANCO)
    ds.text((72, 436), 'Open source · MIT · Windows 10 and 11', font=fuente('segoeui.ttf', 20), fill=(140, 148, 168))
    p = panel.resize((int(panel.width * 0.62), int(panel.height * 0.62)), Image.LANCZOS)
    px = 1280 - p.width - 88
    social.alpha_composite(p, (px, (640 - p.height) // 2))
    social.convert('RGB').save(os.path.join(ASSETS, 'social-preview.png'), 'PNG', optimize=True)
    print('imagen social lista: assets/social-preview.png (1280x640)')


if __name__ == '__main__':
    main()
