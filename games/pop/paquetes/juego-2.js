// Fans Of · paquete games/pop/paquetes/juego-2.js (construir, ADR 276): 18 archivos; la tabla de líneas va en games/pop/paquetes/juego-2.js.lineas.json
// Fans of Pop · COMPAÑEROS DE LA TIENDA (aplicación; tarea #142, ADR 157): comprar con perlas, a precio fijo, los compañeros que el
// álbum vende (los de `via.t === 'tienda'` en js/comun/coleccion/companeros-datos.js). Lo cobra el servidor con comprar_fijo ('companero:<id>', datos de
// Pop versión 5, servidor/168), igual que el perfil (js/comun/tienda/perlas-servidor.js), y lo comprado vuelve a la colección aunque cambies de móvil.
// Sin cuenta solo valen las compras de prueba del panel DEV, como en el perfil.
'use strict';
const ppArticuloCompanero = id => 'companero:' + id;
// lo comprado en el servidor (o de prueba) que aún no está en la colección de este móvil, a la colección
function ppColeIgualaCompras() {
  const faltan = PP_SRV.comprados().filter(c => c.startsWith('fijo:companero:')).map(c => c.slice('fijo:companero:'.length)).filter(id => PP_COLE.existe(id) && !ppCole().tiene[id]);
  for (const id of faltan) ppColeGana(id);
}
// comprar un compañero de la tienda; `alAcabar(resultado)` recibe { ok } o { ok: false, error } (no_se_vende, ya_lo_tienes, faltan_perlas, sin_cuenta, sin_red…)
async function ppCompraCompanero(id, alAcabar = () => {}) {
  const via = PP_COLE.existe(id) ? PP_COMP.INFO[id].via : null;
  if (!via || via.t !== 'tienda') { alAcabar({ ok: false, error: 'no_se_vende' }); return; }
  if (ppCole().tiene[id]) { alAcabar({ ok: false, error: 'ya_lo_tienes' }); return; }
  const r = await PP_SRV.compra(ppArticuloCompanero(id), via.perlas);
  if (r.ok) ppColeGana(id);
  alAcabar(r);
}

;
// Fans of Pop · CORAZONES ENTRE AMIGOS, reglas del buzón (dominio; tarea #96, ADR 150): cuántos corazones caben al recoger, el código y
// el enlace fijo ?corazon=CÓDIGO, y a qué caso de pantalla lleva lo que contesta el servidor. Funciones puras: sin reloj, azar, SAVE, red ni dibujo.
// Los fallos de reglas son resultados con nombre ({ ok:false, error }); caso() devuelve siempre un texto con nombre.
'use strict';
const PP_CORAZONES_REGLAS = Object.freeze((() => {
  const TOPE_DIA = 5;   // corazones que se pueden recibir al día (lo manda el servidor; aquí solo se avisa)
  const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const CODIGO = new RegExp(`^[${ALFABETO}]{8}$`);
  const NOMBRE_MAX = 14;
  const MOTIVOS = Object.freeze(['sin_sesion', 'cerrado', 'no_existe', 'propio', 'ya_hoy', 'tope', 'sin_red', 'servidor']);
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  // entero >= 0 o 0 si no es un número válido
  const entero = n => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0);
  const objeto = x => (x && typeof x === 'object' ? x : {});
  // cuántos corazones caben ahora (nunca negativo ni más que max; con vidas o max inválidos, 0)
  function caben(vidas, max, infinitas) {
    if (infinitas === true || typeof vidas !== 'number' || !Number.isFinite(vidas)) return 0;
    return Math.max(0, entero(max) - entero(vidas));
  }
  // cuántos de los pendientes del buzón se recogen: los que caben
  function aRecoger(pendientes, vidas, max, infinitas) {
    return Math.min(entero(pendientes), caben(vidas, max, infinitas));
  }
  // un código de enlace: sin espacios, en mayúsculas y de 8 letras del alfabeto sin I, O, 0 ni 1
  function codigo(texto) {
    const c = typeof texto === 'string' ? texto.trim().toUpperCase() : '';
    return CODIGO.test(c) ? ok({ codigo: c }) : error('no_existe');
  }
  // el código de una cadena de búsqueda (location.search), normalizado, o null
  function deUrl(search) {
    const m = typeof search === 'string' ? /[?&]corazon=([^&#]*)/.exec(search) : null;
    const r = m ? codigo(m[1]) : null;
    return r && r.ok ? r.codigo : null;
  }
  // el enlace fijo de quien pide: base (origen y ruta, sin query ni ancla) + ?corazon=CÓDIGO
  function enlace(base, cod) {
    const limpia = String(base).split('#')[0].split('?')[0];
    return `${limpia}?corazon=${cod}`;
  }
  // a qué caso de pantalla lleva la respuesta del servidor (a quien o regalar): un texto con nombre
  function caso(respuesta) {
    const r = objeto(respuesta);
    if (r.ok === false) return MOTIVOS.includes(r.motivo) ? r.motivo : 'servidor';
    if (r.ok !== true) return 'servidor';
    if (r.propio) return 'propio';
    if (r.ya_hoy) return 'ya_hoy';
    if (r.lleno) return 'tope';
    return 'puede';
  }
  const nombre = n => {
    const t = typeof n === 'string' ? Array.from(n.trim()).slice(0, NOMBRE_MAX).join('') : '';
    return t || null;
  };
  const regalo = g => {
    const x = objeto(g);
    if (!Number.isInteger(x.id)) return null;
    const creado = typeof x.creado === 'string' || (typeof x.creado === 'number' && Number.isFinite(x.creado)) ? x.creado : null;
    return Object.freeze({ id: x.id, nombre: nombre(x.nombre), creado });
  };
  // la respuesta del buzón, limpia: { regalos: [{ id, nombre, creado }], hoy }; acepta { regalos } o la lista suelta; ante basura, vacío
  function buzon(respuesta) {
    const r = objeto(respuesta);
    const lista = Array.isArray(respuesta) ? respuesta : r.regalos;
    const regalos = r.ok === false || !Array.isArray(lista) ? [] : lista.map(regalo).filter(Boolean);
    return Object.freeze({ regalos: Object.freeze(regalos), hoy: entero(r.hoy) });
  }
  return { TOPE_DIA, ALFABETO, caben, aRecoger, codigo, deUrl, enlace, caso, buzon };
})());
if (typeof module !== 'undefined') module.exports = PP_CORAZONES_REGLAS;

;
// Fans of Pop · CORAZONES ENTRE AMIGOS EN EL SERVIDOR (aplicación; tarea #96, ADR 150): los casos de uso que hablan con las funciones
// pop_corazon_* del servidor. Las reglas (cuánto cabe, el código, el enlace, el caso) están en js/comun/amigos/corazones-buzon.js; aquí solo se ordena.
// · miEnlace(base): pide el código de quien pide una sola vez y lo recuerda en memoria; devuelve { ok, codigo, url, hoy, tope }.
// · quien(codigo) y regalar(codigo): ver a quien pide y regalarle un corazón (propio, ya_hoy, tope y no_existe vuelven como motivo).
// · buzon(): lo regalado y sin recoger. recoger(vidas, max, infinitas, pendientes): recoge solo lo que cabe; NO suma vidas, eso lo hace quien
//   llama. Con `pendientes` (los regalos que la ventana ya sabe que hay) no vuelve a pedir el buzón: un solo viaje entre leer las vidas y recoger.
// Sin cuenta no se llama al servidor. Sin globales ni DOM: todo entra por puertos:
// cuenta (como CUENTA, o null), enLinea() y reglas (PP_CORAZONES_REGLAS).
// Los fallos son resultados con nombre { ok:false, motivo }: cerrado, sin_sesion, sin_red, servidor y los del servidor (no_existe, propio…).
'use strict';
const PP_CORAZONES = {};
PP_CORAZONES.crea = ({ cuenta, enLinea = () => true, reglas }) => {
  const ok = v => Object.freeze({ ok: true, ...v });
  const no = motivo => Object.freeze({ ok: false, motivo });
  // un fallo que no se arregla reintentando es del servidor; sin red o con el servidor caído, sin_red
  const definitivo = e => { const n = e && e.estado; return n >= 400 && n < 500 && n !== 401 && n !== 408 && n !== 429; };
  const fallo = e => no(definitivo(e) ? 'servidor' : 'sin_red');
  const sesion = () => {
    if (!cuenta || !cuenta.activa || !cuenta.usuario) return no('sin_sesion');
    return enLinea() ? null : no('sin_red');
  };
  // llama a una función del servidor: o el resultado { ok, … } que contesta, o el fallo con nombre
  async function llama(nombre, cuerpo) {
    const cerrada = sesion();
    if (cerrada) return cerrada;
    try {
      const r = await cuenta.rpc(nombre, cuerpo);
      return r && typeof r === 'object' && typeof r.ok === 'boolean' ? r : no('servidor');
    } catch (e) { return fallo(e); }
  }
  let mio = null;   // { usuario, codigo, hoy, tope }: el código no cambia, se pide una vez por cuenta
  async function miEnlace(base) {
    if (!mio || (cuenta && mio.usuario !== cuenta.usuario)) {
      const r = await llama('pop_corazon_mi_enlace', {});
      if (!r.ok) return r;
      const c = reglas.codigo(r.codigo);
      if (!c.ok) return no('servidor');
      mio = { usuario: cuenta.usuario, codigo: c.codigo, hoy: r.hoy, tope: r.tope };
    }
    return ok({ codigo: mio.codigo, url: reglas.enlace(base, mio.codigo), hoy: mio.hoy, tope: mio.tope });
  }
  const conCodigo = async (nombre, texto) => {
    const c = reglas.codigo(texto);
    return c.ok ? llama(nombre, { p_codigo: c.codigo }) : no('no_existe');
  };
  const quien = texto => conCodigo('pop_corazon_quien', texto);
  const regalar = texto => conCodigo('pop_corazon_regalar', texto);
  async function buzon() {
    const r = await llama('pop_corazon_buzon', {});
    return r.ok ? ok(reglas.buzon(r)) : r;
  }
  // cuántos regalos esperan: los que ya sabe quien llama o, si no lo sabe, los que diga el buzón
  async function cuantos(pendientes) {
    if (Number.isInteger(pendientes) && pendientes >= 0) return sesion() || ok({ n: pendientes });
    const b = await buzon();
    return b.ok ? ok({ n: b.regalos.length }) : b;
  }
  // recoge solo lo que cabe: si no cabe nada o el buzón está vacío, no se llama a recoger
  async function recoger(vidas, max, infinitas, pendientes) {
    if (!reglas.caben(vidas, max, infinitas)) return sesion() || ok({ recogidos: 0, quedan: null });
    const b = await cuantos(pendientes);
    if (!b.ok) return b;
    const n = reglas.aRecoger(b.n, vidas, max, infinitas);
    if (!n) return ok({ recogidos: 0, quedan: b.n });
    const r = await llama('pop_corazon_recoger', { p_max: n });
    return r.ok ? ok({ recogidos: r.recogidos, quedan: r.quedan }) : r;
  }
  return Object.freeze({ miEnlace, quien, regalar, buzon, recoger });
};
if (typeof module !== 'undefined') module.exports = PP_CORAZONES;

;
// Fans of Pop · CORAZONES ENTRE AMIGOS, qué se ve en cada caso (dominio; tarea #96, ADR 150): según lo que contesta el servidor, qué aviso
// y qué botones salen al abrir un enlace de corazón, y qué pasa al pulsar RECOGER en el buzón. Funciones puras: devuelven nombres
// (de aviso, de botón, de estado), nunca textos; los textos y el dibujo están en js/comun/amigos/pantalla-corazones-enlace.js y js/comun/amigos/pantalla-buzon.js.
'use strict';
const PP_CORAZONES_VISTA = Object.freeze((() => {
  // los casos del enlace que traen un aviso propio (puede no lo lleva: solo el botón REGALAR)
  const CON_AVISO = Object.freeze(['propio', 'ya_hoy', 'tope', 'no_existe', 'sin_red', 'servidor', 'sin_sesion', 'cerrado']);
  const nuevaEnPop = mejor => !mejor || typeof mejor !== 'object' || Object.keys(mejor).length === 0;
  // la ventana del enlace para un caso de reglas.caso(): { aviso, regalar, pedir, seguir }; seguir es 'jugar' si quien abre no ha jugado nunca
  function enlace(caso, mejor) {
    return Object.freeze({
      aviso: CON_AVISO.includes(caso) ? caso : null,
      regalar: caso === 'puede',
      pedir: caso === 'propio',
      seguir: nuevaEnPop(mejor) ? 'jugar' : 'volver',
    });
  }
  // el estado del botón del buzón: 'vacio' (nada que recoger), 'lleno' (no cabe nada: no se llama al servidor) o 'recoge'.
  // Cuántos caben lo dice la regla del buzón (reglas = PP_CORAZONES_REGLAS: caben y aRecoger), no se repite aquí.
  function buzon(reglas, pendientes, vidas, max, infinitas) {
    if (typeof pendientes !== 'number' || !(pendientes >= 1)) return 'vacio';
    return reglas.aRecoger(pendientes, vidas, max, infinitas) > 0 ? 'recoge' : 'lleno';
  }
  return { enlace, buzon, nuevaEnPop };
})());
if (typeof module !== 'undefined') module.exports = PP_CORAZONES_VISTA;

;
// Fans of Pop · EL BOTE DE CORAZONES DE AMIGOS (dominio; tarea 756, ADR 377, opción A de Pepins): los corazones que te mandan tus amigos no
// tienen que caber en tus 5: van a un bote aparte de hasta 20 que se guarda en la partida. Mientras te queden corazones propios juegas con
// ellos (y su reloj de +1 cada 30 min sigue igual); cuando se te acaban, cada nivel perdido gasta uno del bote.
// Funciones puras: sin reloj, azar, SAVE, red ni dibujo. Lo que entra mal (no número, negativo, decimales) se lee como 0 o se recorta.
'use strict';
const PP_BOTE = Object.freeze((() => {
  const MAX = 20;
  const entero = n => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0);
  // lo que hay en el bote, siempre entre 0 y MAX
  const limpio = n => Math.min(MAX, entero(n));
  // cuántos caben aún
  const caben = bote => MAX - limpio(bote);
  // mete n corazones; los que no caben se quedan fuera. { bote, entran }
  function mete(bote, n) {
    const b = limpio(bote), entran = Math.min(entero(n), MAX - b);
    return Object.freeze({ bote: b + entran, entran });
  }
  // ¿se puede jugar un nivel? Con infinitos, con algún corazón propio o con algo en el bote
  const hayCorazon = (vidas, bote, infinitas) => infinitas === true || entero(vidas) > 0 || limpio(bote) > 0;
  // perder un corazón: primero de los propios; sin propios, del bote; sin nada, nada. { vidas, bote, de: 'propios' | 'bote' | null }
  function pierde(vidas, bote) {
    const v = entero(vidas), b = limpio(bote);
    if (v > 0) return Object.freeze({ vidas: v - 1, bote: b, de: 'propios' });
    if (b > 0) return Object.freeze({ vidas: 0, bote: b - 1, de: 'bote' });
    return Object.freeze({ vidas: 0, bote: 0, de: null });
  }
  return { MAX, limpio, caben, mete, hayCorazon, pierde };
})());
if (typeof module !== 'undefined') module.exports = PP_BOTE;

;
// Fans of Pop · INVITAR A AMIGOS CON PREMIO (dominio; tarea 756, ADR 377): quien entra por tu enlace de amigo y aún no ha ganado el nivel 10 queda
// apuntado como tu invitado (servidor/281). Cuando gana el nivel 10, los dos os lleváis 3 corazones para el bote y 50 monedas; como mucho 10 invitados
// con premio. Aquí: si alguien puede apuntarse, la respuesta del servidor ya limpia, el rótulo de cada invitado y cuánto suma cobrar n premios.
// Funciones puras: sin reloj, azar, SAVE, red ni dibujo. Lo que llega mal se lee como vacío o 0.
'use strict';
const PP_INVITAR = Object.freeze((() => {
  const NIVEL = 10, MAX = 10;
  const PREMIO = Object.freeze({ corazones: 3, monedas: 50 });
  const NOMBRE_MAX = 14;
  const entero = n => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0);
  const objeto = x => (x && typeof x === 'object' ? x : {});
  // solo se apunta quien aún no ha ganado el nivel 10 (el servidor lo vuelve a mirar)
  const puedeApuntarse = ganados => entero(ganados) < NIVEL;
  const nombre = n => {
    const t = typeof n === 'string' ? Array.from(n.trim()).slice(0, NOMBRE_MAX).join('') : '';
    return t || null;
  };
  const invitado = x => {
    const i = objeto(x);
    return Object.freeze({ nombre: nombre(i.nombre), perfil: i.perfil && typeof i.perfil === 'object' ? i.perfil : null,
      nivel: Math.min(NIVEL, entero(i.nivel)), premiado: i.premiado === true });
  };
  // la respuesta de pop_invita_estado, limpia: { invitados, cobrar, premiados }; ante un fallo o basura, vacía
  function estado(respuesta) {
    const r = objeto(respuesta), bien = r.ok === true;
    const lista = bien && Array.isArray(r.invitados) ? r.invitados.map(invitado) : [];
    return Object.freeze({ invitados: Object.freeze(lista), cobrar: bien ? entero(r.cobrar) : 0, premiados: bien ? Math.min(MAX, entero(r.premiados)) : 0 });
  }
  // qué pone al lado de un invitado: 'premio' (ya dio el premio) o 'nivel' con por dónde va (de 0 a 10)
  const rotulo = i => (i.premiado ? Object.freeze({ tipo: 'premio' }) : Object.freeze({ tipo: 'nivel', nivel: i.nivel, de: NIVEL }));
  // lo que suman n premios cobrados
  const cobro = n => Object.freeze({ corazones: entero(n) * PREMIO.corazones, monedas: entero(n) * PREMIO.monedas });
  return { NIVEL, MAX, PREMIO, puedeApuntarse, estado, rotulo, cobro };
})());
if (typeof module !== 'undefined') module.exports = PP_INVITAR;

;
// Fans of Pop · INVITAR EN EL SERVIDOR (aplicación; tarea 756, ADR 377): los casos de uso que hablan con pop_invita_apunta y pop_invita_estado (servidor/281).
// · apunta(codigo, ganados): me apunto como invitado de quien tiene ese código de amigo (solo si aún no he ganado el nivel 10; si no, ni se llama).
// · estado(ganados): mis invitados, ya limpios por las reglas (js/comun/amigos/invitar-reglas.js), y los premios que me toca cobrar (el servidor los da
//   por cobrados al contestar: quien llama los suma a la partida y la guarda en seguida).
// Sin cuenta no se llama al servidor. Sin globales ni DOM: todo entra por puertos: cuenta (como CUENTA, o null), enLinea() y reglas (PP_INVITAR).
// Los fallos son resultados con nombre { ok:false, motivo }: sin_sesion, sin_red, servidor, veterano y los del servidor (cerrado, no_amigo…).
'use strict';
const PP_INVITAR_SRV = {};
PP_INVITAR_SRV.crea = ({ cuenta, enLinea = () => true, reglas }) => {
  const no = motivo => Object.freeze({ ok: false, motivo });
  const definitivo = e => { const n = e && e.estado; return n >= 400 && n < 500 && n !== 401 && n !== 408 && n !== 429; };
  async function llama(nombre, cuerpo) {
    if (!cuenta || !cuenta.activa || !cuenta.usuario) return no('sin_sesion');
    if (!enLinea()) return no('sin_red');
    try {
      const r = await cuenta.rpc(nombre, cuerpo);
      return r && typeof r === 'object' && typeof r.ok === 'boolean' ? r : no('servidor');
    } catch (e) { return no(definitivo(e) ? 'servidor' : 'sin_red'); }
  }
  async function apunta(codigo, ganados) {
    if (!reglas.puedeApuntarse(ganados)) return no('veterano');
    const r = await llama('pop_invita_apunta', { p_codigo: String(codigo || ''), p_nivel: ganados });
    return r.ok ? Object.freeze({ ok: true, apuntado: r.apuntado === true }) : r;
  }
  async function estado(ganados) {
    const r = await llama('pop_invita_estado', { p_nivel: ganados });
    return r.ok ? Object.freeze({ ok: true, ...reglas.estado(r) }) : r;
  }
  return Object.freeze({ apunta, estado });
};
if (typeof module !== 'undefined') module.exports = PP_INVITAR_SRV;

;
// Fans Of · LISTA DE AMIGOS común a todos los juegos (tarea #145, ADR 189): código de amigo de 8 letras, enlace ?amigo=CODIGO, lista, sugeridos y avisos.
// No se carga sola: cada juego que la usa la pide en su lista (NUCLEO.juego({ despues: ['../../core/js/sistema/amigos.js', ...] })), como salas.js.
// El servidor son las funciones amigos_* (servidor/178-amigos.sql). Un solo global, AMIGOS, en tres capas:
// · Reglas puras: ALFABETO, TOPE, limpiaCodigo(texto), enlace(base, codigo), codigoDe(search), motivoTexto(motivo), normalizaLista(r).
// · Casos de uso por puertos: AMIGOS.crea({ cuenta, juego, activo?, enLinea }) → { miCodigo, quien, anadir, quitar, conocido(idSala), avisar, lista }.
//   Todos devuelven Promise de { ok:true, … } o { ok:false, motivo } y NUNCA lanzan. cuenta es CUENTA (o null), activo() el flag del juego, o `grifo: 'nombre'` (cerrado sin fila); ambos opcionales: sin ellos, siempre abierto y enLinea() la red.
//   Motivos propios: codigo (texto que no es un código, sin llamar al servidor), cerrado, sin_sesion, sin_red, servidor; los del servidor pasan tal cual
//   (no_existe, propio, ya, lleno, no_amigo, tope…).
// · Adaptador al final: quitaCodigoUrl() (lo único que toca location e history).
'use strict';
const AMIGOS = (() => {
  const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', TOPE = 100, LARGO = 8, NOMBRE = 14;
  const traduce = s => (typeof tr === 'function' ? tr(s) : s);
  const texto = v => (typeof v === 'string' ? v : '');
  // una frase por motivo; el inglés va en el diccionario de core (cada frase pasa por tr() al pedirla)
  const FRASES = {
    no_existe: 'Ese enlace de amigo no existe.', propio: 'Ese es tu propio enlace.', ya: 'Ya sois amigos.',
    lleno: 'Tu lista de amigos está llena (100).', no_amigo: 'Esa persona ya no está en tu lista de amigos.',
    tope: 'Has avisado a demasiados amigos. Prueba más tarde.', cerrado: 'Los amigos aún no están abiertos.',
    sin_sesion: 'Entra con tu cuenta para usar los amigos.', sin_red: 'Sin conexión. Prueba otra vez en un momento.',
    servidor: 'El servidor no ha contestado bien. Prueba otra vez.', codigo: 'Ese código de amigo no es válido.',
  };
  const motivoTexto = motivo => traduce(FRASES[motivo] || FRASES.servidor);

  // el código de amigo: 8 letras o cifras del alfabeto, sin importar mayúsculas ni espacios
  function limpiaCodigo(t) {
    const c = texto(t).replace(/\s+/g, '').toUpperCase();
    const bien = c.length === LARGO && [...c].every(x => ALFABETO.includes(x));
    return bien ? { ok: true, codigo: c } : { ok: false, error: 'codigo' };
  }
  // la base es la dirección de la página sin query ni hash; el enlace lleva solo ?amigo=
  const enlace = (base, codigo) => { const u = new URL(base); u.search = ''; u.hash = ''; u.searchParams.set('amigo', codigo); return u.toString(); };
  const codigoDe = search => { const m = /[?&]amigo=([^&#]*)/.exec(texto(search)); const c = m ? limpiaCodigo(m[1]) : null; return c && c.ok ? c.codigo : null; };

  // la lista que llega del servidor, siempre completa: nombres cortos y sin entradas sin código
  const nombre = v => texto(v).trim().slice(0, NOMBRE);
  const entradas = (v, extra) => (Array.isArray(v) ? v : []).flatMap(e => {
    const c = limpiaCodigo(e && e.codigo);
    return c.ok ? [Object.freeze({ ...extra(e), codigo: c.codigo, nombre: nombre(e.nombre) })] : [];
  });
  const objeto = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  function normalizaLista(r) {
    const o = objeto(r);
    const mio = limpiaCodigo(o.codigo);
    return Object.freeze({
      codigo: mio.ok ? mio.codigo : null,
      amigos: Object.freeze(entradas(o.amigos, () => ({}))),
      sugeridos: Object.freeze(entradas(o.sugeridos, e => ({ motivo: texto(e.motivo) }))),
      avisos: Object.freeze(entradas(o.avisos, e => ({ tipo: texto(e.tipo), datos: objeto(e.datos) }))),
    });
  }

  function crea({ cuenta, juego, activo = null, grifo = '', enLinea = () => true }) {
    if (grifo && !activo) activo = () => NUCLEO.grifo(grifo, 'Amigos y salas con código', false);   // grifo permanente (ADR 359); cerrado sin fila
    const ok = v => Object.freeze({ ok: true, ...v });
    const no = motivo => Object.freeze({ ok: false, motivo });
    // un fallo que no se arregla reintentando es del servidor; lo demás, sin red
    const definitivo = e => { const n = e && e.estado; return n >= 400 && n < 500 && n !== 401 && n !== 408 && n !== 429; };
    const sesion = () => {
      if (activo && !activo()) return no('cerrado');
      if (!cuenta || !cuenta.activa || !cuenta.usuario) return no('sin_sesion');
      return enLinea() ? null : no('sin_red');
    };
    async function llama(nombreFn, cuerpo) {
      const cerrada = sesion();
      if (cerrada) return cerrada;
      try {
        const r = await cuenta.rpc('amigos_' + nombreFn, { p_juego: juego, ...cuerpo });
        return r && typeof r === 'object' && typeof r.ok === 'boolean' ? r : no('servidor');
      } catch (e) { return no(definitivo(e) ? 'servidor' : 'sin_red'); }
    }
    // los que piden un código: uno inválido ni sale; un código de amigo siempre va en mayúsculas
    async function conCodigo(nombreFn, t, resto = {}) {
      const c = limpiaCodigo(t);
      return c.ok ? llama(nombreFn, { p_codigo: c.codigo, ...resto }) : no('codigo');
    }
    let mio = null;   // { usuario, codigo }: el código no cambia, se pide una vez por cuenta
    async function miCodigo() {
      if (!mio || (cuenta && mio.usuario !== cuenta.usuario)) {
        const r = await llama('mi_codigo', {});
        if (!r.ok) return r;
        const c = limpiaCodigo(r.codigo);
        if (!c.ok) return no('servidor');
        mio = { usuario: cuenta.usuario, codigo: c.codigo };
      }
      return ok({ codigo: mio.codigo });
    }
    const quien = t => conCodigo('quien', t);
    const anadir = t => conCodigo('anadir', t);
    const quitar = t => conCodigo('quitar', t);
    const avisar = (t, tipo, datos) => conCodigo('avisar', t, { p_tipo: tipo, p_datos: datos || {} });
    // la sala es su id numérico (salas.sala, no el código de 4 letras): un entero positivo
    async function conocido(sala) {
      return Number.isSafeInteger(sala) && sala > 0 ? llama('conocido', { p_sala: sala }) : no('codigo');
    }
    async function lista() {
      const r = await llama('lista', {});
      return r.ok ? ok(normalizaLista(r)) : r;
    }
    return Object.freeze({ miCodigo, quien, anadir, quitar, conocido, avisar, lista });
  }

  // Adaptador: quita ?amigo= de la dirección para que recargar no vuelva a añadir al mismo amigo
  const quitaCodigoUrl = () => {
    try { const u = new URL(location.href); u.searchParams.delete('amigo'); history.replaceState(null, '', u.toString()); }
    catch (e) { /* da igual: sin location o sin history (tests, webview) la dirección se queda como estaba */ }
  };

  return Object.freeze({ ALFABETO, TOPE, limpiaCodigo, enlace, codigoDe, motivoTexto, normalizaLista, crea, quitaCodigoUrl });
})();
if (typeof module !== 'undefined') module.exports = AMIGOS;

;
// Fans of Pop · PESTAÑA AMIGOS, reglas (dominio; tarea #145, ADR 189): limpia la respuesta de pop_amigos, ordena y reparte a los amigos,
// resume un envío, el regalo diario de Lola, las caras del mapa y el aviso de reto. Funciones puras: sin reloj, azar, SAVE, red ni dibujo.
// Los fallos de reglas son resultados con nombre ({ ok:false, error }). Mundo y nivel llegan en base 0 (tal como los guarda el juego y el
// servidor); solo rotuloNivel suma 1 para pintar «Mundo M · nivel N». Todo lo que sale va congelado y las entradas no se tocan.
'use strict';
const PP_AMIGOS_REGLAS = Object.freeze((() => {
  const TOPE_DIA = 5;   // corazones que se pueden enviar al día (lo manda el servidor; aquí solo se muestra)
  const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const CODIGO = new RegExp(`^[${ALFABETO}]{8}$`);
  const SALA = /^[A-Z]{4}$/;
  const DIA = /^\d{4}-\d{2}-\d{2}$/;
  const NOMBRE_MAX = 14;
  const AYUDAS_LOLA = Object.freeze(['martillo', 'bomba', 'toques3']);
  const FRASES = Object.freeze([
    Object.freeze({ id: 'gracias', texto: '¡Gracias!' }),
    Object.freeze({ id: 'lomas', texto: '¡Eres lo más!' }),
    Object.freeze({ id: 'devuelvo', texto: '¡Te devuelvo uno!' }),
    Object.freeze({ id: 'alcanzo', texto: '¡Te alcanzo!' }),
  ]);
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const entero = n => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0);
  const objeto = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const lista = x => (Array.isArray(x) ? x : []);
  const fraseValida = id => FRASES.some(f => f.id === id);
  const codigoDe = c => {
    const t = typeof c === 'string' ? c.trim().toUpperCase() : '';
    return CODIGO.test(t) ? t : null;
  };
  const nombreDe = n => (typeof n === 'string' ? Array.from(n.trim()).slice(0, NOMBRE_MAX).join('') : '');
  const perfilDe = p => (p && typeof p === 'object' && !Array.isArray(p) ? Object.freeze({ ...p }) : null);
  const creadoDe = c => (typeof c === 'string' || (typeof c === 'number' && Number.isFinite(c)) ? c : null);
  const amigo = a => {
    const x = objeto(a);
    const codigo = codigoDe(x.codigo);
    if (!codigo) return null;
    return Object.freeze({ codigo, nombre: nombreDe(x.nombre), perfil: perfilDe(x.perfil), nivel: entero(x.nivel), mundo: entero(x.mundo),
      enviado: x.enviado === true, lleno: x.lleno === true });
  };
  const sugerido = a => {
    const x = objeto(a);
    const codigo = codigoDe(x.codigo);
    if (!codigo) return null;
    const motivo = typeof x.motivo === 'string' ? x.motivo : null;
    return Object.freeze({ codigo, nombre: nombreDe(x.nombre), perfil: perfilDe(x.perfil), motivo });
  };
  // alguien registrado de tu nivel (tarea 762): como un sugerido, con su mundo y su nivel en vez de motivo
  const cercano = a => {
    const x = objeto(a);
    const codigo = codigoDe(x.codigo);
    if (!codigo) return null;
    return Object.freeze({ codigo, nombre: nombreDe(x.nombre), perfil: perfilDe(x.perfil), nivel: entero(x.nivel), mundo: entero(x.mundo) });
  };
  const regalo = g => {
    const x = objeto(g);
    return Object.freeze({ id: x.id, codigo: codigoDe(x.codigo), nombre: nombreDe(x.nombre), perfil: perfilDe(x.perfil), creado: creadoDe(x.creado) });
  };
  const gracia = g => {
    const x = objeto(g);
    const codigo = codigoDe(x.codigo);
    if (!codigo || !fraseValida(x.frase)) return null;
    return Object.freeze({ codigo, nombre: nombreDe(x.nombre), frase: x.frase });
  };
  const congela = (xs, f) => Object.freeze(lista(xs).map(f).filter(Boolean));
  // la respuesta de pop_amigos, limpia y congelada (de_tu_nivel pasa a deTuNivel; solo llega a cuentas registradas, SQL 294); ante basura, todo vacío (codigo null, hoy y tope por defecto)
  function normaliza(respuesta) {
    const r = objeto(respuesta);
    const buena = r.ok !== false;
    const dato = k => (buena ? r[k] : []);
    return Object.freeze({
      codigo: buena ? codigoDe(r.codigo) : null,
      hoy: buena && typeof r.hoy === 'string' ? r.hoy : '',
      tope: buena && Number.isFinite(r.tope) && r.tope > 0 ? Math.trunc(r.tope) : TOPE_DIA,
      amigos: congela(dato('amigos'), amigo),
      sugeridos: congela(dato('sugeridos'), sugerido),
      deTuNivel: congela(dato('de_tu_nivel'), cercano),
      regalos: congela(dato('regalos'), g => (Number.isInteger(objeto(g).id) ? regalo(g) : null)),
      gracias: congela(dato('gracias'), gracia),
      avisos: congela(dato('avisos'), a => (a && typeof a === 'object' ? Object.freeze({ ...a }) : null)),
    });
  }
  // por mundo y nivel de mayor a menor, luego por nombre (copia: no muta)
  function ordena(amigos) {
    return Object.freeze(lista(amigos).slice().sort((a, b) =>
      (b.mundo - a.mundo) || (b.nivel - a.nivel) || String(a.nombre).localeCompare(String(b.nombre), 'es')));
  }
  // los códigos a los que se puede mandar corazón a la vez: sin enviado ni lleno
  const aTodos = amigos => Object.freeze(lista(amigos).filter(a => a && codigoDe(a.codigo) && !a.enviado && !a.lleno).map(a => a.codigo));
  // 'enviar' | 'enviado' | 'lleno' (lleno manda sobre enviado: no puede recibir más)
  function estadoAmigo(a) {
    const x = objeto(a);
    if (x.lleno) return 'lleno';
    return x.enviado ? 'enviado' : 'enviar';
  }
  const largo = x => lista(x).length;
  // el resultado de «corazón a todos» ({ enviados, ya, llenos, no_amigo } listas) en cifras y un caso de pantalla
  function resumenEnvio(respuesta) {
    const r = objeto(respuesta);
    const enviados = largo(r.enviados), llenos = largo(r.llenos), ya = largo(r.ya);
    let caso = 'algunos';
    if (enviados + llenos + ya === 0) caso = largo(r.no_amigo) > 0 ? 'ninguno' : 'sin_amigos';
    else if (enviados === 0) caso = 'ninguno';
    else if (llenos + ya === 0) caso = 'todos';
    return Object.freeze({ enviados, llenos, ya, caso });
  }
  // hash sencillo y estable del texto del día (suma ponderada, sin azar)
  const hash = t => Array.from(t).reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1000003, 7);
  const diaValido = d => typeof d === 'string' && DIA.test(d);
  // el regalo diario de Lola: el mismo para todos ese día
  function lola(dia, abiertoDia) {
    if (!diaValido(dia)) return error('dia');
    return ok({ disponible: dia !== abiertoDia, corazones: 1, ayuda: AYUDAS_LOLA[hash(dia) % AYUDAS_LOLA.length] });
  }
  // abrir el regalo de Lola: solo si no se abrió hoy y cabe el corazón; si no, el regalo espera entero.
  // Con corazones infinitos se abre siempre (tarea 410, reporte 86): la ayuda llega ya y el corazón se suma a los propios
  // (`vidas`: los de siempre, sin contar los infinitos) si caben; si no, `corazones` es 0
  function lolaAbrir(dia, abiertoDia, vidas, max, infinitas) {
    const l = lola(dia, abiertoDia);
    if (!l.ok) return l;
    if (!l.disponible) return error('ya_abierto');
    const cabe = typeof vidas === 'number' && Number.isFinite(vidas) && vidas < entero(max);
    if (infinitas === true) return ok({ corazones: cabe ? 1 : 0, ayuda: l.ayuda, dia });
    return cabe ? ok({ corazones: 1, ayuda: l.ayuda, dia }) : error('lleno');
  }
  // las caras de los amigos de un mundo agrupadas por nivel (como mucho porNivel por nivel), de menor a mayor nivel
  function carasMapa(amigos, mundo, porNivel = 3) {
    const tope = Math.max(0, entero(porNivel));
    const grupos = new Map();
    for (const a of lista(amigos)) {
      if (!a || a.mundo !== mundo) continue;
      grupos.set(a.nivel, [...(grupos.get(a.nivel) || []), a.codigo]);
    }
    return Object.freeze([...grupos.keys()].sort((x, y) => x - y)
      .map(nivel => Object.freeze({ nivel, codigos: Object.freeze(grupos.get(nivel).slice(0, tope)) })));
  }
  // «Mundo M · nivel N» para pintar: mundo y nivel guardados en base 0 se muestran desde 1
  const rotuloNivel = a => Object.freeze({ mundo: entero(objeto(a).mundo) + 1, nivel: entero(objeto(a).nivel) + 1 });
  // un aviso de reto { codigo, nombre, tipo: 'reto', datos: { sala } } -> { ok, codigo, nombre, sala } o { ok:false, error:'aviso' }
  function reto(aviso) {
    const x = objeto(aviso);
    const codigo = codigoDe(x.codigo);
    const sala = typeof objeto(x.datos).sala === 'string' ? objeto(x.datos).sala.trim().toUpperCase() : '';
    if (x.tipo !== 'reto' || !codigo || !SALA.test(sala)) return error('aviso');
    return ok({ codigo, nombre: nombreDe(x.nombre), sala });
  }
  return { TOPE_DIA, ALFABETO, FRASES, fraseValida, normaliza, ordena, aTodos, estadoAmigo, resumenEnvio, lola, lolaAbrir, carasMapa, rotuloNivel, reto };
})());
if (typeof module !== 'undefined') module.exports = PP_AMIGOS_REGLAS;

;
// Fans of Pop · «TE HA ADELANTADO UN AMIGO», reglas (dominio; tarea 384, ADR 224). Funciones puras: sin reloj, azar, SAVE, red ni dibujo.
// · foto(amigos, yo): por dónde ibais tú y cada amigo, para guardarla en la partida ({ yo: [mundo, nivel], amigos: { codigo: [mundo, nivel] } }).
// · revisa(fotoVieja, amigos, yo): compara la foto guardada con el latido de ahora y devuelve { adelanto, foto }: adelanto es el amigo que NO iba
//   por delante de ti en la foto y ahora sí (si son varios, el más cercano a ti), o null; foto es la nueva. Sin foto vieja (la primera vez), con
//   un amigo que no salía en ella (amigo nuevo) o si tú vas por detrás de donde ibas (empezaste de nuevo) no hay adelanto. Una foto rota no cuenta.
// Mundo y nivel en base 0, como los trae pop_amigos (js/comun/amigos/amigos-reglas.js) y ppAmigosPosicion. Lo que sale va congelado; las entradas no se tocan.
'use strict';
const PP_ADELANTA = Object.freeze((() => {
  const MAX_AMIGOS = 100;
  const entero = n => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : null);
  // [mundo, nivel] de un { mundo, nivel } o de un par guardado; null si no vale
  const par = p => {
    const [m, n] = Array.isArray(p) ? p : [p && p.mundo, p && p.nivel];
    const mundo = entero(m), nivel = entero(n);
    return mundo === null || nivel === null ? null : Object.freeze([mundo, nivel]);
  };
  // a va por delante de b
  const delante = (a, b) => a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]);
  // cuántos niveles «de distancia» para elegir el más cercano: primero el mundo, luego el nivel
  const cerca = (a, b) => (a[0] - b[0]) || (a[1] - b[1]);
  const lista = x => (Array.isArray(x) ? x : []);
  const codigoDe = a => (a && typeof a.codigo === 'string' && a.codigo ? a.codigo : null);
  function foto(amigos, yo) {
    const p = par(yo);
    if (!p) return null;
    const dic = {};
    for (const a of lista(amigos).slice(0, MAX_AMIGOS)) {
      const c = codigoDe(a), q = par(a);
      if (c && q) dic[c] = q;
    }
    return Object.freeze({ yo: p, amigos: Object.freeze(dic) });
  }
  // la foto guardada, limpia; null si no sirve
  function leeFoto(f) {
    const yo = f && typeof f === 'object' ? par(f.yo) : null;
    if (!yo || !f.amigos || typeof f.amigos !== 'object') return null;
    return { yo, amigos: f.amigos };
  }
  function revisa(fotoVieja, amigos, yo) {
    const nueva = foto(amigos, yo), vieja = leeFoto(fotoVieja);
    // si tú has ido hacia atrás (empezar de nuevo, partida borrada), nadie te ha adelantado: solo se rehace la foto
    if (!nueva || !vieja || delante(vieja.yo, nueva.yo)) return Object.freeze({ adelanto: null, foto: nueva });
    let mejor = null, mejorPar = null;
    for (const a of lista(amigos).slice(0, MAX_AMIGOS)) {
      const c = codigoDe(a), ahora = par(a), antes = c && Object.prototype.hasOwnProperty.call(vieja.amigos, c) ? par(vieja.amigos[c]) : null;
      if (!ahora || !antes || delante(antes, vieja.yo) || !delante(ahora, nueva.yo)) continue;
      if (!mejorPar || cerca(ahora, mejorPar) < 0) { mejor = a; mejorPar = ahora; }
    }
    return Object.freeze({ adelanto: mejor, foto: nueva });
  }
  return { foto, revisa, delante };
})());
if (typeof module !== 'undefined') module.exports = PP_ADELANTA;

;
// Fans of Pop · RANKING, reglas (dominio puro; tarea 809, nodo N6, ADR 402): las estrellas de cada dificultad desde los récords por nivel (SAVE.mejor), el global con
// pesos (fácil x1 + difícil x2 + pesadilla x3, la misma cuenta que pop_ranking en servidor/307-pop-ranking-por-dificultad.sql), las marcas que se suben y el filtro
// de la pestaña «Estrellas» con la tabla que pide cada uno. Sin reloj, azar, SAVE, red ni dibujo: los récords entran como argumento.
'use strict';
const PP_RANKING_REGLAS = Object.freeze((() => {
  const PESOS = Object.freeze({ facil: 1, dificil: 2, pesadilla: 3 });
  const TOPE_DIFICULTAD = 12000;   // el tope de p_estrellas, p_solo_dificil y p_solo_pesadilla del servidor
  const TOPE_SUMADO = 24000;       // el de p_dificil (difícil y pesadilla sumados)
  // los filtros de la pestaña «Estrellas» con el flag: [clave, texto, tabla de pop_ranking, unidad]
  const FILTROS = Object.freeze([['todo', 'Todo', 'global', 'puntos'], ['facil', 'Fácil', 'estrellas', 'estrellas'],
    ['dificil', 'Difícil', 'solo_dificil', 'estrellas'], ['pesadilla', 'Pesadilla', 'solo_pesadilla', 'estrellas']].map(f => Object.freeze(f)));
  const num = n => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.trunc(n) : 0);
  const objeto = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  // las estrellas de cada dificultad: la clave lleva 'd' delante en el difícil y 'p' en la pesadilla (ppPrefijo, js/comun/mundos/niveles.js)
  function estrellasPorDificultad(mejor) {
    const r = { facil: 0, dificil: 0, pesadilla: 0 }, m = objeto(mejor);
    for (const k of Object.keys(m)) r[k[0] === 'd' ? 'dificil' : k[0] === 'p' ? 'pesadilla' : 'facil'] += num(m[k]);
    return r;
  }
  const global = e => e.facil * PESOS.facil + e.dificil * PESOS.dificil + e.pesadilla * PESOS.pesadilla;
  // las cuatro marcas de siempre: la pesadilla va sumada con el difícil en «dificil»; acotadas al tope del servidor, que si no rechaza la marca entera
  function marcasDeHoy(mejor, duelos, memoria) {
    const e = estrellasPorDificultad(mejor);
    return { memoria: num(memoria), estrellas: Math.min(TOPE_DIFICULTAD, e.facil), dificil: Math.min(TOPE_SUMADO, e.dificil + e.pesadilla), duelos: num(duelos) };
  }
  // las seis con el avance por dificultad: a las de siempre, el difícil solo y la pesadilla sola (con el tope del servidor)
  function marcasConDificultad(mejor, duelos, memoria) {
    const e = estrellasPorDificultad(mejor);
    return { ...marcasDeHoy(mejor, duelos, memoria), soloDificil: Math.min(TOPE_DIFICULTAD, e.dificil), soloPesadilla: Math.min(TOPE_DIFICULTAD, e.pesadilla) };
  }
  // los parámetros de pop_marca: los 4 de siempre y, si la marca trae los dos nuevos, también ellos
  function paramsMarca(m) {
    const p = { p_memoria: m.memoria, p_estrellas: m.estrellas, p_dificil: m.dificil, p_duelos: m.duelos };
    if (m.soloDificil !== undefined) { p.p_solo_dificil = m.soloDificil; p.p_solo_pesadilla = m.soloPesadilla; }
    return p;
  }
  // lo que se guarda como «ya subido»: lleva todos los datos de la marca, así que la de 6 difiere de la de 4 y se vuelve a subir
  const claveSubida = m => JSON.stringify(m);
  const hayMarcas = m => !!(m.memoria || m.estrellas || m.dificil || m.duelos || m.soloDificil || m.soloPesadilla);
  const filtroDe = k => FILTROS.find(f => f[0] === k) || FILTROS[0];
  return { PESOS, TOPE_DIFICULTAD, FILTROS, estrellasPorDificultad, global, marcasDeHoy, marcasConDificultad, paramsMarca, claveSubida, hayMarcas, filtroDe };
})());
if (typeof module !== 'undefined') module.exports = PP_RANKING_REGLAS;

;
// Fans of Pop · FICHA DEL AMIGO, reglas (dominio puro; tarea 522, reporte 113): tus cifras para mandarlas al servidor (cifrasPropias), la ficha limpia que
// devuelve pop_amigo_ficha_ver (normaliza) y el trozo de barra que se pinta (porcentaje). Sin reloj, azar, SAVE, red ni dibujo: lo de la partida entra como argumento.
// Los fallos son resultados con nombre: ficha_mala (la respuesta no es una ficha).
'use strict';
const PP_AMIGO_FICHA = Object.freeze((() => {
  const TOPE = Object.freeze({ estrellas: 100000, dias: 99999, companeros: 1000 });
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const entero = (n, max) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(max, Math.max(0, Math.trunc(n))) : 0);
  const objeto = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  // tus estrellas son la suma de tu récord por nivel (SAVE.mejor) sin el difícil ni la pesadilla, igual que el ranking (js/comun/amigos/ranking.js);
  // los días seguidos, SAVE.diasSeguidos.total; los compañeros, los que tienes en la colección
  function cifrasPropias({ mejor, diasSeguidos, cole }) {
    let est = 0;
    for (const k of Object.keys(objeto(mejor))) if (k[0] !== 'd' && k[0] !== 'p') est += entero(mejor[k], TOPE.estrellas);
    return Object.freeze({
      estrellas: entero(est, TOPE.estrellas), dias: entero(objeto(diasSeguidos).total, TOPE.dias),
      companeros: entero(Object.keys(objeto(objeto(cole).tiene)).length, TOPE.companeros),
    });
  }
  const nombreDe = n => (typeof n === 'string' ? Array.from(n.trim()).slice(0, 14).join('') : '');
  function normaliza(r) {
    const x = objeto(r);
    if (x.ok !== true || typeof x.codigo !== 'string') return error('ficha_mala');
    const perfil = x.perfil && typeof x.perfil === 'object' && !Array.isArray(x.perfil) ? Object.freeze({ ...x.perfil }) : null;
    return ok({
      codigo: x.codigo, nombre: nombreDe(x.nombre), perfil, cifras: x.cifras === true, mundo: entero(x.mundo, 100), nivel: entero(x.nivel, 10000),
      estrellas: entero(x.estrellas, TOPE.estrellas), dias: entero(x.dias, TOPE.dias), companeros: entero(x.companeros, TOPE.companeros),
      puntos: entero(x.puntos, TOPE.estrellas),   // el global con pesos de su ranking (servidor/307-pop-ranking-por-dificultad.sql); con una base de antes, 0
    });
  }
  // el trozo (0 a 100) de una barra de «n de total»; sin total, vacía
  const porcentaje = (n, total) => (total > 0 ? Math.min(100, Math.max(0, Math.round((n / total) * 100))) : 0);
  return { TOPE, cifrasPropias, normaliza, porcentaje };
})());
if (typeof module !== 'undefined') module.exports = PP_AMIGO_FICHA;

;
// Fans of Pop · PESTAÑA AMIGOS, casos de uso con el servidor (aplicación; tarea #145, ADR 189): el latido (pop_amigos), el corazón a uno o a todos
// (pop_amigo_corazon), el gracias (pop_amigo_gracias), el enlace propio y, por delegación en la lista común de core (AMIGOS.crea), quien, anadir,
// quitar, conocido y retar. Las reglas (ordenar, a quién se manda, resumen, frase, reto) están en js/comun/amigos/amigos-reglas.js; aquí solo se ordena.
// Sin cuenta no se llama al servidor. Sin globales ni DOM: todo entra por puertos:
// cuenta (como CUENTA, o null), core (AMIGOS.crea para 'pop'), enLinea() y reglas (PP_AMIGOS_REGLAS).
// Los fallos son resultados con nombre { ok:false, motivo }: cerrado, sin_sesion, sin_red, servidor, sin_amigos, frase y los del servidor.
// Recuerda en memoria el último latido bueno (ultimo()) y se olvida de todo al cambiar de usuario.
'use strict';
const PP_AMIGOS = {};
PP_AMIGOS.crea = ({ cuenta, core, enLinea = () => true, reglas, fichaReglas = null }) => {
  const MAX_CODIGOS = 100, MAX_NIVEL = 100000;
  const ok = v => Object.freeze({ ok: true, ...v });
  const no = motivo => Object.freeze({ ok: false, motivo });
  const definitivo = e => { const n = e && e.estado; return n >= 400 && n < 500 && n !== 401 && n !== 408 && n !== 429; };
  const entero = n => (Number.isFinite(n) ? Math.min(MAX_NIVEL, Math.max(0, Math.trunc(n))) : 0);
  const sesion = () => {
    if (!cuenta || !cuenta.activa || !cuenta.usuario) return no('sin_sesion');
    return enLinea() ? null : no('sin_red');
  };
  let usuario = null, ultimo = null, posicion = { nivel: 0, mundo: 0 };
  // al cambiar de usuario no queda nada del anterior
  const alDia = () => {
    const u = cuenta ? cuenta.usuario || null : null;
    if (u !== usuario) { usuario = u; ultimo = null; posicion = { nivel: 0, mundo: 0 }; }
  };
  async function llama(nombre, cuerpo) {
    alDia();
    const cerrada = sesion();
    if (cerrada) return cerrada;
    try {
      const r = await cuenta.rpc(nombre, cuerpo);
      return r && typeof r === 'object' && typeof r.ok === 'boolean' ? r : no('servidor');
    } catch (e) { return no(definitivo(e) ? 'servidor' : 'sin_red'); }
  }
  async function latido(nivel, mundo) {
    posicion = { nivel: entero(nivel), mundo: entero(mundo) };
    const r = await llama('pop_amigos', { p_nivel: posicion.nivel, p_mundo: posicion.mundo });
    if (!r.ok) return r;
    const n = reglas.normaliza(r);
    ultimo = ok({ ...n, amigos: reglas.ordena(n.amigos) });
    return ultimo;
  }
  const ultimoLatido = () => { alDia(); return ultimo; };
  // la ficha de un amigo (tarea 522): mis cifras suben con el latido; la suya se pide al abrir su perfil. fichaReglas es un puerto opcional de crea: sin él, no hay ficha (servidor)
  const guardaFicha = cifras => llama('pop_amigo_ficha_guarda', { p_estrellas: cifras.estrellas, p_dias: cifras.dias, p_companeros: cifras.companeros });
  async function ficha(codigo) {
    if (!fichaReglas) return no('servidor');
    const c = AMIGOS.limpiaCodigo(codigo);
    if (!c.ok) return no('codigo');
    const r = await llama('pop_amigo_ficha_ver', { p_codigo: c.codigo });
    if (!r.ok) return r;
    const n = fichaReglas.normaliza(r);
    return n.ok ? n : no('servidor');
  }
  // la casita (tarea 994): la mía sube cuando cambia; la de un amigo se pide al visitarla
  const guardaCasa = casa => llama('pop_casita_guarda', { p_casa: casa });
  async function casa(codigo) {
    const c = AMIGOS.limpiaCodigo(codigo);
    return c.ok ? llama('pop_casita_ver', { p_codigo: c.codigo }) : no('codigo');
  }
  // los códigos válidos y sin repetir, hasta el tope
  const limpios = codigos => [...new Set((Array.isArray(codigos) ? codigos : [])
    .map(c => AMIGOS.limpiaCodigo(c)).filter(c => c.ok).map(c => c.codigo))].slice(0, MAX_CODIGOS);
  async function corazon(codigos) {
    const lista = limpios(codigos);
    if (!lista.length) return no('sin_amigos');
    const r = await llama('pop_amigo_corazon', { p_codigos: lista });
    if (!r.ok) return r;
    ultimo = null;   // quién está «enviado» ha cambiado: el siguiente latido lo refresca
    return ok({ enviados: r.enviados, ya: r.ya, llenos: r.llenos, no_amigo: r.no_amigo, resumen: reglas.resumenEnvio(r) });
  }
  async function corazonATodos() {
    let l = ultimoLatido();
    if (!l) l = await latido(posicion.nivel, posicion.mundo);
    return l.ok ? corazon(reglas.aTodos(l.amigos)) : l;
  }
  async function gracias(codigo, frase) {
    if (!reglas.fraseValida(frase)) return no('frase');
    const c = AMIGOS.limpiaCodigo(codigo);
    if (!c.ok) return no('codigo');
    const r = await llama('pop_amigo_gracias', { p_codigo: c.codigo, p_frase: frase });
    return r.ok ? ok({ corazon: r.corazon }) : r;
  }
  async function miEnlace(base) {
    alDia();
    const r = await core.miCodigo();
    if (!r.ok) return r;
    try { return ok({ codigo: r.codigo, url: AMIGOS.enlace(base, r.codigo) }); }
    catch (e) { return no('servidor'); }
  }
  // tras añadir o quitar, la lista recordada ya no vale
  const cambia = async pedido => { const r = await pedido; if (r.ok) ultimo = null; return r; };
  const retos = latidoNormalizado => (latidoNormalizado && Array.isArray(latidoNormalizado.avisos) ? latidoNormalizado.avisos : [])
    .map(a => reglas.reto(a)).filter(r => r.ok);
  return Object.freeze({
    latido, ultimo: ultimoLatido, guardaFicha, ficha, guardaCasa, casa, corazon, corazonATodos, gracias, miEnlace, retos,
    quien: c => core.quien(c), conocido: sala => core.conocido(sala),
    anadir: c => cambia(core.anadir(c)), quitar: c => cambia(core.quitar(c)),
    retar: (codigo, sala) => core.avisar(codigo, 'reto', { sala }),
  });
};
if (typeof module !== 'undefined') module.exports = PP_AMIGOS;

;
// Fans of Pop · lo que baja «Ahorro de batería» (AHORRO de core, ADR 218; tarea #363): la densidad del lienzo (ppAjusta, js/principal.js),
// el fondo sin figuras ni burbujitas flotando (ppPintaFondo, js/comun/dibujo/fondo.js) y la mitad de las partículas pintadas (ppPintaEfectos).
// Todo en caliente: al cambiarlo, el lienzo se rehace con la densidad nueva y lo demás se mira en cada fotograma.
'use strict';
const PP_AHORRO = (() => {
  const activo = () => typeof AHORRO !== 'undefined' && AHORRO.activo();
  return Object.freeze({
    densidad: dpr => (typeof AHORRO !== 'undefined' ? AHORRO.densidad(dpr) : dpr),
    flotantes: () => !activo(),               // ¿se pintan las figuras y burbujitas que suben por el fondo?
    pasoParticulas: () => (activo() ? 2 : 1), // se pinta una de cada `paso` partículas
  });
})();

;
// Fans of Pop · el MEDIDOR POR PARTES del panel DEV: para buscar qué parte del dibujo de un nivel, un duelo o una memoria hace caer los fps en un aparato.
// Encendido, apunta cuántos ms de JS se lleva cada parte de ppPintaSala (js/comun/dibujo/pintar.js), ppPintaDuelo (js/modos/duelo/duelo.js) y ppPintaMemoria (js/modos/memoria/memoria.js) y deja quitar cualquiera de ellas para ver en
// el contador de fps cuánto cuesta de verdad en la gráfica (lo que se pinta en la GPU no sale en los ms de JS).
// Apagado no hace nada: pinta(parte) siempre dice que sí y marca() vuelve enseguida. Solo lo usa el panel DEV (js/dev/dev.js).
'use strict';
// las cuentas, sin reloj propio (se le pasa): ms por fotograma de cada parte y qué partes no se pintan
function ppMedidorCrea(reloj) {
  const PARTES = Object.freeze(['fondo', 'bandeja', 'burbujas', 'arcoiris', 'marcador', 'efectos', 'cortinilla']);
  let activo = false, desde = 0, fotogramas = 0, suma = {};
  const quitadas = new Set();
  const poner = on => { activo = !!on; fotogramas = 0; suma = {}; };
  // al empezar cada fotograma de la sala
  function empieza() { if (!activo) return; fotogramas++; desde = reloj(); }
  // al acabar una parte: lo que ha tardado desde la marca anterior
  function marca(parte) {
    if (!activo) return;
    const ahora = reloj(); suma[parte] = (suma[parte] || 0) + (ahora - desde); desde = ahora;
  }
  const pinta = parte => !quitadas.has(parte);
  function quita(parte, si) { if (!PARTES.includes(parte)) return false; if (si) quitadas.add(parte); else quitadas.delete(parte); return true; }
  // los ms por fotograma de cada parte desde la última lectura (y vuelve a contar)
  function lee() {
    const n = Math.max(1, fotogramas), r = PARTES.map(p => ({ parte: p, ms: (suma[p] || 0) / n, quitada: quitadas.has(p) }));
    fotogramas = 0; suma = {}; return r;
  }
  return { PARTES, poner, empieza, marca, pinta, quita, lee, get activo() { return activo; }, get quitadas() { return [...quitadas]; } };
}
const PP_MEDIDOR = ppMedidorCrea(() => performance.now());

;
// Fans of Pop · SPRITES: carga los dibujos lisos de Yoshi (img-liso/*.png, preparados con herramientas/comfyui/pop/preparar_liso.py)
// y lo dibuja a escala entera y sin suavizar. Si un dibujo aún no está, el juego pinta su versión de repuesto (ver pintar.js):
// los slimes se pintan como gelatinas de su color con ojos, así el prototipo se puede probar sin esperar a Yoshi.
'use strict';
const PP_IMG = {};
// ESTILO: todo liso (Daniel, 02-11-2026: el pixel art, sacado del liso reducido, «parecía un filtro borroso»). Ya no hay opción
// PIXEL ART ni carpeta img/: los dibujos salen de img-liso/ en grande y se pintan suaves. PP_LISO se queda siempre a true.
const PP_LISO = true;
const PP_FLOTANTES = ['unicornio', 'arcoiris', 'capibara', 'gatito', 'conejito', 'osito', 'pato', 'piruleta', 'caramelo', 'cupcake', 'donut', 'nube', 'corazon', 'helado'].map(k => 'f-' + k);
// las de cada mundo (Daniel, 02-11-2026: «cada mundo tiene que tener las suyas»), por su fondo; mientras Yoshi no las pinta
// salen solo las que ya hay, y si no hay ninguna, la mezcla de siempre (la portada, el mapa y los duelos también la usan)
const PP_FLOTA_MUNDO = {
  'fondo-jardin': ['mariposa', 'mariquita', 'girasol', 'conejito', 'pato'],
  'fondo-pasteleria': ['cupcake', 'donut', 'macaron', 'cruasan', 'piruleta'],
  'fondo-heladeria': ['helado', 'polo', 'batido', 'pinguino', 'cucurucho'],
  'fondo-playa': ['cangrejo', 'estrellamar', 'sandia', 'flotador', 'pelota'],
  'fondo-feria': ['algodon', 'globo', 'palomitas', 'caballito', 'osito'],
  'fondo-nubes': ['nube', 'arcoiris', 'unicornio', 'pegaso', 'estrellita'],
  'fondo-bosque': ['seta', 'luciernaga', 'zorrito', 'hoja', 'bellota'],
  'fondo-mar': ['pezglobo', 'caballitomar', 'tortuga', 'pulpito', 'conchita'],
  'fondo-sakura': ['farolillo', 'dango', 'gatito', 'abanico', 'sakura'],
  // el del Mundo de Nieve: sus cositas flocadas (preparar_evento_mundo.py); solo en la alfa y en desarrollo, como el evento (fuera no se piden)
  'fondo-nieve': ['ev-baston', 'ev-galleta', 'ev-campana', 'ev-regalito'],
  'fondo-espacio': ['planeta', 'fugaz', 'cohetito', 'marcianito', 'luna'],
};
for (const k in PP_FLOTA_MUNDO) PP_FLOTA_MUNDO[k] = PP_FLOTA_MUNDO[k].map(n => 'f-' + n);
const PP_FLOTA_NUEVOS = [...new Set(Object.values(PP_FLOTA_MUNDO).flat())].filter(k => !PP_FLOTANTES.includes(k));
// los Animales del álbum que ya tienen dibujo de Yoshi (tarea #142, Pepins 22-11-2026; herramientas/comfyui/pop/pedidos_animales.py).
// La suricata, el pez globo, la mariposa y el caballito de mar (sin boca, 25-11-2026), con la versión repetida que se eligió: los 20.
// Salen con los compañeros
const PP_ANIMALES_CON_DIBUJO = Object.freeze(['ardilla', 'castor', 'capibara', 'pinguino', 'pato', 'cangrejo', 'osito', 'mariquita', 'zorro', 'suricata', 'mapache', 'pulpito', 'mariposa', 'luciernaga', 'erizo', 'huron', 'pezglobo', 'caballito', 'panda', 'mechavaca', ...(typeof PP_COMP === 'undefined' ? [] : [...PP_COMP.R2, ...PP_COMP.R3, ...PP_COMP.R4, ...PP_COMP.R5, ...PP_COMP.R6, ...PP_COMP.MIS])]);   // y los de las regiones 2 a 5 y los místicos (tarea 835), solo donde existen (PP_COMP.R3, R4 y R5 van vacías fuera de pruebas)
// el arte del perfil de jugador: adornos de los marcos, pegatinas y entradas (tarea #41, js/comun/coleccion/perfil-catalogo.js); va en la primera tanda (js/comun/partida/carga-dibujos.js)
// las imágenes de las ofertas de apoyo que se encargaron a Yoshi (of-*, tarea 415) y las que ya ha entregado y están en img-liso/: mientras una no esté entregada no se pide
// (la carga de dibujos fallaría por un archivo que no existe) y el juego pinta su repuesto por código (js/comun/dibujo/apoyo-dibujos.js). Al entregarlas, se apuntan en HECHAS
const PP_IMG_APOYO = Object.freeze(['of-fundador', 'of-sin-anuncios', 'of-cafe', 'of-churros']), PP_IMG_APOYO_HECHAS = Object.freeze(['of-fundador', 'of-sin-anuncios', 'of-cafe', 'of-churros']);
const PP_IMG_PERFIL = Object.freeze(['marco', 'pegatina', 'entrada'].flatMap(t => PP_PERFIL_CAT[t].map(d => d.img).filter(Boolean)).filter(k => !PP_IMG_APOYO.includes(k) || PP_IMG_APOYO_HECHAS.includes(k)));
// las postales del pasaporte de las regiones que aún están solo en pruebas (la del Espacio Profundo, tarea 753): fuera de ellas no se descargan
const PP_POSTALES_PRUEBAS = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? ['postal-espacio-profundo', 'postal-estaciones'] : [];
// el arte del Mundo de Nieve (tarea 857, Yoshi; herramientas/comfyui/pop/preparar_evento_nieve.py): solo en pruebas, como el evento. fondo-nieve es el de sus 12 niveles
// (js/comun/dibujo/fondo.js, ppFondoDeNivel); sl-muneco, el compañero; el copo y el gorro salen en js/comun/evento/evento-dibujos.js (sin ellos, su dibujo por código).
// pg-duende y pf-acebo van con el perfil (PP_IMG_PERFIL) y ev-fondo es el cielo de la ventana y los ev-regalo-*, ev-cofre, ev-plato, ev-guirnalda y ev-fondo-flocado su arte flocado (preparar_evento_flocado.py; css/evento.css, con su degradado de repuesto)
const PP_IMG_EVENTO = ['fondo-nieve', 'ev-ceo-navidad', 'sl-muneco', 'ev-copo', 'ev-gorro', 'ev-fondo', 'ev-fondo-flocado', 'ev-regalo-rojo', 'ev-regalo-verde', 'ev-regalo-azul', 'ev-regalo-oro', 'ev-regalo-abierto', 'ev-cofre', 'ev-plato', 'ev-guirnalda', 'ev-guirnalda2', 'ev-guirnalda3', 'tablero-nieve', 'ev-nodo-rojo', 'ev-nodo-verde', 'ev-nodo-oro', 'ev-nodo-rosa', 'ev-nodo-jefe', 'ev-jefe-pinguino', 'ev-barra-marco', 'ev-barra-relleno', 'ev-borde',
  ...['rojo', 'verde', 'blanco'].flatMap(c => ['arriba', 'abajo', 'doble'].map(e => `bm-navidad-${c}-${e}`))];
const PP_TABLEROS_MARCO = ['tablero-jardin', 'tablero-pasteleria', 'tablero-heladeria', 'tablero-playa', 'tablero-feria', 'tablero-nubes', 'tablero-bosque', 'tablero-mar', 'tablero-sakura', 'tablero-espacio', 'tablero-prado', 'tablero-molinos', 'tablero-lago', 'tablero-huerto', 'tablero-girasoles', 'tablero-colmena', 'tablero-puente', 'tablero-mirador', 'tablero-lavanda', 'tablero-cascada', 'tablero-cueva', 'tablero-selva', 'tablero-desierto', 'tablero-volcan', 'tablero-aurora', 'tablero-tesoro', 'tablero-juguetes', 'tablero-biblioteca', 'tablero-arcade', 'tablero-castillo', 'tablero-nebulosa', 'tablero-anillos', 'tablero-meteoritos', 'tablero-estacion', 'tablero-cometa', 'tablero-asteroides', 'tablero-agujero', 'tablero-galaxia', 'tablero-jardin-estrellas', 'tablero-portal', 'tablero-nevada', 'tablero-chocolate', 'tablero-relojes', 'tablero-carrusel', 'tablero-te', 'tablero-granja', 'tablero-otono', 'tablero-luna', 'tablero-cometas', 'tablero-arbol'];   // el material del marco de cada mundo (= `marco.img` de js/comun/mundos/estilo-mundo.js; lo vigila tests/pop/comun/dibujo/bandeja-marco.test.mjs)
const PP_TABLEROS_PRUEBAS = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? PP_TABLEROS_MARCO : [];   // el material del marco de los tableros (tarea 854): solo en la alfa y en localhost
const PP_GIGANTES_PRUEBAS = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? ['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['bg-' + k + '-arriba', 'bg-' + k + '-abajo']) : [];   // la burbuja gigante de la región 5 (tarea 948): mientras esté cerrada, solo en la alfa y en localhost
const PP_MEC_PRUEBAS = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? ['mec-bola', 'mec-tetera', 'casilla-horda', 'casilla-cielo', 'casilla-serpiente', 'casilla-laberinto', 'casilla-jefazo'] : [];   // la bola de nieve y la tetera de la región 5 (tarea 1012) y los marcadores de los mundos 56 a 59 y el dorso de las cartas del 60 (tarea 744)
const PP_LISTA_IMG = [...PP_MEC_PRUEBAS, ...PP_GIGANTES_PRUEBAS, ...PP_TABLEROS_PRUEBAS, ...PP_FLOTANTES, ...PP_FLOTA_NUEVOS, ...Object.keys(PP_SLIMES).map(k => 'sl-' + k), ...PP_ANIMALES_CON_DIBUJO.map(k => 'sl-' + k), 'fondo-jardin', 'fondo-pasteleria', 'fondo-heladeria', 'fondo-playa', 'fondo-feria', 'fondo-nubes', 'fondo-bosque', 'fondo-mar', 'fondo-sakura', 'fondo-espacio', 'postal-dulce-hogar', ...PP_POSTALES_PRUEBAS, ...PP_IMG_EVENTO, 'i-cohete', 'i-burbujas', 'i-petalo', 'i-planeta', 'i-aspa', 'i-aspa-grande', 'i-aspa-larga', 'i-aspa-hielo', 'i-camaleon', 'i-agujero-rosa', 'i-agujero-menta', 'fondo-jefe', 'jefe-maletin', 'jefe-factura', 'tablero', 'i-copo', 'i-concha', 'i-cereza', 'i-martillo', 'i-bomba', 'i-superbomba', 'i-feria', 'fe-fondo', 'fe-globo-rosa', 'fe-globo-menta', 'fe-globo-amarillo', 'fe-globo-celeste', 'fe-globo-naranja', 'fe-ticket', 'to-torre', 'i-toques3', 'i-deshacer', 'i-pista', 'i-red', 'i-hucha', 'i-infinito', 'i-pase', 'i-racha', 'i-regalo', 'i-vida', 'i-mano', 'i-estrella', 'i-moneda', 'i-cofre', 'i-perla', 'i-perlas', 'logo-pop', 'ab-corazon',
  ...['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['b-' + k + '-arriba', 'b-' + k + '-abajo', 'b-' + k + '-doble']),
  // las burbujas de macaron de la Pastelería (tarea #110; herramientas/comfyui/pop/macaron.py)
  ...['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['bm-macaron-' + k + '-arriba', 'bm-macaron-' + k + '-abajo']),
  // las bolas de helado de la Heladería (tarea #110 fase 2; herramientas/comfyui/pop/macaron.py)
  ...['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['bm-helado-' + k + '-arriba', 'bm-helado-' + k + '-abajo']),
  // el botón de silicona del Jardín, la muestra de las caritas variadas (tarea #110; herramientas/comfyui/pop/boton.py)
  ...['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['bm-boton-' + k + '-arriba', 'bm-boton-' + k + '-abajo']),
  // el arte del perfil de jugador y las imágenes de las ofertas de apoyo que ya existen
  ...PP_IMG_PERFIL, ...PP_IMG_APOYO_HECHAS];
// devuelve una promesa que se cumple cuando han llegado todos los de `lista` (por defecto, todos), con la lista de los que no llegaron ni al
// segundo intento (vacía si todo fue bien). Quien la espera es js/comun/partida/carga-dibujos.js: la splash de core no se va hasta que llega la primera
// tanda (NUCLEO.listo en principal.js), sin tope de tiempo, así no se ven los dibujos de repuesto del primer boceto (Daniel, 31-10-2026;
// tarea #130). `nueva` crea cada imagen (los tests pasan una de mentira).
function ppCargaImagenes(nueva = () => new Image(), lista = PP_LISTA_IMG) {
  const una = k => ppCargaUna(k, ppDibujoRuta(k), nueva);
  return Promise.all(lista.map(una)).then(llegados => lista.filter((k, i) => !llegados[i]));
}
// un dibujo: si falla se pide una vez más al cabo de 1 s (en el móvil a veces se corta la red un momento) y se cumple con true si llegó, false si no
// La dirección de un dibujo o sonido del juego: con su huella si lo publicado la trae (NUCLEO.ruta, ADR 276: al actualizar solo se baja
// lo que cambió) y, si no (el repo, los tests), con el ?v= de la versión como siempre.
function ppRuta(src) {
  if (typeof NUCLEO !== 'undefined' && NUCLEO.ruta) return NUCLEO.ruta(src);
  return src + '?v=' + (typeof VERSION !== 'undefined' ? VERSION : '0');
}
// La dirección de UN dibujo de Pop (con su huella, como ppRuta): la única forma de pedirlo, para que cada dibujo tenga una sola URL y el
// navegador no lo baje dos veces. Los dibujos están siempre en img-liso/ (PP_LISO es true; img/ solo guarda los iconos de la app). `ext` para los .webp/.svg.
// Fondos PRESTADOS: un mundo cuyo fondo aún no está dibujado usa el de otro. Al llegar el suyo (con su ancho en img-ancho/), se borra aquí su línea.
const PP_FONDOS_PRESTADOS = Object.freeze({});
const ppDibujoRuta = (k, ext = '.png') => ppRuta('img-liso/' + (PP_FONDOS_PRESTADOS[k] || k) + ext);
function ppCargaUna(k, src, nueva, intento = 1) {
  return new Promise(ok => {
    const im = nueva();
    im.onload = () => { PP_IMG[k] = /^b-.*-abajo$/.test(k) && !PP_LISO ? ppHundida(im) : im; ok(true); };   // las lisas ya vienen hundidas (preparar_liso.py)
    im.onerror = () => (intento < 2 ? setTimeout(() => ok(ppCargaUna(k, src + '&otra=' + intento, nueva, intento + 1)), 1000) : ok(false));
    im.src = src;
  });
}
// la burbuja reventada tiene que verse HUNDIDA de un vistazo (si no, un niño no distingue cuáles faltan): se oscurece entera
// y lleva una sombra por dentro arriba a la izquierda y luz abajo a la derecha, como un hueco en la silicona
function ppHundida(im) {
  const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
  const c = cv.getContext('2d'), w = im.width, h = im.height; c.imageSmoothingEnabled = false;
  c.drawImage(im, 0, 0);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = 'rgba(90, 30, 90, 0.28)'; c.fillRect(0, 0, w, h);
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(60, 10, 60, 0.55)'); g.addColorStop(0.55, 'rgba(60, 10, 60, 0)'); g.addColorStop(1, 'rgba(255, 255, 255, 0.35)');
  c.fillStyle = g; c.beginPath(); c.arc(w / 2, h / 2, w * 0.36, 0, Math.PI * 2); c.fill();
  return cv;
}
const ppTieneImg = k => !!PP_IMG[k];
// dibuja un sprite con su esquina (x, y) a escala entera s. Devuelve [ancho, alto] dibujados, o null si no está.
function ppDibuja(c, k, x, y, s = 4) {
  const im = PP_IMG[k]; if (!im) return null;
  const w = im.width * s, h = im.height * s;
  const liso = PP_LISO && !(typeof PP_YOSHI !== 'undefined' && PP_YOSHI.esPixel(k));   // los de un mundo píxel, sin suavizado (yoshi-nuevo.js)
  c.imageSmoothingEnabled = liso; if (liso) c.imageSmoothingQuality = 'high';
  c.drawImage(im, Math.round(x), Math.round(y), w, h);
  return [w, h];
}
// centrado en (cx, cy), ajustado a que quepa en `lado` píxeles (escala entera si es posible)
function ppDibujaEn(c, k, cx, cy, lado, exacto = false) {
  const im = PP_IMG[k]; if (!im) return null;
  let s = lado / Math.max(im.width, im.height); if (s >= 2 && !exacto && !PP_LISO) s = Math.floor(s);   // entero si cabe x2 o más; si no, el tamaño que toque
  return ppDibuja(c, k, cx - im.width * s / 2, cy - im.height * s / 2, s);
}
// un sprite en un lienzo pequeño (para las ventanas en HTML)
function ppMiniatura(k, lado = 72) {
  const cv = document.createElement('canvas');
  cv.width = lado; cv.height = lado; cv.style.width = lado + 'px'; cv.style.height = lado + 'px'; cv.style.imageRendering = PP_LISO ? 'auto' : 'pixelated';
  const c = cv.getContext('2d');
  if (!ppDibujaEn(c, k, lado / 2, lado / 2, lado) && k.startsWith('sl-')) ppSlimeRepuesto(c, k.slice(3), lado / 2, lado / 2, lado * 0.42, 0, 1);
  return cv;
}

;
// Fans of Pop · los dibujos que pide el CSS: la lista de los que css/*.css usa con `var(--pp-img-<clave>, url(../img-liso/<clave>.png))` y su
// puesta en :root con la MISMA dirección (con su huella, ppDibujoRuta) que usa el JS, para que cada dibujo tenga una sola URL y no se baje dos
// veces. El url() de respaldo del CSS solo sirve si esto no llegó a correr. Lo vigila tests/pop/comun/dibujo/dibujo-ruta.test.mjs.
'use strict';
// clave del dibujo → su extensión (todos viven en img-liso/)
const PP_DIBUJOS_CSS = Object.freeze({
  'ag-tapa': '.png', 'bi-duelo': '.png', 'ca-fondo': '.png', 'candado': '.svg', 'ev-barra-marco': '.png',
  'ev-barra-relleno': '.png', 'ev-borde': '.png', 'ev-fondo': '.png', 'ev-fondo-flocado': '.png', 'ev-nodo-jefe': '.png',
  'ev-nodo-oro': '.png', 'ev-nodo-rojo': '.png', 'ev-nodo-rosa': '.png', 'ev-nodo-verde': '.png', 'ev-plato': '.png',
  'f-nube': '.png', 'fe-fondo': '.png', 'i-estrella': '.png', 'i-mano': '.png', 'i-pase': '.png', 'i-vida': '.png',
});
// pone `--pp-img-<clave>` en `raiz` con la ruta completa (en una variable CSS un url() relativo se lee desde css/, no desde la página)
function ppDibujosCssPon(raiz = document.documentElement, base = document.baseURI) {
  for (const k of Object.keys(PP_DIBUJOS_CSS)) raiz.style.setProperty('--pp-img-' + k, `url("${new URL(ppDibujoRuta(k, PP_DIBUJOS_CSS[k]), base).href}")`);
}

;
// Fans of Pop · SONIDOS: kawaii, que es un juego para niños. TODOS los efectos se hacen aquí por código (Daniel, 30-10-2026:
// los de Yoshi salían largos, graves o metálicos): solo ondas suaves (seno y triángulo), campanitas, gotitas y silbatos, en notas
// de la escala pentatónica para que siempre combinen. Nada de ondas cuadradas ni de sierra ni ruido fuerte. Cada pop suena
// un pelín distinto (como el juguete) y además vibra el móvil (ppVibra).
// La música es la de la serie (core/js/serie/canciones.js): la tranquila del menú en la portada, el mapa y los niveles,
// la de jefe con el CEO y la sintonía de ganar.
'use strict';
function ppCargaSonidos() { /* ya no hay archivos: todo se hace por código */ }
// el navegador no deja vibrar hasta el primer toque en la página (y lo avisa en la consola): hasta entonces no se intenta (tarea #185)
const ppPuedeVibrar = nav => !!(nav && nav.vibrate) && (!nav.userActivation || nav.userActivation.hasBeenActive);
function ppVibra(ms) { if (SAVE.sinVibrar || !ppPuedeVibrar(navigator)) return; try { navigator.vibrate(ms); } catch (e) { /* sin vibración */ } }
// EL PLOP (hecho a mano, no con Yoshi: la IA no sabe hacer sonidos tan cortos). Una gotita kawaii: un tono que SUBE muy rápido
// y se apaga en menos de una décima (como una burbuja de agua), un clic suave delante (la «p») y un brillito agudo encima.
function ppPlop(nota = 1, cuando = 0) {
  if (!AC || sonidoApagado()) return;
  const t = AC.currentTime + 0.005 + cuando, f = 520 * nota, out = AC.createGain(); out.gain.value = 0.9; out.connect(master);
  const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(f * 0.55, t); o.frequency.exponentialRampToValueAtTime(f * 1.7, t + 0.05);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.42, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.12);
  const b = AC.createOscillator(), gb = AC.createGain(); b.type = 'triangle'; b.frequency.setValueAtTime(f * 3.4, t + 0.02);
  gb.gain.setValueAtTime(0.0001, t + 0.02); gb.gain.linearRampToValueAtTime(0.06, t + 0.025); gb.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  b.connect(gb); gb.connect(out); b.start(t + 0.02); b.stop(t + 0.09);
  if (noiseBuf) { const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), gn = AC.createGain(); s.buffer = noiseBuf; fl.type = 'bandpass'; fl.frequency.value = 3500; fl.Q.value = 1.2;
    gn.gain.setValueAtTime(0.12, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.012); s.connect(fl); fl.connect(gn); gn.connect(out); s.start(t); s.stop(t + 0.02); }
}
// la burbuja que vuelve a subir: un «boing» blandito de gelatina, más flojo que el plop para que mande el plop
function ppBoing(nota = 1) {
  if (!AC || sonidoApagado()) return;
  const t = AC.currentTime + 0.05, f = 260 * nota, o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.9, t + 0.06); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.12);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.16);
}
// las notas de la escala pentatónica: suenan siempre bonitas, pulses lo que pulses
const PP_PENTA = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2];
// --- las piezas de los sonidos kawaii ---
function ppSalida(vol) { const g = AC.createGain(); g.gain.value = vol; g.connect(master); return g; }
// una campanita: seno con un armónico suave encima que se apaga antes (suena a caja de música)
function ppCampana(f, cuando = 0, vol = 0.12, dur = 0.35) {
  if (!AC || sonidoApagado()) return;
  const t = AC.currentTime + 0.01 + cuando, out = ppSalida(1);
  [[1, vol], [2, vol * 0.35], [3, vol * 0.08]].forEach(([m, v], k) => {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f * m;
    const d = dur / (1 + k * 0.8);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02);
  });
}
// un silbato de juguete que se desliza de f0 a f1 (con un poquito de vibrato si `vib`)
function ppSilbato(f0, f1, dur, cuando = 0, vol = 0.12, vib = 0) {
  if (!AC || sonidoApagado()) return;
  const t = AC.currentTime + 0.01 + cuando, o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  if (vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 7; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.04);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.08);
}
// notas (Hz) de la pentatónica de Do, de grave a agudo
const PP_NOTAS = [523, 587, 659, 784, 880, 1046, 1175, 1318, 1568, 1760, 2093, 2349, 2637];
const ppArpegio = (desde, cuantas, paso, vol = 0.1, salto = 1) => { for (let k = 0; k < cuantas; k++) ppCampana(PP_NOTAS[Math.min(PP_NOTAS.length - 1, desde + k * salto)], k * paso, vol); };
Object.assign(SFX, {
  ppPop: (n = 0) => ppPlop(PP_PENTA[(n * 7) % PP_PENTA.length]),
  // una burbuja del tablero (o el pop que se elige): con un pop puesto, el suyo (js/comun/pops/pops-reventar.js); los demás ruidos de la
  // interfaz (monedas que llegan, botones) se quedan con el plop de siempre
  ppPopTablero: (n = 0) => PP_POPS_REVENTAR.suena(PP_PENTA[(n * 7) % PP_PENTA.length]) || ppPlop(PP_PENTA[(n * 7) % PP_PENTA.length]),
  ppUnpop: (n = 0) => ppBoing(PP_PENTA[(n * 3) % PP_PENTA.length]),
  // un amigo rescatado: un pío-pío alegre y un brillito
  ppRescate: () => { ppSilbato(1046, 1568, 0.07, 0, 0.1); ppSilbato(1175, 1760, 0.07, 0.1, 0.1); ppArpegio(8, 3, 0.05, 0.07, 1); },
  // nivel superado: caja de música subiendo
  ppSala: () => ppArpegio(5, 4, 0.09, 0.11),
  // pantalla de victoria: una campanita por estrella, cada una más aguda, al compás de cómo caen (css/victoria.css)
  ppEstrellas: (n = 3) => { for (let k = 0; k < n; k++) ppCampana(PP_NOTAS[7 + k * 2], 0.45 + k * 0.28, 0.13, 0.45); },
  // pierdes un corazón: un «oh-oh» blandito de dos notas que bajan, con un vibrato tierno
  ppEscapa: () => { ppSilbato(1175, 784, 0.2, 0, 0.1, 6); },   // la burbuja arcoíris que se escapa (tarea #329)
  ppDano: () => { ppSilbato(880, 784, 0.12, 0, 0.12, 8); ppSilbato(698, 587, 0.2, 0.15, 0.12, 10); },
  // ganar al CEO: melodía de caja de música
  ppVictoria: () => [5, 7, 8, 10, 8, 10, 12].forEach((n, k) => ppCampana(PP_NOTAS[n], k * 0.11, 0.12, 0.5)),
  // sin corazones: un silbato triste que baja despacito y dos pip pequeños («no pasa nada»)
  ppDerrota: () => { ppSilbato(1046, 523, 0.7, 0, 0.11, 12); ppCampana(659, 0.85, 0.08, 0.2); ppCampana(784, 1.0, 0.08, 0.25); },
  // un amigo salta al tablero: silbato que sube como un muelle y un ding
  ppSalto: () => { ppSilbato(440, 1318, 0.18, 0, 0.12); ppCampana(2093, 0.17, 0.08, 0.3); },
  // premio gordo: tres campanitas brillantes
  ppPremio: () => ppArpegio(8, 3, 0.06, 0.1, 2),
  // el combo (ppCombo) suena según el dibujo del letrero: js/comun/combos/combo-sonido.js (tarea 428)
  ppPista: () => { ppCampana(1568, 0, 0.07, 0.25); ppCampana(2093, 0.08, 0.07, 0.3); },
  ppCura: () => ppArpegio(3, 3, 0.06, 0.08),
  ppNodo: () => ppSilbato(784, 1318, 0.08, 0, 0.1),
  // los botones: una gotita
  select: () => ppPlop(1.5),
});
Object.assign(THROTTLE, { ppPop: 25, ppPopTablero: 25, ppUnpop: 25, ppCombo: 60 });

// LOS ATAQUES DE LOS COMPAÑEROS (tarea #160, ADR 197): un sonido por FORMA de ataque (su id es el `sonido` de PP_ATAQUES.formas,
// js/comun/ataques/ataques-datos.js). Intensidad «Fiesta»: cortos (0,15 a 0,45 s), agudos y con brillo o rebote, hechos con las mismas piezas
// kawaii de arriba (campanitas, silbatos y gotitas). Varios compañeros pueden atacar a la vez: cada uno se frena 60 ms.
const PP_SON_ATAQUE = Object.freeze({
  // salto: un muelle que sube, el pop al caer y un ding
  'ataque-salto': () => { ppSilbato(523, 1568, 0.12, 0, 0.11); ppPlop(2, 0.13); ppCampana(2637, 0.2, 0.06, 0.22); },
  // especial: va derecho (silbato rápido) y da un zarpazo de dos rasguños agudos con un brillito
  'ataque-especial': () => { ppSilbato(1318, 2093, 0.07, 0, 0.15); ppSilbato(2349, 1568, 0.04, 0.09, 0.14); ppSilbato(2637, 1760, 0.04, 0.15, 0.14); ppCampana(2637, 0.21, 0.1, 0.2); },
  // lluvia: cuatro gotitas que caen seguidas, cada una en otra nota
  'ataque-lluvia': () => { [2, 1.5, 1.67, 1.25].forEach((n, k) => ppPlop(n, k * 0.065)); ppCampana(2093, 0.28, 0.05, 0.18); },
  // marca: un arco que sube despacito y dos chispitas que brillan al llegar
  'ataque-marca': () => { ppSilbato(784, 1568, 0.14, 0, 0.15); ppCampana(2637, 0.15, 0.12, 0.25); ppCampana(2349, 0.22, 0.1, 0.22); },
  // toque: sube al contador (tres notas rápidas) y hace una onda con vibrato
  'ataque-toque': () => { ppArpegio(3, 3, 0.04, 0.12); ppSilbato(1318, 1568, 0.12, 0.13, 0.13, 40); },
  // premio: un arco y un destello de cuatro campanitas brillantes
  'ataque-premio': () => { ppSilbato(659, 1318, 0.09, 0, 0.13); [7, 9, 10, 12].forEach((n, k) => ppCampana(PP_NOTAS[n], 0.09 + k * 0.05, 0.11, 0.3)); },
  // monedas: la fuente de monedas, un tintineo de cuatro dings que suben y bajan
  'ataque-monedas': () => [8, 10, 12, 10].forEach((n, k) => ppCampana(PP_NOTAS[n], k * 0.06, 0.13, 0.2)),
  // tiempo: un remolino (silbato con vibrato ancho que baja y vuelve a subir) y un ding al terminar
  'ataque-tiempo': () => { ppSilbato(1568, 1046, 0.14, 0, 0.15, 60); ppSilbato(1046, 1760, 0.14, 0.15, 0.15, 60); ppCampana(2093, 0.3, 0.1, 0.15); },
  // pellizco: un «pik» chiquito, una gotita aguda y un tilín
  'ataque-pellizco': () => { ppSilbato(1760, 2637, 0.035, 0, 0.15); ppPlop(2.5, 0.06); ppCampana(3136, 0.1, 0.06, 0.12); },
  // rival: un rayo en zigzag (cuatro silbatos cortos que suben y bajan) que acaba arriba con una campanita
  'ataque-rival': () => { [[1046, 1568], [1568, 1175], [1175, 1760], [1760, 2349]].forEach(([a, b], k) => ppSilbato(a, b, 0.04, k * 0.05, 0.14)); ppCampana(2637, 0.22, 0.1, 0.2); },
});
Object.assign(SFX, PP_SON_ATAQUE);
Object.keys(PP_SON_ATAQUE).forEach(id => { THROTTLE[id] = 60; });

// la música que debe sonar: el bucle la pone en cuanto el audio arranca (el navegador espera al primer toque) y no corta las sintonías
// `prisa`: la velocidad (1 normal; la pelea contra el CEO la sube en su última fase, tarea 525)
const PP_MUS = { quiere: 'menu', prisa: 1 };
function ppMusica(nombre, prisa = 1) { PP_MUS.quiere = nombre && TRACKS[nombre] ? nombre : 'menu'; PP_MUS.prisa = prisa; }
// la de los jefes en un nivel de jefe y en la raid entre todos (el salón del CEO, tarea 448); la del menú en lo demás
function ppMusicaRuta() { ppMusica((PP_P && PP_P.tipo === 'jefe' && PP_PANT.actual === 'sala') || PP_PANT.actual === 'raid' ? 'boss' : 'menu'); }
function ppSintonia(nombre) { if (AC && M.bus && TRACKS[nombre]) musicSet(nombre); }
// corta una sintonía si sigue sonando (la de la cortinilla, al pulsar su botón o al salir del nivel)
function ppSintoniaCorta(nombre) { if (AC && M.bus && M.name === nombre) musicSet(null); }
function ppMusicaBucle(mundo = null, fondo = null) {   // `mundo`: el que está en pantalla, para su canción; `fondo`: el de un nivel de mundo evento
  if (!AC || !M.bus) return;
  M.tmT = PP_MUS.prisa;
  if (M.trk && M.trk.once) return;
  if (ppCortActiva()) return;   // con la cortinilla puesta solo suena su sintonía, una vez; después, silencio hasta el botón (ADR 100)
  const q = ppMusicaDeAqui(PP_MUS.quiere, PP_PANT.actual, mundo, fondo);   // en un mundo, su canción (js/comun/musica/musica-mundo.js)
  if (M.name !== q) musicSet(q);
}
