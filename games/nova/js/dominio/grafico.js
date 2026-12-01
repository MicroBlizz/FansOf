// Fans Of Nova · NV.Grafico: reglas puras de la opción «Gráficos 2D / 3D» (modo 3D, flag nova-3d, ADR 255), sin reloj, azar, DOM ni localStorage.
// Dice si un aparato da para el 3D (memoria, núcleos y los fps que sacó en 2D en sus últimas partidas), si se le recomienda,
// con qué vista empieza la misión según la preferencia y cómo pasa el botón CÁMARA de una vista a la siguiente.
'use strict';
NV.Grafico = (() => {
  // El criterio, con sus cifras en un solo sitio. La memoria es la del presupuesto de pilas (NOVA_PILAS.presupuesto.mb = 150 MB de lonchas) más lo de siempre;
  // los 45 fps son los de la resolución adaptable de dibujo-cache.js (por debajo ya baja la calidad en 2D, así que el 3D no cabría).
  const CRITERIO = Object.freeze({ memoriaMinGB: 4, nucleosMin: 4, fpsMinimo: 45, fpsSobrado: 58, partidasMin: 2, partidasSobrado: 3, guardadas: 5, medidaMinMs: 20000 });   // medidaMinMs: una partida de menos de 20 s en 2D no cuenta
  const MODOS = Object.freeze(['2d', '3d']);
  const CICLO = Object.freeze({ d2: 'fija', fija: 'cola', cola: 'd2' });

  const mediaDe = l => l.reduce((a, b) => a + b, 0) / l.length;
  const fpsValidos = l => (Array.isArray(l) ? l.filter(f => typeof f === 'number' && isFinite(f) && f > 0) : []);
  const poco = (v, min) => typeof v === 'number' && v < min;   // un dato que no se conoce (null, undefined) no descarta

  // La preferencia guardada, si es una de las dos; si no, 2D
  const valida = m => (MODOS.includes(m) ? m : '2d');
  // ¿Da para el 3D? a = { memoria (GB, o null), nucleos (o null), fps (los medios de las últimas partidas en 2D) } → { ok, motivo: null | 'memoria' | 'nucleos' | 'fps' }
  function daPara3d(a) {
    const info = a || {}, fps = fpsValidos(info.fps);
    if (poco(info.memoria, CRITERIO.memoriaMinGB)) return { ok: false, motivo: 'memoria' };
    if (poco(info.nucleos, CRITERIO.nucleosMin)) return { ok: false, motivo: 'nucleos' };
    if (fps.length >= CRITERIO.partidasMin && mediaDe(fps) < CRITERIO.fpsMinimo) return { ok: false, motivo: 'fps' };
    return { ok: true, motivo: null };
  }
  // ¿Se le recomienda? Da para 3D y en sus últimas partidas en 2D iba sobrado (nunca se activa solo)
  function recomendado(a) {
    const fps = fpsValidos(a && a.fps);
    return daPara3d(a).ok && fps.length >= CRITERIO.partidasSobrado && mediaDe(fps) >= CRITERIO.fpsSobrado;
  }
  // La lista de fps medios con la partida nueva (las últimas `guardadas`); un valor que no vale no entra
  function anotaFps(lista, fps) {
    const l = fpsValidos(lista);
    if (typeof fps === 'number' && isFinite(fps) && fps > 0) l.push(Math.round(fps * 10) / 10);
    return l.slice(-CRITERIO.guardadas);
  }
  // Los fps medios de una partida en 2D (fotogramas y milisegundos de juego); null si es muy corta para fiarse
  const fpsDe = (frames, ms) => (ms >= CRITERIO.medidaMinMs && frames > 0 ? frames * 1000 / ms : null);
  // La vista con la que empieza la misión: la fija si eligió 3D y el aparato da; si no, la 2D
  const vistaInicial = (modo, da) => (valida(modo) === '3d' && da ? 'fija' : 'd2');
  // ¿Se cocinan las pilas al cargar? Si el aparato da para 3D siempre (aunque haya elegido 2D: así puede cambiar de cámara en plena misión)
  const cocina = da => !!da;
  // El botón CÁMARA: d2 → fija → cola → d2 (cualquier otra cosa vuelve a d2)
  const cicloVista = v => CICLO[v] || 'd2';

  return { CRITERIO, MODOS, valida, daPara3d, recomendado, anotaFps, fpsDe, vistaInicial, cocina, cicloVista };
})();
