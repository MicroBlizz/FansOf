// Fans of Pop · TRAMOS, las reglas (dominio puro, tarea 545, ADR 289): qué tramo es un nivel del camino, cuánto margen (y cuántos toques) sobró al ganarlo, cuántas burbujas quedaban al perderlo, qué medidas
// se mandan y cuándo algo es «raro». Sin SAVE, reloj, azar, flag ni DOM: lo que devuelve lo manda js/comun/partida/tramos-juego.js a TRAMOS (core/js/sistema/tramos.js).
// El tramo es el número del nivel como lo ve el jugador (desde 1): `n<N>` normal, `d<N>` difícil y `p<N>` pesadilla (SAVE.mejor usa las mismas letras, pero desde 0).
// El duelo por un compañero escondido va aparte, por la rareza del compañero (que es lo que fija su dificultad): `ayudante-comun`, `-raro`, `-epico`, `-legendario`,
// con el nivel donde salió como medida `nivel` (Arkioner, 8-12: «hay que ver los niveles de ayudantes separados de su nivel»).
'use strict';
const PP_TRAMOS_R = Object.freeze((() => {
  const finito = n => typeof n === 'number' && isFinite(n);
  const PREFIJO = Object.freeze(['n', 'd', 'p']);   // por dificultad: 0 normal, 1 difícil, 2 pesadilla
  const RAREZA = Object.freeze({ c: 'comun', r: 'raro', e: 'epico', l: 'legendario' });   // las de PP_COMP.RAREZAS, sin tildes (el tramo es ^[a-z0-9_.-]+$)
  const delCamino = d => Number.isInteger(d.g) && d.g >= 0;
  // el tramo de un nivel `d`, o null si no cuenta (la práctica de combos `practica`, un nivel sin número o un duelo sorpresa sin rareza conocida)
  function tramoDe(d) {
    if (!d || d.practica || !delCamino(d)) return null;
    if (d.esc) return RAREZA[d.esc.rar] ? 'ayudante-' + RAREZA[d.esc.rar] : null;   // el duelo sorpresa: aparte de su nivel
    return PREFIJO[d.dif || 0] + (d.g + 1);   // contado desde 1, como lo ve el jugador (en SAVE.mejor la clave va desde 0)
  }
  // lo que un duelo sorpresa manda además: el nivel donde salió y si era por un repetido
  const extraDe = d => (d && d.esc && delCamino(d) ? { nivel: d.g + 1, repetido: d.esc.repetido ? 1 : 0 } : {});
  // la clave del nivel en SAVE.mejor: el número desde 0, con 'd' delante en difícil y 'p' en pesadilla (la normal va sin letra)
  const claveMejor = d => ['', 'd', 'p'][d.dif || 0] + d.g;
  // si el nivel ya estaba ganado antes de empezar este intento (un duelo sorpresa nunca: es otro tramo)
  const yaGanado = (d, mejor) => !!d && !d.esc && !!mejor && typeof mejor === 'object' && claveMejor(d) in mejor;
  // los toques que sobraron entre los del nivel (0..1, con tres decimales); null si no hay cuenta que hacer (duelos por turnos: sin límite de toques)
  function margen(limite, toques) {
    if (!finito(limite) || !finito(toques) || limite <= 0) return null;
    const m = (limite - toques) / limite;
    return Math.round(Math.max(0, Math.min(1, m)) * 1000) / 1000;
  }
  // los toques que sobraron al ganar, en número (los que sale a pagar la fiesta de toques); null sin cuenta que hacer
  const sobran = (limite, toques) => (finito(limite) && finito(toques) && limite > 0 ? Math.max(0, Math.floor(limite - toques)) : null);
  // las burbujas que quedaban por reventar (levantadas y dentro del tablero) al perder; null sin tablero
  function quedan(up, mask) {
    if (!up || !mask || typeof up.length !== 'number') return null;
    let q = 0; for (let i = 0; i < up.length; i++) if (mask[i] && up[i]) q++;
    return q;
  }
  const entero = n => Number.isInteger(n) && n >= 0;
  // las medidas de un intento: solo lo que vale y con nombres del contrato (`^[a-z_]{1,24}$`, números)
  function medidas(dato) {
    const o = dato || {}, m = {};
    if (finito(o.estrellas) && o.estrellas >= 0) m.estrellas = o.estrellas;
    if (o.saltoJefe) m.salto_jefe = 1;
    if (o.siguio) m.siguio = 1;
    if (o.repite) m.repite = 1;   // el nivel ya estaba ganado: el intento no cuenta como primero
    if (Number.isInteger(o.nivel) && o.nivel > 0) m.nivel = o.nivel;   // duelo sorpresa: el nivel donde salió
    if (o.repetido) m.repetido = 1;
    if (entero(o.sobran)) m.sobran = o.sobran;   // al ganar: toques que sobraron (Arkioner, 8-12)
    if (entero(o.quedan)) m.quedan = o.quedan;   // al perder: burbujas que quedaban por reventar
    return m;
  }
  // lo que nunca debería pasar al ganar: más toques gastados que los del nivel (el nombre que se manda, o null)
  const raroAlGanar = (limite, toques) => (finito(limite) && finito(toques) && toques > limite ? 'toques_pasados' : null);
  return { tramoDe, extraDe, claveMejor, yaGanado, margen, sobran, quedan, medidas, raroAlGanar };
})());
