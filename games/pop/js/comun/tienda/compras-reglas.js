// Fans of Pop · COMPRAS RECOGIDAS (dominio; tareas 242 y 244, ADR 362): qué cambia en la partida con lo que devuelve `pop_recoger`
// (servidor/270). Las perlas no van aquí: el servidor ya las ha sumado al monedero y llegan con el saldo.
// · junta(entregas, temporada, tengo): de la lista [{ compra, tipo: 'dar'|'quitar', premio }] saca un solo cambio, sin las que la partida
//   ya tiene (`tengo`, claves 'compra:tipo'): { n, ids, premio: { ayudas, infinitas }, ofertas, bandejas, pase: null|'oro'|'plus', hucha,
//   quita: { pase: null|'todo'|'plus', bandejas } }. `ids` son las claves nuevas, para apuntarlas en la partida.
//   El pase solo cuenta si es el de esta temporada: el de otro mes ya caducó (darlo regalaría el de este mes) y no está en la partida.
// · clave(entrega): 'compra:tipo'.
// Funciones puras: sin reloj, azar, SAVE, red ni dibujo. Lo que llega mal escrito se ignora.
'use strict';
const PP_COMPRAS_R = Object.freeze((() => {
  const entero = n => (Number.isInteger(n) && n > 0 ? n : 0);
  const texto = t => (typeof t === 'string' && /^[a-z0-9_]{1,30}$/.test(t) ? t : '');
  const VACIO = () => ({ n: 0, ids: [], premio: { ayudas: {}, infinitas: 0 }, ofertas: [], bandejas: [], pase: null, hucha: false, quita: { pase: null, bandejas: [] } });
  function suma(c, p, temporada) {
    for (const k in (p.ayudas && typeof p.ayudas === 'object') ? p.ayudas : {}) {
      if (texto(k) && entero(p.ayudas[k])) c.premio.ayudas[k] = (c.premio.ayudas[k] || 0) + p.ayudas[k];
    }
    c.premio.infinitas += entero(p.infinitas);
    if (texto(p.oferta)) c.ofertas.push(p.oferta);
    if (texto(p.bandeja)) c.bandejas.push(p.bandeja);
    if (p.t === temporada && (p.pase === 'plus' || (p.pase === 'oro' && c.pase !== 'plus'))) c.pase = p.pase;
    if (p.hucha) c.hucha = true;
  }
  function resta(c, p, temporada) {
    if ((p.pase === 'oro' || p.pase === 'plus') && p.t === temporada) c.quita.pase = p.queda === 'oro' && c.quita.pase !== 'todo' ? 'plus' : 'todo';
    if (texto(p.bandeja)) c.quita.bandejas.push(p.bandeja);
  }
  const clave = e => `${e.compra}:${e.tipo}`;
  function junta(entregas, temporada, tengo = []) {
    const c = VACIO(), ya = new Set(Array.isArray(tengo) ? tengo : []);
    for (const e of Array.isArray(entregas) ? entregas : []) {
      const p = e && e.premio && typeof e.premio === 'object' ? e.premio : null;
      if (!p || (e.tipo !== 'dar' && e.tipo !== 'quitar') || typeof e.compra !== 'string' || ya.has(clave(e))) continue;
      if (e.tipo === 'dar') suma(c, p, temporada); else resta(c, p, temporada);
      c.n++; c.ids.push(clave(e)); ya.add(clave(e));
    }
    return c;
  }
  return { junta, clave };
})());
if (typeof module !== 'undefined') module.exports = PP_COMPRAS_R;
