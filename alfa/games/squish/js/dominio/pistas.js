// Fans of Squish · dominio · PISTAS: cuánto cuesta la siguiente. `dadas`, las que ya se han usado en este puzle; `monedas`, las que se tienen.
'use strict';
// { cuesta, paga, anuncio }: si llegan las monedas y si vale un anuncio en su lugar. No hay tope: pasada la tabla, cada una cuesta el doble que la
// anterior. En el reto, que va al ranking, nunca hay anuncio y solo están las de la tabla (null: ya no quedan)
SQ.precioPista = (dadas, monedas, reto, precios) => {
  if (reto && dadas >= precios.length) return null;
  const ultima = precios.length - 1, cuesta = dadas <= ultima ? precios[dadas] : precios[ultima] * 2 ** (dadas - ultima), paga = monedas >= cuesta;
  return { cuesta, paga, anuncio: !reto && (dadas > 0 || !paga) };
};
