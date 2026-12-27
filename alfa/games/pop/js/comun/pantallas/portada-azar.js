// Fans of Pop · LA PORTADA en el lienzo: el pop-it de muestra que se revienta solo y con el dedo, su hueco sobre los botones y el logo (abajo),
// con las cositas AL AZAR (tarea 850; Pepins 13-12-2026: «que las cositas que flotan sean al azar siempre que abras esa pantalla y
// muchas; y el tablero pop, con skins aleatorias»): cada vez que se abre la portada salen 20 cositas sacadas al azar de todas las que ya
// pintó Yoshi para los mundos. El pop del tablero ya no va al azar (Pepins, 14-12-2026, tarea 871: es una demo del juego). Solo en pruebas; fuera, la portada de siempre. Las reglas, en portada-azar-reglas.js.
'use strict';
const PP_PORTADA_AZAR = (() => {
  const R = PP_PORTADA_AZAR_R, CUANTAS = 20;
  const activo = () => ppEsPruebas();

  // todas las cositas que flotan de todos los mundos, sin repetir (las de siempre, las de la región 1 y las de las regiones nuevas)
  function todas() {
    const fondos = PP_MUNDOS.map(M => M.fondo).filter(Boolean);
    return [...new Set([...PP_FLOTANTES, ...PP_FLOTA_NUEVOS, ...fondos.flatMap(f => PP_YOSHI.flotasDe(f))])];
  }

  let cositas = null;
  // al abrir la portada: otras cositas. No se piden aquí: ya las baja la segunda tanda de la carga (js/comun/partida/carga-dibujos.js), y
  // primero salen las que ya llegaron
  function abre(azar = Math.random) {
    if (!activo()) { cositas = null; return; }
    const lista = todas();
    cositas = R.cositas(lista, lista.filter(k => PP_IMG[k]), CUANTAS, azar);
  }
  // lo que flota en la portada ({ lista, n }) o null (lo de siempre del fondo del Jardín)
  const flota = () => (activo() && cositas ? { lista: cositas, n: CUANTAS } : null);
  return Object.freeze({ CUANTAS, todas, abre, flota });
})();

/* ---------- la portada: un pop-it de muestra que se revienta solo ---------- */
// Daniel (30-10-2026): además de reventarse solo, se puede tocar. Tu dedo hace pop (o vuelve a subir una reventada, como un
// pop-it de verdad) y, mientras juegas con él, el automático descansa un poco. Va al 80 % (Pepins, tarea 868: «se ven muy pequeñitos»).
const PP_PORTADA = { T: null, prox: 0, x: 270, esc: 0.8, cy: 0 };
const PP_PORTADA_CAMBIA = 14;
// tope: de los botones de `cuales` (de pie, la pastilla, el tablero del día y ¡Visítanos!), el que esté más arriba, en el lienzo (0: nada)
function ppTopePastilla(cuales = ['record', 'diario', 'redes']) {
  const tops = cuales.map(k => $pp('#pp-' + k)).filter(e => e && e.offsetParent).map(e => e.getBoundingClientRect().top);
  return tops.length ? (Math.min(...tops) - PP_CV.getBoundingClientRect().top) / PP_V.sc : 0;
}
// lo mismo, pero sin contar lo que se anima: JUGAR late y su borde sube y baja (el logo, en apaisada, se apoya en él)
function ppTopeQuieto(cuales) {
  const tops = cuales.map(k => $pp('#pp-' + k)).filter(e => e && e.offsetParent).map(e => e.offsetTop);
  return tops.length ? Math.min(...tops) : 0;
}
// un pop-it de muestra, una demo del juego (Pepins, 14-12-2026, tarea 871): una forma sencilla al azar (cuadrados, cojín, flor), con el
// pop normal, sin repetir la anterior
function ppTableroPortada() {
  const todas = [PP_FORMAS[4][0], PP_FORMAS[5][4], PP_FORMAS[5][2], PP_FORMAS[6][0], PP_FORMAS[6][1]];
  let f; do f = todas[Math.floor(Math.random() * todas.length)]; while (todas.length > 1 && f === PP_PORTADA.forma);
  PP_PORTADA.forma = f;
  const n = f.length, mask = new Uint8Array(n * n), need = new Array(n * n).fill(0);
  f.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === '#') { mask[y * n + x] = 1; need[y * n + x] = 1; } }));
  return ppNuevoTablero({ g: 0, lado: n, mask, need, opt: [], limite: 99, amigos: 0, jefe: false }, { equipo: [] });
}
// punto del lienzo a burbuja de la portada; -1 si no hay
function ppPortadaCelda(lx, ly) {
  const T = PP_PORTADA.T; if (!T) return -1;
  const e = PP_PORTADA.esc, bx = (lx - PP_PORTADA.x) / e + ppSitios(T.n).cx, by = (ly - PP_PORTADA.cy) / e + ppGeom(3).y + 220;
  const i = ppCeldaEn(ppGeom(T.n), bx, by);
  return i >= 0 && T.mask[i] ? i : -1;
}
// el centro de la burbuja `i` y su radio, en el lienzo (el realce del ratón, js/comun/entrada/raton-teclado.js)
function ppPortadaCentro(i) {
  const T = PP_PORTADA.T, g = ppGeom(T.n), e = PP_PORTADA.esc, [x, y] = ppCentro(g, i);
  return { x: PP_PORTADA.x + (x - ppSitios(T.n).cx) * e, y: PP_PORTADA.cy + (y - ppGeom(3).y - 220) * e, r: g.celda * 0.48 * e };
}
function ppPortadaToque(lx, ly) {
  const T = PP_PORTADA.T, i = ppPortadaCelda(lx, ly); if (i < 0) return;
  const arriba = T.up[i] > 0;
  T.up[i] = arriba ? 0 : 1;
  ppFxToque(T, i, { pops: arriba ? [i] : [], subes: arriba ? [] : [i], grietas: [], hecho: false });
  PP_PORTADA.prox = 3.5;   // el automático espera mientras juegas
}
function ppPintaPortada(c, t, dt) {
  ppPintaFondo(c, 'fondo-jardin', t, false, PP_PORTADA_AZAR.flota());   // cositas al azar (tarea 850)
  // Daniel (31-10-2026): «que el pop-it del menú no sea siempre el mismo»: cada vez sale una forma al azar (concha, cucurucho, flor…)
  // y cambia al vaciarse o cada PP_PORTADA_CAMBIA segundos
  PP_PORTADA.vida = (PP_PORTADA.vida || 0) + dt;
  if (!PP_PORTADA.T || ppResuelto(PP_PORTADA.T) || PP_PORTADA.vida > PP_PORTADA_CAMBIA) { PP_PORTADA.T = ppTableroPortada(); PP_PORTADA.vida = 0; ppFxEntraSala(PP_PORTADA.T); }
  PP_PORTADA.prox -= dt;
  // con una ventana abierta no hace pop solo: parecía que el toque la atravesaba (Pepins, 04-12-2026)
  if (PP_PORTADA.prox <= 0 && $pp('#pp-modal').hidden) { const T = PP_PORTADA.T, i = Math.floor(Math.random() * T.up.length); const r = ppToca(T, i); if (r) ppFxToque(T, i, r); T.hecho = false; T.toques = 0; PP_PORTADA.prox = rand(0.6, 1.2); }
  ppFxAvanza(dt);
  const S = ppPortadaSitios(), P = S.popit(ppTopePastilla(S.mira.popit)), medio = ppSitios(3).cx;
  PP_PORTADA.x = P.x; PP_PORTADA.cy = P.cy; PP_PORTADA.esc = P.esc;   // también para los toques (ppPortadaCelda)
  c.save(); c.translate(P.x, P.cy); c.scale(P.esc, P.esc); c.translate(-medio, -(ppGeom(3).y + 220)); ppPintaTablero(c, PP_PORTADA.T, t); ppPintaEfectos(c, t); c.restore();
  ppPintaLogo(c, t, S.logo(ppTopeQuieto(S.mira.logo)));
}
// el logo con su lema, dibujado como de pie (centrado en 270) y llevado a su sitio
function ppPintaLogo(c, t, sitio) {
  const { x, y } = PP_PORTADA_MEDIDAS.LOGO;
  c.save(); c.translate(sitio.x, sitio.y); c.scale(sitio.esc, sitio.esc); c.translate(-x, -y);
  // «POP» es el logo de Yoshi con letras de pop-it (Daniel eligió la semilla 9, 30-10-2026); si aún no ha cargado, en letra
  const logo = PP_IMG['logo-pop'];
  if (logo) {
    const w = 330, h = w * logo.height / logo.width, bota = Math.sin(t * 2.2) * 4;
    ppTitulo(c, 'FANS OF', 270, 84, 56);
    c.save(); c.imageSmoothingEnabled = PP_LISO; c.translate(270, 208 + bota); c.rotate(Math.sin(t * 1.3) * 0.025);
    c.drawImage(logo, -w / 2, -h / 2, w, h); c.restore();
    ppTexto(c, tr('Haz pop, rescata, repite'), 270, 322, 28, '#fff', 'center', '#e0468f');
  } else {
    ppTitulo(c, 'FANS OF', 270, 110, 60);
    ppTitulo(c, 'POP', 270, 190, 110);
    ppTexto(c, tr('Haz pop, rescata, repite'), 270, 258, 28, '#fff', 'center', '#e0468f');
  }
  c.restore();
}
