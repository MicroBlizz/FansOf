// Fans Of · /gestion · MONITOR · dominio · DIFICULTAD: el veredicto de UN tramo (color + motivo) según cuántos lo ganan a la primera, cuántos lo dejan a medias
// y cuánto les sobra. Cada regla es una fila de una tabla, por orden de gravedad: la primera que se cumple manda.
'use strict';
MONITOR.tasaPrimero = t => (t.primeros < MONITOR.REGLAS.PRIMEROS_MINIMOS ? t.ganados / t.intentos : t.primeros_ganados / t.primeros);
MONITOR.abandono = t => t.abandonados / t.intentos;
// Las cifras ya calculadas de un tramo, para el veredicto y para la pantalla
// porJugador: intentos de media por cada jugador que empezó el tramo (los reintentos seguidos; Arkioner, 8-12-2026); null si nadie lo empezó aún en el periodo
MONITOR.porJugador = t => (t.primeros > 0 ? t.intentos / t.primeros : null);
MONITOR.medidas = t => ({ tasa: MONITOR.tasaPrimero(t), abandono: MONITOR.abandono(t), margen: t.margen_media ?? 0, porJugador: MONITOR.porJugador(t) });
{
  const R = MONITOR.REGLAS;
  const pocos = m => `Solo el ${MONITOR.pct(m.tasa)} % gana a la primera`;
  const medias = m => `El ${MONITOR.pct(m.abandono)} % lo deja a medias`;
  const sobra = () => 'Casi todos lo pasan a la primera y les sobra mucho';
  const REGLAS_TRAMO = [
    ['rojo', m => m.tasa < R.DIFICIL_ROJO.tasa, pocos],
    ['rojo', m => m.abandono > R.DIFICIL_ROJO.abandono, medias],
    ['rojo', m => m.tasa > R.FACIL_ROJO.tasa && m.margen > R.FACIL_ROJO.margen, sobra],
    ['ambar', m => m.tasa < R.DIFICIL_AMBAR.tasa, pocos],
    ['ambar', m => m.abandono > R.DIFICIL_AMBAR.abandono, medias],
    ['ambar', m => m.tasa > R.FACIL_AMBAR.tasa && m.margen > R.FACIL_AMBAR.margen, sobra],
  ];
  // Color + motivo de una fila de `tramos` del servidor (más sus medidas)
  MONITOR.dificultad = t => {
    const m = t.intentos > 0 ? MONITOR.medidas(t) : null;   // con pocos datos las cifras se enseñan igual, pero no dan color (Arkioner, 8-12-2026)
    if (t.intentos < R.MUESTRA_MINIMA) return { color: 'gris', motivo: `Pocos datos: ${t.intentos} de ${R.MUESTRA_MINIMA} intentos`, medidas: m };
    const regla = REGLAS_TRAMO.find(r => r[1](m));
    return regla ? { color: regla[0], motivo: regla[2](m), medidas: m } : { color: 'verde', motivo: 'La dificultad está en su sitio', medidas: m };
  };
}
