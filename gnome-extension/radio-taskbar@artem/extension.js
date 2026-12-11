// Extension de GNOME Shell para Radio Taskbar.
//
// La barra superior de GNOME Wayland no es una ventana: es el shell. Por eso
// esta extension pinta la pildora dentro del panel y habla por HTTP con el
// motor de Electron (127.0.0.1:4875). No reproduce audio: solo manda ordenes.
//
// La UI es una copia de barra.html y panel.html, no un rediseno:
//   - la pildora es la barra de la app reducida a los 24 px de la barra de
//     Ubuntu (mismos elementos y mismo orden),
//   - el desplegable es el panel de la app, con su cabecera, su rejilla de dos
//     columnas, sus tarjetas y su scroll interno.
// St no puede hacer todo el CSS del navegador; lo que se ha resuelto de otra
// forma esta comentado en el sitio exacto (gradientes radiales, animaciones,
// pseudo-elementos).
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';

import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Pango from 'gi://Pango';
import Shell from 'gi://Shell';
import Soup from 'gi://Soup?version=3.0';
import St from 'gi://St';
import Cairo from 'cairo';

const PUERTO = 4875;
const BASE = `http://127.0.0.1:${PUERTO}`;
// En el shell cada tarjeta son varios actores de St (no un <button> del DOM):
// 80 por tanda mantiene el scroll fluido y el panel abre rapido. El resto
// aparece con el boton "N emisoras", igual que en panel.js.
const LOTE = 80;
const ANCHO_TARJETA = 216;

// Medidas del panel de la app (panel.html) y de la barra (barra.html).
const ANCHO_PANEL = 475;
const ALTO_PANEL = 640;
const ANCHO_PILDORA = 191;
const ALTO_PILDORA = 24;

const MUTED = '#a39cbd';
const TEXTO = '#f3f0ff';

const INTERFAZ_DBUS = `
<node>
  <interface name="org.gnome.Shell.Extensions.RadioTaskbar">
    <method name="OpenMenu"/>
    <method name="CloseMenu"/>
    <method name="ToggleMenu"/>
    <method name="GetState">
      <arg type="s" direction="out" name="estado"/>
    </method>
    <!-- Ganchos de prueba. En produccion no se usan desde la UI. -->
    <method name="Escribir">
      <arg type="s" direction="in" name="texto"/>
    </method>
    <method name="AbrirGenero">
      <arg type="s" direction="in" name="genero"/>
    </method>
    <method name="AbrirAjustes"/>
    <method name="Volver"/>
    <method name="Alternar"/>
    <!-- Solo se implementa con RADIO_TEST=1; fuera de pruebas no existe. -->
    <method name="Capture">
      <arg type="s" direction="in" name="archivo"/>
      <arg type="s" direction="out" name="resultado"/>
    </method>
  </interface>
</node>`;

function sinAcentos(texto) {
  return String(texto || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function etiqueta(texto, clase, ancho, alto) {
  const label = new St.Label({ text: texto || '', style_class: clase || '' });
  label.clutter_text.set_ellipsize(Pango.EllipsizeMode.END);
  label.x_align = Clutter.ActorAlign.START;
  label.y_align = Clutter.ActorAlign.CENTER;
  if (ancho) label.set_width(ancho);
  if (alto) label.set_height(alto);
  return label;
}

function ponerTexto(label, texto) {
  const nuevo = String(texto ?? '');
  if (label && label.text !== nuevo) label.text = nuevo;
}

function etiquetaCentrada(texto, clase, ancho) {
  const label = etiqueta(texto, clase, ancho);
  label.x_align = Clutter.ActorAlign.CENTER;
  label.clutter_text.set_justify(true);
  return label;
}

function icono(nombre, clase) {
  return new St.Icon({
    icon_name: nombre,
    style_class: clase || '',
    y_align: Clutter.ActorAlign.CENTER,
  });
}

// Texto de dos lineas con recorte. St.Label no soporta -webkit-line-clamp; se
// fija el alto de dos lineas y se recorta la allocation, que es lo mas cercano.
function etiquetaDosLineas(texto, clase, ancho, alto) {
  const label = new St.Label({ text: texto || '', style_class: clase || '' });
  label.clutter_text.set_line_wrap(true);
  label.clutter_text.set_line_wrap_mode(Pango.WrapMode.WORD_CHAR);
  label.clutter_text.set_single_line_mode(false);
  label.set_width(ancho);
  label.set_height(alto);
  label.set_clip_to_allocation(true);
  return label;
}

function crearCorazon(activo) {
  const area = new St.DrawingArea({ style_class: 'rt-corazon-dibujo', width: 15, height: 15 });
  area._color = activo ? [255, 77, 109] : [255, 255, 255];
  area._alpha = activo ? 1 : 0.36;
  area.connect('repaint', () => {
    const cr = area.get_context();
    if (!cr) return;
    cr.save();
    cr.scale(15 / 24, 15 / 24);
    const [r, g, b] = area._color;
    cr.setSourceRGBA(r / 255, g / 255, b / 255, area._alpha);
    cr.setLineWidth(1.9);
    cr.setLineJoin(Cairo.LineJoin.ROUND);
    cr.setLineCap(Cairo.LineCap.ROUND);
    cr.moveTo(12, 20.5);
    cr.curveTo(9, 18, 5, 15, 3.5, 11.5);
    cr.curveTo(2, 8, 4, 5, 7, 4.5);
    cr.curveTo(9, 4, 11, 5.5, 12, 7);
    cr.curveTo(13, 5.5, 15, 4, 17, 4.5);
    cr.curveTo(20, 5, 22, 8, 20.5, 11.5);
    cr.curveTo(19, 15, 15, 18, 12, 20.5);
    cr.closePath();
    if (activo) cr.fill();
    else cr.stroke();
    cr.restore();
  });
  return area;
}

function contenedorTarjeta(boton, extras) {
  const cont = new St.Widget({
    layout_manager: new Clutter.BinLayout(),
    x_expand: true,
    y_expand: true,
  });
  cont.add_child(boton);
  for (const extra of extras) {
    cont.add_child(extra.actor);
    extra.actor.set_size(extra.ancho, extra.alto);
  }
  cont.connect('notify::allocation', () => {
    const [w, h] = cont.get_size();
    if (w <= 0 || h <= 0) return;
    for (const extra of extras) {
      const x = extra.derecha != null ? w - extra.ancho - extra.derecha : (extra.x || 0);
      const y = extra.abajo != null ? h - extra.alto - extra.abajo : (extra.arriba || 0);
      extra.actor.set_position(Math.round(x), Math.round(y));
    }
  });
  return cont;
}

function rectRedondeado(cr, x, y, ancho, alto, radio) {
  const r = Math.min(radio, ancho / 2, alto / 2);
  cr.newSubPath();
  cr.arc(x + r, y + r, r, Math.PI, 1.5 * Math.PI);
  cr.arc(x + ancho - r, y + r, r, 1.5 * Math.PI, 2 * Math.PI);
  cr.arc(x + ancho - r, y + alto - r, r, 0, 0.5 * Math.PI);
  cr.arc(x + r, y + alto - r, r, 0.5 * Math.PI, Math.PI);
  cr.closePath();
}

// St solo tiene gradientes lineales de dos paradas y radiales de una. Los dos
// brillos radiales y el degradado de tres colores del logo se dibujan con Cairo
// para que salgan exactamente como el CSS de panel.html.
function gradienteRadial(cr, cx, cy, rx, ry, paradas) {
  cr.save();
  cr.translate(cx, cy);
  cr.scale(rx, ry);
  const gradiente = new Cairo.RadialGradient(0, 0, 0, 0, 0, 1);
  for (const [posicion, r, g, b, a] of paradas)
    gradiente.addColorStopRGBA(posicion, r / 255, g / 255, b / 255, a);
  cr.setSource(gradiente);
  cr.arc(0, 0, 1, 0, 2 * Math.PI);
  cr.fill();
  cr.restore();
}

// Deslizador de volumen equivalente al <input type=range> de panel.html y
// barra.html. El Slider de GNOME 50 solo mueve el mango al arrastrar; aqui un
// clic en la barra tambien fija el valor, como en la app.
function crearDeslizador(valorInicial, alCambiar, ancho) {
  const area = new St.DrawingArea({
    style_class: 'rt-deslizador',
    reactive: true,
    can_focus: true,
    height: 19,
  });
  area.set_width(ancho || 44);

  let valor = Math.min(1, Math.max(0, Number(valorInicial) || 0));
  let arrastrando = false;

  const pintar = () => {
    const cr = area.get_context();
    if (!cr) return;
    const [w, h] = area.get_surface_size();
    const radio = Math.min(5, h / 2);
    const altoPista = 3;
    const yPista = (h - altoPista) / 2;

    cr.setSourceRGBA(1, 1, 1, 0.18);
    rectRedondeado(cr, 0, yPista, w, altoPista, altoPista / 2);
    cr.fill();

    const rMango = 5;
    const x = rMango + (w - 2 * rMango) * valor;
    cr.setSourceRGBA(183 / 255, 157 / 255, 255 / 255, 0.25);
    cr.arc(x, h / 2, rMango + 3, 0, 2 * Math.PI);
    cr.fill();
    cr.setSourceRGB(243 / 255, 240 / 255, 255 / 255);
    cr.arc(x, h / 2, rMango, 0, 2 * Math.PI);
    cr.fill();
  };

  const fijarDesdeX = (x) => {
    const [origen] = area.get_transformed_position();
    const w = area.get_width() || area.width;
    if (w <= 0) return;
    const rMango = 5;
    const nuevo = Math.min(1, Math.max(0, (x - origen - rMango) / Math.max(1, w - 2 * rMango)));
    if (Math.abs(nuevo - valor) < 0.0001) return;
    valor = nuevo;
    area.queue_repaint();
    alCambiar(valor);
  };

  area.connect('repaint', pintar);
  area.connect('button-press-event', (_actor, evento) => {
    arrastrando = true;
    area.grab_key_focus();
    fijarDesdeX(evento.get_coords()[0]);
    return Clutter.EVENT_STOP;
  });
  area.connect('motion-event', (_actor, evento) => {
    if (!arrastrando) return Clutter.EVENT_PROPAGATE;
    fijarDesdeX(evento.get_coords()[0]);
    return Clutter.EVENT_STOP;
  });
  area.connect('button-release-event', () => {
    arrastrando = false;
    return Clutter.EVENT_STOP;
  });
  area.connect('key-press-event', (_actor, evento) => {
    const tecla = evento.get_key_symbol();
    if (tecla !== Clutter.KEY_Left && tecla !== Clutter.KEY_Right)
      return Clutter.EVENT_PROPAGATE;
    const paso = tecla === Clutter.KEY_Right ? 0.05 : -0.05;
    valor = Math.min(1, Math.max(0, valor + paso));
    area.queue_repaint();
    alCambiar(valor);
    return Clutter.EVENT_STOP;
  });

  area.fijarValor = (nuevo, silencioso) => {
    const limpio = Math.min(1, Math.max(0, Number(nuevo) || 0));
    if (Math.abs(limpio - valor) < 0.0001) return;
    valor = limpio;
    area.queue_repaint();
    if (!silencioso) alCambiar(valor);
  };
  area.valor = () => valor;
  area.set_accessible_name('Volumen');

  return area;
}

export default class RadioTaskbarExtension extends Extension {
  enable() {
    this._activo = true;
    this._estado = null;
    this._catalogo = null;
    this._enLinea = false;
    this._firma = '';
    this._modo = 'generos';
    this._volviendo = 'generos';
    this._genero = 'todas';
    this._filtro = '';
    this._limite = LOTE;
    this._actualizandoVolumen = false;
    this._busquedaId = 0;
    this._volumenId = 0;
    this._pollId = 0;
    this._ecoId = 0;
    this._marquesinaId = 0;
    this._peticionEstado = false;
    this._peticionCatalogo = false;
    this._idiomasAbierto = false;

    this._session = new Soup.Session();
    this._session.timeout = 4;

    this._crearPildora();
    this._crearPanel();
    this._exportarDBus();

    this._pollId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 1, () => {
      this._pedirEstado();
      return GLib.SOURCE_CONTINUE;
    });

    this._pedirEstado(true);
    this._pedirCatalogo();
  }

  disable() {
    this._activo = false;
    if (this._pollId) { GLib.source_remove(this._pollId); this._pollId = 0; }
    if (this._busquedaId) { GLib.source_remove(this._busquedaId); this._busquedaId = 0; }
    if (this._volumenId) { GLib.source_remove(this._volumenId); this._volumenId = 0; }
    if (this._ecoId) { GLib.source_remove(this._ecoId); this._ecoId = 0; }
    if (this._marquesinaId) { GLib.source_remove(this._marquesinaId); this._marquesinaId = 0; }
    this._cerrarMenuIdiomas();
    if (this._dbus) { this._dbus.unexport(); this._dbus = null; }
    if (this._session && typeof this._session.abort === 'function') this._session.abort();
    this._session = null;
    if (this._arrastreGrab) {
      try { this._arrastreGrab.dismiss(); } catch { }
      this._arrastreGrab = null;
    }
    if (this._pill) {
      this._pill.destroy();
      this._pill = null;
    }
    this._estado = null;
    this._catalogo = null;
  }

  // =====================================================================
  // Pildora: barra.html a 24 px
  // =====================================================================

  _crearPildora() {
    this._pill = new PanelMenu.Button(0.0, 'Radio Taskbar', false);
    this._pill.add_style_class_name('rt-pill-button');
    // El PanelMenu.Button trae un ClickGesture que abre el menu al pulsar
    // CUALQUIER parte de la pildora. Con botones dentro (play, anterior...)
    // eso abriria el panel sin querer; se apaga y se abre solo desde el fondo
    // de la pildora o desde el boton de menu.
    if (this._pill._clickGesture) {
      this._pill._clickGesture.set_enabled(false);
      try { this._pill.remove_action(this._pill._clickGesture); } catch { }
    }

    const caja = new St.BoxLayout({
      style_class: 'rt-pill',
      y_align: Clutter.ActorAlign.CENTER,
      x_align: Clutter.ActorAlign.CENTER,
      style: 'spacing: 5px;',
    });
    caja.set_size(ANCHO_PILDORA, ALTO_PILDORA);

    // play: el unico boton grande, degradado #7c5cff -> #22d3ee.
    this._pillPlay = new St.Button({
      style_class: 'rt-play-mini',
      can_focus: true,
      child: icono('media-playback-start-symbolic', 'rt-play-mini-icon'),
    });
    this._pillPlay.connect('clicked', () => this._accion('alternar'));
    this._pillPlay.y_align = Clutter.ActorAlign.CENTER;
    this._pillPlay.y_expand = false;
    caja.add_child(this._pillPlay);

    // latido de 3 barras (barra.html #latido). Ocupa su sitio siempre; en
    // pausa se oculta con opacity, no con visibility (St no tiene visibility).
    this._pillEco = new St.BoxLayout({
      style_class: 'rt-latido',
      y_align: Clutter.ActorAlign.CENTER,
      style: 'spacing: 2px;',
    });
    this._pillBarras = [];
    for (let i = 0; i < 3; i++) {
      const barra = new St.Widget({ style_class: 'rt-latido-barra' });
      barra.set_size(3, 13);
      barra.set_pivot_point(0.5, 1.0);
      barra.set_scale(1, 0.3);
      this._pillBarras.push(barra);
      this._pillEco.add_child(barra);
    }
    // nombre: una ventanita de cuatro letras ENTERAS, como barra.html. Si el
    // nombre es mas largo, la cinta se mueve sola dentro de esos 24 px.
    this._pillNombreCaja = new St.Widget({
      style_class: 'rt-pill-nombre-caja',
      clip_to_allocation: true,
    });
    this._pillNombreCaja.set_size(24, 24);
    this._pillNombrePista = new St.BoxLayout({ style_class: 'rt-pill-nombre-pista' });
    this._pillNombre = new St.Label({ text: 'Radio', style_class: 'rt-pill-nombre' });
    this._pillNombreEco = new St.Label({ text: '', style_class: 'rt-pill-nombre' });
    for (const texto of [this._pillNombre, this._pillNombreEco]) {
      texto.y_align = Clutter.ActorAlign.CENTER;
      texto.clutter_text.set_ellipsize(Pango.EllipsizeMode.NONE);
    }
    this._pillNombrePista.add_child(this._pillNombre);
    this._pillNombrePista.add_child(this._pillNombreEco);
    this._pillNombreCaja.add_child(this._pillNombrePista);
    this._nombrePildora = '';

    // El ecualizador y el nombre forman la zona de arrastre. Los botones y el
    // volumen quedan fuera: asi play/anterior/siguiente/volumen no mueven la
    // pildora ni abren el menu.
    this._pillHandle = new St.BoxLayout({
      style_class: 'rt-pill-handle',
      y_align: Clutter.ActorAlign.CENTER,
      reactive: true,
      style: 'spacing: 5px;',
    });
    this._pillHandle.add_child(this._pillEco);
    this._pillHandle.add_child(this._pillNombreCaja);
    this._pillHandle.y_align = Clutter.ActorAlign.CENTER;
    this._pillHandle.y_expand = false;
    caja.add_child(this._pillHandle);
    this._pillHandle.connect('button-press-event', (_a, e) => this._iniciarArrastre(e));
    this._pillHandle.connect('motion-event', (_a, e) => this._moverArrastre(e));
    this._pillHandle.connect('button-release-event', (_a, e) => this._terminarArrastre(e));

    const anterior = new St.Button({
      style_class: 'rt-mini',
      can_focus: true,
      child: icono('media-skip-backward-symbolic', 'rt-mini-icon'),
    });
    anterior.set_accessible_name('Emisora anterior');
    anterior.connect('clicked', () => this._accion('anterior'));
    anterior.y_align = Clutter.ActorAlign.CENTER;
    anterior.y_expand = false;
    caja.add_child(anterior);

    const siguiente = new St.Button({
      style_class: 'rt-mini',
      can_focus: true,
      child: icono('media-skip-forward-symbolic', 'rt-mini-icon'),
    });
    siguiente.set_accessible_name('Emisora siguiente');
    siguiente.connect('clicked', () => this._accion('siguiente'));
    siguiente.y_align = Clutter.ActorAlign.CENTER;
    siguiente.y_expand = false;
    caja.add_child(siguiente);

    // volumen en la propia pildora: altavoz de 12 px y 44 px de pista.
    const volumen = new St.BoxLayout({
      style_class: 'rt-pill-volumen',
      y_align: Clutter.ActorAlign.CENTER,
      style: 'spacing: 4px;',
    });
    volumen.add_child(icono('audio-volume-medium-symbolic', 'rt-pill-vol-icon'));
    this._pillSlider = crearDeslizador(0.7, (valor) => this._programarVolumen(valor), 36);
    volumen.add_child(this._pillSlider);
    volumen.y_align = Clutter.ActorAlign.CENTER;
    volumen.y_expand = false;
    caja.add_child(volumen);

    const menu = new St.Button({
      style_class: 'rt-mini',
      can_focus: true,
      child: icono('open-menu-symbolic', 'rt-mini-icon'),
    });
    menu.set_accessible_name('Lista de emisoras');
    menu.connect('clicked', () => this._pill.menu.toggle());
    menu.y_align = Clutter.ActorAlign.CENTER;
    menu.y_expand = false;
    caja.add_child(menu);

    // La app de Windows deja arrastrar la barra. Un elemento del panel de GNOME
    // no puede cambiar de sitio en el layout; se desplaza el actor con
    // translation_x desde la zona del nombre/ecualizador y se limita al area de
    // trabajo para que no se pueda sacar de la barra.
    this._pill.add_child(caja);
    this._arrastre = null;
    this._arrastreGrab = null;

    Main.panel.addToStatusArea('radio-taskbar', this._pill, 0, 'right');
    // Arranca oculta: no se enciende nada hasta que el usuario abre la app.
    this._pill.hide();
  }

  _iniciarArrastre(evento) {
    if (evento.get_button() !== 1) return Clutter.EVENT_PROPAGATE;
    const [x] = evento.get_coords();
    if (!Number.isFinite(x)) return Clutter.EVENT_PROPAGATE;
    const [absX] = this._pill.get_transformed_position();
    const [ancho] = this._pill.get_transformed_size();
    if (!Number.isFinite(absX) || !Number.isFinite(ancho) || ancho <= 0)
      return Clutter.EVENT_PROPAGATE;
    const indice = Main.layoutManager.findIndexForActor(this._pill);
    const area = Main.layoutManager.getWorkAreaForMonitor(indice);
    const base = this._pill.translation_x;
    this._arrastre = {
      x,
      base,
      movido: false,
      min: base + (area.x - absX),
      max: base + (area.x + area.width - (absX + ancho)),
    };
    if (!this._arrastreGrab) {
      try { this._arrastreGrab = global.stage.grab(this._pillHandle); } catch { }
    }
    return Clutter.EVENT_STOP;
  }

  _moverArrastre(evento) {
    if (!this._arrastre) return Clutter.EVENT_PROPAGATE;
    const [x] = evento.get_coords();
    if (!Number.isFinite(x)) return Clutter.EVENT_STOP;
    const delta = x - this._arrastre.x;
    if (Math.abs(delta) > 2) this._arrastre.movido = true;
    const nuevo = Math.min(this._arrastre.max, Math.max(this._arrastre.min, this._arrastre.base + delta));
    this._pill.translation_x = nuevo;
    return Clutter.EVENT_STOP;
  }

  _terminarArrastre() {
    if (!this._arrastre) return Clutter.EVENT_PROPAGATE;
    this._arrastre = null;
    if (this._arrastreGrab) {
      try { this._arrastreGrab.dismiss(); } catch { }
      this._arrastreGrab = null;
    }
    return Clutter.EVENT_STOP;
  }

  // =====================================================================
  // Panel: panel.html tal cual
  // =====================================================================

  _crearPanel() {
    const menu = this._pill.menu;
    menu.box.add_style_class_name('rt-menu');
    menu.actor.add_style_class_name('rt-popup');
    menu.box.set_width(ANCHO_PANEL);

    // La tarjeta redondeada tiene que quedar por debajo del contenido (los
    // brillos radiales son un DrawingArea) y el contenido encima.
    this._panel = new St.Widget({
      style_class: 'rt-panel',
      layout_manager: new Clutter.BinLayout(),
      reactive: true,
    });
    this._panel.set_size(ANCHO_PANEL, ALTO_PANEL);
    // El fondo va tambien en linea: si el tema del shell ignora la regla de la
    // hoja de estilos, el panel no puede quedarse transparente ensenando el
    // escritorio. El DrawingArea pinta encima los dos brillos.
    this._panel.set_style('background-color: #0a0a13; border-radius: 18px;');
    this._panel.set_opacity(255);

    // Capa opaca independiente: si el tema del shell o el DrawingArea fallan,
    // el panel sigue siendo #0a0a13 y no deja ver el escritorio.
    this._fondoSolido = new St.Widget({
      style_class: 'rt-fondo-solido',
      x_expand: true,
      y_expand: true,
    });
    this._fondoSolido.set_style('background-color: #0a0a13; border-radius: 18px;');
    this._panel.add_child(this._fondoSolido);

    this._fondo = new St.DrawingArea({
      style_class: 'rt-fondo',
      x_expand: true,
      y_expand: true,
    });
    this._fondo.set_size(ANCHO_PANEL, ALTO_PANEL);
    this._fondo.connect('repaint', (area) => this._pintarFondo(area));
    this._panel.add_child(this._fondo);

    const contenido = new St.BoxLayout({
      vertical: true,
      x_expand: true,
      y_expand: true,
      style_class: 'rt-contenido',
    });
    this._panel.add_child(contenido);
    menu.box.add_child(this._panel);

    // ---------- Cabecera ----------
    const cabecera = new St.BoxLayout({
      style_class: 'rt-cabecera',
      x_expand: true,
      style: 'spacing: 12px;',
    });

    const marca = new St.BoxLayout({
      style_class: 'rt-marca',
      x_expand: true,
      style: 'spacing: 10px;',
      y_align: Clutter.ActorAlign.CENTER,
    });

    const logo = new St.DrawingArea({ style_class: 'rt-logo' });
    logo.set_size(34, 34);
    logo.connect('repaint', (area) => this._pintarLogo(area));
    marca.add_child(logo);

    const marcaTexto = new St.BoxLayout({ vertical: true, x_expand: true });
    marcaTexto.add_child(etiqueta('Radio Chill', 'rt-marca-nombre'));
    this._subtitulo = etiqueta('—', 'rt-marca-sub', 325);
    this._subtitulo.x_expand = true;
    marcaTexto.add_child(this._subtitulo);
    marca.add_child(marcaTexto);
    cabecera.add_child(marca);

    const acciones = new St.BoxLayout({
      style_class: 'rt-acciones',
      y_align: Clutter.ActorAlign.CENTER,
      y_expand: false,
      style: 'spacing: 6px;',
    });
    this._btnAjustes = new St.Button({
      style_class: 'rt-icono-btn',
      can_focus: true,
      child: icono('emblem-system-symbolic', 'rt-icono-btn-icon'),
    });
    this._btnAjustes.set_accessible_name('Ajustes');
    this._btnAjustes.y_align = Clutter.ActorAlign.CENTER;
    this._btnAjustes.y_expand = false;
    this._btnAjustes.set_size(26, 26);
    this._btnAjustes.connect('clicked', () => this._alternarAjustes());
    acciones.add_child(this._btnAjustes);

    this._btnCerrar = new St.Button({
      style_class: 'rt-icono-btn',
      can_focus: true,
      child: icono('window-close-symbolic', 'rt-icono-btn-icon'),
    });
    this._btnCerrar.set_accessible_name('Cerrar');
    this._btnCerrar.y_align = Clutter.ActorAlign.CENTER;
    this._btnCerrar.y_expand = false;
    this._btnCerrar.set_size(26, 26);
    this._btnCerrar.connect('clicked', () => this._pill.menu.close());
    acciones.add_child(this._btnCerrar);
    cabecera.add_child(acciones);
    contenido.add_child(cabecera);

    // ---------- Ahora suena ----------
    const ahora = new St.BoxLayout({ vertical: true, style_class: 'rt-ahora' });
    this._eyebrow = etiqueta('AHORA SUENA', 'rt-eyebrow', ANCHO_PANEL - 36);
    ahora.add_child(this._eyebrow);

    const filaAhora = new St.BoxLayout({ style_class: 'rt-ahora-fila', style: 'spacing: 12px;' });
    this._eco = new St.BoxLayout({
      style_class: 'rt-ecualizador',
      y_align: Clutter.ActorAlign.END,
      style: 'spacing: 3px;',
    });
    this._ecoBarras = [];
    for (let i = 0; i < 5; i++) {
      const barra = new St.Widget({ style_class: 'rt-eco-barra' });
      barra.set_size(4, 26);
      barra.set_pivot_point(0.5, 1.0);
      barra.set_scale(1, 0.3);
      this._ecoBarras.push(barra);
      this._eco.add_child(barra);
    }
    filaAhora.add_child(this._eco);

    const titulo = new St.BoxLayout({ vertical: true, x_expand: true, style_class: 'rt-titulo' });
    this._lblNombre = etiqueta('—', 'rt-nombre', ANCHO_PANEL - 74);
    this._lblEtiqueta = etiqueta('—', 'rt-etiqueta', ANCHO_PANEL - 74);
    titulo.add_child(this._lblNombre);
    titulo.add_child(this._lblEtiqueta);
    filaAhora.add_child(titulo);
    ahora.add_child(filaAhora);

    const estado = new St.BoxLayout({ style_class: 'rt-estado-fila', style: 'spacing: 6px;' });
    this._punto = new St.Widget({ style_class: 'rt-punto' });
    this._punto.set_size(7, 7);
    this._punto.x_align = Clutter.ActorAlign.START;
    this._punto.y_align = Clutter.ActorAlign.CENTER;
    this._punto.y_expand = false;
    estado.add_child(this._punto);
    this._lblEstado = etiqueta('—', 'rt-estado-texto', ANCHO_PANEL - 48);
    estado.add_child(this._lblEstado);
    ahora.add_child(estado);
    contenido.add_child(ahora);

    // ---------- Volumen ----------
    const volumen = new St.BoxLayout({
      style_class: 'rt-volumen',
      x_expand: true,
      style: 'spacing: 9px;',
      y_align: Clutter.ActorAlign.CENTER,
    });
    volumen.add_child(icono('audio-volume-medium-symbolic', 'rt-volumen-icon'));
    this._slider = crearDeslizador(0.7, (valor) => this._programarVolumen(valor), 400);
    this._slider.x_expand = true;
    volumen.add_child(this._slider);
    contenido.add_child(volumen);

    // ---------- Navegacion ----------
    const navegacion = new St.BoxLayout({
      style_class: 'rt-navegacion',
      x_expand: true,
      style: 'spacing: 8px;',
      y_align: Clutter.ActorAlign.CENTER,
    });

    this._btnVolver = new St.Button({
      style_class: 'rt-volver',
      can_focus: true,
      child: etiqueta('‹', 'rt-volver-flecha'),
    });
    this._btnVolver.set_accessible_name('Volver a los géneros');
    this._btnVolver.connect('clicked', () => this._volver());
    navegacion.add_child(this._btnVolver);

    const rotuloCaja = new St.BoxLayout({
      style_class: 'rt-rotulo-caja',
      x_expand: true,
      style: 'spacing: 7px;',
      y_align: Clutter.ActorAlign.CENTER,
    });
    this._rotulo = etiqueta('GÉNEROS', 'rt-rotulo', 200);
    this._cuenta = etiqueta('', 'rt-cuenta', 100);
    rotuloCaja.add_child(this._rotulo);
    rotuloCaja.add_child(this._cuenta);
    navegacion.add_child(rotuloCaja);

    // Caja de ancho fijo: el St.Entry mete el ancho del hint en su ancho
    // minimo y por eso cambiaba entre "Buscar genero" y "Buscar emisora".
    // La caja manda; el entry vive dentro y se recorta a 104x24.
    this._buscarCaja = new St.Bin({
      style_class: 'rt-buscar-caja',
      x_expand: false,
      y_align: Clutter.ActorAlign.CENTER,
      clip_to_allocation: true,
    });
    this._buscarCaja.set_size(104, 24);
    this._buscar = new St.Entry({
      style_class: 'rt-buscar',
      can_focus: true,
      hint_text: 'Buscar género',
    });
    this._buscar.set_size(104, 24);
    this._buscarCaja.set_child(this._buscar);
    this._buscar.clutter_text.connect('text-changed', () => this._alEscribir());
    navegacion.add_child(this._buscarCaja);
    this._ajustarBuscador();
    contenido.add_child(navegacion);

    // ---------- Rejilla con scroll interno ----------
    this._scroll = new St.ScrollView({
      style_class: 'rt-scroll',
      hscrollbar_policy: St.PolicyType.NEVER,
      vscrollbar_policy: St.PolicyType.AUTOMATIC,
      x_expand: true,
      y_expand: true,
    });
    this._rejilla = new St.BoxLayout({
      vertical: true,
      x_expand: true,
      style_class: 'rt-rejilla',
    });
    this._scroll.set_child(this._rejilla);
    contenido.add_child(this._scroll);

    // ---------- Ajustes (panel.html #ajustesPanel) ----------
    this._scrollAjustes = new St.ScrollView({
      style_class: 'rt-scroll',
      hscrollbar_policy: St.PolicyType.NEVER,
      vscrollbar_policy: St.PolicyType.AUTOMATIC,
      x_expand: true,
      y_expand: true,
    });
    this._ajustes = new St.BoxLayout({
      vertical: true,
      x_expand: true,
      style_class: 'rt-ajustes',
    });
    this._ajustes.set_width(ANCHO_PANEL);
    this._scrollAjustes.set_child(this._ajustes);
    this._scrollAjustes.hide();
    contenido.add_child(this._scrollAjustes);

    menu.connect('open-state-changed', (_menu, abierto) => {
      if (!abierto) {
        this._cerrarMenuIdiomas();
        return;
      }
      this._pedirEstado(true);
      if (!this._catalogo) this._pedirCatalogo();
      // Algunos temas dejan el popup a medio fundir; se fuerza opaco y se
      // repinta el fondo para que no se vea el escritorio a traves del panel.
      GLib.timeout_add(GLib.PRIORITY_DEFAULT, 60, () => {
        if (!this._activo) return GLib.SOURCE_REMOVE;
        if (this._pill?.menu?.actor) this._pill.menu.actor.opacity = 255;
        if (this._panel) {
          this._panel.opacity = 255;
          this._panel.queue_redraw();
        }
        if (this._fondoSolido) {
          this._fondoSolido.opacity = 255;
          this._fondoSolido.queue_redraw();
        }
        return GLib.SOURCE_REMOVE;
      });
      // No se roba el foco al buscador: en panel.html el campo solo se enfoca
      // cuando el usuario hace clic. Robarlo pintaba el anillo naranja del tema
      // nada mas abrir el panel.
    });

    this._render();
  }

  // Dos brillos radiales + fondo #0a0a13 + borde de panel.html. St solo tiene
  // un gradiente radial de dos paradas, asi que se dibuja con Cairo.
  _pintarFondo(area) {
    const cr = area.get_context();
    if (!cr) return;
    const [w, h] = area.get_surface_size();

    cr.save();
    rectRedondeado(cr, 0.5, 0.5, w - 1, h - 1, 18);
    cr.clip();
    cr.setSourceRGB(10 / 255, 10 / 255, 19 / 255);
    cr.paint();

    gradienteRadial(cr, w * 0.12, 0, w * 1.20, h * 0.80, [
      [0, 124, 92, 255, 0.30],
      [0.62, 124, 92, 255, 0],
    ]);
    gradienteRadial(cr, w * 0.92, h, w * 1.10, h * 0.80, [
      [0, 14, 116, 144, 0.28],
      [0.60, 14, 116, 144, 0],
    ]);

    cr.restore();
    rectRedondeado(cr, 0.5, 0.5, w - 1, h - 1, 18);
    cr.setSourceRGBA(1, 1, 1, 0.10);
    cr.setLineWidth(1);
    cr.stroke();
  }

  // Logo de 34x34: degradado de tres paradas y la nota del SVG de panel.html.
  _pintarLogo(area) {
    const cr = area.get_context();
    if (!cr) return;
    const [w, h] = area.get_surface_size();

    cr.save();
    rectRedondeado(cr, 0, 0, w, h, 10);
    cr.clip();
    const gradiente = new Cairo.LinearGradient(0, 0, w, h);
    gradiente.addColorStopRGB(0, 124 / 255, 92 / 255, 255 / 255);
    gradiente.addColorStopRGB(0.60, 34 / 255, 211 / 255, 238 / 255);
    gradiente.addColorStopRGB(1, 240 / 255, 171 / 255, 252 / 255);
    cr.setSource(gradiente);
    cr.paint();

    const ladoNota = 18;
    cr.translate((w - ladoNota) / 2, (h - ladoNota) / 2);
    cr.scale(ladoNota / 24, ladoNota / 24);
    cr.setLineWidth(2.1);
    cr.setLineCap(Cairo.LineCap.ROUND);
    cr.setLineJoin(Cairo.LineJoin.ROUND);
    cr.setSourceRGB(11 / 255, 11 / 255, 22 / 255);
    cr.moveTo(9, 18);
    cr.lineTo(9, 5);
    cr.relLineTo(12, -2);
    cr.lineTo(21, 16);
    cr.stroke();
    cr.arc(6, 18, 3, 0, 2 * Math.PI);
    cr.stroke();
    cr.arc(18, 16, 3, 0, 2 * Math.PI);
    cr.stroke();
    cr.restore();
  }

  // =====================================================================
  // HTTP
  // =====================================================================

  _http(ruta, metodo, cuerpo, callback) {
    if (!this._activo || !this._session) return;
    let mensaje;
    try {
      mensaje = Soup.Message.new(metodo, `${BASE}${ruta}`);
      if (cuerpo !== null && cuerpo !== undefined) {
        const bytes = new TextEncoder().encode(JSON.stringify(cuerpo));
        mensaje.set_request_body_from_bytes('application/json', new GLib.Bytes(bytes));
      }
    } catch (error) {
      callback(null, error);
      return;
    }

    this._session.send_and_read_async(mensaje, GLib.PRIORITY_DEFAULT, null, (sesion, resultado) => {
      if (!this._activo) return;
      let bytes;
      try {
        bytes = sesion.send_and_read_finish(resultado);
      } catch (error) {
        callback(null, error);
        return;
      }
      const codigo = mensaje.get_status();
      const texto = bytes ? new TextDecoder().decode(bytes.get_data()) : '';
      if (codigo < 200 || codigo >= 300) {
        callback(null, new Error(`HTTP ${codigo}: ${texto.slice(0, 200)}`));
        return;
      }
      try {
        callback(texto ? JSON.parse(texto) : {}, null);
      } catch (error) {
        callback(null, error);
      }
    });
  }

  _pedirEstado(forzar) {
    if (!this._activo || this._peticionEstado) return;
    this._peticionEstado = true;
    this._http('/api/estado', 'GET', null, (datos, error) => {
      this._peticionEstado = false;
      if (!this._activo) return;
      if (error || !datos) {
        this._sinConexion();
        return;
      }
      this._enLinea = true;
      this._pill.remove_style_class_name('rt-offline');
      this._pill.show();
      this._aplicarEstado(datos, forzar === true);
      if (!this._catalogo) this._pedirCatalogo();
    });
  }

  _pedirCatalogo() {
    if (!this._activo || this._peticionCatalogo) return;
    this._peticionCatalogo = true;
    this._http('/api/catalogo', 'GET', null, (datos, error) => {
      this._peticionCatalogo = false;
      if (!this._activo) return;
      if (error || !datos) return;
      this._catalogo = datos;
      this._firma = '';
      this._render();
    });
  }

  _accion(accion, datos = {}) {
    this._http('/api/accion', 'POST', { accion, ...datos }, (respuesta, error) => {
      if (!this._activo) return;
      if (error) {
        this._sinConexion();
        return;
      }
      if (respuesta && respuesta.estado) {
        this._enLinea = true;
        this._pill.remove_style_class_name('rt-offline');
        this._pill.show();
        this._aplicarEstado(respuesta.estado, true);
      } else {
        this._pedirEstado(true);
      }
    });
  }

  _sinConexion() {
    if (!this._activo) return;
    this._enLinea = false;
    if (this._pill.menu && this._pill.menu.isOpen) this._pill.menu.close();
    this._pill.add_style_class_name('rt-offline');
    this._pill.hide();
    if (!this._estado) {
      this._pintarNombrePildora('Sin conexión', false);
      this._lblNombre.text = 'Radio Taskbar';
      this._lblEtiqueta.text = 'Sin conexión';
      this._lblEstado.text = '—';
      this._subtitulo.text = 'Sin conexión';
    }
  }

  // =====================================================================
  // Estado
  // =====================================================================

  _aplicarEstado(datos, forzar) {
    const idiomaAntes = this._estado ? this._estado.idioma : null;
    this._estado = datos;

    this._actualizarPildora();
    this._actualizarCabecera();
    this._actualizarVolumen();
    this._actualizarNavegacion();

    if (this._catalogo && datos.idioma && datos.idioma !== idiomaAntes) {
      this._catalogo = null;
      this._pedirCatalogo();
    }

    const firma = this._firmaActual();
    if (forzar || firma !== this._firma) {
      this._firma = firma;
      this._render();
    }
  }

  _actualizarPildora() {
    const ui = this._estado;
    if (!ui) return;
    const sonando = ui.sonando === true;
    const iconoPlay = this._pillPlay.get_child();
    const iconoDeseado = sonando ? 'media-playback-pause-symbolic' : 'media-playback-start-symbolic';
    if (iconoPlay.icon_name !== iconoDeseado) iconoPlay.icon_name = iconoDeseado;
    this._pintarNombrePildora(ui.nombre || 'Radio Taskbar', sonando);
    this._pillPlay.set_accessible_name(sonando ? 'Pausar' : 'Reproducir');

    this._pillEco.opacity = sonando ? 255 : 0;
    if (sonando) this._pill.add_style_class_name('rt-sonando');
    else this._pill.remove_style_class_name('rt-sonando');
    this._pill.queue_redraw();
  }

  // La barra de la app solo deja ver cuatro letras; el resto del nombre pasa
  // como una cinta. Se hace con translation_x (compositor), no con un timer
  // que reescriba el texto, para que no vaya a tirones.
  _pintarNombrePildora(texto, sonando) {
    const nombre = String(texto || 'Radio');
    const color = sonando ? '#f0f6fc' : '#8b949e';
    this._pillNombre.set_style(`color: ${color};`);
    this._pillNombreEco.set_style(`color: ${color};`);

    const corto = nombre.length <= 4;
    const visible = corto ? nombre : `${nombre} · `;
    const textoActual = this._pillNombre.clutter_text.get_text();
    // Se comprueba tambien el texto real: si una actualizacion anterior fallo
    // a medias, el nombre pintado podia quedar desincronizado para siempre.
    if (nombre === this._nombrePildora && textoActual === visible)
      return;
    // Primero el texto: si algo de la animacion falla, el nombre de la emisora
    // ya esta puesto y no se queda el "Radio" inicial.
    this._pillNombre.clutter_text.set_text(visible);
    this._pillNombreEco.clutter_text.set_text(corto ? '' : visible);
    this._nombrePildora = nombre;

    if (this._marquesinaId) {
      GLib.source_remove(this._marquesinaId);
      this._marquesinaId = 0;
    }
    this._pillNombrePista.translation_x = 0;
    if (corto) return;

    try {
      // La ventanita mide 26 px; la pista tiene que ser mas ancha que el texto
      // completo o St la recorta y no hay nada que desplazar.
      // Medir el texto real con Pango: get_preferred_width incluye el ancho
      // que se le puso antes y dejaba un hueco vacio entre las dos copias.
      let medido = 0;
      try {
        const layout = Pango.Layout.new(this._pillNombre.get_pango_context());
        layout.set_text(visible, -1);
        layout.set_font_description(this._pillNombre.get_theme_node().get_font());
        medido = layout.get_pixel_size()[0];
      } catch { }
      const ancho = Math.max(60, Math.round(medido || (visible.length * 6.2)) + 2);
      this._pillNombre.set_width(ancho);
      this._pillNombreEco.set_width(ancho);
      this._pillNombrePista.set_width(ancho * 2);
      this._animarMarquesina(nombre, ancho);
    } catch (error) {
    }
  }

  _animarMarquesina(nombre, ancho) {
    if (!this._pillNombrePista) return;
    if (this._marquesinaId) {
      GLib.source_remove(this._marquesinaId);
      this._marquesinaId = 0;
    }
    this._pillNombrePista.translation_x = 0;
    const duracion = Math.max(6000, Math.round((ancho / 30) * 1000));
    const inicio = GLib.get_monotonic_time();
    // Clutter.PropertyTransition/add_transition no arrancaba en este shell;
    // con un tick corto el desplazamiento es seguro y solo mueve una capa.
    // 50 ms (20 fps) basta para una cinta que va a 30 px/s y deja mas CPU al
    // motor de audio.
    this._marquesinaId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 50, () => {
      if (!this._activo || !this._pillNombrePista || this._nombrePildora !== nombre) {
        this._marquesinaId = 0;
        return GLib.SOURCE_REMOVE;
      }
      const transcurrido = (GLib.get_monotonic_time() - inicio) / 1000;
      const avance = (transcurrido % duracion) / duracion;
      this._pillNombrePista.translation_x = -ancho * avance;
      return GLib.SOURCE_CONTINUE;
    });
  }

  _actualizarCabecera() {
    const ui = this._estado;
    if (!ui) return;
    const t = this._textos();
    ponerTexto(this._lblNombre, ui.nombre || '—');
    ponerTexto(this._lblEtiqueta, ui.generoNombre ? `${ui.generoNombre} · ${ui.etiqueta}` : (ui.descripcion || '—'));
    ponerTexto(this._eyebrow, String(t.ahoraSuena || 'AHORA SUENA').toUpperCase());

    const sonando = ui.sonando === true;
    const genero = ui.generoNombre || '';
    ponerTexto(this._lblEstado, sonando ? `${t.sonando || 'Sonando'}${genero ? ` · ${genero}` : ''}` : (t.enPausa || 'En pausa'));
    const tieneOk = this._punto.has_style_class_name('rt-punto-ok');
    if (sonando && !tieneOk) this._punto.add_style_class_name('rt-punto-ok');
    else if (!sonando && tieneOk) this._punto.remove_style_class_name('rt-punto-ok');
    this._animarEco(sonando);

    this._panel.set_text_direction(ui.idioma === 'ar' ? Clutter.TextDirection.RTL : Clutter.TextDirection.LTR);
  }

  _actualizarVolumen() {
    const ui = this._estado;
    if (!ui) return;
    this._actualizandoVolumen = true;
    const fraccion = Math.min(100, Math.max(0, Number(ui.volumen) || 0)) / 100;
    this._slider.fijarValor(fraccion, true);
    this._pillSlider.fijarValor(fraccion, true);
    this._actualizandoVolumen = false;
  }

  _actualizarNavegacion() {
    const ui = this._estado;
    const t = this._textos();
    const enAjustes = this._modo === 'ajustes';
    const enGeneros = this._modo === 'generos';

    this._btnVolver.visible = !enGeneros;
    this._buscarCaja.visible = !enAjustes;
    if (enAjustes) this._btnAjustes.add_style_class_name('rt-activo');
    else this._btnAjustes.remove_style_class_name('rt-activo');

    const generos = this._catalogo ? this._catalogo.generos : (ui?.generos || []);
    const totalGeneros = generos.length || (ui?.generos || []).length;
    const totalEmisoras = (this._catalogo && this._catalogo.total) || ui?.total || 0;

    if (enAjustes) {
      ponerTexto(this._rotulo, String(t.ajustes || 'Ajustes').toUpperCase());
      this._rotulo.set_width(72);
      ponerTexto(this._cuenta, '');
      ponerTexto(this._subtitulo, t.ajustes || 'Ajustes');
    } else if (enGeneros) {
      ponerTexto(this._rotulo, String(t.generos || 'géneros').toUpperCase());
      this._rotulo.set_width(72);
      ponerTexto(this._cuenta, `${totalGeneros} ${t.generos || 'géneros'}`);
      ponerTexto(this._subtitulo, `${totalEmisoras} ${t.emisoras || 'emisoras'} · ${totalGeneros} ${t.generos || 'géneros'}`);
      if (this._buscar.hint_text !== (t.buscarGenero || 'Buscar género')) this._buscar.hint_text = t.buscarGenero || 'Buscar género';
      this._ajustarBuscador();
    } else {
      ponerTexto(this._rotulo, this._nombreGenero(this._genero));
      this._rotulo.set_width(120);
      ponerTexto(this._cuenta, `${this._emisorasFiltradas().length} ${t.emisoras || 'emisoras'}`);
      ponerTexto(this._subtitulo, `${this._nombreGenero(this._genero)} · ${t.elegirParaSonar || 'elige una para sonar'}`);
      if (this._buscar.hint_text !== (t.buscarEmisora || 'Buscar emisora')) this._buscar.hint_text = t.buscarEmisora || 'Buscar emisora';
      this._ajustarBuscador();
    }
  }

  _textos() {
    return (this._estado && this._estado.textos) || {};
  }

  _nombreGenero(id) {
    if (id === 'todas') return this._textos().todas || 'Todas';
    if (id === 'favoritos') return this._textos().favoritos || 'Favoritos';
    const genero = this._catalogo?.generos?.find((g) => g.id === id);
    if (genero && genero.nombre) return genero.nombre;
    return (this._estado?.generoNombres && this._estado.generoNombres[id]) || id;
  }

  _firmaActual() {
    const ui = this._estado;
    if (!ui) return '';
    return JSON.stringify([
      this._modo,
      this._genero,
      this._filtro,
      this._limite,
      ui.estacion,
      ui.sonando,
      ui.idioma,
      ui.favoritos,
      ui.ajustes,
      this._catalogo ? this._catalogo.emisoras.length : 0,
      this._idiomasAbierto,
    ]);
  }

  // =====================================================================
  // Navegacion y busqueda
  // =====================================================================

  _ajustarBuscador() {
    if (!this._buscar || !this._buscarCaja) return;
    const ancho = 104;
    this._buscarCaja.set_size(ancho, 24);
    this._buscar.set_size(ancho, 24);
    this._buscar.x_expand = false;
    this._buscar.y_expand = false;
    this._buscar.x_align = Clutter.ActorAlign.START;
    this._buscar.y_align = Clutter.ActorAlign.CENTER;
    this._buscar.clutter_text.set_ellipsize(Pango.EllipsizeMode.END);
    try {
      const hint = this._buscar.hint_actor;
      if (hint) {
        hint.set_width(ancho - 18);
        if (hint.clutter_text)
          hint.clutter_text.set_ellipsize(Pango.EllipsizeMode.END);
      }
    } catch { }
  }

  _alEscribir() {
    if (this._busquedaId) { GLib.source_remove(this._busquedaId); this._busquedaId = 0; }
    const texto = this._buscar.get_text();
    this._busquedaId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 120, () => {
      this._busquedaId = 0;
      if (!this._activo) return GLib.SOURCE_REMOVE;
      this._filtro = texto;
      this._limite = LOTE;
      this._firma = '';
      this._render();
      return GLib.SOURCE_REMOVE;
    });
  }

  _programarVolumen(valor) {
    if (this._actualizandoVolumen) return;
    const nuevo = Math.round(Math.min(100, Math.max(0, valor * 100)));
    if (this._volumenId) { GLib.source_remove(this._volumenId); this._volumenId = 0; }
    this._volumenId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 160, () => {
      this._volumenId = 0;
      if (!this._activo) return GLib.SOURCE_REMOVE;
      this._accion('volumen', { valor: nuevo });
      return GLib.SOURCE_REMOVE;
    });
  }

  _volver() {
    if (this._modo === 'ajustes') {
      this._modo = this._volviendo;
      this._idiomasAbierto = false;
      this._firma = '';
      this._render();
      return;
    }
    this._modo = 'generos';
    this._filtro = '';
    this._buscar.set_text('');
    this._limite = LOTE;
    this._firma = '';
    this._render();
    global.stage.set_key_focus(null);
  }

  _abrirGenero(id) {
    this._modo = 'emisoras';
    this._genero = id;
    this._filtro = '';
    this._buscar.set_text('');
    this._limite = LOTE;
    this._firma = '';
    this._render();
    global.stage.set_key_focus(null);
  }

  _alternarAjustes() {
    if (this._modo === 'ajustes') {
      this._modo = this._volviendo;
    } else {
      this._volviendo = this._modo;
      this._modo = 'ajustes';
    }
    this._idiomasAbierto = false;
    this._firma = '';
    this._render();
    global.stage.set_key_focus(null);
  }

  _coincide(texto) {
    const buscado = sinAcentos(this._filtro).trim();
    if (!buscado) return true;
    return sinAcentos(texto).includes(buscado);
  }

  // =====================================================================
  // Pintado
  // =====================================================================

  _render() {
    if (!this._panel) return;
    this._actualizarNavegacion();

    const enAjustes = this._modo === 'ajustes';
    this._scroll.visible = !enAjustes;
    this._scrollAjustes.visible = enAjustes;

    if (enAjustes) {
      this._renderAjustes();
      return;
    }

    this._rejilla.destroy_all_children();
    if (this._modo === 'generos') this._renderGeneros();
    else this._renderEmisoras();
  }

  _filaTarjetas() {
    return new St.BoxLayout({
      style_class: 'rt-fila-tarjetas',
      x_expand: true,
      style: 'spacing: 8px;',
    });
  }

  _anadirTarjeta(fila, tarjeta) {
    // Ancho fijo de columna: la ultima tarjeta de una fila impar no se come
    // el hueco de la derecha ni las tarjetas se estiran a lo alto.
    tarjeta.x_expand = false;
    tarjeta.y_expand = false;
    tarjeta.y_align = Clutter.ActorAlign.START;
    tarjeta.set_width(ANCHO_TARJETA);
    fila.add_child(tarjeta);
  }

  _renderGeneros() {
    const ui = this._estado;
    if (!ui || !this._catalogo) {
      this._rejilla.add_child(etiquetaCentrada('Conectando con el motor…', 'rt-vacio', ANCHO_PANEL - 24));
      return;
    }

    const t = this._textos();
    const favoritos = new Set(ui.favoritos || []);
    const buscando = this._filtro.trim();
    const muestraFavoritos = !buscando || this._coincide(t.favoritos || 'Favoritos');

    const filas = [];
    if (muestraFavoritos) {
      const ejemplos = this._catalogo.emisoras
        .filter((e) => favoritos.has(e.indice))
        .slice(0, 3)
        .map((e) => e.nombre)
        .join(' · ') || (t.favoritosVacio || '');
      filas.push({
        id: 'favoritos',
        cuenta: favoritos.size,
        titulo: t.favoritos || 'Favoritos',
        ejemplos,
      });
    }

    if (!buscando) {
      const ejemplos = this._catalogo.emisoras.slice(0, 3).map((e) => e.nombre).join(' · ');
      filas.push({ id: 'todas', cuenta: this._catalogo.total, titulo: t.todas || 'Todas', ejemplos });
    }

    for (const genero of this._catalogo.generos) {
      const nombre = genero.nombre || this._nombreGenero(genero.id);
      if (!this._coincide(nombre)) continue;
      const ejemplos = this._catalogo.emisoras
        .filter((e) => e.genero === genero.id)
        .slice(0, 3)
        .map((e) => e.nombre)
        .join(' · ');
      filas.push({ id: genero.id, cuenta: genero.total, titulo: nombre, ejemplos });
    }

    if (!filas.length) {
      this._rejilla.add_child(etiquetaCentrada(t.vacioGeneros || 'Ningún género se llama así.', 'rt-vacio', ANCHO_PANEL - 24));
      return;
    }

    const estacion = this._catalogo.emisoras[ui.estacion];
    for (let i = 0; i < filas.length; i += 2) {
      const fila = this._filaTarjetas();
      this._anadirTarjeta(fila, this._tarjetaGenero(filas[i], estacion, favoritos));
      if (filas[i + 1]) this._anadirTarjeta(fila, this._tarjetaGenero(filas[i + 1], estacion, favoritos));
      else fila.add_child(new St.Widget({ x_expand: true }));
      this._rejilla.add_child(fila);
    }
  }

  _tarjetaGenero(datos, estacion, favoritos) {
    const t = this._textos();
    const boton = new St.Button({
      style_class: 'rt-tarjeta rt-tarjeta-genero',
      x_expand: true,
      y_expand: true,
      can_focus: true,
    });

    const caja = new St.BoxLayout({ vertical: true, x_expand: true, style_class: 'rt-tarjeta-texto' });
    const tag = etiqueta(String(`${datos.cuenta} ${t.emisoras || 'emisoras'}`).toUpperCase(), 'rt-tag rt-tag-genero', 194, 11);
    const titulo = etiqueta(datos.titulo, 'rt-tarjeta-titulo', 194, 15);
    const ejemplos = etiquetaDosLineas(datos.ejemplos, 'rt-tarjeta-ejemplos', 194, 28);
    caja.add_child(tag);
    caja.add_child(titulo);
    caja.add_child(ejemplos);
    boton.set_child(caja);
    boton.connect('clicked', () => this._abrirGenero(datos.id));

    const extras = [];
    // La tarjeta de Favoritos tiene borde y etiqueta rojos (panel.html
    // .tarjeta.genero.favoritos) y puede llevar el punto de "suena".
    if (datos.id === 'favoritos') {
      boton.add_style_class_name('rt-favoritos');
      tag.set_style('color: #ff8fa3;');
    }

    const suena = datos.id === 'todas'
      ? false
      : datos.id === 'favoritos'
        ? favoritos.has(this._estado?.estacion)
        : estacion && estacion.genero === datos.id;

    if (suena) {
      boton.add_style_class_name('rt-suena');
      const punto = new St.Widget({ style_class: 'rt-punto-tarjeta rt-punto-cian' });
      extras.push({ actor: punto, ancho: 6, alto: 6, derecha: 10, arriba: 10 });
    }

    return contenedorTarjeta(boton, extras);
  }

  _emisorasFiltradas() {
    const ui = this._estado;
    const catalogo = this._catalogo;
    if (!ui || !catalogo) return [];
    const favoritos = new Set(ui.favoritos || []);
    let base = catalogo.emisoras || [];
    if (this._genero === 'favoritos') base = base.filter((e) => favoritos.has(e.indice));
    else if (this._genero !== 'todas') base = base.filter((e) => e.genero === this._genero);
    if (!this._filtro.trim()) return base;
    return base.filter((e) => this._coincide(e.nombre) || this._coincide(e.etiqueta || ''));
  }

  _renderEmisoras() {
    const ui = this._estado;
    const t = this._textos();
    if (!ui || !this._catalogo) {
      this._rejilla.add_child(etiquetaCentrada('Conectando con el motor…', 'rt-vacio', ANCHO_PANEL - 24));
      return;
    }

    const visibles = this._emisorasFiltradas();
    const muestra = visibles.slice(0, this._limite);
    if (!visibles.length) {
      const texto = this._genero === 'favoritos' && !(ui.favoritos || []).length
        ? (t.favoritosVacio || 'Todavía no hay favoritos: toca el corazón de una emisora')
        : (t.vacioEmisoras || 'Ninguna emisora se llama así en este género.');
      this._rejilla.add_child(etiquetaCentrada(texto, 'rt-vacio', ANCHO_PANEL - 24));
      return;
    }

    for (let i = 0; i < muestra.length; i += 2) {
      const fila = this._filaTarjetas();
      this._anadirTarjeta(fila, this._tarjetaEmisora(muestra[i]));
      if (muestra[i + 1]) this._anadirTarjeta(fila, this._tarjetaEmisora(muestra[i + 1]));
      else fila.add_child(new St.Widget({ x_expand: true }));
      this._rejilla.add_child(fila);
    }

    if (visibles.length > muestra.length) {
      const mas = new St.Button({ style_class: 'rt-tarjeta rt-mas', x_expand: true, can_focus: true });
      mas.set_child(etiquetaCentrada(`⌄ ${visibles.length - muestra.length} ${t.emisoras || 'emisoras'}`, 'rt-mas-texto', ANCHO_PANEL - 48));
      mas.connect('clicked', () => {
        this._limite += LOTE;
        this._firma = '';
        this._render();
      });
      this._rejilla.add_child(mas);
    }
  }

  _tarjetaEmisora(emisora) {
    const ui = this._estado;
    const favoritos = new Set(ui.favoritos || []);
    const activa = emisora.indice === ui.estacion;

    const boton = new St.Button({
      style_class: 'rt-tarjeta rt-tarjeta-emisora',
      x_expand: true,
      y_expand: true,
      can_focus: true,
    });
    if (activa) boton.add_style_class_name('rt-activa');

    const caja = new St.BoxLayout({ vertical: true, x_expand: true, style_class: 'rt-tarjeta-texto' });
    const tag = etiqueta(String(emisora.etiqueta || '').toUpperCase(), 'rt-tag rt-tag-emisora', 194, 11);
    const titulo = etiqueta(emisora.nombre, 'rt-tarjeta-titulo', 194, 15);
    const descripcion = etiquetaDosLineas(emisora.descripcion || '', 'rt-tarjeta-descripcion', 172, 28);
    caja.add_child(tag);
    caja.add_child(titulo);
    caja.add_child(descripcion);
    boton.set_child(caja);
    boton.connect('clicked', () => this._accion('elegir', { indice: emisora.indice }));

    const extras = [];
    if (activa) {
      const punto = new St.Widget({ style_class: 'rt-punto-tarjeta rt-punto-magenta' });
      extras.push({ actor: punto, ancho: 6, alto: 6, derecha: 10, arriba: 10 });
    }

    const dentro = favoritos.has(emisora.indice);
    const corazon = new St.Button({
      style_class: 'rt-corazon',
      can_focus: true,
      child: crearCorazon(dentro),
    });
    corazon.set_accessible_name(dentro ? 'Quitar de favoritos' : 'Añadir a favoritos');
    corazon.connect('clicked', () => this._accion('favorito', { indice: emisora.indice }));
    extras.push({ actor: corazon, ancho: 24, alto: 24, derecha: 7, abajo: 6 });

    return contenedorTarjeta(boton, extras);
  }

  // =====================================================================
  // Ajustes
  // =====================================================================

  _renderAjustes() {
    const ui = this._estado;
    const t = this._textos();
    this._ajustes.destroy_all_children();
    if (!ui) {
      this._ajustes.add_child(etiquetaCentrada('Conectando con el motor…', 'rt-vacio', ANCHO_PANEL - 28));
      return;
    }

    // Idioma: el <select> de panel.html. St no trae desplegable nativo; se
    // muestra el valor y se abre una lista dentro de la propia tarjeta.
    const filaIdioma = new St.BoxLayout({
      style_class: 'rt-ajuste',
      x_expand: true,
      style: 'spacing: 12px;',
      y_align: Clutter.ActorAlign.CENTER,
    });
    const textoIdioma = new St.BoxLayout({ vertical: true, x_expand: true });
    textoIdioma.add_child(etiqueta(t.idioma || 'Idioma', 'rt-ajuste-titulo'));
    filaIdioma.add_child(textoIdioma);

    const actual = (ui.idiomas || []).find((i) => i.codigo === ui.idioma);
    const elegido = ui.ajustes?.idioma || 'auto';
    const etiquetaIdioma = elegido === 'auto'
      ? `${t.automatico || 'Automático'} (${actual ? actual.nombre : ui.idioma})`
      : (actual ? actual.nombre : ui.idioma);
    const filaSelect = new St.BoxLayout({ x_expand: true, style_class: 'rt-select-fila' });
    const textoSelect = etiqueta(etiquetaIdioma, 'rt-select-texto', 118);
    textoSelect.x_expand = true;
    const flechaSelect = etiqueta('⌄', 'rt-select-flecha', 12);
    flechaSelect.x_align = Clutter.ActorAlign.END;
    filaSelect.add_child(textoSelect);
    filaSelect.add_child(flechaSelect);
    const btnIdioma = new St.Button({
      style_class: 'rt-select',
      can_focus: true,
      child: filaSelect,
    });
    btnIdioma.set_width(150);
    btnIdioma.connect('clicked', () => this._abrirMenuIdiomas(btnIdioma));
    filaIdioma.add_child(btnIdioma);
    this._ajustes.add_child(filaIdioma);

    // La lista sigue a la emisora.
    this._ajustes.add_child(this._filaAjuste(
      t.seguirEmisora || 'La lista sigue a la emisora',
      t.seguirEmisoraDetalle || '',
      ui.ajustes?.seguirEmisora !== false,
      (valor) => this._accion('ajustes', { clave: 'seguirEmisora', valor }),
    ));

    // Reanudar al abrir.
    this._ajustes.add_child(this._filaAjuste(
      t.reanudar || 'Reanudar al abrir',
      t.reanudarDetalle || '',
      ui.ajustes?.reanudar !== false,
      (valor) => this._accion('ajustes', { clave: 'reanudar', valor }),
    ));

    // Acerca de.
    const acerca = new St.BoxLayout({ vertical: true, style_class: 'rt-acerca' });
    acerca.add_child(etiqueta(String(t.acercaDe || 'Acerca de').toUpperCase(), 'rt-acerca-titulo', ANCHO_PANEL - 28));
    const totalGeneros = (this._catalogo?.generos || ui.generos || []).length;
    const totalEmisoras = this._catalogo?.total || ui.total || 0;
    acerca.add_child(this._lineaAcerca(t.version || 'Versión', ui.version || '—'));
    acerca.add_child(this._lineaAcerca(t.catalogo || 'Catálogo', `${totalEmisoras} ${t.emisoras || 'emisoras'} · ${totalGeneros} ${t.generos || 'géneros'}`));
    acerca.add_child(this._lineaAcerca(t.fechaCatalogo || 'Fecha del catálogo', ui.fechaCatalogo || '—'));
    this._ajustes.add_child(acerca);
  }

  _abrirMenuIdiomas(btn) {
    if (this._overlayIdiomas) {
      this._cerrarMenuIdiomas();
      return;
    }
    const ui = this._estado;
    if (!ui) return;
    const t = this._textos();
    const actual = (ui.idiomas || []).find((i) => i.codigo === ui.idioma);
    const elegido = ui.ajustes?.idioma || 'auto';

    const overlay = new St.Widget({
      layout_manager: new Clutter.FixedLayout(),
      reactive: true,
      x_expand: true,
      y_expand: true,
    });
    overlay.set_size(ANCHO_PANEL, ALTO_PANEL);

    const tapa = new St.Widget({ reactive: true });
    tapa.set_size(ANCHO_PANEL, ALTO_PANEL);
    tapa.set_position(0, 0);
    tapa.connect('button-press-event', () => {
      this._cerrarMenuIdiomas();
      return Clutter.EVENT_STOP;
    });
    overlay.add_child(tapa);

    const caja = new St.BoxLayout({ vertical: true, style_class: 'rt-menu-idiomas' });
    const lista = new St.BoxLayout({ vertical: true, style_class: 'rt-opciones' });
    lista.set_width(142);
    const opciones = [{ codigo: 'auto', nombre: `${t.automatico || 'Automático'} (${actual ? actual.nombre : ui.idioma})` }]
      .concat((ui.idiomas || []).map((i) => ({ codigo: i.codigo, nombre: i.nombre })));
    for (const opcion of opciones) {
      const item = new St.Button({
        style_class: opcion.codigo === elegido ? 'rt-opcion rt-opcion-activa' : 'rt-opcion',
        x_expand: true,
        can_focus: true,
        child: etiqueta(opcion.nombre, 'rt-opcion-texto', 126),
      });
      item.connect('clicked', () => {
        this._cerrarMenuIdiomas();
        this._accion('idioma', { idioma: opcion.codigo });
      });
      lista.add_child(item);
    }
    const scroll = new St.ScrollView({
      style_class: 'rt-menu-idiomas-scroll',
      hscrollbar_policy: St.PolicyType.NEVER,
      vscrollbar_policy: St.PolicyType.AUTOMATIC,
      x_expand: true,
      y_expand: true,
    });
    scroll.set_child(lista);
    caja.add_child(scroll);
    overlay.add_child(caja);

    const [bx, by] = btn.get_transformed_position();
    const [bw, bh] = btn.get_transformed_size();
    const [px, py] = this._panel.get_transformed_position();
    let lx = Math.round(bx - px + bw - 150);
    let ly = Math.round(by - py + bh + 4);
    lx = Math.max(8, Math.min(ANCHO_PANEL - 150 - 8, lx));
    if (ly + 200 > ALTO_PANEL - 8) ly = Math.round(by - py - 200 - 4);
    caja.set_size(150, 200);
    caja.set_position(lx, Math.max(8, ly));

    this._overlayIdiomas = overlay;
    this._idiomasAbierto = true;
    this._panel.add_child(overlay);
    this._panel.set_child_above_sibling(overlay, null);
  }

  _cerrarMenuIdiomas() {
    if (this._overlayIdiomas) {
      this._overlayIdiomas.destroy();
      this._overlayIdiomas = null;
    }
    this._idiomasAbierto = false;
  }

  _filaAjuste(titulo, detalle, activo, alCambiar) {
    const fila = new St.BoxLayout({
      style_class: 'rt-ajuste',
      x_expand: true,
      style: 'spacing: 12px;',
      y_align: Clutter.ActorAlign.CENTER,
    });
    const texto = new St.BoxLayout({ vertical: true, x_expand: true });
    texto.add_child(etiqueta(titulo, 'rt-ajuste-titulo'));
    if (detalle) texto.add_child(etiquetaDosLineas(detalle, 'rt-ajuste-detalle', 330, 28));
    fila.add_child(texto);

    const caja = new St.Button({
      style_class: activo ? 'rt-check rt-check-on' : 'rt-check',
      can_focus: true,
      child: activo ? icono('object-select-symbolic', 'rt-check-icono') : null,
    });
    caja.set_size(16, 16);
    caja.x_align = Clutter.ActorAlign.CENTER;
    caja.y_align = Clutter.ActorAlign.CENTER;
    caja.y_expand = false;
    caja.connect('clicked', () => alCambiar(!activo));
    fila.add_child(caja);
    return fila;
  }

  _lineaAcerca(rotulo, valor) {
    const fila = new St.BoxLayout({ style_class: 'rt-acerca-linea', x_expand: true, style: 'spacing: 10px;' });
    const izquierda = etiqueta(rotulo, 'rt-acerca-rotulo');
    izquierda.x_expand = true;
    const derecha = etiqueta(valor, 'rt-acerca-valor');
    derecha.x_align = Clutter.ActorAlign.END;
    derecha.x_expand = false;
    fila.add_child(izquierda);
    fila.add_child(derecha);
    return fila;
  }

  // =====================================================================
  // Animacion del ecualizador
  // =====================================================================

  _animarEco(sonando) {
    if (!sonando) {
      if (this._ecoId) { GLib.source_remove(this._ecoId); this._ecoId = 0; }
      for (const barra of this._ecoBarras) barra.set_scale(1, 0.3);
      for (const barra of this._pillBarras) barra.set_scale(1, 0.3);
      return;
    }
    if (this._ecoId) return;
    const inicio = GLib.get_monotonic_time();
    const velocidades = [5.1, 6.7, 4.3, 7.3, 5.9];
    const fases = [0.0, 1.7, 3.1, 4.4, 5.8];
    const velocidadesPildora = [6.1, 4.7, 7.1];
    const fasesPildora = [0.3, 2.2, 4.1];
    // Un solo tick continuo. Antes se tocaban 8 actores 60 veces por segundo
    // (incluso las 5 barras del panel con el panel cerrado). En una VM sin GPU
    // eso dispara el compositor de GNOME y ahoga al motor de audio: se oyen
    // microcortes. Ahora el timer va a 30 fps y, con el panel cerrado, solo se
    // animan las 3 barras de la pildora y a ~10 fps; las del panel ni se tocan.
    let tic = 0;
    let panelCerrado = !this._pill.menu.isOpen;
    this._ecoId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 33, () => {
      if (!this._activo || !this._estado || this._estado.sonando !== true) {
        this._ecoId = 0;
        return GLib.SOURCE_REMOVE;
      }
      const abierto = this._pill.menu.isOpen;
      tic += 1;
      if (!abierto) {
        if (!panelCerrado) {
          panelCerrado = true;
          for (const barra of this._ecoBarras) barra.set_scale(1, 0.3);
        }
      } else {
        panelCerrado = false;
      }
      const t = (GLib.get_monotonic_time() - inicio) / 1000000;
      if (abierto) {
        for (let i = 0; i < this._ecoBarras.length; i++) {
          const alto = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * velocidades[i] + fases[i]));
          this._ecoBarras[i].set_scale(1, alto);
        }
      }
      for (let i = 0; i < this._pillBarras.length; i++) {
        const alto = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * velocidadesPildora[i] + fasesPildora[i]));
        this._pillBarras[i].set_scale(1, alto);
      }
      return GLib.SOURCE_CONTINUE;
    });
  }

  // =====================================================================
  // DBus de pruebas
  // =====================================================================

  _exportarDBus() {
    const self = this;
    const objeto = {
      OpenMenu() {
        self._pill.menu.open();
      },
      CloseMenu() {
        self._pill.menu.close();
      },
      ToggleMenu() {
        self._pill.menu.toggle();
      },
      GetState() {
        return JSON.stringify({
          ...(self._estado || {}),
          modo: self._modo,
          vistaGenero: self._genero,
          filtro: self._filtro,
          idiomasAbierto: self._idiomasAbierto,
        });
      },
      Escribir(texto) {
        self._buscar.set_text(String(texto || ''));
        self._filtro = String(texto || '');
        self._limite = LOTE;
        self._firma = '';
        self._render();
      },
      AbrirGenero(genero) {
        self._abrirGenero(String(genero || 'todas'));
      },
      AbrirAjustes() {
        if (self._modo !== 'ajustes') self._alternarAjustes();
      },
      Volver() {
        self._volver();
      },
      Alternar() {
        self._accion('alternar');
      },
    };
    // Gancho de captura SOLO para pruebas: el shell no deja que un proceso
    // normal use org.gnome.Shell.Screenshot, pero una extension si puede
    // instanciar Shell.Screenshot. Fuera de RADIO_TEST no se exporta.
    if (GLib.getenv('RADIO_TEST') === '1') {
      objeto.Capture = (archivo) => {
        try {
          const destino = Gio.File.new_for_path(archivo);
          const flujo = destino.replace(null, false, Gio.FileCreateFlags.REPLACE_DESTINATION, null);
          const camara = new Shell.Screenshot();
          camara.screenshot(true, flujo, (origen, resultado) => {
            try {
              origen.screenshot_finish(resultado);
            } catch (error) {
              logError(error, 'Radio Taskbar: captura');
            }
            try { flujo.close(null); } catch { }
          });
          return 'ok';
        } catch (error) {
          return `error: ${error}`;
        }
      };
    }
    this._dbus = Gio.DBusExportedObject.wrapJSObject(INTERFAZ_DBUS, objeto);
    this._dbus.export(Gio.DBus.session, '/org/gnome/Shell/Extensions/RadioTaskbar');
  }
}
