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
// la frase del periódico sobre los colores pateados (PG.masPateados); {colores} son los nombres de PG.NOMBRES_TRAJE, ya traducidos
PG.FRASES_COLORES = PG.congela({
  nadie: 'Hoy no has pateado a nadie. Sospechoso.',
  uno: 'Tu traje favorito para patear: el {colores}.',
  empate: 'Empate a patadas entre el {colores}.',
  todos: 'Has pateado a todos los colores por igual. Ejemplar.',
});
// la frase del periódico a partir de las patadas por color (stats.colores), ya traducida
PG.fraseColores = colores => {
  const r = PG.masPateados(colores);
  return tr(PG.FRASES_COLORES[r.tipo], { colores: r.colores.map(i => tr(PG.NOMBRES_TRAJE[i])).join(tr(' y el ')) });
};
