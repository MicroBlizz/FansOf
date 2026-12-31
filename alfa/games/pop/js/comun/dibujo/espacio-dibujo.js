// Fans of Pop · el DIBUJO de la región 4 «Espacio Profundo» (tarea 745): los AGUJEROS NEGROS GEMELOS (dibujos de Yoshi i-agujero-rosa e i-agujero-menta,
// elegidos por Pepins el 09-12-2026) en sus casillas sin burbuja, girando despacio; y los AVISOS de cada toque: el aro del PLANETA que se abre a dos
// casillas y el destello de los dos agujeros cuando la cruz pasa por ellos. También el planeta fantasma, el de un planeta ya hundido (tarea 804). Las reglas, en js/comun/mundos/regiones/espacio.js.
// Lo llaman ppPintaTablero (pintar.js: agujeros, dentro del zoom; ondas, encima), ppFxToque (efectos.js: toque) y el salto de un compañero (partida.js: salto).
'use strict';
const PP_ESPACIO_DIBUJO = (() => {
  const est = { ondas: [] };   // { tipo: 'aro' | 'agujero' | 'onda' | 'portal', i, t0, rosa? } — ver toque y salto
  const VIDA = 0.55, VIDA_SALTO = 0.85;
  const vida = o => (o.tipo === 'onda' || o.tipo === 'portal' ? VIDA_SALTO : VIDA);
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
  // un COMPAÑERO cae en i (Pepins, 10-12-2026, tarea 747: «no se ve» lo que hacen): en un planeta, una onda rosa que se abre hasta su anillo;
  // pegado a un agujero, un portal de colores en ese agujero y en su gemelo, por donde sale la cruz
  function salto(T, i) {
    if (!T.esp || !T.mask) return;
    if (T.esp[i] === PP_ESP.planeta) { est.ondas.push({ tipo: 'onda', i, t0: null }); return; }
    if (!ppSaltaAgujeros(T.n, T.mask, T.esp, i).length) return;
    for (let h = 0; h < T.esp.length; h++) if (ppEsAgujero(T.esp[h])) est.ondas.push({ tipo: 'portal', i: h, t0: null, rosa: T.esp[h] === PP_ESP.agujeroRosa });
  }
  function pintaSalto(c, o, x, y, k, celda) {
    c.globalAlpha = Math.min(1, (1 - k) * 1.6);
    if (o.tipo === 'onda') {
      const r = celda * (0.6 + 2.2 * k);
      c.fillStyle = 'rgba(255, 110, 199, 0.28)'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      c.lineWidth = celda * 0.32; c.strokeStyle = '#ff6ec7'; c.stroke();
      c.lineWidth = celda * 0.12; c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(x, y, r * 0.86, 0, Math.PI * 2); c.stroke();
      return;
    }
    const rosa = o.rosa, r = celda * (0.7 + 1.1 * k);
    for (let a = 0; a < 3; a++) {
      c.lineWidth = celda * 0.18; c.strokeStyle = a === 1 ? '#ffffff' : rosa ? '#ff6ec7' : '#4fdcc0';
      c.beginPath(); c.arc(x, y, r * (1 - a * 0.25), k * 9 + a * 2, k * 9 + a * 2 + Math.PI * 1.4); c.stroke();
    }
  }
  // el aro del planeta: un cuadrado redondeado a dos casillas que se abre y se apaga; el destello: un círculo blanco que crece
  function ondas(c, T, t) {
    for (const o of est.ondas) if (o.t0 === null) o.t0 = t;
    est.ondas = est.ondas.filter(o => t - o.t0 < vida(o));
    if (!est.ondas.length || !T || !T.n) return;
    const g = ppGeom(T.n);
    c.save();
    for (const o of est.ondas) {
      const k = (t - o.t0) / vida(o), [x, y] = ppCentro(g, o.i);
      if (o.tipo === 'onda' || o.tipo === 'portal') { pintaSalto(c, o, x, y, k, g.celda); continue; }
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
  // en los mundos del Espacio (31 a 40) los pops son oscuros y el reventado casi no se distinguía: se pinta como un hueco
  const hunde = mundo => mundo >= 30 && mundo < 40;
  function hueco(c, r) {
    c.beginPath(); c.arc(0, 0, r * 0.92, 0, Math.PI * 2); c.fillStyle = 'rgba(8,10,35,0.55)'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(160,190,255,0.55)'; c.stroke();
    c.beginPath(); c.arc(0, 0, r * 0.22, 0, Math.PI * 2); c.fillStyle = 'rgba(160,190,255,0.5)'; c.fill();
  }
  // y la que falta por pulsar se aclara con el color de su fila, para que destaque sobre los huecos (tarea 1085)
  function realza(c, y, r, color) {
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.6; c.fillStyle = color;
    c.beginPath(); c.arc(0, y, r * 1.08, 0, Math.PI * 2); c.fill(); c.restore();
  }
  return Object.freeze({ agujeros, toque, salto, ondas, hunde, hueco, realza });
})();
