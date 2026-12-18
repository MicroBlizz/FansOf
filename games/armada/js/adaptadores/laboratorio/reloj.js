// Fans of Armada · adaptador · el RELOJ del laboratorio (tarea 903): por dónde va la reproducción de un turno ya calculado, con pausa,
// paso a paso y velocidad. Puro: recibe los milisegundos que han pasado (no lee la hora) y devuelve el estado nuevo. Un estado es
// { f, velocidad, pausado, cuadros }: f es la fracción del turno (de 0 a 1, la que pinta AR.animacion.vistaEn) y cuadros, cuántos tiene.
'use strict';
AR.reloj = (() => {
  const VELOCIDADES = Object.freeze([0.25, 1, 4]);
  const limita = f => Math.min(1, Math.max(0, f));
  // el cuadro que pinta AR.animacion.vistaEn con la fracción f
  const cuadro = e => Math.max(0, Math.min(e.cuadros - 1, Math.floor(e.f * e.cuadros)));
  // al principio del turno, a ×1 y en marcha
  const nuevo = cuadros => ({ f: 0, velocidad: 1, pausado: false, cuadros: Math.max(1, cuadros) });
  // pasan `ms` milisegundos de un turno que a ×1 dura `duracion`: avanza si no está en pausa
  const avanza = (e, ms, duracion) => (e.pausado ? e : { ...e, f: limita(e.f + ms / duracion * e.velocidad) });
  // en pausa y un cuadro más allá (o más acá con -1). Pasado el último, el turno acaba (f = 1); el medio cuadro deja f lejos del borde
  function paso(e, sentido = 1) {
    const i = cuadro(e) + sentido;
    const f = i >= e.cuadros ? 1 : limita((i + 0.5) / e.cuadros);
    return { ...e, f, pausado: true };
  }
  const pausa = (e, si) => ({ ...e, pausado: Boolean(si) });
  // una de VELOCIDADES; otra cifra no cambia nada
  const velocidad = (e, v) => (VELOCIDADES.includes(v) ? { ...e, velocidad: v } : e);
  // vuelta al principio del turno, con la misma velocidad y pausa
  const repite = e => ({ ...e, f: 0 });
  const acabado = e => e.f >= 1;
  return Object.freeze({ VELOCIDADES, nuevo, avanza, paso, pausa, velocidad, repite, acabado, cuadro });
})();
