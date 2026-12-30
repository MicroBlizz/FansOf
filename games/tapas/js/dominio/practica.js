// Fans Of Tapas · dominio · PRÁCTICA: enseñar jugando. Paso 0, cortar tres veces con la bola; paso 1, partir dos tapas; y a jugar. Aquí no
// se puede perder. pulso(b, hayTapa) devuelve lo que toca en ese pulso: 'palma', 'fuerte', 'lanza', 'conseguido' o 'acaba'.
'use strict';
// En espejo, los dos cortes también van a compás: en vez de 'lanza', entra una marca de cortar.
FT.creaPractica = (R, carril, espejo = false) => {
  const s = { paso: 0, toques: 0, cortes: 0, fin: 0, siguiente: 0 };
  function ensenaToque(b) {
    if (s.toques >= R.practica.toques) { s.paso = 1; carril.limpia(); s.siguiente = b + 2; }
    else if (b >= 0 && b % 4 === 0) carril.pon(b + R.vista + 1);
    return [];
  }
  function ensenaCorte(b, hayTapa) {
    if (s.cortes >= R.practica.cortes) { s.fin = b + 4; return ['conseguido']; }
    if (espejo) { if (b >= s.siguiente && b % 4 === 0) carril.pon(b + R.vista + 1, true); return []; }
    if (b < s.siguiente || hayTapa) return [];
    s.siguiente = b + 3;
    return ['lanza'];
  }
  return {
    estado: s,
    get faltan() { return s.paso ? { hechos: s.cortes, total: R.practica.cortes } : { hechos: s.toques, total: R.practica.toques }; },
    toca() { if (!s.paso) s.toques++; },
    corta() { if (s.paso) s.cortes++; },
    pulso(b, hayTapa) {
      if (s.fin) return b >= s.fin ? ['acaba'] : [];
      return [(b + 1) % 4 === 2 ? 'fuerte' : 'palma', ...(s.paso ? ensenaCorte(b, hayTapa) : ensenaToque(b))];
    },
  };
};
