// Fans Of · AMBIENTES (ADR 299): el sonido de un sitio, muy bajito, debajo de su canción (olas, burbujas, pájaros, viento, río, ranas,
// zumbido, cigarras). Cada uno es una función (salida, momento, duración del compás, compás) que el motor llama al empezar cada compás
// (`amb` de la canción, musicStep en core/js/sistema/sonido.js). Las claves son las de las canciones de canciones-1.js y canciones-2.js.
'use strict';
const AMBIENTES = (() => {
  function ruido(out, t, dur, vol, f, tipo, q, sube) {
    const s = AC.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const fl = AC.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q || 0.7;
    const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * (sube || 0.45)); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.05);
  }
  function pio(out, t, f0, f1, dur, vol, onda) {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = onda || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
  }
  const pajaro = (out, t, b) => { if (Math.random() < 0.5) return; const x = t + Math.random() * b * 0.8, f = 2200 + Math.random() * 700; for (let i = 0; i < 2 + (Math.random() * 3 | 0); i++) pio(out, x + i * 0.09, f, f * 1.25, 0.06, 0.018); };
  return Object.freeze({
    jardin: pajaro, prado: pajaro, girasoles: pajaro, huerto: pajaro,
    puente: (out, t, b, bar) => { if (bar % 2 === 0) ruido(out, t, b * 2, 0.035, 420, 'lowpass', 0.6, 0.3); },   // el río bajo el puente
    mirador: (out, t, b, bar) => { if (bar % 2 === 1) ruido(out, t, b * 2, 0.03, 380, 'bandpass', 0.8, 0.5); },   // el viento de arriba
    lavanda: (out, t, b) => { if (Math.random() < 0.5) { const x = t + Math.random() * b * 0.6; for (let i = 0; i < 6; i++) pio(out, x + i * 0.05, 2600, 2500, 0.03, 0.008, 'triangle'); } },   // las cigarras del verano
    playa: (out, t, b, bar) => { if (bar % 2 === 0) ruido(out, t, b * 2, 0.05, 700, 'lowpass', 0.5, 0.4); if (Math.random() < 0.15) { const x = t + b * 0.5; pio(out, x, 1500, 1100, 0.25, 0.015, 'triangle'); pio(out, x + 0.3, 1500, 1050, 0.3, 0.012, 'triangle'); } },
    mar: (out, t, b) => { for (let i = 0; i < 3; i++) if (Math.random() < 0.6) { const x = t + Math.random() * b, f = 300 + Math.random() * 500; pio(out, x, f, f * 2.6, 0.07 + Math.random() * 0.05, 0.03); } },
    nubes: (out, t, b, bar) => { if (bar % 2 === 0) ruido(out, t, b * 2, 0.03, 500, 'bandpass', 0.8, 0.5); },
    molinos: (out, t, b, bar) => { if (bar % 2 === 1) ruido(out, t, b * 2, 0.03, 450, 'bandpass', 0.9, 0.5); },
    sakura: (out, t, b, bar) => { if (bar % 4 === 2) ruido(out, t, b * 2, 0.025, 600, 'bandpass', 0.8, 0.5); },
    lago: (out, t, b) => { if (Math.random() < 0.4) { const x = t + b * (0.3 + Math.random() * 0.5); pio(out, x, 180, 120, 0.09, 0.05, 'triangle'); pio(out, x + 0.14, 190, 125, 0.08, 0.04, 'triangle'); } },
    cascada: (out, t, b, bar) => { if (bar % 2 === 0) ruido(out, t, b * 2, 0.04, 1100, 'bandpass', 0.4, 0.15); },
    colmena: (out, t, b) => { if (Math.random() < 0.35) { const o = AC.createOscillator(), g = AC.createGain(), fl = AC.createBiquadFilter(), x = t + Math.random() * b * 0.5, d = 0.8; o.type = 'sawtooth'; o.frequency.setValueAtTime(210, x); o.frequency.linearRampToValueAtTime(240 + Math.random() * 40, x + d / 2); o.frequency.linearRampToValueAtTime(200, x + d); fl.type = 'lowpass'; fl.frequency.value = 500; g.gain.setValueAtTime(0.0001, x); g.gain.linearRampToValueAtTime(0.03, x + 0.2); g.gain.linearRampToValueAtTime(0.0001, x + d); o.connect(fl); fl.connect(g); g.connect(out); o.start(x); o.stop(x + d + 0.05); } },
  });
})();
