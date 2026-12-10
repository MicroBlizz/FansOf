// Fans of Pop · las reglas de la región 4 «Espacio Profundo» (mundos 31 a 40; tarea 745): el PLANETA CON ANILLO y los AGUJEROS NEGROS GEMELOS.
// El planeta (PP_ESP.planeta) al tocarlo revienta él y su anillo: las casillas a distancia de Chebyshev exactamente 2 que tengan burbuja (hasta 16).
// Los agujeros (PP_ESP.agujeroRosa y PP_ESP.agujeroMenta) son dos casillas SIN burbuja: la cruz de un toque que da con uno sale por su gemelo
// y alcanza la casilla de más allá, en la misma dirección (sin más saltos). El truco `gemelos` (PP_TRUCOS, regiones/trucos.js) los pone.
// Los usa ppEfecto (js/comun/mundos/niveles.js, que se carga después: PP_ESP solo se lee al llamar). Lógica pura: el azar lo pone el nivel.
'use strict';
const PP_DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]];
// el planeta en t: él y las burbujas de su anillo (a distancia de Chebyshev 2 exacta)
function ppEfectoPlaneta(n, mask, t) {
  const x0 = t % n, y0 = (t - x0) / n, v = [t];
  for (let y = Math.max(0, y0 - 2); y <= Math.min(n - 1, y0 + 2); y++) {
    for (let x = Math.max(0, x0 - 2); x <= Math.min(n - 1, x0 + 2); x++) {
      if (Math.max(Math.abs(x - x0), Math.abs(y - y0)) === 2 && mask[y * n + x]) v.push(y * n + x);
    }
  }
  return v;
}
const ppEsAgujero = e => e === PP_ESP.agujeroRosa || e === PP_ESP.agujeroMenta;
// ¿lleva el tablero alguno de los tipos de la región 4? (ppOptimo ajusta con eso su poda)
const ppHayEspacio = esp => !!esp && Array.prototype.some.call(esp, e => e === PP_ESP.planeta || ppEsAgujero(e));
// la casilla gemela de un agujero (-1 si no está)
function ppGemelo(esp, h) {
  const otro = esp[h] === PP_ESP.agujeroRosa ? PP_ESP.agujeroMenta : PP_ESP.agujeroRosa;
  return Array.prototype.indexOf.call(esp, otro);
}
// las burbujas que la cruz de t alcanza entrando por un agujero vecino y saliendo por su gemelo (máximo una por dirección)
function ppSaltaAgujeros(n, mask, esp, t) {
  const x0 = t % n, y0 = (t - x0) / n, v = [];
  for (const [dx, dy] of PP_DIRS) {
    const x = x0 + dx, y = y0 + dy;
    if (x < 0 || y < 0 || x >= n || y >= n || !ppEsAgujero(esp[y * n + x])) continue;
    const g = ppGemelo(esp, y * n + x);
    if (g < 0) continue;
    const gx = (g % n) + dx, gy = Math.floor(g / n) + dy;
    if (gx >= 0 && gy >= 0 && gx < n && gy < n && mask[gy * n + gx]) v.push(gy * n + gx);
  }
  return v;
}
// las burbujas que alcanza SOLO el salto por los agujeros al tocar t (el reto del agujero, tarea 753): sin repetir y sin las de su propia cruz.
// Ninguna si la burbuja de t no lanza la cruz sencilla, la única que entra por un agujero en ppEfecto (js/comun/mundos/niveles.js): las conchas,
// los burbujeantes, los pétalos, las aspas y los planetas tienen su propio efecto
function ppSoloPorAgujero(n, mask, esp, t) {
  const e = esp[t];
  if (e === PP_ESP.concha || (e >= PP_ESP.burbujas && e <= PP_ESP.camaleonCruz) || e === PP_ESP.planeta) return [];
  return [...new Set(ppSaltaAgujeros(n, mask, esp, t))].filter(j => ppManhattan(n, t, j) > 1);
}
const ppVecinasCruz = (n, mk, i) => PP_DIRS.filter(([dx, dy]) => {
  const x = (i % n) + dx, y = Math.floor(i / n) + dy;
  return x >= 0 && y >= 0 && x < n && y < n && mk[y * n + x];
}).length;
const ppManhattan = (n, a, b) => Math.abs((a % n) - (b % n)) + Math.abs(Math.floor(a / n) - Math.floor(b / n));
// el truco GEMELOS: si el mundo lo pide (`gemelos`), dos burbujas normales con 2 vecinas o más, lejos entre sí, pasan a ser la pareja de agujeros
function ppPonGemelos({ n, mk, need, esp, az, gemelos }) {
  if (!gemelos) return;
  const cand = [...Array(n * n).keys()].filter(i => mk[i] && !esp[i] && need[i] === 1 && ppVecinasCruz(n, mk, i) >= 2).sort(() => az() - 0.5);
  if (cand.length < 2 || mk.reduce((a, b) => a + (b ? 1 : 0), 0) < 3) return;
  const a = cand[0], resto = cand.slice(1);
  const b = resto.find(i => ppManhattan(n, a, i) >= n / 2) ?? resto.reduce((m, i) => (ppManhattan(n, a, i) > ppManhattan(n, a, m) ? i : m));
  esp[a] = PP_ESP.agujeroRosa; esp[b] = PP_ESP.agujeroMenta;
  for (const i of [a, b]) { mk[i] = 0; need[i] = 0; }
}
