// Fans of Squish · aplicación · MUEVE: lo que avanza en cada cuadro, en orden. `dt`, segundos desde el anterior (0,04 como mucho).
'use strict';
(() => {
  function tablero(E, dt) {
    const { tab } = E;
    tab.t = (tab.t || 0) + dt;
    if (E.escena === 'juego' || E.escena === 'fiesta') { const q = Math.min(1, tab.t / 0.45); tab.s = q < 1 ? 1 - Math.pow(1 - q, 3) * Math.cos(q * 7) : 1; } else if (E.escena === 'tunel' && E.tun && !E.tun.fase) tab.s = 1;
  }
  function cae(a, dt) {
    a.cae += dt;
    if (a.cae <= 0) return;
    const k = Math.min(1, a.cae / 0.36);
    a.b.ve(true);
    a.y = a.en[1] - (1 - k * k) * (a.en[1] + 2); a.salto = 0.6 * (1 - k); a.cara = k < 1 ? 'susto' : '';
    if (k < 1) return;
    delete a.cae;
    a.salto = 0; a.y = a.en[1]; a.brinco = 0.26;
    a.b.golpe(a.x, a.y, 3); SQ.puertos.voz.tono(230 + a.fila * 30, 80, 0.14, 0.22);
  }
  function entrada(E, dt) {
    if (E.entrada > 0) E.entrada -= dt;
    E.iris = Math.min(1, E.iris + dt / 0.4);
    for (const a of E.A) if (a.cae !== undefined) cae(a, dt);
  }
  // cuánto lleva sin tocar nada: la mano de ayuda sale sola
  function espera(E, dt) {
    if (E.escena === 'juego' && !E.suj && SQ.libre()) { E.mano.quieto += dt; E.mano.t += dt; } else E.mano.t = 0;
  }
  const fijos = E => E.lio || E.tun || E.vuelos.length;   // en un lío, en el túnel o volando, el cuerpo va clavado a su sitio
  SQ.mueveCuerpo = (a, dt) => {
    const { E } = SQ, N = Math.max(1, Math.round(dt * 200)), feliz = a.contento > 0, asusta = a.susto > 0 || a.nocabe, redondea = v => Math.round(v * 20) / 20;
    if (fijos(E)) a.b.pon(a.x, a.y, a.ang); else for (let i = 0; i < N; i++) a.b.paso(dt / N, a.x, a.y, a.ang, a.tira);
    a.b.pinta({ rojo: redondea(a.rojo), hollin: redondea(Math.max(a.hollin, a.sucio * 0.45)), nitidez: redondea(a.nitidez) });
    // en el suelo esperan a la talla que quepa; en la mano o puestos, a la suya
    const haciaElTablero = E.vuelos.some(v => v.a === a && v.y < E.OY + E.puzle.R);
    const suelto = E.escena === 'juego' && !a.puesto && !haciaElTablero && !(E.suj && E.suj.a === a && E.suj.modo === 'lleva');
    a.talla += ((suelto ? E.talla : 1) - a.talla) * Math.min(1, dt * 14);
    const brinca = a.brinco > 0 ? Math.abs(Math.sin(a.brinco / 0.4 * Math.PI)) * 0.45 : 0, baila = feliz ? Math.abs(Math.sin(E.tau * 6.5 + a.fila * 0.7)) * 0.35 : 0;
    a.b.huesos({
      dt, tau: E.tau, alza: a.alza, mira: a.mira, mimo: a.mimo, lado: a.lado, baila: feliz, tiembla: asusta || a.tiembla, susto: asusta, tapa: a.nocabe,
      vx: a.vx, vy: a.vy, cx: a.x, cy: a.y, fase: a.fila * 1.7, tic: a.tic, s: a.s * a.talla, sy: a.sy, gy: a.gy + Math.sin(E.tau * 7 + a.fila) * 0.09 * Math.min(1.6, a.mareado || 0), bota: a.salto + brinca + baila,
    });
  };
  const viven = (lista, dt, dura) => lista.filter(q => (q.t += dt) < (dura || q.d));
  SQ.mueveEfectos = dt => {
    const { E } = SQ;
    for (const q of E.charcos) q.t += dt;
    E.part = viven(E.part, dt, 1.3); E.tiros = viven(E.tiros, dt); E.humos = viven(E.humos, dt, 0.9); E.bums = viven(E.bums, dt, 1.15);
  };
  function tiembla(E, dt) {
    SQ.puertos.escena.tiembla(E.tiembla);
    E.tiembla *= Math.pow(0.02, dt);
    if (E.tiembla < 0.004) E.tiembla = 0;
  }
  // segundos de juego de verdad (no los de `dt`, que se recorta si el móvil va justo); medio segundo como mucho por cuadro, para no contar las pausas
  function cronometra(E) {
    const t = SQ.puertos.ahora();
    if (E.escena === 'juego' && E.entrada <= 0 && E.marca) E.crono += Math.min(0.5, (t - E.marca) / 1000);
    E.marca = t;
  }
  SQ.mueve = dt => {
    const { E } = SQ, { voz, escena } = SQ.puertos;
    E.tau += dt;
    cronometra(E);
    if (E.escena === 'inicio') { SQ.sigueCasa(dt); return; }
    if (E.escena === 'foto') return;
    SQ.sigueLio(dt); SQ.sigueVuelos(dt); SQ.sigueTunel(dt);
    tablero(E, dt); entrada(E, dt); SQ.sigueFiesta(dt); espera(E, dt);
    SQ.sigueHuerto(dt);
    for (const a of E.A) { SQ.siente(a, dt); SQ.sigueGiro(a, dt); }
    voz.ronronea(E.suj && E.suj.modo !== 'lleva' ? E.suj.a.mimo : 0, E.suj ? E.suj.a.d : '');
    for (const a of E.A) SQ.mueveCuerpo(a, dt);
    SQ.mueveEfectos(dt);
    escena.charcos(E.charcos); escena.agujero(E.tun); escena.anima(dt, E.tab);
    tiembla(E, dt);
  };
})();
