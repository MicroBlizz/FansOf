// Fans of Pop · TRAMOS, las reglas (dominio puro, tarea 545, ADR 289): qué tramo es un nivel del camino, cuánto margen quedó al ganarlo, qué medidas
// se mandan y cuándo algo es «raro». Sin SAVE, reloj, azar, flag ni DOM: lo que devuelve lo manda js/comun/partida/tramos-juego.js a TRAMOS (core/js/sistema/tramos.js).
// El tramo es el número del nivel como lo ve el jugador (desde 1): `n<N>` normal, `d<N>` difícil y `p<N>` pesadilla (SAVE.mejor usa las mismas letras, pero desde 0).
'use strict';
const PP_TRAMOS_R = Object.freeze((() => {
  const finito = n => typeof n === 'number' && isFinite(n);
  const PREFIJO = Object.freeze(['n', 'd', 'p']);   // por dificultad: 0 normal, 1 difícil, 2 pesadilla
  // el tramo de un nivel `d`, o null si no es del camino (el duelo sorpresa `esc`, la práctica de combos `practica` o un nivel sin número)
  function tramoDe(d) {
    if (!d || d.esc || d.practica || !Number.isInteger(d.g) || d.g < 0) return null;
    return PREFIJO[d.dif || 0] + (d.g + 1);   // contado desde 1, como lo ve el jugador (en SAVE.mejor la clave va desde 0)
  }
  // la clave del nivel en SAVE.mejor: el número desde 0, con 'd' delante en difícil y 'p' en pesadilla (la normal va sin letra)
  const claveMejor = d => ['', 'd', 'p'][d.dif || 0] + d.g;
  // si el nivel ya estaba ganado antes de empezar este intento
  const yaGanado = (d, mejor) => !!d && !!mejor && typeof mejor === 'object' && claveMejor(d) in mejor;
  // los toques que sobraron entre los del nivel (0..1, con tres decimales); null si no hay cuenta que hacer (duelos por turnos: sin límite de toques)
  function margen(limite, toques) {
    if (!finito(limite) || !finito(toques) || limite <= 0) return null;
    const m = (limite - toques) / limite;
    return Math.round(Math.max(0, Math.min(1, m)) * 1000) / 1000;
  }
  // las medidas de un intento ganado: solo lo que vale y con nombres del contrato (`^[a-z_]{1,24}$`, números)
  function medidas(dato) {
    const o = dato || {}, m = {};
    if (finito(o.estrellas) && o.estrellas >= 0) m.estrellas = o.estrellas;
    if (o.saltoJefe) m.salto_jefe = 1;
    if (o.siguio) m.siguio = 1;
    if (o.repite) m.repite = 1;   // el nivel ya estaba ganado: el intento no cuenta como primero
    return m;
  }
  // lo que nunca debería pasar al ganar: más toques gastados que los del nivel (el nombre que se manda, o null)
  const raroAlGanar = (limite, toques) => (finito(limite) && finito(toques) && toques > limite ? 'toques_pasados' : null);
  return { tramoDe, claveMejor, yaGanado, margen, medidas, raroAlGanar };
})());
