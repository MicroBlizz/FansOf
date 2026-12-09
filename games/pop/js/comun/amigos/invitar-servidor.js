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
