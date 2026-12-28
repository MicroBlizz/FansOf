// Fans Of Tapas · adaptador · DEDOS: distingue tocar (cortar al compás) de deslizar (partir lo que haya por el camino). Lo que alTocar deja
// pendiente (un toque fuera de compás, un tajo del toque de gracia y, a prueba, un acierto) no se resuelve hasta saber que no era el principio de
// un deslizamiento; si lo era, se llama a su `anula`, si lo tiene.
'use strict';
FT.creaToques = ({ raiz, camara, reloj, activo, alTocar, alDeslizar, alResolver }) => {
  const dedos = new Map(), ESPERA = 0.11, DESLIZA = 24;   // segundos y píxeles
  function baja(e) {
    if (!activo() || e.target.closest('button')) return;
    e.preventDefault();
    const [x, y] = camara.dedo(e), d = { x, y, x0: x, y0: y, cortes: 0, estela: [[x, y, reloj.t]], desliza: false, pendiente: null, t: reloj.t };
    dedos.set(e.pointerId, d);
    d.pendiente = alTocar(x, y, d);   // null si ya está todo hecho
  }
  function sigue(d, x, y) {
    if (Math.hypot(x - d.x0, y - d.y0) > DESLIZA) { d.desliza = true; d.pendiente?.anula?.(); d.pendiente = null; }
    if (Math.hypot(x - d.x, y - d.y) < 3) return;
    if (d.desliza) alDeslizar(d, x, y);
    d.x = x; d.y = y; d.estela.push([x, y, reloj.t]);
  }
  function mueve(e) {
    const d = dedos.get(e.pointerId);
    if (!d) return;
    const juntos = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const q of juntos.length ? juntos : [e]) sigue(d, ...camara.dedo(q));
  }
  function resuelve(d) { if (!d.pendiente) return; const que = d.pendiente; d.pendiente = null; alResolver(que, d); }
  function sube(e) { const d = dedos.get(e.pointerId); if (d) { resuelve(d); dedos.delete(e.pointerId); } }
  raiz.addEventListener('pointerdown', baja);
  raiz.addEventListener('pointermove', mueve);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, sube);
  for (const n of ['contextmenu', 'touchmove', 'selectstart']) raiz.addEventListener(n, e => { if (!(e.target.closest && e.target.closest('.ft-libre'))) e.preventDefault(); }, { passive: false });   // .ft-libre: listas y cajas de texto, que sí se mueven y se seleccionan
  return {
    get hay() { return dedos.size > 0; },
    paso() { for (const d of dedos.values()) if (reloj.t - d.t > ESPERA) resuelve(d); },
    zanja() { for (const d of dedos.values()) resuelve(d); },
    estelas: () => [...dedos.values()].filter(d => d.desliza).map(d => d.estela.filter(q => reloj.t - q[2] < 0.16)),
  };
};
