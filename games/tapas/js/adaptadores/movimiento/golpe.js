// Fans Of Tapas · adaptador · EL GOLPE: cae el cuchillo donde has tocado y el boquerón lo esquiva a su manera, según qué parte del cuerpo iba
// a pisar. Qué toca hacer lo decide FT.esquivaDe; aquí se mide el roce y se mueve todo. `doblado`: a prueba, dobla cola y cabeza.
'use strict';
FT.creaGolpe = ({ postura, cuchillo, particulas, sonido, L, doblado }) => {
  const { cl } = FT, dePie = () => Math.abs(Math.sin(postura.P.yaw)) > 0.85;
  // cuánto le ha rozado el toque (0 a 1) y en qué parte del cuerpo
  function roce(m) {
    const P = postura.P, s = (m.x - P.x) / (L * P.len) + 0.42;
    if (dePie()) return { toca: Math.abs(m.x - P.x) < 1.4, cerca: 1 - Math.abs(m.x - P.x) / 1.9, dePie: true, s };
    return { toca: s > -0.12 && s < 1.15 && m.y > P.y - 1.3, cerca: cl(1 - Math.abs(m.y - P.y) / 1.7), dePie: false, s };
  }
  function clava(x, punta, brinco) {
    cuchillo.clava(x, punta, brinco || postura.haciendo === 'brinco'); particulas.marca(x, punta - 1.4); sonido.toca('corte');
  }
  return {
    clava,
    // m: dónde has tocado, en la mesa. Devuelve el roce
    da(m, zapateado = false) {
      const girando = postura.haciendo === 'pirueta', r = roce(m), g = FT.golpeDe(m.y, postura.P.y, r.dePie);
      const { que, brinco, punta } = FT.esquivaDe({ ...r, ...g, pez: postura.P.y, doblado: doblado && !girando, zapateado, azar: Math.random() });
      // en mitad de una pirueta solo lo cambia el brinco: si no, la hoja lo cruzaría
      if (que && (brinco || !girando)) postura.esquiva[que](que === 'baila' ? m.x : r.s);
      clava(m.x, punta, brinco);
      return r;
    },
  };
};
