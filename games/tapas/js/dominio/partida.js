// Fans Of Tapas · dominio · PARTIDA: los puntos y el combo de una canción. No hay vidas: fallar solo rompe el combo. Cada acción devuelve
// lo que ha pasado como eventos con nombre ({ tipo: 'acierto' | 'pirueta' | 'pillado' | 'tajo' }), y quien la usa los dibuja y los hace sonar.
'use strict';
FT.creaPartida = (R, carril, guion) => {
  const s = { puntos: 0, combo: 0, mejor: 0, oles: 0, bien: 0, fallos: 0, tapas: 0, escapadas: 0, repetidos: 0, guindillas: 0, pillado: false };
  const multiplo = () => Math.min(R.combo.maximo, 1 + Math.floor(s.combo / R.combo.paso));

  // suma con el multiplicador de ahora; cada 8 aciertos, pirueta
  function suma(puntos, eventos) {
    s.puntos += Math.round(puntos * multiplo());
    s.combo++;
    s.mejor = Math.max(s.mejor, s.combo);
    if (s.combo % R.combo.paso === 0) eventos.push({ tipo: 'pirueta', sube: s.combo < R.combo.paso * R.combo.maximo });
    return eventos;
  }
  const loPilla = (j, pulso, cerca) => cerca > 0 && j.n === 2 && !s.pillado && s.combo >= R.pillar.combo && guion.enFrase(pulso) > R.pillar.desde && Math.abs(j.error) < R.pillar.margen;

  return {
    estado: s,
    get multiplo() { return multiplo(); },
    // Un toque ya juzgado y acertado; `cerca` va de 0 (lejos del pez) a 1 (rozándolo)
    acierta(j, pulso, cerca) {
      if (loPilla(j, pulso, cerca)) {
        s.pillado = true; s.oles++; s.puntos += R.puntos.pillado; s.combo++; s.mejor = Math.max(s.mejor, s.combo);
        return [{ tipo: 'pillado', puntos: R.puntos.pillado }];
      }
      if (j.n === 2) s.oles++; else s.bien++;
      return suma((j.n === 2 ? R.puntos.clavado : R.puntos.bien) + Math.round(R.puntos.cerca * cerca), [{ tipo: 'acierto', n: j.n }]);
    },
    // repetido: el fallo de una bola que además va a contar como escapada
    falla(repetido = false) { s.fallos++; s.combo = 0; if (repetido) s.repetidos++; },
    pierdeBola(cuantas = 1) { const tenia = s.combo > 0; s.combo = 0; s.escapadas += cuantas; return tenia; },
    quema() { s.guindillas++; s.combo = 0; },   // la guindilla trampa: se pierde el combo
    // barra en espejo: la comida de una marca pequeña, cortada a compás. Vale lo del ritmo y lo de la tapa, y es un solo acierto
    cortaMarca(j) {
      s.tapas++;
      if (j.n === 2) s.oles++; else s.bien++;
      return suma((j.n === 2 ? R.puntos.clavado : R.puntos.bien) + R.puntos.tapa, [{ tipo: 'acierto', n: j.n }]);
    },
    cortaTapa() { s.tapas++; return suma(R.puntos.tapa, []); },
    golpeRedoble() { s.puntos += R.puntos.redoble; },   // zapateado: suma, sin tocar combo ni ritmo
    cortaAdornos(n) { s.puntos += R.puntos.adorno * n; },
    // varias tapas con el mismo dedo sin levantarlo
    tajo(n) { if (n < 2) return []; s.puntos += R.puntos.tajo * n; return [{ tipo: 'tajo', n }]; },
  };
};
