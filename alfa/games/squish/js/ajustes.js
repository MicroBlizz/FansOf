// Fans of Squish · AJUSTES: lo que core necesita saber del juego y las cifras de la partida. El dominio las recibe, nunca las lee por su cuenta.
'use strict';
const AJUSTES = {
  id: 'squish',               // para core: la partida y la cuenta (de invitado) en la nube, que hacen falta para el ranking
  nombre: 'Fans of Squish',
  guardado: 'fof-squish-v1',  // la clave de lo guardado en este navegador
  sinEtiquetaPrototipo: true, // no tiene ficha en la biblioteca y tapaba el inicio (ADR 493)
  sinFeedback: true,          // la pestaña de comentarios de core necesita cuenta: en el prototipo no sale
};
AJUSTES.reglas = SQ.congela({
  monedas: 120,               // con las que se empieza
  pistas: [60, 120, 240],     // lo que cuesta cada una en el mismo puzle (luego, el doble cada vez); desde la segunda vale un anuncio. En el reto, tres como mucho
  premio: [0, 10, 15, 20],    // monedas por 1, 2 y 3 estrellas
  racha: { paso: 2, tope: 10 },   // cada puzle seguido con 3 estrellas suma 2 monedas más, hasta 20
  reto: { vidas: 3, base: 4, cada: 5 },   // corazones, monedas de la primera ronda y cada cuántas se gana un corazón
  huerto: { abre: 80 },       // estrellas de la cocina que hacen falta para entrar
});
