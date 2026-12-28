// Fans Of Tapas · dominio · PREMIOS: los jamones (de 0 a 3) que gana una partida y qué dificultades y qué
// cuchillos abre. Puro. `ganados` es siempre { idDeNivel: jamones }.
'use strict';
FT.jamonesDe = (s, bolas, R) => {
  const nota = (s.oles + s.bien * R.premio.bien - s.fallos * R.premio.fallo) / bolas;   // 1 sería clavarlas todas
  return R.premio.notas.filter(n => nota >= n).length;
};
FT.superado = (id, ganados, R) => (ganados[id] || 0) >= R.premio.abre;
FT.nivelAbierto = (i, ganados, R) => i === 0 || FT.superado(FT.NIVELES[i - 1].id, ganados, R);   // el primero, siempre
FT.cuchillosGanados = (ganados, R) => FT.CUCHILLOS.filter(c => !c.supera || FT.superado(c.supera, ganados, R));
