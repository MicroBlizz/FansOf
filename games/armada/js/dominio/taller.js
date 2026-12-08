// Fans of Armada · dominio · TALLER: la nave taller (ADR 350) repara durante la ejecución el blindaje de las naves de su bando que tiene
// cerca: a cada paso, a cada una viva a menos de su radio (ella no se repara a sí misma), su ritmo por segundo, sin pasar del máximo.
// No toca el escudo (se recarga solo) ni el casco (solo en el astillero). Sin azar: va por el id de las naves, no por su orden.
'use strict';
AR.taller = {
  // un paso de reparación de todas las naves taller vivas. Devuelve un suceso por nave reparada en este paso
  // ({ suceso: 'reparacion', t, de, a, puntos })
  repara(naves, dt, t) {
    const vivas = naves.filter(n => n.viva).sort((a, b) => (a.id > b.id) - (a.id < b.id));
    const sucesos = [];
    for (const taller of vivas.filter(n => n.reparacion)) {
      const r = taller.reparacion;
      for (const n of vivas) {
        if (n === taller || n.bando !== taller.bando || AR.geo.dist(taller, n) > r.radio) continue;
        const puntos = n.repara(r.ritmo * dt);
        if (puntos > 0) sucesos.push({ suceso: 'reparacion', t, de: taller.id, a: n.id, puntos });
      }
    }
    return sucesos;
  },
};
