// Fans of Squish · aplicación · LÍOS CON VECINOS: los que echan al suelo a quien tengan pegado (BoomBeaver explota y JunkCoon tira basura).
'use strict';
SQ.pegados = a => SQ.E.A.filter(b => b !== a && b.puesto && SQ.pega(SQ.celdas(a.k, a.puesto), SQ.celdas(b.k, b.puesto)));
// los vecinos vuelan desde donde estaban hasta su sitio del suelo; k de 0 a 1
SQ.echa = (vecinos, desde, k, alto) => vecinos.forEach((v, i) => {
  v.x = SQ.mezcla(desde[i][0], v.en[0], SQ.suave(k)); v.y = SQ.mezcla(desde[i][1], v.en[1], SQ.suave(k)); v.salto = Math.sin(k * Math.PI) * alto;
});
// se hincha, se pone rojo, explota y los vecinos salen volando
SQ.LIOS.beaver = a => {
  const { voz } = SQ.puertos, V = SQ.pegados(a), desde = V.map(v => [v.x, v.y]);
  let fase = 0, pita = 0;
  function seHincha(t) {
    const k = t / 1.35;
    a.cara = 'enfado'; a.s = 1 + 0.42 * k * k + Math.sin(t * 50) * 0.02 * k; a.rojo = k; a.salto = k * 0.25;
    SQ.tiemblaTodo(k * 0.05);
    for (const v of V) { v.cara = 'susto'; v.tiembla = true; }
    if (t > pita) { pita = t + Math.max(0.07, 0.3 - k * 0.24); voz.tono(700 + k * 700, 900 + k * 800, 0.06, 0.10, 'triangle'); }
  }
  function explota() {
    fase = 1; SQ.tiemblaTodo(0.42); SQ.E.bums.push({ x: a.x, y: a.y, t: 0 });
    voz.ruido(0.9, 3000, 60, 0.9); voz.tono(140, 38, 0.6, 0.6);
    V.forEach(SQ.quita); SQ.vecinos(a, 3);
  }
  function caen(q) {
    const k = Math.min(1, q / 0.75);
    Object.assign(a, { rojo: 0, hollin: q > 1.1 ? Math.max(0, 1 - (q - 1.1) / 0.5) : 1, s: 1, salto: 0, cara: 'mareo' });
    SQ.echa(V, desde, k, 2.2);
    V.forEach((v, i) => { v.cara = k < 1 ? 'susto' : 'mareo'; v.gy = k < 1 ? k * Math.PI * 2 * (i % 2 ? 1 : -1) : 0; v.sucio = 1; });
    if (k < 1 || fase > 1) return;
    fase = 2; SQ.tiemblaTodo(0.14); voz.chof();
    for (const v of V) v.b.golpe(v.x, v.y, 3);
  }
  return {
    dur: 3.0,
    empieza() { voz.habla('beaver', 'no'); },
    paso(t) { if (t < 1.35) { seHincha(t); return; } if (!fase) explota(); caen(t - 1.35); },
    acaba() { a.hollin = 0; for (const v of V) v.b.pon(v.x, v.y, 0); },
  };
};
// les tira la basura a los vecinos, que se apartan con asco
SQ.LIOS.coon = a => {
  const { voz } = SQ.puertos, V = SQ.pegados(a), desde = V.map(v => [v.x, v.y]);
  let tiradas = 0, fase = 0;
  function tira(t) {
    const b = V[tiradas % V.length] || a;
    a.cara = 'enfado'; a.gy = Math.sin(t * 16) * 0.12; a.salto = Math.abs(Math.sin(t * 10)) * 0.18;
    if (t > tiradas * 0.2 && tiradas < 6) { SQ.E.tiros.push({ x0: a.x, y0: a.y, x1: b.x, y1: b.y, t: 0, d: 0.42, tipo: tiradas % 3 }); tiradas++; voz.ruido(0.08, 1800, 700, 0.18); }
    for (const v of V) { v.cara = t > 0.4 ? 'apre' : 'susto'; v.sucio = Math.min(1, t); v.tiembla = t > 0.4; }
  }
  function seApartan(k) {
    if (!fase) { fase = 1; V.forEach(SQ.quita); voz.pop(); }
    a.cara = 'mimo'; a.gy = 0; a.salto = 0;
    SQ.echa(V, desde, k, 1.6);
    for (const v of V) { v.tiembla = false; v.cara = 'apre'; v.sucio = 1 - k * 0.6; }
    if (k < 1 || fase > 1) return;
    fase = 2; voz.chof();
    for (const v of V) v.b.golpe(v.x, v.y, 3);
  }
  return {
    dur: 2.7,
    empieza() { voz.habla('coon', 'no'); },
    paso(t) { if (t < 1.3) tira(t); else seApartan(Math.min(1, (t - 1.3) / 0.7)); },
    acaba() { for (const v of V) v.b.pon(v.x, v.y, 0); },
  };
};
