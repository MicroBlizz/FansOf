// Fans of Pop · RAID, el servidor de mentira (adaptador, tarea 448, ADR 243): cumple el MISMO contrato que servidor/205-pop-raid.sql y
// servidor/208-pop-raid-objetos.sql (sus funciones, el ranking del 216 incluido, los mismos motivos de error y la misma forma de respuesta: versión por trozo, depósito,
// jefe con barra de vida al 5 %, cobro una sola vez, BURBUJAS DOBLES y OBJETOS con su tope), pero EN MEMORIA y hecho con el dominio (tablero,
// dobles, objetos, depósito, premios). Sirve para el modo `?raid=local` y para los tests. Cambios a propósito respecto al SQL real: no hay
// monedero (el cobro devuelve las perlas del escalón sin moverlas), la semana se cuenta con el lunes de Madrid pero su inicio se toma en UTC, las
// raids viejas no se borran y la semilla de la raid de prueba no es al azar (la primera, desde la dada, que mezcla zonas dobles y normales).
// La PELEA (servidor/217-pop-raid-pelea.sql, tarea 488): pop_raid_pelear = pop_raid_jugar + p_debiles (golpes al punto débil, 5 de vida si
// PP_RAID_PELEA.valeDebil a esa hora, si no 1) y el GOLPE DE EQUIPO (PP_RAID_PELEA.equipo sobre los golpes físicos admitidos; al estallar quita
// cfg.pelea.equipo.dano más al jefe, sin sumarse a nadie); pop_raid_jugar y pop_raid_tocar pasan por la misma lógica con 0 débiles; la foto lleva
// jefe.equipo { carga, desde, veces, umbral, ventana }.
// REGLAS 3 (tarea 656): la de prueba nace con reglas 3 (hielo, pops salpicados y conchas; `reglasPrueba` = 1 o 2 la deja como antes); su semilla trae hielo entre sus cuatro tipos.
// REGLAS 2 (tarea 626, servidor-local-reglas.js): cada raid lleva `reglas` (la de prueba, 2 con sus sorpresas en el bloque; la semanal, 1 salvo `reglasSemanal`); la foto
// manda `reglas`, los trozos `grietas` y, con reglas 2, `yo.sorpresas`; la tanda manda `sorpresas` (las ganadas en ella), cuesta 2 el toque en pinchos y «+3 toques» mete 10. Con reglas 3 la cadena va en `reventadas` y el toque de las conchas, en el depósito.
// Si el SQL cambia de contrato, este archivo cambia con él.
// · crea({ reloj, cfg, semilla, alfa, jefeVida }) → { rpc, llama, exporta, importa }. reloj() en ms; cfg = PP_CFG.raid; semilla de los cofres y de
//   las zonas dobles; alfa(usuario) dice quién tiene rol alfa (todos, por defecto); jefeVida (por defecto cfg.jefe.vida, como el SQL).
// ADR 418 (tarea 695): también pop_raid_pelear_clave (las 8 últimas claves de tanda de cada jugador y raid; repetida → el estado con `repetida: true`, sin aplicar) y
//   pop_raid_anuncio_clave (las 8 últimas claves de anuncio; repetida → lo mismo sin sumar); una clave que no vale lanza 'clave_no_vale'.
// · rpc(nombre, args, usuario): async, igual que CUENTA.rpc pero diciendo quién llama (sin usuario: sin_sesion). Los fallos LANZAN Error(motivo),
//   como el servidor; un objeto que pasa del tope, o un martillazo a un jefe que no está, NO lanza: se salta solo ese objeto, va en `rechazados`
//   ({ objeto, motivo }) y el resto de la tanda vale.
//   Además, solo aquí, pop_raid_dev_jefe (rol alfa): la raid de prueba con casi todo reventado y el jefe ya fuera (botón DEV «Ver el jefe final», tarea 487).
//   `llama` es lo mismo pero síncrono (lo usa servidor-local-pestanas.js). exporta()/importa(obj): el estado como JSON.
// Depende de PP_RAID_TABLERO, PP_RAID_DEPOSITO, PP_RAID_PREMIOS, PP_RAID_SEMANA, PP_RAID_COFRES, PP_RAID_DOBLES, PP_RAID_OBJETOS, PP_RAID_PELEA, PP_RAID_RANKING, PP_RAID_TIPOS, PP_RAID_SORPRESA, PP_RAID_POPS y PP_RAID_SERVIDOR_LOCAL_REGLAS.
'use strict';
const PP_RAID_SERVIDOR_LOCAL = (() => {
  const T = PP_RAID_TABLERO;
  const D = PP_RAID_DEPOSITO;
  const DOB = PP_RAID_DOBLES, TIPOS = PP_RAID_TIPOS;
  const O = PP_RAID_OBJETOS;
  const P = PP_RAID_PELEA;
  const RG = PP_RAID_SERVIDOR_LOCAL_REGLAS;
  const DIA_MS = 86400000;
  const falla = motivo => { throw new Error(motivo); };
  const suma = a => a.reduce((x, y) => x + y, 0);

  // el lunes (AAAA-MM-DD) de la semana de un instante, en hora de Madrid
  function lunesDe(ms) {
    const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
    return PP_RAID_SEMANA.lunes(dia);
  }
  // un toque válido: [x, y] enteros dentro del tablero
  const toqueValido = t => Array.isArray(t) && t.length === 2 && t.every(n => Number.isInteger(n) && n >= 0 && n < T.LADO);
  // los trozos de las cuatro esquinas de una zona cuadrada
  const trozosDeZona = z => [...new Set([[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => T.trozoDe(z.x + i * (z.lado - 1), z.y + j * (z.lado - 1))))];

  const sinEquipo = () => ({ carga: 0, desdeMs: null, veces: 0 });

  function crea({ reloj, cfg, semilla = 1, alfa = () => true, jefeVida = cfg.jefe.vida, reglasSemanal = 1, reglasPrueba = 3 }) {
    let estado = { version: 0, raids: {} };

    const sigVersion = () => ++estado.version;
    function nuevaRaid(id, ahora, o) {
      const tab = T.crear();
      if (o.zona) {
        for (let y = 0; y < T.LADO; y++) for (let x = 0; x < T.LADO; x++) {
          if (x < o.zona.x || y < o.zona.y || x >= o.zona.x + o.zona.lado || y >= o.zona.y + o.zona.lado) T.reventar(tab, x, y);
        }
      }
      const v = sigVersion();
      return {
        id, inicio: o.inicio, fin: o.fin, semilla: o.semilla, ...RG.nueva(cfg, o.reglas || 1, id, o.semilla), total: T.contarVivas(tab), capacidad: o.capacidad, cadaMs: o.cadaMs, jefeVida: o.jefeVida,
        jefeGolpes: 0, equipo: sinEquipo(), vaciada: null, creada: ahora, tablero: tab, tocadas: DOB.crear(), vivas: T.vivasPorTrozo(tab),
        versiones: new Array(T.TROZOS).fill(v), jugadores: {},
      };
    }
    function creaSemanal(id) {
      const inicio = Date.parse(id + 'T00:00:00Z');
      const dep = reglasSemanal >= 2 ? cfg.reglas2.deposito : cfg.deposito;   // con reglas 2, el depósito de 100 (la semanal aún nace con reglas 1)
      return nuevaRaid(id, reloj(), { inicio, fin: inicio + 7 * DIA_MS, semilla, capacidad: dep.capacidad, cadaMs: dep.cadaMs, jefeVida, reglas: reglasSemanal });
    }
    // la primera semilla, desde la dada, que deja en esos trozos lo que se quiere probar. Con reglas 2 y 4 trozos: uno de cada tipo especial (nata, caramelo,
    // pinchos y cristal; como _pop_raid_prueba del SQL 253); con reglas 3, cuatro tipos especiales distintos que incluyen el hielo. Si no: alguna zona doble y alguna normal
    function semillaMixta(trozos) {
      const exacta = reglasPrueba >= 2 && trozos.length === 4;
      for (let s = semilla; ; s++) {
        if (exacta) { if (TIPOS.unoDeCada(TIPOS.zonas(s, reglasPrueba, cfg), trozos, reglasPrueba)) return s; continue; }
        const z = DOB.zonas(s, cfg.dobles.cada), n = trozos.filter(t => z[t]).length;
        if (n > 0 && n < trozos.length) return s;
      }
    }
    // la raid 'prueba' (como pop_raid_prueba): el bloque vivo de cfg.prueba, depósito de 200 con 1 cada 2 s, jefe de cfg.jefe.vidaPrueba y 3 días
    function creaPrueba() {
      const z = cfg.prueba?.cofres?.zona || { x: 232, y: 232, lado: 48 };
      const trozos = trozosDeZona(z);
      const s = trozos.length > 1 && cfg.dobles.cada > 1 ? semillaMixta(trozos) : semilla;
      return nuevaRaid('prueba', reloj(), { inicio: reloj(), fin: reloj() + 3 * DIA_MS, semilla: s, capacidad: 200, cadaMs: 2000, jefeVida: cfg.jefe.vidaPrueba, zona: z, reglas: reglasPrueba });
    }
    function de(usuario, pRaid) {
      if (!usuario) falla('sin_sesion');
      const lunes = lunesDe(reloj());
      const id = pRaid ?? lunes;
      if (id === 'prueba' && !alfa(usuario)) falla('sin_rol_alfa');
      if (id === lunes && !estado.raids[id]) estado.raids[id] = creaSemanal(id);
      return estado.raids[id] || falla('raid_no_existe');
    }
    function jugador(r, u) {
      if (!r.jugadores[u]) r.jugadores[u] = { usuario: u, burbujas: 0, golpes: 0, toques: r.capacidad, desde: reloj(), cobrado: null, objetos: O.cero(), anuncios: O.cero(), clavesTanda: [], clavesAnuncio: [] };
      return r.jugadores[u];
    }
    const depCfg = r => ({ capacidad: r.capacidad, cadaMs: r.cadaMs });
    const vivasDe = r => (r.vaciada === null ? suma(r.vivas) : 0);
    const acabada = r => r.vaciada !== null || reloj() >= r.fin;
    const jefeActivo = (r, vivas) => r.vaciada === null && reloj() < r.fin && T.faseFinal(vivas, r.total, cfg.faseFinal) && r.jefeGolpes < r.jefeVida;
    const toquesDe = (j, r) => D.toquesAhora({ toques: j.toques, desde: j.desde }, reloj(), depCfg(r));

    // un trozo como viaja: sus vivas y, solo si alguna burbuja ya recibió un pop, sus tocadas y sus grietas
    function trozoPara(r, t) {
      const tocadas = T.bytesTrozo(r.tocadas, t.n);
      return { n: t.n, v: t.v, bits: T.trozoABase64(r.tablero, t.n), ...(tocadas.some(b => b) ? { tocadas: T.aBase64(tocadas) } : {}), ...RG.grietasDe(r, t.n) };
    }
    // los trozos pedidos cuya versión no es la del móvil (ordenados; ninguno si la raid ya está vaciada)
    function trozosNuevos(r, ids, vers) {
      if (!Array.isArray(ids) || !Array.isArray(vers) || ids.length > T.TROZOS || ids.length !== vers.length) falla('trozos_no_valen');
      if (r.vaciada !== null) return [];
      const salen = ids.map((n, i) => ({ n, v: r.versiones[n], p: vers[i] })).filter(t => t.v !== undefined && t.v !== t.p);
      return salen.sort((a, b) => a.n - b.n).map(t => trozoPara(r, t));
    }
    // la barra del golpe de equipo como viaja (las cifras, las de PP_CFG.raid.pelea)
    const equipoDe = r => ({ carga: r.equipo.carga, desde: r.equipo.desdeMs, veces: r.equipo.veces, umbral: cfg.pelea.equipo.umbral, ventana: cfg.pelea.equipo.ventanaMs });
    function foto(r, j, ids, vers) {
      const vivas = vivasDe(r);
      const trozos = trozosNuevos(r, ids, vers);
      return {
        id: r.id, reglas: r.reglas, inicio: r.inicio, fin: r.fin, ahora: reloj(), semilla: r.semilla, total: r.total, vivas,
        deposito: { capacidad: r.capacidad, cadaMs: r.cadaMs },
        jefe: { activo: jefeActivo(r, vivas), vida: r.jefeVida, golpes: r.jefeGolpes, equipo: equipoDe(r) },
        vaciada: r.vaciada !== null, acabada: acabada(r),
        yo: { burbujas: j.burbujas, golpes: j.golpes, toques: toquesDe(j, r), desde: j.desde, cobrado: j.cobrado !== null, objetos: { ...j.objetos }, anuncios: { ...O.cero(), ...j.anuncios }, ...(r.reglas >= 2 ? { sorpresas: RG.deJugador(r, j.usuario) } : {}) }, trozos,
      };
    }
    const lista = v => (v === undefined || v === null ? [] : v);

    function estadoRpc(u, a) {
      const r = de(u, a.p_raid);
      return foto(r, jugador(r, u), lista(a.p_trozos), lista(a.p_versiones));
    }
    // una tanda bien formada: toques [[x, y], ...], golpes y objetos, sin pasar de la capacidad
    function validaTanda(r, toques, golpes, debiles, objetos) {
      if (!Array.isArray(toques) || !toques.every(toqueValido) || !Number.isInteger(golpes) || !Number.isInteger(debiles)) falla('toques_no_valen');
      if (!Array.isArray(objetos) || !objetos.every(O.valido) || objetos.length > r.capacidad) falla('toques_no_valen');
      if (toques.length > r.capacidad || golpes < 0 || golpes > r.capacidad || debiles < 0 || debiles > r.capacidad) falla('toques_no_valen');
      if (toques.length + golpes + debiles + objetos.length === 0) falla('toques_no_valen');
    }
    // ¿llegan los toques para la tanda? Se mira ANTES de cambiar nada, con todos los golpes que pide (los que el jefe no acepte no se cobrarán)
    function cabenToques(j, r, extra, pedidos) {
      if (pedidos > toquesDe(j, r) + extra) falla('sin_toques');
    }
    // el depósito tras meter `extra` toques y gastar `gastados` (como el SQL: aunque no gaste, deja apuntado lo que llevaba recargado)
    function depositoTras(j, r, extra, gastados, despues = 0) {
      const c = depCfg(r), ahora = reloj();
      const hay = toquesDe(j, r);
      let dep = { toques: hay, desde: hay >= r.capacidad ? ahora : j.desde + (hay - j.toques) * r.cadaMs };
      if (extra > 0) dep = D.meter(dep, extra, ahora, c).estado;
      if (gastados > 0) dep = D.gastar(dep, gastados, ahora, c).estado;
      return despues > 0 ? D.meter(dep, despues, ahora, c).estado : dep;   // los toques de una sorpresa entran tras gastar los de la tanda
    }
    // un pop en cada casilla de la lista; los trozos que cambian (reventadas o tocadas) toman la versión nueva. Devuelve las reventadas de verdad.
    // (con reglas 3, también las de la cadena de los pops salpicados) Devuelve { reventadas, conchas? }
    function revienta(r, deToques, deObjetos) {
      const v = sigVersion();
      const res = RG.pops(r, deToques, deObjetos);
      for (const n of new Set([...res.reventadas, ...res.tocadas].map(([x, y]) => T.trozoDe(x, y)))) { r.versiones[n] = v; r.vivas[n] = T.contarTrozo(r.tablero, n); }
      return res;
    }
    // el jefe, YA con los pops de la tanda hechos (un toque que lo hace bajar y un martillazo en la misma tanda valen): los objetos contra él que
    // entren en el tope (cada uno quita su vida, O.danoJefe), luego los golpes (1 cada uno) y luego los débiles (lo que vale el punto débil a esta
    // hora, o 1), sin pasar de la vida que le queda. `usa` cuenta los objetos que entraron por tipo; `nd` los débiles que se cobran (los que hicieron
    // daño) y `danoD` su vida. Sin jefe, esos objetos se saltan con 'sin_jefe' y ni golpes ni débiles cuentan.
    function alJefe(r, usados, contraJefe, golpes, debiles, anuncios) {
      if (!jefeActivo(r, suma(r.vivas))) return { ng: 0, nd: 0, danoD: 0, mazazos: 0, usa: O.cero(), no: contraJefe.map(o => [o, 'sin_jefe']) };
      const ad = O.admite(usados, contraJefe, O.topes(cfg.objetos, anuncios));
      const queda = r.jefeVida - r.jefeGolpes;
      const mazazos = Math.min(queda, ad.si.reduce((a, o) => a + O.danoJefe(o, cfg.objetos), 0));
      const ng = Math.min(golpes, queda - mazazos);
      const vale = P.valeDebil(reloj(), cfg.pelea) ? P.danoDebil(1, cfg.pelea) : 1;
      const danoD = Math.min(debiles * vale, queda - mazazos - ng);
      return { ng, nd: Math.ceil(danoD / vale), danoD, mazazos, usa: O.cuenta(ad.si.map(o => o[0])), no: ad.no };
    }
    // el golpe de equipo (PP_RAID_PELEA.equipo): los golpes físicos admitidos cargan la barra de la raid; si estalla, devuelve la vida extra que quita
    // al jefe (sin pasar de la que le queda tras `danno`); esa vida no es de ningún jugador
    function equipoTras(r, fisicos, danno) {
      const nuevo = P.equipo({ carga: r.equipo.carga, desdeMs: r.equipo.desdeMs }, reloj(), fisicos, cfg.pelea);
      r.equipo = { carga: nuevo.carga, desdeMs: nuevo.desdeMs, veces: r.equipo.veces + (nuevo.estalla ? 1 : 0) };
      return nuevo.estalla ? Math.min(cfg.pelea.equipo.dano, r.jefeVida - r.jefeGolpes - danno) : 0;
    }
    // un objeto que no entra (tope, o martillazo sin jefe) se salta solo y va en `rechazados`; el resto de la tanda vale igual
    function peleaRpc(u, a, conEquipo = true) {
      const r = de(u, a.p_raid);
      const golpes = a.p_golpes ?? 0, debiles = a.p_debiles ?? 0, objetos = lista(a.p_objetos);
      if (acabada(r)) falla('raid_acabada');
      validaTanda(r, a.p_toques, golpes, debiles, objetos);
      const j = jugador(r, u);
      const tab = O.admite(j.objetos, objetos.filter(o => !O.alJefe(o)), O.topes(cfg.objetos, j.anuncios));
      const usa = O.cuenta(tab.si.map(o => o[0])), extra = usa.toques3 * PP_RAID_SINCRONIA_REGLAS.toques3(r.reglas, cfg);
      const gasto = RG.coste(r, a.p_toques);   // el toque sobre pinchos cuesta 2
      cabenToques(j, r, extra, gasto + golpes + debiles);
      const forma = q => O.golpes(q, cfg.objetos);   // la superbomba da dos pops en cada casilla
      const { reventadas: rotas, conchas } = revienta(r, a.p_toques.flatMap(([x, y]) => RG.cruz(r, x, y)), tab.si.filter(o => o.length === 3).flatMap(([k, x, y]) => forma({ k, x, y })));
      const ganadas = RG.gana(r, u, rotas, reloj());
      const jefe = alJefe(r, O.suma(j.objetos, usa), objetos.filter(O.alJefe), golpes, debiles, j.anuncios);
      const danno = jefe.ng + jefe.danoD + jefe.mazazos;
      const dep = depositoTras(j, r, extra, gasto + jefe.ng + jefe.nd, RG.toquesDe(cfg, ganadas, conchas));
      r.jefeGolpes += danno + (conEquipo ? equipoTras(r, jefe.ng + jefe.nd, danno) : 0);
      if (danno > 0 && r.jefeGolpes >= r.jefeVida) r.vaciada = reloj();
      Object.assign(j, dep, { burbujas: j.burbujas + rotas.length, golpes: j.golpes + danno, objetos: O.suma(O.suma(j.objetos, usa), jefe.usa) });
      const no = [...tab.no, ...jefe.no].map(([objeto, motivo]) => ({ objeto, motivo }));
      return { ...foto(r, j, lista(a.p_trozos), lista(a.p_versiones)), reventadas: rotas, golpes: danno, ...(r.reglas >= 2 ? { sorpresas: ganadas } : {}), ...(no.length ? { rechazados: no } : {}) };
    }
    const jugarRpc = (u, a) => peleaRpc(u, { ...a, p_debiles: 0 }, false);   // la de antes de la pelea: la misma, sin débiles ni barra de equipo
    const tocarRpc = (u, a) => jugarRpc(u, { ...a, p_objetos: [] });   // la de antes de los objetos: la misma, sin ellos
    function cobrarRpc(u, a) {
      if (!u) falla('sin_sesion');
      if (a.p_raid === null || a.p_raid === undefined) falla('raid_no_existe');
      const r = de(u, a.p_raid);
      if (!acabada(r)) falla('raid_sin_acabar');
      if (reloj() >= r.fin + 7 * DIA_MS) falla('cobro_caducado');
      const j = r.jugadores[u];
      if (!j || j.burbujas + j.golpes === 0) falla('nada_que_cobrar');
      const premio = PP_RAID_PREMIOS.premioFinal(j.burbujas + j.golpes, r.vaciada !== null, cfg);
      const ya = j.cobrado !== null;
      if (!ya) j.cobrado = reloj();
      return { raid: r.id, ya, premio };
    }
    function pruebaRpc(u) {
      if (!u) falla('sin_sesion');
      if (!alfa(u)) falla('sin_rol_alfa');
      estado.raids.prueba = creaPrueba();
      return estadoRpc(u, { p_raid: 'prueba' });
    }
    // SOLO de este servidor de mentira (no existe en el SQL): el botón DEV «Ver el jefe final» rehace la raid de prueba y le deja vivo solo un
    // cuadrado de 8x8 en el centro de su zona (por debajo del 5 % de cfg.faseFinal), así el jefe CEO ya está fuera para pelear
    function jefeRpc(u) {
      pruebaRpc(u);
      const r = estado.raids.prueba, z = cfg.prueba?.cofres?.zona || { x: 232, y: 232, lado: 48 }, c = z.lado / 2 - 4;
      const queda = (x, y) => x >= z.x + c && x < z.x + c + 8 && y >= z.y + c && y < z.y + c + 8;
      for (let y = z.y; y < z.y + z.lado; y++) for (let x = z.x; x < z.x + z.lado; x++) if (!queda(x, y)) T.reventar(r.tablero, x, y);
      const v = sigVersion();
      r.versiones.fill(v);
      r.vivas = T.vivasPorTrozo(r.tablero);
      return estadoRpc(u, { p_raid: 'prueba' });
    }
    // como pop_raid_reinicia_objetos (servidor/212): mis objetos usados en esa raid, a cero (solo rol alfa)
    function reiniciaRpc(u, a) {
      if (!u) falla('sin_sesion');
      if (!alfa(u)) falla('sin_rol_alfa');
      const r = de(u, a.p_raid);
      Object.assign(jugador(r, u), { objetos: O.cero(), anuncios: O.cero() });
      return estadoRpc(u, { p_raid: a.p_raid });
    }
    // como pop_raid_anuncio_objeto (servidor/223, tarea 495): un anuncio visto da huecos más de ese objeto, como mucho cfg.objetos.anuncios[tipo] por raid
    function anuncioObjetoRpc(u, a) {
      if (!u) falla('sin_sesion');
      if (!O.TIPOS.includes(a.p_tipo)) return { ok: false, motivo: 'tipo_no_vale' };
      const r = de(u, a.p_raid);
      if (acabada(r)) return { ok: false, motivo: 'raid_acabada' };
      const j = jugador(r, u);
      if (O.anunciosQuedan(cfg.objetos, j.anuncios, a.p_tipo) < 1) return { ok: false, motivo: 'sin_anuncios' };
      j.anuncios[a.p_tipo]++;
      return { ok: true, tipo: a.p_tipo, anuncios: j.anuncios[a.p_tipo] };
    }
    // como pop_raid_anuncio_superbomba (el juego de antes): la misma con 'superbomba' y sin 'tipo'
    function anuncioRpc(u, a) {
      const { tipo, ...res } = anuncioObjetoRpc(u, { ...a, p_tipo: 'superbomba' });
      return res;
    }
    // ADR 418 (tarea 695): la clave de tanda y la de anuncio. Una clave vale con 8 a 64 caracteres [A-Za-z0-9_-]; si no, lanza 'clave_no_vale'.
    const claveValida = c => (typeof c === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(c)) || falla('clave_no_vale');
    // como pop_raid_pelear, pero guarda las 8 últimas claves de tanda de cada jugador y raid: si llega una repetida, no aplica nada y contesta el estado con `repetida: true`.
    // Mismo orden que el SQL: la clave, la sesión y la raid, y lo demás (una repetida contesta aunque la raid esté acabada)
    function pelearClaveRpc(u, a) {
      claveValida(a.p_clave);
      if (!u) falla('sin_sesion');
      const r = de(u, a.p_raid), j = acabada(r) ? r.jugadores[u] : jugador(r, u);   // como el SQL 325: con la raid acabada no se crea al jugador
      if (j && j.clavesTanda.includes(a.p_clave)) return { ...foto(r, j, lista(a.p_trozos), lista(a.p_versiones)), reventadas: [], golpes: 0, repetida: true };
      const res = peleaRpc(u, a);
      j.clavesTanda = [...j.clavesTanda, a.p_clave].slice(-8);
      return res;
    }
    // como pop_raid_anuncio_objeto, con las 8 últimas claves de anuncio de cada jugador y raid: una repetida contesta lo mismo sin sumar otro anuncio.
    // Con la raid acabada o un tipo que no vale no se crea al jugador (SQL 325): solo se mira el que hubiera y las de siempre contestan el motivo
    function anuncioClaveRpc(u, a) {
      claveValida(a.p_clave);
      if (!u) falla('sin_sesion');
      const r = de(u, a.p_raid), vale = O.TIPOS.includes(a.p_tipo);
      const j = vale && !acabada(r) ? jugador(r, u) : r.jugadores[u];
      if (vale && j && j.clavesAnuncio.includes(a.p_clave)) return { ok: true, tipo: a.p_tipo, anuncios: j.anuncios[a.p_tipo], repetida: true };
      const res = anuncioObjetoRpc(u, a);
      if (res.ok) j.clavesAnuncio = [...j.clavesAnuncio, a.p_clave].slice(-8);
      return res;
    }
    // como pop_raid_ranking (servidor/216, tarea 489): los dos rankings de la raid; aquí el nombre es el id del jugador (no hay perfiles)
    function rankingRpc(u, a) {
      const r = de(u, a.p_raid), js = Object.entries(r.jugadores);
      const de1 = k => PP_RAID_RANKING.ordena(js.map(([id, j]) => ({ usuario: id, nombre: id, puntos: j[k] })), u);
      return { raid: r.id, pops: de1('burbujas'), dano: de1('golpes') };
    }
    const FUNCIONES = { pop_raid_estado: estadoRpc, pop_raid_tocar: tocarRpc, pop_raid_jugar: jugarRpc, pop_raid_pelear: peleaRpc, pop_raid_pelear_clave: pelearClaveRpc, pop_raid_anuncio_clave: anuncioClaveRpc, pop_raid_cobrar: cobrarRpc, pop_raid_prueba: pruebaRpc, pop_raid_reinicia_objetos: reiniciaRpc, pop_raid_anuncio_superbomba: anuncioRpc, pop_raid_anuncio_objeto: anuncioObjetoRpc,
      pop_raid_dev_jefe: jefeRpc, pop_raid_ranking: rankingRpc };

    function llama(nombre, args, usuario) {
      const f = FUNCIONES[nombre] || falla('rpc_desconocida');
      return f(usuario, args || {});
    }
    async function rpc(nombre, args, usuario) { return llama(nombre, args, usuario); }

    // ---- guardar y recuperar el estado (para compartirlo entre pestañas) ----
    function exporta() {
      const raids = {};
      for (const [id, r] of Object.entries(estado.raids)) raids[id] = { ...r, tablero: T.aBase64(r.tablero), tocadas: T.aBase64(r.tocadas), zonas: undefined, ...RG.exporta(r) };
      return { version: estado.version, raids };
    }
    // una raid guardada, de vuelta a la memoria (lo guardado antes de las dobles y los objetos no los trae: nacen vacíos)
    function raidDe(r) {
      const jugadores = {};
      for (const [u, j] of Object.entries(r.jugadores)) jugadores[u] = { ...j, usuario: u, objetos: O.suma(O.cero(), j.objetos || {}), anuncios: O.suma(O.cero(), j.anuncios || {}), clavesTanda: j.clavesTanda || (j.clave ? [j.clave] : []), clavesAnuncio: j.clavesAnuncio || [] };
      return { ...r, ...RG.importa(cfg, r), equipo: r.equipo || sinEquipo(), tablero: T.deBase64(r.tablero), tocadas: r.tocadas ? T.deBase64(r.tocadas) : DOB.crear(), jugadores };
    }
    function importa(obj) {
      const raids = {};
      for (const [id, r] of Object.entries(obj.raids)) raids[id] = raidDe(r);
      estado = { version: obj.version, raids };
    }
    return Object.freeze({ rpc, llama, exporta, importa });
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SERVIDOR_LOCAL;
