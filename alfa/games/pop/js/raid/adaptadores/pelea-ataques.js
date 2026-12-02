// Fans of Pop · RAID, los ATAQUES del jefe CEO en la pelea a pantalla completa (adaptador de pantalla, tarea 488, nodo n5; Pepins 30-11-2026).
// Cuándo ataca y con qué lo dice el dominio (PP_RAID_PELEA.ataque, con la hora del servidor: todos los móviles ven el mismo a la vez):
// · maletín: se tapa con su maletín; tus golpes rebotan («¡PLONK!») y no se mandan.
// · facturas: le caen encima unas facturas (las mismas para todos); tócalas para romperlas; el toque en una factura no es golpe.
// · grito: tiembla todo y suelta una frase en grande.
// · avanza(r, ms, fase, p) cada fotograma · pinta(c, r, ms, fase, p) · bloquea(r, px, py, ms, fase, p) → true si el toque se lo queda el ataque.
// `p` = { x, y, tam } del CEO grande; `imagen(k)` da los dibujos de Yoshi (jefe-maletin, jefe-factura) si ya están.
'use strict';
const PP_RAID_PELEA_ATAQUES = (() => {
  const estados = new WeakMap();   // por raid: { desde (el ataque en marcha), facturas: [{ x, y, giro }] }
  const cfg = () => PP_CFG.raid.pelea;
  const de = r => estados.get(r) || (estados.set(r, { desde: null, facturas: [] }), estados.get(r));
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
  function maletin(c, p, a, imagen) {
    const sube = Math.min(1, a.progreso * 8, (1 - a.progreso) * 8), w = p.tam * 0.62, h = w * 0.72;
    const x = p.x - w / 2, y = p.y + p.tam * 0.38 - h * sube;
    const im = imagen('jefe-maletin');
    if (im) { c.drawImage(im, x - w * 0.1, y - h * 0.2, w * 1.2, h * 1.4); return; }
    c.fillStyle = '#8a5230'; c.strokeStyle = '#3a1f10'; c.lineWidth = 6;
    c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill(); c.stroke();
    c.fillStyle = '#ffc93a'; c.fillRect(p.x - w * 0.12, y - 16, w * 0.24, 18);
    c.fillRect(x + w * 0.15, y + h * 0.15, 18, 14); c.fillRect(x + w * 0.85 - 18, y + h * 0.15, 18, 14);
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
    if (a && a.tipo === 'maletin') maletin(c, p, a, imagen);
    for (const f of de(r).facturas) factura(c, f, p.tam, imagen);
  }

  const tocaFactura = (f, px, py, tam) => Math.abs(px - f.x) < tam * 0.13 && Math.abs(py - f.y) < tam * 0.16;
  function bloquea(r, px, py, ms, fase, p) {
    const s = de(r), k = s.facturas.findIndex(f => tocaFactura(f, px, py, p.tam));
    if (k >= 0) {
      s.facturas.splice(k, 1);
      r.fx.flota(tr('¡RAS!'), px, py - 30, '#fff', 34);
      ppPlop(1.4); ppVibra(10);
      return true;
    }
    if (!PP_RAID_PELEA.escudo(ms, fase, cfg())) return false;
    r.fx.flota(tr('¡PLONK!'), px, py - 40, '#9fe8ff', 40);
    ppBoing(1.6);
    return true;
  }

  return Object.freeze({ avanza, pinta, bloquea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PELEA_ATAQUES;
