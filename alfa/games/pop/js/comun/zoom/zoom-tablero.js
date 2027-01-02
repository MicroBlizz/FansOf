// Fans of Pop · el ZOOM del tablero normal en la partida (adaptador; tarea 152, nodo A15): guarda la cámara del nivel en juego, le pasa los
// dedos a PP_GESTOS (tocar, arrastrar, pellizcar) y da la geometría con zoom a ppGeom (js/comun/dibujo/pintar.js), así todo lo que se pinta
// sobre el tablero (burbujas, efectos, ataques) sigue al zoom sin saberlo. Las reglas, en js/comun/zoom/zoom-reglas.js.
// Solo en la sala, con tableros de 8x8 o más y fuera de los duelos del nivel; en lo demás, ppGeom sigue igual que siempre.
'use strict';
const PP_ZOOM = (() => {
  const R = PP_ZOOM_REGLAS;
  const est = { T: null, cam: null, gestos: null };
  const escala = () => PP_V.sc || 1;

  // ¿hay zoom en el tablero de n x n que se está pintando o tocando?
  const activo = n => !!(est.T && est.cam && PP_PANT.actual === 'sala' && PP_P && PP_P.T === est.T && est.T.n === n && !est.T.nim);
  // al empezar un nivel (ppEntraEn, js/comun/partida/partida.js): el tablero entero a la vista
  function empieza(T) {
    est.T = R.usa(T.n) && !T.nim ? T : null;
    est.cam = est.T ? R.inicial(ppGeomBase(T.n)) : null;
    if (est.gestos) est.gestos.suelta();
  }
  // el lienzo ha cambiado de forma o de tamaño: el tablero entero otra vez, en su sitio nuevo
  const recoloca = () => { if (est.T) est.cam = R.inicial(ppGeomBase(est.T.n)); };
  const geom = base => (activo(base.n) ? R.geom(base, est.cam) : base);
  // al pintar el tablero con zoom, lo que se sale de su ventana no se ve
  function recorta(c, n) {
    if (!activo(n)) return;
    const r = R.recorte(ppGeomBase(n));
    c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
  }
  const base = () => ppGeomBase(est.T.n);
  // la lupa (tarea 1085): en los tableros de burbujas pequeñas, un toque acerca y otro vuelve al tablero entero
  // (nunca en la repetición de la mejor jugada ni en su vídeo, js/comun/victoria/video-juego.js, ni con el nivel acabado)
  const hayLupa = () => !!PP_P && !!PP_P.T && activo(PP_P.T.n) && !PP_P.T.hecho && !est.T.repite && R.quiereLupa(base(), escala());
  const sitioLupa = () => ppSitios(est.T.n).lupa;
  const enLupa = (x, y) => { if (!hayLupa()) return false; const L = sitioLupa(); return Math.hypot(x - L.x, y - L.y) <= L.r + 6; };
  function toca(x, y) {
    const b0 = base();
    if (enLupa(x, y)) { play('select'); est.cam = R.lupa(b0, est.cam, escala()); return; }
    if (PP_GRUA.toca(est.T, x, y)) return;   // el contador de la grúa (mundo 53, js/comun/partida/grua.js)
    if (x < b0.x || y < b0.y || x >= b0.x + b0.lado || y >= b0.y + b0.lado) return;   // fuera de la ventana no hay burbujas a la vista
    if (R.acercado(base(), est.cam) && R.enMini(base(), x, y)) { est.cam = R.inicial(base()); return; }   // el cuadrito: «ver todo»
    const i = ppCeldaEn(ppGeom(est.T.n), x, y);
    if (i >= 0) ppToque(i);
  }
  const arrastra = (dx, dy) => { est.cam = R.arrastra(base(), est.cam, dx, dy, escala()); };
  const pellizca = (x, y, f) => { est.cam = R.pellizca(base(), est.cam, x, y, f, escala()); };
  const agarra = (x, y) => PP_GRUA.agarra(est.T, x, y, R.acercado(base(), est.cam));
  const gestos = () => est.gestos || (est.gestos = PP_GESTOS.crea({ alTocar: toca, alArrastrar: arrastra, alPellizcar: pellizca, alAgarrar: agarra }));
  // los dedos (desde js/principal.js): devuelven true si el zoom se queda con el gesto
  function abajo(id, x, y, t) { if (!PP_P || !PP_P.T || !activo(PP_P.T.n)) return false; gestos().abajo(id, x, y, t); return true; }
  function mueve(id, x, y) { if (!est.gestos || !est.gestos.dedos()) return false; est.gestos.mueve(id, x, y); return true; }
  function arriba(id, t) { if (!est.gestos || !est.gestos.dedos()) return false; est.gestos.arriba(id, t); return true; }
  const cancela = () => { if (est.gestos) est.gestos.suelta(); };
  // la rueda (o el pellizco del panel táctil): sobre la ventana del tablero, y más zoom cuanto más gira
  function rueda(x, y, deltaY) {
    if (!PP_P || !PP_P.T || !activo(PP_P.T.n) || !deltaY) return false;
    const b0 = base();
    if (x < b0.x || y < b0.y || x >= b0.x + b0.lado || y >= b0.y + b0.lado) return false;
    pellizca(x, y, Math.exp(-Math.max(-100, Math.min(100, deltaY)) * 0.0014));
    return true;
  }
  // de cerca, el cuadrito de abajo a la derecha: el tablero en pequeño y el marco amarillo de lo que se ve (tocarlo lo enseña entero)
  function pintaMini(c) {
    if (!PP_P || !PP_P.T || !activo(PP_P.T.n) || !R.acercado(base(), est.cam)) return;
    const b = base(), m = R.mini(b), k = m.lado / b.n, T = est.T, f = R.marco(b, est.cam);
    c.save(); c.fillStyle = 'rgba(40,20,50,0.45)'; c.beginPath(); c.roundRect(m.x - 4, m.y - 4, m.lado + 8, m.lado + 8, 10); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < T.up.length; i++) if (T.up[i] && (!T.mask || T.mask[i])) c.fillRect(m.x + (i % b.n) * k + 1, m.y + Math.floor(i / b.n) * k + 1, k - 2, k - 2);
    c.strokeStyle = '#ffd400'; c.lineWidth = 3; c.strokeRect(f.x, f.y, f.w, f.h); c.restore();
  }
  // el botón redondo naranja con su lupa: + para acercar, - para volver
  function pintaLupa(c) {
    if (!hayLupa()) return;
    const { x, y, r } = sitioLupa(), g = c.createLinearGradient(0, y - r, 0, y + r), q = r * 0.34;
    g.addColorStop(0, '#ffc04d'); g.addColorStop(1, '#ff8a2a');
    c.save(); c.lineCap = 'round';
    c.beginPath(); c.arc(x, y + 5, r + 3, 0, Math.PI * 2); c.fillStyle = 'rgba(200,90,8,0.55)'; c.fill();
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke();
    c.beginPath(); c.arc(x - 3, y - 3, r * 0.4, 0, Math.PI * 2); c.moveTo(x + 7, y + 7); c.lineTo(x + r * 0.52, y + r * 0.52);
    c.moveTo(x - 3 - q / 2, y - 3); c.lineTo(x - 3 + q / 2, y - 3);
    if (!R.acercado(base(), est.cam)) { c.moveTo(x - 3, y - 3 - q / 2); c.lineTo(x - 3, y - 3 + q / 2); }
    c.stroke(); c.restore();
  }
  return Object.freeze({ base, activo, empieza, recoloca, geom, recorta, abajo, mueve, arriba, cancela, rueda, pintaMini, pintaLupa, enLupa });
})();
