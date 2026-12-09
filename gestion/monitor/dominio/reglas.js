// Fans Of · /gestion · MONITOR · dominio · REGLAS: las cifras del semáforo (ADR 289), congeladas y en un solo sitio. Colores: gris (sin muestra), verde, ámbar y rojo.
'use strict';
MONITOR.COLORES = Object.freeze(['gris', 'verde', 'ambar', 'rojo']); // de menos a más grave: la posición es la gravedad
MONITOR.REGLAS = Object.freeze({
  MUESTRA_MINIMA: 20,          // intentos de un tramo por debajo de los cuales no se opina (gris)
  PRIMEROS_MINIMOS: 10,        // con menos «primeros» se usa ganados / intentos
  DIFICIL_ROJO: Object.freeze({ tasa: 0.30, abandono: 0.15 }),
  DIFICIL_AMBAR: Object.freeze({ tasa: 0.45, abandono: 0.08 }),
  FACIL_ROJO: Object.freeze({ tasa: 0.95, margen: 0.5 }),
  FACIL_AMBAR: Object.freeze({ tasa: 0.90, margen: 0.4 }),
  CASI: Object.freeze({ quedan: 3, minimo: 5 }),   // pierden por poco: de media quedan 3 pops o menos al perder (con 5 derrotas que lo midan como mínimo)
  CAIDA: 0.5,                  // el tramo siguiente tiene menos de esta fracción de intentos del anterior
  ERRORES_AMBAR: 2, ERRORES_ROJO: 3, ERRORES_MINIMOS_ROJO: 5, ERRORES_MINIMOS_AMBAR: 2, DIAS_BASE: 7,
  RAROS_DIAS: 7, RAROS_ROJO: 10,
});
// El peor de una lista de colores (gris si no hay ninguno)
MONITOR.peorColor = colores => colores.reduce((a, c) => (MONITOR.COLORES.indexOf(c) > MONITOR.COLORES.indexOf(a) ? c : a), 'gris');
// Porcentaje redondeado de una fracción
MONITOR.pct = x => Math.round(x * 100);
