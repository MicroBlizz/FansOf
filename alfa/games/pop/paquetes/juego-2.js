// Fans Of · paquete games/pop/paquetes/juego-2.js (construir, ADR 276): 86 archivos; la tabla de líneas va en games/pop/paquetes/juego-2.js.lineas.json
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
// Fans Of · LISTA DE AMIGOS común a todos los juegos (tarea #145, ADR 189): código de amigo de 8 letras, enlace ?amigo=CODIGO, lista, sugeridos y avisos.
// No se carga sola: cada juego que la usa la pide en su lista (NUCLEO.juego({ despues: ['../../core/js/sistema/amigos.js', ...] })), como salas.js.
// El servidor son las funciones amigos_* (servidor/178-amigos.sql). Un solo global, AMIGOS, en tres capas:
// · Reglas puras: ALFABETO, TOPE, limpiaCodigo(texto), enlace(base, codigo), codigoDe(search), motivoTexto(motivo), normalizaLista(r).
// · Casos de uso por puertos: AMIGOS.crea({ cuenta, juego, activo?, enLinea }) → { miCodigo, quien, anadir, quitar, conocido(idSala), avisar, lista }.
//   Todos devuelven Promise de { ok:true, … } o { ok:false, motivo } y NUNCA lanzan. cuenta es CUENTA (o null), activo() el flag del juego (opcional: sin él, siempre abierto) y enLinea() la red.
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

  function crea({ cuenta, juego, activo = null, enLinea = () => true }) {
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
  // la respuesta de pop_amigos, limpia y congelada; ante basura, todo vacío (codigo null, hoy y tope por defecto)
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
    latido, ultimo: ultimoLatido, guardaFicha, ficha, corazon, corazonATodos, gracias, miEnlace, retos,
    quien: c => core.quien(c), conocido: sala => core.conocido(sala),
    anadir: c => cambia(core.anadir(c)), quitar: c => cambia(core.quitar(c)),
    retar: (codigo, sala) => core.avisar(codigo, 'reto', { sala }),
  });
};
if (typeof module !== 'undefined') module.exports = PP_AMIGOS;

;
// Fans of Pop · lo que baja «Ahorro de batería» (AHORRO de core, ADR 218; tarea #363): la densidad del lienzo (ppAjusta, js/principal.js),
// el fondo sin figuras ni burbujitas flotando (ppPintaFondo, js/comun/dibujo/pintar.js) y la mitad de las partículas pintadas (ppPintaEfectos).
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
  'fondo-espacio': ['planeta', 'fugaz', 'cohetito', 'marcianito', 'luna'],
};
for (const k in PP_FLOTA_MUNDO) PP_FLOTA_MUNDO[k] = PP_FLOTA_MUNDO[k].map(n => 'f-' + n);
const PP_FLOTA_NUEVOS = [...new Set(Object.values(PP_FLOTA_MUNDO).flat())].filter(k => !PP_FLOTANTES.includes(k));
// los Animales del álbum que ya tienen dibujo de Yoshi (tarea #142, Pepins 22-11-2026; herramientas/comfyui/pop/pedidos_animales.py).
// La suricata, el pez globo, la mariposa y el caballito de mar (sin boca, 25-11-2026), con la versión repetida que se eligió: los 20.
// Salen con los compañeros
const PP_ANIMALES_CON_DIBUJO = Object.freeze(['ardilla', 'castor', 'capibara', 'pinguino', 'pato', 'cangrejo', 'osito', 'mariquita', 'zorro', 'suricata', 'mapache', 'pulpito', 'mariposa', 'luciernaga', 'erizo', 'huron', 'pezglobo', 'caballito', 'panda', 'mechavaca', ...(typeof PP_COMP === 'undefined' ? [] : PP_COMP.R2)]);   // y los 20 de la región 2, solo donde esa región existe (PP_COMP.R2 va vacía en la release)
// el arte del perfil de jugador: adornos de los marcos, pegatinas y entradas (tarea #41, js/comun/coleccion/perfil-catalogo.js); va en la primera tanda (js/comun/partida/carga-dibujos.js)
const PP_IMG_PERFIL = Object.freeze(['marco', 'pegatina', 'entrada'].flatMap(t => PP_PERFIL_CAT[t].map(d => d.img).filter(Boolean)));
const PP_LISTA_IMG = [...PP_FLOTANTES, ...PP_FLOTA_NUEVOS, ...Object.keys(PP_SLIMES).map(k => 'sl-' + k), ...PP_ANIMALES_CON_DIBUJO.map(k => 'sl-' + k), 'fondo-jardin', 'fondo-pasteleria', 'fondo-heladeria', 'fondo-playa', 'fondo-feria', 'fondo-nubes', 'fondo-bosque', 'fondo-mar', 'fondo-sakura', 'fondo-espacio', 'i-cohete', 'i-burbujas', 'i-petalo', 'fondo-jefe', 'jefe-maletin', 'jefe-factura', 'tablero', 'i-copo', 'i-concha', 'i-cereza', 'i-martillo', 'i-bomba', 'i-superbomba', 'i-feria', 'fe-fondo', 'fe-globo-rosa', 'fe-globo-menta', 'fe-globo-amarillo', 'fe-globo-celeste', 'fe-globo-naranja', 'fe-ticket', 'to-torre', 'i-toques3', 'i-deshacer', 'i-pista', 'i-red', 'i-hucha', 'i-infinito', 'i-pase', 'i-racha', 'i-regalo', 'i-vida', 'i-mano', 'i-estrella', 'i-moneda', 'i-cofre', 'i-perla', 'i-perlas', 'logo-pop',
  ...['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['b-' + k + '-arriba', 'b-' + k + '-abajo', 'b-' + k + '-doble']),
  // las burbujas de macaron de la Pastelería (tarea #110; herramientas/comfyui/pop/macaron.py)
  ...['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['bm-macaron-' + k + '-arriba', 'bm-macaron-' + k + '-abajo']),
  // las bolas de helado de la Heladería (tarea #110 fase 2; herramientas/comfyui/pop/macaron.py)
  ...['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['bm-helado-' + k + '-arriba', 'bm-helado-' + k + '-abajo']),
  // el botón de silicona del Jardín, la muestra de las caritas variadas (tarea #110; herramientas/comfyui/pop/boton.py)
  ...['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['bm-boton-' + k + '-arriba', 'bm-boton-' + k + '-abajo']),
  // el arte del perfil de jugador
  ...PP_IMG_PERFIL];
// devuelve una promesa que se cumple cuando han llegado todos los de `lista` (por defecto, todos), con la lista de los que no llegaron ni al
// segundo intento (vacía si todo fue bien). Quien la espera es js/comun/partida/carga-dibujos.js: la splash de core no se va hasta que llega la primera
// tanda (NUCLEO.listo en principal.js), sin tope de tiempo, así no se ven los dibujos de repuesto del primer boceto (Daniel, 31-10-2026;
// tarea #130). `nueva` crea cada imagen (los tests pasan una de mentira).
function ppCargaImagenes(nueva = () => new Image(), lista = PP_LISTA_IMG) {
  const una = k => ppCargaUna(k, ppRuta((PP_LISO ? 'img-liso/' : 'img/') + k + '.png'), nueva);
  return Promise.all(lista.map(una)).then(llegados => lista.filter((k, i) => !llegados[i]));
}
// un dibujo: si falla se pide una vez más al cabo de 1 s (en el móvil a veces se corta la red un momento) y se cumple con true si llegó, false si no
// La dirección de un dibujo o sonido del juego: con su huella si lo publicado la trae (NUCLEO.ruta, ADR 276: al actualizar solo se baja
// lo que cambió) y, si no (el repo, los tests), con el ?v= de la versión como siempre.
function ppRuta(src) {
  if (typeof NUCLEO !== 'undefined' && NUCLEO.ruta) return NUCLEO.ruta(src);
  return src + '?v=' + (typeof VERSION !== 'undefined' ? VERSION : '0');
}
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
  c.imageSmoothingEnabled = PP_LISO; if (PP_LISO) c.imageSmoothingQuality = 'high';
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
  // combo: un arpegio que empieza más agudo cuanto más largo es el combo
  ppCombo: (n = 2) => ppArpegio(Math.min(6, n - 1), 3, 0.045, 0.08),
  ppPista: () => { ppCampana(1568, 0, 0.07, 0.25); ppCampana(2093, 0.08, 0.07, 0.3); },
  ppCura: () => ppArpegio(3, 3, 0.06, 0.08),
  ppNodo: () => ppSilbato(784, 1318, 0.08, 0, 0.1),
  // los botones: una gotita
  select: () => ppPlop(1.5),
});
Object.assign(THROTTLE, { ppPop: 25, ppUnpop: 25, ppCombo: 60 });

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
function ppMusicaBucle() {
  if (!AC || !M.bus) return;
  M.tmT = PP_MUS.prisa;
  if (M.trk && M.trk.once) return;
  if (ppCortActiva()) return;   // con la cortinilla puesta solo suena su sintonía, una vez; después, silencio hasta el botón (ADR 100)
  if (M.name !== PP_MUS.quiere) musicSet(PP_MUS.quiere);
}

;
// Fans of Pop · lo nuevo de Yoshi (Pepins, 28-11-2026; siempre activo, su flag se retiró el 01-12-2026): caminos y plataformas de 7 mundos (tarea 324),
// la Pesadilla del Jardín pintada (425) y bichos sin cara (426).
// Sus dibujos se piden la primera vez que se pintan (sin esperar en la splash) y cada pieza usa lo suyo en cuanto llega. Quien lo usa: js/comun/camino/mapa.js y js/comun/dibujo/pintar.js.
'use strict';
const PP_YOSHI = (() => {
  const caminos = ['heladeria', 'feria', 'nubes', 'bosque', 'mar', 'sakura', 'espacio'];
  const bichos = ['mariposa', 'mariquita', 'hoja', 'dango', 'marcianito'];   // su versión sin cara: f-<bicho>-y.png
  // cuánto se aparta el centro de la cara de cada plataforma del centro de su imagen (fracción del lado mayor), medido en los PNG:
  // así el número del nivel cae en medio
  const cara = Object.freeze({
    'bosque-nivel': [-0.02, -0.061], 'bosque-vs': [-0.014, 0.039], 'espacio-nivel': [-0.041, -0.045], 'espacio-vs': [-0.002, 0.009],
    'feria-nivel': [-0.005, -0.057], 'feria-vs': [-0.02, -0.018], 'heladeria-nivel': [-0.02, -0.02], 'heladeria-vs': [-0.018, 0],
    'mar-nivel': [-0.014, -0.018], 'mar-vs': [-0.011, 0.023], 'nubes-nivel': [0.025, -0.059], 'nubes-vs': [0, 0.018],
    'sakura-nivel': [0.009, -0.016], 'sakura-vs': [-0.018, -0.034],
  });
  const imagenes = Object.freeze(['fondo-jardin-pesadilla', ...bichos.map(b => 'f-' + b + '-y'),
    ...caminos.flatMap(w => ['suelo', 'adorno-1', 'adorno-2', 'adorno-3', 'nivel', 'vs'].map(s => 'cm-' + w + '-' + s))]);
  let pedido = false;
  const ruta = src => (typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src);   // con su huella o su ?v= (ADR 276); en los tests, sin core, tal cual
  const carga = k => ppCargaUna(k, ruta('img-liso/' + k + '.png'), () => new Image());
  // LA REGIÓN 2 (tarea 152; arte elegido por Pepins el 03-12-2026): fondo, camino y cositas que flotan de los mundos 11 a 20. No van en
  // la lista de carga (solo la alfa tiene esos mundos, js/comun/mundos/regiones/r02-valle-arcoiris.js): cada mundo los pide la primera vez
  // que se pinta su fondo o su camino
  const nuevos = Object.freeze(['prado', 'molinos', 'lago', 'huerto', 'girasoles', 'colmena', 'puente', 'mirador', 'lavanda', 'cascada']);   // mundos 11 a 20
  const flotas = Object.freeze({
    prado: ['mariposa', 'mariquita', 'conejito', 'oruga', 'caracol'], molinos: ['harina', 'espiga', 'ratoncito', 'pan', 'molinillo'],
    lago: ['pato', 'ranita', 'nenufar', 'libelula', 'pececito'], huerto: ['fresa', 'zanahoria', 'tomate', 'regadera', 'gusanito'],
    girasoles: ['girasol', 'pipa', 'pollito', 'pajarito', 'mariposa'], colmena: ['abeja', 'tarromiel', 'gotamiel', 'osito', 'florecita'],
    puente: ['barquito', 'koi', 'piedrita', 'farolillo', 'hojanenufar'], mirador: ['globo', 'nube', 'cometa', 'aerostatico', 'estrellita'],
    lavanda: ['lavanda', 'vela', 'luna', 'polilla', 'sombrerito'], cascada: ['arcoiris', 'gota', 'cristal', 'estrellita', 'unicornio'],
  });
  const mundoDe = fondo => String(fondo).replace('fondo-', '');
  // las cositas que flotan de un fondo de la región 2 ('fondo-prado' → ['f-mariposa', ...]), o [] si no es de la región 2
  const flotasDe = fondo => (flotas[mundoDe(fondo)] || []).map(n => 'f-' + n);
  const piezasDe = w => ['fondo-' + w, ...['suelo', 'adorno-1', 'adorno-2', 'adorno-3', 'nivel', 'vs'].map(s => 'cm-' + w + '-' + s)];
  const pedidos = new Set();
  // pide lo de siempre una vez y, si el fondo es de un mundo de la región 2, sus dibujos (también una sola vez por mundo)
  const pide = (fondo = null) => {
    if (!pedido) { pedido = true; imagenes.forEach(carga); }
    const w = fondo && mundoDe(fondo);
    if (!w || !nuevos.includes(w) || pedidos.has(w)) return;
    pedidos.add(w);
    [...piezasDe(w), ...flotasDe(fondo)].forEach(carga);
  };
  // el filo de la carretera de cada camino: un tono oscuro de su suelo (media del PNG, más oscura), en vez del blanco (Pepins, 03-12-2026)
  const filos = Object.freeze({
    heladeria: '#e08a1c', feria: '#df5c3b', nubes: '#7fa8d8', bosque: '#718532', mar: '#d99a22', sakura: '#8b6a5f', espacio: '#4982cd',
    prado: '#637d2e', molinos: '#c07a20', lago: '#2fa0b0', huerto: '#7e683d', girasoles: '#d38717', colmena: '#e0a800',
    puente: '#757263', mirador: '#ad8658', lavanda: '#9278c0', cascada: '#646d8a',
  });
  // el camino de un mundo por su fondo ('fondo-feria' → 'feria'), o null si no tiene
  const camino = fondo => { const w = String(fondo).replace('fondo-', ''); return caminos.includes(w) || nuevos.includes(w) ? w : null; };
  const filo = fondo => { const w = camino(fondo); return (w && filos[w]) || null; };
  // la clave del dibujo de un flotante: la versión sin cara si toca y ya llegó
  const flotante = (k, img) => (bichos.includes(k.slice(2)) && img[k + '-y'] ? k + '-y' : k);
  // los adornos del camino: 2 de cada 5 huecos, sin repetir el mismo seguido, a un lado y otro y de tamaños distintos
  const adorno = i => {
    if (i % 5 !== 1 && i % 5 !== 3) return null;
    return { n: 1 + (Math.floor(i / 5) * 2 + (i % 5 === 3 ? 1 : 0)) % 3, aparte: 170 + (i % 3) * 12, lado: 78 + (i * 7) % 20, gira: i % 2 === 1 };
  };
  return Object.freeze({ caminos, nuevos, bichos, cara, imagenes, pide, camino, filo, flotasDe, flotante, adorno, piezasDe });
})();

;
// Fans of Pop · MEMORIA, LOS INSTRUMENTOS (tarea #141 fase 1): cada mundo suena con el suyo, hecho por código como la caja de música
// de siempre (js/comun/dibujo/sonidos.js): solo ondas suaves (seno y triángulo) con su envolvente, cortas y bonitas. Cada instrumento es una lista de
// parciales [multiplo de la nota, volumen, duración (s), onda] más su ataque, un deslizamiento de tono al empezar (`desliza`, el
// golpe del tambor o el pellizco del koto), un vibrato (`vib`, Hz de vaivén) y un filtro de graves (`filtro`, Hz). Qué instrumento
// tiene cada mundo lo dice PP_CFG.memoria.instrumentos.
'use strict';
const PP_INSTRUMENTOS = Object.freeze({
  // Jardín: la caja de música de siempre (la misma mezcla que ppCampana(f, 0, 0.13, 0.55))
  cajita: Object.freeze({ nombre: 'Caja de música', ataque: 0.006, parciales: [[1, 1, 0.55, 'sine'], [2, 0.35, 0.31, 'sine'], [3, 0.08, 0.21, 'sine']] }),
  // Pastelería: xilófono, seco y brillante (el 4.º armónico de la madera)
  xilofono: Object.freeze({ nombre: 'Xilófono', ataque: 0.003, parciales: [[1, 1, 0.28, 'sine'], [3.93, 0.3, 0.09, 'sine'], [9.2, 0.06, 0.04, 'sine']] }),
  // Heladería: campanillas, con armónicos de campana (no enteros) que tintinean
  campanillas: Object.freeze({ nombre: 'Campanillas', ataque: 0.004, parciales: [[1, 0.8, 0.7, 'sine'], [2.76, 0.35, 0.4, 'sine'], [5.4, 0.12, 0.2, 'sine']] }),
  // Playa: tambor de acero, que empieza un pelín alto y cae a su nota
  tambor: Object.freeze({ nombre: 'Tambor de acero', ataque: 0.005, desliza: 1.03, parciales: [[1, 1, 0.45, 'triangle'], [2, 0.4, 0.3, 'sine'], [3, 0.18, 0.18, 'sine']] }),
  // Feria: organillo, sostenido y con vaivén
  organillo: Object.freeze({ nombre: 'Organillo', ataque: 0.02, vib: 5, parciales: [[1, 0.8, 0.36, 'sine'], [2, 0.45, 0.36, 'sine'], [3, 0.25, 0.34, 'sine'], [4, 0.12, 0.3, 'sine']] }),
  // Reino de las nubes: arpa, pulsada y larga
  arpa: Object.freeze({ nombre: 'Arpa', ataque: 0.004, filtro: 3200, parciales: [[1, 1, 0.8, 'triangle'], [2, 0.3, 0.45, 'sine']] }),
  // Bosque de hadas: flauta, de entrada suave y con un poco de vibrato
  flauta: Object.freeze({ nombre: 'Flauta', ataque: 0.05, vib: 6, parciales: [[1, 1, 0.42, 'sine'], [2, 0.12, 0.35, 'sine']] }),
  // Fondo del mar: marimba, de madera grave y redonda (una octava más abajo)
  marimba: Object.freeze({ nombre: 'Marimba', ataque: 0.004, parciales: [[0.5, 1, 0.42, 'sine'], [2, 0.2, 0.1, 'sine']] }),
  // Jardín de cerezos: koto, un pellizco de cuerda que sube un poquito al soltar
  koto: Object.freeze({ nombre: 'Koto', ataque: 0.003, desliza: 0.985, filtro: 2600, parciales: [[1, 1, 0.6, 'triangle'], [3, 0.2, 0.2, 'sine']] }),
  // Espacio: sintetizador suave, dos ondas un poco desafinadas
  sinte: Object.freeze({ nombre: 'Sintetizador', ataque: 0.015, filtro: 2200, parciales: [[1, 0.7, 0.45, 'triangle'], [1.006, 0.7, 0.45, 'triangle'], [2, 0.15, 0.3, 'sine']] }),
});
// toca la nota f (Hz) con el instrumento id, al volumen vol
function ppInstrumento(id, f, vol = 0.13) {
  if (!AC || sonidoApagado()) return;
  const I = PP_INSTRUMENTOS[id] || PP_INSTRUMENTOS.cajita, t = AC.currentTime + 0.01;
  let out = ppSalida(1);
  if (I.filtro) { const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = I.filtro; fl.connect(out); out = fl; }
  for (const [m, v, d, onda] of I.parciales) ppParcial(out, I, f * m, vol * v, d, onda, t);
}
// un parcial: una onda con su ataque, su caída y, si el instrumento lo pide, su deslizamiento y su vibrato
function ppParcial(out, I, f, v, d, onda, t) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = onda;
  o.frequency.setValueAtTime(f * (I.desliza || 1), t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
  if (I.vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = I.vib; lg.gain.value = f * 0.006; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + 0.05); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + I.ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02);
}

;
// Fans of Pop · SINTONÍA DE LA CORTINILLA (ADR 100, tarea #42): la presentación de la cortinilla de los duelos. Suena UNA vez (no es música de combate
// ni va en bucle): dos compases de 8 bits, unos 3 s, que acompañan a la animación; una llamada que sube, el golpe con el «VS» y un remate largo cuando
// sale el botón. Como el resto de la música de la serie es una partitura que toca el motor de core (core/js/serie/canciones.js), no un archivo.
'use strict';
(() => {
  const mk = d => { d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null; return d; };
  Object.assign(TRACKS, {
    popCortinilla: mk({
      bpm: 152, tonic: 57, scale: 'min', prog: [0, 4], once: true, dv: 1, crash: true,
      bass: { wave: 'square', vol: 0.36, lp: 700, seq: 'r . r . r . r . r r . r o - - -' },
      drums: { k: 'x...x...x.x.x...', s: '....x.......x...', h: 'x.x.x.x.x.x.....' },
      lead: { wave: 'square', vol: 0.2, lp: 3600, gate: 0.85, min: 0.06, oct: 7, up: 0, seq: [
        '7 7 . 7 9 . 11 . 14 - - - 11 . 14 .',
        '15 - - . 15 15 . 15 16 . 16 . 18 - - -'] } }),
  });
})();

;
// Fans of Pop · FORMAS: los dibujos de tablero de cada tamaño (3x3 a 10x10) (PP_FORMAS) y los propios de cada mundo (PP_FORMAS_MUNDO: conchas y peces
// en la Playa…; los mundos 11 a 20 de la región 2, de 7x7 a 10x10). Solo datos: el generador que los usa está en js/comun/mundos/niveles.js.
'use strict';
// --- formas de tablero ('#' = burbuja, '.' = hueco) ---
const PP_FORMAS = {
  3: [['###', '###', '###'], ['.#.', '###', '.#.'], ['#.#', '###', '#.#'], ['##.', '###', '.##']],
  4: [['####', '####', '####', '####'], ['.##.', '####', '####', '.##.'], ['#..#', '####', '####', '#..#'], ['##.#', '####', '####', '#.##'], ['.##.', '####', '.##.', '.##.']],
  5: [['.#.#.', '#####', '#####', '.###.', '..#..'],   // corazón
      ['..#..', '.###.', '#####', '.###.', '..#..'],   // diamante
      ['.###.', '#####', '#####', '#####', '.###.'],   // flor
      ['..#..', '#####', '.###.', '##.##', '#...#'],   // estrella
      ['#####', '#####', '#####', '#####', '#####'],
      ['#####', '#...#', '#.#.#', '#...#', '#####']],  // marco con centro
  6: [['######', '######', '######', '######', '######', '######'],
      ['.####.', '######', '######', '######', '######', '.####.'],   // cojín
      ['.##.##', '######', '######', '.####.', '..##..', '..##..'],   // corazón grande
      ['..##..', '.####.', '######', '######', '.####.', '..##..'],   // diamante grande
      ['##..##', '######', '.####.', '.####.', '######', '##..##'],   // lazo
      ['######', '#....#', '#.##.#', '#.##.#', '#....#', '######'],   // marco con centro
      ['.#..#.', '######', '######', '######', '.####.', '..##..']],  // gatito
  7: [['#######', '#######', '#######', '#######', '#######', '#######', '#######'],
      ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],   // rombo
      ['..###..', '..###..', '#######', '#######', '#######', '..###..', '..###..'],   // cruz gorda
      ['.#####.', '#######', '#######', '#######', '#######', '#######', '.#####.'],   // esquinas cortadas
      ['.#.#.#.', '#######', '.#####.', '#######', '.#####.', '#######', '.#.#.#.'],   // corona
      ['##...##', '#######', '.#####.', '..###..', '.#####.', '#######', '##...##'],   // pajarita
      ['#######', '#.....#', '#.###.#', '#.###.#', '#.###.#', '#.....#', '#######'],   // marco con centro
      ['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#']],   // estrella de rayos
  8: [['########', '########', '########', '########', '########', '########', '########', '########'],   // lleno
      ['.######.', '########', '########', '########', '########', '########', '########', '.######.'],   // esquinas picadas
      ['..####..', '.######.', '########', '########', '########', '########', '.######.', '..####..'],   // esquinas cortadas
      ['...##...', '..####..', '.######.', '########', '########', '.######.', '..####..', '...##...'],   // esquinas muy cortadas
      ['..####..', '..####..', '########', '########', '########', '########', '..####..', '..####..'],   // cruz gorda
      ['########', '#......#', '#......#', '#..##..#', '#..##..#', '#......#', '#......#', '########']],   // marco con centro
  9: [['#########', '#########', '#########', '#########', '#########', '#########', '#########', '#########', '#########'],   // lleno
      ['.#######.', '#########', '#########', '#########', '#########', '#########', '#########', '#########', '.#######.'],   // esquinas picadas
      ['..#####..', '.#######.', '#########', '#########', '#########', '#########', '#########', '.#######.', '..#####..'],   // esquinas cortadas
      ['...###...', '..#####..', '.#######.', '#########', '#########', '#########', '.#######.', '..#####..', '...###...'],   // esquinas muy cortadas
      ['...###...', '...###...', '...###...', '#########', '#########', '#########', '...###...', '...###...', '...###...'],   // cruz gorda
      ['#########', '#.......#', '#.......#', '#..##...#', '#..##...#', '#.......#', '#.......#', '#.......#', '#########']],   // marco con centro
  10: [['##########', '##########', '##########', '##########', '##########', '##########', '##########', '##########', '##########', '##########'],   // lleno
      ['.########.', '##########', '##########', '##########', '##########', '##########', '##########', '##########', '##########', '.########.'],   // esquinas picadas
      ['..######..', '.########.', '##########', '##########', '##########', '##########', '##########', '##########', '.########.', '..######..'],   // esquinas cortadas
      ['...####...', '..######..', '.########.', '##########', '##########', '##########', '##########', '.########.', '..######..', '...####...'],   // esquinas muy cortadas
      ['...####...', '...####...', '...####...', '##########', '##########', '##########', '##########', '...####...', '...####...', '...####...'],   // cruz gorda
      ['##########', '#........#', '#........#', '#........#', '#...##...#', '#...##...#', '#........#', '#........#', '#........#', '##########']],   // marco con centro
};
// LAS FORMAS DE CADA MUNDO (Daniel, 30-10-2026: «en la playa conchas, peces, pelotas… y así con
// cada mundo»): salen en la mayoría de sus niveles del mismo tamaño, y la primera es la del jefe. La bandeja sigue el borde (bandeja.js).
const PP_FORMAS_MUNDO = [
  { 5: [['.#.#.', '#####', '#####', '.###.', '..#..'],          // corazón
        ['##.##', '#####', '.###.', '#####', '##.##'],          // mariposa
        ['#.#.#', '#####', '#####', '.###.', '..#..'],          // tulipán
        ['.###.', '#####', '#####', '#####', '.###.']] },       // flor
  { 6: [['..##..', '.####.', '######', '######', '.####.', '.####.'],   // magdalena
        ['.####.', '######', '##..##', '##..##', '######', '.####.'],   // donut
        ['..##..', '######', '######', '######', '######', '######'],   // tarta con vela
        ['.#..#.', '######', '######', '######', '.####.', '..##..']] }, // galleta de gatito
  { 5: [['.###.', '#####', '.###.', '..#..', '..#..'],          // cucurucho pequeño
        ['.###.', '.###.', '.###.', '.###.', '..#..']],         // polo
    6: [['.####.', '######', '######', '.####.', '..##..', '..##..'],   // cucurucho de helado
        ['.####.', '.####.', '.####.', '.####.', '..##..', '..##..'],   // polo
        ['######', '######', '.####.', '..##..', '..##..', '.####.'],   // copa de helado
        ['..##..', '.####.', '######', '######', '######', '.####.']] }, // bola de helado
  { 5: [['.###.', '#####', '#####', '.###.', '.###.'],          // concha pequeña
        ['#.##.', '#####', '.####', '#####', '#.##.']],         // pez pequeño
    6: [['#.##.#', '######', '######', '.####.', '.####.', '..##..'],   // concha de vieira (abanico con muescas y punta abajo)
        ['#.###.', '######', '.#####', '.#####', '######', '#.###.'],   // pez
        ['.####.', '######', '######', '######', '######', '.####.'],   // pelota de playa
        ['..##..', '..##..', '######', '.####.', '.####.', '##..##']] }, // estrella de mar
  { 5: [['.###.', '#####', '#####', '.###.', '..#..']],         // globo pequeño
    6: [['.####.', '######', '######', '.####.', '..##..', '...#..'],   // globo
        ['######', '######', '.####.', '..##..', '..##..', '..##..'],   // algodón de azúcar
        ['#.##.#', '######', '######', '######', '######', '.####.'],   // corona del carrusel
        ['.####.', '######', '#.##.#', '######', '#.##.#', '######']] }, // noria
  { 6: [['.##...', '#####.', '######', '######', '######', '.####.'],   // nube
        ['.####.', '######', '##..##', '##..##', '##..##', '##..##'],   // arcoíris
        ['..##..', '..##..', '######', '.####.', '.####.', '##..##'],   // estrella
        ['.###..', '##....', '##....', '##....', '###...', '.####.']] }, // luna,
  { 5: [['.###.', '#####', '#####', '..#..', '.###.']],         // seta pequeña
    6: [['.####.', '######', '######', '..##..', '..##..', '.####.'],   // seta
        ['..##..', '.####.', '######', '######', '.####.', '..##..'],   // hoja
        ['#.##.#', '######', '.####.', '..##..', '.####.', '.#..#.'],   // hada
        ['..##..', '.####.', '######', '######', '..##..', '..##..']] }, // árbol
  { 5: [['#...#', '##.##', '#####', '.###.', '..#..']],         // cola de sirena
    6: [['.####.', '######', '######', '######', '#.##.#', '#.##.#'],   // pulpo
        ['..####', '.#####', '######', '######', '.#####', '..####'],   // ballena
        ['..##..', '######', '..##..', '..##..', '#.##.#', '######'],   // ancla
        ['.####.', '######', '######', '.####.', '.#..#.', '.#..#.']] }, // medusa
  { 5: [['.#.#.', '#####', '.###.', '#####', '.#.#.']],         // flor de cerezo pequeña
    6: [['.#..#.', '######', '.####.', '######', '######', '.#..#.'],   // flor de cerezo
        ['..##..', '######', '######', '######', '######', '..##..'],   // farolillo
        ['######', '######', '.####.', '.####.', '..##..', '..##..'],   // abanico
        ['#....#', '##..##', '######', '######', '######', '.####.']] }, // gatito de la suerte
  { 6: [['..##..', '.####.', '######', '######', '.####.', '..##..'],   // planeta
        ['..##..', '.####.', '.####.', '.####.', '######', '#.##.#'],   // cohete
        ['.###..', '####..', '###...', '###...', '####..', '.####.'],   // luna
        ['#.....', '##..##', '.#####', '..####', '..####', '...##.']] }, // estrella fugaz
  // REGIÓN 2, «Valle Arcoíris» (mundos 11 a 20; tarea 152, B2): cuatro formas por mundo y de su lado; la primera es la del jefe
  // mundo 11, Prado de las Mariposas
  { 7: [['##...##', '###.###', '#######', '.#####.', '..###..', '.##.##.', '##...##'],   // mariposa
        ['.##.##.', '#######', '.#####.', '#######', '.##.##.', '...#...', '..###..'],   // flor
        ['......#', '.....##', '##...##', '#######', '#######', '.#.#.#.', '.......'],   // oruga
        ['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#']] },   // sol
  // mundo 12, Colina de los Molinos
  { 7: [['#.....#', '.#...#.', '..###..', '..###..', '.#####.', '.##.##.', '.##.##.'],   // molino
        ['...#...', '..###..', '.#.#.#.', '..###..', '.#.#.#.', '..###..', '...#...'],   // espiga
        ['..#.#..', '...#...', '.#####.', '#######', '#######', '#######', '.#####.'],   // saco de harina
        ['...#...', '..##...', '.####..', '...#...', '#######', '...#...', '..###..']] },   // veleta
  // mundo 13, Lago de los Nenúfares
  { 8: [['..####..', '.######.', '###..###', '###.####', '########', '########', '.######.', '..####..'],   // nenúfar
        ['.##..##.', '.##..##.', '########', '########', '.######.', '..####..', '.##..##.', '##....##'],   // rana
        ['...##...', '##.##.##', '########', '##.##.##', '...##...', '...##...', '...##...', '...##...'],   // libélula
        ['...##...', '...##...', '..####..', '.######.', '.######.', '########', '.######.', '..####..']] },   // gota
  // mundo 14, Huerto de las Fresas
  { 8: [['..#..#..', '...##...', '.######.', '########', '########', '.######.', '..####..', '...##...'],   // fresa
        ['.....###', '...#####', '..######', '.######.', '.#####..', '.####...', '#.##....', '#.......'],   // hoja
        ['..####..', '.#....#.', '#......#', '########', '########', '.######.', '.######.', '..####..'],   // cesta
        ['...##...', '..####..', '.##..##.', '########', '##.##.##', '########', '.######.', '..####..']] },   // mariquita
  // mundo 15, Campo de Girasoles
  { 8: [['.#.##.#.', '########', '.##..##.', '###..###', '.##..##.', '########', '.#.##.#.', '...##...'],   // girasol
        ['.##..##.', '.##..##.', '..####..', '.######.', '########', '.######.', '..####..', '...##...'],   // abeja
        ['...##...', '..####..', '.######.', '.######.', '.######.', '..####..', '..####..', '...##...'],   // semilla
        ['........', '...##...', '..####..', '..####..', '########', '########', '.######.', '........']] },   // sombrero de paja
  // mundo 16, Colmena Dorada
  { 9: [['...###...', '..#####..', '.#######.', '####.####', '###...###', '####.####', '.#######.', '..#####..', '...###...'],   // panal
        ['.#.#.#.#.', '.#######.', '..#####..', '###...###', '####.####', '.#######.', '..#####..', '...###...', '....#....'],   // abeja reina
        ['.#######.', '..#####..', '.#######.', '#########', '###.#.###', '###...###', '#########', '#########', '.#######.'],   // tarro de miel
        ['....#....', '...###...', '..#####..', '.#######.', '#########', '.#######.', '#########', '###...###', '#########']] },   // colmena
  // mundo 17, Puente de Piedra
  { 9: [['#.......#', '##.....##', '#########', '#########', '##..#..##', '#...#...#', '#...#...#', '#...#...#', '#########'],   // puente
        ['...###...', '.#######.', '###...###', '##.....##', '##.....##', '##.....##', '##.....##', '###...###', '###...###'],   // arco
        ['...####..', '.#######.', '#########', '#########', '#########', '.########', '.#######.', '..#####..', '.........'],   // piedra
        ['...####..', '..######.', '#.#######', '##.####.#', '#########', '##.######', '#.#######', '..######.', '...####..']] },   // pez
  // mundo 18, Mirador de los Globos
  { 10: [['...####...', '..######..', '.########.', '##########', '##########', '.########.', '..######..', '...#..#...', '...####...', '...####...'],   // globo
        ['..........', '...###....', '..#####.##', '.#########', '##########', '##########', '.########.', '..........', '....##....', '..#.##.#..'],   // nube
        ['....##....', '...####...', '..######..', '.########.', '##########', '.########.', '..######..', '...####...', '....##....', '.....##...'],   // cometa
        ['##......##', '###....###', '.###..###.', '..######..', '...####...', '..######..', '.########.', '..######..', '...#..#...', '..##..##..']] },   // pájaro
  // mundo 19, Campo de Lavanda
  { 10: [['.#..#..#..', '###.#.###.', '.#.###.#..', '###.#.###.', '.#.###.#..', '..#.#.#...', '...###....', '....#.....', '....#.....', '...###....'],   // lavanda
        ['.##.##.##.', '##########', '.########.', '..######..', '...####...', '....##....', '...####...', '....##....', '...#..#...', '..#....#..'],   // ramo
        ['###....###', '####..####', '##########', '.########.', '..######..', '..######..', '.###..###.', '###....###', '##......##', '#........#'],   // mariposa nocturna
        ['...#####..', '.#####....', '.####.....', '####......', '####......', '####......', '####......', '.####.....', '.#####....', '...#####..']] },   // luna
  // mundo 20, Cascada Arcoíris
  { 10: [['...####...', '.########.', '###....###', '##.####.##', '#.##..##.#', '#.#....#.#', '##..##..##', '#..#..#..#', '#..#..#..#', '#..#..#..#'],   // arcoíris
        ['##########', '##########', '.########.', '.#.####.#.', '.#.####.#.', '.#.####.#.', '.#.####.#.', '.########.', '##########', '.########.'],   // cascada
        ['#...##...#', '#..####..#', '##.####.##', '##########', '##########', '#.##..##.#', '##########', '##########', '.########.', '..........'],   // corona
        ['....##....', '....##....', '...####...', '##########', '.########.', '..######..', '..######..', '.###..###.', '.##....##.', '##......##']] },   // estrella
];
// --- formas de RESERVA: solo se usan cuando un mundo ya ha gastado todas las demás, para que no repita tablero (ppNivel) ---
const PP_FORMAS_EXTRA = {
  3: [['###', '#.#', '###'], ['.##', '###', '##.'], ['###', '.#.', '###']],
  4: [['####', '#..#', '#..#', '####'], ['.###', '####', '####', '###.'], ['#.#.', '####', '####', '.#.#'], ['####', '.##.', '.##.', '####']],
  5: [['##.##', '#####', '.###.', '#####', '##.##'],   // lazo
      ['#...#', '##.##', '#####', '##.##', '#...#'],   // mariposa
      ['..#..', '.###.', '#####', '#####', '##.##'],   // casita
      ['##.##', '##.##', '#####', '##.##', '##.##'],   // puente
      ['..#..', '.###.', '#####', '#####', '.###.'],   // gota
      ['.###.', '#####', '#####', '.###.', '.#.#.'],   // medusa
      ['###..', '####.', '#####', '.####', '..###']],  // cinta
  6: [['.####.', '######', '##..##', '##..##', '######', '.####.'],   // rosquilla
      ['##..##', '######', '.####.', '.####.', '######', '##..##'],   // lazo grande
      ['..##..', '.####.', '######', '######', '.####.', '..##..'],   // rombo
      ['######', '.####.', '..##..', '..##..', '.####.', '######']],  // reloj de arena
  7: [['#######', '##...##', '#.###.#', '#.###.#', '#.###.#', '##...##', '#######'],   // aro
      ['..###..', '.#####.', '#######', '###.###', '#######', '.#####.', '..###..'],   // ojo
      ['#######', '.#####.', '..###..', '...#...', '..###..', '.#####.', '#######'],   // reloj de arena
      ['#.#.#.#', '#######', '.#####.', '#######', '.#####.', '#######', '#.#.#.#']],   // peineta
};

;
// Fans of Pop · REGLAS DE LOS DUELOS (dominio puro; tarea 486): Nim «misère» en un tablero n×n (`mask[i]`=1 si hay burbuja en la forma, `up[i]`=1 si
// sigue arriba; i = y*n + x). Pierde quien revienta la última. Tres reglas: 'filas' (las que quieras de UNA fila), 'tramo' (seguidas de una fila o
// de una columna) y 'cruz' (las que quieras de una fila o de una columna). `crea(regla, n, mask)` devuelve el motor: jugadas, legal, encamino,
// gana, distancia, ganadora, ganadoraCon y elige. Sin SAVE, reloj, azar propio, DOM ni localStorage: el azar se inyecta (`azar()` en [0,1)).
// 'tramo' y 'cruz' (forma de 16 burbujas como mucho) se resuelven una vez con todos los subconjuntos en bits; 'filas' con la cuenta de Nim.
'use strict';
const PP_DUELO_REGLAS = Object.freeze((() => {
  const TOPE_BITS = 16;

  // ---- utilidades pequeñas ----
  const pick = (lista, azar) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  function extremo(lista, f, mayor) {
    let m = null;
    for (const x of lista) if (m === null || (mayor ? f(x) > f(m) : f(x) < f(m))) m = x;
    return m;
  }
  const filaDe = (n, i) => Math.floor(i / n);
  const colDe = (n, i) => i % n;
  const unica = (n, celdas, f) => celdas.every(i => f(n, i) === f(n, celdas[0]));
  const seguidas = (orden, paso) => orden.every((v, k) => k === 0 || v - orden[k - 1] === paso);
  const ascendente = celdas => celdas.slice().sort((a, b) => a - b);

  // ---- ¿es una selección válida y legal? ----
  function validas(n, mask, up, celdas) {
    if (!Array.isArray(celdas) || !celdas.length || new Set(celdas).size !== celdas.length) return false;
    return celdas.every(i => Number.isInteger(i) && i >= 0 && i < n * n && mask[i] && up[i]);
  }
  function cumple(regla, n, celdas) {
    const fila = unica(n, celdas, filaDe), col = unica(n, celdas, colDe);
    if (regla === 'filas') return fila;
    if (regla === 'cruz') return fila || col;
    const orden = ascendente(celdas);
    return (fila && seguidas(orden, 1)) || (col && seguidas(orden, n));
  }

  // ---- las jugadas posibles sobre la forma entera (tramo y cruz) ----
  function lineas(n, mask) {
    const out = [];
    for (let y = 0; y < n; y++) {
      const l = []; for (let x = 0; x < n; x++) if (mask[y * n + x]) l.push(y * n + x);
      if (l.length) out.push({ celdas: l, paso: 1 });
    }
    for (let x = 0; x < n; x++) {
      const l = []; for (let y = 0; y < n; y++) if (mask[y * n + x]) l.push(y * n + x);
      if (l.length) out.push({ celdas: l, paso: n });
    }
    return out;
  }
  function trozos(celdas, paso) {
    const out = []; let cur = [];
    for (const i of celdas) {
      if (cur.length && i - cur[cur.length - 1] !== paso) { out.push(cur); cur = []; }
      cur.push(i);
    }
    if (cur.length) out.push(cur);
    return out;
  }
  const subconjuntos = celdas => {
    const out = [];
    for (let s = 1; s < (1 << celdas.length); s++) out.push(celdas.filter((_, j) => (s >> j) & 1));
    return out;
  };
  function segmentos(trozo) {
    const out = [];
    for (let a = 0; a < trozo.length; a++) for (let b = a; b < trozo.length; b++) out.push(trozo.slice(a, b + 1));
    return out;
  }
  function candidatas(regla, n, mask) {
    const vistas = new Map();
    for (const l of lineas(n, mask)) {
      const grupos = regla === 'cruz' ? [l.celdas] : trozos(l.celdas, l.paso);
      for (const g of grupos) for (const c of (regla === 'cruz' ? subconjuntos(g) : segmentos(g))) vistas.set(c.join(','), c);
    }
    return [...vistas.values()];
  }

  // ---- motor compacto (tramo y cruz): gana y distancia de cada subconjunto de la forma ----
  function resuelveEstado(s, bits, G, D) {
    let gana = 0, menor = 255, mayor = 0;
    for (let j = 0; j < bits.length; j++) {
      const b = bits[j];
      if ((b & s) !== b) continue;
      const c = s ^ b;
      if (!G[c]) { gana = 1; if (D[c] < menor) menor = D[c]; }
      if (D[c] > mayor) mayor = D[c];
    }
    G[s] = gana; D[s] = 1 + (gana ? menor : mayor);
  }
  function crearCompacto(regla, n, mask) {
    const forma = []; for (let i = 0; i < n * n; i++) if (mask[i]) forma.push(i);
    if (forma.length > TOPE_BITS) throw new Error('duelo-reglas: la forma de «' + regla + '» tiene ' + forma.length + ' burbujas (máximo ' + TOPE_BITS + ')');
    const pos = new Int16Array(n * n).fill(-1); forma.forEach((i, b) => { pos[i] = b; });
    const movs = candidatas(regla, n, mask).map(c => ({ celdas: c, bits: c.reduce((a, i) => a | (1 << pos[i]), 0) }));
    const bits = Int32Array.from(movs.map(m => m.bits));
    let G = null, D = null;
    function resuelve() {
      if (G) return;
      G = new Uint8Array(1 << forma.length); D = new Uint8Array(1 << forma.length); G[0] = 1;
      for (let s = 1; s < G.length; s++) resuelveEstado(s, bits, G, D);
    }
    const estado = up => { let s = 0; for (let b = 0; b < forma.length; b++) if (up[forma[b]]) s |= 1 << b; return s; };
    return {
      gana: up => { resuelve(); return !!G[estado(up)]; },
      distancia: up => { resuelve(); return D[estado(up)]; },
      movs(up) {
        resuelve(); const s = estado(up), out = [];
        for (const m of movs) if ((m.bits & s) === m.bits) { const c = s ^ m.bits; out.push({ celdas: m.celdas, fuente: m.celdas, k: m.celdas.length, g: !!G[c], d: D[c] }); }
        return out;
      },
    };
  }

  // ---- motor de 'filas': Nim misère por las cuentas de cada fila ----
  function ganaCuentas(c) {
    const v = c.filter(h => h > 0);
    if (!v.length) return true;
    if (!v.some(h => h > 1)) return v.length % 2 === 0;
    return v.reduce((a, h) => a ^ h, 0) !== 0;
  }
  function hijosCuentas(c) {
    const out = [], vistos = new Set();
    c.forEach((h, i) => {
      if (!h || vistos.has(h)) return;
      vistos.add(h);
      for (let k = 1; k <= h; k++) { const hijo = c.slice(); hijo[i] -= k; out.push(hijo); }
    });
    return out;
  }
  function crearFilas(n, mask) {
    const memo = new Map();
    function distCuentas(c) {
      const clave = c.filter(h => h > 0).sort((a, b) => a - b).join(',');
      if (memo.has(clave)) return memo.get(clave);
      let d = 0;
      if (clave) {
        const hijos = hijosCuentas(c).map(h => ({ g: ganaCuentas(h), d: distCuentas(h) }));
        const elegibles = ganaCuentas(c) ? hijos.filter(h => !h.g) : hijos;
        d = 1 + Math[ganaCuentas(c) ? 'min' : 'max'](...elegibles.map(h => h.d));
      }
      memo.set(clave, d);
      return d;
    }
    const arriba = (up, y) => { const l = []; for (let x = 0; x < n; x++) if (mask[y * n + x] && up[y * n + x]) l.push(y * n + x); return l; };
    const cuentas = up => Array.from({ length: n }, (_, y) => arriba(up, y).length);
    return {
      gana: up => ganaCuentas(cuentas(up)),
      distancia: up => distCuentas(cuentas(up)),
      movs(up) {
        const c = cuentas(up), out = [];
        for (let y = 0; y < n; y++) {
          const fuente = arriba(up, y);
          for (let k = 1; k <= fuente.length; k++) {
            const hijo = c.slice(); hijo[y] -= k;
            out.push({ celdas: fuente.slice(0, k), fuente, k, g: ganaCuentas(hijo), d: distCuentas(hijo) });
          }
        }
        return out;
      },
    };
  }

  // ---- lo común a todas las reglas, sobre `movs(up)` ----
  function muestra(fuente, k, azar) {
    const a = fuente.slice();
    for (let j = 0; j < k; j++) {
      const r = Math.min(a.length - 1, j + Math.floor(azar() * (a.length - j)));
      [a[j], a[r]] = [a[r], a[j]];
    }
    return ascendente(a.slice(0, k));
  }
  const materializa = (m, azar) => (m.k < m.fuente.length ? muestra(m.fuente, m.k, azar) : m.celdas.slice());
  function ganadoraDe(ms) {
    const m = extremo(ms.filter(x => !x.g), x => x.d, false);
    return m ? m.celdas.slice() : null;
  }
  function ganadoraCon(ms, celdas) {
    if (!Array.isArray(celdas) || new Set(celdas).size !== celdas.length) return null;
    const m = extremo(ms.filter(x => !x.g && celdas.length <= x.k && celdas.every(c => x.fuente.includes(c))), x => x.d, false);
    return m ? m.fuente.filter(c => !celdas.includes(c)).slice(0, m.k - celdas.length) : null;
  }
  function eligeDe(ms, vista, azar) {
    if (!ms.length) return null;
    const ve = m => 1 + m.d <= vista;
    const ganan = ms.filter(m => !m.g && ve(m));
    let m;
    if (ganan.length) {
      const mejor = Math.min(...ganan.map(x => x.d));
      m = pick(ganan.filter(x => x.d === mejor), azar);
    } else {
      const resto = ms.filter(x => !(x.g && ve(x)));
      m = resto.length ? pick(resto, azar) : extremo(ms, x => x.d, true);
    }
    return materializa(m, azar);
  }

  function crea(regla, n, mask) {
    if (regla !== 'filas' && regla !== 'tramo' && regla !== 'cruz') throw new Error('duelo-reglas: regla desconocida «' + regla + '»');
    const core = regla === 'filas' ? crearFilas(n, mask) : crearCompacto(regla, n, mask);
    const legal = (up, celdas) => validas(n, mask, up, celdas) && cumple(regla, n, celdas);
    return Object.freeze({
      jugadas: up => core.movs(up).map(m => m.celdas.slice()),
      legal,
      encamino: (up, celdas) => (Array.isArray(celdas) && !celdas.length) || legal(up, celdas),
      gana: up => core.gana(up),
      distancia: up => core.distancia(up),
      ganadora: up => ganadoraDe(core.movs(up)),
      ganadoraCon: (up, celdas) => ganadoraCon(core.movs(up), celdas),
      elige: (up, vista, azar) => eligeDe(core.movs(up), vista, azar),
    });
  }
  return { crea };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_REGLAS;

;
// Fans of Pop · BARRA DE 3 ESTRELLAS DE UN DUELO (dominio puro; tarea 486): se vacía sola durante tus turnos, cada error le quita un trozo de golpe
// y ganando nunca bajas de 1. Estado inmutable { gastado, errores, seg, trozo }: `seg` = segundos de tu turno que cuesta vaciar UNA estrella,
// `trozo` = estrellas que quita un error. Cada función devuelve un estado nuevo; ninguna muta. Sin reloj: el tiempo entra como `dt` en segundos.
'use strict';
const PP_DUELO_ESTRELLAS = Object.freeze((() => {
  const MAX = 3, MIN = 1;
  const recorta = v => Math.min(MAX, Math.max(MIN, v));
  function crea({ seg, trozo } = {}) {
    if (!(seg > 0)) throw new Error('duelo-estrellas: seg debe ser mayor que 0');
    return Object.freeze({ gastado: 0, errores: 0, seg, trozo: trozo === undefined ? 1 : trozo });
  }
  // dt negativo, NaN o 0 no cambian nada (se devuelve el mismo estado)
  const avanza = (e, dt) => (dt > 0 ? Object.freeze({ ...e, gastado: e.gastado + dt }) : e);
  const error = e => Object.freeze({ ...e, errores: e.errores + 1 });
  const valor = e => recorta(MAX - e.gastado / e.seg - e.errores * e.trozo);
  const estrellas = e => Math.min(MAX, Math.max(MIN, Math.ceil(valor(e))));
  // para el Deshacer: vuelve a los errores de la foto
  const quita = (e, errores) => Object.freeze({ ...e, errores: Math.max(0, errores) });
  const segPorEstrella = (burbujas, cfg) => Math.max(1, cfg.base + cfg.porBurbuja * burbujas);
  return { crea, avanza, error, valor, estrellas, quita, segPorEstrella };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_ESTRELLAS;

;
// Fans of Pop · LA MESA DEL DUELO (dominio puro; tarea 152, B3b): lo que cambian los compañeros de Duelos de la región 2 en el Nim de filas contra la máquina.
// Una «fila» del duelo es un GRUPO de celdas (`grupo[i]`: su número, -1 fuera de la forma); de salida, cada fila del tablero es un grupo. El Cañonazo parte un
// grupo en dos (el trozo de la derecha toma un número nuevo), el Regalito vuelve a subir una burbuja ya reventada (así el largo de la fila nunca pasa de su forma),
// Prohibido el paso cierra un grupo al rival por un turno y el Escudo perdona el primer error. Sin SAVE, reloj, azar propio ni DOM: el azar y la regla del Nim
// (`gana(filas)`, ppNimGana en js/comun/nim/nimnivel.js) entran por parámetro. Cada función devuelve un resultado nuevo, nunca muta lo recibido.
'use strict';
const PP_DUELO_MESA = Object.freeze((() => {
  const ok = datos => Object.freeze({ ok: true, ...datos });
  const error = e => Object.freeze({ ok: false, error: e });
  // los grupos de salida: una fila del tablero cada uno
  const base = (n, mask) => Array.from(mask, (m, i) => (m ? Math.floor(i / n) : -1));
  // cuántas burbujas arriba hay en cada grupo (índice = número de grupo; con la forma de siempre, una entrada por fila)
  function cuentas(mask, up, grupo) {
    const f = new Array(Math.max(0, ...grupo) + 1).fill(0);
    for (let i = 0; i < up.length; i++) if (mask[i] && up[i]) f[grupo[i]]++;
    return f;
  }
  // las burbujas arriba de un grupo, en orden
  const celdas = (mask, up, grupo, g) => Array.from(up, (v, i) => i).filter(i => mask[i] && up[i] && grupo[i] === g);
  // dónde cae el grupo en el tablero: su fila y de qué columna a cuál (para marcarlo)
  function tramo(n, grupo, g) {
    const dentro = Array.from(grupo, (v, i) => i).filter(i => grupo[i] === g);
    if (!dentro.length) return null;
    const xs = dentro.map(i => i % n);
    return Object.freeze({ fila: Math.floor(dentro[0] / n), x0: Math.min(...xs), x1: Math.max(...xs) });
  }
  /* ---------- Cañonazo y Regalito ---------- */
  // parte el grupo de la burbuja i (arriba) en dos: i y lo de su izquierda se quedan; lo de su derecha pasa a un grupo nuevo. Hace falta una burbuja arriba a cada lado
  function parte(mask, up, grupo, i) {
    if (!mask[i] || !up[i]) return error('celda_no_valida');
    const g = grupo[i], resto = Array.from(up, (v, k) => k).filter(k => k > i && grupo[k] === g);
    if (!resto.some(k => mask[k] && up[k])) return error('sin_resto');
    const nuevo = Math.max(...grupo) + 1, siguiente = grupo.slice();
    for (const k of resto) siguiente[k] = nuevo;
    return ok({ grupo: siguiente, nuevo });
  }
  // vuelve a subir la burbuja i, que estaba reventada y es de la forma: su grupo gana una (nunca más que las que tuvo)
  function revive(mask, up, i) {
    if (!mask[i]) return error('fuera_de_la_forma');
    if (up[i]) return error('ya_esta_arriba');
    const siguiente = Uint8Array.from(up); siguiente[i] = 1;
    return ok({ up: siguiente });
  }
  /* ---------- Prohibido el paso ---------- */
  // ¿vale cerrar el grupo g? Tiene burbujas y queda otro con ellas (si no, el rival se quedaría sin jugada)
  const cierreValido = (filas, g) => filas[g] > 0 && filas.some((h, j) => j !== g && h > 0);
  // las jugadas [grupo, cuántas] del rival con el grupo `cerrado` (null: ninguno) vedado. Si no le dejara ninguna, el cierre se levanta
  function jugadas(filas, cerrado) {
    const de = veto => filas.flatMap((h, g) => (g === veto ? [] : Array.from({ length: h }, (v, k) => [g, k + 1])));
    const j = de(cerrado);
    return j.length ? j : de(null);
  }
  const deja = (filas, [g, k]) => filas.map((h, j) => (j === g ? h - k : h));
  // ¿gana el rival (el que mueve) con el cierre puesto? Solo cuentan sus jugadas permitidas
  const ganaSin = (filas, cerrado, gana) => jugadas(filas, cerrado).some(j => !gana(deja(filas, j)));
  // la jugada del rival con el cierre puesto: perfecta (deja al otro en posición perdedora si puede) y, con probabilidad `fallo`, una floja de a 1 a 3
  function jugadaRival(filas, cerrado, gana, fallo, azar) {
    const todas = jugadas(filas, cerrado), pick = l => l[Math.min(l.length - 1, Math.floor(azar() * l.length))];
    if (azar() < fallo) return pick(todas.filter(([, k]) => k <= 3));
    const buenas = todas.filter(j => !gana(deja(filas, j)));
    if (buenas.length) return pick(buenas);
    return todas.reduce((a, b) => (filas[b[0]] > filas[a[0]] ? b : a));   // va perdiendo: la más pequeña de la fila más larga, y espera un fallo
  }
  /* ---------- Escudo ---------- */
  // el primer error se perdona: `libre` (el escudo aún no se ha gastado) → { cuenta: si el error se apunta, libre: lo que queda del escudo }
  const escudo = (libre, esError) => Object.freeze(esError && libre ? { cuenta: false, libre: false } : { cuenta: esError, libre });
  return { base, cuentas, celdas, tramo, parte, revive, cierreValido, jugadas, ganaSin, jugadaRival, escudo };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_MESA;

;
// Fans of Pop · ESCALERA DE LOS DUELOS (dominio puro; tarea 486): qué regla y qué tablero lleva cada duelo y cuántas medias jugadas ve el rival.
// Un dibujo de tablero es un array de strings con '#' (burbuja) y '.' (hueco). El azar se inyecta (`azar()` en [0,1)); sin SAVE ni reloj.
'use strict';
const PP_DUELO_ESCALERA = Object.freeze((() => {
  const MIN_BURBUJAS = 12;
  const POR_DEFECTO = ['####', '####', '####', '####'];
  const regla = ({ jefe, ultimoDeRegion }) => (!jefe ? 'filas' : ultimoDeRegion ? 'cruz' : 'tramo');
  const burbujas = dibujo => dibujo.reduce((a, fila) => a + (fila.match(/#/g) || []).length, 0);
  function forma(candidatas, preferidas, tope, azar) {
    const vale = d => { const b = burbujas(d); return b >= MIN_BURBUJAS && b <= tope; };
    const pref = (preferidas || []).find(vale);
    if (pref) return pref;
    const cand = (candidatas || []).filter(vale);
    if (cand.length) return cand[Math.min(cand.length - 1, Math.floor(azar() * cand.length))];
    return POR_DEFECTO.slice();
  }
  function vista({ rival, mundo, dif }, cfg) {
    const base = cfg.vista[rival] === undefined ? cfg.vista.defecto : cfg.vista[rival];
    const tope = cfg.topeInicial + cfg.topePorMundo * mundo;
    if (base === Infinity && tope >= cfg.perfectoDesde) return Infinity;
    const extra = dif === 2 ? cfg.pesadilla : dif ? cfg.dificil : 0;
    return Math.max(1, Math.min(base, tope) + extra);
  }
  return { regla, forma, burbujas, vista };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_ESCALERA;

;
// Fans of Pop · DUELOS NUEVOS EN EL GENERADOR DE NIVELES (tarea 486, ADR 266): con el flag 'duelos-cruz', qué regla lleva cada duelo
// contra la máquina, el tablero de hasta 16 burbujas de los jefes y cuántas jugadas ve el rival. Lo usa ppNivelNim (js/comun/mundos/niveles.js);
// las reglas puras, js/comun/nim/duelo-escalera.js; el juego, js/comun/nim/duelo-cruz.js.
'use strict';
const ppDcActivo = () => NUCLEO.flag('duelos-cruz', 'Pop: duelos nuevos en fila o columna y estrellas con barra (tarea 486)', false);
/* ---------- el nivel (lo llama ppNivelNim, js/comun/mundos/niveles.js) ---------- */
// la regla del duelo del mundo m, o null con el flag cerrado
function ppDcRegla(m, jefe) {
  if (!ppDcActivo()) return null;
  const r = ppRegionDeMundo(m);
  return PP_DUELO_ESCALERA.regla({ jefe, ultimoDeRegion: !!(r && r.ultimo) });
}
// el dibujo del tablero de un jefe con tramo o cruz: hasta 16 burbujas, a ser posible una forma de su mundo
function ppDcForma(m, az) {
  const propias = (PP_FORMAS_MUNDO[m] || {})[5] || [], cfg = PP_CFG.dueloCruz;
  const todas = [...PP_FORMAS[5], ...PP_FORMAS[4], ...(PP_FORMAS_EXTRA[5] || []), ...(PP_FORMAS_EXTRA[4] || [])];
  return PP_DUELO_ESCALERA.forma(todas, propias, cfg.tope, az);
}
const ppDcVista = (rival, m, dif) => PP_DUELO_ESCALERA.vista({ rival, mundo: m, dif }, PP_CFG.dueloCruz);

;
// Fans of Pop · REGIONES: los 100 mundos del juego van en 10 regiones de 10 mundos. Aquí está la lista de regiones (nombre, truco
// propio, rival del jefazo) y la función con la que el archivo de cada región (js/regiones/rNN-*.js) rellena sus mundos; los datos
// de cada mundo viven en esos archivos. Lógica pura: sin pantalla, sin azar, sin reloj y sin guardado.
// Se carga antes de js/comun/mundos/niveles.js, que arma PP_MUNDOS con ppMundosAbiertos().
'use strict';
const PP_MUNDOS_POR_REGION = 10;
// n: número de región (1-10) · truco: la regla nueva de la región (null = las burbujas de siempre) · jefazo: rival del jefe del
// último mundo de la región (null = el CEO de siempre) · mundos: los datos de sus mundos, que rellena ppRegistraRegion
const PP_REGIONES = [
  { n: 1, nombre: 'Dulce Hogar', truco: null, jefazo: 'ceoespacial', mundos: [] },
  { n: 2, nombre: 'Valle Arcoíris', truco: 'aspa', jefazo: null, mundos: [] },
  { n: 3, nombre: 'Granja Feliz', truco: 'setos', jefazo: null, mundos: [] },
  { n: 4, nombre: 'Ciudad de Juguete', truco: 'gemelas', jefazo: null, mundos: [] },
  { n: 5, nombre: 'Isla Tropical', truco: 'gigante', jefazo: null, mundos: [] },
  { n: 6, nombre: 'País del Invierno', truco: 'dormilonas', jefazo: null, mundos: [] },
  { n: 7, nombre: 'Reino de los Cuentos', truco: 'espejo', jefazo: null, mundos: [] },
  { n: 8, nombre: 'Mercado del Mundo', truco: 'color', jefazo: null, mundos: [] },
  { n: 9, nombre: 'Parque de los Sueños', truco: 'saltarina', jefazo: null, mundos: [] },
  { n: 10, nombre: 'Galaxia de Caramelo', truco: 'mezcla', jefazo: null, mundos: [] },
];
// El archivo de una región le da sus mundos: los 10 a la vez y en orden de región (la 2 después de la 1…), para que cada mundo tenga
// siempre el mismo número (el nivel global y las partidas guardadas dependen de él) y el jefazo caiga en el mundo 10 de la región.
// Un fallo aquí es de programación (región que no existe, repetida, fuera de orden, incompleta o tarde): lanza.
let ppRegionesCerradas = false;
function ppRegistraRegion(n, mundos) {
  const r = PP_REGIONES[n - 1];
  if (ppRegionesCerradas) throw new Error('ppRegistraRegion: la región ' + n + ' llega tarde (PP_MUNDOS ya está hecho: cárgala antes de js/comun/mundos/niveles.js)');
  if (!r || r.n !== n) throw new Error('ppRegistraRegion: no existe la región ' + n);
  if (r.mundos.length) throw new Error('ppRegistraRegion: la región ' + n + ' ya tiene sus mundos');
  if (n > 1 && !PP_REGIONES[n - 2].mundos.length) throw new Error('ppRegistraRegion: la región ' + n + ' va después de la ' + (n - 1));
  if (!Array.isArray(mundos) || mundos.length !== PP_MUNDOS_POR_REGION) throw new Error('ppRegistraRegion: la región ' + n + ' lleva ' + PP_MUNDOS_POR_REGION + ' mundos justos');
  r.mundos.push(...mundos);
}
// Los mundos de las regiones que ya tienen datos, en orden (la lista plana que usa el juego)
function ppMundosAbiertos() { return PP_REGIONES.flatMap(r => r.mundos); }
// js/comun/mundos/niveles.js arma PP_MUNDOS con esto: desde aquí ya no entra ninguna región (llegaría tarde y PP_MUNDOS no la tendría)
function ppCierraRegiones() { ppRegionesCerradas = true; return ppMundosAbiertos(); }
// Los 100 huecos del selector: n (1-100), su región (1-10), los datos del mundo (o null) y si está abierto (tiene datos)
function ppHuecosMundo() {
  const huecos = [];
  for (const r of PP_REGIONES) {
    for (let i = 0; i < PP_MUNDOS_POR_REGION; i++) {
      const mundo = r.mundos[i] || null;
      huecos.push({ n: (r.n - 1) * PP_MUNDOS_POR_REGION + i + 1, region: r.n, mundo, abierto: !!mundo });
    }
  }
  return huecos;
}
// Región de un mundo dado por su índice (0 = el primero de PP_MUNDOS) y si es el último de ella. Fuera de rango: null.
function ppRegionDeMundo(m) {
  if (!Number.isInteger(m) || m < 0) return null;
  const r = PP_REGIONES[Math.floor(m / PP_MUNDOS_POR_REGION)];
  return r && r.mundos.length ? { region: r, ultimo: m % PP_MUNDOS_POR_REGION === PP_MUNDOS_POR_REGION - 1 } : null;
}
// El número de región de un mundo de PP_MUNDOS; si no tiene, es un fallo de programación (PP_MUNDOS y PP_REGIONES no casan): lanza.
function ppNumeroDeRegion(m) {
  const r = ppRegionDeMundo(m);
  if (!r) throw new Error('ppNumeroDeRegion: el mundo ' + m + ' no está en ninguna región con datos');
  return r.region.n;
}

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
  setos: { nombre: 'Setos', aplica: null },
  gemelas: { nombre: 'Gemelas', aplica: null },
  gigante: { nombre: 'Gigante 2x2', aplica: null },
  dormilonas: { nombre: 'Dormilonas', aplica: null },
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
  const libres = [...Array(n * n).keys()].filter(i => mk[i] && !esp[i]).sort(() => az() - 0.5);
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
// ppDestinosSalto: los usan ppSaltaSlime de js/comun/partida/partida.js y la lista con equipo, js/comun/coleccion/lista-equipo.js). Lógica pura: sin azar, reloj ni guardado.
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
  if (pref === 'aspaDoble') return e >= PP_ESP.aspa && falta >= 2;
  return e === pref || (pref === PP_ESP.hielo && ppEsHielo(e));
}
// las casillas a las que salta de preferencia un compañero con ese `fx`: las que siguen arriba (`falta[i] > 0`: golpes que quedan) y son de su tipo. Con `fx.miel`
// no cuentan las que ya tienen miel (`miel`: Set de casillas, ver PP_CAMALEON). [] si no prefiere nada o el tablero no tiene piezas especiales (`esp` null)
function ppSuyasDe(esp, falta, fx, miel) {
  const v = [];
  if (!fx.prefiere || !esp) return v;
  for (let i = 0; i < falta.length; i++) {
    if (falta[i] > 0 && ppEsSuya(esp[i], fx.prefiere, falta[i]) && !(fx.miel && miel && miel.has(i))) v.push(i);
  }
  return v;
}
// los destinos de un salto de `golpes` entre las suyas ya barajadas: las primeras o, con `mismo` (Zorro Guadaña), todos los golpes sobre la primera
const ppDestinosSalto = (suyas, golpes, mismo) => (mismo ? (suyas.length ? Array(golpes).fill(suyas[0]) : []) : suyas.slice(0, golpes));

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
  else if (ppEsDificil(g)) o = Math.max(0.22, 0.4 - 0.035 * mc);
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
// ve la solución de un tablero pequeño enseguida; para que cueste, al avanzar sobran cada vez menos toques. Niveles difíciles y
// jefes, uno menos; en el modo difícil, ninguno desde el mundo 2.
function ppMargen(g, dif) {
  const [m, l] = ppMundoDe(g), M = PP_MUNDOS[m], mc = ppMundoCurva(m);
  let k = Math.round(3 - 0.6 * mc - 1.5 * (l / M.niveles));
  if (ppEsDificil(g) || ppEsJefe(g)) k--;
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
  { nombre: 'Jardín', art: 'el', fondo: 'fondo-jardin', niveles: 20, amigos: [3, 9, 15], lado: [3, 5], esp: {} },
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
// SOLO SE REGISTRA EN LA ALFA Y EN DESARROLLO: la release sigue con los 10 mundos de la región 1 hasta que se abra a todos (al abrirla, se quita la condición).
// Mismas claves que la región 1 (r01-dulce-hogar.js) y dos más de esta: `lado`, `esp` (parte de cada tipo de burbuja especial, al empezar y al acabar
// el mundo) y `aspas`: los tipos de aspa que lleva el mundo, en la lista [{ tipo, doble }] (tipo: aspa, hielo, grande, larga o camaleon; `doble`: con 2 golpes);
// sin `aspas`, aspas normales. Cuántas salen, en ppAspasCuantas. La camaleona no se mezcla con los cohetes (regiones/camaleon.js).
// Las formas de cada mundo, en PP_FORMAS_MUNDO (js/comun/dibujo/formas.js, índices 10 a 19). El rival de los duelos, el de su puesto en la región (PP_RIVALES).
// `amigos: [7]`: el compañero de rescate de cada mundo está en su nivel 7 (como en la región 1); quién es, en PP_RESCATES (js/comun/partida/tablero.js, puestos 10 a 19).
'use strict';
if (typeof NUCLEO !== 'undefined' && (NUCLEO.alfa || NUCLEO.desarrollo)) ppRegistraRegion(2, [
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
// Fans of Pop · LAS ELECCIONES PRECALCULADAS de la región 2 (tarea 152, rendimiento). ppNivel (js/comun/mundos/niveles.js) elige entre varios intentos
// de ppConstruye y, para no repetir tablero en el mundo, genera antes TODOS los niveles anteriores del mundo (ppHuellasAntes): en el nivel 16 de un 10x10
// en frío son varios segundos. Aquí se guarda qué eligió ya para cada nivel de pop-it de los mundos 11 a 20, en fácil y en difícil y con las dos variantes
// del flag `nueva-dificultad`; con la tabla, ppNivel construye solo ese candidato. Sin entrada, ppNivel se comporta como siempre (la región 1 no tiene).
// La tabla es r02-elecciones.js, que escribe `node herramientas/pruebas/pop/elecciones.mjs`: si cambias el generador, regenérala (el test la compara).
// Una elección es un carácter: una cifra k = ppConstruye con el intento k; una letra (a = 0…) = ppConstruye con la forma k de ppFormasNuevo; «-» = duelo.
// Lógica pura: sin azar, reloj ni guardado.
'use strict';
const PP_ELECCIONES = { r2: {} };   // clave dif*2 + conEquipo → una cadena de 20 caracteres por mundo (11 a 20)
// el tamaño del tablero del nivel l (1…) de un mundo M (los datos de PP_MUNDOS): crece de lado[0] a lado[1]; en difícil, el grande casi desde el principio
function ppLadoDe(M, l, dif) {
  const [l0, l1] = M.lado;
  return dif ? (l <= 6 ? Math.max(4, l1 - 1) : l1) : Math.min(l1, l0 + Math.floor((l - 1) * (l1 - l0 + 1) / (M.niveles * 0.75)));
}
// las formas que ppNivelNuevo prueba una a una cuando todos los intentos salen repetidos: las del mundo, las de siempre y las de reserva
const ppFormasNuevo = (m, lado) => [...(ppFormasMundo(m, lado) || []), ...PP_FORMAS[lado], ...(PP_FORMAS_EXTRA[lado] || [])];
// la elección guardada del nivel g (modo `dif` 0 o 1, con o sin equipo) como { k, forma }, o null si no hay (región 1, duelos o tabla sin generar)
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

;
// Fans of Pop · TABLA DE ELECCIONES de la región 2 (la escribe herramientas/pruebas/pop/elecciones.mjs: NO se edita a mano; ver js/comun/mundos/regiones/elecciones.js).
// Clave dif*2 + conEquipo; una cadena de 20 caracteres por mundo (11 a 20): cifra = intento de ppConstruye, letra = forma de ppFormasNuevo, «-» = duelo.
'use strict';
PP_ELECCIONES.r2 = {
  0: [
    '0010-3323-0302-4212-',
    '0052-0123-0301-1303-',
    '0052-5230-1132-4135-',
    '0005-0213-1513-5221-',
    '0002-0125-3433-3502-',
    '0033-0444-0354-2440-',
    '0041-5334-1331-3213-',
    '0044-3540-3154-1112-',
    '0021-2220-4202-1113-',
    '0040-4001-4553-2510-',
  ],   // fácil
  1: [
    '0010-3323-0302-4212-',
    '0052-0123-0301-1303-',
    '0052-5230-1132-4135-',
    '0005-0213-1513-5221-',
    '0002-0125-3433-3502-',
    '0033-0444-0354-2440-',
    '0041-5334-1331-3213-',
    '0044-3540-3154-1112-',
    '0021-2220-4202-1113-',
    '0040-4001-4553-2510-',
  ],   // fácil con equipo
  2: [
    '0313-1420-2321-2443-',
    '0054-1403-2104-2501-',
    '4020-3450-1301-0141-',
    '2415-0211-1232-3103-',
    '2553-0142-2000-2514-',
    '3052-3432-3211-0333-',
    '5003-3155-5114-2053-',
    '4325-3000-0210-0140-',
    '5211-1000-0002-0351-',
    '0350-0400-4500-5000-',
  ],   // difícil
  3: [
    '0313-1420-2321-2443-',
    '0054-1403-2104-2501-',
    '4020-3450-1301-0141-',
    '2415-0211-1232-3103-',
    '2553-0142-2000-2514-',
    '3052-3432-3211-0333-',
    '5003-3155-5114-2053-',
    '4325-3000-0210-0140-',
    '5211-1000-0002-0351-',
    '0350-0400-4500-5000-',
  ],   // difícil con equipo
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
// equipo de compañeros de PP_SLIMES. La usan el generador de niveles (ppConstruye: pone los toques con ella desde el mundo 2) y el robot de
// dificultad (herramientas/pruebas/balance/pop/equipo.mjs), para que el juego y el robot midan igual. Sin equipo y con racha 0 da EXACTAMENTE
// los toques de ppVorazLista con la misma semilla (lo vigila tests/herramientas/balance/pop-equipo.test.mjs).
// Reglas copiadas del juego (js/comun/partida/partida.js: ppMargenAlEmpezar, ppTrasToque, ppSaltaSlime, ppCombosEquipo; js/comun/partida/saltos-reglas.js):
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
  const esDeRescate = id => PP_COMP.R2.includes(id) && PP_COMP.HAB[PP_COMP.INFO[id].hab].modo === 'N';   // los 10 de rescate (modo Niveles), no los escondidos de Duelos y Pesadilla
  const esDeLista = id => !!PP_SLIMES[id] || (typeof PP_COMP !== 'undefined' && esDeRescate(id));
  const fxDe = id => PP_DIFICIL.fxDe(id, datosDe(id).fx);
  const hecho = S => S.falta.every(v => v <= 0);

  // El estado de una partida: la solución que falta (`falta`), lo que revienta cada toque (`E`) y lo que lleva el equipo
  function nuevaPartida(d, { equipo = [], racha = 0 } = {}, az = azarCero) {
    const N = d.lado * d.lado, ids = equipo.filter(esDeLista);
    const extra = d.tutorial ? 0 : Math.min(racha, PP_CFG.racha.max) + ids.reduce((a, id) => a + (fxDe(id).extra || 0), 0);
    return {
      az, d, n: d.lado, mask: d.mask, esp: PP_CAMALEON.copia(d.esp), ids, falta: d.need.slice(), toques: 0, gratis: 0, combo: 0, limite: d.limite + extra,
      carga: PP_SALTOS.alEmpezar(), saltos: 0, lista: [], miel: new Set(),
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
      const s = PP_SALTOS.suma(S.carga[id], res.pops.length, fx.salta);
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
    const suyas = ppSuyasDe(S.esp, S.falta, fx, S.miel);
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
  // poner el límite con el equipo y la racha de ese mundo (PP_CFG.equipoTipico)
  function toquesNetos(n, mask, need, esp, equipo, racha, az) {
    const r = juega({ lado: n, mask, need, esp, limite: 0, tutorial: false }, { equipo, racha, sigue: true }, az);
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
// Fans of Pop · NIVELES: los MUNDOS (fase 1 de la propuesta, 30-10-2026) y el GENERADOR de sus niveles. Cada nivel sale siempre
// igual (semilla = mundo y nivel), con una forma de tablero kawaii, sus burbujas dobles (mundo 2) y su límite de toques, que
// se calcula SOLO: se juega el nivel por dentro muchas veces como lo haría quien juega normal y se deja el margen justo
// para que lo pase con la probabilidad que marca la curva de dificultad (dientes de sierra: uno difícil cada 5, luego respiro).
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
const PP_ESP = { hielo: 1, concha: 2, cohete: 3, burbujas: 4, petalo: 5, aspa: 6, aspaHielo: 7, aspaGrande: 8, aspaLarga: 9, camaleon: 10, camaleonCruz: 11 };   // 6 a 11, las aspas de la región 2: qué revienta cada una, ppAspa (regiones/trucos.js) y ppEfectoAspa (regiones/aspas.js)
function ppEfecto(n, mask, esp, t) {
  if (esp && esp[t] === 2) return [t];
  let v;
  if (esp && esp[t] >= PP_ESP.aspa) v = ppEfectoAspa(n, mask, esp, t);   // antes del `>= 4`: las aspas son de 6 en adelante y esa rama es de pétalo y burbujeante
  else if (esp && esp[t] >= 4) {
    const x0 = t % n, y0 = (t - x0) / n, e = esp[t]; v = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dentro = e === 5 ? x === x0 : Math.abs(x - x0) <= 1 && Math.abs(y - y0) <= 1;
      if (dentro && mask[y * n + x]) v.push(y * n + x);
    }
  } else v = ppCruz(n, mask, t);
  return esp ? v.filter(j => j === t || !ppEsHielo(esp[j])) : v;
}
const PP_TOTAL_NIVELES = PP_MUNDOS.reduce((a, m) => a + m.niveles, 0);
// nivel global (0, 1, 2…) → [mundo, nivel dentro del mundo empezando en 1]
function ppMundoDe(g) { let m = 0; while (m < PP_MUNDOS.length - 1 && g >= PP_MUNDOS[m].niveles) { g -= PP_MUNDOS[m].niveles; m++; } return [m, g + 1]; }
const ppEsJefe = g => { const [m, l] = ppMundoDe(g); return l === PP_MUNDOS[m].niveles; };
const ppEsDificil = g => { const [, l] = ppMundoDe(g); return l % 5 === 0 && !ppEsJefe(g); };

// --- formas de tablero: PP_FORMAS y PP_FORMAS_MUNDO, en js/comun/dibujo/formas.js ---
// --- semilla: cada nivel sale siempre igual ---
function ppAzar(semilla) { let s = semilla >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// --- el pop-it puro: tocar i revienta (o resquebraja, si es doble) i y sus vecinas que sigan arriba ---
function ppCruz(n, mask, i) {
  const x = i % n, y = (i - x) / n, v = [i];
  if (x > 0) v.push(i - 1); if (x < n - 1) v.push(i + 1); if (y > 0) v.push(i - n); if (y < n - 1) v.push(i + n);
  return v.filter(j => mask[j]);
}
// el mínimo de toques para dejar a 0 todas las burbujas (`need` = cuántos golpes le faltan a cada una). Búsqueda en profundidad
// creciente: se elige la burbuja con menos formas de alcanzarla y se prueba cada toque que la alcanza. Devuelve la lista de toques.
function ppOptimo(n, mask, need, tope = 80000, esp = null, exacto = false) {   // `exacto`: si la búsqueda se rinde, el mínimo de verdad en vez del voraz (regiones 2 en adelante; la región 1 tiene sus óptimos fijados)
  if (PP_CAMALEON.hay(esp)) return PP_CAMALEON.optimo(n, mask, need, esp);   // con aspas camaleón el orden de los toques cuenta (regiones/camaleon.js)
  const N = n * n, efecto = [], cruces = [];   // efecto[t]: lo que revienta tocar t · cruces[j]: los toques que alcanzan a j
  for (let i = 0; i < N; i++) { efecto[i] = mask[i] ? ppEfecto(n, mask, esp, i) : []; cruces[i] = []; }
  for (let t = 0; t < N; t++) for (const j of efecto[t]) cruces[j].push(t);
  const falta = need.slice(), camino = [];
  let nodos = 0;
  function busca(prof) {   // undefined = no hay solución con esa profundidad; null = búsqueda demasiado larga
    if (++nodos > tope) return null;
    let peor = -1, op = 99, total = 0;
    for (let i = 0; i < N; i++) if (falta[i] > 0) { total += falta[i]; if (cruces[i].length < op) { op = cruces[i].length; peor = i; } }
    if (peor < 0) return camino.slice();
    if (prof === 0 || Math.ceil(total / 5) > prof) return undefined;   // un toque baja como mucho 5 golpes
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
    if (r === null) return PP_COHETES.conCohetes(n, mask, need, esp, ppOptimoGrande(n, mask, need, i => ppEfecto(n, mask, esp, i), [ppVoraz(n, mask, need, () => 0.5, 0, esp).toques]).toques);   // demasiado grande: ramificación y poda (js/comun/mundos/regiones/optimo-grande.js)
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
const PP_CACHE_NIVEL = {};
function ppConstruye(g, intento, dif = false, forzada = null, conEquipo = false) {   // `forzada`: una forma concreta (ver ppNivel); `conEquipo`: mide con equipo y racha (nueva dificultad)
  const [m, l] = ppMundoDe(g), M = PP_MUNDOS[m], az = ppAzar(1000 * (m + 1) + l * 37 + 11 + intento * 7919 + (dif ? 500009 : 0));
  // el tamaño crece a lo largo del mundo, de M.lado[0] a M.lado[1] (en difícil, el grande casi desde el principio)
  const lado = ppLadoDe(M, l, dif);   // (js/comun/mundos/regiones/elecciones.js)
  let mask;
  if (forzada && forzada.length === lado) mask = forzada;
  else if (dif) { const f = ppEsJefe(g) ? [PP_FORMAS[lado][lado === 5 ? (m === 0 ? 3 : 5) : 5]] : PP_FORMAS[lado]; mask = f[Math.floor(az() * f.length)]; }   // jefe difícil: estrella o marco
  else if (m === 0 && l === 1) mask = PP_FORMAS[3][1];                         // la cruz: se revienta entera de un toque
  else if (m === 0 && l === 2) mask = PP_FORMAS[3][0];
  else if (ppEsJefe(g)) mask = (ppFormasMundo(m, lado) || PP_FORMAS[lado])[0];   // jefe: la forma estrella del mundo
  else if (ppFormasMundo(m, lado) && az() < 0.7) { const f = ppFormasMundo(m, lado); mask = f[Math.floor(az() * f.length)]; }   // las formas del mundo (conchas y peces en la Playa…)
  else { const f = PP_FORMAS[lado]; mask = f[Math.floor(az() * f.length)]; }
  const n = lado, N = n * n, mk = new Uint8Array(N), need = new Array(N).fill(0), esp = new Uint8Array(N);
  mask.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === '#') { mk[y * n + x] = 1; need[y * n + x] = 1; } }));
  // las burbujas especiales del mundo: cada vez más a lo largo del mundo. En el primer nivel del mundo solo dos de la NUEVA, para aprender
  const total = mk.reduce((a, b) => a + b, 0), sitios = [...Array(N).keys()].filter(i => mk[i]).sort(() => az() - 0.5);
  let k = 0;
  const pon = (tipo, cuantas) => { for (let c = 0; c < cuantas && k < sitios.length; c++, k++) { const i = sitios[k]; if (tipo === 'doble') need[i] = 2; else if (tipo === 'triple') need[i] = 3; else esp[i] = PP_ESP[tipo]; } };
  const extra = dif ? 0.1 : 0;
  if (l === 1 && !dif && M.nueva) pon(M.nueva, 2);
  else if (l === 1 && !dif && m === 1) pon('doble', 2);
  else for (const [tipo, [d0, d1]] of Object.entries(M.esp)) pon(tipo, Math.round(total * (d0 + extra + (d1 - d0) * (l / M.niveles))));
  ppAplicaTruco(ppTrucoDeMundo(m), { n, mk, need, esp, mr: ppMundoEnRegion(m), l, niveles: M.niveles, az, aspas: M.aspas });   // el truco de la región (js/comun/mundos/regiones/trucos.js; los sin programar no hacen nada)
  const hayEsp = esp.some(v => v);
  const espArg = hayEsp ? esp : null;
  const opt = ppOptimo(n, mk, need, 80000, espArg, m >= PP_MUNDOS_POR_REGION);   // desde la región 2, óptimo exacto también en los tableros grandes
  // el límite: el que deja pasar a quien juega normal con la probabilidad más cercana a la curva (PP_CFG.generador.tiradas partidas
  // simuladas; tarea #196: antes 40 y el primero que llegaba a la curva, y regalaba niveles)…
  // Desde el mundo 2 mide la lista (ppQuienMide, tarea #353): sus partidas, `G.tiradasLista`. Con `conEquipo` (flag `nueva-dificultad`, js/comun/partida/dificultad.js)
  // y salvo en los dos de entrada, con el equipo típico del mundo y la racha al máximo (tarea 494, ADR 269, `G.tiradasEquipo` partidas): cada
  // tirada son sus toques netos, los pagados menos los de más que dan racha y equipo
  const G = PP_CFG.generador, tiradas = [], lista = ppQuienMide(g) === 'lista', tuto = l <= 2 && !dif;
  const equipo = conEquipo && lista && !tuto ? PP_CFG.equipoTipico[m] : null;
  if (equipo) for (let k2 = 0; k2 < G.tiradasEquipo; k2++) tiradas.push(PP_LISTA_EQUIPO.toquesNetos(n, mk, need, espArg, equipo, PP_CFG.racha.max, az));
  else if (lista) for (let k2 = 0; k2 < G.tiradasLista; k2++) tiradas.push(ppVorazLista(n, mk, need, az, espArg).toques.length);
  else for (let k2 = 0; k2 < G.tiradas; k2++) tiradas.push(ppVoraz(n, mk, need, az, 0.25, espArg).toques.length);
  const obj = ppObjetivo(g, dif), pasaCon = lim => tiradas.filter(t => t <= lim).length / tiradas.length;
  let limite = ppLimiteCercano(tiradas, obj, pasaCon);
  // …y nunca con más margen sobre el mínimo del que marca ppMargen, salvo en los dos de entrada de cada mundo, que son de bienvenida
  // (tarea #196: la curva les pide el 100 % y antes solo se libraban los del Jardín). Con equipo el límite puede bajar del mínimo perfecto
  // (el equipo y la racha dan toques de más) pero no de la mejor partida de la lista con equipo
  if (!tuto) limite = Math.min(limite, opt.length + ppMargen(g, dif));
  if (!equipo) limite = Math.max(limite, opt.length + (tuto ? 2 : 0));
  // pero sin muros: si casi nadie lo pasaría, un toque más hasta llegar al suelo (más bajo en los difíciles y los jefes)…
  const suelo = lista ? 0.35 : ppEsDificil(g) || ppEsJefe(g) || dif ? 0.15 : 0.25;   // la lista, sin muros por debajo del 35 %
  while (pasaCon(limite) < suelo && limite < opt.length + 4) limite++;
  // …y quien no se despista nunca tiene que poder: tantos toques como su mejor partida (tarea #196: el Difícil 1-04 y el 7-02 no
  // los pasaba ni el perfil listo del robot de dificultad); con equipo, la mejor de las partidas de la lista con equipo
  let mejor = equipo ? Math.min(...tiradas) : Infinity;
  if (!equipo) for (let k2 = 0; k2 < G.listas; k2++) mejor = Math.min(mejor, ppVoraz(n, mk, need, az, 0, espArg).toques.length);
  limite = Math.max(limite, mejor, 1);   // con equipo, los toques netos pueden salir a 0 en un tablero muy pequeño: nunca menos de 1
  const pasa = pasaCon(limite);
  return { g, dif, mundo: m, l, lado: n, mask: mk, need, esp: espArg, opt, limite, pasa, amigos: !dif && M.amigos.includes(l) ? 1 : 0,
    equipo, jefe: ppEsJefe(g), dificil: ppEsDificil(g), tutorial: !dif && ((m === 0 && l <= 2) || (m > 0 && l === 1)) };
}
// NIVELES DUELO (Daniel, 30-10-2026: «es demasiado fácil incluso en difícil», y eligió la mezcla): los niveles difíciles (uno de
// cada cinco) y los jefes son un DUELO NIM contra el rival del mundo, en la forma de tablero del nivel: por turnos, cada uno
// revienta las que quiera de UNA fila y pierde quien revienta la última (js/comun/nim/nimnivel.js). El rival juega perfecto salvo cuando
// se despista (`fallo`), cada vez menos de un mundo a otro; el jefe es el CEO. Las burbujas son todas normales.
const PP_RIVALES = ['bunny', 'becario', 'lola', 'cofre', 'becario', 'ceo', 'bunny', 'lola', 'cofre', 'ceo'];
const ppEsNim = g => ppEsDificil(g) || ppEsJefe(g);
// el rival del jefe del mundo m: el jefazo de su región si m es el último mundo de ella (el CEO espacial en la región 1), si no el CEO
function ppRivalJefe(m) { const r = ppRegionDeMundo(m); return (r && r.ultimo && r.region.jefazo) || 'ceo'; }
function ppNivelNim(g, dif) {
  const [m, l] = ppMundoDe(g), M = PP_MUNDOS[m], az = ppAzar(7000 * (m + 1) + l * 53 + (dif ? 900001 * dif : 0)), jefe = ppEsJefe(g);
  const lado = Math.min(6, Math.max(4, M.lado[1] - (jefe ? 0 : 1) + (dif ? 1 : 0)));   // el difícil, un poco más pequeño que el jefe
  const f = (ppFormasMundo(m, lado) || PP_FORMAS[lado]), regla = ppDcRegla(m, jefe);   // con el flag 'duelos-cruz' (js/comun/nim/duelo-cruz.js)
  const mask = regla && regla !== 'filas' ? ppDcForma(m, az) : jefe ? f[0] : f[Math.floor(az() * f.length)];
  const n = mask.length, N = n * n, mk = new Uint8Array(N), need = new Array(N).fill(0);
  mask.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === '#') { mk[y * n + x] = 1; need[y * n + x] = 1; } }));
  // Daniel (31-10-2026: «son muy difíciles»): al principio el rival falla casi siempre y endurece mundo a mundo hasta el CEO
  let fallo = jefe ? Math.max(0.05, 0.6 - 0.11 * m) : Math.max(0.1, 0.8 - 0.13 * m);
  if (dif === 2) fallo = 0.02;   // pesadilla: el rival casi nunca se equivoca
  else if (dif) fallo = Math.max(0.02, fallo * 0.5);
  return { g, dif, mundo: m, l, lado: n, mask: mk, need, esp: null, opt: [], limite: 99, pasa: 1, amigos: 0, jefe, dificil: !jefe, tutorial: false,
    nim: ppNimDe(jefe ? ppRivalJefe(m) : PP_RIVALES[m % PP_MUNDOS_POR_REGION], fallo, regla, m, dif) };
}
// lo del duelo: el rival y su `fallo`; con los duelos nuevos, además su regla y cuántas jugadas ve (`vista`)
function ppNimDe(rival, fallo, regla, m, dif) {
  return regla ? { rival, fallo, regla, vista: ppDcVista(rival, m, dif) } : { rival, fallo };
}
// MODO PESADILLA (Daniel, 31-10-2026: «muy difícil, con fondo rojo, con el modo de juego del primer boceto»): se abre al ganar el
// difícil de un mundo. Es el «Lights Out» del primer prototipo: tocar una burbuja le da la vuelta a ella y a sus cuatro vecinas (las
// levantadas se hunden y LAS HUNDIDAS VUELVEN A SUBIR); hay que dejarlas todas hundidas. Sin burbujas especiales. El tablero se
// desordena desde el resuelto con `k` toques distintos, así que siempre tiene solución con esos k (las 3 estrellas) y el límite deja
// uno de margen (dos en el primero de cada cinco). Los difíciles y el jefe siguen siendo duelos, con el rival casi perfecto.
// `dif`: 0 fácil, 1 difícil, 2 pesadilla. La clave del nivel lleva delante 'd' (difícil) o 'p' (pesadilla).
const ppPrefijo = dif => (dif === 2 ? 'p' : dif ? 'd' : '');
function ppNivelPesadilla(g) {
  const [m, l] = ppMundoDe(g), M = PP_MUNDOS[m], az = ppAzar(31000 * (m + 1) + l * 101 + 7), jefe = ppEsJefe(g);
  const lado = Math.min(6, Math.max(4, M.lado[1] - (l <= 7 ? 1 : 0)));
  const f = ppFormasMundo(m, lado) || PP_FORMAS[lado];
  const mask = f[Math.floor(az() * f.length)];
  const n = lado, N = n * n, mk = new Uint8Array(N), up = new Array(N).fill(0);
  mask.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === '#') mk[y * n + x] = 1; }));
  const celdas = [...Array(N).keys()].filter(i => mk[i]).sort(() => az() - 0.5);
  const k = Math.min(Math.floor(celdas.length / 2), 3 + Math.floor(l / 3) + m);   // cuántos toques hacen falta: crece con el nivel y el mundo
  const opt = celdas.slice(0, k);
  for (const t of opt) for (const j of ppCruz(n, mk, t)) up[j] ^= 1;
  if (!up.some(v => v)) { const t = celdas[k]; opt.push(t); for (const j of ppCruz(n, mk, t)) up[j] ^= 1; }
  const limite = opt.length + (l % 5 === 1 ? 2 : 1);
  return { g, dif: 2, mundo: m, l, lado: n, mask: mk, need: up, esp: null, opt, limite, pasa: 1, amigos: 0, jefe, dificil: ppEsDificil(g), tutorial: false, lo: true };
}
// la solución de un tablero «Lights Out» desde cualquier estado (para la pista y los amigos tras un martillo o una bomba): eliminación
// de Gauss con XOR sobre las burbujas de la forma. null si ese estado ya no tiene solución.
function ppResuelveLO(n, mask, up) {
  const vars = [...Array(n * n).keys()].filter(i => mask[i]), idx = new Map(vars.map((v, k) => [v, k])), V = vars.length;
  const filas = vars.map(i => { const r = new Uint8Array(V + 1); for (const t of ppCruz(n, mask, i)) r[idx.get(t)] = 1; r[V] = up[i] ? 1 : 0; return r; });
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
// la huella de un tablero: dos niveles con la misma se ven y se juegan igual
const ppHuella = d => d.lado + '|' + d.mask.join('') + '|' + d.need.join('') + '|' + (d.esp ? d.esp.join('') : '');
// las huellas de los niveles de pop-it anteriores del mismo mundo y modo (los duelos y la pesadilla van aparte)
function ppHuellasAntes(g, dif) {
  const [m] = ppMundoDe(g), vistas = new Set();
  for (let k = ppInicioMundo(m); k < g; k++) if (!ppEsNim(k)) vistas.add(ppHuella(ppNivel(k, dif)));
  return vistas;
}
// De los intentos se queda el que más se acerca a la curva, pero NUNCA un tablero que ya ha salido antes en ese mundo (Daniel,
// 17-11-2026: en el Jardín, sin burbujas especiales, el 1 era igual al 3 y el 2 al 4). Si todos los intentos están repetidos,
// va probando una a una las formas del mundo, las de siempre y las de reserva (PP_FORMAS_EXTRA) hasta dar con una nueva.
function ppNivelNuevo(g, dif, vistas, conEquipo) {
  const [m] = ppMundoDe(g), lado = ppConstruye(g, 0, dif, null, conEquipo).lado;
  const formas = ppFormasNuevo(m, lado);
  for (let k = 0; k < formas.length; k++) { const d = ppConstruye(g, k, dif, formas[k], conEquipo); if (!vistas.has(ppHuella(d))) return d; }
  return null;
}
// Con la nueva dificultad (flag `nueva-dificultad`, js/comun/partida/dificultad.js) el generador mide con equipo y racha: sus niveles son otros y van en la caché
// aparte (clave con `e`), para que abrir o cerrar el flag no mezcle los de un modo con los del otro
function ppNivel(g, dif = false) {
  const conEquipo = ppNuevaDificultad(), clave = (conEquipo ? 'e' : '') + ppPrefijo(dif) + g + (ppEsNim(g) && ppDcActivo() ? 'x' : '');   // los duelos nuevos, aparte: el flag cambia sin recargar
  if (PP_CACHE_NIVEL[clave]) return PP_CACHE_NIVEL[clave];
  if (ppEsNim(g)) return (PP_CACHE_NIVEL[clave] = ppNivelNim(g, dif));
  if (dif === 2) return (PP_CACHE_NIVEL[clave] = ppNivelPesadilla(g));
  const el = ppEleccion(g, dif, conEquipo);   // región 2: la elección ya guardada (regiones/elecciones.js): solo se construye ese candidato
  if (el) return (PP_CACHE_NIVEL[clave] = ppNivelElegido(g, dif, conEquipo, el));
  const obj = ppObjetivo(g, dif), intentos = obj >= 1 ? 1 : 6, vistas = ppHuellasAntes(g, dif);
  let mejor = null, repetido = null;
  for (let k = 0; k < intentos; k++) {
    const d = ppConstruye(g, k, dif, null, conEquipo);
    if (vistas.has(ppHuella(d))) { repetido = repetido || d; continue; }
    if (!mejor || Math.abs(d.pasa - obj) < Math.abs(mejor.pasa - obj)) mejor = d;
  }
  return (PP_CACHE_NIVEL[clave] = mejor || ppNivelNuevo(g, dif, vistas, conEquipo) || repetido);
}
// el primer nivel global de un mundo
function ppInicioMundo(m) { let g = 0; for (let k = 0; k < m; k++) g += PP_MUNDOS[k].niveles; return g; }

;
// Fans of Pop · ESTILO POR MUNDO (dominio): qué burbujas y qué bandeja tiene cada mundo (tarea #110). La muestra es la Pastelería:
// burbujas de macaron sobre un tablero de galleta; la Heladería, bolas de helado sobre vainilla; el Jardín prueba el botón de silicona con caritas variadas. Todo son datos congelados y funciones puras (sin reloj, azar, SAVE ni dibujo): el
// dibujo lo hacen pintar.js y bandeja.js. Siempre activo (flag retirado el 01-12-2026).
'use strict';
// Por índice del mundo en PP_MUNDOS (datos en js/regiones/): 0 = Jardín, 1 = Pastelería, 2 = Heladería. Un mundo sin entrada se pinta como siempre.
// `caritas`: dónde va la cara ('tapa' del macaron, visto de lado; 'centro' del botón, visto desde arriba) y si cada burbuja lleva
// una cara distinta (js/comun/dibujo/caritas-variadas.js) o todas la misma; `tintaPulsada`, el color claro de la cara sobre el botón pulsado;
// `propia`, que el dibujo de la burbuja ya trae su cara y el juego no pinta ninguna encima.
const PP_ESTILO_MUNDO = Object.freeze({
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
const PP_ESTILO_DEFECTO = Object.freeze({ burbuja: null, bandeja: null, material: null, panel: null, caritas: null, relieve: false });

// El estilo del mundo (su índice en PP_MUNDOS) si tiene entrada; si no, el de siempre
function ppEstiloDe(mundo) {
  if (!Object.hasOwn(PP_ESTILO_MUNDO, mundo)) return PP_ESTILO_DEFECTO;
  return PP_ESTILO_MUNDO[mundo];
}

// El nombre del dibujo de una burbuja: `estado` es 'arriba', 'abajo' o 'doble'. Sin estilo de burbuja, el de siempre ('b-rosa-arriba').
// La doble aún no tiene dibujo propio en ningún estilo: sale la de siempre.
function ppSpriteDeEstilo(estilo, color, estado) {
  const propia = estilo && estilo.burbuja && estado !== 'doble';
  return (propia ? 'bm-' + estilo.burbuja + '-' : 'b-') + color + '-' + estado;
}

// El estilo del tablero que se está jugando: el de su mundo (T.d.mundo); un tablero sin nivel (portada, duelos) va como siempre
function ppEstiloDeTablero(T) {
  return ppEstiloDe(T && T.d ? T.d.mundo : -1);
}

// Qué bandeja lleva el tablero (dominio): `idPuesta` es la bandeja que lleva puesta el jugador. Una comprada manda siempre (la
// pagó): 'comprada'. Con la de siempre ('arcoiris') y un mundo con material (la galleta de la Pastelería): 'material'; con uno que pide relieve (el Jardín): 'relieve'. Si no, null.
function ppBandejaParaTablero(estilo, idPuesta) {
  if (idPuesta && idPuesta !== 'arcoiris') return 'comprada';
  if (estilo && estilo.material) return 'material';
  return estilo && estilo.relieve ? 'relieve' : null;   // con relieve, también el tablero cuadrado se dibuja (no vale la foto plana)
}

;
// Fans of Pop · REPARTO DE LOS DIBUJOS EN TANDAS (dominio, tarea 153, ADR 262): qué dibujos de img-liso/ se piden primero (los que hacen falta para
// la portada, el camino y jugar el mundo del jugador y el siguiente) y cuáles van por detrás (el resto), y cuándo un punto de entrada
// (un nivel de otro mundo, el álbum, el perfil, la Feria…) puede abrirse o tiene que esperar. Lógica pura: sin pantalla, sin guardado,
// sin reloj ni red; recibe el mundo y las listas (js/comun/partida/carga-dibujos.js las junta y pide los dibujos).
// `c` (el contexto): { fondos: fondo de cada mundo, por su índice · flotantes: los comunes · flotaMundo: { fondo: [flotantes del mundo] } ·
// estilos: { índice de mundo: estilo de sus burbujas (bm-<estilo>-*) } · animales: sl-* de los Animales del álbum · perfil: arte del perfil }.
'use strict';
const PP_CARGA_REPARTO = (() => {
  const MUNDO = 'mundo:';
  const grupoMundo = m => MUNDO + m;
  const esMundo = g => g.startsWith(MUNDO);
  const numeroDe = g => Number(g.slice(MUNDO.length));
  const dedupe = lista => [...new Set(lista)];

  // el mundo en el que va el jugador al arrancar, por su camino guardado (`run`): sin camino válido, el primero (JUGAR empieza ahí)
  function mundoDeRun(run, mundoDe, total) {
    if (!run || run.v !== 2 || !Number.isInteger(run.nivel) || run.nivel < 0) return 0;
    return mundoDe(Math.min(run.nivel, total - 1))[0];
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
  // los grupos de un dibujo: 'comun' (siempre), 'mundo:N' (el fondo, las flotantes y las burbujas de estilo de ese mundo), 'fondos' (los
  // de todos los mundos: los muestran la Memoria y el perfil), 'animales', 'feria' y 'perfil'
  function gruposDe(k, c) {
    const i = c.fondos.indexOf(k);
    if (i >= 0) return [grupoMundo(i), 'fondos'];
    if (k.startsWith('bm-')) return mundosDeEstilo(k, c).map(grupoMundo);
    if (k.startsWith('f-') && !c.flotantes.includes(k)) return mundosDeFlotante(k, c).map(grupoMundo);
    if (c.animales.includes(k)) return ['animales'];
    if (k.startsWith('fe-')) return ['feria'];
    if (c.perfil.includes(k) && !k.startsWith('sl-')) return ['perfil'];
    return ['comun'];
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
  return Object.freeze({ grupoMundo, mundoDeRun, mundosPrimera, gruposDe, reparte, clavesDe, estado });
})();

;
// Fans of Pop · LA CARGA DE LOS DIBUJOS EN DOS TANDAS (tarea 153, ADR 262). Se ejecuta nada más tener los mundos (js/comun/mundos/niveles.js) y el
// guardado, mucho antes que principal.js, y pide ya los dibujos de img-liso/ mientras el resto del código aún baja:
//  · la PRIMERA tanda es lo de la portada, el camino, los compañeros y Animales y jugar el mundo del jugador y el siguiente: la splash de core espera solo a esta
//    (ppArranque, ADR 091 y tarea #130: nunca se ven dibujos de repuesto);
//  · la SEGUNDA va por detrás, al acabar la primera: los fondos, flotantes y burbujas de estilo de los demás mundos, el arte del perfil
//    y la Feria.
// Quien abre algo que usa dibujos de la segunda (un nivel de otro mundo, los fondos del perfil o de la Memoria…) pregunta antes con
// PP_CARGA.espera(grupos, siga): si aún no han llegado, sale un aviso corto y `siga` corre cuando lleguen; si alguno no llegó ni al
// segundo intento, el aviso de fallo con REINTENTAR (como la splash). El reparto es puro: js/comun/partida/carga-reparto.js.
'use strict';
const PP_CARGA = (() => {
  const R = PP_CARGA_REPARTO, falladas = new Set();
  let ctx = null, primera = null, todas = null, fallo = false;
  const pend = new Set();   // las esperas vivas: { grupos, siga, descarta, pantalla }

  // las listas que el reparto necesita, juntadas de lo que ya hay cargado (PP_ESTILO_MUNDO: qué burbujas de estilo lleva cada mundo)
  function contexto() {
    if (ctx) return ctx;
    const estilos = {};
    for (const i of Object.keys(PP_ESTILO_MUNDO)) if (PP_ESTILO_MUNDO[i].burbuja) estilos[i] = PP_ESTILO_MUNDO[i].burbuja;
    ctx = { fondos: PP_MUNDOS.map(M => M.fondo), flotantes: PP_FLOTANTES, flotaMundo: PP_FLOTA_MUNDO, estilos, animales: PP_ANIMALES_CON_DIBUJO.map(k => 'sl-' + k), perfil: PP_IMG_PERFIL };
    return ctx;
  }
  const anota = faltan => { faltan.forEach(k => falladas.add(k)); return faltan; };

  // pide la primera tanda ya y, al acabar, la segunda. Devuelve la promesa de la primera (los que no llegaron; vacía si todo fue bien).
  // Solo arranca una vez: ppArranque la vuelve a pedir y recibe la misma, ya en marcha. `nueva` crea cada imagen (los tests, una de mentira)
  function arranca(nueva = () => new Image(), mundo = null) {
    if (primera) return primera;
    const m = mundo === null ? R.mundoDeRun(SAVE.run, ppMundoDe, PP_TOTAL_NIVELES) : mundo;
    const tandas = R.reparte(PP_LISTA_IMG, contexto(), m);
    primera = ppCargaImagenes(nueva, tandas.primera).then(anota);
    todas = primera.then(f1 => ppCargaImagenes(nueva, tandas.segunda).then(anota).then(f2 => [...f1, ...f2]));
    return primera;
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
  const claves = grupos => R.clavesDe(PP_LISTA_IMG, contexto(), grupos);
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
    todas.then(() => alLlegar(e));
    return true;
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
  return Object.freeze({ arranca, espera, cuando, cancela, vigila, deMundo });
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
// PP_MUNDOS[m].amigos (datos en js/regiones/): el Jardín da Becario, CrazyBunny y Cofre; la Pastelería, una COPIA al azar de uno que ya
// tienes (`copia`, como el cofre de estrellas) y el CEO; del mundo 3 al 10, el compañero de su tema, con el Astronauta al final; del 11 al 20, el de cada mundo de la región 2.
// Antes el Jardín y la Pastelería sacaban al azar entre los que faltaban y se llevaban los de otros mundos (el Astronauta salía en el 2).
const PP_RESCATES = Object.freeze([['becario', 'bunny', 'cofre'], ['copia', 'ceo'], ['copito'], ['medusa'], ['algodon'], ['nubecita'], ['hada'], ['sirena'], ['maneki'], ['astro'],
  ['pulguita'], ['zorroguadana'], ['gatitollovido'], ['zombifresa'], ['foquito'], ['ambrosia'], ['templete'], ['nubeolimpica'], ['pocioncita'], ['reyconejo']]);   // del mundo 11 al 20: la región 2 (nivel 7 de cada uno; solo salen donde existe: js/comun/mundos/regiones/r02-valle-arcoiris.js)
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
  const T = { d, tipo: d.jefe ? 'jefe' : 'sala', n, mask: d.mask, esp: PP_CAMALEON.copia(d.esp || null), nim: null, lo: !!d.lo, up: Uint8Array.from(d.need), sol: new Set(d.opt), slimes: {}, trampas: new Set(), miel: new Set(),
    toques: 0, pops: 0, pista: null, combo: 0, gratis: 0, mano: false, hecho: false, minimo: d.opt.length, limite: d.limite };
  // el amigo atrapado vive en una burbuja levantada (se ve dentro); siempre el mismo sitio para el mismo nivel
  if (d.amigos) {
    // `fx.atrapables`: los de rescate que aún no tienes en la colección (js/comun/coleccion/coleccion.js)
    const libres = fx.atrapables || PP_SLIME_IDS.filter(id => !fx.equipo.includes(id));
    const sitios = [...T.up.keys()].filter(i => T.up[i]), a = ppAtrapado(d, fx, libres);   // la lista fija (PP_RESCATES)
    if (a && sitios.length) { T.slimes[sitios[(d.g * 7) % sitios.length]] = a.id; T.rescateCopia = a.copia; }
  }
  if (fx.pista) ppPista(T);
  return T;
}
// lo que revienta tocar i (con las de hielo y las conchas de los mundos 3 a 6: ppEfecto en niveles.js)
const ppVecinas = (T, i) => ppEfecto(T.n, T.mask, T.esp, i);
function ppResuelto(T) { for (let i = 0; i < T.up.length; i++) if (T.up[i]) return false; return true; }
// las estrellas: 3 con el mínimo posible de toques, 2 a medio camino entre el mínimo y el límite, 1 si lo pasas justo
// (con el Imán de estrellas, T.iman, la 3.ª pide menos: js/comun/coleccion/habilidades.js); en un nivel duelo (js/comun/nim/nimnivel.js): 3 sin ningún error,
// 2 con uno, 1 con más
function ppEstrellas(T) { if (T.nim && T.nim.barra) return PP_DUELO_ESTRELLAS.estrellas(T.nim.barra); if (T.nim) return 3 - Math.min(2, T.nim.errores); return PP_HAB.estrellas(T.toques, T.minimo, T.limite, T.iman || 0); }
// con cohetes el orden importa (js/comun/dibujo/cohetes.js): la pista es el primer toque de la solución, el que no levanta nada; sin ellos, uno al azar
const ppSolEnOrden = T => PP_COHETES.hay(T.esp) || PP_CAMALEON.hay(T.esp);   // (y con las aspas camaleón, que cambian de cara con cada toque: regiones/camaleon.js)
function ppPista(T) { const s = [...T.sol]; T.pista = s.length ? s[ppSolEnOrden(T) ? 0 : Math.floor(Math.random() * s.length)] : null; }
// un toque. `slime` = lo da un amigo (no cuenta ni rompe el combo). Devuelve qué ha pasado para partida.js:
// pops (las que han reventado), grietas (las dobles que pasan a normales), subes (las que levanta un cohete), si está resuelto y si se
// han acabado los toques.
function ppToca(T, i, slime = false) {
  if (T.hecho || !T.mask[i]) return null;
  if (T.lo) return ppTocaLO(T, i, slime);   // modo pesadilla
  // los toques gratis de un compañero (`slime`) apagan los cohetes: revientan sin levantar su fila (Hada, tarea 349; js/comun/dibujo/cohetes.js)
  const { pops, grietas, subes } = PP_COHETES.aplica(T.n, T.mask, T.esp, T.up, ppVecinas(T, i), slime);
  let libre = slime;
  if (!slime) { PP_CAMALEON.tras(T.n, T.mask, T.esp, null, T.miel); if (T.gratis > 0) { T.gratis--; libre = true; } else T.toques++; }   // cada toque del jugador da la vuelta a las aspas camaleón
  T.pops += pops.length;
  const golpes = pops.length + grietas.length;
  if (!slime) T.combo = golpes >= 3 ? T.combo + 1 : 0;
  T.hecho = ppResuelto(T);
  // lo que falta, con el mínimo de toques: para la pista de Lola, la manita y los amigos que saltan
  T.sol = new Set(T.hecho ? [] : ppOptimo(T.n, T.mask, Array.from(T.up), 80000, T.esp));
  if (T.pista !== null && (!T.sol.has(T.pista) || (ppSolEnOrden(T) && T.pista !== [...T.sol][0]))) T.pista = null;
  const sinToques = !T.hecho && T.toques >= T.limite && T.gratis === 0;
  return { pops, grietas, subes, castigo: 0, hecho: T.hecho, libre, slime, golpes, sinToques };
}
// MODO PESADILLA («Lights Out», el primer boceto): tocar le da la vuelta a la burbuja y a sus vecinas; las hundidas vuelven a subir.
// La solución que queda se lleva al día como en el prototipo: tocar una de la solución la quita; tocar otra, la añade.
function ppTocaLO(T, i, slime) {
  const pops = [], subes = [];
  for (const j of ppCruz(T.n, T.mask, i)) { T.up[j] ^= 1; (T.up[j] ? subes : pops).push(j); }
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
// Fans of Pop · MONEDERO (fase 2 de los mundos, 30-10-2026): los CORAZONES que se recargan solos (como Candy Crush: 5, uno
// cada 30 minutos, se pierde uno al fallar un nivel), las MONEDAS (la moneda ganada: solo sale de jugar y nunca se vende,
// ADR 004), los COFRES de premio y lo que se compra con monedas: llenar los corazones y los HUECOS extra del equipo.
// Todo vive en SAVE (no en el camino): empezar de nuevo no devuelve corazones ni quita lo comprado.
'use strict';
// --- corazones ---
// pone al día los corazones según el tiempo que ha pasado (también con el juego cerrado) y dice cuántos hay; con corazones
// infinitos (js/comun/tienda/ofertas.js), siempre llenos mientras duran
function ppVidas() { return ppInfinitas() ? PP_CFG.vida : ppVidasPropias(); }
// los corazones de siempre, sin contar los infinitos (el regalo de Lola los mira con infinitos, tarea 410)
function ppVidasPropias() {
  const ahora = Date.now(), max = PP_CFG.vida, cada = PP_CFG.recarga;
  if (SAVE.vidas >= max) { SAVE.vidaT = ahora; return SAVE.vidas; }
  if (!SAVE.vidaT || SAVE.vidaT > ahora) SAVE.vidaT = ahora;   // reloj cambiado hacia atrás: se cuenta desde ahora
  const n = Math.floor((ahora - SAVE.vidaT) / cada);
  if (n > 0) { SAVE.vidas = Math.min(max, SAVE.vidas + n); SAVE.vidaT = SAVE.vidas >= max ? ahora : SAVE.vidaT + n * cada; ppGuarda(); }
  return SAVE.vidas;
}
// milisegundos hasta el siguiente corazón (0 si están todos)
function ppFaltaVida() { return ppVidas() >= PP_CFG.vida ? 0 : Math.max(0, SAVE.vidaT + PP_CFG.recarga - Date.now()); }
const ppReloj = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
// corazones infinitos: hasta cuándo (SAVE.infinitas, ms); se compran con perlas o vienen en ofertas y en el pase
const ppInfinitas = () => (SAVE.infinitas || 0) > Date.now();
// los ms que les quedan (0 si no hay)
const ppInfinitasQueda = () => Math.max(0, (SAVE.infinitas || 0) - Date.now());
function ppDaInfinitas(min) { SAVE.infinitas = Math.max(Date.now(), SAVE.infinitas || 0) + min * 60000; ppGuarda(); }
// `guardaRacha`: la racha sigue (Racha a salvo de los compañeros, js/comun/mundos/habilidades-niveles.js)
function ppPierdeVida(guardaRacha = false) {
  if (!guardaRacha) SAVE.racha = PP_PRESION.bajaRacha(SAVE.racha);   // perder un corazón baja la racha un escalón (js/comun/partida/presion.js, tarea #186)
  if (ppInfinitas()) { ppGuarda(); return; }
  const lleno = ppVidas() >= PP_CFG.vida;
  SAVE.vidas = Math.max(0, SAVE.vidas - 1);
  if (lleno) SAVE.vidaT = Date.now();   // el reloj de la recarga empieza al perder el primero
  ppGuarda();
}
function ppSumaVida(n) { ppVidasPropias(); SAVE.vidas = Math.min(PP_CFG.vida, SAVE.vidas + n); ppGuarda(); }
// los corazones que ya ha dado hoy la Caja de botín (tarea #236): solo da PP_CFG.cofreVidasDia al día; el contador se pone a cero cada día
function ppCofreVidasHoy() { if (SAVE.cofreDia !== ppHoy()) { SAVE.cofreDia = ppHoy(); SAVE.cofreHoy = 0; } return SAVE.cofreHoy; }
// `extra`: corazones de más al día (el Premio doble a 5 estrellas da uno más, tarea #294)
const ppCofreDaVida = (extra = 0) => ppVidas() < PP_CFG.vida && ppCofreVidasHoy() < PP_CFG.cofreVidasDia + extra;
// --- monedas ---
function ppCobra(precio) { if (SAVE.monedas < precio) return false; SAVE.monedas -= precio; ppGuarda(); return true; }
function ppLlenaVidas() { if (ppVidas() >= PP_CFG.vida || !ppCobra(PP_CFG.precioVidas)) return false; SAVE.vidas = PP_CFG.vida; SAVE.vidaT = Date.now(); ppGuarda(); return true; }
// --- huecos del equipo: 3 de serie y hasta 3 más comprados (nunca más que amigos haya), cada uno más caro ---
const ppHuecos = () => PP_CFG.equipo + (SAVE.huecos || 0);
const ppHuecosMax = () => Math.min(PP_CFG.huecosMax, PP_SLIME_IDS.length);
const ppPrecioHueco = () => (ppHuecos() < ppHuecosMax() ? PP_CFG.precioHueco[SAVE.huecos || 0] : null);
function ppCompraHueco() { const p = ppPrecioHueco(); if (p === null || !ppCobra(p)) return false; SAVE.huecos = (SAVE.huecos || 0) + 1; ppGuarda(); return true; }
// --- el premio de un nivel superado ---
// Monedas solo por lo NUEVO (para que repetir los primeros niveles no dé monedas sin fin): la primera vez que lo pasas y cada
// estrella que mejora tu récord en ese nivel. Cada PP_CFG.cofreCada estrellas de récord, un cofre; cada jefe nuevo, un cofre grande.
// `clave`: el nivel global (y 'd' delante en difícil, que da el doble: `x`).
function ppPremioNivel(clave, estrellas, jefe, x = 1) {
  const antes = SAVE.mejor[clave] || 0, nuevo = !(clave in SAVE.mejor);
  const p = { monedas: 0, cofre: 0 };
  if (nuevo) p.monedas += (jefe ? PP_CFG.monedas.jefe : PP_CFG.monedas.nivel) * x;
  if (estrellas > antes) { p.monedas += (estrellas - antes) * PP_CFG.monedas.estrella * x; SAVE.mejor[clave] = estrellas; }
  else if (nuevo) SAVE.mejor[clave] = estrellas;
  const total = Object.values(SAVE.mejor).reduce((a, b) => a + b, 0);
  // `p.cofresAbiertos`: cuántos cofres de estrellas se han abierto ahora (cada uno da un compañero: js/comun/coleccion/companeros-vias.js)
  while (Math.floor(total / PP_CFG.cofreCada) > SAVE.cofres) { SAVE.cofres++; p.cofresAbiertos = (p.cofresAbiertos || 0) + 1; p.cofre += PP_CFG.cofre[0] + Math.floor(Math.random() * (PP_CFG.cofre[1] - PP_CFG.cofre[0] + 1)); }
  if (nuevo && jefe) { p.cofre += PP_CFG.cofreJefe * x; p.perlas = PP_CFG.perlas.jefe; ppPerlas(p.perlas, 'jefe', 'jefe:' + clave); }
  if (p.monedas && typeof ppEnEquipo === 'function' && ppEnEquipo('maneki')) p.monedas = Math.round(p.monedas * (1 + ppFxDe('maneki').monedas));   // el Gatito de la suerte
  SAVE.monedas += p.monedas + p.cofre; ppGuarda();
  return p;
}
// --- salir a media partida cuesta un corazón (si ya has tocado algo), también cerrando el juego: así no se esquiva perder ---
// en los niveles gratis de una partida nueva (1 a 3, js/comun/pantallas/primeros-pasos-juego.js) salir no cuesta, así que tampoco se marca: recargar ahí
// no quita el corazón ni lo avisa (tarea #185)
function ppMarcaDentro(si) { si = si && !ppPrimerosGratis(); if (!!SAVE.dentro === si) return; SAVE.dentro = si; ppGuarda(); }
// al abrir el juego: true si se cerró a media partida y ha costado un corazón (entonces se avisa: tarea #185); con infinitos no cuesta
function ppRevisaDentro() { if (!SAVE.dentro) return false; SAVE.dentro = false; const cuesta = !ppInfinitas(); ppPierdeVida(); return cuesta; }

;
// Fans of Pop · PRECIOS HONESTOS (dominio puro; tarea #177, Pepins 19-11-2026). Sin SAVE, reloj, DOM ni textos: entran los packs,
// las ayudas y las ofertas de PP_CFG (js/comun/partida/ajustes.js) y salen cifras en euros. Dos reglas para no exagerar nunca:
// · «≈ X €» junto a un precio en perlas: la perla al precio del pack MÁS CARO por perla (el de 10), así nunca parece más barato.
// · «Lo que trae vale X €» de una oferta: la perla al precio del pack MÁS BARATO por perla, los corazones infinitos al minuto más
//   barato y el total redondeado hacia abajo a 10 céntimos, así el valor nunca es más alto que lo que costaría por separado.
// Sustituye al precio tachado inventado y al «-80 %» (informe de los probadores, docs/pop/probadores-2026-11-19/5-cobrar.md).
'use strict';
const PP_PRECIOS = (() => {
  // '4,49 €' → 4.49 (null si no se entiende)
  function euros(texto) {
    const n = parseFloat(String(texto).replace(/[^\d,.]/g, '').replace(',', '.'));
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  // lo que cuesta una perla en cada pack de euros, solo los que se entienden
  const porPerla = packs => (packs || []).map(p => euros(p.precio) / p.perlas).filter(x => Number.isFinite(x) && x > 0);
  const perlaCara = packs => { const l = porPerla(packs); return l.length ? Math.max(...l) : null; };
  const perlaBarata = packs => { const l = porPerla(packs); return l.length ? Math.min(...l) : null; };
  // n perlas en euros, a lo más caro (para «≈ X €» junto a un precio); null sin packs
  function enEuros(perlas, packs) {
    const p = perlaCara(packs);
    return p === null ? null : Math.round(perlas * p * 100) / 100;
  }
  // los minutos de corazones infinitos en perlas, al minuto más barato de la tienda
  function infinitasEnPerlas(min, infinitas) {
    const l = (infinitas || []).map(o => o.perlas / o.min).filter(x => Number.isFinite(x) && x > 0);
    return min && l.length ? min * Math.min(...l) : 0;
  }
  // lo que vale en perlas el contenido de una oferta { perlas, ayudas: { k: n }, infinitas: min }
  function ofertaEnPerlas(oferta, cfg) {
    let n = oferta.perlas || 0;
    for (const k in oferta.ayudas || {}) n += oferta.ayudas[k] * ((cfg.ayudas[k] || {}).perlas || 0);
    return n + infinitasEnPerlas(oferta.infinitas, cfg.infinitas);
  }
  // el valor de una oferta en euros, a la baja (múltiplo de 0,10); null si no hay packs o si no vale más que su precio
  function valorOferta(oferta, cfg) {
    const p = perlaBarata(cfg.packs), precio = euros(oferta.precio);
    if (p === null || precio === null) return null;
    const v = Math.floor(ofertaEnPerlas(oferta, cfg) * p * 10 + 1e-9) / 10;
    return v > precio ? v : null;
  }
  // 0.9 → '0,90 €'
  const formato = n => n.toFixed(2).replace('.', ',') + ' €';
  // tarea #187 · el pack de MEJOR VALOR es un dato, no una opinión: el más barato por perla (su id; null sin packs válidos)
  function mejorValor(packs) {
    const b = perlaBarata(packs);
    const p = b === null ? null : (packs || []).find(x => euros(x.precio) / x.perlas === b);
    return p ? p.id : null;
  }
  // un lote de n de la misma cosa al `factor` del precio: lo que cuesta y las perlas que ahorras frente a n sueltas
  function lote(precio, n, factor) {
    const total = Math.round(precio * n * factor);
    return { precio: total, ahorro: precio * n - total };
  }
  // los lotes de una cosa de `precio` (cada uno { n, factor }): cuántas, lo que cuesta, lo que ahorras y el «-N %» de su etiqueta (tarea 461)
  const lotes = (precio, ls) => (ls || []).map(L => Object.assign({ n: L.n, descuento: Math.round((1 - L.factor) * 100) }, lote(precio, L.n, L.factor)));
  // «comprar solo lo que falta»: el pack más pequeño que cubre las perlas que faltan (null si ninguno llega)
  function packQueLlega(faltan, packs) {
    const l = (packs || []).filter(p => p.perlas >= faltan).sort((a, b) => a.perlas - b.perlas);
    return l.length ? l[0] : null;
  }
  // n perlas en euros al pack MÁS BARATO por perla y a la baja (múltiplo de 0,10): lo que valen, nunca más; null sin packs
  function valorPerlas(perlas, packs) {
    const p = perlaBarata(packs);
    return p === null ? null : Math.floor(perlas * p * 10 + 1e-9) / 10;
  }
  // tarea #266 · el «+N %» de un pack: cuántas perlas de más trae por el mismo dinero frente al pack más caro por perla (el de 10),
  // redondeado hacia abajo para no exagerar nunca; 0 si no trae más o no se puede calcular
  function extra(p, packs) {
    const cara = perlaCara(packs), precio = euros(p && p.precio);
    if (cara === null || precio === null) return 0;
    return Math.max(0, Math.floor((p.perlas * cara / precio - 1) * 100 + 1e-9));
  }
  return Object.freeze({ extra, valorPerlas, euros, perlaCara, perlaBarata, enEuros, ofertaEnPerlas, valorOferta, formato, mejorValor, lote, lotes, packQueLlega });
})();

;
// Fans of Pop · el MONTONCITO de dibujos (tarea 532, Pepins 03-12-2026: «x10, ¿de qué?»): cuando algo da varias de una misma cosa, su dibujo
// repetido en un montón que crece con la cantidad, para que se vea de un vistazo qué te llevas y cuánto. Lo usan los botones de comprar una
// ayuda (js/comun/tienda/ayuda-compra.js), las tarjetas x3 y x10 de la tienda (js/comun/tienda/tienda-venta.js) y la ventana de premios
// de la raid (js/modos/raid/adaptadores/ventana.js). css/ayudas.css coloca cada dibujo (.pp-monton).
// · ppMontonDibujos(n): cuántos dibujos lleva el montón de n: 1, 2, 3 (de 3 a 9) o 5 (10 o más).
// · ppMonton(dibujo, n, px): el HTML del montón de n con `dibujo` (el HTML de un icono de px de lado).
'use strict';
const ppMontonDibujos = n => (n >= 10 ? 5 : n >= 3 ? 3 : n === 2 ? 2 : 1);
function ppMonton(dibujo, n, px) {
  const d = ppMontonDibujos(n);
  return `<span class="pp-monton pp-monton-${d}" style="--m:${px}px" aria-hidden="true">${`<span>${dibujo}</span>`.repeat(d)}</span>`;
}
if (typeof module !== 'undefined') module.exports = { ppMonton, ppMontonDibujos };

;
// Fans of Pop · LA EDAD (dominio puro; tarea #254, Pepins 20-11-2026): para no enseñar ofertas con dinero a menores. Sin SAVE, reloj, DOM ni textos.
// · clasifica(año de nacimiento, año de hoy, mayoría de edad): 'adulto' o 'menor'. Solo se pregunta el AÑO, así que ante la duda es menor:
//   adulto solo si, aun habiendo nacido a final de año, ya ha cumplido la mayoría de edad.
// · decide(edad guardada, saltada): 'vende' (adulto), 'cierra' (menor, o quien dijo «Ahora no» en esta sesión) o 'pregunta' (aún no se sabe).
// Lo usa js/comun/pantallas/edad-juego.js; la puerta de adultos (core) sigue pidiendo su multiplicación al pagar, sea cual sea la respuesta.
'use strict';
const PP_EDAD = Object.freeze((() => {
  const ANIOS_MAX = 110;
  function clasifica(anio, actual, mayor = 18) {
    const a = Number(anio);
    if (!/^\s*\d{4}\s*$/.test(String(anio)) || a < actual - ANIOS_MAX || a > actual) return Object.freeze({ ok: false, error: 'anio_invalido' });
    return Object.freeze({ ok: true, edad: actual - a > mayor ? 'adulto' : 'menor' });
  }
  function decide(edad, saltada) {
    if (edad === 'adulto') return 'vende';
    return edad === 'menor' || saltada ? 'cierra' : 'pregunta';
  }
  return { clasifica, decide };
})());

;
// Fans of Pop · LA EDAD en el juego (tarea #254, Pepins 20-11-2026): la pregunta «¿En qué año naciste?» (una sola vez) y la puerta que
// deja o no vender con euros. Las reglas están en js/comun/pantallas/edad.js. En SAVE.edad solo se guarda 'menor' o 'adulto', nunca el año.
// · ppAntesDeVender(siVende, alNo): lo que lleva dinero pasa por aquí (ppCompraEuros y ppCompraPack lo hacen solos). Adulto: sigue; sin saber:
//   pregunta; menor (o «Ahora no» en esta sesión): avisa y no sigue.
// · ppVentaCerrada(): para esconder las ofertas con euros, la hucha de pago, el pase de pago y la pestaña Perlas a quien dijo ser menor.
'use strict';
let PP_EDAD_SALTADA = false;   // «Ahora no»: esta sesión se trata como menor, sin guardar nada (la próxima vez se vuelve a preguntar)
// en la app de Android (NUCLEO.nativa) no se pregunta: ahí protegen Family Link y, más adelante, la API Age Signals de Google (ADR 181)
const ppEdadDecide = () => NUCLEO.nativa ? 'vende' : PP_EDAD.decide(SAVE.edad, PP_EDAD_SALTADA);
const ppVentaCerrada = () => ppEdadDecide() === 'cierra';
function ppAntesDeVender(siVende, alNo) {
  const d = ppEdadDecide();
  if (d === 'vende') { siVende(); return; }
  if (d === 'pregunta') { ppEdadPide(siVende, alNo); return; }
  ppFlota(tr('Las compras no están disponibles para menores'), 270, 300, '#ff6ec7');
  if (alNo) alNo();
}
function ppEdadRespuesta(texto, siAdulto, alNo) {
  const r = PP_EDAD.clasifica(texto, new Date().getFullYear(), PP_CFG.edad.mayor);
  if (!r.ok) { const e = $pp('#pp-edad-error'); if (e) e.textContent = tr('Escribe un año de cuatro cifras, por ejemplo 2012.'); play('deny'); return; }
  SAVE.edad = r.edad; ppGuarda(); ppCierra();
  if (r.edad === 'adulto') siAdulto(); else if (alNo) alNo();
}
function ppEdadPide(siAdulto, alNo) {
  const t = ppAbre(`<h2>${tr('Antes de seguir')}</h2><p class="pp-sub">${tr('¿En qué año naciste?')}</p>
    <input id="pp-edad-anio" class="pp-edad-campo" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="4" aria-label="${tr('Año de nacimiento')}">
    <p id="pp-edad-error" class="pp-sub pp-edad-error"></p>
    <p class="pp-sub"><small>${tr('Así te enseñamos lo que toca. No guardamos tu año, solo si eres menor.')}</small></p>`);
  const i = $pp('#pp-edad-anio');
  t.appendChild(ppBoton(tr('ACEPTAR'), 'pp-btn', () => ppEdadRespuesta(i.value, siAdulto, alNo)));
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', () => { PP_EDAD_SALTADA = true; ppCierra(); if (alNo) alNo(); }));
  i.onkeydown = e => { if (e.key === 'Enter') ppEdadRespuesta(i.value, siAdulto, alNo); };
}

;
// Fans of Pop · TIENDA (fase 3, 30-10-2026: «la monetización de Candy Crush»): las PERLAS, la moneda de pago (como sus lingotes
// de oro), y los ANUNCIOS con premio. Todo voluntario y a precio fijo; nada con azar se paga (ADR 004).
// · Sin toques: ver un anuncio (+3 toques, una vez por intento), +5 toques con perlas (cada vez más caro) o rendirse (−1 corazón).
// · Sin corazones: el reloj, un anuncio (+1 corazón, 3 al día) o llenarlos con perlas; lo demás, plegado en «Más opciones».
// · La tienda de perlas: los paquetes con euros pasan por la ventana de compra de core (MONEDAS.compraReal: Google Play en la app,
//   Paddle en la web cuando se abra; hasta que existan los productos, avisa de que llegarán con la app). Los anuncios los pone la
//   capa común (ANUNCIOS.ver: AdMob, H5 o el nuestro de reserva); como en Swipe, de momento solo en la alfa y en desarrollo.
'use strict';
const ppHayAnuncios = () => !!(typeof NUCLEO !== 'undefined' && (NUCLEO.alfa || NUCLEO.desarrollo)) && typeof ANUNCIOS !== 'undefined';
const ppHoy = () => new Date().toISOString().slice(0, 10);
function ppAnunciosHoy() { if (SAVE.anuncioDia !== ppHoy()) { SAVE.anuncioDia = ppHoy(); SAVE.anunciosHoy = 0; } return SAVE.anunciosHoy; }
// ver un anuncio y, si se ha visto entero, dar el premio
function ppVerAnuncio(sitio, premio, siNo) {
  ANUNCIOS.ver(sitio).then(r => { if (r && r.visto) premio(); else if (siNo) siNo(); }).catch(() => { if (siNo) siNo(); });
}
const ppPerlasHtml = (n, px = 30) => `<span class="pp-precio">${ppIcono('i-perla', px, '#ffd1ec')}${n}</span>`;
// un PRECIO en perlas con sus euros debajo («≈ 0,89 €», tarea #177: las perlas son dinero de verdad). Solo para lo que se paga; los
// saldos y los premios en perlas van con ppPerlasHtml. Los euros, a lo más caro (js/comun/tienda/precios.js)
function ppPerlasPrecioHtml(n, px = 30) {
  const e = ppVentaCerrada() ? null : PP_PRECIOS.enEuros(n, PP_CFG.packs);   // un menor ve solo perlas, sin euros (tarea #254)
  return e === null ? ppPerlasHtml(n, px) : `<span class="pp-precio-e">${ppPerlasHtml(n, px)}<small class="pp-euros">≈ ${PP_PRECIOS.formato(e)}</small></span>`;
}
// un botón que se paga con perlas (si no llegan, ofrece el pack más pequeño que llega y, al comprarlo, paga; tarea #187,
// js/comun/tienda/tienda-venta.js). `vuelta`: la ventana de la que vienes, que se vuelve a abrir al decir «Ahora no» o VOLVER. Sin ella, un
// nivel parado sin toques se quedaba bloqueado. `motivo`: el del servidor para ese gasto (seguir, vidas, hueco; js/comun/tienda/perlas-libro.js).
function ppBotonPerlas(texto, precio, clase, f, vuelta = null, motivo = null) {
  const paga = () => { if (ppPerlas(-precio, motivo)) f(); else ppFaltanPerlas(precio, paga, vuelta); };
  const b = ppBoton('', clase, paga);
  b.innerHTML = `${texto} · ${ppPerlasPrecioHtml(precio, 28)}`;
  return b;
}
/* ---------- sin toques: seguir ---------- */
// la pregunta con las burbujas que quedan, en singular si es una (tarea #135)
const ppTextoQuedan = n => (n === 1 ? tr('¡Te queda 1 burbuja! ¿Sigues?') : tr('¡Te quedan {n} burbujas! ¿Sigues?', { n }));
// T.parado ya está puesto (partida.js); el corazón aún no se ha perdido.
function ppOfreceSeguir(T) {
  const quedan = T.up.reduce((a, v, i) => a + (T.mask[i] && v > 0 ? 1 : 0), 0);
  const precio = PP_CFG.perlas.seguir;   // fijo: no sube en el mismo intento (tarea #186)
  // con racha, una línea suave con lo que te da (sin avisar de pérdidas, tarea #186): js/comun/victoria/victoria-panel.js
  const racha = (SAVE.racha || 0) > 0 ? ppVicAvisoRacha() : '';
  const t = ppAbre(`<h2>${tr('¡Sin toques!')}</h2><p class="pp-sub">${ppTextoQuedan(quedan)}</p>${racha}<p class="pp-sub">${tr('Tienes:')} ${ppPerlasHtml(SAVE.perlas || 0, 26)}</p>`);
  const sigue = n => { ppCierra(); T.limite += n; T.parado = false; ppFlota(tr('+{n} toques', { n }), 270, 240, '#3a8ee6'); play('ppPremio'); };
  t.appendChild(ppBotonPerlas(tr('+{n} TOQUES', { n: PP_CFG.perlas.toquesSeguir }), precio, 'pp-btn', () => sigue(PP_CFG.perlas.toquesSeguir), () => ppOfreceSeguir(T), 'seguir'));
  ppBotonPackSinToques(t, T, sigue);   // tarea #187: Martillo + Bomba + 3 toques por euros (js/comun/tienda/tienda-venta.js)
  if (ppHayAnuncios() && !T.anuncio) t.appendChild(ppBoton(tr('VER ANUNCIO: +{n} TOQUES', { n: PP_CFG.anuncio.toques }), 'pp-btn2 pp-verde', () => { T.anuncio = true; ppVerAnuncio('pop-toques', () => sigue(PP_CFG.anuncio.toques), () => ppOfreceSeguir(T)); }));
  t.appendChild(ppBoton(tr('Rendirse'), 'pp-btn2 pp-azul', () => { ppCierra(); T.hecho = true; ppSinToques(); }));
}
/* ---------- sin corazones (tarea #246, opción B de Pepins: primero lo gratis) ---------- */
// qué va en el botón rosa grande: el anuncio si hay y quedan hoy; si no, llenar con monedas si llegan; si tampoco, ninguno (y lo
// único grande es el dorado de perlas)
const ppSinCorazonesPrincipal = (hayAnuncio, monedas, precio) => (hayAnuncio ? 'anuncio' : monedas >= precio ? 'monedas' : null);
// en `t`: el rosa (lo gratis) y el dorado (llenar con perlas, con sus euros). En `mas` (la caja de «Más opciones»): llenar con
// monedas cuando no es el rosa
function ppBotonesSinCorazones(t, mas, alLlenar, vuelta = null) {
  const quedan = PP_CFG.anuncio.vidasDia - ppAnunciosHoy();
  const prin = ppSinCorazonesPrincipal(ppHayAnuncios() && quedan > 0, SAVE.monedas, PP_CFG.precioVidas);
  if (prin === 'anuncio') t.appendChild(ppBoton(tr('VER ANUNCIO: +1 CORAZÓN ({n} hoy)', { n: quedan }), 'pp-btn', () => ppVerAnuncio('pop-vida', () => { SAVE.anunciosHoy++; ppSumaVida(1); alLlenar(); })));
  const monedas = ppBotonPrecio(tr('LLENAR'), PP_CFG.precioVidas, prin === 'monedas' ? 'pp-btn' : 'pp-btn2 pp-sec', () => { if (ppLlenaVidas()) alLlenar(); });
  if (prin === 'monedas') t.appendChild(monedas);
  t.appendChild(ppBotonPerlas(tr('LLENAR'), PP_CFG.perlas.vidas, 'pp-btn2 pp-pago', () => { SAVE.vidas = PP_CFG.vida; SAVE.vidaT = Date.now(); ppGuarda(); alLlenar(); }, vuelta, 'vidas'));
  if (prin !== 'monedas') mas.appendChild(monedas);
}
/* ---------- la tienda (con pestañas, como Candy Crush) ---------- */
// OFERTAS (pack de bienvenida, la de atasco, la hucha y el pase) · PERLAS (los paquetes con euros) · AYUDAS (con perlas, sueltas o
// de 3 en 3 más baratas) · BANDEJAS (las bonitas, con monedas). `vuelta`: la ventana a la que vuelve VOLVER (null: solo se cierra).
let PP_TIENDA_VUELTA = null, PP_TIENDA_PESTANA = 'ofertas';
function ppTienda(vuelta, pestana) {
  if (ppEdadDecide() === 'pregunta') { const sigue = () => ppTienda(vuelta, pestana); ppEdadPide(sigue, sigue); return; }   // la primera vez, la edad (tarea #254)
  const bajada = PP_TIENDA_BAJADA = ppTiendaBajada(vuelta, pestana, PP_TIENDA_PESTANA, ppTiendaBajadaAhora());   // antes de cambiar nada (reporte 31)
  ppTutorial('tienda');
  if (vuelta !== undefined) { PP_TIENDA_VUELTA = vuelta; ppTiendaOlvida(); }   // sin decir nada (al cambiar de pestaña o al repintar tras comprar) se mantiene
  if (pestana) PP_TIENDA_PESTANA = pestana;
  if (ppVentaCerrada() && PP_TIENDA_PESTANA === 'perlas') PP_TIENDA_PESTANA = 'ayudas';   // un menor no ve los packs con euros
  const t = ppAbre(`<h2>${tr('Tienda')}</h2><p class="pp-sub pp-tienda-tienes">${ppTiendaTienesHtml()}</p>`, true);   // a donde vuela lo comprado (js/comun/tienda/tienda-vuelo.js, tarea #270)
  const tabs = document.createElement('div'); tabs.className = 'pp-tabs';
  for (const [k, txt] of [['ofertas', tr('Ofertas')], ['perlas', tr('Perlas')], ['ayudas', tr('Ayudas')], ['bandejas', tr('Bandejas')]].filter(([k]) => !(k === 'perlas' && ppVentaCerrada()))) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-tab' + (PP_TIENDA_PESTANA === k ? ' pp-on' : '') + (k === 'perlas' ? ' pp-tab-perlas' : ''); b.textContent = txt;
    if (k === 'perlas') b.insertAdjacentHTML('afterbegin', ppIcono('i-perla', 20, '#ffd1ec'));   // la que más se compra, en dorado (tarea #187)
    b.onclick = () => { play('select'); ppTienda(undefined, k); }; tabs.appendChild(b);
  }
  t.appendChild(tabs); t.classList.add('pp-tienda');   // el mismo alto en todas las pestañas (css/pop.css, tarea #185)
  const caja = document.createElement('div'); caja.className = 'pp-packs'; t.appendChild(caja);
  const tarjeta = (html, f, clase = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-pack ' + clase; b.innerHTML = html; b.onclick = () => { play('select'); PP_TIENDA_BAJADA = caja.scrollTop; ppTiendaToque(b); f(); }; caja.appendChild(b); return b; };
  (PP_TIENDA_PESTANAS[PP_TIENDA_PESTANA] || ppTiendaOfertas)(tarjeta, caja);   // lo de cada pestaña: js/comun/tienda/tienda-venta.js (tarea #187) y js/comun/tienda/tienda-perlas.js (#266)
  ppBotonVolver(t, () => { const v = PP_TIENDA_VUELTA; PP_TIENDA_VUELTA = null; ppTiendaOlvida(); ppCierra(); if (v) v(); }, { tema: 'tienda' });
  caja.scrollTop = bajada;   // antes del vuelo, que sale de donde está lo comprado (tarea #268)
  ppTiendaVuela(t);   // si vienes de comprar, lo ganado vuela al «Tienes:» (tarea #270)
}
// hasta dónde se deja bajada la lista al pintar la tienda (reporte 31, tarea #268: al comprar la lupa la lista saltaba arriba). Al
// repintarla tras una compra (sin `vuelta`) sigue donde estaba (`bajada`), aunque entre medias se haya abierto otra ventana: «Te
// faltan perlas» con su pack, la compra con euros… Abierta desde fuera (con `vuelta`, aunque sea null) o en otra pestaña, arriba
const ppTiendaBajada = (vuelta, pestana, actual, bajada) => (vuelta !== undefined || (pestana && pestana !== actual) ? 0 : bajada);
// dónde está la lista: la de la tienda en pantalla si está abierta; si otra ventana ocupa su sitio, la que se apuntó al pulsar la tarjeta
let PP_TIENDA_BAJADA = 0;
function ppTiendaBajadaAhora() {
  const lista = $pp('#pp-modal').hidden ? null : $pp('#pp-tarjeta.pp-tienda .pp-packs');
  return lista ? lista.scrollTop : PP_TIENDA_BAJADA;
}
// `alAcabar`: lo que se hace cuando llegan las perlas (por defecto, repintar la tienda; tarea #187: «comprar solo lo que falta»)
function ppCompraPack(p, alAcabar = () => ppTienda()) {
  if (ppEdadDecide() !== 'vende') { ppAntesDeVender(() => ppCompraPack(p, alAcabar)); return; }   // tarea #254: menores, no
  if (ppCompraDePrueba()) { ppPerlas(p.perlas); play('ppPremio'); alAcabar(); return; }   // panel DEV (js/dev/dev.js): sin cobrar
  if (typeof MONEDAS === 'undefined') return;
  MONEDAS.compraReal(tr('{n} perlas', { n: p.perlas }), `<p>${tr('{n} perlas por {p}.', { n: p.perlas, p: p.precio })}</p>`, r => {
    if (r && r.real) { PP_SRV.arranca().then(alAcabar); return; }   // la de verdad la entrega el servidor: se le pide el saldo
    ppPerlas(p.perlas); play('ppPremio'); alAcabar();   // compra de prueba (desarrollo)
  }, p.id);
}

;
// Fans of Pop · LA PESTAÑA PERLAS DE LA TIENDA (tarea #266, Pepins 20-11-2026, boceto C «Todo junto, por secciones»): «Para ti»
// (el pack de bienvenida o el del mundo 2 mientras duren de verdad; si no, el lote de hoy), los 6 packs de perlas, los lotes
// (perlas + ayudas + corazones infinitos) y «Lo que llevas a medias» (la hucha y el pase con su progreso).
// Todo honesto (tarea #177): nada tachado; el «+N %» y el «Vale X €» se calculan (js/comun/tienda/precios.js). Un menor no llega a esta pestaña
// (ppTienda la quita, tarea #254) y cada compra pasa por la pregunta para adultos de core (MONEDAS.compraReal).
// Se carga antes de js/comun/tienda/tienda-venta.js, que la pone en PP_TIENDA_PESTANAS.
'use strict';
const PP_DIA_MS = 86400000;
const ppDiaDeHoy = () => Math.floor(Date.parse(ppHoy()) / PP_DIA_MS);
// lo que trae una oferta o un lote, para ppPremioCandyHtml y ppDaPremio
const ppLoTrae = o => ({ perlas: o.perlas, ayudas: o.ayudas, infinitas: o.infinitas });
// el título de una sección, a lo ancho de la rejilla
function ppTiendaSeccion(caja, titulo, sub = '') {
  const h = document.createElement('div'); h.className = 'pp-tienda-sec';
  h.innerHTML = `${titulo}${sub ? ` <small>${sub}</small>` : ''}`;
  caja.appendChild(h);
}
// la cinta de un pack: MEJOR VALOR (un dato) gana a RECOMENDADO (una opinión)
function ppCintaPack(p, mejor) {
  if (p.id === mejor) return `<em class="pp-cinta pp-cinta-oro">${tr('MEJOR VALOR')}</em>`;
  return p.recomendado ? `<em class="pp-cinta">${tr('RECOMENDADO')}</em>` : '';
}
/* ---------- Para ti ---------- */
// el pack con reloj que esté abierto (bienvenida antes que el del mundo 2) o null. La bienvenida, solo tras su estreno en una partida
// nueva (como en el lado del camino): si no, su reloj empezaría a contar antes de presentarla
function ppParaTiPack() {
  if (ppBienvenidaVisible() && ppPrimerosVe('oferta')) return { k: 'bienvenida', nombre: tr('Pack de bienvenida'), abre: ppVentanaBienvenidaPack };
  if (ppPackMundo2Visible()) return { k: 'mundo2', nombre: tr('Pack del mundo 2'), abre: ppVentanaPackMundo2 };
  return null;
}
// la tarjeta ancha de arriba: su cinta, el nombre, lo que trae, lo que vale y su precio
function ppTarjetaParaTi(tarjeta, cinta, nombre, o, alPulsar, nota = '') {
  const v = PP_PRECIOS.valorOferta(o, PP_CFG), vale = v === null ? '' : tr('Lo que trae vale {e}', { e: PP_PRECIOS.formato(v) });
  const pie = [vale, nota].filter(Boolean).join(' · ');
  return tarjeta(`<em class="pp-cinta pp-cinta-oro">${cinta}</em><span>${nombre}</span>${ppPremioCandyHtml(ppLoTrae(o), 30)}${pie ? `<small>${pie}</small>` : ''}<b>${o.precio}</b>`, alPulsar, 'pp-ancho pp-para-ti');
}
// la cinta cuenta hacia atrás mientras se ve: al repintar la tienda o cerrarla, la tarjeta vieja deja de verse y su reloj se para
function ppParaTiReloj(t, k) {
  const em = t && t.querySelector ? t.querySelector('.pp-cinta') : null;
  if (!em) return;
  const tic = setInterval(() => {
    if (!em.isConnected || !em.offsetParent) { clearInterval(tic); return; }
    if (ppOfertaQueda(k) <= 0) { clearInterval(tic); ppTienda(); return; }   // se acabó: la tienda se repinta sin ella
    em.textContent = tr('QUEDAN {t}', { t: ppOfertaReloj(k) });
  }, 1000);
}
// devuelve el id del lote que ya sale arriba (para no repetirlo en «Lotes») o null
function ppTiendaParaTi(tarjeta, caja) {
  const p = ppParaTiPack(), hoy = p ? null : PP_OFERTAS_R.loteDeHoy(PP_CFG.lotes, ppDiaDeHoy());
  if (!p && !hoy) return null;
  ppTiendaSeccion(caja, tr('Para ti'));
  if (p) {
    ppOfertaArranca(p.k);   // salir aquí ya es salir: empieza a contar, como en el lado del camino
    const reloj = ppOfertaReloj(p.k);
    const t = ppTarjetaParaTi(tarjeta, reloj ? tr('QUEDAN {t}', { t: reloj }) : tr('SOLO UNA VEZ'), p.nombre, PP_CFG.ofertas[p.k], p.abre, tr('Cuando se acaba, no vuelve'));
    if (reloj) ppParaTiReloj(t, p.k);
    return null;
  }
  ppTarjetaParaTi(tarjeta, tr('LOTE DE HOY'), tr(hoy.nombre), hoy, () => ppCompraLote(hoy), tr('Mañana sale otro lote'));
  return hoy.id;
}
/* ---------- packs y lotes ---------- */
function ppTiendaPacks(tarjeta, caja) {
  ppTiendaSeccion(caja, tr('Perlas'));
  const mejor = PP_PRECIOS.mejorValor(PP_CFG.packs);
  for (const p of PP_CFG.packs) {
    const destaca = p.id === mejor || p.recomendado, mas = PP_PRECIOS.extra(p, PP_CFG.packs);
    tarjeta(`${ppCintaPack(p, mejor)}${ppPerlasHtml(p.perlas, 30)}${mas > 0 ? `<small>${tr('+{n} % de perlas', { n: mas })}</small>` : ''}<b>${p.precio}</b>`, () => ppCompraPack(p), destaca ? 'pp-pack-destaca' : '');
  }
}
// un lote con euros: lo da al momento en la compra de prueba; la de verdad la entrega el servidor (tareas #242 y #244)
function ppCompraLote(L) {
  const trae = ppLoTrae(L);
  ppCompraEuros(tr(L.nombre), ppPremioCandyHtml(trae, 30), L.id, () => { ppDaPremio(trae); ppGuarda(); ppTienda(); ppPintaLateral(); }, () => ppTienda());
}
function ppTiendaLotes(tarjeta, caja, arriba) {
  const lotes = PP_CFG.lotes.filter(L => L.id !== arriba);
  if (!lotes.length) return;
  ppTiendaSeccion(caja, tr('Lotes'), tr('perlas + ayudas + corazones'));
  for (const L of lotes) {
    const v = PP_PRECIOS.valorOferta(L, PP_CFG);
    tarjeta(`<span>${tr(L.corto)}</span>${ppPremioCandyHtml(ppLoTrae(L), 22)}${v === null ? '' : `<small>${tr('Vale {e}', { e: PP_PRECIOS.formato(v) })}</small>`}<b>${L.precio}</b>`, () => ppCompraLote(L), 'pp-lote' + (lotes.length === 2 ? ' pp-medio' : ''));
  }
}
/* ---------- lo que llevas a medias ---------- */
const ppBarraHtml = (n, max) => `<span class="pp-tienda-barra"><span style="width:${Math.round(100 * Math.min(1, n / Math.max(1, max)))}%"></span></span>`;
function ppTiendaAMedias(tarjeta, caja) {
  ppTiendaSeccion(caja, tr('Lo que llevas a medias'));
  const H = PP_CFG.hucha, n = SAVE.hucha || 0;
  tarjeta(`${ppIcono('i-hucha', 50, '#ffd1ec')}<span>${tr('Hucha')}: ${n}</span>${ppBarraHtml(n, H.max)}<b>${H.precio}</b>`, ppVentanaHucha, 'pp-medio');
  const P = ppPaseAlDia(), e = ppEscalon(), total = PP_PASE_R.CFG.escalones;
  tarjeta(`${ppIcono('i-pase', 50, '#ffd64a')}<span>${tr('Pase · escalón {e}', { e })}</span>${ppBarraHtml(e, total)}<b>${P.premium ? tr('¡Tuyo!') : PP_CFG.pase.precio}</b>`, ppVentanaPase, 'pp-medio');
}
// la pestaña entera (`tarjeta` y `caja` los pone ppTienda, js/comun/tienda/tienda.js)
function ppTiendaPerlas(tarjeta, caja) {
  caja.classList.add('pp-packs-perlas');
  const arriba = ppTiendaParaTi(tarjeta, caja);
  ppTiendaPacks(tarjeta, caja);
  ppTiendaLotes(tarjeta, caja, arriba);
  ppTiendaAMedias(tarjeta, caja);
}

;
// Fans of Pop · QUÉ AYUDAS SE VENDEN (dominio puro; tarea 460, Pepins 29-11-2026): en la pestaña Ayudas de la tienda, las que son solo de la raid
// (PP_CFG.ayudas[k].raid, hoy la superbomba) salen únicamente cuando el jugador tiene la raid disponible. Y qué lotes de cada una (tarea 461,
// ADR 250): los de PP_CFG.ayudasLotes (x3 y x10) que no pasen de su `loteMax` (si una lo trae; hoy ninguna: la superbomba también va en x10, Pepins 29-11-2026). Sin DOM, SAVE ni reloj:
// lo pintan js/comun/tienda/tienda-venta.js y js/comun/tienda/ayuda-compra.js, y la condición de «raid disponible» es la del botón del camino (PP_RAID_CAMINO.disponible,
// js/modos/raid/adaptadores/camino.js).
'use strict';
const PP_AYUDAS_VENTA = Object.freeze((() => {
  // ¿sale esta ayuda `A` en la tienda? Las de la raid, solo con la raid disponible; las demás, siempre (sus otros filtros son de la tienda)
  const seVende = (A, raidDisponible) => !A.raid || !!raidDisponible;
  // los lotes `lotes` ({ n, factor }) que se venden de la ayuda `A`, de menor a mayor: los que no pasan de su `loteMax`
  const lotesDe = (A, lotes) => (lotes || []).filter(L => L.n <= (A.loteMax || Infinity)).sort((a, b) => a.n - b.n);
  return { seVende, lotesDe };
})());
if (typeof module !== 'undefined') module.exports = PP_AYUDAS_VENTA;

;
// Fans of Pop · TIENDA QUE VENDE (tarea #187, Pepins 20-11-2026, de las mejoras de la probadora experta en cobrar): lo que hay
// dentro de cada pestaña de la tienda (ppTienda, js/comun/tienda/tienda.js; la de Perlas, en js/comun/tienda/tienda-perlas.js), el pack de «Sin toques» y
// «comprar solo lo que falta».
// Todo honesto (tarea #177): nada tachado ni «-80 %»; MEJOR VALOR es el pack más barato por perla (js/comun/tienda/precios.js) y RECOMENDADO,
// nuestra opinión (PP_CFG.packs[].recomendado); el «Vale X €» de cada pack sale de PP_PRECIOS.valorOferta, siempre a la baja.
'use strict';
/* ---------- las pestañas ---------- */
// `tarjeta(html, alPulsar, clase)` la pone ppTienda
function ppTiendaOfertas(tarjeta) {
  if (!ppVentaCerrada()) ppTiendaOfertasEuros(tarjeta);   // un menor no ve nada con euros (tarea #254)
  ppTiendaInfinitas(tarjeta);
}
function ppTiendaOfertasEuros(tarjeta) {
  if (ppBienvenidaVisible()) tarjeta(`${ppValorEtiqueta(PP_CFG.ofertas.bienvenida)}${ppIcono('i-perlas', 60, '#ffd1ec')}<span>${tr('Pack de bienvenida')}</span><b>${PP_CFG.ofertas.bienvenida.precio}</b>`, ppVentanaBienvenidaPack, 'pp-ancho');
  if (ppPackMundo2Visible()) tarjeta(`${ppValorEtiqueta(PP_CFG.ofertas.mundo2)}${ppIcono('i-regalo', 60, '#ffd1ec')}<span>${tr('Pack del mundo 2')}</span><b>${PP_CFG.ofertas.mundo2.precio}</b>`, ppVentanaPackMundo2, 'pp-ancho');
  tarjeta(`${ppIcono('i-martillo', 60, '#ffd1ec')}<span>${tr('Pack para desatascarte')}</span><b>${PP_CFG.ofertas.atasco.precio}</b>`, ppVentanaAtasco, 'pp-ancho');   // siempre, sin reloj (tarea #186)
  tarjeta(`${ppIcono('i-pase', 56, '#ffd64a')}<span>${tr('Pase de Pop')}</span><b>${ppPaseAlDia().premium ? tr('¡Tuyo!') : PP_CFG.pase.precio}</b>`, ppVentanaPase);
  tarjeta(`${ppIcono('i-hucha', 56, '#ffd1ec')}<span>${tr('Hucha')}: ${SAVE.hucha || 0}</span><b>${PP_CFG.hucha.precio}</b>`, ppVentanaHucha);
}
function ppTiendaInfinitas(tarjeta) {
  for (const o of PP_CFG.infinitas) {
    const compra = () => {   // si faltan perlas, al comprar el pack se vuelve aquí y se compra (comprar solo lo que falta)
      if (!ppPerlas(-o.perlas, 'infinitas')) { ppFaltanPerlas(o.perlas, compra, () => ppTienda()); return; }
      ppDaInfinitas(o.min); play('ppPremio'); ppTienda(); ppPintaLateral();
    };
    tarjeta(`${ppIcono('i-infinito', 50, '#ff4a6a')}<span>${o.min >= 60 ? tr('{n} h', { n: o.min / 60 }) : tr('{n} min', { n: o.min })}</span>${ppPerlasPrecioHtml(o.perlas, 26)}`, compra);
  }
}
// la etiqueta de la esquina de una tarjeta de ayuda: «Solo raid» en las de la raid (tarea 460, cálida para que llame la atención) o, si no, `otra` (el «-20 %» del x3 o el «-35 %» del x10)
const ppEtiquetaAyuda = (A, otra = '') => (A.raid ? `<i class="pp-solo-raid">${tr('Solo raid')}</i>` : otra ? `<i>${otra}</i>` : '');
// el tope semanal de una ayuda en la raid (superbomba 5, tarea 470; +3 toques 20, bomba y martillo 15, tarea 495), tras su texto; nada si no es de la raid
const ppMaximoRaid = k => { const o = PP_CFG.raid.objetos, n = (o.topes || {})[k] ?? (['toques3', 'bomba', 'martillo'].includes(k) ? o.tope : undefined); return n ? ' ' + tr('Máximo {n} por semana en la raid.', { n }) : ''; };
// en filas de 3, cada ayuda en la suya: suelta, x3 y x10 (Pepins, 29-11-2026, tarea 461); la primera de cada ayuda empieza fila (css/tienda-venta.css)
function ppTiendaAyudas(tarjeta, caja) {
  if (caja) caja.classList.add('pp-packs-ayudas');
  for (const k in PP_CFG.ayudas) {
    if (!PP_AYUDAS_VENTA.seVende(PP_CFG.ayudas[k], !!PP_MODOS.pide('raid', 'disponible'))) continue;   // la superbomba, solo con la raid abierta (tarea 460)
    const A = PP_CFG.ayudas[k], lotes = PP_PRECIOS.lotes(A.perlas, PP_AYUDAS_VENTA.lotesDe(A, PP_CFG.ayudasLotes));   // x3 y x10 (tarea 461)
    const compra = (n, precio) => {
      if (!ppPerlas(-precio, 'ayuda')) { ppFaltanPerlas(precio, () => compra(n, precio), () => ppTienda()); return; }
      ppDaAyuda(k, n); play('ppPremio'); ppTienda(); ppBarraAyudas();
    };
    tarjeta(`${ppEtiquetaAyuda(A)}${ppIconoAyuda(k, 50)}<span>${tr(A.nombre)} · ${tr('tienes {n}', { n: ppTengo(k) })}</span><small>${tr(A.texto)}${ppMaximoRaid(k)}</small>${ppPerlasPrecioHtml(A.perlas, 24)}`, () => compra(1, A.perlas), 'pp-ayuda-fila');
    for (const L of lotes) tarjeta(`${ppEtiquetaAyuda(A, `-${L.descuento} %`)}${ppMonton(ppIconoAyuda(k, 34), L.n, 34)}<span>${tr(A.nombre)} x${L.n}</span><small>${tr('Ahorras {n} perlas', { n: L.ahorro })}</small>${ppPerlasPrecioHtml(L.precio, 24)}`, () => compra(L.n, L.precio));
  }
}
function ppTarjetaBandeja(tarjeta, B) {
  const tiene = ppTieneBandeja(B.id), puesta = ppBandejaActual().id === B.id;
  if (B.temporada && !tiene) return;   // las de temporada del pase solo salen si ya la tienes (tarea #165)
  if (ppEsBandejaLujo(B) && !tiene && ppVentaCerrada()) return;   // se paga con euros (tarea #254)
  if (ppEsBandejaLujo(B) && !tiene) { tarjeta(ppTarjetaBandejaLujoHtml(B), () => ppCompraBandejaLujo(B, () => ppTienda()), 'pp-pack-destaca'); return; }
  if (B.precio === null && !tiene) { tarjeta(`${ppBandejaMuestra(B.id, 56)}<span>${tr(B.nombre)}</span><small>${tr('Solo con el pase')}</small>`, ppVentanaPase); return; }
  tarjeta(`${ppBandejaMuestra(B.id, 56)}<span>${tr(B.nombre)}</span><b>${puesta ? tr('Puesta') : tiene ? tr('Ponerla') : ''}</b>${!tiene ? ppMonedasHtml(B.precio, 24) : ''}`, () => {
    if (!tiene) { if (!ppCobra(B.precio)) { ppFlota(tr('Te faltan monedas'), 270, 300, '#ff6ec7'); return; } SAVE.bandejas = Object.assign(SAVE.bandejas || {}, { [B.id]: true }); play('ppPremio'); }
    SAVE.bandeja = B.id; ppGuarda(); ppTienda();
  }, puesta ? 'pp-puesta' : '');
}
function ppTiendaBandejas(tarjeta) { for (const B of PP_BANDEJAS) ppTarjetaBandeja(tarjeta, B); }
const PP_TIENDA_PESTANAS = { ofertas: ppTiendaOfertas, perlas: ppTiendaPerlas, ayudas: ppTiendaAyudas, bandejas: ppTiendaBandejas };
/* ---------- comprar solo lo que falta ---------- */
// no llegan las perlas para algo concreto: el pack más pequeño que llega y, al comprarlo, se hace lo que pediste (`reintenta`).
// `vuelta`: lo que se abre al decir «Ahora no» (null: solo se cierra). Sin pack que llegue, a la pestaña Perlas.
function ppFaltanPerlas(precio, reintenta, vuelta = null) {
  const faltan = precio - (SAVE.perlas || 0), p = PP_PRECIOS.packQueLlega(faltan, PP_CFG.packs);
  if (ppVentaCerrada()) { ppFaltanPerlasSinPack(faltan, vuelta); return; }   // menor: sin packs (tarea #254)
  if (!p) { ppTienda(vuelta, 'perlas'); return; }
  const t = ppAbre(`<h2>${tr('Te faltan {n} perlas', { n: faltan })}</h2><p class="pp-sub">${tr('Tienes:')} ${ppPerlasHtml(SAVE.perlas || 0, 26)}</p><p class="pp-sub">${tr('Con este pack te llega y se hace al momento:')}</p>`);
  const b = ppBoton('', 'pp-btn pp-pago', () => ppCompraPack(p, () => { if ((SAVE.perlas || 0) >= precio) reintenta(); else ppFaltanPerlas(precio, reintenta, vuelta); }));
  b.innerHTML = `${ppPerlasHtml(p.perlas, 28)} · ${p.precio}`;
  t.appendChild(b);
  t.appendChild(ppBoton(tr('VER TODOS LOS PACKS'), 'pp-btn2 pp-sec', () => ppTienda(vuelta, 'perlas')));
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-volver', () => { ppCierra(); if (vuelta) vuelta(); }));
}
/* ---------- el pack de «Sin toques» ---------- */
// una vez por intento, debajo de +5 toques: el Martillo y la Bomba van a la barra y los 3 toques se suman ya (`sigue`)
function ppBotonPackSinToques(t, T, sigue) {
  const o = PP_CFG.ofertas.sinToques;
  if (!o || T.packSinToques || ppVentaCerrada()) return;
  const v = PP_PRECIOS.valorOferta(o, PP_CFG), resto = Object.assign({}, o.ayudas); delete resto.toques3;
  const b = ppBoton('', 'pp-btn2 pp-pago pp-pack-sin', () => ppCompraEuros(tr('Pack sin atascos'), ppPremioCandyHtml({ ayudas: o.ayudas }, 30), o.id, () => {
    T.packSinToques = true; ppDaPremio({ ayudas: resto }); ppBarraAyudas(); sigue(3);   // la ayuda «+3 toques», gastada ya
  }, () => { T.packSinToques = true; ppBarraAyudas(); ppOfreceSeguir(T); }));
  b.innerHTML = `${tr('PACK SIN ATASCOS')} · ${o.precio}<span class="pp-pack-sin-trae">${ppIcono('i-martillo', 24, '#ffd1ec')}${ppIcono('i-bomba', 24, '#bfe9ff')}${ppIcono('i-toques3', 24, '#ffd1ec')}${v === null ? '' : `<small>${tr('Vale {e}', { e: PP_PRECIOS.formato(v) })}</small>`}</span>`;
  t.appendChild(b);
}
// un menor no puede comprar perlas: se le dice cuántas le faltan y cómo ganarlas jugando
function ppFaltanPerlasSinPack(faltan, vuelta) {
  const t = ppAbre(`<h2>${tr('Te faltan {n} perlas', { n: faltan })}</h2><p class="pp-sub">${tr('Tienes:')} ${ppPerlasHtml(SAVE.perlas || 0, 26)}</p><p class="pp-sub">${tr('Las perlas también se ganan jugando: con el regalo diario y los premios del pase.')}</p>`);
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-volver', () => { ppCierra(); if (vuelta) vuelta(); }));
}

;
// Fans of Pop · REGLAS DE «LO QUE COMPRAS VUELA» (tarea #270, Pepins 21-11-2026, boceto B): qué tenías al pulsar una tarjeta de la
// tienda (la foto), qué has ganado al volver a pintarla y cuántos iconos vuelan de cada cosa. Sin pantalla, reloj ni partida: quien
// llama pasa la partida y la hora. La pantalla está en js/comun/tienda/tienda-vuelo.js.
'use strict';
const PP_VUELO_R = (() => {
  const VALE_MS = 3 * 60 * 1000;   // una foto más vieja ya no vale: lo ganado después no viene de esa compra
  const TOPE = Object.freeze({ perlas: 8, monedas: 8, ayuda: 6, infinitas: 4 });
  // lo que se cuenta: perlas, monedas, cada ayuda y hasta cuándo duran los corazones infinitos (hora de fin, en ms)
  function foto(save, ahora, ayudas) {
    const a = {};
    for (const k of ayudas) a[k] = (save.ayudas && save.ayudas[k]) || 0;
    return Object.freeze({ t: ahora, perlas: save.perlas || 0, monedas: save.monedas || 0, infinitas: Math.max(ahora, save.infinitas || 0), ayudas: Object.freeze(a) });
  }
  // solo lo que ha SUBIDO (lo gastado no vuela), en este orden: perlas, monedas, ayudas, corazones. Con la foto caducada, nada
  function ganado(antes, despues) {
    if (!antes || !despues || despues.t - antes.t > VALE_MS || despues.t < antes.t) return [];
    const res = [];
    for (const k of ['perlas', 'monedas']) if (despues[k] > antes[k]) res.push({ k, tipo: k, antes: antes[k], despues: despues[k] });
    for (const k in despues.ayudas) {
      const a = antes.ayudas[k] || 0, d = despues.ayudas[k];
      if (d > a) res.push({ k, tipo: 'ayuda', antes: a, despues: d });
    }
    // sin corazones infinitos, su «fin» es la hora de la foto: se compara con la hora de ahora para que el tiempo que pasa no cuente como ganado
    const min = Math.round((despues.infinitas - Math.max(antes.infinitas, despues.t)) / 60000);
    if (min > 0) res.push({ k: 'infinitas', tipo: 'infinitas', antes: 0, despues: min });
    return res;
  }
  // cuántos iconos vuelan: una ayuda, uno por unidad (hasta 6); perlas y monedas, uno por cada 15 (de 3 a 8); los corazones, 4
  function iconos(g) {
    const n = g.despues - g.antes;
    if (g.tipo === 'ayuda') return Math.min(TOPE.ayuda, n);
    if (g.tipo === 'infinitas') return TOPE.infinitas;
    return Math.min(TOPE[g.tipo], Math.max(3, Math.ceil(n / 15)));
  }
  // lo que marca el contador cuando han llegado `llegados` de `total` iconos: sube a trozos y el último deja la cifra exacta
  const cuenta = (g, llegados, total) => (llegados >= total ? g.despues : g.antes + Math.floor((g.despues - g.antes) * llegados / total));
  return Object.freeze({ foto, ganado, iconos, cuenta, VALE_MS });
})();

;
// Fans of Pop · LO QUE COMPRAS VUELA Y LA HUCHA SE ROMPE (tarea #270, Pepins 21-11-2026; boceto B «estallido y vuelo» y hucha 2
// «martillazo»): al pulsar una tarjeta de la tienda se hace una foto de lo que tienes (PP_VUELO_R, js/comun/tienda/tienda-vuelo-reglas.js); cuando
// la tienda se vuelve a pintar con la compra hecha (también la de euros, que entrega el servidor), lo ganado sale en abanico de la
// tarjeta, flota un momento y vuela al «Tienes:» de arriba, que cuenta hacia arriba al llegar cada icono. El vuelo es el de las
// monedas de la victoria (ppVicVuelaNodo, js/comun/victoria/victoria-panel.js). Solo transform y opacity: va a 60 fps en el móvil. Con «reducir
// movimiento» en el móvil no vuela nada: la cifra ya sale bien.
'use strict';
const PP_VUELO = Object.freeze({ abre: 300, flota: 650, entre: 40, tipos: 140, golpe: 650, caida: 900 });   // ms
let PP_VUELO_ANTES = null;   // { foto, x, y, lado }: lo que tenías y dónde pulsaste
const ppVueloFoto = () => PP_VUELO_R.foto(SAVE, Date.now(), Object.keys(PP_CFG.ayudas));
const ppVueloQuieto = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const ppVueloIco = g => (g.tipo === 'perlas' ? 'i-perla' : g.tipo === 'monedas' ? 'i-moneda' : g.tipo === 'infinitas' ? 'i-infinito' : (PP_CFG.ayudas[g.k] && PP_CFG.ayudas[g.k].icono) || 'i-' + g.k);
const ppVueloColor = g => (g.tipo === 'infinitas' ? '#ff4a6a' : g.tipo === 'monedas' ? '#ffd64a' : '#ffd1ec');
const ppVueloTexto = (g, n) => (g.tipo === 'infinitas' ? ppReloj(ppInfinitasQueda()) : String(n));
// el centro y el lado de un elemento en pantalla
function ppVueloPunto(el) { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, lado: Math.max(24, Math.min(r.width, r.height)) }; }
/* ---------- la tienda ---------- */
// la tarjeta pulsada (la pone ppTienda en cada tarjeta): de su dibujo salen luego los iconos
function ppTiendaToque(tarjeta) { PP_VUELO_ANTES = Object.assign({ foto: ppVueloFoto() }, ppVueloPunto(tarjeta.querySelector('.pp-ico') || tarjeta)); }
// al cerrar la tienda o abrirla de nuevo desde fuera, la foto deja de valer
function ppTiendaOlvida() { PP_VUELO_ANTES = null; }
// una cosa de «Tienes:», con su sitio para que le lleguen los iconos
const ppTienesHtml = (k, ico, col, n) => `<span class="pp-precio pp-tienes" data-k="${k}">${ppIcono(ico, 28, col)}<span class="pp-tienes-n">${n}</span></span>`;
// el «Tienes:» de arriba de la tienda
const ppTiendaTienesHtml = () => `${tr('Tienes:')} ${ppTienesHtml('perlas', 'i-perla', '#ffd1ec', SAVE.perlas || 0)} · ${ppTienesHtml('monedas', 'i-moneda', '#ffd64a', SAVE.monedas)}`;
// la tienda ya está pintada con la compra hecha: si hay algo ganado desde la foto, vuela
function ppTiendaVuela(t) {
  const antes = PP_VUELO_ANTES, fila = t.querySelector('.pp-tienda-tienes');
  const lista = antes && fila ? PP_VUELO_R.ganado(antes.foto, ppVueloFoto()) : [];
  if (!lista.length) return;
  PP_VUELO_ANTES = null;
  if (ppVueloQuieto()) return;
  lista.forEach((g, i) => setTimeout(() => { if (fila.isConnected) ppVueloHacia(ppVueloSitio(fila, g), g, antes); }, i * PP_VUELO.tipos));
}
// el sitio de una cosa en «Tienes:» (perlas y monedas ya están; una ayuda o los corazones entran con un saltito)
function ppVueloSitio(fila, g) {
  const ya = fila.querySelector(`.pp-tienes[data-k="${g.k}"]`);
  if (ya) return ya;
  const h = document.createElement('span'); h.innerHTML = ppTienesHtml(g.k, ppVueloIco(g), ppVueloColor(g), '');
  const s = h.firstElementChild; s.classList.add('pp-tienes-entra');
  fila.append(' · ', s);
  return s;
}
// los iconos de `g` salen de `o` y vuelan a `sitio`, que marca la cifra de antes y cuenta al llegar cada uno; al llegar el último, `fin`
function ppVueloHacia(sitio, g, o, fin = () => {}) {
  const num = sitio.querySelector('.pp-tienes-n'), n = PP_VUELO_R.iconos(g);
  let llegados = 0;
  num.textContent = ppVueloTexto(g, g.antes);
  const llega = () => {
    llegados++; num.textContent = ppVueloTexto(g, PP_VUELO_R.cuenta(g, llegados, n));
    sitio.classList.remove('pp-tienes-brilla'); void sitio.offsetWidth; sitio.classList.add('pp-tienes-brilla');
    play('ppPop', llegados);
    if (llegados === n) fin();
  };
  ppVueloAbanico(ppVueloIco(g), ppVueloColor(g), o, n, sitio.querySelector('.pp-ico'), llega);
}
// `n` iconos saltan en abanico hacia arriba desde `o` y flotan; al rato, cada uno vuela a `meta` con el vuelo de la victoria. Si la
// ventana se ha cerrado antes de despegar, se quitan sin volar (y `llega` se llama igual, para no dejar nada esperando)
function ppVueloAbanico(ico, col, o, n, meta, llega) {
  const ics = [];
  for (let j = 0; j < n; j++) {
    const i = ppVueloNodo(ico, col, o), ang = -Math.PI / 2 + (j - (n - 1) / 2) * 0.55, d = o.lado * (1.3 + (j % 2) * 0.4);
    i.animate([{ transform: 'translate(0, 0) scale(0.3)' }, { transform: `translate(${Math.cos(ang) * d}px, ${Math.sin(ang) * d}px) scale(1.1)` }],
      { duration: PP_VUELO.abre, easing: 'cubic-bezier(.2, 1.6, .4, 1)', fill: 'forwards' });
    ics.push(i);
  }
  setTimeout(() => ics.forEach((i, j) => {
    const r = i.getBoundingClientRect();
    i.getAnimations().forEach(a => a.cancel()); i.remove();
    if (meta && meta.isConnected) ppVicVuelaNodo(i, r, meta.getBoundingClientRect(), j * PP_VUELO.entre, llega); else llega();
  }), PP_VUELO.flota);
}
// un icono suelto, del tamaño `o.lado` y centrado en (o.x, o.y), por encima de todo
function ppVueloNodo(ico, col, o) {
  const h = document.createElement('div'); h.innerHTML = ppIcono(ico, Math.round(o.lado), col);
  const i = h.firstElementChild; i.classList.add('pp-vic-vuela');
  Object.assign(i.style, { left: (o.x - o.lado / 2) + 'px', top: (o.y - o.lado / 2) + 'px', margin: '0' });
  document.body.appendChild(i);
  return i;
}
/* ---------- la hucha: el martillazo ---------- */
// en la ventana de la hucha (`t`): baja un martillo, le da un golpe, la hucha se parte en dos mitades que caen y sus `n` perlas
// saltan y vuelan al «Tienes:» de la ventana. `antes`: las perlas que tenías. Al acabar, `fin` (cerrar la ventana)
function ppHuchaRompe(t, n, antes, fin) {
  const hucha = t.querySelector('.pp-cofre .pp-ico'), sitio = t.querySelector('.pp-tienes[data-k="perlas"]');
  if (!hucha || !sitio || ppVueloQuieto()) { fin(); return; }
  t.querySelectorAll('button').forEach(b => { b.disabled = true; });
  const o = ppVueloPunto(hucha), m = ppVueloNodo('i-martillo', '#ffd1ec', { x: o.x + o.lado * 0.35, y: o.y - o.lado * 0.9, lado: o.lado * 0.75 });
  m.style.transformOrigin = '80% 80%';
  const golpe = m.animate([{ transform: 'rotate(0) translateY(-40px)', opacity: 0 }, { transform: 'rotate(40deg) translateY(0)', opacity: 1, offset: 0.4 },
    { transform: 'rotate(-35deg) translate(-25px, 45px)', opacity: 1 }], { duration: PP_VUELO.golpe, easing: 'cubic-bezier(.6, 0, .9, .5)', fill: 'forwards' });
  golpe.onfinish = () => {
    m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = () => m.remove();
    t.animate([{ transform: 'translate(0, 0)' }, { transform: 'translate(-6px, 4px)' }, { transform: 'translate(6px, -3px)' }, { transform: 'translate(0, 0)' }], { duration: 200 });
    ppVibra(40); play('ppPop', 1);
    ppHuchaMitades(hucha);
    const premio = t.querySelector('.pp-hucha-dentro');
    if (premio) premio.textContent = '0';
    ppVueloHacia(sitio, { k: 'perlas', tipo: 'perlas', antes, despues: antes + n }, o, () => setTimeout(fin, 350));
  };
}
// la hucha se esconde y en su sitio caen sus dos mitades (la misma imagen recortada), una a cada lado
function ppHuchaMitades(hucha) {
  const o = hucha.getBoundingClientRect(), cortes = [['polygon(0 0, 52% 0, 44% 35%, 56% 60%, 46% 100%, 0 100%)', -1], ['polygon(52% 0, 100% 0, 100% 100%, 46% 100%, 56% 60%, 44% 35%)', 1]];
  hucha.style.visibility = 'hidden';
  for (const [corte, lado] of cortes) {
    const h = hucha.cloneNode(true); h.classList.add('pp-vic-vuela');
    Object.assign(h.style, { visibility: 'visible', left: o.left + 'px', top: o.top + 'px', width: o.width + 'px', height: o.height + 'px', margin: '0', clipPath: corte });
    document.body.appendChild(h);
    h.animate([{ transform: 'translate(0, 0) rotate(0)', opacity: 1 }, { transform: `translate(${lado * o.width * 0.45}px, ${o.height * 1.1}px) rotate(${lado * 50}deg)`, opacity: 0 }],
      { duration: PP_VUELO.caida, easing: 'cubic-bezier(.3, 0, .8, .6)', fill: 'forwards' }).onfinish = () => h.remove();
  }
}

;
// Fans of Pop · DESHACER TRAS PERDER UN DUELO (dominio; tarea #95, Pepins 18-11-2026): «Deshacer y seguir» devolvía al principio de tu
// último turno, y si allí ya ibas perdiendo pagabas para volver a perder. Ahora vuelve al ÚLTIMO turno tuyo desde el que aún se podía ganar.
// Siempre hay uno: o empezabas tú con la posición ganadora, o empezó el rival desde una perdedora, y cualquier jugada suya desde ahí te deja
// una ganadora. Funciones puras: sin SAVE, reloj, azar ni dibujo. `gana(filas)` es la regla del Nim que usa el duelo (ppNimGana, js/comun/nim/nimnivel.js).
'use strict';
const PP_DESHACER = Object.freeze((() => {
  // cuántas burbujas arriba hay en cada fila de una foto del tablero (`up` y `mask` en orden de filas, `n` por fila)
  // (`grupo`, si lo hay: la fila de cada celda tras un Cañonazo, js/comun/nim/duelo-mesa.js; cada trozo cuenta como una fila)
  function filas(up, mask, n, grupo) {
    const f = new Array(grupo ? Math.max(0, ...grupo) + 1 : n).fill(0);
    for (let i = 0; i < up.length; i++) if (mask[i] && up[i]) f[grupo ? grupo[i] : Math.floor(i / n)]++;
    return f;
  }
  // el índice de la última foto desde la que se gana, o -1 si no hay ninguna (no debería pasar, ver arriba)
  function buena(fotos, mask, n, gana) {
    for (let k = (fotos || []).length - 1; k >= 0; k--) if (gana(filas(fotos[k].up, mask, n, fotos[k].grupo))) return k;
    return -1;
  }
  return { filas, buena };
})());
if (typeof module !== 'undefined') module.exports = PP_DESHACER;

;
// Fans of Pop · POTENCIADORES («copiarnos de Candy Crush», Daniel, 30-10-2026): las AYUDAS que se usan en un nivel. Se ganan
// jugando (regalo diario, pase, ofertas) y se guardan en SAVE.ayudas; si no te quedan, el botón de la barra enseña un «+» y abre
// la ventanita de comprarla con perlas a precio fijo (PP_CFG.ayudas; js/comun/tienda/ayuda-compra.js, tarea 437). Nunca azar (ADR 004).
// · Niveles normales: MARTILLO (revienta del todo la burbuja que toques), BOMBA (un golpe a un cuadrado de 3x3) y +3 TOQUES.
//   Ni el martillo ni la bomba gastan toque. Tras fallar un nivel, al volver a entrar se ofrece +3 toques antes de empezar.
// · Duelos (js/comun/nim/nimnivel.js): DESHACER (vuelve al principio de tu turno anterior, antes de la respuesta del rival) y la PISTA DE
//   LOLA (marca la jugada que gana). Al perder un duelo se ofrece deshacer y recuperar el corazón.
// La barra de ayudas es HTML (#pp-ayudas), debajo del tablero; en los duelos, igual, con ¡LISTO! en medio (tarea 343).
'use strict';
const PP_AYUDA = { modo: null };   // 'martillo' | 'bomba' mientras se elige la burbuja
const ppTengo = k => (SAVE.ayudas && SAVE.ayudas[k]) || 0;
function ppDaAyuda(k, n) { SAVE.ayudas = SAVE.ayudas || {}; SAVE.ayudas[k] = ppTengo(k) + n; ppGuarda(); }
// gastar una: la tuya si tienes; si no, se compra con perlas; sin perlas, abre la tienda (y vuelve a donde estabas)
function ppGastaAyuda(k, vuelta = null) {
  if (ppTengo(k) > 0) { SAVE.ayudas[k]--; ppGuarda(); return true; }
  const precio = PP_CFG.ayudas[k].perlas;
  if (ppPerlas(-precio, 'ayuda')) return true;
  ppFaltanPerlas(precio, () => { ppCierra(); if (vuelta) vuelta(); ppBarraAyudas(); }, vuelta);   // «Te faltan N perlas» con el pack que llega (js/comun/tienda/tienda-venta.js, tarea #185); luego se vuelve a tocar la ayuda
  return false;
}
/* ---------- la barra ---------- */
// ¿este nivel tiene barra de ayudas? No en el tutorial del primer mundo, ni en una partida nueva antes del nivel 4 (tarea #140).
// No mira la cortinilla: así «Tu equipo» sabe desde el principio si va debajo de las ayudas (js/comun/partida/marcador.js, tarea #269)
const ppAyudasEnNivel = T => !(T.d && T.d.tutorial && T.d.mundo === 0) && ppPrimerosAyudas(T);
// ¿hay fila bajo el tablero (y «Tu equipo» va debajo de ella)? Con ayudas o en un duelo, donde ¡LISTO! va en esa fila (tarea 343)
const ppFilaBajoTablero = T => !!T && (!!T.nim || ppAyudasEnNivel(T));
function ppBarraAyudas() {
  const b = $pp('#pp-ayudas'), T = PP_P && PP_P.T;
  if (!b) return;
  // con la cortinilla del duelo puesta no salen: taparían su tarjeta «Así se gana» (tarea #129); vuelven al pulsar ¡A JUGAR!
  const ver = PP_PANT.actual === 'sala' && T && !T.hecho && ppAyudasEnNivel(T) && !ppCortActiva();
  b.hidden = !ver; if (!ver) return;
  const duelo = !!T.nim, lista = duelo ? ['deshacer', 'pista'] : ['martillo', 'bomba', 'toques3'];
  const ico = 62;   // en los duelos, del mismo tamaño que en los niveles (tarea 343)
  b.classList.toggle('pp-duelo', duelo);
  ppTutorial(duelo ? 'ayudasDuelo' : 'ayudas');
  b.innerHTML = '';
  for (const k of lista) {
    const n = ppTengo(k), bt = document.createElement('button');
    bt.type = 'button'; bt.className = 'pp-ayuda' + (PP_AYUDA.modo === k ? ' pp-activa' : '');
    const gratis = duelo && ppAyudaGratis(k, T.nim);   // la lupa de Lola o los compañeros de duelo
    if (ppEscSoloGratis(T) && !gratis) continue;   // en el duelo por un compañero escondido no vale ninguna comprada (js/comun/coleccion/escondidos-duelo.js)
    const nombre = `<i>${tr(PP_CFG.ayudas[k].nombre)}</i>`;   // con su nombre debajo (tarea #269; en los duelos también, tarea 343)
    // en la partida, nunca un precio: su número, GRATIS o, a 0, un «+» que abre la ventanita de compra (tarea 437, js/comun/tienda/ayuda-boton.js)
    const m = PP_AYUDA_BOTON.marca({ gratis, tengo: n });
    const marca = m.marca === 'gratis' ? `<b>${tr('GRATIS')}</b>` : m.marca === 'numero' ? `<b>${m.n}</b>` : '<b class="pp-ayuda-mas">+</b>';
    bt.innerHTML = `${ppIcono('i-' + k, ico, '#ffd1ec')}${k === 'toques3' ? '<em>+3</em>' : ''}${marca}${nombre}`;
    bt.setAttribute('aria-label', tr(PP_CFG.ayudas[k].nombre));
    bt.onclick = () => { play('select'); ppPulsaAyuda(k); };
    b.appendChild(bt);
  }
  if (duelo) PP_HAB_D2.botones(b, T);   // los compañeros de Duelos con botón (js/comun/nim/habilidades-duelo.js)
  ppHabBotones(b, T);   // los compañeros de Pesadilla con botón (js/comun/mundos/habilidades-pesadilla.js)
}
function ppPulsaAyuda(k) {
  const T = PP_P && PP_P.T; if (!T || T.hecho || ppCortActiva()) return;   // con la cortinilla del jefe puesta, las ayudas esperan
  // en un nivel, a 0 se compra en la ventanita, nunca de un toque (tarea 437); parado sin toques no, que ya sale «¡Sin toques!».
  // En los duelos la ventanita sale donde antes se cobraba (ppPagaDeshacer y ppPagaPista), tras sus comprobaciones de siempre
  if (!T.nim && PP_AYUDA_BOTON.alPulsar({ tengo: ppTengo(k) }) === 'comprar') { if (!T.parado) ppVentanaComprarAyuda(k); return; }
  if (k === 'martillo' || k === 'bomba') {
    if (T.parado) return;
    PP_AYUDA.modo = PP_AYUDA.modo === k ? null : k; T.habModo = null;   // se elige la burbuja con el siguiente toque (otra pulsación, cancela)
    if (PP_AYUDA.modo) ppFlota(k === 'martillo' ? tr('Toca la burbuja en la que quieras hacer pop') : tr('Toca dónde quieres la bomba'), 270, 240, '#ff8a2a');
    ppBarraAyudas(); return;
  }
  if (k === 'toques3') { if (ppGastaAyuda(k)) { T.limite += 3; T.parado = false; ppFlota(tr('+{n} toques', { n: 3 }), 270, 240, '#3a8ee6'); play('ppPremio'); } ppBarraAyudas(); return; }
  if (k === 'deshacer') { ppNimDeshacer(false); return; }
  if (k === 'pista') ppNimPista();
}
// el toque que sigue a pulsar martillo o bomba
function ppAplicaAyuda(i) {
  const T = PP_P.T, k = PP_AYUDA.modo;
  if (i < 0 || !T.mask[i]) return;
  if (k === 'martillo' && !T.up[i]) return;
  if (!ppGastaAyuda(k)) { PP_AYUDA.modo = null; ppBarraAyudas(); return; }
  PP_AYUDA.modo = null;
  // en PESADILLA hundir una sola burbuja podría dejar el tablero sin solución: el martillo es un toque gratis donde lo pongas y la
  // bomba hace gratis dos toques de la solución (como el salto de un amigo)
  if (T.lo) {
    const objetivos = k === 'martillo' ? [i] : [...T.sol].slice(0, 2);
    if (k === 'bomba') ppFxImpacto(T, i, true);
    play(k === 'bomba' ? 'ppSalto' : 'ppPremio'); ppMarcaDentro(true);
    for (const j of objetivos) { const r = ppToca(T, j, true); if (!r) break; ppFxToque(T, j, r); ppTrasToque(T, j, r); if (T.hecho) break; }
    ppBarraAyudas(); return;
  }
  const pops = [], grietas = [];
  if (k === 'martillo') { T.up[i] = 0; pops.push(i); }
  else {
    const n = T.n, x0 = i % n, y0 = Math.floor(i / n);
    for (let y = y0 - 1; y <= y0 + 1; y++) for (let x = x0 - 1; x <= x0 + 1; x++) {
      if (x < 0 || y < 0 || x >= n || y >= n) continue;
      const j = y * n + x; if (!T.mask[j] || !T.up[j]) continue;
      T.up[j]--; (T.up[j] ? grietas : pops).push(j);
    }
    ppFxImpacto(T, i, true);
  }
  T.pops += pops.length; ppMarcaDentro(true);
  T.hecho = ppResuelto(T);
  T.sol = new Set(T.hecho ? [] : T.lo ? (ppResuelveLO(T.n, T.mask, T.up) || []) : ppOptimo(T.n, T.mask, Array.from(T.up), 80000, T.esp));
  const r = { pops, grietas, subes: [], hecho: T.hecho, golpes: pops.length + grietas.length };
  ppFxToque(T, i, r); play(k === 'bomba' ? 'ppSalto' : 'ppPremio');
  ppTrasToque(T, i, r);
  ppBarraAyudas();
}
/* ---------- en los duelos ---------- */
// la foto del tablero al empezar cada turno tuyo (ppNimEmpieza y al volverte el turno la guarda nimnivel.js)
function ppNimFoto(T) { const N = T.nim; N.fotos = N.fotos || []; N.fotos.push({ up: Array.from(T.up), errores: N.errores, grupo: PP_HAB_D2.fotoGrupo(N) }); }
function ppNimDeshacer(trasPerder) {
  const T = PP_P && PP_P.T, N = T && T.nim; if (!N) return;
  if (!trasPerder && (N.turno !== 'yo' || N.fin)) return;
  // en tu turno: la foto de ahora es la del turno en curso; se vuelve a la anterior. Tras perder, al último turno tuyo desde el que aún
  // se podía ganar (js/comun/partida/deshacer-nim.js), y Lola marca gratis la jugada buena: pagar sirve de verdad (Pepins, 18-11-2026)
  const fotos = N.fotos || [], k = trasPerder ? ppNimVuelta(T) : fotos.length - 2, destino = fotos[k];
  if (!destino) { ppFlota(tr('Aún no hay nada que deshacer'), 270, 240, '#ff6ec7'); return; }
  if (!ppPagaDeshacer(T, trasPerder)) return;
  fotos.length = k + 1;
  ppNimVuelveA(T, destino);
  if (trasPerder) { ppCierra(); ppSumaVida(1); ppFxCura(1); ppMarcaDentro(true); }
  ppFlota(tr('¡Deshecho!'), 270, 240, '#4fc964'); play('ppCura');
  if (trasPerder) ppNimMarcaGanadora(T);
  ppNimBoton(); ppBarraAyudas();
}
// el duelo, como en la foto `destino`: tu turno, sin nada a medias
function ppNimVuelveA(T, destino) {
  const N = T.nim;
  T.up = Uint8Array.from(destino.up); N.errores = destino.errores; N.fin = null; N.turno = 'yo'; N.fila = null; N.esta = []; N.pistaNim = null;
  N.inicio = null; N.arrastre = null; if (N.barra) N.barra = PP_DUELO_ESTRELLAS.quita(N.barra, destino.errores);   // el tiempo gastado no vuelve (js/comun/nim/duelo-cruz.js)
  PP_HAB_D2.vuelveA(N, destino);   // las filas partidas, como en la foto (js/comun/nim/habilidades-duelo.js)
  T.hecho = false;
  PP_FX.celdas = {}; for (let i = 0; i < T.up.length; i++) if (T.mask[i]) PP_FX.celdas[i] = { t: 0, dir: T.up[i] ? 'sube' : 'pop', demora: 0 };   // cada burbuja sube o baja a su sitio
}
// pagar el deshacer: gratis una vez por duelo (dos a 5 estrellas) con Otra vez del equipo de Duelos (en tu turno, no tras perder: js/comun/nim/habilidades-duelo.js)
function ppPagaDeshacer(T, trasPerder) {
  if (!trasPerder && ppHabDDeshazGratis(T.nim)) { T.nim.deshacesGratis = (T.nim.deshacesGratis || 0) + 1; return true; }
  if (ppEscSoloGratis(T)) return false;
  if (!trasPerder && !ppTengo('deshacer')) { ppVentanaComprarAyuda('deshacer'); return false; }   // en el duelo, a 0: la ventanita (tarea 437)
  return ppGastaAyuda('deshacer', trasPerder ? () => ppNimFin(T, false, true) : null);
}
// tras perder: la última foto desde la que se gana (o la última, si no hubiera ninguna)
function ppNimVuelta(T) {
  if (T.nim.motor) return ppDcVuelta(T);   // los duelos nuevos (js/comun/nim/duelo-cruz.js)
  const fotos = T.nim.fotos || [], k = PP_DESHACER.buena(fotos, T.mask, T.n, ppNimGana);
  return k >= 0 ? k : fotos.length - 1;
}
// Lola marca con aros la jugada que gana desde aquí y lo dice (sin cobrar); false si no hay ninguna
function ppNimMarcaGanadora(T) {
  if (T.nim.motor) return ppDcMarcaGanadora(T);   // los duelos nuevos (js/comun/nim/duelo-cruz.js)
  const j = ppNimGanadora(ppFilasDuelo(T));
  if (!j) return false;
  const [y, k] = j, sitios = ppNimSitios(T, y, k);
  T.nim.pistaNim = sitios; ppFxHabilidad('lola'); PP_ATAQUE_FX.luce('lola', 'pista'); play('ppPista');
  ppFlota(k === 1 ? tr('Lola: «Haz pop en 1 de esta fila»') : tr('Lola: «Haz pop en {n} de esta fila»', { n: k }), 270, 240, '#3a8ee6');
  return true;
}
// la jugada que gana desde aquí (fila y cuántas), o null si no hay ninguna (vas perdiendo)
function ppNimGanadora(filas) {
  for (let y = 0; y < filas.length; y++) for (let k = 1; k <= filas[y]; k++) {
    const g = filas.slice(); g[y] -= k;
    if (g.some(v => v) && !ppNimGana(g)) return [y, k];
  }
  return null;
}
// Lola en el equipo da UNA lupa gratis en cada duelo (Daniel, 31-10-2026: «los duelos se me hacen muy difíciles»)
// (en vez de Lola, la Lupa del equipo de Duelos: js/comun/nim/habilidades-duelo.js; dos a 5 estrellas).
// N.pistasGratis: las gratis que ya se han gastado en este duelo
const ppPistaGratis = N => PP_HAB.queda(Math.max(ppEnEquipo('lola') ? 1 : 0, ppHabDUsos('dPista')), N.pistasGratis);
const ppAyudaGratis = (k, N) => (k === 'pista' ? ppPistaGratis(N) : k === 'deshacer' && ppHabDDeshazGratis(N));
function ppPagaPista(N) { if (ppPistaGratis(N)) { N.pistasGratis = (N.pistasGratis || 0) + 1; return true; } if (ppEscSoloGratis(PP_P.T)) return false; if (!ppTengo('pista')) { ppVentanaComprarAyuda('pista'); return false; } return ppGastaAyuda('pista'); }   // a 0: la ventanita (tarea 437)
function ppNimPista() {
  const T = PP_P && PP_P.T, N = T && T.nim; if (!N || N.turno !== 'yo' || N.fin) return;
  if (N.motor) { ppDcPista(T); return; }   // los duelos nuevos (js/comun/nim/duelo-cruz.js)
  if (N.esta.length) { ppNimPistaFila(T, N); return; }   // a mitad de turno
  const j = ppNimGanadora(ppFilasDuelo(T));
  if (!j) { ppFlota(tr('Lola: «Ahora no hay jugada segura… ¡a ver si se equivoca!»'), 270, 240, '#ff8a2a'); return; }
  if (!ppPagaPista(N)) return;
  ppNimMarcaGanadora(T);
  ppBarraAyudas();
}
// la Pista a mitad de turno (ya has reventado en una fila): cuántas MÁS de esa fila, o pulsar ¡LISTO! ya, o que con esa fila ya no se gana
function ppNimPistaFila(T, N) {
  const f = ppFilasDuelo(T), y = N.fila;
  if (f.some(v => v) && !ppNimGana(f)) { if (!ppPagaPista(N)) return; N.pistaNim = []; ppFxHabilidad('lola'); PP_ATAQUE_FX.luce('lola', 'pista'); play('ppPista'); ppFlota(tr('Lola: «¡Así está perfecto! Pulsa ¡LISTO!»'), 270, 240, '#3a8ee6'); ppBarraAyudas(); return; }
  const k = ppNimCuantasMas(f, y);
  if (!k) { ppFlota(tr('Lola: «Con esta fila ya no se puede ganar. Prueba Deshacer.»'), 270, 240, '#ff8a2a'); return; }
  if (!ppPagaPista(N)) return;
  const sitios = ppNimSitios(T, y, k);
  N.pistaNim = sitios; ppFxHabilidad('lola'); PP_ATAQUE_FX.luce('lola', 'pista'); play('ppPista');
  ppFlota(k === 1 ? tr('Lola: «Haz pop en 1 más de esta fila»') : tr('Lola: «Haz pop en {n} más de esta fila»', { n: k }), 270, 240, '#3a8ee6');
  ppBarraAyudas();
}
// cuántas más de la fila y hay que reventar para dejar al rival perdiendo (0: ninguna vale)
function ppNimCuantasMas(f, y) {
  for (let c = 1; c <= f[y]; c++) { const g = f.slice(); g[y] -= c; if (g.some(v => v) && !ppNimGana(g)) return c; }
  return 0;
}
/* ---------- antes de empezar (tras fallar ese nivel) ---------- */
function ppAntesDeEmpezar(T) {
  const fallos = (SAVE.fallos || {})[ppClaveNivel(T.d)] || 0;
  if (!fallos || T.nim || T.d.tutorial) return;
  const t = ppAbre(`<h2>${tr('¿Una ayudita?')}</h2><p class="pp-sub">${tr('Este nivel se te resiste. Empieza con 3 toques más.')}</p>`);
  const n = ppTengo('toques3');
  const b = ppBoton('', 'pp-btn', () => { if (ppGastaAyuda('toques3', () => ppAntesDeEmpezar(T))) { ppCierra(); T.limite += 3; ppFlota(tr('+{n} toques', { n: 3 }), 270, 240, '#3a8ee6'); play('ppPremio'); ppBarraAyudas(); } });
  b.innerHTML = `${tr('+3 TOQUES')} · ${n ? tr('tienes {n}', { n }) : ppPerlasPrecioHtml(PP_CFG.ayudas.toques3.perlas, 26)}`;
  t.appendChild(b);
  t.appendChild(ppBoton(tr('Jugar sin ayuda'), 'pp-btn2 pp-azul', ppCierra));
}
const ppClaveNivel = d => ppPrefijo(d.dif) + d.g;
// cuenta los fallos de un nivel (para la ayuda de antes de empezar y la oferta de atasco); ganar los borra
function ppApuntaFallo(d) { SAVE.fallos = SAVE.fallos || {}; const k = ppClaveNivel(d); SAVE.fallos[k] = (SAVE.fallos[k] || 0) + 1; ppGuarda(); ppMiraAtasco(SAVE.fallos[k]); }
function ppBorraFallos(d) { if (SAVE.fallos && SAVE.fallos[ppClaveNivel(d)]) { delete SAVE.fallos[ppClaveNivel(d)]; ppGuarda(); } }

;
// Fans of Pop · qué enseña un botón de la barra de ayudas de la partida y qué hace al tocarlo (tarea 437, Pepins): en la partida no
// se ve ningún precio. Con alguna, su número; a 0, un «+», y al tocarlo se para la partida y sale la ventanita de comprar esa ayuda
// (js/comun/tienda/ayuda-compra.js), con el precio. Gratis (la lupa de Lola, los compañeros de duelo), GRATIS y se usa. Sin DOM ni SAVE.
'use strict';
const PP_AYUDA_BOTON = {
  // { gratis, tengo } → { marca: 'gratis' | 'mas' | 'numero', n } — lo que lleva la pastilla del botón
  marca({ gratis = false, tengo = 0 } = {}) {
    if (gratis) return { marca: 'gratis', n: 0 };
    return tengo > 0 ? { marca: 'numero', n: tengo } : { marca: 'mas', n: 0 };
  },
  // { gratis, tengo } → 'usar' | 'comprar' — qué hace al tocarlo
  alPulsar({ gratis = false, tengo = 0 } = {}) {
    return gratis || tengo > 0 ? 'usar' : 'comprar';
  },
};

;
// Fans of Pop · la ventanita de comprar una ayuda en plena partida (tarea 437, boceto de Pepins): se abre al tocar una ayuda a 0
// (PP_AYUDA_BOTON, js/comun/tienda/ayuda-boton.js) y para la partida. Trae la ayuda, para qué sirve, tus perlas y un botón por cantidad (1, x3 y x10, tarea 461), con su
// precio en perlas y euros (ppPerlasPrecioHtml: un menor ve solo perlas, tarea 254). Si faltan perlas, «Te faltan N perlas» de
// siempre (ppFaltanPerlas, js/comun/tienda/tienda-venta.js) y, al comprarlas, se hace la compra. Al comprar o con «Ahora no», vuelta a la partida.
// La RAID la usa también al quedarte sin un objeto (tarea 532, Pepins 03-12-2026) con `op`: { titulo (en vez del nombre), arriba (botones que van
// antes de los de comprar: el del anuncio), alComprar(n) (en vez de repintar la barra de ayudas del nivel), pausa: false (la raid no se para) }.
'use strict';
// el montoncito de cada botón (js/comun/dibujo/monton.js): 1 dibujo, 3 juntos en x3 y 5 apilados en x10
const ppMontonAyuda = (k, n) => ppMonton(ppIcono(PP_CFG.ayudas[k].icono || 'i-' + k, 34, '#ffd1ec'), n, 34);
function ppVentanaComprarAyuda(k, op = {}) {
  const A = PP_CFG.ayudas[k], lotes = PP_PRECIOS.lotes(A.perlas, PP_AYUDAS_VENTA.lotesDe(A, PP_CFG.ayudasLotes));   // x3 y x10 (tarea 461)
  const alComprar = op.alComprar || (() => ppBarraAyudas());
  if (op.pausa !== false) PP_PANT.pausa = true;   // la partida espera; ppCierra la suelta
  const t = ppAbre(`<h2>${op.titulo || tr(A.nombre)}</h2>${ppIcono(A.icono || 'i-' + k, 90, '#ffd1ec')}<p class="pp-sub">${tr(A.texto)}</p>`
    + `<p class="pp-sub">${tr('Tienes:')} ${ppPerlasHtml(SAVE.perlas || 0, 24)}</p>`);
  t.classList.add('pp-compra-ayuda');
  const compra = (n, precio) => {
    if (!ppPerlas(-precio, 'ayuda')) { ppFaltanPerlas(precio, () => compra(n, precio), () => ppVentanaComprarAyuda(k, op)); return; }
    ppDaAyuda(k, n); play('ppPremio'); ppCierra(); alComprar(n);
  };
  const uno = ppBoton('', 'pp-btn2 pp-azul', () => compra(1, A.perlas));
  uno.innerHTML = `${ppMontonAyuda(k, 1)}<span class="pp-compra-n">1</span>${ppPerlasPrecioHtml(A.perlas, 22)}`;   // apilado: cuántas, el precio y sus euros debajo
  const fila = document.createElement('div'); fila.className = 'pp-compra-ayuda-op'; fila.append(uno);
  for (const L of lotes) {
    const b = ppBoton('', 'pp-btn2 pp-pago', () => compra(L.n, L.precio));
    b.innerHTML = `${ppMontonAyuda(k, L.n)}<span class="pp-compra-n">x${L.n}</span>${ppPerlasPrecioHtml(L.precio, 22)}<small>${tr('Ahorras {n} perlas', { n: L.ahorro })}</small>`;
    fila.append(b);
  }
  t.append(...(op.arriba || []), fila, ppBoton(tr('Ahora no'), 'pp-btn2 pp-volver', ppCierra));
}

;
// Fans of Pop · REGLAS DE LAS OFERTAS CON RELOJ (dominio puro; tarea #187). Sin SAVE, reloj, azar, DOM ni textos: entran la oferta
// de PP_CFG.ofertas (js/comun/partida/ajustes.js), la marca guardada de su primera aparición (`marca`, en ms), si ya se compró y la hora (`ahora`,
// en ms), y salen cifras y sí o no. Reglas:
// · Una oferta con `horas` dura eso desde la primera vez que sale y después ya no se ve nunca más. Sin `horas` no caduca.
// · Lo que ya se compró no se ve.
// · El segundo pack (con `mundo`, índice desde 0) sale cuando el camino llega a ese mundo.
// · El lote de hoy (tarea #266) va por turnos, uno cada día.
// Lo que guarda y pinta está en js/comun/tienda/ofertas.js.
'use strict';
const PP_OFERTAS_R = (() => {
  const MS_HORA = 3600000;
  const hayMarca = marca => Number.isFinite(marca);
  // cuándo empieza a contar: la marca guardada o, si aún no ha salido nunca, ahora
  const desde = (marca, ahora) => (hayMarca(marca) ? marca : ahora);
  // lo que dura en ms (Infinity si no caduca)
  const duracion = oferta => (oferta && oferta.horas > 0 ? oferta.horas * MS_HORA : Infinity);
  // los ms que le quedan: Infinity si no caduca, toda su duración si aún no ha salido y nunca más que su duración (reloj atrasado)
  function queda(oferta, marca, ahora) {
    const d = duracion(oferta);
    if (d === Infinity || !hayMarca(marca)) return d;
    return Math.min(d, Math.max(0, marca + d - ahora));
  }
  // si se ve: sin comprar y con tiempo (una que aún no ha salido se ve, y al salir empieza a contar)
  const visible = ({ oferta, marca, comprada, ahora }) => !comprada && queda(oferta, marca, ahora) > 0;
  // si el camino (índice del mundo en que está, desde 0) ya ha llegado al mundo de la oferta
  const llegaMundo = (oferta, mundo) => Boolean(oferta) && Number.isInteger(oferta.mundo) && mundo >= oferta.mundo;
  // la oferta de un mundo: se ve si el camino ya llegó a él y además se ve por lo demás
  const visibleMundo = e => llegaMundo(e.oferta, e.mundo) && visible(e);
  // tarea #266 · el LOTE DE HOY: cada día (`dia`, número de días desde 1970) toca el siguiente de la lista, el mismo para todos ese
  // día y sin azar; null sin lotes. No es más barato: solo se enseña primero
  function loteDeHoy(lotes, dia) {
    const n = (lotes || []).length;
    if (!n || !Number.isInteger(dia)) return null;
    return lotes[((dia % n) + n) % n];
  }
  return Object.freeze({ desde, duracion, queda, visible, llegaMundo, visibleMundo, loteDeHoy });
})();

;
// Fans of Pop · OFERTAS («copiarnos de Candy Crush», Daniel, 30-10-2026). Todo a precio fijo, nada de azar (ADR 004):
// · PACK DE BIENVENIDA: una sola vez (perlas, ayudas y una hora de corazones infinitos). Sale solo una vez al llegar al nivel
//   PP_CFG.ofertas.bienvenida.desdeNivel y dura sus `horas` desde que sale (con reloj); luego desaparece (tarea #187).
// · PACK DEL MUNDO 2: igual, al llegar el camino al mundo 2 (PP_CFG.ofertas.mundo2). Las reglas, en js/comun/tienda/ofertas-reglas.js.
// · OFERTA DE ATASCO: al fallar el mismo nivel varias veces se abre durante media hora un pack de ayudas rebajado (con reloj).
// · CORAZONES INFINITOS por tiempo, con perlas (PP_CFG.infinitas).
// · HUCHA: cada nivel nuevo mete perlas; desde un mínimo se rompe pagando y te las quedas todas.
// Lo que se paga con euros pasa por MONEDAS.compraReal de core (Play en la app; en desarrollo, compra de prueba; en la web aún no).
// Aquí también el reparto de premios común (ppDaPremio) que usan el regalo diario y el pase.
'use strict';
/* ---------- premios ---------- */
// un premio es { monedas, perlas, ayudas: { martillo: 2 }, infinitas: minutos, bandeja: id }. `origen` = { motivo, clave } dice al servidor de dónde
// salen sus perlas (el regalo diario y el pase; js/comun/tienda/perlas-libro.js); sin él son de una compra de prueba y no van al servidor
function ppDaPremio(p, origen = null) {
  if (p.monedas) SAVE.monedas += p.monedas;
  if (p.perlas) ppPerlas(p.perlas, origen && origen.motivo, origen && origen.clave);
  for (const k in p.ayudas || {}) ppDaAyuda(k, p.ayudas[k]);
  if (p.infinitas) ppDaInfinitas(p.infinitas);
  if (p.bandeja) { SAVE.bandejas = SAVE.bandejas || {}; SAVE.bandejas[p.bandeja] = true; }
  if (p.companero) ppViaGana(p.companero);   // llega con el pase y la Feria (js/comun/coleccion/companeros-vias.js)
  ppGuarda();
}
// el icono de una ayuda: el suyo (i-<ayuda>) o, si aún no lo tiene, el que diga PP_CFG.ayudas[k].icono (la superbomba usa el de la bomba)
const ppIconoAyuda = (k, px, col = '#ffd1ec') => ppIcono((PP_CFG.ayudas[k] && PP_CFG.ayudas[k].icono) || 'i-' + k, px, col);
// el premio en HTML (iconos de Yoshi y cantidades)
function ppPremioCandyHtml(p, px = 30) {
  const h = [];
  if (p.perlas) h.push(ppPerlasHtml(p.perlas, px));
  if (p.monedas) h.push(ppMonedasHtml(p.monedas, px));
  for (const k in p.ayudas || {}) h.push(`<span class="pp-precio">${ppIconoAyuda(k, px)}x${p.ayudas[k]}</span>`);
  if (p.infinitas) h.push(`<span class="pp-precio">${ppIcono('i-infinito', px, '#ff4a6a')}${p.infinitas >= 60 ? tr('{n} h', { n: p.infinitas / 60 }) : tr('{n} min', { n: p.infinitas })}</span>`);
  if (p.bandeja) h.push(`<span class="pp-precio">${ppBandejaMuestra(p.bandeja, px)}${tr(ppBandejaDe(p.bandeja).nombre)}</span>`);
  if (p.companero) h.push(ppViaPremioHtml(p.companero, px));
  return `<span class="pp-premios">${h.join(' ')}</span>`;
}
/* ---------- compras con euros ---------- */
// `alVolver` (opcional): lo que se abre cuando acaba la compra de verdad, que entrega el servidor (p. ej. la ventana de perder)
function ppCompraEuros(titulo, html, producto, alComprar, alVolver) {
  if (ppEdadDecide() !== 'vende') { ppAntesDeVender(() => ppCompraEuros(titulo, html, producto, alComprar, alVolver)); return; }   // tarea #254: menores, no
  if (ppCompraDePrueba()) { alComprar(); play('ppPremio'); ppFlota(tr('Compra de prueba'), 270, 300, '#4fc964'); return; }   // panel DEV (js/dev/dev.js): sin cobrar
  if (typeof MONEDAS === 'undefined') return;
  MONEDAS.compraReal(titulo, html, r => { if (r && r.real) { ppGuarda(); if (alVolver) alVolver(); return; } alComprar(); play('ppPremio'); }, producto);   // la de verdad la entrega el servidor
}
/* ---------- lo que vale una oferta (tarea #177) ---------- */
// en vez de un precio tachado que nunca se cobró: lo que vale lo que trae (js/comun/tienda/precios.js, siempre a la baja) y su precio
function ppValorHtml(o) {
  const v = PP_PRECIOS.valorOferta(o, PP_CFG);
  return (v === null ? '' : `<p class="pp-sub pp-valor">${tr('Lo que trae vale {e}', { e: PP_PRECIOS.formato(v) })}</p>`) + `<p class="pp-sub"><b class="pp-oferta">${o.precio}</b></p>`;
}
// la etiqueta de la tarjeta de la tienda («Vale 6,50 €»); nada si no se puede calcular
function ppValorEtiqueta(o) {
  const v = PP_PRECIOS.valorOferta(o, PP_CFG);
  return v === null ? '' : `<i>${tr('Vale {e}', { e: PP_PRECIOS.formato(v) })}</i>`;
}
/* ---------- packs con reloj: el de bienvenida y el del mundo 2 (tarea #187, reglas en js/comun/tienda/ofertas-reglas.js) ---------- */
// SAVE.ofertasDesde[k] = la hora (ms) de la primera vez que salió la oferta k; SAVE.compras[k] = ya comprada
const ppOfertaMarca = k => (SAVE.ofertasDesde || {})[k];
const ppOfertaComprada = k => Boolean(SAVE.compras && SAVE.compras[k]);
const ppOfertaQueda = k => PP_OFERTAS_R.queda(PP_CFG.ofertas[k], ppOfertaMarca(k), Date.now());
const ppOfertaEstado = k => ({ oferta: PP_CFG.ofertas[k], marca: ppOfertaMarca(k), comprada: ppOfertaComprada(k), ahora: Date.now() });
// la primera vez que sale se apunta la hora (las partidas viejas que ya la habían visto empiezan a contar ahora)
function ppOfertaArranca(k) {
  SAVE.ofertasDesde = SAVE.ofertasDesde || {};
  if (Number.isFinite(SAVE.ofertasDesde[k])) return;
  SAVE.ofertasDesde[k] = PP_OFERTAS_R.desde(SAVE.ofertasDesde[k], Date.now()); ppGuarda();
}
// el texto del reloj (sin horas no caduca y no lleva reloj)
const ppOfertaReloj = k => { const q = ppOfertaQueda(k); return q === Infinity ? '' : ppReloj(q); };
const ppBienvenidaVisible = () => PP_OFERTAS_R.visible(ppOfertaEstado('bienvenida'));
// el segundo pack: cuando el camino llega al mundo 2 (la tienda pone su tarjeta si esto dice que sí)
const ppPackMundo2Visible = () => Boolean(PP_P) && PP_OFERTAS_R.visibleMundo(Object.assign(ppOfertaEstado('mundo2'), { mundo: ppMundoActual() }));
// «Se acaba en …» en la ventana abierta; al caducar se cierra y el botón del lado desaparece
function ppOfertaTic(k) {
  // atado a SU texto: si la ventana se cierra (ppCierra solo la esconde) o la sustituye otra, el reloj se para y no toca la nueva
  const el = $pp('#pp-reloj-pack'), modal = $pp('#pp-modal');
  const pinta = () => {
    if (!el || !el.isConnected || (modal && modal.hidden)) { clearInterval(tic); return; }
    const q = ppOfertaQueda(k);
    if (q <= 0) { clearInterval(tic); ppCierra(); ppPintaLateral(); return; }
    el.textContent = q === Infinity ? '' : tr('Se acaba en {t}', { t: ppReloj(q) });
  };
  const tic = setInterval(pinta, 1000); pinta();
  return tic;
}
// la ventana de un pack con reloj: `k` en PP_CFG.ofertas, su título, la frase de debajo y el nombre de la compra
function ppVentanaPackReloj(k, titulo, sub, nombre) {
  ppOfertaArranca(k);
  const o = PP_CFG.ofertas[k], premio = { perlas: o.perlas, ayudas: o.ayudas, infinitas: o.infinitas };
  const t = ppAbre(`<h2>${titulo}</h2><p class="pp-sub">${sub}</p><p class="pp-sub" id="pp-reloj-pack"></p>${ppPremioCandyHtml(premio, 40)}
    ${ppValorHtml(o)}`, true);
  const tic = ppOfertaTic(k);
  t.appendChild(ppBoton(tr('¡LO QUIERO!'), 'pp-btn', () => ppCompraEuros(nombre, ppPremioCandyHtml(premio, 30), o.id, () => {
    clearInterval(tic); ppDaPremio(premio); SAVE.compras = Object.assign(SAVE.compras || {}, { [k]: true }); ppGuarda(); ppCierra(); ppPintaLateral();
  })));
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', () => { clearInterval(tic); ppCierra(); }));
}
/* ---------- pack de bienvenida ---------- */
const ppVentanaBienvenidaPack = () => ppVentanaPackReloj('bienvenida', tr('¡Pack de bienvenida!'), tr('Solo una vez, para empezar a lo grande:'), tr('Pack de bienvenida'));
// sale sola una vez, al volver al camino desde el nivel en que toca
function ppMiraBienvenida() {
  if (!PP_P || !ppBienvenidaVisible() || !ppPrimerosVe('oferta') || SAVE.vistoBienvenida || PP_P.nivel < PP_CFG.ofertas.bienvenida.desdeNivel) return false;
  if (ppVentaCerrada()) return false;
  SAVE.vistoBienvenida = true; ppGuarda(); ppAntesDeVender(ppVentanaBienvenidaPack, ppPintaLateral); return true;
}
/* ---------- segundo pack, al llegar al mundo 2 ---------- */
const ppVentanaPackMundo2 = () => ppVentanaPackReloj('mundo2', tr('¡Pack del mundo 2!'), tr('Oferta para el nuevo mundo, solo una vez:'), tr('Pack del mundo 2'));
// sale sola una vez, al volver al camino cuando ya se ha llegado al mundo 2
function ppMiraPackMundo2() {
  if (!ppPackMundo2Visible() || SAVE.vistoMundo2) return false;
  if (ppVentaCerrada()) return false;
  SAVE.vistoMundo2 = true; ppGuarda(); ppAntesDeVender(ppVentanaPackMundo2, ppPintaLateral); return true;
}
/* ---------- oferta de atasco ---------- */
// tarea #186: la oferta ya no salta sola ni lleva reloj. Tras varios fallos seguidos en un nivel, Lola REGALA una ayuda (una vez al día);
// el pack de euros se queda siempre en Tienda > Ofertas, sin presión.
function ppMiraAtasco(fallos) {
  const o = PP_CFG.ofertas.atasco;
  if (!PP_PRESION.regalaAtasco(fallos, o.fallos, SAVE.atascoDia, ppHoy())) return;
  SAVE.atascoDia = ppHoy();
  ppDaPremio({ ayudas: o.regalo.ayudas });   // se da ya (ppDaPremio guarda), para que no se pierda si cierras el juego
  // Lola dice qué es y para qué sirve; al pulsar ¡VALE!, el «+1» con su dibujo sube en medio de la pantalla (js/comun/pantallas/primeros-pasos-juego.js)
  const dice = ppLolaDice(tr(o.regalo.texto)), ayuda = Object.keys(o.regalo.ayudas)[0];
  ppPrimerosTrasVale(dice, () => { play('ppPremio'); ppPrimerosMasUno(ppPrimerosRect(270, PP_V.H / 2, 80), ayuda); });
}
// `vuelta`: la ventana de la que se viene (la tienda). Al comprar o decir «Ahora no» se vuelve a ella. Sin vuelta, se cierra.
function ppVentanaAtasco(vuelta) {
  const sigue = typeof vuelta === 'function' ? vuelta : ppCierra;
  const o = PP_CFG.ofertas.atasco, premio = { perlas: o.perlas, ayudas: o.ayudas };
  const t = ppAbre(`<h2>${tr('Pack para desatascarte')}</h2>${ppPremioCandyHtml(premio, 40)}
    ${ppValorHtml(o)}`, true);
  t.appendChild(ppBoton(tr('¡LO QUIERO!'), 'pp-btn', () => ppCompraEuros(tr('Pack para desatascarte'), ppPremioCandyHtml(premio, 30), o.id, () => {
    ppDaPremio(premio); ppGuarda(); ppCierra(); ppBarraAyudas(); ppPintaLateral(); sigue();
  }), sigue));
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', () => { ppCierra(); sigue(); }));
}
/* ---------- corazones infinitos ---------- */
function ppBotonInfinitas(t, alComprar) {
  const fila = document.createElement('div'); fila.className = 'pp-fila';
  for (const o of PP_CFG.infinitas) {
    const compra = () => { if (!ppPerlas(-o.perlas, 'infinitas')) { ppFaltanPerlas(o.perlas, compra, () => ppVentanaSinCorazones()); return; } ppDaInfinitas(o.min); play('ppPremio'); alComprar(); };   // sin perlas: el pack que llega (tarea #185)
    const b = ppBoton('', 'pp-btn2 pp-pago', compra);   // dorado: se paga con perlas (tarea #246)
    b.innerHTML = `${ppIcono('i-infinito', 26, '#ff4a6a')}${o.min >= 60 ? tr('{n} h', { n: o.min / 60 }) : tr('{n} min', { n: o.min })} · ${ppPerlasPrecioHtml(o.perlas, 22)}`;
    fila.appendChild(b);
  }
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Corazones infinitos:')}</p>`);
  t.appendChild(fila);
}
/* ---------- la hucha ---------- */
function ppMeteHucha(jefe) { const H = PP_CFG.hucha; SAVE.hucha = Math.min(H.max, (SAVE.hucha || 0) + (jefe ? H.porJefe : H.porNivel)); ppGuarda(); }
// «las perlas que hay dentro valen X €» (a la baja, js/comun/tienda/precios.js); nada si no se puede calcular
function ppHuchaValor(n) {
  const v = PP_PRECIOS.valorPerlas(n, PP_CFG.packs);
  return v === null || v <= 0 ? '' : ` ${tr('Las {n} perlas de dentro valen {e} en la tienda.', { n, e: PP_PRECIOS.formato(v) })}`;
}
function ppVentanaHucha() {
  ppTutorial('hucha');
  const H = PP_CFG.hucha, n = SAVE.hucha || 0, puede = n >= H.minimo;
  const t = ppAbre(`<h2>${tr('Hucha de perlas')}</h2><p class="pp-sub">${tr('Tienes:')} ${ppTienesHtml('perlas', 'i-perla', '#ffd1ec', SAVE.perlas || 0)}</p>
    <div class="pp-cofre">${ppIcono('i-hucha', 110, '#ffd1ec')}</div>
    <p class="pp-premio"><span class="pp-precio">${ppIcono('i-perla', 36, '#ffd1ec')}<span class="pp-hucha-dentro">${n}</span></span> <small>/ ${H.max}</small></p>
    <p class="pp-sub">${tr('Cada nivel nuevo que pasas mete perlas en la hucha. Rómpela y quédatelas todas.')}</p>
    <p class="pp-sub"><b>${tr('Se abre pagando {p}.', { p: H.precio })}</b>${ppHuchaValor(n)}</p>
    ${puede ? '' : `<p class="pp-sub">${tr('Se puede romper desde {n} perlas.', { n: H.minimo })}</p>`}`);
  if (puede) t.appendChild(ppBoton(tr('ROMPER LA HUCHA · {p}', { p: H.precio }), 'pp-btn', () => ppCompraEuros(tr('Hucha de perlas'), `<p>${tr('{n} perlas por {p}.', { n, p: H.precio })}</p>`, H.id, () => {
    const dentro = SAVE.hucha || 0, antes = SAVE.perlas || 0;
    ppPerlas(dentro); SAVE.hucha = 0; ppGuarda();
    ppHuchaRompe(t, dentro, antes, () => { ppCierra(); ppPintaLateral(); });   // el martillazo y las perlas volando (js/comun/tienda/tienda-vuelo.js, tarea #270)
  })));
  ppBotonVolver(t, ppCierra, { tema: 'ofertas' });
}
/* ---------- los botones del lado del camino ---------- */
// el botón de un pack con reloj: salir en el lado ya es salir, así que aquí empieza a contar
function ppBotonPackReloj(boton, k, ico, abre) {
  ppOfertaArranca(k);
  boton(ico, '#ffd1ec', ppOfertaReloj(k) || tr('Oferta'), () => ppAntesDeVender(abre, ppPintaLateral), true);   // sin saber la edad, primero se pregunta (tarea #254)
}
// HTML (#pp-lateral), a la derecha del camino: regalo diario, pase, hucha y las ofertas que estén abiertas
function ppPintaLateral() {
  const L = $pp('#pp-lateral'); if (!L) return;
  L.hidden = PP_PANT.actual !== 'mapa'; if (L.hidden) return;
  L.innerHTML = '';
  const boton = (ico, col, texto, f, aviso) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-lado' + (aviso ? ' pp-aviso' : '');
    b.innerHTML = `${ppIcono(ico, 58, col)}<b>${texto}</b>`; b.onclick = () => { play('select'); f(); }; L.appendChild(b);
    return b;
  };
  // partida nueva (tarea #140): lo que aún no toca sale apagado, con candado y su nivel (js/comun/pantallas/primeros-pasos-juego.js)
  ppPrimerosLado(boton('i-regalo', '#9cf0a0', tr('Regalo'), ppVentanaRegalo, !ppRegaloCogido() && ppPrimerosVe('regalo')), 'regalo');
  ppPrimerosLado(ppPaseLado(boton('i-pase', '#ffd64a', tr('Pase'), ppVentanaPase, ppPaseHayPremio() && ppPrimerosVe('pase'))), 'pase');   // anillo y escalón (js/comun/pase/pase-pantalla.js)
  ppFeriaBotonLateral(L);   // la Feria del finde, con su reloj (js/comun/feria/feria-pantalla.js)
  ppPrimerosLado(L.lastChild, 'feria');
  PP_MODOS.pide('raid', 'botonLateral', L);   // la raid entre todos, con el flag 'raid' (js/modos/raid/adaptadores/camino.js, tarea 448)
  if (ppVentaCerrada()) { if (ppInfinitas()) boton('i-infinito', '#ff4a6a', ppReloj(ppInfinitasQueda()), PP_INFINITAS.ventana, false); return; }   // menor: ni hucha ni ofertas con euros (tarea #254)
  ppPrimerosLado(boton('i-hucha', '#ffd1ec', String(SAVE.hucha || 0), ppVentanaHucha, (SAVE.hucha || 0) >= PP_CFG.hucha.minimo && ppPrimerosVe('hucha')), 'hucha');
  if (ppBienvenidaVisible() && ppPrimerosVe('oferta')) ppBotonPackReloj(boton, 'bienvenida', 'i-perlas', ppVentanaBienvenidaPack);
  if (ppPackMundo2Visible()) ppBotonPackReloj(boton, 'mundo2', 'i-regalo', ppVentanaPackMundo2);
  if (ppInfinitas()) boton('i-infinito', '#ff4a6a', ppReloj(ppInfinitasQueda()), PP_INFINITAS.ventana, false);
}

;
// Fans of Pop · REGLAS DEL PASE (dominio puro; tareas #166 y #165, ADR 165). Sin SAVE, reloj, azar ni DOM: el pase, los puntos y el
// tema entran como datos y sale el resultado. El pase es { premium, gratis: { k: true }, prem: { k: true } } (js/comun/pase/pase.js, ppPaseAlDia).
'use strict';
const PP_PASE_R = (() => {
  const f = Object.freeze;
  // Pepins, 19-11-2026 (tarjetas sobre el boceto): puntos por todo el juego, Dorado+ salta 10 escalones y, tras el último, escalones extra
  // fijos (sin azar, ADR 004). Al verlo en el navegador («se puede cumplir en 2 días si juegas mucho») eligió las tres cosas juntas:
  // pase más largo (60 escalones), un escalón cada 25 puntos y un tope de 60 puntos al día jugando (las misiones y la compra, aparte)
  const CFG = f({
    escalones: 60, porEscalon: 25, saltoPlus: 10, puntosViejos: 3, topeDia: 60,
    puntos: f({ nuevo: 2, tresEstrellas: 1, repetido: 1, duelo: 2, ticket: 1, mision: 5 }),
    extra: f({ monedas: 25, perlas: 2 }),
  });
  // los premios listos hasta el escalón `escalon`, en orden: [{ k, premium }] (de cada escalón, el gratis antes que el dorado).
  // El dorado solo con el pase comprado; lo ya cogido no sale
  function listos(pase, escalon) {
    const r = [];
    for (let k = 1; k <= escalon; k++) {
      if (!pase.gratis[k]) r.push(f({ k, premium: false }));
      if (pase.premium && !pase.prem[k]) r.push(f({ k, premium: true }));
    }
    return f(r);
  }
  // la clave con que se apunta cada premio (el servidor no cobra dos veces la misma: js/comun/tienda/perlas-libro.js)
  const clave = (temporada, premium, k) => `pase:${temporada}:${premium ? 'p' : 'g'}:${k}`;
  const claveExtra = (temporada, n) => `pase:${temporada}:x:${n}`;
  // escalón alcanzado (0 a 30), escalones extra pasados del 30 y puntos que faltan para el siguiente
  const escalon = puntos => Math.min(CFG.escalones, Math.floor(puntos / CFG.porEscalon));
  const extras = puntos => Math.max(0, Math.floor(puntos / CFG.porEscalon) - CFG.escalones);
  const falta = puntos => CFG.porEscalon - (puntos % CFG.porEscalon);
  // los puntos que faltan para el próximo premio (cada escalón da uno), para el botón del lado del camino; null si ya no queda ninguno.
  // `ultimo`: el último escalón con premio (en el pase nuevo no hay: tras el 60 siguen los extra). Vale para el pase de siempre
  // pasándole sus cifras (un escalón cada 3 puntos, 30 escalones)
  function faltaPremio(puntos, porEscalon = CFG.porEscalon, ultimo = Infinity) {
    const p = Math.max(0, Math.floor(puntos || 0)), paso = Math.max(1, Math.floor(porEscalon || 1));
    return Math.floor(p / paso) >= ultimo ? null : paso - (p % paso);
  }
  // los puntos de ganar un nivel: nuevo 2 (+1 con tres estrellas) o repetido 1, más 1 por cada ticket de la Feria que dio
  const deNivel = (nuevo, estrellas, tickets = 0) => (nuevo ? CFG.puntos.nuevo + (estrellas === 3 ? CFG.puntos.tresEstrellas : 0) : CFG.puntos.repetido)
    + Math.max(0, tickets || 0) * CFG.puntos.ticket;
  // suma n puntos (los negativos o los que no son número no cuentan): { puntos, sube } (sube: escalones nuevos, contando los extra)
  function suma(puntos, n) {
    const m = n > 0 ? Math.floor(n) : 0, despues = puntos + m;
    return f({ puntos: despues, sube: Math.floor(despues / CFG.porEscalon) - Math.floor(puntos / CFG.porEscalon) });
  }
  // de n puntos ganados jugando, los que caben hoy (`hoy`: los ya ganados jugando hoy); las misiones y la compra no tienen tope
  const conTope = (hoy, n) => Math.max(0, Math.min(n > 0 ? Math.floor(n) : 0, CFG.topeDia - Math.max(0, hoy || 0)));
  // los puntos que da comprar el pase: el Dorado+ salta 10 escalones al momento; el normal, ninguno
  const deCompra = plus => (plus ? CFG.saltoPlus * CFG.porEscalon : 0);
  // escalones extra por recoger (`cogidos`: los ya recogidos) y lo que da cada uno (25 monedas; 2 perlas más con el Dorado)
  const extrasListos = (puntos, cogidos = 0) => Math.max(0, extras(puntos) - cogidos);
  const premioExtra = premium => (premium ? f({ monedas: CFG.extra.monedas, perlas: CFG.extra.perlas }) : f({ monedas: CFG.extra.monedas }));
  // los puntos del pase viejo (un escalón cada 3) en la escala nueva, sin perder escalón. Se guardan aparte: así el pase de siempre
  // (flag cerrado) sigue con los suyos
  function desdeViejos(viejos) {
    const v = CFG.puntosViejos, p = Math.max(0, viejos || 0);
    return Math.floor(p / v) * CFG.porEscalon + Math.floor((p % v) * CFG.porEscalon / v);
  }
  // los premios de cada escalón con el tema del mes (js/comun/pase/pase-temas.js). Gratis: monedas y una ayuda cada 5.
  // Dorado: la bandeja (40) y el compañero (60) de la temporada, exclusivos de ese mes; en el 30, un puñado de perlas; además perlas,
  // ayudas e infinitos
  const AYUDAS_G = f(['martillo', 'bomba', 'toques3', 'pista', 'deshacer', 'martillo']);
  const BANDEJA = 40, MITAD = 30;
  function gratis(k) {
    if (k % 5 === 0) return f({ ayudas: f({ [AYUDAS_G[(k / 5 - 1) % AYUDAS_G.length]]: 1 }) });
    return f({ monedas: 20 + 5 * Math.floor(k / 6) });
  }
  function doradoBase(k, tema) {
    if (k === CFG.escalones) return f({ perlas: 5, companero: tema.companero });
    if (k === BANDEJA) return f({ bandeja: tema.bandeja });
    if (k === MITAD) return f({ perlas: 10 });
    if (k % 10 === 0) return f({ infinitas: 60 });
    if (k % 3 === 0) return f({ ayudas: f({ [k % 2 ? 'martillo' : 'bomba']: 2 }) });
    if (k % 4 === 0) return f({ infinitas: 30 });
    return f({ perlas: 3 });
  }
  // la SUPERBOMBA del Pase dorado (tarea 460, Pepins 29-11-2026): una en los escalones 20 y 40, sumada a lo que ya traiga ese escalón. Solo vale en la raid.
  // El Pase de siempre (30 escalones) pasa los suyos en `en`: el 20 y el último (Pepins, 29-11-2026)
  const SUPERBOMBA_EN = f([20, 40]);
  const conSuperbomba = (k, premio, en = SUPERBOMBA_EN) => (en.includes(k) ? f({ ...premio, ayudas: f({ ...premio.ayudas, superbomba: 1 }) }) : premio);
  // `conRaid`: el jugador ya tiene la raid (PP_RAID_CAMINO.disponible); si no, el escalón trae lo de siempre, como la tienda, que no se la vende
  const dorado = (k, tema, conRaid = false) => conSuperbomba(k, doradoBase(k, tema), conRaid ? SUPERBOMBA_EN : []);
  // cuánto falta (ms) para que cambien las misiones del día: la medianoche del móvil, como RETOSL (tarea 375)
  const hastaMisiones = ahora => new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1) - ahora;
  // los dorados que solo salen ese mes (la etiqueta SOLO ESTE MES)
  const exclusivo = (k, premium) => premium && (k === BANDEJA || k === CFG.escalones);
  return f({ CFG, listos, clave, claveExtra, escalon, extras, falta, faltaPremio, deNivel, suma, conTope, deCompra, extrasListos, premioExtra, desdeViejos, gratis, dorado, conSuperbomba, SUPERBOMBA_EN, exclusivo, hastaMisiones });
})();

;
// Fans of Pop · TEMAS DEL PASE (tarea #165, ADR 165; Pepins, 19-11-2026: «un tema al mes»). Cada mes el pase cambia de nombre y
// colores y trae su bandeja y su compañero exclusivos (dorado 40 y 60). Datos puros: el mes entra como número (1 a 12).
// La bandeja de cada tema está en PP_BANDEJAS (js/comun/dibujo/bandeja.js, `temporada: true`). Los compañeros, de momento, los dos que solo da el
// pase dorado (js/comun/coleccion/companeros-datos.js); los exclusivos nuevos de cada mes, con su dibujo de Yoshi, llegarán por tandas.
'use strict';
const PP_PASE_TEMAS = (() => {
  const f = Object.freeze;
  const t = (nombre, color, color2, bandeja, companero) => f({ nombre, color, color2, bandeja, companero });
  const MESES = f([
    t('Invierno de gelatina', '#9fd8ff', '#3a8ee6', 'escarcha', 'caballito'),
    t('Corazones de azúcar', '#ff9cc4', '#e2559c', 'corazones', 'luciernaga'),
    t('Primavera de chuche', '#9cf0a0', '#3fc277', 'brote', 'caballito'),
    t('Lluvia de colores', '#a8e4ff', '#2f8fd0', 'charco', 'luciernaga'),
    t('Jardín en flor', '#ffd1ec', '#ff6ec7', 'petalo', 'caballito'),
    t('Verano de helado', '#fff0a0', '#ffb020', 'helado', 'luciernaga'),
    t('Playa de gelatina', '#9ff0e8', '#1fb8a8', 'ola', 'caballito'),
    t('Feria de verano', '#ffd27a', '#ff7a1a', 'farolillo', 'luciernaga'),
    t('Vuelta al cole', '#ffe680', '#e0a000', 'pupitre', 'caballito'),
    t('Otoño de gelatina', '#ffb878', '#d86a1a', 'hojas', 'luciernaga'),
    t('Calabazas dulces', '#ffa860', '#e0601a', 'calabaza', 'caballito'),
    t('Navidad de gelatina', '#ff8a8a', '#d83a3a', 'nieve', 'luciernaga'),
  ]);
  // el tema de una temporada «AAAA-MM»
  const de = temporada => MESES[(Number(String(temporada).slice(5, 7)) || 1) - 1];
  return f({ MESES, de });
})();

;
// Fans Of · RETOS PARA JUEGOS LIGEROS: misiones diarias, semanales y logros sin oro, gemas ni pase de core.
// El SISTEMA es común (qué misiones salen cada día, cómo se cuentan los avisos, qué está listo para cobrar);
// el juego pone sus DATOS y sus FIRMAS (dónde guarda, cómo paga, qué día es). Las pantallas son del juego.
// Uso:  const RETOS_X = RETOSL.crear({ save: () => SAVE, guardar, pagar, diarias, semanales, logros, nDiarias: 3, nSemanales: 2 });
//   save()          el objeto de la partida del juego (se guarda tal cual en la nube); aquí se usa su campo `retos`
//   guardar()       guarda la partida (y avisa a la cuenta) tras cada cambio
//   pagar(r, tipo)  entrega el premio r (el juego sabe en qué moneda); tipo: 'diaria' | 'semanal' | 'logro'
//   diarias, semanales   [{ id, txt, goal, ev, r }]: cada día/semana salen n de la lista, las mismas para todo el mundo
//   logros               [{ id, txt, goal, ev, r }]: se miden contra el total de toda la vida de ese evento
// El juego avisa de lo que pasa con evento(ev, n) (suma) o maximo(ev, n) (se queda con el mayor). Para el resto de reglas del
// proyecto (textos en español con tr(), monedas ganada/comprada) ver docs/guia/core/retos.md.
// Nota: retos.js (el de Rumble, TD y Survivors) no usa esto todavía; su migración está en docs/decisiones/023.
'use strict';
const RETOSL = (() => {
  const dosCifras = n => String(n).padStart(2, '0');
  const diaDe = d => d.getFullYear() + '-' + dosCifras(d.getMonth() + 1) + '-' + dosCifras(d.getDate());
  function lunesDe(d) { const atras = (d.getDay() + 6) % 7; return diaDe(new Date(d.getFullYear(), d.getMonth(), d.getDate() - atras)); }
  function semillaDe(texto) { let h = 7; for (const ch of texto) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
  function azar(semilla) { let a = semilla >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // n misiones de la lista, siempre las mismas para la misma clave (el día o la semana)
  function sortea(lista, n, clave) {
    const R = azar(semillaDe(clave)), resto = lista.slice(), salen = [];
    while (salen.length < n && resto.length) salen.push(resto.splice(Math.floor(R() * resto.length), 1)[0]);
    return salen.map(m => ({ id: m.id, prog: 0, cobrada: false }));
  }

  function crear(cfg) {
    const nD = cfg.nDiarias || 3, nS = cfg.nSemanales || 2;
    const hoy = cfg.hoy || (() => new Date());
    function datos() {
      const s = cfg.save(); if (!s.retos) s.retos = { dia: null, semana: null, total: {}, logros: {} };
      return s.retos;
    }
    // renueva las listas cuando cambia el día o la semana (o si la lista de datos cambió)
    function repasa() {
      const r = datos(), ahora = hoy(), dia = diaDe(ahora), sem = lunesDe(ahora);
      const cambioD = !r.dia || r.dia.clave !== dia || r.dia.lista.length !== Math.min(nD, cfg.diarias.length) || r.dia.lista.some(m => !cfg.diarias.some(x => x.id === m.id));
      const cambioS = !r.semana || r.semana.clave !== sem || r.semana.lista.length !== Math.min(nS, cfg.semanales.length) || r.semana.lista.some(m => !cfg.semanales.some(x => x.id === m.id));
      if (cambioD) r.dia = { clave: dia, lista: sortea(cfg.diarias, nD, 'd' + dia) };
      if (cambioS) r.semana = { clave: sem, lista: sortea(cfg.semanales, nS, 'w' + sem) };
      if (cambioD || cambioS) cfg.guardar();
      return r;
    }
    const defDe = (p, id) => (p === 'l' ? cfg.logros : p === 'd' ? cfg.diarias : cfg.semanales).find(x => x.id === id);

    // el juego avisa de lo que pasa: suma n a las misiones de ese evento y al total de toda la vida
    function evento(ev, n) {
      n = n === undefined ? 1 : n; if (!(n > 0)) return;
      const r = repasa();
      for (const lista of [r.dia.lista, r.semana.lista]) {
        const p = lista === r.dia.lista ? 'd' : 's';
        for (const m of lista) { const d = defDe(p, m.id); if (d && d.ev === ev && !m.cobrada) m.prog = Math.min(d.goal, m.prog + n); }
      }
      r.total[ev] = (r.total[ev] || 0) + n; cfg.guardar();
    }
    // como evento, pero para lo que se mide por el mejor valor (el rango más alto alcanzado)
    function maximo(ev, n) {
      const r = repasa(); if (!(n > (r.total[ev] || 0))) return;
      r.total[ev] = n; cfg.guardar();
    }

    // lo que enseña la pantalla: [{ id, txt, goal, prog, r, listo, cobrada }]
    function lista(p) {
      const r = repasa();
      if (p === 'l') return cfg.logros.map(d => { const prog = Math.min(d.goal, r.total[d.ev] || 0); return { id: d.id, txt: d.txt, goal: d.goal, prog, r: d.r, listo: prog >= d.goal, cobrada: !!r.logros[d.id] }; });
      const mias = p === 'd' ? r.dia.lista : r.semana.lista;
      return mias.map(m => { const d = defDe(p, m.id); return { id: m.id, txt: d.txt, goal: d.goal, prog: m.prog, r: d.r, listo: m.prog >= d.goal, cobrada: m.cobrada }; });
    }
    function cobrar(p, id) {
      const r = repasa(), d = defDe(p, id); if (!d) return false;
      if (p === 'l') { if (r.logros[id] || (r.total[d.ev] || 0) < d.goal) return false; r.logros[id] = 1; }
      else { const m = (p === 'd' ? r.dia.lista : r.semana.lista).find(x => x.id === id); if (!m || m.cobrada || m.prog < d.goal) return false; m.cobrada = true; }
      cfg.pagar(d.r, p === 'l' ? 'logro' : p === 'd' ? 'diaria' : 'semanal'); cfg.guardar(); return true;
    }
    // cuántos premios esperan en cada lista (para el globo del botón)
    function listos(p) { return lista(p).filter(x => x.listo && !x.cobrada).length; }
    function listosTodos() { return listos('d') + listos('s') + listos('l'); }
    return { evento, maximo, lista, cobrar, listos, listosTodos };
  }
  return { crear };
})();

;
// Fans of Pop · LOS COMBOS, LAS REGLAS (dominio; tarea 396, ADR 234). Un COMBO xN es el N-ésimo toque seguido que revienta 3 burbujas o
// más (js/comun/partida/tablero.js). Desde x3 cada paso da puntos para el ranking de la semana (x3 = 1, x4 = 2, x5 = 3…; en Pesadilla, el doble) y las
// mismas monedas, con un tope al día (PP_CFG.combos.topeDia). Funciones puras sobre lo que se les pasa (el día 'AAAA-MM-DD' de España y lo
// guardado): sin reloj, azar, SAVE ni dibujo. Lo usa js/comun/combos/combos.js.
// Lo guardado: { dia, monedas (las dadas hoy por combos), lunes (el lunes de la semana del ranking), puntos (los de esa semana),
// subido (los que ya tiene el servidor), record (el mayor combo de siempre), previa ({ lunes, puntos } de la semana anterior que aún no
// tiene el servidor, o null: al cambiar de semana sin red no se pierden) }.
'use strict';
const PP_COMBOS_R = (() => {
  const DIA = /^\d{4}-\d{2}-\d{2}$/;
  const TOPE_SEMANA = 50000;   // los puntos de una semana, como mucho (el mismo tope que pop_combo_marca, servidor/200)
  const entero = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const diaValido = d => typeof d === 'string' && DIA.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d + 'T00:00:00Z').toISOString().startsWith(d);

  // los puntos (y monedas) de un paso de combo: nada hasta x3; en Pesadilla (`lo`), el doble
  const puntos = (n, lo) => (entero(n) >= 3 ? (entero(n) - 2) * (lo ? 2 : 1) : 0);
  // el combo tras el salto de un compañero (Pepins, 26-11-2026): si revienta 3 o más, sube uno, como un toque tuyo; si revienta menos,
  // no lo rompe
  const deAmigo = (combo, golpes) => entero(combo) + (entero(golpes) >= 3 ? 1 : 0);

  // el lunes de la semana de un día (la semana del ranking va de lunes a domingo); `atras` semanas antes
  function lunes(dia, atras = 0) {
    const d = new Date(dia + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) - 7 * atras);
    return d.toISOString().slice(0, 10);
  }

  // lo de la semana pasada que el servidor aún no tiene: solo vale la semana justo anterior (el servidor no admite más atrás)
  function previaDe(s, l) {
    const ant = lunes(l, 1);
    if (s.lunes === ant && entero(s.puntos) > entero(s.subido)) return Object.freeze({ lunes: ant, puntos: entero(s.puntos) });
    const p = s.previa;
    return p && p.lunes === ant && entero(p.puntos) > 0 ? Object.freeze({ lunes: ant, puntos: entero(p.puntos) }) : null;
  }
  // lo guardado, al día de hoy: otro día pone a cero las monedas de hoy; otra semana, los puntos (lo que quedó sin subir pasa a `previa`).
  // El récord no se pierde nunca
  function deHoy(g, dia) {
    const s = g && typeof g === 'object' ? g : {}, l = lunes(dia);
    const mismaSemana = s.lunes === l;
    return Object.freeze({
      dia, monedas: s.dia === dia ? entero(s.monedas) : 0, lunes: l,
      puntos: mismaSemana ? entero(s.puntos) : 0, subido: mismaSemana ? entero(s.subido) : 0, record: entero(s.record),
      previa: mismaSemana ? (s.previa && s.previa.lunes === lunes(l, 1) ? s.previa : null) : previaDe(s, l),
    });
  }

  // un paso de combo xN: { estado, puntos, monedas (las que caben bajo el tope de hoy), record (¿bate un récord que ya había?) }
  function paso(g, dia, n, lo, topeDia) {
    const e = deHoy(g, dia), p = puntos(n, lo), m = Math.min(p, Math.max(0, entero(topeDia) - e.monedas));
    const supera = entero(n) > e.record;
    const estado = Object.freeze({ ...e, monedas: e.monedas + m, puntos: Math.min(TOPE_SEMANA, e.puntos + p), record: supera ? entero(n) : e.record });
    return Object.freeze({ estado, puntos: p, monedas: m, record: supera && e.record > 0 });
  }

  // lo que falta subir, en orden: la semana anterior (si quedó algo) y la de ahora → [{ lunes, puntos }]
  function pendientes(e) {
    if (!e) return [];
    const r = [];
    if (e.previa) r.push(Object.freeze({ lunes: e.previa.lunes, puntos: e.previa.puntos }));
    if (e.puntos > e.subido) r.push(Object.freeze({ lunes: e.lunes, puntos: e.puntos }));
    return r;
  }
  // tras subir `p` puntos de la semana `l`: se apuntan como subidos (si mientras tanto llegaron más, siguen pendientes)
  function trasSubir(e, l, p) {
    if (l === e.lunes) return Object.freeze({ ...e, subido: Math.max(e.subido, entero(p)) });
    if (e.previa && l === e.previa.lunes && entero(p) >= e.previa.puntos) return Object.freeze({ ...e, previa: null });
    return e;
  }

  return Object.freeze({ TOPE_SEMANA, diaValido, puntos, deAmigo, lunes, deHoy, paso, pendientes, trasSubir });
})();

;
// Fans of Pop · LOS COMBOS, EL SERVIDOR (tarea 396, ADR 234; servidor/200-pop-combos-semana.sql). Por puertos, sin globales ni DOM:
// · sube(lunes, puntos): tus puntos de combo de esa semana (pop_combo_marca; el servidor se queda con los mayores) → { ok, puesto, total }.
// · ranking(lunes): el ranking de esa semana (pop_combo_ranking) → { ok, lista: [los 50 primeros], yo, total }.
// Puertos: rpc(nombre, args) (como CUENTA.rpc) y hay() (¿hay cuenta?). Los fallos son resultados con nombre: sin_cuenta, sin_red y
// no_vale (el servidor no la quiere: semana fuera de plazo o puntos imposibles; no se reintenta).
'use strict';
const PP_COMBO_SERVIDOR = Object.freeze({
  crea({ rpc, hay }) {
    const error = motivo => Object.freeze({ ok: false, error: motivo });
    const motivo = e => { const m = String(e && (e.message || e)); return /puntos_imposibles|semana_no_vale/.test(m) ? 'no_vale' : /sin_sesion/.test(m) ? 'sin_cuenta' : 'sin_red'; };
    async function sube(lunes, puntos) {
      if (!hay()) return error('sin_cuenta');
      try {
        const d = (await rpc('pop_combo_marca', { p_lunes: lunes, p_puntos: puntos })) || {};
        return Object.freeze({ ok: true, puesto: d.puesto || 0, total: d.total || 0 });
      } catch (e) { return error(motivo(e)); }
    }
    async function ranking(lunes) {
      if (!hay()) return error('sin_cuenta');
      try {
        const d = (await rpc('pop_combo_ranking', { p_lunes: lunes })) || {};
        return Object.freeze({ ok: true, lista: d.lista || [], yo: d.yo || null, total: d.total || 0 });
      } catch (e) { return error(motivo(e)); }
    }
    return Object.freeze({ sube, ranking });
  },
});

;
// Fans of Pop · LOS COMBOS (tarea 396, ADR 234; reglas en js/comun/combos/combo-reglas.js, servidor en js/comun/combos/combo-servidor.js). Pepins, 26-11-2026: sacar
// partido a los combos de los niveles. Todo en PP_COMBO (sin flag desde el 26-11-2026: van siempre):
// · toque(T, bueno): tras cada toque tuyo (js/comun/partida/partida.js). Desde COMBO x3 da monedas (con tope al día) y puntos para el ranking de la
//   semana, en Pesadilla el doble; apunta tu mejor combo del nivel (T.comboMax) y si has batido tu récord (T.comboRecord); cuenta para
//   las misiones del Pase (js/comun/pase/pase-nuevo.js) y para los logros de combo de aquí (LOGROS).
// · amigo(T, golpes): tras el salto de un compañero (js/comun/partida/partida.js): con 3 o más sube el combo; con menos, no lo rompe.
// · sube(): sube tus puntos si el servidor aún no los tiene (también lo que quedó de la semana anterior): sola, 4 s tras el último combo, y
//   desde ppSubeMarcas (js/comun/amigos/ranking.js); sin red, quedan para luego.
// · ranking(lunes): el de esa semana tras subir lo tuyo, para la pestaña «Combos» (js/comun/amigos/ranking.js). lunes(): el lunes de esta semana.
// · logros(): la lista de logros para la ventana del Pase (js/comun/combos/combos-vista.js) y cobrar(id); titulos(): los logros ya conseguidos, que
//   dan los títulos de perfil que no se compran (js/comun/coleccion/perfil-catalogo.js, `logro`).
// El día es el de España con el reloj de confianza (HORA). Lo de la semana se guarda en SAVE.combo; los logros, en SAVE.comboLogros.
'use strict';
const PP_COMBO = (() => {
  const srv = PP_COMBO_SERVIDOR.crea({ rpc: (n, a) => CUENTA.rpc(n, a), hay: () => ppHayRanking() });
  let subida = null, espera = 0;   // la subida en marcha (una a la vez) y el reloj de la próxima
  const ESPERA_SUBIR = 4000;   // ms tras el último combo antes de subir los puntos
  const dia = () => new Date(typeof HORA !== 'undefined' ? HORA.ahora() : Date.now()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
  const lunes = () => PP_COMBOS_R.lunes(dia());
  // los logros, para siempre (RETOSL de core: se miden contra el total o el máximo de toda la vida)
  const DEF_LOGROS = Object.freeze([
    { id: 'x5', txt: 'Haz un COMBO x5', goal: 5, ev: 'comboMax', r: { monedas: 50 } },
    { id: 'cien', txt: 'Haz 100 combos', goal: 100, ev: 'combos', r: { monedas: 100 } },
    { id: 'x8', txt: 'Haz un COMBO x8', goal: 8, ev: 'comboMax', r: { titulo: 'Combo infinito' } },
    { id: 'p5', txt: 'Haz un COMBO x5 en Pesadilla', goal: 5, ev: 'comboMaxP', r: { titulo: 'Pesadilla en cadena' } },
  ]);
  const LOGROS = RETOSL.crear({
    save: () => { SAVE.comboLogros = SAVE.comboLogros || {}; return SAVE.comboLogros; },
    guardar: () => ppGuarda(),
    pagar: r => { if (r.monedas) SAVE.monedas += r.monedas; },
    diarias: [], semanales: [], nDiarias: 0, nSemanales: 0,
    logros: DEF_LOGROS,
  });

  // lo que cuenta un paso de combo para misiones y logros: un combo «cuenta» al llegar a x3
  function cuenta(n, lo) {
    if (n === 3) { LOGROS.evento('combos', 1); ppPaseMision('combo3'); }
    if (n === 4) ppPaseMision('combo4');
    LOGROS.maximo('comboMax', n);
    if (lo) LOGROS.maximo('comboMaxP', n);
  }
  function toque(T, bueno) {
    if (T.nim || !bueno || (T.d && T.d.practica)) return;   // en la práctica de combos (js/comun/combos/combo-guia.js), nada de premios
    T.comboMax = Math.max(T.comboMax || 0, T.combo);
    if (T.combo < 3) return;
    const r = PP_COMBOS_R.paso(SAVE.combo, dia(), T.combo, T.lo, PP_CFG.combos.topeDia);
    SAVE.combo = r.estado; SAVE.monedas += r.monedas;
    if (r.record) T.comboRecord = true;
    if (r.monedas) ppFlota('+' + r.monedas, 270, 330, '#ffb000');
    cuenta(T.combo, T.lo);
    ppGuarda();
    clearTimeout(espera); espera = setTimeout(sube, ESPERA_SUBIR);   // los puntos suben solos al poco del último combo
  }
  // el salto de un compañero (js/comun/partida/partida.js, una vez por salto): si revienta 3 o más, sube tu combo (con sus monedas, puntos, misiones y logros, como un toque
  // tuyo); si revienta menos, no lo rompe. Devuelve si ha subido. En Pesadilla y en los duelos no saltan
  function amigo(T, golpes) {
    if (T.nim || T.lo || !(golpes >= 3)) return false;
    T.combo = PP_COMBOS_R.deAmigo(T.combo, golpes);
    toque(T, true);
    return true;
  }

  // sube lo pendiente, de uno en uno: primero lo que quedó de la semana anterior y luego lo de esta. Sin red, se queda para luego;
  // lo que el servidor no quiere (no_vale) se da por subido para no repetirlo siempre
  function sube() {
    if (subida) return subida.then(() => sube());   // tras la que está en marcha, por si ya hay más puntos
    const [p] = PP_COMBOS_R.pendientes(PP_COMBOS_R.deHoy(SAVE.combo, dia()));
    if (!p) return Promise.resolve(null);
    subida = srv.sube(p.lunes, p.puntos).then(r => {
      if (r.ok || r.error === 'no_vale') { SAVE.combo = PP_COMBOS_R.trasSubir(PP_COMBOS_R.deHoy(SAVE.combo, dia()), p.lunes, p.puntos); ppGuarda(); }
      if (r.ok) PP_RANK.datos = {};
      return r;
    }).finally(() => { subida = null; });
    return subida.then(r => (r.ok || r.error === 'no_vale' ? sube().then(() => r) : r));
  }
  // el ranking de una semana, después de subir lo tuyo (así te ves con tus puntos de ahora)
  const ranking = semana => sube().then(() => srv.ranking(semana));

  const logros = () => LOGROS.lista('l');
  const cobrar = id => LOGROS.cobrar('l', id);
  // los logros ya conseguidos, para los títulos del perfil: se leen del total guardado, sin tocar nada (lo llama el dibujo del perfil)
  function titulos() {
    const total = (SAVE.comboLogros && SAVE.comboLogros.retos && SAVE.comboLogros.retos.total) || {};
    return Object.fromEntries(DEF_LOGROS.filter(l => (total[l.ev] || 0) >= l.goal).map(l => [l.id, true]));
  }
  return Object.freeze({ lunes, toque, amigo, sube, ranking, logros, cobrar, titulos });
})();

;
// Fans of Pop · PASE, RACHA y REGALO DIARIO («copiarnos de Candy Crush», Daniel, 30-10-2026). Todo fijo, sin azar (ADR 004).
// · PASE DE TEMPORADA (un mes natural): el pase completo (puntos por todo, tema del mes, misiones, Dorado+ y escalones extra) vive
//   en js/comun/pase/pase-nuevo.js y js/comun/pase/pase-pantalla.js; aquí, el pase de la temporada, sus premios por recoger y el vuelo de iconos. Cada
//   escalón tiene un premio GRATIS y uno PREMIUM; los premios se recogen a mano (el botón del pase brilla cuando hay alguno).
// · RACHA: cada nivel nuevo seguido sin perder un corazón suma 1 (hasta PP_CFG.racha.max) y da esos toques de más al empezar
//   los niveles normales (partida.js); perder un corazón la corta (monedero.js).
// · REGALO DIARIO: uno al día, el mismo para cada día de la semana (el domingo, el gordo). Como la ruleta de Candy Crush, pero sin
//   azar.
'use strict';
/* ---------- tras ganar un nivel nuevo ---------- */
function ppPremiosCandy(d, estrellas) {
  SAVE.racha = Math.min(PP_CFG.racha.max, (SAVE.racha || 0) + 1); ppTutorial('racha');
  ppMeteHucha(d.jefe);
  const P = ppPaseAlDia(); P.puntos += 1 + (estrellas === 3 ? 1 : 0);   // los puntos de antes del pase completo: solo pasan a la escala nueva la primera vez (ppPasePuntos)
  ppGuarda();
}
/* ---------- el pase ---------- */
const ppTemporada = () => ppHoy().slice(0, 7);   // «2026-10»
// el pase de esta temporada (si cambia el mes, empieza uno nuevo)
function ppPaseAlDia() {
  if (!SAVE.pase || SAVE.pase.t !== ppTemporada()) SAVE.pase = { t: ppTemporada(), puntos: 0, premium: false, gratis: {}, prem: {} };
  return SAVE.pase;
}
// el escalón: de los puntos del pase (js/comun/pase/pase-nuevo.js)
const ppEscalon = () => PP_PASE_R.escalon(ppPasePuntos());
// los premios por recoger (reglas en js/comun/pase/pase-reglas.js), también los escalones extra ({ extra: true })
const ppPaseListos = () => [...PP_PASE_R.listos(ppPaseAlDia(), ppEscalon()), ...ppPaseExtrasListos()];
const ppPaseHayPremio = () => ppPaseListos().length > 0;
// entrega un premio del pase (con su clave, para que el servidor no cobre dos veces sus perlas) y lo marca cogido
function ppPaseEntrega(k, premium, extra) {
  if (extra) { ppPaseEntregaExtra(); return; }   // un escalón extra (js/comun/pase/pase-nuevo.js)
  const P = ppPaseAlDia();
  ppDaPremio(ppPremioPaseNuevo(k, premium), { motivo: 'pase', clave: PP_PASE_R.clave(P.t, premium, k) });
  (premium ? P.prem : P.gratis)[k] = true;
}
// vuelve a pintar la ventana sin mover la lista
function ppPaseRepinta() {
  ppPintaLateral();
  if ($pp('#pp-modal').hidden || !$pp('#pp-tarjeta.pp-pase-ventana')) return;   // la cerraste mientras volaban: no se vuelve a abrir
  const LISTA = '.pp-pase, .pp-pase-carril', t = $pp('#pp-tarjeta'), l = $pp(LISTA);
  const y = { t: t.scrollTop, top: l ? l.scrollTop : 0, left: l ? l.scrollLeft : 0 };   // la lista (o el carril del pase nuevo) y la ventana
  ppVentanaPase(true); const l2 = $pp(LISTA); if (l2) { l2.scrollTop = y.top; l2.scrollLeft = y.left; } t.scrollTop = y.t; ppPintaLateral();
}
// la caja de un premio (gratis o dorado) del escalón k (`px`: el tamaño de sus iconos)
function ppPaseCaja(P, e, k, premium, px = 24) {
  const caja = document.createElement('button'); caja.type = 'button';
  const cogido = premium ? P.prem[k] : P.gratis[k], puede = k <= e && !cogido && (!premium || P.premium);
  caja.className = 'pp-pase-premio' + (premium ? ' pp-premium' : '') + (cogido ? ' pp-cogido' : '') + (puede ? ' pp-listo' : '');
  caja.dataset.k = k; caja.dataset.p = premium ? 'p' : 'g';
  caja.innerHTML = ppPremioCandyHtml(ppPremioPaseNuevo(k, premium), px) + (premium && !P.premium ? '<s></s>' : '');
  caja.onclick = () => ppPaseRecoge([{ k, premium }]);
  return caja;
}
/* ---------- recoger (uno o todos, tarea #166) ---------- */
// entrega los premios `lista` ([{ k, premium }]) y los hace volar a la barra de arriba; los números suben al llegar
function ppPaseRecoge(lista) {
  const listos = ppPaseListos().filter(p => lista.some(q => q.k === p.k && q.premium === p.premium && !q.extra === !p.extra));
  if (!listos.length) return;
  const antes = { monedas: SAVE.monedas, perlas: SAVE.perlas || 0 };
  const sel = p => (p.extra ? '.pp-pase-extra .pp-ico' : `.pp-pase-premio[data-k="${p.k}"][data-p="${p.premium ? 'p' : 'g'}"] .pp-ico`);
  const iconos = [...new Set(listos.flatMap(p => [...document.querySelectorAll(sel(p))]))].filter(ppPaseSeVe);
  for (const p of listos) ppPaseEntrega(p.k, p.premium, p.extra);
  ppGuarda(); play('ppPremio'); ppVibra([20, 30, 20]);
  document.querySelectorAll('.pp-pase-todo, .pp-pase-premio.pp-listo, .pp-pase-extra.pp-listo').forEach(b => { b.disabled = true; b.classList.remove('pp-listo'); });
  ppPaseVuela(iconos, antes, ppPaseRepinta);
}
// solo vuelan los iconos que se ven en la lista o en el carril (los de fuera saldrían de debajo de la ventana)
function ppPaseSeVe(i) {
  const l = i.closest('.pp-pase, .pp-pase-carril'), a = i.getBoundingClientRect(), b = l ? l.getBoundingClientRect() : a;
  return a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right;
}
// cada icono vuela a su sitio de la barra (monedas, perlas o, lo demás, al centro); al final, `fin()`
function ppPaseVuela(iconos, antes, fin) {
  const barra = $pp('#pp-modal .pp-vic-arriba'), vuelan = iconos.slice(0, PP_PASE_VUELO.max);
  if (!barra || !vuelan.length) { fin(); return; }
  const destino = i => barra.querySelector(i.dataset.i === 'i-moneda' ? '.pp-vic-caja-mon .pp-ico' : i.dataset.i === 'i-perla' ? '.pp-vic-caja-per .pp-ico' : '.pp-vic-vidas') || barra;
  let llegadas = 0;
  const llega = () => {
    llegadas++; play('ppPop', llegadas);
    if (llegadas === 1) ppPaseCuentas(antes, vuelan.length);
    if (llegadas === vuelan.length) setTimeout(fin, 350);
  };
  vuelan.forEach((i, n) => ppVicVuelaNodo(i, i.getBoundingClientRect(), destino(i).getBoundingClientRect(), n * PP_PASE_VUELO.cada, llega));
}
const PP_PASE_VUELO = Object.freeze({ max: 16, cada: 70 });   // cuántos iconos vuelan como mucho y cada cuántos ms sale uno
// los números de la barra suben de lo que había a lo que hay mientras llegan los iconos
function ppPaseCuentas(antes, n) {
  const seg = (n * PP_PASE_VUELO.cada + 300) / 1000;
  ppVicCuenta($pp('#pp-modal .pp-vic-mon'), antes.monedas, SAVE.monedas, seg, 0);
  ppVicCuenta($pp('#pp-modal .pp-vic-per'), antes.perlas, SAVE.perlas || 0, seg, 0);
  document.querySelectorAll('#pp-modal .pp-vic-caja').forEach(c => { c.classList.remove('pp-brilla'); void c.offsetWidth; c.classList.add('pp-brilla'); });
}
// al llegar al camino: el regalo del día si no se ha abierto (una vez por sesión) o el pack de bienvenida cuando toca
function ppAlLlegarAlCamino() {
  const ficha = PP_FICHA.toma();   // tras ¡SIGUIENTE!, la ficha del nivel que toca, si nada de lo de antes sale; se gasta siempre (js/comun/mundos/ficha-nivel.js, tarea 447)
  if (PP_PANT.actual !== 'mapa' || !$pp('#pp-modal').hidden) return;   // solo si sigues en el camino (no al entrar en un nivel)
  if (ppMiraPresentacion()) return;   // un mundo nuevo: primero su presentación; al cerrarla se vuelve aquí (js/comun/mundos/mundo-presenta-juego.js, tarea #272)
  if (ppPrimerosEstreno()) { ppCuentaAlEstrenar(); return; }   // Lola estrena algo: la invitación a crear cuenta espera a que acabe (js/comun/amigos/cuenta-invitacion-juego.js, tarea #155)
  if (ppCuentaAlLlegar()) return;   // la invitación a crear cuenta, si toca (tarea #155)
  if (ppMiraBienvenida()) return;
  if (ppMiraPackMundo2()) return;   // el segundo pack, al llegar al mundo 2 (js/comun/tienda/ofertas.js, tarea #187)
  if (ppPrimerosVe('feria') && ppFeriaAlLlegar()) return;   // premios de la feria entregados solos o su bienvenida (js/comun/feria/feria-pantalla.js)
  if (ppModoNuevoAlLlegar()) return;   // Lola avisa del Difícil o la Pesadilla recién abiertos (js/comun/camino/modo-nuevo.js, tarea #350)
  if (ficha && PP_FICHA.abreSiguiente()) return;
  if (!ppRegaloCogido() && !PP_PASE_VISTO.regalo && ppPrimerosVe('regalo')) { PP_PASE_VISTO.regalo = true; ppVentanaRegalo(); }
}
const PP_PASE_VISTO = { regalo: false };

;
// Fans of Pop · DÍAS SEGUIDOS, reglas (dominio; tarea #383, ADR 221): el Regalo diario como un camino de 7 días (y un contador con metas) que avanza cada día que
// entras, con UN DÍA DE PERDÓN (faltar un día no corta la cuenta; faltar dos, o faltar otra vez sin perdón, vuelve al día 1). El perdón
// vuelve al completar un camino de 7 y al volver al día 1. Ojo: en Pop «racha» es otra cosa (niveles seguidos sin perder corazón, js/comun/pase/pase.js).
// Funciones puras: sin reloj, azar, SAVE ni dibujo; el día llega de fuera como 'AAAA-MM-DD'. Los fallos de reglas son resultados con nombre.
'use strict';
const PP_DIAS_SEGUIDOS = Object.freeze((() => {
  const LARGO = 7;
  const DIA = /^\d{4}-\d{2}-\d{2}$/;
  const MS = 86400000;
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const entero = (n, min, max) => (Number.isInteger(n) ? Math.min(max, Math.max(min, n)) : min);
  const diaValido = d => typeof d === 'string' && DIA.test(d) && !Number.isNaN(Date.parse(d));
  const NUEVO = Object.freeze({ ultimo: '', paso: -1, total: 0, perdon: true });
  // lo guardado, limpio: `ultimo` el día del último regalo abierto, `paso` el día del camino que se abrió (0 a 6; -1 sin empezar),
  // `total` los días seguidos que llevas y `perdon` si te queda el día de perdón
  function estado(x) {
    if (!x || typeof x !== 'object' || !diaValido(x.ultimo)) return NUEVO;
    return Object.freeze({ ultimo: x.ultimo, paso: entero(x.paso, 0, LARGO - 1), total: entero(x.total, 1, 99999), perdon: x.perdon !== false });
  }
  const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / MS);
  // qué pasaría si se abre hoy: 'primero', 'sigue', 'perdon' (faltó un día y lo cubre el perdón), 'reinicia' o 'abierto' (ya está cogido;
  // también si el día va hacia atrás, para que cambiar la fecha no dé otro regalo)
  function caso(e, hoy) {
    if (!e.ultimo) return 'primero';
    const d = diasEntre(e.ultimo, hoy);
    if (d <= 0) return 'abierto';
    if (d === 1) return 'sigue';
    return d === 2 && e.perdon ? 'perdon' : 'reinicia';
  }
  const avanza = c => c === 'sigue' || c === 'perdon';
  // lo que enseña la ventana hoy: `paso` es el día del camino de hoy (0 a 6), abierto o por abrir
  function mira(guardado, hoy) {
    if (!diaValido(hoy)) return error('dia');
    const e = estado(guardado), c = caso(e, hoy), abierto = c === 'abierto';
    const paso = abierto ? e.paso : avanza(c) ? (e.paso + 1) % LARGO : 0;
    const total = abierto ? e.total : avanza(c) ? e.total + 1 : 1;
    return ok({ caso: c, abierto, paso, total, perdon: abierto ? e.perdon : c === 'sigue' ? e.perdon : c !== 'perdon' });
  }
  // METAS del contador (paso 2; Pepins, 25-11-2026): a los 3, 7, 14 y 30 días seguidos. Van por vueltas de 30: tras el día 30 vuelven a
  // salir (33, 37, 44 y 60…), y al empezar de cero también, porque se cuentan sobre los días seguidos que llevas. Como cada día suma uno,
  // cada meta se cobra una sola vez por vuelta sin tener que apuntarla.
  const METAS = Object.freeze([3, 7, 14, 30]);
  const VUELTA = 30;
  const enVuelta = total => (total < 1 ? 0 : ((total - 1) % VUELTA) + 1);
  // la meta que se alcanza justo al llegar a `total` días seguidos (su número en METAS), o -1
  const metaDe = total => METAS.indexOf(enVuelta(entero(total, 0, Infinity)));
  // el contador con `hechos` días seguidos ya abiertos: la meta siguiente, cuántos días faltan y lo que se ha avanzado hacia ella (0 a 1)
  function contador(hechos) {
    const n = entero(hechos, 0, Infinity), v = enVuelta(n) % VUELTA;
    const meta = METAS.findIndex(d => d > v), desde = meta > 0 ? METAS[meta - 1] : 0;
    return Object.freeze({ hechos: n, meta, dias: METAS[meta], faltan: METAS[meta] - v, progreso: (v - desde) / (METAS[meta] - desde) });
  }
  // abrir el regalo de hoy: da el estado nuevo para guardar, el día del camino que toca y la meta que se alcanza hoy (-1 si ninguna)
  function abre(guardado, hoy) {
    const m = mira(guardado, hoy);
    if (!m.ok) return m;
    if (m.abierto) return error('abierto');
    const completo = m.paso === LARGO - 1;
    const nuevo = Object.freeze({ ultimo: hoy, paso: m.paso, total: m.total, perdon: completo ? true : m.perdon });
    return ok({ estado: nuevo, paso: m.paso, total: m.total, caso: m.caso, completo, meta: metaDe(m.total) });
  }
  return { LARGO, METAS, VUELTA, estado, mira, abre, metaDe, contador };
})());

;
// Fans of Pop · REGALO DIARIO (tarea #262, Pepins 20-11-2026: «se ve pobre y desfasado»; boceto B: el regalo de hoy grande). El día de la
// semana decide el regalo; el domingo, el más gordo. La ventana enseña la caja y lo que toca hoy, y el calendario de los 7 días (mezcla de los bocetos A y B).
// Se abre desde el botón lateral (js/comun/tienda/ofertas.js) y sola al llegar al camino (ppAlLlegarAlCamino, js/comun/pase/pase.js). Estilo: css/regalo.css.
// DÍAS SEGUIDOS (tarea #383, ADR 221; solo en pruebas: alfa y desarrollo): el regalo no va por día de la semana, sino por tu día del
// camino de 7, con un día de perdón, y debajo un contador con metas (3, 7, 14 y 30 días). Las reglas, en js/comun/pase/dias-seguidos.js; aquí solo
// se guarda (SAVE.diasSeguidos), se dan los premios y se pinta.
'use strict';
const PP_REGALOS = [{ monedas: 30 }, { ayudas: { martillo: 1 } }, { monedas: 50 }, { ayudas: { toques3: 1 } }, { perlas: 2 }, { ayudas: { bomba: 1 } },
  { perlas: 5, ayudas: { martillo: 1, bomba: 1 }, infinitas: 30 }];
// los premios de las metas de días seguidos, en el orden de PP_DIAS_SEGUIDOS.METAS (3, 7, 14 y 30 días; «Moderados», Pepins 25-11-2026)
const PP_METAS_SEGUIDOS = [{ monedas: 50 }, { perlas: 3 }, { perlas: 5, ayudas: { martillo: 1, bomba: 1, toques3: 1 } }, { perlas: 10, infinitas: 30 }];
const ppDiaSemana = () => (new Date().getDay() + 6) % 7;
// cómo está cada día respecto a hoy: 'pasado', 'hoy' o 'futuro' (el regalo no se reinicia al faltar: un día pasado solo ya pasó)
function ppRegaloEstados(hoy) { return PP_REGALOS.map((_, k) => (k < hoy ? 'pasado' : k === hoy ? 'hoy' : 'futuro')); }
// el icono pequeño de un día: el cofre el domingo; si no, perlas, monedas o la primera ayuda
function ppRegaloIcono(p, px) {
  if (p.infinitas) return ppIcono('i-cofre', px + 8, '#ff9ccf');
  if (p.perlas) return ppIcono('i-perla', px, '#bfeaff');
  if (p.monedas) return ppIcono('i-moneda', px);
  return ppIcono('i-' + Object.keys(p.ayudas)[0], px, '#ffd1ec');
}
// la cifra de un día bajo su icono: lo que da (el domingo, varias cosas: «+»)
function ppRegaloCifra(p) { return p.infinitas ? tr('Todo') : p.monedas || p.perlas || `x${Object.values(p.ayudas)[0]}`; }
const ppDiasSeguidosActivo = () => typeof NUCLEO !== 'undefined' && !!(NUCLEO.alfa || NUCLEO.desarrollo);
// el día de hoy para los días seguidos: día de España con el reloj de confianza (HORA), no el del aparato, para que cambiar la fecha no dé regalos
const ppRegaloDia = () => new Date(typeof HORA !== 'undefined' ? HORA.ahora() : Date.now()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
const ppRegaloMira = () => PP_DIAS_SEGUIDOS.mira(SAVE.diasSeguidos, ppRegaloDia());
// ¿está abierto ya el regalo de hoy? (lo preguntan el botón lateral y la llegada al camino)
// (al estrenar los días seguidos, quien ya abrió hoy el regalo de antes no abre otro)
function ppRegaloCogido() {
  const viejo = SAVE.regaloDia === ppHoy();
  return ppDiasSeguidosActivo() ? ppRegaloMira().abierto || (!SAVE.diasSeguidos && viejo) : viejo;
}
// cuántos días seguidos llevas: con el de hoy ya abierto, los que llevas; sin abrir, los que harás al abrirlo
function ppRegaloLlevas(m) {
  if (m.abierto) return m.total === 1 ? tr('Llevas 1 día seguido') : tr('Llevas {n} días seguidos', { n: m.total });
  return m.total === 1 ? tr('Hoy es tu primer día seguido') : tr('Con el de hoy, {n} días seguidos', { n: m.total });
}
// las frases de los días seguidos bajo el premio: cuántos llevas y cómo está tu día de perdón
function ppRegaloSeguidosTexto(m) { return [ppRegaloLlevas(m), m.perdon ? tr('Te queda un día de perdón') : tr('Ya has gastado tu día de perdón')]; }
// el contador bajo el camino: la barra hacia la meta siguiente y su premio. Cuenta los días ya abiertos (sin abrir el de hoy, uno menos)
function ppRegaloMetaTexto(c, abierto) {
  const n = c.hechos + c.faltan;
  if (!abierto && c.faltan === 1) return tr('¡Ábrelo y llegas a los {n} días!', { n });
  return c.faltan === 1 ? tr('A los {n} días · falta 1', { n }) : tr('A los {n} días · faltan {f}', { n, f: c.faltan });
}
function ppRegaloContador(m) {
  const c = PP_DIAS_SEGUIDOS.contador(m.abierto ? m.total : m.total - 1);
  return `<div class="pp-rg-cuenta"><div class="pp-rg-barra"><i style="width:${Math.round(c.progreso * 100)}%"></i></div>
    <div class="pp-rg-meta"><span>${ppRegaloMetaTexto(c, m.abierto)}</span>${ppPremioCandyHtml(PP_METAS_SEGUIDOS[c.meta], 24)}</div></div>`;
}
function ppRegaloTira(hoy, seguidos) {
  const dias = seguidos ? PP_REGALOS.map((_, k) => tr('Día {n}', { n: k + 1 })) : [tr('Lun'), tr('Mar'), tr('Mié'), tr('Jue'), tr('Vie'), tr('Sáb'), tr('Dom')], est = ppRegaloEstados(hoy);
  return `<div class="pp-rg-tira">${PP_REGALOS.map((p, k) => `<div class="pp-rg-dia pp-rg-${est[k]}${k === 6 ? ' pp-rg-gordo' : ''}"><span>${ppRegaloIcono(p, k === 6 ? 46 : 40)}</span><em>${ppRegaloCifra(p)}</em><b>${dias[k]}</b></div>`).join('')}</div>`;
}
function ppVentanaRegalo() {
  ppTutorial(ppDiasSeguidosActivo() ? 'regaloSeguidos' : 'regalo');
  const m = ppDiasSeguidosActivo() ? ppRegaloMira() : null, hoy = m ? m.paso : ppDiaSemana(), cogido = ppRegaloCogido();
  const sub = cogido ? tr('Ya has abierto el de hoy. ¡Vuelve mañana!') : m ? tr('Día {n} de 7: el día 7, el más gordo', { n: hoy + 1 }) : tr('Día {n} de 7: el domingo, el más gordo', { n: hoy + 1 });
  const seguidos = m ? `<p class="pp-rg-seguidos"><b>${ppRegaloSeguidosTexto(m).join('</b><span>')}</span></p>` : '';
  const t = ppAbre(`<h2>${tr('Regalo diario')}</h2><p class="pp-sub">${sub}</p>
    <div class="pp-rg-halo${cogido ? ' pp-rg-quieto' : ''}">${ppIcono('i-regalo', 130, '#9cf0a0')}</div>
    <div class="pp-rg-premio">${ppPremioCandyHtml(PP_REGALOS[hoy], 40)}</div>${seguidos}${ppRegaloTira(hoy, !!m)}${m ? ppRegaloContador(m) : ''}`, true);
  if (!cogido) t.appendChild(ppBoton(tr('¡ABRIR!'), 'pp-btn', () => ppRegaloAbre(hoy)));
  ppBotonVolver(t, ppCierra, { tema: 'regalo' });
}
// días seguidos: apunta el regalo de hoy en SAVE.diasSeguidos y dice qué día del camino toca y la frase de lo que ha pasado
// (null si ya estaba abierto: no se da dos veces)
function ppRegaloFrase(r) {
  if (r.completo) return tr('¡Camino completo! Recuperas tu día de perdón');
  if (r.caso === 'perdon') return tr('¡Uf! Has gastado tu día de perdón');
  return r.caso === 'reinicia' ? tr('Camino nuevo: vuelves al día 1') : '';
}
function ppRegaloApunta() {
  const r = PP_DIAS_SEGUIDOS.abre(SAVE.diasSeguidos, ppRegaloDia());
  if (!r.ok) return null;
  SAVE.diasSeguidos = { ...r.estado };
  return { paso: r.paso, clave: r.estado.ultimo, frase: ppRegaloFrase(r), meta: r.meta, total: r.total };
}
// para el panel DEV: como si hubieran pasado `n` días desde el último regalo (mueve atrás el día apuntado). Sin ningún día apuntado
// (una partida que aún no ha abierto ninguno de días seguidos), como si el primero se hubiera abierto hace `n` días: antes no hacía
// nada y no avisaba (Pepins, 25-11-2026, tarea 383)
const PP_REGALO_DEV_PRIMERO = Object.freeze({ paso: 0, total: 1, perdon: true });
function ppRegaloDevPasan(n) {
  const e = PP_DIAS_SEGUIDOS.estado(SAVE.diasSeguidos);
  SAVE.diasSeguidos = { ...(e.ultimo ? e : PP_REGALO_DEV_PRIMERO), ultimo: new Date(Date.parse(ppRegaloDia()) - n * 86400000).toISOString().slice(0, 10) };
  SAVE.regaloDia = '';
}
// si hoy se llega a una meta de días seguidos, se da su premio (perlas con su motivo del servidor, 'seguidos', y una clave por día para
// no cobrarlo dos veces) y se enseña debajo del regalo
function ppRegaloMetaCobra(a) {
  if (!(a.meta >= 0)) return '';
  const p = PP_METAS_SEGUIDOS[a.meta];
  ppDaPremio(p, { motivo: 'seguidos', clave: 'seguidos:' + a.clave });
  return `<div class="pp-rg-cuenta pp-rg-logro"><b>${tr('¡Meta de {n} días seguidos!', { n: a.total })}</b>${ppPremioCandyHtml(p, 32)}</div>`;
}
// abrir el de hoy: se da el premio, se guarda el día y sale lo que ha tocado (con los días seguidos, con su animación: js/comun/pase/regalo-anima.js)
function ppRegaloAbre(hoy) {
  const a = ppDiasSeguidosActivo() ? ppRegaloApunta() : { paso: hoy, clave: ppHoy(), frase: '', meta: -1 };
  if (!a) { ppVentanaRegalo(); return; }
  hoy = a.paso;
  const antes = { monedas: SAVE.monedas, perlas: SAVE.perlas || 0 };
  ppDaPremio(PP_REGALOS[hoy], { motivo: 'regalo', clave: 'regalo:' + a.clave }); SAVE.regaloDia = ppHoy(); ppGuarda();
  const frase = a.frase ? `<p class="pp-rg-seguidos"><b>${a.frase}</b></p>` : '';
  const logro = ppRegaloMetaCobra(a);   // la meta de hoy, si la hay, se cobra aquí y se enseña bajo el regalo
  // con los días seguidos, la caja estalla y sale el premio, grande y sin caja (js/comun/pase/regalo-anima.js)
  if (ppDiasSeguidosActivo()) { ppRegaloAnimaAbre(ppRegaloTomaHtml(ppPremioCandyHtml(PP_REGALOS[hoy], 64), frase + logro), antes); return; }
  const html = `<h2>${tr('¡Toma!')}</h2><div class="pp-rg-halo">${ppIcono('i-regalo', 130, '#9cf0a0')}</div><div class="pp-rg-premio">${ppPremioCandyHtml(PP_REGALOS[hoy], 48)}</div>${frase}${logro}`;
  play('ppVictoria'); ppVibra([20, 30, 20]);
  const t = ppAbre(html);
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', ppCierra)); ppPintaLateral();
}

;
// Fans of Pop · ABRIR EL REGALO DIARIO, la animación (tarea 383, segundo boceto de Pepins, 27-11-2026: «el protagonista es lo que sale
// de la caja»): al pulsar ¡ABRIR! la caja tiembla, estalla y desaparece; de donde estaba sale lo que ha tocado, grande, con chispas y
// rayos de luz (y debajo el premio de la meta de días seguidos, si la hay) y, al pulsar ¡GENIAL!, sus iconos vuelan a la barra de
// arriba (corazones, monedas y perlas), cuyas cifras cuentan hacia arriba. El vuelo es el del pase (ppPaseVuela, js/comun/pase/pase.js) y la
// barra, la de la victoria (ppVicBarra, js/comun/victoria/victoria-panel.js). Solo en pruebas, junto con los días seguidos (ppDiasSeguidosActivo,
// js/comun/pase/regalo.js). Con «reducir movimiento» en el móvil no tiembla ni vuela: sale el premio y se cierra. Estilo: css/regalo.css.
'use strict';
// cuánto dura cada parte (ms; `mira`, lo que se queda abierta al llegar el último icono, para ver la cifra ya contada), cuántas copias
// de cada moneda o perla salen volando (un chorro, como en el boceto) y las chispas del estallido (cuántas y sus colores)
const PP_RG_ANIMA = Object.freeze({ tiembla: 650, estalla: 280, mira: 700, copias: 5, chispas: 14, colores: Object.freeze(['#ffc93c', '#ff5fa8', '#7fe0b0', '#9fdcff']) });
const ppRegaloQuieto = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// los iconos que vuelan: de monedas y perlas, `copias` cada uno; lo demás (ayudas, corazones infinitos), una vez
function ppRegaloVuelan(iconos, copias = PP_RG_ANIMA.copias) {
  return iconos.flatMap(i => (i.dataset.i === 'i-moneda' || i.dataset.i === 'i-perla' ? Array(copias).fill(i) : [i]));
}
// las chispas del estallido: salen del centro en círculo, a tres distancias (css/regalo.css las mueve con --dx y --dy)
function ppRegaloChispasHtml(n = PP_RG_ANIMA.chispas) {
  return Array.from({ length: n }, (_, i) => {
    const a = i / n * Math.PI * 2, r = 90 + (i % 3) * 26, c = PP_RG_ANIMA.colores[i % PP_RG_ANIMA.colores.length];
    return `<i class="pp-rg-chispa" style="--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r)}px;background:${c}"></i>`;
  }).join('');
}
// la ventana de lo que ha tocado: sin caja (ya ha estallado), el premio `premioHtml` grande en el centro con chispas y rayos, y debajo
// `extra` (la frase de los días seguidos y la meta)
function ppRegaloTomaHtml(premioHtml, extra) {
  return `<h2>${tr('¡Toma!')}</h2><div class="pp-rg-halo">${ppRegaloChispasHtml()}<div class="pp-rg-premio pp-rg-grande">${premioHtml}</div></div>${extra}`;
}
// la caja de la ventana del regalo tiembla y estalla; después sale lo que ha tocado. `html` es esa ventana, `antes` lo que tenías
// (monedas y perlas) antes de recibirlo, para que la barra de arriba cuente desde ahí
function ppRegaloAnimaAbre(html, antes) {
  const halo = $pp('#pp-tarjeta .pp-rg-halo'), abrir = $pp('#pp-tarjeta > .pp-btn');
  if (abrir) abrir.disabled = true;
  if (!halo || ppRegaloQuieto()) { ppRegaloToma(html, antes); return; }
  halo.classList.add('pp-rg-tiembla');
  setTimeout(() => { halo.classList.add('pp-rg-estalla'); play('ppPop'); }, PP_RG_ANIMA.tiembla);
  setTimeout(() => ppRegaloToma(html, antes, halo), PP_RG_ANIMA.tiembla + PP_RG_ANIMA.estalla);
}
// la ventana de lo que ha tocado, con la barra de arriba. Si mientras temblaba la cerraste o abriste otra (ya no está la caja que
// temblaba, `halo`), no se vuelve a abrir ni tapa la otra: el premio ya es tuyo
function ppRegaloToma(html, antes, halo) {
  ppPintaLateral();
  if ($pp('#pp-modal').hidden || (halo && !halo.isConnected)) return;
  play('ppVictoria'); ppVibra([20, 30, 20]);
  ppVicBarra(antes.monedas);
  const t = ppAbre(html);
  t.classList.add('pp-rg-toma');
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', () => ppRegaloVuela(t, antes)));
}
// ¡GENIAL!: los iconos del premio y de la meta vuelan a la barra y, al llegar el último, se cierra
function ppRegaloVuela(t, antes) {
  const boton = t.querySelector('.pp-btn');
  if (boton) boton.disabled = true;
  if (ppRegaloQuieto()) { ppCierra(); return; }
  const iconos = [...t.querySelectorAll('.pp-rg-premio .pp-ico, .pp-rg-logro .pp-ico')];
  ppPaseVuela(ppRegaloVuelan(iconos), antes, () => setTimeout(ppCierra, PP_RG_ANIMA.mira));   // copia los iconos antes de que se apaguen los de la ventana
  t.querySelectorAll('.pp-rg-premio, .pp-rg-logro .pp-premios').forEach(e => e.classList.add('pp-rg-se-va'));
}

;
// Fans of Pop · PASE NUEVO, lo del juego (tarea #165, ADR 165): siempre activo (su flag se retiró el 01-12-2026). Puntos por todo
// el juego (niveles nuevos y repetidos, duelos, tickets de la Feria y 3 misiones diarias con RETOSL de core), tema del mes, Pase dorado y
// Dorado+, y escalones extra tras el 60. Las reglas son PP_PASE_R (js/comun/pase/pase-reglas.js) y los temas PP_PASE_TEMAS (js/comun/pase/pase-temas.js);
// la pantalla, js/comun/pase/pase-pantalla.js. Los puntos nuevos van en SAVE.pase.p2 (los de antes, SAVE.pase.puntos, solo se pasan a la escala nueva la primera vez).
'use strict';
// los puntos nuevos de esta temporada (la primera vez, los del pase de siempre pasados a la escala nueva, sin perder escalón)
function ppPasePuntos() {
  const P = ppPaseAlDia();
  if (typeof P.p2 !== 'number') { P.p2 = PP_PASE_R.desdeViejos(P.puntos); P.extra = 0; }
  return P.p2;
}
const ppPaseTema = () => PP_PASE_TEMAS.de(ppPaseAlDia().t);
// los puntos ganados jugando hoy (para el tope diario)
function ppPaseHoy() {
  const P = ppPaseAlDia();
  if (!P.hoy || P.hoy.dia !== ppHoy()) P.hoy = { dia: ppHoy(), n: 0 };
  return P.hoy;
}
// suma n puntos ganados jugando (con el tope del día: PP_PASE_R.conTope); devuelve { n, sube, escalon, tope }
function ppPaseSumaJugando(n) {
  const H = ppPaseHoy(), m = PP_PASE_R.conTope(H.n, n);
  H.n += m;
  return { ...ppPaseSuma(m), tope: m < n };
}
// suma n puntos; devuelve { n, sube, escalon } (sube: escalones nuevos, también los extra)
function ppPaseSuma(n) {
  const P = ppPaseAlDia(), r = PP_PASE_R.suma(ppPasePuntos(), n);
  P.p2 = r.puntos; ppGuarda();
  return { n, sube: r.sube, escalon: PP_PASE_R.escalon(r.puntos) + PP_PASE_R.extras(r.puntos) };
}
// el premio de un escalón con el tema del mes; el compañero (la Suricata y la Luciérnaga en el 15, el del mes en el 60) (js/comun/coleccion/coleccion-juego.js)
function ppPremioPaseNuevo(k, premium) {
  const base = premium ? PP_PASE_R.dorado(k, ppPaseTema(), !!PP_MODOS.pide('raid', 'disponible')) : PP_PASE_R.gratis(k);
  const comp = base.companero || (k === 15 ? PP_COLE.delPase(k, premium) : null);
  const { companero, ...resto } = base;
  return comp ? { ...resto, companero: comp } : resto;
}
/* ---------- escalones extra (tras el 60) ---------- */
function ppPaseExtrasListos() {
  const n = PP_PASE_R.extrasListos(ppPasePuntos(), ppPaseAlDia().extra || 0);
  return Array.from({ length: n }, () => ({ extra: true }));
}
function ppPaseEntregaExtra() {
  const P = ppPaseAlDia(); P.extra = (P.extra || 0) + 1;
  ppDaPremio(PP_PASE_R.premioExtra(P.premium), { motivo: 'pase', clave: PP_PASE_R.claveExtra(P.t, P.extra) });
}
/* ---------- de dónde salen los puntos ---------- */
// una victoria en un nivel (nueva o repetida) y sus tickets de la Feria (js/comun/partida/partida.js, ppSalaHecha).
function ppPaseGana(nuevo, estrellas, tickets) {
  ppPaseMision('nivel'); if (!nuevo) ppPaseMision('repetido'); if (estrellas === 3) ppPaseMision('tres');
  return ppPaseSumaJugando(PP_PASE_R.deNivel(nuevo, estrellas, tickets));
}
// un duelo ganado (contra el CEO o contra gente; js/modos/duelo/duelo.js)
function ppPaseDuelo() {
  ppPaseMision('duelo'); ppPaseSumaJugando(PP_PASE_R.CFG.puntos.duelo);
}
// misiones diarias: 3 al día de esta lista (las mismas para todo el mundo); cada una da 5 puntos al cobrarla. Se renuevan a medianoche
// del móvil (RETOSL). Pepins (tarea 375, 25-11-2026): metas pequeñas para lo que dan, sin «Gana 5» ni «3 estrellas en 2 niveles»
const PP_PASE_MIS_BASE = Object.freeze([
  { id: 'gana2', txt: 'Gana 2 niveles', goal: 2, ev: 'nivel', r: { puntos: 5 } },
  { id: 'gana3', txt: 'Gana 3 niveles', goal: 3, ev: 'nivel', r: { puntos: 5 } },
  { id: 'tres1', txt: 'Consigue 3 estrellas en un nivel', goal: 1, ev: 'tres', r: { puntos: 5 } },
  { id: 'duelo1', txt: 'Gana un duelo', goal: 1, ev: 'duelo', r: { puntos: 5 } },
  { id: 'repe1', txt: 'Vuelve a ganar un nivel que ya pasaste', goal: 1, ev: 'repetido', r: { puntos: 5 } },
]);
const PP_PASE_MIS_COMBO = Object.freeze([
  { id: 'combo4', txt: 'Haz un COMBO x4', goal: 1, ev: 'combo4', r: { puntos: 5 } },
  { id: 'combo3x3', txt: 'Haz 3 combos x3', goal: 3, ev: 'combo3', r: { puntos: 5 } },
]);
const PP_PASE_MIS = RETOSL.crear({
  save: () => { SAVE.paseMis = SAVE.paseMis || {}; return SAVE.paseMis; },
  guardar: () => ppGuarda(),
  pagar: r => ppPaseSuma(r.puntos),
  diarias: [...PP_PASE_MIS_BASE, ...PP_PASE_MIS_COMBO],   // con las dos de combos (js/comun/combos/combos.js, tarea 396)
  semanales: [], logros: [], nDiarias: 3, nSemanales: 0,
});
const ppPaseMision = ev => PP_PASE_MIS.evento(ev, 1);
/* ---------- comprar ---------- */
// el Pase dorado (4,99 €) o el Dorado+ (9,99 €, salta 10 escalones). Compra de prueba en la alfa: el cobro de verdad es la tarea #167
function ppPaseCompra(plus) {
  const C = PP_CFG.pase, nombre = plus ? tr('Pase dorado+') : tr('Pase dorado');
  const html = `<p>${plus ? tr('Todos los premios dorados y 10 escalones de golpe.') : tr('Todos los premios dorados de este mes.')}</p>`;
  ppCompraEuros(nombre, html, plus ? C.plus.id : C.id, () => {
    const P = ppPaseAlDia();
    if (P.premium && (P.plus || !plus)) return;   // ya lo tenía (dos ventanas de compra a la vez): no salta otra vez
    P.premium = true; P.plus = !!plus;
    ppPaseSuma(PP_PASE_R.deCompra(plus)); ppGuarda(); ppVentanaPase(); ppPintaLateral();
  });
}
// la línea del pase en la ventana de victoria
function ppPaseLinea(T) {
  if (!T || !T.pase) return '';
  if (!T.pase.n && T.pase.tope) return `<div class="pp-gana-tk">${ppIcono('i-pase', 26, '#ffd64a')} ${tr('Pase: tope de hoy alcanzado. ¡Mañana más!')}</div>`;
  const sube = T.pase.sube > 0 ? ` · <b>${tr('¡Escalón {e}!', { e: T.pase.escalon })}</b>` : '';
  return `<div class="pp-gana-tk">${ppIcono('i-pase', 26, '#ffd64a')} ${tr('+{n} para el Pase de Pop', { n: T.pase.n })}${sube}</div>`;
}

;
// Fans of Pop · PANTALLA DEL PASE NUEVO (tarea #165, ADR 165; rehecha con el boceto C «Escaparate y carril» que eligió Pepins el
// 20-11-2026, reporte 32). De arriba abajo: el ESCAPARATE del tema del mes (lo que solo da este mes, a lo grande, y los botones del Pase
// dorado y del Dorado+), la barra del escalón, el CARRIL de escalones en horizontal (gratis arriba, dorado abajo, se desliza con el dedo),
// el CAJÓN «MISIONES Y LOGROS» (las 3 misiones del día con su reloj y los logros de combo; sube y baja al tocarlo: js/comun/pase/pase-cajon.js,
// tarea 375) y, fijo abajo, RECOGER TODO. Recoger y volar a la barra lo hace js/comun/pase/pase.js
// (ppPaseRecoge); lo del juego, js/comun/pase/pase-nuevo.js; las reglas, js/comun/pase/pase-reglas.js.
'use strict';
const ppPaseDias = () => {
  const finMes = new Date(); finMes.setMonth(finMes.getMonth() + 1, 1); finMes.setHours(0, 0, 0, 0);
  return Math.ceil((finMes - Date.now()) / 86400000);
};
const ppPaseAvance = pts => Math.round(100 * (PP_PASE_R.CFG.porEscalon - PP_PASE_R.falta(pts)) / PP_PASE_R.CFG.porEscalon);
// los escalones con premio dorado que solo sale este mes (el compañero del 60 y la bandeja del 40), del más gordo al más pequeño
const ppPaseExclusivos = () => Array.from({ length: PP_PASE_R.CFG.escalones }, (_, i) => i + 1).filter(k => PP_PASE_R.exclusivo(k, true)).reverse();
const ppPaseSoloHtml = () => `<em class="pp-pase-solo">${tr('SOLO ESTE MES')}</em>`;
/* ---------- el escaparate ---------- */
function ppPaseEscaparate(P, tema) {
  const d = document.createElement('div'); d.className = 'pp-pase-hero';
  const vitrina = k => {
    const p = ppPremioPaseNuevo(k, true);   // el del 60 lleva el compañero del mes
    return p.bandeja || p.companero ? `<div class="pp-pase-vitrina">${ppPremioCandyHtml(p, 58)}</div>` : '';
  };
  // un solo «SOLO ESTE MES» bajo las dos cajas, que van a la misma altura y no caben dos letreros (tarea 484)
  const vitrinas = ppPaseExclusivos().map(vitrina).join('');
  d.innerHTML = `<div class="pp-pase-hero-txt"><p class="pp-pase-tema">${tr('Pase de Pop')}</p><h2>${tr(tema.nombre)}</h2>
    <span class="pp-pase-dias">${tr('quedan {d} días', { d: ppPaseDias() })}</span></div>
    <div class="pp-pase-vitrinas">${vitrinas}${vitrinas ? ppPaseSoloHtml() : ''}</div>`;
  d.appendChild(ppPaseCompraZona(P));
  return d;
}
// comprar el Pase dorado (4,99 €) o el Dorado+ (9,99 €, 10 escalones ya); si ya lo tienes o eres menor (tarea #254), solo un aviso sin euros
function ppPaseCompraZona(P) {
  const z = document.createElement('div'); z.className = 'pp-pase-compra';
  if (P.premium || ppVentaCerrada()) {
    z.innerHTML = `<p class="pp-pase-aviso">${P.premium ? tr('¡Tienes el Pase dorado!') : tr('No disponible para menores')}</p>`;
    return z;
  }
  const oro = ppBoton('', 'pp-btn2 pp-oro pp-pase-oro', () => ppPaseCompra(false));
  oro.innerHTML = `${tr('PASE DORADO')}<small>${PP_CFG.pase.precio}</small>`;
  const plus = ppBoton('', 'pp-btn2 pp-pase-plus', () => ppPaseCompra(true));
  plus.innerHTML = `${tr('Dorado+ {p}', { p: PP_CFG.pase.plus.precio })}<small>${tr('y 10 escalones ya')}</small>`;
  z.append(oro, plus);
  return z;
}
/* ---------- la barra del escalón ---------- */
function ppPaseEje(e, pts) {
  const C = PP_PASE_R.CFG, d = document.createElement('div'); d.className = 'pp-pase-eje';
  const completo = e >= C.escalones ? `<small class="pp-pase-completo">${tr('¡Pase completo! Sigue jugando: escalones extra')}</small>` : '';
  d.innerHTML = `<b>${tr('Escalón {e} de {t}', { e, t: C.escalones })}</b><span class="pp-pase-barra"><span style="width:${ppPaseAvance(pts)}%"></span>`
    + `<i>${C.porEscalon - PP_PASE_R.falta(pts)}/${C.porEscalon}</i></span>${completo}
    <small>${tr('Hoy, jugando: {n} de {t} puntos (las misiones, aparte)', { n: ppPaseHoy().n, t: C.topeDia })}</small>`;
  return d;
}
/* ---------- el carril de escalones ---------- */
// una columna: el premio gratis arriba, el número en el raíl y el dorado abajo
function ppPaseColumna(P, e, k) {
  const col = document.createElement('div');
  col.className = 'pp-pase-col' + (k <= e ? ' pp-hecho' : '') + (k === e + 1 ? ' pp-aqui' : '');
  col.appendChild(ppPaseCaja(P, e, k, false, 36));
  col.insertAdjacentHTML('beforeend', `<i class="pp-pase-n">${k}</i>`);
  const dorado = ppPaseCaja(P, e, k, true, 36);
  if (PP_PASE_R.exclusivo(k, true)) dorado.insertAdjacentHTML('beforeend', ppPaseSoloHtml());
  col.appendChild(dorado);
  return col;
}
// tras el último escalón, la columna de los escalones extra: lo que da cada uno y cuántos esperan
function ppPaseColumnaExtra(P, pts) {
  const n = PP_PASE_R.extrasListos(pts, P.extra || 0), b = document.createElement('button'); b.type = 'button';
  b.className = 'pp-pase-extra' + (n ? ' pp-listo' : '');
  b.innerHTML = `<b>${tr('Escalones extra')}</b>${ppPremioCandyHtml(PP_PASE_R.premioExtra(P.premium), 30)}<small>${n ? tr('{n} por recoger', { n }) : tr('Cada {n} puntos después del último', { n: PP_PASE_R.CFG.porEscalon })}</small>`;
  b.onclick = () => ppPaseRecoge(ppPaseExtrasListos());
  return b;
}
function ppPaseCarril(P, e, pts) {
  const carril = document.createElement('div'); carril.className = 'pp-pase-carril';
  carril.innerHTML = `<div class="pp-pase-col pp-pase-etiquetas"><b class="pp-pase-et-g">${tr('GRATIS')}</b><b class="pp-pase-et-d">${tr('DORADO')}</b></div>`;
  for (let k = 1; k <= PP_PASE_R.CFG.escalones; k++) carril.appendChild(ppPaseColumna(P, e, k));
  carril.appendChild(ppPaseColumnaExtra(P, pts));
  return carril;
}
// al abrir, el carril se coloca en el primer premio que se puede recoger, en el escalón al que vas o, completo, en los escalones extra
function ppPaseCentraCarril() {
  const c = $pp('.pp-pase-carril'), f = c && (c.querySelector('.pp-listo') || c.querySelector('.pp-aqui') || c.querySelector('.pp-pase-extra'));
  const col = f && f.closest('.pp-pase-col, .pp-pase-extra'), et = c && c.querySelector('.pp-pase-etiquetas');
  if (col) c.scrollLeft = col.offsetLeft - (et ? et.offsetWidth : 0) - 8;
}
/* ---------- las misiones del día ---------- */
// una fila fina por misión: texto, barrita y «1/2 · +5», o COBRAR, o Hecha (Pepins, tarea 375: las cajas eran grandes para lo que dan)
function ppPaseTarjetaMision(m) {
  const t = document.createElement('div'), pct = Math.round(100 * Math.min(1, m.prog / m.goal));
  t.className = 'pp-pase-mision' + (m.cobrada ? ' pp-cogido' : m.listo ? ' pp-listo' : '');
  t.innerHTML = `<span>${tr(m.txt)}</span><b class="pp-pase-mis-barra"><b style="width:${pct}%"></b></b>`;
  if (!m.listo) t.insertAdjacentHTML('beforeend', `<i>${m.prog}/${m.goal} · +${m.r.puntos}</i>`);
  if (m.listo && !m.cobrada) t.appendChild(ppBoton(tr('COBRAR'), 'pp-btn2 pp-verde', () => { PP_PASE_MIS.cobrar('d', m.id); play('ppPremio'); ppPaseRepinta(); }));
  else if (m.cobrada) t.insertAdjacentHTML('beforeend', `<em>${tr('Hecha')}</em>`);
  return t;
}
function ppPaseMisiones() {
  const caja = document.createElement('div'); caja.className = 'pp-pase-mis';
  caja.innerHTML = `<p class="pp-pase-mis-tit">${tr('Misiones de hoy')} <small class="pp-pase-mis-reloj"></small></p>`;
  const fila = document.createElement('div'); fila.className = 'pp-pase-mis-fila';
  for (const m of PP_PASE_MIS.lista('d')) fila.appendChild(ppPaseTarjetaMision(m));
  caja.appendChild(fila);
  ppPaseMisReloj(caja.querySelector('.pp-pase-mis-reloj'));
  return caja;
}
// «Nuevas en 5:32:10» bajando cada segundo; al cambiar el día (aunque el móvil se bloquee y el reloj se salte la medianoche) la
// ventana se repinta con las misiones nuevas. Se para solo si la ventana se cierra o se repinta (su texto ya no está), como el reloj
// de las ofertas (js/comun/tienda/ofertas.js)
function ppPaseMisReloj(el) {
  const modal = $pp('#pp-modal'), fin = Date.now() + PP_PASE_R.hastaMisiones(new Date());
  const texto = () => { el.textContent = tr('Nuevas en {t}', { t: ppReloj(Math.max(1000, fin - Date.now())) }); };
  texto();   // la primera vez la caja aún no está en la ventana
  const tic = setInterval(() => {
    if (!el.isConnected || (modal && modal.hidden)) { clearInterval(tic); return; }
    if (Date.now() >= fin) { clearInterval(tic); ppPaseRepinta(); return; }
    texto();
  }, 1000);
}
/* ---------- la ventana ---------- */
function ppPasePie() {
  const pie = document.createElement('div'); pie.className = 'pp-pase-pie';
  const n = ppPaseListos().length, todo = ppBoton(n ? tr('RECOGER TODO ({n})', { n }) : tr('Nada que recoger'), 'pp-btn2 pp-verde pp-pase-todo', () => ppPaseRecoge(ppPaseListos()));
  todo.disabled = !n;
  pie.append(todo);   // volver va arriba a la izquierda, como en todas (tarea 346)
  return pie;
}
function ppVentanaPase(repinta = false) {
  if (!repinta) ppTutorial('pase');
  const P = ppPaseAlDia(), e = ppEscalon(), pts = ppPasePuntos(), tema = ppPaseTema();
  const t = ppAbre('', true);
  t.classList.add('pp-pase-ventana', 'pp-pase-nuevo');
  t.style.setProperty('--tema1', tema.color); t.style.setProperty('--tema2', tema.color2);
  ppVicBarra(SAVE.monedas);   // la barra de arriba de la victoria (js/comun/victoria/victoria-panel.js)
  const cobrar = PP_PASE_CAJON.porCobrar([PP_PASE_MIS.lista('d'), PP_COMBO.logros()]);
  const cajon = PP_PASE_CAJON.crea(t, repinta, [ppPaseMisiones(), ppComboLogros()], cobrar, ppPasePie());   // logros de combo: js/comun/combos/combos-vista.js
  t.append(ppPaseEscaparate(P, tema), ppPaseEje(e, pts), ppPaseCarril(P, e, pts), cajon);
  ppBotonVolver(t, ppCierra, { titulo: tr('Pase de Pop'), tema: 'pase' });
  if (!repinta) setTimeout(ppPaseCentraCarril, 0);
}
// el botón del lado del camino: escalón, anillo con lo que falta y cuántos premios esperan (js/comun/tienda/ofertas.js, ppPintaLateral)
// Debajo, cuántos puntos faltan para el próximo premio (tarea #187)
function ppPaseLado(b) {
  if (!b) return b;
  const falta = ppPaseFaltaPremio();
  if (falta !== null) b.insertAdjacentHTML('beforeend', `<small class="pp-lado-falta">${tr('a {n} pts', { n: falta })}</small>`);
  const n = ppPaseListos().length;
  b.classList.add('pp-lado-pase');
  b.style.setProperty('--av', ppPaseAvance(ppPasePuntos()) + '%');
  b.querySelector('b').textContent = tr('Esc. {e}', { e: ppEscalon() });
  if (n) b.dataset.n = n;
  return b;
}
// los puntos que faltan para el próximo premio
const ppPaseFaltaPremio = () => PP_PASE_R.faltaPremio(ppPasePuntos());

;
// Fans of Pop · LOS COMBOS, LO QUE SE VE (tarea 396, ADR 234; las cuentas en js/comun/combos/combos.js):
// · ppComboLinea(T): la línea de la victoria con tu mejor combo del nivel y, si lo has batido, «¡Récord nuevo!» (js/comun/victoria/pantalla-victoria.js).
// · ppComboLogros(): la caja «Logros de combo» de la ventana del Pase, debajo de las misiones (js/comun/pase/pase-pantalla.js): una fila por logro con
//   su barrita, COBRAR cuando está listo y Hecho al cobrarlo. Los de título dan uno de perfil que no se compra (Perfil → Título).
'use strict';
function ppComboLinea(T) {
  if (!T || !(T.comboMax >= 3)) return '';
  const record = T.comboRecord ? ` · <b>${tr('¡Récord nuevo!')}</b>` : '';
  return `<div class="pp-gana-tk">${tr('Mejor combo: x{n}', { n: T.comboMax })}${record}</div>`;
}
const ppComboPremio = r => (r.monedas ? tr('+{n} monedas', { n: r.monedas }) : tr('Título «{t}»', { t: tr(r.titulo) }));
function ppComboFila(l) {
  const t = document.createElement('div'), pct = Math.round(100 * Math.min(1, l.prog / l.goal));
  t.className = 'pp-pase-mision' + (l.cobrada ? ' pp-cogido' : l.listo ? ' pp-listo' : '');
  t.innerHTML = `<span>${tr(l.txt)}<br><small>${ppComboPremio(l.r)}</small></span><b class="pp-pase-mis-barra"><b style="width:${pct}%"></b></b>`;
  if (!l.listo) t.insertAdjacentHTML('beforeend', `<i>${l.prog}/${l.goal}</i>`);
  if (l.listo && !l.cobrada) t.appendChild(ppBoton(tr('COBRAR'), 'pp-btn2 pp-verde', () => { PP_COMBO.cobrar(l.id); play('ppPremio'); ppPaseRepinta(); }));
  else if (l.cobrada) t.insertAdjacentHTML('beforeend', `<em>${tr('Hecho')}</em>`);
  return t;
}
function ppComboLogros() {
  const caja = document.createElement('div'); caja.className = 'pp-pase-mis';
  caja.innerHTML = `<p class="pp-pase-mis-tit">${tr('Logros de combo')}</p>`;
  const fila = document.createElement('div'); fila.className = 'pp-pase-mis-fila';
  for (const l of PP_COMBO.logros()) fila.appendChild(ppComboFila(l));
  caja.appendChild(fila);
  return caja;
}

;
// Fans of Pop · EL CAJÓN DE MISIONES DEL PASE (tarea 375; boceto D elegido por Pepins el 26-11-2026: en el móvil el Pase no cabía y lo
// aplastaba todo, y no quería una barra de deslizar). Abajo de la ventana del Pase asoma un cajón rosa, «MISIONES Y LOGROS», con un
// globito de cuántas hay para cobrar. Al tocarlo sube y tapa el escaparate, la barra y el carril; al tocarlo otra vez, baja. RECOGER TODO
// (los premios de los escalones) se queda siempre abajo. Lo pinta ppVentanaPase (js/comun/pase/pase-pantalla.js); el estilo, css/pase.css.
// · crea(t, repinta, partes, n, pie): el cajón para la ventana `t` con `partes` dentro (las misiones y los logros), `n` en el globito y
//   `pie` (RECOGER TODO) debajo del asa, pegados los dos al fondo de la ventana aunque esta se deslice en un móvil pequeño. Al
//   abrir el Pase sale cerrado; al repintar (tras cobrar) se queda como estaba.
// · porCobrar(listas): cuántas misiones o logros están listos y sin cobrar.
'use strict';
const PP_PASE_CAJON = (() => {
  let abierto = false;
  const porCobrar = listas => listas.reduce((n, l) => n + l.filter(m => m.listo && !m.cobrada).length, 0);
  function crea(t, repinta, partes, n, pie) {
    if (!repinta) abierto = false;
    const cajon = document.createElement('div'), dentro = document.createElement('div');
    cajon.className = 'pp-pase-cajon'; dentro.className = 'pp-pase-cajon-dentro';
    const pon = () => { t.classList.toggle('pp-cajon-abierto', abierto); asa.setAttribute('aria-expanded', String(abierto)); };
    const asa = ppBoton('', 'pp-pase-asa', () => { abierto = !abierto; pon(); });
    asa.innerHTML = `<span>${tr('MISIONES Y LOGROS')}</span>${n > 0 ? `<b class="pp-pase-globo">${n}</b>` : ''}<svg class="pp-pase-flecha" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 13l6-6 6 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    dentro.append(...partes);
    cajon.append(asa, dentro, pie);
    pon();
    return cajon;
  }
  return Object.freeze({ crea, porCobrar, get abierto() { return abierto; } });
})();

;
// Fans of Pop · EL LETRERO KAWAII DE LOS COMBOS, LAS CUENTAS (dominio; tarea 396, boceto elegido por Pepins el 26-11-2026). Qué dibujo
// sale en cada paso (gomita, nube y pegatina por turnos), su color, su tamaño (crece hasta x8), cómo entra y se apaga, y DÓNDE sale: junto
// a la burbuja del toque que lo hace, sin salirse de la pantalla. Funciones puras sobre lo que se les pasa: sin reloj, azar, SAVE ni
// dibujo. Lo dibuja js/comun/combos/combo-letrero.js.
'use strict';
const PP_COMBO_LETRERO = (() => {
  const ESTILOS = Object.freeze(['gomita', 'nube', 'pegatina']);
  const COLORES = Object.freeze(['#5be7ff', '#7fe0a8', '#ffd64a', '#ffab5e', '#ff7eb6', '#ff6ec7', '#ff5fa0']);   // x2 … x8 y más
  const ARCOIRIS = 5;   // desde este combo, la nube lleva arcoíris detrás
  const paso = n => Math.max(0, Math.floor(Number.isFinite(n) ? n : 2) - 2);
  const estilo = n => ESTILOS[paso(n) % ESTILOS.length];
  const color = n => COLORES[Math.min(COLORES.length - 1, paso(n))];
  const tamano = n => 0.95 + 0.07 * Math.min(6, paso(n));   // crece hasta x8
  // entra de golpe (pasa de largo un poco y vuelve) y crece con el combo
  function escala(n, t) {
    const e = t < 0.14 ? (t / 0.14) * 1.25 : t < 0.26 ? 1.25 - ((t - 0.14) / 0.12) * 0.33 : 0.92 + Math.min(0.08, (t - 0.26) * 0.4);
    return e * tamano(n);
  }
  const DURA = 1.1, APAGA = 0.3;   // lo que dura el letrero (js/comun/dibujo/efectos.js) y su apagado final
  const alfa = t => (t > DURA - APAGA ? Math.max(0, 1 - (t - (DURA - APAGA)) / APAGA) : 1);
  // EN FILA (Pepins, 26-11-2026, tarea 399: el combo saltaba de x3 a x5 o x8 porque los compañeros lo suben muy seguido y cada letrero
  // tapaba al anterior): ¿el letrero que lleva `t` s deja paso? Con otros esperando (`enCola`), al haberse visto un rato, más corto cuanto
  // más larga es la fila (para no ir muy por detrás del combo de verdad); si no, al acabar
  const VISTO = 0.4, VISTO_MIN = 0.15;
  const visto = enCola => Math.max(VISTO_MIN, VISTO - 0.08 * (enCola - 1));
  const cede = (t, enCola) => (enCola > 0 ? t >= visto(enCola) : t > DURA);
  // ¿el paso `n` sigue la fila (va después del último, `ultimo`) o es de otra cadena (el combo se rompió y empieza otra vez)?
  const sigue = (n, ultimo) => Number.isFinite(ultimo) && n > ultimo;
  // lo más arriba que puede ir el centro, desde la fila de arriba del tablero: más abajo cuanto más grande, para que la palabra COMBO
  // no tape los corazones de arriba
  const bajada = n => 30 + 7 * Math.min(6, paso(n));
  // el radio que se guarda contra los bordes: el del dibujo (y el arcoíris de la nube, que no crece); las partículas que vuelan sí pueden salir
  const radio = n => Math.max(112 * tamano(n), estilo(n) === 'nube' && n >= ARCOIRIS ? 162 : 0);
  // DÓNDE SALE (Pepins, 26-11-2026: «junto al toque»): encima de la burbuja tocada (cx, cy), sin salirse por los lados (ancho), sin subir
  // más de lo que deja `bajada` sobre la fila de arriba (arriba) ni bajar de `abajo` (para no tapar el equipo). Sin burbuja (cx o cy no
  // numéricos), centrado arriba, el sitio de siempre
  function sitio(cx, cy, n, { arriba, abajo = Infinity, ancho = 540 }) {
    const r = radio(n), alto = arriba + bajada(n);
    if (!Number.isFinite(cx) || !Number.isFinite(cy)) return [ancho / 2, alto];
    return [Math.min(ancho - r, Math.max(r, cx)), Math.max(alto, Math.min(abajo, cy - 70))];
  }
  return Object.freeze({ ESTILOS, ARCOIRIS, VISTO, VISTO_MIN, DURA, estilo, color, escala, alfa, visto, cede, sigue, bajada, sitio });
})();

;
// Fans of Pop · EL LETRERO KAWAII DE LOS COMBOS, EL DIBUJO (tarea 396; boceto elegido por Pepins el 26-11-2026). Siempre,
// cada paso de combo sale con uno de tres dibujos, por turnos: GOMITA (burbuja blandita que se aplasta y suelta corazones), NUBE
// (nubecita con estrellitas alrededor y, desde x5, un arcoíris detrás) y PEGATINA (chapa festoneada que gira, con una estrellita por paso y
// confeti). Todos con carita y mofletes, y más grandes cuanto más largo es el combo. El número lleva borde blanco y otro oscuro para que se
// lea sobre cualquier color. Sale junto a la burbuja del toque que lo hace (tuyo o del salto de un compañero), así que cambia de sitio en
// cada paso. Las cuentas (qué dibujo, color, tamaño y sitio) están en js/comun/combos/combo-letrero-reglas.js. Lo pinta ppPintaEfectos (js/comun/dibujo/pintar.js)
// con ppComboKawaii; con el flag cerrado sale el letrero de siempre.
'use strict';
const PP_TINTA_COMBO = '#6b2c4a';
// el número (o la palabra COMBO): borde blanco por fuera y tinta oscura dentro del borde, para que se lea sobre cualquier color
function ppComboNum(c, s, x, y, tam, relleno) {
  c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = tam * 0.34; c.strokeStyle = '#fff'; c.strokeText(s, x, y);
  c.lineWidth = tam * 0.18; c.strokeStyle = PP_TINTA_COMBO; c.strokeText(s, x, y);
  c.fillStyle = relleno; c.fillText(s, x, y);
}
function ppComboCara(c, x, y, r) {
  c.fillStyle = PP_TINTA_COMBO; c.beginPath(); c.arc(x - r * 0.35, y, r * 0.11, 0, 7); c.arc(x + r * 0.35, y, r * 0.11, 0, 7); c.fill();
  c.strokeStyle = PP_TINTA_COMBO; c.lineWidth = Math.max(1.5, r * 0.08); c.beginPath(); c.arc(x, y + r * 0.08, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.fillStyle = 'rgba(255,120,160,.6)'; c.beginPath(); c.ellipse(x - r * 0.62, y + r * 0.2, r * 0.17, r * 0.1, 0, 0, 7); c.ellipse(x + r * 0.62, y + r * 0.2, r * 0.17, r * 0.1, 0, 0, 7); c.fill();
}
function ppComboCorazon(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.moveTo(0, 4);
  c.bezierCurveTo(-8, -3, -4, -9, 0, -4); c.bezierCurveTo(4, -9, 8, -3, 0, 4); c.fill(); c.restore();
}
function ppComboEstrella(c, x, y, r, col, giro) {
  c.save(); c.translate(x, y); c.rotate(giro); c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.38 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  c.fill(); c.restore();
}
// GOMITA: corazones que salen volando y una burbuja que se aplasta y rebota
function ppComboGomita(c, n, t, col, e) {
  for (let i = 0; i < 4 + n; i++) {
    const a = (i / (4 + n)) * 7 + n, d = 65 + t * 130 * (0.6 + (i % 3) * 0.2);
    c.globalAlpha = Math.max(0, 1 - t * 1.1); ppComboCorazon(c, Math.cos(a) * d, Math.sin(a) * d * 0.7, 1.3 + (i % 2) * 0.7, i % 2 ? '#ff8fc0' : col);
  }
  c.globalAlpha = 1;
  const w = Math.sin(Math.min(1, t / 0.5) * Math.PI * 3) * Math.max(0, 0.5 - t) * 0.5;
  c.save(); c.scale(e * (1 + w), e * (1 - w));
  c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 8, 80, 75, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-31, -34, 18, 10, -0.6, 0, 7); c.fill();
  ppComboNum(c, 'x' + n, 0, -8, 70, '#fff'); ppComboCara(c, 0, 47, 31); c.restore();
}
// NUBE: estrellitas que giran alrededor y, desde x5, un arcoíris detrás
function ppComboNube(c, n, t, col, e) {
  if (n >= PP_COMBO_LETRERO.ARCOIRIS) {
    c.save(); c.globalAlpha = 0.6;
    ['#ff9ec7', '#ffd64a', '#9de6a8', '#8fd3ff'].forEach((k, i) => { c.strokeStyle = k; c.lineWidth = 10; c.beginPath(); c.arc(0, 32, 153 - i * 12, Math.PI, 0); c.stroke(); });
    c.restore();
  }
  for (let i = 0; i < n + 3; i++) {
    const a = (i / (n + 3)) * Math.PI * 2 + t * 1.5, d = 120 + Math.sin(t * 8 + i) * 8;
    ppComboEstrella(c, Math.cos(a) * d, Math.sin(a) * d * 0.75, 7 + (i % 3) * 3, i % 2 ? '#ffd64a' : '#fff', t * 4 + i);
  }
  c.save(); c.translate(0, Math.sin(t * 6) * 4); c.scale(e, e);
  const r = 70, bolas = [[-1, 0.1, 0.55], [-0.45, -0.35, 0.65], [0.25, -0.4, 0.7], [0.9, 0, 0.6], [0.3, 0.3, 0.6], [-0.4, 0.3, 0.6]];
  for (const [relleno, borde] of [[col, 12], ['#fff', 0]]) {
    c.fillStyle = relleno; c.beginPath();
    for (const [x, y, k] of bolas) { c.moveTo(x * r + k * r + borde / 2, y * r); c.arc(x * r, y * r, k * r + borde / 2, 0, 7); }
    c.fill();
  }
  ppComboNum(c, 'x' + n, 0, -13, 65, col); ppComboCara(c, 0, 34, 29); c.restore();
}
// PEGATINA: confeti de burbujitas y una chapa festoneada que gira, con una estrellita por paso (hasta 8)
function ppComboPegatina(c, n, t, col, e) {
  const confeti = ['#8fd3ff', '#ff9ec7', '#ffd64a', '#9de6a8'];
  for (let i = 0; i < 10 + n * 2; i++) {
    const a = i * 2.4 + n, d = t * 180 * (0.5 + (i % 4) * 0.18);
    c.globalAlpha = Math.max(0, 1 - t * 1.1); c.fillStyle = confeti[i % 4]; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, 4 + (i % 3) * 1.5, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  c.save(); c.scale(e, e); c.rotate(t * 1.2);
  for (const [relleno, fuera, dentro] of [['#fff', 91, 83], [col, 81, 74]]) {
    c.fillStyle = relleno; c.beginPath();
    for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, rr = i % 2 ? dentro : fuera; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.fill();
  }
  const k = Math.min(8, n);
  for (let i = 0; i < k; i++) ppComboEstrella(c, Math.cos((i / k) * 7) * 61, Math.sin((i / k) * 7) * 61, 8, '#fff', 0);
  c.rotate(-t * 1.2); ppComboNum(c, 'x' + n, 0, -8, 65, '#fff'); ppComboCara(c, 0, 36, 29); c.restore();
}
const PP_COMBO_DIBUJOS = Object.freeze({ gomita: ppComboGomita, nube: ppComboNube, pegatina: ppComboPegatina });
// el letrero del paso n (lleva t s puesto) junto al punto (cx, cy) de la pantalla, dentro de `caja` = { arriba, abajo } (PP_COMBO_LETRERO.sitio).
// Lo usan los niveles (ppComboKawaii) y la racha de la raid entre todos (js/modos/raid/adaptadores/efectos.js, tarea 448)
function ppComboJunto(c, n, t, cx, cy, caja) {
  const [x, y] = PP_COMBO_LETRERO.sitio(cx, cy, n, caja);
  ppComboEn(c, n, t, x, y);
}
// el letrero del paso n con su centro justo en (x, y), a escala `s` (1 = el de los niveles; la racha de la raid lo pone chico en una esquina)
function ppComboEn(c, n, t, x, y, s = 1) {
  const L = PP_COMBO_LETRERO;
  if (L.alfa(t) <= 0) return;
  const col = L.color(n), e = L.escala(n, t);
  c.save(); c.globalAlpha = L.alfa(t); c.translate(x, y); c.scale(s, s);
  PP_COMBO_DIBUJOS[L.estilo(n)](c, n, t, col, e);
  c.globalAlpha = L.alfa(t); const p = Math.min(1.25, e + 0.1);
  c.translate(0, -Math.min(105 * e, 110)); c.scale(p, p); ppComboNum(c, tr('COMBO'), 0, 0, 40, col);
  c.restore();
}
// el letrero entero, junto a la burbuja del toque (combo.i) del tablero de geometría g (ppGeom, js/comun/dibujo/pintar.js)
function ppComboKawaii(c, combo, g) {
  const { n, t, i } = combo;
  const [cx, cy] = i >= 0 && i < g.n * g.n ? ppCentro(g, i) : [NaN, NaN];
  ppComboJunto(c, n, t, cx, cy, { arriba: g.y - 22, abajo: g.y + g.lado - 90 });   // abajo: sin bajar hasta el equipo
}

;
// Fans of Pop · LA PRÁCTICA DE COMBOS, LAS REGLAS (dominio; tarea 396, Pepins 26-11-2026: «un nivel del principio en el que Lola explique
// los combos con ejemplos prácticos», guiado con la manita y en el nivel 6). Antes del nivel 6 (o, para quien ya pasó de ahí, de su
// próximo nivel normal) sale UNA VEZ un tablero de práctica de 5x5 lleno: la manita de Lola marca 4 toques que hacen pop en 3 o más
// cada uno, seguidos (COMBO x2, x3 y x4), y Lola lo va contando. No cuesta corazones; da solo las monedas de x3 y x4. Funciones puras: sin reloj, azar,
// SAVE ni dibujo. Lo usa js/comun/combos/combo-guia.js.
'use strict';
const PP_COMBO_GUIA_R = (() => {
  const LADO = 5, DESDE = 6;   // el tablero de práctica y el primer nivel del Jardín en el que sale (el 4 ya explica las ayudas y el 5 es un duelo)
  // los toques guiados (celda del 5x5 y lo que dice Lola al marcarla). Con el tablero lleno, cada uno hace pop en 3 o más:
  // 6 (5 burbujas) → 18 (5, COMBO x2) → 16 (3, x3) → 9 (4, x4)
  const PASOS = Object.freeze([
    Object.freeze({ celda: 6, t: '¡Practica los combos! Toca la manita: pop en 3 o más.' }),
    Object.freeze({ celda: 18, t: '¡Otra vez, seguido! Así se hace un COMBO.' }),
    Object.freeze({ celda: 16, t: '¡Muy bien! Desde COMBO x3 ganas monedas.' }),
    Object.freeze({ celda: 9, t: 'Tus amigos también lo suben al saltar. ¡Una más!' }),
  ]);
  const FINAL = '¡Genial! Ahora encadena combos en el nivel.';
  // ¿sale la práctica antes del nivel d? Solo si aún no la viste y con los consejos de Lola encendidos (`callada`: los
  // apagaste), en un nivel normal del camino (ni difícil, ni pesadilla, ni duelo, ni jefe) desde el nivel DESDE del Jardín
  function sale(d, vista, callada = false) {
    if (vista || callada || !d || d.dif || d.lo || d.nim || d.jefe || d.tutorial) return false;
    return d.mundo > 0 || d.l >= DESDE;
  }
  // el nivel de la práctica: 5x5 lleno, sin amigos atrapados y con toques de sobra (no se puede perder). g 0 y mundo 0: como los
  // primeros niveles, no cuesta corazón ni enseña las ayudas
  function nivel() {
    const n = LADO * LADO;
    return { g: 0, mundo: 0, l: 0, lado: LADO, mask: new Uint8Array(n).fill(1), need: new Array(n).fill(1), esp: null, opt: [],
      limite: 30, amigos: 0, tutorial: true, practica: true };
  }
  // las monedas de un paso de la práctica: como en el juego, desde x3 (x3 = 1, x4 = 2)
  const monedas = combo => (Number.isFinite(combo) && combo >= 3 ? Math.floor(combo) - 2 : 0);
  // la celda que marca la manita tras `hechos` toques (null: ya se han hecho todos)
  const marca = hechos => (hechos < PASOS.length ? PASOS[hechos].celda : null);
  // en la práctica solo vale tocar la burbuja de la manita (así los pasos, el combo y lo que dice Lola no se descuadran); hechos todos,
  // ya no vale ninguna (se espera a entrar en el nivel)
  const bloquea = (hechos, i) => i !== marca(hechos);
  return Object.freeze({ LADO, DESDE, PASOS, FINAL, sale, nivel, marca, monedas, bloquea });
})();

;
// Fans of Pop · LA PRÁCTICA DE COMBOS (tarea 396; reglas en js/comun/combos/combo-guia-reglas.js). Antes del nivel 6 (o del
// próximo nivel normal de quien ya pasó de ahí) sale una vez un tablero de práctica: la manita de Lola marca 4 toques seguidos que hacen
// pop en 3 o más (COMBO x2, x3, x4) y Lola lo va contando; al acabar se entra solo en el nivel de verdad. Se marca como vista al empezar
// (SAVE.tuto.comboGuia): si sales a medias, no vuelve. Con los consejos de Lola apagados no sale. En la práctica solo vale tocar la
// burbuja de la manita, no cuesta corazones, el equipo no actúa (ppEquipoNivel) y no hay puntos de ranking ni misiones (PP_COMBO.toque);
// solo las monedas de sus pasos x3 y x4, como dice Lola.
// · antes(d, seguir): lo llama ppEntra (js/comun/partida/partida.js); si toca práctica la abre y devuelve true, y `seguir()` entra luego en el nivel.
// · bloquea(T, i): ¿se ignora ese toque? (en la práctica, todo lo que no sea la burbuja de la manita)
// · tras(T): tras cada toque bueno; Lola y la manita pasan al siguiente paso y, al acabar los pasos, se pasa al nivel.
// · resuelto(T): por si la práctica se acabara sola: tampoco se gana, se pasa al nivel.
'use strict';
const PP_COMBO_GUIA = (() => {
  const R = PP_COMBO_GUIA_R, ESPERA = 1400, REINTENTO = 400;   // ms tras el último paso (para ver el letrero) y entre miradas si hay pausa
  let seguirCon = null;
  function antes(d, seguir) {
    if (!R.sale(d, !!SAVE.tuto.comboGuia, !!SAVE.sinConsejos)) return false;
    SAVE.tuto.comboGuia = true; SAVE.tuto.combos = true; SAVE.tuto.combo = true; ppGuarda();   // la práctica ya lo explica todo
    seguirCon = seguir;
    // las frases van antes de entrar: así Lola está ocupada y los demás consejos del nivel esperan (no se pierden)
    PP_LOLA.cola.push(...R.PASOS.map(p => ({ t: p.t, toque: true })));
    ppEntraEn(R.nivel(), tr('Práctica de combos'));
    const T = PP_P.T; T.mano = true; T.pista = R.marca(0); T.hechos = 0;
    return true;
  }
  const bloquea = (T, i) => !!T.d.practica && R.bloquea(T.hechos, i);
  // al nivel, cuando se vea el tablero (con la pausa o una ventana abierta, se espera a que se cierren)
  function pasaAlNivel(T, espera) {
    setTimeout(() => {
      if (!PP_P || PP_P.T !== T || !seguirCon) return;   // saliste de la práctica
      if (PP_PANT.actual !== 'sala' || PP_PANT.pausa || !$pp('#pp-modal').hidden) { pasaAlNivel(T, REINTENTO); return; }
      const seguir = seguirCon; seguirCon = null;
      ppMarcaDentro(false); ppLolaCierra(); PP_LOLA.cola.push({ t: R.FINAL });
      seguir();
    }, espera);
  }
  function tras(T) {
    if (!T.d.practica || T.hecho) return;
    T.hechos++;
    const m = R.monedas(T.combo);   // lo que promete Lola («desde x3 ganas monedas»), de verdad y solo esta vez
    if (m) { SAVE.monedas += m; ppGuarda(); ppFlota('+' + m, 270, 330, '#ffb000'); }
    T.pista = R.marca(T.hechos);
    if (T.pista === null) { T.mano = false; pasaAlNivel(T, ESPERA); }
  }
  function resuelto(T) { if (!T.d.practica) return false; pasaAlNivel(T, ESPERA); return true; }
  return Object.freeze({ antes, bloquea, tras, resuelto });
})();

;
// Fans of Pop · FERIA DEL FINDE (dominio; tarea #97, ADR 151): evento en solitario de viernes 00:00 a domingo 23:59 (hora local del móvil).
// Cada nivel ganado da tickets; los tickets alcanzan tramos con premio que se recogen a mano; lo que no se recoge se entrega solo después.
// Funciones puras: sin reloj, azar, SAVE, red ni dibujo; la hora (un Date) y el azar (una función en [0, 1)) llegan por parámetro.
// Los errores son resultados con nombre: tickets, no_existe, no_alcanzado, ya_cogido. Abrir un cofre lo hace la pantalla con abreCofre.
'use strict';
const PP_FERIA = Object.freeze((() => {
  const TICKETS = Object.freeze({ nivel: 1, tresEstrellas: 2, jefe: 3 });
  const tr = (tk, premio) => Object.freeze({ tk, premio: Object.freeze(premio) });
  const TRAMOS = Object.freeze([
    tr(3, { monedas: 30 }),
    tr(6, { ayudas: Object.freeze({ martillo: 1 }) }),
    tr(10, { monedas: 50 }),
    tr(14, { infinitas: 30 }),
    tr(19, { cofre: 'pequeno' }),
    tr(24, { ayudas: Object.freeze({ bomba: 1, toques3: 1 }) }),
    tr(30, { monedas: 80 }),
    tr(36, { infinitas: 60 }),
    tr(43, { ayudas: Object.freeze({ pista: 1, deshacer: 1 }) }),
    tr(50, { cofre: 'gordo' })
  ]);
  const COFRES = Object.freeze({
    pequeno: Object.freeze({ monedas: Object.freeze([40, 80]), ayudas: 1, infinitas: 0 }),
    gordo: Object.freeze({ monedas: Object.freeze([100, 200]), ayudas: 3, infinitas: 60 })
  });
  const AYUDAS_COFRE = Object.freeze(['martillo', 'bomba', 'toques3', 'pista', 'deshacer']);
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const DIA = 3;   // días de la feria abierta (viernes, sábado y domingo)
  const pad = n => String(n).padStart(2, '0');
  const idDe = f => `${f.getFullYear()}-${pad(f.getMonth() + 1)}-${pad(f.getDate())}`;
  // Fecha local a medianoche, a `dias` del viernes de referencia (constructor con argumentos: aguanta los cambios de hora)
  const medianoche = (ahora, dias) => new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + dias);
  // ventana de la feria para una hora: abierta de viernes 00:00 a domingo 23:59:59.999 locales
  function ventana(ahora) {
    const desdeViernes = (ahora.getDay() + 2) % 7;   // viernes 0, sábado 1, domingo 2, lunes 3 … jueves 6
    const viernes = medianoche(ahora, -desdeViernes);
    const abierta = desdeViernes < DIA;
    const cierra = medianoche(ahora, DIA - desdeViernes) - ahora;
    const abre = medianoche(ahora, 7 - desdeViernes) - ahora;
    return Object.freeze({ abierta, id: idDe(viernes), cierraEn: abierta ? cierra : 0, abreEn: abierta ? 0 : abre });
  }
  function tickets(estrellas, jefe) {
    if (jefe) return TICKETS.jefe;
    return estrellas === 3 ? TICKETS.tresEstrellas : TICKETS.nivel;
  }
  const nueva = id => Object.freeze({ id, tickets: 0, cogidos: Object.freeze([]) });
  const tramo = tk => TRAMOS.filter(t => tk >= t.tk).length;
  function siguiente(tk) {
    const k = tramo(tk);
    return k >= TRAMOS.length ? null : Object.freeze({ k, faltan: TRAMOS[k].tk - tk });
  }
  function pendientes(estado) {
    const alcanzados = tramo(estado.tickets);
    const idx = [];
    for (let k = 0; k < alcanzados; k++) if (!estado.cogidos.includes(k)) idx.push(k);
    return Object.freeze(idx);
  }
  function suma(estado, n) {
    if (!Number.isInteger(n) || n <= 0) return error('tickets');
    const nuevo = Object.freeze({ ...estado, tickets: estado.tickets + n, cogidos: Object.freeze([...estado.cogidos]) });
    return ok({ estado: nuevo, subio: tramo(nuevo.tickets) - tramo(estado.tickets) });
  }
  function coge(estado, k) {
    if (!Number.isInteger(k) || k < 0 || k >= TRAMOS.length) return error('no_existe');
    if (k >= tramo(estado.tickets)) return error('no_alcanzado');
    if (estado.cogidos.includes(k)) return error('ya_cogido');
    const cogidos = Object.freeze([...estado.cogidos, k].sort((a, b) => a - b));
    return ok({ estado: Object.freeze({ ...estado, cogidos }), premio: TRAMOS[k].premio });
  }
  const validoEstado = e => !!e && typeof e === 'object' && typeof e.id === 'string' && Number.isInteger(e.tickets) && e.tickets >= 0 && Array.isArray(e.cogidos);
  // lo que se entrega solo de un finde ya pasado: los premios pendientes, con todos los alcanzados ya cogidos
  function liquida(estado) {
    const premios = pendientes(estado).map(k => TRAMOS[k].premio);
    const cogidos = Object.freeze(Array.from({ length: tramo(estado.tickets) }, (_, k) => k));
    return { premios, estado: Object.freeze({ ...estado, cogidos }) };
  }
  // qué hacer con lo guardado al abrir el juego: { estado, entregar } (entregar = premios que el juego da solo)
  function alDia(estado, v) {
    const fuera = Object.freeze({ estado: v.abierta ? nueva(v.id) : null, entregar: Object.freeze([]) });
    if (!validoEstado(estado)) return fuera;
    if (estado.id === v.id && v.abierta) return Object.freeze({ estado, entregar: Object.freeze([]) });
    const l = liquida(estado);
    if (estado.id === v.id) return Object.freeze({ estado: l.estado, entregar: Object.freeze(l.premios) });
    return Object.freeze({ estado: fuera.estado, entregar: Object.freeze(l.premios) });
  }
  // `extra`: ayudas que también pueden salir (la red, solo con los compañeros abiertos: tarea #329)
  function abreCofre(cual, azar, extra = []) {
    const lista = AYUDAS_COFRE.concat(extra);
    const c = Object.prototype.hasOwnProperty.call(COFRES, cual) ? COFRES[cual] : null;
    if (!c) return error('no_existe');
    const [min, max] = c.monedas;
    const premio = { monedas: min + Math.floor(azar() * (max - min + 1)), ayudas: {} };
    for (let i = 0; i < c.ayudas; i++) {
      const a = lista[Math.floor(azar() * lista.length)];
      premio.ayudas[a] = (premio.ayudas[a] || 0) + 1;
    }
    if (c.infinitas > 0) premio.infinitas = c.infinitas;
    Object.freeze(premio.ayudas);
    return ok({ premio: Object.freeze(premio) });
  }
  return Object.freeze({ TICKETS, TRAMOS, COFRES, AYUDAS_COFRE, ventana, tickets, nueva, tramo, siguiente, pendientes, suma, coge, alDia, abreCofre });
})());

;
// Fans of Pop · LA FIESTA DE LA VENTANA DE LA FERIA (tarea 485): dominio puro, sin pantalla, sin reloj y sin azar propio (entra por
// parámetro). Dice de qué color es el globo de cada parada, cómo sale el confeti al tocar (un estallido desde el dedo que cae con la
// gravedad) y los globitos de adorno que suben al cielo por detrás del camino. Lo pinta js/comun/feria/feria-fiesta-lienzo.js.
'use strict';
const PP_FERIA_FIESTA = (() => {
  const GLOBOS = Object.freeze(['rosa', 'menta', 'amarillo', 'celeste', 'naranja']);   // img-liso/fe-globo-<color>.png
  const COLORES = Object.freeze(['#ff6eb5', '#ffd64a', '#6ad1ff', '#7be08a', '#ffa64d', '#ffffff']);
  const GRAVEDAD = 900;      // px/s², la del confeti
  const DESVANECE = 0.7;     // desde aquí de su vida se va apagando
  const TOPE = 160;          // trocitos vivos a la vez, como mucho (el móvil no da tirones)
  const mezcla = (a, b, u) => a + u * (b - a);
  // el globo de la parada k: los cinco colores, en rueda
  const globo = k => GLOBOS[Number.isInteger(k) && k >= 0 ? k % GLOBOS.length : 0];
  // n trocitos que salen de (x, y) hacia arriba y a los lados, cada uno con su velocidad, giro, color, tamaño y vida (s)
  function estallido(n, x, y, azar) {
    if (!Number.isInteger(n) || n <= 0 || !Number.isFinite(x) || !Number.isFinite(y) || typeof azar !== 'function') return Object.freeze([]);
    const lista = [];
    for (let k = 0; k < n; k++) {
      const ang = mezcla(-Math.PI * 0.95, -Math.PI * 0.05, azar()), v = mezcla(220, 520, azar());
      lista.push(Object.freeze({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, giro: mezcla(0, 6.3, azar()), vgiro: mezcla(-12, 12, azar()),
        color: COLORES[k % COLORES.length], tam: mezcla(6, 12, azar()), dura: mezcla(0.9, 1.5, azar()) }));
    }
    return Object.freeze(lista);
  }
  // dónde está un trocito a los t segundos de salir; null si aún no ha salido o ya acabó
  function en(p, t) {
    if (!(t >= 0) || t >= p.dura) return null;
    const vida = t / p.dura, alfa = vida <= DESVANECE ? 1 : 1 - (vida - DESVANECE) / (1 - DESVANECE);
    return { x: p.x + p.vx * t, y: p.y + p.vy * t + GRAVEDAD * t * t / 2, giro: p.giro + p.vgiro * t, alfa };
  }
  // lo vivo tras sumar una tanda: si pasa del tope, se van los más viejos
  function suma(vivos, nuevos) {
    const todos = vivos.concat(nuevos);
    return todos.length > TOPE ? todos.slice(todos.length - TOPE) : todos;
  }
  // los globitos de adorno que suben por detrás: dónde salen (% del ancho), su color, tamaño (px), cuánto tardan en subir (s) y su retraso
  function globitos(n, azar) {
    if (!Number.isInteger(n) || n <= 0 || typeof azar !== 'function') return Object.freeze([]);
    const lista = [];
    for (let k = 0; k < n; k++) {
      const franja = 100 / n;   // repartidos a lo ancho, cada uno en su franja
      lista.push(Object.freeze({ izq: k * franja + mezcla(0.15, 0.85, azar()) * franja, color: GLOBOS[(k * 2 + 1) % GLOBOS.length],
        tam: Math.round(mezcla(22, 34, azar())), sube: mezcla(9, 14, azar()), retraso: -mezcla(0, 14, azar()) }));
    }
    return Object.freeze(lista);
  }
  return Object.freeze({ GLOBOS, COLORES, GRAVEDAD, TOPE, globo, estallido, en, suma, globitos });
})();

;
// Fans of Pop · EL CONFETI DE LA VENTANA DE LA FERIA EN UN LIENZO (tarea 485): un <canvas> encima del camino que, al tocar en
// cualquier sitio, suelta un estallido de confeti desde el dedo (más grande al recoger una parada). Las cuentas están en
// js/comun/feria/feria-fiesta.js; el bucle solo corre mientras hay confeti vivo y se para solo al cerrar la ventana.
'use strict';
const PP_FERIA_LIENZO = (() => {
  let est = null;   // { caja, lienzo, ctx, vivos, t0, corre }
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ajusta(e) {
    const dpr = window.devicePixelRatio || 1, w = e.caja.clientWidth, h = e.caja.clientHeight;
    if (e.lienzo.width !== Math.round(w * dpr) || e.lienzo.height !== Math.round(h * dpr)) {
      e.lienzo.width = Math.round(w * dpr); e.lienzo.height = Math.round(h * dpr);
    }
    e.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }
  function trozo(ctx, p, d) {
    ctx.save();
    ctx.globalAlpha = d.alfa;
    ctx.translate(d.x, d.y); ctx.rotate(d.giro);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.tam / 2, -p.tam * 0.3, p.tam, p.tam * 0.6);
    ctx.restore();
  }
  function cuadro(e) {
    if (est !== e || !e.caja.isConnected) { if (est === e) est = null; return; }
    const ahora = (performance.now() - e.t0) / 1000, { w, h } = ajusta(e);
    e.ctx.clearRect(0, 0, w, h);
    e.vivos = e.vivos.filter(v => {
      const d = PP_FERIA_FIESTA.en(v.p, ahora - v.desde);
      if (d) trozo(e.ctx, v.p, d);
      return !!d;
    });
    e.corre = e.vivos.length > 0;
    if (e.corre) requestAnimationFrame(() => cuadro(e));
  }
  // suelta n trocitos desde (x, y), en px dentro de la caja
  function estalla(x, y, n = 14) {
    const e = est;
    if (!e || !e.caja.isConnected || sinMovimiento()) return;
    const desde = (performance.now() - e.t0) / 1000;
    e.vivos = PP_FERIA_FIESTA.suma(e.vivos, PP_FERIA_FIESTA.estallido(n, x, y, Math.random).map(p => ({ p, desde })));   // el azar es solo adorno
    if (!e.corre) { e.corre = true; requestAnimationFrame(() => cuadro(e)); }
  }
  // estalla desde el centro de un elemento de dentro de la caja (la parada que se recoge)
  function estallaEn(el, n) {
    if (!est || !el) return;
    const c = est.caja.getBoundingClientRect(), r = el.getBoundingClientRect();
    estalla(r.left + r.width / 2 - c.left, r.top + r.height / 2 - c.top, n);
  }
  // pone el lienzo en la caja del camino: cada toque, un estallido
  function pon(caja) {
    const lienzo = document.createElement('canvas'); lienzo.className = 'pp-feria-confeti';
    caja.appendChild(lienzo);
    est = { caja, lienzo, ctx: lienzo.getContext('2d'), vivos: [], t0: performance.now(), corre: false };
    caja.addEventListener('pointerdown', ev => {
      const c = caja.getBoundingClientRect();
      estalla(ev.clientX - c.left, ev.clientY - c.top);
    });
  }
  return Object.freeze({ pon, estalla, estallaEn });
})();

;
// Fans of Pop · FERIA DEL FINDE (pantalla; tarea #97, ADR 151): el botón del lateral con su reloj, la ventana «camino de feria» con
// sus 10 paradas y Lola marcando por dónde vas, la bienvenida de Lola el viernes, los cofres, la línea «+N tickets de la Feria»
// de las victorias y la entrega sola de lo no recogido. Las reglas están en el dominio (js/comun/feria/feria.js, PP_FERIA); aquí solo se lee la
// hora del móvil (ppFeriaAhora, que el panel DEV puede adelantar), el azar de los cofres (Math.random) y la partida guardada (SAVE.feria).
'use strict';
// la hora del móvil; en la alfa o en localhost, el panel DEV la puede mover (SAVE.devFeria, en ms) sin tocar el dominio
const ppFeriaAhora = () => new Date(Date.now() + (ppEsPruebas() ? SAVE.devFeria || 0 : 0));
// las paradas del camino de feria (en % de la caja), de abajo arriba
const PP_FERIA_SUBE_MS = 1100;   // lo que tarda el globo recogido en irse al cielo (css/feria.css, pp-sube)
const PP_FERIA_PUNTOS = [[20, 92], [50, 88], [80, 80], [70, 64], [40, 58], [18, 46], [42, 34], [74, 28], [58, 13], [26, 6]];
// el ticket: el de Yoshi (fe-ticket, tarea 485) o, sin él, el vale dorado de código (css/feria.css)
const ppTicketHtml = (grande = false) => (ppTieneImg('fe-ticket') ? `<img class="pp-tk pp-tk-arte${grande ? ' pp-tk-grande' : ''}" src="img-liso/fe-ticket.png" alt="">`
  : `<span class="pp-tk${grande ? ' pp-tk-grande' : ''}"></span>`);

/* ---------- el estado al día ---------- */
// pone SAVE.feria al día con la hora de ahora y entrega solo lo que quedara sin recoger de un finde que ya acabó. Primero el estado
// nuevo y luego los premios, que se apuntan en `entregados` (guardado) para contarlos al llegar al camino aunque se cierre el juego antes
function ppFeriaAlDia() {
  const v = PP_FERIA.ventana(ppFeriaAhora());
  const F = SAVE.feria || {};
  const r = PP_FERIA.alDia(F.estado, v);
  SAVE.feria = { estado: r.estado, bienvenida: F.bienvenida || '', entregados: F.entregados || [] };
  for (const p of r.entregar) SAVE.feria.entregados.push(ppFeriaDa(p));
  if (r.entregar.length) ppGuarda();
  return v;
}
// da un premio de un tramo (un cofre se abre aquí, con azar: solo se gana jugando, ADR 004) y devuelve lo que se dio
function ppFeriaDa(premio) {
  const base = premio.cofre ? PP_FERIA.abreCofre(premio.cofre, Math.random, ['red']).premio : premio, id = ppFeriaCompanero(premio);
  const p = id ? { ...base, companero: id } : base;
  ppDaPremio(p);
  return p;
}
// el compañero que da además un tramo (la Mariquita y la Mariposa; js/comun/coleccion/companeros-datos.js, VIAS); si no, null.
// `premio` es el objeto del propio tramo (PP_FERIA.coge y alDia devuelven los de PP_FERIA.TRAMOS), y por él se sabe qué tramo es
function ppFeriaCompanero(premio) {
  return PP_COLE.deFeria(PP_FERIA.TRAMOS.findIndex(t => t.premio === premio));
}

/* ---------- tras ganar un nivel (js/comun/partida/partida.js) ---------- */
// toda victoria, nueva o repetida, da tickets mientras la feria está abierta. Devuelve { n, subio } o null
// `extra`: tickets de más (el Feriante de los compañeros, js/comun/mundos/habilidades-niveles.js)
function ppFeriaGana(estrellas, jefe, extra = 0) {
  return ppFeriaSuma(PP_FERIA.tickets(estrellas, jefe) + extra);
}
// suma n tickets si la feria está abierta (las victorias y los cofres de la raid entre todos, js/modos/raid/adaptadores/sucesos.js). { n, subio } o null
function ppFeriaSuma(n) {
  const v = ppFeriaAlDia();
  if (!v.abierta) return null;
  const r = PP_FERIA.suma(SAVE.feria.estado, n);
  if (!r.ok) return null;
  SAVE.feria.estado = r.estado; ppGuarda();
  return { n, subio: r.subio };
}
// la línea de tickets de las ventanas de victoria (js/comun/pantallas/pantallas.js)
function ppFeriaLinea(T) {
  if (!T || !T.feria) return '';
  const sube = T.feria.subio > 0 ? `<p class="pp-sub"><b>${tr('¡Nuevo premio en la feria!')}</b></p>` : '';
  return `<div class="pp-gana-tk">${ppTicketHtml()} ${(T.feria.n === 1 ? tr('+1 ticket de la Feria') : tr('+{n} tickets de la Feria', { n: T.feria.n }))}</div>${sube}`;
}

/* ---------- el botón del lateral (js/comun/tienda/ofertas.js) ---------- */
// «2d 14h», «5h 3m» o «12m»
function ppFeriaRelojCorto(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
  if (d) return tr('{d}d {h}h', { d, h });
  return h ? tr('{h}h {m}m', { h, m }) : tr('{m}m', { m });
}
// el icono del botón: la carpa de feria (tarea 463, Pepins 30-11-2026; antes un ticket que, cerrada, salía gris). Con el dibujo
// de Yoshi cargado (i-feria), ese; si no, la carpa de código (css/feria.css)
const ppFeriaCarpaHtml = () => (PP_IMG['i-feria'] ? ppIcono('i-feria', 58) : '<span class="pp-feria-carpa"></span>');
function ppFeriaBotonLateral(L) {
  const v = ppFeriaAlDia(), E = SAVE.feria.estado;
  const aviso = v.abierta && PP_FERIA.pendientes(E).length > 0;
  const b = document.createElement('button'); b.type = 'button';
  b.className = 'pp-lado pp-lado-feria' + (v.abierta ? '' : ' pp-apagado') + (aviso ? ' pp-aviso' : '');
  b.innerHTML = `${ppFeriaCarpaHtml()}<b>${v.abierta ? ppFeriaRelojCorto(v.cierraEn) : tr('Vie')}</b>`;
  b.onclick = () => { play('select'); if (v.abierta) ppVentanaFeria(); else ppVentanaFeriaCerrada(); };
  L.appendChild(b);
}

/* ---------- la ventana: camino de feria ---------- */
function ppVentanaFeria() {
  const v = ppFeriaAlDia();
  if (!v.abierta) { ppVentanaFeriaCerrada(); return; }
  const E = SAVE.feria.estado, ultima = v.cierraEn < 3 * 3600000;
  const t = ppAbre(`<h2>${tr('Feria del finde')}</h2>
    <span class="pp-feria-reloj">${ultima ? tr('¡Última hora! Acaba en {t}', { t: ppFeriaRelojCorto(v.cierraEn) }) : tr('Acaba en {t}', { t: ppFeriaRelojCorto(v.cierraEn) })}</span>
    <p class="pp-sub">${tr('Tickets {tk}: 1 por nivel, 2 con 3 estrellas, 3 por jefe.', { tk: ppTicketHtml() })}</p>`, true);
  t.classList.add('pp-ventana-feria');   // la ventana entera con cielo de feria (tarea 485, css/feria.css)
  const camino = ppFeriaCamino(E);
  t.appendChild(camino);
  PP_FERIA_LIENZO.pon(camino);   // confeti al tocar (js/comun/feria/feria-fiesta-lienzo.js)
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${ppFeriaFaltan(E)}</p>`);
  ppBotonVolver(t, () => { ppCierra(); ppPintaLateral(); }, { tema: 'feria' });
}
// qué falta para el siguiente premio (y si hay paradas por recoger)
function ppFeriaFaltan(E) {
  const sig = PP_FERIA.siguiente(E.tickets);
  const txt = sig ? tr('Tienes {n} {tk}. Faltan {f} para el siguiente premio.', { n: E.tickets, tk: ppTicketHtml(), f: sig.faltan }) : tr('¡Feria completa!');
  return txt + (PP_FERIA.pendientes(E).length ? ` <b>${tr('Toca los globos que brillan para recoger.')}</b>` : '');
}
// el icono de una parada: el cofre, la moneda, el infinito o la primera ayuda
function ppFeriaIcono(p, px) {
  const id = ppFeriaCompanero(p);
  if (id) return ppViaDibujoHtml(id, px + 10);   // el tramo con compañero lo enseña a él
  if (p.cofre) return ppIcono('i-cofre', px + 10, '#ff9ccf');
  if (p.monedas) return ppIcono('i-moneda', px);
  if (p.infinitas) return ppIcono('i-infinito', px, '#ff4a6a');
  return ppIcono('i-' + Object.keys(p.ayudas)[0], px, '#ffd1ec');
}
// un globo de color (fe-globo-<color>, de Yoshi) o, sin el dibujo, el de código (css/feria.css)
const ppFeriaGloboHtml = color => (ppTieneImg('fe-globo-' + color) ? `<img class="pp-globo" src="img-liso/fe-globo-${color}.png" alt="">`
  : `<i class="pp-globo pp-globo-${color}"></i>`);
// los globitos de adorno que suben al cielo por detrás del camino (tarea 485); el azar es solo adorno
const ppFeriaGlobitosHtml = () => `<div class="pp-feria-cielo" aria-hidden="true">${PP_FERIA_FIESTA.globitos(5, Math.random).map(g => `<span class="pp-feria-globito" `
  + `style="left:${g.izq}%;width:${g.tam}px;animation-duration:${g.sube}s;animation-delay:${g.retraso}s">${ppFeriaGloboHtml(g.color)}</span>`).join('')}</div>`;
function ppFeriaCamino(E) {
  const caja = document.createElement('div'); caja.className = 'pp-feria';
  const d = PP_FERIA_PUNTOS.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join(' ');
  const alcanzados = PP_FERIA.tramo(E.tickets);
  caja.innerHTML = `${ppFeriaGlobitosHtml()}<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" class="pp-feria-via"/><path d="${d}" class="pp-feria-raya"/>${ppFeriaHecho(E, alcanzados)}</svg>`;
  PP_FERIA.TRAMOS.forEach((T, k) => caja.appendChild(ppFeriaParada(E, T, k, alcanzados)));
  caja.appendChild(ppFeriaLola(E, alcanzados));
  return caja;
}
function ppFeriaParada(E, T, k, alcanzados) {
  const cogido = E.cogidos.includes(k), listo = k < alcanzados && !cogido;
  const p = document.createElement('div');
  p.className = 'pp-parada' + (T.premio.cofre ? ' pp-parada-cofre' : '') + (k < alcanzados ? ' pp-alcanzado' : '') + (listo ? ' pp-listo' : '') + (cogido ? ' pp-cogido' : '');
  p.style.left = PP_FERIA_PUNTOS[k][0] + '%'; p.style.top = `calc(${PP_FERIA_PUNTOS[k][1]}% - 22px)`;
  // cada parada cuelga de un globo de color (tarea 485); el de la recogida ya subió al cielo y deja su ficha dorada
  const globo = cogido ? '' : ppFeriaGloboHtml(PP_FERIA_FIESTA.globo(k));
  p.innerHTML = `${listo ? `<b class="pp-parada-recoge">${tr('¡Recoge!')}</b>` : ''}<div class="pp-bola">${globo}<span class="pp-premio-ico">${ppFeriaIcono(T.premio, 30)}</span></div><small>${T.tk}</small>`;
  if (listo) p.onclick = () => ppFeriaRecoge(k, p);
  return p;
}
// dónde va Lola (en % de la caja): entre la última parada alcanzada (`n` alcanzadas) y la siguiente, según los tickets
function ppFeriaPuntoLola(E, n) {
  const P = PP_FERIA_PUNTOS, T = PP_FERIA.TRAMOS, a = n ? P[n - 1] : [8, 100], b = P[Math.min(n, P.length - 1)];
  const de = n ? T[n - 1].tk : 0, hasta = n < T.length ? T[n].tk : de, r = hasta > de ? (E.tickets - de) / (hasta - de) : 0;
  return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r];
}
// el camino ya andado, pintado de rosa fuerte desde la primera parada hasta Lola (tarea 463); sin paradas alcanzadas, nada
function ppFeriaHecho(E, n) {
  if (!n) return '';
  const puntos = [...PP_FERIA_PUNTOS.slice(0, n), ppFeriaPuntoLola(E, n)];
  return `<path d="${puntos.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join(' ')}" class="pp-feria-hecho"/>`;
}
// Lola, marcando por dónde vas
function ppFeriaLola(E, n) {
  const [x, y] = ppFeriaPuntoLola(E, n);
  const yo = document.createElement('div'); yo.className = 'pp-feria-yo';
  yo.appendChild(ppMiniatura('sl-lola', 46));
  yo.style.left = x + '%'; yo.style.top = y + '%';
  return yo;
}
// recoger la parada k: el premio va a la cuenta al momento; si se tocó en la ventana (`el`), su globo sube al cielo con un
// estallido de confeti y, al rato, se sigue (el cofre, o el camino de nuevo), salvo que ya se haya cerrado la ventana
function ppFeriaRecoge(k, el) {
  const r = PP_FERIA.coge(SAVE.feria.estado, k);
  if (!r.ok) return;
  SAVE.feria.estado = r.estado;
  const dado = ppFeriaDa(r.premio);
  play('ppPremio'); ppPintaLateral(); ppBarraAyudas();
  const sigue = () => (r.premio.cofre ? ppVentanaFeriaCofre(r.premio.cofre, dado) : ppVentanaFeria());
  if (!el) { sigue(); return; }
  el.classList.add('pp-suelta');
  el.parentNode.querySelectorAll('.pp-listo').forEach(x => { x.onclick = null; });   // mientras sube, nada más se recoge (si no, se perdía un cofre)
  PP_FERIA_LIENZO.estallaEn(el, 40);
  setTimeout(() => { if (el.isConnected) sigue(); }, PP_FERIA_SUBE_MS);
}
function ppVentanaFeriaCofre(cual, dado) {
  const gordo = cual === 'gordo';
  play('ppVictoria'); ppVibra([20, 30, 20]);
  const t = ppAbre(`<h2>${gordo ? tr('¡Cofre gordo!') : tr('¡Cofre!')}</h2><div class="pp-cofre">${ppIcono('i-cofre', gordo ? 120 : 92, '#ff9ccf')}</div>
    <p class="pp-sub">${tr('Ha salido:')}</p>${ppPremioCandyHtml(dado, 34)}`);
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', ppVentanaFeria));
}

/* ---------- cerrada, bienvenida y entrega ---------- */
function ppVentanaFeriaCerrada() {
  const v = PP_FERIA.ventana(ppFeriaAhora());
  const t = ppAbre(`<h2>${tr('La feria vuelve el viernes')}</h2><p class="pp-sub">${tr('La Feria abre el viernes y cierra el domingo.')}</p>
    <span class="pp-feria-reloj">${tr('Abre en {t}', { t: ppFeriaRelojCorto(v.abreEn) })}</span>`);
  ppBotonVolver(t, ppCierra, { tema: 'feria' });
}
function ppVentanaFeriaBienvenida(v) {
  const t = ppAbre(`<div class="pp-feria-lola"></div><h2>${tr('¡Ha llegado la Feria del finde!')}</h2>
    <p class="pp-sub">${tr('Cada nivel ganado te da tickets {tk}. Júntalos y gana premios.', { tk: ppTicketHtml() })}</p>
    <span class="pp-feria-reloj">${tr('Acaba en {t}', { t: ppFeriaRelojCorto(v.cierraEn) })}</span>`);
  $pp('.pp-feria-lola').appendChild(ppMiniatura('sl-lola', 90));
  t.appendChild(ppBoton(tr('¡A JUGAR!'), 'pp-btn', ppCierra));
  t.appendChild(ppBoton(tr('VER PREMIOS'), 'pp-btn2 pp-oro', ppVentanaFeria));
}
function ppVentanaFeriaEntregada() {
  const lista = SAVE.feria.entregados.splice(0).map(p => ppPremioCandyHtml(p, 30)).join(''); ppGuarda();
  const t = ppAbre(`<h2>${tr('Feria del finde')}</h2><p class="pp-sub">${tr('Te quedaban premios sin recoger: ya están en tu cuenta.')}</p>${lista}`);
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', () => { ppCierra(); ppPintaLateral(); }));
}
// al llegar al camino (js/comun/pase/pase.js): lo entregado solo y, el primer rato de cada finde, la bienvenida. true si abrió una ventana
function ppFeriaAlLlegar() {
  const v = ppFeriaAlDia();
  if (SAVE.feria.entregados.length) { ppVentanaFeriaEntregada(); return true; }
  if (!v.abierta || SAVE.feria.bienvenida === v.id) return false;
  SAVE.feria.bienvenida = v.id; ppGuarda(); ppVentanaFeriaBienvenida(v);
  return true;
}

;
// Fans of Pop · SALTAR AL JEFE (dominio; tarea #95, ADR 152): cuando te atascas en el jefe de un mundo, abres el mundo siguiente
// pagando perlas y el jefe se queda PENDIENTE, esperándote. Las reglas, en funciones puras y datos congelados (sin reloj, azar, SAVE,
// red ni dibujo): cuándo se ofrece, qué pasa al saltar, qué pasa al ganarle después, y cómo cambian el modo difícil y el mapa de un
// mundo con el jefe pendiente. El camino sigue siendo un solo número (PP_P.nivel); los pendientes son la lista de mundos con el jefe
// saltado (PP_P.pendientes). El precio y los fallos están en PP_CFG.saltarJefe (js/comun/partida/ajustes.js). Los errores son resultados con nombre:
// no_es_jefe, modo, no_toca, ultimo_mundo, pocos_fallos, ya_pendiente, no_pendiente y faltan_perlas.
'use strict';
const PP_SALTO = Object.freeze((() => {
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = (e, mas = {}) => Object.freeze({ ok: false, error: e, ...mas });
  const natural = n => Number.isInteger(n) && n >= 0;
  // la lista tal como se guarda: mundos (enteros desde 0), sin repetir y en orden; lo que no vale se descarta
  const limpia = lista => Object.freeze([...new Set((Array.isArray(lista) ? lista : []).filter(natural))].sort((a, b) => a - b));
  const esPendiente = (lista, mundo) => limpia(lista).includes(mundo);
  // ¿sale el botón? Solo en el jefe del camino normal que toca (`g` = PP_P.nivel), nunca en el último mundo, y desde `cfg.fallos` fallos
  // en ese jefe (contando el que se acaba de perder). `nivel` es PP_P.nivel; `mundos`, cuántos mundos hay.
  function ofrece(nivel, { jefe, dif, g, mundo, fallos, mundos }, cfg) {
    if (!jefe) return error('no_es_jefe');
    if (dif) return error('modo');
    if (g !== nivel) return error('no_toca');
    if (mundo + 1 >= mundos) return error('ultimo_mundo');
    if (!(fallos >= cfg.fallos)) return error('pocos_fallos');
    return ok({ siguiente: mundo + 1, perlas: cfg.perlas });
  }
  // ¿llegan las perlas? Si no, cuántas faltan (para «Te faltan N perlas»)
  function paga(perlas, precio) {
    const tengo = natural(perlas) ? perlas : 0;
    return tengo >= precio ? ok({ quedan: tengo - precio }) : error('faltan_perlas', { faltan: precio - tengo });
  }
  // saltar: el camino ({ nivel, pendientes }) estaba en el jefe de `mundo`, que es el último nivel antes de `inicioSiguiente`; pasa al
  // primer nivel del mundo siguiente y el jefe queda pendiente
  function salta(camino, mundo, inicioSiguiente) {
    const lista = limpia(camino.pendientes);
    if (lista.includes(mundo)) return error('ya_pendiente');
    if (!natural(inicioSiguiente) || camino.nivel + 1 !== inicioSiguiente) return error('no_toca');
    return ok({ nivel: inicioSiguiente, pendientes: limpia([...lista, mundo]) });
  }
  // ganar al jefe pendiente de `mundo`: deja de estar pendiente (el camino no se mueve: ya iba por delante)
  function gana(pendientes, mundo) {
    const lista = limpia(pendientes);
    return lista.includes(mundo) ? ok({ pendientes: limpia(lista.filter(m => m !== mundo)) }) : error('no_pendiente');
  }
  // el modo difícil de un mundo: abierto si el camino ya pasó el mundo entero (`fin` = primer nivel del siguiente) y su jefe no espera
  const difAbierto = (nivel, fin, pendiente) => nivel >= fin && !pendiente;
  // por dónde va el camino normal en un mundo (de 0 a `niveles`, que es todo pasado): con el jefe pendiente, el jefe es el que toca
  const vaPor = (nivel, inicio, niveles, pendiente) => (pendiente ? niveles - 1 : Math.min(Math.max(nivel - inicio, 0), niveles));
  return { limpia, esPendiente, ofrece, paga, salta, gana, difAbierto, vaPor };
})());
if (typeof module !== 'undefined') module.exports = PP_SALTO;

;
// Fans of Pop · PRIMEROS PASOS (dominio; tarea #140): los primeros minutos de una partida NUEVA. Cada cosa (Duelos, Memoria, el Pase,
// la hucha…) se abre al GANAR su nivel y Lola la estrena una sola vez; los niveles 1 a 3 van seguidos y sin perder corazones (la primera vez); la
// barra de ayudas sale desde el 4 y algunas explicaciones de Lola esperan a su nivel. Una partida VIEJA (de antes de esto) lo ve todo
// como siempre. Funciones puras y datos congelados: sin reloj, azar, SAVE, red ni dibujo. La tabla está en PP_CFG.primeros (js/comun/partida/ajustes.js).
// `p` es la situación de la partida: { nueva: si va con los primeros pasos, nivel: cuántos niveles del camino lleva ganados (PP_P.nivel) }.
// Los niveles de la tabla cuentan desde 1 («se abre al ganar el nivel 3»); `g` es el nivel global desde 0, como en js/comun/mundos/niveles.js.
'use strict';
const PP_PRIMEROS = Object.freeze((() => {
  const natural = n => Number.isInteger(n) && n >= 0;
  const ganados = p => (natural(p && p.nivel) ? p.nivel : 0);
  const conPasos = p => !!(p && p.nueva);
  // el nivel al ganar el cual se abre `cosa` (0 si no está en la tabla: abierta siempre)
  const nivelDe = (cfg, cosa) => { const c = cfg.cosas[cosa]; return c ? c.nivel : 0; };
  // ¿se ve ya `cosa`? En una partida vieja, todo
  const abierto = (cfg, cosa, p) => !conPasos(p) || ganados(p) >= nivelDe(cfg, cosa);
  // la primera cosa ya abierta que aún no se ha estrenado (en orden de nivel), o null. `vistos`: { cosa: true } de las ya estrenadas;
  // `hay(cosa)`: si existe en esta copia del juego (el Perfil y los corazones entre amigos van con su propio flag)
  function estreno(cfg, p, vistos = {}, hay = () => true) {
    if (!conPasos(p)) return null;
    const lista = Object.keys(cfg.cosas).filter(k => abierto(cfg, k, p) && !(vistos && vistos[k]) && hay(k));
    lista.sort((a, b) => nivelDe(cfg, a) - nivelDe(cfg, b));
    return lista.length ? lista[0] : null;
  }
  // lo que Lola dice y regala al estrenar `cosa` (null si se estrena sola, con su ventana o con el primer rescate)
  function regalito(cfg, cosa) {
    const c = cfg.cosas[cosa];
    if (!c || !c.texto) return null;
    return Object.freeze({ texto: c.texto, premio: Object.freeze({ ...(c.regalo || {}) }) });
  }
  const camino = (p, g, dif) => conPasos(p) && !dif && natural(g);
  // JUGAR en una partida nueva sin estrenar entra directo en el nivel 1
  const directo = p => conPasos(p) && ganados(p) === 0;
  // tras ganar el nivel g, SIGUIENTE entra directo en el siguiente (solo dentro de los `seguidos` primeros y solo si era la primera vez:
  // al ganarlo, el camino ya va por g + 1; si va más allá, repetías un nivel ya pasado y SIGUIENTE vuelve al camino; tarea 104)
  const seguido = (cfg, p, g, dif) => camino(p, g, dif) && g + 1 < cfg.seguidos && ganados(p) <= g + 1;
  // quedarse sin toques (o salir a medias) en el nivel g no cuesta corazón. Solo la primera vez: repetir uno ya ganado es como un
  // nivel normal, para que no se pueda sacar nada gratis de ellos (Pepins, tarea 406)
  const sinCorazon = (cfg, p, g, dif) => camino(p, g, dif) && g < cfg.sinCorazon && g >= ganados(p);
  // la barra de ayudas en el nivel g (los duelos la tienen siempre)
  const verAyudas = (cfg, p, g, nim) => !camino(p, g, 0) || !!nim || g + 1 >= cfg.ayudasDesde;
  // ¿la explicación `k` de Lola espera a un nivel más adelante? (fuera de un nivel del camino, nunca)
  const tutoEspera = (cfg, p, k, g) => camino(p, g, 0) && natural(cfg.tutos[k]) && g + 1 < cfg.tutos[k];
  return { nivelDe, abierto, estreno, regalito, directo, seguido, sinCorazon, verAyudas, tutoEspera };
})());
if (typeof module !== 'undefined') module.exports = PP_PRIMEROS;

;
// Fans of Pop · INVITAR A CREAR CUENTA (dominio; tarea #155): Pop se juega sin cuenta. Al ganar el nivel 5 Lola invita, con cariño, a guardar el
// progreso; si el jugador dice «más tarde» vuelve a invitar una sola vez en el nivel 10. La cuenta solo es obligatoria para comprar con dinero real.
// Funciones puras y datos congelados: sin reloj, azar, SAVE, red ni dibujo. La tabla está en PP_CFG.cuenta (js/comun/partida/ajustes.js).
// `e` es la situación: { activo: si el flag está abierto y la cuenta funciona, invitado: sin email ni Google, nivel: niveles ganados,
// visto: 0 aún no se invitó, 1 se invitó una vez, 2 ya se recordó }.
'use strict';
const PP_CUENTA = Object.freeze((() => {
  const natural = n => Number.isInteger(n) && n >= 0;
  const nivel = e => (natural(e && e.nivel) ? e.nivel : 0);
  const visto = e => (natural(e && e.visto) ? e.visto : 0);
  const sinCuenta = e => !!(e && e.activo && e.invitado);
  // qué invitación toca ahora: 'primera', 'recuerdo' o null (nada). Nunca a quien ya tiene cuenta
  function invita(cfg, e) {
    if (!sinCuenta(e)) return null;
    if (visto(e) === 0 && nivel(e) >= cfg.primera) return 'primera';
    if (visto(e) === 1 && nivel(e) >= cfg.recuerdo) return 'recuerdo';
    return null;
  }
  // cómo queda `visto` tras enseñar la invitación `motivo`: se enseña una sola vez cada una, diga lo que diga el jugador
  const trasVer = motivo => (motivo === 'primera' ? 1 : 2);
  // comprar con dinero real exige cuenta: a un invitado se le pide antes de nada
  const exigeParaComprar = sinCuenta;
  return { invita, trasVer, exigeParaComprar };
})());
if (typeof module !== 'undefined') module.exports = PP_CUENTA;

;
// Fans of Pop · SALTOS DE LOS AMIGOS (dominio, tarea 494 del tablero): la barra rosa de los amigos que saltan al tablero
// (`fx.salta`: cada cuántos pops saltan). Se llena con cada burbuja reventada y, al llegar, el amigo salta y la barra baja.
// Cada nivel empieza con la barra vacía (Pepins, 01-12-2026, reporte 108: «no puede ser que esté cargada entre niveles»).
// Funciones puras: sin SAVE, reloj, azar ni dibujo; la partida (js/comun/partida/partida.js) guarda lo que devuelven.
'use strict';
const PP_SALTOS = Object.freeze({
  // la carga al empezar un nivel: todos a 0, también los que venían a medias del nivel anterior
  alEmpezar: () => ({}),
  // suma `pops` burbujas a la barra de un amigo que salta cada `salta`: la carga nueva y si salta ahora (como mucho una vez por toque)
  suma(carga, pops, salta) {
    const llena = (carga || 0) + pops;
    return llena >= salta ? { carga: llena - salta, salta: true } : { carga: llena, salta: false };
  },
});

;
// Fans of Pop · COMPAÑEROS QUE SE ACTIVAN AL TOCARLOS (dominio, tarea 494 del tablero; Pepins, opción A del boceto de compañeros):
// con el flag `nueva-dificultad` los amigos ya no actúan solos, se tocan. Cada uno tiene un estado: 'carga' (su barra se llena),
// 'listo' (brilla en dorado y espera tu toque), 'armado' (el Cofre, tras tocarlo, espera tu siguiente toque grande) o 'usado' (ya no
// le queda nada en este nivel). Funciones puras: sin SAVE, reloj, azar ni dibujo; js/comun/partida/pulsar.js guarda lo que devuelven.
'use strict';
const PP_PULSAR = Object.freeze({
  // el estado de todos al empezar un nivel: ninguno guardado (cada uno parte de `nuevo`)
  alEmpezar: () => ({}),
  // qué clase de compañero es según lo que hace (`fx`): 'salta', 'pista' (Lola), 'gratis' (El Becario), 'extra' (Nubecita),
  // 'premio' (el Cofre) o null si no se activa al tocarlo (los de los flags nuevos que no saltan se quedan como están)
  tipoDe(fx) {
    const f = fx || {};
    if (f.salta) return 'salta';
    if (f.combo && f.pista) return 'pista';
    if (f.combo && f.gratis) return 'gratis';
    if (f.extra) return 'extra';
    return f.premio ? 'premio' : null;
  },
  // su estado al empezar el nivel: Nubecita y el Cofre ya vienen listos (una vez por nivel); los demás, a cargar desde 0
  nuevo(fx) {
    const tipo = PP_PULSAR.tipoDe(fx);
    if (!tipo) return null;
    return Object.freeze({ tipo, estado: tipo === 'extra' || tipo === 'premio' ? 'listo' : 'carga', carga: 0 });
  },
  // el que salta suma `pops` burbujas a su barra (`salta`: las que pide); al llenarla queda listo y, mientras lo está, no sigue cargando
  suma(e, salta, pops) {
    if (!e || e.estado !== 'carga') return e;
    const llena = e.carga + pops;
    return llena >= salta ? Object.freeze({ ...e, estado: 'listo', carga: salta }) : Object.freeze({ ...e, carga: llena });
  },
  // Lola y El Becario miran tu combo: con COMBO x`fx.combo` (y cada vez que se repite) quedan listos
  sube(e, fx, combo) {
    if (!e || e.estado !== 'carga' || !(combo > 0) || combo % fx.combo !== 0) return e;
    return Object.freeze({ ...e, estado: 'listo' });
  },
  // tocar su hueco: si está listo, `{ estado, tipo }` con lo que pasa después (los que cargan, vuelven a 0; Nubecita, usada; el Cofre, armado); si no, null
  toca(e) {
    if (!e || e.estado !== 'listo') return null;
    const sigue = e.tipo === 'extra' ? 'usado' : e.tipo === 'premio' ? 'armado' : 'carga';
    return Object.freeze({ tipo: e.tipo, estado: Object.freeze({ ...e, estado: sigue, carga: 0 }) });
  },
  // el Cofre armado y un toque que da premio (`da`: 'vida', 'toque' o null, de PP_HAB.premio): el nuevo estado, usado; si no, null
  premio(e, da) {
    if (!e || e.estado !== 'armado' || !da) return null;
    return Object.freeze({ ...e, estado: 'usado' });
  },
  // ¿Se puede usar solo cuando te quedas sin toques para que no se pierda? Nubecita y El Becario, si están listos
  salva: e => !!e && e.estado === 'listo' && (e.tipo === 'extra' || e.tipo === 'gratis'),
  // lo que se llena la barra (de 0 a 1) o null si no tiene: el que salta, por pops; Lola y El Becario, por combo (null si no hay nivel)
  parte(fx, carga, combo) {
    if (fx.salta) return (carga || 0) / fx.salta;
    return fx.combo && combo !== null && combo !== undefined ? (combo % fx.combo) / fx.combo : null;
  },
  // el rótulo corto del hueco: { texto (clave de tr), armado } o null
  rotulo(e) {
    if (!e) return null;
    if (e.estado === 'listo') return Object.freeze({ texto: '¡TÓCAME!', armado: false });
    return e.estado === 'armado' ? Object.freeze({ texto: '¡ARMADO!', armado: true }) : null;
  },
  // la frase de «cuándo actúa» del bocadillo del equipo: { texto (clave de tr), datos, barra: 'rosa' | 'azul' | null }
  ayuda(e, fx, toque) {
    const f = fx || {}, sin = (texto, datos = {}) => ({ texto, datos, barra: null });
    if (!e) return sin('Sin barra: actúa solo cuando le toca.');
    if (e.estado === 'usado') return sin('Ya lo has usado en este nivel.');
    if (e.estado === 'armado') return sin('Armado: tu siguiente toque de {n} pops o más da +1 corazón.', { n: toque });
    if (e.estado === 'listo') return sin('¡Listo! Tócalo para que actúe.');
    if (e.tipo === 'salta') return { texto: 'La barra rosa se llena con cada pop. Cuando brille, tócalo.', datos: {}, barra: 'rosa' };
    return { texto: 'La barra azul sube con 3 pops o más. Con COMBO x{n} brilla: tócalo.', datos: { n: f.combo }, barra: 'azul' };
  },
  // lo que hace el compañero al tocarlo, para el bocadillo; null si basta lo que ya dice su ficha: { texto (clave de tr), datos }
  hace(tipo, fx) {
    if (tipo === 'pista') return { texto: 'Al tocarla, te marca una burbuja buena.', datos: {} };
    if (tipo === 'gratis') return { texto: 'Al tocarlo, tu siguiente toque no cuenta.', datos: {} };
    return tipo === 'extra' ? { texto: 'Al tocarla, +{n} toque extra. Una vez por nivel.', datos: { n: (fx || {}).extra } } : null;
  },
});

;
// Fans of Pop · COMPAÑEROS QUE SE ACTIVAN AL TOCARLOS (aplicación, tarea 494 del tablero; flag `nueva-dificultad`, js/comun/partida/dificultad.js): guarda el estado de
// cada amigo en el nivel (PP_P.pulsar), lo carga con los pops y los combos, y hace lo suyo al tocar su hueco de «Tu equipo». Las reglas
// son de js/comun/partida/pulsar-reglas.js; lo llaman partida.js (ppTrasToque, ppCombosEquipo, ppPremioGordo, ppMiraSinToques), marcador.js (el hueco)
// y equipo-explica.js (el toque del hueco). Con el flag cerrado, o en pesadilla y duelos, nada de esto actúa y todo queda como siempre.
'use strict';
// ¿actúan así en el nivel `d`? Niveles normales y difíciles de pop-it; no en pesadilla, duelos ni la práctica de combos
const ppPulsarActivo = d => ppNuevaDificultad() && !!d && !d.nim && !d.lo && !d.practica;
// el estado de un amigo ahora (si no se ha movido, el de partida de su clase); null si no se activa al tocarlo
const ppPulsarDe = id => (PP_P && PP_P.pulsar && PP_P.pulsar[id]) || PP_PULSAR.nuevo(ppFxDe(id));
function ppPulsarPon(id, e) { PP_P.pulsar = PP_P.pulsar || {}; PP_P.pulsar[id] = e; }
// el aviso de que uno está listo: suena y su hueco empieza a brillar (lo pinta marcador.js)
function ppPulsarAvisa(antes, e) { if (antes && e && antes.estado !== 'listo' && e.estado === 'listo') play('ppPista'); }
// un toque reventó `pops` burbujas: el que salta carga su barra (con el flag cerrado, lo de siempre en js/comun/partida/partida.js)
function ppPulsarCarga(id, pops, fx) {
  const antes = ppPulsarDe(id), e = PP_PULSAR.suma(antes, fx.salta, pops);
  ppPulsarPon(id, e); ppPulsarAvisa(antes, e);
}
// tu combo ha subido: Lola y El Becario pueden quedar listos
function ppPulsarCombo(T) {
  for (const id of ppEquipoNivel(T.d)) {
    const fx = ppFxDe(id); if (!fx.combo) continue;
    const antes = ppPulsarDe(id), e = PP_PULSAR.sube(antes, fx, T.combo);
    ppPulsarPon(id, e); ppPulsarAvisa(antes, e);
  }
}
// lo que hace cada uno al tocarlo (`k`: su hueco, de donde salta el que salta)
const PP_PULSAR_HACE = Object.freeze({
  salta: (T, id, k, fx) => ppSaltaSlime(id, k, fx.golpes),
  pista: (T, id) => { ppPista(T); if (T.pista !== null) { PP_FX.pista = 0.6; ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); play('ppPista'); } },
  gratis: (T, id, k, fx) => { T.gratis += fx.gratis; ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('Siguiente toque gratis'), 270, 275, '#3a8ee6'); play('ppPista'); },
  extra: (T, id, k, fx) => { T.limite += fx.extra; ppFxHabilidad(id); ppFlota(tr('+{n} toques extra', { n: fx.extra }), 270, 240, '#ff8a2a'); play('ppPista'); },
  premio: (T, id) => { ppFxHabilidad(id); ppFlota(tr('¡Premio armado!'), 270, 275, '#ff8a2a'); play('ppPista'); },
});
// tocar el hueco `k` (el compañero `id`): si estaba listo, hace lo suyo y devuelve true; si no, false y el toque abre su explicación
function ppPulsarToca(id, k) {
  const T = PP_P && PP_P.T, e = ppPulsarDe(id), r = PP_PULSAR.toca(e);
  if (!T || T.hecho || T.parado || !ppPulsarActivo(T.d) || !r) return false;
  if (r.tipo === 'pista' && T.pista !== null) { PP_FX.pista = 0.6; return true; }   // ya hay una marcada: se enseña y no se gasta
  ppPulsarPon(id, r.estado);
  PP_PULSAR_HACE[r.tipo](T, id, k, ppFxDe(id));
  return true;
}
// el premio del Cofre: si estaba armado y este toque lo da, se gasta y vale (true); si no, nada
function ppPulsarPremio(id, da) {
  const e = PP_PULSAR.premio(ppPulsarDe(id), da);
  if (e) ppPulsarPon(id, e);
  return !!e;
}
// te quedas sin toques con Nubecita o El Becario listos: se usan solos para que no se pierdan (true si uno te ha salvado)
function ppPulsarSalva(T) {
  if (!ppPulsarActivo(T.d)) return false;
  const eq = ppEquipoNivel(T.d), k = eq.findIndex(id => id && PP_PULSAR.salva(ppPulsarDe(id)));
  return k >= 0 && ppPulsarToca(eq[k], k);
}
// lo que se llena la barra del hueco de `id` (marcador.js): la de los pops de siempre o, con el flag, la del estado de ahora
function ppPulsarParte(P, id, fx) {
  if (P.T && P.T.lo) return null;
  const e = ppPulsarActivo(P.T && P.T.d) ? ppPulsarDe(id) : null;
  return PP_PULSAR.parte(fx, e ? e.carga : P.carga[id], P.T ? P.T.combo : null);
}
// el latido del que está listo (0 a 1): su hueco brilla en dorado y bota
const ppPulsarLatido = (id, t) => {
  const e = PP_P && PP_P.T && ppPulsarActivo(PP_P.T.d) ? ppPulsarDe(id) : null;
  return e && e.estado === 'listo' ? Math.abs(Math.sin(t * 5)) : 0;
};
// el rótulo corto en el hueco (en el lugar de la barra); true si se ha pintado
function ppPulsarRotulo(c, id, x, y) {
  const r = PP_P && PP_P.T && ppPulsarActivo(PP_P.T.d) ? PP_PULSAR.rotulo(ppPulsarDe(id)) : null;
  if (!r) return false;
  c.fillStyle = r.armado ? '#ff8a2a' : '#ffd64a'; c.beginPath(); c.roundRect(x - 40, y + 28, 80, 20, 10); c.fill();
  c.lineWidth = 2; c.strokeStyle = '#1a1030'; c.stroke();
  ppTextoCabe(c, tr(r.texto), x, y + 39, 15, 72, '#3a2400', r.armado ? '#ff8a2a' : '#ffd64a');
  return true;
}
// la frase del bocadillo de equipo-explica.js con el flag: { texto, datos, barra, hace } o null si no vale en este nivel
function ppPulsarAyuda(id, T) {
  if (!ppPulsarActivo(T.d)) return null;
  const e = ppPulsarDe(id), fx = ppFxDe(id);
  return { ...PP_PULSAR.ayuda(e, fx, Math.max(PP_CFG.cofrePops.toque, PP_CFG.cofrePops.vida - (fx.premioAntes || 0))), hace: e ? PP_PULSAR.hace(e.tipo, fx) : null };
}
