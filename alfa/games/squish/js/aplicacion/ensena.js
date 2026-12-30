// Fans of Squish · aplicación · ENSEÑA: que a los animales se les gira y que las zanahorias enterradas se arrancan, sin una palabra. En el
// primer puzle del huerto, bocadillo y mano; en los dos siguientes, solo el bocadillo; después nada, y si te atascas ladea la cabeza al que le toca.
'use strict';
(() => {
  const CON_MANO = 1, CON_BOCADILLO = 3, ATASCO = 14;
  const jugando = E => E.escena === 'juego' && E.huerto && !E.suj && !E.reto && SQ.libre();
  const enElHuerto = E => E.n - SQ.HABITACIONES[1].desde;
  // de las soluciones guardadas, la que más se parece a lo que ya hay puesto
  function laSuya({ sol }, puestos) {
    const iguales = s => Object.keys(puestos).filter(k => s[k] && String(SQ.celdas(k, s[k])) === String(SQ.celdas(k, puestos[k]))).length;
    return sol && sol.reduce((mejor, s) => (iguales(s) > iguales(mejor) ? s : mejor));
  }
  // el primero sin colocar que, tal como está girado, no encaja en ella
  function leFalta(E) {
    const sol = laSuya(E.base, SQ.puestos());
    return sol && E.A.find(a => !a.puesto && sol[a.k] && String(SQ.forma(a.k, a.giro)) !== String(SQ.forma(a.k, sol[a.k][2] || 0)));
  }
  SQ.pideGirar = a => { const { E } = SQ; return jugando(E) && enElHuerto(E) < CON_BOCADILLO && leFalta(E) === a; };
  SQ.ladea = a => { const { E } = SQ; return jugando(E) && enElHuerto(E) >= CON_BOCADILLO && E.mano.quieto > ATASCO && leFalta(E) === a ? Math.sin(E.tau * 2.6) * 0.3 : 0; };
  // a dónde señala la mano: { a } al animal que hay que tocar, { brote } a la zanahoria de la que tirar, o null
  SQ.senala = () => {
    const { E } = SQ;
    if (!jugando(E) || E.mano.t < 0.7) return null;
    const a = enElHuerto(E) < CON_MANO && leFalta(E);
    if (a) return { a };
    const l = E.puzle;
    return !E.mano.visto && E.n === SQ.PUZLES.findIndex(p => p.tirones) && SQ.puedeTirar(l, l.brotes[0]) ? { brote: l.brotes[0] } : null;
  };
})();
