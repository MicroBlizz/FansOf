// Fans of Squish · aplicación · LÍOS de uno en uno: cuando un animal no tiene lo que quiere, monta el número una sola vez por puzle. Cada lío
// dice cuánto dura, qué pasa al empezar, en cada instante t y al acabar. Los que se llevan a los vecinos por delante, en lios-vecinos.js.
'use strict';
SQ.LIOS = {};
SQ.quita = a => { a.puesto = null; a.mal = a.bien = false; };
SQ.otroDe = a => SQ.E.A.find(b => b !== a && SQ.especie(b.k) === SQ.especie(a.k)) || a;
SQ.tiemblaTodo = v => { SQ.E.tiembla = Math.max(SQ.E.tiembla, v); };
SQ.charco = a => { const q = SQ.E.charcos.find(c => c.t > 5) || SQ.E.charcos[0]; q.t = 0; q.a = a; };

// sale rebotando por toda la habitación y acaba despatarrado en el suelo
SQ.LIOS.bunny = a => {
  const { voz } = SQ.puertos, P = [[a.x, a.y], [5.0, 3.0], [1.1, 5.6], [4.9, 7.6], [1.2, 9.6], [3.6, 6.4], a.en], D = 0.36, CAE = (P.length - 1) * D;
  let n = 0;
  const bote = () => { voz.tono(300, 760, 0.13, 0.22); voz.ruido(0.10, 900, 200, 0.25); a.b.golpe(a.x, a.y, 3); SQ.vecinos(a, 1.5); };
  function rebota(t) {
    const i = Math.min(P.length - 2, Math.floor(t / D)), k = Math.min(1, (t - i * D) / D);
    a.x = SQ.mezcla(P[i][0], P[i + 1][0], k); a.y = SQ.mezcla(P[i][1], P[i + 1][1], k);
    a.salto = Math.sin(k * Math.PI) * 1.5; a.gy = t * 7; a.s = 1 + Math.sin(k * Math.PI) * 0.08;
    if (i > n) { n = i; bote(); }
  }
  function despatarrado(q) {
    if (n < 99) { n = 99; bote(); SQ.tiemblaTodo(0.16); }
    [a.x, a.y] = a.en;
    a.salto = 0; a.gy = Math.max(0, 0.5 - q) * 0.5; a.sy = 1 - 0.45 * Math.exp(-q * 7); a.s = 1 + 0.12 * Math.exp(-q * 7); a.estrellas = true;
  }
  return {
    dur: P.length * D + 0.75,
    empieza() { SQ.quita(a); voz.habla('bunny', 'no'); },
    paso(t) { a.cara = 'mareo'; if (t < CAE) rebota(t); else despatarrado(t - CAE); },
    acaba() { a.b.pon(a.x, a.y, 0); },
  };
};
// las dos lloran a chorros y dejan un charco
SQ.LIOS.sq = a => {
  const { voz } = SQ.puertos, o = SQ.otroDe(a);
  let n = 0;
  return {
    dur: 2.7,
    empieza() { SQ.charco(a); SQ.charco(o); },
    paso(t) {
      for (const q of [a, o]) { q.cara = 'lloro'; q.chorros = t > 0.2 && t < 2.5; q.salto = Math.abs(Math.sin(t * 14 + q.fila)) * 0.05; }
      if (t > n * 0.42) { n++; voz.habla(n % 2 ? 'sq1' : 'sq2', 'no'); voz.ruido(0.3, 2600, 1200, 0.05); }
    },
    acaba() {},
  };
};
// desaparece: solo quedan los ojos y la sonrisa
SQ.LIOS.fox = a => {
  const { voz } = SQ.puertos;
  let n = 0;
  const seVe = t => (t < 0.5 ? 1 - t / 0.5 : t < 2.5 ? 0 : (t - 2.5) / 0.5);
  return {
    dur: 3.1,
    empieza() { voz.tono(900, 240, 0.5, 0.14); },
    paso(t) {
      const k = seVe(t);
      a.nitidez = Math.min(1, k); a.cara = k < 0.6 ? 'fantasma' : 'enfado'; a.salto = k < 0.2 ? Math.sin(t * 5) * 0.10 + 0.12 : 0;
      if (t > 0.8 && !n) { n = 1; voz.habla('fox', 'mimo'); }
      if (t > 2.5 && n < 2) { n = 2; voz.tono(300, 900, 0.4, 0.12); }
    },
    acaba() { a.nitidez = 1; },
  };
};
// echa de menos su armadura
SQ.LIOS.vaca = a => {
  const { voz } = SQ.puertos;
  let n = 0;
  return {
    dur: 2.6,
    empieza() { SQ.charco(a); },
    paso(t) {
      a.cara = 'lloro'; a.chorros = t > 0.2 && t < 2.4; a.salto = Math.abs(Math.sin(t * 12)) * 0.05;
      if (t > n * 0.6) { n++; voz.habla('cow', 'no'); voz.ruido(0.3, 2600, 1200, 0.05); }
    },
    acaba() {},
  };
};
// sin pared detrás se siente vigilado: bomba de humo y al suelo
SQ.LIOS.huron = a => {
  const { voz } = SQ.puertos;
  let n = 0;
  const humo = (dur, f, vol) => { SQ.E.humos.push({ x: a.x, y: a.y, t: 0 }); voz.ruido(dur, f, 200, vol); };
  return {
    dur: 2.3,
    empieza() { voz.habla('coon', 'no'); },
    paso(t) {
      if (t < 0.6) { a.cara = 'susto'; a.tiembla = true; return; }
      if (!n) { n = 1; humo(0.5, 2400, 0.5); SQ.quita(a); a.tiembla = false; }
      if (t < 1.2) { a.nitidez = 0; a.cara = 'cerr'; return; }
      if (n < 2) { n = 2; [a.x, a.y] = a.en; a.b.pon(a.x, a.y, 0); humo(0.4, 2000, 0.4); }
      a.nitidez = Math.min(1, (t - 1.2) / 0.3); a.cara = 'mareo';
    },
    acaba() { a.nitidez = 1; },
  };
};
// no se ven: se ponen a aullar
SQ.LIOS.perro = a => {
  const o = SQ.otroDe(a);
  let n = 0;
  return {
    dur: 2.6,
    empieza() {},
    paso(t) {
      for (const q of [a, o]) { q.cara = 'lloro'; q.chorros = t > 0.7 && t < 2.3; q.gy = Math.sin(t * 5 + q.fila) * 0.10; q.salto = Math.abs(Math.sin(t * 5 + q.fila)) * 0.14; }
      if (t > n * 0.65) { n++; SQ.puertos.voz.tono(n % 2 ? 420 : 360, n % 2 ? 760 : 640, 0.5, 0.16, 'triangle'); }
    },
    acaba() {},
  };
};
