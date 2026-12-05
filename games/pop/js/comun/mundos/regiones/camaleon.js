// Fans of Pop · EL ASPA CAMALEÓN de la región 2 (tarea #152, nodo B2). Empieza con cara de ASPA (sus 4 esquinas) y CADA TOQUE DEL JUGADOR
// (los de un compañero, las ayudas y el martillo no) la da la vuelta: del aspa pasa a CRUZ (ella y sus 4 vecinas, como una normal) y de la cruz
// al aspa. Todas las camaleonas del tablero cambian a la vez. La cara vive en el propio `esp` de la partida: PP_ESP.camaleon (aspa) y
// PP_ESP.camaleonCruz (cruz), así ppEfecto no cambia de firma; quien juega toque a toque trabaja sobre una COPIA de `esp` y llama a `tras`.
// El mínimo de toques (`optimo`): se resuelve el tablero dejando que cada camaleona ofrezca sus dos caras (ppOptimoGrande con toques de más)
// y se mira si el orden par/impar lo permite: la cara de ahora, en los turnos 1, 3, 5…, y la otra, en los 2, 4, 6…; las demás burbujas rellenan
// los huecos. Si no cabe, se añaden toques de relleno (cota segura: se comprueba jugándolo) y se compara con lo que juegan el voraz y la lista.
// No se mezcla con los cohetes (su orden y el de las caras no se calculan a la vez). Lógica pura: sin azar, reloj ni guardado.
'use strict';
const PP_CAMALEON = (() => {
  const esCam = e => e === PP_ESP.camaleon || e === PP_ESP.camaleonCruz;
  const otra = e => (e === PP_ESP.camaleon ? PP_ESP.camaleonCruz : PP_ESP.camaleon);
  const hay = esp => !!esp && esp.some(esCam);
  const copia = esp => (hay(esp) ? esp.slice() : esp);
  // un toque del jugador: todas las camaleonas cambian de cara (en `esp`, que ha de ser una copia) y, si llega `E` (lo que revienta cada toque), se recalcula.
  // `miel`: las que tienen miel (Copita de Ambrosía; un Set de casillas) se quedan con la cara que tengan hasta el final del nivel
  function tras(n, mask, esp, E, miel) {
    if (!esp) return;   // un tablero sin piezas especiales
    for (let t = 0; t < esp.length; t++) {
      if (!esCam(esp[t]) || (miel && miel.has(t))) continue;
      esp[t] = otra(esp[t]);
      if (E && mask[t]) E[t] = ppEfecto(n, mask, esp, t);
    }
  }
  // ¿esta lista de toques, en este orden, deja el tablero a 0? Se juega de verdad: cada toque cambia las caras
  function cubre(n, mask, need, esp, lista) {
    const e = esp.slice(), falta = need.map((x, i) => (mask[i] ? x : 0));
    for (const t of lista) {
      for (const j of ppEfecto(n, mask, e, t)) if (falta[j] > 0) falta[j]--;
      tras(n, mask, e, null);
    }
    return falta.every(x => x <= 0);
  }
  // lo que juegan el voraz y la lista (con las caras) pasado a toques de la búsqueda: el que cae en un turno impar con la otra cara es N + su número
  const aExtendido = (lista, N, esp, camas) => lista.map((t, k) => (k % 2 && esCam(esp[t]) ? N + camas.indexOf(t) : t));
  // ¿caben `p` toques con la cara de ahora y `q` con la otra en una lista de `m` toques? (turnos pares e impares)
  const cabe = (m, p, q) => p <= Math.ceil(m / 2) && q <= Math.floor(m / 2);
  // ordena la solución (toques de la búsqueda) con relleno si hace falta; null si no se puede ordenar
  function ordena(n, mask, esp, N, camas, sol) {
    const hoy = [], otras = [], libres = [];
    for (const s of sol) {
      if (s >= N) otras.push(camas[s - N]);
      else if (esCam(esp[s])) hoy.push(s);
      else libres.push(s);
    }
    let m = sol.length;
    while (!cabe(m, hoy.length, otras.length)) m++;
    const relleno = [...Array(N).keys()].find(i => mask[i] && !esCam(esp[i]));
    if (m > sol.length && relleno === undefined) return null;
    const lista = [];
    for (let k = 0; k < m; k++) lista.push((k % 2 ? otras : hoy).length ? (k % 2 ? otras : hoy).shift() : libres.length ? libres.shift() : relleno);
    return lista;
  }
  // la búsqueda sin la regla del turno: cada camaleona puede darse con cualquiera de sus dos caras. Es una COTA INFERIOR del mínimo de verdad.
  // `reales`: las dos partidas del voraz y la lista (jugables de verdad); `sol`: la mejor solución de la búsqueda, en toques ampliados (N + camaleona = su otra cara)
  function busca(n, mask, need, esp) {
    const N = n * n, camas = [...Array(N).keys()].filter(i => mask[i] && esCam(esp[i]));
    const efecto = i => {
      if (i < N) return ppEfecto(n, mask, esp, i);
      const e = esp.slice(), t = camas[i - N];
      e[t] = otra(e[t]);
      return ppEfecto(n, mask, e, t);
    };
    const reales = [ppVoraz(n, mask, need, () => 0.5, 0, esp).toques, ppVorazLista(n, mask, need, () => 0, esp).toques].filter(l => cubre(n, mask, need, esp, l));
    const semillas = reales.map(l => aExtendido(l, N, esp, camas));
    return { N, camas, reales, sol: ppOptimoGrande(n, mask, need, efecto, semillas, undefined, N + camas.length).toques };
  }
  const cota = (n, mask, need, esp) => busca(n, mask, need, esp).sol.length;
  // el mínimo de toques (ver arriba). Devuelve la lista en el orden en que se juega
  function optimo(n, mask, need, esp) {
    const { N, camas, reales, sol } = busca(n, mask, need, esp);
    const propia = ordena(n, mask, esp, N, camas, sol);
    const candidatas = (propia && cubre(n, mask, need, esp, propia) ? [propia] : []).concat(reales);
    return candidatas.length ? candidatas.reduce((a, b) => (b.length < a.length ? b : a)) : [];
  }
  return Object.freeze({ hay, copia, tras, cubre, cota, optimo });
})();
