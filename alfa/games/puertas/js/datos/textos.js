// Puertas Giratorias · datos · TEXTOS: los rangos del portero según los puntos y los titulares del periódico del final (El Boletín del
// Portero). Se escriben en español y la pantalla los pasa por tr() al enseñarlos (el inglés está en idioma/en.js).
'use strict';
PG.RANGOS = PG.congela([
  { desde: 0, nombre: 'Becario de la puerta' },
  { desde: 4000, nombre: 'Portero de discoteca' },
  { desde: 10000, nombre: 'Jefe de seguridad' },
  { desde: 20000, nombre: 'Guardián de la democracia' },
]);
PG.rangoDe = puntos => PG.RANGOS.filter(r => puntos >= r.desde).at(-1);
PG.TITULARES = PG.congela({
  despedido: 'DESPEDIDO: el portero deja pasar a todos los jetas',
  legislatura: 'FIN DE LA LEGISLATURA: el portero aguanta hasta el final',
});
