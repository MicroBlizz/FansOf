// Fans Of · ENTREGA SEGURA para el canal en directo de las salas (añadido opcional de salas.js): los broadcast de Supabase no se confirman ni se guardan,
// así que si el otro está desconectado el mensaje se pierde. Aquí cada mensaje «seguro» lleva un número, el que lo recibe responde «visto» y quien lo
// mandó lo reenvía cada pocos segundos (y al volver a unirse) hasta que le llega ese «visto». Un repetido se confirma pero no se entrega dos veces.
// libreta() es el dominio puro (sin reloj ni DOM); canal(red, alMensaje, alEstado, opciones) lo une a red.canal de salas.js. Los mensajes sueltos pasan tal cual.
// Pruebas: tests/core/salas-entrega.test.mjs.
'use strict';
const SALAS_ENTREGA = (() => {
  const esN = n => Number.isInteger(n) && n > 0;
  const NADA = () => ({ dato: null, responde: null });

  // la cuenta de lo mandado y de lo recibido de un lado de la sala
  function libreta() {
    let n = 0;
    const pend = new Map();   // n → mensaje sin confirmar, en orden de envío
    const vistos = new Set();
    function llegaSeguro(m) {
      if (!esN(m.n)) return NADA();
      const nueva = !vistos.has(m.n);
      vistos.add(m.n);
      return { dato: nueva ? m.d : null, responde: { e: 'visto', n: m.n } };
    }
    return {
      sale(datos) { const m = { e: 'seguro', n: ++n, d: datos }; pend.set(m.n, m); return m; },
      llega(m) {
        if (m === null || m === undefined) return NADA();
        if (m.e === 'seguro') return llegaSeguro(m);
        if (m.e === 'visto') { pend.delete(m.n); return NADA(); }
        return { dato: m, responde: null };
      },
      pendientes: () => [...pend.values()],
    };
  }

  const RELOJ = { cada: (f, ms) => setInterval(f, ms), para: id => clearInterval(id) };

  // abre el canal base y le pone encima la libreta
  function canal(red, alMensaje, alEstado, { cada = 3000, reloj = RELOJ } = {}) {
    const lib = libreta();
    let base = null, vivo = true;
    const reenvia = () => { if (vivo && base) for (const m of lib.pendientes()) base.enviar(m); };
    const recibe = m => {
      const r = lib.llega(m);
      if (r.responde && base) base.enviar(r.responde);
      if (r.dato !== null && vivo) alMensaje(r.dato);
    };
    const estado = e => { if (e === 'unido') reenvia(); if (alEstado) alEstado(e); };
    base = red.canal(recibe, estado);
    const id = reloj.cada(reenvia, cada);
    return {
      enviar: d => base.enviar(d),
      enviarSeguro(d) { const m = lib.sale(d); base.enviar(m); },
      pendientes: () => lib.pendientes().length,
      cerrar() { vivo = false; reloj.para(id); base.cerrar(); },
    };
  }

  return { libreta, canal };
})();
if (typeof module !== 'undefined') module.exports = SALAS_ENTREGA;
