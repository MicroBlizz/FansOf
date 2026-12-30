// Fans of Squish · adaptador · VOCES: los ruiditos de los animales y los efectos, por código. Provisionales: los definitivos los graban ellos.
'use strict';
SQ.creaVoz = () => {
  let ac = null,
    sal = null;
  const arranca = () => {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      ac = new C();
      sal = ac.createDynamicsCompressor();
      const g = ac.createGain();
      g.gain.value = 0.8;
      sal.connect(g);
      g.connect(ac.destination);
    }
    if (ac.state !== 'running') ac.resume();
  };
  // tipo de voz: tono, onda y como se abre la boca (dos formantes de inicio a fin)
  const V = {
    bunny: { f: 880, o: 'triangle', a: [500, 1500], b: [380, 2600], d: 0.24 },
    sq1: { f: 1180, o: 'triangle', a: [600, 1900], b: [420, 3000], d: 0.1, n: 3 },
    sq2: { f: 1040, o: 'triangle', a: [600, 1900], b: [420, 2900], d: 0.11, n: 2 },
    fox: { f: 470, o: 'triangle', a: [320, 1000], b: [620, 1500], d: 0.3 },
    beaver: { f: 330, o: 'triangle', a: [380, 900], b: [300, 1300], d: 0.17, n: 2 },
    meer: { f: 720, o: 'triangle', a: [420, 1300], b: [600, 2100], d: 0.26 },
    coon: { f: 400, o: 'triangle', a: [350, 1100], b: [560, 1700], d: 0.12, n: 3 },
    cow: { f: 190, o: 'triangle', a: [260, 700], b: [420, 1000], d: 0.55 },
  };
  function silaba(t, v, f0, f1, dur, vol) {
    const o = ac.createOscillator(),
      g = ac.createGain(),
      s = ac.createOscillator(),
      sg = ac.createGain();
    o.type = v.o;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.55);
    o.frequency.exponentialRampToValueAtTime(f1 * 0.86, t + dur);
    s.frequency.value = 7 + Math.random() * 2;
    sg.gain.value = f0 * 0.022;
    s.connect(sg);
    sg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.035, dur * 0.3));
    g.gain.setValueAtTime(vol * 0.85, t + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    for (let i = 0; i < 2; i++) {
      const b = ac.createBiquadFilter();
      b.type = 'bandpass';
      b.Q.value = i ? 5 : 2.4;
      b.frequency.setValueAtTime(v.a[i], t);
      b.frequency.linearRampToValueAtTime(v.b[i], t + dur * 0.7);
      const k = ac.createGain();
      k.gain.value = i ? 0.9 : 1.5;
      o.connect(b);
      b.connect(k);
      k.connect(g);
    }
    const lp = ac.createGain();
    lp.gain.value = 0.55;
    o.connect(lp);
    lp.connect(g);
    g.connect(sal);
    o.start(t);
    s.start(t);
    o.stop(t + dur + 0.05);
    s.stop(t + dur + 0.05);
  }
  function tono(f0, f1, dur, vol, onda = 'sine', ret = 0) {
    if (!ac) return;
    const t = ac.currentTime + ret,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = onda;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g);
    g.connect(sal);
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  // soplido corto: explosion, agua, caida
  function ruido(dur, f0, f1, vol, ret = 0) {
    if (!ac) return;
    const n = Math.round(ac.sampleRate * dur),
      b = ac.createBuffer(1, n, ac.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
    const t = ac.currentTime + ret,
      s = ac.createBufferSource(),
      l = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = b;
    l.type = 'lowpass';
    l.frequency.setValueAtTime(f0, t);
    l.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.value = vol;
    s.connect(l);
    l.connect(g);
    g.connect(sal);
    s.start(t);
  }
  // ronroneo: soplo grave que late 24 veces por segundo y respira despacio
  let ron = null;
  function ronronea(k, quien) {
    const tono = TONO[quien] || 1;
    if (!ac) return;
    if (!ron) {
      if (k < 0.05) return;
      const n = ac.sampleRate * 2,
        b = ac.createBuffer(1, n, ac.sampleRate),
        d = b.getChannelData(0);
      let q = 0;
      for (let i = 0; i < n; i++) {
        q = q * 0.93 + (Math.random() * 2 - 1) * 0.07;
        const t = i / ac.sampleRate,
          f = (t * 24) % 1;
        d[i] = q * 7 * Math.exp(-f * 5.5) * (0.62 + 0.38 * Math.sin(Math.PI * t));
      }
      const s = ac.createBufferSource();
      s.buffer = b;
      s.loop = true;
      const l = ac.createBiquadFilter();
      l.type = 'lowpass';
      l.frequency.value = 620;
      const g = ac.createGain();
      g.gain.value = 0;
      s.connect(l);
      l.connect(g);
      g.connect(sal);
      s.start();
      ron = { s, l, g };
    }
    ron.g.gain.setTargetAtTime(k * 0.55, ac.currentTime, 0.12);
    ron.s.playbackRate.setTargetAtTime(tono, ac.currentTime, 0.1);
  }
  const TONO = { cow: 0.72, sq1: 1.35, sq2: 1.3, bunny: 1.2, beaver: 1.05, fox: 0.95 };
  function habla(q, modo) {
    if (!ac) return;
    const v = V[SQ.ANIMALES[q].voz || q],
      t = ac.currentTime + 0.005,
      al = 1 + (Math.random() - 0.5) * 0.16;
    if (modo === 'mimo') {
      const n = v.n || 1;
      for (let i = 0; i < n; i++) silaba(t + i * v.d * 1.05, v, v.f * al * (1 + i * 0.07), v.f * al * (1.18 + i * 0.08), v.d * 1.15, 0.1);
    } else if (modo === 'coge') silaba(t, v, v.f * al, v.f * al * 1.45, v.d * 0.8, 0.12);
    else if (modo === 'no') {
      silaba(t, v, v.f * al * 1.15, v.f * al * 0.85, v.d * 0.7, 0.15);
      silaba(t + v.d * 0.8, v, v.f * al, v.f * al * 0.7, v.d * 0.9, 0.15);
    } else if (modo === 'bien') {
      silaba(t, v, v.f * al, v.f * al * 1.1, v.d * 0.55, 0.16);
      silaba(t + v.d * 0.65, v, v.f * al * 1.25, v.f * al * 1.5, v.d * 0.9, 0.17);
    }
  }
  return {
    arranca,
    habla,
    ctx: () => ac,
    tono,
    ruido,
    ronronea,
    pop: () => tono(260, 620, 0.09, 0.22),
    chof: () => {
      tono(210, 75, 0.16, 0.34);
      tono(520, 240, 0.07, 0.09, 'triangle', 0.02);
    },
    giro: () => {
      tono(330, 560, 0.11, 0.16);
      tono(480, 760, 0.1, 0.1, 'sine', 0.06);
    },
    campana: i => tono(660 * Math.pow(1.122, [0, 4, 7, 12][i % 4]), 662 * Math.pow(1.122, [0, 4, 7, 12][i % 4]), 0.35, 0.12, 'triangle'),
  };
};
