// Fans of Squish · aplicación · GIRAR: un toque da a un animal un cuarto de vuelta. En el suelo gira siempre; en el tablero, si ahí le cabe.
'use strict';
SQ.ponGiro = (a, giro) => { a.giro = giro; [a.w, a.h] = SQ.medida(a.k, giro); a.c = SQ.forma(a.k, giro); };
SQ.conGiro = (r, c, giro) => (giro ? [r, c, giro] : [r, c]);
(() => {
  // dónde queda si gira sobre su centro: el hueco que mejor le pilla, o null
  function encima(a, giro) {
    const { E } = SQ, [w, h] = SQ.medida(a.k, giro), r = a.y - E.OY - h / 2, c = a.x - E.OX - w / 2, puestos = SQ.puestos();
    const cerca = [[Math.floor(r + 0.01), Math.floor(c + 0.01)], [Math.floor(r + 0.01), Math.ceil(c - 0.01)], [Math.ceil(r - 0.01), Math.floor(c + 0.01)], [Math.ceil(r - 0.01), Math.ceil(c - 0.01)]];
    const sitio = cerca.find(([y, x]) => SQ.cabe(E.puzle, a.k, SQ.conGiro(y, x, giro), puestos));
    return sitio ? SQ.conGiro(...sitio, giro) : null;
  }
  SQ.gira = a => {
    const { voz } = SQ.puertos, giro = (a.giro + 1) % 4, sitio = a.puesto && encima(a, giro);
    if (a.puesto && !sitio) { a.susto = 0.6; a.b.golpe(a.x, a.y, 2); voz.habla(a.k, 'no'); return; }
    SQ.ponGiro(a, giro); a.quiereAng += Math.PI / 2;
    SQ.E.mano.visto = true; SQ.E.mano.quieto = 0;
    voz.giro(); a.brinco = 0.3;
    a.mareado = Math.min(3, a.mareado + 0.75);   // se marea un poco; cuantas más vueltas seguidas, más. Es solo gracia
    if (sitio) SQ.encaja(a, sitio); else SQ.alSuelo(a);
  };
  SQ.sigueGiro = (a, dt) => { a.ang += (a.quiereAng + SQ.ladea(a) - a.ang) * Math.min(1, dt * 16); a.mareado = Math.max(0, a.mareado - dt); };
})();
