// Fans Of Tapas · dominio · VIGÍA DEL SONIDO: la canción es el reloj de la partida, así que si el audio se para hay que saberlo. Puro: cada
// imagen se le dice si el motor está en marcha y por qué segundo va.
'use strict';
FT.creaVigia = (quieta = 0.12, parada = 0.5) => {
  let ultimo = null, quieto = 0;
  return {
    paso(dt, enMarcha, segundo) {
      quieto = enMarcha && segundo !== ultimo ? 0 : quieto + dt;
      ultimo = segundo;
    },
    get quieto() { return quieto > quieta; },   // no avanzar el compás: el audio no corre
    get parado() { return quieto > parada; },   // lleva así un rato: hay que pedir un toque
  };
};
