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
