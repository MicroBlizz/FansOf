// Fans of Pop · EL SONIDO DEL COMBO, uno por dibujo del letrero (tarea 428; Pepins eligió las tres versiones el 04-12-2026,
// hechas por código porque Yoshi no estaba): gomita = «gominola que rebota», nube = «nube de algodón», pegatina = «pegatina pegada».
// Qué dibujo toca lo dice PP_COMBO_LETRERO.estilo (js/comun/combos/combo-letrero-reglas.js) y todos suben de tono con el combo, como
// el arpegio de antes. Usa las piezas kawaii de js/comun/dibujo/sonidos.js (ppCampana, PP_NOTAS) y suena con SFX.ppCombo.
'use strict';
const PP_COMBO_SONIDO = (() => {
  // la nota de salida sube con el combo hasta x7 (la misma cuenta que el arpegio de antes)
  const nota = (n, mas = 0) => PP_NOTAS[Math.min(PP_NOTAS.length - 1, Math.min(6, Math.max(1, n - 1)) + mas)];
  // un tono suave que se desliza por `curva` ([segundos, Hz]...)
  function tono(curva, vol, dur, cuando = 0) {
    if (!AC || sonidoApagado()) return;
    const t = AC.currentTime + 0.01 + cuando, o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(curva[0][1], t);
    for (const [dt, f] of curva.slice(1)) o.frequency.exponentialRampToValueAtTime(f, t + dt);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  // un soplo de aire muy bajito: ruido filtrado que sube de f0 a f1
  function soplo(dur, vol, f0, f1) {
    if (!AC || sonidoApagado() || !noiseBuf) return;
    const t = AC.currentTime + 0.01, s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; s.loop = true; fl.type = 'bandpass'; fl.Q.value = 2.5;
    fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.03);
  }
  const POR_DIBUJO = Object.freeze({
    // dos botes blanditos que suben (el segundo más agudo) y un ding
    gomita: n => {
      const f = nota(n) / 2;
      [[0, 1], [0.11, 1.5]].forEach(([c, m]) => tono([[0, f * m * 0.6], [0.05, f * m * 1.35], [0.1, f * m]], 0.13, 0.16, c));
      ppCampana(nota(n, 3), 0.2, 0.06, 0.25);
    },
    // un soplo de aire y tres notas que flotan con su eco
    nube: n => {
      soplo(0.45, 0.05, 800, 2400);
      [0, 2, 4].forEach((s, k) => { ppCampana(nota(n, s), 0.04 + k * 0.08, 0.07, 0.55); ppCampana(nota(n, s), 0.2 + k * 0.08, 0.025, 0.5); });
    },
    // un «pap» de pegar y un destello de cuatro campanitas rápidas
    pegatina: n => {
      const f = nota(n) * 0.75;
      tono([[0, f * 0.55], [0.05, f * 1.7]], 0.12, 0.1);
      [3, 4, 5, 6].forEach((s, k) => ppCampana(nota(n, s), 0.07 + k * 0.03, 0.05, 0.22));
    },
  });
  const suena = (n = 2) => POR_DIBUJO[PP_COMBO_LETRERO.estilo(n)](n);
  return Object.freeze({ nota, suena, dibujos: Object.keys(POR_DIBUJO) });
})();
Object.assign(SFX, { ppCombo: PP_COMBO_SONIDO.suena });
