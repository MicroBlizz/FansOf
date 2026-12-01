// Fans of Nova · LA NAVE EN LAS PANTALLAS (modo 3D, flag nova-3d, ADR 255): la estación, el aspecto y la flota enseñan tu nave en lonchas, como un expositor, con cámara fija K 0,72.
// Adaptador: usa NV.PilasNova (la pila de la nave y sus torretas), LONCHAS (core) y las cuentas de NV.Expositor. Se pinta en un lienzo pequeño que se amplía un número ENTERO de veces (sin suavizado).
// Una sola pila por pantalla, cocinada al abrirla, y se suelta al salir (suelta). Sin el flag, o sin la vista 3D elegida, nvGraficos3d() es falso y las pantallas se dibujan como siempre.
'use strict';
// ¿Las pantallas pintan la nave en lonchas? El flag abierto Y el jugador eligió 3D (la vista con la que empezaría una misión: ?vista= en desarrollo o la preferencia de Gráficos, graficos.js).
function nvGraficos3d() { return NV.Expositor.usa3d(nvModo3d(), nvModo3d() ? nvGrafVistaInicial() : 'd2'); }

NV.Pantalla3d = (() => {
  const E = NV.Expositor, pos = new WeakMap();   // pos: lienzo → { id de anclaje: [x, y] } de la última nave pintada en él
  let buf = null;

  const ampliacion = () => E.ampliacion(NOVA_PILAS.presupuesto.pixel);
  function lienzoPequeno(n) {
    if (!buf) buf = document.createElement('canvas');
    if (buf.width !== n || buf.height !== n) { buf.width = n; buf.height = n; }
    const g = buf.getContext('2d');
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, n, n);
    return g;
  }
  // La luz del color de la carga, en el centro de la torreta (como luzTorreta de dibujo-3d.js)
  function luz(g, T, x, y, color) {
    const s = Math.max(1, Math.round((T.base.an - 2) / 4.6 * 0.9));
    g.fillStyle = color || '#ffffff'; g.fillRect(x - (s >> 1), y - (s >> 1), s, s);
  }
  // Una torreta en su anclaje (tx, ty ya con la altura del casco); las defensas, un punto de color; los drones no se ven
  function torreta(g, w, tx, ty, N, giro, op) {
    if (w.portador === 'drones') return;
    if (w.portador === 'defensa') { g.fillStyle = w.carga === 'energia' ? '#4aa8ff' : '#ff9a3c'; g.fillRect(tx - 1, ty - 2, 3, 3); return; }
    const T = NV.PilasNova.torreta(w.portador, w.tam, NOVA_PILAS.torreta.luz, N.f);
    if (!T) return;
    LONCHAS.pinta(g, T.base, tx, ty, 0, op);
    if (T.canon) LONCHAS.pinta(g, T.canon, tx, ty - T.sube, giro, op);
    luz(g, T, tx, ty - T.sube, (NOVA_ARMAS.cargas[w.carga] || {}).color);
  }
  // Pinta tu nave con sus torretas en `c`, centrada en (o.cx, o.cy) del sistema de `c`, dentro de un cuadrado de o.lado píxeles.
  // o = { cx, cy, lado, e (píxeles por unidad de nave), casco, rango, armas: [{ slot, portador, tam, carga }], giro, aspecto (nvAspecto3d: tu pintura y emblema, o nada) }. Da { pos(id) → [x, y] del anclaje en el sistema de c }, o null si faltan PNG (el que llama dibuja en 2D).
  function nave(c, o) {
    const Z = ampliacion(), n = E.ladoPequeno(o.lado, Z), f = E.escalaPila(o.e, Z), N = NV.PilasNova.nave(o.casco, o.rango, f, o.aspecto);
    if (!N) return null;
    const giro = o.giro || 0, g = lienzoPequeno(n), op = NV.Precocina3d.op(E.K), H = nvHull(o.casco, o.rango);
    const [dx, dy] = NV.Proyeccion.giraPunto(N.ox - N.pila.an / 2, N.oy - N.pila.la / 2, giro), m = n / 2, mapa = {};
    LONCHAS.pinta(g, N.pila, m - dx, m - dy * E.K, giro, op);
    for (const r of H.ranuras) {
      const a = N.anclajes[r.id], [px, py] = E.punto(r.x, r.y, a ? a.z : 0, f, giro), w = (o.armas || []).find(q => q.slot === r.id);
      mapa[r.id] = [px * Z, py * Z];
      if (w && a) torreta(g, w, Math.round(m + px), Math.round(m + py), N, giro, op);
    }
    const ix = Math.round(o.cx - n * Z / 2), iy = Math.round(o.cy - n * Z / 2), prev = c.imageSmoothingEnabled;
    c.imageSmoothingEnabled = false; c.drawImage(buf, ix, iy, n * Z, n * Z); c.imageSmoothingEnabled = prev;
    const out = { pos: id => (mapa[id] ? [o.cx + mapa[id][0], o.cy + mapa[id][1]] : null) };
    pos.set(c.canvas, out);
    return out;
  }
  // La nave de expositor: sin armas, a la escala que cabe en o.lado, girando o.giro (0 = quieta de frente). o = { cx, cy, lado, casco, rango, giro }
  const exhibe = (c, o) => nave(c, Object.assign({ e: E.encaje(o.lado, nvClase(o.rango, o.casco)), armas: [] }, o));
  // La miniatura de una nave en su lienzo (el menú de naves y la preparación de la misión): quieta y de frente. Dice si salió en 3D; si no, el que llama dibuja en 2D.
  function miniatura(cv, casco, rango) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    const ok = !!exhibe(c, { cx: cv.width / 2, cy: cv.height / 2, lado: cv.height, casco, rango, giro: 0 });
    if (ok) suelta();
    return ok;
  }
  // La estela de la galaxia de la comunidad (nvDibujaEstela) en el suelo del expositor, con la nave quieta de frente: la escala del mundo es la de la nave de muestra (S.nave.escala) y el suelo va aplastado por K
  function estela(c, S, o) {
    if (!S.lleva || !S.lleva.estela) return;
    const s = E.encaje(o.lado, nvClase(o.rango, o.casco)) / S.nave.escala, [, tam] = nvMotorRango(o.casco, o.rango);
    c.save(); c.translate(o.cx, o.cy); c.scale(s, s * E.K); c.translate(-S.nave.x, -S.nave.y);
    nvDibujaEstela(c, S, nvHull(o.casco, o.rango), NOVA_PIEZAS.radioTobera[tam]);
    c.restore();
  }
  // La última nave pintada en ese lienzo (para saber dónde tocar un anclaje), o null
  const de = cv => pos.get(cv) || null;
  // Suelta las pilas de las pantallas al salir (solo fuera de una misión: ahí las pilas son las de la partida)
  function suelta() { if (typeof NVP === 'undefined' || !NVP.S) NV.PilasNova.vacia(); }
  return { nave, exhibe, miniatura, estela, de, suelta };
})();
