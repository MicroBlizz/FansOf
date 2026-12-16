// Puertas Giratorias · adaptador · SONIDO: los efectos, hechos por código con el motor de core (tone y noise: sin archivos), uno por
// cada evento de la partida. Provisional hasta que lo haga Yoshi (tarea 881). Sin sonido de core (o sin permiso del navegador) calla.
'use strict';
PG.sonido = (() => {
  const puede = () => typeof tone === 'function' && typeof noise === 'function';
  const SONIDOS = {
    boton: () => tone(520, 620, 0.05, 'square', 0.08),
    entra: () => { noise(0.25, 0.08, 900, 'bandpass'); [880, 1175, 1568].forEach((f, i) => tone(f, f, 0.08, 'triangle', 0.14, 0.05 + i * 0.06)); },
    cuela: () => { [440, 349, 262].forEach((f, i) => tone(f, f * 0.95, 0.14, 'sawtooth', 0.13, i * 0.1)); },
    rebota: () => { tone(300, 900, 0.12, 'square', 0.14); noise(0.08, 0.18, 2400, 'bandpass'); },
    portazo: () => { noise(0.2, 0.3, 300); tone(160, 90, 0.2, 'sawtooth', 0.14); },
    cansado: () => tone(330, 220, 0.3, 'triangle', 0.12),
    noPatada: () => { tone(200, 180, 0.12, 'square', 0.14); tone(160, 150, 0.16, 'square', 0.14, 0.12); },
    patada: e => {
      noise(0.12, 0.4, 200); tone(140, 50, 0.22, 'sine', 0.35); tone(1200, 300, 0.4, 'triangle', 0.06, 0.05);
      e.derribados.forEach((_, i) => noise(0.1, 0.2, 500, 'lowpass', 0.18 + i * 0.07));   // los bolos cayendo
    },
    fase: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.16, 'square', 0.12, i * 0.1)); },
    fin: () => { [784, 659, 523, 392].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.15, i * 0.16)); },
  };
  return {
    toca(nombre, dato) {
      if (!puede() || !SONIDOS[nombre]) return;
      try { SONIDOS[nombre](dato); } catch (e) { console.error(e); }   // un sonido que falla nunca para el juego
    },
  };
})();
