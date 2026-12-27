// Fans of Pop · COLECCIÓN DE COMPAÑEROS (dominio; tarea #142, ADR 157): qué compañeros tienes, sus estrellas y repetidos, el equipo de
// cada modo (N Niveles, P Pesadilla, D Duelos) con sus casillas, el premio de cada página del álbum, los contadores de las vías por
// logros y lo que hace cada uno según sus estrellas. Funciones puras: sin SAVE, reloj, azar, red ni dibujo; el estado entra y sale
// como objeto nuevo (nunca se cambia el que llega). Los errores son resultados con nombre (ver ERRORES). Datos: js/comun/coleccion/companeros-datos.js.
'use strict';
const PP_COLE = (() => {
  const C = PP_COMP, M = C.MISTICOS, MODOS = Object.freeze(['N', 'P', 'D']), TOPE_EST = 5;
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const ERRORES = Object.freeze(['no_existe', 'no_tiene', 'modo', 'otro_modo', 'ya_esta', 'lleno', 'no_esta', 'tope', 'sin_repetido', 'monedas', 'incompleta', 'ya_cobrada', 'pagina']);
  const existe = id => Object.prototype.hasOwnProperty.call(C.INFO, id);
  const modoDe = id => C.HAB[C.INFO[id].hab].modo;
  // los místicos y el mítico (rareza m y x; js/comun/misticos/companeros-misticos.js) pueden ir en más de un equipo (`modos` de su habilidad) y no suben de estrellas
  const sirveEn = (id, m) => (C.HAB[C.INFO[id].hab].modos || [modoDe(id)]).includes(m);
  const esMistico = id => existe(id) && ['m', 'x'].includes(C.INFO[id].rar);
  const copia = e => ({
    v: 1, tiene: Object.fromEntries(Object.entries(e.tiene).map(([k, x]) => [k, { est: x.est, rep: x.rep }])),
    eq: { N: [...e.eq.N], P: [...e.eq.P], D: [...e.eq.D] }, cas: { ...e.cas }, pags: { ...e.pags }, cont: { ...e.cont }, pagsMejora: { ...e.pagsMejora }, guardados: { ...e.guardados },
  });
  // un estado nuevo: Lola de serie (en el equipo de Niveles) y las casillas de serie de cada modo
  function nuevo() {
    const c = C.PRECIOS.casillas;
    return { v: 1, tiene: { lola: { est: 1, rep: 0 } }, eq: { N: ['lola'], P: [], D: [] }, cas: { N: c.N.serie, P: c.P.serie, D: c.D.serie }, pags: {}, pagsMejora: {}, guardados: {}, cont: { duelos: 0, jefes: 0 } };
  }
  // lo guardado (o nada) → un estado válido: lo que no existe o no cuadra se descarta, nunca se rompe la partida
  function lee(g) {
    if (!g || g.v !== 1 || typeof g.tiene !== 'object') return nuevo();
    const e = nuevo(), c = g.cas || {}, q = g.eq || {};
    leeTiene({ ...(esObjeto(g.guardados) ? g.guardados : {}), ...(g.tiene || {}) }, e);
    for (const m of MODOS) e.cas[m] = entero(c[m], C.PRECIOS.casillas[m].serie, topeDe(m, c[m]));
    for (const m of MODOS) e.eq[m] = [...new Set(q[m] || [])].filter(id => e.tiene[id] && sirveEn(id, m)).slice(0, e.cas[m]);
    leePaginas(g, e);
    e.cont = { duelos: entero(g.cont && g.cont.duelos, 0, 1e6), jefes: entero(g.cont && g.cont.jefes, 0, 1e6) };
    return e;
  }
  const esObjeto = x => !!x && typeof x === 'object' && !Array.isArray(x);
  // lo que tienes: un místico no tiene estrellas ni repetidos. Lo que esta versión no conoce (los místicos fuera de pruebas, o de una versión nueva) no se pierde:
  // se guarda tal cual en `guardados` y, cuando una versión que sí lo conoce lo lee, vuelve a `tiene`
  function leeTiene(tiene, e) {
    for (const [id, x] of Object.entries(tiene)) {
      if (!existe(id)) { if (esObjeto(x)) e.guardados[id] = x; continue; }
      e.tiene[id] = esMistico(id) ? { est: 1, rep: 0 } : { est: entero(x && x.est, 1, TOPE_EST), rep: entero(x && x.rep, 0, 99) };
    }
  }
  // las páginas cobradas y las que ya tienen la mejora del premio nuevo (una partida de antes no la trae: queda por mejorar)
  function leePaginas(g, e) {
    for (const p of C.PAGINAS) {
      if (!(g.pags && g.pags[p.id])) continue;
      e.pags[p.id] = true;
      if (g.pagsMejora && g.pagsMejora[p.id]) e.pagsMejora[p.id] = true;
    }
  }
  function entero(x, min, max) { const n = Math.floor(Number(x)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min; }
  // el tope de casillas de un modo; quien compró el 6.º hueco de antes lo conserva en Niveles
  const topeDe = (m, actual) => Math.max(C.PRECIOS.casillas[m].tope, m === 'N' ? Math.min(6, actual || 0) : 0);
  // lo de antes del álbum: los amigos vistos, el equipo del camino y los huecos comprados (SAVE.huecos)
  function desdeViejo(vistos, equipo, huecos) {
    const e = nuevo();
    for (const id of Object.keys(vistos || {})) if (existe(id) && !e.tiene[id]) e.tiene[id] = { est: 1, rep: 0 };
    e.cas.N = Math.min(6, C.PRECIOS.casillas.N.serie + entero(huecos, 0, 3));
    const eqN = (equipo || []).filter(id => e.tiene[id] && modoDe(id) === 'N');
    e.eq.N = (eqN.length ? [...new Set(eqN)] : e.eq.N).slice(0, e.cas.N);
    return e;
  }
  // los repetidos que piden las estrellas que faltan hasta 5 (con 5 estrellas, ninguno)
  const faltan = est => C.PRECIOS.repetidos.slice(est - 1).reduce((a, n) => a + n, 0);
  // conseguir un compañero: nuevo, o un repetido para subirle estrellas (si los que ya guardas cubren todas las que faltan, `sobra`: monedas)
  function gana(e, id) {
    if (!existe(id)) return error('no_existe');
    const n = copia(e), x = n.tiene[id];
    if (!x) { n.tiene[id] = { est: 1, rep: 0 }; return ok({ estado: n, nuevo: true, sobra: 0 }); }
    if (esMistico(id)) return ok({ estado: n, nuevo: false, sobra: 0 });   // un místico no tiene repetidos ni estrellas
    if (x.rep >= faltan(x.est)) return ok({ estado: n, nuevo: false, sobra: C.PRECIOS.sobra });
    x.rep++;
    return ok({ estado: n, nuevo: false, sobra: 0 });
  }
  // el rescate de un nivel solo da el compañero la primera vez en tu vida (Pepins, 19-11-2026): reiniciar el camino no da repetidos
  function rescata(e, id) {
    if (!existe(id)) return error('no_existe');
    if (e.tiene[id]) return ok({ estado: copia(e), nuevo: false, sobra: 0 });
    return gana(e, id);
  }
  // cuánto cuesta la siguiente estrella
  function costeEstrella(e, id) {
    if (!existe(id)) return error('no_existe');
    const x = e.tiene[id];
    if (!x) return error('no_tiene');
    if (x.est >= TOPE_EST || esMistico(id)) return error('tope');
    const repetidos = C.PRECIOS.repetidos[x.est - 1];
    if (x.rep < repetidos) return error('sin_repetido');
    return ok({ monedas: C.PRECIOS.estrellas[x.est - 1], repetidos });
  }
  function subeEstrella(e, id, monedas) {
    const c = costeEstrella(e, id);
    if (!c.ok) return c;
    if (monedas < c.monedas) return error('monedas');
    const n = copia(e);
    n.tiene[id].est++; n.tiene[id].rep -= c.repetidos;
    return ok({ estado: n, gasta: c.monedas });
  }
  // el equipo de cada modo
  const valeModo = m => MODOS.includes(m);
  function pon(e, m, id) {
    if (!valeModo(m)) return error('modo');
    if (!existe(id)) return error('no_existe');
    if (!e.tiene[id]) return error('no_tiene');
    if (!sirveEn(id, m)) return error('otro_modo');
    if (e.eq[m].includes(id)) return error('ya_esta');
    if (e.eq[m].length >= e.cas[m]) return error('lleno');
    const n = copia(e); n.eq[m].push(id);
    return ok({ estado: n });
  }
  function quita(e, m, id) {
    if (!valeModo(m)) return error('modo');
    if (!e.eq[m].includes(id)) return error('no_esta');
    const n = copia(e); n.eq[m] = n.eq[m].filter(k => k !== id);
    return ok({ estado: n });
  }
  // la siguiente casilla de un modo: { monedas, perlas } (perlas null si no se vende con perlas); error 'tope' si no quedan
  function precioCasilla(e, m) {
    if (!valeModo(m)) return error('modo');
    const p = C.PRECIOS.casillas[m], k = e.cas[m] - p.serie;
    if (e.cas[m] >= p.tope) return error('tope');
    return ok({ monedas: p.monedas[k], perlas: p.perlas ? p.perlas[k] : null });
  }
  function abreCasilla(e, m) {
    const p = precioCasilla(e, m);
    if (!p.ok) return p;
    const n = copia(e); n.cas[m]++;
    return ok({ estado: n, precio: p });
  }
  // las páginas del álbum: cuántos tienes y si ya cobraste su premio
  const pagina = pid => C.PAGINAS.find(p => p.id === pid);
  const idsDe = pid => C.IDS.filter(id => C.INFO[id].pag === pid);
  // los que da el premio de una página (vía 'pagina': el Panda y los místicos) y el que da el álbum entero (vía 'album': el mítico) no cuentan para completarla
  const ganaPagina = pid => idsDe(pid).filter(id => C.INFO[id].via.t === 'pagina');
  const sinContar = id => ['pagina', 'album', 'evento'].includes(C.INFO[id].via.t);
  function progreso(e, pid) {
    if (!pagina(pid)) return error('pagina');
    const ids = idsDe(pid).filter(id => !sinContar(id)), tengo = ids.filter(id => e.tiene[id]).length;
    const falta = ids.length - tengo, cobrada = !!e.pags[pid];
    // `mejora`: cobrada con el premio de antes (300 monedas y 1 perla): con los místicos queda lista otra vez para cobrar la diferencia
    return ok({ tengo, total: ids.length, completa: falta === 0, cobrada, mejora: cobrada && !!M && !e.pagsMejora[pid] });
  }
  // el premio de una página: el de siempre y, con los místicos (M), el nuevo (monedas, perlas, corazones infinitos y ayudas) más sus místicos
  function premioDe(pid) {
    const p = pagina(pid);
    if (!p) return null;
    return M ? Object.freeze({ ...p.premio, ...M.premio, misticos: ganaPagina(pid).filter(esMistico) }) : p.premio;
  }
  const resta = (a, b) => Math.max(0, (a || 0) - (b || 0));
  // lo que falta por dar a quien ya cobró el de antes: la diferencia en monedas y perlas, lo demás entero y sus místicos (el marco y el compañero de antes, no otra vez)
  function premioMejora(pid) {
    const p = pagina(pid);
    if (!p || !M) return null;
    const d = { monedas: resta(M.premio.monedas, p.premio.monedas), perlas: resta(M.premio.perlas, p.premio.perlas) };
    if (M.premio.infinitas) d.infinitas = M.premio.infinitas;
    if (M.premio.ayudas) d.ayudas = { ...M.premio.ayudas };
    d.misticos = ganaPagina(pid).filter(esMistico);
    return Object.freeze(d);
  }
  // con todas las páginas cobradas (y, con los místicos, con el premio nuevo: quien cobró todo con el de antes espera a mejorar la última) llega el mítico (a quien aún no lo tiene)
  const albumListo = e => C.PAGINAS.every(p => e.pags[p.id] && (!M || e.pagsMejora[p.id]));
  const mitico = e => (albumListo(e) ? C.IDS.filter(id => C.INFO[id].via.t === 'album' && !e.tiene[id]) : []);
  // da los compañeros del cobro (y el mítico si ya está el álbum) a un estado ya con la página cobrada: { estado, ganados }
  function daCompaneros(e, ids) {
    let n = e;
    const ganados = [];
    for (const id of [...ids, ...mitico(e)]) {
      const r = gana(n, id);
      n = r.estado;
      if (r.nuevo || !esMistico(id)) ganados.push(id);
    }
    return { estado: n, ganados };
  }
  // cobrar una página completa, o su mejora si la cobraste con el premio de antes. Devuelve el premio a dar (con `misticos` y `companero`: ids, no se dan solos),
  // los compañeros ganados (`ganados`: ya están en el estado nuevo) y si era `mejora`
  function cobraPagina(e, pid) {
    const p = progreso(e, pid);
    if (!p.ok) return p;
    if (!p.mejora && p.cobrada) return error('ya_cobrada');
    if (!p.cobrada && !p.completa) return error('incompleta');
    const n = copia(e), mejora = p.cobrada;
    n.pags[pid] = true;
    if (M) n.pagsMejora[pid] = true;
    const ids = mejora ? ganaPagina(pid).filter(esMistico) : ganaPagina(pid), d = daCompaneros(n, ids);
    return ok({ estado: d.estado, premio: mejora ? premioMejora(pid) : premioDe(pid), ganados: d.ganados, mejora });
  }
  // los logros de duelos: cuenta una victoria contra la máquina (y si era un jefe) y da los compañeros que ya tocan
  function cuentaDuelo(e, jefe) {
    let n = copia(e); n.cont.duelos++; if (jefe) n.cont.jefes++;
    const nuevos = [];
    for (const id of C.IDS) {
      const v = C.INFO[id].via, llega = (v.t === 'duelos' && n.cont.duelos >= v.n) || (v.t === 'jefes' && n.cont.jefes >= v.n);
      if (llega && !n.tiene[id]) { n = gana(n, id).estado; nuevos.push(id); }
    }
    return ok({ estado: n, nuevos });
  }
  // las vías del juego. Los que pueden salir atrapados en un nivel: los de rescate que aún no tienes (da igual el equipo)
  const deVia = t => C.IDS.filter(id => C.INFO[id].via.t === t);
  const atrapables = e => deVia('rescate').filter(id => !e.tiene[id]);
  // el compañero de un cofre de estrellas: un repetido al azar de uno que ya tienes (ADR 199: sus Animales pasaron a escondidos).
  // `azar`: una función en [0, 1) (Math.random en el juego): es azar ganado jugando, nunca comprado (ADR 004). Lola siempre está.
  function deCofre(e, azar) {
    const bolsa = Object.keys(e.tiene).filter(id => existe(id) && !esMistico(id));   // los místicos no salen en cofres
    return bolsa[Math.min(bolsa.length - 1, Math.floor(azar() * bolsa.length))];
  }
  // el de un jefe nuevo (MechaVaca), si aún no lo tienes; si no, null
  const deJefe = e => deVia('jefe').find(id => !e.tiene[id]) || null;
  // el compañero que da un escalón `k` del pase (gratis o premium) o un tramo `k` de la Feria; null si no da ninguno
  const delPase = (k, premium) => C.VIAS.pase[premium ? 'premium' : 'gratis'][k] || null;
  const deFeria = k => C.VIAS.feria[k] || null;
  // a 5 estrellas el compañero se ve dorado (ADR 199); el dibujo lo hace la vista
  const dorado = (e, id) => !!(e.tiene[id] && e.tiene[id].est >= TOPE_EST);
  // lo que hace un compañero con sus estrellas: con 1, lo mismo que hoy; cada estrella lo mejora un poco (Pepins: «poca ventaja, mucho
  // lucimiento»). Con cifras de «cada N» se baja N con un suelo; con cantidades se sube una al llegar a las 5. Las 10 de «una vez»
  // (Pepins, 21-11-2026, «1 y 2 con equilibrio»): su cifra es cuántas veces ayudan (1) y a las 5 estrellas ayudan una vez más (`usos`);
  // las que esperan algo para actuar lo esperan un poco menos (el COMBO de Lola en `combo`; el corazón de Premio doble en ADELANTO).
  const usos = (v, s) => (s >= TOPE_EST ? v + 1 : v);
  const MEJORA = Object.freeze({
    salta: (v, s) => Math.max(4, v - Math.floor((s - 1) / 2)),
    golpes: (v, s) => (s >= TOPE_EST ? v + 1 : v),
    monedas: (v, s) => Math.round((v + 0.1 * (s - 1)) * 10) / 10,
    limpia: (v, s) => v + (s - 1),
    dMonedas: (v, s) => v + 2 * (s - 1),
    dFallo: (v, s) => Math.round((v + 0.02 * (s - 1)) * 100) / 100,
    combo: (v, s) => (s >= 4 ? Math.max(1, v - 1) : v),   // desde las 4 estrellas, un COMBO menos: Horas extra x3 → x2 (x5 → x4 con la nueva dificultad) y el Chivatazo de Lola x2 → x1
    primero: (v, s) => (s >= TOPE_EST ? v + 1 : v),    // Buen comienzo: un pop más en su primer toque
    extra: (v, s) => (s >= TOPE_EST ? v + 1 : v),      // Cielo despejado: otro toque al empezar
    estrella: (v, s) => (s >= TOPE_EST ? v + 1 : v),   // Imán de estrellas: otro toque menos para la 3.ª
    ticket: (v, s) => (s >= TOPE_EST ? v + 1 : v),     // Feriante: otro ticket de la Feria
    rescate: (v, s) => (s >= TOPE_EST ? v + 1 : v),    // Al rescate: un toque más al quedarte sin toques
    pCalma: (v, s) => (s >= TOPE_EST ? v + 1 : v),     // Calma: otro toque extra en Pesadilla
    pGratis: (v, s) => (s >= TOPE_EST ? v + 1 : v),    // Toque fantasma: otro toque que no cuenta
    // las de «una vez»: a las 5 estrellas, una vez más por nivel, duelo o día (nunca regalan martillos, bombas ni perlas)
    pista: usos,     // Chivatazo: al reventar la marca del principio, Lola marca otra
    premio: usos,    // Premio doble: un corazón más al día (4 en vez de 3)
    racha: usos,     // Victorias a salvo: dos veces al día
    dPista: usos,    // Lupa: dos pistas gratis por duelo
    dDeshaz: usos,   // Otra vez: dos deshacer gratis por duelo
    dSaque: usos,    // Saque: además te chiva con qué empiezas ganando (en un duelo solo se empieza una vez)
    dQuita: usos,    // Pellizco: quitas dos burbujas
    pPista: usos,    // Linterna: al reventar su marca, marca otra
    pDeshaz: usos,   // Marcha atrás: deshace dos veces por nivel
    pVolteo: usos,   // Volteo: voltea dos veces por nivel
  });
  // las cifras que salen con las estrellas (con menos, no están: el fx queda idéntico al de hoy). `premioAntes`: los pops de menos que
  // pide el corazón de Premio doble; desde las 3 estrellas, con 4 en vez de 5 (sigue con su tope al día: poca ventaja, se ve antes)
  const ADELANTO = Object.freeze({
    premio: s => (s >= 3 ? { premioAntes: 1 } : null),
    bola: s => ({ salta: s >= TOPE_EST ? 9 : 12, golpes: 4 }),   // Bola de nieve: siempre 4 burbujas; cada 12 pops y, a 5 estrellas, cada 9
  });
  // `fxBase`: lo que hace de serie si no es lo de PP_SLIMES o PP_COMP.NUEVOS (la nueva dificultad, js/comun/partida/dificultad.js)
  function fxDe(e, id, fxBase) {
    if (!existe(id)) return error('no_existe');
    const base = fxBase || (C.NUEVOS[id] || PP_SLIMES[id]).fx, s = e.tiene[id] ? e.tiene[id].est : 1, fx = {};
    for (const [k, v] of Object.entries(base)) Object.assign(fx, { [k]: MEJORA[k] ? MEJORA[k](v, s) : v }, ADELANTO[k] && ADELANTO[k](s));
    return ok({ fx: Object.freeze(fx) });
  }
  // solo para probar (panel DEV de Pop, Pepins 25-11-2026): todos los compañeros a 5 estrellas y las casillas de cada equipo al tope;
  // el equipo puesto se queda como estaba
  // panel DEV (tarea 835): todos al máximo MENOS los que da el premio de una página o del álbum (místicos, mítico y Panda), con las páginas sin
  // cobrar, para probar RECOGER PREMIO de cada página y ganar los místicos y el mítico como un jugador
  function albumParaRecoger(e) {
    const n = copia(todosAlMaximo(e));
    for (const id of C.IDS) if (sinContar(id)) delete n.tiene[id];
    for (const m of MODOS) n.eq[m] = n.eq[m].filter(id => n.tiene[id]);
    n.pags = {}; n.pagsMejora = {};
    return n;
  }
  function todosAlMaximo(e) {
    const n = copia(e);
    for (const id of C.IDS) n.tiene[id] = { est: esMistico(id) ? 1 : TOPE_EST, rep: 0 };
    for (const m of MODOS) n.cas[m] = Math.max(n.cas[m], C.PRECIOS.casillas[m].tope);
    return n;
  }
  return Object.freeze({ MODOS, TOPE_EST, ERRORES, nuevo, lee, todosAlMaximo, albumParaRecoger, desdeViejo, gana, rescata, costeEstrella, subeEstrella, pon, quita, precioCasilla, abreCasilla, progreso, premioDe, premioMejora, ganaPagina, cobraPagina, cuentaDuelo, esMistico, sirveEn, fxDe, dorado, modoDe, existe, idsDe, deVia, atrapables, deCofre, deJefe, delPase, deFeria });
})();
