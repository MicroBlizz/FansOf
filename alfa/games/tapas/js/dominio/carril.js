// Fans Of Tapas · dominio · CARRIL: las bolas que dicen en qué pulso hay que cortar. Cada bola es { b, n, t, pasada }: su pulso, cómo se
// acertó (0 aún no, 1 bien, 2 clavada), los segundos desde que se resolvió y si se perdió. Puro: el pulso actual siempre llega de fuera.
'use strict';
FT.creaCarril = (R, dura = () => R.pulso) => {   // dura(pulso): segundos que dura ahí un pulso
  let bolas = [];
  const viva = a => !a.n && !a.pasada;
  function cercana(pulso) {
    let mejor = null;
    for (const a of bolas) if (!a.n && (!mejor || Math.abs(pulso - a.b) < Math.abs(pulso - mejor.b))) mejor = a;
    return mejor;
  }
  return {
    get bolas() { return bolas; },
    viva,
    pon(b) { if (!bolas.some(a => a.b === b)) bolas.push({ b, n: 0, t: 0, pasada: false }); },
    // Juzga un toque contra su bola: n 2 clavado, 1 bien, 0 fuera; `error` en segundos (negativo, pronto)
    juzga(pulso) {
      const bola = cercana(pulso);
      if (!bola) return { n: 0, bola: null, error: -Infinity };
      const error = (pulso - bola.b) * dura(pulso), lejos = Math.abs(error);
      return { n: lejos < R.clavado ? 2 : lejos < R.bien ? 1 : 0, bola, error };
    },
    // Avanza: quita las ya resueltas y devuelve cuántas se han escapado ahora
    pasa(pulso, dt) {
      let perdidas = 0;
      for (const a of bolas) {
        if (!viva(a)) a.t += dt;
        else if ((pulso - a.b) * dura(pulso) > R.perdida) { a.pasada = true; perdidas++; }
      }
      bolas = bolas.filter(a => a.t <= 0.3);
      return perdidas;
    },
    // la bola que se había dado por cortada vuelve al carril: aquel toque no contaba
    devuelve(bola) { bola.n = 0; bola.t = 0; },
    limpia() { bolas = []; },
  };
};
