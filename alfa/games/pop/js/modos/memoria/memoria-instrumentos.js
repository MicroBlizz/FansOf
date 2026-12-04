// Fans of Pop · MEMORIA, LOS INSTRUMENTOS (tarea #141 fase 1): cada mundo suena con el suyo, hecho por código como la caja de música
// de siempre (js/comun/dibujo/sonidos.js): solo ondas suaves (seno y triángulo) con su envolvente, cortas y bonitas. Cada instrumento es una lista de
// parciales (el formato, en core/js/serie/musica-mundos/instrumentos.js). Qué instrumento tiene cada mundo lo dice PP_CFG.memoria.instrumentos.
'use strict';
const PP_INSTRUMENTOS = INSTRUMENTOS;   // los instrumentos están en core (core/js/serie/musica-mundos/instrumentos.js, ADR 299): cualquier juego puede usarlos
// toca la nota f (Hz) con el instrumento id, al volumen vol
function ppInstrumento(id, f, vol = 0.13) {
  if (!AC || sonidoApagado()) return;
  const I = PP_INSTRUMENTOS[id] || PP_INSTRUMENTOS.cajita, t = AC.currentTime + 0.01;
  let out = ppSalida(1);
  if (I.filtro) { const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = I.filtro; fl.connect(out); out = fl; }
  for (const [m, v, d, onda] of I.parciales) ppParcial(out, I, f * m, vol * v, d, onda, t);
}
// un parcial: una onda con su ataque, su caída y, si el instrumento lo pide, su deslizamiento y su vibrato
function ppParcial(out, I, f, v, d, onda, t) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = onda;
  o.frequency.setValueAtTime(f * (I.desliza || 1), t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
  if (I.vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = I.vib; lg.gain.value = f * 0.006; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + 0.05); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + I.ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02);
}
