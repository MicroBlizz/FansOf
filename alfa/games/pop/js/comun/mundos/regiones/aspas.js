// Fans of Pop · LAS PIEZAS DE ASPA de la región 2 (tarea #152, nodo B2). Además del aspa de siempre (ppAspa, js/comun/mundos/regiones/trucos.js:
// sus 4 esquinas) hay: el ASPA GRANDE (sus esquinas a 1 y a 2 casillas en diagonal), el ASPA LARGA (las dos diagonales enteras, saltando los
// huecos de la forma), el ASPA DE HIELO (un aspa que solo revienta si la tocas a ella, como el hielo) y las dos caras del ASPA CAMALEÓN
// (js/comun/mundos/regiones/camaleon.js: un toque suyo hace un aspa o una cruz según el turno). Aquí solo está lo que revienta cada una:
// lo llama ppEfecto (js/comun/mundos/niveles.js) para los tipos de burbuja de 6 en adelante. Lógica pura: sin azar, reloj ni guardado.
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
// ¿es de las que prefiere un compañero (`prefiere`)? Los rompehielos van también al aspa de hielo
const ppEsSuya = (e, pref) => e === pref || (pref === PP_ESP.hielo && ppEsHielo(e));
