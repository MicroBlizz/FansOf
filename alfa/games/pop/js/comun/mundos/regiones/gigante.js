// Fans of Pop · la regla de la región 5 «Pueblo de las Estaciones» (tarea 947): la BURBUJA GIGANTE (ADR 451).
// Ocupa 2x2 casillas (PP_ESP.gigante en las cuatro) con golpes que comparten: cada toque que la alcanza, sea en ella o la cruz de una vecina,
// le quita uno. Tocarla a ella solo la golpea a ella. Al reventar salpica un golpe a las 12 casillas que la rodean, esquinas incluidas (el hielo
// no, como con cualquier rebote). El truco `gigante` las separa para que ninguna quede en el salpicado de otra: así cada casilla se entiende sola.
// Dominio puro (sin reloj, azar, SAVE ni DOM). PP_ESP (js/comun/mundos/niveles.js, que se carga después) solo se lee al llamar.
'use strict';
// cuántos golpes pide cada una (tarea 951, Pepins 26-12; ADR 451): de 3 a 8, al azar con la semilla del nivel (el mismo al repetirlo), y 15
// una del último nivel de pop-it de la región. No se enseña el número: la cara se va enfadando (dibujo/gigante-dibujo.js)
const PP_GIGANTE_GOLPES = Object.freeze({ min: 3, max: 8, final: 15 });
const ppHayGigante = esp => !!esp && Array.prototype.includes.call(esp, PP_ESP.gigante);
// las 4 casillas de la gigante que ocupa t, la de arriba a la izquierda primero (no se tocan entre sí: se sube hasta el borde de la suya)
function ppGiganteCeldas(n, esp, t) {
  let x = t % n, y = (t - x) / n;
  if (x > 0 && esp[y * n + x - 1] === PP_ESP.gigante) x--;
  if (y > 0 && esp[(y - 1) * n + x] === PP_ESP.gigante) y--;
  const a = y * n + x;
  return [a, a + 1, a + n, a + n + 1];
}
// lo que alcanza un toque que da en `v`: de cada gigante rozada, sus 4 casillas, una sola vez
function ppGiganteEntera(n, esp, v) {
  if (!esp || !v.some(j => esp[j] === PP_ESP.gigante)) return v;
  return [...new Set(v.flatMap(j => (esp[j] === PP_ESP.gigante ? ppGiganteCeldas(n, esp, j) : [j])))];
}
// las casillas que salpica la gigante cuya esquina de arriba a la izquierda es `a`
function ppGiganteAlrededor(n, mask, esp, a) {
  const x0 = a % n, y0 = (a - x0) / n, v = [];
  for (let y = Math.max(0, y0 - 1); y <= Math.min(n - 1, y0 + 2); y++) {
    for (let x = Math.max(0, x0 - 1); x <= Math.min(n - 1, x0 + 2); x++) {
      const j = y * n + x;
      if (mask[j] && esp[j] !== PP_ESP.gigante && esp[j] !== PP_ESP.hielo) v.push(j);
    }
  }
  return v;
}
// las esquinas de las gigantes que hay en `celdas` (una por gigante)
const ppGigantesEn = (n, esp, celdas) => [...new Set(celdas.filter(j => esp[j] === PP_ESP.gigante).map(j => ppGiganteCeldas(n, esp, j)[0]))];
// el salpicado de las gigantes que acaban de reventar (están en `pops`): cambia `falta` y apunta en `pops` y `grietas` lo que cae
function ppGiganteSalpica(n, mask, esp, falta, pops, grietas) {
  for (const a of ppGigantesEn(n, esp, pops)) {
    for (const j of ppGiganteAlrededor(n, mask, esp, a)) {
      if (falta[j] <= 0) continue;
      falta[j]--;
      const k = grietas.indexOf(j);
      if (falta[j] === 0) { if (k >= 0) grietas.splice(k, 1); pops.push(j); } else if (k < 0) grietas.push(j);
    }
  }
}
// un golpe que no es un toque (martillo, bomba, místico) sobre `celdas`: una gigante rozada lo recibe entera y salpica si revienta. `del`: revienta
// del todo en vez de quitar un golpe. No levanta cohetes. Cambia `falta` y devuelve { pops, grietas }
function ppGiganteGolpe(n, mask, esp, falta, celdas, del = false) {
  const todas = ppGiganteEntera(n, esp, celdas);
  if (!del) return PP_COHETES.aplica(n, mask, esp, falta, todas, true);
  const pops = todas.filter(j => falta[j] > 0), grietas = [];
  for (const j of pops) falta[j] = 0;
  if (esp) ppGiganteSalpica(n, mask, esp, falta, pops, grietas);
  return { pops, grietas };
}
// para el mínimo de toques: cada gigante en pie va a reventar seguro y salpicará una vez, antes o después (un golpe de más sobre una casilla
// hundida se pierde y una hundida se puede tocar igual), así que sus 12 casillas piden un toque menos
function ppGiganteDescuenta(n, mask, need, esp) {
  const neto = need.slice(), enPie = [...neto.keys()].filter(i => neto[i] > 0);
  for (const a of ppGigantesEn(n, esp, enPie)) for (const j of ppGiganteAlrededor(n, mask, esp, a)) if (neto[j] > 0) neto[j]--;
  return neto;
}
// cuántas lleva un nivel según su mundo dentro de la región (0 a 9): los tres primeros una, los demás dos
const ppGigantesCuantas = mr => (mr < 3 ? 1 : 2);
// ¿cabe una gigante con la esquina en `a`? Cuatro burbujas sencillas y lejos de las ya puestas (ni dentro de su salpicado)
function ppGiganteCabe(n, mk, need, esp, a, puestas) {
  const x = a % n, y = (a - x) / n;
  if (x > n - 2 || y > n - 2) return false;
  if (![a, a + 1, a + n, a + n + 1].every(i => mk[i] && !esp[i] && need[i] === 1)) return false;
  return puestas.every(b => Math.abs(x - (b % n)) > 2 || Math.abs(y - Math.floor(b / n)) > 2);
}
// el truco GIGANTE: coloca las del nivel en huecos de 2x2; si el tablero no da para todas, las que quepan
function ppPonGigantes({ n, mk, need, esp, mr, l, az }) {
  const puestas = [];
  for (const a of shuffle([...Array(n * n).keys()], az)) {
    if (puestas.length >= ppGigantesCuantas(mr)) break;
    if (!ppGiganteCabe(n, mk, need, esp, a, puestas)) continue;
    const { min, max, final } = PP_GIGANTE_GOLPES;
    const golpes = mr === 9 && l === 19 && !puestas.length ? final : min + Math.floor(az() * (max - min + 1));
    puestas.push(a);
    for (const i of [a, a + 1, a + n, a + n + 1]) { esp[i] = PP_ESP.gigante; need[i] = golpes; }
  }
}
