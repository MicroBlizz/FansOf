// Fans of Pop · BOLA DE NIEVE, el CANTO (tarea 1024): el Muñeco de Nieve canta «Carol of the Bells» hecho por código, como los demás
// sonidos de Pop, y alegre: voces que cantan «la, la» con un carillón encima, un bajo saltarín, cascabeles en cada medio tiempo y un «tachán».
// Las notas salen de bola-nieve-reglas.js. Mientras canta, la música del nivel baja.
'use strict';
const PP_BOLA_CANTO = (() => {
  // dónde resuena cada vocal (Hz): sus dos formantes
  const VOCALES = Object.freeze({ i: [320, 2300], a: [800, 1250], o: [480, 920] });
  let libre = 0;   // hasta cuándo está cantando: otra bola mientras tanto no lo empieza de nuevo
  // la onda de una voz que canta `vocal` en la nota hz: armónicos que caen, más fuertes junto a los formantes
  function onda(hz, vocal) {
    const [f1, f2] = VOCALES[vocal], n = 24, re = new Float32Array(n), im = new Float32Array(n);
    const res = (h, f, ancho) => 1 / (1 + ((h - f) / ancho) ** 2);
    for (let k = 1; k < n; k++) { const h = hz * k; im[k] = (0.12 + res(h, f1, 130) + 0.6 * res(h, f2, 220)) / k ** 0.7; }
    return AC.createPeriodicWave(re, im);
  }
  function voz(out, n, t0, vol, cents) {
    const t = t0 + n.t, fin = t + n.dur, o = AC.createOscillator(), g = AC.createGain(), v = AC.createOscillator(), gv = AC.createGain();
    o.setPeriodicWave(onda(n.hz, n.vocal)); o.frequency.value = n.hz; o.detune.value = cents;
    v.frequency.value = 5.6; gv.gain.value = 14; v.connect(gv); gv.connect(o.detune);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.035);
    g.gain.setValueAtTime(vol, Math.max(t + 0.04, fin - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, fin + 0.07);
    o.connect(g); g.connect(out); o.start(t); v.start(t); o.stop(fin + 0.1); v.stop(fin + 0.1);
  }
  // un cascabel: tres pitiditos agudos muy cortos y flojos
  function cascabel(cuando, vol) { [5274, 6272, 7040].forEach((hz, k) => ppCampana(hz, cuando + k * 0.008, vol, 0.09)); }
  // agenda la canción desde dentro de `cuando` segundos, con las voces hacia `out`
  function agenda(out, cuando = 0.02) {
    const R = PP_BOLA_REGLAS, t0 = AC.currentTime + cuando;
    for (const n of R.notas) {
      const corta = { ...n, dur: n.dur * 0.72 };   // picadas: saltan
      for (const c of [-5, 5]) voz(out, corta, t0, 0.075, c);
      ppCampana(n.hz * 4, cuando + n.t, 0.035, 0.22);   // el carillón
    }
    for (const n of R.coro) voz(out, n, t0, 0.045, 0);
    R.BAJOS.forEach((hz, c) => {
      const t = cuando + R.ENTRA + c * 3 * R.PULSO;
      ppCampana(hz, t, 0.12, 0.28);
      for (const k of [1, 2]) for (const a of R.ACORDES[c]) ppCampana(a, t + k * R.PULSO, 0.035, 0.16);
    });
    for (let k = 0; k < R.bolitas.length * 2; k++) cascabel(cuando + R.ENTRA + k * R.PULSO / 2, k % 2 ? 0.008 : 0.016);
    [783.99, 987.77, 1174.66, 1567.98].forEach((hz, k) => ppCampana(hz, cuando + R.FIN_CANTO + k * 0.07, 0.11, 0.9));
    cascabel(cuando + R.FIN_CANTO + 0.28, 0.03);
  }
  function canta() {
    if (!AC || sonidoApagado() || AC.currentTime < libre) return;
    const t0 = AC.currentTime + 0.02;
    libre = t0 + PP_BOLA_REGLAS.FIN_CANTO;
    agenda(ppSalida(1));
    if (M.bus) { M.bus.gain.setTargetAtTime(volMusica() * 0.15, t0, 0.1); M.bus.gain.setTargetAtTime(volMusica(), libre + 0.4, 0.35); }
  }
  return Object.freeze({ VOCALES, agenda, canta });
})();
