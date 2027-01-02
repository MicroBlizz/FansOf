// Fans of Pop · el DIBUJO de las mecánicas de los mundos 59 y 60 (tarea 744), con los dibujos de Yoshi: la TORRE con sus balas, su marcador y el
// aviso de colocarla; y las CARTAS boca abajo, lo que el compañero ha mirado y el giro al tocarlas. Las reglas, en mundos/mecanicas/torres-cartas.js.
// Lo llaman mecanicas-dibujo.js y pintar.js.
'use strict';
const PP_MEC_R6D_DIBUJO = (() => {
  const TIRO = 0.4, GIRO = 0.7, TINTA = '#6a2a5a';
  const CARA = Object.freeze({ regalo: { texto: '+2', color: '#2f9a4a', dibujo: 'f-jefazo-corona' }, trampa: { texto: '¡!', color: '#d8405a', dibujo: 'f-jefazo-bandera' } });
  let tiro = null;   // el último disparo: { e, celdas, t0 }
  let giro = null;   // la última carta girada: { e, i, que, t0 }
  function dibujo(c, nombre, x, y, ancho) {
    const im = PP_IMG[nombre]; if (!im) return false;
    const h = ancho * im.height / im.width;
    c.drawImage(im, x - ancho / 2, y - h / 2, ancho, h);
    return true;
  }
  function toque(e, r) {
    const tc = r.tc; if (!tc) return;
    if (tc.disparo) { tiro = { e, celdas: tc.disparo, t0: null }; play('ppPista'); }
    if (!tc.carta) return;
    giro = { e, ...tc.carta, t0: null };
    const regalo = tc.carta.que === 'regalo';
    ppFlota(regalo ? tr('¡Regalo! +2 toques') : tr('¡Trampa! Se inflan las de al lado'), null, 'medio', CARA[tc.carta.que].color);
    play(regalo ? 'ppPremio' : 'ppUnpop');
  }
  // un rótulo con borde blanco, centrado en (x, y)
  function rotulo(c, texto, x, y, alto, color) {
    c.save(); c.font = `700 ${Math.round(alto)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = alto * 0.28; c.strokeStyle = '#fff'; c.strokeText(texto, x, y); c.fillStyle = color; c.fillText(texto, x, y);
    c.restore();
  }
  function balas(c, e, g, t) {
    if (!tiro || tiro.e !== e) return;
    if (tiro.t0 === null) tiro.t0 = t;
    const f = (t - tiro.t0) / TIRO; if (f >= 1) { tiro = null; return; }
    const [ax, ay] = ppCentro(g, e.torre);
    for (const j of tiro.celdas) {
      const [bx, by] = ppCentro(g, j);
      dibujo(c, 'f-laberinto-bala', ax + (bx - ax) * f, ay + (by - ay) * f - Math.sin(f * Math.PI) * g.celda, g.celda * 0.7);
    }
  }
  function torre(c, T, g, t) {
    const e = T.mec;
    if (e.torre === -1) { if (!T.hecho) rotulo(c, tr('¡Coloca tu torre!'), g.x + g.n * g.celda / 2, g.y + g.celda * 0.6, g.celda * 1.1, TINTA); return; }
    const [x, y] = ppCentro(g, e.torre), salta = tiro && tiro.e === e ? 1.12 : 1 + 0.03 * Math.sin(t * 3);
    if (!dibujo(c, 'f-laberinto-torre', x, y - g.celda * 0.45, g.celda * 1.9 * salta)) { c.beginPath(); c.arc(x, y, g.celda * 0.6, 0, Math.PI * 2); c.fillStyle = '#ff9ac0'; c.fill(); }
    rotulo(c, String(PP_MEC_TC.CADA - e.cuenta), x + g.celda * 0.8, y + g.celda * 0.4, g.celda * 0.9, TINTA);
    balas(c, e, g, t);
  }
  function carta(c, x, y, ancho) {
    if (dibujo(c, 'casilla-jefazo', x, y, ancho)) return;
    c.beginPath(); c.roundRect(x - ancho * 0.4, y - ancho * 0.5, ancho * 0.8, ancho, ancho * 0.12); c.fillStyle = '#ffd64a'; c.fill(); c.lineWidth = ancho * 0.08; c.strokeStyle = TINTA; c.stroke();
  }
  // lo que hay por la otra cara (la que ha mirado el compañero, o la recién girada)
  function cara(c, que, x, y, ancho) {
    const k = CARA[que];
    dibujo(c, k.dibujo, x, y - ancho * 0.2, ancho * 0.8);
    rotulo(c, k.texto, x, y + ancho * 0.25, ancho * 0.6, k.color);
  }
  // la carta recién girada: se estrecha, enseña su cara y se va
  function girando(c, e, g, t) {
    if (!giro || giro.e !== e) return;
    if (giro.t0 === null) giro.t0 = t;
    const f = (t - giro.t0) / GIRO; if (f >= 1) { giro = null; return; }
    const [x, y] = ppCentro(g, giro.i), ancho = g.celda * 1.9;
    c.save(); c.translate(x, y - f * g.celda); c.scale(Math.max(0.05, Math.abs(Math.cos(Math.min(1, f * 2) * Math.PI))), 1);
    if (f < 0.25) carta(c, 0, 0, ancho); else cara(c, giro.que, 0, 0, ancho);
    c.restore();
  }
  function cartas(c, T, g, t) {
    const e = T.mec;
    Object.keys(e.cartas).map(Number).forEach((i, k) => {
      const [x, y] = ppCentro(g, i), ancho = g.celda * 1.5 * (1 + 0.05 * Math.sin(t * 3 + k));
      carta(c, x, y, ancho);
      if (e.vistas.includes(i)) cara(c, e.cartas[i], x, y, ancho);
    });
    girando(c, e, g, t);
  }
  // el botón redondo junto al tablero: los toques que faltan para el disparo
  function marcador(c, T) {
    const e = T && T.mec;
    if (!e || e.torre === undefined || T.nim || T.hecho || T.repite) return;
    const faltan = PP_MEC_TC.CADA - e.cuenta;
    PP_MEC_R6C_DIBUJO.chapa(c, T, 'casilla-laberinto', e.torre < 0 ? '?' : String(faltan), '#c0508a', e.torre < 0 ? 1 : e.cuenta / PP_MEC_TC.CADA);
  }
  return Object.freeze({ toque, torre, cartas, marcador });
})();
