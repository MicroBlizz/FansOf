// Fans of Armada · dominio · MANIOBRA: lo que una nave puede hacer con sus motores. De la masa y la propulsión de su casco salen la
// aceleración en cada dirección (principal hacia delante, lateral de lado, retro hacia atrás) y el giro (el giroscopio con la ayuda de
// la propulsión lateral). Cuanto más pesa la nave, menos acelera y menos gira. Funciones puras.
'use strict';
AR.maniobra = {
  MOTORES: ['principal', 'retro', 'lateral', 'giroscopio'],
  // Resultado: { empuje: { delante, lado, atras }, giro } del casco, o 'maniobra-invalida' (masa o algún motor que no sea mayor que cero)
  de(def, mov) {
    const p = def.propulsion || {};
    const cifras = [def.masa, ...AR.maniobra.MOTORES.map(m => p[m])];
    if (!cifras.every(n => Number.isFinite(n) && n > 0)) return AR.error('maniobra-invalida', { masa: def.masa, propulsion: p });
    const empuje = Object.freeze({ delante: p.principal / def.masa, lado: p.lateral / def.masa, atras: p.retro / def.masa });
    return AR.ok(Object.freeze({ empuje, giro: (p.giroscopio + mov.ayudaLateral * p.lateral) / def.masa }));
  },
  // la aceleración que rinde la nave al empujar en una dirección que forma ese ángulo con la proa: la de delante, la de lado o la de
  // atrás, repartidas de forma continua entre medias
  hacia(relativo, empuje) {
    const a = Math.abs(relativo);
    if (a <= 90) return empuje.delante + (empuje.lado - empuje.delante) * a / 90;
    return empuje.lado + (empuje.atras - empuje.lado) * (a - 90) / 90;
  },
  // con cuánta aceleración se puede contar para frenar venga como venga la nave: la peor entre la lateral y la de atrás
  freno: empuje => Math.min(empuje.lado, empuje.atras),
};
