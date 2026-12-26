// Fans of Pop · CREA TU NIVEL, acercar y alejar el tablero (tarea 996): dos dedos acercan y mueven, el cuadrito de la esquina vuelve a
// verlo entero y una pildorita lo enseña la primera vez sin parar nada. Pintando, un dedo sigue pintando; si llega el segundo, el trazo
// a medias se deshace. Las cuentas de la cámara son las del tablero normal (js/comun/zoom/zoom-reglas.js) y los gestos, PP_GESTOS.
'use strict';
const PP_CREA_ZOOM = (() => {
  const R = PP_ZOOM_REGLAS, PISTA_S = 7, PISTA_DESDE = 10, BORDE = 20;   // la pista, unos segundos y solo en tableros donde hace falta
  const est = { n: 0, cam: null, gestos: null, pintor: null, pista: 0 };
  const escala = () => PP_V.sc || 1;
  const base = () => ppCreaCaja(PP_CREA_R.ladoDe(PP_CREA.dibujo));
  const pintando = () => PP_CREA.fase === 'pinta' && PP_CREA.paso === 'pinta';
  const dentro = (b, x, y) => x >= b.x && y >= b.y && x < b.x + b.lado && y < b.y + b.lado;
  function empieza() { est.cam = null; est.pintor = null; est.pista = 0; if (est.gestos) est.gestos.suelta(); }
  // la geometría con la que se pinta y se toca el tablero
  function geom(b) {
    if (est.n !== b.n || !est.cam) { est.n = b.n; est.cam = R.inicial(b); }
    est.cam = R.limita(b, est.cam, escala());
    return R.geom(b, est.cam);
  }
  function toca(x, y) { if (PP_CREA && PP_CREA.fase === 'juega') ppCreaPop(ppCeldaEn(ppGeom(PP_CREA.T.n), x, y)); }
  const arrastra = (dx, dy) => { est.cam = R.arrastra(base(), est.cam, dx, dy, escala()); };
  function pellizca(x, y, f) {
    est.cam = R.pellizca(base(), est.cam, x, y, f, escala());
    if (Math.abs(f - 1) > 0.01) sabido();
  }
  const gestos = () => est.gestos || (est.gestos = PP_GESTOS.crea({ alTocar: toca, alArrastrar: arrastra, alPellizcar: pellizca }));
  // llega el segundo dedo mientras se pintaba: se deshace el trazo y los dos pasan a mover la cámara
  function aDosDedos(id, x, y, t) {
    const p = est.pintor; est.pintor = null;
    PP_CREA.pintando = false; PP_CREA.dibujo = p.antes; ppCreaRehaz();
    gestos().abajo(p.id, p.x, p.y, t); gestos().abajo(id, x, y, t);
  }
  // los tres devuelven true si el zoom se queda con el dedo
  function abajo(id, x, y, t) {
    const b = base();
    // el segundo dedo vale caiga donde caiga; el primero, solo dentro del tablero
    if (est.gestos && est.gestos.dedos()) { est.gestos.abajo(id, x, y, t); return true; }
    if (est.pintor && est.pintor.id !== id) { aDosDedos(id, x, y, t); return true; }
    if (!dentro(b, x, y)) return false;
    if (est.cam && R.acercado(b, est.cam) && R.enMini(b, x, y)) { est.cam = R.inicial(b); return true; }   // el cuadrito: «ver todo»
    if (pintando()) { est.pintor = { id, x, y, antes: PP_CREA.dibujo }; return false; }
    gestos().abajo(id, x, y, t); return true;
  }
  function mueve(id, x, y) {
    if (est.pintor && est.pintor.id === id) { est.pintor.x = x; est.pintor.y = y; return false; }
    if (!est.gestos || !est.gestos.dedos()) return false;
    est.gestos.mueve(id, x, y); return true;
  }
  function arriba(id, t) {
    if (est.pintor && est.pintor.id === id) { est.pintor = null; return false; }
    if (!est.gestos || !est.gestos.dedos()) return false;
    est.gestos.arriba(id, t); return true;
  }
  const cancela = () => { est.pintor = null; if (est.gestos) est.gestos.suelta(); };
  function rueda(x, y, deltaY) {
    if (!PP_CREA || !deltaY || !dentro(base(), x, y)) return false;
    pellizca(x, y, Math.exp(-Math.max(-100, Math.min(100, deltaY)) * 0.0014));
    return true;
  }
  /* ---------- el dibujo ---------- */
  // lo que se sale de la ventana (la bandeja, sin pisar los huecos de arriba ni los botones de abajo) no se ve
  const ventana = b => ({ x: b.x - BORDE, y: b.y - BORDE, w: b.lado + BORDE * 2, h: b.lado + BORDE * 2 });
  function recorta(c) {
    if (!est.cam || !R.acercado(base(), est.cam)) return;   // sin acercar, la bandeja se ve entera
    const r = ventana(base());
    c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 52); c.clip();
  }
  // de cerca, un marco rosa alrededor de la ventana
  function pintaMarco(c, b) {
    const r = ventana(b);
    c.save(); c.lineWidth = 8; c.strokeStyle = '#ff77b4'; c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 52); c.stroke(); c.restore();
  }
  function pintaMini(c) {
    const b = base();
    if (!est.cam || !R.acercado(b, est.cam)) return;
    pintaMarco(c, b);
    const m = R.mini(b), k = m.lado / b.n, f = R.marco(b, est.cam);
    c.save(); c.fillStyle = 'rgba(168,50,108,0.6)'; c.beginPath(); c.roundRect(m.x - 5, m.y - 5, m.lado + 10, m.lado + 10, 14); c.fill();
    c.fillStyle = '#fff';
    const quedan = PP_CREA.fase === 'juega' ? PP_CREA.T.up : PP_CREA.dibujo;   // jugando, solo lo que sigue levantado
    quedan.forEach((v, i) => { if (v) c.fillRect(m.x + (i % b.n) * k + 0.5, m.y + Math.floor(i / b.n) * k + 0.5, k - 1, k - 1); });
    c.strokeStyle = '#ffd34d'; c.lineWidth = 4; c.strokeRect(f.x, f.y, f.w, f.h); c.restore();
  }
  function sabido() { if (!SAVE.tuto.creaZoom) { SAVE.tuto.creaZoom = 1; ppGuarda(); } }
  // la pildorita con dos yemas que se separan; se va sola o en cuanto se pellizca
  function pintaPista(c, t) {
    const b = base();
    if (SAVE.tuto.creaZoom || b.n < PISTA_DESDE) return;
    if (!est.pista) est.pista = t;
    if (t - est.pista > PISTA_S) { sabido(); return; }
    const y = b.y + b.lado - 30, abre = 10 + 22 * Math.abs(Math.sin(t * 2.2));
    c.save(); c.fillStyle = 'rgba(255,79,160,0.85)'; c.strokeStyle = '#fff'; c.lineWidth = 4;
    for (const s of [-1, 1]) { c.beginPath(); c.arc(270 + s * abre, y - 62 - s * abre * 0.6, 14, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.restore();
    ppPintaPildora(c, tr('Acerca con dos dedos'), y, 22, '#a8326c', '#ff77b4');
  }
  return Object.freeze({ empieza, geom, abajo, mueve, arriba, cancela, rueda, recorta, pintaMini, pintaPista });
})();
