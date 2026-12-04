// Fans Of · paquete games/pop/paquetes/juego-2.js (construir, ADR 276): 31 archivos; la tabla de líneas va en games/pop/paquetes/juego-2.js.lineas.json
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
const PP_LISTA_IMG = [...PP_FLOTANTES, ...PP_FLOTA_NUEVOS, ...Object.keys(PP_SLIMES).map(k => 'sl-' + k), ...PP_ANIMALES_CON_DIBUJO.map(k => 'sl-' + k), 'fondo-jardin', 'fondo-pasteleria', 'fondo-heladeria', 'fondo-playa', 'fondo-feria', 'fondo-nubes', 'fondo-bosque', 'fondo-mar', 'fondo-sakura', 'fondo-espacio', ...(typeof NUCLEO !== 'undefined' && (NUCLEO.alfa || NUCLEO.desarrollo) ? ['postal-dulce-hogar'] : []), 'i-cohete', 'i-burbujas', 'i-petalo', 'fondo-jefe', 'jefe-maletin', 'jefe-factura', 'tablero', 'i-copo', 'i-concha', 'i-cereza', 'i-martillo', 'i-bomba', 'i-superbomba', 'i-feria', 'fe-fondo', 'fe-globo-rosa', 'fe-globo-menta', 'fe-globo-amarillo', 'fe-globo-celeste', 'fe-globo-naranja', 'fe-ticket', 'to-torre', 'i-toques3', 'i-deshacer', 'i-pista', 'i-red', 'i-hucha', 'i-infinito', 'i-pase', 'i-racha', 'i-regalo', 'i-vida', 'i-mano', 'i-estrella', 'i-moneda', 'i-cofre', 'i-perla', 'i-perlas', 'logo-pop',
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
function ppMusicaBucle(mundo = null) {   // `mundo`: el que está en pantalla, para su canción
  if (!AC || !M.bus) return;
  M.tmT = PP_MUS.prisa;
  if (M.trk && M.trk.once) return;
  if (ppCortActiva()) return;   // con la cortinilla puesta solo suena su sintonía, una vez; después, silencio hasta el botón (ADR 100)
  const q = ppMusicaDeAqui(PP_MUS.quiere, PP_PANT.actual, mundo);   // en un mundo, su canción (js/comun/musica/musica-mundo.js)
  if (M.name !== q) musicSet(q);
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
  const carga = k => (typeof PP_IMG !== 'undefined' && PP_IMG[k] ? Promise.resolve(true) : ppCargaUna(k, ruta('img-liso/' + k + '.png'), () => new Image()));   // lo que ya llegó no se pide otra vez
  // LA REGIÓN 2 (tarea 152; arte elegido por Pepins el 03-12-2026): fondo, camino y cositas que flotan de los mundos 11 a 20. Solo la alfa
  // tiene esos mundos (js/comun/mundos/regiones/r02-valle-arcoiris.js); donde están, la carga en tandas los pide con su mundo, con su jefe
  // (piezasDe en js/comun/partida/carga-dibujos.js; Pepins, 04-12-2026: nunca el dibujo de repuesto). Aquí queda la red: el primer pintado
  // pide lo que aún no haya llegado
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
    const jefe = typeof PP_JEFES !== 'undefined' && PP_JEFES.delFondo(fondo);   // su jefe disfrazado (js/comun/mundos/regiones/jefes.js; sin él en los tests de esto)
    if (jefe) carga('sl-' + jefe.id);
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
// Fans Of · INSTRUMENTOS hechos por código (ADR 299): cada uno es una lista de parciales [múltiplo de la nota, volumen, duración (s), onda]
// con su `ataque`, `desliza` (la nota empieza un poco fuera de tono y cae a la suya: el golpe del tambor, el pellizco del koto), `vib`
// (vaivén en Hz) y `filtro` (Hz, quita agudos). Solo ondas suaves. Los usa la melodía de una canción (`lead.inst` en musicStep,
// core/js/sistema/sonido.js) y cualquier juego que quiera tocar notas sueltas. Nacieron en el modo memoria de Fans of Pop (tarea #141)
// y en las canciones de sus mundos (tarea 429). No va en COMUN: lo carga el juego que lo usa, junto con el resto de musica-mundos/.
'use strict';
const INSTRUMENTOS = Object.freeze({
  // Jardín de Pop: la caja de música (la misma mezcla que ppCampana(f, 0, 0.13, 0.55) de Pop)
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
  // Prado, pizzicato de cuerda que revolotea
  pizzicato: Object.freeze({ nombre: 'Pizzicato', ataque: 0.003, filtro: 2400, parciales: [[1, 1, 0.2, 'triangle'], [2, 0.3, 0.12, 'sine']] }),
  // Colina de los Molinos: ocarina, redonda y con vaivén
  ocarina: Object.freeze({ nombre: 'Ocarina', ataque: 0.04, vib: 5, parciales: [[1, 1, 0.5, 'sine'], [2, 0.06, 0.3, 'sine']] }),
  // Lago de los Nenúfares: kalimba, como gotas de agua
  kalimba: Object.freeze({ nombre: 'Kalimba', ataque: 0.002, parciales: [[1, 1, 0.7, 'sine'], [2.99, 0.14, 0.15, 'sine']] }),
  // Huerto de las Fresas: banjo de granja, seco y saltarín
  banjo: Object.freeze({ nombre: 'Banjo', ataque: 0.002, desliza: 1.01, filtro: 2800, parciales: [[1, 1, 0.26, 'triangle'], [2, 0.45, 0.15, 'triangle'], [3, 0.15, 0.08, 'sine']] }),
  // Campo de Girasoles: guitarra de verano
  guitarra: Object.freeze({ nombre: 'Guitarra', ataque: 0.003, filtro: 2600, parciales: [[1, 1, 0.75, 'triangle'], [2, 0.3, 0.4, 'sine'], [3, 0.1, 0.2, 'sine']] }),
  // Colmena Dorada: clarinete que zumba (solo armónicos impares, como el de verdad)
  clarinete: Object.freeze({ nombre: 'Clarinete', ataque: 0.03, vib: 6, filtro: 2600, parciales: [[1, 1, 0.32, 'sine'], [3, 0.3, 0.28, 'sine'], [5, 0.1, 0.2, 'sine']] }),
  // Puente de Piedra: laúd de cuento antiguo
  laud: Object.freeze({ nombre: 'Laúd', ataque: 0.003, desliza: 1.006, filtro: 2200, parciales: [[1, 1, 0.55, 'triangle'], [2, 0.4, 0.3, 'triangle'], [3, 0.12, 0.15, 'sine']] }),
  // Mirador de los Globos: celesta, campanitas que flotan
  celesta: Object.freeze({ nombre: 'Celesta', ataque: 0.003, parciales: [[1, 1, 0.65, 'sine'], [4, 0.15, 0.18, 'sine']] }),
  // Campo de Lavanda: acordeón de pueblo francés (dos lengüetas un pelín desafinadas)
  acordeon: Object.freeze({ nombre: 'Acordeón', ataque: 0.03, vib: 5.5, filtro: 2400, parciales: [[1, 0.7, 0.42, 'triangle'], [1.004, 0.55, 0.42, 'triangle'], [2, 0.25, 0.36, 'sine']] }),
});

;
// Fans Of · AMBIENTES (ADR 299): el sonido de un sitio, muy bajito, debajo de su canción (olas, burbujas, pájaros, viento, río, ranas,
// zumbido, cigarras). Cada uno es una función (salida, momento, duración del compás, compás) que el motor llama al empezar cada compás
// (`amb` de la canción, musicStep en core/js/sistema/sonido.js). Las claves son las de las canciones de canciones-1.js y canciones-2.js.
'use strict';
const AMBIENTES = (() => {
  function ruido(out, t, dur, vol, f, tipo, q, sube) {
    const s = AC.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const fl = AC.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q || 0.7;
    const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * (sube || 0.45)); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.05);
  }
  function pio(out, t, f0, f1, dur, vol, onda) {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = onda || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
  }
  const pajaro = (out, t, b) => { if (Math.random() < 0.5) return; const x = t + Math.random() * b * 0.8, f = 2200 + Math.random() * 700; for (let i = 0; i < 2 + (Math.random() * 3 | 0); i++) pio(out, x + i * 0.09, f, f * 1.25, 0.06, 0.018); };
  return Object.freeze({
    jardin: pajaro, prado: pajaro, girasoles: pajaro, huerto: pajaro,
    puente: (out, t, b, bar) => { if (bar % 2 === 0) ruido(out, t, b * 2, 0.035, 420, 'lowpass', 0.6, 0.3); },   // el río bajo el puente
    mirador: (out, t, b, bar) => { if (bar % 2 === 1) ruido(out, t, b * 2, 0.03, 380, 'bandpass', 0.8, 0.5); },   // el viento de arriba
    lavanda: (out, t, b) => { if (Math.random() < 0.5) { const x = t + Math.random() * b * 0.6; for (let i = 0; i < 6; i++) pio(out, x + i * 0.05, 2600, 2500, 0.03, 0.008, 'triangle'); } },   // las cigarras del verano
    playa: (out, t, b, bar) => { if (bar % 2 === 0) ruido(out, t, b * 2, 0.05, 700, 'lowpass', 0.5, 0.4); if (Math.random() < 0.15) { const x = t + b * 0.5; pio(out, x, 1500, 1100, 0.25, 0.015, 'triangle'); pio(out, x + 0.3, 1500, 1050, 0.3, 0.012, 'triangle'); } },
    mar: (out, t, b) => { for (let i = 0; i < 3; i++) if (Math.random() < 0.6) { const x = t + Math.random() * b, f = 300 + Math.random() * 500; pio(out, x, f, f * 2.6, 0.07 + Math.random() * 0.05, 0.03); } },
    nubes: (out, t, b, bar) => { if (bar % 2 === 0) ruido(out, t, b * 2, 0.03, 500, 'bandpass', 0.8, 0.5); },
    molinos: (out, t, b, bar) => { if (bar % 2 === 1) ruido(out, t, b * 2, 0.03, 450, 'bandpass', 0.9, 0.5); },
    sakura: (out, t, b, bar) => { if (bar % 4 === 2) ruido(out, t, b * 2, 0.025, 600, 'bandpass', 0.8, 0.5); },
    lago: (out, t, b) => { if (Math.random() < 0.4) { const x = t + b * (0.3 + Math.random() * 0.5); pio(out, x, 180, 120, 0.09, 0.05, 'triangle'); pio(out, x + 0.14, 190, 125, 0.08, 0.04, 'triangle'); } },
    cascada: (out, t, b, bar) => { if (bar % 2 === 0) ruido(out, t, b * 2, 0.04, 1100, 'bandpass', 0.4, 0.15); },
    colmena: (out, t, b) => { if (Math.random() < 0.35) { const o = AC.createOscillator(), g = AC.createGain(), fl = AC.createBiquadFilter(), x = t + Math.random() * b * 0.5, d = 0.8; o.type = 'sawtooth'; o.frequency.setValueAtTime(210, x); o.frequency.linearRampToValueAtTime(240 + Math.random() * 40, x + d / 2); o.frequency.linearRampToValueAtTime(200, x + d); fl.type = 'lowpass'; fl.frequency.value = 500; g.gain.setValueAtTime(0.0001, x); g.gain.linearRampToValueAtTime(0.03, x + 0.2); g.gain.linearRampToValueAtTime(0.0001, x + d); o.connect(fl); fl.connect(g); g.connect(out); o.start(x); o.stop(x + d + 0.05); } },
  });
})();

;
// Fans Of · CANCIÓN DE UN SITIO (ADR 299): prepara una canción como las de core/js/serie/canciones.js y le pone su instrumento
// (INSTRUMENTOS) y su ambiente (AMBIENTES). Queda en TRACKS como 'mundo-<clave>'. `gana` sube la canción entera, ambiente incluido,
// para que suene tan fuerte como las demás (medido grabando cada una: unos -29,5 dB de media, como la del menú).
'use strict';
function cancionSitio(clave, d) {
  d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null;
  const g = d.gana || 1, amb = AMBIENTES[clave];
  for (const parte of [d.pad, d.bass, d.arp, d.lead]) if (parte) parte.vol *= g;
  d.dv = (d.dv || 1) * g; d.lead.inst = INSTRUMENTOS[d.inst];
  d.amb = amb ? (out, t, compas, bar) => { const n = AC.createGain(); n.gain.value = g; n.connect(out); amb(n, t, compas, bar); } : null;
  TRACKS['mundo-' + clave] = d;
}

;
// Fans Of · CANCIONES DE SITIOS (1 de 2; nacieron para los mundos de la región 1 de Fans of Pop (mundos 1 a 10, tarea 429, ADR 299): una por sitio, hecha por código.
// Cada una lleva su instrumento (instrumentos.js) y su ambiente (ambientes.js) para que recuerde al sitio; queda en TRACKS como
// 'mundo-<clave>' y cualquier juego la toca con musicSet. Las notas, como en core/js/serie/canciones.js: grados de la escala por pasos de semicorchea.
'use strict';
(() => {
  // 1 JARDÍN: caja de música tranquila (la que eligió Pepins)
  cancionSitio('jardin', { gana: 2.24, inst: 'cajita', bpm: 88, tonic: 53, scale: 'maj', prog: [0, 5, 3, 4], dv: 0.35,
    pad: { wave: 'triangle', vol: 0.22, lp: 1100, att: 0.4 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . . . f . . . . . . .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.2, oct: 14, seq: [
      '0 . 2 . 4 . 7 - . . 6 . 4 . . .',
      '5 . 4 . 2 . 4 - . . 2 . 0 . . .',
      '3 . 4 . 5 . 7 - . . 5 . 3 . . .',
      '4 . . 2 . . 1 - . . . . . . . .'] } });
  // 2 PASTELERÍA: xilófono saltarín, como un horno que hace ¡ding!
  cancionSitio('pasteleria', { gana: 1.93, inst: 'xilofono', bpm: 112, tonic: 57, scale: 'maj', prog: [0, 3, 4, 0], swing: 0.12, dv: 0.45,
    pad: { wave: 'triangle', vol: 0.14, lp: 1300, att: 0.06 },
    bass: { wave: 'triangle', vol: 0.45, lp: 800, seq: 'r . . . f . . . r . . . f . o .' },
    drums: { k: 'x.......x.......', c: '....x.......x...' },
    lead: { vol: 0.26, oct: 7, seq: [
      '4 . 2 . 4 . 7 . 6 . 4 . 2 . . .',
      '3 . 5 . 7 . 5 . 3 . 2 . 3 . . .',
      '4 . 4 5 6 . 4 . 2 . 4 . 6 . . .',
      '7 . 6 . 4 . 2 . 0 . . . . . . .'] } });
  // 3 HELADERÍA: campanillas frescas (la que eligió Pepins)
  cancionSitio('heladeria', { gana: 1.76, inst: 'campanillas', bpm: 104, tonic: 55, scale: 'maj', prog: [0, 4, 5, 3], dv: 0.35,
    pad: { wave: 'sine', vol: 0.24, lp: 1400, att: 0.3 },
    bass: { wave: 'sine', vol: 0.42, seq: 'r . . . r . . . f . . . r . . .' },
    arp: { wave: 'triangle', vol: 0.045, lp: 1800, oct: 7, gate: 0.4, seq: '0 . 1 . 2 . 1 . 0 . 1 . 2 . 3 .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.18, oct: 14, seq: [
      '7 . 6 . 7 . 9 . 8 - 7 . . . . .',
      '8 . 7 . 6 . 4 . 6 - - . . . . .',
      '5 . 7 . 9 . 7 . 5 - 4 . . . . .',
      '3 . 5 . 7 . 5 . 4 - - . 6 . . .'] } });
  // 4 PLAYA: tambor de acero y ukelele (la Playa 2 que eligió Pepins)
  cancionSitio('playa', { gana: 1.7, inst: 'tambor', bpm: 118, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], swing: 0.08, dv: 0.5,
    pad: { wave: 'triangle', vol: 0.12, lp: 1600, att: 0.08 },
    bass: { wave: 'triangle', vol: 0.5, lp: 900, seq: 'r . . r . . o . r . . r . . f .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 2600, oct: 7, gate: 0.25, seq: '. . 2 . . 1 2 . . . 2 . . 1 2 .' },
    drums: { k: 'x.....x.x.......', t: '............x...' },
    lead: { vol: 0.24, oct: 7, seq: [
      '4 . 4 5 . 4 . 2 . 4 . 7 - . . .',
      '5 . 5 7 . 5 . 3 . 5 . 8 - . . .',
      '6 . 6 8 . 6 . 4 . 6 . 9 . 8 . 6',
      '7 . . 4 . . 2 . 4 . . . . . . .'] } });
  // 5 FERIA: organillo de tiovivo, chunda-chunda que da vueltas
  cancionSitio('feria', { gana: 2.11, inst: 'organillo', bpm: 128, tonic: 50, scale: 'maj', prog: [0, 4, 4, 0], dv: 0.4,
    pad: { wave: 'triangle', vol: 0.1, lp: 1200, att: 0.02 },
    bass: { wave: 'triangle', vol: 0.5, lp: 700, seq: 'r . . . f . . . r . . . f . . .' },
    arp: { wave: 'triangle', vol: 0.07, lp: 1600, oct: 0, gate: 0.3, seq: '. . 1 2 . . 1 2 . . 1 2 . . 1 2' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.17, oct: 7, seq: [
      '4 . . 3 4 . . 3 4 . 6 . 5 . 4 .',
      '3 . . 2 3 . . 2 3 . 5 . 4 . 3 .',
      '1 . . 0 1 . . 0 1 . 3 . 5 . 7 .',
      '6 . 5 . 4 . 3 . 2 . 1 . 0 . . .'] } });
  // 6 REINO DE LAS NUBES: arpa lenta que flota
  cancionSitio('nubes', { gana: 1.68, inst: 'arpa', bpm: 76, tonic: 52, scale: 'maj', prog: [0, 3, 5, 4], dv: 0.25,
    pad: { wave: 'sine', vol: 0.26, lp: 900, att: 0.7 },
    bass: { wave: 'sine', vol: 0.38, seq: 'r . . . . . . . . . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.05, lp: 1500, oct: 7, gate: 0.6, seq: '0 . 1 . 2 . 3 . 2 . 1 . 0 . 1 .' },
    lead: { vol: 0.2, oct: 7, seq: [
      '4 - - . 5 . 7 - - - . . 6 . . .',
      '5 - - . 4 . 2 - - - . . . . . .',
      '2 - - . 4 . 5 - - - . . 7 . . .',
      '6 - - . 5 . 4 - - - - - . . . .'] } });
  // 7 BOSQUE DE HADAS: flauta mágica y un poco misteriosa, con chispitas
  cancionSitio('bosque', { gana: 2.16, inst: 'flauta', bpm: 96, tonic: 50, scale: 'dor', prog: [0, 3, 0, 4], swing: 0.14, dv: 0.3,
    pad: { wave: 'triangle', vol: 0.18, lp: 1000, att: 0.5 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . r . f . . . . . . .' },
    arp: { wave: 'sine', vol: 0.04, oct: 14, gate: 0.25, seq: '. . . 2 . . . . . . 3 . . 1 . .' },
    drums: { t: 'x.........x.....' },
    lead: { vol: 0.2, oct: 7, seq: [
      '0 . 2 3 4 - . . 3 . 2 . 4 - . .',
      '5 . 4 3 2 - . . 3 . 4 . 3 - . .',
      '0 . 2 3 4 - . . 6 . 7 . 6 - 4 .',
      '5 . 4 . 3 . 2 . 1 - - . . . . .'] } });
  // 8 FONDO DEL MAR: marimba suave bajo el agua, olas lentas
  cancionSitio('mar', { gana: 1.45, inst: 'marimba', bpm: 84, tonic: 51, scale: 'lid', prog: [0, 1, 0, 4], dv: 0.25,
    pad: { wave: 'sine', vol: 0.28, lp: 650, att: 0.9 },
    bass: { wave: 'sine', vol: 0.42, seq: 'r . . . . . . . r . . . . . f .' },
    arp: { wave: 'sine', vol: 0.05, lp: 1200, oct: 7, gate: 0.5, seq: '0 . . 2 . . 1 . . 3 . . 2 . . .' },
    drums: { k: 'x.........x.....' },
    lead: { vol: 0.26, oct: 14, seq: [
      '4 . . 3 . . 4 - . . 6 . . 4 . .',
      '3 . . 1 . . 3 - . . . . . . . .',
      '4 . . 6 . . 7 - . . 8 . 7 . 6 .',
      '4 . . 3 . . 1 - - . . . . . . .'] } });
  // 9 JARDÍN DE CEREZOS: koto con escala japonesa y tambor taiko suave
  cancionSitio('sakura', { gana: 2.51, inst: 'koto', bpm: 80, tonic: 52, scale: 'hira', prog: [0, 0, 3, 0], dv: 0.4,
    pad: { wave: 'sine', vol: 0.14, lp: 800, att: 0.6 },
    bass: { wave: 'sine', vol: 0.36, seq: 'r . . . . . . . . . . . . . . .' },
    drums: { t: 'x.......x...x...' },
    lead: { vol: 0.24, oct: 5, seq: [
      '4 . 3 . 4 - . . 5 . . . 4 . 3 .',
      '2 . . 3 2 . 1 . 0 - - . . . . .',
      '3 . 4 . 5 - . . 7 . 6 . 5 . 4 .',
      '3 . . 2 . . 1 . 0 - - - . . . .'] } });
  // 10 ESPACIO: sintetizador suave con arpegio de estrellas
  cancionSitio('espacio', { gana: 1.97, inst: 'sinte', bpm: 100, tonic: 48, scale: 'lid', prog: [0, 1, 5, 4], dv: 0.4,
    pad: { wave: 'triangle', vol: 0.24, lp: 900, att: 0.8 },
    bass: { wave: 'sine', vol: 0.42, seq: 'r . . . . . . . r . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 1800, oct: 7, gate: 0.4, seq: '0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.2, oct: 14, seq: [
      '4 - - - . . 3 . 4 . 6 - - - . .',
      '5 - - - . . 4 . 3 - - - . . . .',
      '7 - - - . . 6 . 4 . 3 - - - . .',
      '4 - - - - - . . . . . . . . . .'] } });
})();

;
// Fans Of · CANCIONES DE SITIOS (2 de 2; nacieron para los mundos de la región 2 de Fans of Pop (mundos 11 a 20, tarea 429, ADR 299): una por sitio, hecha por código.
// Cada una lleva su instrumento (instrumentos.js) y su ambiente (ambientes.js) para que recuerde al sitio; queda en TRACKS como
// 'mundo-<clave>' y cualquier juego la toca con musicSet. Las notas, como en core/js/serie/canciones.js: grados de la escala por pasos de semicorchea.
'use strict';
(() => {
  // 11 PRADO DE LAS MARIPOSAS: pizzicato que revolotea
  cancionSitio('prado', { gana: 2.09, inst: 'pizzicato', bpm: 120, tonic: 55, scale: 'maj', prog: [0, 4, 3, 4], dv: 0.35,
    pad: { wave: 'triangle', vol: 0.18, lp: 1300, att: 0.3 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . f . r . . . . . f .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.28, oct: 7, seq: [
      '4 5 4 . 2 . 4 5 4 . 7 . . . . .',
      '6 7 6 . 4 . 6 7 6 . 8 . . . . .',
      '5 6 5 . 3 . 5 6 5 . 7 . 9 . 7 .',
      '6 . 4 . 2 . 4 . 2 . 1 . . . . .'] } });
  // 12 COLINA DE LOS MOLINOS: ocarina sobre un molino que gira (el arpegio da vueltas sin parar)
  cancionSitio('molinos', { gana: 2.04, inst: 'ocarina', bpm: 104, tonic: 53, scale: 'mix', prog: [0, 6, 3, 0], dv: 0.4,
    pad: { wave: 'triangle', vol: 0.14, lp: 1100, att: 0.3 },
    bass: { wave: 'triangle', vol: 0.45, lp: 700, seq: 'r . . . f . . . r . . . f . . .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 1600, oct: 0, gate: 0.35, seq: '0 . 1 . 2 . 1 . 0 . 1 . 2 . 1 .' },
    drums: { k: 'x.......x.......', t: '....x.......x...' },
    lead: { vol: 0.2, oct: 7, seq: [
      '4 - . 5 6 . 4 . 2 - . . 0 . . .',
      '6 - . 4 5 . 6 . 7 - - . . . . .',
      '7 . 6 . 4 - . . 3 . 4 . 6 - . .',
      '4 . 2 . 1 . 2 . 0 - - . . . . .'] } });
  // 13 LAGO DE LOS NENÚFARES: kalimba como gotas de agua, con ranitas en el bajo
  cancionSitio('lago', { gana: 1.57, inst: 'kalimba', bpm: 84, tonic: 50, scale: 'penta', prog: [0, 3, 1, 4], dv: 0.25,
    pad: { wave: 'sine', vol: 0.24, lp: 800, att: 0.8 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . o . r . . . . . . .' },
    drums: { k: 'x...........x...' },
    lead: { vol: 0.22, oct: 10, seq: [
      '2 . 3 . 4 . . 3 . . 2 . 1 . . .',
      '2 . 4 . 5 . . 4 . . 3 . 2 . . .',
      '4 . 5 . 6 . . 5 . . 4 . 3 . 2 .',
      '1 . . 2 . . 0 - - . . . . . . .'] } });
  // 14 HUERTO DE LAS FRESAS: banjo de granja, alegre
  cancionSitio('huerto', { gana: 2.04, inst: 'banjo', bpm: 126, tonic: 55, scale: 'maj', prog: [0, 3, 0, 4], dv: 0.45,
    pad: { wave: 'triangle', vol: 0.1, lp: 1200, att: 0.05 },
    bass: { wave: 'triangle', vol: 0.5, lp: 700, seq: 'r . . . f . . . r . . . f . . .' },
    drums: { k: 'x.......x.......', c: '....x.......x...' },
    lead: { vol: 0.24, oct: 7, seq: [
      '0 2 4 . 4 . 2 4 7 . 4 . 2 . . .',
      '3 5 7 . 7 . 5 7 8 . 7 . 5 . . .',
      '4 . 4 5 4 2 0 . 2 . 4 . 5 . 7 .',
      '6 . 4 . 2 . 1 . 0 . . . . . . .'] } });
  // 15 CAMPO DE GIRASOLES: guitarra de verano, con sol
  cancionSitio('girasoles', { gana: 1.76, inst: 'guitarra', bpm: 108, tonic: 57, scale: 'maj', prog: [0, 4, 5, 3], swing: 0.06, dv: 0.4,
    pad: { wave: 'triangle', vol: 0.14, lp: 1300, att: 0.2 },
    bass: { wave: 'sine', vol: 0.45, seq: 'r . . r . . f . r . . r . . f .' },
    arp: { wave: 'triangle', vol: 0.05, lp: 2200, oct: 7, gate: 0.25, seq: '. . 1 2 . . 1 2 . . 1 2 . . 1 2' },
    drums: { k: 'x.....x...x.....' },
    lead: { vol: 0.22, oct: 7, seq: [
      '4 . . 4 . 5 . 7 - . 5 . 4 . . .',
      '4 . . 4 . 2 . 1 - . . . . . . .',
      '2 . . 2 . 4 . 5 - . 7 . 9 . . .',
      '8 . 7 . 5 . 4 . 3 - - . . . . .'] } });
  // 16 COLMENA DORADA: clarinete que zumba como una abeja juguetona
  cancionSitio('colmena', { gana: 1.72, inst: 'clarinete', bpm: 116, tonic: 53, scale: 'maj', prog: [0, 1, 4, 0], swing: 0.14, dv: 0.4,
    pad: { wave: 'triangle', vol: 0.12, lp: 1100, att: 0.1 },
    bass: { wave: 'triangle', vol: 0.45, lp: 700, seq: 'r . o . f . o . r . o . f . o .' },
    drums: { k: 'x.......x.......', c: '....x.......x...' },
    lead: { vol: 0.2, oct: 7, seq: [
      '4 3 4 3 4 . 2 . 4 3 4 3 4 . 7 .',
      '5 4 5 4 5 . 3 . 1 . 3 . 5 . . .',
      '4 3 4 3 4 . 6 . 7 6 7 6 7 . 9 .',
      '8 . 6 . 4 . 2 . 0 . . . . . . .'] } });
  // 17 PUENTE DE PIEDRA: laúd de cuento antiguo, con tambor de castillo
  cancionSitio('puente', { gana: 2.16, inst: 'laud', bpm: 100, tonic: 50, scale: 'dor', prog: [0, 6, 0, 4], dv: 0.4,
    pad: { wave: 'triangle', vol: 0.16, lp: 900, att: 0.3 },
    bass: { wave: 'triangle', vol: 0.4, lp: 600, seq: 'r . . . . . . . f . . . . . . .' },
    drums: { k: 'x.....x.........', t: '........x...x...' },
    lead: { vol: 0.24, oct: 7, seq: [
      '0 . 2 . 3 . 4 . 3 . 2 . 0 - . .',
      '6 . 5 . 4 . 5 . 6 - - . . . . .',
      '7 . 6 . 4 . 3 . 4 . 6 . 7 - . .',
      '4 . 3 . 2 . 1 . 0 - - - . . . .'] } });
  // 18 MIRADOR DE LOS GLOBOS: celesta que sube y flota como un globo
  cancionSitio('mirador', { gana: 1.8, inst: 'celesta', bpm: 98, tonic: 55, scale: 'lid', prog: [0, 1, 3, 4], dv: 0.3,
    pad: { wave: 'sine', vol: 0.24, lp: 1100, att: 0.5 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . . . f . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.045, lp: 1600, oct: 7, gate: 0.4, seq: '0 . . 1 . . 2 . . 3 . . 2 . . .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.22, oct: 7, seq: [
      '0 . 2 . 4 . 6 . 7 - - . . . . .',
      '6 . 4 . 3 . 4 . 6 - - . . . . .',
      '7 . 8 . 9 . 11 . 10 - - . 9 . . .',
      '7 . 6 . 4 . 2 . 4 - - - . . . .'] } });
  // 19 CAMPO DE LAVANDA: acordeón de pueblo francés, dulce
  cancionSitio('lavanda', { gana: 2.26, inst: 'acordeon', bpm: 112, tonic: 52, scale: 'min', prog: [0, 3, 6, 4], dv: 0.35,
    pad: { wave: 'triangle', vol: 0.1, lp: 1000, att: 0.05 },
    bass: { wave: 'triangle', vol: 0.45, lp: 600, seq: 'r . . . f . . . r . . . f . . .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 1400, oct: 0, gate: 0.3, seq: '. . 1 2 . . 1 2 . . 1 2 . . 1 2' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.18, oct: 7, seq: [
      '4 . 3 4 5 . 4 . 2 - - . . . . .',
      '5 . 4 5 6 . 5 . 3 - - . . . . .',
      '6 . 5 6 7 . 6 . 4 . 2 . 6 - . .',
      '4 . 3 . 1 . 3 . 4 - - - . . . .'] } });
  // 20 CASCADA ARCOÍRIS: arpa en cascada, el gran final de la región
  cancionSitio('cascada', { gana: 1.7, inst: 'arpa', bpm: 104, tonic: 53, scale: 'maj', prog: [0, 4, 5, 3], dv: 0.5,
    pad: { wave: 'triangle', vol: 0.24, lp: 1300, att: 0.4 },
    bass: { wave: 'sine', vol: 0.48, seq: 'r . . . . . . r f . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 1900, oct: 7, gate: 0.4, seq: '3 2 1 0 3 2 1 0 3 2 1 0 3 2 1 0' },
    drums: { k: 'x.......x.......', t: '..............x.' },
    lead: { vol: 0.22, oct: 7, seq: [
      '7 - . 6 4 . 7 . 9 - - . 8 . 7 .',
      '8 - . 7 6 . 4 . 6 - - . . . . .',
      '7 - . 9 11 . 9 . 7 - . . 5 . 4 .',
      '6 - . 7 8 . 9 . 7 - - - . . . .'] } });
})();

;
// Fans of Pop · MEMORIA, LOS INSTRUMENTOS (tarea #141 fase 1): cada mundo suena con el suyo, hecho por código como la caja de música
// de siempre (js/comun/dibujo/sonidos.js): solo ondas suaves (seno y triángulo) con su envolvente, cortas y bonitas. Cada instrumento es una lista de
// parciales (el formato, en core/js/serie/musica-mundos/instrumentos.js). Qué instrumento tiene cada mundo lo dice PP_CFG.memoria.instrumentos.
'use strict';
const PP_INSTRUMENTOS = INSTRUMENTOS;   // los instrumentos están en core (core/js/serie/musica-mundos/instrumentos.js, ADR 299): cualquier juego puede usarlos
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
// Fans of Pop · LA CANCIÓN DE CADA MUNDO (tarea 429, ADR 299): en el camino de un mundo y en sus niveles suena la suya en vez de la del menú.
// Las canciones están en core (core/js/serie/musica-mundos/, 'mundo-<clave>' en TRACKS); la clave es el fondo del mundo sin «fondo-»
// (así no depende del orden de los mundos). De momento solo en la alfa y en desarrollo (como las regiones).
'use strict';
const ppMusicaMundosActiva = () => typeof NUCLEO !== 'undefined' && !!(NUCLEO.alfa || NUCLEO.desarrollo);
// el nombre de la canción del mundo m (índice de PP_MUNDOS), o null si no tiene
function ppCancionDe(m) {
  const w = m == null ? null : PP_MUNDOS[m], nombre = w && w.fondo ? 'mundo-' + w.fondo.replace(/^fondo-/, '') : null;
  return nombre && TRACKS[nombre] ? nombre : null;
}
// lo que debe sonar: donde iba la del menú, la del mundo que está en pantalla (su camino o un nivel suyo; `pantalla` y `mundo` los da
// el bucle de js/principal.js con ppMundoEnPantalla). En el modo memoria no: allí hay que escuchar las notas del juego
function ppMusicaDeAqui(quiere, pantalla, mundo) {
  if (quiere !== 'menu' || (pantalla !== 'mapa' && pantalla !== 'sala') || !ppMusicaMundosActiva()) return quiere;
  return ppCancionDe(mundo) || quiere;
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
function ppDcForma(m, az, tope = PP_CFG.dueloCruz.tope) {
  const propias = (PP_FORMAS_MUNDO[m] || {})[5] || [];
  const todas = [...PP_FORMAS[5], ...PP_FORMAS[4], ...(PP_FORMAS_EXTRA[5] || []), ...(PP_FORMAS_EXTRA[4] || [])];
  return PP_DUELO_ESCALERA.forma(todas, propias, tope, az);
}
// los jefes disfrazados (PP_JEFES) ven como el CEO: la clave 'jefe' de PP_CFG.dueloCruz.vista
const ppDcVista = (rival, m, dif) => PP_DUELO_ESCALERA.vista({ rival: PP_JEFES.de(rival) ? 'jefe' : rival, mundo: m, dif }, PP_CFG.dueloCruz);

;
// Fans of Pop · DUELOS CON MANÍAS (dominio puro; tarea 152, nodo A10b): el motor de los duelos de jefe en un tablero n×n (`mask[i]`=1 si hay burbuja en
// la forma, `up[i]`=1 si sigue arriba; i = y*n + x). Regla base 'tramo' (seguidas de una línea) o 'cruz' (las que quieras de una línea); con
// `diagonal` las diagonales en las dos direcciones también son líneas. Pierde quien revienta la última (misère), salvo la manía 'alreves'.
// Manías: nada, tope3, minimo2, candado, dorada, dosfilas, alreves, duras, rebrote (reglas en docs/guia/juegos/pop/). Sin SAVE, reloj, azar
// propio, DOM ni localStorage: el azar se inyecta (`azar()` en [0,1)). Lo resuelve una vez (memo exacto) para forma de 16 burbujas como mucho.
// Decisiones: una burbuja suelta cuenta como jugada de su FILA (para el candado); si una manía dejara sin jugadas, valen las de la regla base.
'use strict';
const PP_DUELO_MANIAS = Object.freeze((() => {
  const TOPE_BITS = 16, BROTES = 2, LIMITE_TABLA = 8e6;
  const MANIAS = ['nada', 'tope3', 'minimo2', 'candado', 'dorada', 'dosfilas', 'alreves', 'duras', 'rebrote'];
  const POP = new Uint8Array(1 << TOPE_BITS);
  for (let i = 1; i < POP.length; i++) POP[i] = POP[i >> 1] + (i & 1);

  // ---- utilidades pequeñas ----
  const pick = (lista, azar) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  const minimoPor = (lista, f) => lista.reduce((m, x) => (m === null || f(x) < f(m) ? x : m), null);
  const maximoPor = (lista, f) => lista.reduce((m, x) => (m === null || f(x) > f(m) ? x : m), null);
  const falla = txt => { throw new Error('duelo-manias: ' + txt); };

  // ---- geometría: líneas y selecciones sobre la forma entera ----
  function lineasDe(n, mask, diagonal) {
    const tipos = [['f', (x, y) => y, 1], ['c', (x, y) => x, n]];
    if (diagonal) tipos.push(['d', (x, y) => x - y + n - 1, n + 1], ['a', (x, y) => x + y, n - 1]);
    const out = [];
    for (const [pref, clave, paso] of tipos) {
      const g = new Map();
      for (let i = 0; i < n * n; i++) {
        if (!mask[i]) continue;
        const k = clave(i % n, Math.floor(i / n));
        if (!g.has(k)) g.set(k, []);
        g.get(k).push(i);
      }
      for (const k of [...g.keys()].sort((a, b) => a - b)) out.push({ nombre: pref + k, celdas: g.get(k), paso });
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
  function segmentos(trozo) {
    const out = [];
    for (let a = 0; a < trozo.length; a++) for (let b = a; b < trozo.length; b++) out.push(trozo.slice(a, b + 1));
    return out;
  }
  function subconjuntos(celdas) {
    const out = [];
    for (let s = 1; s < (1 << celdas.length); s++) out.push(celdas.filter((_, j) => (s >> j) & 1));
    return out;
  }
  const seleccionesDe = (regla, l) => (regla === 'cruz' ? subconjuntos(l.celdas) : trozos(l.celdas, l.paso).flatMap(segmentos));
  const bitsDe = (celdas, pos) => celdas.reduce((a, i) => a | (1 << pos[i]), 0);

  // `unicas`: una selección por conjunto de burbujas (la suelta, en su fila); `todas`: una por (línea, conjunto), para 'dosfilas'
  function construyeSel(regla, lineas, pos) {
    const unicas = new Map(), todas = [];
    lineas.forEach((l, li) => {
      for (const c of seleccionesDe(regla, l)) {
        const e = { bits: bitsDe(c, pos), linea: li, n: c.length, celdas: c, lbs: null };
        if (!unicas.has(e.bits)) unicas.set(e.bits, e);
        // una burbuja suelta puede ir en cualquiera de sus líneas (siempre tiene dos): comodín (-1) y una sola vez
        if (c.length > 1) todas.push({ bits: e.bits, linea: -1, lineaReal: li });
        else if (!todas.some(x => x.bits === e.bits)) todas.push({ bits: e.bits, linea: -1, lineaReal: -1 });
      }
    });
    return { unicas: [...unicas.values()], todas };
  }

  // ---- validación de lo que pide `crea` ----
  function celdaDeForma(v, pos, nombre) {
    if (!Number.isInteger(v) || pos[v] === undefined || pos[v] < 0) falla('«' + nombre + '» tiene una celda fuera de la forma (' + v + ')');
    return v;
  }
  function validaForma(p, forma) {
    if (!p || !['tramo', 'cruz'].includes(p.regla)) falla('regla desconocida «' + (p && p.regla) + '» (solo tramo y cruz)');
    if (!MANIAS.includes(p.mania)) falla('manía desconocida «' + p.mania + '»');
    if (!Number.isInteger(p.n) || p.n < 1 || !Array.isArray(p.mask) || p.mask.length !== p.n * p.n) falla('n y mask no encajan');
    if (forma.length > TOPE_BITS) falla('la forma tiene ' + forma.length + ' burbujas (máximo ' + TOPE_BITS + ')');
  }
  function validaDuras(p) {
    const hay = Array.isArray(p.duras) && p.duras.length > 0;
    if (p.mania === 'duras' && !hay) falla('faltan las celdas «duras» de la manía duras');
    if (p.mania !== 'duras' && hay) falla('«duras» solo va con la manía duras');
  }
  function validaDorada(p) {
    const hay = p.dorada !== undefined && p.dorada !== null;
    if (p.mania === 'dorada' && !hay) falla('falta la celda «dorada» de la manía dorada');
    if (p.mania !== 'dorada' && hay) falla('«dorada» solo va con la manía dorada');
  }
  const extrasDe = (p, pos) => ({
    duras: (p.duras || []).map(c => celdaDeForma(c, pos, 'duras')),
    dorada: p.mania === 'dorada' ? celdaDeForma(p.dorada, pos, 'dorada') : null,
  });
  const formaDe = mask => (Array.isArray(mask) ? mask.map((m, i) => (m ? i : -1)).filter(i => i >= 0) : []);
  const bitDe = (celda, pos) => (celda === null ? 0 : 1 << pos[celda]);

  // ---- el motor ----
  function crea(p) {
    const forma = formaDe(p && p.mask);
    validaForma(p, forma); validaDuras(p); validaDorada(p);
    const { regla, n, mask, mania } = p, diagonal = !!p.diagonal, K = forma.length;
    const pos = new Int16Array(n * n).fill(-1); forma.forEach((i, b) => { pos[i] = b; });
    const lineas = lineasDe(n, mask, diagonal);
    const lineaBits = lineas.map(l => bitsDe(l.celdas, pos));
    const sel = construyeSel(regla, lineas, pos);
    // (para «Mínimo 2», una suelta vale si está sola en una línea de dos celdas o más: las esquinas de una diagonal de una celda no cuentan)
    for (const m of sel.unicas) if (m.n === 1) m.lbs = lineaBits.filter(lb => (lb & m.bits) !== 0 && POP[lb] >= 2);
    const MISERE = mania !== 'alreves', CANDADO = mania === 'candado', REBROTE = mania === 'rebrote', DOSFILAS = mania === 'dosfilas';
    const { duras, dorada: doradaCelda } = extrasDe(p, pos);
    const durasBit = duras.map(c => bitDe(c, pos)), DURAS = durasBit.reduce((a, b) => a | b, 0), DORADA = bitDe(doradaCelda, pos);
    const nombresLinea = lineas.map(l => l.nombre);
    const filaBits = Array.from({ length: n }, (_, y) => forma.filter(i => Math.floor(i / n) === y).reduce((a, i) => a | (1 << pos[i]), 0));

    // ---- conversiones entre el estado público y los números del motor ----
    const celdasDe = bits => forma.filter((_, b) => (bits >> b) & 1);
    const upABits = up => forma.reduce((a, i, b) => (up[i] ? a | (1 << b) : a), 0);
    const compacta = gp => durasBit.reduce((a, b, j) => ((gp & b) ? a | (1 << j) : a), 0);
    function construye(s, gp, cand, br, t) {
      const up = new Array(n * n).fill(0);
      forma.forEach((i, b) => { if ((s >> b) & 1) up[i] = 1; });
      return Object.freeze({
        up: Object.freeze(up), golpes: Object.freeze(celdasDe(gp)), cand: cand < 0 ? null : nombresLinea[cand], brotes: br,
        dorada: (s & DORADA) ? doradaCelda : null, turno: t ? 'rival' : 'yo',
      });
    }
    function lineaCerrada(e, s) {
      if (!CANDADO || e.cand == null) return -1;
      const cand = nombresLinea.indexOf(e.cand);
      if (cand < 0) falla('línea cerrada desconocida «' + e.cand + '»');
      return (lineaBits[cand] & s) ? cand : -1;
    }
    const golpesDe = e => bitsDe((e.golpes || []).filter(c => pos[c] >= 0 && (DURAS & (1 << pos[c]))), pos);
    function interno(e) {
      if (!e || !Array.isArray(e.up) || e.up.length !== n * n) falla('estado inválido');
      const s = upABits(e.up);
      return { s, gp: golpesDe(e), cand: lineaCerrada(e, s), br: REBROTE ? e.brotes | 0 : 0, t: e.turno === 'rival' ? 1 : 0 };
    }
    function aBits(s, celdas) {
      if (!Array.isArray(celdas) || !celdas.length || new Set(celdas).size !== celdas.length) return null;
      let b = 0;
      for (const i of celdas) {
        if (!Number.isInteger(i) || i < 0 || i >= n * n || pos[i] < 0 || !((s >> pos[i]) & 1)) return null;
        b |= 1 << pos[i];
      }
      return b;
    }

    // ---- las jugadas legales de un estado (números): `{ bits, linea }` ----
    const cabe = (m, s) => (m.bits & s) === m.bits;
    const sola = (m, s) => m.lbs.some(lb => POP[lb & s] === 1);
    const FILTRO = {
      tope3: m => m.n <= 3,
      minimo2: (m, s) => m.n >= 2 || sola(m, s),
      candado: (m, s, cand) => m.linea !== cand,
    };
    // Las jugadas de un estado se escriben en buffers por nivel de recursión (sin reservar memoria en el cálculo): `BB` bits y `BL` línea
    const unicas = sel.unicas, todasS = sel.todas;
    const NIVELES = K + duras.length + BROTES + 3, NIVEL_PUB = NIVELES - 1;
    const maxJug = unicas.length + (DOSFILAS ? (todasS.length * (todasS.length - 1)) / 2 : 0);
    let BB = null, BL = null, LB = null, LL = null;
    function buffers() {
      if (BB) return;
      BB = Array.from({ length: NIVELES }, () => new Int32Array(maxJug)); BL = Array.from({ length: NIVELES }, () => new Int32Array(DOSFILAS ? 1 : maxJug));
      LB = new Int32Array(todasS.length); LL = new Int32Array(todasS.length);
    }
    function llenaBase(s, cand, niv, f) {
      buffers();
      const bits = BB[niv], lin = BL[niv];
      let c = 0;
      for (let i = 0; i < unicas.length; i++) {
        const m = unicas[i];
        if ((m.bits & s) === m.bits && (!f || f(m, s, cand))) { bits[c] = m.bits; lin[c++] = m.linea; }
      }
      return c;
    }
    function llenaParejas(s, niv) {
      const bits = BB[niv];
      let c = llenaBase(s, -1, niv, null), l = 0;
      for (const m of todasS) if ((m.bits & s) === m.bits) { LB[l] = m.bits; LL[l++] = m.lineaReal; }
      for (let a = 0; a < l; a++) {
        for (let b = a + 1; b < l; b++) if ((LB[a] & LB[b]) === 0 && (LL[a] !== LL[b] || LL[a] < 0)) bits[c++] = LB[a] | LB[b];
      }
      return c;
    }
    function llena(s, cand, niv) {
      buffers();
      if (DOSFILAS) return llenaParejas(s, niv);
      const f = FILTRO[mania], c = llenaBase(s, cand, niv, f);
      return c === 0 && f ? llenaBase(s, cand, niv, null) : c;
    }
    // jugadas de un estado como objetos `{ bits, linea }`, sin repetidas (para la API; el cálculo usa los buffers)
    function genera(s, cand) {
      const c = llena(s, cand, NIVEL_PUB), vistos = new Set(), out = [];
      for (let j = 0; j < c; j++) {
        const bits = BB[NIVEL_PUB][j];
        if (!vistos.has(bits)) { vistos.add(bits); out.push({ bits, linea: DOSFILAS ? -1 : BL[NIVEL_PUB][j] }); }
      }
      return out;
    }

    // ---- una jugada aplicada: el estado siguiente queda en T (se lee en seguida, antes de recursar) ----
    const T = { s: 0, gp: 0, cand: -1, br: 0, t: 0, repite: false, brote: -1 };
    function brota(s) {
      const filas = [];
      for (let y = 0; y < n; y++) { const c = POP[s & filaBits[y]]; if (c > 0) filas.push([c, y]); }
      filas.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      for (const [, y] of filas) {
        const huecos = filaBits[y] & ~s;
        if (huecos) return 31 - Math.clz32(huecos & -huecos);
      }
      return -1;
    }
    function transita(s, gp, br, t, m) {
      const fresca = m.bits & DURAS & ~gp;
      let s2 = s & ~(m.bits & ~fresca);
      const repite = s2 !== 0 && (m.bits & DORADA & s) !== 0;
      let brote = -1, br2 = br;
      if (s2 !== 0 && br > 0 && t === 0) {
        brote = brota(s2);
        if (brote >= 0) { s2 |= 1 << brote; br2 = br - 1; }
      }
      T.s = s2; T.gp = gp | fresca; T.cand = CANDADO && (lineaBits[m.linea] & s2) ? m.linea : -1; T.br = br2; T.t = repite ? t : 1 - t; T.repite = repite; T.brote = brote;
    }

    // ---- resolución exacta con memo: valor = distancia*2 + (gana quien mueve ? 1 : 0) ----
    const G = 1 << duras.length, C = CANDADO ? lineas.length + 1 : 1, BRM = REBROTE ? BROTES + 1 : 1, TM = REBROTE ? 2 : 1;
    const filasTabla = (1 << K) * G * C * BRM * TM;
    const tabla = filasTabla <= LIMITE_TABLA ? null : new Map(); // Map solo si la tabla en memoria sería enorme
    let memo = null;
    const clave = (s, gp, cand, br, t) => (((s * G + (G === 1 ? 0 : compacta(gp))) * C + cand + 1) * BRM + br) * TM + (REBROTE ? t : 0);
    const VALOR_FIN = MISERE ? 1 : 0, m1 = { bits: 0, linea: -1 };
    // Candado: de cada estado se calcula una vez, por línea, la mejor distancia ganadora y la peor; así vale para cualquier línea cerrada
    const NL = lineas.length;
    let aMenor = null, aMayor = null, aHecho = null;
    function agrega(s, niv) {
      if (!aMenor) { aMenor = new Int16Array((1 << K) * NL); aMayor = new Int16Array((1 << K) * NL); aHecho = new Uint8Array(1 << K); }
      if (aHecho[s]) return;
      const o = s * NL;
      for (let li = 0; li < NL; li++) { aMenor[o + li] = 255; aMayor[o + li] = -1; }
      const c = llenaBase(s, -1, niv, null), bits = BB[niv], lin = BL[niv];
      for (let j = 0; j < c; j++) {
        m1.bits = bits[j]; m1.linea = lin[j];
        transita(s, 0, 0, 0, m1);
        const h = valor(T.s, 0, T.cand, 0, 0, niv + 1), d = h >> 1, li = o + lin[j];
        if (!(h & 1) && d < aMenor[li]) aMenor[li] = d;
        if (d > aMayor[li]) aMayor[li] = d;
      }
      aHecho[s] = 1;
    }
    function valorCandado(s, cand, niv) {
      agrega(s, niv);
      const o = s * NL;
      let menor = 255, mayor = -1;
      for (let li = 0; li < NL; li++) {
        if (li === cand) continue;
        if (aMenor[o + li] < menor) menor = aMenor[o + li];
        if (aMayor[o + li] > mayor) mayor = aMayor[o + li];
      }
      if (mayor < 0) for (let li = 0; li < NL; li++) { menor = Math.min(menor, aMenor[o + li]); mayor = Math.max(mayor, aMayor[o + li]); }
      return ((menor < 255 ? 1 + menor : 1 + mayor) << 1) | (menor < 255 ? 1 : 0);
    }
    function valor(s, gp, cand, br, t, niv) {
      if (s === 0) return VALOR_FIN;
      const k = clave(s, gp, cand, br, t), previo = tabla ? tabla.get(k) : memo[k];
      if (previo !== undefined && previo >= 0) return previo;
      const v = CANDADO ? valorCandado(s, cand, niv) : (SIMPLE ? valorSimple(s, niv) : valorGeneral(s, gp, cand, br, t, niv));
      if (tabla) tabla.set(k, v); else memo[k] = v;
      return v;
    }
    // Manías sin estado extra (el estado es solo qué burbujas siguen arriba): camino corto, sin `transita`
    const SIMPLE = !CANDADO && !REBROTE && !DORADA && duras.length === 0;
    function valorSimple(s, niv) {
      const c = llena(s, -1, niv), bits = BB[niv];
      let hayG = false, menor = 255, mayor = 0;
      for (let j = 0; j < c; j++) {
        const s2 = s & ~bits[j], h = s2 === 0 ? VALOR_FIN : (memo && memo[s2] >= 0 ? memo[s2] : valor(s2, 0, -1, 0, 0, niv + 1)), d = h >> 1;
        if (!(h & 1)) { hayG = true; if (d < menor) menor = d; }
        if (d > mayor) mayor = d;
      }
      return ((hayG ? 1 + menor : 1 + mayor) << 1) | (hayG ? 1 : 0);
    }
    function valorGeneral(s, gp, cand, br, t, niv) {
      const c = llena(s, cand, niv), bits = BB[niv], lin = BL[niv];
      let hayG = false, menor = 255, mayor = 0;
      for (let j = 0; j < c; j++) {
        m1.bits = bits[j]; m1.linea = DOSFILAS ? -1 : lin[j];
        transita(s, gp, br, t, m1);
        const rep = T.repite, h = valor(T.s, T.gp, T.cand, T.br, T.t, niv + 1), d = h >> 1;
        if (rep ? (h & 1) : !(h & 1)) { hayG = true; if (d < menor) menor = d; }
        if (d > mayor) mayor = d;
      }
      return ((hayG ? 1 + menor : 1 + mayor) << 1) | (hayG ? 1 : 0);
    }
    const resuelve = e => {
      if (!tabla && !memo) memo = new Int16Array(filasTabla).fill(-1);
      const x = interno(e);
      return valor(x.s, x.gp, x.cand, x.br, x.t, 0);
    };

    // ---- jugadas evaluadas ----
    function evalua(e) {
      const x = interno(e), out = [];
      if (!tabla && !memo) memo = new Int16Array(filasTabla).fill(-1);
      if (x.s === 0) return out;
      for (const m of genera(x.s, x.cand)) {
        transita(x.s, x.gp, x.br, x.t, m);
        const rep = T.repite, h = valor(T.s, T.gp, T.cand, T.br, T.t, 0);
        out.push({ bits: m.bits, linea: m.linea, celdas: celdasDe(m.bits), win: rep ? !!(h & 1) : !(h & 1), d: h >> 1 });
      }
      return out;
    }
    const mejorGanadora = ms => minimoPor(ms.filter(m => m.win), m => m.d);

    // ---- API ----
    function aplica(e, celdas) {
      const x = interno(e), bits = aBits(x.s, celdas);
      const m = bits === null ? null : genera(x.s, x.cand).find(j => j.bits === bits);
      if (!m) falla('jugada ilegal (' + JSON.stringify(celdas) + ')');
      transita(x.s, x.gp, x.br, x.t, m);
      const fin = T.s === 0 ? ((MISERE === (x.t === 1)) ? 'yo' : 'rival') : null;
      return Object.freeze({ estado: construye(T.s, T.gp, T.cand, T.br, T.t), repite: T.repite, brote: T.brote >= 0 ? forma[T.brote] : null, fin });
    }
    function legal(e, celdas) {
      const x = interno(e), bits = aBits(x.s, celdas);
      return bits !== null && genera(x.s, x.cand).some(j => j.bits === bits);
    }
    function encamino(e, celdas) {
      if (Array.isArray(celdas) && !celdas.length) return true;
      const x = interno(e), bits = aBits(x.s, celdas);
      return bits !== null && genera(x.s, x.cand).some(j => (j.bits & bits) === bits);
    }
    function ganadoraCon(e, celdas) {
      if (!Array.isArray(celdas) || new Set(celdas).size !== celdas.length) return null;
      const x = interno(e), bits = celdas.length ? aBits(x.s, celdas) : 0;
      if (bits === null) return null;
      const m = mejorGanadora(evalua(e).filter(j => (j.bits & bits) === bits));
      return m ? m.celdas.filter(c => !celdas.includes(c)) : null;
    }
    function elige(e, vista, azar) {
      const ms = evalua(e);
      if (!ms.length) return null;
      const ve = m => 1 + m.d <= vista, ganan = ms.filter(m => m.win && ve(m));
      if (ganan.length) {
        const mejor = Math.min(...ganan.map(m => m.d));
        return pick(ganan.filter(m => m.d === mejor), azar).celdas.slice();
      }
      const resto = ms.filter(m => !(!m.win && ve(m)));
      return (resto.length ? pick(resto, azar) : maximoPor(ms, m => m.d)).celdas.slice();
    }
    return Object.freeze({
      inicio: up => {
        if (!Array.isArray(up) || up.length !== n * n) falla('up no encaja con la forma');
        const s = upABits(up);
        return construye(s, 0, -1, REBROTE ? BROTES : 0, 0);
      },
      jugadas: e => { const x = interno(e); return x.s === 0 ? [] : genera(x.s, x.cand).map(m => celdasDe(m.bits)); },
      legal,
      encamino,
      aplica,
      gana: e => (resuelve(e) & 1) === 1,
      distancia: e => resuelve(e) >> 1,
      ganadora: e => { const m = mejorGanadora(evalua(e)); return m ? m.celdas.slice() : null; },
      ganadoraCon,
      elige,
    });
  }
  return { crea, MANIAS: Object.freeze(MANIAS.slice()) };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_MANIAS;

;
// Fans of Pop · LAS MANÍAS EN EL GENERADOR DE NIVELES (tarea 152, nodo A10b): qué manía, qué tablero y qué burbujas especiales lleva el duelo de cada
// jefe disfrazado (js/comun/mundos/regiones/jefes.js), y el segundo asalto del jefazo. Lo llama ppNivelNim (js/comun/mundos/niveles.js) al final.
// Pepins eligió el 04-12-2026 las manías SOBRE el duelo de hoy (deslizar en fila o columna los jefes, cualquiera de una línea el jefazo) y, en las
// regiones con `diagonal`, también en diagonal. El motor, js/comun/nim/duelo-manias.js; el juego, js/comun/nim/duelo-manias-juego.js.
'use strict';
const PP_DM_NIVEL = Object.freeze((() => {
  // burbujas como mucho por manía: las que llevan más estado tardan más en resolverse (medido en node, cruz con diagonal en 16: de 70 a 900 ms)
  const TOPE = Object.freeze({ candado: 14, dosfilas: 14, duras: 14, rebrote: 14 });
  const DURAS = 3;
  // las manías en las que importa quién abre (el tablero puede salir imposible): se busca otro, hasta INTENTOS veces
  const ASIMETRICAS = Object.freeze(['rebrote']), INTENTOS = 12;
  const tope = (mania, general) => Math.min(general, TOPE[mania] || general);
  const celdasDe = mask => { const out = []; for (let i = 0; i < mask.length; i++) if (mask[i]) out.push(i); return out; };
  function escoge(celdas, k, azar) {
    const a = celdas.slice(), out = [];
    while (out.length < k && a.length) out.push(a.splice(Math.min(a.length - 1, Math.floor(azar() * a.length)), 1)[0]);
    return out.sort((x, y) => x - y);
  }
  // lo que la manía añade al tablero: las duras o la dorada, elegidas con el azar del nivel
  function especiales(mania, mask, azar) {
    if (mania === 'duras') return { duras: escoge(celdasDe(mask), DURAS, azar) };
    if (mania === 'dorada') return { dorada: escoge(celdasDe(mask), 1, azar)[0] };
    return {};
  }
  // las manías de un jefe: la suya, una por asalto (el jefazo) o ninguna
  const maniasDe = j => (j ? (j.manias || (j.mania ? [j.mania] : [])) : []);
  return { tope, especiales, maniasDe, DURAS, ASIMETRICAS, INTENTOS };
})());
// el tablero de un asalto: forma, burbujas y manía, con el tope de burbujas de su manía. «Dos filas» se juega tocando y con ¡LISTO! ('cruz'):
// deslizando, cada gesto es una sola línea
function ppDmAsalto(m, mania, diagonal, regla, az) {
  for (let intento = 1; ; intento++) {
    const a = ppDmTablero(m, mania, diagonal, regla, az);
    if (!PP_DM_NIVEL.ASIMETRICAS.includes(mania) || intento >= PP_DM_NIVEL.INTENTOS || ppDmSeGana(a)) return a;
  }
}
// ¿lo puedes ganar? Abres tú si la posición es buena para quien abre; si no, abre el jefe (ppNimEmpieza): hace falta que para él sea mala.
// Con Rebrote no es lo mismo abrir tú que abrir él (solo brota tras TU turno), así que un tablero puede ser imposible.
function ppDmSeGana(a) {
  const m = PP_DUELO_MANIAS.crea({ regla: a.regla, n: a.lado, mask: Array.from(a.mask), diagonal: a.diagonal, mania: a.mania, duras: a.duras, dorada: a.dorada });
  const e = m.inicio(Array.from(a.need));
  return m.gana({ ...e, turno: 'yo' }) || !m.gana({ ...e, turno: 'rival' });
}
// un tablero cualquiera para esa manía (con el azar del nivel)
function ppDmTablero(m, mania, diagonal, regla, az) {
  const dibujo = ppDcForma(m, az, PP_DM_NIVEL.tope(mania, PP_CFG.dueloCruz.tope)), n = dibujo.length, mask = new Uint8Array(n * n);
  dibujo.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === '#') mask[y * n + x] = 1; }));
  return { lado: n, mask, need: Array.from(mask), mania, diagonal, regla: mania === 'dosfilas' ? 'cruz' : regla, ...PP_DM_NIVEL.especiales(mania, mask, az) };
}
// el nivel `d` de un jefe con su manía (o tal cual si su jefe no tiene ni manía ni diagonal, o el duelo es el de siempre por filas)
function ppDmNivel(d, m, az) {
  if (!d.jefe || !d.nim || !d.nim.regla || d.nim.regla === 'filas') return d;
  const r = ppRegionDeMundo(m), diagonal = !!(r && r.region.diagonal), manias = PP_DM_NIVEL.maniasDe(PP_JEFES.de(d.nim.rival));
  if (!manias.length && !diagonal) return d;
  const [primero, segundo] = (manias.length ? manias : ['nada']).map(k => ppDmAsalto(m, k, diagonal, d.nim.regla, az));
  const { lado, mask, need, ...resto } = primero;
  return { ...d, lado, mask, need, nim: { ...d.nim, ...resto, asalto: 1, segundo: segundo || null } };
}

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
  { n: 2, nombre: 'Valle Arcoíris', truco: 'aspa', jefazo: null, diagonal: true, mundos: [] },   // diagonal: en los duelos de jefe, también en diagonal (A10b)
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
