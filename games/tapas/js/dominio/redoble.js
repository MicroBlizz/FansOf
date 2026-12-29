// Fans Of Tapas · dominio · ZAPATEADO: los tramos en que se toca lo más rápido que se pueda. Cuenta los golpes, con un mínimo de tiempo
// entre dos para que no valga un pulsador automático. Puro: el pulso y los segundos llegan de fuera.
'use strict';
FT.creaRedoble = (ventanas, entre) => {
  const s = { activo: null, golpes: 0, ultimo: -Infinity };
  return {
    estado: s,
    // con cada imagen: 'empieza', 'acaba' o null
    paso(pulso) {
      const v = ventanas.find(q => pulso >= q.desde && pulso < q.hasta) || null;
      if (v === s.activo) return null;
      s.activo = v;
      if (!v) return 'acaba';
      s.golpes = 0; s.ultimo = -Infinity;
      return 'empieza';
    },
    golpea(segundos) {
      if (!s.activo || segundos - s.ultimo < entre) return false;
      s.ultimo = segundos; s.golpes++;
      return true;
    },
    // ¿acaba de terminar uno? En ese momento los golpes de más no son fallos
    recien: pulso => ventanas.some(v => pulso >= v.hasta && pulso < v.hasta + 1.5),
    // de 1 a 0: lo que queda del tramo
    queda: pulso => (s.activo ? FT.cl((s.activo.hasta - pulso) / (s.activo.hasta - s.activo.desde), 0, 1) : 0),
  };
};
