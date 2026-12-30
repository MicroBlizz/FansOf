// Fans of Squish · aplicación · EXCAVAR: en la cocina, el agujero para pasar al siguiente puzle lo hace CrazyBunny. Si está en el puzle, brinca
// al centro; si no, aparece cada vez de una manera: entra derrapando por un lado, sale de debajo del suelo o cae del techo.
'use strict';
(() => {
  const LLEGA = 0.55, DURA = 1.10;   // cuánto tarda en llegar al centro y cuándo acaba de escarbar, en segundos
  let ultima = -1;
  const VIENE = [
    // por un lado: corre, se pasa de largo y vuelve
    (a, u, k) => {
      const m = u.lado, x0 = m < 0 ? u.x0 - 1.4 : u.x1 + 1.4, pasa = u.cx - m * 1.3;
      a.y = u.cy + 0.2; a.x = k < 0.65 ? SQ.mezcla(x0, pasa, SQ.suave(k / 0.65)) : SQ.mezcla(pasa, u.cx, SQ.suave((k - 0.65) / 0.35));
      a.salto = Math.abs(Math.sin(k * 16)) * 0.35; a.gy = m * (k < 0.65 ? 0.25 : -0.5 * (1 - k) / 0.35); a.cara = k < 0.65 ? 'susto' : 'mareo';
    },
    // de debajo del suelo
    (a, u, k) => { [a.x, a.y] = [u.cx, u.cy]; a.s = Math.max(0.001, SQ.suave(SQ.entre((k - 0.35) / 0.4, 0, 1))); a.salto = Math.sin(SQ.entre((k - 0.35) / 0.65, 0, 1) * Math.PI) * 1.6; a.gy = k * 6; a.cara = 'susto'; if (k < 0.6) tierra(u, 0.05); },
    // del techo
    (a, u, k) => { const q = Math.min(1, k / 0.72); [a.x, a.y] = [u.cx, u.cy]; a.salto = (1 - q * q) * 9; a.gy = (1 - q) * 5; a.sy = q < 1 ? 1.15 : 1 - 0.4 * Math.sin((k - 0.72) / 0.28 * Math.PI); a.cara = q < 1 ? 'susto' : 'apre'; },
  ];
  // ya estaba: un brinco desde su sitio
  const brinca = (a, u, k) => { const q = SQ.suave(k); a.x = SQ.mezcla(a.tx, u.cx, q); a.y = SQ.mezcla(a.ty, u.cy, q); a.salto = Math.sin(k * Math.PI) * 2.6; a.gy = q * SQ.TAU; a.cara = 'mimo'; };

  function tierra(u, cada) {
    if (u.t - u.antes < cada) return;
    u.antes = u.t;
    SQ.puertos.escena.terrones(u.cx, u.cy, 3, 4.2);
  }
  function escarba(a, u, k) {
    Object.assign(a, { x: u.cx + Math.sin(u.t * 40) * 0.07, y: u.cy, salto: 0.12 + Math.abs(Math.sin(u.t * 30)) * 0.14, gy: Math.sin(u.t * 34) * 0.42, s: 1, sy: 1, cara: 'mareo' });
    u.agujero = 0.75 * SQ.suave(k); SQ.tiemblaTodo(0.07);
    tierra(u, 0.045);
    if (u.t > u.suena) { u.suena = u.t + 0.09; SQ.puertos.voz.ruido(0.07, 1300, 300, 0.24); }
  }
  // quién escarba y cómo llega. Si viene de fuera, se añade a los que caen
  SQ.preparaCava = (E, u) => {
    let a = E.A.find(b => SQ.especie(b.k) === 'bunny');
    Object.assign(u, { antes: 0, suena: 0, x0: E.x0, x1: E.x1, llega: brinca, dura: DURA });
    if (!a) {
      a = E.todos.find(b => b.k === 'bunny');
      const { azar } = SQ.puertos;
      ultima = (ultima + 1 + Math.floor(azar() * 2)) % 3;   // nunca dos veces seguidas la misma
      Object.assign(u, { llega: VIENE[ultima], lado: azar() < 0.5 ? -1 : 1, prestada: a });
      a.en = [u.cx, u.cy]; SQ.ponGiro(a, 0); a.reset(); a.tx = u.cx; a.ty = u.cy;
      E.A = [...E.A, a];
    }
    u.cava = a;
    SQ.puertos.voz.habla('bunny', 'coge');
  };
  SQ.cava = (E, u) => {
    const a = u.cava;
    if (u.t < LLEGA) u.llega(a, u, u.t / LLEGA); else { escarba(a, u, (u.t - LLEGA) / (DURA - LLEGA)); a.tx = u.cx; a.ty = u.cy; }
    for (const b of E.A) if (b !== a) { b.cara = u.t < LLEGA ? '' : 'susto'; b.salto = u.t < LLEGA ? 0 : Math.abs(Math.sin(u.t * 24 + b.fila)) * 0.10; }
  };
  // la que vino solo a excavar no cabe en el túnel: se queda en el agujero
  SQ.sueltaCava = (E, u) => { if (!u.prestada) return; u.prestada.b.ve(false); E.A = E.A.filter(a => a !== u.prestada); };
})();
