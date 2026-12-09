// Fans Of · TELEMETRIA: manda el progreso ANÓNIMO de una partida (un UUID al azar por partida, sin cuenta ni nombre) para equilibrar los juegos con datos reales.
// El juego lo configura una vez (TELEMETRIA.configurar({ rpc, flag | grifo + abiertoSinFila, descripcion }); `flag` (vida corta) o `grifo` (permanente, abierto sin fila salvo abiertoSinFila:false) son opcionales: sin ellos no se pregunta ninguno, para lo que ya es definitivo) y luego: nueva() al empezar una partida, estado(id, resumen) para lo que cambia
// y evento(id, e) para cada cosa que pasa (una reunión, un café…); el servidor ve todo por id y los eventos repetidos se ignoran (servidor/68-decks-telemetria.sql, por ahora el de Decks).
// Solo manda si TODO esto es cierto: el flag del juego (si lo tiene) está abierto, el jugador no ha apagado «Datos de partida anónimos» (DATOS.activo(), datos-partida.js), hay cuenta (CUENTA.activa)
// y el navegador no es automático (navigator.webdriver: los tests y bots no cuentan como jugadores, como en presencia.js).
// Si el jugador lo apaga, lo pendiente se borra sin mandarse. Los envíos van en lotes y lo que no sale (sin red) se guarda en el navegador y se reintenta; el servidor cerrado o con tope descarta.
// Lo usan Decks, Jump y Pop (games/<juego>/js/telemetria.js o escondidos-datos.js); la forma de los datos es del juego, esto solo se ocupa de cuándo y cómo se manda.
// Lo pendiente se guarda aparte por función del servidor ('fansof-tel:<rpc>', ADR 219): todos los juegos comparten origen web y, con una sola cola,
// un juego mandaba a su función lo pendiente de otro (y el servidor lo rechazaba y se perdía).
'use strict';
const TELEMETRIA = (() => {
  const VIEJA = 'fansof-tel', LOTE = 4, TOPE_PENDIENTE = 40, ESPERA = 20000;   // VIEJA: la cola común de antes del ADR 219
  const instancias = [];   // todas las colas creadas: al ocultarse la página cada una manda lo suyo
  // una cola con su estado propio y su clave en el navegador; la de siempre (configurar/nueva/estado/evento) es la instancia por defecto y TELEMETRIA.cola({...}) crea otras
  function crea() {
  let cfg = null, clave = '', pend = {}, temporizador = 0, enviando = false, callado = 0, sucio = false;   // pend: id → { datos, eventos: [], fin }; sucio: algo cambió mientras se enviaba
  const lee = () => { try { return JSON.parse(localStorage.getItem(clave) || '{}') || {}; } catch (e) { return {}; } };
  const guarda = () => { if (!clave) return; try { if (Object.keys(pend).length) localStorage.setItem(clave, JSON.stringify(pend)); else localStorage.removeItem(clave); } catch (e) { /* sin almacenamiento */ } };
  const automatico = () => typeof navigator !== 'undefined' && !!navigator.webdriver;
  // el grifo (permanente, ADR 359) o el flag (vida corta) del juego, si lo tiene; sin ninguno, abierta
  const abierta = () => {
    const d = cfg.descripcion || 'Mandar datos anónimos de partida';
    if (cfg.grifo) return NUCLEO.grifo(cfg.grifo, d, cfg.abiertoSinFila !== false);
    return !cfg.flag || NUCLEO.flag(cfg.flag, d, false);
  };
  const activa = () => !!cfg && !automatico() && typeof CUENTA !== 'undefined' && CUENTA.activa && (typeof DATOS === 'undefined' || DATOS.activo()) && abierta();
  const uuid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
  const caja = id => pend[id] || (pend[id] = { datos: {}, eventos: [], fin: false });
  function programa(ya) {
    if (temporizador) clearTimeout(temporizador);
    temporizador = setTimeout(() => { temporizador = 0; manda(); }, ya ? 0 : ESPERA);
  }
  const apagadoPorJugador = () => Object.keys(pend).length > 0 && typeof DATOS !== 'undefined' && !DATOS.activo();
  // manda lo de una partida; devuelve 'corta' si el servidor no quiere más, 'sigue' si hay que seguir con la siguiente
  async function mandaUna(id) {
    const c = pend[id], lote = c.eventos.slice(0, 60), v0 = c.v || 0;   // v: cuántas veces cambió mientras se enviaba
    if (!Object.keys(c.datos).length && !lote.length) { delete pend[id]; return 'sigue'; }
    const r = await CUENTA.rpc(cfg.rpc, { p_datos: Object.assign({ run: id }, c.datos, { eventos: lote }) });
    if (r && r.ok === false && (r.motivo === 'cerrado' || r.motivo === 'tope')) { pend = {}; callado = Date.now() + 3600000; return 'corta'; }   // el servidor no quiere más: se descarta y se espera
    if (r && r.ok === false) { delete pend[id]; return 'sigue'; }   // datos que el servidor no admite: no se reintentan
    c.eventos = c.eventos.slice(lote.length);
    if (!c.eventos.length && c.fin && (c.v || 0) === v0) delete pend[id];   // si cambió durante el envío (llegó el fin o datos nuevos), se queda y sale en el siguiente
    return 'sigue';
  }
  async function manda() {
    if (enviando || !cfg) return;
    if (!activa()) { if (apagadoPorJugador()) { pend = {}; guarda(); } return; }   // apagado por el jugador: se borra sin mandar
    if (Date.now() < callado) return;
    enviando = true; sucio = false;
    let fallo = false;
    try {
      for (const id of Object.keys(pend)) if (await mandaUna(id) === 'corta') break;
    } catch (e) { fallo = true; /* sin red o sin la función en el servidor: queda pendiente */ }
    enviando = false; guarda();
    // lo que llegó mientras se enviaba (un fin, datos nuevos) no se queda esperando: si falló la red, con la espera normal; si no, ya
    if (Object.values(pend).some(c => c.eventos.length >= LOTE)) programa(true);
    else if (sucio && Object.keys(pend).length) programa(!fallo);
  }
  function recorta() { const ids = Object.keys(pend); while (ids.length > TOPE_PENDIENTE) delete pend[ids.shift()]; }
  const api = {
    // la cola de este juego; la común de antes se tira (no se sabe de qué juego era cada partida y mandarla a otra función la perdía igual)
    configurar: c => {
      cfg = c; clave = 'fansof-tel:' + c.rpc; pend = lee();
      try { localStorage.removeItem(VIEJA); } catch (e) { /* sin almacenamiento */ }
      if (Object.keys(pend).length) programa(false);
    },
    // lo mismo sin tirar la cola común vieja (ya la tira la instancia por defecto)
    _abre: c => { cfg = c; clave = 'fansof-tel:' + c.rpc; pend = lee(); if (Object.keys(pend).length) programa(false); },
    _manda: () => manda(),
    nueva: () => uuid(),
    // lo último que se sabe de la partida (se manda con el siguiente lote); fin = true cuando ya no habrá más
    estado(id, datos, fin) {
      if (!cfg || !id || automatico()) return; const c = caja(id); Object.assign(c.datos, datos); if (fin) c.fin = true;
      if (enviando) { sucio = true; c.v = (c.v || 0) + 1; }
      recorta(); guarda(); fin || c.eventos.length >= LOTE ? programa(true) : programa(false);
    },
    evento(id, e) { if (!cfg || !id || automatico()) return; const c = caja(id); c.eventos.push(e); if (enviando) { sucio = true; c.v = (c.v || 0) + 1; } recorta(); guarda(); },
    get activa() { return activa(); },
  };
  instancias.push(api);
  return api;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) instancias.forEach(i => i._manda()); });
  const defecto = crea();
  const publica = i => ({ nueva: i.nueva, estado: i.estado, evento: i.evento, get activa() { return i.activa; } });
  return Object.assign(publica(defecto), {
    configurar: defecto.configurar,
    // una cola independiente ({ rpc, flag, descripcion }) con la misma API, para quien no puede compartir la configuración de la de siempre (p. ej. TRAMOS)
    cola(c) { const i = crea(); i._abre(c); return publica(i); },
  });
})();
