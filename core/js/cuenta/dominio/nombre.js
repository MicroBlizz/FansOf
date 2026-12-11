// Fans Of · CUENTA · las reglas del NOMBRE de la cuenta (el mismo en todos los juegos, servidor/36-perfil.sql; tarea 782): limpiarlo como lo limpia
// el servidor (letras, números, espacio, '_', '.' y '-', sin espacios de más, de 3 a 14) y traducir lo que contesta perfil_nombre a un motivo con
// nombre. Desde el SQL 299 el nombre se cambia gratis una vez cada 7 días: entonces el servidor dice 'nombre_espera <fecha ISO>' y aquí sale la fecha (y cómo enseñarla).
// También el aviso de cada motivo (en español: lo traduce quien lo enseña) y cuáles son un «no» de las reglas, que no es un fallo (tarea 787).
// Puro: sin red, reloj, almacenamiento ni pantalla. Lo usan el caso de uso de core (cuenta/aplicacion/nombre-casos.js), Pop, Jump, la ventana de
// nombre de core (retos-pantallas.js), cuenta.js y la web (biblioteca/cuenta-perfil.js).
'use strict';
const CUENTA_NOMBRE = (() => {
  const MIN = 3, MAX = 14, DIAS = 7;
  const texto = v => (typeof v === 'string' ? v : '');
  // { ok: true, valor } o { ok: false, motivo: 'nombre_corto' }
  function limpiar(v) {
    const limpio = texto(v).replace(/[^\p{L}\p{N} _.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, MAX);
    return limpio.length < MIN ? { ok: false, motivo: 'nombre_corto' } : { ok: true, valor: limpio };
  }
  // el mensaje del error de perfil_nombre → { motivo, desde }; `desde` (texto ISO) solo con 'nombre_espera'
  function motivo(mensaje) {
    const m = texto(mensaje), espera = m.match(/nombre_espera (\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ)/);
    if (espera) return { motivo: 'nombre_espera', desde: espera[1] };
    for (const k of ['sin_cuenta', 'nombre_no_vale', 'nombre_corto']) if (m.includes(k)) return { motivo: k, desde: '' };
    if (/perfil_nombre|404|PGRST/.test(m)) return { motivo: 'no_disponible', desde: '' };
    return { motivo: 'red', desde: '' };
  }
  // el momento desde el que se puede (texto ISO), para el aviso: día y hora en el idioma del juego («17 de diciembre, 13:00»); la hora porque
  // el plazo acaba a la misma hora del cambio, y con solo el día se podría probar ese día antes de tiempo
  function cuando(iso, idioma) {
    const d = new Date(texto(iso));
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString(idioma === 'en' ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  }
  // el aviso de cada motivo; {f} es el día y la hora de cuando() (lo pone quien lo enseña)
  const AVISOS = Object.freeze({
    nombre_corto: 'Tiene que tener al menos 3 letras o números.',
    nombre_no_vale: 'Ese nombre no está permitido. Prueba con otro.',
    nombre_espera: 'Ya te cambiaste el nombre hace poco: podrás cambiarlo otra vez el {f}.',
    sin_cuenta: 'Para cambiar tu nombre hace falta una cuenta.',
    no_disponible: 'Esto todavía no está disponible. Vuelve a probar en un rato.',
    red: 'Sin conexión: prueba otra vez en un rato',
  });
  const aviso = m => AVISOS[m] || AVISOS.red;
  // ¿este mensaje de perfil_nombre es un «no» de las reglas (corto, no vale, aún no toca)? Esos no se apuntan como errores. 'sin_cuenta' sí:
  // las ventanas no preguntan por un invitado, así que si llega es que el juego y el servidor no están de acuerdo
  const esperado = mensaje => ['nombre_espera', 'nombre_corto', 'nombre_no_vale'].includes(motivo(mensaje).motivo);
  const reglas = Object.freeze({ MIN, MAX, DIAS, AVISOS, limpiar, motivo, cuando, aviso, esperado });
  if (typeof module !== 'undefined') module.exports = reglas;
  return reglas;
})();
