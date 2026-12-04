// Fans of Pop · RAID, los ATAQUES del jefe CEO en la pelea a pantalla completa (adaptador de pantalla, tarea 488, nodo n5; Pepins 30-11-2026).
// Cuándo ataca y con qué lo dice el dominio (PP_RAID_PELEA.ataque, con la hora del servidor: todos los móviles ven el mismo a la vez):
// · maletín: se tapa con su maletín; tus golpes rebotan («¡PLONK!») y no se mandan.
// · facturas: le caen encima unas facturas (las mismas para todos); tócalas para romperlas; el toque en una factura no es golpe.
// · grito: tiembla todo y suelta una frase en grande.
// · avanza(r, ms, fase, p) cada fotograma · pinta(c, r, ms, fase, p) · bloquea(r, px, py, ms, fase, p) → true si el toque se lo queda el ataque.
// `p` = { x, y, tam } del CEO grande; `imagen(k)` da los dibujos de Yoshi (jefe-maletin, jefe-factura) si ya están.
// Con vida (tarea 525): el maletín se tambalea y suelta chispas al rebotar un golpe, y cada factura rota se deshace en trocitos de papel.
'use strict';
const PP_RAID_PELEA_ATAQUES = (() => {
  const estados = new WeakMap();   // por raid: { desde (el ataque en marcha), facturas: [{ x, y, giro }], rebote: { ms, x, y }, trozos: [] }
  const REBOTE_MS = 450, TROZOS_MS = 700, TROZOS = 6, CHISPAS = 8;
  const cfg = () => PP_CFG.raid.pelea;
  const de = r => estados.get(r) || (estados.set(r, { desde: null, facturas: [], rebote: null, trozos: [] }), estados.get(r));
  // un número de 0 a 1 que sale igual en todos los móviles para el mismo ataque y la misma factura
  const mezcla = (n, k) => { const s = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };

  function empieza(r, a, p) {
    const s = de(r);
    if (a.tipo === 'facturas') {
      s.facturas = Array.from({ length: cfg().ataques.facturas }, (_, k) => ({
        x: p.x + (mezcla(a.desdeMs, k) - 0.5) * p.tam * 0.8, y: p.y + (mezcla(a.desdeMs, k + 9) - 0.5) * p.tam * 0.7, giro: (mezcla(a.desdeMs, k + 17) - 0.5) * 0.8,
      }));
      ppBoing(0.7);
    } else if (a.tipo === 'grito') {
      r.fx.tiembla(1.6);
      r.fx.flota(tr('¡GRRR!'), p.x, p.y - p.tam * 0.55, '#ff4a6a', 70);
      play('wail');
      r.voces.ceo('furioso', true);
      ppVibra(60);
    } else { play('clank'); ppBoing(0.5); }
  }
  function avanza(r, ms, fase, p) {
    const s = de(r), a = PP_RAID_PELEA.ataque(ms, fase, cfg());
    if (a && a.desdeMs !== s.desde) { s.desde = a.desdeMs; empieza(r, a, p); }
    if (!a || a.tipo !== 'facturas') s.facturas = [];   // al acabar el ataque se las lleva el viento
  }

  // el maletín, de Yoshi si está; si no, uno dibujado, delante de la barriga
  // cuánto se tambalea el maletín tras un rebote (radianes): un vaivén que se apaga en REBOTE_MS
  function tambaleo(s, ms) {
    const t = s.rebote ? ms - s.rebote.ms : Infinity;
    return t < REBOTE_MS ? Math.sin(t / 35) * 0.35 * (1 - t / REBOTE_MS) : 0;
  }
  function maletin(c, p, a, imagen, giro) {
    const sube = Math.min(1, a.progreso * 8, (1 - a.progreso) * 8), w = p.tam * 0.62, h = w * 0.72;
    const y = p.y + p.tam * 0.38 - h * sube, cy = y + h / 2;
    c.save(); c.translate(p.x, cy); c.rotate(giro); c.translate(-p.x, -cy);
    dibujaMaletin(c, p.x - w / 2, y, w, h, imagen('jefe-maletin'));
    c.restore();
  }
  function dibujaMaletin(c, x, y, w, h, im) {
    if (im) { c.drawImage(im, x - w * 0.1, y - h * 0.2, w * 1.2, h * 1.4); return; }
    c.fillStyle = '#8a5230'; c.strokeStyle = '#3a1f10'; c.lineWidth = 6;
    c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill(); c.stroke();
    c.fillStyle = '#ffc93a'; c.fillRect(x + w / 2 - w * 0.12, y - 16, w * 0.24, 18);
    c.fillRect(x + w * 0.15, y + h * 0.15, 18, 14); c.fillRect(x + w * 0.85 - 18, y + h * 0.15, 18, 14);
  }
  // las chispas del rebote: CHISPAS rayitas doradas que salen en círculo desde donde pegaste
  function chispas(c, s, ms) {
    const t = s.rebote ? (ms - s.rebote.ms) / REBOTE_MS : 1;
    if (t >= 1) return;
    c.save(); c.strokeStyle = '#ffd84a'; c.lineWidth = 5; c.lineCap = 'round'; c.globalAlpha = 1 - t;
    for (let k = 0; k < CHISPAS; k++) {
      const ang = (k / CHISPAS) * Math.PI * 2, r0 = 20 + t * 90, r1 = r0 + 22;
      c.beginPath(); c.moveTo(s.rebote.x + Math.cos(ang) * r0, s.rebote.y + Math.sin(ang) * r0);
      c.lineTo(s.rebote.x + Math.cos(ang) * r1, s.rebote.y + Math.sin(ang) * r1); c.stroke();
    }
    c.restore();
  }
  // los trocitos de una factura rota: salen despedidos, giran y caen; se van solos al pasar TROZOS_MS
  function rompe(s, f, ms) {
    for (let k = 0; k < TROZOS; k++) {
      const ang = (k / TROZOS) * Math.PI * 2 + f.giro;
      s.trozos.push({ x: f.x, y: f.y, vx: Math.cos(ang) * 260, vy: Math.sin(ang) * 260 - 180, giro: ang, desde: ms, rosa: k % 3 === 0 });
    }
  }
  function trozos(c, s, ms, tam) {
    s.trozos = s.trozos.filter(t => ms - t.desde < TROZOS_MS);
    const lado = tam * 0.06;
    for (const t of s.trozos) {
      const seg = (ms - t.desde) / 1000;
      c.save(); c.globalAlpha = 1 - (ms - t.desde) / TROZOS_MS;
      c.translate(t.x + t.vx * seg, t.y + t.vy * seg + 700 * seg * seg); c.rotate(t.giro + seg * 9);
      c.fillStyle = t.rosa ? '#ff9ccf' : '#fffbe8'; c.fillRect(-lado / 2, -lado / 3, lado, lado * 0.66);
      c.restore();
    }
  }
  function factura(c, f, tam, imagen) {
    const w = tam * 0.2, h = w * 1.3, im = imagen('jefe-factura');
    c.save(); c.translate(f.x, f.y); c.rotate(f.giro);
    if (im) c.drawImage(im, -w * 0.7, -h * 0.6, w * 1.4, h * 1.2);
    else {
      c.fillStyle = '#fffbe8'; c.strokeStyle = '#c9b49a'; c.lineWidth = 3;
      c.fillRect(-w / 2, -h / 2, w, h); c.strokeRect(-w / 2, -h / 2, w, h);
      c.fillStyle = '#ff5fa2'; c.fillRect(-w / 2, -h / 2, w, h * 0.16);
      c.fillStyle = '#d8c8b8'; for (let k = 0; k < 4; k++) c.fillRect(-w * 0.35, -h * 0.15 + k * h * 0.14, w * 0.7, 3);
    }
    c.restore();
  }
  function pinta(c, r, ms, fase, p, imagen) {
    const a = PP_RAID_PELEA.ataque(ms, fase, cfg());
    const s = de(r);
    if (a && a.tipo === 'maletin') { maletin(c, p, a, imagen, tambaleo(s, ms)); chispas(c, s, ms); }
    for (const f of s.facturas) factura(c, f, p.tam, imagen);
    trozos(c, s, ms, p.tam);
  }

  const tocaFactura = (f, px, py, tam) => Math.abs(px - f.x) < tam * 0.13 && Math.abs(py - f.y) < tam * 0.16;
  function bloquea(r, px, py, ms, fase, p) {
    const s = de(r), k = s.facturas.findIndex(f => tocaFactura(f, px, py, p.tam));
    if (k >= 0) {
      rompe(s, s.facturas.splice(k, 1)[0], ms);
      r.fx.flota(tr('¡RAS!'), px, py - 30, '#fff', 34);
      ppPlop(1.4); ppVibra(10);
      return true;
    }
    if (!PP_RAID_PELEA.escudo(ms, fase, cfg())) return false;
    r.fx.flota(tr('¡PLONK!'), px, py - 40, '#9fe8ff', 40);
    s.rebote = { ms, x: px, y: py };
    ppBoing(1.6);
    return true;
  }

  return Object.freeze({ avanza, pinta, bloquea, tambaleo: (r, ms) => tambaleo(de(r), ms), trozos: r => de(r).trozos.length });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PELEA_ATAQUES;
