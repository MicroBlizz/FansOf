// Fans of Pop · JUGAR EN PAREJA, las reglas (tarea 967): de quién es el turno, cómo cambia con cada toque, cuándo acaba y qué tablero viaja
// a la sala. Puro: sin reloj, azar, red ni DOM. La sala y los mensajes, en pareja-sesion.js; la pantalla, en pareja.js.
'use strict';
const PP_PAREJA_R = (() => {
  const TURNO = 20, SILENCIO = 30, LATIDO = 5, VERSION = 1;
  const FRASES = Object.freeze(['¡Genial!', '¡Ahí no!', '¡Casi!']);
  // estado: turno (orden de quien toca), n (número de la jugada que se espera) y fin (null, 'ganada', 'perdida' o 'rota')
  const empieza = turno => Object.freeze({ turno, n: 0, fin: null });
  const esSuTurno = (e, quien) => !e.fin && e.turno === quien;
  // ¿vale esta jugada de `quien`? Un mensaje repetido, atrasado o fuera de turno no
  const vale = (e, quien, n) => esSuTurno(e, quien) && n === e.n;
  const trasToque = (e, otro, { hecho, sinToques }) => Object.freeze({ turno: otro, n: e.n + 1, fin: hecho ? 'ganada' : sinToques ? 'perdida' : null });
  const pasa = (e, otro) => Object.freeze({ turno: otro, n: e.n + 1, fin: null });
  const rota = e => (e.fin ? e : Object.freeze({ turno: e.turno, n: e.n, fin: 'rota' }));
  const quedan = (limiteMs, ahoraMs) => Math.max(0, Math.ceil((limiteMs - ahoraMs) / 1000));
  // el nivel que se juega en pareja: el de quien invita; si es un duelo, el anterior que no lo sea
  function nivelPara(g, total, esDuelo) {
    let n = Math.max(0, Math.min(g, total - 1));
    while (n > 0 && esDuelo(n)) n--;
    return n;
  }
  // lo que del nivel `d` viaja en los datos de la sala, para que los dos móviles monten el mismo tablero aunque su versión sea otra
  const tableroDe = d => ({ v: VERSION, g: d.g, mundo: d.mundo, lado: d.lado, mask: Array.from(d.mask), need: Array.from(d.need),
    esp: d.esp ? Array.from(d.esp) : null, opt: Array.from(d.opt), limite: d.limite, minimo: d.minimo ?? d.opt.length });
  const entero = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
  const lista = (x, largo) => Array.isArray(x) && x.length === largo && x.every(v => entero(v, 0, 99));
  // los datos llegan de otro móvil: solo se montan si tienen la forma de un tablero
  function tableroVale(t, mundos) {
    if (!t || t.v !== VERSION || !entero(t.lado, 3, 12) || !entero(t.mundo, 0, mundos - 1) || !entero(t.g, 0, 100000)) return false;
    const n = t.lado * t.lado;
    return lista(t.mask, n) && lista(t.need, n) && (t.esp === null || lista(t.esp, n)) && entero(t.limite, 1, 999) && entero(t.minimo, 0, 999)
      && Array.isArray(t.opt) && t.opt.every(i => entero(i, 0, n - 1));
  }
  return Object.freeze({ TURNO, SILENCIO, LATIDO, VERSION, FRASES, empieza, esSuTurno, vale, trasToque, pasa, rota, quedan, nivelPara, tableroDe, tableroVale });
})();
if (typeof module !== 'undefined') module.exports = PP_PAREJA_R;
