// Fans Of Tapas · adaptador · SONIDO: la canción en dos pistas (la base y las palmas, que suben con el combo), el remate de palmas y los
// olés de las piruetas y los efectos hechos con código. También es el reloj de la partida: el compás sale del tiempo del audio, no del de la pantalla,
// y así la música y las bolas nunca se separan. Lleva su propio motor y no el de core, que solo sabe tocar notas.
'use strict';
FT.creaSonido = (ruta, segundosPulso) => {
  const HUECO_MP3 = 0.0119, MUDO = 0.001;   // lo que el mp3 añade por delante de la primera nota
  // se descargan ya, mientras se mira la portada; si falla, el error sale al pulsar jugar
  const baja = nombres => Promise.allSettled(nombres.map(async n => { const u = ruta(n), r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.arrayBuffer(); }));
  const descarga = baja(['base', 'palmas', 'remate', 'ole-1', 'ole-2', 'ole-largo']);
  const buses = {}, niveles = { musica: 1, efectos: 1 };
  let compas = FT.creaCompas(segundosPulso), ctx = null, pistas = null, extras = null, inicio = 0, base = null, palmas = null, fuentes = [], cero = 0, suave = 0, soplido = null, olesDados = 0;

  function primeraNota(pista) {
    const x = pista.getChannelData(0), i = x.findIndex(a => Math.abs(a) >= 0.02);
    return Math.max(0, i / pista.sampleRate - HUECO_MP3);
  }
  async function abre(bajada) {
    const partes = await bajada, mala = partes.find(p => p.status === 'rejected');
    if (mala) throw mala.reason;
    return Promise.all(partes.map(p => ctx.decodeAudioData(p.value.slice(0))));
  }
  async function carga() { pistas = await abre(descarga); inicio = primeraNota(pistas[0]); }
  // música y efectos (cortes, palmas y voces) van por su propio mando, que se ajusta en Opciones
  function mando(nombre) {
    if (!buses[nombre]) { buses[nombre] = ctx.createGain(); buses[nombre].gain.value = niveles[nombre]; buses[nombre].connect(ctx.destination); }
    return buses[nombre];
  }
  const volumen = (v, a = 'efectos') => { const g = ctx.createGain(); g.gain.value = v; g.connect(mando(a)); return g; };
  function suena(pista, salida, cuando, desde = 0) { const s = ctx.createBufferSource(); s.buffer = pista; s.connect(salida); s.start(cuando, desde); return s; }
  const vigia = FT.creaVigia();   // ¿corre el audio? Sin él no hay compás
  // el navegador puede no contestar nunca si no deja sonar: no se espera más de un momento (el juego pedirá un toque)
  const reanuda = () => Promise.race([ctx.resume(), new Promise(ok => setTimeout(ok, 1500))]).catch(e => console.warn('Tapas: el sonido no despierta', e));
  function para() { for (const f of fuentes) f.stop(); fuentes = []; }
  // Un trozo de la canción ({ de, desde, en, dura, eco } en pulsos, de guion.sonidos()) por la base y por las palmas a la vez. Al acabar se
  // apaga en `eco` pulsos, encima del siguiente, o en un suspiro si no tiene
  function programa(t) {
    const cuando = cero + compas.en(t.en), fin = cero + compas.en(t.en + t.dura), cae = Math.max(0.012, t.eco * segundosPulso);
    return [[0, base], [1, palmas]].map(([i, salida]) => {
      const g = ctx.createGain(); g.connect(salida);
      g.gain.setValueAtTime(1, fin); g.gain.linearRampToValueAtTime(0, fin + cae);
      const f = suena((t.de ? extras : pistas)[i], g, cuando, inicio + t.desde * segundosPulso);
      f.playbackRate.setValueAtTime(compas.velocidad(t.en), cuando);
      for (const [p, v] of compas.cortes) if (p > t.en && p < t.en + t.dura) f.playbackRate.setValueAtTime(v, cero + compas.en(p));
      f.stop(fin + cae);
      return f;
    });
  }
  function pontePulso(espera) { cero = ctx.currentTime + espera; suave = -espera; }

  // una ráfaga de ruido filtrado (f, y si hay f2, hasta ella) y una nota que baja
  function ruido(t, f, q, dura, vol, f2) {
    if (!soplido) { soplido = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate); const d = soplido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const b = ctx.createBiquadFilter(), a = volumen(vol);
    b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dura);
    a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(MUDO, t + dura); b.connect(a);
    suena(soplido, b, t).stop(t + dura);
  }
  function nota(t, f, f2, dura, vol, onda = 'sine') {
    const o = ctx.createOscillator(), a = volumen(0);
    o.type = onda; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dura);
    a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(MUDO, t + dura); o.connect(a); o.start(t); o.stop(t + dura);
  }
  // la canción baja un momento para que se entienda la voz
  function apartaMusica(t) { if (base) { base.gain.setTargetAtTime(0.65, t, 0.03); base.gain.setTargetAtTime(1, t + 0.6, 0.15); } }
  const EFECTOS = {
    corte: (t, g) => { nota(t, 190, 70, 0.13, 0.8 * g); ruido(t, 1300, 0.8, 0.05, 0.7 * g); },
    palma: (t, g) => { ruido(t, 1900, 1.1, 0.07, 1.3 * g); ruido(t, 1100, 1.5, 0.05, 0.8 * g); },
    bien: (t, g) => ruido(t, 1500, 1.2, 0.06, 0.9 * g),
    uy: (t, g) => nota(t, 210, 120, 0.22, 0.35 * g, 'triangle'),
    tajo: (t, g) => { ruido(t, 900, 1, 0.16, 0.7 * g, 3200); ruido(t, 700, 0.8, 0.07, 0.6 * g); },
    premio: (t, g) => [660, 880, 1320].forEach((f, i) => nota(t + i * 0.07, f, f, 0.35, 0.22 * g, 'triangle')),
    remate: (t, g) => suena(pistas[2], volumen(g), t),
    ole: (t, g) => { apartaMusica(t); suena(pistas[3 + olesDados++ % 2], volumen(g), t); },   // dos cortos que se turnan
    oleLargo: (t, g) => suena(pistas[5], volumen(g), t),
  };
  return {
    get listo() { return !!pistas; },
    // hay que llamarla desde un toque: los navegadores no dejan sonar nada antes
    async despierta(conExtras) {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      await reanuda();
      if (!pistas) await carga();
      if (conExtras && !extras) extras = await abre(baja(['mas-base', 'mas-palmas']));
    },
    // 0 a 100 cada uno
    ajusta({ musica, efectos }) {
      Object.assign(niveles, { musica: musica / 100, efectos: efectos / 100 });
      for (const [nombre, g] of Object.entries(buses)) g.gain.value = niveles[nombre];
    },
    cancion(trozos, suCompas = FT.creaCompas(segundosPulso)) {
      para(); compas = suCompas; base = volumen(1, 'musica'); palmas = volumen(0.45, 'musica'); pontePulso(0.25);
      fuentes = trozos.flatMap(programa);
    },
    soloCompas() { para(); compas = FT.creaCompas(segundosPulso); pontePulso(0.3); },   // para la práctica: sin música, solo palmas
    apaga(segundos) { for (const g of [base, palmas]) g.gain.setTargetAtTime(0, ctx.currentTime, segundos); },
    animaPalmas(combo) { if (palmas) palmas.gain.setTargetAtTime(Math.min(1.25, 0.45 + combo * 0.05), ctx.currentTime, 0.15); },
    // en qué pulso vamos, contando lo que tarda en oírse (y el ajuste del jugador, en milisegundos)
    pulso(dt, retraso) {
      const real = ctx.currentTime - cero;
      vigia.paso(dt, ctx.state === 'running', ctx.currentTime);
      if (!vigia.quieto) {   // con el audio parado el compás se queda donde está
        suave += dt;
        suave = Math.abs(real - suave) > 0.08 ? real : suave + (real - suave) * 0.12;   // el reloj del audio va a saltitos: se alisa
      }
      return compas.pulso(suave - (ctx.outputLatency || ctx.baseLatency || 0) - retraso / 1000);
    },
    toca(nombre, fuerza = 1, enPulso = null) {
      if (!pistas) return;
      EFECTOS[nombre](enPulso === null ? ctx.currentTime : Math.max(ctx.currentTime, cero + compas.en(enPulso)), fuerza);
    },
    calla() { if (!ctx) return; para(); ctx.resume(); },   // al dejar la partida: fuera la canción
    pausa(si) { if (ctx) (si ? ctx.suspend() : ctx.resume()); },
    get parado() { return !!ctx && vigia.parado; },
    // desde un toque: despertarlo. Si dice que está en marcha pero no avanza, se apaga y se vuelve a encender
    async sigue() {
      if (ctx.state === 'running') await ctx.suspend();
      await reanuda();
    },
  };
};
