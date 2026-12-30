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
