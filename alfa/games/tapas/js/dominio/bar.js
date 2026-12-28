// Fans Of Tapas · dominio · BAR: el nombre del bar (las mismas letras y largos que acepta el servidor, servidor/354-tapas-ranking.sql; las
// palabras feas solo las mira él), las estrellas de una partida y qué reseña le toca a un bar. Puro.
'use strict';
FT.BAR = FT.congela({ minimo: 3, maximo: 18, logos: 10 });
FT.nombreDeBar = texto => {
  const n = String(texto || '').replace(/[^\p{L}\p{N} _.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, FT.BAR.maximo).trim();
  return n.length >= FT.BAR.minimo ? n : null;
};
FT.estrellasDe = jamones => 2 + jamones;
// siempre la misma para el mismo bar y el mismo `vez`; `nota` es la media de estrellas. Con `usadas` (las ya puestas en esa pizarra) salta
// a la siguiente libre, para que no se repita ninguna
FT.resenaDe = (nombre, nota, vez = 0, usadas = new Set()) => {
  const estrellas = FT.cl(Math.round(nota), 2, 5), suyas = FT.RESENAS.filter(r => r[0] === estrellas);
  const semilla = [...nombre].reduce((a, l) => a + l.codePointAt(0), vez);
  let i = semilla % suyas.length;
  for (let k = 1; k < suyas.length && usadas.has(suyas[i][2]); k++) i = (i + 1) % suyas.length;
  const [, autor, texto] = suyas[i];
  usadas.add(texto);
  return { estrellas, autor, texto };
};
