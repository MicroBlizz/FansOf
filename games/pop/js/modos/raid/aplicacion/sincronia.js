// Fans of Pop · RAID, la sincronía (aplicación, tarea 448, ADR 243): lo que une el tablero compartido del servidor con la pantalla de este móvil.
// Guarda una COPIA LOCAL del tablero (PP_RAID_TABLERO), de las burbujas dobles ya tocadas (PP_RAID_DOBLES) y la versión de cada trozo, y hace:
//  · SONDEO: cada `cfg.red.sondeoMs` pregunta SOLO por los trozos que la pantalla tiene a la vista (mirar) y aplica los que cambiaron. Oculta no pregunta; acabada la raid, se para.
//    Cada arranca() abre un bucle nuevo (contador de generación): un sondeo que vuelve tras para() o de un arranca() nuevo no reprograma nada.
//  · TOQUES: tocar(x, y) y golpe() se aplican YA en la copia local si quedan toques en el depósito local, y se juntan en una TANDA que sale a los `tandaMs` o al juntar `tandaMax`
//    (toques y golpes JUNTOS, nunca más que la capacidad del depósito). Solo hay una petición en vuelo. Manda el servidor: al volver la respuesta, sus trozos y su depósito
//    sustituyen a lo local (lo aún no enviado se vuelve a aplicar encima, descontando lo que otro ya había reventado).
//  · OBJETOS (nodo n8): usar(k, x, y) con k = 'toques3' (mete toques en el depósito), 'bomba' o 'martillo' (un pop en su cuadrado o su fila, sin gastar toque; el martillo
//    sin casilla va contra el jefe). Se ven YA en local y viajan en la misma tanda; solo se respeta el tope por raid (el inventario es del móvil). Cada estado del servidor avisa
//    con 'objetos' de cuántos ha contado EN TOTAL y quien escucha descuenta lo que falte: una respuesta perdida no regala objetos (los de una tanda sin respuesta, pendientes).
//  · ANUNCIOS (tarea 495): anuncio(k, clave) pide huecos más de ese objeto (con la clave del anuncio si la hay) y lo anota en yo.anuncios (el tope de usar() lo cuenta).
//  · Un objeto que el servidor no admite (tope, martillazo sin jefe) se salta solo: viene en 'rechazados', se avisa con 'error' y se repiden sus trozos.
//  · SI UNA TANDA FALLA POR RED (sin_red; ADR 418, tarea 695) con clave (la de cada tanda, del puerto clave()), NO se da por perdida: queda
//    «por reintentar» (e.retry) y se reintenta con LA MISMA clave tras 1, 2, 4, 8 s y luego cada 8 s (espera de sincronia-reintento.js); el servidor, si ya la aplicó, la
//    contesta `repetida` y no cobra dos veces. Mientras espera, lo suyo cuenta como sin enviar (cada estado que llega lo vuelve a aplicar encima, y sus objetos están en
//    pendientes()) y las tandas nuevas se juntan detrás y salen después, en orden. 'error' 'sin_red' solo en el primer fallo. Una tanda REPETIDA (`repetida: true`, sin `reventadas`) saca sus 'propias' de sus casillas ya reventadas (sincronia-envio.js, `propiasDe`). Sin clave (pelea() falso, o `sinClave`: el servidor no tiene la función con clave) o con otro error
//    (sin_toques, fallo_servidor...) NO se reenvía a ciegas: se pide de nuevo el estado de los trozos que tocaba (forzado, con versión 0) y del depósito, y lo local se
//    corrige con lo que diga el servidor.
//  · PELEA (tarea 488): golpeDebil() es un golpe al punto débil del jefe CEO: viaja aparte (`debiles`) y en local quita 5 de vida si PP_RAID_PELEA.valeDebil a la hora estimada del
//    servidor, si no 1. Con `pelea()` va por pop_raid_pelear; sin él es un golpe() más. El estado del jefe lleva `equipo` (barra del golpe de equipo) si el servidor la manda.
//  · AVISOS: escucha(fn) con fn(nombre, datos): 'estado' (resumen: vivas, jefe, depósito, acabada, 'ahora' = la hora del servidor...), 'ajenas' ([[x, y], ...] reventadas por otros que aquí
//    seguían vivas), 'propias' (las que el servidor confirmó de esta tanda), 'objetos' (total que cuenta el servidor), 'yo' ({ burbujas, golpes } ya contados), 'sorpresas' (tarea 626:
//    [[x, y, premio], ...] las GANADAS aún no avisadas) y 'error' (el motivo).
//  · REGLAS (tareas 626 y 656): el estado trae `reglas` (1 si falta). Con 2 hay trozos caramelo, pinchos y cristal (PP_RAID_TIPOS) y sorpresas; con 3, hielo y pops salpicados
//    (PP_RAID_POPS, su cadena se aplica al momento). Se exponen reglas(), zonas(), tipoEn, sorpresaEn, sorpresas() y popEn(x, y) para pintarlas.
// Puertos (nada de Date.now ni setTimeout aquí): red (PP_RAID_RED), clave() (una clave única de 8 a 64 caracteres [A-Za-z0-9_-] para cada tanda y anuncio; sin él, no hay reintento), reloj() en ms, programa(fn, ms) → una función que lo cancela (o un objeto con
// cancel()), visible(). `raid` null = la de esta semana (se fija en la primera respuesta). `cfg` = PP_CFG.raid (red, deposito, faseFinal, objetos, dobles, pelea). `pelea()` dice si se pelea contra el jefe a la manera nueva (la pantalla pasa siempre `() => true`; por defecto, la manera de antes).
// Depende de PP_RAID_TABLERO, PP_RAID_DEPOSITO, PP_RAID_DOBLES, PP_RAID_TIPOS, PP_RAID_SORPRESA, PP_RAID_POPS, PP_RAID_SINCRONIA_REGLAS, PP_RAID_SINCRONIA_TANDA, PP_RAID_SINCRONIA_REINTENTO, PP_RAID_SINCRONIA_ENVIO, PP_RAID_SINCRONIA_ESTADO, PP_RAID_OBJETOS y PP_RAID_PELEA (se cargan antes).
'use strict';
const PP_RAID_SINCRONIA = (() => {
  const T = PP_RAID_TABLERO;
  const D = PP_RAID_DEPOSITO;
  const DOB = PP_RAID_DOBLES;
  const TP = PP_RAID_TIPOS;
  const R = PP_RAID_SINCRONIA_REGLAS;
  const TA = PP_RAID_SINCRONIA_TANDA;
  const ES = PP_RAID_SINCRONIA_ESTADO;
  const RE = PP_RAID_SINCRONIA_REINTENTO;
  const O = PP_RAID_OBJETOS;
  const P = PP_RAID_PELEA;
  const cancela = h => { if (typeof h === 'function') h(); else if (h && h.cancel) h.cancel(); };

  const muertas = R.muertas;
  const objetosDe = TA.objetosDe;

  function crea({ red, raid = null, cfg, reloj, programa, visible, pelea = () => false, clave = () => null }) {
    const tablero = T.crear();
    const tocadas = DOB.crear();
    const grietas = TP.crearGrietas();
    const versiones = new Array(T.TROZOS).fill(0);
    const oyentes = new Set();
    // lote: lo hecho en el tablero y aún sin enviar { k: 'toque' | 'bomba' | 'martillo', x, y, celdas } (celdas = las [x, y] que reventó de verdad
    // en local); sueltos: los objetos sin casilla aún sin enviar (toques3 y martillazos al jefe)
    const e = {
      id: raid, s: null, dep: null, cfgDep: cfg.deposito, desfase: 0, semilla: null, zonas: DOB.sinZonas(), reglas: 1, sorp: R.sorpresasDe(null, 1, raid, cfg), pops: R.popsDe(null, 1, raid, cfg), sorpAvisadas: new Set(),
      vista: new Set(), forzar: new Set(),
      lote: [], pendG: 0, debiles: [], sueltos: O.cero(), dudosos: O.cero(), enviando: null, vuelo: false, promesa: Promise.resolve(), quiereEnviar: false, sondeoPend: false, ultimoError: null, retry: null, cerrando: false,
      timerTanda: null, timerSondeo: null, corre: false, gen: 0, acabada: false, anunciosVistos: O.cero(),
    };
    const ahoraSrv = () => reloj() + e.desfase;
    const forma = q => (q.k === 'toque' ? TP.cruz(e.zonas, q.x, q.y) : O.golpes(q, cfg.objetos));   // los pops de cada acción (la cruz sin las vecinas de hielo; la superbomba, dos en cada casilla)
    // lo aún sin enviar: el lote y los sueltos, MÁS la tanda que espera su reintento (e.retry): todo cuenta igual para no volver atrás el tablero
    const reint = RE.crea({ e, programa, cancela, emit: (...a) => emit(...a), envia: () => envia() });   // una tanda con clave que falló por red espera su reintento (sincronia-reintento.js)
    // el envío de la tanda y su respuesta (sincronia-envio.js); `siguiente` y `viva` se resuelven al usarse
    const EN = PP_RAID_SINCRONIA_ENVIO.crea({ e, red, pelea, pideTrozos: () => pideTrozos(), forma, recibe: r => recibe(r), emit: (...a) => emit(...a), reint, maxTanda: () => maxTanda(), clave, paraSondeo: () => paraSondeo(), resumen: () => resumen(), siguiente: () => siguiente(), viva: (x, y) => T.viva(tablero, x, y) });
    const rp = () => RE.pendiente(e.retry && e.retry.t);
    const todas = () => (e.retry ? [...rp().acciones, ...e.lote] : e.lote);
    const sueltosTodos = () => O.suma(e.sueltos, rp().sueltos);
    const pendB = () => todas().reduce((a, t) => a + t.celdas.length, 0);
    const pendToques = () => todas().reduce((a, q) => a + (q.k === 'toque' ? q.coste : 0), 0);   // los toques del depósito que cuestan (los pinchos, 2)
    const pendMazazos = () => sueltosTodos().martillo * cfg.objetos.martilloJefe + sueltosTodos().superbomba * cfg.objetos.superbombaJefe;
    const pendDanoDebil = () => e.debiles.reduce((a, d) => a + d, 0) + rp().danoDebil;   // la vida que ya quitamos en local con golpes al punto débil aún sin enviar
    const hayPendiente = () => e.lote.length > 0 || e.pendG > 0 || e.debiles.length > 0 || O.hay(e.sueltos);
    const sinEnviar = () => objetosDe({ acciones: todas(), sueltos: sueltosTodos() });
    const maxTanda = () => Math.min(cfg.red.tandaMax, e.cfgDep.capacidad);
    const emit = (nombre, datos) => { for (const f of [...oyentes]) f(nombre, datos); };
    const jefeActivo = () => !e.acabada && !e.s.vaciada && e.s.jefe.golpes < e.s.jefe.vida && T.faseFinal(e.s.vivas, e.s.total, cfg.faseFinal);
    const paraSondeo = () => { cancela(e.timerSondeo); e.timerSondeo = null; };

    const resumen = () => (e.s ? ES.resumenDe(e, ahoraSrv(), jefeActivo()) : null);   // el estado como lo ve la pantalla (cuentas en sincronia-estado.js)

    // ---- lo que llega del servidor ----
    // vuelve a hacer en local lo aún sin enviar, sobre los trozos que acaban de llegar: cada acción da otra vez sus pops ahí, así que lo que otro
    // ya había reventado (el servidor ya lo descuenta de sus vivas y no será nuestro) no se cuenta dos veces
    // los pops de una acción sobre el tablero local: los del toque y los de un objeto van por separado (el cristal solo aguanta objetos)
    // `aqui` (opcional) limita la cadena de los pops salpicados a esas casillas; `cadena`, pops de cadena que vienen de fuera (cuentan como de toque)
    const pops = (q, celdas, aqui, cadena = []) => {
      const sal = R.salDe(e.pops, aqui), toque = q.k === 'toque';
      return TP.aplica(tablero, tocadas, grietas, e.zonas, toque ? [...celdas, ...cadena] : cadena, toque ? [] : celdas, sal);
    };
    function reponPendiente(puestos) {
      const aqui = ([x, y]) => puestos.has(T.trozoDe(x, y));
      for (const q of todas()) {
        const fuera = q.celdas.filter(c => !aqui(c));
        q.celdas = [...fuera, ...pops(q, forma(q).filter(aqui), aqui, R.cadenaDesde(e.pops, e.zonas, fuera, aqui)).reventadas];
      }
    }
    // pone un trozo del servidor (vivas y tocadas); devuelve las burbujas que han reventado otros (nada en la primera carga), o null si no vale
    function ponTrozo(t) {
      const bytes = T.deBase64(t.bits);
      if (!bytes || bytes.length !== T.BYTES_TROZO) return null;
      const ajenas = versiones[t.n] > 0 ? muertas(T.bytesTrozo(tablero, t.n), bytes, t.n) : [];
      const toc = t.tocadas ? T.deBase64(t.tocadas) : null;
      T.ponerTrozo(tablero, t.n, bytes);
      T.ponerTrozo(tocadas, t.n, toc && toc.length === T.BYTES_TROZO ? toc : new Uint8Array(T.BYTES_TROZO));
      const gri = t.grietas ? T.deBase64(t.grietas) : null;
      T.ponerTrozo(grietas, t.n, gri && gri.length === T.BYTES_TROZO ? gri : new Uint8Array(T.BYTES_TROZO));
      versiones[t.n] = t.v;
      return ajenas;
    }
    function aplicaTrozos(lista) {
      const ajenas = [];
      const puestos = new Set();
      for (const t of lista) {
        const suyas = ponTrozo(t);
        if (!suyas) continue;
        ajenas.push(...suyas);
        puestos.add(t.n);
      }
      reponPendiente(puestos);
      return ajenas;
    }
    // el estado y el depósito de la respuesta con lo aún sin enviar sumado (cuentas puras en sincronia-estado.js)
    const estadoDe = r => ES.estadoDe(r, { pb: pendB(), golpes: e.pendG + rp().golpes + pendDanoDebil() + pendMazazos(), objetos: sinEnviar(), vistos: e.anunciosVistos });
    const depositoDe = r => ES.depositoDe(r, sueltosTodos().toques3 * R.toques3(e.reglas, cfg), pendToques() + e.pendG + rp().golpes + e.debiles.length + rp().debiles);
    function recibe(r) {
      if (Number.isFinite(r.ahora)) e.desfase = r.ahora - reloj();
      if (e.id === null) e.id = r.id;
      const reglas = R.reglasDe(r);
      if (r.semilla !== e.semilla || reglas !== e.reglas) {   // los tipos de trozo y las sorpresas salen de la semilla y de las reglas
        e.semilla = r.semilla;
        e.reglas = reglas;
        e.zonas = TP.zonas(r.semilla, reglas, cfg);
        e.sorp = R.sorpresasDe(r.semilla, reglas, e.id, cfg);
        e.pops = R.popsDe(r.semilla, reglas, e.id, cfg);
      }
      const ajenas = aplicaTrozos(r.trozos || []);
      e.cfgDep = r.deposito;
      e.dep = depositoDe(r);
      e.s = estadoDe(r);
      if (r.acabada) { e.acabada = true; paraSondeo(); }
      e.dudosos = O.cero();   // este estado ya cuenta lo que hiciera una tanda sin respuesta
      if (ajenas.length) emit('ajenas', ajenas);
      emit('estado', resumen());
      const gana = R.nuevas(e.sorpAvisadas, r.yo.sorpresas, r.sorpresas);
      if (gana.length) emit('sorpresas', gana);
      if (r.yo.objetos) emit('objetos', { ...O.cero(), ...r.yo.objetos });   // lo que el servidor cuenta en total: quien escucha descuenta lo que falte
      emit('yo', { burbujas: r.yo.burbujas, golpes: r.yo.golpes });   // lo tuyo que el servidor ya ha contado (sin lo que va de camino): los premios del juego
    }

    // ---- sondeo ----
    function pideTrozos() {
      const ids = [...new Set([...e.vista, ...e.forzar])].sort((a, b) => a - b);
      return [ids, ids.map(n => (e.forzar.has(n) ? 0 : versiones[n]))];
    }
    function siguiente() {
      if (e.sondeoPend) { e.sondeoPend = false; return sondea(); }
      if (e.quiereEnviar) { e.quiereEnviar = false; return envia(); }
      if (hayPendiente()) programaTanda();
      return Promise.resolve();
    }
    async function pregunta() {
      const [ids, vers] = pideTrozos();
      const r = await red.estado(e.id, ids, vers);
      e.vuelo = false;
      if (r.ok) { e.forzar.clear(); recibe(r.datos); } else emit('error', r.error);
      await siguiente();
    }
    function sondea() {
      if (e.vuelo) { e.sondeoPend = true; return Promise.resolve(); }
      if (e.acabada && !e.forzar.size) return Promise.resolve();
      e.vuelo = true;
      e.promesa = pregunta();
      return e.promesa;
    }
    async function tick(gen) {
      if (gen !== e.gen) return;
      e.timerSondeo = null;
      if (!e.corre || e.acabada) { e.corre = false; return; }
      if (visible()) await sondea();
      if (gen === e.gen && e.corre && !e.acabada) e.timerSondeo = programa(() => tick(gen), cfg.red.sondeoMs);
    }
    function arranca() {
      if (e.corre) return Promise.resolve();
      e.corre = true;
      e.gen++;
      reint.arranca();   // un para() cancelado dejó la tanda esperando: sigue
      return tick(e.gen);
    }
    function para() { e.corre = false; e.gen++; paraSondeo(); reint.para(); }
    function mirar(trozos) {
      e.vista = new Set((trozos || []).filter(n => Number.isInteger(n) && n >= 0 && n < T.TROZOS));
      const faltan = [...e.vista].some(n => versiones[n] === 0);
      return faltan && e.corre ? sondea() : Promise.resolve();
    }

    // ---- las tandas ----
    function programaTanda() {
      if (e.lote.length + e.pendG + e.debiles.length >= maxTanda()) { envia(); return; }
      if (!e.timerTanda) e.timerTanda = programa(() => { e.timerTanda = null; return envia(); }, cfg.red.tandaMs);
    }
    function envia() {
      cancela(e.timerTanda);
      e.timerTanda = null;
      if (e.vuelo) { e.quiereEnviar = true; return Promise.resolve(); }
      const t = e.retry ? (e.retry.listo ? e.retry.t : null) : EN.tomaTanda();   // con una tanda esperando su reintento, las nuevas esperan detrás
      if (!t) return Promise.resolve();
      e.vuelo = true;
      e.enviando = t;
      e.promesa = EN.manda(t);
      return e.promesa;
    }
    // ---- toques, golpes y objetos ----
    const noPuede = () => (!e.s || !e.dep ? 'sin_estado' : e.acabada ? 'acabada' : null);
    // gasta `n` toques del depósito local (1, o 2 en un toque sobre pinchos); true si los había
    function gasta(n = 1) {
      const g = D.gastar(e.dep, n, ahoraSrv(), e.cfgDep);
      if (g.ok) e.dep = g.estado;
      return g.ok;
    }
    // hace en local una acción del tablero y la apunta en el lote; devuelve lo que reventó, lo que dejó tocado y lo que costó (un toque en pinchos, 2)
    function hace(k, x, y) {
      const q = { k, x, y, celdas: [], coste: k === 'toque' ? TP.coste(e.zonas, x, y) : 0 };
      const res = pops(q, forma(q));
      q.celdas = res.reventadas;
      e.lote.push(q);
      e.s.vivas = Math.max(0, e.s.vivas - res.reventadas.length);
      e.s.yo.burbujas += res.reventadas.length;
      return { ok: true, reventadas: res.reventadas, tocadas: res.tocadas, coste: q.coste };
    }
    function tocar(x, y) {
      const mal = noPuede();
      if (mal) return { ok: false, motivo: mal };
      if (!T.dentro(x, y)) return { ok: false, motivo: 'fuera' };
      if (!gasta(TP.coste(e.zonas, x, y))) return { ok: false, motivo: 'sin_toques' };
      const res = hace('toque', x, y);
      programaTanda();
      emit('estado', resumen());
      return res;
    }
    function golpe() {
      const mal = noPuede();
      if (mal) return { ok: false, motivo: mal };
      if (!jefeActivo()) return { ok: false, motivo: 'sin_jefe' };
      if (!gasta()) return { ok: false, motivo: 'sin_toques' };
      e.pendG++;
      e.s.jefe.golpes++;
      e.s.yo.golpes++;
      programaTanda();
      emit('estado', resumen());
      return { ok: true };
    }
    // un golpe al punto débil: como golpe(), pero se apunta aparte; en local quita lo que vale a la hora del servidor estimada (sin pasar de la vida que le queda)
    function golpeDebil() {
      if (!pelea()) return golpe();
      const mal = noPuede();
      if (mal) return { ok: false, motivo: mal };
      if (!jefeActivo()) return { ok: false, motivo: 'sin_jefe' };
      if (!gasta()) return { ok: false, motivo: 'sin_toques' };
      const vale = cfg.pelea && P.valeDebil(ahoraSrv(), cfg.pelea);
      const dano = Math.min(vale ? P.danoDebil(1, cfg.pelea) : 1, e.s.jefe.vida - e.s.jefe.golpes);
      e.debiles.push(dano);
      e.s.jefe.golpes += dano;
      e.s.yo.golpes += dano;
      envia();   // sale ya: el servidor mira la hora a la que llega, y la ventana es corta
      emit('estado', resumen());
      return { ok: true, vale: !!vale, dano };
    }
    // «+3 toques»: entran ya en el depósito local
    function usaToques3() {
      e.sueltos.toques3++;
      const n = R.toques3(e.reglas, cfg);
      e.dep = D.meter(e.dep, n, ahoraSrv(), e.cfgDep).estado;
      return { ok: true, toques: n };
    }
    // el martillo o la superbomba contra el jefe: le quitan su vida (sin pasar de la que le queda)
    function mazazo(k) {
      if (!jefeActivo()) return { ok: false, motivo: 'sin_jefe' };
      const golpes = Math.min(O.danoJefe([k], cfg.objetos), e.s.jefe.vida - e.s.jefe.golpes);
      e.sueltos[k]++;
      e.s.jefe.golpes += golpes;
      e.s.yo.golpes += golpes;
      return { ok: true, golpes };
    }
    // el objeto k donde toca: los toques3 no llevan casilla; la bomba, siempre; el martillo y la superbomba sin casilla van contra el jefe
    function usaDonde(k, x, y) {
      if (k === 'toques3') return usaToques3();
      if (O.alJefe([k]) && x === undefined) return mazazo(k);
      return T.dentro(x, y) ? hace(k, x, y) : { ok: false, motivo: 'fuera' };
    }
    // usa un objeto (no mira el inventario: eso es del móvil); { ok: true, ... } o { ok: false, motivo } ('tope_objetos', 'sin_jefe', 'fuera'...)
    function usar(k, x, y) {
      const mal = noPuede();
      if (mal) return { ok: false, motivo: mal };
      if (!O.TIPOS.includes(k)) return { ok: false, motivo: 'objeto_desconocido' };
      const cabe = O.cabe(e.s.yo.objetos, O.cuenta([k]), O.topes(cfg.objetos, e.s.yo.anuncios));
      if (!cabe.ok) return cabe;
      const res = usaDonde(k, x, y);
      if (!res.ok) return res;
      e.s.yo.objetos[k]++;
      programaTanda();
      emit('estado', resumen());
      return res;
    }
    // los objetos usados que el servidor aún no ha contado (sin enviar, en vuelo y los de una tanda sin respuesta): aún no se han descontado del inventario
    const pendientes = () => O.suma(O.suma(sinEnviar(), e.dudosos), e.enviando && !(e.retry && e.retry.t === e.enviando) ? objetosDe(e.enviando) : O.cero());
    // para el sondeo y manda tandas seguidas hasta que no queda nada pendiente ni en vuelo; { ok: true } o { ok: false, error } si una falla
    async function cierra() {
      para();
      e.cerrando = true;
      e.ultimoError = null;
      if (e.retry) e.retry.listo = true;   // la tanda por reintentar se intenta una vez más ya; si vuelve a fallar por red, sale con sin_red
      try {
        while (e.vuelo || hayPendiente() || e.retry) {
          if (e.vuelo) await e.promesa; else await envia();
          if (e.ultimoError) return { ok: false, error: e.ultimoError };
        }
        return { ok: true };
      } finally { e.cerrando = false; }
    }
    // ver un anuncio del objeto k da huecos más de ese objeto (servidor/223, tarea 495): { ok: true, tipo, anuncios } (ya anotado en el estado local: el tope
    // de usar() sube solo) o { ok: false, motivo[, sinClave] } ('tipo_no_vale', 'sin_anuncios', 'raid_acabada', 'sin_estado', 'sin_red'...)
    async function anuncio(k, claveAnuncio) {
      if (!O.TIPOS.includes(k)) return { ok: false, motivo: 'tipo_no_vale' };
      const mal = noPuede();
      if (mal) return { ok: false, motivo: mal };
      const r = await red.anuncioObjeto(e.id, k, claveAnuncio);
      if (!r.ok) return r.sinClave ? { ok: false, motivo: r.error, sinClave: true } : { ok: false, motivo: r.error };
      if (!r.datos.ok) return { ok: false, motivo: r.datos.motivo || 'sin_red' };
      e.anunciosVistos[k] = Math.max(e.anunciosVistos[k], r.datos.anuncios);
      if (e.s) e.s.yo.anuncios = { ...e.s.yo.anuncios, [k]: e.anunciosVistos[k] };
      emit('estado', resumen());
      return { ok: true, tipo: k, anuncios: r.datos.anuncios };
    }
    function escucha(fn) { oyentes.add(fn); return () => oyentes.delete(fn); }

    return Object.freeze({
      raid: () => e.id, escucha, arranca, para, cierra, mirar, sondea, envia, tocar, golpe, golpeDebil, usar, anuncio, pendientes,
      estado: resumen, tablero: () => tablero, viva: (x, y) => T.viva(tablero, x, y), version: n => versiones[n],
      aguante: (x, y) => TP.aguante(tablero, tocadas, grietas, e.zonas, x, y),
      reglas: () => e.reglas, zonas: () => e.zonas, tipoEn: (x, y) => TP.tipoEn(e.zonas, x, y),
      popEn: (x, y) => PP_RAID_POPS.enCasilla(e.pops.indice, x, y, e.pops.lado),
      sorpresaEn: (x, y) => PP_RAID_SORPRESA.enCasilla(e.sorp.indice, x, y, e.sorp.lado),
      sorpresas: () => [...e.sorp.indice].map(([k, premio]) => [k % e.sorp.lado, Math.floor(k / e.sorp.lado), premio]),
    });
  }
  return Object.freeze({ crea, muertas });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SINCRONIA;
