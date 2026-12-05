// Fans Of · /gestion · MONITOR · dominio · CAÍDA: en los tramos numerados de una misma serie (n1, n2…; d1…), si al tramo N+1 llegan menos de la mitad de jugadores que al N
// (se cuentan los `primeros`, un jugador una vez: los reintentos no valen; con N con muestra), ahí se deja de jugar: el aviso (ámbar) cuelga del tramo N+1, donde se pierde a la gente.
'use strict';
// Devuelve { [tramo N+1]: { color, motivo, de, a } } con los avisos de un juego (filas de `tramos` ya juntas, una por tramo)
MONITOR.caida = tramos => {
  const R = MONITOR.REGLAS;
  const porNombre = new Map(tramos.map(t => [t.tramo, t]));
  const avisos = {};
  for (const t of tramos) {
    const m = /^([a-z]+)(\d+)$/.exec(t.tramo);
    const sig = m && porNombre.get(m[1] + (Number(m[2]) + 1));
    if (sig && t.primeros >= R.MUESTRA_MINIMA && sig.primeros < R.CAIDA * t.primeros) {
      avisos[sig.tramo] = { color: 'ambar', motivo: `Aquí se deja de jugar: pasa de ${t.primeros} a ${sig.primeros} jugadores`, de: t.primeros, a: sig.primeros };
    }
  }
  return avisos;
};
