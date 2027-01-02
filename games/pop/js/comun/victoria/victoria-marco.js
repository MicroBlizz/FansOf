// Fans of Pop · EL MARCO DEL PANEL DE VICTORIA DE CADA MUNDO (tarea #168, Pepins, 19-11-2026: «este marquito blanco lo quiero
// personalizado por mundo, así es muy soso»). De momento va por código, como el boceto que vio (sin la costura de puntos, que le
// parecía muy fea): el borde, las casillas y las cajitas del color del mundo, un remate en el borde (hojitas, glaseado, olas…)
// y tres de las cositas que flotan en ese mundo en las esquinas. Encima va el marco que pintó Yoshi para
// ese mundo (img-liso/vm-<mundo>.png, Pepins los dio por buenos el 22-11-2026), montado en un lienzo con los lados en vaivén (tarea 475,
// js/comun/victoria/victoria-marco-montaje.js): si la imagen no carga, se queda el de código. El dibujo, en css/victoria-marco.css; el panel, en js/comun/victoria/pantalla-victoria.js.
'use strict';
const pvMarco = (c1, c2, remate, adornos) => Object.freeze({ c1, c2, remate, adornos: Object.freeze(adornos) });
// por el fondo del mundo (PP_MUNDOS[m].fondo); los adornos son flotantes de ese mundo (PP_FLOTA_MUNDO, js/comun/dibujo/sprites.js)
const PP_VIC_MARCOS = Object.freeze({
  'fondo-jardin': pvMarco('#7bd88f', '#3fae5d', 'hojas', ['f-mariposa', 'f-mariquita', 'f-girasol']),
  'fondo-pasteleria': pvMarco('#ff8fc0', '#e0559a', 'glaseado', ['f-cupcake', 'f-donut', 'f-macaron']),
  'fondo-heladeria': pvMarco('#8fe3d8', '#3fb5a6', 'glaseado', ['f-helado', 'f-polo', 'f-cucurucho']),
  'fondo-playa': pvMarco('#4fd1e8', '#1f9fbf', 'olas', ['f-cangrejo', 'f-estrellamar', 'f-sandia']),
  'fondo-feria': pvMarco('#ffd04d', '#d99a00', 'luces', ['f-algodon', 'f-globo', 'f-palomitas']),
  'fondo-nubes': pvMarco('#9fd4ff', '#4a9be0', 'nubes', ['f-nube', 'f-arcoiris', 'f-unicornio']),
  'fondo-bosque': pvMarco('#8ccf6a', '#4c8f2f', 'hojas', ['f-seta', 'f-zorrito', 'f-bellota']),
  'fondo-mar': pvMarco('#4fb8f0', '#1f74c8', 'olas', ['f-pezglobo', 'f-caballitomar', 'f-conchita']),
  'fondo-sakura': pvMarco('#ffb0cf', '#e06a9a', 'petalos', ['f-farolillo', 'f-sakura', 'f-dango']),
  'fondo-espacio': pvMarco('#6f7cf0', '#3a44b8', 'estrellas', ['f-planeta', 'f-cohetito', 'f-luna']),
  // región 2 «Valle Arcoíris» (tarea 575): los marcos de Yoshi que eligió Pepins (la semilla 7 en los diez); el de código queda por si no cargan
  'fondo-prado': pvMarco('#7bd88f', '#3fae5d', 'hojas', ['f-mariposa', 'f-mariquita', 'f-conejito']),
  'fondo-molinos': pvMarco('#e8d28a', '#c9a23c', 'luces', ['f-harina', 'f-espiga', 'f-ratoncito']),
  'fondo-lago': pvMarco('#6fc8f0', '#2f8fc8', 'olas', ['f-pato', 'f-ranita', 'f-nenufar']),
  'fondo-huerto': pvMarco('#b98a5a', '#7a4f2a', 'hojas', ['f-fresa', 'f-zanahoria', 'f-tomate']),
  'fondo-girasoles': pvMarco('#ffd04d', '#d99a00', 'petalos', ['f-girasol', 'f-pipa', 'f-pollito']),
  'fondo-colmena': pvMarco('#ffd966', '#e0a800', 'glaseado', ['f-abeja', 'f-tarromiel', 'f-gotamiel']),
  'fondo-puente': pvMarco('#d8c8a0', '#a08a5a', 'hojas', ['f-barquito', 'f-koi', 'f-piedrita']),
  'fondo-mirador': pvMarco('#f5e6b8', '#c9a86a', 'nubes', ['f-globo', 'f-nube', 'f-cometa']),
  'fondo-lavanda': pvMarco('#c9a8f0', '#8f6ad0', 'petalos', ['f-lavanda', 'f-vela', 'f-luna']),
  'fondo-cascada': pvMarco('#8fe3f0', '#3fb5d0', 'olas', ['f-arcoiris', 'f-gota', 'f-cristal']),
  // región 3 «Mundo Píxel» (tarea 615): marcos en píxeles de Yoshi que Pepins eligió el 08-12-2026; el de código queda por si no cargan
  'fondo-cueva': pvMarco('#8fd8f5', '#3a8fc8', 'estrellas', ['f-gema', 'f-murcielago', 'f-vagoneta']),
  'fondo-selva': pvMarco('#7be07a', '#2f9e3a', 'hojas', ['f-tucan', 'f-monito', 'f-platano']),
  'fondo-desierto': pvMarco('#f5df8a', '#c9a23c', 'luces', ['f-cactus', 'f-camellito', 'f-palmerita']),
  'fondo-volcan': pvMarco('#b6ec7c', '#5fa83a', 'luces', ['f-dino', 'f-huevodino', 'f-llamita']),
  'fondo-aurora': pvMarco('#bfe4ff', '#5a9fe0', 'nubes', ['f-muneco', 'f-foca', 'f-trineo']),
  'fondo-tesoro': pvMarco('#a8e86a', '#4f9a2a', 'olas', ['f-loro', 'f-ancla', 'f-monedita']),
  'fondo-juguetes': pvMarco('#9fe07a', '#e07aa0', 'luces', ['f-ositojuguete', 'f-peonza', 'f-robotin']),
  'fondo-biblioteca': pvMarco('#8fe09a', '#3fa85a', 'estrellas', ['f-buho', 'f-libro', 'f-pocion']),
  'fondo-arcade': pvMarco('#4fd1e8', '#1f9fbf', 'luces', ['f-mando', 'f-joystick', 'f-ficha']),
  'fondo-castillo': pvMarco('#8fdc6a', '#4c9f2f', 'estrellas', ['f-dragoncito', 'f-escudo', 'f-llave']),
  // región 4 «Espacio Profundo» (tarea 746): los marcos de Yoshi que eligió Pepins; el de código queda por si no cargan
  'fondo-nebulosa': pvMarco('#ffc4e1', '#e87fb4', 'nubes', ['f-nebulosa-nube', 'f-nebulosa-estrellita', 'f-nebulosa-planetita']),
  'fondo-anillos': pvMarco('#f7e08a', '#c9a23c', 'estrellas', ['f-anillos-planeta', 'f-anillos-estrella', 'f-anillos-luna']),
  'fondo-meteoritos': pvMarco('#ffd08a', '#d98a2f', 'estrellas', ['f-meteoritos-fugaz', 'f-meteoritos-chispa', 'f-meteoritos-roca']),
  'fondo-estacion': pvMarco('#bfd8f5', '#5f8fc8', 'luces', ['f-estacion-astronauta', 'f-estacion-capsula', 'f-estacion-panel']),
  'fondo-cometa': pvMarco('#bfe4ff', '#5a9fe0', 'nubes', ['f-cometa-cometa', 'f-cometa-copo', 'f-cometa-cristal']),
  'fondo-asteroides': pvMarco('#ffb0cf', '#e06a9a', 'luces', ['f-asteroides-asteroide', 'f-asteroides-cohete', 'f-asteroides-roquita']),
  'fondo-agujero': pvMarco('#7fe8d0', '#2fa890', 'estrellas', ['f-agujero-gemelas', 'f-agujero-remolino', 'f-agujero-portal']),
  'fondo-galaxia': pvMarco('#ff9fc8', '#e0608f', 'estrellas', ['f-galaxia-espiral', 'f-galaxia-estrella', 'f-galaxia-planeta']),
  'fondo-jardin-estrellas': pvMarco('#fff29a', '#d9b61f', 'estrellas', ['f-jardin-estrellas-brote', 'f-jardin-estrellas-florestrella', 'f-jardin-estrellas-luciernaga']),
  'fondo-portal': pvMarco('#ffe08a', '#c9962c', 'estrellas', ['f-portal-estrella', 'f-portal-luna', 'f-portal-portal']),
  // el Mundo de Nieve (evento de Navidad, tarea 1018): el borde flocado rojo con nieve (preparar_marco_navidad.py)
  'fondo-nieve': pvMarco('#e8434f', '#b52f3a', 'nubes', ['f-ev-baston', 'f-ev-regalito', 'f-ev-campana']),
  // región 5 «Pueblo de las Estaciones» (tarea 950)
  'fondo-nevada': pvMarco('#cfe8ff', '#6aa8dd', 'nubes', ['f-nevada-copo', 'f-nevada-pino', 'f-nevada-muneco']),
  'fondo-chocolate': pvMarco('#e8c39a', '#a56a3a', 'luces', ['f-chocolate-taza', 'f-chocolate-galleta', 'f-chocolate-malvavisco']),
  'fondo-relojes': pvMarco('#ffd98a', '#c8902f', 'estrellas', ['f-relojes-engranaje', 'f-relojes-reloj', 'f-relojes-pajaro']),
  'fondo-carrusel': pvMarco('#ffc4e1', '#e87fb4', 'luces', ['f-carrusel-caballo', 'f-carrusel-cinta', 'f-carrusel-estrella']),
  'fondo-te': pvMarco('#c8efb8', '#6aa85a', 'nubes', ['f-te-tetera', 'f-te-taza', 'f-te-hoja']),
  'fondo-granja': pvMarco('#ffb8a0', '#d9603f', 'estrellas', ['f-granja-gallina', 'f-granja-espiga', 'f-granja-granero']),
  'fondo-otono': pvMarco('#ffd08a', '#d98a2f', 'estrellas', ['f-otono-hoja', 'f-otono-bellota', 'f-otono-calabaza']),
  'fondo-luna': pvMarco('#c8d0ff', '#5f70c8', 'estrellas', ['f-luna-luna', 'f-luna-farol', 'f-luna-taza']),
  'fondo-cometas': pvMarco('#bfe4ff', '#5a9fe0', 'nubes', ['f-cometas-cometa', 'f-cometas-gaviota', 'f-cometas-concha']),
  'fondo-arbol': pvMarco('#b8e89a', '#5f9f3f', 'luces', ['f-arbol-hoja', 'f-arbol-nido', 'f-arbol-linterna']),
  // región 6 «Mundo Fans Of» (tarea 744)
  'fondo-colados': pvMarco('#ffd8a8', '#e8708a', 'luces', ['f-colados-linterna', 'f-colados-carta', 'f-colados-galleta']),
  'fondo-archivo': pvMarco('#ffc4e1', '#c0608a', 'estrellas', ['f-archivo-sello', 'f-archivo-clip', 'f-archivo-hoja']),
  'fondo-chatarra': pvMarco('#ffc490', '#c0602a', 'estrellas', ['f-chatarra-nave', 'f-chatarra-tuerca', 'f-chatarra-cohete']),
  'fondo-altar': pvMarco('#c8ec9a', '#5f8f3f', 'luces', ['f-altar-antorcha', 'f-altar-runa', 'f-altar-escudo']),
  'fondo-circuito': pvMarco('#ffd0a8', '#e0506a', 'luces', ['f-circuito-trofeo', 'f-circuito-bandera', 'f-circuito-kart']),
  'fondo-horda': pvMarco('#c8ec9a', '#e07aa0', 'estrellas', ['f-horda-carta', 'f-horda-conejo', 'f-horda-cafe']),
  'fondo-cielo': pvMarco('#bfe8f8', '#2aa0c0', 'nubes', ['f-cielo-avion', 'f-cielo-isla', 'f-cielo-nube']),
  'fondo-serpiente': pvMarco('#c8eea0', '#d8405a', 'hojas', ['f-serpiente-manzana', 'f-serpiente-cola', 'f-serpiente-dorada']),
  'fondo-laberinto': pvMarco('#c8ec9a', '#c0508a', 'hojas', ['f-laberinto-torre', 'f-laberinto-canon', 'f-laberinto-robot']),
  'fondo-jefazo': pvMarco('#ffd64a', '#d8405a', 'estrellas', ['f-jefazo-corona', 'f-jefazo-carta', 'f-jefazo-bandera']),
});
// el fondo del mundo del nivel `T` (PP_MUNDOS[m].fondo; null si no es un nivel de un mundo): con él se elige el fondo de la victoria.
// Un nivel del Mundo de Nieve lleva el de la nieve (tarea 1018, de momento en pruebas), no el de la Heladería que le presta las burbujas
function ppVicMundoFondo(T) {
  if (T && T.d && T.d.evento) return 'fondo-nieve';
  const M = T && T.d && PP_MUNDOS[T.d.mundo];
  return M ? M.fondo : null;
}
// el marco del nivel `T` (null si no es un nivel de un mundo: entonces el panel lleva el borde blanco de siempre)
function ppVicMarcoDe(T) {
  return PP_VIC_MARCOS[ppVicMundoFondo(T)] || null;
}
// la imagen del marco pintado del nivel `T` (null si no es de un mundo): el del Jardín es img-liso/vm-jardin.png
function ppVicMarcoImg(T) {
  const f = ppVicMundoFondo(T);
  return PP_VIC_MARCOS[f] ? ppDibujoRuta(f.replace(/^fondo-/, 'vm-')) : null;
}
// el nombre del marco ('sakura' de img-liso/vm-sakura.png): con él se eligen sus cortes (js/comun/victoria/victoria-marco-montaje.js)
const ppVicMarcoNombre = src => (/vm-([a-z]+)\.png(\?|$)/.exec(src) || [])[1] || '';
const PP_VIC_MARCO_FUERA = 20;   // lo que el marco sobresale del panel por cada lado (px; el mismo que en css/victoria-marco.css)
// un tramo de un lado, del derecho o en espejo. `o` dice el lado: dónde está su trozo en la imagen y dónde cae en el lienzo
function ppVicMarcoTrozo(ctx, im, o, x, d, largo) {
  const giro = x.espejo ? -1 : 1, ini = x.espejo ? d + largo : d;
  ctx.save();
  if (o.horizontal) {
    ctx.translate(ini, o.fijoD); ctx.scale(giro, 1);
    ctx.drawImage(im, o.s + x.de, o.fijoS, x.a - x.de, o.gS, 0, 0, largo, o.gD);
  } else {
    ctx.translate(o.fijoD, ini); ctx.scale(1, giro);
    ctx.drawImage(im, o.fijoS, o.s + x.de, o.gS, x.a - x.de, 0, 0, o.gD, largo);
  }
  ctx.restore();
}
// un lado entero, tramo a tramo, de `o.d0` a `o.d0 + o.largo`. Cada unión cae en un píxel entero para que no quede una rayita
function ppVicMarcoLado(ctx, im, lado, o) {
  const total = lado.tramos.reduce((s, x) => s + (x.a - x.de), 0);
  if (!(total > 0) || !(o.largo > 0)) return;
  const f = o.largo / total;
  let pos = 0;
  for (const x of lado.tramos) {
    const d1 = Math.round(o.d0 + pos * f);
    pos += x.a - x.de;
    const d2 = Math.round(o.d0 + pos * f);
    if (d2 > d1) ppVicMarcoTrozo(ctx, im, o, x, d1, d2 - d1);
  }
}
// el marco entero en el lienzo, para una caja de `ancho`×`alto` px de pantalla: las 4 esquinas tal cual y los 4 lados en vaivén
// (PP_VIC_MONTAJE, js/comun/victoria/victoria-marco-montaje.js); el centro no se pinta
function ppVicMarcoDibuja(lienzo, im, nombre, ancho, alto, dpr) {
  const W = Math.round(ancho * dpr), H = Math.round(alto * dpr), iw = im.naturalWidth, ih = im.naturalHeight;
  const p = PP_VIC_MONTAJE.plan(nombre, iw, ih, ancho, alto), c = p.corte, e = p.escala * dpr;
  const l = Math.round(c.l * e), r = Math.round(c.r * e), t = Math.round(c.t * e), b = Math.round(c.b * e);
  lienzo.width = W; lienzo.height = H;
  const ctx = lienzo.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(im, 0, 0, c.l, c.t, 0, 0, l, t);
  ctx.drawImage(im, iw - c.r, 0, c.r, c.t, W - r, 0, r, t);
  ctx.drawImage(im, 0, ih - c.b, c.l, c.b, 0, H - b, l, b);
  ctx.drawImage(im, iw - c.r, ih - c.b, c.r, c.b, W - r, H - b, r, b);
  const horizontal = { horizontal: true, s: c.l, d0: l, largo: W - l - r }, vertical = { horizontal: false, s: c.t, d0: t, largo: H - t - b };
  ppVicMarcoLado(ctx, im, p.horizontal, { ...horizontal, fijoS: 0, gS: c.t, fijoD: 0, gD: t });
  ppVicMarcoLado(ctx, im, p.horizontal, { ...horizontal, fijoS: ih - c.b, gS: c.b, fijoD: H - b, gD: b });
  ppVicMarcoLado(ctx, im, p.vertical, { ...vertical, fijoS: 0, gS: c.l, fijoD: 0, gD: l });
  ppVicMarcoLado(ctx, im, p.vertical, { ...vertical, fijoS: iw - c.r, gS: c.r, fijoD: W - r, gD: r });
}
// el lienzo a la medida del panel de ahora mismo (el panel cambia de alto cuando llegan los botones o la ventana se aprieta)
function ppVicMarcoAjusta(panel, lienzo, im) {
  const ancho = panel.clientWidth + 2 * PP_VIC_MARCO_FUERA, alto = panel.clientHeight + 2 * PP_VIC_MARCO_FUERA;
  if (lienzo.dataset.medida === ancho + 'x' + alto) return;
  lienzo.dataset.medida = ancho + 'x' + alto;
  ppVicMarcoDibuja(lienzo, im, lienzo.dataset.marco, ancho, alto, window.devicePixelRatio || 1);
}
// vuelve a montar el marco cada vez que el panel cambia de tamaño, y deja de mirar cuando la ventana se cierra
function ppVicMarcoSigue(panel, lienzo, im) {
  if (typeof ResizeObserver !== 'function') return;
  const ojo = new ResizeObserver(() => { if (panel.isConnected) ppVicMarcoAjusta(panel, lienzo, im); else ojo.disconnect(); });
  ojo.observe(panel);
}
// el marco pintado sobre el panel, cuando la imagen ya ha cargado (si falla, se queda el de código, que ya está puesto)
function ppVicMarcoPinta(panel, T) {
  const src = ppVicMarcoImg(T);
  if (!src) return;
  const im = new Image();
  im.onload = () => {
    if (!panel.isConnected) return;
    const lienzo = document.createElement('canvas');
    lienzo.className = 'pp-vic-marco-img'; lienzo.dataset.marco = ppVicMarcoNombre(src);
    panel.appendChild(lienzo); panel.classList.add('pp-vic-pintado');
    ppVicMarcoAjusta(panel, lienzo, im); ppVicMarcoSigue(panel, lienzo, im);
    ppVicEncaja(panel.parentElement);   // el panel deja sitio a la banda: que la ventana siga cabiendo (js/comun/victoria/victoria-panel.js)
  };
  im.src = src;
}
// lo que se le pone al panel: la clase, los colores y los tres adornos (y, con el flag, el marco pintado encima)
function ppVicMarcoPon(panel, T) {
  const k = ppVicMarcoDe(T);
  if (!panel || !k) return;
  ppVicMarcoPinta(panel, T);
  panel.classList.add('pp-vic-marco', 'pp-vic-remate-' + k.remate);
  panel.style.setProperty('--marco1', k.c1); panel.style.setProperty('--marco2', k.c2);
  k.adornos.forEach((f, i) => {
    if (!PP_IMG[f]) return;   // sin el dibujo cargado, sin adorno (mejor nada que una bolita)
    const s = document.createElement('span');
    s.className = 'pp-vic-adorno pp-vic-adorno-' + i; s.innerHTML = ppIcono(f, 60);
    panel.appendChild(s);
  });
}
