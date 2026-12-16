// Fans of Pop · EL CORAZÓN QUE SE ROMPE, el dibujo (tarea 882, Pepins 16-12-2026, opción A): el hueco del corazón perdido se queda vacío y encima el
// corazón tiembla, se agrieta y sus dos mitades se separan y caen girando. Las cifras salen de PP_CORAZON_ROTO (reglas.js).
// Lee de Pop: PP_IMG, PP_LISO, ppCorazon, ppDibujaEn. Lo usan la barra de corazones (js/comun/pantallas/barra-recursos.js) y el marcador del duelo (js/comun/partida/marcador.js).
'use strict';
// la grieta en zigzag, de arriba abajo, en fracciones del lado L del corazón (x, y desde su centro)
const PP_CORAZON_GRIETA = Object.freeze([[0.015, -0.4], [-0.085, -0.22], [0.075, -0.08], [-0.07, 0.08], [0.06, 0.22], [0, 0.38]]);
// una mitad (d = -1 izquierda, 1 derecha) del sprite, ya separada, caída y girada según la fase f
function ppMitadCorazon(c, x, y, L, d, f) {
  const R = PP_CORAZON_ROTO, g = PP_CORAZON_GRIETA;
  c.save(); c.translate(x + d * f.sep * R.separaMax / 100 * L, y + f.caida * R.caidaMax / 100 * L); c.rotate(d * f.giro * R.giroMax);
  c.beginPath(); c.moveTo(g[0][0] * L, -L / 2 - 4);
  g.forEach(p => c.lineTo(p[0] * L, p[1] * L));
  c.lineTo(0, L / 2 + 4); c.lineTo(d * L, L / 2 + 4); c.lineTo(d * L, -L / 2 - 4); c.closePath(); c.clip();
  c.globalAlpha = f.alfa; ppDibujaEn(c, 'i-vida', 0, 0, L, true); c.restore();
}
// los huecos que se rompen ahora en la barra (o null): con el golpe apagado (dano 0) apunta cuántos corazones hay; con el golpe, compara
// (PP_FX.dano lo pone ppFxDano en js/comun/dibujo/efectos.js; PP_FX.vidasVistas es lo último dibujado sin golpe)
function ppCorazonesRotos(vidas, dano) {
  if (dano <= 0) { PP_FX.vidasVistas = vidas; return null; }
  return PP_CORAZON_ROTO.rotos(PP_FX.vidasVistas, vidas);
}
// el corazón de la posición (x, y), de tamaño `s`, a punto `t` (0 a 1) de romperse. Sin el sprite liso, solo el hueco vacío
function ppCorazonRoto(c, x, y, s, t) {
  ppCorazon(c, x, y, s, false);   // el hueco, ya vacío
  if (!PP_IMG['i-vida']) return;
  const f = PP_CORAZON_ROTO.fase(t), L = PP_LISO ? s * 1.3 : s;
  if (f.entero) {
    c.save(); c.translate(f.temblor * L * 0.04, 0); ppDibujaEn(c, 'i-vida', x, y, L, true);
    if (f.grieta) { c.strokeStyle = '#5a1030'; c.lineWidth = Math.max(2, L * 0.025); c.beginPath(); PP_CORAZON_GRIETA.forEach((p, i) => (i ? c.lineTo(x + p[0] * L, y + p[1] * L) : c.moveTo(x + p[0] * L, y + p[1] * L))); c.stroke(); }
    c.restore(); return;
  }
  ppMitadCorazon(c, x, y, L, -1, f); ppMitadCorazon(c, x, y, L, 1, f);
}
