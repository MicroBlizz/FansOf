// Fans Of · CÓDIGOS REGALO COMUNES (tarea 118, ADR 380): lo que comparten todos los juegos para canjear un código que se da en las redes. El jugador lo escribe
// en OPCIONES → CÓDIGO REGALO y el servidor (servidor/291-codigos-regalo.sql) comprueba y da el premio. Core no pinta ninguna ventana: cada juego pone la suya
// con su estilo y le pasa a CODIGOS lo que escribe el jugador. Un solo objeto global, sin nada de ningún juego dentro.
// · Dominio (puro, sin DOM, reloj, azar ni CUENTA): limpio(texto), valido(codigo), textoError(clave) y resultado(respuesta).
// · Aplicación: canjear(juego, texto, puertos) → promesa de { ok:true, codigo, premio, dado, estado } o { ok:false, error }; consulta(juego, puertos) → promesa de
//   { ok:true, lista } o { ok:false, error }; vivos(juego, puertos) → promesa de la lista ([] si no se pudo). Los puertos (rpc, activa, invitado, clave) se
//   inyectan; por defecto usan CUENTA (core/js/sistema/cuenta.js), y así se prueba con dobles (tests/core/codigos.test.mjs).
// · Errores con nombre: no_existe, ya_usado, caducado, agotado, espera, invitado (los del servidor), vacio (nada escrito o demasiado corto, sin llamar al
//   servidor) y red (sin cuenta, sin conexión o el servidor no contesta). El texto de cada uno, en español, sale de textoError y se traduce al pintar con tr().
// Guía: docs/guia/core/codigos-regalo.md.
'use strict';
const CODIGOS = (() => {
  const MIN = 3, MAX = 24;
  const TEXTOS = Object.freeze({
    no_existe: 'Ese código no existe. Revisa que esté bien escrito.',
    ya_usado: 'Ya has canjeado este código.',
    caducado: 'Este código ya ha caducado.',
    agotado: 'Este código ya se ha agotado.',
    espera: 'Demasiados intentos. Prueba otra vez dentro de un rato.',
    invitado: 'Para canjear códigos necesitas una cuenta.',
    vacio: 'Escribe el código.',
    red: 'No se ha podido comprobar el código. Revisa tu conexión y prueba otra vez.',
  });
  // ---------- dominio ----------
  // mayúsculas, solo A-Z, 0-9 y guion, hasta 24 caracteres (lo mismo que acepta el servidor)
  const limpio = texto => String(texto == null ? '' : texto).toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, MAX);
  const valido = codigo => typeof codigo === 'string' && codigo.length >= MIN && codigo.length <= MAX && /^[A-Z0-9-]+$/.test(codigo);
  // la frase en español de un error; una clave que no se conoce da la de fallo de red
  const textoError = clave => (Object.prototype.hasOwnProperty.call(TEXTOS, clave) ? TEXTOS[clave] : TEXTOS.red);
  const fallo = error => Object.freeze({ ok: false, error });
  // lo que contesta el servidor, como resultado con nombre
  function resultado(r) {
    if (r && r.ok === true) return Object.freeze({ ok: true, codigo: r.codigo || '', premio: r.premio || {}, dado: r.dado || {}, estado: r.estado == null ? null : r.estado });
    const e = r && typeof r.error === 'string' && Object.prototype.hasOwnProperty.call(TEXTOS, r.error) ? r.error : 'red';
    return fallo(e === 'vacio' ? 'red' : e);
  }
  // ---------- aplicación ----------
  const hayCuenta = () => typeof CUENTA !== 'undefined' && !!CUENTA && !!CUENTA.activa;
  const PUERTOS = Object.freeze({
    activa: hayCuenta,
    invitado: () => hayCuenta() && !!CUENTA.invitado,
    rpc: (nombre, args) => (hayCuenta() ? CUENTA.rpc(nombre, args) : Promise.reject(new Error('sin_cuenta'))),
    clave: () => 'codigo-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
  });
  const con = puertos => Object.assign({}, PUERTOS, puertos || {});
  async function canjear(juego, texto, puertos) {
    const p = con(puertos), codigo = limpio(texto);
    if (!valido(codigo)) return fallo('vacio');
    if (!p.activa()) return fallo('red');
    if (p.invitado()) return fallo('invitado');   // un invitado no canjea: el juego le pide crear la cuenta
    try { return resultado(await p.rpc('canjear', { p_juego: juego, p_codigo: codigo, p_clave: p.clave() })); }
    catch (e) { return fallo('red'); }   // el rpc ya apunta su error en core/js/sistema/errores.js; aquí es «sin red»
  }
  // los códigos que la cuenta canjeó y siguen encendidos: { ok:true, lista:[{ codigo, premio }] } o { ok:false, error } (sin cuenta, invitado o sin red)
  async function consulta(juego, puertos) {
    const p = con(puertos);
    if (!p.activa()) return fallo('red');
    if (p.invitado()) return fallo('invitado');
    try {
      const r = await p.rpc('codigos_vivos', { p_juego: juego });
      return Array.isArray(r) ? Object.freeze({ ok: true, lista: r }) : fallo('red');
    } catch (e) { return fallo('red'); }
  }
  const vivos = async (juego, puertos) => { const r = await consulta(juego, puertos); return r.ok ? r.lista : []; };
  return Object.freeze({ MIN, MAX, limpio, valido, textoError, resultado, canjear, consulta, vivos });
})();
if (typeof module !== 'undefined') module.exports = CODIGOS;
