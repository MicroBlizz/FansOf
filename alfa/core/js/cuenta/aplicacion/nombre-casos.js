// Fans Of · CUENTA · el caso de uso CAMBIAR EL NOMBRE de la cuenta (tarea 787): limpiar lo escrito, pedírselo al servidor (perfil_nombre, que
// lo deja cambiar gratis una vez cada 7 días: servidor/299) y traducir lo que conteste a un resultado con nombre. Lo usan todas las ventanas
// de nombre: la de core (retos-pantallas.js: Rumble, TD, Survivors), la de Pop (pantalla-nombre.js) y la del ranking de Jump.
// Puertos (los pone la composición, cuenta/nombre.js; los tests, de mentira):
//   hayCuenta() → hay cuenta de core en este juego · invitado() → es un invitado (sin nombre de cuenta) · poner(nombre) → promesa de { nombre }
// cambiar(escrito) → { ok: true, nombre } o { ok: false, motivo, desde } (motivos y avisos en el dominio, cuenta/dominio/nombre.js).
'use strict';
const CUENTA_NOMBRE_CASOS = (() => {
  const REGLAS = typeof CUENTA_NOMBRE !== 'undefined' ? CUENTA_NOMBRE : require('../dominio/nombre.js');
  const no = (motivo, desde = '') => ({ ok: false, motivo, desde });
  function crear({ hayCuenta, invitado, poner }) {
    async function cambiar(escrito) {
      const n = REGLAS.limpiar(escrito);
      if (!n.ok) return no(n.motivo);
      if (!hayCuenta()) return no('red');
      if (invitado()) return no('sin_cuenta');
      try {
        const r = await poner(n.valor);
        return { ok: true, nombre: (r && typeof r.nombre === 'string' && r.nombre) || n.valor };
      } catch (e) { const m = REGLAS.motivo(e && e.message); return no(m.motivo, m.desde); }
    }
    return Object.freeze({ cambiar });
  }
  const casos = { crear, sesion: null };   // sesion: el de esta cuenta, ya compuesto (cuenta/nombre.js)
  if (typeof module !== 'undefined') module.exports = casos;
  return casos;
})();
