// Fans Of Tapas · dominio · PREMIOS: los jamones (de 0 a 3) que gana una partida y qué dificultades y qué
// cuchillos abre. Puro. `ganados` es siempre { idDeNivel: jamones }.
'use strict';
FT.jamonesDe = (s, bolas, R) => {
  const nota = (s.oles + s.bien * R.premio.bien - s.fallos * R.premio.fallo) / bolas;   // 1 sería clavarlas todas
  return R.premio.notas.filter(n => nota >= n).length;
};
FT.superado = (id, ganados, R) => (ganados[id] || 0) >= R.premio.abre;
FT.nivelAbierto = (i, ganados, R) => i === 0 || FT.superado(FT.NIVELES[i - 1].id, ganados, R);   // el primero, siempre
// las barras del ritmo (a prueba): como los cuchillos, se ganan superando dificultades
FT.ESTILOS_BARRA = Object.freeze([{ id: 'madera', nombre: 'Madera' }, { id: 'azulejo', nombre: 'Azulejo', supera: 'facil' }, { id: 'manton', nombre: 'Mantón', supera: 'normal' }]);
FT.barrasGanadas = (ganados, R) => FT.ESTILOS_BARRA.filter(b => !b.supera || FT.superado(b.supera, ganados, R));
FT.cuchillosGanados = (ganados, R) => FT.CUCHILLOS.filter(c => !c.supera || FT.superado(c.supera, ganados, R));

// el % de ritmo: de todo lo que había que acertar o se ha intentado, cuánto ha ido a compás (un Bien cuenta lo que en los jamones)
FT.ritmoDe = (s, R) => {
  const total = s.oles + s.bien + s.fallos + s.escapadas - (s.repetidos || 0);
  return total ? Math.round((100 * (s.oles + R.premio.bien * s.bien)) / total) : 100;
};
