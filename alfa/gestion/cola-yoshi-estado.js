// Fans Of · /gestion, pestaña COLA: el estado de la cola de «Generar recurso» que Yoshi apunta en la base (servidor/264-yoshi-estado.sql, ADR 356, tarea 668):
// libre, ocupado, en pausa por uso de la GPU (vigía), en pausa manual, sin runner o sin vigía, desde cuándo y su último latido. Es lo único que dice la pausa por GPU
// (GitHub solo ve «en cola»). `deRespuesta` y `html` son cálculo y texto, sin reloj ni DOM; `leer` llama a la base con el rpc y la sesión que le pasan (cola.js).
'use strict';
const COLA_YOSHI_ESTADO = (() => {
  const CARRIL = 'generar-recurso';
  const LATIDO_MAX_MS = 10 * 60e3;   // el servicio da un latido cada 5 min: sin latido en 10, Yoshi está apagado o sin svc-estado-yoshi
  const TEXTO = {
    libre: 'libre',
    ocupado: 'con un pedido en marcha',
    'pausa-gpu': 'en pausa porque se está usando la GPU de Yoshi (un juego, el navegador…); se reanuda sola cuando quede libre',
    'pausa-manual': 'en pausa desde aquí (botón Reanudar)',
    'sin-runner': 'sin runner: el de generar recursos no contesta (parado o reiniciándose)',
    'sin-vigia': 'sin vigía de la GPU: no se sabe si está en pausa',
  };

  /** De la respuesta de gestion_yoshi_estado ({ ahora, carriles }) al estado del carril de generar recursos, con las horas pasadas al reloj de este navegador
   *  (`ahora`, ms): { estado, desde (ms), latidoHace (ms), vigente (latido reciente), pendiente (pausa por GPU en cuanto acabe el pedido) }, o null si no hay fila. */
  function deRespuesta(r, ahora) {
    const fila = r && Array.isArray(r.carriles) ? r.carriles.find(c => c && c.carril === CARRIL) : null;
    const base = r ? Date.parse(r.ahora) : NaN;
    if (!fila || !TEXTO[fila.estado] || Number.isNaN(base)) return null;
    const latidoHace = Math.max(0, base - Date.parse(fila.latido));
    return { estado: fila.estado, desde: ahora - Math.max(0, base - Date.parse(fila.desde)), latidoHace, vigente: latidoHace <= LATIDO_MAX_MS,
      pendiente: !!(fila.detalle && fila.detalle.pausa_gpu_pendiente) };
  }

  /** Lee el estado. Devuelve { yoshi (deRespuesta o null), fallo (texto o '') }: sin el SQL 264 aplicado o sin sesión, el fallo lo dice y el resto de la Cola sigue. */
  async function leer(rpc, token, ahora) {
    if (!token) return { yoshi: null, fallo: '' };
    try { return { yoshi: deRespuesta(await rpc('gestion_yoshi_estado', { p_token: token }), ahora), fallo: '' }; }
    catch (e) { return { yoshi: null, fallo: 'No pude leer el estado de Yoshi en la base: ' + e.message + '.' }; }
  }

  /** La línea de debajo de la barra de la pausa. `h`: { fmt(seg) }; `esc` escapa el texto. */
  function html(yoshi, fallo, ahora, h, esc) {
    if (fallo) return `<p class="meta">${esc(fallo)}</p>`;
    if (!yoshi) return '';
    const hace = ms => h.fmt(Math.max(1, Math.round(ms / 60e3)) * 60);
    if (!yoshi.vigente) return `<p class="meta">Yoshi no da señales desde hace <b>${hace(yoshi.latidoHace)}</b>: está apagado o sin el servicio svc-estado-yoshi.</p>`;
    const pendiente = yoshi.pendiente ? ' Al acabar el pedido entrará en pausa: se está usando la GPU.' : '';
    return `<p class="meta">Yoshi dice: generar recursos está <b>${TEXTO[yoshi.estado]}</b> desde hace ${hace(ahora - yoshi.desde)}.${pendiente}</p>`;
  }

  return { CARRIL, LATIDO_MAX_MS, deRespuesta, leer, html };
})();
