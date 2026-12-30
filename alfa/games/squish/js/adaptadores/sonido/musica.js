// Fans of Squish · adaptador · MÚSICA: cada habitación tiene su canción, en cinco pistas que suenan a la vez: la base siempre, y las demás
// entran con cada animal contento. Las dos duran lo mismo y van al mismo compás. La de una habitación no se baja hasta que se entra.
'use strict';
SQ.creaMusica = ruta => {
  const N = 5, ENTRA = (4 * 60) / 148, DURA = (96 * 60) / 148, VOL = 0.42, PRISA = 1.3;
  const salas = {};   // las que ya se han pedido: { mando, pistas: [{ s, g }] }
  let ac = null, general = null, sala = 'cocina', llenas = 0, si = true, fallo = '';
  const hasta = (parametro, valor, tarda) => parametro.setTargetAtTime(valor, ac.currentTime, tarda);

  async function baja(cual, i) {
    const r = await fetch(ruta(cual, i));
    if (!r.ok) throw new Error(cual + ' ' + i + ': ' + r.status);
    return ac.decodeAudioData(await r.arrayBuffer());
  }
  function pista(buffer, i, mando, cuando) {
    const s = ac.createBufferSource(), g = ac.createGain();
    Object.assign(s, { buffer, loop: true, loopStart: ENTRA, loopEnd: ENTRA + DURA });
    g.gain.value = i <= llenas ? 1 : 0;
    s.connect(g); g.connect(mando); s.start(cuando);
    return { s, g };
  }
  async function trae(cual) {
    const sonidos = await Promise.all(Array.from({ length: N }, (_, i) => baja(cual, i))), mando = ac.createGain(), cuando = ac.currentTime + 0.08;
    mando.gain.value = 0; mando.connect(general);
    salas[cual] = { mando, pistas: sonidos.map((b, i) => pista(b, i, mando, cuando)) };
    mezcla();
  }
  // se oye solo la de esta habitación; mientras se baja, sigue la que hubiera
  function mezcla() {
    if (!salas[sala] || !salas[sala].mando) return;
    for (const [cual, q] of Object.entries(salas)) if (q.mando) hasta(q.mando.gain, cual === sala ? 1 : 0, 0.15);
  }
  function pide(cual) {
    if (!ac || salas[cual]) return;
    salas[cual] = {};
    trae(cual).catch(e => { delete salas[cual]; fallo = e.message; console.warn('Squish: sin música: ' + fallo); });
  }
  return {
    arranca(c) {
      if (!c || ac) return;
      ac = c; general = ac.createGain(); general.gain.value = si ? VOL : 0; general.connect(ac.destination);
      pide(sala);
    },
    // cambia a la canción de esa habitación
    entra(cual) { sala = cual; pide(cual); if (ac) mezcla(); },
    // de 0 a 1: qué parte de los animales está contenta
    llena(k) {
      llenas = Math.round(k * (N - 1));
      for (const { pistas = [] } of Object.values(salas)) pistas.forEach((q, i) => hasta(q.g.gain, i <= llenas ? 1 : 0, 0.1));
    },
    // por el túnel del huerto, la canción se acelera
    prisa(v) { for (const { pistas = [] } of Object.values(salas)) for (const q of pistas) hasta(q.s.playbackRate, v ? PRISA : 1, v ? 0.5 : 0.08); },
    suena(v) { si = v; if (general) hasta(general.gain, v ? VOL : 0, 0.08); },
    get si() { return si; },
    get fallo() { return fallo; },
  };
};
