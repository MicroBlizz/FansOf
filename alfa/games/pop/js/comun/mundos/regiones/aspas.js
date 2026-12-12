// Fans of Pop · LAS PIEZAS DE ASPA de la región 2 (tarea #152, nodo B2). Además del aspa de siempre (ppAspa, js/comun/mundos/regiones/trucos.js:
// sus 4 esquinas) hay: el ASPA GRANDE (sus esquinas a 1 y a 2 casillas en diagonal), el ASPA LARGA (las dos diagonales enteras, saltando los
// huecos de la forma), el ASPA DE HIELO (un aspa que solo revienta si la tocas a ella, como el hielo) y las dos caras del ASPA CAMALEÓN
// (js/comun/mundos/regiones/camaleon.js: un toque suyo hace un aspa o una cruz según el turno). Aquí solo está lo que revienta cada una:
// lo llama ppEfecto (js/comun/mundos/niveles.js) para los tipos de burbuja de 6 en adelante. Y a qué piezas saltan los compañeros (ppEsSuya, ppSuyasDe,
// ppDestinosSalto: los usan ppSaltaSlime de js/comun/partida/toque.js y la lista con equipo, js/comun/coleccion/lista-equipo.js). Lógica pura: sin azar, reloj ni guardado.
'use strict';
// las casillas de la forma en las 4 diagonales de t, de 1 a `hasta` casillas de distancia (sin t)
function ppDiagonales(n, mask, t, hasta) {
  const x0 = t % n, y0 = (t - x0) / n, v = [];
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    for (let k = 1; k <= hasta; k++) {
      const x = x0 + dx * k, y = y0 + dy * k;
      if (x < 0 || y < 0 || x >= n || y >= n) break;
      if (mask[y * n + x]) v.push(y * n + x);
    }
  }
  return v;
}
// qué revienta tocar t cuando es una pieza de aspa (esp[t] de 6 a 11); el resto lo filtra ppEfecto (el hielo no cae de rebote)
function ppEfectoAspa(n, mask, esp, t) {
  const e = esp[t];
  if (e === PP_ESP.aspaGrande) return [t, ...ppDiagonales(n, mask, t, 2)];
  if (e === PP_ESP.aspaLarga) return [t, ...ppDiagonales(n, mask, t, n)];
  if (e === PP_ESP.camaleonCruz) return ppCruz(n, mask, t);
  return ppAspa(n, mask, t);   // aspa, aspa de hielo y camaleón con cara de aspa
}
// ¿es de hielo? Solo la revienta un toque suyo (el hielo de la Heladería y el aspa de hielo)
const ppEsHielo = e => e === PP_ESP.hielo || e === PP_ESP.aspaHielo;
// ¿es de las que prefiere un compañero (`prefiere` de su fx)? `pref` es un tipo de PP_ESP (los rompehielos van también al aspa de hielo), una lista de tipos
// (basta con uno), 'especial' (cualquier pieza especial) o 'aspaDoble' (un aspa a la que le faltan 2 golpes o más: `falta`, los golpes que le quedan)
function ppEsSuya(e, pref, falta = 0) {
  if (Array.isArray(pref)) return pref.some(p => ppEsSuya(e, p, falta));
  if (pref === 'especial') return e > 0;
  if (pref === 'aspaDoble') return e >= PP_ESP.aspa && e <= PP_ESP.camaleonCruz && falta >= 2;
  return e === pref || (pref === PP_ESP.hielo && ppEsHielo(e));
}
// `prefiere: 'agujero'` (los de rescate de la región 4, tarea 747): las burbujas normales pegadas a un agujero gemelo cuya cruz sale por el otro lado
// (ppSaltaAgujeros, js/comun/mundos/regiones/espacio.js), solo si allí queda alguna arriba. Hacen falta la máscara, el lado y `esp`
function ppSuyasAgujero(esp, falta, mask, n) {
  const v = [];
  if (mask && esp) for (let i = 0; i < falta.length; i++) {
    if (falta[i] > 0 && !esp[i] && ppSaltaAgujeros(n, mask, esp, i).some(o => falta[o] > 0)) v.push(i);
  }
  return v;
}
// las casillas a las que salta de preferencia un compañero con ese `fx`: las que siguen arriba (`falta[i] > 0`: golpes que quedan) y son de su tipo. Con `fx.miel`
// no cuentan las que ya tienen miel (`miel`: Set de casillas, ver PP_CAMALEON). [] si no prefiere nada o el tablero no tiene piezas especiales (`esp` null).
// `prefiere: 'tubo'` (el Minerito fontanero de la región 3; Pepins, 08-12-2026): las pegadas a una tubería, las que alcanzan otra por el túnel
// (ppVecinasTunel, js/comun/mundos/regiones/tunel.js); tocar una revienta también la del otro lado. Para eso hacen falta la máscara y el lado (`mask`, `n`)
function ppSuyasDe(esp, falta, fx, miel, mask, n) {
  const v = [];
  if (fx.prefiere === 'agujero') return ppSuyasAgujero(esp, falta, mask, n);
  if (fx.prefiere === 'tubo') {
    // solo si al otro lado queda alguna arriba y la casilla no es un aspa (el aspa revienta su dibujo, no la cruz que cruza el túnel)
    if (mask) for (let i = 0; i < falta.length; i++) {
      if (falta[i] > 0 && !(esp && esp[i] >= PP_ESP.aspa && esp[i] <= PP_ESP.moneda) && ppVecinasTunel(n, mask, i).some(o => falta[o] > 0)) v.push(i);
    }
    return v;
  }
  if (!fx.prefiere || !esp) return v;
  for (let i = 0; i < falta.length; i++) {
    if (ppSigueArriba(esp, falta, mask, n, i) && ppEsSuya(esp[i], fx.prefiere, falta[i]) && !(fx.miel && miel && miel.has(i))) v.push(i);
  }
  return v;
}
// ¿le sirve aún a un compañero la casilla i? Una pieza, si sigue arriba. Un PLANETA, si a su anillo le queda alguna burbuja arriba, esté él
// hundido o no (su hueco guarda el poder, tarea 804): así no salta a un planeta que ya no revienta nada (Pepins, 10-12-2026, tarea 747).
// Sin máscara (llamada vieja), solo si el planeta sigue arriba
function ppSigueArriba(esp, falta, mask, n, i) {
  if (!(esp && esp[i] === PP_ESP.planeta && mask && n)) return falta[i] > 0;
  return !!mask[i] && ppEfectoPlaneta(n, mask, i).some(o => o !== i && falta[o] > 0);
}
// ¿sigue valiendo, al llegar, la casilla j a la que voló un compañero (ppSaltaSlime, js/comun/partida/toque.js)? Si era de las suyas, si aún
// lo es (un planeta hundido vale mientras a su anillo le queden burbujas); si no, si sigue arriba y en la solución. Con `mismo` (Zorro Guadaña:
// todos sus golpes a la misma), la suya vale mientras siga arriba: tras su primer golpe el aspa ya no es «doble» y el segundo se iba a otra (tarea 828)
function ppSaltoSirve(T, fx, suyas, j) {
  if (suyas.includes(j)) return fx.mismo ? T.up[j] > 0 : ppSuyasDe(T.esp, T.up, fx, T.miel, T.mask, T.n).includes(j);
  return !!T.up[j] && T.sol.has(j);
}
// los destinos de un salto de `golpes` entre las suyas ya barajadas: las primeras o, con `mismo` (Zorro Guadaña), todos los golpes sobre la primera
const ppDestinosSalto = (suyas, golpes, mismo) => (mismo ? (suyas.length ? Array(golpes).fill(suyas[0]) : []) : suyas.slice(0, golpes));
