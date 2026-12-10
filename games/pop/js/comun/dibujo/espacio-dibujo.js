// Fans of Pop · el DIBUJO de la región 4 «Espacio Profundo» (tarea 745): los AGUJEROS NEGROS GEMELOS (dibujos de Yoshi i-agujero-rosa e i-agujero-menta,
// elegidos por Pepins el 09-12-2026) en sus casillas sin burbuja, girando despacio; y los AVISOS de cada toque: el aro del PLANETA que se abre a dos
// casillas y el destello de los dos agujeros cuando la cruz pasa por ellos. También el planeta fantasma, el de un planeta ya hundido (tarea 804). Las reglas, en js/comun/mundos/regiones/espacio.js.
// Lo llaman ppPintaTablero (pintar.js: agujeros, dentro del zoom; ondas, encima) y ppFxToque (efectos.js: toque).
'use strict';
const PP_ESPACIO_DIBUJO = (() => {
  const est = { ondas: [] };   // { tipo: 'aro' | 'agujero', i, t0 } — el aro del planeta en i, o el destello del agujero i
  const VIDA = 0.55;
  // el PLANETA FANTASMA (tarea 804, Pepins 10-12-2026): el hueco de un planeta hundido guarda su poder (ppEfecto mira `esp`, no si sigue arriba),
  // así que se pinta transparente y latiendo despacio, para que se vea que tocarlo vuelve a hacer pop en su anillo
  function fantasma(c, x, y, r, i, t) {
    c.save(); c.globalAlpha = 0.38 + Math.sin(t * 2 + i) * 0.08;
    ppIconoEsp(c, 'i-planeta', x, y, r * 2.1, '#ffb36b');
    c.restore();
  }
  // los agujeros del tablero: el dibujo girando y latiendo un poco; si aún no ha llegado, un círculo oscuro con borde de su color. Y los planetas fantasma
  function agujeros(c, T, g, r, t) {
    if (!T.esp) return;
    for (let i = 0; i < T.esp.length; i++) {
      if (T.esp[i] === PP_ESP.planeta && !T.up[i] && (!T.mask || T.mask[i])) { const [x, y] = ppCentro(g, i); fantasma(c, x, y, r, i, t); continue; }
      if (!ppEsAgujero(T.esp[i])) continue;
      const [x, y] = ppCentro(g, i), rosa = T.esp[i] === PP_ESP.agujeroRosa, k = rosa ? 'i-agujero-rosa' : 'i-agujero-menta';
      c.save(); c.translate(x, y); c.rotate(Math.sin(t * 0.8 + i) * 0.12); c.scale(1 + Math.sin(t * 2.2 + i) * 0.03, 1 + Math.sin(t * 2.2 + i) * 0.03);
      if (PP_IMG[k]) ppDibujaEn(c, k, 0, 0, r * 2.7, true);
      else { c.beginPath(); c.arc(0, 0, r * 0.9, 0, Math.PI * 2); c.fillStyle = '#1d1840'; c.fill(); c.lineWidth = r * 0.25; c.strokeStyle = rosa ? '#ff9ccf' : '#7fe8d4'; c.stroke(); }
      c.restore();
    }
  }
  // tras el toque en i: el aro si era un planeta y el destello de los dos agujeros si la cruz ha pasado por ellos
  function toque(T, i, r) {
    if (!T.esp) return;
    const e = T.esp[i];
    if (e === PP_ESP.planeta) est.ondas.push({ tipo: 'aro', i, t0: null });
    if (e === 2 || e === PP_ESP.planeta || (e >= 4 && e <= PP_ESP.camaleonCruz)) return;   // solo la cruz de siempre pasa por los agujeros (ppEfecto, niveles.js)
    if (!ppSaltaAgujeros(T.n, T.mask, T.esp, i).some(j => r.pops.includes(j) || (r.subes || []).includes(j) || (r.grietas || []).includes(j))) return;
    for (let h = 0; h < T.esp.length; h++) if (ppEsAgujero(T.esp[h])) est.ondas.push({ tipo: 'agujero', i: h, t0: null });
  }
  // el aro del planeta: un cuadrado redondeado a dos casillas que se abre y se apaga; el destello: un círculo blanco que crece
  function ondas(c, T, t) {
    for (const o of est.ondas) if (o.t0 === null) o.t0 = t;
    est.ondas = est.ondas.filter(o => t - o.t0 < VIDA);
    if (!est.ondas.length || !T || !T.n) return;
    const g = ppGeom(T.n);
    c.save();
    for (const o of est.ondas) {
      const k = (t - o.t0) / VIDA, [x, y] = ppCentro(g, o.i);
      c.globalAlpha = 1 - k;
      if (o.tipo === 'aro') {
        const d = g.celda * (1.6 + 0.9 * k);
        c.lineWidth = g.celda * 0.28; c.strokeStyle = '#ffb36b'; c.beginPath(); c.roundRect(x - d, y - d, 2 * d, 2 * d, g.celda * 0.7); c.stroke();
      } else {
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, g.celda * (0.5 + 0.7 * k), 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  }
  return Object.freeze({ agujeros, toque, ondas });
})();
