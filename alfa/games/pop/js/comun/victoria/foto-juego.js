// Fans of Pop · LA FOTO DE VICTORIA (tarea 961, ADR 454): al abrirse la victoria de un nivel de un mundo se pinta una imagen con el fondo y el
// marco de ese mundo, las estrellas, el nivel y el compañero equipado, y COMPARTIR la manda por el móvil. Se prepara antes del toque porque el
// navegador solo deja compartir justo después de tocar. Las medidas, en js/comun/victoria/foto-reglas.js.
// En la web va por navigator.share y en la app de Android por su plugin Compartir (core/js/sistema/compartir.js).
'use strict';
const ppFotoCarga = src => new Promise((ok, mal) => {
  const im = new Image();
  im.onload = () => ok(im);
  im.onerror = () => mal(new Error('no carga ' + src));
  im.src = src;
});
// la primera imagen de la lista que cargue
const ppFotoPrimera = ([nombre, ...resto]) => ppFotoCarga(ppDibujoRuta(nombre)).catch(e => (resto.length ? ppFotoPrimera(resto) : Promise.reject(e)));
// el compañero: su dibujo pintado o, si es de los dibujados por código, su SVG como imagen
function ppFotoCompanero(id) {
  if (ppTieneImg('sl-' + id) || !PP_COMP.NUEVOS[id]) return ppFotoCarga(ppDibujoRuta('sl-' + id));
  const svg = ppCompSvg(id).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="440" ');
  return ppFotoCarga('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
}
// un texto centrado en `y`, encogido si no cabe, con borde blanco si se pide
function ppFotoTexto(c, texto, y, tam, color, borde = 0) {
  const pon = t => { c.font = `700 ${t}px ${PP_FUENTE}`; };
  pon(tam); pon(PP_FOTO_REGLAS.encaja(c.measureText(texto).width, 270, tam));
  const x = PP_FOTO_REGLAS.MEDIDAS.ancho / 2;
  if (borde) { c.lineJoin = 'round'; c.lineWidth = borde; c.strokeStyle = '#fff'; c.strokeText(texto, x, y); }
  c.fillStyle = color; c.fillText(texto, x, y);
}
// el fondo del mundo, cubriendo la foto, y encima la tarjeta clara donde va todo
function ppFotoFondo(c, im, pixel) {
  const { ancho, alto } = PP_FOTO_REGLAS.MEDIDAS, k = Math.max(ancho / im.naturalWidth, alto / im.naturalHeight);
  const w = im.naturalWidth * k, h = im.naturalHeight * k;
  c.imageSmoothingEnabled = !pixel;   // los fondos del Mundo Píxel, sin suavizar, como en el juego
  c.drawImage(im, (ancho - w) / 2, (alto - h) / 2, w, h);
  c.imageSmoothingEnabled = true;
  c.fillStyle = 'rgba(255, 255, 255, 0.66)';
  c.beginPath(); c.roundRect(26, 26, ancho - 52, alto - 52, 30); c.fill();
}
function ppFotoEstrellas(c, im, n) {
  for (const e of PP_FOTO_REGLAS.estrellas(n)) {
    c.globalAlpha = e.on ? 1 : 0.28;
    c.drawImage(im, e.x, e.y, e.lado, e.lado * im.naturalHeight / im.naturalWidth);
  }
  c.globalAlpha = 1;
}
// el marco pintado del mundo, montado como el del panel de victoria (js/comun/victoria/victoria-marco.js)
function ppFotoMarco(c, im, nombre) {
  const { ancho, alto, escala } = PP_FOTO_REGLAS.MEDIDAS, marco = document.createElement('canvas');
  ppVicMarcoDibuja(marco, im, nombre, ancho, alto, escala);
  c.drawImage(marco, 0, 0, ancho, alto);
}
// la imagen entera del nivel `T`, como fichero PNG
async function ppFotoPinta(T) {
  const { ancho, alto, escala } = PP_FOTO_REGLAS.MEDIDAS, mundo = ppVicMundoFondo(T), marco = ppVicMarcoImg(T);
  const [fondo, estrella, compa, borde] = await Promise.all([ppFotoPrimera(PP_FOTO_REGLAS.fondos(mundo, T.d.dif)),
    ppFotoCarga(ppDibujoRuta('i-estrella')), ppFotoCompanero(ppVicCompanero(T)), ppFotoCarga(marco), document.fonts.ready]);
  const lienzo = document.createElement('canvas'); lienzo.width = ancho * escala; lienzo.height = alto * escala;
  const c = lienzo.getContext('2d'); c.scale(escala, escala); c.textAlign = 'center';
  const tinta = (PP_VIC_FONDO_MUNDO[mundo] || {}).tinta || '#7a2f52';
  ppFotoFondo(c, fondo, PP_YOSHI.esPixel(mundo));
  ppFotoEstrellas(c, estrella, T.estrellas);
  ppFotoTexto(c, T.titulo || 'Fans of Pop', 164, 20, tinta);
  ppFotoTexto(c, tr(PP_VIC_NOTA[PP_VICTORIA.nota(T.estrellas)]), 208, 46, '#ff4f9e', 8);
  const w = 120, h = Math.min(122, w * compa.naturalHeight / compa.naturalWidth);
  c.drawImage(compa, (ancho - h * compa.naturalWidth / compa.naturalHeight) / 2, 220, h * compa.naturalWidth / compa.naturalHeight, h);
  ppFotoTexto(c, 'Fans of Pop', 364, 23, '#b03a78', 5);
  ppFotoTexto(c, 'fansof.games', 384, 14, tinta, 4);
  ppFotoMarco(c, borde, ppVicMarcoNombre(marco));
  const png = await new Promise(ok => lienzo.toBlob(ok, 'image/png'));
  if (!png) throw new Error('el lienzo no da imagen');
  return new File([png], 'fans-of-pop.png', { type: 'image/png' });
}
// ¿este móvil sabe mandar una imagen? (la app, con su plugin; el navegador, con canShare)
const ppFotoSeManda = () => appPuedeCompartir() || !!navigator.canShare;
// se llama al pintar el botón COMPARTIR: deja la foto lista en T.foto (nada si no toca o el móvil no comparte ficheros)
function ppFotoPrepara(T) {
  if (T.fotoPedida || !ppFotoSeManda() || !ppVicMarcoImg(T)) return;
  T.fotoPedida = true;
  ppFotoPinta(T).then(f => { T.foto = f; }, e => console.warn('foto de victoria: no sale, se comparte el texto', e));
}
// comparte la foto con el texto; devuelve false si no hay foto que mandar. `siFalla`: qué hacer si el móvil la rechaza
function ppFotoComparte(T, texto, siFalla) {
  if (!T.foto) return false;
  if (appPuedeCompartir()) {
    appCompartir(texto, '', T.foto, T.foto.name).then(abierto => { if (!abierto) siFalla(); });
    return true;
  }
  if (!navigator.canShare || !navigator.canShare({ files: [T.foto] })) return false;
  navigator.share({ files: [T.foto], title: 'Fans of Pop', text: texto }).catch(e => {
    if (e && e.name === 'AbortError') return;   // la persona ha cerrado el menú de compartir
    console.warn('foto de victoria: el móvil no la deja compartir', e);
    siFalla();
  });
  return true;
}
