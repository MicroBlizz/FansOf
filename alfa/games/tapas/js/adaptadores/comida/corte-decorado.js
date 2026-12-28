// Fans Of Tapas · adaptador · CORTAR EL DECORADO: cada adorno de la mesa se parte por donde pasa el cuchillo, sus trozos también (trozos.js), y
// al rato sale el adorno entero en su sitio.
'use strict';
FT.creaCorteDecorado = (deco, trozos, reloj) => {
  const adornos = deco.map(o => ({ o, medida: trozos.mide(o), escala: o.scale.x, vuelve: 0, nace: 0 }));
  function vuelveASalir(a) {
    if (!a.o.visible && reloj.t > a.vuelve) { a.o.visible = true; a.nace = reloj.t; }
    if (!a.nace) return;
    const k = Math.min(1, (reloj.t - a.nace) / 0.35);
    a.o.scale.setScalar(a.escala * Math.max(0.001, FT.atras(k)));
    if (k >= 1) a.nace = 0;
  }
  return {
    // corta lo que pille la línea del dedo y devuelve cuántas cosas
    corta(...dedo) {
      const linea = trozos.linea(...dedo), tocados = trozos.corta(linea);
      for (const a of adornos) {
        const p = a.o.visible && !a.nace && trozos.toca(a.medida, linea);
        if (p && trozos.parte(a.o, p, linea, a, 0)) { a.o.visible = false; tocados.push(a); }
      }
      for (const a of tocados) a.vuelve = reloj.t + trozos.dura + 1;
      return tocados.length;
    },
    paso(dt) { trozos.paso(dt); adornos.forEach(vuelveASalir); },
  };
};
