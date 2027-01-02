// Fans Of · LA PÁGINA DE JUEGOS · lleva cada tarjeta de juegos/index.html a su grupo (ADR 102 y 104): favoritos, prototipos o archivo. Los grupos no se ven (portada-catalogo.css):
// sus tarjetas son los datos del catálogo y de las fichas, y el texto que leen los buscadores. Usa GRUPOS (biblioteca/grupos.js).
//   colocar(tarjetas)     al cargar; recolocar(tarjetas), las que /gestion cambió después de colocar (portada-juegos.js).
//   destacar(votos)       guarda los puntos que llegan del servidor para quien los pida: alVotos(fn) llama a fn con ellos (ya, si ya llegaron).
'use strict';
const AGRUPAR = (() => {
  const SITIO = { favoritos: 'lista-favoritos', prototipos: 'lista-prototipos', archivo: 'lista-archivo' };
  const rejillaDe = s => document.querySelector(`#${SITIO[GRUPOS.de(s.dataset.tipo, 'favorito' in s.dataset)]} .rejilla`);
  const colocar = tarjetas => { for (const s of tarjetas) rejillaDe(s).append(s); };
  let votos = null; const oyentes = [];
  const alVotos = fn => { if (votos) fn(votos); else oyentes.push(fn); };
  const destacar = datos => { votos = datos; oyentes.splice(0).forEach(fn => fn(datos)); };
  return Object.freeze({ colocar, recolocar: colocar, destacar, alVotos });
})();
