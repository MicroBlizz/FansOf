// Fans of Squish · adaptador · DEDO: del toque en la pantalla a casillas del juego (aplicacion/coger.js).
'use strict';
SQ.ponDedo = (caja, aire, suena) => {
  const pos = e => { const r = caja.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * SQ.W * SQ.E.z + SQ.E.x0, (e.clientY - r.top) / r.height * SQ.H * SQ.E.z]; };
  const esElSuyo = e => SQ.E.suj && e.pointerId === SQ.E.suj.id;
  aire.addEventListener('pointerdown', e => {
    e.preventDefault(); suena();
    if (SQ.E.tun) { if (SQ.E.tun.t > 0.3) SQ.salTunel(); return; }   // el túnel se salta con un toque
    if (SQ.E.escena === 'fiesta' && SQ.puertos.escena.estrellas.toca(...pos(e))) { SQ.puertos.voz.pop(); return; }
    if (!SQ.coge(...pos(e), e.pointerId)) return;
    try { aire.setPointerCapture(e.pointerId); } catch (fallo) { console.warn('Squish: el dedo ya se había levantado', fallo); SQ.suelta(); }
  });
  aire.addEventListener('pointermove', e => { if (esElSuyo(e)) SQ.arrastra(...pos(e)); });
  for (const fin of ['pointerup', 'pointercancel']) aire.addEventListener(fin, e => { if (esElSuyo(e)) SQ.suelta(); });
  caja.addEventListener('contextmenu', e => e.preventDefault());
};
