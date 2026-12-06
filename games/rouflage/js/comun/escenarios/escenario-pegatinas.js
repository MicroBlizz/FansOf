// Fans of Rouflage · PEGATINAS EN TU ESCENARIO (25-10-2026, «sí con todo» de Daniel): las pegatinas del chat que tienes (pegMias, pegatinas-datos.js)
// se pegan en el suelo y en las paredes de Mi escenario, como calcomanías: no estorban al andar ni a los muebles. Pestaña PEGATINAS del editor: eliges
// una y tocas donde va; con QUITAR, tocas una para despegarla. Como mucho ESC_PEG.MAX. Se guardan en SAVE.escenario.g y viajan con el escenario
// (salaADatos: d.g = [[número, x, y, giro]]); se dibujan en el editor (escDibuja), en la sala con amigos y en la partida (pintaMundoEsc, mapa-escenario.js).
// Aquí, las pegatinas como datos y su dibujo; pegarlas a dedo es del editor (modos/editor/escenario-pegar.js).
'use strict';

const ESC_PEG = { MAX: 24, LADO: 62, sel: 0, quitar: false };

// dibuja las pegatinas de una sala en c (ya en unidades del mundo), las que caen en R
function pegPintaSala(c, sala, R) {
  for (const p of sala.peg || []) {
    if (R && (p.x < R.x0 - 40 || p.x > R.x1 + 40 || p.y < R.y0 - 40 || p.y > R.y1 + 40)) continue;
    const cv = pegLienzo(p.n, 96); if (!cv) continue;
    c.save(); c.translate(p.x, p.y); c.rotate(p.r || 0); c.drawImage(cv, -ESC_PEG.LADO / 2, -ESC_PEG.LADO / 2, ESC_PEG.LADO, ESC_PEG.LADO); c.restore();
  }
}
const pegDeDatos = g => (Array.isArray(g) ? g.slice(0, ESC_PEG.MAX).filter(q => Array.isArray(q) && PEG_CHAT[q[0]]).map(q => ({ n: q[0] | 0, x: +q[1] || 0, y: +q[2] || 0, r: Math.max(-0.5, Math.min(0.5, +q[3] || 0)) })) : []);
const pegADatos = peg => (peg || []).slice(0, ESC_PEG.MAX).map(p => [p.n, Math.round(p.x), Math.round(p.y), Math.round((p.r || 0) * 100) / 100]);
