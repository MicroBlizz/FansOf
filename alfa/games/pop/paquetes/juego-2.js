// Fans Of · paquete games/pop/paquetes/juego-2.js (construir, ADR 276): 10 archivos; la tabla de líneas va en games/pop/paquetes/juego-2.js.lineas.json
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
