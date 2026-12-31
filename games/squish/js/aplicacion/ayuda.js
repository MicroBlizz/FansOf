// Fans of Squish · aplicación · AYUDA: la pista (coloca bien un animal; los que estorban vuelven al suelo) y Repetir.
'use strict';
SQ.vuela = (a, x, y, alLlegar) => { SQ.E.vuelos.push({ a, x0: a.x, y0: a.y, x, y, t: 0, d: 0.5, alLlegar }); };
(() => {
  // saca a tirones una zanahoria enterrada, o lleva a un animal a su sitio (los que estorban vuelven al suelo)
  function lleva(E, q) {
    const a = E.A.find(b => b.k === q.k), { voz } = SQ.puertos, suelta = q.suelta || q.sitio, mias = SQ.celdas(a.k, q.sitio);
    a.puesto = null;
    for (const b of E.A) if (b !== a && b.puesto && ((q.fuera || []).includes(b.k) || SQ.pisa(mias, SQ.celdas(b.k, b.puesto)))) { SQ.quita(b); SQ.vuela(b, ...b.en); }
    const vueltas = ((suelta[2] || 0) - a.giro + 4) % 4;
    if (vueltas) { SQ.ponGiro(a, suelta[2] || 0); a.quiereAng += vueltas * Math.PI / 2; }
    SQ.vuela(a, ...SQ.sitio(a, suelta), () => SQ.asienta(a, suelta, q.sitio));
    voz.pop(); voz.habla(a.k, 'coge');
  }
  SQ.ponPista = () => {
    const { E } = SQ, q = SQ.pista(E.puzle, SQ.puestos());
    if (!q) return false;
    if (q.tira) SQ.tiraZanahoria(q.tira); else lleva(E, q);
    return true;
  };
})();
SQ.sigueVuelos = dt => {
  const { E } = SQ;
  if (!E.vuelos.length) return;
  for (const v of E.vuelos) {
    v.t += dt;
    const k = Math.min(1, v.t / v.d), q = SQ.suave(k);
    v.a.x = v.x0 + (v.x - v.x0) * q; v.a.y = v.y0 + (v.y - v.y0) * q; v.a.salto = Math.sin(k * Math.PI) * 1.6;
  }
  const ya = E.vuelos.filter(v => v.t >= v.d);
  if (!ya.length) return;
  E.vuelos = E.vuelos.filter(v => v.t < v.d);
  for (const v of ya) { v.a.salto = 0; v.a.b.golpe(v.a.x, v.a.y, 2.4); }
  SQ.puertos.voz.chof();
  if (!E.vuelos.length) for (const v of ya) if (v.alLlegar) v.alLlegar();
};
SQ.repite = () => {
  const { E } = SQ;
  if (E.lio || E.vuelos.length || E.entrada > 0) return;
  SQ.puertos.voz.giro();
  E.suj = null;
  for (const a of E.A) {
    const fuera = a.puesto || a.x !== a.en[0] || a.y !== a.en[1];
    a.liado = false; a.nocabe = false;
    if (a.giro) { SQ.ponGiro(a, 0); a.quiereAng = Math.round(a.quiereAng / SQ.TAU) * SQ.TAU; }
    SQ.quita(a);
    if (fuera) SQ.vuela(a, ...a.en);
  }
  E.lios = 0;
  if (E.puzle !== E.base) { E.puzle = E.base; SQ.puertos.escena.tablero(E.base, E.OX, E.OY); }
  SQ.montaHuerto();
  SQ.calla();
};
// Lo que se ofrece ahora (dominio/pistas.js); null si no se puede pedir o, en el reto, si ya no quedan
SQ.ofrecePista = () => {
  const { E } = SQ;
  if (!SQ.libre() || E.suj) return null;
  if (E.guarda.pistasGratis > 0 && !E.reto) return { cuesta: 0, paga: true, anuncio: false, gratis: true };
  if (SQ.hayPistaDelDia(E)) return { cuesta: 0, paga: true, anuncio: false, gratis: true, delDia: true };
  return SQ.precioPista(E.pistas, E.guarda.monedas, !!E.reto, AJUSTES.reglas.pistas);
};
// la compra con 'monedas' o con 'anuncio' (de momento sale gratis); true si la ha puesto
SQ.compraPista = como => {
  const { E } = SQ, oferta = SQ.ofrecePista();
  if (!oferta || !(como === 'anuncio' ? oferta.anuncio : oferta.paga) || !SQ.ponPista()) return false;
  E.ayuda = true;
  if (E.n === -2 && !E.reto) E.guarda.hoyFuera = E.diaHoy;
  if (oferta.delDia) E.guarda.tienda.dia.pistas++;
  else if (oferta.gratis) E.guarda.pistasGratis--;   // la de regalo no encarece la siguiente
  else { E.pistas++; if (como === 'monedas') E.guarda.monedas -= oferta.cuesta; }
  SQ.salva();
  return true;
};
