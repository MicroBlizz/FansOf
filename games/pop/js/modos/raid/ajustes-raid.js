// Fans of Pop · AJUSTES DE LA RAID (tarea 656, ADR 266): las cifras de las REGLAS 3 de la raid (los pops salpicados y su bloque de prueba;
// docs/pop/tarea-656/diseno.md). Van aparte de js/comun/partida/ajustes.js, que ya no cabe, y se cuelgan de PP_CFG.raid como el resto. Se ajustan jugando.
// El `cada` de los tipos de trozo (y el hielo, el código 5) sigue siendo PP_CFG.raid.reglas2.tipos.cada.
'use strict';
PP_CFG.raid.reglas3 = Object.freeze({
  // pops salpicados: casillas sueltas que al reventar hacen algo (js/modos/raid/dominio/pops.js). `lado` = el del tablero, `alcance` = hasta dónde llegan
  // pétalo, molinillo y cohete, `concha` = toques que gana quien revienta una concha. Los tipos van por orden: su código es su posición (1 a 5).
  // 524 de cada uno y 262 conchas: 1 de cada 500 y de cada 1.000 casillas
  pops: Object.freeze({
    lado: 512, alcance: 4, concha: 1,
    tipos: Object.freeze([
      Object.freeze({ tipo: 'burbujeante', cantidad: 524 }), Object.freeze({ tipo: 'petalo', cantidad: 524 }), Object.freeze({ tipo: 'molinillo', cantidad: 524 }),
      Object.freeze({ tipo: 'cohete', cantidad: 524 }), Object.freeze({ tipo: 'concha', cantidad: 262 })]),
  }),
  // la raid de prueba: sus pops caen en su bloque de 48 x 48, con estas cantidades (en el orden de los tipos)
  prueba: Object.freeze({ pops: Object.freeze({ zona: Object.freeze({ x: 232, y: 232, lado: 48 }), cantidades: Object.freeze([12, 12, 12, 12, 6]) }) }),
});
