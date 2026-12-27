// Fans of Pop · LA TRANSICIÓN A COMBATE, dibujo (tarea 1010): un lienzo encima de toda la pantalla donde los pops de la biblioteca (con su
// carita) tapan y destapan según transicion-reglas.js. Mientras dura no llegan los toques a lo de debajo. Solo en pruebas (ppEsPruebas).
'use strict';
const PP_TRANS = (() => {
  const R = PP_TRANS_R, FONDOS = ['#ffb3d9', '#ffd6a5', '#fff3a0', '#a8f0c6', '#9fdcff'];
  let pops = null, activa = false;

  // los pops que salen: uno de cada tanto de los que tienen dibujo, para que haya colores; se piden antes (ppEscEntra) para que ya estén
  function prepara() {
    if (pops) return;
    const conArte = PP_POPS.filter(p => p.arte !== false && p.mundo >= 0), salto = Math.max(1, Math.floor(conArte.length / 7));
    pops = conArte.filter((_, k) => k % salto === 0).slice(0, 7).map((p, k) => PP_POPS_VISTA.muestra(p.id, 96, false, k));
  }

  function lienzo() {
    const cv = document.createElement('canvas'), k = Math.min(2, window.devicePixelRatio || 1);
    cv.id = 'pp-transicion';
    cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:1000;touch-action:none';
    cv.width = Math.round(window.innerWidth * k); cv.height = Math.round(window.innerHeight * k);
    document.body.appendChild(cv);
    return cv;
  }

  function pinta(c, f, G, t, ancho, alto) {
    c.clearRect(0, 0, ancho, alto);
    c.globalAlpha = R.destello(t) * 0.75; c.fillStyle = '#fff'; c.fillRect(0, 0, ancho, alto); c.globalAlpha = 1;
    for (const q of G.celdas) {
      const e = R.escala(f, R.orden(f, q.x / ancho, q.y / alto, q.fila, alto / ancho), t);
      if (!e) continue;
      const n = (q.fila * 3 + Math.round(q.x / G.paso)) % pops.length, lado = G.paso * 1.45 * e;
      c.fillStyle = FONDOS[n % FONDOS.length];
      c.beginPath(); c.arc(q.x, q.y, G.radio * e, 0, Math.PI * 2); c.fill();   // el disco de debajo: sin huecos entre pops
      c.drawImage(pops[n], q.x - lado / 2, q.y - lado / 2, lado, lado);
    }
  }

  // pasa la forma `n` y llama a `cubierta` una vez, con la pantalla tapada (o al momento si ya hay otra en marcha)
  function lanza(n, cubierta) {
    if (activa) return;
    activa = true;
    prepara();
    const f = R.forma(n), cv = lienzo(), c = cv.getContext('2d'), k = cv.width / window.innerWidth;
    const ancho = window.innerWidth, alto = window.innerHeight, G = R.rejilla(ancho, alto);
    c.scale(k, k);
    let inicio = null, hecho = false, sonado = 0;
    const abre = () => { if (!hecho) { hecho = true; cubierta(); } };
    const fin = () => { if (!activa) return; abre(); activa = false; cv.remove(); clearTimeout(red); };
    const red = setTimeout(fin, R.TOTAL + 1500);   // con la app en segundo plano no hay fotogramas: se acaba igual
    play('ppSalto');
    const paso = ahora => {
      if (!activa) return;
      if (inicio === null) inicio = ahora;
      const t = ahora - inicio;
      if (t >= R.TOTAL) { fin(); return; }
      if (t > R.T.destello && !hecho && t > R.T.destello + sonado * 90) play('ppPop', sonado++);
      if (t >= R.CUBIERTA && !hecho) { abre(); ppVibra(25); }
      pinta(c, f, G, t, ancho, alto);
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  return Object.freeze({ prepara, lanza, activa: () => activa });
})();
