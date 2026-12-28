// Fans Of Tapas · dominio · COMPÁS: cuántos segundos dura cada pulso. La canción puede ir acelerando: `cortes` es [[pulso, velocidad]…] y
// desde cada corte se va a esa velocidad (1 es la de la grabación). Puro: solo pasa de pulsos a segundos y al revés.
'use strict';
FT.creaCompas = (dura, cortes = []) => {
  const tramos = [{ p: 0, t: 0, v: 1 }];
  for (const [p, v] of cortes) { const a = tramos[tramos.length - 1]; tramos.push({ p, t: a.t + ((p - a.p) * dura) / a.v, v }); }
  const tramo = (campo, x) => tramos.reduce((u, t) => (x >= t[campo] ? t : u), tramos[0]);
  return {
    cortes,
    en(pulso) { const t = tramo('p', pulso); return t.t + ((pulso - t.p) * dura) / t.v; },
    pulso(segundos) { const t = tramo('t', segundos); return t.p + ((segundos - t.t) * t.v) / dura; },
    velocidad: pulso => tramo('p', pulso).v,
    dura: pulso => dura / tramo('p', pulso).v,
  };
};
