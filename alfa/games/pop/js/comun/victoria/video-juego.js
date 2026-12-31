// Fans of Pop · EL VÍDEO DE LA MEJOR JUGADA (tarea 962, ADR 464), la parte del juego: apunta cada jugada mientras se juega (solo datos, no se
// graba nada) y luego la repite en el mismo lienzo para grabarla (js/comun/victoria/video-graba.js). La repetición usa ppToca y los efectos,
// nunca ppToque ni ppTrasToque: no toca la partida guardada, los retos ni los corazones. De momento solo en la alfa y en localhost.
'use strict';
const PP_VIDEO = (() => {
  const R = PP_VIDEO_REGLAS;
  let enRepeticion = null;   // { jugada, desde } mientras se repite
  const activo = () => ppEsPruebas() && !appPuedeCompartir();   // en la app falta que su plugin sepa mandar vídeo
  const copia = T => ({ ...T, mec: ppMecCopia(T.mec), jugada: null, mejorJugada: null, up: T.up.slice(), esp: PP_CAMALEON.copia(T.esp), slimes: { ...T.slimes }, sol: new Set(T.sol), miel: new Set(T.miel), trampas: new Set(T.trampas) });
  const golpes = r => r.pops.length + r.grietas.length;
  // el tablero justo antes de un toque tuyo (null si no hay vídeo)
  const antes = T => (activo() ? copia(T) : null);
  function toque(T, foto, i, r) {
    if (!foto) return;
    T.jugada = R.empieza(foto, i, golpes(r), performance.now());
    T.jugada.arriba = String(T.up);
    T.mejorJugada = R.mejor(T.mejorJugada, T.jugada);
  }
  // antes de que caiga un amigo: si entretanto otra cosa ha cambiado el tablero, la jugada se cierra como estaba
  function mira(T) { if (!R.sigue(T.jugada, T.up)) T.jugada = null; }
  function salto(T, i, r, datos) {
    if (!T.jugada) return;
    R.salto(T.jugada, i, golpes(r), performance.now(), datos);
    T.jugada.arriba = String(T.up);
    T.mejorJugada = R.mejor(T.mejorJugada, T.jugada);
  }
  function limpiaFx() {
    Object.assign(PP_FX, { celdas: {}, pulsada: -1, parts: [], temblor: 0, dano: 0, saltos: [], textos: [], vuelos: [], bola: null, brilla: {}, combo: null, comboCola: [], ondas: [], pista: 0, bote: Infinity });
  }
  function paso(T, p) {
    const e = p.evento, s = e.salto;
    if (s && s.celdas) {   // una Bola de nieve: cae sobre sus casillas (js/comun/evento/bola-nieve.js)
      if (p.tipo === 'vuelo') { PP_BOLA_NIEVE.lanza(s.id, s.hueco, s.celdas, T.n); return; }
      ppFxToque(T, e.i, PP_BOLA_NIEVE.golpea(T, s.celdas)); PP_ATAQUE_FX.golpe(T, e.i, s.id); return;
    }
    if (p.tipo === 'vuelo') { PP_FX.brilla[s.id] = 1; PP_ATAQUE_FX.suena(s.id); ppFxVuelo(s.id, s.hueco, e.i, T.n, s.dur); return; }
    const r = ppToca(T, e.i, !!s); if (!r) return;
    ppFxToque(T, e.i, r);
    if (s) PP_ATAQUE_FX.golpe(T, e.i, s.id);
    if (golpes(r) >= 3 && T.combo >= 2) ppFxCombo(T.combo, e.i);
  }
  // repite la jugada en el lienzo; resuelve al acabar. `cancela` (una promesa) la corta antes. Deja la pantalla como estaba
  async function repite(T, jugada, cancela) {
    const partida = PP_P, original = partida.T, escena = copia(jugada.tablero), guion = R.guion(jugada), relojes = [];
    partida.T = escena; escena.pista = null; escena.mano = false; escena.repite = true; PP_ZOOM.empieza(escena); limpiaFx();
    enRepeticion = { jugada, escena, desde: performance.now() };
    try {
      await Promise.race([cancela, new Promise(ok => {
        guion.pasos.forEach(p => relojes.push(setTimeout(() => paso(escena, p), p.ms)));
        relojes.push(setTimeout(ok, guion.dura));
      })]);
    } finally {
      relojes.forEach(clearTimeout); enRepeticion = null; limpiaFx();
      if (partida.T === escena) partida.T = original;   // si mientras se ha abierto otro nivel, se queda el nuevo
    }
  }
  // lo que se pinta encima del tablero mientras se repite: el título, el dedo antes del toque y de dónde es el vídeo
  function pinta(c) {
    if (!enRepeticion) return;
    const { jugada, escena, desde } = enRepeticion, ms = performance.now() - desde;
    // tarjetas lisas: la de arriba tapa el marcador, que en un vídeo no pinta nada
    const tarjeta = (y, alto, lineas) => {
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(14, y, 512, alto, 36); c.fill();
      c.textAlign = 'center'; c.textBaseline = 'middle';
      lineas.forEach(([texto, dy, tam, color]) => { c.fillStyle = color; c.font = `700 ${tam}px ${PP_FUENTE}`; c.fillText(texto, 270, y + dy, 490); });
    };
    tarjeta(10, 192, [[tr('¡{n} burbujas!', { n: jugada.puntos }), 72, 64, '#e0357f'], [tr('de una sola jugada'), 138, 32, '#7a2f52']]);
    tarjeta(PP_V.H - 76, 62, [['Fans of Pop · fansof.games', 32, 26, '#c2560a']]);
    if (ms >= R.ANTES) return;
    const [x, y] = ppCentro(ppGeom(escena.n), jugada.eventos[0].i), k = 1 - ms / R.ANTES;
    c.lineWidth = 7; c.strokeStyle = '#fff'; c.beginPath(); c.arc(x, y, 24 + 46 * k, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgba(255, 79, 154, 0.55)'; c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2); c.fill();
  }
  return { activo, antes, toque, mira, salto, repite, pinta, hay: T => activo() && !!T.mejorJugada };
})();
