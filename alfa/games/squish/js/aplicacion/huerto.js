// Fans of Squish · aplicación · HUERTO: lo que pasa en el tablero mientras se juega (zanahorias que salen, el topo que cambia de agujero, la
// calabaza que crece) y los líos que solo hay aquí. Las reglas están en dominio/huerto.js; cómo se ve, en adaptadores/huerto/.
'use strict';
// lo que el puzle tiene de vivo ahora, para pintarlo: la sombra (en la fiesta sale el sol para todos), la calabaza, dónde asoma el topo y dónde se rebozan
SQ.vivoHuerto = () => {
  const { E } = SQ, l = E.puzle, puestos = SQ.puestos();
  return { sombra: l.sombra ? (E.escena === 'fiesta' ? new Set() : SQ.enSombra(l, puestos)) : null, grande: SQ.calabazaGrande(l, puestos), topo: l.agujeros ? SQ.dondeTopo(l, puestos) : null };
};
SQ.montaHuerto = () => {
  const { E } = SQ;
  E.topo = E.huerto ? SQ.creaTopo(E) : null;
  if (E.huerto) SQ.puertos.escena.vivo(SQ.vivoHuerto());
};
// después de colocar a uno: CrazyBunny arranca las zanahorias que toca
SQ.cambiaHuerto = a => {
  const { E } = SQ;
  if (!E.huerto) return;
  const salen = SQ.arranca(E.puzle, a.k, a.puesto);
  E.puzle = SQ.trasPoner(E.puzle, a.k, a.puesto);
  salen.forEach((q, i) => SQ.puertos.escena.saca(q, i * 0.12));
  if (salen.length) { SQ.puertos.voz.pop(); SQ.corazones(a, 2 + salen.length); }
};
SQ.tiraZanahoria = q => {
  const { E } = SQ;
  E.puzle = SQ.tira(E.puzle, q);
  SQ.puertos.escena.saca(q, 0); SQ.puertos.voz.pop(); SQ.puertos.voz.tono(260, 880, 0.18, 0.25);
};
// el dedo en una casilla sin animal: saca la zanahoria si aún queda un tirón; si no, el trasto da un botecito
SQ.tocaSuelo = (r, c) => {
  if (SQ.puedeTirar(SQ.E.puzle, [r, c])) SQ.tiraZanahoria([r, c]); else SQ.puertos.escena.saltaTrasto(r, c);
};
SQ.sigueHuerto = dt => {
  const { E } = SQ;
  if (!E.huerto || E.escena === 'tunel') return;
  const vivo = SQ.vivoHuerto();
  SQ.puertos.escena.vivo(vivo, dt);
  if (E.escena === 'juego' || E.escena === 'fiesta') SQ.sigueTopo(E, vivo.topo, dt);
};
(() => {
  const llora = (a, cara, voz) => { a.cara = cara; a.salto = Math.abs(Math.sin(SQ.E.tau * 14)) * 0.08; if (voz) SQ.puertos.voz.habla(a.k, 'no'); };
  // pringado: se sacude y salpica de barro
  function barro(a) {
    let n = 0;
    return {
      dur: 1.9,
      empieza() { SQ.puertos.voz.ruido(0.3, 700, 160, 0.5); },
      paso(t) {
        a.sucio = Math.min(1, t * 3); a.gy = Math.sin(t * 34) * 0.16 * (t < 1.5 ? 1 : 0);
        llora(a, t < 1.4 ? 'apre' : 'enfado');
        if (t > n * 0.3 && n < 5) { n++; SQ.puertos.escena.salpica(a.x, a.y); SQ.puertos.voz.ruido(0.1, 900, 260, 0.25); }
      },
      acaba() {},
    };
  }
  // MechaVaca al sol se recalienta; MeerCat a la sombra se queda frita
  function sol(a) {
    let n = 0;
    if (a.k === 'meer') return { dur: 1.7, empieza() { SQ.puertos.voz.tono(420, 150, 0.9, 0.16); }, paso(t) { a.cara = 'cerr'; a.gy = Math.sin(t * 2.4) * 0.12; a.sueno = 1; }, acaba() {} };
    return {
      dur: 2.1,
      empieza() { SQ.puertos.voz.habla('cow', 'no'); },
      paso(t) {
        a.cara = t < 1.6 ? 'apre' : 'mareo'; a.rojo = Math.min(1, t) * (t < 1.7 ? 1 : 0.4); a.tiembla = t < 1.6;
        if (t > n * 0.35) { SQ.E.humos.push({ x: a.x + (n % 2 ? 0.5 : -0.5), y: a.y - 0.4, t: 0 }); n++; SQ.puertos.voz.ruido(0.25, 3200, 1500, 0.12); }
      },
      acaba() { a.rojo = 0; },
    };
  }
  const PROPIOS = { barro, sol }, COMO = { conejoN: 'bunny', sqA: 'sq', zorroB: 'fox', castorV: 'beaver', mapacheD: 'coon', huronR: 'huron' };
  SQ.lioDe = a => PROPIOS[SQ.porque(SQ.E.puzle, a.k, SQ.puestos())] || SQ.LIOS[COMO[a.k] || SQ.especie(a.k)];
})();
