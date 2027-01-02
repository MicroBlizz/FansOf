// Fans Of · paquete games/pop/paquetes/juego-9.js (construir, ADR 276): 38 archivos; la tabla de líneas va en games/pop/paquetes/juego-9.js.lineas.json
// Fans of Pop · EL VÍDEO DE LA MEJOR JUGADA (tarea 962, ADR 464), la pantalla: el botón de la victoria, la capa de «grabando» y la ventana
// con el vídeo para compartirlo o guardarlo. Compartir pide un toque propio: el navegador no deja abrir su menú después de grabar.
'use strict';
function ppVideoCapa(clase) {
  const capa = document.createElement('div'); capa.className = 'pp-video ' + clase;
  PP_UI.appendChild(capa);
  return capa;
}
// se quita la ventana de victoria, se graba la jugada y se vuelve con el vídeo (se guarda en T.video para no grabarlo dos veces)
async function ppVideoGraba(T) {
  const modal = $pp('#pp-modal'), capa = ppVideoCapa('pp-video-graba');
  let corta; const cancela = new Promise(ok => { corta = ok; });
  let cancelado = false;
  const fuera = () => { cancelado = true; corta(); };
  const escondido = () => { if (document.hidden) fuera(); };   // con la app de fondo el lienzo no se mueve
  capa.innerHTML = `<p>${tr('Grabando tu jugada…')}</p>`;
  capa.appendChild(ppBoton(tr('CANCELAR'), 'pp-btn2 pp-sec', fuera));
  document.addEventListener('visibilitychange', escondido);
  modal.hidden = true;
  try {
    const fichero = await PP_VIDEO_GRABA.graba(() => PP_VIDEO.repite(T, T.mejorJugada, cancela));
    if (!cancelado) T.video = fichero;
  } catch (e) {
    if (!cancelado) throw e;   // al cancelar muy pronto la grabación sale vacía: no es un fallo del móvil
  } finally {
    document.removeEventListener('visibilitychange', escondido);
    capa.remove(); modal.hidden = false;
  }
}
// atrás con una capa del vídeo puesta: su último botón (CANCELAR o CERRAR). Devuelve si la había
function ppVideoAtras() {
  const b = PP_UI.querySelector('.pp-video button:last-of-type');
  if (b) b.click();
  return !!b;
}
function ppVideoComparte(T, b) {
  const texto = ppVictoriaTextoCompartir(T) + ' ' + PP_VIC_WEB;
  navigator.share({ files: [T.video], title: 'Fans of Pop', text: texto }).catch(e => {
    if (e && e.name === 'AbortError') return;   // la persona ha cerrado el menú
    console.warn('vídeo de la jugada: el móvil no lo deja compartir', e);
    b.textContent = tr('No se puede: usa GUARDAR');
  });
}
function ppVideoGuarda(T) {
  const a = document.createElement('a'), url = URL.createObjectURL(T.video);
  a.href = url; a.download = T.video.name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function ppVideoEnsena(T) {
  const capa = ppVideoCapa('pp-video-listo'), url = URL.createObjectURL(T.video);
  const cierra = () => { URL.revokeObjectURL(url); capa.remove(); };
  capa.innerHTML = '<video autoplay loop muted playsinline></video>';
  capa.firstChild.src = url;
  if (navigator.canShare && navigator.canShare({ files: [T.video] })) {
    const comp = ppBoton(tr('COMPARTIR'), 'pp-btn2 pp-pago', () => ppVideoComparte(T, comp));
    capa.appendChild(comp);
  }
  capa.append(ppBoton(tr('GUARDAR'), 'pp-btn2 pp-sec', () => ppVideoGuarda(T)), ppBoton(tr('CERRAR'), 'pp-btn2 pp-sec', cierra));
}
async function ppVideoPide(T, b) {
  if (b.disabled) return;
  b.disabled = true;
  try {
    if (!T.video) await ppVideoGraba(T);
    if (T.video) ppVideoEnsena(T);
  } catch (e) {
    console.warn('vídeo de la jugada: no sale', e);
    b.textContent = tr('Este móvil no puede grabarlo');
    return;
  }
  b.disabled = false;
}
// el botón, encima de la fila de COMPARTIR y TIENDA; solo si ha habido una jugada grande y el móvil sabe grabar
function ppVideoBoton(t, T) {
  if (!PP_VIDEO.hay(T) || !PP_VIDEO_GRABA.puede()) return;
  const b = ppBoton(tr('VÍDEO DE TU MEJOR JUGADA'), 'pp-btn2 pp-cobrar pp-video-boton', () => ppVideoPide(T, b));
  t.appendChild(b);
}

;
// Fans of Pop · PANTALLA DE VICTORIA, 2.ª vuelta (tarea #157, boceto aprobado por Pepins el 19-11-2026): la barra de arriba propia
// y nítida (corazones, monedas y perlas, por encima del velo), el fondo al azar entre los colores de la nota, el compañero del
// equipo celebrando (o triste al perder), el desglose de las monedas, la racha y la hucha en el panel, y las monedas que vuelan
// del panel a la barra mientras el número sube contando. La ventana, en js/comun/victoria/pantalla-victoria.js; las reglas, en js/comun/victoria/victoria.js.
'use strict';
const PP_VIC_VUELO = Object.freeze({ monedas: 8, dura: 650, cada: 70, espera: 1500 });   // cuántas monedas vuelan y cuándo (ms)
/* ---------- el fondo ---------- */
// el velo toma los colores de un fondo de la nota, al azar (PP_VICTORIA.fondo); sin toques, tonos fríos
// `mundo`: el fondo del mundo del nivel (PP_MUNDOS[m].fondo), para el que tiene uno propio (el Espacio, tarea 467)
function ppVicFondo(estrellas, mundo) { return ppVicFondoPon(PP_VICTORIA.fondo(estrellas, Math.random(), mundo)); }   // los fondos claros de mundo se hicieron para los marcos pintados (js/comun/victoria/victoria-marco.js)
function ppVicFondoPon(f) {
  const m = $pp('#pp-modal');
  if (!f) return f;
  const forma = f.lineal ? 'linear-gradient(180deg' : 'radial-gradient(circle at 50% 28%';
  m.style.setProperty('--vic-fondo', `${forma}, ${f.c1}, ${f.c2} 85%)`); m.style.setProperty('--vic-panel', f.panel);
  if (f.tinta) m.style.setProperty('--vic-tinta', f.tinta); else m.style.removeProperty('--vic-tinta');   // sobre un panel claro, el texto en el color oscuro del mundo (css/victoria.css, tarea 475)
  return f;
}
/* ---------- la barra de arriba ---------- */
// `monedas`: lo que se ve al abrir (sin lo ganado: lo suben las monedas al llegar volando). La barra es la misma pastilla que en el camino
// y el nivel (tarea #373, js/comun/pantallas/barra-recursos.js); los corazones, como los eligió Pepins en el reporte 53 (tarea #344)
const ppVicBarraHtml = monedas => ppBarraRecursosHtml(monedas);
// la barra va en la ventana (#pp-modal), fuera de la tarjeta, para que no se mueva con ella; se cambia en cada victoria
function ppVicBarra(monedas) {
  const m = $pp('#pp-modal');
  m.querySelectorAll('.pp-vic-arriba').forEach(b => b.remove());
  m.insertAdjacentHTML('afterbegin', ppVicBarraHtml(monedas));
}
/* ---------- el compañero ---------- */
// el primero del equipo de ese modo; si no hay, Lola
function ppVicCompanero(T) {
  const eq = typeof ppEquipoDe === 'function' && T && T.d ? ppEquipoDe(ppModoDeNivel(T.d)) : [];
  return (eq && eq[0]) || 'lola';
}
function ppVicSlimeHtml(T, feliz) {
  const id = ppVicCompanero(T), dibujo = typeof ppViaDibujoHtml === 'function' ? ppViaDibujoHtml(id, 96) : ppIcono('sl-' + id, 96);
  return `<div class="pp-vic-slime ${feliz ? 'pp-feliz' : 'pp-triste'}">${dibujo}${feliz ? '<i></i><i></i><i></i>' : '<b></b>'}</div>`;
}
/* ---------- el desglose, la racha y la hucha ---------- */
function ppVicDesglose(p) {
  if (!p || !p.monedas) return '';
  const base = p.monedas - (p.sobran || 0) - (p.dorado || 0);
  const partes = base ? [tr('Nivel +{n}', { n: base })] : [];   // repetir un nivel sin mejorar no da nada del nivel
  if (p.dorado) partes.push(tr('Nivel dorado +{n}', { n: p.dorado }));
  if (p.sobran) partes.push(tr('Toques extra +{n}', { n: p.sobran }));
  return `<span class="pp-vic-desglose">${partes.join(' · ')}</span>`;
}
function ppVicRacha(a) {
  const max = PP_CFG.racha.max, n = ppRachaToques();
  if (!n && !a.racha) return '';
  let pips = '';
  for (let k = 0; k < max; k++) pips += `<i class="${k < n ? 'pp-on' : ''}${a.nuevo && k === n - 1 && n > a.racha ? ' pp-vic-nueva' : ''}"></i>`;
  const txt = !n ? '' : n === 1 ? tr('+1 toque al empezar') : tr('+{n} toques al empezar', { n });
  return `<div class="pp-vic-extra">${ppIcono('i-racha', 50, '#ff9a4a')}<div><b>${tr('Victorias seguidas')}</b><span class="pp-vic-pips">${pips}</span><small>${txt}</small></div></div>`;
}
function ppVicHucha(a) {
  if (typeof ppPrimerosVe === 'function' && !ppPrimerosVe('hucha')) return '';
  const H = PP_CFG.hucha, n = SAVE.hucha || 0, mas = n - (a.hucha || 0), pct = Math.round(Math.min(1, n / H.max) * 100);
  return `<div class="pp-vic-extra">${ppIcono('i-hucha', 50, '#ffd1ec')}<div><b>${tr('Hucha')}${mas > 0 ? ` <em>+${mas}</em>` : ''}</b>`
    + `<span class="pp-vic-mini"><span style="width:${pct}%"></span></span><small>${tr('{a} / {b} perlas', { a: n, b: H.max })}</small></div></div>`;
}
// la fila de racha y hucha (solo en un nivel del camino, no en duelos sueltos)
function ppVicExtras(T) {
  const a = T && T.antes; if (!a) return '';
  const h = ppVicRacha(a) + ppVicHucha(a);
  return h ? `<div class="pp-vic-extras">${h}</div>` : '';
}
// en «¡Casi!»: si al perder el corazón se ha ido la racha, se dice
function ppVicRachaPerdida(T) {
  const antes = T && T.rachaAntes;
  const ahora = SAVE.racha || 0;
  if (!antes || ahora >= antes) return '';   // sin racha, o a salvo (Racha a salvo): nada que decir
  // la racha baja un escalón (tarea #186): si aún queda, se dice cuánto; si era de 1, se ha ido
  const [titulo, pie] = ahora > 0
    ? [tr('Bajan tus victorias seguidas'), ppTextoRacha(ahora)]
    : [tr('Se acabaron las victorias seguidas'), tr('Gana sin perder corazones para recuperarlas')];
  return `<div class="pp-vic-aviso">${ppIcono('i-racha', 50, '#ff9a4a')}<div><b>${titulo}</b><small>${pie}</small></div></div>`;
}
const ppTextoRacha = n => (n === 1 ? tr('Ahora empiezas los niveles con +1 toque') : tr('Ahora empiezas los niveles con +{n} toques', { n }));
// en la ventana de «¡Sin toques!» (js/comun/tienda/tienda.js): una línea con lo que te da la racha, sin avisar de lo que se pierde (tarea #186)
// sin «Ahora»: aquí no ha cambiado nada, solo se recuerda lo que da la racha (Pepins, 20-11-2026)
function ppVicAvisoRacha() {
  const n = SAVE.racha || 0;
  return `<p class="pp-sub">${n === 1 ? tr('Victorias seguidas: +1 toque por nivel') : tr('Victorias seguidas: +{n} toques por nivel', { n })}</p>`;
}
/* ---------- las monedas que vuelan a la barra ---------- */
// una moneda (u otro dibujo `ico`, p. ej. el regalo de un estreno) que vuela de `a` a `b` (rectángulos de pantalla) en curva; al llegar, `llega()`
function ppVicMoneda(a, b, retraso, llega, ico = 'i-moneda') {
  const img = document.createElement('img');
  img.src = ppDibujoRuta(ico); img.alt = '';
  ppVicVuelaNodo(img, a, b, retraso, llega);
}
// lo mismo con cualquier icono (`nodo`, que se copia si está en la página): también lo usa RECOGER TODO del pase (js/comun/pase/pase.js)
function ppVicVuelaNodo(nodo, a, b, retraso, llega) {
  const img = nodo.isConnected ? nodo.cloneNode(true) : nodo, lado = a.width;
  img.classList.add('pp-vic-vuela');
  Object.assign(img.style, { left: a.left + 'px', top: a.top + 'px', width: lado + 'px', height: lado + 'px', margin: '0' });   // sin pisar su color (bolita)
  document.body.appendChild(img);
  const dx = b.left + b.width / 2 - (a.left + lado / 2), dy = b.top + b.height / 2 - (a.top + lado / 2);
  const anim = img.animate([{ transform: 'translate(0, 0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.25 - 60}px, ${dy * 0.5}px) scale(1.15)`, opacity: 1, offset: 0.45 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.75)`, opacity: 0.9 }], { duration: PP_VIC_VUELO.dura, delay: retraso, easing: 'ease-in', fill: 'both' });
  anim.onfinish = () => { img.remove(); llega(); };
}
// todas las monedas de `ganado`; el número de la barra cuenta de `desde` a `desde + ganado` mientras llegan
function ppVicVuela(t, desde, ganado, espera = PP_VIC_VUELO.espera) {
  const ori = t.querySelector('.pp-vic-premio .pp-ico'), barra = $pp('#pp-modal .pp-vic-caja-mon'), num = $pp('#pp-modal .pp-vic-mon');
  if (!ori || !barra || !num || !ganado) return;
  setTimeout(() => {
    if (!ori.isConnected) return;
    const a = ori.getBoundingClientRect(), b = barra.querySelector('.pp-ico').getBoundingClientRect(), n = Math.min(PP_VIC_VUELO.monedas, ganado);
    let llegadas = 0;
    const llega = () => {
      if (llegadas++ === 0) ppVicCuenta(num, desde, desde + ganado, (n * PP_VIC_VUELO.cada + 200) / 1000, 0);
      barra.classList.remove('pp-brilla'); void barra.offsetWidth; barra.classList.add('pp-brilla');
      play('ppPop', llegadas);
    };
    for (let k = 0; k < n; k++) ppVicMoneda(a, b, k * PP_VIC_VUELO.cada, llega);
  }, espera);
}
/* ---------- que quepa sin desplazar ---------- */
// En una pantalla baja la ventana no cabía y salía la barra gris de desplazamiento (Pepins, 19-11-2026, alfa b1314: «es horrible»;
// eligió que quepa siempre). Primero se aprieta (.pp-vic-justa: menos huecos, estrellas y letras algo menores) y, si aún no
// cabe, se encoge entera con zoom (--vic-zoom). Va un fotograma después, cuando ya están los botones que pone cada ventana.
const PP_VIC_ZOOM_MIN = 0.6;   // lo más que se encoge la ventana de victoria para caber de alto
function ppVicEncaja(t) {
  requestAnimationFrame(() => {
    if (!t.isConnected || !t.classList.contains('pp-gana')) return;
    ppVicMide(t);
    ppVicRed(t);
  });
}
// mide con el alto de la ventana y decide: caben, se aprieta, se encoge o se desplaza (la parte vieja de ppVicEncaja)
function ppVicMide(t) {
  const m = t.parentElement, cs = getComputedStyle(m);
  const libre = m.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  t.style.setProperty('--vic-zoom', '1'); t.classList.remove('pp-vic-rueda');
  if (t.scrollHeight <= libre) return;
  t.classList.add('pp-vic-justa');
  if (t.scrollHeight <= libre) return;
  const zoom = libre / t.scrollHeight;
  t.style.setProperty('--vic-zoom', String(Math.max(PP_VIC_ZOOM_MIN, zoom)));
  t.classList.toggle('pp-vic-rueda', zoom < PP_VIC_ZOOM_MIN);   // ni encogida cabe: que se desplace (css/victoria.css)
}
/* ---------- red de seguridad: SIGUIENTE siempre a la vista (tarea 830) ---------- */
// En un iPad con Safari la victoria del nivel 3 no se podía pasar: el botón SIGUIENTE quedaba fuera de la pantalla. El encogido de arriba mide
// con zoom, que cada navegador cuenta a su manera, y puede dar por bueno lo que no cabe. Esta red no mide nada: mira con IntersectionObserver
// si SIGUIENTE se VE de verdad en la pantalla y, si no, pone la ventana a desplazarse con SIGUIENTE fijo abajo (css/victoria.css).
const PP_VIC_RED_MS = 1600;   // tras la entrada (0,5 s) y el temblor de las 3 estrellas (hasta 1,45 s): antes, el botón aún no está en su sitio
const PP_VIC_RED_VISTO = 0.98;   // fracción del botón que tiene que verse
const ppVicRedPlazo = new WeakMap();
function ppVicRed(t) {
  clearTimeout(ppVicRedPlazo.get(t));
  ppVicRedPlazo.set(t, setTimeout(() => {
    const b = t.isConnected && t.offsetHeight > 0 && t.querySelector(':scope > .pp-btn');   // sin ventana a la vista no hay nada que vigilar
    if (!b || typeof IntersectionObserver !== 'function') return;
    const io = new IntersectionObserver(es => {
      io.disconnect();
      if (t.isConnected && es[es.length - 1].intersectionRatio < PP_VIC_RED_VISTO) t.classList.add('pp-vic-rueda');
    });
    io.observe(b);
  }, PP_VIC_RED_MS));
}

;
// Fans of Pop · CÓMO SE MONTA EL MARCO PINTADO DEL PANEL DE VICTORIA (tarea 475, Pepins, 30-11-2026: «se siguen viendo partidos»).
// Yoshi pintó cada marco como un dibujo cuadrado y el panel es más alto: repetir el trozo central de un lado dejaba un escalón en
// cada unión, porque donde acaba ese trozo no coincide con donde empieza. Aquí el lado se recorre «en vaivén»: se avanza por el
// trozo, se vuelve atrás en espejo y se sigue. Cada unión es un borde contra sí mismo, así que siempre encaja, y el largo sale
// exacto sin estirar nada, sea cual sea el tamaño del panel. Solo cuentas: sin DOM ni canvas (el dibujo, en js/comun/victoria/victoria-marco.js).
'use strict';
const PP_VIC_MONTAJE = (() => {
  // dónde se corta cada dibujo (px de la imagen: arriba, derecha, abajo, izquierda). El de Sakura lleva flores junto a las esquinas
  // y las corta más grandes para que entren enteras (reporte 102). El de Aurora lleva la cabaña y la montaña en el centro de arriba:
  // su corte izquierdo llega hasta pasada la montaña para que no se repitan en el vaivén (tarea 615). El del Mirador corta arriba
  // por debajo de la nube del lado izquierdo (salía tres veces) y el de la Lavanda deja de lado solo el tubo liso entre el lazo y la
  // flor (el vaivén partía flores y lazos por la mitad) (tarea 575)
  const CORTES = Object.freeze({ '': Object.freeze([164, 164, 164, 164]), sakura: Object.freeze([190, 170, 164, 280]),
    aurora: Object.freeze([164, 150, 164, 312]), mirador: Object.freeze([280, 164, 164, 164]),
    lavanda: Object.freeze([274, 164, 212, 164]) });
  const ESCALA = 112 / 164;   // de px de la imagen a px de pantalla: la esquina de 164 se ve a 112
  const cortes = nombre => CORTES[nombre] || CORTES[''];
  const tramo = (de, a, espejo) => Object.freeze({ de, a, espejo });
  // los tramos de un lado de `largo` hechos con un trozo de `pieza` (las dos medidas en lo mismo). Cada tramo dice qué parte del
  // trozo se pinta (de `de` a `a`) y si va en espejo. Si el lado es más corto que el trozo, va el trozo entero y se encoge (`encoge`)
  function tramos(largo, pieza) {
    if (!(largo > 0) || !(pieza > 0)) return Object.freeze({ encoge: 1, tramos: Object.freeze([]) });
    if (largo <= pieza) return Object.freeze({ encoge: largo / pieza, tramos: Object.freeze([tramo(0, pieza, false)]) });
    const sobra = largo - pieza, vueltas = Math.ceil(sobra / (2 * pieza)), paso = sobra / (2 * vueltas);
    const giro = (pieza + paso) / 2;   // el vaivén va centrado: lo que hay junto a las esquinas no se repite
    const lista = [tramo(0, giro, false)];
    for (let v = 0; v < vueltas; v++) lista.push(tramo(giro - paso, giro, true), tramo(giro - paso, giro, false));
    lista.push(tramo(giro, pieza, false));
    return Object.freeze({ encoge: 1, tramos: Object.freeze(lista) });
  }
  // las medidas del marco de la imagen `iw`×`ih` montado en una caja de `ancho`×`alto` px de pantalla
  function plan(nombre, iw, ih, ancho, alto) {
    const [t, r, b, l] = cortes(nombre);
    return Object.freeze({ corte: Object.freeze({ t, r, b, l }), escala: ESCALA,
      horizontal: tramos(ancho / ESCALA - l - r, iw - l - r), vertical: tramos(alto / ESCALA - t - b, ih - t - b) });
  }
  return Object.freeze({ ESCALA, cortes, tramos, plan });
})();

;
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

;
// Fans of Pop · FIESTA DE TOQUES SOBRANTES (tarea #157, Pepins, 19-11-2026: como el «Sugar Crush» de Candy Crush). Al ganar un
// nivel nuevo con toques de sobra, antes de la pantalla de victoria, cada toque que sobra sale del contador y hace pop en una
// burbuja del tablero, con su «+1» de moneda (PP_CFG.sobrantes: 1 por toque, como mucho 10). Tocar en cualquier sitio la acelera, no
// la corta (sin letrero que lo diga: Pepins lo quitó, tarea 352): se ven todos los pops y se cobran todas las monedas. Solo la primera vez que pasas el nivel (como el resto de monedas
// del nivel), para que repetir un nivel fácil no sea una mina. En los duelos no hay. Las cuentas, en PP_VICTORIA.sobrantes (js/comun/victoria/victoria.js).
'use strict';
const PP_FIESTA = Object.freeze({ empieza: 350, paso: 300, rapido: 80, final: 500 });   // milisegundos
// cuántos toques sobran y cuántas monedas dan; nada si es un duelo o si el nivel ya estaba pasado
function ppFiestaCuenta(T) {
  const d = T && T.d;
  if (!d || T.nim || (ppPrefijo(d.dif) + d.g) in SAVE.mejor) return PP_VICTORIA.sobrantes(0, 0, PP_CFG.sobrantes);
  return PP_VICTORIA.sobrantes(T.limite, T.toques, PP_CFG.sobrantes);
}
// las burbujas del tablero donde caen los pops, en orden de lectura
function ppFiestaCeldas(T) {
  const res = [];
  for (let i = 0; i < T.up.length; i++) if (T.mask[i]) res.push(i);
  return res;
}
// el cartel de arriba: una capa encima del tablero que recoge los toques (un toque en cualquier sitio acelera)
function ppFiestaCapa(T, s) {
  const capa = document.createElement('div');
  capa.className = 'pp-fiesta-toques';
  const sub = s.monedas ? (s.monedas === 1 ? tr('+1 moneda') : tr('+{n} monedas', { n: s.monedas })) : '';
  capa.innerHTML = `<p class="pp-fiesta-cartel">${tr('¡Toques extra!')}</p>${sub ? `<p class="pp-fiesta-sub">${sub}</p>` : ''}`;
  capa.onpointerdown = () => { if (T.fiesta) T.fiesta.rapido = true; };
  $pp('#pp-ui').appendChild(capa);
  return capa;
}
// un pop de la fiesta: la burbuja salta, chispas doradas y, si aún quedan monedas, su «+1»
function ppFiestaPop(T, j, k, s) {
  const [cx, cy] = ppCentro(ppGeom(T.n), j);
  PP_FX.celdas[j] = { t: 0, dir: 'pop', demora: 0 };
  for (let p = 0; p < 10; p++) {
    const a = p / 10 * Math.PI * 2, v = 140 + (p % 3) * 50;
    PP_FX.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, r: 3 + (p % 3), t: 0, vida: 0.55, col: ['#ffd64a', '#fff3a0', '#ffffff'][p % 3] });
  }
  PP_FX.parts = PP_CHISPAS.recorta(PP_FX.parts);
  const por = PP_CFG.sobrantes.porToque;
  if ((k + 1) * por <= s.monedas) ppFlota('+' + por, cx, cy - 34, '#ffb000', false);
  play('ppPop', k);
  ppVibra(8);
}
// La fiesta entera; al acabar (o si no hay), `alAcabar()` abre la victoria. Guarda en T.fiesta las monedas, que cobra ppFiestaAlPremio.
function ppFiestaToques(T, alAcabar) {
  const s = ppFiestaCuenta(T);
  if (!s.toques) { alAcabar(); return; }
  const celdas = ppFiestaCeldas(T);
  T.fiesta = { monedas: s.monedas, rapido: false };
  const capa = ppFiestaCapa(T, s);
  let k = 0;
  const sigue = () => (PP_P && PP_P.T === T && PP_PANT.actual === 'sala');
  const fin = () => { capa.remove(); if (sigue()) alAcabar(); };
  const tic = () => {
    if (!sigue()) { fin(); return; }
    if (k >= s.toques) { setTimeout(fin, PP_FIESTA.final); return; }
    ppFiestaPop(T, celdas[k % celdas.length], k, s);
    k++;
    setTimeout(tic, T.fiesta.rapido ? PP_FIESTA.rapido : PP_FIESTA.paso);
  };
  setTimeout(tic, PP_FIESTA.empieza);
}
// las monedas de la fiesta, al premio del nivel (para el desglose y el x2) y al monedero
function ppFiestaAlPremio(T) {
  const m = T.fiesta ? T.fiesta.monedas : 0;
  if (!m || !T.premio) return;
  T.premio.monedas += m; T.premio.sobran = m;
  SAVE.monedas += m; ppGuarda();
}

;
// Fans of Pop · SALTAR AL JEFE en el juego (tarea #95, ADR 152): lo que se ve y se toca. Las reglas están en js/comun/camino/saltar-jefe.js (PP_SALTO).
// Siempre activo (flag retirado el 01-12-2026).
// · ppBotonSaltarJefe(t, d): el botón rosa «ABRIR MUNDO n · 40 perlas» en la ventana de perder con el jefe (ppNimFin, js/comun/nim/nimnivel.js).
// · Las ventanas: «¿Abrir la Pastelería?» (o «Te faltan N perlas»), y «¡Mundo abierto!» con ¡VAMOS! al mapa del mundo nuevo.
'use strict';
// lo que dice la regla del jefe que se acaba de perder (los fallos ya cuentan este)
const ppSaltoOferta = d => PP_SALTO.ofrece({ jefe: d.jefe, dif: d.dif, toca: PP_AVANCE.ofrecible(ppAvanceEstado(), ppAvanceCfg(), d.mundo), mundo: d.mundo, fallos: (SAVE.fallos || {})[ppClaveNivel(d)] || 0, mundos: PP_MUNDOS.length }, PP_CFG.saltarJefe);
// «la Pastelería» / «el Jardín» / «los Agujeros Gemelos»: cada frase con su artículo, para que se traduzca entera (`los`: la del plural, región 4)
const ppConArt = (m, la, el, los = el) => tr({ la, los }[PP_MUNDOS[m].art] || el, { mundo: tr(PP_MUNDOS[m].nombre) });

function ppBotonSaltarJefe(t, d) {
  const r = ppSaltoOferta(d);
  if (!r.ok) return;
  const b = ppBoton('', 'pp-btn2 pp-rosa', () => ppVentanaAbrirMundo(d));
  b.innerHTML = `${tr('ABRIR MUNDO {n}', { n: r.siguiente + 1 })} · ${ppPerlasPrecioHtml(r.perlas, 26)}`;
  t.appendChild(b);
}
// la miniatura del mundo: su fondo recortado en apaisado (sin el dibujo aún, un degradado rosa)
function ppMiniMundo(m) {
  const cv = document.createElement('canvas'), W = 240, H = 135, im = PP_IMG[PP_MUNDOS[m].fondo];
  cv.width = W; cv.height = H; cv.className = 'pp-mini-mundo';
  const c = cv.getContext('2d');
  if (im) { const h = im.width * H / W; c.imageSmoothingEnabled = PP_LISO; c.drawImage(im, 0, (im.height - h) / 2, im.width, h, 0, 0, W, H); }
  else { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffd1ec'); gr.addColorStop(1, '#c8f0ff'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
  return cv;
}
// ¿abrir el mundo siguiente? Con las perlas justas o más, ABRIR; si no llegan, cuántas faltan y la tienda (que vuelve aquí)
function ppVentanaAbrirMundo(d) {
  const r = ppSaltoOferta(d);
  if (!r.ok) { ppAlCamino(); return; }
  if (PP_CARGA.espera(PP_CARGA.deMundo(r.siguiente), () => ppVentanaAbrirMundo(d), ppAlCamino)) return;   // la miniatura es el fondo del mundo siguiente (js/comun/partida/carga-dibujos.js)
  const sig = r.siguiente, paga = PP_SALTO.paga(SAVE.perlas || 0, r.perlas);
  const t = ppAbre(`<h2>${ppConArt(sig, '¿Abrir la {mundo}?', '¿Abrir el {mundo}?', '¿Abrir los {mundo}?')}</h2>`);
  t.appendChild(ppMiniMundo(sig));
  const espera = ppConArt(d.mundo, 'Te espera en la {mundo}: vuelve cuando quieras.', 'Te espera en el {mundo}: vuelve cuando quieras.', 'Te espera en los {mundo}: vuelve cuando quieras.');
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Pasas al mundo {n} sin ganar a este jefe.', { n: sig + 1 })} ${espera}</p><p class="pp-sub">${tr('Su modo difícil se abre cuando le ganes.')}</p>`);
  if (paga.ok) {
    const b = ppBoton('', 'pp-btn2 pp-verde', () => ppConfirmaPerlas(r.perlas, ppMiniMundo(sig), () => ppSaltaJefe(d, r), () => ppVentanaAbrirMundo(d)));   // tarea 438
    b.innerHTML = `${tr('ABRIR')} · ${ppPerlasPrecioHtml(r.perlas, 26)}`;
    t.appendChild(b);
  } else {
    t.insertAdjacentHTML('beforeend', `<p class="pp-sub"><b>${tr('Te faltan {n} perlas: tienes {x} y cuesta {p}.', { n: paga.faltan, x: SAVE.perlas || 0, p: r.perlas })}</b></p>`);
    t.appendChild(ppBoton(tr('TIENDA'), 'pp-btn2 pp-oro', () => ppTienda(() => ppVentanaAbrirMundo(d), 'perlas')));
  }
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', ppAlCamino));
}
// pagar y saltar: el camino pasa al nivel 1 del mundo siguiente y el jefe queda pendiente
function ppSaltaJefe(d, r) {
  const e = ppAvanceSaltaJefe(d.mundo);   // lo decide PP_AVANCE (js/comun/partida/avance-juego.js)
  if (!e) { ppAlCamino(); return; }
  if (!ppPerlas(-r.perlas, 'mundo')) { ppFaltanPerlas(r.perlas, () => ppSaltaJefe(d, r), () => ppVentanaAbrirMundo(d)); return; }   // no llegaban de verdad (lo pendiente con el servidor): a la tienda, que vuelve aquí
  ppAvanceAplica(e);
  ppGuardaCamino(); play('ppVictoria');
  ppVentanaMundoAbierto(r.siguiente);
}
function ppVentanaMundoAbierto(m) {
  const t = ppAbre(`<h2>${tr('¡Mundo abierto!')}</h2>`);
  t.appendChild(ppMiniMundo(m));
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Mundo {n}: {nombre}.', { n: m + 1, nombre: tr(PP_MUNDOS[m].nombre) })}</p>`);
  t.appendChild(ppBoton(tr('¡VAMOS!'), 'pp-btn', () => { ppMapaVer(m, 0); ppAlCamino(); }));
}

;
// Fans of Pop · EL DIBUJO DEL PERFIL DE JUGADOR (tarea #41, ADR 130): el panel que se ve en «Mi perfil», en el VS de los duelos y en la ficha de un amigo (fondo,
// marco, personaje, frase, nombre, título y pegatinas) y las muestras pequeñas de cada cosa del catálogo para la pantalla de elegir.
// Los adornos de los marcos y lo que acompaña a las entradas son dibujos de Yoshi (`img` en js/comun/coleccion/perfil-catalogo.js; si aún no han llegado, el
// repuesto dibujado por código). Los efectos de pop siguen por código hasta la tarea #110.
// Solo dibuja: no sabe de perlas ni de servidor. Recibe un perfil ya limpio (PP_PERFIL.limpia) y el catálogo (PP_MI.cat).
'use strict';
const PP_PF_TINTA = '#7a3a7a';
/* ---------- adornos de los marcos y de los efectos ---------- */
const PP_PF_ADORNOS = {
  flor(c, s, col) { for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; c.fillStyle = col; c.beginPath(); c.arc(Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.3, s * 0.22, 0, Math.PI * 2); c.fill(); } c.fillStyle = '#ffe36e'; c.beginPath(); c.arc(0, 0, s * 0.17, 0, Math.PI * 2); c.fill(); },
  corazon(c, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(0, s * 0.42); c.bezierCurveTo(-s * 0.7, -s * 0.1, -s * 0.3, -s * 0.6, 0, -s * 0.22); c.bezierCurveTo(s * 0.3, -s * 0.6, s * 0.7, -s * 0.1, 0, s * 0.42); c.fill(); },
  estrella(c, s, col) { c.fillStyle = col; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? s * 0.22 : s * 0.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); },
  punto(c, s, col) { c.fillStyle = col; c.beginPath(); c.arc(0, 0, s * 0.3, 0, Math.PI * 2); c.fill(); },
  perla(c, s) { const g = c.createRadialGradient(-s * 0.12, -s * 0.12, s * 0.05, 0, 0, s * 0.4); g.addColorStop(0, '#fff'); g.addColorStop(1, '#f3b8e6'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 0.36, 0, Math.PI * 2); c.fill(); },
  // el acebo del Mundo de Nieve (tarea 857): dos hojas verdes con su punta y tres bayas rojas
  acebo(c, s) {
    c.fillStyle = '#2fa24f'; c.strokeStyle = '#1b6e34'; c.lineWidth = s * 0.05;
    for (const a of [-0.9, 0.9]) { c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 0.34, -s * 0.12, s * 0.46, -s * 0.34); c.quadraticCurveTo(s * 0.1, -s * 0.38, 0, 0); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#e22d4a';
    for (const [x, y] of [[-s * 0.08, s * 0.04], [s * 0.1, s * 0.02], [0, -s * 0.12]]) { c.beginPath(); c.arc(x, y, s * 0.1, 0, Math.PI * 2); c.fill(); }
  },
  arcoiris(c, s) { ['#ff8a8a', '#ffd166', '#7be0a0', '#7ec8ff'].forEach((col, k) => { c.strokeStyle = col; c.lineWidth = s * 0.11; c.beginPath(); c.arc(0, s * 0.2, s * (0.46 - k * 0.11), Math.PI, 0); c.stroke(); }); },
};
function ppPfAdorno(c, tipo, x, y, s, col) {
  const f = PP_PF_ADORNOS[tipo]; if (!f) return;
  c.save(); c.translate(x, y); f(c, s, col); c.restore();
}
/* ---------- el marco ---------- */
// el borde con los colores del marco (de arriba abajo) y sus adornos en las esquinas y a media altura
function ppPfMarco(c, marco, x, y, w, h, r, grosor) {
  const cols = (marco && marco.colores) || ['#ffffff', '#ffd1ec'], g = c.createLinearGradient(x, y, x + w, y + h);
  cols.forEach((col, k) => g.addColorStop(cols.length > 1 ? k / (cols.length - 1) : 0, col));
  c.save();
  c.lineWidth = grosor + 4; c.strokeStyle = '#c43a84'; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke();
  c.lineWidth = grosor; c.strokeStyle = g; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke();
  if (marco && marco.sellos) ppPfSellos(c, x, y, w, h, grosor);
  if (marco && marco.adorno) {
    const s = grosor * 2.6, col = cols[cols.length - 1], m = grosor * 0.4;
    for (const [ax, ay] of [[x + m, y + m], [x + w - m, y + m], [x + m, y + h - m], [x + w - m, y + h - m], [x, y + h / 2], [x + w, y + h / 2]]) {
      if (marco.img && ppDibujaEn(c, marco.img, ax, ay, s * 1.15, true)) continue;   // el adorno de Yoshi
      c.fillStyle = '#fff'; c.beginPath(); c.arc(ax, ay, s * 0.52, 0, Math.PI * 2); c.fill();
      ppPfAdorno(c, marco.adorno, ax, ay, s, col);
    }
  }
  c.restore();
}
// el marco de la agenda de Lola (tarea 823, opción A «medallas redondas» de Pepins, 11-12-2026): el sello del pasaporte de cada mundo abierto
// (PP_RETOS_DATOS.MUNDOS) en una medalla blanca con el aro de su color, repartidas por todo el borde. Los sellos se piden la primera vez;
// hasta que llegan, la medalla va solo con su aro
const ppPfSellos = (() => {
  const pedidos = new Set();   // cada sello se pide una sola vez
  const pide = k => { if (pedidos.has(k)) return; pedidos.add(k); ppCargaUna(k, ppDibujoRuta(k), () => new Image()); };
  return (c, x, y, w, h, grosor) => {
    const mundos = PP_RETOS_DATOS.MUNDOS.slice(0, PP_MUNDOS.length), r = grosor * 1.3, per = 2 * (w + h);
    mundos.forEach((m, i) => {
      let d = ((i + 0.5) * per) / mundos.length, px, py;
      if (d < w) { px = x + d; py = y; } else if ((d -= w) < h) { px = x + w; py = y + d; } else if ((d -= h) < w) { px = x + w - d; py = y + h; } else { px = x; py = y + h - (d - w); }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill();
      c.lineWidth = Math.max(1.5, grosor * 0.25); c.strokeStyle = m.color; c.stroke();
      if (!ppDibujaEn(c, m.sello, px, py, r * 1.35, true)) pide(m.sello);
    });
  };
})();
/* ---------- el fondo ---------- */
// la imagen del mundo recortada para llenar la caja (o un degradado rosa si aún no ha llegado)
function ppPfFondo(c, k, x, y, w, h) {
  const im = PP_IMG[k];
  if (!im) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe3f1'); g.addColorStop(1, '#ffb3d9'); c.fillStyle = g; c.fillRect(x, y, w, h); return; }
  const esc = Math.max(w / im.width, h / im.height), sw = w / esc, sh = h / esc;
  c.imageSmoothingEnabled = true;
  c.drawImage(im, (im.width - sw) / 2, (im.height - sh) * 0.62, sw, sh, x, y, w, h);
}
/* ---------- el panel entero ---------- */
function ppPfBocadillo(c, texto, cx, y, ancho, tam) {
  c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
  const lineas = ppEnvuelve(c, texto, ancho - 24).slice(0, 2), alto = lineas.length * tam * 0.9 + 16;
  const w = Math.min(ancho, Math.max(...lineas.map(l => c.measureText(l).width)) + 28);
  c.fillStyle = '#fff'; c.strokeStyle = '#ff9ccf'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(cx - w / 2, y, w, alto, 14); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(cx - 8, y + alto - 1); c.lineTo(cx, y + alto + 10); c.lineTo(cx + 8, y + alto - 1); c.fill();
  lineas.forEach((l, k) => ppTexto(c, l, cx, y + 8 + tam * 0.45 + k * tam * 0.9, tam, PP_PF_TINTA, 'center', '#fff'));
  return alto + 10;
}
// `insignia`: la medalla «Fundador» (tarea 415) a la izquierda del nombre; el nombre se corre y se acorta para dejarle sitio
function ppPfPlaca(c, nombre, titulo, cx, y, ancho, tam, insignia = false) {
  c.fillStyle = 'rgba(255,255,255,0.94)'; c.strokeStyle = '#ff9ccf'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(cx - ancho / 2, y, ancho, tam * 2.25, 14); c.fill(); c.stroke();
  const m = insignia ? tam * 1.15 : 0;
  let n = String(nombre); c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
  while (n.length > 3 && c.measureText(n).width > ancho - 20 - m) n = n.slice(0, -2) + '…';
  const nx = cx + m / 2;
  ppTexto(c, n, nx, y + tam * 0.7, tam, '#2a1a3a', 'center', '#fff');
  if (insignia) ppApoyoPinta(c, 'of-fundador', nx - c.measureText(n).width / 2 - m * 0.55, y + tam * 0.72, m);
  ppTexto(c, titulo, cx, y + tam * 1.62, tam * 0.72, '#c43a84', 'center', '#fff');
}
// `P`: el perfil (ids), `cat`: el catálogo, `t`: el reloj de la animación. La caja es (x, y, w, h), más alta que ancha.
function ppPerfilPanel(c, P, cat, nombre, x, y, w, h, t = 0) {
  const de = (tipo, id) => PP_PERFIL.busca(cat, tipo, id) || {}, r = 22, g = Math.max(6, Math.round(w * 0.04));
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, r); c.clip();
  ppPfFondo(c, de('fondo', P.fondo).img, x, y, w, h);
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x, y, w, h);
  c.restore();
  const cx = x + w / 2, tam = Math.max(16, w * 0.12), alto = ppPfBocadillo(c, tr(de('frase', P.frase).texto || ''), cx, y + g + 8, w - g * 2 - 12, tam);
  const placaY = y + h - g - tam * 2.25 - 8, hueco = placaY - (y + g + 8 + alto), radio = Math.min(w * 0.3, hueco * 0.36);
  const py = y + g + 8 + alto + hueco * 0.46 + Math.sin(t * 2.4) * 3;
  c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(cx, py + radio * 0.98, radio * 0.95, radio * 0.26, 0, 0, Math.PI * 2); c.fill();
  ppSlimeRepuestoOImagen(c, P.personaje, cx, py, radio, t, 1);
  const peg = P.pegatinas || [], lado = Math.min(w * 0.17, 40);
  peg.forEach((id, k) => ppPfPegatina(c, de('pegatina', id), cx + (k - (peg.length - 1) / 2) * (lado + 4), placaY - lado * 0.56, lado));
  ppPfPlaca(c, nombre, tr(de('titulo', P.titulo).texto || ''), cx, placaY, w - g * 2 - 12, tam, !!P.insignia);
  ppPfMarco(c, de('marco', P.marco), x, y, w, h, r, g);
}
/* ---------- las muestras del catálogo (un lienzo cuadrado por cosa) ---------- */
// dónde va el dibujo de cada entrada en su muestra: [x, y, lado] en partes del lienzo (Lola está en 0.56, 0.54)
const PP_PF_ENTRADA_MUESTRA = Object.freeze({ nube: [0.56, 0.8, 0.62], salto: [0.56, 0.8, 0.42], giro: [0.56, 0.54, 0.8] });
// el panel del perfil de otra persona (un amigo o quien te pide un corazón) en su propio lienzo, animado mientras está en pantalla.
// Lo que llega se limpia contra el catálogo (lo que no existe vuelve a lo de serie); sin perfil, Lola de serie. Solo se anima el último que se abrió.
const PP_PF_LIENZO = { reloj: 0 };
function ppPerfilLienzo(perfil, nombre) {
  const cv = document.createElement('canvas'), px = Math.min(2, window.devicePixelRatio || 1), W = 220, H = 290;
  cv.className = 'pp-pf-panel'; cv.width = W * px; cv.height = H * px; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const c = cv.getContext('2d'), turno = ++PP_PF_LIENZO.reloj;
  const P = perfil ? PP_PERFIL.limpia(perfil, PP_MI.cat, null) : PP_PERFIL.inicial(PP_MI.cat);
  const pinta = t => {
    if (turno !== PP_PF_LIENZO.reloj || !cv.isConnected) return;   // otra ventana: este lienzo ya no se usa
    c.setTransform(px, 0, 0, px, 0, 0); c.clearRect(0, 0, W, H);
    ppPerfilPanel(c, P, PP_MI.cat, nombre || tr('Alguien'), 13, 13, W - 26, H - 26, t / 1000);
    requestAnimationFrame(pinta);
  };
  requestAnimationFrame(() => requestAnimationFrame(pinta));
  return cv;
}
function ppPfMuestraEntrada(c, d, L) {
  const [x, y, l] = PP_PF_ENTRADA_MUESTRA[d.id] || [0.5, 0.5, 0.5];
  ppDibujaEn(c, d.img, L * x, L * y, L * l, true);
}
// una pegatina centrada en (cx, cy) de `lado`: el dibujo de Yoshi o, si aún no lo tiene (`repuesto`), una por código: la burbuja arcoíris con
// brillitos de la burbuja sorpresa de la raid (PP_RAID_CERCA_TIPOS, tarea 626); o la taza y los churros de las pegatinas del café (tarea 415)
// el repuesto del duende del Mundo de Nieve (tarea 857): cara redonda con el gorro verde y su borla blanca
function ppPfDuende(c, cx, cy, lado) {
  const r = lado * 0.3, y = cy + lado * 0.1;
  c.save(); c.lineJoin = 'round'; c.lineWidth = lado * 0.04; c.strokeStyle = '#1a1030';
  c.fillStyle = '#ffe2c4'; c.beginPath(); c.arc(cx, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#3ba95a'; c.beginPath(); c.moveTo(cx - r * 1.15, y - r * 0.2); c.lineTo(cx, y - r * 2.1); c.lineTo(cx + r * 1.15, y - r * 0.2); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, y - r * 2.1, r * 0.28, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#1a1030'; for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + s * r * 0.4, y + r * 0.05, r * 0.1, 0, Math.PI * 2); c.fill(); }
  c.beginPath(); c.arc(cx, y + r * 0.25, r * 0.28, 0.2, Math.PI - 0.2); c.stroke();
  c.restore();
}
function ppPfPegatina(c, d, cx, cy, lado) {
  if (d && d.repuesto === 'duende' && !ppDibujaEn(c, d.img, cx, cy, lado, true)) { ppPfDuende(c, cx, cy, lado); return; }
  if (d && (d.repuesto === 'taza' || d.repuesto === 'churros')) { ppApoyoPinta(c, d.img, cx, cy, lado); return; }   // la taza y los churros del café (tarea 415): su imagen o, si no, el repuesto (js/comun/dibujo/apoyo-dibujos.js)
  if (!d || ppDibujaEn(c, d.img, cx, cy, lado, true) || d.repuesto !== 'arcoiris') return;
  const T = PP_RAID_CERCA_TIPOS;
  c.save(); c.translate(cx - lado / 2, cy - lado / 2);
  T.pinta(c, lado, T.SORPRESA, (cc, x, y, r) => ppPintaCaraVariada(cc, x, y, r, PP_CARAS.despierta[1], 1, 0, 1), () => {});
  c.restore();
}
const PP_PF_MUESTRAS = {
  personaje: (c, d, L) => ppSlimeRepuestoOImagen(c, d.id, L / 2, L / 2, L * 0.4, 0, 1),
  pegatina: (c, d, L) => { ppPfPegatina(c, d, L / 2, L / 2, L * 0.86); },
  marco: (c, d, L) => { c.fillStyle = '#fff5fb'; c.beginPath(); c.roundRect(L * 0.14, L * 0.14, L * 0.72, L * 0.72, 10); c.fill(); ppPfMarco(c, d, L * 0.14, L * 0.14, L * 0.72, L * 0.72, 10, L * 0.09); },
  fondo: (c, d, L) => { c.save(); c.beginPath(); c.roundRect(4, 4, L - 8, L - 8, 12); c.clip(); ppPfFondo(c, d.img, 4, 4, L - 8, L - 8); c.restore(); },
  // el efecto de pop: un anillo y las cositas que saltan al hacer pop
  efecto(c, d, L) {
    const col = d.color || '#ff9ccf', forma = { corazones: 'corazon', estrellas: 'estrella', confeti: 'punto', burbujitas: 'perla' }[d.id];
    c.strokeStyle = col; c.lineWidth = L * 0.06; c.beginPath(); c.arc(L / 2, L / 2, L * 0.17, 0, Math.PI * 2); c.stroke();
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.3, x = L / 2 + Math.cos(a) * L * 0.34, y = L / 2 + Math.sin(a) * L * 0.34;
      if (forma) ppPfAdorno(c, forma, x, y, L * 0.2, d.id === 'confeti' ? ['#7ec8ff', '#ffd166', '#ff8cc6', '#7be0a0'][k % 4] : col);
      else { c.strokeStyle = col; c.lineWidth = L * 0.045; c.lineCap = 'round'; c.beginPath(); c.moveTo(L / 2 + Math.cos(a) * L * 0.27, L / 2 + Math.sin(a) * L * 0.27); c.lineTo(x, y); c.stroke(); }
    }
  },
  // la entrada: Lola llegando de esa manera
  entrada(c, d, L) {
    c.strokeStyle = '#ff8cc6'; c.lineWidth = L * 0.05; c.lineCap = 'round'; c.setLineDash([L * 0.02, L * 0.1]);
    c.beginPath();
    if (d.id === 'salto') { c.moveTo(L * 0.1, L * 0.78); c.quadraticCurveTo(L * 0.3, L * 0.02, L * 0.56, L * 0.5); }
    else if (d.id === 'giro') c.arc(L * 0.56, L * 0.54, L * 0.36, Math.PI * 0.9, Math.PI * 2.3);
    else if (d.id !== 'nube') { c.moveTo(L * 0.06, L * 0.6); c.lineTo(L * 0.3, L * 0.6); }
    c.stroke(); c.setLineDash([]);
    if (d.img && PP_IMG[d.img]) ppPfMuestraEntrada(c, d, L);   // el dibujo de Yoshi: la nube debajo, el polvo al caer, las estrellitas al girar
    else if (d.id === 'nube') { c.fillStyle = '#fff'; c.strokeStyle = '#9fdcff'; c.lineWidth = 3; for (const [x, y, r] of [[0.36, 0.8, 0.13], [0.56, 0.84, 0.16], [0.74, 0.8, 0.12]]) { c.beginPath(); c.arc(L * x, L * y, L * r, 0, Math.PI * 2); c.fill(); c.stroke(); } }
    ppSlimeRepuestoOImagen(c, 'lola', L * 0.56, L * 0.54, L * 0.25, 0, 1);
  },
};
// un lienzo con la muestra de una cosa; null si esa cosa es solo texto (frases y títulos)
function ppPerfilMuestra(tipo, d, lado = 84) {
  const f = PP_PF_MUESTRAS[tipo]; if (!f) return null;
  const cv = document.createElement('canvas'), px = Math.min(2, window.devicePixelRatio || 1);
  cv.width = lado * px; cv.height = lado * px; cv.style.width = lado + 'px'; cv.style.height = lado + 'px';
  const c = cv.getContext('2d'); c.scale(px, px);
  f(c, d, lado);
  return cv;
}

;
// Fans of Pop · PANTALLA «MI PERFIL» (tarea #41, ADR 130; Pepins, 17-11-2026): el botón PERFIL del menú abre esta ventana. Arriba, el
// panel tal cual lo verá el rival en el VS (js/comun/coleccion/pintar-perfil.js); debajo, ocho pestañas (personaje, marco, frase, título, pegatinas,
// efecto de pop, fondo y entrada) con todo el catálogo. Tocar algo que ya es tuyo te lo pone; tocar algo que no, pregunta si lo compras
// con perlas (precio fijo, sin azar). Las reglas y el servidor están en PP_MI (js/comun/coleccion/perfil-juego.js): aquí solo se pinta y se pregunta.
'use strict';
const PP_PF = { tab: 'personaje', ocupado: false, aviso: '', compra: null, reloj: 0 };
const PP_PF_TABS = [['personaje', 'Personaje'], ['marco', 'Marco'], ['frase', 'Frase'], ['titulo', 'Título'], ['pegatina', 'Pegatinas'], ['efecto', 'Efecto'], ['fondo', 'Fondo'], ['entrada', 'Entrada']];
const PP_PF_ERRORES = {
  faltan_perlas: 'Te faltan perlas', pegatinas_llenas: 'Solo caben 4 pegatinas: quita una primero', sin_red: 'Sin conexión: prueba otra vez en un rato',
  sin_cuenta: 'Para comprar hace falta conexión y tu cuenta', tienda_cerrada: 'La tienda del perfil está cerrada ahora mismo', no_lo_tienes: 'Eso todavía no es tuyo',
};
const ppPfError = e => tr(PP_PF_ERRORES[e] || 'No se ha podido. Prueba otra vez.');
const ppPfNombre = (tipo, d) => (tipo === 'personaje' ? tr(ppSlimeDe(d.id).nombre) : d.texto ? tr(d.texto) : d.nombre ? tr(d.nombre) : '');
const ppPfEl = (etiqueta, clase, html = '') => { const e = document.createElement(etiqueta); e.className = clase; e.innerHTML = html; return e; };
const ppPfAbierta = () => !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-perfil');
// el botón del menú
function ppPerfilBoton() {
  const b = $pp('#pp-perfil'); if (!b) return;
  b.hidden = false; ppBarraBoton('#pp-perfil', 'perfil', tr('PERFIL'));   // en la barra de la portada (js/comun/pantallas/portada-barra.js)
  const n = PP_LOGROS.porCobrar();   // medallas por cobrar (tarea #1013)
  if (n) b.insertAdjacentHTML('beforeend', `<em class="pp-am-globo">${n}</em>`);
}
/* ---------- el panel de arriba, animado mientras la ventana está abierta ---------- */
function ppPfPanel() {
  const cv = document.createElement('canvas'), px = Math.min(2, window.devicePixelRatio || 1), W = 206, H = 272;
  cv.className = 'pp-pf-panel'; cv.width = W * px; cv.height = H * px; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const c = cv.getContext('2d'), turno = ++PP_PF.reloj;
  const pinta = t => {
    if (turno !== PP_PF.reloj || !cv.isConnected) return;   // otra ventana o un repintado: este lienzo ya no se usa
    c.setTransform(px, 0, 0, px, 0, 0); c.clearRect(0, 0, W, H);
    ppPerfilPanel(c, PP_MI.perfil(), PP_MI.cat, PP_MI.nombre, 13, 13, W - 26, H - 26, t / 1000);
    requestAnimationFrame(pinta);
  };
  requestAnimationFrame(() => requestAnimationFrame(pinta));   // cuando ya está en la página
  return cv;
}
// las perlas que valen para el perfil (las del servidor, PP_MI.yo().perlas), no el saldo del juego, que suma las de prueba (Pepins,
// 18-11-2026: veía 5.000 y solo podía gastar 10). Si hay de prueba, un aviso pequeño de que aquí no valen
const ppPfAvisoPrueba = () => ((SAVE.perlas || 0) > PP_MI.yo().perlas ? `<small class="pp-pf-nota">${tr('Las perlas de prueba no valen aquí')}</small>` : '');
function ppPfSaldo(tam) { const aviso = ppPfAvisoPrueba(); return ppPerlasHtml(PP_MI.yo().perlas, tam) + (aviso && '<br>' + aviso); }
function ppPfResumen() {
  const r = ppPfEl('div', 'pp-pf-resumen', `<p class="pp-pf-saldo">${tr('Tienes:')} ${ppPerlasHtml(PP_MI.yo().perlas, 28)}</p>`);
  if (PP_LOGROS.activo()) {   // MIS LOGROS (tarea #1013, js/comun/logros/logros-vista.js)
    const n = PP_LOGROS.porCobrar(), l = ppBoton(tr('MIS LOGROS'), 'pp-btn2 pp-oro pp-pf-mas pp-pf-logros', () => ppVentanaLogros());
    if (n) l.insertAdjacentHTML('beforeend', `<em class="pp-pf-logros-n">${n}</em>`);
    r.appendChild(l);
  }
  if (PP_POPS_JUEGO.activo()) r.appendChild(PP_POPS_VISTA.botonPerfil(() => ppVentanaPerfil()));   // la biblioteca de pops (tarea 708)
  return r;
}
// debajo de la tarjeta, a lo ancho: el nombre y las perlas y, si hacen falta, los avisos (tarea 1085: así lo de elegir queda más arriba)
function ppPfBotones() {
  const f = ppPfEl('div', 'pp-pf-botones');
  f.appendChild(ppBoton(tr('CAMBIAR NOMBRE'), 'pp-btn2 pp-pf-mas', ppVentanaNombre));   // js/comun/coleccion/pantalla-nombre.js (tarea 782)
  const b = ppBoton('', 'pp-btn2 pp-oro pp-pf-mas', () => ppTienda(() => ppVentanaPerfil(), 'perlas'));
  b.innerHTML = `${ppIcono('i-perlas', 26, '#ffd1ec')}${tr('MÁS PERLAS')}`; f.appendChild(b);
  f.insertAdjacentHTML('beforeend', ppPfAvisoPrueba());
  if (!PP_SRV.puedeComprar()) f.insertAdjacentHTML('beforeend', `<p class="pp-pf-nota">${tr('Para comprar hace falta conexión y tu cuenta')}</p>`);
  return f;
}
/* ---------- una cosa del catálogo ---------- */
function ppPfEstado(tipo, id) {
  if (PP_MI.puesto(tipo, id)) return `<b class="pp-pf-puesto">${tr('Puesto')}</b>`;
  if (PP_MI.loTengo(tipo, id)) return `<b class="pp-pf-tuyo">${tr(tipo === 'pegatina' ? 'Añadir' : 'Ponerlo')}</b>`;
  if (PP_MI.dato(tipo, id).evento) return `<b class="pp-pf-tuyo">${tr('Mundo de Nieve')}</b>`;   // premio del evento de Navidad (tarea 857)
  if (PP_MI.dato(tipo, id).agenda) return `<b class="pp-pf-tuyo">${tr('Agenda')}</b>`;   // el cofre de la agenda de Lola (tarea 823)
  if (PP_MI.dato(tipo, id).mundo) return `<b class="pp-pf-tuyo">${tr('Mundo {n}', { n: PP_MI.dato(tipo, id).mundo })}</b>`;   // premio de un mundo de la región 6 (premios-mundo.js)
  if (PP_MI.dato(tipo, id).pasaporte) return `<b class="pp-pf-tuyo">${tr('Pasaporte')}</b>`;   // premio del pasaporte de una región (tarea #152, js/comun/retos/)
  if (PP_MI.dato(tipo, id).logro) return `<b class="pp-pf-tuyo">${tr('Con un logro')}</b>`;   // no se vende (tarea 396)
  if (PP_MI.dato(tipo, id).pref || PP_MI.dato(tipo, id).premio) return `<b class="pp-pf-tuyo">${tr('En la raid')}</b>`;   // tampoco: premio de la raid (tareas 448 y 626)
  return ppPerlasPrecioHtml(PP_MI.precio(tipo, id), 22);
}
function ppPfCosa(tipo, d) {
  const b = document.createElement('button'), muestra = ppPerfilMuestra(tipo, d, 76), nombre = ppPfNombre(tipo, d), id = PP_MI.idDe(tipo, d);
  b.type = 'button'; b.className = 'pp-pf-cosa' + (PP_MI.puesto(tipo, id) ? ' pp-on' : '') + (muestra ? '' : ' pp-pf-texto') + (PP_MI.loTengo(tipo, id) ? '' : ' pp-pf-venta');
  if (muestra) b.appendChild(muestra);
  if (nombre) b.insertAdjacentHTML('beforeend', `<span>${ppEsc(nombre)}</span>`);
  b.insertAdjacentHTML('beforeend', ppPfEstado(tipo, id));
  b.onclick = () => { play('select'); ppPerfilToca(tipo, id); };
  return b;
}
// cómo se gana el premio de un mundo: el marco, con su jefe en pesadilla; el fondo y el título, al pasarlo
const ppPfAvisoMundo = d => tr(d.logro.startsWith('pes-') ? 'Se gana al vencer al jefe del mundo {n} en pesadilla.' : 'Se gana al pasar el mundo {n}.', { n: d.mundo });
function ppPerfilToca(tipo, id) {
  if (PP_PF.ocupado) return;
  PP_PF.aviso = '';
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).evento) { PP_PF.aviso = tr('Es un premio del Mundo de Nieve: llega a su tramo de copos.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).agenda) { PP_PF.aviso = tr('Es el premio de la agenda de Lola: complétala entera.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).mundo) { PP_PF.aviso = ppPfAvisoMundo(PP_MI.dato(tipo, id)); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).pasaporte) { PP_PF.aviso = tr('Es el premio del pasaporte: consigue los 10 sellos de su región.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).logro) { PP_PF.aviso = PP_LOGROS.activo() ? tr('Se consigue con un logro: míralos en Mis logros.') : tr('Se consigue con un logro de combo: míralos en el Pase.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).pref) { PP_PF.aviso = tr('Es el premio de la raid: haz {n} pops en una semana y es tuyo.', { n: PP_BARRA_REGLAS.cifra((PP_CFG.raid.escalones.find(e => e.marco) || { desde: 0 }).desde) }); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).premio) { PP_PF.aviso = tr('Sale en las burbujas sorpresa de la raid. ¡Muy pocas veces!'); ppVentanaPerfil(); return; }   // tarea 626
  if (!PP_MI.loTengo(tipo, id)) { ppPerfilConfirma(tipo, id); return; }
  if (tipo !== 'pegatina' && PP_MI.puesto(tipo, id)) return;
  PP_PF.ocupado = true;
  PP_MI.pon(tipo, id).then(r => {
    PP_PF.ocupado = false;
    if (!r.ok && !(r.error === 'no_lo_tienes' && ppCompraDePrueba())) PP_PF.aviso = ppPfError(r.error);   // una cosa de prueba no existe en el servidor: se lleva solo en este móvil
    if (ppPfAbierta()) ppVentanaPerfil();
  });
}
/* ---------- la ventana ---------- */
// ¿se enseña lo que aún es solo de la alfa? En la alfa y en desarrollo (antes PP_PERFIL_PASAPORTE, que se borró con la tarea 624 y dejaba
// la ventana sin lista ni X: tarea 481)
const ppPfVeAlfa = () => typeof NUCLEO !== 'undefined' && !!(NUCLEO.alfa || NUCLEO.desarrollo);
// los fondos que pinta la ventana: el que llevas puesto en el panel y, en la pestaña Fondo, todos los del catálogo (cada uno con su muestra)
function ppPfFondosPide(tab) {
  return PP_CARGA.deFondos(tab === 'fondo' ? PP_PERFIL.fondosDeCatalogo(PP_MI.cat) : [PP_PERFIL.fondoDe(PP_MI.perfil(), PP_MI.cat)]);
}
function ppVentanaPerfil(tab) {
  if (PP_CARGA.espera(ppPfFondosPide(tab || PP_PF.tab), () => ppVentanaPerfil(tab))) return;   // sus fondos, no los de todos los mundos (js/comun/partida/carga-dibujos.js)
  if (tab) { PP_PF.tab = tab; PP_PF.aviso = ''; }
  const antes = ppPfAbierta() && $pp('.pp-pf-fijo') ? $pp('#pp-tarjeta').scrollTop : 0;
  PP_PF.compra = null; PP_MI.pideNombre();
  const t = ppAbre(`<h2>${tr('Mi perfil')}</h2>`, true);
  t.classList.add('pp-perfil', 'pp-pf-grande');   // grande, con su marco (tarea 797): solo la lista; comprar y el nombre siguen pequeñas
  const arriba = ppPfEl('div', 'pp-pf-arriba'); arriba.append(ppPfPanel(), ppPfResumen()); t.append(arriba, ppPfBotones());
  const fijo = ppPfEl('div', 'pp-pf-fijo');   // lo que se queda arriba al deslizar: el aviso, si lo hay, y las pestañas
  if (PP_PF.aviso) fijo.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_PF.aviso)));
  const tabs = ppPfEl('div', 'pp-tabs pp-pf-tabs');
  for (const [k, txt] of PP_PF_TABS) {
    const b = ppPfEl('button', 'pp-tab' + (PP_PF.tab === k ? ' pp-on' : ''), tr(txt)); b.type = 'button';
    b.onclick = () => { play('select'); ppVentanaPerfil(k); }; tabs.appendChild(b);
  }
  fijo.appendChild(tabs); t.appendChild(fijo);
  const lista = ppPfEl('div', 'pp-pf-lista' + (PP_PF.tab === 'frase' || PP_PF.tab === 'titulo' ? ' pp-pf-ancha' : ''));
  // los del álbum, solo si los tienes (tarea #142); los de logro de combo, siempre (tarea 396); los aún solo de la alfa, en la alfa o si ya los tienes (perfil.js visible)
  const sale = d => PP_PERFIL.visible(d, PP_MI.loTengo(PP_PF.tab, d.id), ppPfVeAlfa());
  for (const d of PP_MI.cat[PP_PF.tab]) if (sale(d)) lista.appendChild(ppPfCosa(PP_PF.tab, d));
  t.appendChild(lista);
  if (PP_PF.tab === 'pegatina') t.appendChild(ppPfEl('p', 'pp-sub', `<small>${tr('Llevas {n} de {t} pegatinas para lanzar en el duelo.', { n: PP_MI.perfil().pegatinas.length, t: PP_PERFIL.PEGATINAS })}</small>`));
  ppBotonVolver(t, ppCierra, { tema: 'perfil' });
  ppPfColoca(t, fijo, lista, antes, !!tab);
}
// toda la ventana se desliza: la tarjeta y los botones de arriba se esconden y `fijo` se queda debajo de la franja del título (Pepins,
// 27-12-2026, reporte de prueba 127). Al cambiar de pestaña no se baja más allá de donde empieza la lista.
function ppPfColoca(t, fijo, lista, antes, otraPestana) {
  t.scrollTop = 0;   // `fijo` se mide en su sitio, no pegado arriba
  const franja = t.querySelector(':scope > .pp-cab').offsetHeight;
  fijo.style.top = franja - parseFloat(getComputedStyle(t).paddingTop) + 'px';   // el sticky se mide desde dentro del relleno
  const empieza = fijo.offsetTop - franja;
  lista.style.minHeight = t.clientHeight - franja - fijo.offsetHeight + 'px';   // una pestaña con pocas cosas también deja esconder lo de arriba
  t.scrollTop = otraPestana ? Math.min(antes, empieza) : antes;
}
// lo llama el libro de perlas cuando cambia algo (el saldo que llega del servidor, una compra): repinta si la ventana está a la vista
function ppPerfilRepinta() {
  if (!ppPfAbierta() || PP_PF.ocupado) return;
  if (PP_PF.compra) ppPerfilConfirma(PP_PF.compra.tipo, PP_PF.compra.id); else ppVentanaPerfil();
}
/* ---------- comprar ---------- */
function ppPerfilCompra(tipo, id) {
  if (PP_PF.ocupado) return;
  PP_PF.ocupado = true; PP_PF.aviso = '';
  PP_MI.compra(tipo, id).then(r => {
    PP_PF.ocupado = false;
    if (r.ok) { play('ppPremio'); ppVibra([20, 30, 20]); PP_PF.aviso = tr('¡Ya es tuyo!'); ppVentanaPerfil(); return; }
    PP_PF.aviso = ppPfError(r.error); ppPerfilConfirma(tipo, id);
  });
}
function ppPerfilConfirma(tipo, id) {
  const d = PP_MI.dato(tipo, id), precio = PP_MI.precio(tipo, id), tengo = PP_MI.yo().perlas, muestra = ppPerfilMuestra(tipo, d, 120), nombre = ppPfNombre(tipo, d);
  if (PP_MI.loTengo(tipo, id)) { ppVentanaPerfil(); return; }
  PP_PF.compra = { tipo, id };
  const t = ppAbre(`<h2>${tr('¿Lo quieres?')}</h2>`);
  t.classList.add('pp-perfil');
  if (muestra) t.appendChild(muestra);
  if (nombre) t.appendChild(ppPfEl('p', muestra ? 'pp-sub' : 'pp-pf-cita', `<b>${ppEsc(nombre)}</b>`));
  t.appendChild(ppPfEl('p', 'pp-premio', ppPerlasPrecioHtml(precio, 36)));
  t.appendChild(ppPfEl('p', 'pp-sub', `${tr('Tienes:')} ${ppPfSaldo(24)}<br><small>${tr('Precio fijo y sin azar: te llevas justo esto.')}</small>`));
  if (PP_PF.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_PF.aviso)));
  if (!PP_SRV.puedeComprar()) t.appendChild(ppPfEl('p', 'pp-pf-nota', tr('Para comprar hace falta conexión y tu cuenta')));
  else if (tengo < precio) t.appendChild(ppBoton(tr('CONSEGUIR PERLAS'), 'pp-btn', () => ppTienda(() => ppPerfilConfirma(tipo, id), 'perlas')));
  else t.appendChild(ppBoton(tr('COMPRAR'), 'pp-btn', () => ppPerfilCompra(tipo, id)));
  ppBotonVolver(t, () => { PP_PF.aviso = ''; ppVentanaPerfil(); }, { tema: 'perfil' });
}

;
// Fans of Pop · CAMBIAR TU NOMBRE desde MI PERFIL (tarea 782; Arkioner, 10-12-2026): el botón CAMBIAR NOMBRE del perfil (js/comun/coleccion/pantalla-perfil.js)
// abre esta ventana. El nombre es el de la cuenta, el mismo en todos los juegos y en la web (servidor/36-perfil.sql); se cambia gratis una vez cada 7 días
// (servidor/299): si aún no toca, el servidor dice desde qué día y aquí se enseña. Las reglas, sus avisos y el caso de uso son de core
// (core/js/cuenta/dominio/nombre.js, CUENTA_NOMBRE, y cuenta/aplicacion/nombre-casos.js, CUENTA_NOMBRE_CASOS; tarea 787); el nombre ya cambiado
// se le pasa a PP_MI (js/comun/coleccion/perfil-juego.js) para el panel y el VS.
// · ppNombreCambia(escrito): el caso de uso de core y, si dice que sí, apuntarlo en el perfil; { ok: true, nombre } o { ok: false, motivo, desde }.
// · Un invitado no tiene nombre de cuenta: se le explica y se le lleva a crearla (window.pedirCuenta); al volver se abre otra vez esta ventana.
// Tests en tests/pop/comun/coleccion/pantalla-nombre.test.mjs.
'use strict';
const ppNombreEsInvitado = () => typeof CUENTA !== 'undefined' && !!CUENTA.activa && !!CUENTA.invitado;
const ppNombreAviso = r => tr(CUENTA_NOMBRE.aviso(r.motivo), { f: CUENTA_NOMBRE.cuando(r.desde, typeof IDIOMA !== 'undefined' ? IDIOMA.actual : 'es') });
async function ppNombreCambia(escrito) {
  const r = await CUENTA_NOMBRE_CASOS.sesion.cambiar(escrito);
  if (r.ok) PP_MI.apuntaNombre(r.nombre);
  return r;
}
let ppNombreOcupado = false;
async function ppNombreGuarda(campo, aviso, boton) {
  if (ppNombreOcupado) return;
  ppNombreOcupado = true; boton.disabled = true; aviso.classList.remove('malo'); aviso.textContent = tr('Comprobando…');
  try {
    const r = await ppNombreCambia(campo.value);
    if (!r.ok) { play('deny'); aviso.textContent = ppNombreAviso(r); aviso.classList.add('malo'); return; }
    play('ppPremio'); ppFlota(tr('Ahora te llamas {n}', { n: r.nombre }), null, 'bajo', '#4fc964');
    if (campo.isConnected) ppVentanaPerfil();   // si mientras contestaba el servidor ya se fue de esta ventana, no se le lleva al perfil
  } finally { ppNombreOcupado = false; boton.disabled = false; }
}
// un invitado: explicación y el camino a crear la cuenta
function ppNombreInvitado(t) {
  const p = document.createElement('p'); p.className = 'pp-sub'; p.textContent = tr(CUENTA_NOMBRE.AVISOS.sin_cuenta); t.appendChild(p);
  t.appendChild(ppBoton(tr('CREAR CUENTA'), 'pp-btn', () => { ppCierra(); if (typeof window.pedirCuenta === 'function') window.pedirCuenta(CUENTA_NOMBRE.AVISOS.sin_cuenta, 'pop-nombre'); }));
}
function ppVentanaNombre() {
  const t = ppAbre(`<h2>${tr('Tu nombre')}</h2>`);
  t.classList.add('pp-perfil');
  ppBotonVolver(t, () => ppVentanaPerfil(), { tema: 'perfil' });
  if (ppNombreEsInvitado()) { ppNombreInvitado(t); return t; }
  const sub = document.createElement('p'); sub.className = 'pp-sub';
  sub.textContent = tr('Así te verán en los duelos, el ranking y tus amigos, en todos los juegos. Puedes cambiarlo gratis una vez cada {n} días.', { n: CUENTA_NOMBRE.DIAS });
  const campo = document.createElement('input');
  campo.className = 'pp-entrada pp-entrada-nombre'; campo.maxLength = CUENTA_NOMBRE.MAX; campo.value = PP_MI.nombreCuenta();
  campo.autocomplete = 'nickname'; campo.spellcheck = false; campo.setAttribute('aria-label', tr('Tu nombre'));
  const aviso = document.createElement('p'); aviso.className = 'pp-pf-nombre-aviso'; aviso.setAttribute('role', 'status');
  const boton = ppBoton(tr('GUARDAR'), 'pp-btn', () => ppNombreGuarda(campo, aviso, boton));
  campo.oninput = () => { if (aviso.classList.contains('malo')) { aviso.textContent = ''; aviso.classList.remove('malo'); } };
  campo.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); boton.click(); } };
  t.append(sub, campo, aviso, boton);
  return t;
}
// un invitado que crea la cuenta desde aquí vuelve a esta ventana
// (solo si sigue en la portada o el camino y sin otra ventana abierta, como la invitación de amigos; mientras, se pide el nombre de la cuenta nueva para el campo)
hook('cuenta-vuelta', d => {
  if (d !== 'pop-nombre') return;
  PP_MI.pideNombre();
  setTimeout(() => { if ((PP_PANT.actual === 'titulo' || PP_PANT.actual === 'mapa') && $pp('#pp-modal').hidden) ppVentanaNombre(); }, 1500);
});

;
// Fans of Pop · EL DIBUJO DE UN COMPAÑERO EN EL ÁLBUM (tarea #142, ADR 157): la miniatura de las cartas, la ficha y Mi equipo. Los 13 de
// siempre usan su dibujo de Yoshi (o su repuesto, ppMiniatura de js/comun/dibujo/sprites.js); los Animales con dibujo de Yoshi (PP_ANIMALES_CON_DIBUJO, js/comun/dibujo/sprites.js),
// el suyo; los que no lo tienen (el caballito, que se está repitiendo) van dibujados por código en SVG: cuerpo de gelatina con su color, coloretes y el adorno de cada uno (orejas, pico, pinzas…), como el boceto que
// aprobó Pepins. La silueta «?» es la de los que aún no tienes; la de los escondidos (ADR 199) es su propio dibujo de un solo color
// (ppCompSombra), con su momento dibujado (lunita o solecito, ppCompMomento).
'use strict';
// el adorno de cada Animal (el del boceto) y si va detrás del cuerpo
const PP_COMP_ADORNO = Object.freeze({
  ardilla: 'cola', castor: 'dientes', capibara: 'orejitas', pinguino: 'pico', pato: 'pico', cangrejo: 'pinzas', osito: 'orejitas',
  mariquita: 'antena', zorro: 'orejas', suricata: 'orejitas', mapache: 'antifaz', pulpito: 'tentaculos', mariposa: 'alas',
  luciernaga: 'antena', erizo: 'pinchos', huron: 'antifaz', pezglobo: 'pinchos', caballito: 'cola', panda: 'orejitas', mechavaca: 'cuernos',
  muneco: 'nieve',   // el del Mundo de Nieve (tarea 857, companeros-evento.js)
});
const PP_COMP_DETRAS = Object.freeze(['alas', 'cola', 'pinchos', 'orejas', 'orejitas', 'cuernos', 'antena']);
function ppCompAdornoSvg(tipo, c2) {
  const o = 'stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"';
  const A = {
    orejas: `<path d="M38 38 L32 6 L46 30Z M62 38 L68 6 L54 30Z" fill="${c2}" ${o}/>`,
    orejitas: `<circle cx="30" cy="36" r="9" fill="${c2}" ${o}/><circle cx="70" cy="36" r="9" fill="${c2}" ${o}/>`,
    antena: `<path d="M50 34 L50 16" ${o} fill="none"/><circle cx="50" cy="14" r="5" fill="${c2}" ${o}/>`,
    dientes: `<rect x="44" y="72" width="12" height="8" fill="#fff" ${o}/>`,
    tentaculos: `<path d="M34 92 Q32 100 36 104 M46 94 Q46 102 44 106 M56 94 Q56 102 58 106 M66 92 Q70 100 66 104" fill="none" ${o}/>`,
    alas: `<path d="M22 62 Q4 46 12 70 Q14 80 26 72Z M78 62 Q96 46 88 70 Q86 80 74 72Z" fill="${c2}" ${o}/>`,
    cola: `<path d="M80 80 Q100 70 92 50 Q88 64 76 70Z" fill="${c2}" ${o}/>`,
    pico: `<path d="M44 66 L56 66 L50 74Z" fill="#ffb020" ${o}/>`,
    pinzas: `<path d="M20 64 Q8 56 14 46 Q20 54 24 52Z M80 64 Q92 56 86 46 Q80 54 76 52Z" fill="${c2}" ${o}/>`,
    nieve: '<path d="M30 44 L70 44 L66 24 L34 24Z" fill="#3a3a52" stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"/><rect x="28" y="41" width="44" height="7" rx="3" fill="#d83a4a" stroke="#4a2c2a" stroke-width="2.5"/>'
      + '<path d="M47 67 L53 67 L50 72Z" fill="#ff8a2a" stroke="#4a2c2a" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 86 Q50 98 78 86 L78 94 Q50 106 22 94Z" fill="#d83a4a" stroke="#4a2c2a" stroke-width="2.5" stroke-linejoin="round"/>',
    antifaz: '<rect x="30" y="56" width="40" height="13" rx="6" fill="#3a2a20"/>',
    pinchos: `<path d="M28 44 L22 30 L36 38 L40 22 L48 36 L56 20 L62 36 L72 26 L72 42" fill="${c2}" ${o}/>`,
    cuernos: `<path d="M34 36 Q26 20 32 16 Q36 26 42 32Z M66 36 Q74 20 68 16 Q64 26 58 32Z" fill="#fff4d0" ${o}/>`,
  };
  return A[tipo] || '';
}
// un Animal dibujado por código (SVG en texto: los colores son datos fijos de js/comun/coleccion/companeros-datos.js)
function ppCompSvg(id) {
  const d = PP_COMP.NUEVOS[id], tipo = PP_COMP_ADORNO[id] || '', ad = ppCompAdornoSvg(tipo, d.color2), detras = PP_COMP_DETRAS.includes(tipo);
  return `<svg viewBox="0 0 100 110" aria-hidden="true">${detras ? ad : ''}
    <path d="M18 92 Q14 44 50 38 Q86 44 82 92 Q50 100 18 92Z" fill="${d.color}" stroke="#4a2c2a" stroke-width="3"/>
    <path d="M26 60 Q30 46 44 44" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>
    <circle cx="40" cy="64" r="5" fill="#4a2c2a"/><circle cx="60" cy="64" r="5" fill="#4a2c2a"/>
    <circle cx="41.5" cy="62.5" r="1.6" fill="#fff"/><circle cx="61.5" cy="62.5" r="1.6" fill="#fff"/>
    <circle cx="32" cy="72" r="4" fill="#ff8aa8" opacity=".55"/><circle cx="68" cy="72" r="4" fill="#ff8aa8" opacity=".55"/>
    <path d="M46 72 Q50 76 54 72" stroke="#4a2c2a" stroke-width="2.5" fill="none" stroke-linecap="round"/>${detras ? '' : ad}</svg>`;
}
const PP_COMP_SILUETA = '<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M18 92 Q14 44 50 38 Q86 44 82 92Z" fill="#e9cfc0"/><text x="50" y="80" text-anchor="middle" font-size="34" font-weight="700" fill="#c9a48f">?</text></svg>';
const ppCompCaja = lado => { const caja = document.createElement('span'); caja.className = 'pp-cm-dibujo'; caja.style.width = lado + 'px'; caja.style.height = lado + 'px'; return caja; };
// ¿va dibujado por código? (un Animal que Yoshi aún no ha pintado)
const ppCompEsSvg = id => !!PP_COMP.NUEVOS[id] && !ppTieneImg('sl-' + id);
// la miniatura de un compañero (elemento): su dibujo de Yoshi si ya está; si no, el repuesto (los 13) o el SVG (los Animales)
function ppCompMini(id, lado, falta = false) {
  const caja = ppCompCaja(lado);
  if (falta) caja.innerHTML = PP_COMP_SILUETA;
  else if (ppCompEsSvg(id)) caja.innerHTML = ppCompSvg(id);
  else caja.appendChild(ppMiniatura('sl-' + id, lado));
  return caja;
}
// la miniatura con sus lienzos ya pintados cambiados por imágenes fijas: el móvil pone cada lienzo en una capa aparte y, con las 80 cartas del
// álbum, al hacer scroll no llegaba a pintar las cintas ni las estrellas de algunas (tarea 833). Si el navegador no deja leer el lienzo
// (un dibujo de otro origen), se queda el lienzo: se ve igual, solo pesa más
function ppCompFijo(caja) {
  for (const cv of caja.querySelectorAll('canvas')) {
    let src;
    try { src = cv.toDataURL(); } catch (e) { if (e && e.name === 'SecurityError') continue; throw e; }
    const im = document.createElement('img');
    im.src = src; im.alt = ''; im.draggable = false; im.style.cssText = cv.style.cssText;
    cv.replaceWith(im);
  }
  return caja;
}
// el color de la silueta de un escondido que falta: un tono suave del papel del álbum
const PP_COMP_SOMBRA = '#d9b3a0';
// el dibujo de Yoshi (o su repuesto) relleno de un solo color: se pinta y se tiñe todo lo opaco
function ppCompSombraLienzo(id, lado) {
  const cv = ppMiniatura('sl-' + id, lado), c = cv.getContext('2d');
  c.globalCompositeOperation = 'source-in'; c.fillStyle = PP_COMP_SOMBRA; c.fillRect(0, 0, cv.width, cv.height);
  return cv;
}
// la silueta DE VERDAD de un escondido que te falta (ADR 199): su propio dibujo de un solo color, sin detalles, y una «?» pequeña.
// El SVG de los Animales se tiñe con CSS (.pp-cm-sombra en css/companeros.css); el dibujo de Yoshi, en el lienzo
function ppCompSombra(id, lado) {
  const caja = ppCompCaja(lado);
  caja.classList.add('pp-cm-sombra');
  if (ppCompEsSvg(id)) caja.innerHTML = ppCompSvg(id);
  else caja.appendChild(ppCompSombraLienzo(id, lado));
  caja.insertAdjacentHTML('beforeend', '<b class="pp-cm-sombra-q">?</b>');
  return caja;
}
// el momento de un escondido, dibujado: lunita (de noche, modo Difícil) o solecito (de día, camino normal)
const PP_COMP_MOMENTO = Object.freeze({
  noche: '<path d="M15.5 3.5 A9 9 0 1 0 20.5 16 A7 7 0 0 1 15.5 3.5Z" fill="#ffe68a" stroke="#4a6fc0" stroke-width="2.2" stroke-linejoin="round"/><circle cx="19" cy="6" r="1.3" fill="#4a6fc0"/>',
  dia: '<path d="M12 1.8 V4.6 M12 19.4 V22.2 M1.8 12 H4.6 M19.4 12 H22.2 M4.8 4.8 L6.8 6.8 M17.2 17.2 L19.2 19.2 M4.8 19.2 L6.8 17.2 M17.2 6.8 L19.2 4.8" stroke="#ff8a3d" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="5.2" fill="#ffcf3f" stroke="#ff8a3d" stroke-width="2.2"/>',
});
const ppCompMomento = (momento, px) => PP_COMP_MOMENTO[momento] ? `<svg class="pp-cm-momento" viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true">${PP_COMP_MOMENTO[momento]}</svg>` : '';
// la estrella dibujada (SVG): llena en oro o vacía en crema
const ppCompEstrella = (llena, px) => `<svg class="pp-cm-est" viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true"><path d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6Z" fill="${llena ? '#ffcf3f' : '#f3e2d4'}" stroke="#4a2c2a" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
// el candado de una casilla cerrada: el kawaii de todo Pop (img-liso/candado.svg; reporte 116, tarea 632)
const PP_COMP_CANDADO = () => `<img src="${ppDibujoRuta('candado', '.svg')}" width="30" height="30" alt="">`;

;
// Fans of Pop · PANTALLA DE REGIONES: el selector de mundos (tarea #152, nodo A8; opción A del boceto aprobado por Pepins, 02-12-2026).
// Una ventana con la fila de pestañas de las 10 regiones (y la 101 «Próximamente»), deslizable, y debajo los 10 mundos de la región
// que miras: tocar uno abierto te lleva a su camino; uno cerrado o de una región sin datos se explica. Se abre desde el botón de
// cuadrícula del camino (js/comun/camino/mapa.js) para todos desde el 05-12-2026 (tarea 624).
// Las reglas (qué pestaña, qué mundo está abierto) son de js/comun/mundos/regiones/selector.js; aquí solo se pinta y se pregunta.
'use strict';
const PP_REG = { vista: 1, aviso: '' };
// las estrellas ganadas en un mundo: la suma de las de sus niveles en los tres modos (como el contador del camino, PP_P.estrellas)
function ppRegEstrellasMundo(m) {
  const ini = ppInicioMundo(m);
  let s = 0;
  for (const dif of [0, 1, 2]) { const est = ppEstDe(dif); for (let k = 0; k < PP_MUNDOS[m].niveles; k++) s += est[ini + k] || 0; }
  return s;
}
// la burbuja de Pop de un mundo, con su estilo si lo tiene (macaron, helado…) y de su color: `estado` 'arriba' (la de las casillas) o 'abajo' (explotada). Ruta completa por la variable CSS
// La ruta de un dibujo de img-liso/ para una variable CSS: completa y con su huella (ppRuta, ADR 276); el navegador lo baja solo si aún no está
const ppRegUrl = k => `url(${new URL(ppDibujoRuta(k), document.baseURI).href})`;
const ppRegBurbuja = (estilo, color, estado) => ppRegUrl(ppSpriteDeEstilo(estilo, color, estado));
const ppRegColor = i => PP_COLORES[i % PP_COLORES.length];
function ppRegPestanas(t) {
  const fila = ppPfEl('div', 'pp-reg-tabs');
  for (const p of PP_SELECTOR.pestanas(PP_REGIONES, PP_REG.vista)) {
    const b = ppPfEl('button', 'pp-reg-tab' + (p.vista ? ' pp-on' : '') + (p.estado === 'abierta' ? '' : ' pp-cerrada'), String(p.id)); b.type = 'button';
    b.style.setProperty('--burb', ppRegBurbuja(null, ppRegColor(p.id - 1), 'arriba'));   // la elegida lleva su brillo (css/regiones.css)
    b.setAttribute('aria-label', p.nombre ? tr('Región {n} · {nombre}', { n: p.id, nombre: tr(p.nombre) }) : tr('Próximamente'));
    b.onclick = () => { play('select'); PP_REG.vista = p.id; PP_REG.aviso = ''; ppVentanaRegiones(true); };
    fila.appendChild(b);
  }
  t.appendChild(fila);
}
// el título de la región que se mira y su truco
function ppRegCabeza(t) {
  if (PP_REG.vista === PP_SELECTOR.PESTANA_PROXIMA) { t.appendChild(ppPfEl('h3', 'pp-reg-nombre', tr('Mundo {n}', { n: 101 }))); return; }
  const r = PP_REGIONES[PP_REG.vista - 1], truco = r.truco && PP_TRUCOS[r.truco];
  t.insertAdjacentHTML('beforeend', `<h3 class="pp-reg-nombre">${ppEsc(tr('Región {n} · {nombre}', { n: r.n, nombre: tr(r.nombre) }))}</h3>
    <p class="pp-sub">${ppEsc(truco ? tr('Truco de la región: {truco}', { truco: tr(truco.nombre) }) : tr('Los mundos de siempre'))}</p>`);
}
// la burbuja del número: el pop propio del mundo (tarea 954; la biblioteca de pops, de momento solo en pruebas). Sin él, la de su estilo y color,
// el jefe en amarillo como en el camino. Siempre sin explotar: la explotada es oscura y pesa en una casilla
function ppRegBurbujaDeMundo(x) {
  const pop = PP_POPS_JUEGO.activo() && PP_POPS_JUEGO.popDelMundo(x.m);
  return pop ? ppRegUrl(PP_POPS_R.sprite(pop, 'arriba')) : ppRegBurbuja(ppEstiloDe(x.m), x.jefazo ? 'amarillo' : ppRegColor(x.m), 'arriba');
}
// el marco de victoria del mundo alrededor de su tarjeta (tarea 954): el mismo dibujo y montaje que la victoria (js/comun/victoria/victoria-marco.js),
// al doble de medida y encogido por el CSS para que las esquinas salgan a la mitad. Si la imagen no llega, la tarjeta se queda con su borde de siempre
function ppRegMarco(b, fondo) {
  if (!PP_VIC_MARCOS[fondo]) return;
  const src = ppDibujoRuta(fondo.replace(/^fondo-/, 'vm-')), im = new Image();
  im.onload = () => {
    if (!b.isConnected) return;
    const lienzo = ppPfEl('canvas', 'pp-reg-marco');
    b.appendChild(lienzo); b.classList.add('pp-con-marco');
    ppVicMarcoDibuja(lienzo, im, ppVicMarcoNombre(src), (b.clientWidth + 20) * 2, (b.clientHeight + 20) * 2, 1);
  };
  im.src = src;
}
function ppRegMundo(x) {
  const abierto = x.estado === 'jugable';
  const b = ppPfEl('button', 'pp-reg-mundo' + (x.jefazo ? ' pp-jefazo' : '') + (x.aqui ? ' pp-aqui' : '') + (abierto ? '' : ' pp-cerrado'));
  b.type = 'button';
  const fondo = x.estado === 'proximamente' ? null : PP_MUNDOS[x.m].fondo;   // el dibujo de fondo del propio mundo (img-liso/, el mismo del camino); con la ruta completa, porque en una variable CSS un url() relativo se lee desde css/, no desde la página
  if (fondo) { b.classList.add('pp-con-fondo'); b.style.setProperty('--fondo', ppRegUrl(fondo)); ppRegMarco(b, fondo); }
  const nombre = x.nombre ? ppEsc(tr(x.nombre)) : '';
  const pie = abierto ? `${ppIcono('i-estrella', 20)}<span>${x.estrellas}</span>` : `<span>${ppEsc(tr(x.estado === 'cerrado' ? 'Cerrado' : 'Próximamente'))}</span>`;
  b.style.setProperty('--burb', ppRegBurbujaDeMundo(x));
  b.innerHTML = `<b class="pp-reg-burb">${x.n}</b><span class="pp-reg-nom">${nombre}</span><span class="pp-reg-pie">${pie}</span>`;
  b.onclick = () => {
    if (!abierto) { play('select'); const aMedias = !!PP_REGIONES[PP_REG.vista - 1].mundos.length;
      PP_REG.aviso = x.estado === 'cerrado' ? tr('Aún no has llegado a este mundo.') : tr(aMedias ? 'Este mundo llega en una próxima actualización.' : 'Esta región llega en una próxima actualización.'); ppVentanaRegiones(true); return; }
    play('select'); ppCierra();
    PP_CARGA.cuando(PP_CARGA.deMundo(x.m), () => ppMapaVer(x.m, false));   // con los dibujos de ese mundo (js/comun/partida/carga-dibujos.js)
  };
  return b;
}
function ppRegMundos(t) {
  if (PP_REG.vista === PP_SELECTOR.PESTANA_PROXIMA) { t.appendChild(ppPfEl('div', 'pp-reg-pronto', `<h3>${ppEsc(tr('Próximamente'))}</h3><p>${ppEsc(tr('Más mundos, más reglas. ¡A por las estrellas!'))}</p>`)); return; }
  const r = PP_REGIONES[PP_REG.vista - 1];
  if (!r.mundos.length) { t.appendChild(ppPfEl('div', 'pp-reg-pronto', `<h3>${ppEsc(tr('Próximamente'))}</h3><p>${ppEsc(tr('{nombre} llega en una próxima actualización.', { nombre: tr(r.nombre) }))}</p>`)); return; }
  const rejilla = ppPfEl('div', 'pp-reg-mundos');
  for (const x of PP_SELECTOR.mundos(PP_REGIONES, PP_REG.vista, ppMundoActual(), ppRegEstrellasMundo)) rejilla.appendChild(ppRegMundo(x));
  t.appendChild(rejilla);
}
// los grupos de carga de los fondos que enseña la región que se mira (sus mundos con datos; la 101, ninguno)
function ppRegFondos() {
  const xs = PP_SELECTOR.mundos(PP_REGIONES, PP_REG.vista, ppMundoActual(), () => 0);
  return PP_CARGA.deFondos(xs.filter(x => x.estado !== 'proximamente').map(x => PP_MUNDOS[x.m].fondo));
}
// abre la ventana; `sigue` = redibujar la que ya está (al cambiar de pestaña), si no, empieza en la región de tu mundo.
// Antes, los fondos de sus mundos: si aún bajan en la segunda tanda, el aviso corto y se abre al llegar (nunca una tarjeta vacía; tarea 687)
function ppVentanaRegiones(sigue) {
  if (!sigue) { PP_REG.vista = PP_SELECTOR.regionInicial(PP_REGIONES, ppMundoActual()); PP_REG.aviso = ''; }
  if (PP_CARGA.espera(ppRegFondos(), () => ppVentanaRegiones(true))) return;
  const t = ppAbre(`<h2>${tr('Mundos')}</h2>`, true);
  t.classList.add('pp-regiones');
  ppRegPestanas(t); ppRegCabeza(t);
  if (PP_REG.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_REG.aviso)));
  ppRegMundos(t);
  if (PP_RETOS_DATOS.PREMIOS[PP_REG.vista] && PP_REGIONES[PP_REG.vista - 1].mundos.length) t.appendChild(ppBoton(tr('PASAPORTE'), 'pp-btn', () => ppVentanaPasaporte(PP_REG.vista)));   // el pasaporte de la región (js/comun/retos/retos-vista.js)
  ppBotonVolver(t, ppCierra, { tema: 'mundos' });   // la franja con su toldo, como la Tienda y la Feria (js/comun/pantallas/cabecera-temas.js)
  const on = t.querySelector('.pp-reg-tab.pp-on'); if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' });   // la pestaña a la vista, aunque sea la 8
}

;
// Fans of Pop · LOS RETOS Y EL PASAPORTE EN PANTALLA (adaptador; tarea #152, nodo A12; boceto aprobado por Pepins el 04-12-2026:
// https://claude.ai/artifact/Pe5eo8fskEw6dm1b3evomZ). En el camino, bajo el nombre del mundo, el aviso «Retos 1/3» con 3 bolitas (canvas);
// al tocarlo, la ventana de los 3 retos con su barra y el hueco del sello; desde ella y desde «Mundos», el pasaporte: una página por región
// con un sello por mundo (el dibujo de su mundo que Yoshi ya hizo, en un aro de su color). Lola lo explica la primera vez (PP_TUTO, lola.js).
// Lo que cuenta y paga, en js/comun/retos/retos-juego.js; estilos en css/retos.css.
'use strict';
const PP_RETOS_VISTA = { region: 1 };
// cuántos retos lleva cumplidos el mundo m
const ppRetosCumplidos = m => { const D = ppRetosDe(m), p = ppRetosAvance(m); return D ? D.retos.filter((r, k) => PP_RETOS_R.hecho(r, p[k])).length : 0; };
/* ---------- en el camino (js/comun/camino/mapa.js) ---------- */
// el aviso bajo el nombre del mundo, centrado en el camino a la altura y; se toca para abrir la ventana de retos
function ppRetosChipMapa(c, m, y, cx = ppCamino().cx) {
  if (!ppRetosDe(m)) return;
  const n = ppRetosCumplidos(m), sello = !!ppRetosSave().sellos[m], w = 190, h = 44, x0 = cx - w / 2;
  c.save();
  c.fillStyle = sello ? '#e9fbf3' : '#fff'; c.strokeStyle = sello ? '#22b487' : '#ffc22e'; c.lineWidth = 4;
  c.beginPath(); c.roundRect(x0, y - h / 2, w, h, h / 2); c.fill(); c.stroke();
  for (let k = 0; k < 3; k++) {
    c.beginPath(); c.arc(x0 + 26 + k * 24, y, 9, 0, Math.PI * 2);
    c.fillStyle = k < n ? '#ffc22e' : '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#e0a400'; c.stroke();
  }
  ppTexto(c, sello ? tr('¡Sello!') : tr('Retos {n}/3', { n }), x0 + 132, y + 1, 24, sello ? '#1a8a63' : '#7a4a00', 'center', '#fff');
  c.restore();
  PP_BOTONES_MAPA.push({ caja: [x0, y - h / 2 - 6, w, h + 12], f: () => ppVentanaRetos(m) });
}
// al llegar al camino (js/comun/pase/pase.js): un sello recién ganado se estampa en el pasaporte; si no, Lola presenta los retos la primera vez
function ppRetosAlLlegar() {
  const S = ppRetosSave();
  if (S.nuevo !== null && S.nuevo !== undefined && ppRetosDe(S.nuevo)) { const m = S.nuevo; S.nuevo = null; ppGuarda(); ppVentanaPasaporte(ppNumeroDeRegion(m), m); return true; }
  if (ppRetosDe(PP_MAPA.m === null ? ppMundoActual() : PP_MAPA.m)) ppTutorial('retosMapa');
  return false;
}
/* ---------- la ventana de retos ---------- */
function ppRetoFila(r, p) {
  const b = PP_RETOS_R.barra(r, p), ok = PP_RETOS_R.hecho(r, p), pct = Math.round((b.v / b.meta) * 100);
  return `<div class="pp-reto${ok ? ' pp-hecho' : ''}"><div class="pp-reto-txt">${ppEsc(ppRetoTexto(r))}</div>
    <div class="pp-reto-barra"><i style="width:${pct}%"></i></div>
    <div class="pp-reto-pie"><span>${ok ? ppEsc(tr('¡Hecho!')) : `${b.v} / ${b.meta}`}</span><span>${ppIcono('i-moneda', 22)} +${PP_RETOS_DATOS.PAGA.reto.monedas}</span></div></div>`;
}
function ppVentanaRetos(m) {
  const D = ppRetosDe(m); if (!D) return;
  const p = ppRetosAvance(m), sello = !!ppRetosSave().sellos[m];
  const t = ppAbre(`<h2>${tr('Retos del mundo')}</h2>
    <p class="pp-reto-mundo">${ppEsc(tr('Mundo {n} · {nombre}', { n: m + 1, nombre: tr(PP_MUNDOS[m].nombre) }))}</p>
    <div class="pp-retos">${D.retos.map((r, k) => ppRetoFila(r, p[k])).join('')}</div>
    <div class="pp-reto-hueco${sello ? ' pp-hecho' : ''}"><img src="${ppRetosImg(D.sello)}" alt=""><span>${ppEsc(sello ? tr('¡Ya tienes el sello de este mundo!') : tr('Cumple los 3 y te pongo el sello en el pasaporte.'))}</span></div>`);
  t.classList.add('pp-retos-ventana');
  t.appendChild(ppBoton(tr('PASAPORTE'), 'pp-btn', () => ppVentanaPasaporte(ppNumeroDeRegion(m))));
  ppBotonVolver(t, ppCierra, { tema: 'mundos' });
  // en el Mundo Píxel y en el Espacio Profundo, la segunda vez Lola explica su reto nuevo (la primera, los retos en general)
  const nuevo = SAVE.tuto.retos && D.retos.map(r => PP_RETOS_TUTO_NUEVO[r.tipo]).find(Boolean);
  ppTutorial(nuevo || 'retos');
}
// la explicación de Lola de cada tipo de reto nuevo de una región (PP_TUTO, js/comun/pantallas/lola.js)
const PP_RETOS_TUTO_NUEVO = Object.freeze({ tunel: 'retosTunel', agujero: 'retosAgujero' });
/* ---------- el pasaporte ---------- */
// cada hueco es la postal de su mundo (tarea 1023): apagada si aún no has llegado, a todo color si sí, con estrellita si ya lo pasaste; el sello ganado va encima
function ppPasaporteSello(m, nuevo) {
  const D = ppRetosDe(m), si = !!ppRetosSave().sellos[m], fondo = PP_MUNDOS[m].fondo;
  const clase = 'pp-sello' + (ppMundoAlcanzado(m) ? '' : ' pp-lejos') + (si ? ' pp-si' : '') + (si && m === nuevo ? ' pp-estampa' : '');
  const postal = fondo ? `<img class="pp-sello-postal" src="${ppRetosImg(fondo)}" alt="" loading="lazy">` : '';
  const tinta = si ? `<span class="pp-sello-tinta"><span class="pp-sello-aro"></span><img src="${ppRetosImg(D.sello)}" alt=""></span>` : '<span class="pp-sello-aro"></span>';
  const estrella = m < ppMundoAbierto() ? `<img class="pp-sello-estrella" src="${ppRetosImg('i-estrella')}" alt="">` : '';
  return `<div class="${clase}"${si ? ` style="--c:${D.color};--r:${(m % 4) * 3 - 5}deg;--i:${m % 10}"` : ` style="--i:${m % 10}"`}>${postal}${tinta}<b class="pp-sello-n">${m + 1}</b>${estrella}</div>`;
}
function ppPasaportePestanas(t, n) {
  const fila = document.createElement('div'); fila.className = 'pp-pasa-tabs';
  for (const r of PP_REGIONES) {
    if (!r.mundos.length || !PP_RETOS_DATOS.PREMIOS[r.n]) continue;
    const b = ppBoton(String(r.n), 'pp-pasa-tab' + (r.n === n ? ' pp-on' : ''), () => ppVentanaPasaporte(r.n));
    b.setAttribute('aria-label', tr('Región {n} · {nombre}', { n: r.n, nombre: tr(r.nombre) }));
    fila.appendChild(b);
  }
  if (fila.children.length > 1) t.appendChild(fila);
}
// la página de la región n; `nuevo`: el mundo cuyo sello se acaba de ganar (se estampa con su animación)
function ppVentanaPasaporte(n, nuevo = null) {
  PP_RETOS_VISTA.region = n;
  const R = PP_REGIONES[n - 1], P = ppRetosPasaporte(n), premio = PP_RETOS_DATOS.PREMIOS[n];
  const t = ppAbre(`<h2>${tr('Pasaporte')}</h2>`, true);
  t.classList.add('pp-pasaporte');
  ppPasaportePestanas(t, n);
  t.insertAdjacentHTML('beforeend', `<div class="pp-pasa-libro"><p class="pp-pasa-reg">${ppEsc(tr('Región {n} · {nombre}', { n, nombre: tr(R.nombre) }))} · ${ppEsc(tr('{a} de {b} sellos', { a: P.llevas, b: P.total }))}</p>
    <div class="pp-pasa-sellos">${ppRetosMundosRegion(n).map(m => ppPasaporteSello(m, nuevo)).join('')}</div>
    <div class="pp-pasa-premio${P.completo ? ' pp-hecho' : ''}"><img src="${ppRetosImg(ppRetosFondoPremio(premio, n))}" alt=""><span>${ppEsc(P.completo ? tr('¡Pasaporte completo! Ya tienes su marco y su postal en el perfil.') : tr('Con los 10 sellos: su postal y su marco para el perfil. No se venden.'))}</span></div></div>`);
  ppBotonVolver(t, ppCierra, { tema: 'mundos' });
  if (nuevo !== null) { play('ppPremio'); ppLolaDiceSello(); } else ppTutorial('pasaporte');
}
// el fondo del premio de la región n, del catálogo del perfil; si aún no está en él (el Mundo Píxel, hasta que el servidor lo conozca), el
// fondo de su último mundo, como la postal del Valle
function ppRetosFondoPremio(premio, n) {
  const d = PP_PERFIL_CAT.fondo.find(x => x.id === premio.fondo), M = PP_REGIONES[n - 1].mundos;
  return d ? d.img : (M.length && M[M.length - 1].fondo) || PP_PERFIL_CAT.fondo[0].img;
}
// Lola celebra el sello nuevo: la primera vez explica el pasaporte; después, una frase corta (sin consejos apagados, nada)
function ppLolaDiceSello() { if (!SAVE.tuto.pasaporte) ppTutorial('pasaporte'); else if (!SAVE.sinConsejos) ppLolaDice(tr('¡Sello nuevo! Te lo has ganado tú.')); }

;
// Fans of Pop · LOS LOGROS, lo que se ve (tarea #1013; boceto aprobado por Pepins el 27-12-2026): la pantalla (se entra desde Perfil →
// MIS LOGROS), y el aviso de medalla nueva al volver al camino. Estilos en css/logros.css.
'use strict';
const PP_LOGROS_VISTA = { tab: 'camino' };
const PP_MEDALLA_AVISO = Object.freeze(['¡Medalla de bronce!', '¡Medalla de plata!', '¡Medalla de oro!']);
const ppLogroMoneda = n => `${ppIcono('i-moneda', 20)}${n}`;
const ppLogroDisco = (img, medallas, grande) => `<span class="pp-logro-disco pp-logro-m${medallas}${grande ? ' pp-grande' : ''}"><img src="${ppRetosImg(img)}" alt=""></span>`;
function ppLogroFila(x) {
  const d = document.createElement('div'), pct = x.hecho ? 100 : Math.round(100 * Math.min(1, x.v / x.meta));
  d.className = 'pp-logro' + (x.listo ? ' pp-listo' : '');
  d.innerHTML = `${ppLogroDisco(x.img, x.ganadas)}<div class="pp-logro-info"><b>${tr(x.nombre)}</b><small>${tr(x.texto, { n: x.meta })}</small>
    <span class="pp-logro-barra"><i style="width:${pct}%"></i></span><span class="pp-logro-puntos">${[0, 1, 2].map(i => `<u class="${i < x.ganadas ? 'pp-si' : ''}"></u>`).join('')}</span></div>`;
  if (x.listo) {
    const b = ppBoton('', 'pp-logro-cobrar', () => { PP_LOGROS.cobra(x.id); play('ppPremio'); ppVentanaLogros(); });
    b.innerHTML = `<span>${tr('COBRAR')}</span><span>${ppLogroMoneda(x.monedas)}</span>`;
    d.appendChild(b);
  } else d.insertAdjacentHTML('beforeend', `<span class="pp-logro-premio">${x.hecho ? tr('¡Hecho!') : ppLogroMoneda(x.premio)}</span>`);
  return d;
}
function ppVentanaLogros(tab) {
  if (tab) PP_LOGROS_VISTA.tab = tab;
  const antes = !tab && $pp('.pp-logros') ? $pp('#pp-tarjeta').scrollTop : 0;
  const todos = PP_LOGROS.lista(), n = PP_LOGROS.medallas(), pendientes = todos.filter(x => x.listo);
  const t = ppAbre(`<h2>${tr('Mis logros')}</h2>`, true);
  t.classList.add('pp-logros');
  t.insertAdjacentHTML('beforeend', `<div class="pp-logro-total">${ppEsc(tr('{a} de {b} medallas', { a: n, b: PP_LOGROS_R.TOTAL }))}<span class="pp-logro-barra"><i style="width:${Math.round(100 * n / PP_LOGROS_R.TOTAL)}%"></i></span></div>`);
  if (pendientes.length > 1) t.appendChild(ppBoton(tr('COBRAR TODO'), 'pp-btn2 pp-oro', () => { PP_LOGROS.cobra(); play('ppPremio'); ppVentanaLogros(); }));
  const pestanas = ppPfEl('div', 'pp-logro-tabs');
  for (const c of PP_LOGROS_R.CATEGORIAS) {
    const hay = pendientes.some(x => x.cat === c.id), b = ppBoton(tr(c.nombre), c.id === PP_LOGROS_VISTA.tab ? 'pp-on' : '', () => ppVentanaLogros(c.id));
    if (hay) b.insertAdjacentHTML('beforeend', '<i class="pp-logro-aviso"></i>');
    pestanas.appendChild(b);
  }
  t.appendChild(pestanas);
  for (const x of todos.filter(y => y.cat === PP_LOGROS_VISTA.tab).sort((a, b) => b.listo - a.listo || a.hecho - b.hecho)) t.appendChild(ppLogroFila(x));
  ppBotonVolver(t, () => ppVentanaPerfil(), { tema: 'mundos' });
  if (antes) queueMicrotask(() => { t.scrollTop = antes; }); else ppTutorial('logros');
}
// el aviso al volver al camino (js/comun/pase/pase.js): una medalla nueva, o cuántas hay (la primera vez, todo lo ya jugado)
function ppLogrosAlLlegar() {
  if (!PP_LOGROS.activo() || !ppPrimerosVe('feria')) return false;
  const nuevas = PP_LOGROS.nuevas();
  if (!nuevas.length) return false;
  PP_LOGROS.vistas();
  const m = nuevas[0], una = nuevas.length === 1;
  const t = ppAbre(`<h2>${una ? tr(PP_MEDALLA_AVISO[m.medalla]) : tr('¡{n} medallas nuevas!', { n: nuevas.length })}</h2>`);
  t.classList.add('pp-logro-nueva');
  t.insertAdjacentHTML('beforeend', `${ppLogroDisco(m.img, m.medalla + 1, true)}<p><b>${tr(m.nombre)}</b></p>`);
  t.appendChild(ppBoton(tr('VER MIS LOGROS'), 'pp-btn pp-oro', () => ppVentanaLogros(PP_LOGROS_R.LISTA.find(l => l.id === m.id).cat)));
  t.appendChild(ppBoton(tr('SEGUIR'), 'pp-btn2', ppCierra));
  play('ppPremio');
  return true;
}

;
// Fans of Pop · LA AGENDA DE LOLA, sus capítulos y páginas (solo datos; tarea 588, estilo «diario de tela» elegido por Pepins el 05-12-2026).
// Cada página es un consejo de Lola: `k` es su clave en PP_TUTO (js/comun/pantallas/lola.js) y la frase que se lee es la de allí, así que
// no se escribe dos veces. `tambien`: otras claves que cuentan como la misma página (la frase corta del combo y la larga, por ejemplo).
// `titulo` va en español y pasa por tr() al pintarse (su inglés, idioma/en-agenda.js). `icono`: un dibujo de img-liso/. `color`: la pestaña.
// Qué está destapado y qué es nuevo lo decide js/comun/agenda/agenda-reglas.js.
'use strict';
const PP_AGENDA_DATOS = (() => {
  const f = Object.freeze;
  const p = (k, titulo, icono, tambien = []) => f({ k, titulo, icono, tambien: f(tambien) });
  const cap = (id, titulo, icono, color, paginas, solo = null) => f({ id, titulo, icono, color, paginas: f(paginas), solo });   // solo: el interruptor sin el que el capítulo no sale ('bote', 'espacio'; agenda-juego.js)
  return f([
    cap('jugar', 'Cómo se juega', 'pg-corazon', '#ffe36e', [
      p('w1n1', 'Hacer pop', 'i-mano'), p('w1n2', 'Caen las de al lado', 'i-burbujas'), p('w1n3', 'Tus toques', 'i-toques3'),
      p('combos', 'Combos', 'i-estrella', ['combo']), p('ayudas', 'Ayudas', 'i-martillo'), p('monedas', 'Monedas', 'i-moneda'),
      p('racha', 'Racha', 'i-racha'), p('jefe', 'Nivel jefe', 'sl-ceo'),
      p('cositas', 'Cositas que hacen pop', 'i-moneda'), p('dorado', 'El nivel dorado', 'i-moneda'), p('zoom', 'Tableros grandes: zoom', 'i-mano'),
    ]),
    cap('burbujas', 'Burbujas raras', 'i-cereza', '#ff9cc8', [
      p('w2n1', 'La nata', 'f-cupcake'), p('w3n1', 'La helada', 'i-copo'), p('w4n1', 'La concha', 'i-concha'),
      p('w5n1', 'La cereza', 'i-cereza'), p('w6n1', 'Todo mezclado', 'i-burbujas'), p('w7n1', 'El cohete', 'i-cohete'),
      p('w8n1', 'La burbujeante', 'f-gota'), p('w9n1', 'El pétalo', 'i-petalo'), p('w10n1', 'El Espacio', 'sl-ceoespacial'),
    ]),
    // el Valle Arcoíris (región 2): las aspas que solo enseña su práctica guiada (tarea 902; las aspas y el aspa grande van en el Mundo Píxel, donde las dice Lola)
    cap('valle', 'Valle Arcoíris', 'sl-ceoarcoiris', '#d9b8ff', [
      p('w13n1', 'El aspa de hielo', 'i-copo'), p('w15n1', 'El aspa larga', 'i-estrella'), p('w16n1', 'El camaleón', 'pg-arcoiris'),
    ]),
    // el Mundo Píxel (región 3, tarea 614; abierto a todos con la tarea 621)
    cap('pixel', 'Mundo Píxel', 'i-moneda', '#9fe8b0', [
      p('w21n1', 'El túnel', 'i-burbujas'), p('w22n1', 'Todas las filas', 'i-burbujas'), p('w23n1', 'Arriba y abajo', 'i-petalo'),
      p('w24n1', 'Sin bordes', 'i-estrella'), p('w25n1', 'La moneda píxel', 'i-moneda'), p('w26n1', 'El tesoro escondido', 'i-cofre'),
      p('w27n1', 'El aspa con túnel', 'i-estrella'), p('w28n1', 'Viejos amigos', 'i-cohete'), p('w29n1', 'Todo a la vez', 'i-burbujas'),
      p('w30n1', 'El rey píxel', 'sl-ceo'),
      p('pixelTubo', 'Las tuberías', 'i-burbujas'), p('retosTunel', 'Retos del túnel', 'i-estrella'),
      p('caminoPixel', 'Secretos del camino', 'i-burbujas'), p('caminoMoneda', 'La moneda escondida', 'i-moneda'),
      p('caminoComp', 'Tu compañero te espera', 'sl-minerito'), p('monedasPixel', 'Las 10 monedas', 'i-moneda'),
      // los escondidos de Duelos y Pesadilla (tarea 723)
      p('r3_teletransporte', 'Teletransporte', 'sl-telescopito'), p('r3_lag', 'Lag', 'sl-lagui'), p('r3_encoger', 'Encoger', 'sl-encogidin'),
      p('r3_doblefila', 'Doble fila', 'sl-chipito'), p('r3_pausa', 'Pausa', 'sl-consolita'), p('r3_fotosol', 'Foto de la solución', 'sl-camaritaojo'),
      p('r3_arranque', 'Arranque', 'sl-teletorrecita'), p('r3_guardar', 'Guardar partida', 'sl-cartuchito'), p('r3_filasverdes', 'Filas en verde', 'sl-torrecitargb'),
      p('r3_calorfrio', 'Caliente o frío', 'sl-cargandito'),
      // las piezas de los compañeros antes de su mundo (tarea 730)
      p('pocas_aspa', 'Las aspas', 'i-estrella'), p('pocas_petalo', 'Vuelven los pétalos', 'i-petalo'), p('pocas_cohete', 'Vuelven los cohetes', 'i-cohete'),
      p('pocas_aspaGrande', 'El aspa grande', 'i-estrella'),
    ]),
    // el Espacio Profundo (región 4, tarea 745): solo en pruebas (ppEsPruebas) hasta que la región se abra a todos (tarea 755)
    cap('espacio', 'Espacio Profundo', 'i-planeta', '#ffcf8a', [
      p('w31n1', 'El planeta', 'i-planeta'), p('w32n1', 'Más anillos', 'i-planeta'), p('w33n1', 'Tres golpes', 'i-burbujas'),
      p('w34n1', 'Agujeros gemelos', 'i-agujero-rosa'), p('w35n1', 'Hielo espacial', 'i-copo'), p('w36n1', 'Gominolas duras', 'i-burbujas'),
      p('w37n1', 'Por dónde sale', 'i-agujero-menta'), p('w38n1', 'Todo mezclado', 'i-cohete'), p('w39n1', 'Planetas primero', 'i-planeta'),
      p('w40n1', 'El CEO del espacio', 'sl-ceo'),
      p('r4_planeta', 'Compañeros de planetas', 'sl-nebulin'), p('r4_agujero', 'Compañeros de agujeros', 'sl-cadete'),
      p('retosAgujero', 'Retos del agujero', 'i-agujero-rosa'),
      p('mania_planeta', 'Manía: el planeta', 'i-planeta'), p('mania_gemelas', 'Manía: las gemelas', 'i-agujero-menta'), p('mania_planetagemelas', 'Manía: planeta y gemelas', 'sl-ceo'),
    ], 'espacio'),
    // el Pueblo de las Estaciones (región 5, tarea 951): solo en pruebas (ppEsPruebas) hasta que la región se abra a todos
    cap('pueblo', 'Pueblo de las Estaciones', 'f-nevada-copo', '#b9e6a8', [
      p('w41n1', 'La burbuja gigante', 'f-nevada-copo'),
      p('w42n1', 'Gigante de chocolate', 'f-chocolate-cacao'),
      p('w43n1', 'Salpica al romperse', 'f-relojes-engranaje'),
      p('w44n1', 'Dos gigantes', 'f-carrusel-caballo'),
      p('w45n1', 'Té y tres golpes', 'f-te-hoja'),
      p('w46n1', 'La granja', 'f-granja-espiga'),
      p('w47n1', 'Otoño', 'f-otono-bellota'),
      p('w48n1', 'Noche de luna', 'f-luna-farol'),
      p('w49n1', 'Las cometas', 'f-cometas-cometa'),
      p('w50n1', 'El CEO del árbol', 'f-arbol-columpio'),
      p('r5_gigante', 'Compañeros de la gigante', 'sl-bufandin'),
      p('mec_bola', 'La bola de nieve', 'i-copo'), p('mec_carrusel', 'El carrusel', 'f-arbol-columpio'),
      p('mec_tetera', 'La tetera', 'i-estrella'),
    ], 'pueblo'),
    // Mundo Fans Of (región 6, tarea 744): solo en pruebas (ppEsPruebas)
    cap('fans', 'Mundo Fans Of', 'f-colados-linterna', '#ffc4e1', [
      p('mec_camuflaje', 'Los colados', 'f-colados-linterna'), p('mec_orden', 'El papeleo', 'f-archivo-sello'),
      p('mec_grua', 'La grúa imán', 'f-chatarra-tuerca'), p('mec_muralla', 'La muralla', 'f-altar-antorcha'),
      p('mec_charco', 'Los charcos', 'f-circuito-kart'), p('mec_horda', 'Subir de nivel', 'f-horda-carta'),
      p('mec_espejo', 'Las islas espejo', 'f-cielo-isla'), p('mec_serpiente', 'La serpiente', 'f-serpiente-manzana'),
      p('mec_torre', 'Tu torre', 'f-laberinto-torre'), p('mec_cartas', 'Las cartas', 'f-jefazo-carta'),
    ], 'fans'),
    cap('companeros', 'Compañeros', 'pg-gatito', '#8eeee4', [
      p('amigo', 'Tu amigo', 'sl-osito'), p('saltosGrande', 'Tableros grandes', 'sl-bunny'), p('arcoiris', 'La burbuja arcoíris', 'pg-arcoiris'), p('escondidos', 'Compañeros escondidos', 'sl-bunny'),
      p('llegada', 'Llega tu equipo', 'sl-bunny'), p('llegadaEquipo', 'Mi equipo', 'bi-companeros'), p('equipoToca', 'Tu equipo', 'bi-companeros'), p('equipoLleno', 'Equipo lleno', 'sl-panda'), p('companeroAnima', 'Tu compañero te da pistas', 'sl-becario'),
    ]),
    cap('jefes', 'Jefes y manías', 'sl-ceo', '#a6d0ff', [
      p('nimNivel', 'Duelo por turnos', 'bi-duelo', ['duelo']), p('trucoNim', 'Un truco para el duelo', 'i-pista'),
      p('ayudasDuelo', 'Ayudas del duelo', 'i-deshacer'), p('dueloTramo', 'El jefe que desliza', 'sl-ceo-pelea'),
      p('dueloCruz', 'El jefe final', 'sl-ceo-sinchaqueta'), p('dueloBarra', 'La barra de estrellas', 'i-estrella'),
      p('diagonal', 'En diagonal', 'sl-ceoarcoiris'),
      p('mania_tope3', 'Manía: como mucho 3', 'jefe-maletin'), p('mania_minimo2', 'Manía: 2 o más', 'jefe-factura'),
      p('mania_candado', 'Manía: la línea prohibida', 'jefe-maletin'), p('mania_dorada', 'Manía: la dorada', 'jefe-factura'),
      p('mania_dosfilas', 'Manía: dos líneas', 'jefe-maletin'), p('mania_duras', 'Manía: nata dura', 'jefe-factura'),
      p('mania_rebrote', 'Manía: la que brota', 'jefe-maletin'), p('mania_alreves', 'Manía: al revés', 'jefe-factura'),
    ]),
    cap('modos', 'Modos de juego', 'i-feria', '#ffc48a', [
      p('modoDificil', 'Modo difícil', 'i-superbomba'), p('modoPesadilla', 'Pesadilla', 'sl-zombifresa'),
      p('despedidos', 'Solo en pesadilla', 'pg-llanto'),
      p('pes_aspa', 'Pesadilla: aspa', 'i-estrella'), p('pes_grande', 'Pesadilla: aspa grande', 'i-estrella'), p('pes_larga', 'Pesadilla: aspa larga', 'i-estrella'),
      p('pes_damero', 'Pesadilla: damero', 'i-burbujas'), p('pes_ocho', 'Pesadilla: aspa y cruz', 'i-estrella'), p('memoria', 'Memoria', 'sl-relojeterno'),
      p('memoriaDificil', 'Memoria difícil', 'sl-hada'), p('relax', 'Modo relax', 'i-burbujas'), p('crea', 'Crea tu nivel', 'i-burbujas'), p('creaCohete', 'Tus cohetes', 'i-cohete'), p('pareja', 'Jugar en pareja', 'i-burbujas'), p('diario', 'Tablero del día', 'i-burbujas'), p('excursion', 'Excursiones', 'i-regalo'), p('traje', 'Gorros', 'i-regalo'), p('casita', 'La casita', 'i-regalo'), p('raid', 'La raid', 'sl-ceo-ko'), p('raidCerca', 'Toques de la raid', 'i-mano'),
      p('raidSinToques', 'Sin toques en la raid', 'pg-susto'), p('raidJefe', 'El jefe de la raid', 'sl-ceo-pelea'),
      p('raidDeposito', 'Los 100 toques de la raid', 'i-mano'), p('raidCaramelo', 'Burbuja de caramelo', 'f-caramelo'), p('raidPinchos', 'Burbuja de pinchos', 'sl-erizo'),
      p('raidCristal', 'Burbuja de cristal', 'f-cristal'), p('raidSorpresa', 'Burbuja sorpresa', 'i-regalo'),
      p('raidHielo', 'Burbuja de hielo', 'i-copo'), p('raidBurbujeante', 'Perlas del mar', 'i-burbujas'), p('raidPetalo', 'Pétalo de la raid', 'i-petalo'),
      p('raidMolinillo', 'Molinillo', 'i-estrella'), p('raidCohete', 'Cohete de la raid', 'i-cohete'), p('raidConcha', 'Concha con perlita', 'i-concha'),
      p('carrera', 'La carrera de globos', 'fe-globo-rosa'),
    ]),
    cap('retos', 'Retos y pasaporte', 'i-estrella', '#b9f5a0', [
      p('retosMapa', 'Retos del mundo', 'i-estrella'), p('retos', 'Premios de los retos', 'i-cofre'), p('pasaporte', 'El pasaporte', 'postal-dulce-hogar'), p('logros', 'Mis logros', 'i-estrella'),
    ]),
    cap('amigos', 'Amigos', 'i-vida', '#ffd36e', [
      p('bote', 'El bote de corazones', 'i-vida'), p('invitar', 'Invitar amigos', 'i-regalo'),
    ], 'bote'),
    cap('tienda', 'Tienda y regalos', 'i-regalo', '#ffb3da', [
      p('regaloSeguidos', 'Regalo diario', 'i-regalo', ['regalo']), p('sinCorazones', 'Corazones', 'i-vida'), p('llenarDia', 'Llenar con monedas', 'i-vida'), p('pase', 'El pase', 'i-pase'),
      p('hucha', 'La hucha', 'i-hucha'), p('tienda', 'Las perlas', 'i-perlas'),
    ]),
    // la biblioteca de pops (tarea 708, js/comun/pops/): solo en pruebas mientras se termina
    cap('pops', 'Tus pops', 'i-burbujas', '#ffd1a8', [
      p('popNuevo', 'Un pop por mundo', 'i-burbujas'), p('popsBiblioteca', 'Estrellas de maestría', 'i-estrella'),
    ], 'pops'),
  ]);
})();
if (typeof module !== 'undefined') module.exports = PP_AGENDA_DATOS;

;
// Fans of Pop · LA AGENDA DE LOLA, las pistas de las páginas tapadas (solo datos; tarea 652, idea de Pepins del 06-12-2026): en una página
// que aún no has descubierto, Lola te dice cómo conseguirla. La clave es la de la página (agenda-datos.js) y el texto va en español: pasa por
// tr() al pintarse (su inglés, idioma/en-agenda-pistas.js). Frases cortas y fáciles, como habla Lola. Dónde sale cada consejo: ppTutorial().
'use strict';
const PP_AGENDA_PISTAS = Object.freeze({
  // Cómo se juega
  w1n1: 'Juega el nivel 1 del Jardín.',
  w1n2: 'Juega el nivel 2 del Jardín.',
  w1n3: 'Juega el nivel 3 del Jardín.',
  combos: 'Haz pop en muchas de un toque, varias veces seguidas.',
  ayudas: 'Llega al nivel 4 y mira abajo.',
  monedas: 'Gana un nivel nuevo y juega otro.',
  racha: 'Gana un nivel que aún no hayas pasado.',
  jefe: 'Llega al último nivel de un mundo.',
  // Burbujas raras: el nivel 1 de cada mundo
  w2n1: 'Llega a la Pastelería.',
  w3n1: 'Llega a la Heladería.',
  w4n1: 'Llega a la Playa.',
  w5n1: 'Llega a la Feria.',
  w6n1: 'Llega al Reino de las nubes.',
  w7n1: 'Llega al Bosque de hadas.',
  w8n1: 'Llega al Fondo del mar.',
  w9n1: 'Llega al Jardín de cerezos.',
  w10n1: 'Llega al Espacio.',
  // la regla de la Pesadilla del Valle (tarea 574)
  pes_aspa: 'Juega la Pesadilla del mundo 11.', pes_grande: 'Juega la Pesadilla del mundo 14.', pes_larga: 'Juega la Pesadilla del mundo 15.',
  pes_damero: 'Juega la Pesadilla del mundo 16.', pes_ocho: 'Juega la Pesadilla del mundo 17.',
  // Mundo Píxel
  w21n1: 'Llega a la Cueva de Cristales.',
  pixelTubo: 'Juega un nivel del Mundo Píxel.', retosTunel: 'Mira los retos de un mundo píxel.',
  caminoPixel: 'Abre el camino de un mundo píxel.', caminoMoneda: 'Busca en el camino de un mundo píxel.', caminoComp: 'Sube por el camino de un mundo píxel.', monedasPixel: 'Busca las 10 monedas escondidas del Mundo Píxel.', cositas: 'Juega un nivel.', companeroAnima: 'Rescata al compañero de un mundo.',
  w22n1: 'Llega a la Selva de los Tucanes.',
  w23n1: 'Llega al Oasis del Desierto.',
  w24n1: 'Llega al Volcán de Gominola.',
  w25n1: 'Llega a la Montaña de la Aurora.',
  w26n1: 'Llega a la Isla del Tesoro.',
  w27n1: 'Llega a la Fábrica de Juguetes.',
  w13n1: 'Llega al Lago de los Nenúfares.', w15n1: 'Llega al Campo de Girasoles.', w16n1: 'Llega a la Colmena Dorada.',   // el Valle Arcoíris (tarea 902)
  w28n1: 'Llega a la Biblioteca Mágica.',
  w29n1: 'Llega al Salón Recreativo.',
  w30n1: 'Llega al Castillo Píxel.',
  // Espacio Profundo
  w31n1: 'Llega a la Nebulosa de Algodón.',
  w32n1: 'Llega al Planeta de los Anillos.',
  w33n1: 'Llega a la Lluvia de Meteoritos.',
  w34n1: 'Llega a la Estación Orbital.',
  w35n1: 'Llega al Cometa Helado.',
  w36n1: 'Llega a los Asteroides de Gominola.',
  w37n1: 'Llega a los Agujeros Gemelos.',
  w38n1: 'Llega a la Galaxia de Piruleta.',
  w39n1: 'Llega al Jardín de Estrellas.',
  w40n1: 'Llega al Portal de las Constelaciones.',
  w41n1: 'Llega al Valle Nevado.',
  w42n1: 'Llega a la Fábrica de Chocolate.',
  w43n1: 'Llega a la Torre de los Relojes.',
  w44n1: 'Llega a la Plaza del Carrusel.',
  w45n1: 'Llega al Jardín del Té.',
  w46n1: 'Llega a la Granja Amapola.',
  w47n1: 'Llega al Bosque de Otoño.',
  w48n1: 'Llega a las Colinas de la Luna.',
  w49n1: 'Llega a la Playa de las Cometas.',
  w50n1: 'Llega al Gran Árbol de las Estaciones.',
  r5_gigante: 'Rescata a Bufandín en el Valle Nevado.',
  mec_bola: 'Entra en el Valle Nevado.', mec_carrusel: 'Entra en la Plaza del Carrusel.', mec_tetera: 'Entra en el Jardín del Té.',
  mec_camuflaje: 'Entra en la Estación de los Colados.', mec_orden: 'Entra en el Archivo del Papeleo.',
  mec_grua: 'Entra en la Chatarrería Espacial.', mec_muralla: 'Entra en el Altar de las Runas.',
  mec_charco: 'Entra en el Circuito de los Karts.', mec_horda: 'Entra en la Pradera de la Horda.',
  mec_espejo: 'Entra en el Cielo de las Islas.', mec_serpiente: 'Entra en el Tablero de la Serpiente.',
  mec_torre: 'Entra en el Laberinto de las Torres.', mec_cartas: 'Entra en la Torre del Jefazo.',
  // los compañeros de rescate del espacio (tarea 747)
  r4_planeta: 'Rescata a Nebulín en la Nebulosa de Algodón.', r4_agujero: 'Rescata al Cadete en la Estación Orbital.',
  retosAgujero: 'Mira los retos de un mundo con agujeros.',
  mania_planeta: 'Pelea con el jefe del Planeta de los Anillos.', mania_gemelas: 'Pelea con el jefe de la Estación Orbital.', mania_planetagemelas: 'Pelea con el CEO del Portal de las Constelaciones.',
  // las piezas de los compañeros antes de su mundo (tarea 730)
  pocas_aspa: 'Llega a la Selva de los Tucanes.', pocas_petalo: 'Llega al Oasis del Desierto.', pocas_cohete: 'Llega al Volcán de Gominola.',
  pocas_aspaGrande: 'Llega a la Fábrica de Juguetes.',
  // los escondidos de Duelos y Pesadilla del Mundo Píxel (tarea 723)
  r3_teletransporte: 'Burbuja arcoíris de día en la Cueva de Cristales.',
  r3_lag: 'Burbuja arcoíris de día en el Oasis del Desierto.',
  r3_encoger: 'Burbuja arcoíris de día en la Montaña de la Aurora.',
  r3_doblefila: 'Burbuja arcoíris de día en la Fábrica de Juguetes.',
  r3_pausa: 'Burbuja arcoíris de día en el Salón Recreativo.',
  r3_fotosol: 'Burbuja arcoíris de noche en la Selva de los Tucanes.',
  r3_arranque: 'Burbuja arcoíris de noche en el Volcán de Gominola.',
  r3_guardar: 'Burbuja arcoíris de noche en la Isla del Tesoro.',
  r3_filasverdes: 'Burbuja arcoíris de noche en la Biblioteca Mágica.',
  r3_calorfrio: 'Burbuja arcoíris de noche en el Castillo Píxel.',
  // Compañeros
  amigo: 'Gana al jefe del Jardín y juega con tu equipo.',
  saltosGrande: 'Juega un tablero grande con tu equipo.',
  arcoiris: 'A veces una burbuja brilla. ¡Mira bien!',
  escondidos: 'Rescata a un compañero en un nivel.',
  llegada: 'Gana al jefe del Jardín.',
  llegadaEquipo: 'Toca MI EQUIPO cuando llegue tu equipo.',
  equipoToca: 'Juega un nivel con amigos en tu equipo.',
  equipoLleno: 'Rescata a uno más con el equipo lleno.',
  // Jefes y manías
  zoom: 'Llega al Prado de las Mariposas.',
  nimNivel: 'Juega el nivel 5 en Difícil. ¡Duelo!',
  trucoNim: 'Duelo en Difícil (nivel 15) o en DUELOS.',
  ayudasDuelo: 'Jefe del mundo 2, o duelo en Difícil.',
  dueloTramo: 'Pelea con el jefe del final de un mundo.',
  dueloCruz: 'Pelea con el jefe del Espacio.',
  dueloBarra: 'Pelea con un jefe desde la Pastelería.',
  diagonal: 'Pelea con un jefe del Valle Arcoíris.',
  mania_tope3: 'Pelea con el jefe de la Playa.',
  mania_minimo2: 'Pelea con el jefe del Reino de las nubes.',
  mania_candado: 'Pelea con el jefe del Bosque de hadas.',
  mania_dorada: 'Pelea con el jefe de la Feria.',
  mania_dosfilas: 'Pelea con el jefe del Fondo del mar.',
  mania_duras: 'Pelea con el jefe del Jardín de cerezos.',
  mania_rebrote: 'Pelea con el jefe del Mirador de los Globos.',
  mania_alreves: 'Pelea con el jefe del Campo de Lavanda.',
  // Modos de juego
  modoDificil: 'Acaba un mundo y juégalo de noche.',
  modoPesadilla: 'Acaba un mundo de noche, en difícil.',
  despedidos: 'Juega la Pesadilla con tu equipo.',
  memoria: 'Pasa el nivel 8 y juega a Memoria.',
  relax: 'Toca RELAX en la portada.',
  pareja: 'Toca DUELOS y luego EN PAREJA.',
  crea: 'En Amigos, toca CREA UN NIVEL Y RETA.',
  creaCohete: 'Pon un cohete en tu nivel.',
  dorado: 'Algunos días, mira el camino.',
  diario: 'Toca TABLERO DEL DÍA en la portada.',
  excursion: 'En Compañeros, toca EXCURSIÓN.',
  traje: 'En Compañeros, toca un amigo.',
  casita: 'En Compañeros, toca CASITA.',
  memoriaDificil: 'Juega a Memoria en difícil.',
  raid: 'Pasa el nivel 13 y entra en la raid.',
  raidCerca: 'En la raid, acércate a las burbujas.',
  raidSinToques: 'En la raid, gasta todos tus toques.',
  raidJefe: 'Juega la raid cuando baje el jefe.',
  raidDeposito: 'Entra en la raid de esta semana.',
  raidCaramelo: 'Busca en la raid una burbuja muy dura.',
  raidPinchos: 'Busca en la raid una burbuja que pincha.',
  raidCristal: 'Busca en la raid una burbuja que brilla mucho.',
  raidSorpresa: 'Busca en la raid una burbuja con regalo.',
  raidHielo: 'Busca en la raid una burbuja helada.',
  raidBurbujeante: 'Busca en la raid una burbuja con perlas.',
  raidPetalo: 'Busca en la raid una burbuja con flor.',
  raidMolinillo: 'Busca en la raid una burbuja que da vueltas.',
  raidCohete: 'Busca en la raid una burbuja que sale volando.',
  raidConcha: 'Busca en la raid una burbuja del mar.',
  carrera: 'Pasa el nivel 12 y entra en la carrera.',
  // Retos y pasaporte
  retosMapa: 'Mira arriba en el camino.',
  retos: 'Abre los retos de un mundo.',
  pasaporte: 'Cumple los 3 retos de un mundo.',
  logros: 'Abre Mis logros en tu perfil.',
  // Tienda y regalos
  regaloSeguidos: 'Pasa el nivel 3 y abre tu regalo.',
  sinCorazones: 'Te lo cuento si te quedas sin corazones.',
  bote: 'Recoge los corazones que te manden tus amigos.',
  invitar: 'Abre Amigos y toca INVITAR.',
  llenarDia: 'Llena con monedas y vuelve a quedarte sin corazones.',
  pase: 'Pasa el nivel 9 y abre el pase.',
  hucha: 'Pasa el nivel 6 y abre la hucha.',
  tienda: 'Abre la tienda.',
  // Tus pops (tarea 708)
  popNuevo: 'Gana el último nivel de un mundo.',
  popsBiblioteca: 'Abre la pestaña Pops de la tienda.',
});
if (typeof module !== 'undefined') module.exports = PP_AGENDA_PISTAS;

;
// Fans of Pop · LA AGENDA DE LOLA (dominio puro; tarea 588): qué páginas están destapadas y cuáles son nuevas. Sin SAVE, reloj, azar ni DOM.
// El estado guardado es { saltadas, leidas }: `saltadas[k]` = Lola habría explicado k pero el jugador tenía los consejos apagados;
// `leidas[k]` = esa página nueva ya se abrió. Lo que Lola ya dijo (SAVE.tuto, los `vistos`) está sabido pero no es «nuevo».
// Los datos (capítulos y páginas) son de js/comun/agenda/agenda-datos.js. Todo lo devuelto va congelado.
'use strict';
const PP_AGENDA_R = (() => {
  const f = Object.freeze;
  const marcas = o => f(Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, v]) => v === true)));
  const estadoVacio = () => f({ saltadas: f({}), leidas: f({}) });
  // estado válido a partir de lo guardado (puede faltar, venir sin claves o con tipos raros)
  const normaliza = e => (e && typeof e === 'object' ? f({ saltadas: marcas(e.saltadas), leidas: marcas(e.leidas) }) : estadoVacio());
  const sabida = (pagina, vistos, estado) => {
    const v = vistos || {};
    return !!(v[pagina.k] || (pagina.tambien || []).some(x => v[x]) || (estado && estado.saltadas && estado.saltadas[pagina.k]));
  };
  const con = (estado, lista, k) => {
    const e = normaliza(estado);
    return e[lista][k] ? e : f({ ...e, [lista]: f({ ...e[lista], [k]: true }) });
  };
  const apuntaSaltada = (estado, k) => con(estado, 'saltadas', k);
  const lee = (estado, k) => con(estado, 'leidas', k);
  const esNueva = (k, estado) => !!(estado.saltadas[k] && !estado.leidas[k]);
  const paginasDe = datos => datos.flatMap(c => c.paginas);
  const nuevas = (datos, vistos, estado) => {
    const e = normaliza(estado);
    return f(paginasDe(datos).filter(p => esNueva(p.k, e)).map(p => p.k));
  };
  const capitulo = (c, vistos, e, primera) => {
    const sabidas = c.paginas.filter(p => sabida(p, vistos, e)).length;
    return f({
      id: c.id, titulo: c.titulo, icono: c.icono, color: c.color, total: c.paginas.length, sabidas,
      nuevas: c.paginas.filter(p => esNueva(p.k, e)).length, tapado: sabidas === 0, primera,
    });
  };
  const pagina = (c, p, vistos, e, n) => f({
    k: p.k, cap: c.id, capTitulo: c.titulo, titulo: p.titulo, icono: p.icono, color: c.color,
    sabida: sabida(p, vistos, e), nueva: esNueva(p.k, e), n,
  });
  const vista = (datos, vistos, estado) => {
    const e = normaliza(estado), paginas = [];
    const capitulos = datos.map(c => {
      const primera = paginas.length;   // índice 0-based, en `paginas` de la vista, de la primera página del capítulo
      c.paginas.forEach(p => paginas.push(pagina(c, p, vistos, e, paginas.length + 1)));
      return capitulo(c, vistos, e, primera);
    });
    return f({ total: paginas.length, sabidas: paginas.filter(p => p.sabida).length, capitulos: f(capitulos), paginas: f(paginas) });
  };
  // el aviso del librito del mapa cuando hay páginas nuevas (tarea 819, opción B de Pepins 11-12-2026): el número que lleva
  // su círculo rojo ('' sin nuevas; más de 9 se queda en '9+') y su saltito, cada SALTO_CADA_MS: cuánto sube, de 0 a 1, en el instante `ms`
  const SALTO_CADA_MS = 2000, SALTO_DURA = 0.3;
  const numeroAviso = n => (n > 9 ? '9+' : n > 0 ? String(n) : '');
  const salto = ms => {
    const k = (((ms % SALTO_CADA_MS) + SALTO_CADA_MS) % SALTO_CADA_MS) / SALTO_CADA_MS;
    return k < SALTO_DURA ? Math.sin((k / SALTO_DURA) * Math.PI) : 0;
  };
  const claves = datos => f(paginasDe(datos).flatMap(p => [p.k, ...(p.tambien || [])]));
  return f({ estadoVacio, normaliza, sabida, apuntaSaltada, lee, nuevas, vista, claves, numeroAviso, salto });
})();
if (typeof module !== 'undefined') module.exports = PP_AGENDA_R;

;
// Fans of Pop · LA AGENDA DE LOLA en el juego (aplicación; tarea 588, Pepins 05-12-2026): lo guardado en
// SAVE.agenda ({ saltadas, leidas }: js/comun/agenda/agenda-reglas.js), el librito de arriba a la derecha del camino con su aviso (número de páginas nuevas y saltito, tarea 819),
// y qué pasa cuando Lola se calla porque el jugador apagó sus consejos (el aviso 'pp-lola-callada' de js/comun/pantallas/lola.js):
// esa página se destapa igual y queda como NUEVA hasta que se abre. La ventana del diario es de js/comun/agenda/agenda-vista.js.
// · vista() · hayNueva() · lee(k) · botonMapa(c, x, y, {lado, etiqueta}): lo pinta y apunta su toque en PP_BOTONES_MAPA (js/comun/camino/mapa.js).
'use strict';
const PP_AGENDA = (() => {
  const R = PP_AGENDA_R;
  const estado = () => R.normaliza(SAVE.agenda);
  // los capítulos que van tras un interruptor (entorno.js): Amigos (bote e invitar) hasta que se abra la tarea 756, y el Espacio Profundo solo en pruebas hasta la tarea 755
  const ABIERTO = Object.freeze({ bote: () => ppAmigosBote(), espacio: () => ppEsPruebas(), pueblo: () => ppEsPruebas(), fans: () => ppEsPruebas(), pops: () => PP_POPS_JUEGO.activo() });
  // y las páginas sueltas de lo que aún es solo de pruebas: el modo Relax (tarea 964), el nivel dorado (966) el tablero del día (963) las excursiones (960) los gorros (965) y la casita (959)
  const PRUEBAS = Object.freeze(['relax', 'crea', 'creaCohete', 'pareja', 'dorado', 'diario', 'excursion', 'traje', 'casita', 'logros']);
  const sinPruebas = c => (ppEsPruebas() || !c.paginas.some(g => PRUEBAS.includes(g.k)) ? c : { ...c, paginas: c.paginas.filter(g => !PRUEBAS.includes(g.k)) });
  const datos = () => PP_AGENDA_DATOS.filter(c => !c.solo || (ABIERTO[c.solo] ? ABIERTO[c.solo]() : false)).map(sinPruebas);
  const vista = () => R.vista(datos(), SAVE.tuto, estado());
  const algunaNueva = () => R.nuevas(datos(), SAVE.tuto, estado()).length > 0;
  const hayNueva = algunaNueva;
  const guarda = e => { SAVE.agenda = { saltadas: { ...e.saltadas }, leidas: { ...e.leidas } }; ppGuarda(); };
  // abrir una página nueva la apaga
  function lee(k) {
    const e = estado();
    if (e.saltadas[k] && !e.leidas[k]) guarda(R.lee(e, k));
  }
  // Lola iba a explicar `k` con los consejos apagados: si la página no estaba sabida, se apunta como nueva
  function alCallarLola(k) {
    const pag = PP_AGENDA_DATOS.flatMap(c => c.paginas).find(p => p.k === k || p.tambien.includes(k));
    if (!pag || R.sabida(pag, SAVE.tuto, estado())) return;
    guarda(R.apuntaSaltada(estado(), pag.k));
  }
  hook('pp-lola-callada', alCallarLola);

  // el librito del camino: el dibujo de Yoshi (ag-boton, tarea 592, la A que eligió Pepins el 05-12-2026; herramientas/comfyui/pop/preparar_agenda.py),
  // que se pide la primera vez que se pinta; hasta que llega, el librito rosa por código de la tarea 588. Se balancea un poco
  let pedido = false;
  function libroYoshi() {
    if (!pedido) { pedido = true; ppCargaUna('ag-boton', ppDibujoRuta('ag-boton'), () => new Image()).then(ok => { if (!ok) pedido = false; }); }   // si no llegó, se pide en el siguiente pintado
    return PP_IMG['ag-boton'];
  }
  function pintaLibroCodigo(c) {
    c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-14, -24, 34, 48, 6); c.fill();   // las hojas, asomando por la derecha
    c.fillStyle = '#ff4f9a'; c.beginPath(); c.roundRect(-24, -27, 40, 54, 8); c.fill();   // el lomo
    c.fillStyle = '#ff9cc8'; c.beginPath(); c.roundRect(-19, -27, 37, 54, 8); c.fill();
    c.lineWidth = 3; c.strokeStyle = '#b8236a'; c.stroke();
    c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeStyle = '#fff'; c.beginPath(); c.roundRect(-14, -22, 27, 44, 5); c.stroke(); c.setLineDash([]);   // la costura
    c.fillStyle = '#ffe36e'; c.fillRect(-3, -27, 7, 54);   // la cinta
    c.fillStyle = '#ff4f6e'; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-14, -4, -8, -14, 0, -7); c.bezierCurveTo(8, -14, 14, -4, 0, 6); c.fill();
  }
  function pintaLibro(c, x, y, t, lado) {
    const im = libroYoshi();
    c.save(); c.translate(x, y); c.rotate(0.06 * Math.sin(t / 700));
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';   // los caminos píxel lo dejan apagado
    if (im) { const h = lado, w = h * im.width / im.height; c.drawImage(im, -w / 2, -h / 2, w, h); } else { c.scale(lado / 54, lado / 54); pintaLibroCodigo(c); }   // el de código mide 54 de alto
    c.restore();
  }
  // lo pinta en (x, y) y apunta su toque; lado = alto del dibujo; etiqueta = false para no escribir «Agenda» debajo
  // con páginas nuevas: círculo rojo con cuántas son, y el librito salta (tarea 819, opción B de Pepins 11-12-2026); los regalos listos de la barra suman (tarea 823)
  const SALTO_PX = 14;
  function pintaAviso(c, x, y, n) {
    c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(x, y, 14, 0, Math.PI * 2); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    ppTexto(c, n, x, y + 1, n.length > 1 ? 14 : 18, '#fff', 'center', '#c4161c');
  }
  function botonMapa(c, x, y, { lado = 60, etiqueta = true } = {}) {
    const t = performance.now();
    const n = R.numeroAviso(R.nuevas(datos(), SAVE.tuto, estado()).length + PP_AGENDA_REGALOS.listos()), dy = n ? -SALTO_PX * R.salto(t) : 0;
    pintaLibro(c, x, y + dy, t, lado);
    if (n) pintaAviso(c, x + lado * 0.38, y - lado * 0.42 + dy, n);
    if (etiqueta) ppTexto(c, tr('Agenda'), x, y + lado / 2 + 8, 16, '#b8236a', 'center', '#fff');
    PP_BOTONES_MAPA.push({ x, y, r: Math.max(28, lado / 2), f: () => PP_AGENDA_VISTA.abre() });
  }
  return Object.freeze({ vista, hayNueva, lee, alCallarLola, botonMapa });
})();

;
// Fans of Pop · LOS REGALOS DE LA AGENDA DE LOLA (dominio puro; tarea 823, opción B «barra con un regalo cada 10 páginas» de Pepins, 11-12-2026):
// qué tramos tiene la barra, cuáles están listos para recoger y qué se da al recogerlos. Sin SAVE, reloj, azar ni DOM.
// · tramos(total, cfg): un tramo cada cfg.cada páginas (sus premios van por turnos de cfg.premios) y el cofre al completar la agenda (`k` 'fin').
// · cuenta(vista): las páginas que cuentan, las destapadas menos las saltadas sin abrir (tarea 813): una saltada cuenta al abrirla.
// · barra(total, cuenta, recogidos, cfg): los tramos con `hecho` y `listo`, y la lista de los listos. · ventana(barra, max): los que se ven.
// · recoge(recogidos, ks) · suma(premios).
// `recogidos` es lo guardado ({ '10': true, fin: true }); el cofre se da una sola vez aunque luego se abran capítulos nuevos.
'use strict';
const PP_AGENDA_REGALOS_R = (() => {
  const f = Object.freeze;
  const FIN = 'fin';
  const marcas = o => f(Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, v]) => v === true)));
  function tramos(total, cfg) {
    if (!(total > 0) || !(cfg.cada > 0) || !cfg.premios.length) return f([]);
    const lista = [];
    for (let n = cfg.cada; n < total; n += cfg.cada) lista.push(f({ k: String(n), n, premio: cfg.premios[lista.length % cfg.premios.length], cofre: false }));
    lista.push(f({ k: FIN, n: total, premio: cfg.cofre, cofre: true }));
    return f(lista);
  }
  const cuenta = vista => vista.paginas.filter(p => p.sabida && !p.nueva).length;
  function barra(total, n, recogidos, cfg) {
    const r = marcas(recogidos);
    const lista = tramos(total, cfg).map(t => f({ ...t, hecho: !!r[t.k], listo: !r[t.k] && n >= t.n }));
    return f({ total, cuenta: n, tramos: f(lista), listos: f(lista.filter(t => t.listo)) });
  }
  // lo que cabe en la barra del móvil: `max` tramos desde el último recogido (el primero sin recoger, si no hay ninguno) más el cofre, repartidos
  // a lo ancho (`pos`, de 0 a 100) y cuánto se llena (`lleno`, de 0 a 100) según las páginas entre un tramo y el siguiente
  function ventana(B, max = 5) {
    const normales = B.tramos.filter(t => !t.cofre), cofre = B.tramos.filter(t => t.cofre);
    const primero = normales.findIndex(t => !t.hecho), desde = Math.max(0, Math.min((primero < 0 ? normales.length : primero) - 1, normales.length - max));
    const lista = [...normales.slice(desde, desde + max), ...cofre];
    if (!lista.length) return f({ tramos: f([]), lleno: 0 });
    const pos = i => (lista.length > 1 ? 10 + (90 * i) / (lista.length - 1) : 100);
    const tramos = lista.map((t, i) => f({ ...t, pos: pos(i) }));
    const antes = desde > 0 ? normales[desde - 1].n : 0;
    let lleno = B.cuenta >= lista[0].n ? 100 : (pos(0) * Math.max(0, B.cuenta - antes)) / (lista[0].n - antes);
    for (let i = 0; i < lista.length - 1; i++) {
      if (B.cuenta >= lista[i].n && B.cuenta < lista[i + 1].n) lleno = pos(i) + ((pos(i + 1) - pos(i)) * (B.cuenta - lista[i].n)) / (lista[i + 1].n - lista[i].n);
    }
    return f({ tramos: f(tramos), lleno: Math.max(0, Math.min(100, lleno)) });
  }
  const recoge = (recogidos, ks) => f({ ...marcas(recogidos), ...Object.fromEntries(ks.map(k => [k, true])) });
  // varios premios en uno ({ monedas, perlas, infinitas, ayudas }), para entregarlos de golpe
  function suma(premios) {
    const t = { monedas: 0, perlas: 0, infinitas: 0, ayudas: {} };
    for (const p of premios) {
      for (const k of ['monedas', 'perlas', 'infinitas']) t[k] += p[k] || 0;
      for (const a in p.ayudas || {}) t.ayudas[a] = (t.ayudas[a] || 0) + p.ayudas[a];
    }
    return f({ ...t, ayudas: f(t.ayudas) });
  }
  return f({ FIN, tramos, cuenta, barra, ventana, recoge, suma, normaliza: marcas });
})();
if (typeof module !== 'undefined') module.exports = PP_AGENDA_REGALOS_R;

;
// Fans of Pop · LOS REGALOS DE LA AGENDA DE LOLA en el juego (aplicación y su trozo de ventana; tarea 823, opción B de Pepins 11-12-2026,
// boceto /mnt/project-files/pop-agenda-regalos/opciones.png): una barra arriba del índice de la agenda con un regalo cada 10 páginas y un cofre
// al completarla. Un regalo listo lleva su punto rojo (y suma en el aviso del librito del mapa); tocarlo abre un globo con lo que trae y ¡RECOGER!,
// que entrega de golpe todos los listos. Las reglas, js/comun/agenda/agenda-regalos-reglas.js; los premios, PP_CFG.agendaRegalos; lo recogido, SAVE.agendaRegalos.
// Para todos desde el 11-12-2026 (Pepins lo probó en la alfa y eligió «Abrir a todos»; antes, solo en pruebas).
// · barra() · listos() · html() · engancha(t, repinta) · logros()
'use strict';
const PP_AGENDA_REGALOS = (() => {
  const R = PP_AGENDA_REGALOS_R;
  function barra() {
    const V = PP_AGENDA.vista();
    return R.barra(V.total, R.cuenta(V), SAVE.agendaRegalos, PP_CFG.agendaRegalos);
  }
  const listos = () => barra().listos.length;
  const icono = t => {
    if (t.cofre) return 'i-cofre';
    const p = t.premio, ay = Object.keys(p.ayudas || {});
    if (ay.length === 1 && !p.monedas) return (PP_CFG.ayudas[ay[0]] && PP_CFG.ayudas[ay[0]].icono) || 'i-' + ay[0];
    return ay.length ? 'i-regalo' : p.infinitas ? 'i-infinito' : 'i-moneda';
  };
  const img = k => `<img src="${ppDibujoRuta(k)}" alt="">`;
  const paso = t => `<button type="button" class="pp-agr-paso${t.hecho ? ' pp-agr-hecho' : ''}${t.listo ? ' pp-agr-listo' : ''}${t.cofre ? ' pp-agr-cofre' : ''}"
    style="left:${t.pos}%" data-agr="${t.k}" ${t.listo ? '' : 'tabindex="-1"'}>${img(icono(t))}${t.hecho ? '<i>✓</i>' : ''}<span>${t.n}</span></button>`;
  // la barra, con su cuenta encima: los tramos que caben (R.ventana) y el cofre; vacía si no hay páginas
  function html() {
    const B = barra(), W = R.ventana(B);
    if (!W.tramos.length) return '';
    return `<div class="pp-agr"><div class="pp-agr-t">${tr('{n} de {t} páginas', { n: B.cuenta, t: B.total })}</div>
      <div class="pp-agr-pista"><div class="pp-agr-lleno" style="width:${W.lleno}%"></div>${W.tramos.map(paso).join('')}</div></div>`;
  }
  const titulo = L => (L.length > 1 ? tr('¡Tus regalos!') : L[0].cofre ? tr('¡Agenda completa!') : tr('¡{n} páginas!', { n: L[0].n }));
  // entrega todos los listos de golpe; `repinta` vuelve a pintar la agenda
  function recoge(repinta) {
    const L = barra().listos;
    if (!L.length) return;
    for (const t of L) ppDaPremio(t.premio, { motivo: 'agenda', clave: 'agenda:' + t.k });   // uno a uno: cada uno con su clave para el servidor (sus perlas)
    SAVE.agendaRegalos = { ...R.recoge(SAVE.agendaRegalos, L.map(t => t.k)) };
    ppGuarda(); play('ppPremio'); ppVibra([20, 30, 20]);
    repinta();
  }
  function globo(t, repinta) {
    const L = barra().listos;
    if (!L.length || t.querySelector('.pp-agr-globo')) return;
    const g = document.createElement('div'); g.className = 'pp-agr-globo';
    const marco = L.some(x => x.cofre) ? `<p class="pp-agr-marco">${tr('¡Y el marco «Agenda de Lola» para tu perfil!')}</p>` : '';   // el cofre trae además el marco
    g.innerHTML = `<b>${titulo(L)}</b>${ppPremioCandyHtml(R.suma(L.map(x => x.premio)), 34)}${marco}${img('sl-lola').replace('<img', '<img class="pp-agr-lola"')}`;
    g.appendChild(ppBoton(tr('¡RECOGER!'), 'pp-btn', () => recoge(repinta)));
    t.appendChild(g);
  }
  function engancha(t, repinta) {
    t.querySelectorAll('.pp-agr-listo').forEach(b => { b.onclick = () => { play('select'); globo(t, repinta); }; });
  }
  // el marco «Agenda de Lola» (tarea 823) es de quien recogió el cofre: el logro 'agenda' del perfil (js/comun/coleccion/perfil-juego.js)
  const logros = () => (R.normaliza(SAVE.agendaRegalos)[R.FIN] ? { agenda: true } : {});
  return Object.freeze({ barra, listos, html, engancha, logros });
})();

;
// Fans of Pop · LA AGENDA DE LOLA, la ventana (adaptador de pantalla; tarea 588, estilo A «diario de tela» elegido por Pepins el 05-12-2026:
// /mnt/project-files/tarea-588/bocetos-estilos.png). Un diario rosa a pantalla completa: el índice con los 7 capítulos y una pestaña de color por
// capítulo en el borde y, arriba, la barra de regalos (tarea 823: js/comun/agenda/agenda-regalos.js); cada página, el dibujo y la frase de Lola (la misma de PP_TUTO); lo que aún no has descubierto, en un sobre cerrado.
// Tapa, cinta washi y sobre son el arte de Yoshi (ag-*, tarea 592, herramientas/comfyui/pop/preparar_agenda.py).
// Se pasa de página con las flechas o deslizando. Qué está destapado lo dice PP_AGENDA (js/comun/agenda/agenda-juego.js); el estilo, css/agenda.css.
// · abre(i, volver): i = número de página (0 = la primera) o null para el índice; volver = adónde va la X (ppCierra, u Opciones).
'use strict';
const PP_AGENDA_VISTA = (() => {
  const S = { i: null, volver: null };
  const img = (k, clase) => `<img class="${clase}" src="${ppDibujoRuta(k)}" alt="">`;
  const lola = texto => `<div class="pp-ag-lola">${img('sl-lola', 'pp-ag-lola-cara')}<p class="pp-ag-bocadillo">${texto}</p></div>`;
  const frase = k => tr(PP_TUTO[k][0].t);
  const pista = k => (PP_AGENDA_PISTAS[k] ? `<b>${tr('Pista:')}</b> ${tr(PP_AGENDA_PISTAS[k])}` : tr('¡Aún no te lo he contado!'));   // la pista de una página tapada (tarea 652)

  // la primera fila del índice: la Torre del CEO, con un piso por región (tarea 619; Pepins, 09-12-2026)
  const torre = () => `<button type="button" class="pp-ag-cap pp-ag-torre"><img class="pp-ag-cap-ico" src="${ppDibujoRuta('to-torre')}" alt="">
        <span>${tr('La Torre Interdimensional')}</span><b>${tr('{n} pisos', { n: Math.ceil(PP_MUNDOS.length / PP_HISTORIA.POR) })}</b></button>`;
  function indice(V) {
    const fila = (c, n) => {
      const nombre = c.tapado ? '¿¿¿ ??? ???' : tr(c.titulo), cuenta = c.tapado ? tr('tapado') : `${c.sabidas}/${c.total}`;
      return `<button type="button" class="pp-ag-cap${c.tapado ? ' pp-ag-tapado' : ''}${c.nuevas ? ' pp-ag-nueva' : ''}" data-cap="${n}">
        ${img(c.tapado ? 'i-cofre' : c.icono, 'pp-ag-cap-ico')}<span>${nombre}</span><b>${cuenta}</b></button>`;
    };
    const regalos = PP_AGENDA_REGALOS.html();   // la barra de regalos (tarea 823), que ya lleva la cuenta de páginas
    return `<div class="pp-ag-titulo">${tr('La agenda de Lola')}</div><p class="pp-ag-sub">${tr('Todo lo que te he enseñado')}</p>${regalos}
      <div class="pp-ag-lista">${torre()}${V.capitulos.map(fila).join('')}</div>
      ${regalos ? '' : `<p class="pp-ag-cuenta">${tr('Has descubierto {n} de {t} páginas', { n: V.sabidas, t: V.total })}</p>`}`;
  }
  function pagina(p) {
    const cabeza = `<div class="pp-ag-capnom" style="--c:${p.color}">${tr(p.capTitulo)}</div>`;
    if (!p.sabida) {
      return `${cabeza}<div class="pp-ag-pagtit">¿¿¿ ??? ???</div>
        <div class="pp-ag-sobre">${img('ag-sobre', 'pp-ag-sobre-img')}<b>${tr('Página secreta')}</b></div>
        <p class="pp-ag-pista">${tr('Sigue jugando para descubrirla.')}</p>${lola(pista(p.k))}`;
    }
    return `${cabeza}<div class="pp-ag-pagtit">${tr(p.titulo)}${p.nueva ? `<span class="pp-ag-nuevo">${tr('¡NUEVA!')}</span>` : ''}</div>
      <div class="pp-ag-dibujo">${img(p.icono, 'pp-ag-pegatina')}</div>${lola(frase(p.k))}`;
  }
  function pie(V) {
    if (S.i === null) return '';
    return `<div class="pp-ag-pie"><button type="button" class="pp-ag-flecha" data-ir="-1" aria-label="${tr('Anterior')}">&lt;</button>
      <div class="pp-ag-centro"><span>${tr('página {n} de {t}', { n: S.i + 1, t: V.total })}</span>
      <button type="button" class="pp-ag-indice">${tr('ÍNDICE')}</button></div>
      <button type="button" class="pp-ag-flecha" data-ir="1" aria-label="${tr('Siguiente')}">&gt;</button></div>`;
  }
  // las pestañas se reparten en el alto del libro, así caben todas aunque haya más capítulos (tarea 778: con 10 se salían por abajo)
  const pestanas = (V, actual) => `<div class="pp-ag-pests">${V.capitulos.map((c, n) =>
    `<button type="button" class="pp-ag-pest${c.id === actual ? ' pp-ag-pest-on' : ''}${c.nuevas ? ' pp-ag-pest-nueva' : ''}" data-cap="${n}" style="--c:${c.color}" aria-label="${c.tapado ? '' : tr(c.titulo)}"></button>`).join('')}</div>`;

  function ve(i) { play('select'); S.i = i; pinta(); }
  function engancha(t, V) {
    t.querySelectorAll('[data-cap]').forEach(b => { b.onclick = () => ve(V.capitulos[+b.dataset.cap].primera); });
    t.querySelectorAll('[data-ir]').forEach(b => { b.onclick = () => ve((S.i + +b.dataset.ir + V.total) % V.total); });
    const ind = t.querySelector('.pp-ag-indice'); if (ind) ind.onclick = () => ve(null);
    PP_AGENDA_REGALOS.engancha(t, pinta);
    const tor = t.querySelector('.pp-ag-torre'); if (tor) tor.onclick = () => { play('select'); const v = S.volver; ppHistoriaTorre(() => abre(null, v)); };   // al seguir, vuelve al índice
    const libro = t.querySelector('.pp-ag-libro'); let x0 = null;   // deslizar el dedo pasa de página
    libro.onpointerdown = e => { x0 = e.clientX; };
    libro.onpointerup = e => { if (x0 === null || S.i === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) ve((S.i + (dx < 0 ? 1 : -1) + V.total) % V.total); };
  }
  function pinta() {
    const V = PP_AGENDA.vista(), p = S.i === null ? null : V.paginas[S.i];
    const pest = pestanas(V, p ? p.cap : null);
    const t = ppAbre(`<div class="pp-ag-tapa"></div><div class="pp-ag-libro">${img('ag-washi', 'pp-ag-washi')}${img('ag-washi', 'pp-ag-washi pp-ag-washi2')}${pest}
      <div class="pp-ag-hoja">${p ? pagina(p) : indice(V)}</div></div>${S.i === null ? img('pg-unicornio', 'pp-ag-adorno pp-ag-adorno1') + img('pg-cupcake', 'pp-ag-adorno pp-ag-adorno2') : ''}${pie(V)}`);
    t.classList.add('pp-agenda');
    ppBotonVolver(t, () => { const f = S.volver || ppCierra; S.volver = null; f(); }, { tema: 'tienda', titulo: tr('La agenda de Lola') });
    engancha(t, V);
    if (p && p.nueva) PP_AGENDA.lee(p.k);
  }
  function abre(i = null, volver = ppCierra) { S.i = i; S.volver = volver; pinta(); }
  return Object.freeze({ abre });
})();

;
// Fans of Pop · CARRERA DE GLOBOS (ventana; tarea 125, ADR 309, boceto B elegido por Pepins el 05-12-2026): el botón del lateral del
// camino y la ventana: arriba el cielo con tu globo y tus 4 vecinos en grande; debajo la clasificación de los 10; pegatinas de ánimo,
// ¡A JUGAR! y Lola narrando. Pantalla completa (tarea 866, opción D de Pepins, 13-12-2026): arriba una tira con los 5 primeros (solo los que
// cobran premio, Pepins 16-12-2026) con su puesto, sus puntos y el premio que se llevarían (Pepins, 14-12-2026), y el cielo con tus vecinos en grande. Al acabar, el podio de galletas y la cesta de picnic con el premio. Estilo: css/carrera.css.
// Dibujos de Yoshi (img-liso/ca-*, elegidos por Pepins el 05-12-2026; herramientas/comfyui/pop/pedidos_carrera.py); los globos son los de la Feria.
'use strict';
const PP_CARRERA_VISTA = (() => {
  const J = () => PP_CARRERA_JUEGO, R = PP_CARRERA;
  const COLORES = ['celeste', 'amarillo', 'menta', 'naranja', 'rosa'];
  // un dibujo de Yoshi de la carrera (img-liso/ca-<k>.png)
  const dibujoCa = (k, clase, px) => `<img class="${clase}" src="${ppDibujoRuta('ca-' + k)}" alt=""${px ? ` style="width:${px}px"` : ''}>`;
  // las pegatinas de ánimo
  const PEGATINAS = Object.freeze(['corazon', 'estrella', 'risa', 'flor']);
  const pegatina = (k, px) => dibujoCa('peg-' + k, 'pp-carrera-peg', px);

  const nombre = id => (id === 'tu' ? tr('Tú') : tr((J().empleado(id) || { nombre: id }).nombre));
  const dibujo = id => (id === 'tu' ? 'sl-' + ((PP_P && PP_P.equipo && PP_P.equipo[0]) || 'bunny') : 'sl-' + ((J().empleado(id) || { dibujo: 'becario' }).dibujo));
  const color = (C, id) => (id === 'tu' ? 'rosa' : COLORES[C.estado.ids.indexOf(id) % 4]);
  const chapa = id => (id === 'tu' ? '' : ` <b class="pp-carrera-ceo">${tr('CEO')}</b>`);

  // un globo del cielo: el globo de la Feria, el compañero colgando y su nombre
  const subida = fila => (1 + (fila.puntos / R.REGLAS.meta) * 50) + '%';
  // `desde` (solo en tu globo): los puntos que tenías la última vez que miraste; el globo sale de ahí y sube hasta su sitio
  function globo(C, fila, k, desde) {
    const el = document.createElement('div');
    el.className = 'pp-carrera-globo' + (fila.id === 'tu' ? ' pp-tu' : '');
    el.style.left = (3 + k * 19.5) + '%';
    el.style.bottom = desde == null ? subida(fila) : subida({ puntos: desde });
    if (desde != null) {
      el.classList.add('pp-sube');
      requestAnimationFrame(() => requestAnimationFrame(() => { el.style.bottom = subida(fila); }));
    }
    el.innerHTML = ppFeriaGloboHtml(color(C, fila.id));
    el.appendChild(ppMiniatura(dibujo(fila.id), fila.id === 'tu' ? 84 : 68));
    el.insertAdjacentHTML('beforeend', `<span class="pp-carrera-nombre">${nombre(fila.id)}</span>`);
    el.dataset.id = fila.id;
    return el;
  }
  function cielo(C, clasif, desde) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-cielo';
    caja.innerHTML = `<div class="pp-carrera-nube">${dibujoCa('nube', 'pp-carrera-nube-img')}<span>${tr('¡Merienda en la nube!')} · ${R.REGLAS.meta}</span></div>`;
    const ver = R.vecinos(clasif);
    ver.forEach((id, k) => caja.appendChild(globo(C, clasif.find(x => x.id === id), k, id === 'tu' ? desde : null)));
    return caja;
  }
  // el premio de un puesto, grande y en columna: las monedas y, justo debajo, el regalo con sus ayudas (salen al azar al cobrar)
  function premioHtml(puesto) {
    const P = R.PREMIOS[puesto - 1];
    if (!P) return '';
    return `<span class="pp-carrera-premio"><span>${ppIcono('i-moneda', 22)}${P.monedas}</span>${P.ayudas ? `<span class="pp-carrera-regalo">${ppIcono('i-regalo', 22)}x${P.ayudas}</span>` : ''}</span>`;
  }
  // qué puede traer el regalo: una ayuda al azar de estas
  function queTrae() {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-trae';
    caja.innerHTML = `<span>${tr('El regalo trae una ayuda al azar:')}</span>` + R.AYUDAS.map(k => ppIconoAyuda(k, 26)).join('');
    return caja;
  }
  // la tira de arriba: solo los 5 primeros (los que cobran premio), con su puesto, sus puntos y su premio; el resto, en la lista del final
  function tira(clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-tira';
    for (const x of clasif.slice(0, R.REGLAS.premiados)) {
      const c = document.createElement('div');
      c.className = 'pp-carrera-cara' + (x.id === 'tu' ? ' pp-tu' : '') + (x.puesto <= R.REGLAS.premiados ? ' pp-cobra' : '');
      c.innerHTML = `<b>${tr('{p}.º', { p: x.puesto })}</b>`;
      c.appendChild(ppMiniatura(dibujo(x.id), 30));
      c.insertAdjacentHTML('beforeend', `<span>${x.puntos}/${R.REGLAS.meta}</span>${premioHtml(x.puesto)}`);
      caja.appendChild(c);
    }
    return caja;
  }
  // la clasificación de los 10, con la barra de cada uno; los 5 primeros con el número naranja (premio)
  function lista(C, clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-lista';
    for (const x of clasif) {
      const fila = document.createElement('div');
      fila.className = 'pp-carrera-fila' + (x.id === 'tu' ? ' pp-tu' : '') + (x.puesto <= R.REGLAS.premiados ? ' pp-cobra' : '');
      fila.innerHTML = `<span class="pp-carrera-num">${x.puesto}</span>`;
      fila.appendChild(ppMiniatura(dibujo(x.id), 28));
      fila.insertAdjacentHTML('beforeend', `<span class="pp-carrera-quien">${nombre(x.id)}${chapa(x.id)}</span>`
        + `<span class="pp-carrera-barra"><i style="width:${(x.puntos / R.REGLAS.meta) * 100}%"></i></span><span class="pp-carrera-pts">${x.puntos}/${R.REGLAS.meta}</span>`);
      caja.appendChild(fila);
    }
    return caja;
  }
  // el botón del podio (en el cielo, arriba a la izquierda): abre y cierra encima del cielo la clasificación entera
  function botonPodio(cielo, C, clasif) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-carrera-podio-btn';
    b.innerHTML = `${dibujoCa('podio', 'pp-carrera-podio-ico')}<span>${tr('Clasificación')}</span>`;
    b.onclick = () => {
      play('select');
      const abierta = cielo.querySelector('.pp-carrera-tabla');
      if (abierta) { abierta.remove(); return; }
      const tabla = document.createElement('div'); tabla.className = 'pp-carrera-tabla';
      tabla.appendChild(lista(C, clasif));
      tabla.appendChild(ppBoton(tr('Cerrar'), 'pp-btn pp-carrera-cerrar', () => { play('select'); tabla.remove(); }));
      cielo.appendChild(tabla);
    };
    return b;
  }
  // Lola, abajo, con su frase
  function lola(texto) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-lola';
    caja.appendChild(ppMiniatura('sl-lola', 60));
    caja.insertAdjacentHTML('beforeend', `<p>${texto}</p>`);
    return caja;
  }
  const frase = (C, clasif) => {
    const r = PP_CARRERA_NARRA.dice({ clasif, ultimos: C.ultimos || [], fin: J().fin(), nombre: id => nombre(id), excusas: PP_CARRERA_DATOS.EXCUSAS.map(e => tr(e)) });
    return tr(r.t, r.v);
  };
  // las pegatinas: al tocar una, vuela hasta un rival de los que se ven y Lola dice que le ha gustado
  function animo(t, C, clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-animo';
    caja.innerHTML = `<span>${tr('Ánimo:')}</span>`;
    for (const k of PEGATINAS) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-carrera-pegatina'; b.innerHTML = pegatina(k, 30);
      b.setAttribute('aria-label', tr('Mandar ánimo'));
      b.onclick = () => manda(t, k);
      caja.appendChild(b);
    }
    return caja;
  }
  function manda(t, k) {
    const rivales = [...t.querySelectorAll('.pp-carrera-globo:not(.pp-tu)')];
    if (!rivales.length) return;
    play('ppPop', 0);
    const g = rivales[Math.floor(Math.random() * rivales.length)];
    const p = document.createElement('span'); p.className = 'pp-carrera-vuela'; p.innerHTML = pegatina(k, 34);
    g.appendChild(p); setTimeout(() => p.remove(), 1400);
    const txt = t.querySelector('.pp-carrera-lola p');
    if (txt) txt.textContent = tr('¡A {nombre} le ha encantado!', { nombre: nombre(g.dataset.id) });
  }
  // el final: el podio de galletas de Yoshi con los 3 primeros de la clasificación encima de su montón (el 1.º en medio)
  function podio(clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-podio';
    caja.innerHTML = dibujoCa('podio', 'pp-carrera-podio-img');
    clasif.slice(0, 3).forEach((x, k) => {
      const g = document.createElement('div'); g.className = 'pp-carrera-galleta pp-p' + (k + 1);
      g.appendChild(ppMiniatura(dibujo(x.id), k ? 50 : 62));
      g.insertAdjacentHTML('beforeend', `<span class="pp-carrera-nombre">${tr('{p}.º', { p: k + 1 })} ${nombre(x.id)}</span>`);
      caja.appendChild(g);
    });
    return caja;
  }
  // la cesta de picnic de Yoshi con tu premio dentro
  function cesta(p) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-cesta';
    const cosas = [p.monedas ? ppMonedasHtml(p.monedas, 26) : ''];
    for (const k in p.ayudas) cosas.push(`<span class="pp-precio">${ppIconoAyuda(k, 26)}${p.ayudas[k]}</span>`);
    caja.innerHTML = `${dibujoCa('cesta', 'pp-carrera-cesta-img')}<div class="pp-carrera-cesta-dentro">${cosas.join(' ')}</div>`;
    return caja;
  }
  function final(t, C, clasif) {
    t.appendChild(podio(clasif));
    const F = J().fin();
    if (F.premio) t.appendChild(cesta(F.premio));
    const texto = F.premio ? tr('¡RECOGER!') : tr('¡OTRA CARRERA!');
    t.appendChild(ppBoton(texto, 'pp-btn pp-carrera-jugar', () => {
      const p = J().recoge();
      if (p) { play('ppVictoria'); PP_FERIA_LIENZO.estallaEn(t.querySelector('.pp-carrera-cesta'), 60); }
      setTimeout(() => { if (!$pp('#pp-modal').hidden) abre(); }, p ? 900 : 0);
      ppPintaLateral(); ppRefrescaTodo();
    }));
  }
  // el saltito con confeti de tu globo si has adelantado puestos desde la última vez
  function saltito(t, C, puesto, puntos) {
    const antes = C.visto && C.visto.puesto;
    if (antes && puesto < antes) {
      const g = t.querySelector('.pp-carrera-globo.pp-tu');
      if (g) { setTimeout(() => { g.classList.add('pp-salta'); PP_FERIA_LIENZO.estallaEn(g, 40); }, 1700); }   // cuando acaba de subir
    }
    J().vio(puesto, puntos);
  }
  function abre() {
    const C = J().alDia(), clasif = R.clasificacion(C.estado), tu = clasif.find(x => x.id === 'tu');
    const t = ppAbre(`<h2>${tr('¡Carrera de globos!')}</h2><p class="pp-carrera-info">${tr('Carrera {n} · premio a los 5 primeros', { n: C.estado.numero })}`
      + ` · ${tr('premios hoy {c}/{t}', { c: J().cobradasHoy(), t: R.REGLAS.topeDia })}</p>`, true);
    t.classList.add('pp-ventana-carrera');
    if (C.fin) { final(t, C, clasif); t.appendChild(lista(C, clasif)); }
    else {
      t.appendChild(tira(clasif));
      t.appendChild(queTrae());
      const antes = C.visto && C.visto.puntos, desde = antes != null && antes < tu.puntos ? antes : null;
      const cie = cielo(C, clasif, desde);
      cie.appendChild(botonPodio(cie, C, clasif));
      t.appendChild(cie);
      t.appendChild(animo(t, C, clasif));
      t.appendChild(ppBoton(tr('¡A JUGAR!'), 'pp-btn pp-carrera-jugar', () => { ppCierra(); ppPintaLateral(); ppEntra(); }));
    }
    t.appendChild(lola(frase(C, clasif)));
    PP_FERIA_LIENZO.pon(t);   // el confeti de la Feria: estalla al tocar y en el saltito (js/comun/feria/feria-fiesta-lienzo.js)
    ppBotonVolver(t, () => { ppCierra(); ppPintaLateral(); });
    if (!C.fin) saltito(t, C, tu.puesto, tu.puntos);
    ppTutorial('carrera');   // Lola lo explica la primera vez (js/comun/pantallas/lola.js)
  }
  // el botón del lateral del camino (js/comun/tienda/ofertas.js): tu puesto y aviso si hay premio por recoger
  function botonLateral(L) {
    if (!J().abierta()) return;
    const C = J().alDia(), tu = R.clasificacion(C.estado).find(x => x.id === 'tu');
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pp-lado pp-lado-carrera' + (C.fin ? ' pp-aviso' : '');
    b.innerHTML = `<span class="pp-carrera-icono">${ppFeriaGloboHtml('rosa')}</span><b>${C.fin ? tr('¡Meta!') : tr('{p}.º', { p: tu.puesto })}</b>`;
    b.onclick = () => { play('select'); abre(); };
    L.appendChild(b);
  }
  return Object.freeze({ abre, botonLateral });
})();

;
// Fans of Pop · PANTALLA DE COMPAÑEROS: EL ÁLBUM (tarea #142, ADR 157; boceto aprobado por Pepins, 19-11-2026). El botón COMPAÑEROS del
// menú abre una ventana con dos pestañas: ÁLBUM (aquí) y MI EQUIPO (js/comun/coleccion/pantalla-equipo.js). El álbum
// enseña cada página con su contador y su barra, las cartas de los que tienes (borde de su rareza, estrellas y el modo en el que ayudan)
// y la silueta «?» de los que faltan (la de verdad, con su pista, si es un escondido: ADR 199; marco dorado a las 5 estrellas). Tocar una carta abre su ficha: subir una estrella, comprarlo si es de la tienda o cómo se consigue.
// Las reglas son las de js/comun/coleccion/coleccion.js; lo que hay que enseñar sale de js/comun/coleccion/companeros-vista.js. Aquí solo se pinta y se pregunta.
'use strict';
const PP_ALB = { tab: 'album', modo: 'N', aviso: '', vigia: null, alCerrar: null };   // vigia: el que mira qué dorados se ven (ppAlbBrilloVisible); alCerrar: ppAlbTrasCerrar
const PP_ALB_MODOS = Object.freeze({ N: 'Niveles', P: 'Pesadilla', D: 'Duelos' });
const PP_ALB_ERRORES = Object.freeze({
  lleno: 'Equipo lleno: quita uno o abre otra casilla.', monedas: 'Te faltan monedas', sin_repetido: 'Te faltan repetidos para subirle una estrella.',
  tope: 'Ya no se puede más', ya_cobrada: 'Ese premio ya lo has recogido', incompleta: 'Aún te faltan compañeros en esta página', no_tiene: 'Eso todavía no es tuyo',
});
const ppAlbError = e => tr(PP_ALB_ERRORES[e] || 'No se ha podido. Prueba otra vez.');
const ppAlbAbierta = () => !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-comp');
// la inicial del modo en el idioma de cada uno (N/P/D en español; L/N/D en inglés): sin claves de una sola letra
const ppAlbInicial = m => tr(PP_ALB_MODOS[m]).charAt(0).toUpperCase();
// el botón del menú
function ppCompanerosBoton() {
  const b = $pp('#pp-companeros'); if (!b) return;
  b.hidden = false; ppBarraBoton('#pp-companeros', 'companeros', tr('COMPAÑEROS'));   // en la barra de la portada (js/comun/pantallas/portada-barra.js)
  ppExcGlobo();   // ha vuelto de la excursión (tarea 960)
}
/* ---------- lo de arriba: saldo y pestañas ---------- */
function ppAlbSaldo() {
  return ppPfEl('div', 'pp-cm-saldo', `${ppMonedasHtml(SAVE.monedas, 26)}${ppPerlasHtml(SAVE.perlas || 0, 26)}`);
}
function ppAlbTabs() {
  const tabs = ppPfEl('div', 'pp-tabs pp-cm-tabs');
  for (const [k, txt] of [['album', 'ÁLBUM'], ['equipo', 'MI EQUIPO'], ...(ppEsPruebas() ? [['excursion', 'EXCURSIÓN'], ['casita', 'CASITA']] : [])]) {
    const b = ppPfEl('button', 'pp-tab' + (PP_ALB.tab === k ? ' pp-on' : ''), tr(txt)); b.type = 'button';
    b.onclick = () => { play('select'); ppVentanaCompaneros(k); }; tabs.appendChild(b);
  }
  return tabs;
}
/* ---------- una carta ---------- */
// sus clases: rareza y estrellas si lo tienes (dorado a las 5), «falta» si no, su silueta si tiene dibujo y, si es un escondido, también la suya (ADR 199)
function ppAlbCartaClase(c, extra) {
  const base = c.tiene ? `pp-cm-${c.rar} pp-cm-s${c.est}${c.dorado ? ' pp-cm-dorado' : ''}` : `pp-cm-falta${c.silueta ? ' pp-cm-silueta' : ''}${c.escondido ? ' pp-cm-escondido' : ''}${c.premio ? ` pp-cm-${c.rar} pp-cm-premio` : ''}`;
  return `pp-cm-carta ${base} ${extra || ''}`;
}
// lo de debajo del dibujo: su nombre o, si falta, una etiqueta corta de color con de dónde sale (Pepins, tarea 319: antes «???»):
// «Jardín 3», Tienda, Pase, Duelos...; en un escondido, su momento dibujado y su mundo sobre arcoíris. La frase entera va en su ficha
function ppAlbCartaNombre(c, id) {
  if (c.tiene) return `<span class="pp-cm-nom">${ppEsc(tr(ppSlimeDe(id).nombre))}</span>`;
  const et = PP_COMP_VISTA.etiqueta(id);
  if (!et) return '<span class="pp-cm-nom">???</span>';
  const d = et.datos || {}, mundo = 'm' in d ? tr(PP_MUNDOS[d.m].nombre) : '';
  const texto = et.texto === '{m} {n}' ? `${mundo} ${d.n}` : et.texto === '{m}' ? mundo : tr(et.texto);
  return `<span class="pp-cm-nom"><span class="pp-cm-et pp-cm-et-${et.tipo}">${c.escondido ? ppCompMomento(c.momento, 16) : ''}${ppEsc(texto)}</span></span>`;
}
function ppAlbCartaDibujo(c, id, lado) {
  const d = ppCompFijo(c.silueta ? ppCompSombra(id, lado) : ppCompMini(id, lado, !c.tiene && !c.premio));   // imagen fija, no lienzo (tarea 833)
  return c.tiene ? ppTrajeViste(d, id) : d;   // con su gorro (tarea 965)
}
// `extra`: una clase más (en Mi equipo, 'pp-cm-puesto'); `alTocar`: qué hace al tocarla
function ppAlbCarta(e, id, extra, alTocar) {
  const c = PP_COMP_VISTA.carta(e, id), b = document.createElement('button');
  b.type = 'button'; b.className = ppAlbCartaClase(c, extra);
  // los místicos y el mítico no suben de estrellas y juegan en Niveles y Pesadilla: sin estrella ni letra de modo.
  // el oro tapa el color de la rareza: la cinta lo dice (tarea 374); los místicos y el mítico la llevan siempre, roja o arcoíris (tarea 835)
  if (c.tiene || PP_COLE.esMistico(id)) b.insertAdjacentHTML('beforeend', `<span class="pp-cm-cinta pp-cm-${c.rar}">${ppEsc(tr(PP_COMP.RAREZAS[c.rar]))}</span>`);
  if (c.tiene && !PP_COLE.esMistico(id)) b.insertAdjacentHTML('beforeend', `<span class="pp-cm-estrellas">${'★'.repeat(c.est)}</span><span class="pp-cm-modo pp-cm-m${c.modo}">${ppAlbInicial(c.modo)}</span>`);
  b.appendChild(ppAlbCartaDibujo(c, id, 70));
  b.insertAdjacentHTML('beforeend', ppAlbCartaNombre(c, id));
  b.onclick = () => { play('select'); alTocar(id); };
  return b;
}
/* ---------- una página ---------- */
// el premio de completarla (o de mejorarlo): monedas, perla, corazones infinitos, ayudas y los compañeros (el marco aún no existe: no se enseña)
function ppAlbPremioHtml(pr) {
  const trozos = [];
  if (pr.monedas) trozos.push(ppMonedasHtml(pr.monedas, 22));
  if (pr.perlas) trozos.push(ppPerlasHtml(pr.perlas, 22));
  if (pr.infinitas || pr.ayudas) trozos.push(ppPremioCandyHtml({ infinitas: pr.infinitas, ayudas: pr.ayudas }, 22));
  for (const id of [...(pr.companero ? [pr.companero] : []), ...(pr.misticos || [])]) trozos.push(`<b>${ppEsc(tr(ppSlimeDe(id).nombre))}</b>`);
  return trozos.join(' + ');
}
// la línea de debajo de la barra: el premio recogido, su mejora (a quien lo cobró con el premio de antes) o lo que da al completarla
function ppAlbPremioLinea(pr, p) {
  if (pr.mejora) return `${tr('Tu premio ha mejorado:')} ${ppAlbPremioHtml(PP_COLE.premioMejora(p.id))}`;
  return pr.cobrada ? tr('Premio recogido') : `${tr('Al completarla:')} ${ppAlbPremioHtml(PP_COLE.premioDe(p.id))}`;
}
function ppAlbPagina(e, p) {
  const pr = PP_COLE.progreso(e, p.id), caja = ppPfEl('div', 'pp-cm-pagina');
  caja.innerHTML = `<h3>${ppEsc(tr(p.nombre))}<span class="pp-cm-cuenta">${pr.tengo} / ${pr.total}</span></h3>
    <div class="pp-cm-barra"><i style="width:${Math.round((pr.tengo * 100) / pr.total)}%"></i></div>
    <p class="pp-cm-premio">${ppAlbPremioLinea(pr, p)}</p>`;
  if (PP_COMP_VISTA.recoger(e, p.id)) caja.appendChild(ppBoton(tr('RECOGER PREMIO'), 'pp-btn2 pp-oro pp-cm-recoger', () => ppAlbRecoge(p.id)));
  const rejilla = ppPfEl('div', 'pp-cm-rejilla');
  for (const id of PP_COLE.idsDe(p.id)) rejilla.appendChild(ppAlbCarta(e, id, '', k => { PP_ALB.aviso = ''; ppVentanaCompanero(k); }));
  caja.appendChild(rejilla);
  return caja;
}
// arriba del álbum, mientras no lo cierres: qué es la burbuja arcoíris y que se puede tocar una silueta (Pepins, tarea 319). Complementa
// el globo de Lola al rescatar al Becario (tarea 354); se cierra con su X y no vuelve (SAVE.tuto.album)
function ppAlbAvisoVias() {
  if (SAVE.tuto.album) return null;
  const a = ppPfEl('div', 'pp-cm-aviso', `<span class="pp-cm-arcoiris"></span><span>${ppEsc(tr('Las burbujas arcoíris esconden compañeros. ¡Tócalas antes que las demás!'))} ${ppEsc(tr('Toca una silueta para ver cómo se consigue.'))}</span>`);
  const x = ppPfEl('button', 'pp-cm-aviso-x', '×'); x.type = 'button'; x.setAttribute('aria-label', tr('Cerrar'));
  x.onclick = () => { play('select'); SAVE.tuto.album = true; ppGuarda(); a.remove(); };
  a.appendChild(x);
  return a;
}
function ppAlbumLlena(t) {
  const e = ppCole(), aviso = ppAlbAvisoVias();
  if (aviso) t.appendChild(aviso);
  for (const p of PP_COMP.PAGINAS) t.appendChild(ppAlbPagina(e, p));
  t.appendChild(ppPfEl('div', 'pp-cm-proximo', tr('Próximamente: más facciones')));
}
// el premio de una página completa (o su mejora): se da con ppDaPremio (monedas, perlas ganadas jugando con su clave para el servidor, corazones infinitos y ayudas),
// una sola vez por página ('pagina:<id>' el primero y 'pagina2:<id>' la mejora); los compañeros ganados (el Panda, los místicos y el mítico) van a la colección
function ppAlbRecoge(pid) {
  const r = PP_COLE.cobraPagina(ppCole(), pid);
  if (!r.ok) { PP_ALB.aviso = ppAlbError(r.error); ppVentanaCompaneros(); return; }
  const { marco, companero, misticos, ...dinero } = r.premio;   // lo que no es dinero no pasa por ppDaPremio
  ppDaPremio(dinero, { motivo: 'pagina', clave: (r.mejora ? 'pagina2:' : 'pagina:') + pid });
  for (const id of r.ganados) SAVE.vistos[id] = true;
  ppColeGuarda(r.ganados.filter(id => PP_COLE.esMistico(id)).reduce(ppColeMete, r.estado));   // los místicos, además, entran solos en su equipo si hay sitio
  PP_MIS.gana(r.ganados.filter(id => PP_COLE.esMistico(id)));   // y empiezan con la barra llena
  play('ppPremio'); ppVibra([20, 30, 20]);
  PP_ALB.aviso = tr('¡Premio recogido!');
  ppVentanaCompaneros();
}
/* ---------- la ventana ---------- */
// lo que quedó esperando a que se cierre (`PP_ALB.alCerrar`: tras la llegada del equipo, lo demás del camino); una sola vez
function ppAlbTrasCerrar() { const f = PP_ALB.alCerrar; PP_ALB.alCerrar = null; if (f) f(); }
function ppVentanaCompaneros(tab) {
  if (tab) { PP_ALB.tab = tab; PP_ALB.aviso = ''; }
  if (tab || !ppAlbAbierta()) PP_EXC_V.regalo = null;   // el «Te ha traído» de la excursión aguanta los repintados
  const antes = ppAlbAbierta() && !tab ? $pp('#pp-tarjeta').scrollTop : 0;
  const t = ppAbre(`<h2>${tr({ album: 'Álbum', equipo: 'Mi equipo', excursion: 'Excursión', casita: 'Casita' }[PP_ALB.tab])}</h2>`, true);
  t.classList.add('pp-comp');
  t.append(ppAlbSaldo(), ppAlbTabs());
  if (PP_ALB.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_ALB.aviso)));
  ({ album: ppAlbumLlena, equipo: ppEquipoLlena, excursion: ppExcursionLlena, casita: ppCasitaLlena })[PP_ALB.tab](t);
  ppAlbBrilloVisible(t);
  ppBotonVolver(t, () => { PP_ALB.aviso = ''; if (PP_ALB.vigia) PP_ALB.vigia.disconnect(); ppCierra(); ppExcGlobo(); ppAlbTrasCerrar(); }, { tema: 'companeros' });
  t.scrollTop = antes;
  ppTrajeAvisa();
}
// el brillo de los dorados (latido y destello) solo en las cartas que se ven: cada uno es una capa animada y, todas a la vez, el móvil
// dejaba cartas a medio pintar al hacer scroll (tarea 833). Sin IntersectionObserver brillan todas, como antes
function ppAlbBrilloVisible(t) {
  if (PP_ALB.vigia) PP_ALB.vigia.disconnect();
  const dorados = t.querySelectorAll('.pp-cm-carta.pp-cm-dorado');
  if (typeof IntersectionObserver !== 'function') { for (const d of dorados) d.classList.add('pp-cm-ve'); return; }
  PP_ALB.vigia = new IntersectionObserver(es => { for (const x of es) x.target.classList.toggle('pp-cm-ve', x.isIntersecting); }, { root: t });
  for (const d of dorados) PP_ALB.vigia.observe(d);
}
/* ---------- la ficha de un compañero ---------- */
// la cabeza de la ficha: el dibujo (en un aro dorado si tiene las 5 estrellas), su nombre, su rareza y sus estrellas
function ppAlbFichaCabeza(t, id, c) {
  const d = ppSlimeDe(id), s = PP_COMP_VISTA.estrellas(c.est), dibujo = ppCompMini(id, 130);
  if (c.dorado) dibujo.classList.add('pp-cm-aro-oro');
  if (c.tiene) ppTrajeViste(dibujo, id);
  t.appendChild(dibujo);
  t.insertAdjacentHTML('beforeend', `<h2>${ppEsc(tr(d.nombre))}</h2>
    <p class="pp-cm-fila"><span class="pp-cm-rar pp-cm-${c.rar}">${tr(PP_COMP.RAREZAS[c.rar])}</span>
    ${c.dorado ? `<span class="pp-cm-rar pp-cm-oro">${tr('¡Dorado!')}</span>` : ''}
    ${c.tiene ? `<span class="pp-cm-estrellas-f">${ppCompEstrella(true, 24).repeat(s.llenas)}${ppCompEstrella(false, 24).repeat(s.vacias)}</span>` : ''}</p>`);
}
// qué es «de día» y «de noche» en la pista de un escondido
const PP_ALB_MOMENTO = Object.freeze({ dia: 'De día: en los niveles normales de ese mundo.', noche: 'De noche: en los niveles difíciles de ese mundo.' });
// la ficha de uno que falta: su silueta de verdad (o la «?» si no tiene dibujo); la pista de dónde se consigue va debajo (ppVentanaCompanero); si es un
// escondido, además su momento y dónde buscarlo (ADR 199)
function ppAlbFichaFalta(t, id, c) {
  t.append(c.silueta ? ppCompSombra(id, 130) : ppCompMini(id, 130, true), ppPfEl('h2', '', tr('¿Quién será?')));
  if (!c.escondido) return;
  t.appendChild(ppPfEl('p', 'pp-cm-pista-f', `${ppCompMomento(c.momento, 30)}<span>${ppEsc(ppAlbVia(id))}</span>`));
  t.appendChild(ppPfEl('p', 'pp-cm-via', `${ppEsc(tr(PP_ALB_MOMENTO[c.momento]))} ${ppEsc(tr('A veces sale en una burbuja arcoíris. ¡Tócala antes que las demás y gánale un duelo!'))}`));
}
function ppAlbHabilidad(id) {
  const h = ppHabDe(id);
  return ppPfEl('div', 'pp-cm-hab', `<b>${ppEsc(tr(h.nombre))}</b> · <span class="pp-cm-modo-t pp-cm-m${h.modo}">${tr(PP_ALB_MODOS[h.modo])}</span><br>${ppEsc(tr(h.texto))}${h.estrellas ? `<br><small>${ppEsc(tr(h.estrellas))}</small>` : ''}`);
}
// cómo se consigue, ya traducido (el nombre de la página o del mundo va por su lado en tr())
function ppAlbVia(id) {
  const v = PP_COMP_VISTA.via(id);
  if (!v) return '';
  const datos = { ...(v.datos || {}) };
  if (datos.p) datos.p = tr((PP_COMP.PAGINAS.find(p => p.id === datos.p) || { nombre: datos.p }).nombre);
  if ('m' in datos) datos.m = tr(PP_MUNDOS[datos.m].nombre);
  return tr(v.texto, datos);
}
// lo de las estrellas: los repetidos, lo que cuesta la siguiente y su botón
function ppAlbEstrellas(t, id, c) {
  const sig = PP_COMP_VISTA.siguienteEstrella(ppCole(), id);
  t.appendChild(ppPfEl('p', 'pp-cm-via', `<b>${tr('Repetidos:')}</b> ${c.rep}`));
  if (sig.puede) {
    t.appendChild(ppPfEl('p', 'pp-cm-via', `<b>${tr('Siguiente estrella:')}</b> ${tr('{n} repetidos y', { n: sig.repetidos })} ${ppMonedasHtml(sig.monedas, 22)}`));
    t.appendChild(ppBotonPrecio(tr('SUBIR ESTRELLA'), sig.monedas, 'pp-btn', () => ppAlbSube(id)));
  } else t.appendChild(ppPfEl('p', 'pp-cm-via', sig.motivo === 'tope' ? tr('¡Tiene todas las estrellas!') : tr('Te faltan repetidos para subirle una estrella: {n}', { n: `${c.rep}/${sig.repetidos}` })));
}
// comprar con perlas (solo los de la tienda que no tienes): la compra la hace ppCompraCompanero (servidor), si existe
function ppAlbBotonCompra(t, id) {
  const v = PP_COMP.INFO[id].via;
  if (v.t !== 'tienda' || typeof ppCompraCompanero !== 'function') return;
  const b = ppBoton('', 'pp-btn pp-cm-comprar', () => ppCompraCompanero(id, () => ppVentanaCompanero(id)));
  b.innerHTML = `${tr('COMPRAR')} · ${ppPerlasPrecioHtml(v.perlas, 28)}`;
  t.appendChild(b);
}
function ppVentanaCompanero(id) {
  const c = PP_COMP_VISTA.carta(ppCole(), id), tienda = PP_COMP.INFO[id].via.t === 'tienda';
  const t = ppAbre('', true);
  t.classList.add('pp-comp', 'pp-cm-ficha');
  if (c.tiene || tienda) { ppAlbFichaCabeza(t, id, c); t.appendChild(ppAlbHabilidad(id)); if (c.tiene) ppTrajeFicha(t, id); }
  else ppAlbFichaFalta(t, id, c);
  if (PP_ALB.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_ALB.aviso)));
  if (!c.escondido) t.appendChild(ppPfEl('p', 'pp-cm-via', `<b>${tr('Cómo se consigue:')}</b> ${ppEsc(ppAlbVia(id))}`));
  if (c.tiene) ppAlbEstrellas(t, id, c);
  else ppAlbBotonCompra(t, id);
  ppBotonVolver(t, () => { PP_ALB.aviso = ''; ppVentanaCompaneros(); }, { tema: 'companeros' });
}
// subir una estrella: sus repetidos (2, 3, 5 u 8) y sus monedas
function ppAlbSube(id) {
  const r = PP_COLE.subeEstrella(ppCole(), id, SAVE.monedas);
  if (!r.ok || !ppCobra(r.gasta)) { PP_ALB.aviso = ppAlbError(r.ok ? 'monedas' : r.error); ppVentanaCompanero(id); return; }
  ppColeGuarda(r.estado);
  play('ppPremio'); ppVibra([20, 30, 20]);
  PP_ALB.aviso = tr('¡Una estrella más!');
  ppVentanaCompanero(id);
}

;
// Fans of Pop · PANTALLA DE COMPAÑEROS: MI EQUIPO (tarea #142, ADR 157; boceto aprobado por Pepins, 19-11-2026). La segunda pestaña de la
// ventana de compañeros (js/comun/coleccion/pantalla-album.js): un equipo por modo (Niveles, Pesadilla y Duelos contra la máquina), sus casillas (abiertas,
// la siguiente con candado y precio, las de después cerradas) y abajo tus compañeros de ese modo para ponerlos o quitarlos. Las casillas se
// abren con monedas y, en Niveles, también con perlas (como el hueco de antes, motivo 'hueco'). Reglas en js/comun/coleccion/coleccion.js.
'use strict';
const PP_EQ_EXPLICA = Object.freeze({
  N: 'Ayudan en niveles normales y difíciles. {s} de serie, hasta {t}.',
  P: 'En Pesadilla ayudan una vez por nivel. {s} de serie, hasta {t}.',
  D: 'Solo contra la máquina. {s} de serie, hasta {t}.',
});
function ppEqModos() {
  const fila = ppPfEl('div', 'pp-cm-modos');
  for (const m of PP_COLE.MODOS) {
    const b = ppPfEl('button', `pp-cm-modo-b pp-cm-m${m}` + (PP_ALB.modo === m ? ' pp-on' : ''), tr(PP_ALB_MODOS[m]).toUpperCase()); b.type = 'button';
    b.onclick = () => { play('select'); PP_ALB.modo = m; PP_ALB.aviso = ''; ppVentanaCompaneros(); }; fila.appendChild(b);
  }
  return fila;
}
// una casilla: con su compañero (tocarla lo quita), vacía, la siguiente (candado y precio) o cerrada (solo candado)
function ppEqCasilla(e, m, c) {
  if (c.tipo === 'abierta' && c.id) {
    const b = ppPfEl('button', 'pp-cm-casilla' + (PP_COLE.dorado(e, c.id) ? ' pp-cm-dorado' : '')); b.type = 'button';   // dorado a 5 estrellas (ADR 199)
    b.appendChild(ppTrajeViste(ppCompMini(c.id, 64), c.id));
    b.onclick = () => { play('select'); ppEqToca(m, c.id); };
    return b;
  }
  if (c.tipo === 'abierta') return ppPfEl('div', 'pp-cm-casilla pp-cm-vacia', tr('Vacía'));
  return ppPfEl('div', 'pp-cm-casilla pp-cm-cerrada', PP_COMP_CANDADO() + (c.tipo === 'siguiente' ? ppMonedasHtml(c.monedas, 18) : ''));
}
// los botones para abrir la siguiente casilla (si queda alguna)
function ppEqCompra(t, m, sig) {
  if (!sig) return;
  t.appendChild(ppPfEl('p', 'pp-cm-via', `${tr('Abre otra casilla, para siempre.')} ${tr('Tienes:')} ${ppMonedasHtml(SAVE.monedas, 22)}`));
  const fila = ppPfEl('div', 'pp-fila pp-cm-compra');
  fila.appendChild(ppBotonPrecio(tr('ABRIR'), sig.monedas, 'pp-btn2 pp-oro', () => ppEqAbre(m, true)));
  if (sig.perlas) fila.appendChild(ppBotonPerlas(tr('ABRIR'), sig.perlas, 'pp-btn2 pp-rosa', () => ppEqAbre(m, false), () => ppVentanaCompaneros(), 'hueco'));
  t.appendChild(fila);
}
function ppEqLista(e, m) {
  const caja = ppPfEl('div', 'pp-cm-pagina'), tuyos = PP_COMP_VISTA.tuyosDe(e, m);
  caja.innerHTML = `<h3>${tr('Tus compañeros de {m}', { m: tr(PP_ALB_MODOS[m]) })}</h3>`;
  if (!tuyos.length) { caja.appendChild(ppPfEl('p', 'pp-cm-via', tr('Aún no tienes compañeros de este modo: búscalos en el álbum.'))); return caja; }
  caja.appendChild(ppPfEl('p', 'pp-cm-via', tr('Toca uno para ponerlo o quitarlo.')));
  const rejilla = ppPfEl('div', 'pp-cm-rejilla');
  for (const id of tuyos) rejilla.appendChild(ppAlbCarta(e, id, e.eq[m].includes(id) ? 'pp-cm-puesto' : '', k => ppEqToca(m, k)));
  caja.appendChild(rejilla);
  return caja;
}
function ppEquipoLlena(t) {
  if (!ppPrimerosVe('equipo')) { t.appendChild(ppPfEl('p', 'pp-cm-explica', tr('Tu equipo se abre al ganar al jefe del Jardín.'))); return; }
  const e = ppCole(), m = PP_ALB.modo, p = PP_COMP.PRECIOS.casillas[m], lista = PP_COMP_VISTA.casillas(e, m);
  t.appendChild(ppEqModos());
  t.appendChild(ppPfEl('p', 'pp-cm-explica', tr(PP_EQ_EXPLICA[m], { s: p.serie, t: p.tope })));
  const huecos = ppPfEl('div', 'pp-cm-casillas');
  huecos.style.gridTemplateColumns = `repeat(${lista.length}, 1fr)`;
  for (const c of lista) huecos.appendChild(ppEqCasilla(e, m, c));
  t.appendChild(huecos);
  ppEqHabilidades(t, e, m);
  ppEqCompra(t, m, lista.find(c => c.tipo === 'siguiente'));
  t.appendChild(ppEqLista(e, m));
}
// bajo las casillas, qué hace cada compañero puesto: su nombre, su habilidad y su texto (Pepins, tarea 413: no se veía sin ir al álbum)
function ppEqHabilidades(t, e, m) {
  if (!e.eq[m].length) return;
  const caja = ppPfEl('div', 'pp-cm-hab pp-cm-eq-hab', `<b>${ppEsc(tr('Lo que hace tu equipo'))}</b>`);
  for (const id of e.eq[m]) {
    const h = ppHabDe(id);
    caja.appendChild(ppPfEl('p', 'pp-cm-eq-hab-l', `<b>${ppEsc(tr(ppSlimeDe(id).nombre))}</b> · ${ppEsc(tr(h.nombre))}: ${ppEsc(tr(h.texto))}`));
  }
  t.appendChild(caja);
}
// poner o quitar uno del equipo de un modo
function ppEqToca(m, id) {
  const e = ppCole(), r = e.eq[m].includes(id) ? PP_COLE.quita(e, m, id) : PP_COLE.pon(e, m, id);
  PP_ALB.aviso = r.ok ? '' : ppAlbError(r.error);
  if (r.ok) ppColeGuarda(r.estado);
  ppVentanaCompaneros();
}
// abrir la siguiente casilla: con monedas (se cobran aquí) o con perlas (ya las ha cobrado ppBotonPerlas)
function ppEqAbre(m, conMonedas) {
  const r = PP_COLE.abreCasilla(ppCole(), m);
  if (!r.ok || (conMonedas && !ppCobra(r.precio.monedas))) { PP_ALB.aviso = ppAlbError(r.ok ? 'monedas' : r.error); ppVentanaCompaneros(); return; }
  ppColeGuarda(r.estado);
  play('ppPremio'); ppVibra([20, 30, 20]);
  PP_ALB.aviso = tr('¡Casilla abierta!');
  ppVentanaCompaneros();
}

;
// Fans of Pop · LAS EXCURSIONES, las reglas (tareas 960 y 978, ADR 461 y 463): mandas a un compañero a un sitio, vuelve al rato y trae un
// regalo. Una plaza (dos con la tarjeta de 30 días) y tres salidas al día por plaza; un anuncio le quita una hora y otro dobla el regalo.
// El compañero sigue ayudando en su equipo. Dominio puro: el reloj (ms), el día (AAAA-MM-DD), el azar y lo
// guardado entran por parámetro; lo conecta js/comun/excursion/excursion-juego.js.
'use strict';
const PP_EXCURSION_R = (() => {
  const HORA = 3600000;
  const MAX_DIA = 3;   // por plaza
  const ADELANTO = HORA;
  const AYUDAS = Object.freeze(['martillo', 'pista', 'deshacer']);
  const SITIOS = Object.freeze({
    parque: Object.freeze({ ms: HORA, monedas: 25 }),
    playa: Object.freeze({ ms: 4 * HORA, monedas: 15, ayuda: true }),
    montana: Object.freeze({ ms: 8 * HORA, monedas: 30, repetido: true }),
  });
  const MISTICO_EXTRA = 30;   // un místico no tiene repetidos: en su lugar, más monedas
  const ok = v => ({ ok: true, ...v });
  const error = e => ({ ok: false, error: e });
  const existeSitio = s => Object.prototype.hasOwnProperty.call(SITIOS, s);
  const viajeVale = v => !!v && existeSitio(v.sitio) && Number.isFinite(v.vuelve);
  // lo guardado con el contador de hoy: un día nuevo vuelve a cero (un reloj atrasado no da excursiones de más) y los viajes siguen.
  // `viaje` es como se guardaba antes de la segunda plaza
  function delDia(g, hoy) {
    const viajes = ((g && (g.viajes || [g.viaje])) || []).filter(viajeVale);
    if (g && g.dia >= hoy) return { dia: g.dia, hechas: g.hechas || 0, viajes };
    return { dia: hoy, hechas: 0, viajes };
  }
  // los viajes puestos en orden: fuera el de quien ya no tienes y, si el reloj iba adelantado al mandarlo, ninguno tarda más de lo que dura
  function ajusta(e, ahora, tiene) {
    const viajes = e.viajes.filter(v => tiene(v.id)).map(v => {
      const tope = ahora + SITIOS[v.sitio].ms;
      return v.vuelve > tope ? { ...v, vuelve: tope } : v;
    });
    const igual = viajes.length === e.viajes.length && viajes.every((v, i) => v === e.viajes[i]);
    return igual ? e : { ...e, viajes };
  }
  const tope = plazas => MAX_DIA * plazas;
  function sale(e, id, sitio, ahora, plazas = 1) {
    if (!existeSitio(sitio)) return error('sitio');
    if (e.viajes.length >= plazas || e.viajes.some(v => v.id === id)) return error('fuera');
    if (e.hechas >= tope(plazas)) return error('tope');
    return ok({ estado: { ...e, hechas: e.hechas + 1, viajes: [...e.viajes, { id, sitio, vuelve: ahora + SITIOS[sitio].ms }] } });
  }
  // los ms que faltan para que vuelva; nunca más de lo que dura el viaje (si el reloj se atrasa)
  const falta = (viaje, ahora) => Math.min(SITIOS[viaje.sitio].ms, Math.max(0, viaje.vuelve - ahora));
  const listos = (e, ahora) => e.viajes.filter(v => falta(v, ahora) === 0).length;
  const viajeDe = (e, id) => e.viajes.find(v => v.id === id);
  // el anuncio de volver antes: una vez por viaje y solo si aún falta
  const puedeAdelantar = (v, ahora) => !v.antes && falta(v, ahora) > 0;
  function adelanta(e, id, ahora) {
    const v = viajeDe(e, id);
    if (!v || !puedeAdelantar(v, ahora)) return error('no');
    const antes = { ...v, vuelve: ahora + Math.max(0, falta(v, ahora) - ADELANTO), antes: true };
    return ok({ estado: { ...e, viajes: e.viajes.map(x => (x === v ? antes : x)) } });
  }
  // lo que trae; `azar` en [0, 1) elige la ayuda. `mistico`: su repetido se cambia por monedas. `doble`: el anuncio dobla monedas y ayudas
  function regalo(sitio, azar, mistico, doble = false) {
    const s = SITIOS[sitio], extra = s.repetido && mistico ? MISTICO_EXTRA : 0, x = doble ? 2 : 1;
    const r = { monedas: (s.monedas + extra) * x, repetido: !!s.repetido && !mistico };
    if (s.ayuda) r.ayudas = { [AYUDAS[Math.min(AYUDAS.length - 1, Math.floor(azar * AYUDAS.length))]]: x };
    return r;
  }
  function vuelve(e, id, ahora, azar, mistico, doble) {
    const v = viajeDe(e, id);
    if (!v || falta(v, ahora) > 0) return error('aun_no');
    return ok({ estado: { ...e, viajes: e.viajes.filter(x => x !== v) }, id, sitio: v.sitio, regalo: regalo(v.sitio, azar, mistico, doble) });
  }
  // «3 h 12 min» en trozos; al menos 1 minuto mientras falte algo
  function horaMin(ms) {
    const min = Math.ceil(ms / 60000);
    return { h: Math.floor(min / 60), min: min % 60 };
  }
  return Object.freeze({ MAX_DIA, ADELANTO, AYUDAS, SITIOS, delDia, ajusta, tope, sale, falta, listos, puedeAdelantar, adelanta, regalo, vuelve, horaMin });
})();
if (typeof module !== 'undefined') module.exports = PP_EXCURSION_R;

;
// Fans of Pop · LAS EXCURSIONES en el juego (aplicación; tareas 960 y 978, ADR 461 y 463): une las reglas de js/comun/excursion/excursion-reglas.js
// con la partida guardada (SAVE.excursion), el reloj, el azar y los premios. De momento solo en la alfa y en localhost (ppEsPruebas).
'use strict';
const PP_EXCURSION = (() => {
  const R = PP_EXCURSION_R;
  function estado() {
    const g = R.delDia(SAVE.excursion, ppHoy()), e = R.ajusta(g, Date.now(), id => !!ppCole().tiene[id]);
    if (e !== g) { SAVE.excursion = e; ppGuarda(); }
    return e;
  }
  // dos plazas con la tarjeta de 30 días en marcha (js/comun/tienda/tarjeta-juego.js); en pruebas, también con el panel DEV
  function conTarjeta() {
    if (ppEsPruebas() && SAVE.devDosPlazas) return true;
    const s = ppTarjetaEstado();
    return !!(s && s.tarjeta && !s.tarjeta.comprable);
  }
  const plazas = () => (conTarjeta() ? 2 : 1);
  function guarda(r) {
    if (r.ok) { SAVE.excursion = r.estado; ppGuarda(); }
    return r;
  }
  function manda(id, sitio) {
    if (!ppCole().tiene[id]) return { ok: false, error: 'no_tiene' };
    return guarda(R.sale(estado(), id, sitio, Date.now(), plazas()));
  }
  const adelanta = id => guarda(R.adelanta(estado(), id, Date.now()));
  // recoger el regalo: el viaje se cierra antes de dar nada, así no se puede cobrar dos veces. `doble`: ya se vio el anuncio
  function recoge(id, doble = false) {
    const r = guarda(R.vuelve(estado(), id, Date.now(), Math.random(), PP_COLE.esMistico(id), doble));
    if (!r.ok) return r;
    ppDaPremio({ monedas: r.regalo.monedas, ayudas: r.regalo.ayudas });
    const rep = r.regalo.repetido ? ppColeGana(r.id) : null;
    return { ...r, sobra: rep && rep.ok ? rep.sobra : 0, repetido: !!(rep && rep.ok && !rep.sobra) };
  }
  const hayRegalo = () => (ppEsPruebas() ? R.listos(estado(), Date.now()) : 0);
  // panel DEV: que los que están fuera vuelvan ya
  function fuerza() {
    const e = estado();
    if (!e.viajes.length) return false;
    SAVE.excursion = { ...e, viajes: e.viajes.map(v => ({ ...v, vuelve: Date.now() })) }; ppGuarda();
    return true;
  }
  // panel DEV: probar la segunda plaza sin comprar la tarjeta
  function fuerzaPlazas() { SAVE.devDosPlazas = !SAVE.devDosPlazas; ppGuarda(); }
  return Object.freeze({ estado, conTarjeta, plazas, manda, adelanta, recoge, hayRegalo, fuerza, fuerzaPlazas });
})();

;
// Fans of Pop · LA PESTAÑA EXCURSIÓN de la ventana de compañeros (tareas 960 y 978, ADR 461 y 463; la llama js/comun/coleccion/pantalla-album.js):
// eliges sitio y quién va; mientras está fuera se ve cuánto falta; al volver, RECOGER REGALO. Con anuncios voluntarios
// para volver antes o doblar el regalo, y dos plazas con la tarjeta de 30 días. Aquí solo se pinta y se pregunta.
'use strict';
const PP_EXCURSION_SITIOS = Object.freeze({
  parque: { nombre: 'Parque', trae: 'Monedas' },
  playa: { nombre: 'Playa', trae: 'Una ayuda' },
  montana: { nombre: 'Montaña', trae: 'Un repetido' },
});
const PP_EXC_V = { sitio: 'parque', regalo: null, reloj: null, pide: null };   // pide: de quién es el anuncio que se está pidiendo
function ppExcDuracion(ms) {
  const { h, min } = PP_EXCURSION_R.horaMin(ms);
  if (!h) return tr('{n} min', { n: min });
  return min ? `${tr('{n} h', { n: h })} ${tr('{n} min', { n: min })}` : tr('{n} h', { n: h });
}
function ppExcSitios() {
  const fila = ppPfEl('div', 'pp-exc-sitios');
  for (const [k, s] of Object.entries(PP_EXCURSION_SITIOS)) {
    const b = ppPfEl('button', `pp-exc-sitio pp-exc-${k}` + (PP_EXC_V.sitio === k ? ' pp-on' : ''),
      `<i><b>${ppEsc(tr(s.nombre))}</b><span>${ppEsc(ppExcDuracion(PP_EXCURSION_R.SITIOS[k].ms))}</span><small>${ppEsc(tr(s.trae))}</small></i>`);
    b.type = 'button';
    b.onclick = () => { play('select'); PP_EXC_V.sitio = k; ppVentanaCompaneros(); };
    fila.appendChild(b);
  }
  return fila;
}
function ppExcManda(id) {
  const r = PP_EXCURSION.manda(id, PP_EXC_V.sitio);
  if (r.ok) { PP_EXC_V.regalo = null; play('ppPremio'); } else PP_ALB.aviso = ppAlbError(r.error);
  ppVentanaCompaneros();
}
// quién va: tus compañeros que no están ya fuera
function ppExcElegir(t, e, x) {
  const quedan = PP_EXCURSION_R.tope(PP_EXCURSION.plazas()) - x.hechas;
  const libres = PP_COMP.IDS.filter(k => e.tiene[k] && !x.viajes.some(v => v.id === k));
  if (!libres.length) return;
  if (quedan <= 0) { t.appendChild(ppPfEl('p', 'pp-cm-explica', tr('Ya han salido todas las de hoy. ¡Mañana más!'))); return; }
  t.appendChild(ppPfEl('p', 'pp-cm-explica', tr('Elige el sitio y toca quién va. Te quedan {n} hoy.', { n: quedan })));
  t.appendChild(ppExcSitios());
  const caja = ppPfEl('div', 'pp-cm-pagina'), rejilla = ppPfEl('div', 'pp-cm-rejilla');
  for (const id of libres) rejilla.appendChild(ppAlbCarta(e, id, '', ppExcManda));
  caja.appendChild(rejilla);
  t.appendChild(caja);
}
// repintar tras un anuncio: solo si la pestaña sigue a la vista
function ppExcRepinta() {
  if (ppAlbAbierta() && PP_ALB.tab === 'excursion') ppVentanaCompaneros();
}
// un botón de anuncio voluntario de la excursión de `id`. Lo pedido se apunta en PP_EXC_V.pide, así aguanta los repintados (vuelve el
// otro compañero, llega la tarjeta): hasta que acabe no se pide otro anuncio ni se recoge sin doblar el regalo de ese viaje
function ppExcAnuncio(conAnuncio, gratis, sitio, id, premio) {
  const b = ppBoton(ppTextoAnuncio(conAnuncio, gratis), 'pp-btn2 pp-anuncio', () => {
    if (PP_EXC_V.pide !== null) return;   // un doble toque no abre dos anuncios
    PP_EXC_V.pide = id;
    b.disabled = true;
    ppExcRepinta();
    ppVerAnuncio(sitio, () => { PP_EXC_V.pide = null; premio(); }, () => { PP_EXC_V.pide = null; ppExcRepinta(); });
  });
  b.disabled = PP_EXC_V.pide !== null;
  return b;
}
function ppExcRecoger(id, doble) {
  const r = PP_EXCURSION.recoge(id, doble);
  if (r.ok) {
    PP_EXC_V.regalo = r; play('ppPremio'); ppVibra([20, 30, 20]);
    ppExcGlobo();
  }
  ppExcRepinta();
}
function ppExcAdelanta(id) {
  if (PP_EXCURSION.adelanta(id).ok) { play('ppPremio'); ppExcGlobo(); }
  ppExcRepinta();
}
// un compañero de viaje: andando con la cuenta atrás, o ya de vuelta
function ppExcViaje(t, v) {
  const falta = PP_EXCURSION_R.falta(v, Date.now()), nombre = tr(ppSlimeDe(v.id).nombre), sitio = tr(PP_EXCURSION_SITIOS[v.sitio].nombre);
  const caja = ppPfEl('div', `pp-exc-viaje pp-exc-${v.sitio}` + (falta ? ' pp-exc-fuera' : ''));
  const dibujo = ppTrajeViste(ppCompMini(v.id, 130), v.id); dibujo.classList.add('pp-exc-anda');
  caja.appendChild(dibujo);
  t.appendChild(caja);
  if (!falta) {
    caja.appendChild(ppPfEl('h3', '', ppEsc(tr('¡{n} ha vuelto!', { n: nombre }))));
    const recoger = ppBoton(tr('RECOGER REGALO'), 'pp-btn pp-exc-recoger', () => ppExcRecoger(v.id, false));
    recoger.disabled = PP_EXC_V.pide === v.id;
    t.appendChild(recoger);
    if (ppHayAnuncios()) t.appendChild(ppExcAnuncio('VER ANUNCIO: REGALO DOBLE', 'GRATIS: REGALO DOBLE', 'pop-excursion-doble', v.id, () => ppExcRecoger(v.id, true)));
    return null;
  }
  caja.appendChild(ppPfEl('h3', '', ppEsc(tr('{n} está en: {s}', { n: nombre, s: sitio }))));
  const cuenta = ppPfEl('p', 'pp-exc-cuenta', ppEsc(tr('Vuelve en {t}', { t: ppExcDuracion(falta) })));
  caja.appendChild(cuenta);
  if (ppHayAnuncios() && PP_EXCURSION_R.puedeAdelantar(v, Date.now())) t.appendChild(ppExcAnuncio('VER ANUNCIO: 1 HORA ANTES', 'GRATIS: 1 HORA ANTES', 'pop-excursion-antes', v.id, () => ppExcAdelanta(v.id)));
  return { cuenta, v };
}
// las cuentas atrás: se paran solas al cerrar o repintar la ventana
function ppExcReloj(cuentas) {
  clearInterval(PP_EXC_V.reloj);
  if (!cuentas.length) return;
  PP_EXC_V.reloj = setInterval(() => {
    if (!cuentas[0].cuenta.isConnected || !ppAlbAbierta()) { clearInterval(PP_EXC_V.reloj); return; }
    for (const { cuenta, v } of cuentas) {
      const falta = PP_EXCURSION_R.falta(v, Date.now());
      if (!falta) { clearInterval(PP_EXC_V.reloj); ppVentanaCompaneros(); return; }
      cuenta.textContent = tr('Vuelve en {t}', { t: ppExcDuracion(falta) });
    }
  }, 5000);
}
// sin la tarjeta de 30 días: la segunda plaza, con un botón a la tienda (a un menor no se le vende, tarea #254)
function ppExcSegundaPlaza(t) {
  if (PP_EXCURSION.conTarjeta() || ppTarjetaEnTienda() !== 'comprar') return;   // sin saber aún si la tienes, no se ofrece
  t.appendChild(ppBoton(tr('DOS A LA VEZ: TARJETA DE 30 DÍAS'), 'pp-btn2 pp-oro pp-exc-plaza', () => ppTienda(() => ppVentanaCompaneros('excursion'), 'ofertas')));
}
// lo que acaba de traer
function ppExcRegalo(t, r) {
  const trozos = [ppPremioCandyHtml({ monedas: r.regalo.monedas + r.sobra, ayudas: r.regalo.ayudas }, 34)];
  if (r.repetido) trozos.push(`<b>${ppEsc(tr('+1 repetido de {n}', { n: tr(ppSlimeDe(r.id).nombre) }))}</b>`);
  t.appendChild(ppPfEl('div', 'pp-exc-regalo', `<b>${ppEsc(tr('Te ha traído:'))}</b>${trozos.join('')}`));
}
// el globo del botón COMPAÑEROS cuando alguien ha vuelto (o hay muebles nuevos en la casita, tarea 959)
function ppExcGlobo() {
  const b = $pp('#pp-companeros'); if (!b) return;
  const g = b.querySelector('.pp-am-globo'), hay = PP_EXCURSION.hayRegalo() + (PP_CASITA.nuevos().length || ppCasitaHayRegalo() ? 1 : 0);
  if (g) g.remove();
  if (hay) b.insertAdjacentHTML('beforeend', `<em class="pp-am-globo">${hay}</em>`);
}
function ppExcursionLlena(t) {
  const e = ppCole(), x = PP_EXCURSION.estado();
  if (PP_EXC_V.regalo) ppExcRegalo(t, PP_EXC_V.regalo);   // se borra al cambiar de pestaña o al volver a abrir
  ppExcReloj(x.viajes.map(v => ppExcViaje(t, v)).filter(Boolean));
  if (x.viajes.length < PP_EXCURSION.plazas()) ppExcElegir(t, e, x);
  ppExcSegundaPlaza(t);
  ppTarjetaPonAlDia(ppExcRepinta);   // si la tarjeta aún no se sabe, sale la segunda plaza al llegar la respuesta
  ppTutorial('excursion');
}

;
// Fans of Pop · EL DIBUJO DE CADA GORRO (tarea 965, ADR 462): arte de Yoshi en img-liso/gj-<gorro>.png, preparado con
// herramientas/comfyui/pop/preparar_gorros.py
// (los de la región 6, preparar_casita_trajes_r6.py). Todos en un lienzo de 200×160 con el centro de la cabeza en x = 100 y apoyados abajo.
'use strict';
const PP_TRAJE_DIBUJO = (() => {
  const IDS = Object.freeze(['flor', 'chef', 'helado', 'paja', 'fiesta', 'aureola', 'corona', 'marinero', 'lazo', 'antenas',
    'revisor', 'visera', 'obra', 'yelmo', 'casco', 'auriculares', 'aviador', 'manzana', 'torre', 'realeza']);
  const clave = id => (IDS.includes(id) ? 'gj-' + id : '');   // '' si no hay tal gorro
  return Object.freeze({ clave });
})();

;
// Fans of Pop · DÓNDE TIENE LA CABEZA cada compañero (tarea 965, ADR 462): [x, y] del centro de lo alto de su cabeza dentro de su
// cuadro (0 a 1), sacado de su dibujo de img-liso/ (la primera fila con un tramo opaco de al menos un tercio del ancho: se salta orejas
// y antenas). Un compañero nuevo sin apuntar lleva el gorro en el centro, arriba; si queda mal, se apunta aquí.
'use strict';
const PP_TRAJE_ANCLAS = Object.freeze({
  bunny: [0.5, 0.2], becario: [0.5, 0.12], lola: [0.4, 0.05], cofre: [0.51, 0.13], ceo: [0.5, 0.03], copito: [0.41, 0.23],
  medusa: [0.43, 0.19], algodon: [0.49, 0.12], nubecita: [0.52, 0.1], hada: [0.51, 0.22], sirena: [0.47, 0.03],
  maneki: [0.48, 0.11], astro: [0.51, 0.04], ardilla: [0.34, 0.11], castor: [0.5, 0.09], capibara: [0.6, 0.12],
  pinguino: [0.53, 0.09], pato: [0.5, 0.19], cangrejo: [0.51, 0.21], osito: [0.63, 0.08], mariquita: [0.5, 0.19],
  zorro: [0.28, 0.15], suricata: [0.46, 0.03], mapache: [0.46, 0.08], pulpito: [0.62, 0.11], mariposa: [0.5, 0.28],
  luciernaga: [0.52, 0.22], erizo: [0.55, 0.14], huron: [0.57, 0.12], pezglobo: [0.54, 0.13], caballito: [0.52, 0.06],
  panda: [0.68, 0.12], mechavaca: [0.5, 0.09], pulguita: [0.5, 0.09], zorroguadana: [0.6, 0.1], gatitollovido: [0.33, 0.06],
  zombifresa: [0.5, 0.19], foquito: [0.35, 0.09], ambrosia: [0.5, 0.09], templete: [0.5, 0.06], nubeolimpica: [0.45, 0.07],
  pocioncita: [0.47, 0.1], reyconejo: [0.47, 0.19], conejomuralla: [0.52, 0.24], latitaturbo: [0.48, 0.19],
  vigilante: [0.54, 0.03], slimebote: [0.42, 0.04], castorartillero: [0.52, 0.1], suricatavidente: [0.55, 0.12],
  suricatamalojo: [0.52, 0.03], botiquinete: [0.49, 0.11], relojeterno: [0.5, 0.03], satelitin: [0.52, 0.25],
  minerito: [0.49, 0.14], tucanloco: [0.3, 0.12], cactuspinchudo: [0.5, 0.19], dinogominola: [0.43, 0.04],
  bolitanieve: [0.5, 0.1], piratapeque: [0.52, 0.04], juguetecuerda: [0.53, 0.19], aprendizmago: [0.48, 0.21],
  gamerjoystick: [0.5, 0.03], caballerito: [0.51, 0.19], telescopito: [0.41, 0.16], lagui: [0.51, 0.02], encogidin: [0.48, 0.1],
  chipito: [0.5, 0.06], consolita: [0.52, 0.15], camaritaojo: [0.5, 0.18], teletorrecita: [0.5, 0.09], cartuchito: [0.49, 0.03],
  torrecitargb: [0.42, 0.15], cargandito: [0.29, 0.05], nebulin: [0.47, 0.08], anillin: [0.5, 0.18], meteorin: [0.5, 0.1],
  cadete: [0.51, 0.14], cometin: [0.5, 0.18], gominolo: [0.5, 0.18], gemelin: [0.46, 0.07], galaxin: [0.5, 0.03],
  estrellin: [0.31, 0.12], constelin: [0.5, 0.13], progamerdorado: [0.5, 0.03], cupidodorado: [0.5, 0.22],
  truenodorado: [0.54, 0.04], recreativadorada: [0.41, 0.05], marinedorado: [0.51, 0.13], campeondorado: [0.53, 0.04],
  muneco: [0.5, 0.16],
});

;
// Fans of Pop · LOS TRAJES de los compañeros, reglas (dominio puro; tarea 965, ADR 462): qué gorro da cada mundo, cuáles se han
// ganado y cómo se ponen y se quitan. Sin reloj, azar ni guardado. El estado es { puesto: { compañero: gorro } }.
// Los gorros NO se compran ni se guardan como «ganados»: salen de los mundos superados (también los de antes de esta tarea).
'use strict';
const PP_TRAJE_R = (() => {
  // mundo: número del mundo que lo da (0 = Jardín)
  const GORROS = Object.freeze([
    ['flor', 'Margarita', 0], ['chef', 'Gorro de chef', 1], ['helado', 'Bola de helado', 2], ['paja', 'Sombrero de playa', 3],
    ['fiesta', 'Gorro de feria', 4], ['aureola', 'Aureola', 5], ['corona', 'Corona de flores', 6], ['marinero', 'Gorro de marinero', 7],
    ['lazo', 'Lazo de cerezo', 8], ['antenas', 'Antenas de estrellas', 9],
    // la región 6 (mundos 51 a 60, tarea 744; solo en pruebas)
    ['revisor', 'Gorra de revisor', 50], ['visera', 'Visera de oficina', 51], ['obra', 'Casco de obra', 52],
    ['yelmo', 'Yelmo con penacho', 53], ['casco', 'Casco de carreras', 54], ['auriculares', 'Auriculares de oficina', 55],
    ['aviador', 'Gorro de aviador', 56], ['manzana', 'Gorro manzana', 57], ['torre', 'Sombrero torre', 58], ['realeza', 'Corona real', 59],
  ].map(([id, nombre, mundo]) => Object.freeze({ id, nombre, mundo })));
  const existe = g => GORROS.some(x => x.id === g);
  const ganados = superado => GORROS.filter(g => superado(g.mundo)).map(g => g.id);
  // lo guardado, limpio: sin gorros que ya no existen
  function lee(crudo) {
    const puesto = {};
    for (const [comp, g] of Object.entries((crudo && crudo.puesto) || {})) if (existe(g)) puesto[comp] = g;
    return { puesto };
  }
  // el gorro que se ve: el puesto, si sigue ganado (tras «empezar de nuevo» vuelve al superar su mundo)
  const de = (estado, comp, lista) => (lista.includes(estado.puesto[comp]) ? estado.puesto[comp] : null);
  // `gorro` null = quitarlo
  function pon(estado, comp, gorro, { tiene, lista }) {
    if (!tiene) return { ok: false, error: 'no_tiene' };
    if (gorro !== null && !lista.includes(gorro)) return { ok: false, error: 'no_ganado' };
    const puesto = { ...estado.puesto };
    if (gorro === null) delete puesto[comp]; else puesto[comp] = gorro;
    return { ok: true, estado: { puesto } };
  }
  return Object.freeze({ GORROS, ganados, lee, de, pon });
})();

;
// Fans of Pop · LOS TRAJES en el juego (aplicación; tarea 965, ADR 462): une las reglas de js/comun/traje/traje-reglas.js con la
// partida guardada (SAVE.traje) y los mundos superados. De momento solo en la alfa y en localhost (ppEsPruebas).
'use strict';
const PP_TRAJE = (() => {
  const R = PP_TRAJE_R;
  // superado: tiene récord su último nivel (se queda aunque «empieces de nuevo») o lo has pasado en el camino de ahora
  function superado(m) {
    if (m >= PP_MUNDOS.length) return false;
    const n = PP_MUNDOS[m].niveles;
    if ((SAVE.mejor || {})[ppInicioMundo(m) + n - 1] !== undefined) return true;
    const camino = ppAvanceFuente();   // en la portada puede no haber ningún camino cargado
    return !!camino && PP_AVANCE.vaPor(ppAvanceEstado(camino), m, 0) >= n;
  }
  const ganados = () => (ppEsPruebas() ? R.ganados(superado) : []);
  const estado = () => R.lee(SAVE.traje);
  const de = id => R.de(estado(), id, ganados());
  function pon(id, gorro) {
    const r = R.pon(estado(), id, gorro, { tiene: !!ppCole().tiene[id], lista: ganados() });
    if (r.ok) { SAVE.traje = r.estado; ppGuarda(); }
    return r;
  }
  return Object.freeze({ superado, ganados, de, pon });
})();

;
// Fans of Pop · LOS TRAJES en pantalla (tarea 965, ADR 462): pone el gorro encima de la miniatura de un compañero TUYO, lo pinta en
// el lienzo (camino y tablero) y la fila de gorros de su ficha. Nunca en las caras de tus amigos: cada pantalla lo pide.
'use strict';
const PP_TRAJE_ANCHO = 0.52, PP_TRAJE_BASE = 70 / 80;   // el gorro mide este trozo del cuadro y se apoya en esa parte de su lienzo
const ppTrajeRuta = gorro => ppDibujoRuta(PP_TRAJE_DIBUJO.clave(gorro));
const ppTrajeHtml = gorro => `<img src="${ppTrajeRuta(gorro)}" alt="">`;
// la caja del gorro dentro de un cuadro de lado 1: { x, y, w, h }
function ppTrajeCaja(id) {
  const [cx, cy] = PP_TRAJE_ANCLAS[id] || [0.5, 0.2], w = PP_TRAJE_ANCHO, h = w * 0.8;
  return { x: cx - w / 2, y: cy + w * 0.08 - h * PP_TRAJE_BASE, w, h };
}
// `caja`: la de ppCompMini. Devuelve la misma, con su gorro si lleva
function ppTrajeViste(caja, id, gorro = PP_TRAJE.de(id)) {
  if (!gorro) return caja;
  const s = document.createElement('span'), c = ppTrajeCaja(id), pct = v => (v * 100).toFixed(1) + '%';
  s.className = 'pp-tj-gorro'; s.innerHTML = ppTrajeHtml(gorro);
  Object.assign(s.style, { left: pct(c.x), top: pct(c.y), width: pct(c.w), height: pct(c.h) });
  caja.classList.add('pp-tj-puesto'); caja.appendChild(s);
  return caja;
}
/* ---------- en un lienzo ---------- */
const PP_TRAJE_IMG = {};   // gorro -> su imagen, pedida una vez
function ppTrajeImagen(gorro) {
  let im = PP_TRAJE_IMG[gorro];
  if (!im) { im = PP_TRAJE_IMG[gorro] = new Image(); im.src = ppTrajeRuta(gorro); }
  return im.complete && im.naturalWidth ? im : null;
}
// el compañero `id` está pintado centrado en (cx, cy) dentro de un cuadro de `lado`
function ppTrajePinta(c, id, cx, cy, lado) {
  const gorro = PP_TRAJE.de(id), im = gorro && ppTrajeImagen(gorro);
  if (!im) return;
  const k = ppTrajeCaja(id);
  c.drawImage(im, cx - lado / 2 + k.x * lado, cy - lado / 2 + k.y * lado, k.w * lado, k.h * lado);
}
/* ---------- la fila de la ficha ---------- */
function ppTrajeBoton(id, gorro, puesto) {
  const info = PP_TRAJE_R.GORROS.find(g => g.id === gorro), nombre = info ? tr(info.nombre) : tr('Sin gorro');
  const b = ppPfEl('button', 'pp-tj-op' + (puesto === gorro ? ' pp-on' : ''), info ? ppTrajeHtml(gorro) : '<i class="pp-tj-nada">×</i>');
  b.type = 'button'; b.setAttribute('aria-label', nombre); b.title = nombre;
  b.onclick = () => { play('select'); PP_TRAJE.pon(id, gorro); ppVentanaCompanero(id); };
  return b;
}
// bajo la habilidad: tus gorros ganados y el candado del siguiente, con el mundo que lo da
function ppTrajeFicha(t, id) {
  if (!ppEsPruebas()) return;
  const lista = PP_TRAJE.ganados(), puesto = PP_TRAJE.de(id), caja = ppPfEl('div', 'pp-tj', `<b>${ppEsc(tr('Gorros'))}</b>`);
  if (lista.length) {
    const fila = ppPfEl('div', 'pp-tj-fila');
    fila.append(ppTrajeBoton(id, null, puesto), ...lista.map(g => ppTrajeBoton(id, g, puesto)));
    caja.appendChild(fila);
  }
  const sig = PP_TRAJE_R.GORROS.find(g => !lista.includes(g.id) && PP_MUNDOS[g.mundo]);
  if (sig) caja.appendChild(ppPfEl('small', '', ppEsc(tr('Supera el mundo {m} y ganas: {g}', { m: tr(PP_MUNDOS[sig.mundo].nombre), g: tr(sig.nombre) }))));
  t.appendChild(caja);
}
// la primera vez que abres Compañeros con un gorro ganado, Lola lo cuenta
function ppTrajeAvisa() { if (PP_TRAJE.ganados().length) ppTutorial('traje'); }

;
// Fans of Pop · LA CASITA de los compañeros, las reglas (tarea 959, ADR 465): una habitación con seis huecos y tres estilos de mueble por
// hueco. Los muebles se ganan juntando estrellas jugando (no se compran). Dominio puro: las estrellas, lo guardado y los muebles
// ganados entran por parámetro; lo conecta js/comun/casita/casita-juego.js.
'use strict';
const PP_CASITA_R = (() => {
  const HUECOS_ESTRELLAS = Object.freeze(['cama', 'alfombra', 'cuadro', 'planta', 'lampara', 'juguete']);
  // la pared y el suelo solo llegan con los packs de cada mundo (tarea 987)
  const HUECOS = Object.freeze([...HUECOS_ESTRELLAS, 'pared', 'suelo']);
  const ESTILOS = Object.freeze(['chuche', 'playa', 'espacio']);
  // las estrellas que pide cada mueble, en el orden en que se ganan: primero los seis de chuche, luego playa y espacio
  const PRECIOS = Object.freeze([0, 0, 10, 20, 30, 45, 60, 75, 95, 115, 140, 165, 195, 225, 260, 300, 350, 400]);
  const MUEBLES = Object.freeze(ESTILOS.flatMap((estilo, i) => HUECOS_ESTRELLAS.map((hueco, j) =>
    Object.freeze({ id: `${hueco}-${estilo}`, hueco, estilo, estrellas: PRECIOS[i * HUECOS_ESTRELLAS.length + j] }))));
  // un estilo: uno de los de estrellas o el de un mundo (`m<mundo>`, y en dorado `o<mundo>`)
  const esEstilo = v => typeof v === 'string' && (ESTILOS.includes(v) || /^[mo][a-z]+$/.test(v));
  // la suma de los récords de estrellas de cada nivel, en cualquier dificultad
  const estrellasDe = mejor => Object.values(mejor || {}).reduce((t, v) => t + (Number.isFinite(v) && v > 0 ? v : 0), 0);
  const ganados = estrellas => MUEBLES.filter(m => estrellas >= m.estrellas).map(m => m.id);
  // el próximo mueble y cuánto falta, o null si ya están todos; `desde` es lo que pedía el anterior (para la barra)
  function siguiente(estrellas) {
    const i = MUEBLES.findIndex(m => estrellas < m.estrellas);
    if (i < 0) return null;
    const desde = i ? MUEBLES[i - 1].estrellas : 0, hasta = MUEBLES[i].estrellas;
    return { mueble: MUEBLES[i], faltan: hasta - estrellas, parte: (estrellas - desde) / (hasta - desde) };
  }
  // lo guardado: lo que has elegido en cada hueco ('' = vacío a propósito) y los muebles que ya has visto
  function lee(g) {
    const puesto = {};
    for (const h of HUECOS) {
      const v = g && g.puesto ? g.puesto[h] : undefined;
      if (v === '' || esEstilo(v)) puesto[h] = v;
    }
    return { puesto, vistos: Array.isArray(g && g.vistos) ? g.vistos.filter(x => typeof x === 'string') : [], regalo: g && typeof g.regalo === 'string' ? g.regalo : '' };
  }
  // qué se ve en un hueco: lo elegido si lo tienes; sin elegir, el primero que ganaste
  function enHueco(estado, hueco, lista) {
    const elegido = estado.puesto[hueco];
    if (elegido === '') return null;
    if (elegido && lista.includes(`${hueco}-${elegido}`)) return elegido;
    return ESTILOS.find(e => lista.includes(`${hueco}-${e}`)) || null;
  }
  // poner (o quitar con '') el mueble de un hueco
  function pon(estado, hueco, estilo, lista) {
    if (!HUECOS.includes(hueco)) return { ok: false, error: 'hueco' };
    if (estilo !== '' && !lista.includes(`${hueco}-${estilo}`)) return { ok: false, error: 'no_tiene' };
    return { ok: true, estado: { ...estado, puesto: { ...estado.puesto, [hueco]: estilo } } };
  }
  const nuevos = (estado, lista) => lista.filter(id => !estado.vistos.includes(id));
  const ve = (estado, lista) => ({ ...estado, vistos: [...estado.vistos, ...nuevos(estado, lista)] });
  return Object.freeze({ HUECOS, ESTILOS, MUEBLES, estrellasDe, ganados, siguiente, lee, enHueco, pon, nuevos, ve });
})();
if (typeof module !== 'undefined') module.exports = PP_CASITA_R;

;
// Fans of Pop · LA CASITA POR MUNDOS, las reglas (tarea 987, ADR 469): cada mundo de las regiones 1 y 6 (tarea 744, solo en pruebas) da gratis un mueble exclusivo al superarlo,
// su versión dorada (15 perlas o todas las estrellas del mundo) y vende un pack de habitación (40 perlas). Dominio puro: qué mundos has
// superado y lo comprado entran por parámetro; lo conecta js/comun/casita/casita-juego.js. Los ids de artículo y sus precios son los de los SQL 348 y 370.
'use strict';
const PP_CASITA_MUNDOS_R = (() => {
  const PRECIOS = Object.freeze({ oro: 15, pack: 40 });
  // n: el número del mundo en PP_MUNDOS (0 = Jardín)
  // regalo y extra: en qué hueco van; base y giro: el dibujo que se usa (teñido) mientras no llega el suyo; pared y suelo: dos colores
  const mundo = (n, id, nombre, regalo, extra, base, giro, pared, suelo) => Object.freeze({ n, id, nombre, regalo, extra, base, giro, pared, suelo });
  const MUNDOS = Object.freeze([
    mundo(0, 'jardin', 'Jardín', 'planta', 'alfombra', 'chuche', 90, ['#cdeeb0', '#bfe79c'], ['#8fce63', '#79bd50']),
    mundo(1, 'pasteleria', 'Pastelería', 'juguete', 'cuadro', 'chuche', 25, ['#ffd9e4', '#ffc9d8'], ['#e3a064', '#d08a4c']),
    mundo(2, 'heladeria', 'Heladería', 'lampara', 'alfombra', 'chuche', 140, ['#d5f5e8', '#c2eddc'], ['#f6c98a', '#eab672']),
    mundo(3, 'playa', 'Playa', 'juguete', 'cuadro', 'playa', 0, ['#b5ecf8', '#8fe0f2'], ['#f4d58a', '#e9c46e']),
    mundo(4, 'feria', 'Feria', 'juguete', 'cuadro', 'playa', 150, ['#ffe08a', '#ffd25c'], ['#e8634f', '#d64d3a']),
    mundo(5, 'nubes', 'Reino de las nubes', 'lampara', 'cuadro', 'espacio', 320, ['#cfe9ff', '#bddfff'], ['#ffffff', '#e8f4ff']),
    mundo(6, 'bosque', 'Bosque de hadas', 'planta', 'lampara', 'playa', 40, ['#a8dca0', '#95d28c'], ['#9c6b3c', '#865a30']),
    mundo(7, 'mar', 'Fondo del mar', 'juguete', 'planta', 'espacio', 20, ['#5fc4e0', '#4fb6d4'], ['#f0d9a0', '#e2c784']),
    mundo(8, 'sakura', 'Jardín de cerezos', 'planta', 'lampara', 'chuche', 330, ['#ffe1ea', '#ffd3e0'], ['#c98a5a', '#b87848']),
    mundo(9, 'espacio', 'Espacio', 'lampara', 'juguete', 'espacio', 0, ['#2f4a86', '#28406f'], ['#8fa0b8', '#7d8da6']),
    // la región 6: todos con dibujo propio, así que su base y su giro no se usan
    mundo(50, 'colados', 'Estación de los Colados', 'lampara', 'juguete', 'chuche', 0, ['#e6dcfb', '#d9ccf7'], ['#b9805a', '#a86f4a']),
    mundo(51, 'archivo', 'Archivo del Papeleo', 'lampara', 'planta', 'chuche', 0, ['#fdf0c4', '#f8e6a8'], ['#a9c6c0', '#98b7b0']),
    mundo(52, 'chatarra', 'Chatarrería Espacial', 'juguete', 'lampara', 'chuche', 0, ['#4a4f7a', '#424770'], ['#c58a62', '#b07852']),
    mundo(53, 'altar', 'Altar de las Runas', 'juguete', 'lampara', 'chuche', 0, ['#cfd8e6', '#bfcadb'], ['#7fae62', '#6f9d54']),
    mundo(54, 'circuito', 'Circuito de los Karts', 'juguete', 'cuadro', 'chuche', 0, ['#ffd0c2', '#ffc0af'], ['#8d95a3', '#7c8493']),
    mundo(55, 'horda', 'Pradera de la Horda', 'planta', 'juguete', 'chuche', 0, ['#d9f2c4', '#cbecb0'], ['#d2a06a', '#c08f5b']),
    mundo(56, 'cielo', 'Cielo de las Islas', 'juguete', 'lampara', 'chuche', 0, ['#c3ecff', '#aee3ff'], ['#9ed77c', '#8bc96a']),
    mundo(57, 'serpiente', 'Tablero de la Serpiente', 'juguete', 'planta', 'chuche', 0, ['#fff0d6', '#ffe6bd'], ['#8cc56a', '#7ab45a']),
    mundo(58, 'laberinto', 'Laberinto de las Torres', 'planta', 'juguete', 'chuche', 0, ['#efe2c6', '#e6d6b3'], ['#79a862', '#699654']),
    mundo(59, 'jefazo', 'Torre del Jefazo', 'cuadro', 'alfombra', 'chuche', 0, ['#7a4a86', '#6e4079'], ['#e2b75a', '#d2a449']),
  ]);
  const porId = id => MUNDOS.find(m => m.id === id);
  const PIEZAS_PACK = m => [`cama-m${m.id}`, `${m.extra}-m${m.id}`, `pared-m${m.id}`, `suelo-m${m.id}`];
  const articulo = (tipo, id) => (Object.prototype.hasOwnProperty.call(PRECIOS, tipo) && porId(id) ? { id: `casa:${tipo}:${id}`, precio: PRECIOS[tipo] } : null);
  // lo que da un mundo: { regalo, oro, pack } según lo superado, lo perfecto y lo comprado (lo comprado vale aunque empieces de nuevo)
  function de(estado, id) {
    const regalo = estado.superados.includes(id);
    const oro = estado.comprados.includes(`casa:oro:${id}`) || (regalo && estado.perfectos.includes(id));
    return { regalo, oro, pack: estado.comprados.includes(`casa:pack:${id}`) };
  }
  function ganados(estado) {
    return MUNDOS.flatMap(m => {
      const t = de(estado, m.id);
      return [...(t.regalo ? [`${m.regalo}-m${m.id}`] : []), ...(t.oro ? [`${m.regalo}-o${m.id}`] : []), ...(t.pack ? PIEZAS_PACK(m) : [])];
    });
  }
  const esRegalo = id => MUNDOS.some(m => id === `${m.regalo}-m${m.id}`);
  return Object.freeze({ PRECIOS, MUNDOS, porId, PIEZAS_PACK, articulo, de, ganados, esRegalo });
})();
if (typeof module !== 'undefined') module.exports = PP_CASITA_MUNDOS_R;

;
// Fans of Pop · LA CASITA en el juego (aplicación; tarea 959, ADR 465): une las reglas de js/comun/casita/casita-reglas.js con la partida
// guardada (SAVE.casita), tus estrellas y tu colección. De momento solo en la alfa y en localhost (ppEsPruebas).
'use strict';
const PP_CASITA = (() => {
  const R = PP_CASITA_R;
  const CABEN = 3;   // compañeros a la vista en la habitación
  const estrellas = () => R.estrellasDe(SAVE.mejor);
  const M = PP_CASITA_MUNDOS_R;
  // lo que dan los mundos (tarea 987): superado, con todas sus estrellas y lo comprado con perlas
  const comprados = () => PP_SRV.comprados().filter(c => c.startsWith('fijo:casa:')).map(c => c.slice('fijo:'.length));
  function perfecto(i) {
    const desde = ppInicioMundo(i), mejor = SAVE.mejor || {};
    return Array.from({ length: PP_MUNDOS[i].niveles }, (_, k) => mejor[desde + k]).every(v => v >= 3);
  }
  function mundos() {
    const con = f => M.MUNDOS.filter(m => m.n < PP_MUNDOS.length && f(m.n)).map(m => m.id);
    return { superados: con(PP_TRAJE.superado), perfectos: con(perfecto), comprados: comprados() };
  }
  const ganados = () => (ppEsPruebas() ? [...R.ganados(estrellas()), ...M.ganados(mundos())] : []);
  const regalosNuevos = () => nuevos().filter(id => M.esRegalo(id));
  async function compra(tipo, mundo) {
    const art = M.articulo(tipo, mundo);
    if (!art) return { ok: false, error: 'no_se_vende' };
    if (comprados().includes(art.id)) return { ok: false, error: 'ya_lo_tienes' };
    return PP_SRV.compra(art.id, art.precio);
  }
  const estado = () => R.lee(SAVE.casita);
  const puesto = hueco => R.enHueco(estado(), hueco, ganados());
  function pon(hueco, estilo) {
    const r = R.pon(estado(), hueco, estilo, ganados());
    if (r.ok) { SAVE.casita = r.estado; ppGuarda(); }
    return r;
  }
  const nuevos = () => R.nuevos(estado(), ganados());
  function ve() {
    if (!nuevos().length) return;
    SAVE.casita = R.ve(estado(), ganados()); ppGuarda();
  }
  // quién está en casa: tu equipo de Niveles primero y, si sobran sitios, otros tuyos
  function enCasa() {
    const tiene = ppCole().tiene, equipo = ppEquipoDe('N').filter(id => tiene[id]);
    return [...new Set([...equipo, ...PP_COMP.IDS.filter(id => tiene[id])])].slice(0, CABEN);
  }
  return Object.freeze({ estrellas, mundos, ganados, puesto, pon, nuevos, regalosNuevos, compra, ve, enCasa });
})();

;
// Fans of Pop · LA CASITA: VISITAS Y REGALITO DIARIO, las reglas (tarea 994, ADR 472): una vez al día tus compañeros te dejan unas monedas,
// y lo que se enseña de tu casita a una amiga (y lo que se acepta de la suya). Dominio puro: el día y lo guardado entran por parámetro.
'use strict';
const PP_CASITA_VIS_R = (() => {
  const REGALO = 20, CABEN = 3;
  const hay = (estado, hoy) => !!hoy && estado.regalo !== hoy;
  function cobra(estado, hoy) {
    if (!hay(estado, hoy)) return { ok: false, error: 'ya_cogido' };
    return { ok: true, monedas: REGALO, estado: { ...estado, regalo: hoy } };
  }
  // la casita que se guarda en el servidor o llega de él: solo huecos, estilos y compañeros que este juego conoce
  function limpia(casa, { huecos, esEstilo, companeros }) {
    const puesto = {}, de = (casa && casa.puesto) || {};
    for (const h of huecos) if (esEstilo(de[h])) puesto[h] = de[h];
    const vecinos = Array.isArray(casa && casa.vecinos) ? casa.vecinos.filter(id => companeros.includes(id)).slice(0, CABEN) : [];
    return { puesto, vecinos };
  }
  return Object.freeze({ REGALO, hay, cobra, limpia });
})();
if (typeof module !== 'undefined') module.exports = PP_CASITA_VIS_R;

;
// Fans of Pop · LA PESTAÑA CASITA de la ventana de compañeros (tarea 959, ADR 465; la llama js/comun/coleccion/pantalla-album.js):
// la habitación con tus muebles y tus compañeros, cuánto falta para el siguiente y los muebles de cada hueco. Aquí solo se pinta.
'use strict';
const PP_CASITA_HUECOS = Object.freeze({ cama: 'Cama', alfombra: 'Alfombra', cuadro: 'Cuadro', planta: 'Planta', lampara: 'Lámpara', juguete: 'Juguete', pared: 'Pared', suelo: 'Suelo' });
const PP_CASITA_ESTILOS = Object.freeze({ chuche: 'Chuche', playa: 'Playa', espacio: 'Espacio' });
const PP_CASITA_V = { hueco: 'cama' };
function ppCasitaElige(hueco) { play('select'); PP_CASITA_V.hueco = hueco; ppVentanaCompaneros(); }
// un compañero de la casa: al tocarlo da un salto y suelta un corazón
function ppCasitaVecino(id, i) {
  const b = ppPfEl('button', `pp-casa-amigo pp-casa-amigo${i}`);
  b.type = 'button';
  b.setAttribute('aria-label', tr(ppSlimeDe(id).nombre));
  b.appendChild(ppTrajeViste(ppCompMini(id, 92), id));   // en una visita, con mis gorros: los suyos no se guardan
  b.onclick = () => {
    play('select'); ppVibra(15);
    b.classList.remove('pp-casa-salta'); void b.offsetWidth; b.classList.add('pp-casa-salta');
  };
  return b;
}
// `de`: qué habitación se pinta. La mía se toca (`elige`); la de una visita solo se mira (tarea 994)
function ppCasitaCuarto(de = { puesto: PP_CASITA.puesto, vecinos: PP_CASITA.enCasa(), elige: ppCasitaElige }) {
  const cuarto = ppPfEl('div', 'pp-casa');
  cuarto.appendChild(ppPfEl('div', 'pp-casa-estante'));   // debajo de la planta, para que no flote
  ppCasitaPinta(cuarto, 'pared', de.puesto('pared'));
  ppCasitaPinta(cuarto, 'suelo', de.puesto('suelo'));
  for (const hueco of PP_CASITA_R.HUECOS.filter(h => h !== 'pared' && h !== 'suelo')) {
    const estilo = de.puesto(hueco);
    if (!estilo && !de.elige) continue;
    const m = ppPfEl('button', `pp-casa-mueble pp-casa-${hueco}${estilo ? '' : ' pp-casa-vacio'}`, estilo ? ppCasitaDibujo(hueco, estilo) : '+');
    m.type = 'button';
    m.setAttribute('aria-label', tr(PP_CASITA_HUECOS[hueco]));
    if (de.elige) m.onclick = () => de.elige(hueco);
    cuarto.appendChild(m);
  }
  de.vecinos.forEach((id, i) => cuarto.appendChild(ppCasitaVecino(id, i)));
  return cuarto;
}
function ppCasitaFalta(t) {
  const s = PP_CASITA_R.siguiente(PP_CASITA.estrellas());
  if (!s) { t.appendChild(ppPfEl('p', 'pp-cm-explica', tr('¡Tienes todos los muebles!'))); return; }
  const nombre = `${tr(PP_CASITA_HUECOS[s.mueble.hueco])} · ${tr(PP_CASITA_ESTILOS[s.mueble.estilo])}`;
  t.appendChild(ppPfEl('p', 'pp-cm-explica', ppEsc(tr('Siguiente: {m}. Faltan {n} estrellas.', { m: nombre, n: s.faltan }))));
  t.appendChild(ppPfEl('div', 'pp-casa-barra', `<i style="width:${Math.round(s.parte * 100)}%"></i>`));
}
function ppCasitaHuecos(t) {
  const fila = ppPfEl('div', 'pp-casa-huecos');
  for (const hueco of PP_CASITA_R.HUECOS) {
    const b = ppPfEl('button', 'pp-casa-hueco' + (PP_CASITA_V.hueco === hueco ? ' pp-on' : ''), ppEsc(tr(PP_CASITA_HUECOS[hueco])));
    b.type = 'button';
    b.onclick = () => ppCasitaElige(hueco);
    fila.appendChild(b);
  }
  t.appendChild(fila);
}
// los estilos que se enseñan de un hueco: los de estrellas (aunque falten) y los de mundos que ya tienes
function ppCasitaOpciones(hueco, lista) {
  const base = PP_CASITA_R.MUEBLES.filter(x => x.hueco === hueco);
  const mundos = lista.filter(id => id.startsWith(`${hueco}-`)).map(id => ({ id, hueco, estilo: id.slice(hueco.length + 1) }));
  return [...base, ...mundos.filter(m => !PP_CASITA_R.ESTILOS.includes(m.estilo))];
}
// los muebles del hueco elegido: los ganados se ponen al tocarlos (tocar el puesto lo quita); los demás dicen lo que piden
function ppCasitaEstilos(t, nuevos) {
  const hueco = PP_CASITA_V.hueco, puesto = PP_CASITA.puesto(hueco), lista = PP_CASITA.ganados();
  const opciones = ppCasitaOpciones(hueco, lista);
  if (!opciones.length) { t.appendChild(ppPfEl('p', 'pp-cm-explica', tr('Llega con el pack de un mundo.'))); return; }
  const fila = ppPfEl('div', 'pp-casa-estilos');
  for (const m of opciones) {
    const tiene = lista.includes(m.id), es = puesto === m.estilo;
    const pie = tiene ? ppCasitaNombreEstilo(m.estilo) : tr('{n} estrellas', { n: m.estrellas });
    const b = ppPfEl('button', 'pp-casa-estilo' + (es ? ' pp-on' : '') + (tiene ? '' : ' pp-casa-falta'), `${ppCasitaDibujo(hueco, m.estilo)}<b>${ppEsc(pie)}</b>`);
    b.type = 'button'; b.disabled = !tiene;
    if (nuevos.includes(m.id)) b.insertAdjacentHTML('beforeend', `<em class="pp-casa-nuevo">${ppEsc(tr('Nuevo'))}</em>`);
    b.onclick = () => { play('ppPremio'); PP_CASITA.pon(hueco, es ? '' : m.estilo); ppVentanaCompaneros(); };
    fila.appendChild(b);
  }
  t.appendChild(fila);
}
function ppCasitaLlena(t) {
  const nuevos = PP_CASITA.nuevos();
  t.appendChild(ppCasitaCuarto());
  ppCasitaRegalo(t);
  ppCasitaFalta(t);
  ppCasitaHuecos(t);
  ppCasitaEstilos(t, nuevos);
  ppCasitaMundos(t);
  PP_CASITA.ve();
  ppCasitaSube();
  ppTutorial('casita');
}

;
// Fans of Pop · LA CASITA POR MUNDOS en pantalla (tarea 987, ADR 469): el dibujo de cada mueble, los mundos con su regalo, su versión
// dorada y su pack, la compra con perlas y el aviso de mueble nuevo al ganar. Aquí solo se pinta y se pregunta.
'use strict';
// mundos cuyos muebles ya tienen dibujo propio (img-liso/cs-<hueco>-m<mundo>.png); el resto usa uno de estrellas teñido
const PP_CASITA_DIBUJADOS = Object.freeze(['jardin', 'pasteleria', 'heladeria', 'playa', 'feria', 'nubes', 'bosque', 'mar', 'sakura', 'espacio',
  'colados', 'archivo', 'chatarra', 'altar', 'circuito', 'horda', 'cielo', 'serpiente', 'laberinto', 'jefazo']);
const PP_CASITA_M = { mundo: 'jardin' };
const PP_CASITA_ERRORES = Object.freeze({ no_existe: 'Aún no está a la venta.', no_se_vende: 'Aún no está a la venta.' });
// el dibujo de un mueble; la pared y el suelo, que no son dibujos, salen como una muestra de sus dos colores
function ppCasitaDibujo(hueco, estilo) {
  const oro = estilo[0] === 'o', m = PP_CASITA_MUNDOS_R.porId(estilo.slice(1));
  if (!m) return `<img src="${ppDibujoRuta(`cs-${hueco}-${estilo}`)}" alt="">`;
  if (hueco === 'pared' || hueco === 'suelo') return `<i class="pp-casa-muestra" style="${ppCasitaFranjas(m[hueco])}"></i>`;
  const propio = PP_CASITA_DIBUJADOS.includes(m.id);
  const ruta = ppDibujoRuta(`cs-${hueco}-${propio ? 'm' + m.id : m.base}`);
  if (oro) return `<img class="pp-casa-oro" src="${ruta}" alt="">`;
  return `<img src="${ruta}" alt=""${propio ? '' : ` style="filter:hue-rotate(${m.giro}deg)"`}>`;
}
const ppCasitaFranjas = ([a, b]) => `background:repeating-linear-gradient(90deg,${a} 0 34px,${b} 34px 68px)`;
// la pared o el suelo de un mundo, por detrás de los muebles
function ppCasitaPinta(cuarto, hueco, estilo) {
  const m = estilo && PP_CASITA_MUNDOS_R.porId(estilo.slice(1));
  if (m) cuarto.appendChild(ppPfEl('div', `pp-casa-fondo-${hueco}`)).style.cssText = ppCasitaFranjas(m[hueco]);
}
function ppCasitaNombreEstilo(estilo) {
  if (PP_CASITA_ESTILOS[estilo]) return tr(PP_CASITA_ESTILOS[estilo]);
  const nombre = tr(PP_CASITA_MUNDOS_R.porId(estilo.slice(1)).nombre);
  return estilo[0] === 'o' ? tr('Dorado') + ' · ' + nombre : tr('Mundo {m}', { m: nombre });   // «Playa» a secas ya es el estilo de las estrellas
}
function ppCasitaPonTodo(m) {
  for (const id of PP_CASITA_MUNDOS_R.PIEZAS_PACK(m)) PP_CASITA.pon(id.slice(0, id.indexOf('-')), 'm' + m.id);
}
// pagar con perlas: pregunta antes (js/comun/tienda/perlas-confirma.js) y, si no llegan, ofrece el pack que las da
function ppCasitaCompra(tipo, m) {
  const precio = PP_CASITA_MUNDOS_R.PRECIOS[tipo], volver = () => ppVentanaCompaneros('casita');
  const paga = async () => {
    if ((SAVE.perlas || 0) < precio) { ppFaltanPerlas(precio, paga, volver); return; }
    const r = await PP_CASITA.compra(tipo, m.id);
    volver();
    if (r.ok) play('ppPremio');
    else { PP_ALB.aviso = tr(PP_CASITA_ERRORES[r.error] || PP_ALB_ERRORES[r.error] || 'No se ha podido. Prueba otra vez.'); ppVentanaCompaneros(); }
  };
  const que = tipo === 'oro' ? tr('Mueble dorado de {m}', { m: tr(m.nombre) }) : tr('Pack de {m}', { m: tr(m.nombre) });
  ppConfirmaPerlas(precio, ppEsc(que), paga, volver);
}
function ppCasitaBotonPerlas(tipo, m, texto) {
  const b = ppBoton('', 'pp-btn2 pp-pago pp-casa-compra', () => ppCasitaCompra(tipo, m));
  b.innerHTML = `${ppEsc(tr(texto))} · ${ppPerlasPrecioHtml(PP_CASITA_MUNDOS_R.PRECIOS[tipo], 26)}`;
  return b;
}
// un premio: su dibujo, su nombre y lo que toca (ponerlo, comprarlo o cómo se gana)
function ppCasitaPremio(titulo, dibujos, accion) {
  const caja = ppPfEl('div', 'pp-casa-premio', `<b>${ppEsc(tr(titulo))}</b><span>${dibujos}</span>`);
  caja.appendChild(accion);
  return caja;
}
const ppCasitaPista = (texto, datos) => ppPfEl('p', 'pp-casa-pista', ppEsc(tr(texto, datos)));
function ppCasitaBotonPon(texto, alPulsar) {
  return ppBoton(tr(texto), 'pp-btn2 pp-casa-pon', () => { play('ppPremio'); alPulsar(); ppVentanaCompaneros(); });
}
function ppCasitaDeMundo(t, m, tiene) {
  const nombre = tr(m.nombre), pon = estilo => () => PP_CASITA.pon(m.regalo, estilo);
  t.appendChild(ppCasitaPremio('Regalo', ppCasitaDibujo(m.regalo, 'm' + m.id),
    tiene.regalo ? ppCasitaBotonPon('PONER', pon('m' + m.id)) : ppCasitaPista('Gratis al superar {m}.', { m: nombre })));
  const oro = ppCasitaPremio('Versión dorada', ppCasitaDibujo(m.regalo, 'o' + m.id),
    tiene.oro ? ppCasitaBotonPon('PONER', pon('o' + m.id)) : ppCasitaBotonPerlas('oro', m, 'DORADO'));
  if (!tiene.oro) oro.appendChild(ppCasitaPista('O gratis con todas las estrellas de {m}.', { m: nombre }));
  t.appendChild(oro);
  const piezas = PP_CASITA_MUNDOS_R.PIEZAS_PACK(m).map(id => ppCasitaDibujo(id.slice(0, id.indexOf('-')), 'm' + m.id)).join('');
  t.appendChild(ppCasitaPremio('Pack de la habitación', piezas,
    tiene.pack ? ppCasitaBotonPon('PONER TODO', () => ppCasitaPonTodo(m)) : ppCasitaBotonPerlas('pack', m, 'PACK')));
}
// con veinte mundos la fila no cabe: al repintar se queda a la vista el elegido
function ppCasitaCentra(fila) {
  requestAnimationFrame(() => {   // un cuadro después, cuando la fila ya tiene medidas
    const b = fila.querySelector('.pp-on');
    if (b) fila.scrollLeft = b.offsetLeft - fila.offsetLeft - (fila.clientWidth - b.offsetWidth) / 2;   // sin getBoundingClientRect: la ventana entra agrandándose
  });
}
function ppCasitaMundos(t) {
  const estado = PP_CASITA.mundos();
  t.appendChild(ppPfEl('h3', 'pp-casa-titulo', ppEsc(tr('Muebles de cada mundo'))));
  const fila = ppPfEl('div', 'pp-casa-mundos');
  for (const m of PP_CASITA_MUNDOS_R.MUNDOS) {
    const listo = estado.superados.includes(m.id);
    const b = ppPfEl('button', 'pp-casa-mundo' + (PP_CASITA_M.mundo === m.id ? ' pp-on' : '') + (listo ? ' pp-casa-hecho' : ''), ppEsc(tr(m.nombre)));
    b.type = 'button';
    b.onclick = () => { play('select'); PP_CASITA_M.mundo = m.id; ppVentanaCompaneros(); };
    fila.appendChild(b);
  }
  t.appendChild(fila);
  ppCasitaCentra(fila);
  const m = PP_CASITA_MUNDOS_R.porId(PP_CASITA_M.mundo);
  ppCasitaDeMundo(t, m, PP_CASITA_MUNDOS_R.de(estado, m.id));
}
// en la victoria: si un mundo te ha dado un mueble que aún no has visto, un botón para ir a ponerlo
function ppCasitaVictoria(t) {
  const [id] = PP_CASITA.regalosNuevos();
  if (!id) return;
  PP_CASITA_M.mundo = id.slice(id.indexOf('-') + 2);
  t.appendChild(ppBoton(tr('VER TU MUEBLE NUEVO'), 'pp-btn2 pp-casa-pon', () => ppVentanaCompaneros('casita')));
}

;
// Fans of Pop · LA CASITA: VISITAS Y REGALITO DIARIO en pantalla (tarea 994, ADR 472): el regalito del día de tus compañeros, mandar tu
// casita al servidor para que la vean tus amigas y la visita a la suya, con su corazón (el mismo de la pestaña Amigos, que da una vida).
'use strict';
const PP_CASITA_VIS = { subida: '', dicho: '', pedido: 0 };
const ppCasitaHayRegalo = () => ppEsPruebas() && PP_CASITA_VIS_R.hay(PP_CASITA_R.lee(SAVE.casita), ppHoy());
function ppCasitaCogeRegalo(quien) {
  const r = PP_CASITA_VIS_R.cobra(PP_CASITA_R.lee(SAVE.casita), ppHoy());
  if (!r.ok) return;
  SAVE.casita = r.estado; SAVE.monedas += r.monedas; ppGuarda();
  play('ppPremio'); ppVibra(20);
  PP_CASITA_VIS.dicho = tr('{n} te ha dejado {m} monedas.', { n: tr(ppSlimeDe(quien).nombre), m: r.monedas });
  ppVentanaCompaneros();
}
function ppCasitaRegalo(t) {
  const quien = PP_CASITA.enCasa()[0] || 'lola';
  if (ppCasitaHayRegalo()) t.appendChild(ppBoton(tr('REGALITO DE HOY'), 'pp-btn2 pp-casa-pon pp-casa-regalito', () => ppCasitaCogeRegalo(quien)));
  else if (PP_CASITA_VIS.dicho) t.appendChild(ppPfEl('p', 'pp-casa-dicho', ppEsc(PP_CASITA_VIS.dicho)));
}
const ppCasitaFiltro = () => ({ huecos: PP_CASITA_R.HUECOS, companeros: PP_COMP.IDS,
  esEstilo: v => typeof v === 'string' && (PP_CASITA_R.ESTILOS.includes(v) || ('mo'.includes(v[0]) && !!PP_CASITA_MUNDOS_R.porId(v.slice(1)))) });
// mi casita al servidor, solo si ha cambiado desde la última vez
function ppCasitaSube() {
  if (typeof PP_AMIGOS_SRV === 'undefined' || typeof CUENTA === 'undefined') return;
  const puesto = Object.fromEntries(PP_CASITA_R.HUECOS.map(h => [h, PP_CASITA.puesto(h)]));
  const casa = PP_CASITA_VIS_R.limpia({ puesto, vecinos: PP_CASITA.enCasa() }, ppCasitaFiltro()), clave = (CUENTA.usuario || '') + JSON.stringify(casa);
  if (clave === PP_CASITA_VIS.subida) return;
  PP_AMIGOS_SRV.guardaCasa(casa).then(r => { if (r.ok) PP_CASITA_VIS.subida = clave; });
}
async function ppCasitaDaCorazon(a, boton) {
  boton.disabled = true;
  const r = await PP_AMIGOS_SRV.corazon([a.codigo]);
  if (r.ok && r.resumen.enviados) ppAmFiesta();
  boton.textContent = !r.ok ? ppAmAviso(r.motivo) : r.resumen.enviados ? tr('¡CORAZÓN ENVIADO!') : tr('Hoy ya no le caben más.');
  boton.disabled = !!r.ok;   // si ha fallado, se puede reintentar
}
function ppCasitaVisitaPinta(t, a, casa) {
  const { puesto, vecinos } = PP_CASITA_VIS_R.limpia(casa, ppCasitaFiltro());
  t.appendChild(ppCasitaCuarto({ puesto: h => puesto[h] || null, vecinos, elige: null }));
  const b = ppBoton(tr('DEJARLE UN CORAZÓN'), 'pp-btn2 pp-casa-pon pp-casa-regalito', () => ppCasitaDaCorazon(a, b));
  t.appendChild(b);
}
// la casita de una amiga, desde su perfil
function ppCasitaVisita(a) {
  const t = ppAbre(`<h2>${ppEsc(tr('La casita de {n}', { n: ppAmNombre(a) }))}</h2>`);
  t.classList.add('pp-am', 'pp-casa-visita');
  const espera = t.appendChild(ppAmEl('p', 'pp-sub', tr('Un momento…')));
  ppBotonVolver(t, () => ppAmFichaAbre(a), { tema: 'amigos' });
  const mio = ++PP_CASITA_VIS.pedido;
  PP_AMIGOS_SRV.casa(a.codigo).then(r => {
    if (mio !== PP_CASITA_VIS.pedido || !espera.isConnected) return;
    // 'servidor': las funciones aún no existen
    if (!r.ok || !r.casa) { espera.textContent = r.ok ? tr('Todavía no ha arreglado su casita.') : r.motivo === 'servidor' ? tr('Las visitas abren muy pronto.') : ppAmAviso(r.motivo); return; }
    espera.remove();
    ppCasitaVisitaPinta(t, a, r.casa);
  });
}
