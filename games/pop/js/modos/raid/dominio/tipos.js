// Fans of Pop · RAID, los TIPOS de trozo (dominio puro, tarea 626, reglas 2; Pepins 05-12-2026; docs/pop/tarea-626/diseno.md): cada trozo de 32x32 es
// normal, nata (la doble de hoy), caramelo (3 pops), pinchos (el toque cuesta 2), cristal (los objetos no le hacen nada) o, con reglas 3 (tarea 656), hielo
// (las vecinas de un toque no lo revientan; las ayudas sí). Sin reloj, azar, SAVE ni DOM.
// Depende de PP_RAID_TABLERO, PP_RAID_COFRES y PP_RAID_DOBLES (se cargan antes). ALGORITMO EXACTO (el servidor lo repite en _pop_raid_tipo):
//  1) códigos: 0 normal, 1 nata, 2 caramelo, 3 pinchos, 4 cristal, 5 hielo;
//  2) la nata sale de PP_RAID_DOBLES.zonas(semilla, cfgRaid.dobles.cada), sin tocar nada. Con reglas < 2 solo hay normal y nata;
//  3) con reglas 2: sig = mulberry32((semilla ^ 0x626) | 0); por cada trozo de 0 a 255 en orden se saca UN número n (también en los de nata);
//     si el trozo NO es nata, m = n mod cfgRaid.reglas2.tipos.cada (9): m 0 caramelo, m 1 pinchos, m 2 cristal, el resto normal
//     (con reglas 3, además m 3 hielo: misma semilla y misma secuencia, así que los demás tipos no se mueven);
//  4) aguante de una casilla viva: nata 2 si no está tocada, si no 1; caramelo 3, luego 2 (tocada) y luego 1 (tocada y con grieta); el resto 1.
//     Las `grietas` son otro tablero de bits con el formato de PP_RAID_TABLERO (1 = segundo pop recibido); las `tocadas`, el de DOBLES.
//  5) pinchos: un toque con la casilla central en pinchos cuesta 2 toques del depósito (coste()); cristal: los pops de objetos no hacen nada;
//  6) hielo: aguanta 1 pop y su toque cuesta 1; cruz() quita de la cruz de un toque las vecinas de hielo (la tocada, si es de hielo, sí revienta);
//  7) con `sal` (PP_RAID_POPS.paraAplica) aplica() añade la CADENA de los pops salpicados (ver aplica).
'use strict';
const PP_RAID_TIPOS = (() => {
  const T = PP_RAID_TABLERO, D = PP_RAID_DOBLES;
  const NORMAL = 0, NATA = 1, CARAMELO = 2, PINCHOS = 3, CRISTAL = 4, HIELO = 5;
  const DESDE_M = [CARAMELO, PINCHOS, CRISTAL, HIELO];
  const CRUZ = [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]];   // el toque de siempre: la casilla y sus 4 vecinas

  function zonas(semilla, reglas, cfgRaid) {
    const nata = D.zonas(semilla, cfgRaid.dobles.cada);
    if (!(reglas >= 2)) return nata;
    const cada = cfgRaid.reglas2.tipos.cada;
    if (!Number.isInteger(cada) || cada < 1) throw new Error('tipos: `cada` debe ser un entero de 1 o más');
    const sig = PP_RAID_COFRES.mulberry32((semilla ^ 0x626) | 0);
    const tipos = reglas >= 3 ? 4 : 3;   // con reglas 3, m 3 también es un tipo (el hielo)
    return Uint8Array.from(nata, v => {
      const m = sig() % cada;      // se saca siempre, también en los de nata
      return v === 1 ? NATA : (m < tipos ? DESDE_M[m] : NORMAL);
    });
  }
  // ¿esos trozos son exactamente uno de cada tipo especial? Con reglas < 3: nata, caramelo, pinchos y cristal, en cualquier orden. Con reglas 3: cuatro tipos
  // especiales distintos (de los cinco) que incluyen el hielo. La raid de prueba elige su semilla con esto para tener los tipos a la vista
  // (servidor-local.js y _pop_raid_prueba del SQL usan el mismo criterio)
  function unoDeCada(z, trozos, reglas) {
    const tipos = trozos.map(t => z[t]);
    if (tipos.length !== 4) return false;
    if (reglas >= 3) return new Set(tipos).size === 4 && tipos.includes(HIELO) && tipos.every(v => v >= NATA);
    const orden = [...tipos].sort();
    return [NATA, CARAMELO, PINCHOS, CRISTAL].every((v, i) => orden[i] === v);
  }
  const tipoEn = (z, x, y) => (T.dentro(x, y) ? z[T.trozoDe(x, y)] : NORMAL);
  function poner(t, x, y) {
    const b = T.bitDe(x, y);
    t[b >> 3] |= 1 << (b & 7);
  }
  // la cruz de un toque en (x, y) (las que caen dentro del tablero): la casilla y sus vecinas, menos las vecinas de hielo
  function cruz(z, x, y) {
    if (!T.dentro(x, y)) return [];
    return CRUZ.map(([dx, dy]) => [x + dx, y + dy]).filter(([cx, cy], i) => T.dentro(cx, cy) && (i === 0 || tipoEn(z, cx, cy) !== HIELO));
  }
  const hay = (t, x, y) => T.viva(t, x, y);    // mismo formato de bits que las vivas

  function aguante(tab, toc, grie, z, x, y) {
    if (!T.viva(tab, x, y)) return 0;
    const tp = tipoEn(z, x, y);
    if (tp === NATA) return hay(toc, x, y) ? 1 : 2;
    if (tp !== CARAMELO) return 1;
    if (!hay(toc, x, y)) return 3;
    return hay(grie, x, y) ? 1 : 2;
  }
  // un pop en (x, y): 'reventada', 'tocada' (le quedan pops) o 'nada'
  function pop(tab, toc, grie, z, x, y) {
    const a = aguante(tab, toc, grie, z, x, y);
    if (a === 0) return 'nada';
    if (a === 1) { T.reventar(tab, x, y); return 'reventada'; }
    poner(tipoEn(z, x, y) === CARAMELO && a === 2 ? grie : toc, x, y);
    return 'tocada';
  }
  const esCristal = (z, [x, y]) => tipoEn(z, x, y) === CRISTAL;

  // la CADENA: cada pop salpicado que ha reventado (los de la acción primero y luego, en anchura, los que revienta la propia cadena) hace pop en las casillas de
  // su efecto, como si fueran de toque (el cristal sí cae); el hielo no recibe nada. Cada uno actúa una vez (una casilla solo revienta una vez).
  // Devuelve las conchas reventadas. `reventadas` crece mientras se recorre
  function cadena(hacer, reventadas, z, sal) {
    const cuenta = c => tipoEn(z, c[0], c[1]) !== HIELO && (!sal.filtro || sal.filtro(c));
    let conchas = 0;
    for (let i = 0; i < reventadas.length; i++) {
      const [x, y] = reventadas[i];
      if (sal.concha(x, y)) conchas++;
      for (const c of sal.efecto(x, y) || []) if (cuenta(c)) hacer(c);
    }
    return conchas;
  }
  // los pops de `deToques` y luego los de `deObjetos` (estos, nada sobre cristal) y, con `sal` = { efecto(x, y) → [[x, y], ...] | null, concha(x, y) → bool,
  // filtro?([x, y]) → bool }, la cadena de los pops salpicados: { reventadas, tocadas } y, con `sal`, `conchas` (cuántas conchas reventó)
  function aplica(tab, toc, grie, z, deToques, deObjetos, sal) {
    const reventadas = [], tocadas = [];
    const hacer = c => {
      const q = pop(tab, toc, grie, z, c[0], c[1]);
      if (q === 'reventada') reventadas.push([c[0], c[1]]);
      else if (q === 'tocada') tocadas.push([c[0], c[1]]);
    };
    deToques.forEach(hacer);
    deObjetos.filter(c => !esCristal(z, c)).forEach(hacer);
    const conchas = sal ? cadena(hacer, reventadas, z, sal) : 0;
    const hecho = new Set(reventadas.map(p => p.join()));
    const vistas = new Set();
    const quedan = tocadas.filter(p => !hecho.has(p.join()) && !vistas.has(p.join()) && vistas.add(p.join()));
    return { reventadas, tocadas: quedan, ...(sal ? { conchas } : {}) };
  }
  const coste = (z, x, y) => (tipoEn(z, x, y) === PINCHOS ? 2 : 1);
  const crearGrietas = () => new Uint8Array(T.BYTES);

  return Object.freeze({ NORMAL, NATA, CARAMELO, PINCHOS, CRISTAL, HIELO, zonas, unoDeCada, tipoEn, cruz, aguante, pop, aplica, coste, crearGrietas });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_TIPOS;
