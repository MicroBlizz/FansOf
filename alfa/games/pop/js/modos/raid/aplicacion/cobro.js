// Fans of Pop · RAID, el cobro del premio (aplicación, tarea 448, nodo n6, ADR 243): junta la red de la raid con la partida del móvil para
// cobrar UNA vez el premio de una raid acabada. Las perlas y el marco los da el servidor (pop_raid_cobrar, servidor/205-pop-raid.sql, que no
// paga dos veces); las MONEDAS y las AYUDAS viven en el móvil y las suma él, apuntando la raid por su firma para no sumarlas dos veces.
// Sin globales, DOM ni reloj: todo entra por puertos. crea({ red (PP_RAID_RED), cuenta(firma) (la libreta de esa raid en la partida: se le
// apunta `cobrado`), cobrada(firma) (¿lo tiene ya apuntado?, sin crear nada), paga(monedas, ayudas) (las ayudas del escalón, tarea 497: también
// viven en el móvil), tipos (las ayudas que se aceptan del servidor), guarda(), alCobrar(premio) (el servidor ha movido perlas o marco: toca pedirle el saldo) }).
// · mira(raid): ¿qué hay de esa raid? { que: 'pendiente', raid, firma } (acabada, con algo tuyo y sin cobrar en este móvil), 'jugando' (aún no
//   ha acabado), 'nada' (no existe, no jugaste o ya está cobrada aquí) o 'fallo' (sin red o sin cuenta: se puede volver a mirar).
// · cobra(raid, firma): { ok: true, premio, repetido } (repetido = este móvil ya la tenía cobrada: no suma nada) o { ok: false, error, fin }
//   (fin = no tiene arreglo: nada que cobrar, plazo pasado o la raid ya no existe; queda apuntada para no insistir).
// Si el servidor dice que ya estaba cobrada pero este móvil no lo tiene apuntado (se cortó la respuesta, o se cobró en otro móvil), las monedas y ayudas
// se suman aquí: son de cada móvil, y perder el premio por un corte de red sería peor.
'use strict';
const PP_RAID_COBRO = (() => {
  const SIN_ARREGLO = Object.freeze(['nada_que_cobrar', 'cobro_caducado', 'raid_no_existe']);
  const entero = n => (Number.isInteger(n) && n > 0 ? n : 0);
  // las ayudas (tarea 497): solo las de `tipos` y en cantidad entera positiva; un servidor viejo no las manda y quedan en {}
  const ayudasDe = (a, tipos) => Object.freeze(Object.fromEntries(tipos.filter(k => a && entero(a[k])).map(k => [k, entero(a[k])])));
  const limpio = (p, tipos) => Object.freeze({ nivel: entero(p && p.nivel), monedasBase: entero(p && p.monedasBase), extra: entero(p && p.extra), monedas: entero(p && p.monedas),
    perlas: entero(p && p.perlas), marco: !!(p && p.marco), ayudas: ayudasDe(p && p.ayudas, tipos) });

  function crea({ red, cuenta, cobrada, paga, guarda, alCobrar = () => {}, tipos = [] }) {
    const enCurso = new Map();   // una sola llamada a la vez por raid: dos pulsaciones no cobran dos veces
    async function mira(raid) {
      const r = await red.estado(raid, [], []);
      if (!r.ok) return Object.freeze({ que: r.error === 'raid_no_existe' ? 'nada' : 'fallo', error: r.error });
      const s = r.datos, firma = s.id + ':' + s.inicio;
      if (!PP_RAID_PREMIOS.porCobrar(s)) return Object.freeze({ que: s.acabada || s.vaciada ? 'nada' : 'jugando' });
      return Object.freeze(cobrada(firma) ? { que: 'nada' } : { que: 'pendiente', raid: s.id, firma });
    }
    async function pide(raid, firma) {
      const r = await red.cobrar(raid);
      const c = cuenta(firma);
      if (!r.ok) {
        const fin = SIN_ARREGLO.includes(r.error);
        if (fin && !c.cobrado) { c.cobrado = true; guarda(); }
        return Object.freeze({ ok: false, error: r.error, fin });
      }
      const premio = limpio(r.datos.premio, tipos);
      if (c.cobrado) return Object.freeze({ ok: true, premio, repetido: true });
      c.cobrado = true;
      paga(premio.monedas, premio.ayudas);
      guarda();
      alCobrar(premio);
      return Object.freeze({ ok: true, premio, repetido: false });
    }
    function cobra(raid, firma) {
      if (!enCurso.has(firma)) enCurso.set(firma, pide(raid, firma).finally(() => enCurso.delete(firma)));
      return enCurso.get(firma);
    }
    return Object.freeze({ mira, cobra });
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_COBRO;
