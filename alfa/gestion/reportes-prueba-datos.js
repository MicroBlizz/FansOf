// Fans Of · /gestion: los DATOS de un reporte de prueba (el botón «!») hechos HTML: dónde estaba, cómo iba, el aparato y el recorrido.
// Lo que llega lo escribe la cuenta de quien reporta y el servidor lo guarda sin mirar, así que aquí no se fía de nada: todo texto pasa por esc,
// de las muestras solo valen los números, la captura solo si es un jpeg en base64 y el audio solo si es webm, mp4 u ogg en base64.
// También dice qué contar del audio de un reporte y qué tarea del tablero sale de él (tarea 1053). Puro: sin red ni página; lo usa reportes-prueba.js.
// GESTION_REPORTE_DATOS.html(datos, esc) → HTML · .capturaValida(texto) y .audioValido(texto) → el data: tal cual, o null
// .audio(reporte) → {dice, borrado} o null · .tarea(reporte, nombreDelJuego) → {titulo, descripcion}
'use strict';
const GESTION_REPORTE_DATOS = (() => {
  const ANCHO = 220, ALTO = 120;
  const CONOCIDOS = ['zona', 'x', 'y', 'z', 'ang', 'v', 'suelo', 'fps', 'dibujos', 'tris', 'res', 'trozos', 'evento', 'busqueda', 'pasajero', 'aparato', 'traza'];
  const COLOR_FPS = fps => (fps >= 50 ? '#7ee04a' : fps >= 30 ? '#ffcb3d' : '#ff4b5c');
  const esObjeto = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const texto = v => (typeof v === 'object' ? JSON.stringify(v) : String(v));   // String() de un objeto de fuera puede lanzar
  const cifra = v => (Number.isFinite(v) ? v : null);

  const capturaValida = c => (typeof c === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(c) ? c : null);

  const AUDIO_MAX = 450000;
  function audioValido(a) {
    if (typeof a !== 'string' || a.length > AUDIO_MAX) return null;
    const partes = /^data:audio\/(?:webm|mp4|ogg);base64,([A-Za-z0-9+/]+={0,2})$/.exec(a);
    return partes && partes[1].length % 4 === 0 ? a : null;
  }

  // --- el audio y su transcripción. Con un servidor antiguo no llegan las claves: null, y el reporte se ve como siempre
  const NOTA_DE_VOZ = '(nota de voz)';   // lo que manda el botón «!» como texto cuando solo hay audio
  const enUnaLinea = v => String(v || '').replace(/\s+/g, ' ').trim();
  const recorta = (t, max) => (t.length > max ? t.slice(0, max - 1) + '…' : t);
  function queDice(r) {
    if (r.transcripcion_fallo) return 'No se ha podido transcribir: ' + r.transcripcion_fallo;
    if (r.transcrito) return String(r.transcripcion || '').trim() || 'No se entiende nada en el audio';
    return r.con_audio ? 'Transcribiendo: sale sola cuando Yoshi la termina' : null;
  }
  function audio(r) {
    const dice = queDice(r);
    return dice === null ? null : { dice, borrado: !r.con_audio && !!r.transcrito };
  }

  // «Pasar al tablero»: el título (120 como mucho en la base) y la descripción (4000) salen de lo escrito y de lo dicho, nunca de quién habla
  function tituloDeVoz(r, dicho) {
    if (dicho) return dicho;
    return r.transcrito && !r.transcripcion_fallo ? 'nota de voz que no se entiende' : 'nota de voz sin transcribir';
  }
  function cuerpoDeTarea(escrito, dicho, esVoz) {
    if (!dicho) return escrito;
    const rotulado = 'Transcripción del audio: ' + dicho;
    return esVoz ? rotulado : 'Texto escrito: ' + escrito + '\n' + rotulado;
  }
  function tarea(r, nombreDelJuego) {
    const escrito = enUnaLinea(r.texto), dicho = enUnaLinea(r.transcripcion), esVoz = escrito === NOTA_DE_VOZ;
    return {
      titulo: nombreDelJuego + ': ' + recorta(esVoz ? tituloDeVoz(r, dicho) : escrito, 90),
      descripcion: recorta('Reporte de prueba #' + r.id + ' (' + r.version + ', ' + r.plataforma + '): ' + cuerpoDeTarea(escrito, dicho, esVoz), 4000),
    };
  }

  const muestras = traza => (Array.isArray(traza) ? traza.filter(esObjeto).map(p => ({ x: cifra(p.x), z: cifra(p.z), fps: cifra(p.fps) || 0 })) : []);
  const marco = dentro => `<svg viewBox="0 0 ${ANCHO} ${ALTO}" width="${ANCHO}" height="${ALTO}" style="background:#1a1426;border-radius:6px" aria-label="recorrido">${dentro}</svg>`;
  function tiraFps(M) {
    const paso = ANCHO / M.length;
    return M.map((p, i) => {
      const h = Math.max(0, Math.min(ALTO, p.fps * 1.5));
      return `<rect x="${(i * paso).toFixed(1)}" y="${ALTO - h}" width="${paso.toFixed(1)}" height="${h}" fill="${COLOR_FPS(p.fps)}"/>`;
    }).join('');
  }
  function recorrido(P) {
    const xs = P.map(p => p.x), zs = P.map(p => p.z), x0 = Math.min(...xs), z0 = Math.min(...zs);
    const escala = Math.min((ANCHO - 10) / Math.max(1, Math.max(...xs) - x0), (ALTO - 10) / Math.max(1, Math.max(...zs) - z0));
    const px = p => (5 + (p.x - x0) * escala).toFixed(1), pz = p => (5 + (p.z - z0) * escala).toFixed(1);
    const lineas = P.slice(1).map((p, i) => `<line x1="${px(P[i])}" y1="${pz(P[i])}" x2="${px(p)}" y2="${pz(p)}" stroke="${COLOR_FPS(p.fps)}" stroke-width="2"/>`).join('');
    const ultimo = P[P.length - 1];
    return lineas + `<circle cx="${px(ultimo)}" cy="${pz(ultimo)}" r="4" fill="#fff6ea"/>`;
  }
  // el recorrido (x, z) con el color por fps; sin posiciones (juegos que solo apuntan fps), una tira de fps
  function trazaHtml(traza) {
    const M = muestras(traza);
    if (!M.length) return '';
    const P = M.filter(p => p.x !== null && p.z !== null);
    const dibujo = M.length < 2 ? '' : marco(P.length > 1 ? recorrido(P) : tiraFps(M));
    return `<details><summary>Últimos ${M.length} s (verde ≥ 50 fps, amarillo ≥ 30, rojo menos)</summary>${dibujo}</details>`;
  }

  function html(d, esc) {
    if (!esObjeto(d)) return '';
    const num = v => (v == null ? '-' : esc(texto(v))), txt = v => esc(texto(v));
    const partes = [
      ['Dónde', d.zona != null || d.x != null, () => `${txt(d.zona || '?')} (${num(d.x)}, ${num(d.z)}, alt ${num(d.y)})`],
      ['Coche', d.v != null, () => `${num(d.v)} m/s en ${txt(d.suelo || '?')}`],
      ['Va', d.fps != null, () => `${num(d.fps)} fps · ${num(d.dibujos)} dibujos · ${cifra(d.tris) === null ? '' : Math.round(d.tris / 1000) + 'k tri'} · res ×${num(d.res)} · ${num(d.trozos)} trozos`],
      ['Partida', d.evento || d.busqueda || d.pasajero, () => `${d.evento ? 'evento ' + txt(d.evento) : 'libre'} · búsqueda ${num(d.busqueda)}${d.pasajero ? ' · con pasajero' : ''}`],
      ['Aparato', esObjeto(d.aparato), () => aparato(d.aparato, num, txt)],
      ['Más', Object.keys(d).some(k => !CONOCIDOS.includes(k)), () => txt(JSON.stringify(Object.fromEntries(Object.entries(d).filter(([k]) => !CONOCIDOS.includes(k)))).slice(0, 400))],
    ];
    const lineas = partes.filter(([, hay]) => hay).map(([titulo, , pon]) => `<div class="meta"><b>${titulo}:</b> ${pon()}</div>`).join('');
    const traza = trazaHtml(d.traza);
    return lineas || traza ? `<details class="rp-tecnico"><summary>Ver detalles técnicos</summary>${lineas}${traza}</details>` : '';
  }
  const aparato = (a, num, txt) => `${num(a.ancho)}×${num(a.alto)} dpr ${num(a.dpr)} · ${num(a.nucleos)} núcleos${a.gpu ? ' · ' + txt(a.gpu) : ''} · ${txt(texto(a.ua || '').slice(0, 90))}`;

  return Object.freeze({ html, capturaValida, audioValido, audio, tarea });
})();
if (typeof module !== 'undefined') module.exports = GESTION_REPORTE_DATOS;
