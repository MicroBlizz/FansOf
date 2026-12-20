// Fans Of · ALFA, las reglas de la puerta de probadores (tarea 698, ADR 441): adónde manda la puerta a quien no puede jugar la copia de pruebas y qué
// lee la librería de esa dirección. Solo datos y cuentas con textos: sin DOM, sin red, sin reloj. Lo usan core/js/sistema/alfa.js (el juego se va
// a la librería de la alfa, así se para entero) y web/biblioteca/puerta-alfa.js (pinta el aviso y, con el rol, devuelve al juego).
'use strict';
const ALFA_PUERTA_REGLAS = (() => {
  // por qué no se puede jugar: la clave va en la dirección y la frase la traduce quien la pinta
  const MOTIVOS = Object.freeze({
    'sin-red': 'No se ha podido comprobar tu acceso a la copia de pruebas. Revisa la conexión y recarga.',
    invitado: 'Esta es la copia de pruebas de Fans Of. Entra con tu cuenta de probador para jugar.',
    'sin-rol': 'Esta cuenta no tiene acceso a la copia de pruebas. Pídelo a Microblizz.',
  });
  const CARPETA = '/alfa/';

  // la raíz de la alfa de una ruta («/alfa/» o «/FansOf/alfa/»), o null si la ruta no está dentro
  function raiz(ruta) {
    const i = String(ruta || '').indexOf(CARPETA);
    return i < 0 ? null : ruta.slice(0, i + CARPETA.length);
  }

  // la vuelta, limpia, si es válida: una ruta de esta misma web (empieza por una sola «/», sin «\» ni caracteres de control ni espacios, que el
  // navegador quitaría), dentro de la alfa y que no sea la propia librería de la alfa. Se pasa por el lector de direcciones con un origen de
  // mentira y tiene que seguir en él. Si no, null.
  const ORIGEN = 'https://misma-web.invalid';
  function vuelta(v) {
    if (typeof v !== 'string' || !v.startsWith('/') || v.startsWith('//') || /[\\\s\u0000-\u001F\u007F]/.test(v)) return null;
    let u; try { u = new URL(v, ORIGEN); } catch (e) { return null; }   // una ruta que no se puede leer no es una vuelta (resultado con nombre: null)
    if (u.origin !== ORIGEN) return null;
    const r = raiz(u.pathname);
    return r && u.pathname !== r ? u.pathname + u.search + u.hash : null;
  }

  // la dirección de la librería de la alfa con el motivo y la vuelta; null si no estamos en la alfa o el motivo no existe
  // ubicacion: { pathname, search, hash } (el location de la página)
  function destino(ubicacion, motivo) {
    const r = raiz(ubicacion && ubicacion.pathname);
    if (!r || !Object.hasOwnProperty.call(MOTIVOS, motivo)) return null;
    const v = vuelta(ubicacion.pathname + (ubicacion.search || '') + (ubicacion.hash || ''));
    return r + '?puerta=' + encodeURIComponent(motivo) + (v ? '&vuelta=' + encodeURIComponent(v) : '');
  }

  // lo que trae la dirección de la librería: { motivo, vuelta } (vuelta null si falta o no es válida), o null si no hay puerta
  function lee(busqueda) {
    const p = new URLSearchParams(busqueda || '');
    const motivo = p.get('puerta');
    if (!motivo || !Object.hasOwnProperty.call(MOTIVOS, motivo)) return null;
    return { motivo, vuelta: vuelta(p.get('vuelta')) };
  }

  // la búsqueda sin los parámetros de la puerta (para dejar la dirección limpia al cerrar el aviso)
  function sinPuerta(busqueda) {
    const p = new URLSearchParams(busqueda || '');
    p.delete('puerta'); p.delete('vuelta');
    const s = p.toString();
    return s ? '?' + s : '';
  }

  // la librería pública, por encima de la alfa (adonde lleva «VOLVER A LA LIBRERÍA»)
  const publica = ruta => (raiz(ruta) || CARPETA).slice(0, -CARPETA.length + 1);

  // qué hace la librería con una puerta pendiente: puerta { motivo, vuelta } o null; cuenta { comprobada, alfa, invitado } (comprobada: el servidor
  // ha contestado; invitado: invitado de verdad, sin cuenta guardada). Devuelve { accion: 'nada' | 'volver' | 'cerrar' | 'aviso', a?, motivo? }
  function decide(puerta, cuenta) {
    if (!puerta) return { accion: 'nada' };
    if (cuenta.alfa) return puerta.vuelta ? { accion: 'volver', a: puerta.vuelta } : { accion: 'cerrar' };   // con el rol (recordado o recién visto), a jugar
    if (!cuenta.comprobada) return { accion: 'aviso', motivo: puerta.motivo };   // sin respuesta del servidor: el motivo con el que llegó
    return { accion: 'aviso', motivo: cuenta.invitado ? 'invitado' : 'sin-rol' };
  }

  return Object.freeze({ MOTIVOS, raiz, vuelta, destino, lee, sinPuerta, publica, decide });
})();
if (typeof module !== 'undefined') module.exports = ALFA_PUERTA_REGLAS;
