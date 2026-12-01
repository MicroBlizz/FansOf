// Fans of Nova · EFECTOS DEL DIBUJO 3D (modo 3D, flag nova-3d, ADR 255): balas con altura (salen de la boca de la torreta y bajan a la altura del casco del blanco), rayos, impactos, partículas, el salto FTL,
// los aros de peligro y, encima de la escena ya ampliada, los números de daño y los rótulos de los enemigos (nítidos, sin ampliar). Recibe el contexto de un fotograma de NV.Escena3d (dibujo-3d.js).
'use strict';
NV.Efectos3d = (() => {
  const TAU = Math.PI * 2;
  const vuelos = new WeakMap();   // bala → { z0, zt, x0, y0, d0 } al verla por primera vez; partícula → su altura
  const E = () => NV.Escena3d;
  const dentro = (cx, x, y, m = 8) => x > -m && x < cx.pant.W + m && y > -m && y < cx.pant.H + m;

  // ---- aro de peligro bajo cada enemigo con pila (rojo = huye, naranja = cuidado, amarillo = parecido, verde = presa) ----
  function aro(cx, c) {
    const e = c.e, { g, S } = cx;
    if (!c.res || e.d.pasivo || e.d.nido || e.d.jefe) return;
    const df = e.rango - S.nave.rango, [sx, sy] = cx.proj(e.x, e.y, 0), R = (e.r + 4) * cx.P;
    g.globalAlpha = df >= 4 ? 0.55 + 0.4 * Math.sin(S.t * 8) : 0.75; g.strokeStyle = df >= 4 ? '#ff3b3b' : df >= 2 ? '#ff9a3c' : df >= -1 ? '#ffe066' : '#6bff8a'; g.lineWidth = df >= 4 ? 2 : 1;
    g.beginPath(); g.ellipse(sx, sy, R, R * cx.K, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
  }

  // ---- balas: la altura baja (o sube) del cañón al casco del blanco, según lo recorrido ----
  const centroNave = cx => (E().alturas.get(cx.S.nave) || { zc: 8 }).zc;
  // El blanco de una bala tuya: el enemigo más cercano dentro del cono de su rumbo (o el que persigue)
  function blancoDe(cx, b, v) {
    if (b.guia && !b.guia.muerto) return b.guia;
    const ux = b.vx / v, uy = b.vy / v, alc = v * (b.vida || 1);
    let mejor = null, md = Infinity;
    for (const c of cx.cosas) {
      if (c.nave) continue;
      const dx = c.x - b.x, dy = c.y - b.y, d = Math.hypot(dx, dy);
      if (d < md && d < alc + c.e.r && (dx * ux + dy * uy) / (d || 1) > 0.94) { md = d; mejor = c.e; }
    }
    return mejor;
  }
  function nuevoVuelo(cx, b, mia) {
    const v = Math.hypot(b.vx, b.vy) || 1;
    if (mia) {
      const blanco = blancoDe(cx, b, v), z0 = E().alturasArma.get(b.w) || centroNave(cx), zt = blanco ? (E().alturas.get(blanco) || { zc: z0 }).zc : z0;
      return { z0, zt, x0: b.x, y0: b.y, d0: Math.max(1, blanco ? Math.hypot(blanco.x - b.x, blanco.y - b.y) : 1) };
    }
    const z0 = E().alturaEn(cx, b.x, b.y, 2) || 6, zt = centroNave(cx);
    return { z0, zt, x0: b.x, y0: b.y, d0: Math.max(1, Math.hypot(cx.S.nave.x - b.x, cx.S.nave.y - b.y)) };
  }
  function alturaBala(cx, b, mia) {
    let r = vuelos.get(b);
    if (!r) { r = nuevoVuelo(cx, b, mia); vuelos.set(b, r); }
    return r.z0 + (r.zt - r.z0) * Math.min(1, Math.hypot(b.x - r.x0, b.y - r.y0) / r.d0);
  }
  // Una bala: su estela (luz que se suma), su cuerpo y su sombra en el suelo
  function bala(cx, b, mia) {
    const { g, P } = cx, z = alturaBala(cx, b, mia), [x, y] = cx.proj(b.x, b.y, z);
    if (!dentro(cx, x, y, 30)) return;
    const v = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / v, uy = b.vy / v, rail = b.portador === 'railgun' || (b.w && b.w.portador === 'railgun');
    const largo = rail ? b.r * 4 : v * (b.misil ? 0.12 : 0.045), [tx, ty] = cx.proj(b.x - ux * largo, b.y - uy * largo, z), s = Math.max(1, Math.round(b.r * P * 1.1));
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.strokeStyle = b.color; g.lineWidth = Math.max(1, Math.round(b.r * P * 1.4));
    g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke();
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (z > 2) { const [gx, gy] = cx.proj(b.x, b.y, 0); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(gx, gy, 1, 1); }
    g.fillStyle = b.color; g.fillRect(x - (s >> 1), y - (s >> 1), s, s);
    g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1);
  }
  // Los rayos (láser tuyo y de los enemigos): de la boca al casco del blanco
  function rayo(cx, x0, y0, z0, x1, y1, z1, color, grueso) {
    const { g } = cx, [a, b] = cx.proj(x0, y0, z0), [c, d] = cx.proj(x1, y1, z1);
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = color; g.lineWidth = Math.max(1, Math.round(grueso * cx.z * cx.P * 0.6));
    g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.globalCompositeOperation = 'source-over';
  }
  function rayos(cx) {
    const { S } = cx, hover = (E().alturas.get(S.nave) || { alt: 8 }).alt;
    for (const w of S.nave.armas) if (w.rayo > 0) rayo(cx, w.x, w.y, E().alturasArma.get(w) || hover + 4, w.rx, w.ry, E().alturaEn(cx, w.rx, w.ry, 2), NOVA_ARMAS.cargas[w.carga].color, 3 + w.rayo * 20);
    for (const r of S.rayosE) { cx.g.globalAlpha = Math.min(1, r.t * 9); rayo(cx, r.x, r.y, E().alturaEn(cx, r.x, r.y, 2) || 8, r.rx, r.ry, centroNave(cx), r.color, 2 + r.g); cx.g.globalAlpha = 1; }
  }

  // ---- impactos, destellos y chispas ----
  function destellos(cx) {
    const { g, P, S } = cx;
    g.globalCompositeOperation = 'lighter';
    for (const f of S.fx) {
      const [x, y] = cx.proj(f.x, f.y, E().alturaEn(cx, f.x, f.y, 2));
      if (!dentro(cx, x, y, f.r * 3 * P)) continue;
      if (f.tipo === 'flash') { const r = Math.max(1, Math.round(f.r * (0.6 + f.t * 4) * P)); g.globalAlpha = Math.min(1, f.t * 6) * 0.8; g.fillStyle = f.color; if (r < 3) g.fillRect(x - r, y - r, r * 2, r * 2); else { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } continue; }
      const R = Math.max(1, f.r * (1.4 - f.t * 2) * P); g.globalAlpha = Math.max(0, f.t * 2.4); g.strokeStyle = f.color; g.lineWidth = 1;
      g.beginPath(); g.ellipse(x, y, R, R * cx.K, 0, 0, TAU); g.stroke();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function particulas(cx) {
    const { g, P, S } = cx;
    g.globalCompositeOperation = 'lighter';
    for (const p of S.parts) {
      let z = vuelos.get(p);
      if (z === undefined) { z = E().alturaEn(cx, p.x, p.y, 2) + 2; vuelos.set(p, z); }
      const [x, y] = cx.proj(p.x, p.y, z);
      if (!dentro(cx, x, y)) continue;
      const q = Math.max(1, Math.round((p.s || 4 * cx.z) * P * 0.7));
      g.globalAlpha = Math.max(0, Math.min(1, p.t * 2)); g.fillStyle = p.color; g.fillRect(x, y, q, q);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  // ---- el salto FTL: una raya de luz que se encoge hasta la nave, que va apareciendo ----
  function saltos(cx) {
    const { g, S, P } = cx;
    for (const s of S.saltos) {
      const [wx, wy] = nvSaltoPos(s), k = Math.min(1, s.t / NV_SALTO_T), r = (NV_ENEM[s.tipo] ? NV_ENEM[s.tipo].r : 20) * nvFactor(s.rango || 1), z = r * 0.6;
      const largo = (1 - k) * Math.hypot(s.x - s.x0, s.y - s.y0) * 0.5 + r, a = Math.atan2(s.y - s.y0, s.x - s.x0), [x, y] = cx.proj(wx, wy, z), [x0, y0] = cx.proj(wx - Math.cos(a) * largo, wy - Math.sin(a) * largo, z);
      if (!dentro(cx, x, y, 80) && !dentro(cx, x0, y0, 80)) continue;
      g.globalCompositeOperation = 'lighter'; g.lineWidth = Math.max(1, Math.round(r * 0.5 * P)); g.strokeStyle = 'rgba(160,240,255,.85)';
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
      g.lineWidth = 1; g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
      if (k > 0.8) { const q = Math.round((k - 0.8) * 5 * r * P * 0.8) + 1; g.globalAlpha = 1 - (k - 0.8) * 2; g.fillStyle = '#bff4ff'; g.fillRect(x - q, y - q, q * 2, q * 2); g.globalAlpha = 1; }
      g.globalCompositeOperation = 'source-over';
      cuerpoSalto(cx, s, wx, wy, k, r);
    }
  }
  function cuerpoSalto(cx, s, wx, wy, k, r) {   // la nave que llega, medio transparente hasta que aterriza
    const f = nvFacSector(cx.S), sid = f && (s.tipo in NV_ENEM_FAC_ETAPA || s.tipo === 'jefe') ? f + '-' + s.tipo : '';
    if (sid && !NVE.meta[sid]) nvFacSpriteEnemigo(sid);
    const id = sid && NVE.meta[sid] ? sid : s.tipo, res = NVE.meta[id] && NV.Precocina3d.enemigo(id, s.tipo, NV.PilasNova.tamEnemigo(id, r, cx.P));
    if (!res) return;
    const [x, y] = cx.proj(wx, wy, r * 0.6);
    LONCHAS.pinta(cx.g, res.pila, x, y, s.ang + cx.cam.rot, cx.op, Math.min(1, 0.3 + 0.7 * k));
  }

  // ---- el fotograma: lo que va sobre la escena, dentro del lienzo pequeño ----
  function dibuja(cx) {
    saltos(cx);
    for (const b of cx.S.eproy) bala(cx, b, false);
    rayos(cx);
    for (const b of cx.S.proy) bala(cx, b, true);
    destellos(cx);
    particulas(cx);
  }

  // ---- encima de la escena ampliada (en píxeles de pantalla): números de daño y rótulos de los enemigos ----
  function numeros(c, cx) {
    const { S } = cx, vs = cx.es * cx.P;
    c.textAlign = 'center';
    for (const t of S.nums) {
      const [x, y] = cx.proj(t.x, t.y, E().alturaEn(cx, t.x, t.y, 2));
      if (!dentro(cx, x, y, 40)) continue;
      const zt = Math.pow(cx.z, 0.6);
      c.globalAlpha = Math.min(1, t.t * 2); c.font = (t.g ? '800 ' + 20 * zt * vs + 'px' : '700 ' + 14 * zt * vs + 'px') + ' Baloo 2, sans-serif'; c.lineWidth = 4 * zt * vs; c.strokeStyle = '#1a0f2e';
      c.strokeText(t.txt, x * cx.es, y * cx.es); c.fillStyle = t.color; c.fillText(t.txt, x * cx.es, y * cx.es);
    }
    c.globalAlpha = 1;
  }
  function rotulo(c, cx, k) {
    const e = k.e, d = e.d, vs = cx.es * cx.P, [sx, sy] = cx.proj(e.x, e.y, k.alt + (k.res ? k.res.alto / cx.P : e.r)), x = sx * cx.es, y = sy * cx.es, r = e.r * vs;
    if (!dentro(cx, sx, sy, 40)) return;
    c.textAlign = 'center'; c.lineWidth = 3;
    if (!d.pasivo && !d.nido && !d.jefe && !d.capitan) {
      const df = e.rango - cx.S.nave.rango;
      c.fillStyle = df >= 4 ? '#ff3b3b' : df >= 2 ? '#ff9a3c' : df >= -1 ? '#ffe066' : '#6bff8a'; c.font = '800 ' + Math.max(11, r * 0.5) + 'px Baloo 2, sans-serif'; c.strokeStyle = '#1a0f2e';
      c.strokeText(String(e.rango), x, y - 8); c.fillText(String(e.rango), x, y - 8);
    }
    if (d.capitan) { c.fillStyle = '#fff'; c.font = '800 13px Baloo 2, sans-serif'; c.strokeStyle = '#1a0f2e'; c.strokeText(tr(d.nombre) + ' ' + e.rango, x, y - 20); c.fillText(tr(d.nombre) + ' ' + e.rango, x, y - 20); }
    if (e.hp < e.hpMax || d.jefe || d.capitan) { c.fillStyle = '#1a0f2e'; c.fillRect(x - r, y - 12, 2 * r, 5); c.fillStyle = d.jefe ? '#ff4b9a' : '#ff6b6b'; c.fillRect(x - r, y - 12, 2 * r * Math.max(0, e.hp / e.hpMax), 5); }
  }
  function superpone(c, cx) {
    for (const k of cx.cosas) if (!k.nave && k.e) rotulo(c, cx, k);   // también los que van planos (sin pila): su rótulo a la altura de su radio
    numeros(c, cx);
  }

  return { aro, dibuja, superpone, alturaBala };
})();
