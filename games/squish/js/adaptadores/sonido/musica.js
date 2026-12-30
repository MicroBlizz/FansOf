// Fans of Squish · adaptador · MÚSICA: la charanga en cinco pistas que suenan a la vez: la base siempre, y las demás entran con cada animal contento.
'use strict';
SQ.creaMusica = ruta => {
  const N = 5,
    ENTRA = (4 * 60) / 148,
    DURA = (96 * 60) / 148,
    VOL = 0.42;
  let ac = null,
    g = [],
    general = null,
    quiero = [1, 0, 0, 0, 0],
    si = true,
    cargando = null,
    fallo = '';
  async function carga() {
    const b = await Promise.all(
      [...Array(N).keys()].map(async i => {
        const r = await fetch(ruta(i));
        if (!r.ok) throw new Error('pista ' + i + ': ' + r.status);
        return ac.decodeAudioData(await r.arrayBuffer());
      }),
    );
    general = ac.createGain();
    general.gain.value = si ? VOL : 0;
    general.connect(ac.destination);
    const t = ac.currentTime + 0.08;
    b.forEach((x, i) => {
      const s = ac.createBufferSource();
      s.buffer = x;
      s.loop = true;
      s.loopStart = ENTRA;
      s.loopEnd = ENTRA + DURA;
      g[i] = ac.createGain();
      g[i].gain.value = quiero[i];
      s.connect(g[i]);
      g[i].connect(general);
      s.start(t);
    });
  }
  function arranca(c) {
    if (!c || cargando) return;
    ac = c;
    cargando = carga().catch(e => {
      fallo = e.message;
      console.warn('Squish: sin música: ' + fallo);
    });
  }
  // de 0 a 1: que parte de los animales esta contenta
  function llena(k) {
    const n = Math.round(k * (N - 1));
    quiero = quiero.map((_, i) => (i <= n ? 1 : 0));
    g.forEach((x, i) => x.gain.setTargetAtTime(quiero[i], ac.currentTime, 0.1));
  }
  function suena(v) {
    si = v;
    if (general) general.gain.setTargetAtTime(v ? VOL : 0, ac.currentTime, 0.08);
  }
  return {
    arranca,
    llena,
    suena,
    get si() {
      return si;
    },
    get fallo() {
      return fallo;
    },
  };
};
