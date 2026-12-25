// Fans of Pop · EL VÍDEO DE LA MEJOR JUGADA (tarea 962, ADR 464), las reglas: qué jugada del nivel merece vídeo y cuándo pasa cada cosa al
// repetirla. Una jugada es un toque tuyo y los saltos de amigos que le siguen. Dominio puro: sin reloj, DOM ni partida guardada.
'use strict';
const PP_VIDEO_REGLAS = (() => {
  // burbujas reventadas o resquebrajadas a partir de las cuales hay vídeo; y los tiempos del clip (ms)
  const MINIMO = 5, ANTES = 1500, DESPUES = 2500;
  // la jugada que empieza con tu toque en la burbuja `i`; `tablero`: copia de cómo estaba justo antes
  const empieza = (tablero, i, golpes, ms) => ({ tablero, inicio: ms, puntos: golpes, eventos: [{ ms: 0, i, salto: null }] });
  // un amigo cae en la burbuja `i`: `salto` = { id, hueco, dur } (dur: segundos de vuelo)
  function salto(jugada, i, golpes, ms, datos) {
    jugada.puntos += golpes;
    jugada.eventos.push({ ms: ms - jugada.inicio, i, salto: datos });
    return jugada;
  }
  // ¿el tablero (`arriba`: sus burbujas) sigue como lo dejó la jugada? Si no, lo ha cambiado algo que no se repite (martillo, bomba, místico…)
  const sigue = (jugada, arriba) => !!jugada && jugada.arriba === String(arriba);
  const mejor = (actual, nueva) => (nueva && nueva.puntos >= MINIMO && (!actual || nueva.puntos > actual.puntos) ? nueva : actual);
  // cuándo pasa cada cosa dentro del clip: el vuelo de un amigo sale `dur` antes de caer (nunca antes del primer toque)
  function guion(jugada) {
    const pasos = [];
    for (const e of jugada.eventos) {
      const cae = ANTES + e.ms;
      if (e.salto) pasos.push({ ms: Math.max(ANTES, cae - e.salto.dur * 1000), tipo: 'vuelo', evento: e });
      pasos.push({ ms: cae, tipo: 'toque', evento: e });
    }
    pasos.sort((a, b) => a.ms - b.ms);
    return { pasos, dura: pasos[pasos.length - 1].ms + DESPUES };
  }
  // de los formatos que se comparten mejor a los que peor; `admite` es MediaRecorder.isTypeSupported
  const FORMATOS = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
  const formato = admite => FORMATOS.find(f => admite(f)) || '';
  const nombre = tipo => 'fans-of-pop.' + (tipo.startsWith('video/mp4') ? 'mp4' : 'webm');
  return { MINIMO, ANTES, DESPUES, empieza, salto, sigue, mejor, guion, formato, nombre };
})();
if (typeof module !== 'undefined') module.exports = PP_VIDEO_REGLAS;
