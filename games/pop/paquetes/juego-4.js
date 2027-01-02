// Fans Of · paquete games/pop/paquetes/juego-4.js (construir, ADR 276): 55 archivos; la tabla de líneas va en games/pop/paquetes/juego-4.js.lineas.json
// Fans of Pop · JEFES DISFRAZADOS DE CADA MUNDO (tarea 152, nodo A10; diseño en docs/pop/tarea-152/region-2-diseno.md): desde la región 2, cada mundo
// tiene su jefe (un villano de Microblizz o de Phony disfrazado del mundo) en vez del CEO de siempre. Aquí está la lista y cómo se consulta;
// los datos de cada región van en su archivo (js/comun/mundos/regiones/r02-jefes.js). Un jefe es un rival más: ppSlimeDe lo encuentra aquí
// (js/comun/coleccion/coleccion-juego.js), su dibujo es img-liso/sl-<id>.png y baja con los dibujos de su mundo (js/comun/partida/carga-dibujos.js).
// Cada jefe: { id, nombre, mundo (el nombre de su fondo sin «fondo-»), color y color2 (el dibujo de repuesto), frase y titulo (su panel del VS) }.
'use strict';
const PP_JEFES = (() => {
  const porId = new Map(), porMundo = new Map();
  function registra(lista) {
    for (const j of lista) {
      if (porId.has(j.id) || porMundo.has(j.mundo)) throw new Error('PP_JEFES: el jefe «' + j.id + '» o su mundo «' + j.mundo + '» ya están');
      const d = Object.freeze({ ...j, rival: true, pinta: '', pasiva: '', texto: '', fx: Object.freeze({}) });
      porId.set(j.id, d); porMundo.set(j.mundo, d);
    }
  }
  const de = id => porId.get(id) || null;
  // el jefe de un mundo por su fondo ('fondo-prado' → el de StarBot), o null si ese mundo no tiene jefe propio
  const delFondo = fondo => porMundo.get(String(fondo).replace('fondo-', '')) || null;
  return Object.freeze({ registra, de, delFondo });
})();
if (typeof module !== 'undefined') module.exports = PP_JEFES;

;
// Fans of Pop · la curva de dificultad de «la lista» por región (tarea #152). Dominio puro: sin pantalla, azar, reloj ni guardado.
// ppCurvaLista da la probabilidad base de que la jugadora lista pase un nivel (antes del respiro tras un difícil y del modo difícil,
// que pone ppObjetivo en js/comun/mundos/niveles.js). La región 1 es la del ADR 214 y no se toca; las demás bajan del `inicio` al `fin` de PP_CFG.curvaRegion.
// Se carga después de js/comun/mundos/regiones/regiones.js y antes de js/comun/mundos/niveles.js.
'use strict';
const PP_CURVA_R1 = { inicio: 0.85, caida: 0.3 };   // región 1 (ADR 214): del 85 % al empezar el mundo 2 al 55 % al acabar el último. No se toca.
// region: 1-10 · w: mundo dentro de su región (0-9) · l: nivel (1..niveles) · niveles: niveles del mundo · cfg: { inicio, fin } de las regiones 2-10
// Fuera de rango es un fallo de programación: lanza (la región 1 empieza en su mundo 2, w = 1: el mundo 1 lo mide la normal).
function ppCurvaLista(region, w, l, niveles, cfg) {
  if (!Number.isInteger(region) || region < 1 || region > PP_REGIONES.length) throw new Error('ppCurvaLista: no existe la región ' + region);
  if (!Number.isInteger(w) || w < (region === 1 ? 1 : 0) || w >= PP_MUNDOS_POR_REGION) throw new Error('ppCurvaLista: mundo ' + w + ' fuera de la región ' + region);
  if (!(l >= 1 && l <= niveles)) throw new Error('ppCurvaLista: nivel ' + l + ' fuera de 1..' + niveles);
  if (!(cfg && cfg.inicio >= cfg.fin)) throw new Error('ppCurvaLista: la curva de las regiones tiene que bajar (inicio >= fin)');
  const avance = l / niveles;
  if (region === 1) return PP_CURVA_R1.inicio - PP_CURVA_R1.caida * ((w - 1 + avance) / (PP_MUNDOS_POR_REGION - 1));
  const p = (w + avance) / PP_MUNDOS_POR_REGION;
  return Math.max(cfg.fin, cfg.inicio - (cfg.inicio - cfg.fin) * p);
}
// Desde qué toques se cuenta el tope del límite (js/comun/mundos/niveles.js, al poner el límite de un nivel de burbujas). En la región 1, desde la solución perfecta. Desde la
// región 2 el óptimo es exacto y en los tableros grandes una buena jugadora (la lista) hace de 5 a 8 toques más: se cuenta desde la partida mediana
// de la lista (la de en medio), para que el nivel se pueda pasar (Pepins, 04-12-2026, tarea 152 nodo B5, ADR 294)
const ppBaseTope = (m, opt, tiradas, lista) => (lista && m >= PP_MUNDOS_POR_REGION && tiradas.length ? Math.max(opt, [...tiradas].sort((a, b) => a - b)[tiradas.length >> 1]) : opt);

;
// Fans of Pop · TRUCOS DE REGIÓN y alcance del generador (tarea #152, nodo A4). Cada región estrena un truco «sin orden» (aspa, setos,
// gemelas…, ver PP_REGIONES en js/comun/mundos/regiones/regiones.js). Aquí está la TABLA de trucos: de momento todos vacíos; cada truco se programa
// en su nodo (el aspa, en A5) rellenando su `aplica`, y el generador (ppConstruye, js/comun/mundos/niveles.js) la llama sin saber cuál es.
// También: el número de un mundo dentro de su región y las formas propias de cada mundo. Lógica pura: sin azar, reloj ni guardado.
'use strict';
// id del truco → { nombre, aplica }. `aplica(tablero)` recibe { n, mk, need, esp } (lado, burbujas, golpes y tipo especial de cada casilla)
// y los cambia en el sitio, más `mr` (mundo dentro de su región, 0 a 9), `l`, `niveles` (nivel del mundo y cuántos tiene) y `az` (el azar
// del nivel); `null` = truco aún sin programar (el generador no hace nada)
const PP_TRUCOS = {
  aspa: { nombre: 'Aspa', aplica: t => ppPonAspas(t) },
  tunel: { nombre: 'Túnel', aplica: t => { ppPonTunel(t); if (t.aspas) ppPonAspas(t); } },   // región 3 (js/comun/mundos/regiones/tunel.js)
  setos: { nombre: 'Setos', aplica: null },
  gemelos: { nombre: 'Agujeros gemelos', aplica: t => ppPonGemelos(t) },   // región 4 (js/comun/mundos/regiones/espacio.js)
  gigante: { nombre: 'Gigante 2x2', aplica: t => (PP_MEC.deMundo(t.mr) ? PP_MEC.pon(PP_MEC.deMundo(t.mr), t) : ppPonGigantes(t)) },   // región 5 (regiones/gigante.js); los mundos con mecánica propia (mecanicas/mecanicas.js), sin ella
  fans: { nombre: 'Una regla por mundo', aplica: t => PP_MEC.pon(PP_MEC.deMundo(t.mr, 6), t) },   // región 6: camuflaje, expedientes, grúa, muralla, charco, horda, espejo, serpiente, torre y cartas (mecanicas/mecanicas.js)
  espejo: { nombre: 'Espejo', aplica: null },
  color: { nombre: 'Color del nivel', aplica: null },
  saltarina: { nombre: 'Saltarina', aplica: null },
  mezcla: { nombre: 'Mezcla', aplica: null },
};
// --- el truco ASPA (región 2, tarea #152 nodo A5): una burbuja que al tocarla hace pop con sus 4 ESQUINAS, no con las de los lados ---
// su tipo de burbuja es PP_ESP.aspa (js/comun/mundos/niveles.js, que se carga después: solo se lee al llamar)
function ppAspa(n, mask, t) {
  const x0 = t % n, y0 = (t - x0) / n, v = [t];
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const x = x0 + dx, y = y0 + dy;
    if (x >= 0 && y >= 0 && x < n && y < n && mask[y * n + x]) v.push(y * n + x);
    else { const j = ppEsquinaTunel(n, mask, x, y, dx, dy); if (j >= 0 && !v.includes(j)) v.push(j); }   // la esquina que se sale da la vuelta por el túnel (regiones/tunel.js)
  }
  return v;
}
// cuántas aspas lleva un nivel (tabla de «Cuántas salen»): mundo 1 de la región, 1 o 2; mundos 2 a 5, hasta 4; mundos 6 a 9, hasta un cuarto
// del tablero; el jefazo (mundo 10), hasta un tercio. `prog` (0 a 1): cuánto ha avanzado el mundo, para que empiecen con cuentagotas
function ppAspasCuantas(mr, total, prog) {
  const tope = mr === 0 ? 2 : mr < 5 ? 4 : Math.max(2, Math.floor(total / (mr === 9 ? 3 : 4)));
  return Math.min(total, tope, Math.max(1, Math.round(1 + (tope - 1) * prog)));
}
// los tipos de aspa que puede llevar un mundo (su dato `aspas`: lista de { tipo, doble }) y su tipo de burbuja en PP_ESP; sin dato, aspas normales
const PP_ASPAS_TIPO = { aspa: 'aspa', hielo: 'aspaHielo', grande: 'aspaGrande', larga: 'aspaLarga', camaleon: 'camaleon' };
// pone las aspas en burbujas normales (sin tipo de toque): pueden ser dobles o triples, como dice la tabla de mezclas. Con varios tipos
// en `aspas` van turnándose (el de partida cambia con el nivel); `doble` les pone 2 golpes (sin bajar a las triples)
function ppPonAspas({ n, mk, need, esp, mr, l, niveles, az, aspas }) {
  const libres = shuffle([...Array(n * n).keys()].filter(i => mk[i] && !esp[i]), az);
  const cuantas = ppAspasCuantas(mr, libres.length, niveles > 1 ? (l - 1) / (niveles - 1) : 0), tipos = aspas && aspas.length ? aspas : [{ tipo: 'aspa' }];
  libres.slice(0, cuantas).forEach((i, k) => {
    const a = tipos[(k + l) % tipos.length];
    esp[i] = PP_ESP[PP_ASPAS_TIPO[a.tipo]];
    if (a.doble) need[i] = Math.max(need[i], 2);
  });
}
// el truco de la región de un mundo (0-indexado): el id, o null si no tiene (región 1 o mundo sin región)
function ppTrucoDeMundo(m) {
  const r = ppRegionDeMundo(m);
  return (r && r.region.truco) || null;
}
// aplica el truco al tablero recién armado; un truco desconocido es un error de programación, uno sin programar no hace nada
function ppAplicaTruco(id, tablero) {
  if (id === null) return;
  const t = PP_TRUCOS[id];
  if (!t) throw new Error('ppAplicaTruco: no existe el truco ' + id);
  if (t.aplica) t.aplica(tablero);
}
// el número del mundo dentro de su región (0 a 9)
const ppMundoEnRegion = m => m % PP_MUNDOS_POR_REGION;
// las formas propias de un mundo con ese lado (las regiones nuevas aún no las tienen: vacío)
const ppFormasMundo = (m, lado) => (PP_FORMAS_MUNDO[m] || {})[lado] || null;

;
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

;
// Fans of Pop · LA REGLA DE LA PESADILLA DE CADA MUNDO (tarea #572, nodo A11 de la tarea #152). La Pesadilla es el «Lights Out»: tocar una burbuja le
// da la vuelta a ella y a unas vecinas. Hasta ahora las vecinas eran siempre las 4 de la cruz; en el Valle Arcoíris (mundos 11 a 20) cada mundo tiene la
// suya, con la forma de su aspa (Pepins, 09-12-2026, tarjeta «Una regla por mundo»). Lógica pura: sin azar, reloj ni guardado. Usa ppCruz (js/comun/mundos/
// niveles.js), ppAspa (regiones/trucos.js) y ppDiagonales (regiones/aspas.js), ppResuelveLO y PP_PES (js/comun/coleccion/habilidades-pesadilla.js), que solo se leen al llamar.
// Las reglas: null = la cruz de siempre; 'aspa' = ella y sus 4 esquinas; 'grande' = esquinas a 1 y 2 casillas; 'larga' = las dos diagonales enteras;
// 'damero' = cada burbuja es aspa o cruz según su casilla (x+y par: aspa; impar: cruz), fija; 'ocho' = aspa y cruz a la vez (las 8 de alrededor).
// El camaleón del Valle no alterna por turno aquí: en Pesadilla el orden de los toques importaría y no se podría calcular la solución (ver ADR 374).
'use strict';
const PP_PES_REGLA = Object.freeze({
  // la regla de cada mundo (índice global, desde 0); los que no salen usan la cruz
  DE_MUNDO: Object.freeze({ 10: 'aspa', 11: 'aspa', 12: 'aspa', 13: 'grande', 14: 'larga', 15: 'damero', 16: 'ocho', 17: 'ocho', 18: 'ocho', 19: 'ocho' }),
  de(m) { return PP_PES_REGLA.DE_MUNDO[m] || null; },
  // las casillas de la forma que dan la vuelta al tocar i con esa regla (i incluida)
  afecta(regla, n, mask, i) {
    if (!regla) return ppCruz(n, mask, i);
    if (regla === 'aspa') return ppAspa(n, mask, i);
    if (regla === 'grande') return [i, ...ppDiagonales(n, mask, i, 2)];
    if (regla === 'larga') return [i, ...ppDiagonales(n, mask, i, n)];
    if (regla === 'damero') return (i % n + Math.floor(i / n)) % 2 === 0 ? ppAspa(n, mask, i) : ppCruz(n, mask, i);
    const cruz = ppCruz(n, mask, i);
    return [...cruz, ...ppAspa(n, mask, i).filter(j => !cruz.includes(j))];   // 'ocho'
  },
  // los toques de verdad mínimos para dejar `up` hundido con esa regla (lista de casillas): la solución de Gauss y las que salen de sumarle el núcleo del tablero
  // (PP_PES, js/comun/coleccion/habilidades-pesadilla.js). `sinMirar`: lo que vale si no se puede mejorar (los toques con los que se desordenó)
  minimo(n, mask, up, regla, sinMirar) {
    const sol = ppResuelveLO(n, mask, up, regla);
    if (!sol) return sinMirar;
    const optima = PP_PES.analiza(n * n, sol, PP_PES.nucleo(n, mask, (nn, m, i) => PP_PES_REGLA.afecta(regla, nn, m, i))).optima;
    return optima.length < sinMirar.length ? optima : sinMirar;
  },
});
// atajo para el resto del juego: lo que cambia al tocar i en el tablero T (o en un nivel `d`, que lleva lo mismo en `reg`)
const ppAfectaLO = (reg, n, mask, i) => PP_PES_REGLA.afecta(reg, n, mask, i);

;
// Fans of Pop · el TÚNEL de la región 3 «Mundo Píxel» (tarea 614; reglas: docs/pop/region-3/reglas.md, ADR 310). Lo que sale por un borde entra por
// el otro: la primera y la última burbuja de una fila (o columna) con túnel se alcanzan entre sí, aunque la forma no toque el borde del cuadrado.
// El túnel viaja DENTRO de la máscara como bits (mask[i] sigue siendo verdadero si hay burbuja, así que todo el código que solo mira
// «¿hay burbuja?» no cambia): bit 1 = burbuja, bit 2 = «la fila de esta casilla tiene túnel», bit 4 = «su columna tiene túnel».
// Lo usan ppCruz (js/comun/mundos/niveles.js) y ppAspa (js/comun/mundos/regiones/trucos.js). Lógica pura: sin reloj ni guardado; el azar lo pone el nivel.
'use strict';
const PP_TUNEL = Object.freeze({ fila: 2, columna: 4 });
// la primera y la última burbuja de la fila `k` (o de la columna `k`), como índices de casilla; null si no hay ninguna
function ppExtremos(n, mask, k, porFila) {
  let a = -1, b = -1;
  for (let c = 0; c < n; c++) {
    const i = porFila ? k * n + c : c * n + k;
    if (mask[i]) { if (a < 0) a = i; b = i; }
  }
  return a < 0 ? null : [a, b];
}
// ¿son vecinas de las de siempre (pegadas en su línea)?
const ppPegadas = (n, a, b, porFila) => Math.abs(a - b) === (porFila ? 1 : n);
// el otro extremo de la línea de i si i es uno de sus extremos y no son vecinas (si no, -1)
function ppOtroExtremo(n, mask, i, k, porFila) {
  const e = ppExtremos(n, mask, k, porFila);
  if (!e || e[0] === e[1]) return -1;
  const otro = e[0] === i ? e[1] : e[1] === i ? e[0] : -1;
  return otro < 0 || ppPegadas(n, i, otro, porFila) ? -1 : otro;
}
// las casillas EXTRA que alcanza i por túnel (sin duplicados): vacío si su fila y su columna no tienen túnel, si i no es un extremo o si ya son vecinas
function ppVecinasTunel(n, mask, i) {
  const x = i % n, y = (i - x) / n, v = [];
  if (mask[i] & PP_TUNEL.fila) { const o = ppOtroExtremo(n, mask, i, y, true); if (o >= 0) v.push(o); }
  if (mask[i] & PP_TUNEL.columna) { const o = ppOtroExtremo(n, mask, i, x, false); if (o >= 0 && !v.includes(o)) v.push(o); }
  return v;
}
// la esquina (x, y) de un aspa que se sale de la forma, ¿dónde cae por túnel? `dx`, `dy`: hacia dónde iba. Si se sale del tramo de su fila (y la
// fila tiene túnel) cae en el otro extremo de esa fila; si no, igual con su columna. -1 si no cae en ninguna
function ppEsquinaTunel(n, mask, x, y, dx, dy) {
  if (y >= 0 && y < n) {
    const e = ppExtremos(n, mask, y, true);
    if (e && e[0] !== e[1] && (mask[e[0]] & PP_TUNEL.fila) && (x < e[0] % n || x > e[1] % n)) return dx < 0 ? e[1] : e[0];
  }
  if (x >= 0 && x < n) {
    const e = ppExtremos(n, mask, x, false);
    if (e && e[0] !== e[1] && (mask[e[0]] & PP_TUNEL.columna) && (y < (e[0] - x) / n || y > (e[1] - x) / n)) return dy < 0 ? e[1] : e[0];
  }
  return -1;
}
// las líneas (filas o columnas) con 2 o más burbujas no vecinas: sus índices de línea
function ppLineasTunel(n, mask, porFila) {
  const v = [];
  for (let k = 0; k < n; k++) { const e = ppExtremos(n, mask, k, porFila); if (e && !ppPegadas(n, e[0], e[1], porFila) && e[0] !== e[1]) v.push(k); }
  return v;
}
// cuántas filas con túnel lleva el nivel `l` de `niveles` cuando son «algunas»: 1 en el primero, hasta la mitad de las válidas en el último, creciendo
function ppTunelCuantas(validas, l, niveles) {
  const tope = Math.max(1, Math.floor(validas / 2)), prog = niveles > 1 ? (l - 1) / (niveles - 1) : 0;
  return Math.min(validas, Math.round(1 + (tope - 1) * prog));
}
// baraja (Fisher-Yates) una copia de la lista con el azar del nivel
function ppBarajaTunel(lista, az) {
  const v = lista.slice();
  for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
  return v;
}
// pone el bit de túnel en todas las burbujas de la línea k
function ppMarcaLinea(n, mk, k, porFila) {
  for (let c = 0; c < n; c++) { const i = porFila ? k * n + c : c * n + k; if (mk[i]) mk[i] |= porFila ? PP_TUNEL.fila : PP_TUNEL.columna; }
}
// el truco del mundo: `tunel` = { filas: 'algunas'|'todas'|null, columnas: 'todas'|null } (dato del mundo). Pone los bits en `mk` (en el sitio)
function ppPonTunel({ n, mk, tunel, az, l, niveles }) {
  if (!tunel) return;
  const filas = ppLineasTunel(n, mk, true), cols = ppLineasTunel(n, mk, false);   // se miden antes de poner ningún bit
  // «algunas»: las filas más anchas primero (donde el túnel más se nota; a igual ancho, al azar del nivel)
  const ancho = k => { const e = ppExtremos(n, mk, k, true); return e[1] - e[0]; };
  const dellas = tunel.filas === 'algunas' ? ppBarajaTunel(filas, az).sort((a, b) => ancho(b) - ancho(a)).slice(0, ppTunelCuantas(filas.length, l, niveles)) : tunel.filas === 'todas' ? filas : [];
  for (const k of dellas) ppMarcaLinea(n, mk, k, true);
  if (tunel.columnas === 'todas') for (const k of cols) ppMarcaLinea(n, mk, k, false);
}

;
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
  const cand = shuffle([...Array(n * n).keys()].filter(i => mk[i] && !esp[i] && need[i] === 1 && ppVecinasCruz(n, mk, i) >= 2), az);
  if (cand.length < 2 || mk.reduce((a, b) => a + (b ? 1 : 0), 0) < 3) return;
  const a = cand[0], resto = cand.slice(1);
  const b = resto.find(i => ppManhattan(n, a, i) >= n / 2) ?? resto.reduce((m, i) => (ppManhattan(n, a, i) > ppManhattan(n, a, m) ? i : m));
  esp[a] = PP_ESP.agujeroRosa; esp[b] = PP_ESP.agujeroMenta;
  for (const i of [a, b]) { mk[i] = 0; need[i] = 0; }
}

;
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

;
// Fans of Pop · las reglas del CHARCO DE ACEITE (mundo 55) y de SUBES DE NIVEL (mundo 56) de la región 6 (tarea 744). Las usa PP_MEC (mecanicas.js,
// que se carga después). Lógica pura: sin azar, reloj, guardado ni pantalla.
// CHARCO: `charcos` = { casilla del charco: casilla a la que resbala } (la de al lado que señala la flecha). Mientras la burbuja del charco sigue
// arriba, tocarla es tocar la de la flecha; ya reventada, el charco se va. El destino nunca es otro charco ni una especial, así que su cruz
// siempre alcanza al charco: ninguna burbuja se queda sin forma de reventarla. Los toques de los compañeros no resbalan.
// HORDA: cada HORDA_CADA burbujas reventadas queda un poder por elegir (`pendientes`); el elegido se arma (`poder`) y el siguiente toque lo usa
// sin gastar toque. «+2 toques» no se arma: lo suma quien lleva la partida.
'use strict';
const PP_MEC_CH = (() => {
  const CHARCOS = [0.04, 0.09];   // parte del tablero con charco: primer nivel y los demás
  const HORDA_CADA = 25, PODERES = Object.freeze(['cruz', 'toques', 'una', 'fila']), TOQUES_EXTRA = 2;
  const DIRECCIONES = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const lejania = (n, a, b) => Math.abs(a % n - b % n) + Math.abs(Math.floor(a / n) - Math.floor(b / n));
  const llana = (t, i) => !!t.mk[i] && !(t.esp && t.esp[i]);
  // la casilla a la que resbala i en la primera dirección que vale (empezando por una que sale de la casilla), o -1
  function haciaDonde(t, i, charcos) {
    const x = i % t.n, y = (i - x) / t.n;
    for (let k = 0; k < 4; k++) {
      const [dx, dy] = DIRECCIONES[(i * 7 + y + k) % 4], a = x + dx, b = y + dy, j = b * t.n + a;
      if (a >= 0 && b >= 0 && a < t.n && b < t.n && llana(t, j) && charcos[j] === undefined) return j;
    }
    return -1;
  }
  // dónde salen los charcos (`orden`: las casillas del tablero barajadas): primero separados y, si faltan, donde quepan
  function charcos(t, orden) {
    const cuantos = Math.max(3, Math.round(orden.length * CHARCOS[t.l === 1 ? 0 : 1])), v = {}, destinos = new Set();
    for (const sueltos of [true, false]) {
      for (const i of orden) {
        if (Object.keys(v).length >= cuantos) return v;
        if (!llana(t, i) || v[i] !== undefined || destinos.has(i) || (sueltos && Object.keys(v).some(c => lejania(t.n, i, +c) < 3))) continue;
        const j = haciaDonde(t, i, v);
        if (j >= 0) { v[i] = j; destinos.add(j); }
      }
    }
    return v;
  }
  // la casilla que de verdad recibe el toque en i
  const destino = (e, falta, i) => (e.charcos && e.charcos[i] !== undefined && falta[i] > 0 ? e.charcos[i] : i);
  // quita el primer charco que quede con su burbuja arriba (compañero). Devuelve su casilla o -1
  function limpia(e, falta) {
    const c = Object.keys(e.charcos || {}).map(Number).find(i => falta[i] > 0);
    if (c === undefined) return -1;
    e.charcos = { ...e.charcos };
    delete e.charcos[c];
    return c;
  }
  // --- horda ---
  const horda = () => ({ xp: 0, pendientes: 0, poder: null, cuatro: false });
  function suma(e, pops) {
    e.xp += pops;
    while (e.xp >= HORDA_CADA) { e.xp -= HORDA_CADA; e.pendientes++; }
  }
  const opciones = e => (e.cuatro ? PODERES.slice() : PODERES.slice(0, 3));
  // gasta un poder por elegir: false si no hay, si aún hay uno armado o si ese no se ofrece
  function elige(e, poder) {
    if (!e.pendientes || e.poder || !opciones(e).includes(poder)) return false;
    e.pendientes--; e.cuatro = false;
    if (poder !== 'toques') e.poder = poder;
    return true;
  }
  // el compañero: la próxima vez se ofrecen 4. false si ya estaba
  function cuatro(e) { if (e.cuatro) return false; e.cuatro = true; return true; }
  // las casillas que golpea el poder armado al tocar i: la doble cruz llega a 2 casillas, la fila entera o solo ella
  function alcance(n, mask, esp, poder, i) {
    const x = i % n, y = (i - x) / n;
    const entra = j => {
      const a = j % n, b = (j - a) / n;
      if (poder === 'fila') return b === y;
      return (b === y && Math.abs(a - x) <= 2) || (a === x && Math.abs(b - y) <= 2);
    };
    return [...Array(n * n).keys()].filter(j => mask[j] && (poder === 'una' ? j === i : entra(j) && (j === i || !(esp && ppEsHielo(esp[j])))));
  }
  return Object.freeze({ charcos, destino, limpia, horda, suma, opciones, elige, cuatro, alcance, HORDA_CADA, TOQUES_EXTRA, PODERES });
})();

;
// Fans of Pop · las reglas de las ISLAS ESPEJO (mundo 57) y del TABLERO DE LA SERPIENTE (mundo 58) de la región 6 (tarea 744). Las usa PP_MEC
// (mecanicas.js, que se carga después). Lógica pura: sin azar, reloj, guardado ni pantalla. Las dos ponen su propio tablero.
// ESPEJO: dos islas iguales en espejo con un canal en medio. Tu toque se repite en la otra isla (los compañeros y las ayudas, no). Como lo
// reventado se queda reventado, el espejo nunca bloquea. `suelto`: el próximo toque va sin espejo y es gratis (compañero).
// SERPIENTE: da vueltas por un recorrido cerrado (`ruta`), una casilla por toque tuyo, y vuelve a inflar lo reventado que pisa. Si el toque le
// alcanza la cabeza, se para ATURDE toques. Siempre se puede ganar: solo puede volver a inflar `energia` burbujas en todo el nivel y luego se duerme.
'use strict';
const PP_MEC_ES = (() => {
  const ATURDE = 2, NANA = 3, ENERGIA = [10, 24];   // burbujas que puede volver a inflar: primer nivel y los demás
  // la mitad izquierda de cada par de islas (7 columnas); la derecha es su reflejo y en medio quedan 2 columnas de agua
  const ISLAS = [
    ['.......', '..###..', '.#####.', '######.', '#######', '#######', '.######', '..#####', '.######', '#######', '#######', '######.', '.#####.', '..####.', '...##..', '.......'],
    ['.......', '.......', '...###.', '.######', '#######', '#######', '######.', '#####..', '#####..', '######.', '#######', '#######', '.######', '...###.', '.......', '.......'],
    ['...##..', '..####.', '.######', '.######', '..####.', '...##..', '.......', '.#####.', '#######', '#######', '#######', '#######', '.#####.', '..###..', '.......', '.......'],
    ['.......', '.......', '.##.##.', '#######', '#######', '#######', '#######', '#######', '.######', '.######', '..#####', '...####', '....###', '.....##', '.......', '.......'],
  ];
  // los huertos: el tablero (16 filas) y las esquinas del recorrido de la serpiente, que va recta de una a la siguiente y vuelve a la primera
  const fila = (a, b) => '.'.repeat(a) + '#'.repeat(b - a + 1) + '.'.repeat(15 - b);
  const huerto = (tramos, esquinas) => ({ filas: tramos.map(t => (t ? fila(t[0], t[1]) : '.'.repeat(16))), esquinas });
  const V = null;
  const HUERTOS = [
    huerto([V, [3, 12], [2, 13], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [2, 13], [3, 12], V],
      [[3, 3], [12, 3], [12, 12], [3, 12]]),
    huerto([V, V, [4, 11], [2, 13], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [2, 13], [4, 11], V, V],
      [[5, 3], [10, 3], [10, 5], [13, 5], [13, 10], [10, 10], [10, 12], [5, 12], [5, 10], [2, 10], [2, 5], [5, 5]]),
    huerto([V, [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], [2, 13], [3, 12], [3, 12], [2, 13], [1, 14], [1, 14], [1, 14], [1, 14], [1, 14], V],
      [[2, 2], [13, 2], [13, 5], [10, 5], [10, 10], [13, 10], [13, 13], [2, 13], [2, 10], [5, 10], [5, 5], [2, 5]]),
    huerto([[4, 11], [3, 12], [2, 13], [1, 14], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [1, 14], [2, 13], [3, 12], [4, 11]],
      [[5, 2], [10, 2], [10, 4], [12, 4], [12, 6], [14, 6], [14, 9], [12, 9], [12, 11], [10, 11], [10, 13], [5, 13], [5, 11], [3, 11], [3, 9], [1, 9], [1, 6], [3, 6], [3, 4], [5, 4]]),
  ];
  // deja el tablero recién armado con esa forma: lo que queda fuera, sin burbuja; lo nuevo, normal
  function tablero(t, filas) {
    for (let i = 0; i < t.n * t.n; i++) {
      const dentro = filas[Math.floor(i / t.n)][i % t.n] === '#';
      if (dentro && t.mk[i]) continue;
      t.mk[i] = dentro ? 1 : 0; t.need[i] = dentro ? 1 : 0; t.esp[i] = 0;
    }
  }
  // las casillas del recorrido, de esquina en esquina
  function camino(n, esquinas) {
    const v = [];
    esquinas.forEach(([x, y], k) => {
      const [a, b] = esquinas[(k + 1) % esquinas.length], pasos = Math.abs(a - x) + Math.abs(b - y);
      for (let p = 0; p < pasos; p++) v.push((y + Math.sign(b - y) * p) * n + x + Math.sign(a - x) * p);
    });
    return v;
  }
  // `semilla`: un número que sale del tablero (mismo tablero, misma forma)
  function ponEspejo(t, semilla) {
    const media = ISLAS[semilla % ISLAS.length];
    tablero(t, media.map(f => f + '..' + [...f].reverse().join('')));
    return { tipo: 'espejo', c: -1 };
  }
  function ponSerpiente(t, semilla) {
    const h = HUERTOS[semilla % HUERTOS.length];
    tablero(t, h.filas);
    return { tipo: 'serpiente', c: -1, ruta: camino(t.n, h.esquinas), energia: ENERGIA[t.l === 1 ? 0 : 1] };
  }
  const reflejo = (n, i) => i - (i % n) + n - 1 - (i % n);
  // lo que golpea un toque en i con el espejo: lo suyo y lo de su reflejo
  function doble(n, mask, esp, i) {
    const m = reflejo(n, i), otro = mask[m] ? ppEfecto(n, mask, esp, m) : [];
    return [...new Set(ppEfecto(n, mask, esp, i).concat(otro))];
  }
  // --- serpiente ---
  const serpiente = mec => ({ ruta: mec.ruta, paso: 4, quieta: 0, energia: mec.energia });   // empieza con sitio para la cola
  const cabeza = e => e.ruta[e.paso];
  // su turno tras un toque tuyo que alcanza `celdas`. Devuelve { golpe } si le ha dado, { infla } si ha avanzado (casilla que vuelve a subir, o -1)
  // y null si no se mueve
  function avanza(e, falta, celdas) {
    if (celdas.includes(cabeza(e))) { e.quieta = Math.max(e.quieta, ATURDE); return { golpe: true }; }   // (sin acortar la nana del compañero)
    if (e.quieta > 0) { e.quieta--; return null; }
    return e.energia > 0 && falta.some(v => v > 0) ? anda(e, falta) : null;   // ganado el nivel o sin fuerzas, no se mueve
  }
  function anda(e, falta) {
    e.paso = (e.paso + 1) % e.ruta.length;
    const c = cabeza(e);
    if (falta[c]) return { infla: -1 };
    falta[c] = 1; e.energia--;
    return { infla: c };
  }
  // el compañero: la duerme NANA toques más. false si ya se ha cansado
  function duerme(e) { if (e.energia <= 0) return false; e.quieta += NANA; return true; }
  return Object.freeze({ ponEspejo, ponSerpiente, tablero, camino, reflejo, doble, serpiente, cabeza, avanza, duerme, ISLAS, HUERTOS, ATURDE, NANA });
})();

;
// Fans of Pop · las reglas del LABERINTO DE LAS TORRES (mundo 59) y de la TORRE DEL JEFAZO (mundo 60) de la región 6 (tarea 744). Las usa PP_MEC
// (mecanicas.js, que se carga después). Lógica pura: sin azar, reloj, guardado ni pantalla.
// TORRE: antes de nada colocas tu torre (`torre`: -1 sin colocar, -2 sin torre, para medir): su burbuja revienta y no gasta toque. Cada CADA toques
// tuyos dispara a lo que tiene a RADIO casillas (un golpe; el hielo no). La casilla se sigue pudiendo tocar y la torre solo quita golpes, así que
// no hay bloqueo: lo que se gana sin torre se gana con ella puesta donde sea.
// CARTAS: `cartas` = { casilla: 'regalo' | 'trampa' }, fijas para cada tablero; bajo una carta no hay burbuja. Girarla no gasta toque: el regalo da
// REGALO toques (los suma quien lleva la partida) y la trampa infla un golpe las 8 vecinas. Nunca hace falta girarlas para ganar.
'use strict';
const PP_MEC_TC = (() => {
  const RADIO = 2, CADA = 3, REGALO = 2, TOPE_GOLPES = 3, SEPARA = 5;
  const CARTAS = [3, 5];   // primer nivel y los demás
  const lejos = (n, a, b) => Math.max(Math.abs(a % n - b % n), Math.abs(Math.floor(a / n) - Math.floor(b / n)));
  const alrededor = (n, mask, c, radio) => [...Array(n * n).keys()].filter(j => mask[j] && lejos(n, c, j) <= radio);
  // lo que alcanza un disparo de la torre puesta en c
  const area = (n, mask, esp, c) => alrededor(n, mask, c, RADIO).filter(j => !(esp && ppEsHielo(esp[j])));
  // dónde ponerla: con `az`, cualquiera (quien juega sin pensarlo); sin él, la que más golpes tiene a tiro
  function sitio(n, mask, esp, falta, az) {
    const v = [...Array(n * n).keys()].filter(i => mask[i] && falta[i] > 0);
    if (az) return v[Math.floor(az() * v.length)];
    const nota = c => area(n, mask, esp, c).reduce((a, j) => a + falta[j], 0);
    return v.reduce((a, b) => (nota(b) > nota(a) ? b : a));
  }
  function ponTorre() { return { tipo: 'torre', c: -1 }; }
  // las casillas de las cartas (`orden`: las del tablero barajadas): en burbujas normales y separadas. Alternan regalo y trampa (la primera, regalo)
  function ponCartas(t, orden) {
    const cuantas = CARTAS[t.l === 1 ? 0 : 1], v = [];
    for (let d = SEPARA; d > 0 && v.length < cuantas; d--)
      for (const i of orden) if (v.length < cuantas && !(t.esp && t.esp[i]) && !v.includes(i) && v.every(j => lejos(t.n, i, j) >= d)) v.push(i);
    const cartas = {};
    v.forEach((i, k) => { cartas[i] = k % 2 ? 'trampa' : 'regalo'; t.need[i] = 0; });
    return { tipo: 'cartas', c: -1, cartas };
  }
  function estado(mec) {
    if (mec.tipo === 'torre') return { torre: -1, cuenta: 0 };
    return mec.tipo === 'cartas' ? { cartas: { ...mec.cartas }, vistas: [] } : {};
  }
  function coloca(falta, e, r, i) {
    if (!(falta[i] > 0)) return null;
    falta[i] = 0; e.torre = i;
    r.pops = [i]; r.gasta = false; r.tc = { colocada: i };
    return r;
  }
  // la torre dispara: un golpe a todo lo que siga arriba en su área
  function dispara(n, mask, esp, falta, e, r) {
    const celdas = area(n, mask, esp, e.torre).filter(j => falta[j] > 0);
    if (!celdas.length) return r;
    const hecho = PP_COHETES.aplica(n, mask, esp, falta, celdas);
    r.pops = r.pops.concat(hecho.pops); r.grietas = r.grietas.concat(hecho.grietas);
    r.tc = { ...r.tc, disparo: celdas };
    return r;
  }
  // un toque tuyo más: al tercero, dispara
  function turno(n, mask, esp, falta, e, r) {
    e.cuenta = (e.cuenta + 1) % CADA;
    if (!e.cuenta) dispara(n, mask, esp, falta, e, r);
  }
  function voltea(n, mask, falta, e, r, i) {
    const que = e.cartas[i], quedan = { ...e.cartas };
    delete quedan[i];
    e.cartas = quedan;
    if (que === 'trampa') {
      r.subes = alrededor(n, mask, i, 1).filter(j => j !== i && !quedan[j] && falta[j] < TOPE_GOLPES);
      for (const j of r.subes) falta[j]++;
    }
    r.gasta = false; r.tc = { carta: { i, que } };
    return r;
  }
  // lo que un toque tuyo en i hace en vez de reventar: girar una carta o colocar la torre. undefined si es un toque normal
  function previa(n, mask, falta, e, r, i) {
    if (e.cartas && e.cartas[i]) return voltea(n, mask, falta, e, r, i);
    return e.torre === -1 ? coloca(falta, e, r, i) : undefined;
  }
  // el compañero mira una carta que no haya visto. Devuelve su casilla o -1
  function mira(e) {
    const c = Object.keys(e.cartas || {}).map(Number).find(i => !e.vistas.includes(i));
    if (c === undefined) return -1;
    e.vistas = e.vistas.concat(c);
    return c;
  }
  return Object.freeze({ area, sitio, ponTorre, ponCartas, estado, previa, turno, dispara, mira, CADA, REGALO });
})();

;
// Fans of Pop · LAS MECÁNICAS DE MUNDO: la BOLA DE NIEVE (mundo 41), el CARRUSEL (44) y la TETERA (45) de la región 5 (tarea 1012), y el CAMUFLAJE (51),
// los EXPEDIENTES EN ORDEN (52), la GRÚA IMÁN (53), la MURALLA Y LAS ANTORCHAS (54), el CHARCO DE ACEITE (55) y SUBES DE NIVEL (56; estos dos, en charco-horda.js), las ISLAS ESPEJO (57) y la
// SERPIENTE (58; en espejo-serpiente.js) y la TORRE (59) y las CARTAS (60; las dos en torres-cartas.js) de la región 6. Aquí solo las reglas: qué estado llevan y qué hace cada toque sobre `falta` (los golpes que le quedan a
// cada casilla) y `esp`. Lógica pura: sin azar, reloj, guardado ni pantalla.
// El nivel lleva `mec` = { tipo, c } (la casilla de la bola, la tetera o el centro del carrusel; -1 si no hay), y además `ocultas` (camuflaje), `nums`
// (orden: las casillas 1, 2 y 3) o `muro` y `antorchas` (muralla); la partida, el estado de `nueva(mec)`. Las listas del estado no se cambian en el sitio: se sustituyen (vale `copia`).
// Una jugada es una casilla (>= 0) o, con la tetera llena, un chorro a la fila y (-1 - y), que no gasta toque.
'use strict';
const PP_MEC = (() => {
  const POR_REGION = { 5: { 0: 'bola', 3: 'carrusel', 4: 'tetera' }, 6: { 0: 'camuflaje', 1: 'orden', 2: 'grua', 3: 'muralla', 4: 'charco', 5: 'horda', 6: 'espejo', 7: 'serpiente', 8: 'torre', 9: 'cartas' } };   // región → número del mundo dentro de ella (0 a 9)
  const BOLA_GRANDE = 8, TE_MAX = 12, TE_CHORRO = 6, TE_ALCANCE = 2, RADIO = 2;
  const ESCONDIDAS = [0.08, 0.115, 0.15];   // camuflaje: mínimo, lo que se busca y máximo de casillas escondidas
  const GRUA_USOS = 3, MURO = [0.12, 0.2];   // cambios de la grúa por nivel; parte del tablero tras la muralla (primer nivel y los demás)
  const deMundo = (mr, region = 5) => (POR_REGION[region] || {})[mr] || null;
  // las casillas de la forma a RADIO del centro c (16 como mucho), en el sentido de las agujas del reloj
  function anillo(n, mask, c) {
    const x0 = c % n, y0 = (c - x0) / n, p = [];
    for (let i = -RADIO; i < RADIO; i++) p.push([i, -RADIO]);
    for (let i = -RADIO; i < RADIO; i++) p.push([RADIO, i]);
    for (let i = -RADIO; i < RADIO; i++) p.push([-i, RADIO]);
    for (let i = -RADIO; i < RADIO; i++) p.push([-RADIO, -i]);
    return p.map(([dx, dy]) => [x0 + dx, y0 + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < n && y < n && mask[y * n + x]).map(([x, y]) => y * n + x);
  }
  // la casilla más cercana al centro que sirve: la bola y la tetera, una de la forma; el carrusel, la de anillo más completo (su centro puede ser un hueco)
  function sitio(tipo, n, mask) {
    const m = (n - 1) / 2, lejos = i => (i % n - m) ** 2 + (Math.floor(i / n) - m) ** 2;
    const nota = i => (tipo === 'carrusel' ? lejos(i) - 100 * anillo(n, mask, i).length : lejos(i));
    const v = [...Array(n * n).keys()].filter(i => tipo === 'carrusel' || mask[i]);
    return v.length ? v.reduce((a, b) => (nota(b) < nota(a) ? b : a)) : -1;
  }
  // --- camuflaje, orden y muralla: dónde salen (depende solo del tablero: mismo tablero, mismas casillas) ---
  const casillas = mask => [...Array(mask.length).keys()].filter(i => mask[i]);
  const lejania = (n, a, b) => Math.abs(a % n - b % n) + Math.abs(Math.floor(a / n) - Math.floor(b / n));
  const vecinas = (n, mask, i) => ppCruz(n, mask, i).filter(j => j !== i);
  // las casillas del tablero en un orden que sale de sus golpes y sus tipos
  function baraja({ n, mk, need, esp }) {
    const semilla = casillas(mk).reduce((h, i) => Math.imul(h ^ (i * 64 + need[i] * 16 + (esp ? esp[i] : 0)), 16777619), n);
    const clave = i => { const h = Math.imul(semilla ^ (i + 1), 2654435761); return Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; };
    return casillas(mk).sort((a, b) => clave(a) - clave(b));
  }
  // entre el 8 y el 15 % de las casillas, sin juntarse mientras se pueda; siempre queda alguna a la vista
  function escondidas(t) {
    const orden = baraja(t), total = orden.length, [min, ideal, max] = ESCONDIDAS.map(p => p * total);
    const cuantas = Math.min(total - 1, Math.max(1, Math.min(Math.floor(max), Math.max(Math.ceil(min), Math.round(ideal))))), v = [];
    for (const i of orden) if (v.length < cuantas && v.every(j => lejania(t.n, i, j) > 1)) v.push(i);
    for (const i of orden) if (v.length < cuantas && !v.includes(i)) v.push(i);
    return v.sort((a, b) => a - b);
  }
  // --- muralla: un trozo junto a un borde (crece desde la casilla más arrimada a un lado) y tres antorchas fuera, lo más separadas que se pueda ---
  function trozo(t, cuantas) {
    const orden = baraja(t), [dx, dy] = [[0, 1], [0, -1], [1, 0], [-1, 0]][orden[0] % 4], alto = i => (i % t.n) * dx + Math.floor(i / t.n) * dy;
    const semilla = orden.reduce((a, b) => (alto(b) > alto(a) ? b : a)), lejos = i => (i % t.n - semilla % t.n) ** 2 + (Math.floor(i / t.n) - Math.floor(semilla / t.n)) ** 2;
    const v = [semilla], borde = new Set(vecinas(t.n, t.mk, semilla));
    while (v.length < cuantas && borde.size) {
      const i = [...borde].reduce((a, b) => (lejos(b) < lejos(a) ? b : a));
      borde.delete(i); v.push(i);
      for (const j of vecinas(t.n, t.mk, i)) if (!v.includes(j)) borde.add(j);
    }
    return v.sort((a, b) => a - b);
  }
  function muralla(t) {
    const total = casillas(t.mk).length, muro = trozo(t, Math.max(1, Math.round(total * MURO[t.l === 1 ? 0 : 1])));
    const mk = Array.from(t.mk, (v, i) => (muro.includes(i) ? 0 : v));
    return { tipo: 'muralla', c: -1, muro, antorchas: separadas({ ...t, mk }, 'muralla') };
  }
  // tres casillas del tablero, separadas (medio tablero; si no caben, se va bajando) y, si las hay, en burbujas sin tipo especial
  function separadas(t, tipo) {
    const orden = baraja(t), llano = i => !(t.esp && t.esp[i]), pref = orden.filter(llano).concat(orden.filter(i => !llano(i)));
    for (let d = Math.max(3, Math.floor(t.n / 2)); d > 0; d--) {
      const v = [];
      for (const i of pref) if (v.length < 3 && v.every(j => lejania(t.n, i, j) >= d)) v.push(i);
      if (v.length === 3) return v;
    }
    throw new Error('PP_MEC.pon: el tablero no tiene sitio para ' + tipo);
  }
  // bola, tetera y carrusel, en su sitio; la bola y la tetera ocupan su casilla (ahí no hay burbuja)
  function ponObjeto(tipo, t) {
    const c = sitio(tipo, t.n, t.mk);
    if (c < 0) throw new Error('PP_MEC.pon: el tablero no tiene sitio para ' + tipo);
    if (tipo !== 'carrusel') { t.need[c] = 0; t.esp[c] = 0; }
    return { tipo, c };
  }
  const PONE = { camuflaje: t => ({ tipo: 'camuflaje', c: -1, ocultas: escondidas(t) }), orden: t => ({ tipo: 'orden', c: -1, nums: separadas(t, 'orden') }),
    grua: () => ({ tipo: 'grua', c: -1 }), muralla,
    charco: t => ({ tipo: 'charco', c: -1, charcos: PP_MEC_CH.charcos(t, baraja(t)) }), horda: () => ({ tipo: 'horda', c: -1 }),
    espejo: t => PP_MEC_ES.ponEspejo(t, baraja(t)[0]), serpiente: t => PP_MEC_ES.ponSerpiente(t, baraja(t)[0]),
    torre: () => PP_MEC_TC.ponTorre(), cartas: t => PP_MEC_TC.ponCartas(t, baraja(t)) };
  // pone la mecánica en un tablero recién armado. Deja `t.mec`
  function pon(tipo, t) { t.mec = PONE[tipo] ? PONE[tipo](t) : ponObjeto(tipo, t); }
  function nueva(n, mask, mec) {
    const e = { tipo: mec.tipo, c: mec.c, comido: 0, te: 0, armada: false, aro: mec.tipo === 'carrusel' ? anillo(n, mask, mec.c) : null };
    if (mec.ocultas) e.ocultas = mec.ocultas.slice();   // las que siguen escondidas
    if (mec.nums) { e.nums = mec.nums.slice(); e.libres = []; }   // `libres`: las numeradas que ya no exigen orden (sellar)
    if (mec.muro) { e.muro = mec.muro.slice(); e.antorchas = mec.antorchas.slice(); }   // `muro`: lo que sigue cerrado (vacío al abrirse)
    if (mec.tipo === 'grua') e.usos = GRUA_USOS;
    if (mec.charcos) e.charcos = { ...mec.charcos };
    if (mec.tipo === 'horda') Object.assign(e, PP_MEC_CH.horda());
    if (mec.tipo === 'espejo') e.suelto = false;
    if (mec.ruta) Object.assign(e, PP_MEC_ES.serpiente(mec));
    return Object.assign(e, PP_MEC_TC.estado(mec));
  }
  const copia = e => ({ ...e });
  const objeto = e => (e.tipo === 'bola' || e.tipo === 'tetera' ? e.c : -1);
  const grande = e => e.comido >= BOLA_GRANDE;
  // --- cerradas (ni se tocan ni reciben golpes): numerada cuya anterior aún no está a 0, o lo de detrás de la muralla con alguna antorcha sin reventar ---
  const detras = (e, falta) => (e.muro && e.antorchas.some(c => falta[c] > 0) ? e.muro : []);
  const cerradas = (e, falta) => (e.nums ? e.nums.filter((c, k) => k > 0 && !e.libres.includes(c) && falta[e.nums[k - 1]] > 0) : detras(e, falta));
  // si ya han caído las tres antorchas, la muralla se abre para siempre. Devuelve las casillas que se abren
  function abre(falta, e) {
    if (!e.muro || !e.muro.length || detras(e, falta).length) return [];
    const v = e.muro; e.muro = [];
    return v;
  }
  // revienta la primera antorcha que quede (compañero). Devuelve su casilla o -1
  function enciende(e, falta) {
    const c = (e.antorchas || []).find(i => falta[i] > 0) ?? -1;
    if (c >= 0) falta[c] = 0;
    return c;
  }
  // las casillas que no pueden llevar a un compañero atrapado: escondidas, muralla y antorchas
  const tapadas = mec => [...(mec.ocultas || []), ...(mec.muro || []), ...(mec.antorchas || [])];
  // GRÚA: cambia lo que hay en dos burbujas vivas y pegadas (golpes y tipo), sin gastar toque. false si no vale (o si son iguales: no se gasta)
  function cambia(n, mask, falta, esp, e, a, b) {
    if (e.tipo !== 'grua' || e.usos < 1 || !mask[a] || !mask[b] || !falta[a] || !falta[b] || lejania(n, a, b) !== 1) return false;
    const listas = esp ? [falta, esp] : [falta];
    if (listas.every(l => l[a] === l[b])) return false;
    for (const l of listas) { const v = l[a]; l[a] = l[b]; l[b] = v; }
    e.usos--;
    return true;
  }
  // deja de exigir orden la primera numerada cerrada (compañero). Devuelve su casilla o -1
  function sellar(e, falta) {
    const [c = -1] = cerradas(e, falta);
    if (c >= 0) e.libres = e.libres.concat(c);
    return c;
  }
  // lo que golpearía un toque tuyo en i: con charco, el de la casilla a la que resbala; con espejo (y sin toque suelto), también su reflejo
  const efecto = (n, mask, esp, e, falta, i) => (e.tipo === 'espejo' && !e.suelto ? PP_MEC_ES.doble(n, mask, esp, i) : ppEfecto(n, mask, esp, PP_MEC_CH.destino(e, falta, i)));
  // --- camuflaje ---
  // (con muralla, lo destapado es lo que se abre.) Destapa las escondidas que toca: las reventadas, las golpeadas (`tocadas`) y las que tienen al lado una a 0. Si no quedara nada a la vista
  // por hacer, sale una: nunca hay un tablero sin jugada. Devuelve las destapadas (vale también si `falta` la cambia algo de fuera)
  function revela(n, mask, falta, e, tocadas = []) {
    if (!e.ocultas) return abre(falta, e);
    const sale = i => !falta[i] || tocadas.includes(i) || vecinas(n, mask, i).some(j => !falta[j]);
    const fuera = e.ocultas.filter(sale), quedan = e.ocultas.filter(i => !fuera.includes(i));
    if (quedan.length && !falta.some((v, i) => v > 0 && !quedan.includes(i))) fuera.push(quedan.shift());
    e.ocultas = quedan;
    return fuera;
  }
  function destaparTodas(e) { const v = e.ocultas || []; if (e.ocultas) e.ocultas = []; return v; }
  // ¿se puede elegir i como toque? ni escondida ni cerrada
  const tocable = (e, falta, i) => !(e.ocultas && e.ocultas.includes(i)) && !cerradas(e, falta).includes(i);
  // de lo que alcanza un toque (`ef`), lo que de verdad recibe golpe
  function alcanza(e, falta, ef) { const no = cerradas(e, falta); return no.length ? ef.filter(j => !no.includes(j)) : ef; }
  // hacia dónde rueda la bola si se toca i: solo las 4 casillas pegadas a ella
  function direccion(n, mask, e, i) {
    if (e.tipo !== 'bola' || i < 0 || !mask[i]) return null;
    const dx = i % n - e.c % n, dy = Math.floor(i / n) - Math.floor(e.c / n);
    return Math.abs(dx) + Math.abs(dy) === 1 ? [dx, dy] : null;
  }
  // por dónde pasa al rodar (hasta el borde de la forma) y dónde se queda; grande, barre 3 carriles
  function camino(n, mask, e, [dx, dy]) {
    const v = [], dentro = (x, y) => x >= 0 && y >= 0 && x < n && y < n && mask[y * n + x];
    let x = e.c % n, y = Math.floor(e.c / n), fin = e.c;
    while (dentro(x + dx, y + dy)) {
      x += dx; y += dy; fin = y * n + x;
      for (const k of grande(e) ? [-1, 0, 1] : [0]) { const a = x + k * Math.abs(dy), b = y + k * Math.abs(dx); if (dentro(a, b)) v.push(b * n + a); }
    }
    return { celdas: v, fin };
  }
  const fila = (n, mask, y) => [...Array(n).keys()].map(x => y * n + x).filter(i => mask[i]);
  const cerca = (n, a, b) => Math.abs(a % n - b % n) <= TE_ALCANCE && Math.abs(Math.floor(a / n) - Math.floor(b / n)) <= TE_ALCANCE;
  // lo que queda reventado del todo en esas casillas (aplastadas por la bola o por el chorro de té)
  function barre(falta, celdas) { const pops = []; for (const j of celdas) if (falta[j] > 0) { falta[j] = 0; pops.push(j); } return pops; }
  // una vuelta del carrusel: cada casilla del anillo pasa a la siguiente con lo que lleve (en `listas`: falta, esp…)
  function gira(aro, listas) {
    for (const l of listas) { const antes = aro.map(i => l[i]); aro.forEach((i, k) => { l[aro[(k + 1) % aro.length]] = antes[k]; }); }
  }
  // el chorro de té a una fila: solo con la tetera llena; no gasta toque
  function chorro(n, mask, falta, e, r, y) {
    if (e.tipo !== 'tetera' || e.te < TE_CHORRO) return null;
    r.chorro = y; r.pops = barre(falta, fila(n, mask, y)); r.gasta = false; e.te -= TE_CHORRO; e.armada = false;
    return r;
  }
  function rueda(n, mask, falta, e, r, dir) {
    const { celdas, fin } = camino(n, mask, e, dir);
    r.camino = celdas; r.pops = barre(falta, celdas); e.comido += r.pops.length; e.c = fin;
    return r;
  }
  // el toque normal de la burbuja i y lo que la mecánica hace después (los compañeros, `apaga`, no resbalan, no van en espejo ni mueven la serpiente)
  function golpea(n, mask, esp, falta, e, r, i, apaga) {
    const suelto = !apaga && !!e.suelto, celdas = apaga ? ppEfecto(n, mask, esp, i) : efecto(n, mask, esp, e, falta, i);
    if (suelto && !celdas.some(j => falta[j] > 0)) return null;   // el toque suelto no se gasta en vacío
    if (!apaga) anota(n, falta, e, r, i);
    aplica(n, mask, esp, falta, e, r, alcanza(e, falta, celdas), apaga);
    if (suelto) { e.suelto = false; r.gasta = false; }
    if (e.ruta && !apaga) turno(e, falta, r, celdas);
    if (e.torre >= 0 && !apaga) PP_MEC_TC.turno(n, mask, esp, falta, e, r);
    return r;
  }
  // dónde acaba de verdad el toque: la casilla a la que resbala o su reflejo en la otra isla
  function anota(n, falta, e, r, i) {
    const j = PP_MEC_CH.destino(e, falta, i);
    if (j !== i) r.resbala = { de: i, a: j };
    if (e.tipo === 'espejo' && !e.suelto) r.espejo = { de: i, a: PP_MEC_ES.reflejo(n, i) };
  }
  function turno(e, falta, r, celdas) {
    const v = PP_MEC_ES.avanza(e, falta, celdas);
    r.serpiente = v;
    if (v && v.infla >= 0) r.subes = r.subes.concat(v.infla);
  }
  function aplica(n, mask, esp, falta, e, r, celdas, apaga) {
    const hecho = PP_COHETES.aplica(n, mask, esp, falta, celdas, apaga);
    r.pops = hecho.pops; r.grietas = hecho.grietas; r.subes = hecho.subes;
    if (e.tipo === 'tetera') e.te = Math.min(TE_MAX, e.te + r.pops.filter(j => cerca(n, j, e.c)).length);
    if (e.tipo === 'carrusel' && !apaga) { gira(e.aro, esp ? [falta, esp] : [falta]); r.gira = true; }
    if (e.tipo === 'horda') PP_MEC_CH.suma(e, r.pops.length);
    r.destapadas = revela(n, mask, falta, e, r.pops.concat(r.grietas));
    return r;
  }
  // el poder armado de la horda sobre i (no gasta toque); null si no haría nada (se sigue teniendo)
  function conPoder(n, mask, esp, falta, e, r, i) {
    const celdas = PP_MEC_CH.alcance(n, mask, esp, e.poder, i);
    if (!celdas.some(j => falta[j] > 0)) return null;
    if (e.poder === 'una') { falta[i] = 0; r.pops = [i]; PP_MEC_CH.suma(e, 1); } else aplica(n, mask, esp, falta, e, r, celdas);
    e.poder = null; r.gasta = false;
    return r;
  }
  // UNA JUGADA. Cambia `falta`, `esp` y el estado `e` en el sitio. `apaga`: el toque de un compañero o una ayuda, que ni empuja la bola ni mueve el carrusel.
  // Devuelve { pops, grietas, subes, gasta, camino, desde, chorro, gira, destapadas } o null si la jugada no vale (tocar la bola, la tetera, una
  // escondida o una cerrada, o un chorro sin té)
  function juega(n, mask, esp, falta, e, i, apaga = false) {
    const r = { pops: [], grietas: [], subes: [], gasta: true, camino: null, desde: e.c, chorro: null, gira: false, destapadas: [], resbala: null, espejo: null, serpiente: null, tc: null };
    if (i < 0) return chorro(n, mask, falta, e, r, -1 - i);
    const otra = apaga ? undefined : PP_MEC_TC.previa(n, mask, falta, e, r, i);   // girar una carta o colocar la torre
    if (otra !== undefined) return otra;
    if (i === objeto(e) || !tocable(e, falta, i)) return null;
    if (e.poder && !apaga) return conPoder(n, mask, esp, falta, e, r, i);
    const dir = apaga ? null : direccion(n, mask, e, i);
    return dir ? rueda(n, mask, falta, e, r, dir) : golpea(n, mask, esp, falta, e, r, i, apaga);
  }
  return { deMundo, pon, sitio, anillo, nueva, copia, objeto, grande, direccion, camino, fila, gira, juega, cerradas, sellar, revela, destaparTodas, tocable, alcanza, efecto, cambia, enciende, tapadas, detras, BOLA_GRANDE, TE_MAX, TE_CHORRO };
})();

;
// Fans of Pop · MEDIR Y RESOLVER una mecánica de mundo (tarea 1012; las reglas, en mecanicas.js). Aquí el orden de los toques cuenta, así que no vale
// ppOptimo: `plan` es la jugadora que siempre elige lo que más revienta (para la pista y los compañeros) y `mide` pone el mínimo y el límite con las partidas de quien juega normal. Lógica pura: el azar llega de fuera.
'use strict';
const PP_MEC_MEDIR = (() => {
  const TOPE = 200, TIRADAS = 30, DESPISTE = 0.25;
  const golpes = falta => falta.reduce((a, v) => a + v, 0);
  // las jugadas que hacen algo: casillas que revientan, las 4 pegadas a la bola y, con té, las filas
  function jugadas(n, mask, esp, falta, e) {
    const v = [];
    for (let i = 0; i < n * n; i++) {
      if (!mask[i] || i === PP_MEC.objeto(e) || (e.cartas && e.cartas[i]) || !PP_MEC.tocable(e, falta, i)) continue;   // (una carta se gira, no revienta)
      const dir = PP_MEC.direccion(n, mask, e, i);
      if ((dir ? PP_MEC.camino(n, mask, e, dir).celdas : PP_MEC.alcanza(e, falta, PP_MEC.efecto(n, mask, esp, e, falta, i))).some(j => falta[j] > 0)) v.push(i);
    }
    if (e.tipo === 'tetera' && e.te >= PP_MEC.TE_CHORRO) for (let y = 0; y < n; y++) if (PP_MEC.fila(n, mask, y).some(j => falta[j] > 0)) v.push(-1 - y);
    return v;
  }
  function prueba(n, mask, p, i) {
    const falta = p.falta.slice(), esp = p.esp && p.esp.slice(), e = PP_MEC.copia(p.e), r = PP_MEC.juega(n, mask, esp, falta, e, i);
    return { falta, esp, e, pago: p.pago + (r.gasta ? 1 : 0), plan: p.plan.concat(i), queda: golpes(falta) };
  }
  // (sin el poder armado de la horda ni el toque suelto del espejo: se mide sin ayudas, y con ellos un toque puede no valer)
  const inicio = (falta, esp, e) => ({ falta: Array.from(falta), esp: esp ? Array.from(esp) : null, e: { ...PP_MEC.copia(e), poder: null, suelto: false }, pago: 0, plan: [], queda: golpes(falta) });
  // con la torre sin colocar, lo primero es ponerla: donde más tiene a tiro o, con `az`, donde caiga
  const opciones = (n, mask, p, az) => (p.e.torre === -1 ? [PP_MEC_TC.sitio(n, mask, p.esp, p.falta, az)] : jugadas(n, mask, p.esp, p.falta, p.e));
  // hasta vaciar el tablero eligiendo cada vez lo que más quita (un chorro de té es gratis: va delante en los empates); con `az`, a veces se despista
  function plan(n, mask, esp, falta, e, az = null) {
    let p = inicio(falta, esp, e);
    while (p.queda > 0 && p.plan.length < TOPE) {
      const hijos = opciones(n, mask, p, az).map(i => prueba(n, mask, p, i));
      if (!hijos.length) break;
      const orden = h => h.queda - (h.e.quieta || 0) + (h.pago > p.pago ? 0 : -1);   // (la serpiente aturdida no vuelve a inflar: cuenta a favor)
      if (az && p.e.torre !== -1 && az() < DESPISTE) p = hijos[Math.floor(az() * hijos.length)];
      else {
        const mejor = Math.min(...hijos.map(orden)), v = hijos.filter(h => orden(h) === mejor);
        p = v[az ? Math.floor(az() * v.length) : 0];
      }
    }
    return { toques: p.plan, pago: p.pago };
  }
  // como ppMide (regiones/limite.js) para un tablero `t` con `t.mec`: { opt, minimo, limite, pasa }. El mínimo de las estrellas es la mejor partida de las
  // probadas (una que se puede jugar de verdad) y el límite, el que deja pasar a quien juega normal según la curva del nivel
  function mide(t) {
    const { n, mk, need, esp, az, g, dif, l } = t, e = PP_MEC.nueva(n, mk, t.mec);
    const partidas = Array.from({ length: TIRADAS }, () => plan(n, mk, esp, need, e, az));
    const guia = plan(n, mk, esp, need, e), mejor = [guia, ...partidas].reduce((a, b) => (b.pago < a.pago ? b : a));
    const tiradas = partidas.map(p => p.pago), pasaCon = lim => tiradas.filter(x => x <= lim).length / tiradas.length;
    const sobra = l <= 2 && !dif ? 8 : l <= 5 && !dif ? 4 : dif ? 1 : 2;
    // con la torre, además, se gana siguiendo la pista sin ella, la pongas donde la pongas (y 2 de margen: la pista no siempre la repite igual)
    const sinTorre = e.torre === -1 ? plan(n, mk, esp, need, { ...e, torre: -2 }).pago + 2 : 0;
    // con la serpiente, además, siguiendo la pista (la jugadora sin despistes) siempre se gana
    const limite = Math.max(ppLimiteCercano(tiradas, ppObjetivo(g, dif), pasaCon), mejor.pago + sobra, e.ruta ? guia.pago : 0, sinTorre);
    return { opt: mejor.toques, minimo: mejor.pago, limite, pasa: pasaCon(limite) };
  }
  return { jugadas, plan, mide };
})();

;
// Fans of Pop · la MONEDA PÍXEL de la región 3 (tarea 614; reglas: docs/pop/region-3/reglas.md): al reventarla del todo regala un toque (T.limite += 1,
// ppToca en js/comun/partida/tablero.js). Aquí, el cálculo del límite del generador con monedas: una tirada ya no vale su longitud sino el PRESUPUESTO
// inicial que necesita (ppConstruye, js/comun/mundos/niveles.js). El mínimo de toques de las 3 estrellas no cambia. Lógica pura: sin azar, reloj ni guardado.
'use strict';
// el presupuesto de toques que pide una tirada `toques` (lista de casillas): el menor B tal que para cada toque k (1 a len) se cumple
// k <= B + monedas reventadas en los toques 1 a k-1. Rejuega los toques con ppEfecto sobre una copia de `need` (no cuenta cohetes ni camaleones)
function ppPresupuesto(n, mask, need, esp, toques) {
  const falta = Array.from(need);
  let monedas = 0, B = 0;
  toques.forEach((t, k) => {
    B = Math.max(B, k + 1 - monedas);
    for (const j of ppEfecto(n, mask, esp, t)) if (falta[j] > 0 && --falta[j] === 0 && esp && esp[j] === PP_ESP.moneda) monedas++;
  });
  return B;
}
// cuántas monedas lleva el tablero
const ppContarMonedas = esp => (esp ? Array.from(esp).filter(v => v === PP_ESP.moneda).length : 0);

;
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

;
// Fans of Pop · OBJETIVO Y MARGEN de cada nivel (tarea #152, A4): con qué probabilidad debe pasarlo quien lo mide (`ppObjetivo`) y cuántos
// toques de sobra sobre el mínimo (`ppMargen`). Salían de js/comun/mundos/niveles.js, que llegó al tope de tamaño. Con `PP_CFG.dificultadPorRegion`
// apagado (hoy) los jefes, difíciles y márgenes cuentan con el número global del mundo, como siempre; encendido, con su número dentro de
// la región (1 a 10), para que cada región empiece suave y suba igual (ppMundoEnRegion, js/comun/mundos/regiones/trucos.js). Se decide al medir
// la región 2 con el robot (nodo B5): después se borra el interruptor. Lógica pura; usa lo que define js/comun/mundos/niveles.js al llamarse.
'use strict';
// el número de mundo con el que cuentan jefes, difíciles y márgenes
const ppMundoCurva = m => (PP_CFG.dificultadPorRegion ? ppMundoEnRegion(m) : m);
// quién marca los toques de un nivel de pop-it: el mundo 1 (de enganche), la normal; desde el mundo 2, la lista (tarea #353, ADR 214)
const ppQuienMide = g => (ppMundoDe(g)[0] === 0 ? 'normal' : 'lista');
// --- la curva: con qué probabilidad debe pasar el nivel quien lo mide (ppQuienMide) ---
function ppObjetivo(g, dif = false) {
  const [m, l] = ppMundoDe(g), M = PP_MUNDOS[m], mc = ppMundoCurva(m);
  if (l <= 2 && !dif) return 1;                                // tutorial
  let o;
  if (ppEsJefe(g)) o = Math.max(0.2, 0.35 - 0.03 * mc);
  else if (ppEsDificil(g, dif)) o = Math.max(0.22, 0.4 - 0.035 * mc);
  else if (ppQuienMide(g) === 'lista') {
    // la lista, por región (js/comun/mundos/regiones/curva.js): la 1, del 85 % al 55 % (Pepins, 24-11-2026: «el juego es muy fácil»); las demás, del 80 % al 55 %
    const base = ppCurvaLista(ppNumeroDeRegion(m), ppMundoEnRegion(m), l, M.niveles, PP_CFG.curvaRegion);
    o = ((l - 1) % 5 === 0) ? Math.min(0.95, base + 0.1) : base;   // el de después de un difícil, de respiro
    return dif ? Math.max(0.35, o * 0.7) : o;
  } else {
    const base = Math.max(0.3, 0.88 - 0.3 * (l / M.niveles) - 0.08 * mc);   // baja a lo largo del mundo y de un mundo a otro
    o = ((l - 1) % 5 === 0) ? Math.min(0.95, base + 0.15) : base;   // el de después de un difícil, de respiro
  }
  return dif ? Math.max(0.3, o * 0.65) : o;                   // en difícil, bastante menos margen
}
// cuántos toques de sobra sobre el mínimo, como mucho (además de la curva): el «tipo Candy Crush» de Daniel. Una persona que piensa
// ve la solución de un tablero pequeño enseguida; para que cueste, al avanzar sobran cada vez menos toques. Jefes, y niveles difíciles (no en fácil),
// uno menos; en el modo difícil, ninguno desde el mundo 2.
function ppMargen(g, dif) {
  const [m, l] = ppMundoDe(g), M = PP_MUNDOS[m], mc = ppMundoCurva(m);
  let k = Math.round(3 - 0.6 * mc - 1.5 * (l / M.niveles));
  if (ppEsDificil(g, dif) || ppEsJefe(g)) k--;
  if (dif) k = mc === 0 ? Math.min(k, 1) : 0;
  return Math.max(0, k);
}

;
// Fans of Pop · EL SELECTOR DE REGIONES (tarea #152, nodo A8; opción A del boceto aprobado por Pepins, 02-12-2026: pestañas de región
// arriba y, debajo, los 10 mundos de la región elegida; la pestaña 101 dice «Próximamente»). Dominio puro: recibe las regiones, el mundo en
// el que vas y una función con las estrellas de cada mundo; sin DOM, sin SAVE, sin reloj y sin azar. Lo pinta js/comun/pantallas/pantalla-regiones.js.
// · pestanas: las 10 regiones y la 101, cada una abierta (con datos) o cerrada (sin datos) y cuál está a la vista.
// · mundos: los 10 huecos de una región: jugable (ya llegaste), cerrado (aún no) o próximamente (la región no tiene datos).
// · regionInicial: la región que se ve al abrir (la del mundo en el que vas).
// · cartel: lo que dice el cartel de un mundo nuevo («Región 2 · mundo 3 de 10») y, en el primer mundo de una región, su truco.
// · deRegion: de la fila de bolitas de todos los mundos, las 10 de la región del mundo m.
'use strict';
const PP_SELECTOR = Object.freeze((() => {
  const POR = PP_MUNDOS_POR_REGION, PESTANA_PROXIMA = 101;   // js/comun/mundos/regiones/regiones.js
  const entero = n => Number.isInteger(n) && n >= 0;
  const conDatos = r => !!r && Array.isArray(r.mundos) && r.mundos.length > 0;
  // las 10 regiones y la 101. `vista`: el número de región (1-10) o 101 que se está viendo
  function pestanas(regiones, vista) {
    const lista = regiones.slice(0, POR).map(r => Object.freeze({ id: r.n, nombre: r.nombre, estado: conDatos(r) ? 'abierta' : 'cerrada', vista: r.n === vista }));
    lista.push(Object.freeze({ id: PESTANA_PROXIMA, nombre: null, estado: 'proxima', vista: vista === PESTANA_PROXIMA }));
    return Object.freeze(lista);
  }
  // los 10 mundos de la región n. `actual`: índice (0-9...) del mundo en el que vas; `estrellas(m)`: las estrellas ganadas en el mundo m.
  // Una región que no existe da una lista vacía (la 101 no tiene mundos que enseñar).
  function mundos(regiones, n, actual, estrellas) {
    const r = regiones[n - 1];
    if (!r) return Object.freeze([]);
    return Object.freeze(Array.from({ length: POR }, (_, i) => {
      const m = (n - 1) * POR + i, datos = conDatos(r) ? r.mundos[i] : null;
      const estado = !datos ? 'proximamente' : m <= actual ? 'jugable' : 'cerrado';
      return Object.freeze({ n: m + 1, m, nombre: datos ? datos.nombre : null, estado, jefazo: i === POR - 1, aqui: m === actual, estrellas: estado === 'jugable' ? estrellas(m) : 0 });
    }));
  }
  // la región que se ve al abrir: la de tu mundo, y si no tiene datos (nunca debería), la última que sí
  function regionInicial(regiones, actual) {
    const n = (entero(actual) ? Math.floor(actual / POR) : 0) + 1;
    if (conDatos(regiones[n - 1])) return n;
    const abiertas = regiones.filter(conDatos);
    return abiertas.length ? abiertas[abiertas.length - 1].n : 1;
  }
  // el cartel del mundo m: región, su nombre, el número dentro de ella y, si es el primero de una región con truco, su id
  function cartel(regiones, m) {
    if (!entero(m)) return null;
    const r = regiones[Math.floor(m / POR)];
    if (!conDatos(r)) return null;
    const i = m % POR;
    return Object.freeze({ region: r.n, nombre: r.nombre, indice: i + 1, de: POR, truco: i === 0 && r.truco ? r.truco : null });
  }
  const deRegion = (fila, m) => { const r = Math.floor(m / POR); return fila.slice(r * POR, (r + 1) * POR); };
  return { POR, PESTANA_PROXIMA, pestanas, mundos, regionInicial, cartel, deRegion };
})());
if (typeof module !== 'undefined') module.exports = PP_SELECTOR;

;
// Fans of Pop · REGIÓN 1, «Dulce Hogar»: los 10 mundos de siempre, tal cual estaban en js/comun/mundos/niveles.js (Jardín a Espacio). Es la
// única región con datos de momento; se registra con ppRegistraRegion (js/comun/mundos/regiones/regiones.js).
// Cada mundo: nombre (y su artículo, `art`: «la Pastelería», «el Jardín»), fondo, novedad y en qué niveles hay un amigo atrapado ·
// `lado`: tamaño del tablero al empezar y al acabar el mundo · `esp`: qué parte de las burbujas es de cada tipo especial, al
// empezar y al acabar el mundo (doble = con nata, 2 golpes; triple = con cereza, 3 golpes; hielo y concha, ver ppEfecto en niveles.js)
'use strict';
ppRegistraRegion(1, [
  // icono: el dibujo de LO NUEVO en la presentación del mundo (tarea #272, js/comun/mundos/mundo-presenta-juego.js)
  { nombre: 'Jardín', art: 'el', fondo: 'fondo-jardin', niveles: 20, amigos: [], lado: [3, 5], esp: {} },
  { nombre: 'Pastelería', art: 'la', fondo: 'fondo-pasteleria', niveles: 20, amigos: [4, 12], lado: [4, 6], icono: 'b-rosa-doble', esp: { doble: [0.15, 0.4] } },
  { nombre: 'Heladería', art: 'la', fondo: 'fondo-heladeria', niveles: 20, amigos: [7], lado: [5, 6], icono: 'i-copo', esp: { hielo: [0.12, 0.3], doble: [0.1, 0.15] }, nueva: 'hielo' },
  { nombre: 'Playa', art: 'la', fondo: 'fondo-playa', niveles: 20, amigos: [7], lado: [5, 6], icono: 'i-concha', esp: { concha: [0.12, 0.3], hielo: [0.05, 0.12], doble: [0.1, 0.15] }, nueva: 'concha' },
  { nombre: 'Feria', art: 'la', fondo: 'fondo-feria', niveles: 20, amigos: [7], lado: [5, 6], icono: 'i-cereza', esp: { triple: [0.08, 0.2], doble: [0.15, 0.2], hielo: [0.05, 0.1], concha: [0.05, 0.1] }, nueva: 'triple' },
  { nombre: 'Reino de las nubes', art: 'el', fondo: 'fondo-nubes', niveles: 20, amigos: [7], lado: [6, 6], icono: 'i-estrella', esp: { triple: [0.12, 0.2], doble: [0.15, 0.2], hielo: [0.1, 0.15], concha: [0.1, 0.15] } },
  // mundos 7 a 10 (31-10-2026): cada uno con su burbuja nueva de efecto grande (cohete = su fila, burbujeante = un 3x3, pétalo = su
  // columna) y algo de las de antes; el Espacio, todo mezclado y con el CEO espacial de jefe
  { nombre: 'Bosque de hadas', art: 'el', fondo: 'fondo-bosque', niveles: 20, amigos: [7], lado: [5, 6], icono: 'i-cohete', esp: { cohete: [0.06, 0.12], doble: [0.15, 0.25], hielo: [0.08, 0.14] }, nueva: 'cohete' },
  { nombre: 'Fondo del mar', art: 'el', fondo: 'fondo-mar', niveles: 20, amigos: [7], lado: [5, 6], icono: 'i-burbujas', esp: { burbujas: [0.06, 0.12], triple: [0.08, 0.15], concha: [0.1, 0.16] }, nueva: 'burbujas' },
  { nombre: 'Jardín de cerezos', art: 'el', fondo: 'fondo-sakura', niveles: 20, amigos: [7], lado: [6, 6], icono: 'i-petalo', esp: { petalo: [0.06, 0.12], cohete: [0.04, 0.08], doble: [0.15, 0.22], hielo: [0.1, 0.16] }, nueva: 'petalo' },
  { nombre: 'Espacio', art: 'el', fondo: 'fondo-espacio', niveles: 20, amigos: [7], lado: [6, 6], icono: 'i-estrella', esp: { cohete: [0.04, 0.07], burbujas: [0.04, 0.07], petalo: [0.04, 0.07], triple: [0.12, 0.2], hielo: [0.12, 0.18], concha: [0.1, 0.15] } },
]);

;
// Fans of Pop · REGIÓN 2, «Valle Arcoíris» (mundos 11 a 20; tarea #152, nodo B2; diseño en docs/pop/tarea-152/region-2-diseno.md). Su truco es el ASPA
// (PP_TRUCOS.aspa, regiones/trucos.js): cada mundo estrena una pieza o una mezcla y sube el tablero, de 7x7 a 10x10 (con zoom de dedos desde 8x8).
// Abierta para todos desde el 05-12-2026 (Pepins, tarea 624): antes solo se registraba en la alfa y en desarrollo.
// Mismas claves que la región 1 (r01-dulce-hogar.js) y dos más de esta: `lado`, `esp` (parte de cada tipo de burbuja especial, al empezar y al acabar
// el mundo) y `aspas`: los tipos de aspa que lleva el mundo, en la lista [{ tipo, doble }] (tipo: aspa, hielo, grande, larga o camaleon; `doble`: con 2 golpes);
// sin `aspas`, aspas normales. Cuántas salen, en ppAspasCuantas. La camaleona no se mezcla con los cohetes (regiones/camaleon.js).
// Las formas de cada mundo, en PP_FORMAS_MUNDO (js/comun/dibujo/formas.js, índices 10 a 19). El rival de los duelos, el de su puesto en la región (PP_RIVALES).
// `amigos: [7]`: el compañero de rescate de cada mundo está en su nivel 7 (como en la región 1); quién es, en PP_RESCATES (js/comun/partida/tablero.js, puestos 10 a 19).
'use strict';
ppRegistraRegion(2, [
  { nombre: 'Prado de las Mariposas', art: 'el', fondo: 'fondo-prado', niveles: 20, amigos: [7], lado: [7, 7], esp: {} },   // mundo 11: el aspa
  { nombre: 'Colina de los Molinos', art: 'la', fondo: 'fondo-molinos', niveles: 20, amigos: [7], lado: [7, 7], esp: { doble: [0.08, 0.15] }, aspas: [{ tipo: 'aspa', doble: true }] },   // 12: aspa doble
  { nombre: 'Lago de los Nenúfares', art: 'el', fondo: 'fondo-lago', niveles: 20, amigos: [7], lado: [8, 8], esp: { doble: [0.08, 0.15] }, aspas: [{ tipo: 'hielo' }] },   // 13: aspa de hielo
  { nombre: 'Huerto de las Fresas', art: 'el', fondo: 'fondo-huerto', niveles: 20, amigos: [7], lado: [8, 8], esp: { doble: [0.08, 0.15], hielo: [0.03, 0.08] }, aspas: [{ tipo: 'grande' }] },   // 14: aspa grande
  { nombre: 'Campo de Girasoles', art: 'el', fondo: 'fondo-girasoles', niveles: 20, amigos: [7], lado: [8, 8], esp: { doble: [0.08, 0.15], hielo: [0.03, 0.08] }, aspas: [{ tipo: 'larga' }] },   // 15: aspa larga
  { nombre: 'Colmena Dorada', art: 'la', fondo: 'fondo-colmena', niveles: 20, amigos: [7], lado: [9, 9], esp: { doble: [0.06, 0.12] }, aspas: [{ tipo: 'camaleon' }] },   // 16: aspa camaleón
  { nombre: 'Puente de Piedra', art: 'el', fondo: 'fondo-puente', niveles: 20, amigos: [7], lado: [9, 9], esp: { burbujas: [0.04, 0.08], doble: [0.06, 0.12] }, aspas: [{ tipo: 'aspa', doble: true }] },   // 17: burbujeante sobre aspas dobles
  { nombre: 'Mirador de los Globos', art: 'el', fondo: 'fondo-mirador', niveles: 20, amigos: [7], lado: [10, 10], esp: { cohete: [0.04, 0.08], petalo: [0.04, 0.08], doble: [0.06, 0.1] }, aspas: [{ tipo: 'aspa' }, { tipo: 'grande' }] },   // 18: aspas con cohete y pétalo
  { nombre: 'Campo de Lavanda', art: 'el', fondo: 'fondo-lavanda', niveles: 20, amigos: [7], lado: [10, 10], esp: { cohete: [0.03, 0.06], burbujas: [0.03, 0.06], petalo: [0.03, 0.06], doble: [0.06, 0.1], hielo: [0.03, 0.06] }, aspas: [{ tipo: 'aspa' }, { tipo: 'hielo' }, { tipo: 'grande' }, { tipo: 'larga', doble: true }] },   // 19: todo mezclado
  { nombre: 'Cascada Arcoíris', art: 'la', fondo: 'fondo-cascada', niveles: 20, amigos: [7], lado: [10, 10], esp: { cohete: [0.04, 0.07], burbujas: [0.04, 0.07], petalo: [0.04, 0.07], doble: [0.08, 0.12], hielo: [0.04, 0.08] }, aspas: [{ tipo: 'aspa', doble: true }, { tipo: 'hielo' }, { tipo: 'grande' }, { tipo: 'larga' }] },   // 20: la mezcla del jefazo
]);

;
// Fans of Pop · REGIÓN 3, «Mundo Píxel» (mundos 21 a 30; tarea 614). Su truco es el TÚNEL (PP_TRUCOS.tunel, regiones/tunel.js): lo que sale
// por un borde entra por el otro. Reglas, tamaños y formas en docs/pop/region-3/reglas.md (ADR 310 y 314); las formas de cada mundo, en
// js/comun/dibujo/formas-region3.js (PP_FORMAS_MUNDO 20 a 29).
// Abierta a todos desde la tarea 621 (11-12-2026, ADR 365). El compañero de rescate de cada mundo, en su nivel 7 (PP_RESCATES, puestos 20 a 29; tarea 616).
// Mismas claves que la región 2 (r02-valle-arcoiris.js) y una más: `tunel`, qué da la vuelta en ese mundo: { filas: 'algunas' | 'todas' | null,
// columnas: 'todas' | null }. La moneda píxel es el tipo 'moneda' de `esp` (y 'monedaDoble', escondida en una burbuja doble).
// Y `pocas` (tarea 730, Pepins 09-12-2026, idea A): piezas contadas ([al empezar, al acabar el mundo], ppArma en mundos/niveles.js) para que cada compañero
// de rescate sirva desde su mundo: aspas del Tucán (22 a 26), pétalos del Cactus (23 a 27), cohetes del Dinosaurito (24 a 27) y aspas grandes del Juguete (27 a 29).
'use strict';
(() => {
  const FILAS = { filas: 'todas', columnas: null }, COLUMNAS = { filas: null, columnas: 'todas' }, TODO = { filas: 'todas', columnas: 'todas' };
  ppRegistraRegion(3, [
    { nombre: 'Cueva de Cristales', art: 'la', fondo: 'fondo-cueva', niveles: 20, amigos: [7], lado: [11, 11], tunel: { filas: 'algunas', columnas: null }, esp: { doble: [0.04, 0.1] } },   // 21: túnel en algunas filas
    { nombre: 'Selva de los Tucanes', art: 'la', fondo: 'fondo-selva', niveles: 20, amigos: [7], lado: [11, 11], tunel: FILAS, esp: { doble: [0.06, 0.12] }, pocas: { aspa: [1, 3] } },   // 22: todas las filas
    { nombre: 'Oasis del Desierto', art: 'el', fondo: 'fondo-desierto', niveles: 20, amigos: [7], lado: [11, 12], tunel: COLUMNAS, esp: { doble: [0.06, 0.12], hielo: [0.03, 0.06] }, pocas: { aspa: [1, 2], petalo: [1, 3] } },   // 23: columnas
    { nombre: 'Volcán de Gominola', art: 'el', fondo: 'fondo-volcan', niveles: 20, amigos: [7], lado: [12, 12], tunel: TODO, esp: { doble: [0.06, 0.12], triple: [0.02, 0.05] }, pocas: { aspa: [1, 2], petalo: [1, 2], cohete: [1, 3] } },   // 24: sin bordes
    { nombre: 'Montaña de la Aurora', art: 'la', fondo: 'fondo-aurora', niveles: 20, amigos: [7], lado: [12, 12], tunel: FILAS, nueva: 'moneda', esp: { moneda: [0.02, 0.04], doble: [0.06, 0.12] }, pocas: { aspa: [1, 2], petalo: [1, 2], cohete: [1, 2] } },   // 25: moneda píxel
    { nombre: 'Isla del Tesoro', art: 'la', fondo: 'fondo-tesoro', niveles: 20, amigos: [7], lado: [12, 12], tunel: COLUMNAS, nueva: 'monedaDoble', esp: { monedaDoble: [0.02, 0.04], doble: [0.06, 0.12], hielo: [0.02, 0.05] }, pocas: { aspa: [1, 2], petalo: [1, 2], cohete: [1, 2] } },   // 26: monedas escondidas
    { nombre: 'Fábrica de Juguetes', art: 'la', fondo: 'fondo-juguetes', niveles: 20, amigos: [7], lado: [12, 13], tunel: TODO, esp: { moneda: [0.02, 0.03], doble: [0.06, 0.1] }, pocas: { petalo: [1, 2], cohete: [1, 2], aspaGrande: [1, 2] }, aspas: [{ tipo: 'aspa' }] },   // 27: aspas con túnel
    { nombre: 'Biblioteca Mágica', art: 'la', fondo: 'fondo-biblioteca', niveles: 20, amigos: [7], lado: [13, 13], tunel: TODO, esp: { cohete: [0.03, 0.06], petalo: [0.03, 0.06], moneda: [0.02, 0.03], doble: [0.06, 0.1] }, pocas: { aspaGrande: [1, 2] } },   // 28: cohetes y pétalos
    { nombre: 'Salón Recreativo', art: 'el', fondo: 'fondo-arcade', niveles: 20, amigos: [7], lado: [13, 13], tunel: TODO, esp: { cohete: [0.03, 0.05], petalo: [0.03, 0.05], monedaDoble: [0.02, 0.03], doble: [0.06, 0.1], hielo: [0.03, 0.05] }, pocas: { aspaGrande: [1, 2] }, aspas: [{ tipo: 'aspa' }, { tipo: 'hielo' }] },   // 29: todo mezclado
    { nombre: 'Castillo Píxel', art: 'el', fondo: 'fondo-castillo', niveles: 20, amigos: [7], lado: [13, 13], tunel: TODO, esp: { cohete: [0.04, 0.06], petalo: [0.03, 0.05], doble: [0.08, 0.12], hielo: [0.03, 0.06] }, aspas: [{ tipo: 'aspa', doble: true }, { tipo: 'grande' }] },   // 30: el jefazo, el CEO rey
  ]);
})();

;
// Fans of Pop · REGIÓN 4, «Espacio Profundo» (mundos 31 a 40; tarea 745). Sus reglas (regiones/espacio.js): el PLANETA CON ANILLO, tipo 'planeta' de
// `esp`, que al tocarlo revienta su anillo a dos casillas, y los AGUJEROS NEGROS GEMELOS, truco `gemelos` (PP_TRUCOS.gemelos): la cruz que entra por
// uno sale por el otro. Reparto elegido por Pepins (09-12-2026): planetas desde el 31, agujeros desde el 34 y del 38 al 40 todo mezclado. Tableros más llenos (tarea 801, Pepins 10-12-2026, opción B):
// hielo y conchas desde el 31, triples desde el 33, cohetes desde el 34, pétalos del 38 al 40; los ayudan Cometín (hielo), Estrellín (cohetes y pétalos) y Galaxín (cualquier especial). Tableros de
// 13x13 a 15x15; las formas de cada mundo, en js/comun/dibujo/formas-region4.js (PP_FORMAS_MUNDO 30 a 39).
// SOLO EN PRUEBAS (alfa y desarrollo: ppEsPruebas, partida/entorno.js) hasta la tarea 755, que la abre a todos. El compañero de rescate de cada mundo, en su nivel 7 (`amigos: [7]`;
// PP_RESCATES, puestos 30 a 39; tarea 747). Mismas claves que la región 3 (r03-mundo-pixel.js) y una más: `gemelos`, si el mundo lleva la pareja de agujeros.
'use strict';
if (ppEsPruebas()) ppRegistraRegion(4, [
  { nombre: 'Nebulosa de Algodón', art: 'la', fondo: 'fondo-nebulosa', niveles: 20, amigos: [7], lado: [13, 13], nueva: 'planeta', esp: { planeta: [0.03, 0.05], doble: [0.1, 0.16], hielo: [0.03, 0.06], concha: [0.03, 0.05] } },   // 31: el planeta
  { nombre: 'Planeta de los Anillos', art: 'el', fondo: 'fondo-anillos', niveles: 20, amigos: [7], lado: [13, 13], esp: { planeta: [0.04, 0.06], doble: [0.12, 0.18], hielo: [0.04, 0.07], concha: [0.03, 0.05] } },   // 32: más planetas
  { nombre: 'Lluvia de Meteoritos', art: 'la', fondo: 'fondo-meteoritos', niveles: 20, amigos: [7], lado: [13, 14], esp: { planeta: [0.04, 0.06], doble: [0.1, 0.16], triple: [0.04, 0.07], hielo: [0.04, 0.07], concha: [0.03, 0.06] } },   // 33: planetas y triples
  { nombre: 'Estación Orbital', art: 'la', fondo: 'fondo-estacion', niveles: 20, amigos: [7], lado: [14, 14], gemelos: true, esp: { planeta: [0.03, 0.05], doble: [0.12, 0.18], hielo: [0.04, 0.07], concha: [0.03, 0.06], cohete: [0.02, 0.04] } },   // 34: los agujeros gemelos
  { nombre: 'Cometa Helado', art: 'el', fondo: 'fondo-cometa', niveles: 20, amigos: [7], lado: [14, 14], gemelos: true, esp: { planeta: [0.03, 0.05], doble: [0.1, 0.16], hielo: [0.07, 0.11], concha: [0.03, 0.05], cohete: [0.02, 0.04] } },   // 35: agujeros y hielo
  { nombre: 'Asteroides de Gominola', art: 'los', fondo: 'fondo-asteroides', niveles: 20, amigos: [7], lado: [14, 15], gemelos: true, esp: { planeta: [0.03, 0.05], doble: [0.1, 0.15], triple: [0.05, 0.08], hielo: [0.04, 0.07], concha: [0.03, 0.06], cohete: [0.03, 0.05] } },   // 36: agujeros y triples
  { nombre: 'Agujeros Gemelos', art: 'los', fondo: 'fondo-agujero', niveles: 20, amigos: [7], lado: [14, 15], gemelos: true, esp: { doble: [0.13, 0.19], triple: [0.04, 0.07], hielo: [0.05, 0.08], concha: [0.04, 0.07], cohete: [0.03, 0.05] } },   // 37: solo agujeros, que se piensen
  { nombre: 'Galaxia de Piruleta', art: 'la', fondo: 'fondo-galaxia', niveles: 20, amigos: [7], lado: [15, 15], gemelos: true, esp: { planeta: [0.04, 0.06], cohete: [0.04, 0.06], petalo: [0.03, 0.05], doble: [0.1, 0.15], triple: [0.03, 0.05], hielo: [0.04, 0.07], concha: [0.03, 0.05] } },   // 38: todo mezclado
  { nombre: 'Jardín de Estrellas', art: 'el', fondo: 'fondo-jardin-estrellas', niveles: 20, amigos: [7], lado: [15, 15], gemelos: true, esp: { planeta: [0.04, 0.06], cohete: [0.04, 0.06], petalo: [0.03, 0.05], doble: [0.1, 0.15], triple: [0.03, 0.05], hielo: [0.05, 0.08], concha: [0.04, 0.06] } },   // 39: todo mezclado
  { nombre: 'Portal de las Constelaciones', art: 'el', fondo: 'fondo-portal', niveles: 20, amigos: [7], lado: [15, 15], gemelos: true, esp: { planeta: [0.05, 0.07], cohete: [0.05, 0.07], petalo: [0.04, 0.06], doble: [0.12, 0.17], triple: [0.04, 0.06], hielo: [0.05, 0.08], concha: [0.04, 0.06] } },   // 40: el jefazo
]);

;
// Fans of Pop · REGIÓN 5, «Pueblo de las Estaciones» (mundos 41 a 50; tarea 949). Su regla (regiones/gigante.js, ADR 451): la BURBUJA GIGANTE de 2x2 y 2 toques,
// truco `gigante`: una por nivel en los mundos 41 a 43 y dos desde el 44. Los tres primeros llevan poco más (dobles, hielo); del 44 al 47, conchas y triples;
// del 48 al 50, todo mezclado. Sin cohetes ni aspas camaleón: con la gigante el orden de los toques contaría (ADR 451). Tableros de 14x14 y 15x15; las formas
// de cada mundo, en js/comun/dibujo/formas-region5.js (PP_FORMAS_MUNDO 40 a 49). El mundo 41 usa el fondo «nevada»: «fondo-nieve» ya es del Mundo de Nieve del evento.
// Los mundos 41, 44 y 45 no llevan gigante: traen su mecánica (bola de nieve, carrusel y tetera; mundos/mecanicas/mecanicas.js, tarea 1012).
// SOLO EN PRUEBAS (alfa y desarrollo: ppEsPruebas, partida/entorno.js) hasta que se abra a todos (tarea 952). Mismas claves que la región 4 (r04-espacio-profundo.js).
'use strict';
if (ppEsPruebas()) ppRegistraRegion(5, [
  { nombre: 'Valle Nevado', art: 'el', fondo: 'fondo-nevada', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.08, 0.14], hielo: [0.02, 0.05] } },   // 41: la gigante
  { nombre: 'Fábrica de Chocolate', art: 'la', fondo: 'fondo-chocolate', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.1, 0.16], hielo: [0.03, 0.06], concha: [0.01, 0.03] } },   // 42
  { nombre: 'Torre de los Relojes', art: 'la', fondo: 'fondo-relojes', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.11, 0.17], hielo: [0.04, 0.07], concha: [0.02, 0.04] } },   // 43
  { nombre: 'Plaza del Carrusel', art: 'la', fondo: 'fondo-carrusel', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.1, 0.16], triple: [0.03, 0.05], hielo: [0.03, 0.06], concha: [0.03, 0.06] } },   // 44: dos gigantes, conchas y triples
  { nombre: 'Jardín del Té', art: 'el', fondo: 'fondo-te', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.11, 0.17], triple: [0.04, 0.06], hielo: [0.04, 0.07], concha: [0.03, 0.06] } },   // 45
  { nombre: 'Granja Amapola', art: 'la', fondo: 'fondo-granja', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.11, 0.17], triple: [0.04, 0.07], hielo: [0.04, 0.07], concha: [0.04, 0.07] } },   // 46
  { nombre: 'Bosque de Otoño', art: 'el', fondo: 'fondo-otono', niveles: 20, amigos: [7], lado: [15, 15], esp: { doble: [0.12, 0.18], triple: [0.04, 0.07], hielo: [0.05, 0.08], concha: [0.04, 0.07] } },   // 47
  { nombre: 'Colinas de la Luna', art: 'las', fondo: 'fondo-luna', niveles: 20, amigos: [7], lado: [15, 15], esp: { petalo: [0.03, 0.05], burbujas: [0.02, 0.04], doble: [0.1, 0.16], triple: [0.04, 0.06], hielo: [0.04, 0.07], concha: [0.03, 0.06] } },   // 48: todo mezclado
  { nombre: 'Playa de las Cometas', art: 'la', fondo: 'fondo-cometas', niveles: 20, amigos: [7], lado: [15, 15], esp: { petalo: [0.04, 0.06], burbujas: [0.03, 0.05], doble: [0.1, 0.16], triple: [0.04, 0.06], hielo: [0.05, 0.08], concha: [0.03, 0.06] } },   // 49
  { nombre: 'Gran Árbol de las Estaciones', art: 'el', fondo: 'fondo-arbol', niveles: 20, amigos: [7], lado: [15, 15], esp: { petalo: [0.04, 0.06], burbujas: [0.03, 0.05], doble: [0.12, 0.17], triple: [0.04, 0.07], hielo: [0.05, 0.08], concha: [0.04, 0.06] } },   // 50: el jefazo
]);

;
// Fans of Pop · REGIÓN 6, «Mundo Fans Of» (mundos 51 a 60; tarea 744). Cada mundo trae su mecánica (PP_MEC, mundos/mecanicas/mecanicas.js; la pone el
// truco `fans`, regiones/trucos.js): el 51, el CAMUFLAJE (burbujas escondidas); el 52, los EXPEDIENTES EN ORDEN (numeradas 1, 2 y 3); el 53, la GRÚA IMÁN
// (arrastrar para cambiar dos vecinas); el 54, la MURALLA Y LAS ANTORCHAS; el 55,
// el CHARCO DE ACEITE; el 56, SUBES DE NIVEL (un poder a elegir cada 25 burbujas); el 57, las ISLAS ESPEJO; el 58, la SERPIENTE; el 59, TU TORRE; el 60, las CARTAS
// boca abajo. Mezclan
// las especiales de siempre, cada vez más. Tableros de 16x16 (Pepins), con las formas de js/comun/dibujo/formas-region6.js.
// SOLO EN PRUEBAS (alfa y desarrollo: ppEsPruebas, partida/entorno.js). Mismas claves que la región 5 (r05-pueblo-estaciones.js).
'use strict';
if (ppEsPruebas()) ppRegistraRegion(6, [
  { nombre: 'Estación de los Colados', art: 'la', fondo: 'fondo-colados', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.05, 0.14], hielo: [0.01, 0.05], concha: [0, 0.04], triple: [0, 0.03] } },   // 51: camuflaje
  { nombre: 'Archivo del Papeleo', art: 'el', fondo: 'fondo-archivo', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 52: expedientes
  { nombre: 'Chatarrería Espacial', art: 'la', fondo: 'fondo-chatarra', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 53: grúa imán
  { nombre: 'Altar de las Runas', art: 'el', fondo: 'fondo-altar', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 54: muralla y antorchas
  { nombre: 'Circuito de los Karts', art: 'el', fondo: 'fondo-circuito', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 55: charco de aceite
  { nombre: 'Pradera de la Horda', art: 'la', fondo: 'fondo-horda', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 56: subes de nivel
  { nombre: 'Cielo de las Islas', art: 'el', fondo: 'fondo-cielo', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 57: islas espejo
  { nombre: 'Tablero de la Serpiente', art: 'el', fondo: 'fondo-serpiente', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 58: la serpiente
  { nombre: 'Laberinto de las Torres', art: 'el', fondo: 'fondo-laberinto', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 59: tu torre
  { nombre: 'Torre del Jefazo', art: 'la', fondo: 'fondo-jefazo', niveles: 20, amigos: [7], lado: [16, 16], esp: { doble: [0.08, 0.16], hielo: [0.02, 0.06], concha: [0.01, 0.05], triple: [0.01, 0.06] } },   // 60: cartas boca abajo
]);

;
// Fans of Pop · LOS 10 JEFES DE LA REGIÓN 2 «Valle Arcoíris» (tarea 152, nodo A10): villanos de Microblizz y Phony disfrazados de su mundo (elegido por
// Pepins el 03-12-2026; dibujos de Yoshi preparados con herramientas/comfyui/pop/preparar_jefes_region2.py). El del mundo 20 es el jefazo: el CEO de
// rey del arcoíris. `mania`: la manía con la que pelea en su duelo (calendario de la página que eligió Pepins el 19-11-2026; el jefe del
// mundo 11, ninguna); el jefazo, `manias`, una por asalto (js/comun/nim/duelo-manias-nivel.js). Para todos desde el 05-12-2026, como la región (tarea 624).
'use strict';
PP_JEFES.registra([
  { id: 'starbotmariposa', mundo: 'prado', nombre: 'StarBot', color: '#7cc4f4', color2: '#3a86c8', frase: 'Mis alas cuestan 4,99.', titulo: 'Mariposa de pago' },
  { id: 'soportebotmolinero', mundo: 'molinos', mania: 'tope3', nombre: 'SoporteBot', color: '#9fd0f0', color2: '#4a8ab8', frase: 'Tu queja da vueltas y vueltas.', titulo: 'Molinero de soporte' },
  { id: 'descargarana', mundo: 'lago', mania: 'minimo2', nombre: 'Descarga99', color: '#9ad27a', color2: '#4f8f3a', frase: 'Croac... descargando al 99 %.', titulo: 'Rana del 99 %' },
  { id: 'cajabotinfresas', mundo: 'huerto', mania: 'candado', nombre: 'CajaBotín', color: '#f2767a', color2: '#b8434a', frase: '¿Qué fresa te tocará?', titulo: 'Cesta sorpresa' },
  { id: 'payplusgirasol', mundo: 'girasoles', mania: 'dorada', nombre: 'PayPlus', color: '#ffe066', color2: '#e0a800', frase: 'El sol es solo para suscriptores.', titulo: 'Girasol Plus' },
  { id: 'cobradlcabeja', mundo: 'colmena', mania: 'dosfilas', nombre: 'CobraDLC', color: '#ffd23a', color2: '#3a2a10', frase: 'La miel va en un DLC.', titulo: 'Abeja cobradora' },
  { id: 'servidortroll', mundo: 'puente', mania: 'duras', nombre: 'Servidor Caído', color: '#a9c79a', color2: '#5a7a4a', frase: 'Para cruzar, espera en la cola.', titulo: 'Troll del puente' },
  { id: 'parchepiloto', mundo: 'mirador', mania: 'rebrote', nombre: 'Parche Día 1', color: '#b8c8d8', color2: '#8a5a3a', frase: 'El globo ya vendrá en un parche.', titulo: 'Piloto sin terminar' },
  { id: 'licenciaespantapajaros', mundo: 'lavanda', mania: 'alreves', nombre: 'LicenciaBot', color: '#f4f4f8', color2: '#c8a060', frase: 'Este campo tiene licencia.', titulo: 'Espantapájaros legal' },
  { id: 'ceoarcoiris', mundo: 'cascada', manias: ['tope3', 'dosfilas'], nombre: 'El CEO arcoíris', color: '#c8a8f0', color2: '#4a4a66', frase: 'Hasta el arcoíris es mío.', titulo: 'Rey del arcoíris' },
]);

;
// Fans of Pop · LOS 10 JEFES DE LA REGIÓN 3 «Mundo Píxel» (tarea 617): un villano de Microblizz o Phony disfrazado de su mundo, como en las regiones 1 y 2
// (r01-jefes.js y r02-jefes.js). Dibujos de la versión A que eligió Pepins (herramientas/comfyui/pop/preparar_jefes_region3.py). Manías: una distinta por mundo,
// de menos a más difícil (Pepins, 08-12-2026, tarjeta); el del mundo 21, sin manía; el jefazo del 30 (el CEO rey píxel), una por asalto (js/comun/nim/duelo-manias-nivel.js).
'use strict';
PP_JEFES.registra([
  { id: 'remasterbotminero', mundo: 'cueva', nombre: 'RemasterBot', color: '#f2c94c', color2: '#8a6a30', frase: 'Todo lo mío es remasterizado.', titulo: 'Minero remasterizado' },
  { id: 'trollbotmono', mundo: 'selva', mania: 'candado', nombre: 'TrollBot', color: '#8b5a3c', color2: '#4f8f3a', frase: 'Plátano o nada.', titulo: 'Mono troll' },
  { id: 'survivalbotexplorador', mundo: 'desierto', mania: 'minimo2', nombre: 'SurvivalBot', color: '#c9b087', color2: '#6a5a3a', frase: 'Aquí solo sobrevive el mejor.', titulo: 'Explorador del desierto' },
  { id: 'fallenvolcan', mundo: 'volcan', mania: 'duras', nombre: 'Fallen', color: '#f28a2e', color2: '#a04a1a', frase: 'Esto arde de verdad.', titulo: 'Explorador del volcán' },
  { id: 'haternieve', mundo: 'aurora', mania: 'rebrote', nombre: 'Hater', color: '#f4f6fa', color2: '#c8323c', frase: 'Qué frío es tu juego.', titulo: 'Muñeco de nieve gruñón' },
  { id: 'clickbaitpirata', mundo: 'tesoro', mania: 'dorada', nombre: 'Clickbait', color: '#f6e6c8', color2: '#3a2a20', frase: 'Este tesoro te va a sorprender.', titulo: 'Capitán pirata' },
  { id: 'banhammersoldado', mundo: 'juguetes', mania: 'tope3', nombre: 'BanHammer', color: '#d9403a', color2: '#2a4a9a', frase: 'Estás baneado de la fábrica.', titulo: 'Soldadito de juguete' },
  { id: 'spoilermago', mundo: 'biblioteca', mania: 'alreves', nombre: 'Spoiler', color: '#8fd1a0', color2: '#5a3a8a', frase: 'Y al final gana... el último pop.', titulo: 'Mago bibliotecario' },
  { id: 'ragequittercampeon', mundo: 'arcade', mania: 'dosfilas', nombre: 'RageQuitter', color: '#f2b3a8', color2: '#c8a030', frase: '¡Me voy! ...pero primero tú.', titulo: 'Campeón del recreativo' },
  { id: 'ceopixel', mundo: 'castillo', manias: ['duras', 'alreves'], nombre: 'El CEO rey píxel', color: '#c8323c', color2: '#f2c94c', frase: 'Este castillo es mi remaster.', titulo: 'Rey del Castillo Píxel' },
]);

;
// Fans of Pop · LOS 10 JEFES DE LA REGIÓN 4 «Espacio Profundo» (tarea 748, nodo N4): un villano de Microblizz o Phony disfrazado de su mundo, como en las
// regiones 1, 2 y 3 (r01-jefes.js, r02-jefes.js y r03-jefes.js). La región solo existe en pruebas (ppEsPruebas), pero el registro de jefes va siempre.
// Dibujos: herramientas/comfyui/pop/preparar_jefes_region4.py. Reparto de manías: 31 ninguna; 32 y 33 'planeta'; 34 y 37 'gemelas'; 35 'candado'; 36 'duras'; 38 'rebrote';
// 39 'dorada'; 40, el jefazo, 'planetagemelas' (un solo asalto). 'planeta' y 'gemelas' son manías del Espacio (js/comun/nim/duelo-manias.js y duelo-manias-expande.js; tarea 748).
'use strict';
PP_JEFES.registra([
  { id: 'lagastronauta', mundo: 'nebulosa', nombre: 'Lag', color: '#f4a8c0', color2: '#f2c94c', frase: 'Todo va a cámara lenta.', titulo: 'Astronauta de algodón' },
  { id: 'paytowinrey', mundo: 'anillos', mania: 'planeta', nombre: 'Pay2Win', color: '#a8adb8', color2: '#e0b040', frase: 'Cada anillo, una suscripción.', titulo: 'Rey de los anillos' },
  { id: 'campercazador', mundo: 'meteoritos', mania: 'planeta', nombre: 'Camper', color: '#9a7ad8', color2: '#5a4a6a', frase: 'Yo ya estaba aquí agazapado.', titulo: 'Cazameteoritos' },
  { id: 'nerfcapitan', mundo: 'estacion', mania: 'gemelas', nombre: 'Nerf', color: '#f0d0e0', color2: '#2a2a4a', frase: 'Tus armas, un poquito peores.', titulo: 'Capitán de la estación' },
  { id: 'grindercometa', mundo: 'cometa', mania: 'candado', nombre: 'Grinder', color: '#f2a03a', color2: '#e8f0fa', frase: 'Repite y repite, hay premio.', titulo: 'Mensajero del cometa' },
  { id: 'farmeominero', mundo: 'asteroides', mania: 'duras', nombre: 'Farmeo', color: '#f2b83a', color2: '#b8bcc8', frase: 'Pica y pica, mil veces.', titulo: 'Minero de asteroides' },
  { id: 'glitchmago', mundo: 'agujero', mania: 'gemelas', nombre: 'Glitch', color: '#9a80d0', color2: '#4aa8a0', frase: 'Ahora me ves, ahora no.', titulo: 'Mago del agujero' },
  { id: 'gachailusionista', mundo: 'galaxia', mania: 'rebrote', nombre: 'Gacha', color: '#a8e0c0', color2: '#e8b838', frase: 'Tira otra vez, seguro que toca.', titulo: 'Ilusionista de la galaxia' },
  { id: 'abandonwarejardinero', mundo: 'jardin-estrellas', mania: 'dorada', nombre: 'Abandonware', color: '#58a8e0', color2: '#c8a060', frase: 'Mi jardín no tiene parche.', titulo: 'Jardinero de estrellas' },
  { id: 'ceoconstelaciones', mundo: 'portal', manias: ['planetagemelas'], nombre: 'El CEO de las constelaciones', color: '#2a3a7a', color2: '#e0b040', frase: 'Hasta las estrellas son mi marca.', titulo: 'Rey del Portal' },
]);

;
// Fans of Pop · LOS 10 JEFES DE LA REGIÓN 5 «Pueblo de las Estaciones» (tarea 951): un villano de Microblizz o Phony disfrazado de su mundo, como en las
// regiones 1 a 4. La región solo existe en pruebas (ppEsPruebas), pero el registro de jefes va siempre. Dibujos: herramientas/comfyui/pop/preparar_region5.py.
'use strict';
PP_JEFES.registra([
  { id: 'servidorcongelado', mundo: 'nevada', nombre: 'Servidor Helado', color: '#cfe4f4', color2: '#d8303a', frase: 'Me he quedado congelado.', titulo: 'Guardián de la nieve' },
  { id: 'chefmicropago', mundo: 'chocolate', mania: 'candado', nombre: 'Micropago', color: '#5a3420', color2: '#f4f4f8', frase: 'Cada onza, un euro.', titulo: 'Chef del chocolate' },
  { id: 'doncooldown', mundo: 'relojes', mania: 'duras', nombre: 'Cooldown', color: '#9a7ad8', color2: '#e0b040', frase: 'Espera 24 horas para seguir.', titulo: 'Relojero' },
  { id: 'magoloot', mundo: 'carrusel', mania: 'rebrote', nombre: 'Loot Box', color: '#a8e0c0', color2: '#e8505a', frase: 'Da vueltas y no toca nada.', titulo: 'Mago del carrusel' },
  { id: 'afktetera', mundo: 'te', mania: 'candado', nombre: 'AFK', color: '#f2a03a', color2: '#7a8a4a', frase: 'Vuelvo en un ratito...', titulo: 'Dormilón del té' },
  { id: 'granjerobot', mundo: 'granja', mania: 'duras', nombre: 'Bot', color: '#f2b860', color2: '#8a5a3a', frase: 'Cosecho las veinticuatro horas.', titulo: 'Granjero automático' },
  { id: 'tenderadlc', mundo: 'otono', mania: 'dorada', nombre: 'DLC', color: '#f4a8c0', color2: '#d8606a', frase: 'La calabaza va aparte.', titulo: 'Tendera del mercado' },
  { id: 'maquinistaspoiler', mundo: 'luna', mania: 'rebrote', nombre: 'Spoiler', color: '#a890e0', color2: '#2a3a6a', frase: 'Te cuento cómo acaba.', titulo: 'Maquinista nocturno' },
  { id: 'aviadorrage', mundo: 'cometas', mania: 'dorada', nombre: 'Rage Quit', color: '#8ae0c0', color2: '#e8603a', frase: 'Si pierdo, me voy volando.', titulo: 'Piloto de cometas' },
  { id: 'guardianlegacy', mundo: 'arbol', mania: 'candado', nombre: 'El CEO del árbol', color: '#4a4a52', color2: '#5f9f3f', frase: 'Hasta el otoño es de pago.', titulo: 'Rey del Gran Árbol' },
]);

;
// Fans of Pop · LOS JEFES DE LA REGIÓN 6 «Mundo Fans Of» (tarea 744): uno por mundo, como en las regiones anteriores. La región solo existe en
// pruebas (ppEsPruebas), pero el registro de jefes va siempre. Dibujos: herramientas/comfyui/pop/preparar_region6.py (sl-jefe-<mundo>).
'use strict';
PP_JEFES.registra([
  { id: 'jefe-colados', mundo: 'colados', mania: 'rebrote', nombre: 'Polizón', color: '#a8d4f0', color2: '#4a6a9a', frase: 'Yo no he pagado entrada.', titulo: 'Revisor de la estación' },
  { id: 'jefe-archivo', mundo: 'archivo', mania: 'candado', nombre: 'Formulario', color: '#d8d0f0', color2: '#e8708a', frase: 'Falta una firma.', titulo: 'Jefe del archivo' },
  { id: 'jefe-chatarra', mundo: 'chatarra', mania: 'duras', nombre: 'Tuercas', color: '#a8d8f0', color2: '#e07a00', frase: 'Eso aún servía.', titulo: 'Capataz de la chatarra' },
  { id: 'jefe-altar', mundo: 'altar', mania: 'dosfilas', nombre: 'Almenas', color: '#a8c8f0', color2: '#3a4a7a', frase: 'Aquí no entra nadie.', titulo: 'Guardián del altar' },
  { id: 'jefe-circuito', mundo: 'circuito', mania: 'rebrote', nombre: 'Bólido', color: '#ffb0a0', color2: '#d8405a', frase: 'A mí no me adelanta nadie.', titulo: 'Rey de la pista' },
  { id: 'jefe-horda', mundo: 'horda', mania: 'duras', nombre: 'Don Plantilla', color: '#c8e4f0', color2: '#d8405a', frase: 'Hay cola para tu puesto.', titulo: 'Jefe de la horda' },
  { id: 'jefe-cielo', mundo: 'cielo', mania: 'dosfilas', nombre: 'Hélice', color: '#c8d4e0', color2: '#8a5a3a', frase: 'Aquí vuelo yo dos veces.', titulo: 'Piloto de las islas' },
  { id: 'jefe-serpiente', mundo: 'serpiente', mania: 'rebrote', nombre: 'Flautín', color: '#ffc078', color2: '#2aa890', frase: 'Ella baila cuando yo toco.', titulo: 'Encantador de serpientes' },
  { id: 'jefe-laberinto', mundo: 'laberinto', mania: 'dorada', nombre: 'Atajo', color: '#f0d0e0', color2: '#4a4a52', frase: 'Por aquí ya no sales.', titulo: 'Guardián del laberinto' },
  // el jefe grande del final de la región: dos asaltos
  { id: 'jefe-jefazo', mundo: 'jefazo', manias: ['duras', 'dosfilas'], nombre: 'El CEO coronado', color: '#6a6a72', color2: '#d8405a', frase: 'La última planta es mía.', titulo: 'Jefazo de la Torre' },
]);

;
// Fans of Pop · LOS 9 JEFES DE LA REGIÓN 1 «Dulce Hogar» (tarea 561): en vez del CEO de siempre, cada mundo del 1 al 9 tiene su villano de
// Microblizz o Phony disfrazado de su mundo, como la región 2 (r02-jefes.js). Lista y versiones elegidas por Pepins el 05-12-2026
// (/mnt/project-files/tarea-561/elegidas.json); dibujos de Yoshi preparados con herramientas/comfyui/pop/preparar_jefes_region1.py.
// El Espacio (mundo 10) sigue con el CEO espacial (el jefazo de la región, js/comun/mundos/regiones/regiones.js). `mania`: del mundo 4 al 9,
// una manía suave cada uno (Pepins, 05-12-2026: los 3 primeros sin manía, para quien empieza; sin «rebrote» ni «al revés»), como en
// js/comun/nim/duelo-manias-nivel.js. `lola`: la frase con la que Lola presenta al guardián del piso en la Torre del CEO, detrás de su
// capítulo (js/comun/mundos/historia-juego.js; Pepins, 05-12-2026). Para todos desde el 05-12-2026 (Pepins, tarea 624).
'use strict';
PP_JEFES.registra([
  { id: 'descargacaracol', mundo: 'jardin', nombre: 'Descarga99', color: '#b8d98a', color2: '#6f9a4a', frase: 'Cargando... al 99 % desde ayer.', titulo: 'Caracol del 99 %', lola: 'Este piso lo guarda Descarga99. Lleva cargando desde ayer.' },
  { id: 'cajabotintarta', mundo: 'pasteleria', nombre: 'CajaBotín', color: '#f7a8c4', color2: '#c25a7e', frase: 'Abre la tarta por 2,99.', titulo: 'Tarta sorpresa', lola: 'Ojo con CajaBotín: es una tarta, pero sorpresa de pago.' },
  { id: 'payplusheladero', mundo: 'heladeria', nombre: 'PayPlus', color: '#ffe066', color2: '#e0a800', frase: 'Cada bola, 0,99.', titulo: 'Heladero Plus', lola: 'PayPlus vende helados. Cada bola, 0,99.' },
  { id: 'servidorsocorrista', mundo: 'playa', mania: 'tope3', nombre: 'Servidor Caído', color: '#f4f4f8', color2: '#d04040', frase: 'Playa en mantenimiento.', titulo: 'Socorrista caído', lola: 'El socorrista es Servidor Caído. Nunca está cuando lo necesitas.' },
  { id: 'cobradlctaquillero', mundo: 'feria', mania: 'dorada', nombre: 'CobraDLC', color: '#c8d0d8', color2: '#d04040', frase: 'Cada vuelta, un DLC.', titulo: 'Taquillero DLC', lola: 'CobraDLC vende los tickets. Hasta la noria es un DLC.' },
  { id: 'starbotangelito', mundo: 'nubes', mania: 'minimo2', nombre: 'StarBot', color: '#7cc4f4', color2: '#3a86c8', frase: 'Este cielo tiene cuotas.', titulo: 'Angelito de pago', lola: 'StarBot se ha disfrazado de angelito. De angelito nada.' },
  { id: 'parchehada', mundo: 'bosque', mania: 'candado', nombre: 'Parche Día 1', color: '#b8c8d8', color2: '#8a5a3a', frase: 'Mi magia sale en la versión 2.0.', titulo: 'Hada beta', lola: 'Parche Día 1 es un hada a medio hacer. Su magia llega en un parche.' },
  { id: 'licenciapulpo', mundo: 'mar', mania: 'dosfilas', nombre: 'LicenciaBot', color: '#f7a8c4', color2: '#c25a7e', frase: 'Ocho brazos, ocho licencias.', titulo: 'Pulpo legal', lola: 'LicenciaBot tiene ocho brazos y ocho contratos.' },
  { id: 'soportesamurai', mundo: 'sakura', mania: 'duras', nombre: 'SoporteBot', color: '#9fd0f0', color2: '#4a8ab8', frase: 'Tu flor está en la cola.', titulo: 'Samurái de soporte', lola: 'SoporteBot guarda la puerta. Coge número y espera.' },
]);

;
// Fans of Pop · LAS ELECCIONES PRECALCULADAS de la región 2 (tarea 152, rendimiento). ppNivel (js/comun/mundos/niveles.js) elige entre varios intentos
// de ppConstruye y, para no repetir tablero en el mundo, genera antes TODOS los niveles anteriores del mundo (ppHuellasAntes): en el nivel 16 de un 10x10
// en frío son varios segundos. Aquí se guarda qué eligió ya para cada nivel de pop-it de los mundos 11 a 20, en fácil y en difícil, solo con equipo
// (claves 1 y 3; tarea 699, ADR 368); con la tabla, ppNivel construye solo ese candidato. Sin entrada, ppNivel se comporta como siempre.
// La tabla es r02-elecciones.js, que escribe `node herramientas/pruebas/pop/elecciones.mjs`: si cambias el generador, regenérala (el test la compara).
// Una elección es un carácter: una cifra k = ppConstruye con el intento k; una letra (a = 0…) = ppConstruye con la forma k de ppFormasNuevo; «-» = duelo.
// Las regiones 3 (tarea 614) y 4 (tarea 745) tienen además MEDIDAS (r03-medidas.js y r04-medidas.js, PP_ELECCIONES.r3 y r4, que escriben herramientas/pruebas/pop/medidas-r3.mjs y medidas-r4.mjs
// con lo común en medidas-region.mjs): por cada nivel de pop-it, en fácil y en difícil, la elección y lo que costó medir (el mínimo de toques, el límite y el % que lo pasa);
// ppMedida las lee (la tabla de la región del mundo) y ppNivelMedido (regiones/limite.js) arma solo ese tablero.
// La región 1 también las tiene (r01-medidas.js, PP_ELECCIONES.r1, medidas-r1.mjs): es la de entrada y sin tabla su 5, 10 y 15 fácil generan el mundo entero.
// En ella el % va con todos sus decimales, para que `pasa` salga idéntico al del generador.
// Lógica pura: sin azar, reloj ni guardado.
'use strict';
const PP_ELECCIONES = { r1: {}, r2: {}, r3: {}, r4: {}, r5: {}, r6: {} };   // r2 (mundos 11 a 20): clave dif*2 + conEquipo → una cadena de 20 caracteres por mundo; r3 (21 a 30) y r4 (31 a 40): clave dif → las medidas de cada nivel separadas por espacios
// el tamaño del tablero del nivel l (1…) de un mundo M (los datos de PP_MUNDOS): crece de lado[0] a lado[1]; en difícil, el grande casi desde el principio
function ppLadoDe(M, l, dif) {
  const [l0, l1] = M.lado;
  return dif ? (l <= 6 ? Math.max(4, l1 - 1) : l1) : Math.min(l1, l0 + Math.floor((l - 1) * (l1 - l0 + 1) / (M.niveles * 0.75)));
}
// las formas que ppNivelNuevo prueba una a una cuando todos los intentos salen repetidos: las del mundo, las de siempre y las de reserva
const ppFormasNuevo = (m, lado) => [...(ppFormasMundo(m, lado) || []), ...PP_FORMAS[lado], ...(PP_FORMAS_EXTRA[lado] || [])];
// la elección guardada del nivel g (modo `dif` 0 o 1, con o sin equipo) como { k, forma }, o null si no hay (solo la 2 las tiene; duelos o tabla sin generar)
function ppEleccion(g, dif, conEquipo) {
  const [m, l] = ppMundoDe(g), t = PP_ELECCIONES.r2[(dif ? 2 : 0) + (conEquipo ? 1 : 0)], s = t && t[m - PP_MUNDOS_POR_REGION], c = s && s[l - 1];
  if (!c || c === '-') return null;
  return c < 'a' ? { k: Number(c), forma: false } : { k: c.charCodeAt(0) - 97, forma: true };
}
// el nivel que dice la elección, sin mirar los anteriores
function ppNivelElegido(g, dif, conEquipo, { k, forma }) {
  if (!forma) return ppConstruye(g, k, dif, null, conEquipo);
  const [m, l] = ppMundoDe(g);
  return ppConstruye(g, k, dif, ppFormasNuevo(m, ppLadoDe(PP_MUNDOS[m], l, dif))[k], conEquipo);
}
// la medida guardada del nivel g de las regiones 1 y 3 en adelante (modo `dif` 0 o 1; siempre con equipo) como { k, forma, minimo, limite, pasa }, o null (otra región, duelo o tabla sin generar).
// Cada nivel de la tabla es «<elección><mínimo>/<límite>/<% que lo pasa>» y van separados por un espacio: ver r03-medidas.js
function ppMedida(g, dif) {
  const [m, l] = ppMundoDe(g), r = Math.floor(m / PP_MUNDOS_POR_REGION);
  if (r === 1) return null;   // la región 2 no tiene medidas: tiene elecciones (ppEleccion)
  const t = (PP_ELECCIONES['r' + (r + 1)] || {})[dif ? 1 : 0], s = t && t[m - r * PP_MUNDOS_POR_REGION], c = s && s.split(' ')[l - 1];
  if (!c || c === '-') return null;
  const [minimo, limite, pasa] = c.slice(1).split('/').map(Number);
  return { k: c < 'a' ? Number(c[0]) : c.charCodeAt(0) - 97, forma: c >= 'a', minimo, limite, pasa: pasa / 100 };
}

;
// Fans of Pop · TABLA DE MEDIDAS de la región 1 (la escribe herramientas/pruebas/pop/medidas-r1.mjs: NO se edita a mano; ver js/comun/mundos/regiones/elecciones.js, ppMedida).
// Clave 0 fácil y 1 difícil; una cadena por mundo (1 a 10) con sus 20 niveles separados por un espacio: «<elección><mínimo>/<límite>/<% que lo pasa>» (elección: cifra = intento
// de ppConstruye, letra = forma de ppFormasNuevo) o «-» si es un duelo. El mundo 1 se mide sin equipo y el % va sin redondear. ppNivelMedido (regiones/limite.js) arma solo ese tablero.
'use strict';
PP_ELECCIONES.r1 = {
  0: [
    '03/6/100 04/7/100 04/7/99.5 02/3/97.5 53/3/98.5 44/6/95.5 24/5/85.5 43/4/86.5 04/6/92.5 f4/5/82 35/6/92 15/6/71 56/7/67.5 35/6/58 m5/6/82 b7/9/100 57/7/43 i7/8/51 l5/6/51 -',
    '04/6/100 04/6/100 35/5/86 26/5/80 15/5/83 28/8/94 17/8/87 58/8/80 35/4/84 59/8/90 410/9/94 010/9/80 511/10/83 310/8/79 315/12/87 311/11/95 114/13/85 512/12/85 410/10/80 -',
    '05/7/100 05/7/100 49/6/80 47/4/88 16/7/83 05/6/100 55/5/77 210/8/84 28/6/82 012/7/80 411/8/88 511/6/81 312/9/81 510/7/80 110/8/66 116/11/93 013/7/80 213/11/88 511/8/90 -',
    '06/8/100 08/10/100 09/6/81 08/5/65 38/6/83 19/7/86 17/5/76 17/6/78 111/7/79 412/10/82 211/8/88 313/8/88 09/5/74 19/7/75 212/8/83 213/7/84 410/8/79 410/9/72 012/10/75 -',
    '07/10/100 09/11/100 310/8/96 39/6/72 411/8/66 412/10/84 18/6/82 29/6/84 115/9/71 310/7/71 217/9/84 016/12/75 020/13/72 518/13/71 220/14/77 020/12/80 013/10/54 119/14/75 315/11/75 -',
    '012/14/100 014/16/100 013/11/78 012/9/74 010/8/79 115/12/81 115/10/71 012/9/84 38/6/66 416/13/74 014/11/74 418/13/86 39/8/84 415/12/79 415/11/77 215/11/84 39/8/68 515/11/69 219/15/73 -',
    '06/9/100 08/10/100 57/5/64 510/7/63 09/7/73 59/8/87 09/8/84 313/9/85 213/9/71 012/11/69 010/6/80 011/11/72 19/6/62 516/11/68 310/7/67 114/10/76 510/8/65 111/8/71 014/10/69 -',
    '05/7/100 07/9/100 47/6/71 06/5/100 56/5/96 39/7/76 56/5/89 17/6/59 510/5/84 011/7/83 413/7/75 111/6/75 212/9/84 310/7/87 415/11/77 514/11/90 013/8/61 516/9/65 512/9/79 -',
    '08/10/100 011/14/100 211/7/85 110/6/65 212/8/81 310/6/74 012/7/54 110/7/73 112/8/67 29/7/61 110/7/71 012/8/74 212/7/59 49/6/59 413/9/69 210/7/65 013/8/73 513/11/66 413/8/69 -',
    '08/10/100 011/13/100 511/7/71 410/6/83 211/9/82 314/11/86 415/10/80 114/10/72 513/8/69 411/10/86 012/8/75 010/6/72 213/9/59 019/15/82 111/8/60 410/7/89 012/11/86 414/13/88 012/10/83 -',
  ],   // fácil
  1: [
    '23/3/64.5 34/5/88 54/4/23.5 14/5/20 - d4/6/96 17/8/45 47/7/44.5 15/6/57.5 - 35/5/58 14/4/40 46/7/65.5 b7/8/41 - c5/6/75 l5/6/48 m5/5/34.5 n6/7/67.5 -',
    '47/7/67 19/8/66 59/8/63 17/7/61 - 37/6/64 410/8/61 413/12/59 010/9/61 - 314/11/66 512/11/64 510/9/57 511/10/60 - 216/13/69 211/10/55 216/13/62 512/11/68 -',
    '510/7/61 310/7/61 010/8/44 09/7/58 - 17/6/64 410/7/60 115/9/54 014/8/56 - 212/8/73 417/12/62 412/9/56 513/9/48 - 213/10/66 517/11/57 014/10/58 019/13/51 -',
    '411/8/81 111/7/73 510/7/65 59/7/47 - 49/6/82 315/12/79 512/8/70 315/12/69 - 313/8/67 414/10/84 211/7/75 311/8/74 - 013/9/58 516/10/68 114/11/80 010/7/93 -',
    '210/7/61 212/9/59 510/8/50 015/12/74 - 511/8/83 216/13/70 116/13/52 223/15/63 - 022/14/56 016/13/55 219/15/54 316/13/39 - 326/18/75 418/12/55 415/12/56 521/13/49 -',
    '314/11/48 49/9/75 213/11/78 213/12/71 - 216/13/75 120/16/86 021/18/69 022/20/79 - 418/15/80 124/17/84 121/18/87 418/14/66 - 323/17/72 022/17/83 018/16/87 116/12/74 -',
    '08/7/58 08/7/54 39/7/68 315/10/69 - 39/8/65 211/10/45 019/14/59 015/13/64 - 114/13/62 315/13/53 319/14/61 516/12/55 - 524/16/60 214/11/61 014/11/66 515/10/58 -',
    '27/4/85 08/7/100 211/8/74 012/10/95 - 411/8/99 513/8/76 213/10/82 318/11/85 - 411/8/90 414/9/70 514/11/89 011/8/86 - 39/6/78 515/9/80 511/8/77 517/13/75 -',
    '512/10/81 212/8/71 18/7/62 214/9/51 - 58/7/63 119/13/85 317/13/77 015/12/70 - 519/12/73 315/10/76 115/11/66 316/12/83 - 015/11/74 316/10/65 014/11/73 413/11/74 -',
    '414/11/82 313/10/71 411/8/74 112/9/48 - 014/10/86 516/12/69 417/12/63 316/11/54 - 017/10/67 515/13/93 413/9/73 121/13/76 - 516/12/81 419/15/72 017/11/77 521/13/74 -',
  ],   // difícil
};

;
// Fans of Pop · TABLA DE ELECCIONES de la región 2 (la escribe herramientas/pruebas/pop/elecciones.mjs: NO se edita a mano; ver js/comun/mundos/regiones/elecciones.js).
// Clave dif*2 + conEquipo; una cadena de 20 caracteres por mundo (11 a 20): cifra = intento de ppConstruye, letra = forma de ppFormasNuevo, «-» = duelo.
'use strict';
PP_ELECCIONES.r2 = {
  1: [
    '0001003310133030554-',
    '0053043300251333201-',
    '0014405442420212242-',
    '0043345140024132042-',
    '0042332434251112203-',
    '0011153225423122502-',
    '0051334455310201124-',
    '0025430345230322230-',
    '0013050152103522024-',
    '0014410441222532011-',
  ],   // fácil con equipo
  3: [
    '5420-5010-2521-2153-',
    '1151-2001-5453-2242-',
    '0450-0454-1551-0023-',
    '0303-0004-5222-2352-',
    '1213-0315-5115-2244-',
    '2554-5324-2320-2504-',
    '2514-2310-4045-4442-',
    '5034-3502-0355-2131-',
    '0044-4324-5422-2224-',
    '5144-1145-5101-4225-',
  ],   // difícil con equipo
};

;
// Fans of Pop · TABLA DE MEDIDAS de la región 3 (la escribe herramientas/pruebas/pop/medidas-r3.mjs: NO se edita a mano; ver js/comun/mundos/regiones/elecciones.js, ppMedida).
// Clave 0 fácil y 1 difícil; una cadena por mundo (21 a 30) con sus 20 niveles separados por un espacio: «<elección><mínimo>/<límite>/<% que lo pasa>» (elección: cifra = intento
// de ppConstruye, letra = forma de ppFormasNuevo) o «-» si es un duelo. Siempre con equipo (la nueva dificultad). ppNivelMedido (regiones/limite.js) arma solo ese tablero.
'use strict';
PP_ELECCIONES.r3 = {
  0: [
    '019/25/100 020/26/100 221/15/69 222/16/69 422/15/70 320/15/77 120/14/67 217/10/69 421/15/72 017/11/69 125/20/76 515/8/67 022/16/71 420/13/61 417/10/65 221/15/78 315/8/66 517/10/65 018/11/70 -',
    '018/21/100 030/39/100 116/9/61 216/10/65 416/10/64 015/9/74 217/10/65 024/19/62 320/14/65 525/21/71 224/20/74 026/20/62 321/15/73 525/22/65 118/11/66 218/11/68 520/15/71 020/15/67 416/10/69 -',
    '021/26/100 015/19/100 325/18/67 025/20/63 325/17/71 023/16/73 426/20/58 519/12/63 122/16/55 118/11/80 230/26/75 323/16/63 127/21/64 123/18/69 424/18/61 131/25/75 119/14/75 118/12/67 418/11/78 -',
    '030/44/100 020/24/100 423/18/60 218/14/67 320/16/62 528/27/67 418/14/66 424/21/62 425/16/61 019/15/65 222/19/73 122/15/62 222/19/60 322/19/66 219/16/61 024/26/71 428/26/59 121/18/61 022/17/61 -',
    '021/25/100 015/21/100 229/22/56 020/12/60 021/13/62 320/12/68 022/14/69 421/13/63 320/12/59 227/19/57 120/13/68 323/14/49 323/17/66 027/19/57 029/21/66 025/19/71 326/17/61 320/11/60 431/18/64 -',
    '016/19/100 030/38/100 330/22/50 228/21/54 532/23/58 020/12/66 131/22/61 032/22/49 531/23/54 232/25/58 221/15/68 319/12/59 430/22/65 024/17/68 021/16/55 332/26/67 022/14/63 323/16/56 035/22/59 -',
    '020/28/100 020/23/100 516/8/60 416/8/65 326/18/50 231/23/63 427/20/53 415/7/57 026/20/69 425/12/58 025/18/59 430/18/68 426/18/59 137/20/60 130/26/69 123/14/60 236/33/72 027/21/70 130/21/60 -',
    '035/42/100 021/36/100 142/28/65 426/20/49 531/17/56 028/22/53 132/19/52 531/18/55 423/12/51 134/24/52 035/26/62 222/11/52 232/23/52 532/18/54 534/20/58 426/15/60 219/9/53 324/12/51 534/25/50 -',
    '024/39/100 029/34/100 231/33/67 229/26/55 233/28/60 035/23/72 042/31/56 336/26/49 244/34/44 338/26/64 536/33/57 026/21/67 348/34/55 440/30/56 136/27/50 437/29/59 526/23/44 339/29/49 345/40/65 -',
    '029/37/100 033/54/100 543/37/55 530/24/58 431/21/60 146/38/59 243/43/49 234/28/48 236/27/52 548/41/54 130/24/63 544/39/53 240/35/63 548/47/50 334/28/55 051/51/57 426/26/61 035/29/60 541/43/53 -',
  ],   // fácil
  1: [
    '422/17/70 529/26/63 222/18/69 015/10/74 - 429/27/69 528/24/63 518/13/77 128/25/62 - 129/26/65 329/26/62 118/13/72 324/19/65 - 029/25/70 428/24/66 536/34/68 026/22/60 -',
    '426/23/69 229/26/63 025/21/63 029/26/68 - 029/26/63 229/25/78 135/33/64 327/23/62 - 128/25/66 228/24/59 029/25/68 218/12/72 - 418/13/60 125/22/64 029/27/77 227/24/66 -',
    '428/23/79 432/30/78 120/15/83 029/26/83 - 122/17/85 437/35/82 340/35/79 436/35/81 - 435/31/78 035/33/79 439/37/77 441/38/79 - 140/38/84 238/34/83 440/36/81 224/18/76 -',
    '321/16/76 433/29/62 434/31/59 023/18/50 - 223/18/58 546/40/55 437/37/61 238/38/62 - 030/32/59 438/39/65 145/49/68 141/42/68 - 543/39/79 142/47/63 139/35/59 238/36/78 -',
    '023/10/65 427/11/39 318/6/70 234/16/50 - 325/10/73 031/14/84 134/17/70 131/14/74 - 433/16/60 519/6/65 426/12/55 334/17/62 - 223/7/50 422/8/57 522/8/53 225/9/59 -',
    '035/23/73 336/24/71 134/22/65 035/21/68 - 235/19/65 139/20/65 042/23/64 339/24/59 - 530/19/51 348/33/52 129/18/58 430/19/39 - 238/23/50 128/15/50 236/17/63 534/18/55 -',
    '027/12/79 522/6/67 029/13/65 228/12/64 - 527/12/62 132/15/75 233/16/76 041/21/65 - 044/19/73 234/17/74 427/11/66 333/14/68 - 041/26/77 239/21/74 333/16/65 027/15/59 -',
    '233/27/47 230/16/48 238/32/45 331/14/43 - 135/26/42 541/39/60 536/21/39 534/34/38 - 026/15/44 439/34/45 432/14/42 243/40/43 - 129/13/42 430/25/34 029/10/40 034/21/37 -',
    '333/23/48 045/29/46 236/20/36 543/31/35 - 333/21/53 534/26/48 240/27/36 436/26/48 - 438/32/32 049/36/37 049/36/38 462/48/36 - 254/56/48 561/58/32 545/33/42 359/46/44 -',
    '326/22/37 344/40/40 440/45/41 227/22/40 - 534/32/50 149/61/34 442/40/36 433/35/42 - 053/61/40 342/33/43 054/57/39 341/42/46 - 038/33/43 248/46/37 049/65/32 250/50/44 -',
  ],   // difícil
};

;
// Fans of Pop · TABLA DE MEDIDAS de la región 4 (la escribe herramientas/pruebas/pop/medidas-r4.mjs: NO se edita a mano; ver js/comun/mundos/regiones/elecciones.js, ppMedida).
// Clave 0 fácil y 1 difícil; una cadena por mundo (31 a 40) con sus 20 niveles separados por un espacio: «<elección><mínimo>/<límite>/<% que lo pasa>» (elección: cifra = intento
// de ppConstruye, letra = forma de ppFormasNuevo) o «-» si es un duelo. Siempre con equipo (la nueva dificultad). ppNivelMedido (regiones/limite.js) arma solo ese tablero.
'use strict';
PP_ELECCIONES.r4 = {
  0: [
    '027/34/100 022/26/100 327/30/70 016/19/75 229/32/68 215/15/75 233/39/75 022/22/65 216/16/68 434/37/70 222/24/80 324/27/68 535/40/75 016/17/68 324/26/68 431/35/83 033/39/68 330/34/68 227/29/73 -',
    '022/26/100 038/44/100 342/47/63 129/32/65 343/47/73 327/31/78 529/32/57 527/29/65 431/33/60 325/26/63 030/32/75 526/29/65 032/33/65 127/31/55 028/30/65 524/28/75 132/35/63 128/30/65 028/30/63 -',
    '022/26/100 021/25/100 124/28/65 325/27/68 038/40/68 425/26/83 324/27/63 125/28/65 222/24/63 052/57/65 532/37/80 048/52/65 337/40/63 129/29/65 456/64/65 152/58/70 043/46/57 229/30/68 134/35/63 -',
    '026/37/100 024/27/100 525/27/60 227/31/60 025/33/57 217/19/68 017/21/63 248/55/60 444/52/65 427/37/65 326/33/70 027/30/63 431/37/65 229/43/65 329/42/63 320/22/70 117/21/57 232/35/55 032/37/57 -',
    '023/29/100 035/48/100 329/38/60 156/73/63 234/43/60 334/43/68 449/69/57 136/51/57 039/52/55 062/65/57 031/31/65 337/38/57 222/31/55 037/49/55 150/57/60 431/40/65 147/56/63 356/78/55 556/64/57 -',
    '041/54/100 044/49/100 437/44/57 031/35/55 131/33/57 253/72/63 028/35/57 329/37/57 141/63/55 275/100/57 047/58/68 351/58/55 554/73/55 350/56/57 538/44/57 353/60/63 148/67/55 149/52/57 029/35/55 -',
    '022/38/100 027/32/100 237/54/55 239/48/55 238/51/55 545/57/63 022/35/57 533/50/53 152/66/55 054/69/55 258/64/65 031/45/53 076/97/53 535/47/53 053/70/53 046/65/63 558/65/53 135/52/53 353/65/53 -',
    '021/29/100 054/76/100 049/76/53 452/65/53 138/41/43 545/73/60 062/86/53 238/40/50 356/68/55 554/72/50 335/37/55 248/61/57 046/56/50 346/69/50 246/63/45 354/78/65 547/61/48 047/60/50 152/71/53 -',
    '059/74/100 050/70/100 348/78/50 039/50/50 031/34/53 345/62/55 430/39/50 243/67/53 430/37/45 267/94/50 250/67/57 153/72/48 334/40/45 433/48/45 435/41/50 476/105/60 066/101/55 458/78/48 054/74/45 -',
    '052/76/100 034/45/100 048/72/48 547/60/48 148/59/53 033/36/55 548/61/45 541/51/48 158/79/53 053/75/45 554/80/55 035/36/45 360/71/45 530/36/45 544/58/45 157/76/55 335/37/45 244/54/45 159/80/43 -',
  ],   // fácil
  1: [
    '135/36/55 543/45/53 029/32/48 334/35/48 - 327/28/57 438/42/38 039/41/43 334/35/48 - 238/39/55 341/44/50 137/39/45 439/41/50 - 036/37/60 154/57/53 535/36/48 341/45/45 -',
    '440/42/45 040/45/50 236/37/45 039/42/45 - 539/39/65 550/52/48 243/46/45 140/42/48 - 444/46/55 139/43/43 137/39/43 033/34/43 - 043/47/43 231/33/50 052/56/60 441/44/45 -',
    '259/62/53 333/33/48 554/58/43 051/53/38 - 153/54/53 363/67/53 466/69/45 065/68/57 - 147/47/48 251/53/43 259/64/45 158/62/45 - 566/72/57 244/48/43 457/61/38 348/51/38 -',
    '056/81/53 135/44/43 352/69/43 442/53/40 - 369/92/53 054/80/43 166/103/43 266/99/43 - 466/106/48 053/58/43 070/97/43 468/101/43 - 141/60/48 139/56/43 069/107/43 043/59/43 -',
    '164/100/50 046/80/40 062/86/43 045/56/45 - 163/94/50 067/97/40 145/61/43 571/106/40 - 042/50/48 049/60/43 146/59/40 573/106/38 - 053/57/48 562/100/40 350/66/43 176/105/43 -',
    '174/124/48 379/115/40 443/55/38 166/81/40 - 183/112/48 195/137/40 498/131/38 287/154/38 - 275/119/45 183/142/40 595/165/40 157/73/40 - 272/115/45 370/99/40 363/76/43 361/68/35 -',
    '081/114/45 097/161/38 089/123/38 078/107/38 - 088/129/45 085/128/38 1107/169/38 081/121/38 - 0101/154/45 0103/153/38 065/88/38 0104/154/38 - 2103/159/45 096/147/38 275/109/38 094/128/38 -',
    '145/75/45 258/94/43 374/115/38 545/62/45 - 056/100/40 478/133/35 179/146/40 550/62/40 - 273/120/43 447/61/35 568/92/38 454/77/35 - 080/151/43 272/131/35 375/126/35 247/75/35 -',
    '551/65/43 363/93/35 166/120/35 044/55/38 - 169/115/43 082/140/35 373/107/35 155/87/35 - 081/145/40 361/89/35 067/90/35 083/135/35 - 361/98/40 363/107/38 166/106/43 366/116/35 -',
    '345/55/40 162/101/35 447/64/38 162/109/40 - 062/77/40 268/110/35 069/141/35 468/95/35 - 569/109/40 263/106/35 061/113/35 064/123/35 - 072/121/40 058/89/35 270/134/35 153/100/38 -',
  ],   // difícil
};

;
// Fans of Pop · TABLA DE MEDIDAS de la región 5 (la escribe herramientas/pruebas/pop/medidas-r5.mjs: NO se edita a mano; ver js/comun/mundos/regiones/elecciones.js, ppMedida).
// Clave 0 fácil y 1 difícil; una cadena por mundo (41 a 50) con sus 20 niveles separados por un espacio: «<elección><mínimo>/<límite>/<% que lo pasa>» (elección: cifra = intento
// de ppConstruye, letra = forma de ppFormasNuevo) o «-» si es un duelo. Siempre con equipo (la nueva dificultad). ppNivelMedido (regiones/limite.js) arma solo ese tablero.
'use strict';
PP_ELECCIONES.r5 = {
  0: [
    '035/48/100 035/48/100 036/43/70 336/43/70 217/38/70 036/44/80 017/26/70 525/33/70 223/27/73 039/44/70 028/36/80 131/36/70 027/36/70 119/29/67 022/27/67 141/47/77 233/37/67 020/32/67 124/58/70 -',
    '028/33/100 047/52/100 241/44/65 137/44/63 156/66/68 245/52/75 054/63/65 545/53/65 442/46/68 137/42/63 141/47/75 255/62/68 141/45/65 560/68/65 042/46/63 446/52/83 446/55/65 448/55/65 140/44/70 -',
    '032/38/100 041/50/100 434/39/65 229/32/63 344/51/73 538/42/70 144/50/60 537/40/65 457/64/63 151/56/63 345/52/78 237/42/68 046/52/63 033/38/65 341/45/60 451/57/73 252/60/65 550/58/60 446/50/63 -',
    '044/52/100 039/48/100 236/41/67 137/41/63 458/63/60 066/69/73 242/46/63 144/46/63 239/43/60 373/77/60 443/48/70 243/48/63 349/55/60 048/51/60 440/45/60 147/51/70 168/75/60 240/45/60 248/51/60 -',
    '028/40/100 050/64/100 436/40/60 558/64/60 053/58/57 446/54/70 129/37/60 355/60/60 041/46/60 146/55/60 239/47/70 146/53/60 451/58/60 341/46/57 153/59/57 360/69/67 236/45/57 133/39/57 447/53/57 -',
    '043/52/100 054/62/100 045/49/60 143/49/65 352/58/57 446/49/70 266/74/57 146/50/55 054/59/57 151/57/60 246/50/60 565/68/57 260/65/60 247/50/60 357/64/48 064/69/68 146/50/53 248/53/57 259/64/57 -',
    '043/51/100 049/55/100 144/48/57 055/59/55 554/60/55 248/52/65 342/45/53 357/64/53 046/48/53 163/68/53 561/66/65 234/37/53 336/38/50 540/41/53 359/63/53 562/68/65 248/52/53 442/46/53 365/71/53 -',
    '035/41/100 040/43/100 344/47/53 053/57/55 548/49/50 344/46/63 436/39/48 440/43/55 356/59/55 135/38/53 057/59/55 541/41/45 343/47/48 334/36/50 443/44/40 248/49/65 249/54/55 041/42/48 252/55/48 -',
    '028/32/100 024/26/100 551/53/50 144/48/53 149/53/50 442/45/63 143/46/53 046/49/50 230/32/50 346/49/55 128/29/53 455/56/57 335/35/40 036/39/43 145/48/43 033/34/48 257/61/48 427/28/43 034/35/50 -',
    '056/63/100 044/52/100 043/45/45 148/51/50 548/51/50 346/49/60 551/54/48 247/50/48 545/47/48 546/48/50 545/50/57 061/64/48 356/57/45 140/42/50 151/53/45 343/46/53 151/52/38 548/50/48 160/62/45 -',
  ],   // fácil
  1: [
    '229/33/50 024/28/50 034/53/50 129/33/50 - 118/44/57 042/59/50 536/39/47 144/49/47 - 145/49/57 029/33/47 228/31/47 332/35/47 - 420/31/53 130/34/47 038/42/47 139/45/47 -',
    '451/57/55 046/49/48 255/61/43 453/60/43 - 150/54/57 168/75/45 257/61/40 248/51/48 - 164/71/50 164/72/43 247/50/50 146/51/48 - 347/55/55 158/62/45 049/51/40 256/60/45 -',
    '055/61/55 348/54/45 455/58/48 552/57/48 - 055/60/53 345/49/48 360/65/43 371/77/50 - 158/61/53 061/69/45 275/79/40 366/70/38 - 167/71/53 569/75/48 277/81/43 262/67/43 -',
    '263/70/53 547/51/43 151/53/43 466/72/43 - 171/75/50 290/98/47 275/82/43 076/80/43 - 365/69/50 064/68/43 076/81/43 487/91/43 - 091/97/50 080/85/40 489/93/47 594/101/43 -',
    '536/39/50 067/74/43 157/60/43 456/62/40 - 262/71/50 263/70/40 372/77/40 343/50/40 - 472/78/47 283/91/40 077/83/40 342/50/40 - 083/97/47 441/48/40 139/46/40 044/49/40 -',
    '074/76/45 153/56/38 062/67/40 063/68/40 - 248/53/45 490/95/40 360/64/40 163/67/40 - 166/72/48 093/99/38 090/95/38 580/85/38 - 084/90/45 189/97/40 282/87/40 164/68/40 -',
    '269/72/48 162/69/53 163/70/38 264/70/35 - 065/70/43 166/70/35 062/66/45 276/84/40 - 378/84/43 079/86/35 074/80/35 094/100/35 - 080/85/45 361/67/38 479/83/38 196/103/35 -',
    '144/48/45 542/45/35 558/60/38 153/59/45 - 458/60/45 448/50/40 262/63/45 551/54/35 - 164/68/43 352/53/45 271/74/50 461/63/35 - 151/52/40 070/72/38 360/61/53 563/65/50 -',
    '058/59/43 062/62/48 551/55/43 560/60/43 - 243/44/45 453/55/40 262/66/55 066/70/38 - 357/59/43 277/82/45 159/63/43 349/50/38 - 050/53/48 172/73/45 264/67/53 466/69/38 -',
    '262/66/45 354/57/45 252/55/35 058/59/35 - 556/58/48 467/69/35 068/70/43 468/70/38 - 065/66/40 162/62/35 461/63/35 549/50/35 - 342/44/43 556/61/38 353/55/38 555/59/35 -',
  ],   // difícil
};

;
// Fans of Pop · TABLA DE MEDIDAS de la región 6 (la escribe herramientas/pruebas/pop/medidas-r6.mjs: NO se edita a mano; ver js/comun/mundos/regiones/elecciones.js, ppMedida).
// Clave 0 fácil y 1 difícil; una cadena por mundo (51 a 60) con sus 20 niveles separados por un espacio: «<elección><mínimo>/<límite>/<% que lo pasa>» (elección: cifra = intento
// de ppConstruye, letra = forma de ppFormasNuevo) o «-» si es un duelo. Siempre con equipo (la nueva dificultad). ppNivelMedido (regiones/limite.js) arma solo ese tablero.
'use strict';
PP_ELECCIONES.r6 = {
  0: [
    '039/47/100 051/60/100 164/72/70 061/67/67 267/73/70 155/60/80 056/62/70 065/71/70 363/72/70 142/47/70 049/54/83 160/65/70 048/52/70 157/65/67 067/75/67 446/50/77 044/48/67 558/62/67 068/75/67 -',
    '049/57/100 055/66/100 054/59/67 358/64/70 162/67/70 161/65/77 365/70/67 376/85/67 158/65/63 076/81/67 265/72/77 164/74/67 171/77/67 373/78/67 570/75/67 074/81/77 570/80/67 169/78/67 069/75/67 -',
    '054/62/100 040/48/100 255/63/70 453/59/63 048/53/63 143/47/73 465/70/63 165/71/67 075/81/63 155/59/63 366/70/73 162/69/63 475/82/63 451/55/60 378/84/63 555/61/73 456/60/63 167/71/63 075/82/63 -',
    '054/64/100 061/74/100 162/66/60 260/65/63 157/61/63 073/80/70 475/82/63 176/82/60 467/72/60 567/72/60 049/55/70 164/71/60 564/71/60 067/73/60 479/87/60 483/87/70 062/66/57 259/63/60 055/59/60 -',
    '070/79/100 042/50/100 361/67/57 164/68/57 460/64/60 361/68/67 343/46/60 074/78/60 156/62/60 361/63/57 377/85/70 057/62/60 072/76/57 558/61/57 169/73/57 083/88/67 056/63/57 572/78/57 165/70/57 -',
    '040/48/100 054/62/100 058/65/53 463/68/57 560/67/63 045/51/67 152/55/53 157/62/57 374/79/57 065/70/57 261/65/67 255/58/57 569/74/57 359/68/57 078/85/57 169/76/67 280/87/53 172/76/57 366/71/57 -',
    '025/33/100 024/32/100 323/27/43 123/27/77 222/26/60 026/30/67 123/26/60 129/32/53 226/29/50 427/30/57 522/24/60 431/33/57 524/26/57 034/37/57 534/37/50 429/32/63 228/31/53 336/39/53 431/34/53 -',
    '063/71/100 069/82/100 282/87/50 358/62/53 170/75/50 068/74/63 556/65/50 257/62/50 072/76/50 386/94/50 171/77/63 267/72/50 376/82/53 170/78/50 260/66/53 178/88/60 179/87/53 467/74/50 061/67/53 -',
    '054/66/100 062/76/100 064/71/57 465/77/57 066/82/90 471/79/73 568/75/60 066/76/47 363/76/47 071/83/50 377/84/50 372/85/60 274/83/57 168/82/47 274/83/57 158/66/57 274/84/53 278/89/50 376/87/50 -',
    '060/68/100 050/62/100 059/64/47 062/66/43 268/72/47 162/70/57 265/68/47 257/60/50 074/79/47 163/69/47 266/70/57 168/71/43 070/74/47 558/63/47 070/72/43 265/71/57 070/74/47 082/88/47 068/73/47 -',
  ],   // fácil
  1: [
    '260/64/57 076/80/50 377/83/47 454/57/50 - 253/59/57 158/61/47 054/59/47 563/67/47 - 573/76/53 2101/106/50 188/93/47 472/77/47 - 259/64/57 261/62/47 365/68/47 290/93/47 -',
    '181/87/53 063/67/47 283/89/50 271/76/47 - 274/80/53 276/81/47 283/86/47 079/83/47 - 070/74/53 088/93/47 5103/110/43 292/98/47 - 099/105/53 071/77/47 4110/116/47 5112/119/47 -',
    '354/58/53 390/94/43 089/96/43 481/86/47 - 454/57/53 260/63/43 196/102/47 474/77/43 - 581/87/50 088/93/47 184/88/43 566/68/47 - 063/66/50 061/65/43 0113/116/43 391/97/40 -',
    '576/79/50 060/66/43 091/96/43 090/95/47 - 582/88/53 365/70/43 082/87/43 4105/110/43 - 585/91/47 087/92/43 183/88/43 573/77/43 - 294/101/50 468/74/43 170/74/43 180/86/47 -',
    '258/64/50 288/93/43 260/64/43 076/82/40 - 477/85/50 089/93/40 283/89/43 182/86/40 - 392/96/47 089/92/40 259/63/40 1105/112/40 - 579/83/50 3106/112/43 283/90/43 085/91/43 -',
    '282/87/47 356/58/40 575/81/40 451/55/40 - 277/82/47 159/62/37 263/66/37 168/71/40 - 594/100/47 388/96/40 194/100/40 069/73/37 - 1112/118/47 496/101/40 463/65/40 162/68/40 -',
    '132/35/47 231/34/37 043/46/37 239/42/37 - 444/47/43 442/44/43 235/37/37 336/38/40 - 032/34/43 550/52/37 045/47/37 140/41/30 - 441/43/43 535/37/37 042/45/37 239/41/30 -',
    '376/81/47 297/103/37 081/90/37 098/104/33 - 272/79/43 483/95/37 086/91/37 394/101/37 - 094/101/43 0114/118/37 066/73/33 090/96/37 - 398/105/43 169/74/37 2116/123/37 0104/108/37 -',
    '078/87/60 062/74/73 057/70/77 368/77/83 - 178/87/77 376/88/40 175/88/73 193/104/37 - 378/89/80 394/105/47 487/96/47 596/107/33 - 398/108/67 262/77/87 583/96/70 585/100/80 -',
    '278/84/43 158/60/37 153/54/37 173/77/33 - 076/80/40 070/73/37 154/58/33 286/88/33 - 2106/110/37 183/86/37 2104/112/37 0105/112/37 - 174/77/43 196/99/37 095/98/37 095/99/37 -',
  ],   // difícil
};

;
// Fans of Pop · LOS COHETES (mundos 7, 9 y 10; Pepins, tarea 349, reporte 48, 25-11-2026: «ayudaban demasiado»). El cohete se toca
// como una burbuja normal (su cruz), pero cuando revienta, por un toque tuyo o de rebote por la cruz de al lado, vuelve a LEVANTAR las
// burbujas de su fila que ya estaban hundidas antes de ese toque (a un golpe). Los otros cohetes hundidos no se levantan: cada cohete
// salta una sola vez. Conviene quitarlo pronto. Los toques gratis de los compañeros (el Hada «lo apaga») y las ayudas no levantan nada.
// Dominio puro (sin reloj, azar, SAVE ni DOM): `falta` es cuántos golpes le faltan a cada burbuja y lo cambia quien llama.
// Lo usan el tablero (ppToca, js/comun/partida/tablero.js), el mínimo de toques y las jugadoras del generador (js/comun/mundos/niveles.js) y el robot de dificultad.
// El tipo de burbuja es PP_ESP.cohete (js/comun/mundos/niveles.js, que se carga después: solo se lee al llamar).
'use strict';
const PP_COHETES = (() => {
  const esCohete = (esp, j) => esp[j] === PP_ESP.cohete;
  const hay = esp => !!esp && esp.some((e, j) => esCohete(esp, j));
  // levanta la fila del cohete c: las hundidas que no han reventado en este mismo toque (`pops`) y que no son cohetes
  function levantaFila(n, mask, esp, falta, c, pops, subes) {
    const y0 = (c - (c % n)) / n;
    for (let j = y0 * n; j < y0 * n + n; j++) {
      if (mask[j] && falta[j] === 0 && !esCohete(esp, j) && !pops.includes(j) && !subes.includes(j)) { falta[j] = 1; subes.push(j); }
    }
  }
  // aplica a `falta` un toque que alcanza a `ef` (ppEfecto). `apaga`: un toque gratis de un compañero o una ayuda, que no levanta nada.
  // Devuelve { pops, grietas, subes }: las que revientan, las dobles que se resquebrajan y las que vuelven a subir
  function aplica(n, mask, esp, falta, ef, apaga = false) {
    const pops = [], grietas = [], subes = [];
    for (const j of ef) if (falta[j] > 0) { falta[j]--; (falta[j] ? grietas : pops).push(j); }
    if (esp) ppGiganteSalpica(n, mask, esp, falta, pops, grietas);   // la burbuja gigante salpica al reventar (regiones/gigante.js)
    if (esp && !apaga) for (const c of pops) if (esCohete(esp, c)) levantaFila(n, mask, esp, falta, c, pops, subes);
    return { pops, grietas, subes };
  }
  // ¿este toque revienta ahora algún cohete?
  const quitaCohete = (esp, falta, ef) => !!esp && ef.some(j => esCohete(esp, j) && falta[j] === 1);
  // cuántas burbujas de `ef` siguen arriba
  const golpes = (falta, ef) => { let v = 0; for (const j of ef) if (falta[j] > 0) v++; return v; };
  // cuánto vale un toque para quien piensa: lo que revienta o resquebraja menos lo que levanta (sin tocar `falta`)
  function valor(n, mask, esp, falta, ef) {
    const g = golpes(falta, ef);
    return quitaCohete(esp, falta, ef) ? g - aplica(n, mask, esp, falta.slice(), ef).subes.length : g;
  }
  // ¿hunde alguna burbuja de una fila con un cohete aún arriba? (luego, al reventar ese cohete, la levantaría)
  function hundeFilaConCohete(n, esp, falta, ef) {
    return ef.some(j => {
      if (falta[j] !== 1 || esCohete(esp, j)) return false;
      const y0 = (j - (j % n)) / n;
      for (let c = y0 * n; c < y0 * n + n; c++) if (esCohete(esp, c) && falta[c] > 0 && !ef.includes(c)) return true;
      return false;
    });
  }
  // de los toques que quedan, el que va ahora: que no levante nada y, por este orden, que quite un cohete, que no hunda nada de la fila
  // de un cohete aún arriba o cualquiera. -1 si todos levantan algo
  function siguiente(n, mask, esp, falta, quedan) {
    let mejor = -1, rango = 3;
    quedan.forEach((q, i) => {
      if (valor(n, mask, esp, falta, q.ef) !== golpes(falta, q.ef)) return;
      const r = quitaCohete(esp, falta, q.ef) ? 0 : hundeFilaConCohete(n, esp, falta, q.ef) ? 2 : 1;
      if (r < rango) { rango = r; mejor = i; }
    });
    return mejor;
  }
  // el mínimo de toques sin cohetes (ppOptimo) es una cota: los cohetes solo suman. Si esos mismos toques se pueden ordenar para que
  // ningún cohete levante nada, ese orden es el mínimo de verdad. Se busca de una pasada, sin probar órdenes (es barato: se llama en
  // cada toque para la pista): en cada paso, el toque que dice `siguiente`. Devuelve la lista o null
  function ordenSinSubir(n, mask, need, esp, lista) {
    const quedan = lista.map(t => ({ t, ef: ppEfecto(n, mask, esp, t) })), falta = need.slice(), orden = [];
    while (quedan.length) {
      const k = siguiente(n, mask, esp, falta, quedan);
      if (k < 0) return null;
      aplica(n, mask, esp, falta, quedan[k].ef); orden.push(quedan[k].t); quedan.splice(k, 1);
    }
    return orden;
  }
  // lo que da ppOptimo cuando hay cohetes: su lista en un orden que no levante nada; si no lo hay, la partida más corta de las dos
  // jugadoras (ya con los cohetes), que se puede jugar de verdad aunque quizá no sea la mínima
  function conCohetes(n, mask, need, esp, lista) {
    if (!hay(esp)) return lista;
    const orden = ordenSinSubir(n, mask, need, esp, lista);
    if (orden) return orden;
    const a = ppVorazLista(n, mask, need, () => 0, esp).toques, b = ppVoraz(n, mask, need, () => 0, 0, esp).toques;
    return a.length <= b.length ? a : b;
  }
  return Object.freeze({ hay, aplica, valor, quitaCohete, ordenSinSubir, conCohetes });
})();

;
// Fans of Pop · LA LISTA CON EQUIPO Y RACHA (dominio, tarea 494 del tablero, ADR 269): juega un nivel de pop-it toque a toque, como la
// lista de ppVorazLista (js/comun/mundos/niveles.js), pero con lo que tiene una persona de verdad: la racha (+PP_CFG.racha.max toques al empezar) y un
// equipo de compañeros (PP_SLIMES y los de rescate). La usan el generador de niveles (ppConstruye: pone los toques con ella desde el mundo 2, con los equipos de PP_EQUIPOS_MUNDO y sin racha; ADR 395) y el robot de
// dificultad (herramientas/pruebas/balance/pop/equipo.mjs), para que el juego y el robot midan igual. Sin equipo y con racha 0 da EXACTAMENTE
// los toques de ppVorazLista con la misma semilla (lo vigila tests/herramientas/balance/pop-equipo.test.mjs).
// Reglas copiadas del juego (js/comun/partida/partida.js: ppMargenAlEmpezar; js/comun/partida/toque.js: ppTrasToque, ppSaltaSlime, ppCombosEquipo; js/comun/partida/saltos-reglas.js):
// - Racha y Nubecita (`extra`): toques de más al empezar, salvo en los tutoriales. En duelos y en pesadilla no se usa: los amigos descansan.
// - Los que saltan (`salta` + `golpes`, y `prefiere`): su barra empieza a 0 en cada nivel (PP_SALTOS.alEmpezar), se llena con las burbujas
//   reventadas (también las de otros amigos: reacción en cadena) y al llenarse revienta gratis `golpes` burbujas sin gastar toque ni levantar
//   cohetes. Aproximación: sin ppOptimo (caro), el salto elige la burbuja de los que quedan por la regla de la lista y no la de la solución
//   mínima; con `prefiere`, una al azar de ese tipo que siga arriba. Los de la región 2: Zorro Guadaña (`mismo`) da todos sus golpes a la misma pieza y
//   la Copita de Ambrosía (`miel`) pega miel a una camaleona, que ya no cambia de cara (la lista no se rehace pensando en ella: se juega como viene).
// - Combos: un toque que revienta 3 o más sube el combo (si no, se rompe); un salto que revienta 3 o más lo sube uno, y no lo rompe.
//   Becario (`combo`+`gratis`): con un combo múltiplo de `combo`, el siguiente toque no cuenta.
// - Sin modelar: Lola (`pista`, no cambia toques), el Cofre (ya no da toques), `monedas` de Maneki y los compañeros del flag `companeros`.
// Sin reloj, azar propio, SAVE ni dibujo: el azar (`az`) llega de fuera. Usa ppEfecto, PP_COHETES, PP_SALTOS, PP_SLIMES, PP_DIFICIL y PP_CFG, ya cargados.
'use strict';
const PP_LISTA_EQUIPO = (() => {
  const TOPE_TOQUES = 200;   // como ppVorazLista
  const azarCero = () => 0;
  const baraja = (lista, az) => {
    const r = lista.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
    return r;
  };
  // lo que hace cada compañero: siempre con las cifras de la nueva dificultad (js/comun/partida/dificultad.js): esta lista solo se usa con ella
  // (los 13 de siempre, PP_SLIMES, y los 10 de rescate de la región 2, PP_COMP.NUEVOS, donde existen: el álbum puede no estar cargado)
  const datosDe = id => PP_SLIMES[id] || (typeof PP_COMP === 'undefined' ? undefined : PP_COMP.NUEVOS[id]);
  const esDeRescate = id => (PP_COMP.R2.includes(id) || PP_COMP.R3.includes(id) || PP_COMP.R4.includes(id) || PP_COMP.R5.includes(id) || PP_COMP.R6.includes(id)) && PP_COMP.HAB[PP_COMP.INFO[id].hab].modo === 'N';   // los de rescate de las regiones 2, 3 y 4 (modo Niveles), no los escondidos de Duelos y Pesadilla
  const esDeLista = id => !!PP_SLIMES[id] || (typeof PP_COMP !== 'undefined' && esDeRescate(id));
  const fxDe = id => PP_DIFICIL.fxDe(id, datosDe(id).fx);
  const hecho = S => S.falta.every(v => v <= 0);

  // El estado de una partida: la solución que falta (`falta`), lo que revienta cada toque (`E`) y lo que lleva el equipo
  function nuevaPartida(d, { equipo = [], racha = 0 } = {}, az = azarCero) {
    const N = d.lado * d.lado, ids = equipo.filter(esDeLista);
    const extra = d.tutorial ? 0 : Math.min(racha, PP_CFG.racha.max) + ids.reduce((a, id) => a + (fxDe(id).extra || 0), 0);
    return {
      az, d, n: d.lado, mask: d.mask, esp: PP_CAMALEON.copia(d.esp), ids, falta: d.need.slice(), toques: 0, gratis: 0, combo: 0, limite: d.limite + extra,
      carga: PP_SALTOS.alEmpezar(), saltos: 0, lista: [], miel: new Set(), saltaX: PP_SALTOS.factorDe(d),   // tablero grande, barra más larga (tarea 699)
      E: Array.from({ length: N }, (_, t) => (d.mask[t] ? ppEfecto(d.lado, d.mask, d.esp, t) : [])),
    };
  }

  // El toque que haría la lista (el mismo cálculo y el mismo azar que ppVorazLista), o null si ya no hay ninguno que revienten algo
  function eligeLista(S) {
    const { n, mask, esp, falta, E } = S, C = PP_COHETES;
    const vale = (ef, f) => (ef.some(j => f[j] > 0) ? C.valor(n, mask, esp, f, ef) : -Infinity);
    const v = E.map(ef => vale(ef, falta)), max = Math.max(...v);
    if (max === -Infinity) return null;
    let mejor = -Infinity, cands = [];
    for (let t = 0; t < E.length; t++) {
      if (v[t] !== max) continue;
      const despues = falta.slice(); C.aplica(n, mask, esp, despues, E[t]);
      let sig = 0; for (const ef of E) sig = Math.max(sig, vale(ef, despues));
      if (sig > mejor) { mejor = sig; cands = [t]; } else if (sig === mejor) cands.push(t);
    }
    return cands[Math.floor(S.az() * cands.length)];
  }

  // Aplica un toque: `apaga` es el de un compañero (no levanta cohetes)
  const aplica = (S, t, apaga) => PP_COHETES.aplica(S.n, S.mask, S.esp, S.falta, S.E[t], apaga);

  // Horas extra del Becario: con un combo múltiplo de `combo`, el siguiente toque no cuenta
  function combosEquipo(S) {
    const fx = S.ids.includes('becario') ? fxDe('becario') : null;
    if (fx && S.combo > 0 && S.combo % fx.combo === 0) S.gratis += fx.gratis;
  }

  // Tras cualquier toque, el tuyo o el de un amigo: cada barra suma lo reventado y, si se llena, ese amigo salta
  function tras(S, res) {
    if (hecho(S)) return;
    for (const id of S.ids) {
      const fx = fxDe(id);
      if (!fx.salta) continue;
      const s = PP_SALTOS.suma(S.carga[id], res.pops.length, PP_SALTOS.cada(fx.salta, S.saltaX));
      S.carga[id] = s.carga;
      if (s.salta) salta(S, fx);
    }
  }

  // Las burbujas a las que salta: las de su tipo (`prefiere`) que sigan arriba, al azar (ppSuyasDe y ppDestinosSalto, js/comun/mundos/regiones/aspas.js), o las que elige la lista
  function destinos(S, suyas, fx) {
    const suyos = ppDestinosSalto(baraja(suyas, S.az), fx.golpes, fx.mismo);
    return g => (g < suyos.length ? suyos[g] : eligeLista(S));
  }

  function salta(S, fx) {
    S.saltos++;
    const suyas = ppSuyasDe(S.esp, S.falta, fx, S.miel, S.mask, S.n);
    if (fx.miel && suyas.length) { S.miel.add(baraja(suyas, S.az)[0]); return; }   // Copita de Ambrosía: pega miel a una camaleona (no revienta nada)
    const donde = destinos(S, suyas, fx);
    let sube = false;
    for (let g = 0; g < fx.golpes && !hecho(S); g++) {
      const t = donde(g);
      if (t === null || t === undefined || !S.mask[t]) break;
      const res = aplica(S, t, true);
      if (!sube && res.pops.length + res.grietas.length >= 3) { sube = true; S.combo++; if (!hecho(S)) combosEquipo(S); }   // un salto sube el combo una vez
      tras(S, res);
    }
  }

  // El toque de la jugadora: gasta un toque (o el gratis), sube o rompe el combo y activa lo del equipo
  function toca(S, t) {
    const res = aplica(S, t, false);
    if (PP_CAMALEON.hay(S.esp)) PP_CAMALEON.tras(S.n, S.mask, S.esp, S.E, S.miel);   // las aspas camaleón cambian de cara con cada toque tuyo
    if (S.gratis > 0) S.gratis--; else S.toques++;
    S.lista.push(t);
    const golpes = res.pops.length + res.grietas.length;
    S.combo = golpes >= 3 ? S.combo + 1 : 0;
    if (hecho(S)) return;
    tras(S, res);
    if (!hecho(S) && golpes >= 3) combosEquipo(S);
  }

  // Una partida de pop-it de la lista. `sigue`: no se rinde al quedarse sin toques (para ver por cuánto se queda, como el robot sin ayudas).
  // Devuelve { gana, toques, limite, saltos (los de los amigos), carga (las barras al acabar), lista: los toques pagados en orden }
  function juega(d, { equipo = [], racha = 0, sigue = false } = {}, az = azarCero) {
    const S = nuevaPartida(d, { equipo, racha }, az);
    while (S.lista.length < TOPE_TOQUES && !hecho(S) && (sigue || S.toques < S.limite || S.gratis > 0)) {
      const t = eligeLista(S);
      if (t === null) break;
      toca(S, t);
    }
    return { gana: hecho(S) && S.toques <= S.limite, toques: S.toques, limite: S.limite, saltos: S.saltos, carga: S.carga, lista: S.lista };
  }

  // Los toques «netos» de una partida que el generador aún no ha convertido en nivel (no hay límite): los pagados menos los toques de
  // más que dan la racha y el equipo. Pasa el nivel con un límite L quien tiene neto <= L: es la tirada que ppConstruye usa para
  // poner el límite con cada equipo de ese mundo (PP_EQUIPOS_MUNDO, regiones/equipos-mundo.js) y sin racha (tarea 780)
  function toquesNetos(n, mask, need, esp, equipo, racha, az, mundo = 0) {   // `mundo` (desde 0): en las regiones 2 y 3 los que saltan piden más pops
    const r = juega({ lado: n, mask, need, esp, mundo, limite: 0, tutorial: false }, { equipo, racha, sigue: true }, az);
    return r.toques - r.limite;
  }

  return Object.freeze({ nuevaPartida, juega, toquesNetos });
})();

;
// Fans of Pop · el CALCULADOR DE TOQUES EXACTO para tableros grandes (tarea 152, nodo A14). ppOptimo (js/comun/mundos/niveles.js) busca
// por profundidad creciente y desde 7x7 lleno se rinde; este es un recubrimiento múltiple (elegir el menor multiconjunto de toques que
// deje cada burbuja j con al menos need[j] golpes) resuelto por ramificación y poda: se parte de la mejor solución conocida (los
// voraces y un voraz propio, sin toques sobrantes) y se baja de ahí. Se ramifica por una burbuja del frente (ppGrandeVivas) probando solo
// los toques no dominados (ppGrandeSinDominadas: es lo que más poda, de 10 a 100 veces menos nodos) y se recuerda el coste mínimo ya
// probado de cada estado (memo). La cota inferior de cada nodo es el mayor de: faltan/maxEfecto y el empaquetado de burbujas cuyos
// toques posibles no se pisan, sumando lo que le falta a cada una.
// Lógica pura (sin azar, reloj ni guardado): si se acaban los nodos, devuelve la mejor encontrada y `exacto: false`.
'use strict';
const PP_GRANDE_NODOS = 400000;
// lo que reviente cada toque y los toques que alcanzan a cada burbuja, a partir de `efecto(t)` (la lista de casillas que revienta t)
function ppGrandeTablas(N, mask, efecto, T = N) {   // T: cuántos toques hay (N casillas y, si hace falta, toques de más con otra cara: el aspa camaleón)
  const E = [], cr = [];
  for (let i = 0; i < T; i++) E[i] = i >= N || mask[i] ? efecto(i) : [];
  for (let i = 0; i < N; i++) cr[i] = [];
  for (let t = 0; t < T; t++) for (const j of E[t]) cr[j].push(t);
  return { E, cr };
}
const ppGrandeCubre = (E, need, toques) => {
  const f = need.slice();
  for (const t of toques) for (const j of E[t]) if (f[j] > 0) f[j]--;
  return f.every(x => x <= 0);
};
// voraz propio: el toque que más golpes baja (`dir` 1: gana el primero en empate, -1: el último)
function ppGrandeVoraz(E, need, dir) {
  const f = need.slice(), toques = [];
  for (;;) {
    let mejor = 0, mt = -1;
    for (let t = 0; t < E.length; t++) {
      let v = 0; for (const j of E[t]) if (f[j] > 0) v++;
      if (v > mejor || (v === mejor && v > 0 && dir < 0)) { mejor = v; mt = t; }
    }
    if (mt < 0) return toques;
    for (const j of E[mt]) if (f[j] > 0) f[j]--;
    toques.push(mt);
  }
}
// quita los toques que sobran (los que, sin ellos, sigue todo cubierto), probando de último a primero
function ppGrandeAfeita(E, need, toques) {
  const l = toques.slice();
  for (let k = l.length - 1; k >= 0; k--) {
    const sin = l.slice(0, k).concat(l.slice(k + 1));
    if (ppGrandeCubre(E, need, sin)) l.splice(k, 1);
  }
  return l;
}
// la mejor solución de salida: la más corta de las que cubren de verdad (las `semillas` de fuera pueden jugar con cohetes y no valer aquí)
function ppGrandeSalida(E, need, semillas) {
  const c = [ppGrandeVoraz(E, need, 1), ppGrandeVoraz(E, need, -1), ...semillas].filter(l => ppGrandeCubre(E, need, l)).map(l => ppGrandeAfeita(E, need, l));
  return c.reduce((a, b) => (b.length < a.length ? b : a));
}
// cota inferior: lo mayor entre faltan/maxE y el empaquetado de burbujas cuyos toques posibles no se pisan, sumando lo que le falta a
// cada una (un toque no alcanza a dos burbujas de esas). Se empaqueta primero por las que tienen menos toques. `vivas`: [casilla, nº de toques]
function ppGrandeCota(est, vivas, total) {
  const { cr, marca, falta } = est;
  const sello = ++est.sello;
  let paq = 0;
  for (let c = 1; c <= 9; c++) {
    for (const [i, k] of vivas) {
      if (k !== c) continue;
      let libre = true;
      for (const t of cr[i]) if (marca[t] === sello) { libre = false; break; }
      if (!libre) continue;
      paq += falta[i];
      for (const t of cr[i]) marca[t] = sello;
    }
  }
  return Math.max(Math.ceil(total / est.maxE), paq);
}
// una pasada por las burbujas vivas: total de golpes que faltan, la burbuja por la que se ramifica (la primera que falta; de las que están
// a una `ventana` de ella, la de menos toques: así la búsqueda avanza por el tablero como un frente y se repiten estados) y la lista para la cota
function ppGrandeVivas(est) {
  const { cr, falta, ventana } = est;
  const vivas = []; let total = 0, peor = -1, op = 99, first = 0;
  for (let i = 0; i < falta.length; i++) {
    if (falta[i] <= 0) continue;
    const k = cr[i].length;
    total += falta[i]; vivas.push([i, k]);
    if (peor < 0) { first = i; op = k; peor = i; } else if (i <= first + ventana && k < op) { op = k; peor = i; }
  }
  return { vivas, total, peor };
}
// de los toques que alcanzan a la burbuja elegida, los que no están dominados (otro revienta, de lo que aún falta, todo lo que revienta
// él y algo más, o lo mismo con menor número) y por el que más baja primero
function ppGrandeSinDominadas(est, toques) {
  const { E, falta } = est;
  const util = toques.map(t => E[t].filter(j => falta[j] > 0));
  const sirve = [];
  for (let a = 0; a < toques.length; a++) {
    let dom = false;
    for (let b = 0; b < toques.length && !dom; b++) {
      if (a === b || util[b].length < util[a].length) continue;
      if (util[b].length === util[a].length && b > a) continue;
      dom = util[a].every(j => util[b].includes(j));
    }
    if (!dom) sirve.push(a);
  }
  return sirve.sort((a, b) => util[b].length - util[a].length).map(a => toques[a]);
}
function ppGrandeRama(est, coste) {
  if (++est.nodos > est.tope) { est.cortado = true; return; }
  const { vivas, total, peor } = ppGrandeVivas(est);
  if (peor < 0) { est.mejor = est.camino.slice(); return; }
  if (coste + 1 >= est.mejor.length) return;   // ni un toque más cabe sin empatar
  if (coste + ppGrandeCota(est, vivas, total) >= est.mejor.length) return;
  const clave = String.fromCharCode(...est.falta), { E, cr, falta, memo } = est;
  const h = memo.get(clave);   // lo que ya se sabe que cuesta como poco acabar desde este estado
  if (h !== undefined && coste + h >= est.mejor.length) return;
  const presupuesto = est.mejor.length - coste;
  for (const t of ppGrandeSinDominadas(est, cr[peor])) {
    const bajo = [];
    for (const j of E[t]) if (falta[j] > 0) { falta[j]--; bajo.push(j); }
    est.camino.push(t);
    ppGrandeRama(est, coste + 1);
    est.camino.pop();
    for (const j of bajo) falta[j]++;
    if (est.cortado) return;
  }
  if (est.mejor.length - coste === presupuesto) memo.set(clave, presupuesto);   // nada mejor por aquí: acabar cuesta al menos eso
}
// El mínimo de toques de un tablero de n lados. `efecto(t)`: casillas que revienta tocar t (ppEfecto); `semillas`: soluciones de fuera
// que probar como cota de salida. Devuelve { toques, exacto }; `toques` nunca es peor que la mejor semilla que cubre.
function ppOptimoGrande(n, mask, need, efecto, semillas = [], tope = PP_GRANDE_NODOS, toques = n * n) {   // `toques`: de N en adelante, toques de más (js/comun/mundos/regiones/camaleon.js)
  const N = n * n, { E, cr } = ppGrandeTablas(N, mask, efecto, toques);
  const falta = need.map((x, i) => (mask[i] ? x : 0));
  const mejor = ppGrandeSalida(E, falta, semillas);
  const est = { E, cr, falta: falta.slice(), memo: new Map(), ventana: n >> 1, marca: new Int32Array(toques), sello: 0, camino: [], mejor, nodos: 0, tope, cortado: false, maxE: Math.max(1, ...E.map(e => e.length)) };
  ppGrandeRama(est, 0);
  return { toques: est.mejor, exacto: !est.cortado };
}

;
// Fans of Pop · LOS EQUIPOS DE CADA MUNDO (tarea 780): para cada mundo (del 1 al 30), varios equipos de 3 compañeros de los mundos ya pasados con los que el
// generador pone los toques (regiones/limite.js, ppQuienEs): el límite deja pasar con todos, así que cada nivel tiene varias maneras de ganarse. El primero es el que más ayuda.
// La escribe herramientas/pruebas/balance/pop/equipos-mundo.mjs: NO se edita a mano. Datos fijos, sin lógica.
'use strict';
const PP_EQUIPOS_MUNDO = Object.freeze([
  [[]],   // mundo 1
  [['bunny', 'becario']],   // mundo 2
  [['ceo', 'bunny', 'becario']],   // mundo 3
  [['ceo', 'bunny', 'copito'], ['ceo', 'copito', 'becario'], ['ceo', 'bunny', 'becario'], ['bunny', 'copito', 'becario']],   // mundo 4
  [['ceo', 'bunny', 'copito'], ['ceo', 'medusa', 'becario'], ['ceo', 'copito', 'medusa'], ['ceo', 'bunny', 'medusa'], ['ceo', 'copito', 'becario']],   // mundo 5
  [['algodon', 'ceo', 'copito'], ['algodon', 'bunny', 'medusa'], ['ceo', 'bunny', 'becario'], ['copito', 'becario', 'medusa'], ['algodon', 'ceo', 'bunny']],   // mundo 6
  [['algodon', 'ceo', 'copito'], ['algodon', 'bunny', 'medusa'], ['ceo', 'bunny', 'becario'], ['ceo', 'medusa', 'nubecita'], ['copito', 'medusa', 'becario']],   // mundo 7
  [['algodon', 'ceo', 'bunny'], ['algodon', 'copito', 'becario'], ['ceo', 'copito', 'medusa'], ['algodon', 'hada', 'medusa'], ['bunny', 'copito', 'hada']],   // mundo 8
  [['algodon', 'copito', 'ceo'], ['algodon', 'hada', 'bunny'], ['algodon', 'medusa', 'sirena'], ['ceo', 'hada', 'becario'], ['copito', 'bunny', 'becario']],   // mundo 9
  [['algodon', 'ceo', 'copito'], ['algodon', 'hada', 'bunny'], ['algodon', 'sirena', 'medusa'], ['ceo', 'hada', 'sirena'], ['ceo', 'bunny', 'medusa']],   // mundo 10
  [['astro', 'algodon', 'ceo'], ['astro', 'bunny', 'copito'], ['astro', 'medusa', 'sirena'], ['algodon', 'bunny', 'medusa'], ['algodon', 'copito', 'sirena']],   // mundo 11
  [['astro', 'algodon', 'copito'], ['astro', 'ceo', 'pulguita'], ['algodon', 'ceo', 'bunny'], ['algodon', 'pulguita', 'medusa'], ['astro', 'bunny', 'medusa']],   // mundo 12
  [['astro', 'algodon', 'zorroguadana'], ['astro', 'copito', 'ceo'], ['astro', 'pulguita', 'bunny'], ['algodon', 'copito', 'pulguita'], ['zorroguadana', 'ceo', 'pulguita']],   // mundo 13
  [['astro', 'algodon', 'copito'], ['astro', 'zorroguadana', 'gatitollovido'], ['astro', 'ceo', 'pulguita'], ['algodon', 'zorroguadana', 'pulguita'], ['algodon', 'ceo', 'gatitollovido']],   // mundo 14
  [['astro', 'algodon', 'zorroguadana'], ['astro', 'copito', 'ceo'], ['astro', 'gatitollovido', 'pulguita'], ['algodon', 'copito', 'gatitollovido'], ['zorroguadana', 'copito', 'pulguita']],   // mundo 15
  [['astro', 'zorroguadana', 'algodon'], ['astro', 'gatitollovido', 'ceo'], ['astro', 'pulguita', 'bunny'], ['zorroguadana', 'gatitollovido', 'pulguita'], ['zorroguadana', 'becario', 'ceo']],   // mundo 16
  [['astro', 'algodon', 'becario'], ['astro', 'ceo', 'gatitollovido'], ['astro', 'pulguita', 'copito'], ['algodon', 'ceo', 'pulguita'], ['algodon', 'gatitollovido', 'copito']],   // mundo 17
  [['astro', 'algodon', 'ceo'], ['astro', 'hada', 'zorroguadana'], ['algodon', 'zorroguadana', 'pulguita'], ['algodon', 'hada', 'zombifresa'], ['zorroguadana', 'ceo', 'bunny']],   // mundo 18
  [['algodon', 'zorroguadana', 'astro'], ['nubeolimpica', 'ceo', 'astro'], ['algodon', 'ceo', 'bunny'], ['zorroguadana', 'ceo', 'gatitollovido'], ['nubeolimpica', 'algodon', 'hada']],   // mundo 19
  [['algodon', 'zorroguadana', 'astro'], ['nubeolimpica', 'pocioncita', 'astro'], ['nubeolimpica', 'zorroguadana', 'copito'], ['nubeolimpica', 'algodon', 'ceo'], ['zorroguadana', 'ceo', 'pocioncita']],   // mundo 20
  [['reyconejo', 'astro', 'zorroguadana'], ['reyconejo', 'algodon', 'ceo'], ['astro', 'algodon', 'bunny'], ['reyconejo', 'bunny', 'copito'], ['zorroguadana', 'algodon', 'copito']],   // mundo 21
  [['reyconejo', 'astro', 'zorroguadana'], ['reyconejo', 'algodon', 'becario'], ['astro', 'algodon', 'bunny'], ['reyconejo', 'bunny', 'ceo'], ['zorroguadana', 'algodon', 'ceo']],   // mundo 22
  [['reyconejo', 'astro', 'zorroguadana'], ['reyconejo', 'algodon', 'copito'], ['astro', 'algodon', 'pocioncita'], ['reyconejo', 'pocioncita', 'bunny'], ['zorroguadana', 'algodon', 'bunny']],   // mundo 23
  [['pocioncita', 'reyconejo', 'astro'], ['reyconejo', 'zorroguadana', 'algodon'], ['nubeolimpica', 'hada', 'reyconejo'], ['zorroguadana', 'ceo', 'astro'], ['nubeolimpica', 'astro', 'algodon']],   // mundo 24
  [['dinogominola', 'reyconejo', 'zorroguadana'], ['nubeolimpica', 'reyconejo', 'astro'], ['zorroguadana', 'pocioncita', 'astro'], ['dinogominola', 'astro', 'algodon'], ['reyconejo', 'pocioncita', 'algodon']],   // mundo 25
  [['dinogominola', 'reyconejo', 'astro'], ['dinogominola', 'zorroguadana', 'becario'], ['nubeolimpica', 'zorroguadana', 'reyconejo'], ['hada', 'reyconejo', 'becario'], ['zorroguadana', 'hada', 'astro']],   // mundo 26
  [['nubeolimpica', 'reyconejo', 'astro'], ['dinogominola', 'reyconejo', 'zorroguadana'], ['reyconejo', 'hada', 'algodon'], ['dinogominola', 'astro', 'algodon'], ['hada', 'astro', 'zorroguadana']],   // mundo 27
  [['dinogominola', 'nubeolimpica', 'reyconejo'], ['dinogominola', 'ceo', 'astro'], ['nubeolimpica', 'pocioncita', 'astro'], ['pocioncita', 'ceo', 'reyconejo'], ['algodon', 'astro', 'reyconejo']],   // mundo 28
  [['dinogominola', 'aprendizmago', 'reyconejo'], ['nubeolimpica', 'zorroguadana', 'reyconejo'], ['dinogominola', 'nubeolimpica', 'astro'], ['aprendizmago', 'zorroguadana', 'astro'], ['dinogominola', 'zorroguadana', 'hada']],   // mundo 29
  [['dinogominola', 'aprendizmago', 'reyconejo'], ['dinogominola', 'nubeolimpica', 'astro'], ['nubeolimpica', 'zorroguadana', 'reyconejo'], ['aprendizmago', 'zorroguadana', 'astro'], ['dinogominola', 'hada', 'zorroguadana']],   // mundo 30
].map(equipos => Object.freeze(equipos.map(e => Object.freeze(e)))));

;
// Fans of Pop · MEDIR un tablero armado (tarea 614, nodo N7): el óptimo, las partidas simuladas y el límite de toques. Es la segunda mitad del generador:
// la primera (ppArma, js/comun/mundos/niveles.js) pone la forma, las burbujas especiales y el truco; esta mide ese tablero. Se separaron para que la región 3
// pueda saltarse esta parte (la lenta) con su tabla de medidas (regiones/r03-medidas.js y r04-medidas.js): ppNivelMedido arma el tablero elegido y pone el mínimo y el límite ya medidos.
// Lógica pura: el azar (`t.az`) y los datos del tablero llegan en `t`; no lee reloj, guardado ni pantalla.
'use strict';
// de los límites posibles (los toques de cada partida simulada), el que deja pasar a quien juega normal con la probabilidad más
// cercana a la curva `obj`; en un empate, el más generoso
function ppLimiteCercano(tiradas, obj, pasaCon) {
  let mejor = tiradas[0];
  for (const lim of new Set(tiradas)) {
    const d = Math.abs(pasaCon(lim) - obj), dm = Math.abs(pasaCon(mejor) - obj);
    if (d < dm || (d === dm && lim > mejor)) mejor = lim;
  }
  return mejor;
}
// quién mide el nivel (la lista desde el mundo 2) y con qué equipos: con `conEquipo` (la nueva dificultad, js/comun/partida/dificultad.js), salvo en los dos de entrada,
// los equipos de ese mundo (PP_EQUIPOS_MUNDO, regiones/equipos-mundo.js: varios, para que haya varias maneras de pasar; tarea 780), sin racha: la racha suma encima.
// `equipo` es el primero (el que más ayuda), el que se guarda en la ficha del nivel
function ppQuienEs(t, conEquipo) {
  const lista = ppQuienMide(t.g) === 'lista', tuto = t.l <= 2 && !t.dif;
  const equipos = conEquipo && lista && !tuto ? PP_EQUIPOS_MUNDO[t.m] || null : null;
  return { lista, tuto, equipos, equipo: equipos ? equipos[0] : null };
}
// las partidas de cada equipo del mundo: sus toques netos (los pagados menos los de más que da el equipo; una moneda resta un toque), repartidas a partes iguales
function ppTiradasEquipos(t, equipos, monedas) {
  const { n, mk, need, esp, az } = t, cada = Math.ceil(PP_CFG.generador.tiradasEquipo / equipos.length);
  return equipos.map(eq => Array.from({ length: cada }, () => PP_LISTA_EQUIPO.toquesNetos(n, mk, need, esp, eq, 0, az, t.m) - monedas));
}
// las partidas simuladas de quien juega normal: { tiradas: sus toques, porEquipo: con equipos, las de cada uno (si no, null) }
function ppTiradas(t, q, costo, monedas) {
  const { n, mk, need, esp, az } = t, G = PP_CFG.generador, tiradas = [];
  if (q.equipos) { const porEquipo = ppTiradasEquipos(t, q.equipos, monedas); return { tiradas: porEquipo.flat(), porEquipo }; }
  if (q.lista) for (let k = 0; k < G.tiradasLista; k++) tiradas.push(costo(ppVorazLista(n, mk, need, az, esp).toques));
  else for (let k = 0; k < G.tiradas; k++) tiradas.push(costo(ppVoraz(n, mk, need, az, 0.25, esp).toques));
  return { tiradas, porEquipo: null };
}
// con equipos, lo menos que hace falta para que CADA equipo del mundo gane en `pasaCadaEquipo` de sus partidas (varias maneras de pasar; tarea 780)
function ppLimiteEquipos(porEquipo) {
  const p = PP_CFG.generador.pasaCadaEquipo;
  return Math.max(...porEquipo.map(x => { const s = [...x].sort((a, b) => a - b); return s[Math.max(0, Math.ceil(p * s.length) - 1)]; }));
}
// quien no se despista nunca tiene que poder: tantos toques como su mejor partida (tarea #196); con equipo, la mejor de las partidas de la lista con equipo
function ppMejorPartida(t, q, tiradas, costo) {
  let mejor = q.equipo ? Math.min(...tiradas) : Infinity;
  if (!q.equipo) for (let k = 0; k < PP_CFG.generador.listas; k++) mejor = Math.min(mejor, costo(ppVoraz(t.n, t.mk, t.need, t.az, 0, t.esp).toques));
  return mejor;
}
// el límite: el que deja pasar a quien juega normal con la probabilidad más cercana a la curva (tarea #196)…
function ppLimiteDe(t, q, { tiradas, porEquipo }, costo, optL) {
  const { g, dif, m } = t, lista = q.lista, tuto = q.tuto;
  const base = ppBaseTope(m, optL, tiradas, lista && !q.equipo);   // desde dónde se cuenta el tope (js/comun/mundos/regiones/curva.js)
  const pasaCon = lim => tiradas.filter(x => x <= lim).length / tiradas.length;
  let limite = ppLimiteCercano(tiradas, ppObjetivo(g, dif), pasaCon);
  // …y nunca con más margen sobre el mínimo del que marca ppMargen, salvo en los dos de entrada de cada mundo, que son de bienvenida. Con equipo el límite
  // puede bajar del mínimo perfecto pero no de la mejor partida de la lista con equipo
  if (!tuto) limite = Math.min(limite, base + ppMargen(g, dif));
  if (!q.equipo) limite = Math.max(limite, optL + (tuto ? 2 : 0));
  // pero sin muros: si casi nadie lo pasaría, un toque más hasta llegar al suelo (más bajo en los difíciles y los jefes; la lista, sin muros por debajo del 35 %)…
  const suelo = lista ? 0.35 : ppEsDificil(g, dif) || ppEsJefe(g) || dif ? 0.15 : 0.25;
  while (pasaCon(limite) < suelo && limite < base + 4) limite++;
  // con equipos: que todos puedan, y el suelo: el equipo nunca hace más de la mitad del nivel (tarea 780; el 219 salía con 2 toques y un mínimo de 10)
  if (porEquipo) limite = Math.max(limite, ppLimiteEquipos(porEquipo), Math.ceil(optL * PP_CFG.generador.sueloEquipo));
  limite = Math.max(limite, ppMejorPartida(t, q, tiradas, costo), 1);   // con equipo, los toques netos pueden salir a 0 en un tablero muy pequeño: nunca menos de 1
  if (t.entrada) limite = optL + PP_CFG.primeros.sobra;   // los de entrada, con toques de sobra: no se pueden perder (tarea 684)
  return { limite, pasa: pasaCon(limite) };
}
// la ficha de un nivel de pop-it (lo que devuelve ppNivel)
function ppFicha(t, opt, limite, pasa, equipo) {
  const { g, dif, m, l } = t;
  return { g, dif, mundo: m, l, lado: t.n, mask: t.mk, need: t.need, esp: t.esp, opt, limite, pasa, amigos: !dif && PP_MUNDOS[m].amigos.includes(l) ? 1 : 0,
    equipo, mec: t.mec || null, jefe: ppEsJefe(g), dificil: ppEsDificil(g, dif), tutorial: !dif && ((m === 0 && l <= 2) || (m > 0 && l === 1)) };
}
// mide el tablero armado `t` (ppArma): el óptimo (exacto desde la región 2), las tiradas y el límite
function ppMide(t, conEquipo) {
  const { n, mk, need, esp } = t;
  if (t.mec) { const r = PP_MEC_MEDIR.mide(t), d = ppFicha(t, r.opt, r.limite, r.pasa, ppQuienEs(t, conEquipo).equipo); d.minimo = r.minimo; return d; }   // con mecánica de mundo el orden cuenta (mecanicas/medir.js)
  const opt = ppOptimo(n, mk, need, 80000, esp, t.m >= PP_MUNDOS_POR_REGION);
  // con monedas (región 3) una tirada vale su presupuesto inicial, no su longitud (regiones/moneda.js); sin ellas, su longitud
  const monedas = ppContarMonedas(esp), costo = monedas ? x => ppPresupuesto(n, mk, need, esp, x) : x => x.length;
  const q = ppQuienEs(t, conEquipo);
  const { limite, pasa } = ppLimiteDe(t, q, ppTiradas(t, q, costo, monedas), costo, costo(opt));
  return ppFicha(t, opt, limite, pasa, q.equipo);
}
// el nivel que dice la tabla de medidas (regiones/elecciones.js, ppMedida): el tablero elegido, sin medir. La solución `opt` es la del calculador rápido (sin
// búsqueda exacta): solo sirve a la pista y la manita; el mínimo de las estrellas (`minimo`), el límite y `pasa` son los de la tabla
function ppNivelMedido(g, dif, conEquipo, med) {
  const [m, l] = ppMundoDe(g), forma = med.forma ? ppFormasNuevo(m, ppLadoDe(PP_MUNDOS[m], l, dif))[med.k] : null;
  const t = ppArma(g, med.k, dif, forma), opt = t.mec ? PP_MEC_MEDIR.plan(t.n, t.mk, t.esp, t.need, PP_MEC.nueva(t.n, t.mk, t.mec)).toques : ppOptimo(t.n, t.mk, t.need, 80000, t.esp);
  const d = ppFicha(t, opt, med.limite, med.pasa, ppQuienEs(t, conEquipo).equipo);
  d.minimo = med.minimo;
  return d;
}

;
// Fans of Pop · NIVELES: los MUNDOS (fase 1 de la propuesta, 30-10-2026) y el GENERADOR de sus niveles. Cada nivel sale siempre
// igual (semilla = mundo y nivel), con una forma de tablero kawaii, sus burbujas dobles (mundo 2) y su límite de toques, que
// se calcula SOLO: se juega el nivel por dentro muchas veces como lo haría quien juega normal y se deja el margen justo
// para que lo pase con la probabilidad que marca la curva de dificultad (dientes de sierra: en difícil y pesadilla, uno difícil cada 5, luego respiro).
// También el «óptimo»: el mínimo de toques posible (las 3 estrellas), buscado de verdad, no adivinado.
// MUNDOS 3 A 6 (fase 5, 30-10-2026, «que la dificultad vaya en aumento tipo Candy Crush»): cada mundo trae una burbuja nueva y
// mantiene las de antes (dobles con nata, de HIELO que solo revientan si las tocas a ellas, CONCHAS que al tocarlas solo
// revientan ellas y TRIPLES con cereza), los tableros crecen hasta 6x6 y el margen de toques sobre el mínimo se va comiendo:
// en los primeros mundos sobran 2 o 3 toques; en los últimos hay que encontrar la solución perfecta o casi (`ppMargen`).
// AFINADO CON EL ROBOT (tarea #196, ADR 169): 200 partidas simuladas, el límite más cercano a la curva, bienvenida en los dos primeros
// niveles de cada mundo y nunca un muro (herramientas/pruebas/balance/pop/ lo mide).
// LOS DATOS de los mundos ya no están aquí: viven en js/regiones/ (10 regiones de 10 mundos).
// MODO DIFÍCIL (Daniel, 30-10-2026): al ganar al jefe de un mundo se abre ese mundo en difícil: otros 20 niveles con tableros
// más grandes desde el principio, menos toques de sobra, más nata (en los mundos que la tienen) y el fondo de noche (`dif`).
'use strict';
// --- los mundos: los datos de cada mundo están en js/regiones/ (r01-dulce-hogar.js, ...); PP_REGIONES y ppRegistraRegion, en js/comun/mundos/regiones/regiones.js ---
const PP_MUNDOS = ppCierraRegiones();
// qué revienta un toque en t: ella y sus 4 vecinas, salvo las de HIELO (solo se revientan tocándolas a ellas) y salvo que t sea
// una CONCHA (al tocarla solo se revienta ella). `esp`: 0 normal, 1 hielo, 2 concha (sin `esp`, el pop-it puro de siempre)
// 3 cohete (su cruz, como una normal; al reventar levanta su fila: js/comun/dibujo/cohetes.js, tarea 349), 4 burbujeante (un cuadrado de 3x3) y
// 5 pétalo (su columna entera), mundos 7 a 10. Las de hielo solo las revienta un toque suyo, también con estos.
const PP_ESP = { hielo: 1, concha: 2, cohete: 3, burbujas: 4, petalo: 5, aspa: 6, aspaHielo: 7, aspaGrande: 8, aspaLarga: 9, camaleon: 10, camaleonCruz: 11, moneda: 12, planeta: 13, agujeroRosa: 14, agujeroMenta: 15, gigante: 16 };   // 6 a 11, las aspas de la región 2: qué revienta cada una, ppAspa (regiones/trucos.js) y ppEfectoAspa (regiones/aspas.js)
// el pétalo (5: su columna entera) y el burbujeante (4: un cuadrado de 3x3) de los mundos 7 a 10
function ppEfectoPetalo(n, mask, t, e) {
  const x0 = t % n, y0 = (t - x0) / n, v = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dentro = e === 5 ? x === x0 : Math.abs(x - x0) <= 1 && Math.abs(y - y0) <= 1;
    if (dentro && mask[y * n + x]) v.push(y * n + x);
  }
  return v;
}
function ppEfecto(n, mask, esp, t) {
  const e = esp ? esp[t] : 0;
  if (e === 2) return [t];
  if (e === PP_ESP.gigante) return ppGiganteCeldas(n, esp, t);   // tocar la gigante la golpea solo a ella (regiones/gigante.js)
  let v;
  if (e >= PP_ESP.aspa && e <= PP_ESP.camaleonCruz) v = ppEfectoAspa(n, mask, esp, t);   // las aspas son de 6 a 11 (la moneda, 12, revienta como una normal)
  else if (e >= 4 && e < PP_ESP.aspa) v = ppEfectoPetalo(n, mask, t, e);
  else if (e === PP_ESP.planeta) v = ppEfectoPlaneta(n, mask, t);   // el planeta con anillo de la región 4 (regiones/espacio.js)
  else v = esp ? [...new Set(ppCruz(n, mask, t).concat(ppSaltaAgujeros(n, mask, esp, t)))] : ppCruz(n, mask, t);   // y la cruz que sale por el agujero gemelo (regiones/espacio.js), sin repetir casilla si los dos agujeros están cerca
  return esp ? ppGiganteEntera(n, esp, v.filter(j => j === t || !ppEsHielo(esp[j]))) : v;
}
const PP_TOTAL_NIVELES = PP_MUNDOS.reduce((a, m) => a + m.niveles, 0);
// nivel global (0, 1, 2…) → [mundo, nivel dentro del mundo empezando en 1]
function ppMundoDe(g) { let m = 0; while (m < PP_MUNDOS.length - 1 && g >= PP_MUNDOS[m].niveles) { g -= PP_MUNDOS[m].niveles; m++; } return [m, g + 1]; }
const ppEsJefe = g => { const [m, l] = ppMundoDe(g); return l === PP_MUNDOS[m].niveles; };
// cada quinto nivel que no es el jefe. Es «difícil» solo en difícil y pesadilla: en fácil (sin `dif` o 0) es un nivel normal
const ppEsDeCinco = g => ppMundoDe(g)[1] % 5 === 0 && !ppEsJefe(g);
const ppEsDificil = (g, dif) => !!dif && ppEsDeCinco(g);

// --- formas de tablero: PP_FORMAS y PP_FORMAS_MUNDO, en js/comun/dibujo/formas.js ---
// --- semilla: cada nivel sale siempre igual ---
function ppAzar(semilla) { let s = semilla >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// --- el pop-it puro: tocar i revienta (o resquebraja, si es doble) i y sus vecinas que sigan arriba ---
function ppCruz(n, mask, i) {
  const x = i % n, y = (i - x) / n, v = [i];
  if (x > 0) v.push(i - 1); if (x < n - 1) v.push(i + 1); if (y > 0) v.push(i - n); if (y < n - 1) v.push(i + n);
  const w = v.filter(j => mask[j]);
  if (mask[i] & (PP_TUNEL.fila | PP_TUNEL.columna)) for (const j of ppVecinasTunel(n, mask, i)) if (!w.includes(j)) w.push(j);   // el túnel de la región 3 (regiones/tunel.js)
  return w;
}
// el mínimo de toques para dejar a 0 todas las burbujas (`need` = cuántos golpes le faltan a cada una). Búsqueda en profundidad
// creciente: se elige la burbuja con menos formas de alcanzarla y se prueba cada toque que la alcanza. Devuelve la lista de toques.
function ppOptimo(n, mask, need, tope = 80000, esp = null, exacto = false) {   // `exacto`: si la búsqueda se rinde, el mínimo de verdad en vez del voraz (regiones 2 en adelante; la región 1 tiene sus óptimos fijados)
  if (PP_CAMALEON.hay(esp)) return PP_CAMALEON.optimo(n, mask, need, esp);   // con aspas camaleón el orden de los toques cuenta (regiones/camaleon.js)
  const N = n * n, efecto = [], cruces = [];   // efecto[t]: lo que revienta tocar t · cruces[j]: los toques que alcanzan a j
  const neto = ppHayGigante(esp) ? ppGiganteDescuenta(n, mask, need, esp) : need;   // lo que salpicarán las gigantes ya está hecho
  for (let i = 0; i < N; i++) { efecto[i] = mask[i] ? ppEfecto(n, mask, esp, i) : []; cruces[i] = []; }
  for (let t = 0; t < N; t++) for (const j of efecto[t]) cruces[j].push(t);
  const bajaMax = ppHayEspacio(esp) || ppHayGigante(esp) ? Math.max(5, ...efecto.map(e => e.length)) : 5;   // lo que más baja un toque (regiones 1 a 3: siempre 5)
  const falta = neto.slice(), camino = [];
  let nodos = 0;
  function busca(prof) {   // undefined = no hay solución con esa profundidad; null = búsqueda demasiado larga
    if (++nodos > tope) return null;
    let peor = -1, op = 99, total = 0;
    for (let i = 0; i < N; i++) if (falta[i] > 0) { total += falta[i]; if (cruces[i].length < op) { op = cruces[i].length; peor = i; } }
    if (peor < 0) return camino.slice();
    if (prof === 0 || Math.ceil(total / bajaMax) > prof) return undefined;   // un toque baja como mucho 5 golpes (más con un planeta)
    for (const t of cruces[peor]) {   // los toques que alcanzan a esa burbuja son los de su propia cruz
      const bajo = [];
      for (const j of efecto[t]) if (falta[j] > 0) { falta[j]--; bajo.push(j); }
      camino.push(t);
      const r = busca(prof - 1);
      camino.pop();
      for (const j of bajo) falta[j]++;
      if (r !== undefined) return r;
    }
    return undefined;
  }
  for (let prof = 0; prof <= N * 2; prof++) {
    const r = busca(prof);
    if (r) return PP_COHETES.conCohetes(n, mask, need, esp, r);   // con cohetes, en un orden que no levante nada (js/comun/dibujo/cohetes.js)
    if (r === null && !exacto) return ppVoraz(n, mask, need, () => 0.5, 0, esp).toques;   // demasiado grande: el voraz como cota
    if (r === null) return PP_COHETES.conCohetes(n, mask, need, esp, ppOptimoGrande(n, mask, neto, i => ppEfecto(n, mask, esp, i), [ppVoraz(n, mask, need, () => 0.5, 0, esp).toques]).toques);   // demasiado grande: ramificación y poda (js/comun/mundos/regiones/optimo-grande.js)
  }
  return [];
}
// cómo juega quien juega normal: toca donde más revienta (a veces se despista y toca otra que también revienta algo)
function ppVoraz(n, mask, need, azar, despiste = 0, esp = null) {
  const falta = need.slice(), toques = [], N = n * n, cam = PP_CAMALEON.hay(esp);
  if (cam) esp = esp.slice();   // las camaleonas cambian de cara con cada toque: se juega sobre una copia
  const E = Array.from({ length: N }, (_, t) => (mask[t] ? ppEfecto(n, mask, esp, t) : []));   // lo que revienta cada toque, una vez (tarea #196: el generador simula 200 partidas)
  for (let g = 0; g < 200; g++) {
    let mejor = 0, cands = [];
    const buenas = [];
    for (let t = 0; t < N; t++) {
      if (!mask[t]) continue;
      let v = 0; for (const j of E[t]) if (falta[j] > 0) v++;
      if (v > 0) buenas.push(t);
      if (v > mejor) { mejor = v; cands = [t]; } else if (v === mejor && v > 0) cands.push(t);
    }
    if (!mejor) break;
    const lista = azar() < despiste ? buenas : cands;
    const t = lista[Math.floor(azar() * lista.length)];
    PP_COHETES.aplica(n, mask, esp, falta, E[t]);   // con los cohetes, que levantan su fila (js/comun/dibujo/cohetes.js): quien juega normal no los ve venir
    toques.push(t);
    if (cam) PP_CAMALEON.tras(n, mask, esp, E);
  }
  return { toques };
}
// cómo juega quien piensa (la «lista» del robot de dificultad; tarea #353, ADR 214): entre los toques que más revientan, el que deja
// mejor el siguiente (empates, al azar); nunca se despista. Con ella se ponen los toques desde el mundo 2: una persona juega así.
// Ve los cohetes: un toque vale lo que revienta menos lo que levanta (PP_COHETES.valor, js/comun/dibujo/cohetes.js)
function ppVorazLista(n, mask, need, azar, esp = null) {
  const falta = need.slice(), toques = [], N = n * n, cam = PP_CAMALEON.hay(esp);
  if (cam) esp = esp.slice();   // como ppVoraz: las camaleonas cambian de cara con cada toque
  const E = Array.from({ length: N }, (_, t) => (mask[t] ? ppEfecto(n, mask, esp, t) : []));
  const vale = (ef, f) => (ef.some(j => f[j] > 0) ? PP_COHETES.valor(n, mask, esp, f, ef) : -Infinity);
  for (let g = 0; g < 200; g++) {
    const v = E.map(ef => vale(ef, falta)), max = Math.max(...v);
    if (max === -Infinity) break;
    let mejor = -Infinity, cands = [];
    for (let t = 0; t < N; t++) {
      if (v[t] !== max) continue;
      const despues = falta.slice(); PP_COHETES.aplica(n, mask, esp, despues, E[t]);
      let sig = 0; for (const ef of E) sig = Math.max(sig, vale(ef, despues));
      if (sig > mejor) { mejor = sig; cands = [t]; } else if (sig === mejor) cands.push(t);
    }
    const t = cands[Math.floor(azar() * cands.length)];
    PP_COHETES.aplica(n, mask, esp, falta, E[t]);
    toques.push(t);
    if (cam) PP_CAMALEON.tras(n, mask, esp, E);
  }
  return { toques };
}
// (la curva, ppQuienMide, ppObjetivo y ppMargen: js/comun/mundos/regiones/objetivo.js)
// --- el nivel g: forma, burbujas especiales, óptimo y límite de toques ---
// Se prueban varias formas y repartos de dobles (6, salvo en el tutorial) y se queda la que más se acerca a la curva.
// (medir el tablero armado: ppMide, ppLimiteDe…, js/comun/mundos/regiones/limite.js)
const PP_CACHE_NIVEL = {};
// la forma (máscara) del nivel: la forzada, o la que toca por el modo, el mundo y el nivel
function ppMascara(g, m, l, lado, dif, forzada, az, entrada) {
  let mask;
  if (entrada) mask = entrada;
  else if (forzada && forzada.length === lado) mask = forzada;
  else if (dif) { const f = ppEsJefe(g) ? [PP_FORMAS[lado][lado === 5 ? (m === 0 ? 3 : 5) : 5]] : PP_FORMAS[lado]; mask = f[Math.floor(az() * f.length)]; }   // jefe difícil: estrella o marco
  else if (ppEsJefe(g)) mask = (ppFormasMundo(m, lado) || PP_FORMAS[lado])[0];   // jefe: la forma estrella del mundo
  else if (ppFormasMundo(m, lado) && az() < 0.7) { const f = ppFormasMundo(m, lado); mask = f[Math.floor(az() * f.length)]; }   // las formas del mundo (conchas y peces en la Playa…)
  else { const f = PP_FORMAS[lado]; mask = f[Math.floor(az() * f.length)]; }
  return mask;
}
// arma el tablero del nivel g (forma, especiales y truco de la región) sin medirlo; devuelve lo que ppMide necesita, con el azar `az` por donde iba
function ppArma(g, intento, dif = false, forzada = null) {   // `forzada`: una forma concreta (ver ppNivel)
  const [m, l] = ppMundoDe(g), M = PP_MUNDOS[m], az = ppAzar(1000 * (m + 1) + l * 37 + 11 + intento * 7919 + (dif ? 500009 : 0));
  // el tamaño crece a lo largo del mundo, de M.lado[0] a M.lado[1] (en difícil, el grande casi desde el principio)
  const entrada = !dif && m === 0 ? PP_CFG.primeros.formas[l - 1] : null;   // niveles 1 a 3 del Jardín: su forma fija, de 3, 4 y 4 toques (tarea 684)
  const lado = entrada ? entrada.length : ppLadoDe(M, l, dif);   // (js/comun/mundos/regiones/elecciones.js)
  const mask = ppMascara(g, m, l, lado, dif, forzada, az, entrada);
  const n = lado, N = n * n, mk = new Uint8Array(N), need = new Array(N).fill(0), esp = new Uint8Array(N);
  mask.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === '#') { mk[y * n + x] = 1; need[y * n + x] = 1; } }));
  // las burbujas especiales del mundo: cada vez más a lo largo del mundo. En el primer nivel del mundo solo dos de la NUEVA, para aprender
  const total = mk.reduce((a, b) => a + (b ? 1 : 0), 0), sitios = shuffle([...Array(N).keys()].filter(i => mk[i]), az);
  let k = 0;
  const pon = (tipo, cuantas) => { for (let c = 0; c < cuantas && k < sitios.length; c++, k++) { const i = sitios[k]; if (tipo === 'doble') need[i] = 2; else if (tipo === 'monedaDoble') { esp[i] = PP_ESP.moneda; need[i] = 2; } else if (tipo === 'triple') need[i] = 3; else esp[i] = PP_ESP[tipo]; } };
  const extra = dif ? 0.1 : 0;
  if (l === 1 && !dif && M.nueva) pon(M.nueva, 2);
  else if (l === 1 && !dif && m === 1) pon('doble', 2);
  else {
    for (const [tipo, [d0, d1]] of Object.entries(M.esp)) pon(tipo, Math.round(total * (d0 + extra + (d1 - d0) * (l / M.niveles))));
    // `pocas` (región 3, tarea 730): unas pocas piezas contadas, de c0 a c1 a lo largo del mundo y las mismas en difícil, para que un compañero sirva desde su mundo
    for (const [tipo, [c0, c1]] of Object.entries(M.pocas || {})) pon(tipo, Math.round(c0 + (c1 - c0) * (l / M.niveles)));
  }
  const tablero = { n, mk, need, esp, mr: ppMundoEnRegion(m), l, niveles: M.niveles, az, aspas: M.aspas, tunel: M.tunel, gemelos: M.gemelos };
  ppAplicaTruco(ppTrucoDeMundo(m), tablero);   // el truco de la región (js/comun/mundos/regiones/trucos.js; los sin programar no hacen nada)
  const hayEsp = esp.some(v => v);
  const espArg = hayEsp ? esp : null;
  return { g, dif, m, l, n, mk, need, esp: espArg, mec: tablero.mec || null, az, entrada: !!entrada };
}
// los tipos de `pocas` del mundo M que están en el tablero (`esp`, o null): Lola los explica la primera vez (ppTutorialesPocas, mundos/habilidades-niveles.js)
const ppPocasEn = (M, esp) => (esp ? Object.keys((M && M.pocas) || {}).filter(tipo => esp.includes(PP_ESP[tipo])) : []);
function ppConstruye(g, intento, dif = false, forzada = null, conEquipo = false) { return ppMide(ppArma(g, intento, dif, forzada), conEquipo); }   // `conEquipo`: mide con equipo y racha (nueva dificultad)
// NIVELES DUELO (Daniel, 30-10-2026: «es demasiado fácil incluso en difícil», y eligió la mezcla): los jefes y, en difícil y
// pesadilla, los niveles difíciles (uno de cada cinco) son un DUELO NIM contra el rival del mundo, en la forma de tablero del nivel: por turnos, cada uno
// revienta las que quiera de UNA fila y pierde quien revienta la última (js/comun/nim/nimnivel.js). El rival juega perfecto salvo cuando
// se despista (`fallo`), cada vez menos de un mundo a otro; el jefe es el CEO. Las burbujas son todas normales.
const PP_RIVALES = ['bunny', 'becario', 'lola', 'cofre', 'becario', 'ceo', 'bunny', 'lola', 'cofre', 'ceo'];
const ppEsNim = (g, dif) => ppEsDificil(g, dif) || ppEsJefe(g);
// el rival del jefe del mundo m: su jefe disfrazado si lo tiene (desde la región 2, PP_JEFES), si no el jefazo de su región si m es el último
// mundo de ella (el CEO espacial en la región 1), si no el CEO
function ppRivalJefe(m) { const j = PP_JEFES.delFondo(PP_MUNDOS[m].fondo), r = ppRegionDeMundo(m); return j ? j.id : (r && r.ultimo && r.region.jefazo) || 'ceo'; }
function ppNivelNim(g, dif) {
  const [m, l] = ppMundoDe(g), M = PP_MUNDOS[m], az = ppAzar(7000 * (m + 1) + l * 53 + (dif ? 900001 * dif : 0)), jefe = ppEsJefe(g);
  const lado = Math.min(6, Math.max(4, M.lado[1] - (jefe ? 0 : 1) + (dif ? 1 : 0)));   // el difícil, un poco más pequeño que el jefe
  const f = (ppFormasMundo(m, lado) || PP_FORMAS[lado]), regla = ppDcRegla(m, jefe);   // la regla del duelo (js/comun/nim/duelo-cruz.js)
  const mask = regla && regla !== 'filas' ? ppDcForma(m, az) : jefe ? f[0] : f[Math.floor(az() * f.length)];
  const n = mask.length, N = n * n, mk = new Uint8Array(N), need = new Array(N).fill(0);
  mask.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === '#') { mk[y * n + x] = 1; need[y * n + x] = 1; } }));
  // Daniel (31-10-2026: «son muy difíciles»): al principio el rival falla casi siempre y endurece mundo a mundo hasta el CEO
  let fallo = jefe ? Math.max(0.05, 0.6 - 0.11 * m) : Math.max(0.1, 0.8 - 0.13 * m);
  if (dif === 2) fallo = 0.02;   // pesadilla: el rival casi nunca se equivoca
  else if (dif) fallo = Math.max(0.02, fallo * 0.5);
  return ppDmNivel({ g, dif, mundo: m, l, lado: n, mask: mk, need, esp: null, opt: [], limite: 99, pasa: 1, amigos: 0, jefe, dificil: !jefe, tutorial: false,
    nim: ppNimDe(jefe ? ppRivalJefe(m) : PP_RIVALES[m % PP_MUNDOS_POR_REGION], fallo, regla, m, dif) }, m, az);   // la manía del jefe (js/comun/nim/duelo-manias-nivel.js)
}
// lo del duelo: el rival y su `fallo`; con regla (la escalera de duelos), además esa regla y cuántas jugadas ve (`vista`)
function ppNimDe(rival, fallo, regla, m, dif) {
  return regla ? { rival, fallo, regla, vista: ppDcVista(rival, m, dif) } : { rival, fallo };
}
// MODO PESADILLA (Daniel, 31-10-2026: «muy difícil, con fondo rojo, con el modo de juego del primer boceto»): se abre al ganar el
// difícil de un mundo. Es el «Lights Out» del primer prototipo: tocar una burbuja le da la vuelta a ella y a sus cuatro vecinas (las
// levantadas se hunden y LAS HUNDIDAS VUELVEN A SUBIR); hay que dejarlas todas hundidas. Sin burbujas especiales. El tablero se
// desordena desde el resuelto con `k` toques distintos, así que siempre tiene solución con esos k (las 3 estrellas) y el límite deja
// uno de margen (dos en el primero de cada cinco). Los difíciles y el jefe son duelos, con el rival casi perfecto.
// `dif`: 0 fácil, 1 difícil, 2 pesadilla. La clave del nivel lleva delante 'd' (difícil) o 'p' (pesadilla).
const ppPrefijo = dif => (dif === 2 ? 'p' : dif ? 'd' : '');
function ppNivelPesadilla(g) {
  const [m, l] = ppMundoDe(g), M = PP_MUNDOS[m], az = ppAzar(31000 * (m + 1) + l * 101 + 7), jefe = ppEsJefe(g);
  const lado = Math.min(6, Math.max(4, M.lado[1] - (l <= 7 ? 1 : 0)));
  const f = ppFormasMundo(m, lado) || PP_FORMAS[lado], reg = PP_PES_REGLA.de(m);   // la regla de este mundo (regiones/pesadilla-reglas.js)
  const mask = f[Math.floor(az() * f.length)];
  const n = lado, N = n * n, mk = new Uint8Array(N), up = new Array(N).fill(0);
  mask.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === '#') mk[y * n + x] = 1; }));
  const celdas = shuffle([...Array(N).keys()].filter(i => mk[i]), az);
  const k = Math.min(Math.floor(celdas.length / 2), 3 + Math.floor(l / 3) + m);   // cuántos toques hacen falta: crece con el nivel y el mundo
  let opt = celdas.slice(0, k);
  for (const t of opt) for (const j of ppAfectaLO(reg, n, mk, t)) up[j] ^= 1;
  if (!up.some(v => v)) { const t = celdas[k]; opt.push(t); for (const j of ppAfectaLO(reg, n, mk, t)) up[j] ^= 1; }
  if (reg) opt = PP_PES_REGLA.minimo(n, mk, up, reg, opt);   // las reglas del Valle pegan a muchas a la vez: el mínimo de verdad, no los k que se tocaron al desordenar (estrellas y límite)
  const limite = opt.length + (l % 5 === 1 ? 2 : 1);
  return { g, dif: 2, mundo: m, l, lado: n, mask: mk, need: up, esp: null, opt, limite, pasa: 1, amigos: 0, jefe, dificil: ppEsDificil(g, 2), tutorial: false, lo: true, reg };
}
// la solución de un tablero «Lights Out» desde cualquier estado (para la pista y los amigos tras un martillo o una bomba): eliminación
// de Gauss con XOR sobre las burbujas de la forma. null si ese estado ya no tiene solución.
function ppResuelveLO(n, mask, up, reg = null) {
  const vars = [...Array(n * n).keys()].filter(i => mask[i]), idx = new Map(vars.map((v, k) => [v, k])), V = vars.length;
  const filas = vars.map(i => { const r = new Uint8Array(V + 1); r[V] = up[i] ? 1 : 0; return r; });   // la fila de cada burbuja: qué toques la dan la vuelta
  vars.forEach((t, c) => { for (const j of ppAfectaLO(reg, n, mask, t)) filas[idx.get(j)][c] = 1; });   // (no es simétrica con la regla del damero)
  let fila = 0; const piv = [];
  for (let c = 0; c < V && fila < V; c++) {
    let p = fila; while (p < V && !filas[p][c]) p++;
    if (p === V) continue;
    [filas[fila], filas[p]] = [filas[p], filas[fila]];
    for (let r = 0; r < V; r++) if (r !== fila && filas[r][c]) for (let k = c; k <= V; k++) filas[r][k] ^= filas[fila][k];
    piv.push(c); fila++;
  }
  for (let r = fila; r < V; r++) if (filas[r][V]) return null;
  const sol = [];
  piv.forEach((c, r) => { if (filas[r][V]) sol.push(vars[c]); });
  return sol;
}
// (ppHuella, ppHuellasAntes, ppDescarta y ppNivelNuevo, lo de no repetir tableros: js/comun/mundos/niveles-sin-repetir.js)
// Con la nueva dificultad (js/comun/partida/dificultad.js) el generador mide con equipo y racha (`conEquipo`, siempre cierto aquí; ppConstruye aún guarda el camino viejo)
function ppNivel(g, dif = false) {
  const conEquipo = true, clave = ppPrefijo(dif) + g;
  if (PP_CACHE_NIVEL[clave]) return PP_CACHE_NIVEL[clave];
  if (ppEsNim(g, dif)) return (PP_CACHE_NIVEL[clave] = ppNivelNim(g, dif));
  if (dif === 2) return (PP_CACHE_NIVEL[clave] = ppNivelPesadilla(g));
  const med = ppMedida(g, dif);   // regiones 3 y 4: el tablero elegido y su mínimo y límite ya medidos (regiones/elecciones.js y r03-medidas.js, r04-medidas.js)
  if (med) return (PP_CACHE_NIVEL[clave] = ppNivelMedido(g, dif, conEquipo, med));
  const el = ppEleccion(g, dif, conEquipo);   // región 2: la elección ya guardada (regiones/elecciones.js): solo se construye ese candidato
  if (el) return (PP_CACHE_NIVEL[clave] = ppNivelElegido(g, dif, conEquipo, el));
  const obj = ppObjetivo(g, dif), intentos = obj >= 1 ? 1 : 6, vistas = ppHuellasAntes(g, dif);
  let mejor = null, repetido = null;
  for (let k = 0; k < intentos; k++) {
    const d = ppConstruye(g, k, dif, null, conEquipo);
    if (ppDescarta(d, vistas)) { repetido = repetido || d; continue; }
    if (!mejor || Math.abs(d.pasa - obj) < Math.abs(mejor.pasa - obj)) mejor = d;
  }
  return (PP_CACHE_NIVEL[clave] = mejor || ppNivelNuevo(g, dif, vistas, conEquipo) || repetido);
}
// el primer nivel global de un mundo
function ppInicioMundo(m) { let g = 0; for (let k = 0; k < m; k++) g += PP_MUNDOS[k].niveles; return g; }

;
// Fans of Pop · NIVELES SIN REPETIR: la huella de un tablero, las de los niveles anteriores de su mundo y cómo se busca uno nuevo cuando todos
// los intentos del generador (js/comun/mundos/niveles.js, ppNivel) salen repetidos. Funciones que usa ppNivel al pedir un nivel.
'use strict';
// la huella de un tablero: dos niveles con la misma se ven y se juegan igual
const ppHuella = d => d.lado + '|' + d.mask.join('') + '|' + d.need.join('') + '|' + (d.esp ? d.esp.join('') : '');
// ¿se descarta este tablero si hay otro? Uno que ya ha salido en el mundo, o uno que se gana de UN toque (tarea 684: la cruz del antiguo nivel 1 quedó libre
// al cambiar los niveles de entrada y volvía en el nivel 4)
const ppDescarta = (d, vistas) => vistas.has(ppHuella(d)) || d.opt.length < 2;
// las huellas de los tableros de pop-it que el nivel g no puede repetir, de su mundo y modo (los duelos y la pesadilla van aparte): los anteriores.
// En fácil, los niveles 5, 10 y 15 fueron duelos y llegaron después: no cuentan para los demás (que así no cambian de tablero) y son ellos los que
// evitan a todos los demás del mundo, anteriores y posteriores, y a los de cinco anteriores. Los demás nunca miran a uno de cinco: no hay recursión
function ppHuellasAntes(g, dif) {
  const [m] = ppMundoDe(g), ini = ppInicioMundo(m), vistas = new Set(), tardio = k => !dif && ppEsDeCinco(k), yo = tardio(g);
  const fin = yo ? ini + PP_MUNDOS[m].niveles : g;
  for (let k = ini; k < fin; k++) {
    if (k === g || ppEsNim(k, dif) || (tardio(k) && !(yo && k < g))) continue;
    vistas.add(ppHuella(ppNivel(k, dif)));
  }
  return vistas;
}
// De los intentos se queda el que más se acerca a la curva, pero NUNCA un tablero que ya ha salido en ese mundo (ppHuellasAntes) (Daniel,
// 17-11-2026: en el Jardín, sin burbujas especiales, el 1 era igual al 3 y el 2 al 4). Si todos los intentos están repetidos,
// va probando una a una las formas del mundo, las de siempre y las de reserva (PP_FORMAS_EXTRA) hasta dar con una nueva.
function ppNivelNuevo(g, dif, vistas, conEquipo) {
  const [m] = ppMundoDe(g), lado = ppConstruye(g, 0, dif, null, conEquipo).lado;
  const formas = ppFormasNuevo(m, lado);
  for (let k = 0; k < formas.length; k++) { const d = ppConstruye(g, k, dif, formas[k], conEquipo); if (!ppDescarta(d, vistas)) return d; }
  return null;
}

;
// Fans of Pop · ESTILO POR MUNDO (dominio): qué burbujas y qué bandeja tiene cada mundo (tarea #110). La muestra es la Pastelería:
// burbujas de macaron sobre un tablero de galleta; la Heladería, bolas de helado sobre vainilla; el Jardín prueba el botón de silicona con caritas variadas. Todo son datos congelados y funciones puras (sin reloj, azar, SAVE ni dibujo): el
// dibujo lo hacen pintar.js y bandeja.js. Siempre activo (flag retirado el 01-12-2026).
'use strict';
// Por índice del mundo en PP_MUNDOS (datos en js/regiones/): `ESTILO_BASE` lleva lo hecho por código (0 = Jardín, 1 = Pastelería, 2 = Heladería) y `PP_MARCOS_MUNDO` el marco de los 50 mundos. Un mundo sin entrada se pinta como siempre.
// `caritas`: dónde va la cara ('tapa' del macaron, visto de lado; 'centro' del botón, visto desde arriba) y si cada burbuja lleva
// una cara distinta (js/comun/dibujo/caritas-variadas.js) o todas la misma; `tintaPulsada`, el color claro de la cara sobre el botón pulsado;
// `propia`, que el dibujo de la burbuja ya trae su cara y el juego no pinta ninguna encima.
const PP_ESTILO_DEFECTO = Object.freeze({ burbuja: null, bandeja: null, material: null, panel: null, caritas: null, relieve: false });
// `marco` (tarea 854, ADR 428): el tablero del mundo con su MARCO ancho de material pintado por Yoshi (`img`: img-liso/<img>.png), su borde de color y los
// colores de las filas de serie (`filas`); la bandeja que lleva el jugador solo cambia esas filas. Solo se ve en la alfa y en localhost (ppMarcoVale).
const marcoDe = (img, borde, filas) => Object.freeze({ img, borde, filas: Object.freeze(filas) });
const ESTILO_BASE = Object.freeze({
  // la muestra del botón de silicona con carita (Daniel, 19-11-2026): cambia la burbuja y la bandeja gana relieve de molde
  // (`relieve`, js/comun/dibujo/bandeja-relieve.js); los colores de la bandeja y los paneles, los de siempre
  0: Object.freeze({ burbuja: 'boton', bandeja: null, material: null, panel: null, caritas: Object.freeze({ sitio: 'centro', variadas: true, tintaPulsada: '#ffeef3' }), relieve: true }),
  1: Object.freeze({
    burbuja: 'macaron',
    bandeja: 'tablero-galleta',
    // la galleta dorada del tablero
    material: Object.freeze({ relleno: '#e8b46a', borde: '#a8672c', sombra: '#7a4518', adorno: '#fbe3b0' }),
    // los paneles del mundo: crema y marrón (nunca lila ni gris)
    panel: Object.freeze({ fondo: '#fff3d9', borde: '#8a4f22', texto: '#5a2f10' }),
    // el macaron que eligió Pepins (22-11-2026) ya trae su carita dibujada por Yoshi: el juego no le pinta otra (`propia`)
    caritas: Object.freeze({ propia: true }), relieve: false,
  }),
  // fase 2 (ADR 153): la bola de helado de fresa con sprinkles que eligió Pepins (25-11-2026), que también trae su carita
  2: Object.freeze({
    burbuja: 'helado',
    bandeja: 'tablero-vainilla',
    // el helado de vainilla, con sus motitas (los puntitos del borde) y el tostado de barquillo: contrasta con el fondo menta del mundo
    material: Object.freeze({ relleno: '#fbe6b2', borde: '#b98545', sombra: '#7d5424', adorno: '#fff8e4' }),
    // los paneles, menta: crema de menta con borde y texto verde oscuro (nunca lila ni gris)
    panel: Object.freeze({ fondo: '#eefaf3', borde: '#2f8c6e', texto: '#1d5a46' }),
    caritas: Object.freeze({ propia: true }), relieve: false,
  }),
});
const PP_MARCOS_MUNDO = Object.freeze({
  0: marcoDe('tablero-jardin', '#647539', ['hsl(76 34% 80%)', 'hsl(76 39% 72%)']),   // jardin
  1: marcoDe('tablero-pasteleria', '#8c5521', ['hsl(29 62% 80%)', 'hsl(29 67% 72%)']),   // pasteleria
  2: marcoDe('tablero-heladeria', '#4c733b', ['hsl(102 32% 80%)', 'hsl(102 37% 72%)']),   // heladeria
  3: marcoDe('tablero-playa', '#b9833c', ['hsl(41 70% 78%)', 'hsl(38 65% 72%)']),   // playa
  4: marcoDe('tablero-feria', '#8c2421', ['hsl(2 62% 80%)', 'hsl(2 67% 72%)']),   // feria
  5: marcoDe('tablero-nubes', '#7fb4e8', ['hsl(208 75% 92%)', 'hsl(212 80% 86%)']),   // nubes
  6: marcoDe('tablero-bosque', '#5d7c3a', ['hsl(95 45% 70%)', 'hsl(92 42% 62%)']),   // bosque
  7: marcoDe('tablero-mar', '#397570', ['hsl(175 35% 80%)', 'hsl(175 40% 72%)']),   // mar
  8: marcoDe('tablero-sakura', '#8c2132', ['hsl(351 62% 80%)', 'hsl(351 67% 72%)']),   // sakura
  9: marcoDe('tablero-espacio', '#31487d', ['hsl(222 44% 80%)', 'hsl(222 49% 72%)']),   // espacio
  10: marcoDe('tablero-prado', '#647c31', ['hsl(80 43% 80%)', 'hsl(80 48% 72%)']),   // prado
  11: marcoDe('tablero-molinos', '#8c6621', ['hsl(39 62% 80%)', 'hsl(39 67% 72%)']),   // molinos
  12: marcoDe('tablero-lago', '#23748b', ['hsl(193 60% 80%)', 'hsl(193 65% 72%)']),   // lago
  13: marcoDe('tablero-huerto', '#7d5230', ['hsl(26 45% 80%)', 'hsl(26 50% 72%)']),   // huerto
  14: marcoDe('tablero-girasoles', '#8c7921', ['hsl(49 62% 80%)', 'hsl(49 67% 72%)']),   // girasoles
  15: marcoDe('tablero-colmena', '#8c6b21', ['hsl(41 62% 80%)', 'hsl(41 67% 72%)']),   // colmena
  16: marcoDe('tablero-puente', '#715c3d', ['hsl(37 30% 80%)', 'hsl(37 35% 72%)']),   // puente
  17: marcoDe('tablero-mirador', '#774737', ['hsl(15 37% 80%)', 'hsl(15 42% 72%)']),   // mirador
  18: marcoDe('tablero-lavanda', '#3d7156', ['hsl(149 30% 80%)', 'hsl(149 35% 72%)']),   // lavanda
  19: marcoDe('tablero-cascada', '#2c6081', ['hsl(204 49% 80%)', 'hsl(204 54% 72%)']),   // cascada
  20: marcoDe('tablero-cueva', '#3d4f71', ['hsl(218 30% 80%)', 'hsl(218 35% 72%)']),   // cueva
  21: marcoDe('tablero-selva', '#3d7149', ['hsl(134 30% 80%)', 'hsl(134 35% 72%)']),   // selva
  22: marcoDe('tablero-desierto', '#8c5621', ['hsl(29 62% 80%)', 'hsl(29 67% 72%)']),   // desierto
  23: marcoDe('tablero-volcan', '#8c3021', ['hsl(8 62% 80%)', 'hsl(8 67% 72%)']),   // volcan
  24: marcoDe('tablero-aurora', '#3d7165', ['hsl(167 30% 80%)', 'hsl(167 35% 72%)']),   // aurora
  25: marcoDe('tablero-tesoro', '#82562b', ['hsl(30 50% 80%)', 'hsl(30 55% 72%)']),   // tesoro
  26: marcoDe('tablero-juguetes', '#766a37', ['hsl(48 36% 80%)', 'hsl(48 41% 72%)']),   // juguetes
  27: marcoDe('tablero-biblioteca', '#753e38', ['hsl(6 35% 80%)', 'hsl(6 40% 72%)']),   // biblioteca
  28: marcoDe('tablero-arcade', '#394f75', ['hsl(218 34% 80%)', 'hsl(218 39% 72%)']),   // arcade
  29: marcoDe('tablero-castillo', '#3d6f9a', ['hsl(200 40% 86%)', 'hsl(200 45% 78%)']),   // castillo
  30: marcoDe('tablero-nebulosa', '#a8456f', ['hsl(335 60% 84%)', 'hsl(205 60% 82%)']),   // nebulosa
  31: marcoDe('tablero-anillos', '#3d5171', ['hsl(217 30% 80%)', 'hsl(217 35% 72%)']),   // anillos
  32: marcoDe('tablero-meteoritos', '#3d4a71', ['hsl(225 30% 80%)', 'hsl(225 35% 72%)']),   // meteoritos
  33: marcoDe('tablero-estacion', '#3d5971', ['hsl(208 30% 80%)', 'hsl(208 35% 72%)']),   // estacion
  34: marcoDe('tablero-cometa', '#2a6583', ['hsl(200 51% 80%)', 'hsl(200 56% 72%)']),   // cometa
  35: marcoDe('tablero-asteroides', '#8c3221', ['hsl(9 62% 80%)', 'hsl(9 67% 72%)']),   // asteroides
  36: marcoDe('tablero-agujero', '#2d3c7a', ['hsl(335 55% 84%)', 'hsl(225 45% 80%)']),   // agujero
  37: marcoDe('tablero-galaxia', '#77364a', ['hsl(342 37% 80%)', 'hsl(342 42% 72%)']),   // galaxia
  38: marcoDe('tablero-jardin-estrellas', '#3d7163', ['hsl(164 30% 80%)', 'hsl(164 35% 72%)']),   // jardin-estrellas
  39: marcoDe('tablero-portal', '#34517a', ['hsl(214 40% 80%)', 'hsl(214 45% 72%)']),   // portal
  40: marcoDe('tablero-nevada', '#3d5371', ['hsl(214 30% 80%)', 'hsl(214 35% 72%)']),   // nevada
  41: marcoDe('tablero-chocolate', '#8b6523', ['hsl(38 60% 80%)', 'hsl(38 65% 72%)']),   // chocolate
  42: marcoDe('tablero-relojes', '#8c6e21', ['hsl(43 62% 80%)', 'hsl(43 67% 72%)']),   // relojes
  43: marcoDe('tablero-carrusel', '#8c212c', ['hsl(354 62% 80%)', 'hsl(354 67% 72%)']),   // carrusel
  44: marcoDe('tablero-te', '#5e7836', ['hsl(83 38% 80%)', 'hsl(83 43% 72%)']),   // te
  45: marcoDe('tablero-granja', '#8c2621', ['hsl(3 62% 80%)', 'hsl(3 67% 72%)']),   // granja
  46: marcoDe('tablero-otono', '#8c5721', ['hsl(30 62% 80%)', 'hsl(30 67% 72%)']),   // otono
  47: marcoDe('tablero-luna', '#2d3c7a', ['hsl(225 45% 82%)', 'hsl(225 45% 74%)']),   // luna
  48: marcoDe('tablero-cometas', '#7d6a30', ['hsl(45 44% 80%)', 'hsl(45 49% 72%)']),   // cometas
  49: marcoDe('tablero-arbol', '#895a25', ['hsl(32 57% 80%)', 'hsl(32 62% 72%)']),   // arbol
});
// el estilo de cada mundo: el de por código (0 a 2) y, en todos, su marco
// el Mundo de Nieve (evento de Navidad, tarea 857; Pepins 16-12-2026, «todo flocado»), fuera de PP_MUNDOS con clave de texto: bolas de Navidad
// flocadas de Yoshi (bm-navidad-<color>-*) en solo 3 colores, así que cada color de fila pasa a uno de los suyos (`colores`, en el orden de
// PP_COLORES: rojo, blanco, verde y vuelta), con su doble propia (`doble`, la de nieve encima), su sonido al reventar (`sonido`, el cascabel de
// js/comun/pops/pops-reventar.js), las caras del pop Bola de Navidad (`caritas.pop`) y su tablero de fieltro rojo con copos
const ESTILO_NIEVE = Object.freeze({
  ...PP_ESTILO_DEFECTO, burbuja: 'navidad', doble: true, sonido: 'navidad',
  // `nevada`: copos que caen sobre el tablero y «puf» de nieve en las dobles; `chispas`: sus colores (tema de pops-reventar.js) y sus formas (navidad-fx.js)
  nevada: true, marcoAbierto: true, chispas: Object.freeze({ colores: 'navidad', formas: Object.freeze(['copo', 'estrella']) }),
  colores: Object.freeze({ rosa: 'rojo', cielo: 'blanco', amarillo: 'verde', menta: 'rojo', melocoton: 'blanco', azul: 'verde' }),
  caritas: Object.freeze({ sitio: 'centro', variadas: true, tintaPulsada: '#ffeef3', pop: 'navidad' }),
  marco: marcoDe('tablero-nieve', '#b3122f', ['hsl(352 75% 93%)', 'hsl(140 45% 88%)']),
});
const PP_ESTILO_MUNDO = Object.freeze({ ...Object.fromEntries(Object.entries(PP_MARCOS_MUNDO)
  .map(([i, marco]) => [i, Object.freeze({ ...(ESTILO_BASE[i] || PP_ESTILO_DEFECTO), marco })])), nieve: ESTILO_NIEVE });

// El estilo del mundo (su índice en PP_MUNDOS, o la clave de un mundo fuera de PP_MUNDOS como 'nieve') si tiene entrada; si no, el de siempre
function ppEstiloDe(mundo) {
  if (!Object.hasOwn(PP_ESTILO_MUNDO, mundo)) return PP_ESTILO_DEFECTO;
  return PP_ESTILO_MUNDO[mundo];
}

// El nombre del dibujo de una burbuja: `estado` es 'arriba', 'abajo' o 'doble'. Sin estilo de burbuja, el de siempre ('b-rosa-arriba').
// La doble solo tiene dibujo propio en un estilo con `doble` (el Mundo de Nieve); si no, sale la de siempre. Un estilo con `colores` pinta cada color de fila con uno suyo.
function ppSpriteDeEstilo(estilo, color, estado) {
  const propia = estilo && estilo.burbuja && (estado !== 'doble' || estilo.doble);
  if (!propia) return 'b-' + color + '-' + estado;
  const suyo = estilo.colores && Object.hasOwn(estilo.colores, color) ? estilo.colores[color] : color;
  return 'bm-' + estilo.burbuja + '-' + suyo + '-' + estado;
}

// El estilo del tablero que se está jugando: el de su ficha (T.d.estilo, un mundo fuera de PP_MUNDOS) o el de su mundo (T.d.mundo); un tablero sin nivel (portada, duelos) va como siempre
function ppEstiloDeTablero(T) {
  return ppEstiloDe(T && T.d ? (T.d.estilo || T.d.mundo) : -1);
}

// Qué bandeja lleva el tablero (dominio): `idPuesta` es la bandeja que lleva puesta el jugador. Una comprada manda siempre (la
// pagó): 'comprada'. Con la de siempre ('arcoiris') y un mundo con material (la galleta de la Pastelería): 'material'; con uno que pide relieve (el Jardín): 'relieve'. Si no, null.
// `conMarco` (tarea 854): en la alfa y en localhost, un mundo con marco lo lleva siempre ('marco'; la bandeja puesta solo le pone las filas).
function ppBandejaParaTablero(estilo, idPuesta, conMarco = false) {
  if (conMarco && estilo && estilo.marco) return 'marco';
  if (idPuesta && idPuesta !== 'arcoiris') return 'comprada';
  if (estilo && estilo.material) return 'material';
  return estilo && estilo.relieve ? 'relieve' : null;   // con relieve, también el tablero cuadrado se dibuja (no vale la foto plana)
}

;
// Fans of Pop · Los 44 pops de la biblioteca (tarea 708, ADR 422): qué pops hay, de qué mundo (o evento) sale cada uno y si su cara va en tinta clara.
// Solo datos. Las reglas (cuándo se gana, brillante, maestría, cofre) están en pops-reglas.js; los dibujos, en img-liso/pops/<id>-arriba|abajo|doble.png
// (herramientas/comfyui/pop/preparar_skins_mundo.py), salvo el liso (b-rosa-*) y el arriba y abajo del botón (bm-boton-rosa-*).
// `mundo` es el índice en PP_MUNDOS (0 = Jardín): ganar ese mundo da el pop. Los clásicos botón, macaron y helado salen con los mundos 1 a 3,
// junto al pop nuevo de ese mundo; el liso se tiene siempre. Los `especial` no salen de un mundo: `origen: 'evento'` es un premio del Mundo de Nieve
// (tarea 857; lo da PP_POPS_JUEGO.da). `arte: false` = su dibujo aún no está en img-liso/pops/: ni se puede poner ni sale su ventana (se quita al llegar el arte; los 44 ya lo tienen). `tinta: 'clara'` = pop oscuro, la cara se pinta clara.
'use strict';
const PP_POPS = Object.freeze([
  { id: 'liso', tipo: 'clasico', gratis: true },
  { id: 'boton', tipo: 'clasico', mundo: 0 },
  { id: 'macaron', tipo: 'clasico', mundo: 1 },
  { id: 'helado', tipo: 'clasico', mundo: 2 },
  { id: 'pasteleria', tipo: 'mundo', mundo: 1 },
  { id: 'heladeria', tipo: 'mundo', mundo: 2 },
  { id: 'playa', tipo: 'mundo', mundo: 3 },
  { id: 'feria', tipo: 'mundo', mundo: 4 },
  { id: 'nubes', tipo: 'mundo', mundo: 5 },
  { id: 'bosque', tipo: 'mundo', mundo: 6 },
  { id: 'mar', tipo: 'mundo', mundo: 7 },
  { id: 'cerezos', tipo: 'mundo', mundo: 8 },
  { id: 'espacio', tipo: 'mundo', mundo: 9, tinta: 'clara' },
  { id: 'prado', tipo: 'mundo', mundo: 10 },
  { id: 'molinos', tipo: 'mundo', mundo: 11 },
  { id: 'lago', tipo: 'mundo', mundo: 12 },
  { id: 'huerto', tipo: 'mundo', mundo: 13, tinta: 'clara' },
  { id: 'girasoles', tipo: 'mundo', mundo: 14 },
  { id: 'colmena', tipo: 'mundo', mundo: 15 },
  { id: 'puente', tipo: 'mundo', mundo: 16 },
  { id: 'mirador', tipo: 'mundo', mundo: 17 },
  { id: 'lavanda', tipo: 'mundo', mundo: 18 },
  { id: 'cascada', tipo: 'mundo', mundo: 19 },
  { id: 'cueva', tipo: 'mundo', mundo: 20 },
  { id: 'selva', tipo: 'mundo', mundo: 21 },
  { id: 'desierto', tipo: 'mundo', mundo: 22 },
  { id: 'volcan', tipo: 'mundo', mundo: 23, tinta: 'clara' },
  { id: 'aurora', tipo: 'mundo', mundo: 24, tinta: 'clara' },
  { id: 'tesoro', tipo: 'mundo', mundo: 25 },
  { id: 'juguetes', tipo: 'mundo', mundo: 26 },
  { id: 'biblioteca', tipo: 'mundo', mundo: 27, tinta: 'clara' },
  { id: 'arcade', tipo: 'mundo', mundo: 28 },
  { id: 'castillo', tipo: 'mundo', mundo: 29, tinta: 'clara' },
  { id: 'nebulosa', tipo: 'mundo', mundo: 30 },
  { id: 'anillos', tipo: 'mundo', mundo: 31 },
  { id: 'meteoritos', tipo: 'mundo', mundo: 32, tinta: 'clara' },
  { id: 'estacion', tipo: 'mundo', mundo: 33 },
  { id: 'cometa', tipo: 'mundo', mundo: 34 },
  { id: 'asteroides', tipo: 'mundo', mundo: 35 },
  { id: 'agujeros', tipo: 'mundo', mundo: 36, tinta: 'clara' },
  { id: 'galaxia', tipo: 'mundo', mundo: 37 },
  { id: 'estrellas', tipo: 'mundo', mundo: 38, tinta: 'clara' },
  { id: 'portal', tipo: 'mundo', mundo: 39, tinta: 'clara' },
  { id: 'navidad', tipo: 'especial', origen: 'evento' }
].map(Object.freeze));

;
// Fans of Pop · Reglas puras de la biblioteca de pops (tarea 708, ADR 422): cuándo se gana un pop, el brillante, la maestría, el cofre y el dibujo.
// Sin SAVE, DOM, reloj ni azar: recibe el estado E (lo que se guarda en SAVE.pops) y devuelve objetos nuevos. Los datos, en pops-datos.js.
'use strict';
const PP_POPS_R = (() => {
  const LISO = 'liso';
  const esObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const numOk = x => typeof x === 'number' && Number.isFinite(x) && x >= 0;

  function nuevo() {
    return { tiene: { [LISO]: true }, brillo: {}, reventados: {}, puesta: null, cofres: 0, vistos: {}, brilloVisto: {}, sonido: null };
  }

  // Deja de un mapa {id: valor} solo los ids de la lista cuyo valor pasa `vale`
  function filtra(mapa, lista, vale) {
    const r = {};
    if (!esObj(mapa)) return r;
    for (const p of lista) if (vale(mapa[p.id])) r[p.id] = mapa[p.id];
    return r;
  }

  function normaliza(E) {
    const e = esObj(E) ? E : {};
    const tiene = { ...filtra(e.tiene, PP_POPS, v => v === true), [LISO]: true };
    return {
      tiene,
      brillo: filtra(e.brillo, PP_POPS, v => v === true),
      reventados: filtra(e.reventados, PP_POPS, numOk),
      puesta: typeof e.puesta === 'string' && tiene[e.puesta] ? e.puesta : null,
      cofres: numOk(e.cofres) ? Math.floor(e.cofres) : 0,
      vistos: filtra(e.vistos, PP_POPS, v => v === true),
      brilloVisto: filtra(e.brilloVisto, PP_POPS, v => v === true),
      sonido: typeof e.sonido === 'string' ? e.sonido : null,   // el sonido elegido (tarea 863); null: el del pop que lleves
    };
  }

  const llevaMundo = p => Number.isInteger(p.mundo);

  function alDia(E, ganados, completos, lista = PP_POPS) {
    const tiene = { ...E.tiene }, brillo = { ...E.brillo }, nuevos = [], brillantes = [];
    for (const p of lista) {
      if (llevaMundo(p) && ganados.includes(p.mundo) && !tiene[p.id]) { tiene[p.id] = true; nuevos.push(p.id); }
      if (p.tipo === 'mundo' && completos.includes(p.mundo) && tiene[p.id] && !brillo[p.id]) { brillo[p.id] = true; brillantes.push(p.id); }
    }
    return { E: { ...E, tiene, brillo }, nuevos, brillantes };
  }

  // ¿tiene su dibujo? (los de `arte: false` aún no: no se enseñan ni se ponen)
  const conArte = (id, lista = PP_POPS) => lista.some(p => p.id === id && p.arte !== false);

  function pon(E, id) {
    if (id === null) return { ...E, puesta: null };
    return E.tiene[id] && conArte(id) ? { ...E, puesta: id } : E;
  }

  // da un pop que no sale de un mundo (los `especial`: premio de evento). Devuelve { E, nuevo }: nuevo es false si ya estaba o no existe
  function da(E, id, lista = PP_POPS) {
    const p = lista.find(x => x.id === id);
    if (!p || p.tipo !== 'especial' || E.tiene[id]) return { E, nuevo: false };
    return { E: { ...E, tiene: { ...E.tiene, [id]: true } }, nuevo: true };
  }

  const nivel = (n, topes) => topes.filter(t => n >= t).length;
  const maestria = (E, id, topes) => nivel(E.reventados[id] || 0, topes);
  const dorado = (E, id, topes) => maestria(E, id, topes) === 3;

  function revienta(E, id, n, topes) {
    if (!E.tiene[id] || !(n > 0)) return { E, estrella: null };
    const antes = maestria(E, id, topes);
    const E2 = { ...E, reventados: { ...E.reventados, [id]: (E.reventados[id] || 0) + n } };
    const ahora = maestria(E2, id, topes);
    return { E: E2, estrella: ahora > antes ? ahora : null };
  }

  function cofresPorDar(E, cada) {
    const sinLiso = Object.keys(E.tiene).filter(k => k !== LISO && E.tiene[k]).length;
    return Math.max(0, Math.floor(sinLiso / cada) - E.cofres);
  }
  const daCofre = E => ({ ...E, cofres: E.cofres + 1 });

  const cuenta = (E, lista = PP_POPS) => ({ tiene: lista.filter(p => E.tiene[p.id]).length, total: lista.length });

  const porVer = E => PP_POPS.filter(p => p.id !== LISO && p.arte !== false && E.tiene[p.id] && !E.vistos[p.id]).map(p => p.id);
  // los brillantes que aún no se han enseñado en su ventana «¡Tu pop brilla!»
  const brilloPorVer = E => PP_POPS.filter(p => E.brillo[p.id] && !E.brilloVisto[p.id]).map(p => p.id);
  // Los sonidos que tienes (tarea 863, Pepins 13-12-2026: «seleccionable también»): uno por cada tema de los pops que tienes, en el orden
  // de la biblioteca. `temaDe`: id del pop -> su tema (PP_POPS_CARAS.TEMA_DE, que se carga después)
  const sonidos = (E, temaDe, lista = PP_POPS) => [...new Set(lista.filter(p => E.tiene[p.id]).map(p => temaDe(p.id)).filter(Boolean))];
  // elegir sonido: uno que tienes, o null para volver al del pop
  const ponSonido = (E, tema, temaDe) => (tema === null || sonidos(E, temaDe).includes(tema) ? { ...E, sonido: tema } : E);

  // marca `ids` como vistos en el mapa `campo` ('vistos' para los pops nuevos, 'brilloVisto' para los brillantes)
  function visto(E, ids, campo = 'vistos') {
    const marcas = { ...E[campo] };
    for (const id of ids) marcas[id] = true;
    return { ...E, [campo]: marcas };
  }

  function sprite(id, estado) {
    if (id === LISO) return 'b-rosa-' + estado;
    if (id === 'boton' && estado !== 'doble') return 'bm-boton-rosa-' + estado;
    return 'pops/' + id + '-' + estado;
  }
  const tintaClara = (id, lista = PP_POPS) => lista.some(p => p.id === id && p.tinta === 'clara');

  return Object.freeze({ nuevo, normaliza, alDia, pon, da, conArte, revienta, maestria, dorado, cofresPorDar, daCofre, cuenta, porVer, brilloPorVer, visto, sprite, tintaClara, sonidos, ponSonido });
})();

;
// Fans of Pop · La biblioteca de pops en la partida (tarea 708, ADR 422): lee y guarda SAVE.pops, da los pops de los mundos ganados
// (y el brillante con todas las estrellas del camino), carga bajo demanda los dibujos del pop puesto y dice qué estilo de burbuja lleva el
// tablero. Solo en pruebas (ppEsPruebas: alfa y localhost) mientras se termina. Reglas puras en pops-reglas.js; dibujo en js/comun/dibujo/pintar.js.
'use strict';
const PP_POPS_JUEGO = (() => {
  const R = PP_POPS_R, ESTADOS = ['arriba', 'abajo', 'doble'], pedidos = new Set(), estilos = new Map();
  const TINTA_CLARA = '#ffeef3';   // la del Jardín pulsado: cara clara sobre pop oscuro
  const activo = () => ppEsPruebas();
  const estado = () => (SAVE.pops = R.normaliza(SAVE.pops));

  // Los mundos ganados (su jefe en fácil) y los que tienen las 3 estrellas en todos sus niveles fáciles, por índice de PP_MUNDOS
  function mundosDe(mejor) {
    const ganados = [], completos = [];
    let ini = 0;
    PP_MUNDOS.forEach((M, m) => {
      const fin = ini + M.niveles - 1;
      if (Object.hasOwn(mejor, fin)) ganados.push(m);
      let todas = true;
      for (let g = ini; g <= fin && todas; g++) todas = (mejor[g] || 0) >= 3;
      if (todas) completos.push(m);
      ini += M.niveles;
    });
    return { ganados, completos };
  }

  // Pone la biblioteca al día con lo jugado y guarda si cambió. Devuelve { nuevos, brillantes } (ids)
  function alDia() {
    if (!activo()) return { nuevos: [], brillantes: [] };
    if (typeof ppEventoPopsGuardados === 'function') for (const id of ppEventoPopsGuardados()) da(id);   // lo ganado en el evento con la biblioteca cerrada
    const { ganados, completos } = mundosDe(SAVE.mejor || {});
    const r = R.alDia(estado(), ganados, completos);
    if (r.nuevos.length || r.brillantes.length) { SAVE.pops = r.E; ppGuarda(); }
    return { nuevos: r.nuevos, brillantes: r.brillantes };
  }

  // Pide una vez los dibujos de un pop (están solo en img-liso/pops/; el liso y el botón ya vienen en la carga de siempre). Devuelve una
  // promesa que se cumple cuando han llegado los pedidos ahora (para repintar una miniatura); los ya pedidos antes no se esperan
  function carga(id, estados = ESTADOS) {
    const ahora = [];
    for (const e of estados) {
      const k = R.sprite(id, e);
      if (ppTieneImg(k) || pedidos.has(k)) continue;
      pedidos.add(k);
      ahora.push(ppCargaUna(k, ppDibujoRuta(k), () => new Image()));
    }
    return Promise.all(ahora);
  }

  function pon(id) {
    SAVE.pops = R.pon(estado(), id);
    ppGuarda();
    if (SAVE.pops.puesta) carga(SAVE.pops.puesta);
  }

  // da un pop de evento (R.da): true si es nuevo. Solo en pruebas, como todo
  function da(id) {
    if (!activo()) return false;
    const r = R.da(estado(), id);
    if (r.nuevo) { SAVE.pops = r.E; ppGuarda(); }
    return r.nuevo;
  }

  const puesta = () => (activo() && SAVE.pops ? SAVE.pops.puesta : null);
  const brillante = id => !!(SAVE.pops && SAVE.pops.brillo[id]);

  // El estilo del tablero con el pop puesto: el del mundo (su bandeja no cambia) con la burbuja del pop y caritas al azar en el centro.
  // Sin pop puesto, el del mundo tal cual. Se guarda por pop y mundo para no crear un objeto en cada fotograma.
  // `mundo`: el índice del mundo del tablero (-1 sin mundo). Sin pop puesto (Pepins, 13-12-2026: «las caras del primer camino para el resto
  // del juego, muy variadas y distintas en cada pantalla»): cada mundo lleva caras al azar del tema de su pop; el macaron y el helado, que
  // traían la cara pintada, pasan a su versión sin cara de la biblioteca
  // `forzado`: el pop de ese tablero aunque no sea el puesto (el de la portada al azar, tarea 850)
  function estiloCon(estilo, mundo = -1, forzado = null) {
    if (!activo()) return estilo;
    const id = forzado === false ? null : forzado || puesta();   // false: sin pop, aunque lleves uno (crea tu nivel)
    delTablero = null;
    if (!id) return estiloDelMundo(estilo, mundo);
    const clave = id + '|' + (estilo && estilo.burbuja);
    if (!estilos.has(clave)) {
      carga(id);
      const clara = R.tintaClara(id, PP_POPS);
      estilos.set(clave, Object.freeze({ ...estilo, burbuja: 'pop', pop: id,
        caritas: Object.freeze({ variadas: true, sitio: 'centro', tema: id, tinta: clara ? TINTA_CLARA : null, tintaPulsada: clara ? TINTA_CLARA : null }) }));
    }
    return estilos.get(clave);
  }

  // un toque que revienta `n` burbujas con el pop puesto suma a su maestría (se guarda con lo siguiente que se guarde, no en cada toque,
  // salvo al ganar una estrella).
  // Devuelve la estrella de maestría recién ganada (1 a 3) o null
  function alReventar(n) {
    const id = puesta();
    if (!id || !(n > 0)) return null;
    const r = R.revienta(estado(), id, n, PP_CFG.pops.maestria);
    SAVE.pops = r.E;
    if (r.estrella) ppGuarda();   // una estrella de maestría no se pierde aunque se cierre el juego a mitad de nivel
    return r.estrella;
  }
  const cofres = () => (activo() ? R.cofresPorDar(estado(), PP_CFG.pops.cofreCada) : 0);
  // abre un cofre de pops: su premio (sin perlas: no pasa por el servidor) y uno menos por dar
  function abreCofre() {
    if (!cofres()) return false;
    SAVE.pops = R.daCofre(estado());
    ppDaPremio(PP_CFG.pops.cofre);   // guarda
    return true;
  }
  // el sonido elegido (tarea 863): el tema, si aún lo tienes; null para el del pop
  const temaDe = id => PP_POPS_CARAS.TEMA_DE[id];
  // Se lee tal cual (suena en cada burbuja): solo entra uno que tienes (ponSonido) y los pops no se pierden
  const sonido = () => (activo() && SAVE.pops && typeof SAVE.pops.sonido === 'string' ? SAVE.pops.sonido : null);
  const sonidos = () => R.sonidos(estado(), temaDe);
  function ponSonido(tema) {
    if (!activo()) return;
    const E = estado(), r = R.ponSonido(E, tema, temaDe);
    if (r === E || r.sonido === E.sonido) return;
    SAVE.pops = r;
    ppGuarda();
  }

  // el pop que suena y salpica ahora: el prestado (el del tablero de la portada al azar, tarea 850) o, si no, el puesto
  let prestado = null;
  const presta = id => { prestado = id || null; };
  const prestadoAhora = () => prestado;
  let delTablero = null;   // con «Uno por mundo», la skin del mundo que se está pintando: suena y salpica ella
  const delMomento = () => prestado || puesta() || delTablero;
  function marcaVistos(ids, campo) {
    SAVE.pops = R.visto(estado(), ids, campo);
    ppGuarda();
  }

  const popDelMundo = m => (PP_POPS.find(p => p.tipo === 'mundo' && p.mundo === m) || PP_POPS.find(p => p.mundo === m) || {}).id;
  function estiloDelMundo(estilo, mundo) {
    const suyo = popPropio(estilo, mundo);
    if (suyo) { delTablero = suyo; carga(suyo); }
    const clave = 'mundo|' + mundo + '|' + (estilo && estilo.burbuja);   // el Mundo de Nieve presta el índice de la Heladería pero trae su propio estilo
    if (!estilos.has(clave)) estilos.set(clave, armaDelMundo(estilo || PP_ESTILO_DEFECTO, mundo));
    return estilos.get(clave);
  }
  // la skin de un mundo de PP_MUNDOS (Daniel, 24-12-2026); sin mundo, o en uno de fuera (el de Nieve trae la suya), ninguna
  const popPropio = (estilo, mundo) => (mundo >= 0 && !(estilo && estilo.caritas && estilo.caritas.pop) && popDelMundo(mundo)) || null;
  function conSuPop(estilo, id) {
    const tinta = R.tintaClara(id, PP_POPS) ? TINTA_CLARA : null;
    return Object.freeze({ ...estilo, burbuja: 'pop', pop: id, caritas: Object.freeze({ variadas: true, sitio: 'centro', tema: id, tinta, tintaPulsada: tinta || (estilo.caritas && estilo.caritas.tintaPulsada) || null }) });
  }
  function armaDelMundo(estilo, mundo) {
    const suyo = popPropio(estilo, mundo);
    if (suyo) return conSuPop(estilo, suyo);
    const propia = estilo.caritas && estilo.caritas.propia, sinCara = propia ? estilo.burbuja : null;   // 'macaron' o 'helado'
    const tema = sinCara || (estilo.caritas && estilo.caritas.pop) || (mundo === 0 ? 'boton' : popDelMundo(mundo)) || 'liso';   // `pop`: un mundo fuera de PP_MUNDOS trae las caras de su pop
    if (sinCara) carga(sinCara);
    // pulsada con la cara oscura (Pepins, 13-12-2026: la blanca en un pop claro «es raro»); el mundo que ya traía la suya (el botón), la suya
    const caritas = Object.freeze({ variadas: true, sitio: 'centro', tema, tinta: null, tintaPulsada: (estilo.caritas && estilo.caritas.tintaPulsada) || null });
    return Object.freeze({ ...estilo, ...(sinCara ? { pop: sinCara } : {}), caritas });   // sin cambiar `burbuja`: mientras llega su dibujo, el macaron de siempre
  }

  // El dibujo de la burbuja con el pop puesto: `up` 0 hundida, 1 arriba, 2 o más doble (con nata). Con `fila` (Pepins, 13-12-2026: cada
  // fila de su color), el del color de esa fila: el liso y el botón ya los tienen dibujados; los demás se tiñen por código (pops-tinte.js)
  function sprite(id, up, fila = -1) {
    const k = R.sprite(id, up >= 2 ? 'doble' : up ? 'arriba' : 'abajo');
    if (fila < 0) return k;
    if (!k.startsWith('pops/')) return k.replace('-rosa-', '-' + PP_COLORES[fila % PP_COLORES.length] + '-');
    return PP_POPS_TINTE.de(k, fila);
  }

  return Object.freeze({ activo, estado, mundosDe, alDia, da, carga, pon, puesta, presta, prestadoAhora, delMomento, sonido, sonidos, ponSonido, brillante, estiloCon, popDelMundo, sprite, alReventar, cofres, abreCofre, marcaVistos });
})();

;
// Fans of Pop · El pop BRILLANTE de la biblioteca (tarea 708, ADR 422): con todas las estrellas del camino de su mundo, el pop puesto lleva
// por código un reflejo que le cruza de vez en cuando y una estrellita que parpadea. Cada burbuja va a su ritmo (desfase por casilla).
// Lo llama ppPintaTablero (js/comun/dibujo/pintar.js) tras pintar la burbuja; sin brillante no pinta nada.
'use strict';
const PP_POPS_BRILLO = (() => {
  const CICLO = 3.2;   // segundos entre dos reflejos de la misma burbuja

  function reflejo(c, r, f) {
    const x = (f * 2.6 - 1.3) * r;
    const g = c.createLinearGradient(x - r * 0.35, -r, x + r * 0.35, r);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
  }

  function estrella(c, x, y, s) {
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, l = k % 2 ? s * 0.28 : s;
      c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    }
    c.closePath(); c.fillStyle = '#fffbe0'; c.fill();
  }

  function pinta(c, cx, cy, r, i, up, t, id) {
    if (!up || !PP_POPS_JUEGO.brillante(id)) return;
    const fase = ((t + i * 0.37) % CICLO) / CICLO;
    c.save(); c.translate(cx, cy - 4);
    if (fase < 0.35) { c.save(); c.beginPath(); c.arc(0, 0, r * 0.98, 0, Math.PI * 2); c.clip(); reflejo(c, r, fase / 0.35); c.restore(); }
    const p = Math.sin(fase * Math.PI * 2);
    if (p > 0) { c.globalAlpha = p; estrella(c, r * 0.48, -r * 0.5, r * 0.22 * (0.6 + 0.4 * p)); }
    c.restore();
  }

  return Object.freeze({ pinta });
})();

;
// Fans of Pop · El COLOR POR FILAS de los pops de la biblioteca (tarea 708, ADR 422). Pepins, 13-12-2026: con un pop puesto «tienen que
// cambiar de color por filas, así se ve aburrido». Cada dibujo de Yoshi se tiñe por código al tono de su fila (los de PP_FILAS, los
// mismos del pop liso): se busca el tono que más pesa en el dibujo y se gira todo él para que caiga en el de la fila, sin tocar ni la
// luz ni lo blanco (la nata, los brillos). La copia teñida se hace una vez, la primera vez que se pinta, y se guarda en PP_IMG.
// Solo cambia el tono, no la viveza (tarea 865). `medidas`, `gira` y `giro` son puras (trabajan con los bytes RGBA); `de` es la parte que toca el lienzo.
'use strict';
const PP_POPS_TINTE = (() => {
  // RGB (0-255) a tono, saturación y luz (0-1) y vuelta: las de siempre
  function aHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
    if (!d) return [0, 0, l];
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h / 6, s, l];
  }
  function canal(p, q, t) {
    if (t < 0) t += 1; else if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  }
  function aRgb(h, s, l) {
    if (!s) return [l * 255, l * 255, l * 255];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    return [canal(p, q, h + 1 / 3) * 255, canal(p, q, h) * 255, canal(p, q, h - 1 / 3) * 255];
  }

  const COLOR = 0.15;   // por debajo de esta saturación un píxel es blanco, gris o negro (nata, ojos, brillos): no se toca

  // Lo que más pesa en el dibujo: tono (0-360, media en círculo), saturación y luz (0-1), de los píxeles con color y por lo que se ven
  function medidas(px) {
    let x = 0, y = 0, s = 0, l = 0, w = 0;
    for (let i = 0; i < px.length; i += 4) {
      const [h, ss, ll] = aHsl(px[i], px[i + 1], px[i + 2]), a = px[i + 3];
      if (ss < COLOR || !a) continue;
      x += Math.cos(h * 2 * Math.PI) * ss * a; y += Math.sin(h * 2 * Math.PI) * ss * a;
      s += ss * a; l += ll * a; w += a;
    }
    if (!w) return { h: 0, s: 0, l: 0 };
    return { h: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360, s: s / w, l: l / w };
  }
  const tonoDe = px => medidas(px).h;
  // los grados que hay que girar para ir del tono `desde` al `hasta`, por el camino corto (-180 a 180)
  const giro = (desde, hasta) => ((((hasta - desde) % 360) + 540) % 360) - 180;
  // Gira el tono de cada píxel con color `grados`, multiplica su saturación por `mas` y le suma `luz` (en los mismos bytes): lo
  // transparente, lo blanco y lo gris se quedan como están
  function gira(px, grados, mas = 1, luz = 0) {
    const g = grados / 360;
    for (let i = 0; i < px.length; i += 4) {
      if (!px[i + 3]) continue;
      const [h, s, l] = aHsl(px[i], px[i + 1], px[i + 2]);
      if (s < COLOR) continue;
      const [r, gg, b] = aRgb((h + g + 1) % 1, Math.min(1, s * mas), Math.min(0.92, l + luz));
      px[i] = Math.round(r); px[i + 1] = Math.round(gg); px[i + 2] = Math.round(b);
    }
    return px;
  }

  const tonos = new Map();   // las medidas de cada dibujo, para no medirlo en cada fila
  // El nombre del dibujo `k` teñido para la fila `fila`; si el dibujo aún no ha llegado, el de `k` (se pintará al llegar)
  function de(k, fila) {
    const kf = k + '~' + fila;
    if (PP_IMG[kf]) return kf;
    const im = PP_IMG[k];
    if (!im || typeof document === 'undefined') return k;
    const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
    const c = cv.getContext('2d', { willReadFrequently: true });
    c.drawImage(im, 0, 0);
    const datos = c.getImageData(0, 0, cv.width, cv.height);
    if (!tonos.has(k)) tonos.set(k, medidas(datos.data));
    // solo el tono: la viveza y la luz, las del dibujo de Yoshi (Pepins, 13-12-2026, tarea 865: avivarlos los dejaba «muy saturados»)
    gira(datos.data, giro(tonos.get(k).h, PP_FILAS[fila % PP_FILAS.length][0]));
    c.putImageData(datos, 0, 0);
    PP_IMG[kf] = cv;
    return kf;
  }

  return Object.freeze({ medidas, tonoDe, giro, gira, de });
})();

;
// Fans of Pop · AVANCE POR DIFICULTAD (dominio, tarea 809 del tablero, ADR 402): hasta dónde ha llegado la jugadora en cada mundo y en
// cada dificultad (0 fácil, 1 difícil, 2 pesadilla), qué mundos tiene abiertos y qué dificultades puede elegir. El camino fácil del Jardín
// (`tramo` niveles) va primero; al acabarlo se eligen las tres. El número global `nivel` de las versiones anteriores se sigue moviendo con
// el fácil para que esas versiones entiendan la partida. Funciones puras: todo entra por parámetros (`cfg`, el estado `e`), sin SAVE, reloj,
// azar ni dibujo, y nunca se muta la entrada: se devuelven copias. La engancha avance-juego.js.
// cfg = { niveles: [niveles de cada mundo], tramo }; e = { nivel, fac: {m: n}, dif: {m: n}, pes: {m: n}, abierto, pendientes: [m] }.
'use strict';
const PP_AVANCE = (() => {
  const CAMPOS = ['fac', 'dif', 'pes'];               // el campo del estado de cada dificultad (0, 1, 2)
  const num = v => v || 0;
  const mayor = (a, b) => Math.max(num(a), num(b));
  const inicio = (cfg, m) => cfg.niveles.slice(0, m).reduce((a, b) => a + b, 0);
  const ultimo = cfg => Math.max(0, cfg.niveles.length - 1);
  const vaPor = (e, m, dif) => num((e[CAMPOS[dif]] || {})[m]);
  const abierto = e => num(e.abierto);
  const pendientes = e => e.pendientes || [];
  const tramoHecho = (e, cfg) => vaPor(e, 0, 0) >= cfg.tramo;

  // las dificultades que puede elegir en el mundo m: ninguna si no está abierto, solo la fácil hasta acabar el tramo del Jardín
  function dificultades(e, cfg, m) {
    if (m > abierto(e)) return [];
    return tramoHecho(e, cfg) ? [0, 1, 2] : [0];
  }
  function sePuedeJugar(e, cfg, m, dif, l) {
    if (!dificultades(e, cfg, m).includes(dif)) return false;
    return l >= 1 && l <= vaPor(e, m, dif) + 1 && l <= cfg.niveles[m];
  }

  // ¿es la primera vez de ese nivel? (amigos atrapados): solo el siguiente del fácil de su mundo; repetir o jugar difícil y pesadilla, no
  const primeraVez = (e, m, dif, l) => dif === 0 && l === vaPor(e, m, 0) + 1;

  // copia del estado con `n` niveles ganados en ese mundo y dificultad
  function conVaPor(e, m, dif, n) {
    const campo = CAMPOS[dif];
    return { ...e, [campo]: { ...(e[campo] || {}), [m]: n } };
  }
  // el global legado sube solo con el fácil, en el orden de siempre
  function conLegado(e, cfg, m, dif, l) {
    return dif === 0 && inicio(cfg, m) + l - 1 === e.nivel ? { ...e, nivel: e.nivel + 1 } : e;
  }
  // abre el mundo siguiente al ganar el jefe, si existe y no estaba abierto
  function abreSiguiente(e, cfg, m) {
    const sig = m + 1;
    if (sig >= cfg.niveles.length || sig <= abierto(e)) return { e, abre: null };
    return { e: { ...e, abierto: sig }, abre: sig };
  }
  const sinPendiente = (e, m) => ({ ...e, pendientes: pendientes(e).filter(p => p !== m) });

  function gana(e, cfg, m, dif, l) {
    if (!sePuedeJugar(e, cfg, m, dif, l)) return { e, nuevo: false, abre: null, saltado: false };
    const jefe = l === cfg.niveles[m];
    const saltado = jefe && dif === 0 && pendientes(e).includes(m);
    const nuevo = saltado || l === vaPor(e, m, dif) + 1;
    if (!nuevo) return { e: conLegado(e, cfg, m, dif, l), nuevo: false, abre: null, saltado: false };
    let sig = conLegado(conVaPor(e, m, dif, l), cfg, m, dif, l);
    if (saltado) sig = sinPendiente(sig, m);
    const { e: fin, abre } = jefe ? abreSiguiente(sig, cfg, m) : { e: sig, abre: null };
    return { e: fin, nuevo: true, abre, saltado };
  }

  // el jefe del mundo m saltado con perlas (solo en fácil, con todo el mundo ganado menos el jefe)
  function saltaJefe(e, cfg, m) {
    const jefe = cfg.niveles[m];
    if (!(jefe > 0) || vaPor(e, m, 0) !== jefe - 1) return { e, abre: null };
    const hay = m + 1 < cfg.niveles.length;
    let sig = { ...e, pendientes: [...new Set([...pendientes(e), m])] };
    if (hay) sig.abierto = mayor(e.abierto, m + 1);
    if (e.nivel === inicio(cfg, m) + jefe - 1) sig = { ...sig, nivel: inicio(cfg, m + 1) };
    return { e: sig, abre: hay ? m + 1 : null };
  }

  // ¿se puede ofrecer abrir el mundo m+1 con perlas? Estás en el jefe fácil de m (todo ganado menos él), hay mundo siguiente y aún está cerrado
  const ofrecible = (e, cfg, m) => cfg.niveles[m] > 0 && vaPor(e, m, 0) === cfg.niveles[m] - 1 && m + 1 < cfg.niveles.length && abierto(e) < m + 1;

  // el mundo donde cae el global legado `nivel` (el último si ya lo pasó todo)
  function mundoDeNivel(cfg, nivel) {
    const m = cfg.niveles.findIndex((_, i) => nivel < inicio(cfg, i + 1));
    return m < 0 ? ultimo(cfg) : m;
  }
  // el mundo siguiente a cada uno con alguna dificultad completa
  const completos = (e, cfg) => cfg.niveles.map((n, m) => m + 1)
    .filter((_, m) => CAMPOS.some((_c, d) => vaPor(e, m, d) >= cfg.niveles[m]));

  // pone al día un estado guardado: nunca baja nada y se puede repetir sin cambios
  function migra(e, cfg) {
    const fac = { ...(e.fac || {}) };
    cfg.niveles.forEach((n, m) => {
      const legado = Math.min(Math.max(num(e.nivel) - inicio(cfg, m), 0), n);
      if (legado > num(fac[m])) fac[m] = legado;
    });
    const sigPend = pendientes(e).map(m => m + 1);
    const cand = [abierto(e), mundoDeNivel(cfg, num(e.nivel)), ...completos({ ...e, fac }, cfg), ...sigPend];
    return { ...e, fac, abierto: Math.min(Math.max(...cand), ultimo(cfg)) };
  }

  const masLejos = (e, cfg) => {
    const mundo = abierto(e);
    return { mundo, nivel: Math.max(...CAMPOS.map((_, d) => vaPor(e, mundo, d))) };
  };
  const ganados = e => CAMPOS.reduce((a, c) => a + Object.values(e[c] || {}).reduce((s, n) => s + num(n), 0), 0);

  return Object.freeze({ inicio, vaPor, tramoHecho, abierto, dificultades, sePuedeJugar, primeraVez, gana, saltaJefe, ofrecible, migra, masLejos, ganados });
})();

;
// Fans of Pop · AVANCE POR DIFICULTAD en el juego (tarea 809, ADR 402): lo que enchufa la pieza PP_AVANCE (avance-reglas.js) a la partida PP_P.
// · ppAvanceEstado(src): el estado puesto al día, con caché (ver abajo); ppAvanceOlvida() la vacía.
// · ppAvanceCfg(): los niveles de cada mundo y el tramo del Jardín (el mayor nivel de PP_CFG.primeros.cosas), calculados.
// · ppAvanceGana(d, g): apunta una victoria con PP_AVANCE.gana y devuelve { nuevo, saltado?, abre }.
// · ppMundoAbierto(): el mundo que cuentan los lectores de «por dónde vas» (cámara, regiones, Memoria, historia…): el más alto abierto en cualquier
//   dificultad (PP_AVANCE.abierto). ppMundoAlcanzado(m): ¿el mundo m ya se ha alcanzado? Mismo criterio.
// · ppAvanceJardin(src): ¿pasado ya el jefe del Jardín? (abre el equipo, coleccion/llegada-juego.js)
// · ppAvancePrimeros(): los niveles ganados que miran los primeros pasos; pasado el tramo, los nuevos de cualquier dificultad.
// · ppHayCamino() / ppNivelPortada(): la portada («Vas por el nivel N» y SEGUIR) y las Opciones (EMPEZAR DE NUEVO), con el mismo criterio.
// · ppAvancePosicion(src): el mundo y nivel (base 0) que se mandan a los amigos: el mundo más alto abierto y el avance más largo en él.
// · ppAvanceSaltaJefe(m) / ppAvanceAplica(e): saltar el jefe con perlas (js/comun/camino/saltar-jefe-juego.js).
'use strict';
const ppAvanceCfg = () => ({ niveles: PP_MUNDOS.map(m => m.niveles), tramo: Math.max(...Object.values(PP_CFG.primeros.cosas).map(c => c.nivel || 0)) });   // lo que se abre por un hecho (el equipo) no cuenta
// el estado que entiende PP_AVANCE, ya puesto al día (migra solo añade). Con caché por partida (el mapa lo pide varias veces por fotograma):
// vale mientras sea el mismo objeto `src` y sus campos (nivel, abierto y las referencias de fac, dif, pes y pendientes) no cambien. Se invalida solo cuando
// cambia alguno de ellos (ppAvanceAplica pone referencias nuevas, ppSigueCamino/ppNuevaRuta crean otro PP_P). Quien edite dif/pes/fac EN SITIO debe llamar a ppAvanceOlvida().
const PP_AVANCE_CACHE = { m: new WeakMap() };
const ppAvanceOlvida = () => (PP_AVANCE_CACHE.m = new WeakMap());
const ppAvanceEstado = (src = PP_P) => {
  const { nivel, fac, dif, pes, abierto, pendientes } = src, clave = [nivel, abierto, fac, dif, pes, pendientes];
  const hit = PP_AVANCE_CACHE.m.get(src);
  if (hit && hit.clave.every((v, i) => v === clave[i])) return hit.e;
  const e = PP_AVANCE.migra({ nivel, fac, dif, pes, abierto, pendientes }, ppAvanceCfg());
  PP_AVANCE_CACHE.m.set(src, { clave, e });
  return e;
};
// vuelca en la partida el estado nuevo (sin tocar estrellas, equipo ni lo demás)
const ppAvanceAplica = e => { ppAvanceOlvida(); Object.assign(PP_P, { nivel: e.nivel, fac: e.fac, dif: e.dif || {}, pes: e.pes || {}, abierto: e.abierto, pendientes: e.pendientes || [] }); };
// una victoria en el nivel global g del modo d.dif: el mundo y el nivel dentro del mundo salen de ppMundoDe
function ppAvanceGana(d, g) {
  const [m, l] = ppMundoDe(g);
  const r = PP_AVANCE.gana(ppAvanceEstado(), ppAvanceCfg(), m, d.dif || 0, l);
  ppAvanceAplica(r.e);
  return { nuevo: r.nuevo, ...(r.saltado ? { saltado: true } : {}), abre: r.abre };
}
// el estado tras saltar el jefe del mundo m, o null si no se puede (no se toca la partida hasta pagar)
function ppAvanceSaltaJefe(m) {
  const e = ppAvanceEstado(), r = PP_AVANCE.saltaJefe(e, ppAvanceCfg(), m);
  return r.e === e ? null : r.e;
}
// la partida abierta o, en la portada, la guardada (null si no hay camino empezado)
const ppAvanceFuente = () => PP_P || (SAVE.run && SAVE.run.v === 2 ? SAVE.run : null);
function ppMundoAbierto() {
  const f = ppAvanceFuente();
  return f ? PP_AVANCE.abierto(ppAvanceEstado(f)) : 0;
}
// ¿la partida `src` ya ha ganado (en cualquier dificultad) o saltado al jefe del Jardín? Es lo que abre el mundo 2
const ppAvanceJardin = src => !!src && PP_AVANCE.abierto(ppAvanceEstado(src)) >= 1;
const ppMundoAlcanzado = m => m <= ppMundoAbierto();
// el nivel global donde empieza el mundo abierto (lo que pide la Memoria: qué mundos se ven)
const ppNivelAbierto = () => PP_AVANCE.inicio(ppAvanceCfg(), ppMundoAbierto());
// los niveles ganados para los primeros pasos: dentro del tramo, el camino fácil de siempre; pasado el tramo, los nuevos de cualquier dificultad
function ppAvancePrimeros(nivel, src) {
  if (!src) return nivel;
  const e = ppAvanceEstado(src);
  return PP_AVANCE.tramoHecho(e, ppAvanceCfg()) ? PP_AVANCE.ganados(e) : nivel;
}
function ppAvancePosicion(src) {
  const l = PP_AVANCE.masLejos(ppAvanceEstado(src), ppAvanceCfg());
  return { mundo: l.mundo, nivel: Math.min(l.nivel, PP_MUNDOS[l.mundo].niveles - 1) };   // acabado el mundo, se queda en su último nivel
}
// la portada: ¿hay camino empezado? y por qué nivel (1 a N) va; cuenta cualquier dificultad (el más lejos del mundo más alto abierto)
function ppHayCamino() {
  const f = ppAvanceFuente();
  return !!f && PP_AVANCE.ganados(ppAvanceEstado(f)) > 0;
}
function ppNivelPortada() {
  const l = PP_AVANCE.masLejos(ppAvanceEstado(ppAvanceFuente()), ppAvanceCfg());
  return PP_AVANCE.inicio(ppAvanceCfg(), l.mundo) + l.nivel + 1;
}

;
// Fans of Pop · REPARTO DE LOS DIBUJOS EN TANDAS (dominio, tarea 153, ADR 262): qué dibujos de img-liso/ se piden primero (los que hacen falta para
// la portada, el camino y jugar el mundo del jugador y el siguiente) y cuáles van por detrás (el resto), y cuándo un punto de entrada
// (un nivel de otro mundo, el álbum, el perfil, la Feria…) puede abrirse o tiene que esperar. Lógica pura: sin pantalla, sin guardado,
// sin reloj ni red; recibe el mundo y las listas (js/comun/partida/carga-dibujos.js las junta y pide los dibujos).
// `c` (el contexto): { fondos: fondo de cada mundo, por su índice · flotantes: los comunes · flotaMundo: { fondo: [flotantes del mundo] } ·
// estilos: { índice de mundo: estilo de sus burbujas (bm-<estilo>-*) } · animales: sl-* de los Animales del álbum · perfil: arte del perfil ·
// propias: los dibujos propios de los mundos de la región 2 (propiasDe) }.
'use strict';
const PP_CARGA_REPARTO = (() => {
  const MUNDO = 'mundo:';
  const grupoMundo = m => MUNDO + m;
  const grupoFondo = k => 'fondo:' + k;   // el fondo de un mundo (fondo-<clave>) por sí solo: lo piden los paneles de perfil y la Memoria, que no abren el mundo
  const esMundo = g => g.startsWith(MUNDO);
  const numeroDe = g => Number(g.slice(MUNDO.length));
  const dedupe = lista => [...new Set(lista)];

  // el mundo en el que va el jugador al arrancar, por su camino guardado (`run`): el más alto abierto en cualquier dificultad (`abiertoDe(run)`, el
  // avance por dificultad de la tarea 809, ADR 402: lo mismo que mira la cámara del camino); sin camino válido, el primero (JUGAR empieza ahí)
  function mundoDeRun(run, abiertoDe) {
    if (!run || run.v !== 2 || !Number.isInteger(run.nivel) || run.nivel < 0) return 0;
    return abiertoDe(run);
  }
  // los mundos de la primera tanda: el primero (la portada y su fondo de Jardín), el del jugador y el siguiente (por si lo abre al ganar)
  function mundosPrimera(mundo, cuantos) {
    return dedupe([0, mundo, mundo + 1]).filter(m => Number.isInteger(m) && m >= 0 && m < cuantos).sort((a, b) => a - b);
  }
  // los mundos a los que sirve una flotante propia (la lista de flotantes de cada fondo) o una burbuja de estilo (bm-<estilo>-…)
  function mundosDeFlotante(k, c) { return c.fondos.map((f, i) => (c.flotaMundo[f] || []).includes(k) ? i : -1).filter(i => i >= 0); }
  function mundosDeEstilo(k, c) {
    const estilo = k.split('-')[1];
    return Object.keys(c.estilos).filter(i => c.estilos[i] === estilo).map(Number);
  }
  // los grupos de un dibujo: 'comun' (siempre), 'mundo:N' (el fondo, las flotantes y las burbujas de estilo de ese mundo), 'fondo:<dibujo>' (ese
  // fondo solo: lo muestran la Memoria y los paneles de perfil sin abrir el mundo), 'animales', 'feria' y 'perfil'
  function gruposDe(k, c) {
    const i = c.fondos.indexOf(k);
    if (i >= 0) return [grupoMundo(i), grupoFondo(k)];
    if (c.propias && c.propias[k]) return c.propias[k].map(grupoMundo);   // de la región 2: su camino, sus cositas y su jefe (propiasDe)
    if (k.startsWith('f-ev-')) return ['comun'];   // las cositas que flotan en el Mundo de Nieve (evento, no es un mundo del camino)
    if (k.startsWith('bm-')) return mundosDeEstilo(k, c).map(grupoMundo);
    if (k.startsWith('tablero-')) { const j = c.fondos.indexOf('fondo-' + k.slice(8)); if (j >= 0) return [grupoMundo(j)]; }   // el material del marco del tablero (tarea 854): con su mundo
    if (k.startsWith('f-') && !c.flotantes.includes(k)) return mundosDeFlotante(k, c).map(grupoMundo);
    if (c.animales.includes(k)) return ['animales'];
    if (k.startsWith('fe-')) return ['feria'];
    if (c.perfil.includes(k) && !k.startsWith('sl-')) return ['perfil'];
    return ['comun'];
  }
  // los dibujos propios de cada mundo que no van en la lista de siempre (los de la región 2: camino, cositas que flotan y jefe), como
  // { dibujo: [mundos] }. `piezas(fondo)` da los de un fondo ([] si no tiene); lo que ya está en `base` (la lista de siempre) o es un fondo
  // se queda con su grupo de siempre. Así entran con su mundo y nunca se ve el dibujo de repuesto (Pepins, 04-12-2026)
  function propiasDe(fondos, piezas, base) {
    const ya = new Set([...base, ...fondos]), propias = {};
    fondos.forEach((f, i) => {
      for (const k of dedupe(piezas(f))) if (!ya.has(k)) (propias[k] = propias[k] || []).push(i);
    });
    return propias;
  }
  // van siempre en la primera lo común y lo que sale sin que nadie lo pida y no se puede esperar: los Animales del álbum (equipo, pase, buzón),
  // el arte del perfil (duelos, enlaces) y la Feria (su bienvenida llega sola al camino); nunca se enseña un dibujo de repuesto (tarea 130).
  // En la segunda quedan solo los mundos de más allá del jugador
  const SIEMPRE = ['comun', 'animales', 'perfil', 'feria'];
  const enPrimera = (grupos, mundos) => grupos.some(g => SIEMPRE.includes(g) || (esMundo(g) && mundos.has(numeroDe(g))));
  // { primera, segunda }: la lista entera repartida (sin repetir) y en su orden; la primera es lo que espera la splash
  function reparte(lista, c, mundo) {
    const mundos = new Set(mundosPrimera(mundo, c.fondos.length)), primera = [], segunda = [];
    for (const k of dedupe(lista)) (enPrimera(gruposDe(k, c), mundos) ? primera : segunda).push(k);
    return { primera, segunda };
  }
  // los dibujos que necesita un punto de entrada, por los grupos que pide (['mundo:3'], ['animales', 'perfil']…)
  function clavesDe(lista, c, grupos) {
    return dedupe(lista).filter(k => gruposDe(k, c).some(g => grupos.includes(g)));
  }
  // ¿se puede abrir ya? 'lista' si han llegado todos, 'falla' si alguno no llegó ni al segundo intento (`falladas`), 'espera' si aún vienen
  function estado(claves, tiene, falladas) {
    if (claves.every(tiene)) return 'lista';
    return claves.some(k => !tiene(k) && falladas.has(k)) ? 'falla' : 'espera';
  }
  return Object.freeze({ grupoMundo, grupoFondo, mundoDeRun, mundosPrimera, gruposDe, propiasDe, reparte, clavesDe, estado });
})();

;
// Fans of Pop · LA CARGA DE LOS DIBUJOS EN DOS TANDAS (tarea 153, ADR 262). Se ejecuta nada más tener los mundos (js/comun/mundos/niveles.js) y el
// guardado, mucho antes que principal.js, y pide ya los dibujos de img-liso/ mientras el resto del código aún baja:
//  · la PRIMERA tanda es lo de la portada, el camino, los compañeros y Animales y jugar el mundo del jugador y el siguiente: la splash de core espera solo a esta
//    (ppArranque, ADR 091 y tarea #130: nunca se ven dibujos de repuesto);
//  · la SEGUNDA va por detrás, cuando la portada ya está pintada (trasPortada) y en reposo, en trozos pequeños: los fondos, flotantes y burbujas de estilo de los demás mundos, el arte del perfil
//    y la Feria.
// Quien abre algo que usa dibujos de la segunda (un nivel de otro mundo, los fondos del perfil o de la Memoria…) pregunta antes con
// PP_CARGA.espera(grupos, siga): si aún no han llegado, se piden ya solo sus claves y sale un aviso corto; `siga` corre cuando lleguen ellas; si alguno no llegó ni al
// segundo intento, el aviso de fallo con REINTENTAR (como la splash). El reparto es puro: js/comun/partida/carga-reparto.js.
'use strict';
const PP_CARGA = (() => {
  const R = PP_CARGA_REPARTO, falladas = new Set();
  let ctx = null, primera = null, fallo = false;
  const pend = new Set();   // las esperas vivas: { grupos, siga, descarta, pantalla }

  // las listas que el reparto necesita, juntadas de lo que ya hay cargado (PP_ESTILO_MUNDO: qué burbujas de estilo lleva cada mundo)
  function contexto() {
    if (ctx) return ctx;
    const estilos = {};
    for (const i of Object.keys(PP_ESTILO_MUNDO)) if (PP_ESTILO_MUNDO[i].burbuja) estilos[i] = PP_ESTILO_MUNDO[i].burbuja;
    const fondos = PP_MUNDOS.map(M => M.fondo);
    ctx = { fondos, flotantes: PP_FLOTANTES, flotaMundo: PP_FLOTA_MUNDO, estilos, animales: PP_ANIMALES_CON_DIBUJO.map(k => 'sl-' + k), perfil: PP_IMG_PERFIL,
      propias: R.propiasDe(fondos, piezasDe, PP_LISTA_IMG) };
    return ctx;
  }
  // los dibujos propios de un mundo por su fondo: su jefe disfrazado si lo tiene (js/comun/mundos/regiones/jefes.js; regiones 1 y 2) y lo suyo de
  // Yoshi (PP_YOSHI.delMundo en js/comun/dibujo/yoshi-nuevo.js): el camino de la región 1 y las cositas que flotan de las
  // regiones 2 a 4 (tarea 687; la Pesadilla del Jardín y los bichos sin cara son opcionales y van aparte: `opcionales`). Sin PP_YOSHI (los tests de la carga sola), ninguno
  function piezasDe(fondo) {
    if (typeof PP_YOSHI === 'undefined') return [];
    const jefe = PP_JEFES.delFondo(fondo), suyo = jefe ? ['sl-' + jefe.id] : [];
    return [...PP_YOSHI.delMundo(fondo, PP_FLOTA_MUNDO[fondo] || []), ...suyo];
  }
  // la lista entera que se reparte: la de siempre (PP_LISTA_IMG) más los fondos y los dibujos propios de los mundos de la región 2 que haya
  let entera = null;
  const listaEntera = () => entera || (entera = [...new Set([...PP_LISTA_IMG, ...contexto().fondos.flatMap(piezasDe)])]);
  // los OPCIONALES de todos los mundos (PP_YOSHI.opcionalesDe): la Pesadilla pintada y los bichos sin cara. El juego va sin ellos, así que no están en
  // ningún grupo que se espere: se bajan al final de la cola en reposo y su fallo no se apunta ni se enseña (tarea 687)
  const opcionalesTodos = () => {
    if (typeof PP_YOSHI === 'undefined') return [];
    const ya = new Set(listaEntera());
    return [...new Set(contexto().fondos.flatMap(f => PP_YOSHI.opcionalesDe(f, PP_FLOTA_MUNDO[f] || [])))].filter(k => !ya.has(k));
  };
  const anota = faltan => { faltan.forEach(k => falladas.add(k)); return faltan; };

  /* ---------- pedir dibujos: sin repetir y sin estorbar ---------- */
  const vuelo = new Map();   // las claves que ahora mismo bajan → su promesa (true si llegó): una clave en vuelo no se vuelve a pedir
  let crea = () => new Image(), cola = null, colaOpcional = [], bajada = null;
  // TROZO 20 (tarea 869): con la portada en marcha el navegador casi nunca está en reposo y cada trozo espera el tope de `cede` (1 s); medido
  // emulado (CPU x6, 4G lenta), la tanda baja de ~55 s con trozos de 10 a ~30 s con 20, sin tareas largas mayores (con 30 asomó una de 284 ms)
  const TROZO = 20, SEGURA_MS = 10000;
  const una = k => {
    if (ppTieneImg(k)) return Promise.resolve(true);
    if (vuelo.has(k)) return vuelo.get(k);
    const p = ppCargaUna(k, ppDibujoRuta(k), crea).then(ok => { vuelo.delete(k); return ok; });
    vuelo.set(k, p);
    return p;
  };
  // los que no llegaron ni al segundo intento (vacía si todo fue bien)
  const pide = lista => Promise.all(lista.map(una)).then(llegados => lista.filter((k, i) => !llegados[i]));
  // ceder el hilo: el navegador avisa cuando está en reposo (requestIdleCallback; el WebView de Android lo trae) y, si no, un respiro corto
  const cede = () => new Promise(ok => (typeof requestIdleCallback === 'function' ? requestIdleCallback(() => ok(), { timeout: 1000 }) : setTimeout(ok, 50)));
  // la segunda tanda, en reposo: trozos de TROZO dibujos uno tras otro, saltando lo que ya llegó o ya está en vuelo, cediendo entre trozo y trozo.
  // Devuelve los que no llegaron (los apunta en `falladas`); con `obligatoria` false (los opcionales) no apunta ni devuelve nada
  async function bajaEnReposo(lista, obligatoria = true) {
    const fallos = [];
    for (let i = 0; i < lista.length; i += TROZO) {
      const trozo = lista.slice(i, i + TROZO).filter(k => !ppTieneImg(k) && !vuelo.has(k));
      if (trozo.length) { const faltan = await pide(trozo); if (obligatoria) fallos.push(...anota(faltan)); }
      await cede();
    }
    return fallos;
  }

  // pide la primera tanda ya (la segunda espera a trasPortada). Devuelve la promesa de la primera (los que no llegaron; vacía si todo fue bien).
  // Solo arranca una vez: ppArranque la vuelve a pedir y recibe la misma, ya en marcha. `nueva` crea cada imagen (los tests, una de mentira)
  function arranca(nueva = () => new Image(), mundo = null) {
    if (primera) return primera;
    crea = nueva;
    const m = mundo === null ? R.mundoDeRun(SAVE.run, run => PP_AVANCE.abierto(ppAvanceEstado(run))) : mundo;
    const tandas = R.reparte(listaEntera(), contexto(), m);
    cola = tandas.segunda; colaOpcional = opcionalesTodos();
    primera = pide(tandas.primera).then(anota);
    // la red segura: si nadie avisa de la portada (tests, otros arranques) la segunda sale sola a los SEGURA_MS; el juego tiene que poder seguir sin red
    const seguro = setTimeout(trasPortada, SEGURA_MS);
    if (seguro && seguro.unref) seguro.unref();
    return primera;
  }
  // la portada ya está pintada (js/principal.js): empieza la segunda tanda, en reposo. Una sola vez; devuelve la promesa de que acabe (los tests la esperan)
  function trasPortada() {
    if (!bajada && cola) bajada = bajaEnReposo(cola).then(async fallos => { await bajaEnReposo(colaOpcional, false); return fallos; });
    return bajada || Promise.resolve([]);
  }

  /* ---------- el aviso de espera (css/espera.css) ---------- */
  const aviso = () => document.getElementById('pp-espera');   // la capa de index.html, encima de las ventanas
  function muestraEspera() {
    if (fallo) return;   // el fallo es pegajoso: nada lo tapa hasta recargar
    const el = aviso();
    el.className = 'pp-espera';
    el.innerHTML = `<span class="pp-espera-bolas"><i></i><i></i><i></i></span><p>${tr('Cargando dibujos…')}</p>`;
    el.hidden = false;
  }
  // el fallo, como el de la splash: nada de dibujos de repuesto; la página se recarga para pedirlos otra vez. Una vez puesto, ya no se
  // quita ni se repinta (ni lo oculta una espera que acaba, ni lo cancela «atrás»)
  function muestraFalla() {
    if (fallo) return;
    fallo = true;
    const el = aviso();
    el.className = 'pp-espera pp-espera-falla';
    el.innerHTML = `<p>${tr('No se han podido cargar los dibujos')}</p>`;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-btn2 pp-rosa'; b.textContent = tr('REINTENTAR');
    b.onclick = () => location.reload();
    el.appendChild(b); el.hidden = false;
  }
  const quitaAviso = () => { if (!pend.size && !fallo) aviso().hidden = true; };

  /* ---------- los puntos de entrada ---------- */
  const claves = grupos => R.clavesDe(listaEntera(), contexto(), grupos);
  const estado = grupos => R.estado(claves(grupos), ppTieneImg, falladas);
  // al llegar la segunda tanda: si están, se sigue con lo que se iba a abrir, salvo que el jugador ya esté en otra pantalla (o haya cancelado
  // con «atrás»); si no están, el fallo
  function alLlegar(e) {
    if (!pend.has(e)) return;   // cancelada
    pend.delete(e);
    if (estado(e.grupos) !== 'lista') { muestraFalla(); e.descarta(); return; }
    quitaAviso();
    if (PP_PANT.actual === e.pantalla) e.siga(); else e.descarta();
  }
  // ¿faltan dibujos de estos grupos? Si no, false y se sigue. Si sí, true: ya hay aviso y `siga` correrá cuando lleguen (el llamante
  // hace `if (PP_CARGA.espera(...)) return;` y deja que `siga` repita la apertura). `descarta` corre si `siga` no llega a correr (fallo,
  // otra pantalla o cancelada)
  function espera(grupos, siga, descarta = () => {}) {
    const est = estado(grupos);
    if (est === 'lista') return false;
    arranca();
    if (est === 'falla') { muestraFalla(); descarta(); return true; }
    const e = { grupos, siga, descarta, pantalla: PP_PANT.actual };
    pend.add(e); muestraEspera();
    pide(claves(grupos)).then(anota).then(() => alLlegar(e));   // ya y solo lo suyo, por delante de la cola en reposo
    return true;
  }
  // pedir sin avisar: para lo que no es de lo que se está haciendo (el fondo del panel del rival en un duelo en vivo). Ni capa de espera ni
  // fallo: `alLlegar` corre si llegan todos los dibujos de los grupos y, si no llegan, no pasa nada (quien lo pide se queda con lo de por defecto)
  function pideCallado(grupos, alLlegar = () => {}) {
    arranca();
    if (estado(grupos) === 'lista') { alLlegar(); return; }
    pide(claves(grupos)).then(faltan => { if (!faltan.length) alLlegar(); });
  }
  // lo mismo para quien no tiene nada que repetir: `siga` corre ya si los dibujos están o, si no, cuando lleguen
  function cuando(grupos, siga) { if (!espera(grupos, siga)) siga(); }
  // «atrás» con el aviso puesto: se quita y lo que esperaba no se abre
  function cancela() {
    const vivas = [...pend]; pend.clear();
    vivas.forEach(e => e.descarta());
    quitaAviso();
  }
  // lo que necesita jugar un nivel, Memoria o ver el camino de un mundo
  const deMundo = m => [R.grupoMundo(m)];
  // lo que necesita pintar esos fondos (por el nombre del dibujo, 'fondo-mar') sin abrir su mundo: el panel de perfil, la muestra de Memoria. Sin nombre, nada
  const deFondos = claves => [...new Set(claves.filter(Boolean))].map(R.grupoFondo);
  // la red de abajo: por si algo entró en un mundo sin preguntar, ppArranque mira cada poco el mundo de la pantalla y, si sus dibujos
  // no están, pone el aviso encima hasta que lleguen. Solo hay una espera a la vez
  let vigilando = false;
  function vigila(mundo) {
    if (vigilando || fallo || mundo === null) return;
    const grupos = deMundo(mundo);
    if (estado(grupos) === 'lista') return;
    vigilando = true;
    const libre = () => { vigilando = false; };
    espera(grupos, libre, libre);
  }
  return Object.freeze({ arranca, trasPortada, espera, cuando, pideCallado, cancela, vigila, deMundo, deFondos, una });   // `una`: pedir un dibujo sin repetir lo que ya baja (PP_YOSHI)
})();
if (typeof Image === 'function') PP_CARGA.arranca();   // en el navegador, ya: los dibujos empiezan a bajar con el código

;
// Fans of Pop · TABLERO: la lógica del pop-it (sin dibujo). Desde la fase 1 de los mundos (30-10-2026) es POP-IT PURO: tocar
// una burbuja revienta ella y sus vecinas (arriba, abajo, izquierda y derecha) que sigan levantadas, y lo reventado se queda
// reventado. Las DOBLES (mundo 2, con nata) necesitan dos golpes: el primero las deja normales; las TRIPLES (con cereza), tres.
// Las de HIELO solo revientan si las tocas a ellas y las CONCHAS, al tocarlas, solo revientan ellas (mundos 3 a 6). El nivel se pasa reventándolas
// todas antes de gastar los toques; el mínimo posible (las 3 estrellas) y el límite vienen del generador (js/comun/mundos/niveles.js).
'use strict';
// QUIÉN SALE ATRAPADO en cada nivel con rescate (Pepins, 25-11-2026: lista fija, de común a legendario). Va en el orden de
// PP_MUNDOS[m].amigos (datos en js/regiones/): en el Jardín, nadie (Becario, CrazyBunny y Cofre llegan al ganar a su jefe: coleccion/llegada-reglas.js, tarea 1046); la Pastelería, una COPIA al azar de uno que ya
// tienes (`copia`, como el cofre de estrellas) y el CEO; del mundo 3 al 10, el compañero de su tema, con el Astronauta al final; del 11 al 20, el de cada mundo de la región 2.
// Antes el Jardín y la Pastelería sacaban al azar entre los que faltaban y se llevaban los de otros mundos (el Astronauta salía en el 2).
const PP_RESCATES = Object.freeze([[], ['copia', 'ceo'], ['copito'], ['medusa'], ['algodon'], ['nubecita'], ['hada'], ['sirena'], ['maneki'], ['astro'],
  ['pulguita'], ['zorroguadana'], ['gatitollovido'], ['zombifresa'], ['foquito'], ['ambrosia'], ['templete'], ['nubeolimpica'], ['pocioncita'], ['reyconejo'],
  ['minerito'], ['tucanloco'], ['cactuspinchudo'], ['dinogominola'], ['bolitanieve'], ['piratapeque'], ['juguetecuerda'], ['aprendizmago'], ['gamerjoystick'], ['caballerito'],
  ['nebulin'], ['anillin'], ['meteorin'], ['cadete'], ['cometin'], ['gominolo'], ['gemelin'], ['galaxin'], ['estrellin'], ['constelin'],
  ['bufandin'], ['cacaolin'], ['tictaquin'], ['tiovivin'], ['tacita'], ['espiguin'], ['bellotin'], ['lunita'], ['cometina'], ['brotin'],
  ['linternin'], ['sellin'], ['imantin'], ['chispin'], ['derrapin'], ['naipin'], ['helicin'], ['manzanin'], ['torrecin'], ['coronin']]);   // del mundo 11 al 20 la región 2, del 21 al 30 la 3, del 31 al 40 la 4, del 41 al 50 la 5 y del 51 al 60 de la 6 (nivel 7 de cada uno; solo salen donde existe su región)
const ppRescateFijo = d => { const k = PP_MUNDOS[d.mundo].amigos.indexOf(d.l); return k < 0 ? null : (PP_RESCATES[d.mundo] || [])[k] || null; };
// el atrapado del nivel: el fijo si aún no lo tienes (si ya lo tienes, nadie); en el hueco `copia`, `fx.copia` (uno que ya tienes) o, sin colección, uno de los que no llevas. { id, copia } o null
function ppAtrapado(d, fx, libres) {
  const fijo = ppRescateFijo(d);
  if (fijo === 'copia') return fx.copia ? { id: fx.copia, copia: true } : libres.length ? { id: libres[d.g % libres.length], copia: false } : null;
  if (fijo) return libres.includes(fijo) ? { id: fijo, copia: false } : null;
  return libres.length ? { id: libres[d.g % libres.length], copia: false } : null;
}
// el tablero de un nivel `d` (de ppNivel). `fx.equipo`: los amigos que ya tienes (no salen atrapados); `fx.atrapables`, si llega, manda.
function ppNuevoTablero(d, fx) {
  const n = d.lado;
  const T = { d, tipo: d.jefe ? 'jefe' : 'sala', n, mask: d.mask, esp: PP_CAMALEON.copia(d.esp || null), nim: null, lo: !!d.lo, reg: d.reg || null, up: Uint8Array.from(d.need), sol: new Set(d.opt), slimes: {}, trampas: new Set(), miel: new Set(),
    toques: 0, pops: 0, pista: null, combo: 0, gratis: 0, mano: false, hecho: false, minimo: d.minimo ?? d.opt.length, limite: d.limite, saltaX: PP_SALTOS.factorDe(d) };   // `d.minimo`: el de la tabla de medidas de la región 3 (js/comun/mundos/regiones/limite.js)
  // el amigo atrapado vive en una burbuja levantada (se ve dentro); siempre el mismo sitio para el mismo nivel
  if (d.amigos) {
    // `fx.atrapables`: los de rescate que aún no tienes en la colección (js/comun/coleccion/coleccion.js)
    const libres = fx.atrapables || PP_SLIME_IDS.filter(id => !fx.equipo.includes(id));
    const sitios = [...T.up.keys()].filter(i => T.up[i] && !(d.mec && PP_MEC.tapadas(d.mec).includes(i))), a = ppAtrapado(d, fx, libres);   // la lista fija (PP_RESCATES)
    if (a && sitios.length) { T.slimes[sitios[(d.g * 7) % sitios.length]] = a.id; T.rescateCopia = a.copia; }
  }
  if (d.mec) ppMecNuevo(T, d);   // la bola de nieve, el carrusel o la tetera (js/comun/partida/mecanicas-partida.js)
  if (fx.pista) ppPista(T);
  return T;
}
// lo que revienta tocar i (con las de hielo y las conchas de los mundos 3 a 6: ppEfecto en niveles.js)
const ppVecinas = (T, i) => ppEfecto(T.n, T.mask, T.esp, i);
function ppResuelto(T) { for (let i = 0; i < T.up.length; i++) if (T.up[i]) return false; return true; }
// las estrellas: 3 con el mínimo posible de toques, 2 a medio camino entre el mínimo y el límite, 1 si lo pasas justo
// (con el Imán de estrellas, T.iman, la 3.ª pide menos: js/comun/coleccion/habilidades.js); en un nivel duelo (js/comun/nim/nimnivel.js): las de su barra,
// que va por tiempo (tarea 798; sin barra, el cálculo viejo por errores)
function ppEstrellas(T) { if (T.nim && T.nim.barra) return PP_DUELO_ESTRELLAS.estrellas(T.nim.barra); if (T.nim) return 3 - Math.min(2, T.nim.errores); return PP_HAB.estrellas(T.toques, T.minimo, T.limite, T.iman || 0); }
// con cohetes el orden importa (js/comun/dibujo/cohetes.js): la pista es el primer toque de la solución, el que no levanta nada; sin ellos, uno al azar
const ppSolEnOrden = T => !!T.mec || PP_COHETES.hay(T.esp) || PP_CAMALEON.hay(T.esp);   // (y con las aspas camaleón, que cambian de cara con cada toque: regiones/camaleon.js)
function ppPista(T) { if (T.mec) { T.pista = ppMecPista(T); return; } const s = [...T.sol]; T.pista = s.length ? s[ppSolEnOrden(T) ? 0 : Math.floor(Math.random() * s.length)] : null; }
// un toque. `slime` = lo da un amigo (no cuenta ni rompe el combo). Devuelve qué ha pasado para partida.js:
// pops (las que han reventado), grietas (las dobles que pasan a normales), subes (las que levanta un cohete), si está resuelto y si se
// han acabado los toques.
function ppToca(T, i, slime = false) {
  if (T.hecho || (!T.mask[i] && !(T.mec && i < 0))) return null;   // (i < 0: el chorro de la tetera)
  if (T.lo) return ppTocaLO(T, i, slime);   // modo pesadilla
  // los toques gratis de un compañero (`slime`) apagan los cohetes: revientan sin levantar su fila (Hada, tarea 349; js/comun/dibujo/cohetes.js)
  const hecho = T.mec ? ppMecJuega(T, i, slime) : PP_COHETES.aplica(T.n, T.mask, T.esp, T.up, ppVecinas(T, i), slime);   // con mecánica de mundo, sus reglas
  if (!hecho) return null;
  const { pops, grietas, subes } = hecho;
  let libre = slime || hecho.gasta === false;   // el chorro de té no gasta toque
  if (!libre) { PP_CAMALEON.tras(T.n, T.mask, T.esp, null, T.miel); if (T.gratis > 0) { T.gratis--; libre = true; } else T.toques++; }   // cada toque del jugador da la vuelta a las aspas camaleón
  T.pops += pops.length;
  const monedas = pops.filter(j => T.esp && T.esp[j] === PP_ESP.moneda).length;   // las monedas píxel que revientan del todo regalan un toque (regiones/moneda.js)
  T.limite += monedas;
  const golpes = pops.length + grietas.length;
  if (!slime && !hecho.previa) T.combo = golpes >= 3 ? T.combo + 1 : 0;   // colocar la torre o girar una carta ni sube ni rompe el combo
  T.hecho = ppResuelto(T);
  // lo que falta, con el mínimo de toques: para la pista de Lola, la manita y los amigos que saltan
  if (!T.mec) T.sol = new Set(T.hecho ? [] : ppOptimo(T.n, T.mask, Array.from(T.up), 80000, T.esp));
  if (T.mec) { ppMecResuelve(T); if (T.pista !== null && T.pista !== ppMecPista(T)) T.pista = null; }
  else if (T.pista !== null && (!T.sol.has(T.pista) || (ppSolEnOrden(T) && T.pista !== [...T.sol][0]))) T.pista = null;
  const sinToques = !T.hecho && T.toques >= T.limite && T.gratis === 0;
  return { pops, grietas, subes, castigo: 0, hecho: T.hecho, libre, slime, golpes, sinToques, monedas, camino: hecho.camino, desde: hecho.desde, chorro: hecho.chorro ?? null, gira: !!hecho.gira, recien: !!hecho.recien, previa: !!hecho.previa, tc: hecho.tc || null,
    destapadas: hecho.destapadas ?? null, resbala: hecho.resbala ?? null, espejo: hecho.espejo ?? null, serpiente: hecho.serpiente ?? null };   // lo que la mecánica anima y avisa
}
// MODO PESADILLA («Lights Out», el primer boceto): tocar le da la vuelta a la burbuja y a sus vecinas; las hundidas vuelven a subir.
// La solución que queda se lleva al día como en el prototipo: tocar una de la solución la quita; tocar otra, la añade.
function ppTocaLO(T, i, slime) {
  const pops = [], subes = [];
  for (const j of ppAfectaLO(T.reg, T.n, T.mask, i)) { T.up[j] ^= 1; (T.up[j] ? subes : pops).push(j); }
  let libre = slime;
  if (!slime) { if (T.gratis > 0) { T.gratis--; libre = true; } else T.toques++; }
  T.pops += pops.length;
  if (!slime) T.combo = pops.length > subes.length && pops.length >= 3 ? T.combo + 1 : 0;
  if (T.sol.has(i)) T.sol.delete(i); else T.sol.add(i);
  T.hecho = ppResuelto(T);
  if (T.hecho) T.sol = new Set();
  if (T.pista !== null && !T.sol.has(T.pista)) T.pista = null;
  const sinToques = !T.hecho && T.toques >= T.limite && T.gratis === 0;
  return { pops, grietas: [], subes, castigo: 0, hecho: T.hecho, libre, slime, golpes: pops.length, sinToques };
}

;
// Fans of Pop · LAS MECÁNICAS DE MUNDO dentro de la partida (tarea 1012): lo que une las reglas (mundos/mecanicas/mecanicas.js) con el tablero `T` del
// nivel abierto: el estado, la jugada (ppToca, tablero.js), la solución que se lleva al día, la pista y la tetera al tocarla.
'use strict';
// al armar el tablero: el estado de la mecánica y, si la hay, su copia de `esp` (el carrusel la mueve). La primera jugada de la solución, en `T.mec.sig`
function ppMecNuevo(T, d) {
  if (!d.mec) return;
  T.mec = PP_MEC.nueva(T.n, T.mask, d.mec);
  T.esp = T.esp && T.esp.slice();
  ppMecSolucion(T, d.opt);
}
// `T.sol` solo lleva casillas; `T.mec.sig`, la primera jugada de verdad, que puede ser un chorro de té (< 0)
function ppMecSolucion(T, toques) {
  T.mec.sig = toques.length ? toques[0] : null;
  T.sol = new Set(toques.filter(i => i >= 0));
}
// el estado para mirar en una copia del tablero (el vídeo de la jugada), sin tocar el de verdad
const ppMecCopia = e => (e ? PP_MEC.copia(e) : null);
// la jugada i con la mecánica: cambia T.up, T.esp y el estado; lo que se mueve con el carrusel arrastra a los atrapados y a la miel. null si no vale
function ppMecJuega(T, i, apaga) {
  const e = T.mec, lleno = e.te >= PP_MEC.TE_CHORRO;
  const r = PP_MEC.juega(T.n, T.mask, T.esp, T.up, e, i, apaga);
  if (!r) return null;
  if (r.tc) ppMecTc(T, r);
  if (r.gira) {
    const sigue = new Map(e.aro.map((c, k) => [c, e.aro[(k + 1) % e.aro.length]])), a = j => (sigue.has(j) ? sigue.get(j) : j);
    const atrapados = {}; for (const [j, id] of Object.entries(T.slimes)) atrapados[a(+j)] = id;
    T.slimes = atrapados; T.miel = new Set([...T.miel].map(a));
    r.pops = r.pops.map(a); r.grietas = r.grietas.map(a); r.subes = r.subes.map(a);
  }
  r.recien = e.tipo === 'tetera' && !lleno && e.te >= PP_MEC.TE_CHORRO;   // acaba de llenarse para un chorro
  return r;
}
// torre y cartas (mundos 59 y 60): con el compañero de la torre, dispara nada más colocarla; un regalo da sus toques
function ppMecTc(T, r) {
  const { colocada, carta } = r.tc;
  r.previa = colocada !== undefined || !!carta;   // no es un pop: ni «¡Gratis!» ni decide la burbuja arcoíris
  if (colocada !== undefined && typeof ppEquipoNivel === 'function' && ppEquipoNivel(T.d).some(id => ppFxDe(id).torre)) PP_MEC_TC.dispara(T.n, T.mask, T.esp, T.up, T.mec, r);
  if (carta && carta.que === 'regalo') T.limite += PP_MEC_TC.REGALO;
}
// lo que queda por hacer tras una jugada
// (antes, lo que una ayuda o un místico haya dejado al descubierto: cambian `up` sin pasar por PP_MEC.juega)
function ppMecResuelve(T) {
  const fuera = PP_MEC.revela(T.n, T.mask, T.up, T.mec);
  if (fuera.length) PP_MEC_DIBUJO.destapa(T, fuera);
  ppMecSolucion(T, T.hecho ? [] : PP_MEC_MEDIR.plan(T.n, T.mask, T.esp, T.up, T.mec).toques);
  if (T.mec.tipo === 'horda' && typeof PP_HORDA !== 'undefined') PP_HORDA.mira(T);   // ¿toca elegir poder? (horda.js)
}
// tocar una escondida o una cerrada no vale y no gasta nada: se avisa. true si no se puede tocar
function ppMecAvisa(T, i) {
  const e = T.mec;
  if (!e || i < 0 || !T.mask[i] || !T.up[i] || PP_MEC.tocable(e, T.up, i)) return false;
  const k = e.nums ? e.nums.indexOf(i) : -1;
  const aviso = e.muro ? tr('¡Muralla! Enciende las antorchas.') : k > 0 ? tr('¡Cerrada! Primero la {n}.', { n: k }) : tr('¡Escondida! Haz pop al lado.');
  ppFlota(aviso, null, 'medio', '#8a5ac0');
  play('ppUnpop', i);
  return true;
}
// lo que hace el compañero de cada mecánica: false si no le queda nada que hacer
const PP_MEC_COMPANERO = Object.freeze({
  camuflaje: (T, e) => {
    const fuera = PP_MEC.destaparTodas(e);
    if (!fuera.length) return false;
    PP_MEC_DIBUJO.destapa(T, fuera); ppFlota(tr('¡Linterna encendida!'), null, 'medio', '#e0a800');
    return true;
  },
  orden: (T, e) => {
    const c = PP_MEC.sellar(e, T.up);
    if (c < 0) return false;
    PP_MEC_DIBUJO.destapa(T, [c]); ppFlota(tr('¡Sellada! Ya se puede tocar.'), null, 'medio', '#8a5ac0');
    return true;
  },
  grua: (T, e) => { e.usos++; ppFlota(tr('¡Un cambio más!'), null, 'medio', '#e07a00'); return true; },
  muralla: (T, e) => {
    const c = PP_MEC.enciende(e, T.up);
    if (c < 0) return false;
    ppFlota(tr('¡Antorcha encendida!'), null, 'medio', '#e07a00');
    return true;
  },
  charco: (T, e) => {
    if (PP_MEC_CH.limpia(e, T.up) < 0) return false;
    ppFlota(tr('¡Charco limpio!'), null, 'medio', '#c06a10');
    return true;
  },
  horda: (T, e) => {
    if (!PP_MEC_CH.cuatro(e)) return false;
    ppFlota(tr('¡La próxima eliges entre 4!'), null, 'medio', '#e0458f');
    return true;
  },
  espejo: (T, e) => {
    if (e.suelto) return false;
    e.suelto = true; ppFlota(tr('¡Un toque suelto y gratis!'), null, 'medio', '#3a7ac0');
    return true;
  },
  serpiente: (T, e) => {
    if (!PP_MEC_ES.duerme(e)) return false;
    ppFlota(tr('¡Dulces sueños, serpiente!'), null, 'medio', '#4a9a50');
    return true;
  },
  cartas: (T, e) => {
    if (PP_MEC_TC.mira(e) < 0) return false;
    ppFlota(tr('¡Carta vista!'), null, 'medio', '#c98a12');
    return true;
  },
});
// el compañero de una mecánica (`fx.mecanica`, companeros-region6.js): al saltar en un nivel de la suya, hace lo suyo.
// false si aquí no tiene nada que hacer (salta como cualquiera)
function ppMecAyuda(T, fx) {
  const e = T.mec;
  if (!e || fx.mecanica !== e.tipo || !PP_MEC_COMPANERO[e.tipo](T, e)) return false;
  ppMecResuelve(T); T.pista = null; ppManitaSigue(T); play('ppPista');
  return true;
}
// GRÚA: el jugador arrastra la burbuja a sobre su vecina b. No gasta toque ni toca el combo; el vídeo de la mejor jugada no sabe repetirlo
function ppMecCambia(T, a, b) {
  const e = T.mec;
  if (!e || T.hecho || T.parado || !PP_MEC.cambia(T.n, T.mask, T.up, T.esp, e, a, b)) return false;
  const sa = T.slimes[a], sb = T.slimes[b];
  delete T.slimes[a]; delete T.slimes[b];
  if (sa) T.slimes[b] = sa;
  if (sb) T.slimes[a] = sb;
  T.jugada = null; T.tocado = true; e.demo = false;
  ppMecResuelve(T); T.pista = null; ppManitaSigue(T);
  return true;
}
// primer nivel (`T.mano`): lo que la manita enseña de cada mecánica, o undefined si ya toca seguir la solución
const PP_MEC_ENSENA = Object.freeze({
  charco: (T, e) => (T.toques ? undefined : Object.keys(e.charcos).map(Number).find(i => T.up[i] && T.up[e.charcos[i]])),
  muralla: (T, e) => (e.muro.length ? e.antorchas.find(i => T.up[i]) ?? null : undefined),
  serpiente: (T, e) => (T.toques ? undefined : PP_MEC_ES.cabeza(e)),
  // la carta con regalo, mientras no se haya girado ninguna
  cartas: (T, e) => {
    const al = T.d.mec.cartas;
    if (T.toques || Object.keys(e.cartas).length < Object.keys(al).length) return undefined;
    return Object.keys(e.cartas).map(Number).find(i => e.cartas[i] === 'regalo');
  },
});
// la primera jugada de la solución ya no haría nada (toque suelto del espejo o poder de la horda): mejor cualquiera que siga arriba
function ppMecEnVano(T, e, s) {
  if (s === null) return false;
  if (e.suelto) return !ppEfecto(T.n, T.mask, T.esp, s).some(j => T.up[j]);
  return !!e.poder && !PP_MEC_CH.alcance(T.n, T.mask, T.esp, e.poder, s).some(j => T.up[j]);
}
// la casilla que se señala: la de la primera jugada; si es un chorro, la tetera y, ya inclinada, la mitad de su fila
function ppMecPista(T) {
  const e = T.mec, s = e.sig;
  const ensena = T.mano && PP_MEC_ENSENA[e.tipo] ? PP_MEC_ENSENA[e.tipo](T, e) : undefined;
  if (ensena !== undefined) return ensena;
  if (ppMecEnVano(T, e, s)) return T.up.findIndex(v => v > 0);
  if (s === null || s >= 0) return s === null ? [...T.sol][0] ?? null : s;
  if (!e.armada) return e.c;
  const fila = PP_MEC.fila(T.n, T.mask, -1 - s);
  return fila[Math.floor(fila.length / 2)];
}
// un toque del jugador sobre la casilla i: devuelve la jugada que toca hacer, o null si el toque se queda en la tetera o la bola
function ppMecToque(T, i) {
  const e = T.mec;
  if (ppMecAvisa(T, i)) return null;
  if (e.pendientes && !e.poder && typeof PP_HORDA !== 'undefined') { PP_HORDA.abre(T); return null; }   // primero se elige (horda.js)
  if (i === PP_MEC.objeto(e)) {
    if (e.tipo !== 'tetera') return null;
    if (e.te < PP_MEC.TE_CHORRO) { ppFlota(tr('¡Aún le falta té!'), null, 'medio', '#c98a2e'); play('ppUnpop', i); return null; }
    e.armada = !e.armada; play('ppPista');
    if (e.armada) ppFlota(tr('¡Toca una fila!'), null, 'medio', '#c98a2e');
    if (T.pista !== null) T.pista = ppMecPista(T);
    if (T.mano && e.armada && e.sig < 0) T.pista = ppMecPista(T);
    return null;
  }
  return e.tipo === 'tetera' && e.armada ? -1 - Math.floor(i / T.n) : i;   // (la grúa también se «arma»: ahí el toque es normal)
}
// lo que explica Lola la primera vez (PP_TUTO.mec_<tipo>); en el primer nivel de su mundo, además, la manita señala el primer toque
function ppTutorialesMecanica(d) {
  if (!d.mec || d.nim) return;
  ppTutorial('mec_' + d.mec.tipo);
  const T = PP_P && PP_P.T;
  if (!T || !T.mec || !T.mano) return;
  if (T.mec.tipo === 'grua') { T.mec.demo = true; T.pista = null; }   // primero la manita arrastrando (dibujo/mecanicas-r6-dibujo.js)
  if (['muralla', 'charco', 'serpiente', 'cartas'].includes(T.mec.tipo)) T.pista = ppMecPista(T);
}
