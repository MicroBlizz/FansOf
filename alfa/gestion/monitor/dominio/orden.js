// Fans Of · /gestion · MONITOR · dominio · ORDEN: el orden natural de los tramos (n2 antes que n10) y de las versiones (0.6.9 antes que 0.6.17).
// Los tramos de Pop van por series: normales (n), difíciles (d) y pesadillas (p), cada una aparte y en ese orden; lo demás, al final.
'use strict';
{
  const colador = new Intl.Collator('es', { numeric: true });
  const SERIES = ['n', 'd', 'p'];
  MONITOR.compararNatural = (a, b) => colador.compare(String(a), String(b));
  // Serie de un tramo: la letra de delante si lleva número (n12 → n), si no el nombre entero
  MONITOR.serie = tramo => (/^([a-z]+)\d+$/.exec(tramo) || [, tramo])[1];
  const rango = tramo => { const i = SERIES.indexOf(MONITOR.serie(tramo)); return i < 0 ? SERIES.length : i; };
  MONITOR.compararTramos = (a, b) => (rango(a) - rango(b)) || MONITOR.compararNatural(a, b);
}
