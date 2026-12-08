// Fans Of · /gestion · MONITOR · dominio · DIFICULTAD: el veredicto de UN tramo (color + motivo) según cuántos lo ganan a la primera, cuántos lo dejan a medias,
// cuánto les sobra y, si es difícil, cuántos pops les quedan al perder (pocos = un «casi», que no llega a rojo; Arkioner, 8-12-2026). Cada regla es una fila de una tabla, por orden de gravedad: la primera que se cumple manda.
'use strict';
MONITOR.tasaPrimero = t => (t.primeros < MONITOR.REGLAS.PRIMEROS_MINIMOS ? t.ganados / t.intentos : t.primeros_ganados / t.primeros);
MONITOR.abandono = t => t.abandonados / t.intentos;
// Las cifras ya calculadas de un tramo, para el veredicto y para la pantalla
// porJugador: intentos de media por cada jugador que empezó el tramo (los reintentos seguidos; Arkioner, 8-12-2026); null si nadie lo empezó aún en el periodo
MONITOR.porJugador = t => (t.primeros > 0 ? t.intentos / t.primeros : null);
// pagando: de las victorias, la fracción que llegó tras comprar toques (SQL 266); null sin victorias o si el servidor aún no lo manda
MONITOR.pagando = t => (t.ganados > 0 && t.pagados != null ? t.pagados / t.ganados : null);
// quedan: pops que quedan de media al perder, solo si lo midieron bastantes derrotas (MONITOR.REGLAS.CASI.minimo); si no, null
MONITOR.quedan = t => (t.quedan_media != null && (t.quedan_n || 0) >= MONITOR.REGLAS.CASI.minimo ? t.quedan_media : null);
MONITOR.medidas = t => ({ tasa: MONITOR.tasaPrimero(t), abandono: MONITOR.abandono(t), margen: t.margen_media ?? 0, porJugador: MONITOR.porJugador(t),
  pagando: MONITOR.pagando(t), quedan: MONITOR.quedan(t) });
{
  const R = MONITOR.REGLAS;
  const redondo = n => Number(n).toLocaleString('es-ES', { maximumFractionDigits: 1 });
  const casi = m => m.quedan != null && m.quedan <= R.CASI.quedan;
  // difícil: con los pops que quedan al perder dice si es un «casi» (pierden por poco) o si se quedan lejos
  const pocos = m => `Solo el ${MONITOR.pct(m.tasa)} % gana a la primera`
    + (m.quedan == null ? '' : casi(m) ? `, pero pierden por poco (${redondo(m.quedan)} pops)` : ` y al perder les quedan ${redondo(m.quedan)} pops`);
  const medias = m => `El ${MONITOR.pct(m.abandono)} % lo deja a medias`;
  const sobra = () => 'Casi todos lo pasan a la primera y les sobra mucho';
  const REGLAS_TRAMO = [
    ['rojo', m => m.tasa < R.DIFICIL_ROJO.tasa && !casi(m), pocos],   // si pierden por poco es un «casi», no un muro: baja a ámbar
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
