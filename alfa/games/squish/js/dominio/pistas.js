// Fans of Squish · dominio · PISTAS: cuánto cuesta la siguiente. `dadas`, las que ya se han usado en este puzle; `monedas`, las que se tienen.
'use strict';
// { cuesta, paga, anuncio }: si llegan las monedas y si vale un anuncio en su lugar; null si ya no quedan. En el reto, que va al ranking, nunca hay anuncio
SQ.precioPista = (dadas, monedas, reto, precios) => {
  if (dadas >= precios.length) return null;
  const cuesta = precios[dadas], paga = monedas >= cuesta;
  return { cuesta, paga, anuncio: !reto && (dadas > 0 || !paga) };
};
