// Fans of Squish · aplicación · AYUDA: la pista (coloca bien un animal; los que estorban vuelven al suelo) y Repetir.
'use strict';
SQ.vuela = (a, x, y, alLlegar) => { SQ.E.vuelos.push({ a, x0: a.x, y0: a.y, x, y, t: 0, d: 0.5, alLlegar }); };
SQ.ponPista = () => {
  const { E } = SQ, { voz } = SQ.puertos, q = SQ.pista(E.puzle, SQ.puestos());
  if (!q) return false;
  const a = E.A.find(b => b.k === q.k), mias = new Set(SQ.celdas(a.k, q.sitio).map(String));
  a.puesto = null;
  for (const b of E.A) if (b !== a && b.puesto && SQ.celdas(b.k, b.puesto).some(c => mias.has(String(c)))) { SQ.quita(b); SQ.vuela(b, ...b.en); }
  SQ.vuela(a, ...SQ.sitio(a, q.sitio), () => { a.puesto = q.sitio; SQ.revisa(); });
  voz.pop(); voz.habla(a.k, 'coge');
  return true;
};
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
    SQ.quita(a);
    if (fuera) SQ.vuela(a, ...a.en);
  }
  E.lios = 0;
  SQ.calla();
};
// 'pagada'; 'anuncio', si no hay monedas (de momento sale gratis); 'sin_monedas' en el reto, que va al ranking y no las regala; null si no hay pista que dar
SQ.compraPista = () => {
  const { E } = SQ, { pista } = AJUSTES.reglas, paga = E.guarda.monedas >= pista;
  if (!SQ.libre() || E.suj) return null;
  if (E.reto && !paga) return 'sin_monedas';
  if (!SQ.ponPista()) return null;
  E.ayuda = true;
  if (!paga) return 'anuncio';
  E.guarda.monedas -= pista;
  SQ.salva();
  return 'pagada';
};
