# Genera el icono de Radio Taskbar: la nota musical blanca sobre el degradado
# morado->cian de Radio Chill. Se ejecuta con el Python que trae Pillow.
#   python build\hacer-icono.py
from PIL import Image, ImageDraw

MORADO = (124, 92, 255)
CIAN = (34, 211, 238)
BLANCO = (243, 240, 255, 255)


def degradado(tam):
    """Fondo vertical de morado a cian, como el logo de la pagina."""
    img = Image.new('RGBA', (tam, tam))
    d = ImageDraw.Draw(img)
    for y in range(tam):
        t = y / max(1, tam - 1)
        color = (
            int(MORADO[0] + (CIAN[0] - MORADO[0]) * t),
            int(MORADO[1] + (CIAN[1] - MORADO[1]) * t),
            int(MORADO[2] + (CIAN[2] - MORADO[2]) * t),
            255,
        )
        d.line([(0, y), (tam, y)], fill=color)
    return img


def recorte_redondo(img, radio):
    mascara = Image.new('L', img.size, 0)
    ImageDraw.Draw(mascara).rounded_rectangle([0, 0, img.size[0] - 1, img.size[1] - 1], radius=radio, fill=255)
    salida = Image.new('RGBA', img.size, (0, 0, 0, 0))
    salida.paste(img, (0, 0), mascara)
    return salida


def dibujar(tam):
    fondo = recorte_redondo(degradado(tam), int(tam * 0.22))
    img = Image.new('RGBA', (tam, tam), (0, 0, 0, 0))
    img.alpha_composite(fondo)
    d = ImageDraw.Draw(img)

    # Una corchea: cabeza llena, plica y bandera. Se lee incluso a 16 px.
    cx, cy = tam * 0.40, tam * 0.68
    r = tam * 0.115
    d.ellipse([cx - r, cy - r * 0.82, cx + r, cy + r * 0.82], fill=BLANCO)
    plica = max(1, int(tam * 0.045))
    d.rounded_rectangle([cx + r - plica, tam * 0.24, cx + r, cy], radius=max(1, plica // 2), fill=BLANCO)
    # Bandera de la nota.
    d.polygon(
        [
            (cx + r - plica, tam * 0.24),
            (cx + tam * 0.30, tam * 0.30),
            (cx + tam * 0.26, tam * 0.44),
            (cx + r - plica, tam * 0.38),
        ],
        fill=BLANCO,
    )
    # Onda de radio a la derecha: dos arcos.
    for i, grosor in enumerate((max(1, int(tam * 0.035)), max(1, int(tam * 0.035)))):
        caja = [
            tam * (0.66 + i * 0.10), tam * (0.42 - i * 0.10),
            tam * (0.86 + i * 0.10), tam * (0.62 + i * 0.12),
        ]
        d.arc(caja, start=-55, end=55, fill=BLANCO, width=grosor)
    return img


if __name__ == '__main__':
    import os
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    dibujar(256).save(os.path.join(raiz, 'build', 'icono.png'))
    dibujar(64).save(os.path.join(raiz, 'src', 'icono.png'))
    imagen = Image.open(os.path.join(raiz, 'build', 'icono.png'))
    imagen.save(os.path.join(raiz, 'build', 'icono.ico'), sizes=[(256, 256), (48, 48), (32, 32), (16, 16)])
    print('icono listo')
