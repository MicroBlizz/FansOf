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
