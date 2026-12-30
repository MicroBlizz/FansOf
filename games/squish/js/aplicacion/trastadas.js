// Fans of Squish · aplicación · TRASTADAS: lo que hace cada animal en la cocina del inicio. `t`, segundos que lleva; `c`, sus cosas:
// { x, y, t, antes (el t del cuadro anterior) }. Antes de cada paso el animal vuelve a estar normal (a.limpio()).
'use strict';
(() => {
  const { entre, suave, TAU } = SQ;
  const pasa = (c, cuando) => c.antes < cuando && c.t >= cuando;                  // solo el cuadro en que toca
  const vuelta = (c, dura) => { const n = Math.floor(c.t / dura); return { t: c.t - n * dura, antes: c.antes - n * dura, n }; };
  const rampa = (t, de, a) => suave(entre((t - de) / (a - de), 0, 1));
  const otros = a => SQ.E.A.filter(b => b !== a);

  // se encoge, salta y al caer se aplasta. `alto` en casillas; avisa al tocar el suelo
  function bote(a, q, de, alto, alCaer) {
    const t = q.t - de, aire = 0.34 + alto * 0.22;
    if (t < 0 || t > 0.6 + aire) return;
    if (t < 0.22) { a.sy = 1 - 0.22 * rampa(t, 0, 0.22); return; }
    const k = (t - 0.22) / aire;
    if (k < 1) { a.salto = 4 * alto * k * (1 - k); a.sy = 1.12; return; }
    if (pasa({ t, antes: q.antes - de }, 0.22 + aire)) { a.b.golpe(a.x, a.y, 2.4); if (alCaer) alCaer(); }
    a.sy = 1 - 0.26 * Math.exp(-(t - 0.22 - aire) * 9) * Math.cos((t - 0.22 - aire) * 26);
  }
  function explota(a, q) {
    const { E } = SQ;
    if (q.t < 3) return;
    if (q.t < 5) { const k = rampa(q.t, 3, 5); a.rojo = k; a.s = 1 + 0.24 * k; a.tiembla = k > 0.4; a.cara = 'enfado'; return; }
    if (pasa(q, 5)) {
      E.bums.push({ x: a.x, y: a.y, t: 0, k: 0.62 });
      for (const b of otros(a)) { b.susto = 1; b.brinco = 0.38; }
    }
    a.hollin = 1 - rampa(q.t, 7, 8.6); a.cara = q.t < 7.6 ? 'mareo' : ''; a.estrellas = q.t > 5.5 && q.t < 7.6;
  }
  function tira(a, q) {
    const { E } = SQ, victima = otros(a)[q.n % Math.max(1, otros(a).length)];
    if (!victima) return;
    a.gy = 0.22 * Math.sin(rampa(q.t, 1.6, 2.1) * TAU);
    if (pasa(q, 1.9)) E.tiros.push({ x0: a.x, y0: a.y - 0.3, x1: victima.x, y1: victima.y, t: 0, d: 0.55, tipo: q.n % 3 });
    if (pasa(q, 2.45)) { victima.susto = 0.9; victima.b.golpe(victima.x, victima.y, 2.6); a.contento = 0.8; }
  }
  // se hace invisible, solo quedan los ojos, y aparece un poco más allá
  function desaparece(a, q, c) {
    a.nitidez = 1 - rampa(q.t, 2, 2.6) + rampa(q.t, 4.6, 5.1);
    if (a.nitidez < 0.5) a.cara = 'fantasma';
    const de = q.n % 2 ? 0.35 : -0.35;
    a.x = c.x + SQ.mezcla(de, -de, rampa(q.t, 2.8, 4.2));
  }
  function persigue(a, q) {
    if (q.t < 1.6) return;
    if (q.t < 3.4) { a.gy = TAU * 2 * rampa(q.t, 1.6, 3.4); a.salto = 0.12 * Math.abs(Math.sin(q.t * 14)); return; }
    a.estrellas = q.t < 5; a.cara = a.estrellas ? 'mareo' : '';
  }
  function punto(camino, k) {
    const q = entre(k, 0, 0.9999) * (camino.length - 1), i = Math.floor(q);
    return [0, 1].map(e => SQ.mezcla(camino[i][e], camino[i + 1][e], q - i));
  }
  // baja por un tobogán, da un bote hasta el otro, baja y vuelve a salir arriba
  function resbala(a, c) {
    const q = vuelta(c, 6), { toboganes: [uno, dos] } = SQ.INICIO, acelera = k => k * k * 0.35 + k * 0.65;
    const baja = entre((q.t - 1) / 1.1, 0, 1), bota = entre((q.t - 2.1) / 0.75, 0, 1), sigue = entre((q.t - 2.85) / 1.2, 0, 1);
    const fin = uno[uno.length - 1], sitio = sigue > 0 ? punto(dos, acelera(sigue)) : bota > 0 ? [0, 1].map(e => SQ.mezcla(fin[e], dos[0][e], bota)) : punto(uno, acelera(baja));
    [a.x, a.y] = SQ.enLaCasa(...sitio);
    a.salto = 6 * bota * (1 - bota); a.sy = bota > 0 && bota < 1 ? 1.1 : 1;
    a.s = Math.max(0.001, Math.min(rampa(q.t, 0, 0.35), 1 - rampa(q.t, 4, 4.3)));
    if (baja > 0 && q.t < 4.3) { a.cara = 'mimo'; a.gy = 0.22 * Math.sin(q.t * 9) - (bota > 0 && bota < 1 ? TAU * suave(bota) : 0); }
    if (q.t < 0.1) a.b.pon(a.x, a.y, 0);
    if (pasa(q, 2.1) || pasa(q, 2.85)) a.b.golpe(a.x, a.y, 2.2);
  }
  SQ.TRASTADAS = {
    duerme(a, c) { if (c.despierto > 0) return; a.sueno = 1; a.sy = 1 + 0.045 * Math.sin(c.t * 1.9); },
    baila(a, c) { const q = vuelta(c, 5); if (q.t < 2.6) { a.contento = 0.1; a.gy = 0.2 * Math.sin(q.t * 6.5); } },
    salta(a, c) { bote(a, vuelta(c, 2.8), 1.2, 0.9); },
    rebota(a, c) {
      const q = vuelta(c, 4.4), lado = q.n % 2 ? 1 : -1;
      for (const [de, alto] of [[0.8, 0.7], [1.8, 1], [2.8, 0.7]]) bote(a, q, de, alto);
      a.x = c.x + lado * SQ.mezcla(-0.3, 0.3, rampa(q.t, 1, 3.4));
    },
    pisa(a, c) { bote(a, vuelta(c, 5), 2, 0.8, () => { for (const b of otros(a)) b.brinco = 0.38; SQ.vecinos(a, 2); }); },
    explota: (a, c) => explota(a, vuelta(c, 10)),
    tira: (a, c) => tira(a, vuelta(c, 4.2)),
    desaparece: (a, c) => desaparece(a, vuelta(c, 6), c),
    persigue: (a, c) => persigue(a, vuelta(c, 6)),
    // asomado a la olla: se mete, sale con un bote y se relame
    cocina(a, c) { const q = vuelta(c, 4); bote(a, q, 1.4, 0.45); if (q.t > 2.2 && q.t < 3.2) a.cara = 'mimo'; if (pasa(q, 2.2)) SQ.corazones(a, 2); },
    trepa(a, c) {
      const q = vuelta(c, 7), k = rampa(q.t, 0.6, 2.6) - rampa(q.t, 4.4, 6), sube = (q.t > 0.6 && q.t < 2.6) || (q.t > 4.4 && q.t < 6);
      a.y = c.y - k * 0.95; a.x = c.x - k * 0.12;
      if (sube) a.gy = 0.16 * Math.sin(q.t * 11);
    },
    resbala,
  };
})();
