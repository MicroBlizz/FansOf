// Fans Of · paquete games/rumble-clasico/paquetes/juego-2.js (construir, ADR 276): 24 archivos; la tabla de líneas va en games/rumble-clasico/paquetes/juego-2.js.lineas.json
// Fans of Rumble · Habilidades locas (octubre de 2026): lo que hacen en la partida. Su dibujo está en 07g-habilidades-locas-dibujo.js.
// Llamada del CEO, Modo Súper, Wallhack, Ragdoll, Lag, Modo Dios, Bullet Time, Lootbox humana, Spam de emotes, Ping 999, Clipping y Pay to Win.
// Todo lo que decide la partida usa el azar con semilla (srnd); lo visual, Math.random. Se engancha con una línea en: applyAbility (aplica), onLand (llega),
// tickExtras (tick), deathExtras (muere), hurt (golpe), acquire/targetable/separate (Clipping), updateGame (update) y resetMatch (reset).
'use strict';
const LOCAS = {
  manos: [], cuerpos: [], cajas: [], pings: [], cupulas: [], glitches: [], fantasmas: [],
  reset() { this.manos = []; this.cuerpos = []; this.cajas = []; this.pings = []; this.cupulas = []; this.glitches = []; this.fantasmas = []; },
  // desde applyAbility: v es el valor de la copia; sh, entre cuántas unidades se reparte (cartas de enjambre e invocaciones)
  aplica(u, id, v, sh) {
    u.loca = true;
    switch (id) {
      case 'ceo': u.abCeo = v / sh; break;
      case 'super': u.abSuper = v; break;
      case 'wallhack': u.abWallh = v; break;
      case 'ragdoll': u.abRag = v / sh; break;
      case 'lag': u.abLag = v / 100; u.lagHist = []; u.lagCd = 6; break;
      case 'dios': u.abDios = v; break;
      case 'bullet': u.abBullet = v; break;
      case 'lootbox': u.abLoot = v / 100; u.lootSh = sh; break;
      case 'emotes': u.abEmote = v; u.emoteT = 3; break;
      case 'ping': u.abPing = v / 100; break;
      case 'clipping': u.abClip = v; break;
      case 'p2w': u.abP2W = true; u.mDmg *= 1 + v / 100; break;
      default: u.loca = false;
    }
  },
  // desde onLand: lo que pasa al tocar el suelo
  llega(u) {
    if (u.abDios) { u.godT = u.abDios; addNum(u.x, u.y, topOf(u) + 26, 'GOD MODE', '#ffe14d', 15); flashAt(u.x, u.y, topOf(u) * 0.5, 70, '255,225,77', 0.35); play('crown'); }
    if (u.abClip) { u.clipT = u.abClip; u.target = null; u.retarget = 0; addNum(u.x, u.y, topOf(u) + 22, 'NOCLIP', '#7be04a', 14); play('blip'); }
    if (u.abWallh) u.whT = 0.8;
  },
  // desde tickExtras: cada tick de cada unidad (también las que no tienen habilidades locas, por la cámara lenta)
  tick(u, dt) {
    if (u.lentoT > 0) { u.lentoT -= dt; u.atkT += dt * 0.5; }   // Bullet Time: atacan a la mitad de ritmo (y andan a la mitad: slowT)
    if (!u.loca) return;
    if (u.godT > 0) u.godT -= dt;
    if (u.lagFx > 0) u.lagFx -= dt;
    if (u.p2wFx > 0) u.p2wFx -= dt;
    if (u.clipT > 0) { u.clipT -= dt; if (u.clipT <= 0) { u.target = null; u.retarget = 0; } }
    if (u.whT > 0) { u.whT -= dt; if (u.whT <= 0) this.wallhack(u); }
    if (u.superT > 0) { u.superT -= dt; if (u.superT <= 0) { u.mDmg /= 1.5; u.mSpeed /= 1.3; u.mCd /= 0.8; } }
    if (u.abSuper && !u.superUsado && u.hp < u.maxHp * 0.35) {   // Modo Súper: se transforma una vez
      u.superUsado = true; u.superT = u.abSuper; u.superIni = G.t; u.mDmg *= 1.5; u.mSpeed *= 1.3; u.mCd *= 0.8;
      addNum(u.x, u.y, topOf(u) + 28, '¡MODO SÚPER!', '#ffe14d', 17); flashAt(u.x, u.y, topOf(u) * 0.5, 110, '255,215,60', 0.45); ring(u.x, u.y, 6, 90, 'rgba(255,215,60,.95)', 0.45, 6); shake(5); play('hype');
      if (u.team === 'p') chatEv('ability', null, null, 0.5, 12);
    }
    if (u.abBullet && !u.bulletUsado && u.hp < u.maxHp * 0.4) {   // Bullet Time: una vez, con poca vida
      u.bulletUsado = true; const r = 110;
      for (const o of units) if (o.alive && o.team !== u.team && !o.immuneCC && dst(o, u) <= r) { o.slowT = Math.max(o.slowT, u.abBullet); o.lentoT = Math.max(o.lentoT || 0, u.abBullet); }
      this.cupulas.push({ x: u.x, y: u.y, r, t: 0, dur: u.abBullet }); addNum(u.x, u.y, topOf(u) + 26, 'BULLET TIME', '#9fd8ff', 15); play('womp');
    }
    if (u.abLag) {   // Lag: guarda dónde estaba y cada 6 s vuelve allí (2 s atrás) y se cura un poco
      u.lagAcc = (u.lagAcc || 0) + dt; if (u.lagAcc >= 0.25) { u.lagAcc = 0; u.lagHist.push([u.x, u.y]); if (u.lagHist.length > 8) u.lagHist.shift(); }
      u.lagCd -= dt;
      if (u.lagCd <= 0 && u.lagHist.length >= 8 && u.stunT <= 0) {
        u.lagCd = 6; const [x, y] = u.lagHist[0];
        this.fantasmas.push({ type: u.type, face: u.face, x: u.x, y: u.y, ms: u.mScale || 1, t: 0 });
        u.x = x; u.y = y; u.lagHist = []; u.lagFx = 0.5; u.target = null; u.retarget = 0;
        u.hp = Math.min(u.maxHp, u.hp + u.maxHp * u.abLag);
        addNum(u.x, u.y, topOf(u) + 22, '¡LAG!', '#ff4b5c', 15); play('blip');
      }
    }
    if (u.abEmote) {   // Spam de emotes: cada 7 s baila y los de alrededor se quedan mirando
      if (u.bailaT > 0) u.bailaT -= dt;
      u.emoteT -= dt;
      if (u.emoteT <= 0 && u.stunT <= 0) {
        const cerca = units.filter(o => o.alive && o.team !== u.team && o.deployT <= 0 && !o.immuneCC && !o.jump && dst(o, u) - o.r <= 80);
        if (!cerca.length) u.emoteT = 0.5;
        else { u.emoteT = 7; u.bailaT = 0.9; for (const o of cerca) { o.stunT = Math.max(o.stunT, u.abEmote); o.stunKind = 'emote'; o.emoteN = (o.id + SIM.tick) % 4; } addNum(u.x, u.y, topOf(u) + 24, '¡BAILE!', '#ff9be6', 14); play('laugh'); }
      }
    }
  },
  // Wallhack: avanza de golpe por su camino (con los mismos puentes que andando) hasta abWallh de distancia o hasta tener a tiro a su objetivo
  wallhack(u) {
    const t = u.target && u.target.alive ? u.target : laneStruct(u); if (!t) return;
    const ox = u.x, oy = u.y, sl = u.slowT; let queda = u.abWallh, n = 0; u.slowT = 0;
    while (queda > 1 && n++ < 500) { const px = u.x, py = u.y; moveToward(u, t.x, t.y, 0.02); const d = hyp(u.x - px, u.y - py); if (d < 0.05 || edgeDist(u, t) <= rangeOf(u)) break; queda -= d; }
    u.slowT = sl; u.runDist = 0; u.moving = false; u.target = null; u.retarget = 0;
    u.stealthT = Math.max(u.stealthT || 0, 1.5); u.abSurprise = u.abSurprise || 2;   // llega invisible y su primer golpe hace el doble
    this.glitches.push({ x0: ox, y0: oy, x1: u.x, y1: u.y, t: 0 }); addNum(u.x, u.y, topOf(u) + 22, 'WALLHACK', '#7be04a', 14); play('zap');
  },
  // desde deathExtras
  muere(t) {
    if (t.abCeo) { this.manos.push({ x: t.x, y: t.y, team: t.team, dmg: t.abCeo * (t.mLvl || 1), t: 0 }); addNum(t.x, t.y, topOf(t) + 26, '¡LLAMADA DEL CEO!', '#ffcb3d', 14); play('horn'); }
    if (t.abRag) {   // vuela hacia el enemigo más cercano (o hacia delante)
      let best = null, bd = 150; for (const o of units) if (o.alive && o.team !== t.team && o.deployT <= 0) { const d = dst(o, t); if (d < bd) { bd = d; best = o; } }
      const dir = bases[other(t.team)].y > t.y ? 1 : -1, x1 = best ? best.x : t.x, y1 = best ? best.y : t.y + dir * 70;
      this.cuerpos.push({ type: t.type, team: t.team, face: t.face, ms: t.mScale || 1, x0: t.x, y0: t.y, x1, y1, t: 0, dur: 0.55, dmg: t.abRag * (t.mLvl || 1) }); play('jump');
    }
    if (t.abLoot && srnd() < 1 / (t.lootSh || 1)) { this.cajas.push({ x: t.x, y: t.y, team: t.team, f: t.abLoot, t: 0, vida: 10 }); play('card'); }
  },
  // desde hurt: devuelve true si el golpe ya está resuelto (Modo Dios lo para; Ping 999 lo deja para luego)
  golpe(t, amount, src, style) {
    if (t.kind === 'unit' && t.godT > 0) { if (!t.godNumT || G.t - t.godNumT > 0.25) { t.godNumT = G.t; addNum(t.x + rand(-6, 6), t.y, topOf(t) * 0.75 + 6, '0', '#ffe14d', 17); } return true; }
    if (src && src.abPing && style !== 'ping') {
      this.pings.push({ o: t, src, dmg: amount * (1 + src.abPing), t: 0 });
      if (!src.pingNumT || G.t - src.pingNumT > 0.6) { src.pingNumT = G.t; addNum(t.x, t.y, topOf(t) + 24, '999 ms', '#7df3ff', 12); }
      return true;
    }
    if (src && src.abP2W && S && (style === 'hit' || style === 'crit' || style === 'rage')) {   // Pay to Win: cada golpe cuesta CAOS
      S[src.team].chaos = Math.max(0, S[src.team].chaos - 0.05); src.p2wFx = 0.35;
    }
    return false;
  },
  // desde updateGame: lo que hay suelto por el campo
  update(dt) {
    for (const m of this.manos) {   // la mano del CEO cae a los 0,75 s
      m.t += dt;
      if (!m.hecho && m.t >= 0.75) {
        m.hecho = true;
        for (const o of units) if (o.alive && o.team !== m.team && hyp(o.x - m.x, o.y - m.y) - o.r <= 70) { hurt(o, m.dmg, null, 'aoe'); if (o.alive && !o.immuneCC) { o.stunT = Math.max(o.stunT, 0.6); o.stunKind = 'daze'; } }
        ring(m.x, m.y, 10, 95, 'rgba(255,203,61,.95)', 0.5, 7); puff(m.x, m.y, 18, '#e9dcc0', 110, 10, true); flashAt(m.x, m.y, 10, 110, '255,240,200', 0.4);
        addNum(m.x, m.y, 70, '¡PLAF!', '#ffcb3d', 22); shake(10); play('slam'); play('boom');
      }
    }
    this.manos = this.manos.filter(m => m.t < 1.5);
    for (const b of this.cuerpos) {   // el ragdoll aterriza
      b.t += dt;
      if (!b.hecho && b.t >= b.dur) {
        b.hecho = true;
        for (const o of units) if (o.alive && o.team !== b.team && hyp(o.x - b.x1, o.y - b.y1) - o.r <= 45) { hurt(o, b.dmg, null, 'aoe'); if (o.alive && !o.immuneCC) { o.stunT = Math.max(o.stunT, 0.5); o.stunKind = 'daze'; } }
        puff(b.x1, b.y1, 12, '#e9dcc0', 80, 8, true); ring(b.x1, b.y1, 6, 55, 'rgba(255,255,255,.9)', 0.35, 5); addNum(b.x1, b.y1, 50, '¡PLOF!', '#ffffff', 18); shake(5); play('slam');
      }
    }
    this.cuerpos = this.cuerpos.filter(b => b.t < b.dur + 0.45);
    for (const c of this.cajas) {   // la lootbox: la coge el primer aliado que pasa
      c.t += dt; if (c.t < 0.5 || c.cogida) continue;
      for (const a of units) if (a.alive && a.team === c.team && a.deployT <= 0 && !a.jump && hyp(a.x - c.x, a.y - c.y) <= a.r + 14) { c.cogida = true; c.tc = c.t; this.premio(a, c); break; }
    }
    this.cajas = this.cajas.filter(c => (c.cogida ? c.t - c.tc < 0.8 : c.t < c.vida));
    for (const p of this.pings) { p.t += dt; if (p.t >= 1 && !p.hecho) { p.hecho = true; if (p.o.alive) hurt(p.o, p.dmg, p.src && p.src.alive ? p.src : null, 'ping'); } }
    this.pings = this.pings.filter(p => !p.hecho);
    for (const L of [this.cupulas, this.glitches, this.fantasmas]) for (const q of L) q.t += dt;
    this.cupulas = this.cupulas.filter(q => q.t < q.dur + 0.4); this.glitches = this.glitches.filter(q => q.t < 0.7); this.fantasmas = this.fantasmas.filter(q => q.t < 0.6);
  },
  premio(a, c) {   // la mejora de la lootbox, al azar con semilla
    const k = Math.floor(srnd() * 4), f = c.f; c.premio = k;
    if (k === 0) { a.hp = Math.min(a.maxHp, a.hp + a.maxHp * f * 1.2); addNum(a.x, a.y, topOf(a) + 26, '¡+VIDA!', '#8cf05a', 16); }
    else if (k === 1) { a.mDmg *= 1 + f * 0.8; addNum(a.x, a.y, topOf(a) + 26, '¡+DAÑO!', '#ff8a3d', 16); }
    else if (k === 2) { a.shieldMax = Math.max(a.shieldMax || 0, Math.round(a.maxHp * f)); a.shield = a.shieldMax; addNum(a.x, a.y, topOf(a) + 26, '¡ESCUDO!', '#7df3ff', 16); }
    else { a.mSpeed *= 1 + f * 0.6; a.mCd *= 1 - f * 0.4; addNum(a.x, a.y, topOf(a) + 26, '¡TURBO!', '#ffe14d', 16); }
    ring(c.x, c.y, 6, 60, 'rgba(255,203,61,.95)', 0.4, 5); play('crown');
  },
};

;
// Fans of Rumble · Dibujo (1/4): pintar la escena entera, el ambiente y el agua
'use strict';
/* =========================================================
   RENDER
   ========================================================= */
const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const VIEW = { k: 1, top: 0, bot: 0, LH: H };
const CLOUDS = [{ x: 80, y: 220, r: 130, s: 9 }, { x: 420, y: 600, r: 160, s: 7 }, { x: 250, y: 870, r: 120, s: 11 }];
function render() {
  if (!READY) return;
  const rdt = Math.min(0.05, Math.max(0, G.t - (render.lt == null ? G.t : render.lt))); render.lt = G.t;
  ctx.setTransform(VIEW.k, 0, 0, VIEW.k, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = SAVE.ahorro ? 'low' : 'high';   // v0.9.39
  ctx.fillStyle = '#24133a'; ctx.fillRect(0, 0, W, VIEW.LH);
  camApply();   // v0.9.18: zoom
  ctx.translate(0, VIEW.top + FIELD_DY);
  if (G.shake > 0.15 && !SAVE.noShake) ctx.translate(rand(-1, 1) * G.shake, rand(-1, 1) * G.shake);
  ctx.drawImage(BG, 0, 0, W, H);
  if (!terrainGround()) drawWater();   // v0.9.18: el terreno del jefe puede cambiar el río
  ctx.drawImage(BRIDGE_LAYER, 0, 0, W, H);
  drawClouds();
  if (G.faction === 'nomuertos') drawFog();
  const showZones = G.state === 'play' && ((input.dragging && input.card) || input.selected);
  if (showZones && !isSpell((input.dragging && input.card) || input.selected)) drawZones();
  for (const p of parts) if (p.ground) drawPart(p);
  drawSpellsGround();   // v0.9.15
  locasSuelo();   // habilidades locas (07g)
  for (const s of structs) { if (s.hidden) continue; ctx.globalAlpha = 0.3; ctx.fillStyle = '#140a1e'; ctx.beginPath(); ctx.ellipse(s.x + 3, s.y + 3, s.r * 1.15, s.r * 0.45, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (const u of units) {
    drawUnitShadow(u);
    if (G.state === 'play' && !SAVE.ahorro && u.moving && u.deployT <= 0 && u.r >= 17 && !TYPES[u.type].hover && Math.random() < 0.1)   // polvo al andar (unidades grandes)
      parts.push({ type: 'dust', x: u.x - u.face * u.r * 0.6 + rand(-3, 3), y: u.y + rand(-2, 2), z: 1, vx: -u.face * 10, vy: 0, vz: 8, g: 0, life: 0.45, max: 0.45, size: 3.2, color: 'rgba(225,205,165,.8)', ground: true });
  }
  if (G.state !== 'title') for (const st of structs) if (!st.alive && st.smokeUntil > G.t && Math.random() < (SAVE.ahorro ? 0.07 : 0.2))   // humo de las torres caídas
    parts.push({ type: 'smoke', x: st.x + rand(-12, 12), y: st.y, z: rand(4, 14), vx: rand(-6, 6), vy: 0, vz: rand(18, 30), g: 0, life: rand(1.2, 1.9), max: 1.9, size: rand(6, 10) });
  const list = structs.concat(units).sort((a, b) => a.y - b.y);
  for (const e of list) (e.kind === 'struct' ? drawStruct(e) : drawUnit(e));
  for (const p of projs) drawProj(p);
  for (const p of parts) if (!p.ground) drawPart(p);
  drawSpellsAir();
  locasAire();
  terrainAir();
  if (G.state !== 'title') drawAmbient(rdt); else G.flash = 0;
  for (const e of list) if (!(e.kind === 'unit' && inTunnel(e))) drawBars(e);   // v0.9.19: dentro del túnel no se ve nada
  for (const n of nums) drawNum(n);
  drawPend();
  if (showZones) drawGhost();
  if (G.flash > 0.01) { ctx.setTransform(VIEW.k, 0, 0, VIEW.k, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = `rgba(255,246,225,${Math.min(0.6, G.flash)})`; ctx.fillRect(0, 0, W, VIEW.LH); G.flash *= Math.pow(0.02, rdt); }
}
// v0.9.8: luz suave desde arriba a la izquierda y bordes algo más oscuros (se pinta una sola vez, dentro del fondo)
// v0.9.8: ambiente animado en cada mitad del campo según la facción
const AMB = { list: [], key: '' };
const AMB_KIND = { animales: 'butterfly', nomuertos: 'wisp', streamers: 'heart', heroes: 'mote', ciber: 'bit', memes: 'confetti', gamer: 'orb', olvidados: 'pixel', pop: 'flashbulb' };
const AMB_COL = { butterfly: ['#ffd84d', '#ff8fb1', '#b98cff', '#ffffff', '#7dd3fc'], wisp: ['#5ef2a0', '#a7ffd6'], heart: ['#ff5fa8', '#c084fc', '#f472b6'], mote: ['#ffe28a', '#fff3c4'],
  bit: ['#22e3ff', '#ff3df0', '#a3ff7a'], confetti: ['#ff3df0', '#22e3ff', '#ffe14d', '#7be04a', '#ff8a1f'], memo: ['#ffffff', '#e9eef7'], ember: ['#ff3348', '#ff7a5c', '#ffb36b'],
  orb: ['#7be04a', '#a3ff7a', '#4ade80'], pixel: ['#d6a96a', '#e8c48a', '#b98a55', '#a8b478'], flashbulb: ['#ffffff', '#fff7d6'], disc: ['#e5e7eb', '#f1f5f9'] };
function ambNew(kind, top, init) {
  const y0 = top ? 80 : RIVER.bottom + 20, y1 = top ? RIVER.top - 25 : 785;
  const a = { kind, top, x: rand(24, W - 24), y: rand(y0, y1), y0, y1, ph: Math.random() * 6.28, life: rand(5, 10), col: pick(AMB_COL[kind]), dir: Math.random() < 0.5 ? -1 : 1 };
  a.max = a.life; if (init) a.life = rand(0.8, a.max);
  return a;
}
function drawAmbient(dt) {
  if (REDUCED) return;
  const ek = G.efac === 'microblizz' ? 'memo' : G.efac === 'phony' ? 'disc' : G.efac === 'iahorro' ? 'bit' : 'ember', pk = AMB_KIND[G.faction] || 'butterfly', key = pk + ek;
  if (AMB.key !== key) { AMB.key = key; AMB.list = []; for (let i = 0; i < 12; i++) AMB.list.push(ambNew(pk, false, true)); for (let i = 0; i < 7; i++) AMB.list.push(ambNew(ek, true, true)); }
  for (let i = 0; i < AMB.list.length; i++) {
    let a = AMB.list[i]; a.life -= dt;
    if (a.life <= 0 || a.y < a.y0 - 30 || a.y > a.y1 + 30 || a.x < -20 || a.x > W + 20) a = AMB.list[i] = ambNew(a.kind, a.top, false);
    const age = a.max - a.life, fade = Math.max(0, Math.min(1, age / 0.8, a.life / 0.8)); a.ph += dt;
    ctx.globalAlpha = fade;
    switch (a.kind) {
      case 'butterfly': {
        a.x += (Math.sin(a.ph * 0.7) * 20 + a.dir * 9) * dt; a.y += Math.cos(a.ph * 0.9) * 12 * dt;
        const fl = Math.abs(Math.sin(a.ph * 13)), y = a.y - 16 - Math.sin(a.ph * 2) * 4;
        ctx.save(); ctx.translate(a.x, y); ctx.fillStyle = a.col; ctx.strokeStyle = OL; ctx.lineWidth = 0.8;
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 2.6 * (0.35 + 0.65 * fl), -0.6, 2.8 * (0.3 + 0.7 * fl), 2.4, sd * 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = OL; ctx.fillRect(-0.6, -2.4, 1.2, 4.4); ctx.restore(); break; }
      case 'wisp': {
        a.y -= 10 * dt; a.x += Math.sin(a.ph * 1.3) * 8 * dt; const f = 0.7 + 0.3 * Math.sin(a.ph * 9);
        ctx.globalAlpha = fade * 0.28 * f; ctx.fillStyle = a.col; ctx.beginPath(); ctx.arc(a.x, a.y - 14, 6, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = fade * f; ctx.beginPath(); ctx.arc(a.x, a.y - 14, 1.9, 0, Math.PI * 2); ctx.fill(); break; }
      case 'heart': {
        a.y -= 12 * dt; a.x += Math.sin(a.ph * 2) * 6 * dt;
        ctx.globalAlpha = fade * 0.75; ctx.fillStyle = a.col; ctx.beginPath(); heartPath(ctx, a.x, a.y - 14, 3.2); ctx.fill(); break; }
      case 'mote': {
        a.y -= 7 * dt; a.x += Math.sin(a.ph) * 4 * dt; const r = 1.2 + 1.6 * Math.abs(Math.sin(a.ph * 3));
        ctx.fillStyle = a.col; ctx.beginPath(); starPath(ctx, a.x, a.y - 14, r * 1.6, r * 0.45, 4); ctx.fill(); break; }
      case 'bit': {
        a.y -= 9 * dt; ctx.globalAlpha = fade * (Math.sin(a.ph * 6) > -0.3 ? 0.9 : 0.25); ctx.fillStyle = a.col; ctx.fillRect(a.x - 1.6, a.y - 15.6, 3.2, 3.2); break; }
      case 'confetti': {
        a.y += 16 * dt; a.x += Math.sin(a.ph * 1.5) * 12 * dt;
        ctx.save(); ctx.translate(a.x, a.y - 14); ctx.rotate(a.ph * 3); ctx.scale(Math.cos(a.ph * 5), 1); ctx.fillStyle = a.col; ctx.fillRect(-2.6, -1.5, 5.2, 3); ctx.restore(); break; }
      case 'memo': {   // memorandos de Microblizz volando
        a.y += 8 * dt; a.x += (Math.sin(a.ph * 0.8) * 16 + a.dir * 4) * dt;
        ctx.save(); ctx.translate(a.x, a.y - 14); ctx.rotate(Math.sin(a.ph * 1.6) * 0.6); ctx.globalAlpha = fade * 0.85;
        ctx.fillStyle = a.col; ctx.strokeStyle = OL; ctx.lineWidth = 0.8; ctx.fillRect(-3, -4, 6, 8); ctx.strokeRect(-3, -4, 6, 8);
        ctx.fillStyle = '#9aa3b2'; ctx.fillRect(-2, -2.4, 4, 0.8); ctx.fillRect(-2, -0.6, 4, 0.8); ctx.fillRect(-2, 1.2, 2.6, 0.8); ctx.restore(); break; }
      case 'orb': {   // orbes de experiencia (Comunidad Gamer)
        a.y -= 11 * dt; a.x += Math.sin(a.ph * 1.7) * 6 * dt; const f = 0.75 + 0.25 * Math.sin(a.ph * 7);
        ctx.globalAlpha = fade * 0.3 * f; ctx.fillStyle = a.col; ctx.beginPath(); ctx.arc(a.x, a.y - 14, 5, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = fade * f; ctx.beginPath(); ctx.arc(a.x, a.y - 14, 2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(a.x - 0.6, a.y - 14.6, 0.7, 0, Math.PI * 2); ctx.fill(); break; }
      case 'pixel': {   // polvo de píxeles viejos (Olvidados)
        a.y -= 5 * dt; a.x += Math.sin(a.ph * 0.9) * 5 * dt; ctx.globalAlpha = fade * 0.75; ctx.fillStyle = a.col; ctx.fillRect(Math.round(a.x) - 1.5, Math.round(a.y - 14) - 1.5, 3, 3); break; }
      case 'flashbulb': {   // flashes de los fotógrafos (Cultura Pop)
        const k2 = Math.max(0, Math.sin(a.ph * 2.2 + a.dir)); if (k2 < 0.92) break; const r2 = (k2 - 0.92) * 70;
        ctx.globalAlpha = fade * 0.9; ctx.fillStyle = a.col; ctx.beginPath(); starPath(ctx, a.x, a.y - 16, r2 + 1, (r2 + 1) * 0.3, 4); ctx.fill(); break; }
      case 'disc': {   // discos tirados por Phony
        a.y += 9 * dt; a.x += (Math.sin(a.ph * 0.8) * 12 + a.dir * 3) * dt; const sx2 = Math.cos(a.ph * 4);
        ctx.save(); ctx.translate(a.x, a.y - 14); ctx.scale(sx2, 1); ctx.globalAlpha = fade * 0.85; ctx.fillStyle = a.col; ctx.strokeStyle = OL; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7dd3fc'; ctx.fillRect(-2.4, -0.6, 2, 1.2); ctx.fillStyle = OL; ctx.beginPath(); ctx.arc(0, 0, 0.9, 0, Math.PI * 2); ctx.fill(); ctx.restore(); break; }
      case 'ember': {
        a.y -= 14 * dt; a.x += Math.sin(a.ph * 2) * 5 * dt; ctx.globalAlpha = fade * (0.6 + 0.4 * Math.sin(a.ph * 11));
        ctx.fillStyle = a.col; ctx.beginPath(); ctx.arc(a.x, a.y - 14, 1.7, 0, Math.PI * 2); ctx.fill(); break; }
    }
  }
  ctx.globalAlpha = 1;
}
function drawWater() {
  ctx.save(); ctx.beginPath(); ctx.rect(0, RIVER.top, W, RIVER.bottom - RIVER.top); ctx.clip();
  ctx.strokeStyle = 'rgba(225,255,255,1)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) { const y = RIVER.top + 6 + (i % 4) * 8.5; const x = ((i * 71 + G.t * (16 + (i % 3) * 7)) % (W + 80)) - 40; ctx.globalAlpha = 0.3 + 0.22 * Math.sin(G.t * 2 + i); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - 2, x + 16, y); ctx.stroke(); }
  const t = G.t, T0 = RIVER.top, B0 = RIVER.bottom;
  ctx.strokeStyle = '#effcff'; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.6;
  for (const [yy, dir] of [[T0 + 2, 1], [B0 - 2, -1]]) { ctx.beginPath(); for (let x = 0; x <= W; x += 9) { const y = yy + dir * (1.4 + Math.sin(x * 0.08 + t * 2.4 * dir) * 1.4); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 12; i++) { const c = t * 0.55 + i * 0.29, ph = c % 1, a = Math.sin(ph * Math.PI); if (a < 0.1) continue; const x = (i * 97 + 31 + Math.floor(c) * 53) % W, y = T0 + 9 + ((i * 7) % 21); ctx.globalAlpha = a; ctx.beginPath(); starPath(ctx, x, y, 1 + a * 2.6, 0.5 + a * 0.5, 4); ctx.fill(); }
  ctx.lineWidth = 1.5; ctx.strokeStyle = '#e8fbff';
  for (const bx of BRIDGES) for (const side of [-1, 1]) for (const o of [0, 0.5]) { const k = (t * 0.6 + o + (side > 0 ? 0.25 : 0)) % 1; ctx.globalAlpha = (1 - k) * 0.55; ctx.beginPath(); ctx.ellipse(bx + side * 36, RIVER.y, 3 + k * 16, 2 + k * 7, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore(); ctx.globalAlpha = 1;
}
function drawClouds() {
  for (const cl of CLOUDS) {
    const x = ((cl.x + G.t * cl.s) % (W + 400)) - 200;
    const g = ctx.createRadialGradient(x, cl.y, 0, x, cl.y, cl.r); g.addColorStop(0, 'rgba(20,30,40,.09)'); g.addColorStop(1, 'rgba(20,30,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, cl.y, cl.r, cl.r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
  }
}
function drawFog() {
  for (let i = 0; i < 4; i++) {
    const x = ((i * 170 + G.t * (6 + i * 2)) % (W + 300)) - 150, y = 500 + i * 70 + Math.sin(G.t * 0.4 + i) * 10, rx = 150 + i * 20;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, 'rgba(200,255,230,.10)'); g.addColorStop(1, 'rgba(200,255,230,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.35, 0, 0, Math.PI * 2); ctx.fill();
  }
}
function drawZones() {
  const ganadas = ZonaDespliegue.ganadas(ZONE, 'p', zonaTorres('p'), W);   // los terrenos de las torres que has derribado
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 60, W, ZONE.p.y0 - 60); for (const r of ganadas) ctx.rect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); ctx.clip('evenodd');
  ctx.fillStyle = 'rgba(255,60,80,0.14)'; ctx.fillRect(0, 60, W, ZONE.p.y0 - 60);
  ctx.strokeStyle = 'rgba(255,80,100,0.15)'; ctx.lineWidth = 6;
  for (let i = -H; i < W; i += 26) { ctx.beginPath(); ctx.moveTo(i, 60); ctx.lineTo(i + (ZONE.p.y0 - 60), ZONE.p.y0); ctx.stroke(); }
  ctx.restore();
  const a = 0.13 + 0.05 * Math.sin(G.t * 5);
  ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(0, ZONE.p.y0, W, ZONE.p.y1 - ZONE.p.y0);
  for (const r of ganadas) { ctx.fillRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(r.x0, r.y0 - 2, r.x1 - r.x0, 4); ctx.restore(); }
  const lg = ctx.createLinearGradient(0, ZONE.p.y0 - 12, 0, ZONE.p.y0 + 16);   // v0.9.72: el borde de tu lado, en brillo (sin rayas)
  lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.45, 'rgba(255,255,255,.85)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = lg; ctx.fillRect(0, ZONE.p.y0 - 12, W, 28);
}

;
// Fans of Rumble · Dibujo (2/4): la sombra, el cuerpo, el equipo y el arma de cada unidad
'use strict';

function drawUnitShadow(u) {
  let z = u.z || 0;
  if (u.deployT > 0 && !u.rising) { const k = 1 - u.deployT / u.deployMax; if (k < 0.55) { const f = k / 0.55; z = (1 - f * f) * 170; } }
  const sc = Math.max(0.35, 1 - z / 260);
  if (u.deployT <= 0 && u.revived) { ctx.globalAlpha = 0.5 + 0.2 * Math.sin(G.t * 5 + u.id); ctx.fillStyle = '#5ef2a0'; ctx.beginPath(); ctx.ellipse(u.x, u.y + 1, u.r * 1.35, u.r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
  if (u.slowT > 0) glowArea(ctx, u.x, u.y + 1, u.r * 1.6, '#9fe3ff', 1.6, 0.42);   // v0.9.72: ralentizada, brillo azul en el suelo
  if (u.rage > 0 && u.deployT <= 0 && !u.jump) {
    const k = u.rage / CFG.passives.animales.maxStacks, pulse = 0.85 + 0.15 * Math.sin(G.t * 8 + u.id);
    const g = ctx.createRadialGradient(u.x, u.y, 0, u.x, u.y, u.r * (1.4 + k * 0.8));
    g.addColorStop(0, `rgba(255,120,40,${(0.25 + 0.4 * k) * pulse})`); g.addColorStop(1, 'rgba(255,60,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(u.x, u.y, u.r * (1.4 + k * 0.8), u.r * (0.6 + k * 0.35), 0, 0, Math.PI * 2); ctx.fill();
  }
  if (u.corrupt && u.deployT <= 0) {   // aura de corrupción
    const g = ctx.createRadialGradient(u.x, u.y, 0, u.x, u.y, u.r * 1.6); g.addColorStop(0, 'rgba(170,0,80,.35)'); g.addColorStop(1, 'rgba(170,0,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(u.x, u.y, u.r * 1.6, u.r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (S && facOf(u.team) === 'streamers' && S[u.team].hypeLvl > 0 && u.deployT <= 0) {
    const k = S[u.team].hypeLvl / CFG.passives.streamers.max, pulse = 0.85 + 0.15 * Math.sin(G.t * 7 + u.id);
    const g = ctx.createRadialGradient(u.x, u.y, 0, u.x, u.y, u.r * (1.4 + k * 0.7));
    g.addColorStop(0, `rgba(192,132,252,${(0.25 + 0.35 * k) * pulse})`); g.addColorStop(1, 'rgba(150,80,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(u.x, u.y, u.r * (1.4 + k * 0.7), u.r * (0.6 + k * 0.3), 0, 0, Math.PI * 2); ctx.fill();
  }
  if (u.deployT <= 0 && (u.actT > 0 || (u.d.fury && u.hp < u.maxHp * u.d.fury.f) || (S && facOf(u.team) === 'gamer' && S[u.team].comm > 1))) {   // v0.9.13: ¡Acción!, Furia y Comunidad
    const col = u.actT > 0 ? '255,154,184' : u.d.fury && u.hp < u.maxHp * u.d.fury.f ? '255,100,40' : '123,224,74', k = u.actT > 0 || u.d.fury ? 1 : S[u.team].comm / CFG.passives.gamer.max, pulse = 0.85 + 0.15 * Math.sin(G.t * 7 + u.id);
    const g = ctx.createRadialGradient(u.x, u.y, 0, u.x, u.y, u.r * (1.4 + k * 0.6)); g.addColorStop(0, `rgba(${col},${(0.22 + 0.33 * k) * pulse})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(u.x, u.y, u.r * (1.4 + k * 0.6), u.r * (0.6 + k * 0.25), 0, 0, Math.PI * 2); ctx.fill();
  }
  if (u.d.healer && u.deployT <= 0 && u.healGlowT != null) {   // v0.9.18: el cono solo se ve al curar: verde tenue que aparece y se va
    const e = G.t - u.healGlowT, a = e < 0.15 ? e / 0.15 : e < 0.45 ? 1 : Math.max(0, 1 - (e - 0.45) / 0.65);
    if (a > 0.01) {
      const ha = u.healAng === undefined ? healFwd(u) : u.healAng, R = u.d.healR, g = ctx.createRadialGradient(u.x, u.y, 4, u.x, u.y, R);
      g.addColorStop(0, `rgba(170,255,140,${0.26 * a})`); g.addColorStop(0.75, `rgba(140,240,110,${0.14 * a})`); g.addColorStop(1, 'rgba(140,240,110,0)');
      ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.arc(u.x, u.y, R, ha - HEAL_CONE / 2, ha + HEAL_CONE / 2); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    }
  }
  if (u.d.aura && u.deployT <= 0) glowArea(ctx, u.x, u.y, u.d.aura.r, u.team === 'p' ? '#c084fc' : '#8fc2ff', 0.75 + 0.2 * Math.sin(G.t * 3), 0.5);   // v0.9.72: el aura, en brillo
  ctx.globalAlpha = 0.3 * sc; ctx.fillStyle = '#140a1e'; ctx.beginPath(); ctx.ellipse(u.x, u.y + 1, u.r * 1.05 * sc, u.r * 0.42 * sc, 0, 0, Math.PI * 2); ctx.fill();
  if (u.deployT <= 0 && !u.jump) { ctx.globalAlpha = u.stealthT > 0 ? 0.4 : 0.95; ctx.strokeStyle = u.team === 'p' ? '#ffa23a' : '#3d9bff'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(u.x, u.y + 1, u.r * 0.95, u.r * 0.4, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (isLeader(u.type) && u.deployT <= 0 && !u.jump) glowArea(ctx, u.x, u.y + 1, u.r * 1.7, '#ffcb3d', (u.stealthT > 0 ? 0.6 : 1.7) + 0.2 * Math.sin(G.t * 4), 0.42);   // v0.9.72: el líder, brillo dorado
  ctx.globalAlpha = 1;
}
function drawFoot(fx, fy, r, col) { ctx.beginPath(); ctx.ellipse(fx, fy - 1, r * 0.3, r * 0.19, 0, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = OL; ctx.stroke(); }
function drawUnit(u) {
  const s = SPR[u.type], T = TYPES[u.type];
  let x = u.x, y = u.y, z = u.z || 0, sx = 1, sy = 1;
  let rise = 1, ang = 0;   // v0.9.15: inclinación del cuerpo (andar, atacar, recibir un golpe, aturdido)
  if (u.deployT > 0 && u.rising) { rise = 1 - u.deployT / u.deployMax; sy = 0.15 + 0.85 * rise; sx = 1 + 0.25 * (1 - rise); }
  else if (u.deployT > 0) {
    const k = 1 - u.deployT / u.deployMax;
    if (k < 0.55) { const f = k / 0.55; z = (1 - f * f) * 170; } else { const w = Math.sin(((k - 0.55) / 0.45) * Math.PI); sx = 1 + w * 0.22; sy = 1 - w * 0.22; }
  } else if (u.moving && u.stunT <= 0) { z += Math.abs(Math.sin(u.walk)) * 2.4 * (u.r / 14); const w = Math.sin(u.walk * 2); sy = 1 + w * 0.035; sx = 1 - w * 0.03; ang = (T.hover ? 0.08 : 0.05) + Math.sin(u.walk) * (T.hover ? 0.02 : 0.06); }   // se inclina hacia delante y se balancea al andar
  else if (u.stunT <= 0) { const br = Math.sin(G.t * 3 + u.id * 1.7) * 0.025; sy = 1 + br; sx = 1 - br * 0.6; }
  else if (u.stunKind !== 'stone') ang = Math.sin(G.t * 11 + u.id) * 0.07;   // aturdido: se tambalea
  let ghost = 0;   // v0.9.24: estela del golpe
  if (u.lungeT > 0) {   // el golpe: sale disparado (rápido) y vuelve (más lento); los de distancia dan un culatazo
    const lm = u.lungeMax || 0.18, p = 1 - u.lungeT / lm, k = p < 0.3 ? 1 - Math.pow(1 - p / 0.3, 3) : 1 - Math.pow((p - 0.3) / 0.7, 2);
    if (u.d.ranged || u.d.chain) { x += u.lungeX * k * 7; y += u.lungeY * k * 4; ang -= 0.16 * k; sx *= 1 - 0.06 * k; sy *= 1 + 0.06 * k; }
    else { x += u.lungeX * k * 12; y += u.lungeY * k * 7; ang += 0.32 * k; sx *= 1 + 0.16 * k; sy *= 1 - 0.1 * k; if (p < 0.55) ghost = k; }
  }
  else if (!u.moving && u.target && u.stunT <= 0 && u.deployT <= 0 && !u.d.ranged && !u.d.chain && u.atkT > 0 && u.atkT < 0.32) {   // coge impulso: se echa atrás y se encoge como un muelle
    const w = 1 - u.atkT / 0.32, e = w * w; ang -= 0.22 * e; x -= u.face * 2.5 * e; sx *= 1 + 0.08 * e; sy *= 1 - 0.1 * e;
  }
  if (u.kbT > 0 && u.deployT <= 0) { const h = u.kbT / 0.18, e = h * h; x += (u.kbX || 0) * 6 * e; y += (u.kbY || 0) * 3 * e; ang -= 0.16 * e; sx *= 1 + 0.12 * e; sy *= 1 - 0.12 * e; }   // le dan: sale despedido un poco y se aplasta
  else if (u.hitT > 0 && u.deployT <= 0) { const h = u.hitT / 0.12; ang -= 0.1 * h; x -= u.face * 2.2 * h; }
  if (T.hover && u.deployT <= 0) z += 4 + Math.sin(G.t * 4 + u.id) * 1.5;
  let alpha = rise; if (u.stealthT > 0 && u.deployT <= 0) alpha = 0.36 + Math.sin(G.t * 9 + u.id) * 0.07;
  if (u.mut === 'glass') alpha *= 0.72;
  const ms = (u.mScale || 1) * (u.shrinkT > 0 ? u.shrinkF || 0.6 : 1);
  if (u.banT > 0) alpha *= 0.22;   // v0.9.15: baneado
  if (u.loca) { const P = locaPose(u); alpha *= P.a; ang += P.ang; sx *= P.sx; sy *= P.sy; z += P.z; }   // habilidades locas (07g)
  if (ghost > 0.25 && !REDUCED && u.stealthT <= 0) for (const g of [0.55, 0.25]) {   // v0.9.24: estela
    ctx.save(); ctx.globalAlpha = alpha * ghost * (g === 0.55 ? 0.3 : 0.16); ctx.translate(x - u.lungeX * ghost * 12 * (1 - g), y - z - u.lungeY * ghost * 7 * (1 - g));
    if (ang) ctx.rotate(ang * u.face * g); ctx.scale(u.face * sx * ms, sy * ms); ctx.drawImage(s.w, -s.ax, -s.ay, s.wd, s.ht); ctx.restore();
  }
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y - z);
  if (u.jump) { const pv = T.top * 0.45; ctx.translate(0, -pv); ctx.rotate(u.spin); ctx.translate(0, pv); }
  if (ang) ctx.rotate(ang * u.face);
  ctx.scale(u.face * sx * ms, sy * ms);
  if (T.jet) { const fl = 4 + Math.random() * 3; ctx.fillStyle = 'rgba(120,230,255,.85)'; ctx.beginPath(); ctx.moveTo(-3.5, -6); ctx.lineTo(3.5, -6); ctx.lineTo(0, -4 + fl); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-1.6, -6); ctx.lineTo(1.6, -6); ctx.lineTo(0, -6 + fl); ctx.closePath(); ctx.fill(); }
  if (u.equip && u.equip.weapon && EQ_BACK[u.type]) drawEquip(u, T, ctx, 'back');
  ctx.drawImage(u.corrupt ? corruptOf(u.type) : s.c, -s.ax, -s.ay, s.wd, s.ht);
  if (u.equip) drawEquip(u, T);
  if (T.foot) { const l = u.moving && u.stunT <= 0 ? Math.sin(u.walk) * 2.2 : 0, fr = u.d.r; drawFoot(-fr * 0.4, -Math.max(0, l), fr, T.foot); drawFoot(fr * 0.4, -Math.max(0, -l), fr, T.foot); }
  if (T.spark && u.deployT <= 0) { const [fx, fy] = T.spark; const r = 2 + Math.random() * 2; ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(fx, fy, r, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(fx, fy, r * 0.45, 0, Math.PI * 2); ctx.fill(); }
  if (u.hitT > 0) { ctx.globalAlpha = alpha * (u.hitT / 0.12) * 0.9; ctx.drawImage(s.w, -s.ax, -s.ay, s.wd, s.ht); }
  if (u.stunT > 0) { if (u.stunKind === 'stone' && s.g) { ctx.globalAlpha = alpha * 0.85; ctx.drawImage(s.g, -s.ax, -s.ay, s.wd, s.ht); } else { ctx.globalAlpha = 0.45; ctx.drawImage(s.w, -s.ax, -s.ay, s.wd, s.ht); } }
  ctx.restore();
  if (u.loca) locaEncima(u, x, y - z, T, ms);
  if (u.bshield > 0 && u.deployT <= 0) {   // v0.9.13: barrera dorada del muro de escudos
    const top = topOf(u), k = Math.min(1, u.bshT / 1.5);
    ctx.save(); ctx.globalAlpha = 0.35 + 0.5 * k; ctx.strokeStyle = '#ffcb3d'; ctx.lineWidth = 2; ctx.fillStyle = 'rgba(255,203,61,.10)';
    ctx.beginPath(); ctx.ellipse(x, y - z - top * 0.46, Math.max(u.r * 1.3, top * 0.44), top * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  if (u.shield > 0 && u.deployT <= 0) {   // burbuja del escudo de plasma
    const k = u.shield / u.shieldMax, top = topOf(u);
    ctx.save(); ctx.globalAlpha = 0.3 + 0.45 * k; ctx.strokeStyle = '#7df3ff'; ctx.lineWidth = 1.6; ctx.fillStyle = 'rgba(34,227,255,.08)';
    ctx.beginPath(); ctx.ellipse(x, y - z - top * 0.46, Math.max(u.r * 1.25, top * 0.42), top * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }
}
// tinte morado-rojizo de las facciones corrompidas por Microblizz (se genera al usarlo)
const CORRUPT = {};
function corruptOf(key) {
  if (CORRUPT[key]) return CORRUPT[key];
  const sp = SPR[key], c = document.createElement('canvas'); c.width = sp.c.width; c.height = sp.c.height;
  const x = c.getContext('2d'); x.drawImage(sp.c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(110,0,60,.34)'; x.fillRect(0, 0, c.width, c.height);
  return (CORRUPT[key] = c);
}
// equipo del gashapón dibujado sobre el líder (coordenadas del dibujo, ya escaladas y giradas)
const EQ_HEAD = { bunny: -47, necrolord: -56, twitchking: -60, epicchampion: -64, cybermarine: -62, memelord: -61, progamer: -53, vikingo: -57, directora: -53 };
const EQ_HAND = { bunny: [-12, -16], necrolord: [-13, -24], twitchking: [-20, -34.5], epicchampion: [17, -26], cybermarine: [-14, -21], memelord: [-15.6, -15.6], progamer: [-14.6, -14.6], vikingo: [16, -17], directora: [15, -28] };
// v0.9.15: el arma va en la mano libre (la izquierda del dibujo, en espejo); si tiene las dos ocupadas (espada y escudo, hacha y escudo, megáfono y claqueta), a la espalda
const EQ_NECK = { bunny: -26, necrolord: -31, twitchking: -31, epicchampion: -38, cybermarine: -44, memelord: -36, progamer: -39, vikingo: -35, directora: -36 };   // dónde está el cuello de cada líder (corbata, capa); si no está, debajo de la cabeza
const EQ_MIRROR = { bunny: 1, necrolord: 1, twitchking: 1, cybermarine: 1, memelord: 1, progamer: 1 };
const EQ_BACK = { epicchampion: [-11, -30, -0.4], vikingo: [-10, -29, -0.34], directora: [-10, -27, -0.4] };
function drawEquip(u, T, cc, part) {
  if (part === 'back') { const BK = EQ_BACK[u.type], c = cc || ctx; if (BK && u.equip.weapon) { c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.translate(BK[0], BK[1]); c.rotate(BK[2]); c.scale(-1.55, 1.55); drawWeapon(c, u.equip.weapon, 0, 0); c.restore(); } return; }
  const c = cc || ctx, E = u.equip, hy = EQ_HEAD[u.type] || -T.top, [hx, hdy] = EQ_HAND[u.type] || [u.d.r * 0.85, -T.top * 0.42], ax = -u.d.r * 0.9, ay = -T.top * 0.32, ny = EQ_NECK[u.type] != null ? EQ_NECK[u.type] : hy + 13;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  switch (E.head) {
    case 'corona_huesos': shape(c, poly(-8, hy + 2, -9, hy - 6, -5, hy - 2, -2, hy - 9, 2, hy - 2, 6, hy - 9, 9, hy - 2, 8, hy + 2), '#efeadf', 1.5); dot(c, -2, hy - 1, 1.2, '#5ef2d0'); dot(c, 4, hy - 1, 1.2, '#5ef2d0'); break;
    case 'yelmo_olimpo': shape(c, c2 => { c2.arc(0, hy + 4, 9.5, Math.PI, 0); c2.closePath(); }, '#ffcb3d', 1.5); shape(c, c2 => { c2.moveTo(-2, hy - 5); c2.quadraticCurveTo(2, hy - 16, 12, hy - 15); c2.quadraticCurveTo(6, hy - 10, 4, hy - 4); c2.closePath(); }, '#ef4444', 1.3); break;
    case 'gafas_pixel': c.fillStyle = OL; c.fillRect(-9, hy + 8, 18, 2.4); c.fillRect(-8, hy + 10.4, 7, 3.2); c.fillRect(1, hy + 10.4, 7, 3.2); c.fillStyle = '#fff'; c.fillRect(-7, hy + 10.6, 1.6, 1.6); c.fillRect(2, hy + 10.6, 1.6, 1.6); break;
    case 'cuernos': shape(c, c => { c.moveTo(-6, hy + 2); c.quadraticCurveTo(-14, hy, -13, hy - 9); c.quadraticCurveTo(-10, hy - 3, -4, hy - 1); c.closePath(); }, '#f5f0dc', 1.4); shape(c, c => { c.moveTo(6, hy + 2); c.quadraticCurveTo(14, hy, 13, hy - 9); c.quadraticCurveTo(10, hy - 3, 4, hy - 1); c.closePath(); }, '#f5f0dc', 1.4); break;
    case 'corona_carton': shape(c, poly(-8, hy + 2, -9, hy - 7, -4.5, hy - 3, 0, hy - 9, 4.5, hy - 3, 9, hy - 7, 8, hy + 2), '#ffd166', 1.5); line(c, [-7.5, hy - 0.5, 7.5, hy - 0.5], '#e63946', 1.4); break;
    case 'gorro_aluminio': shape(c, poly(-9, hy + 2, 0, hy - 15, 9, hy + 2), '#d9dde3', 1.6); line(c, [-4, hy - 4, 2, hy - 7], '#9aa3b2', 1); line(c, [-2, hy - 1, 5, hy - 3], '#9aa3b2', 1); break;
    case 'auriculares': c.beginPath(); c.arc(0, hy + 6, 10.5, Math.PI * 1.08, Math.PI * 1.92); c.strokeStyle = OL; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#ff3348'; c.lineWidth = 2.2; c.stroke(); shape(c, rr(-13, hy + 2, 5, 8, 2), '#1f2937', 1.4); shape(c, rr(8, hy + 2, 5, 8, 2), '#1f2937', 1.4); break;
    case 'gorra_reves': shape(c, c2 => { c2.arc(0, hy + 4, 9, Math.PI, 0); c2.closePath(); }, '#e63946', 1.5); shape(c, rr(-15, hy + 1.6, 8, 3.4, 1.6), '#b0213a', 1.3); dot(c, 0, hy - 4.6, 1.3, '#fff6ea'); break;
    case 'casco_vr': line(c, [-10, hy + 9, -12, hy + 3], OL, 1.6); line(c, [10, hy + 9, 12, hy + 3], OL, 1.6); shape(c, rr(-10, hy + 7, 20, 8, 2.6), '#2b2d42', 1.5); line(c, [-8, hy + 10.5, 8, hy + 10.5], '#22e3ff', 1.1); dot(c, 6.5, hy + 12.6, 1.1, '#ff3df0'); break;
    case 'orejas_gato': shape(c, poly(-10, hy + 4, -7, hy - 8, -2.5, hy + 1.5), '#2b2d42', 1.4); shape(c, poly(10, hy + 4, 7, hy - 8, 2.5, hy + 1.5), '#2b2d42', 1.4); shape(c, poly(-8, hy + 2.6, -6.6, hy - 4, -4.4, hy + 1.4), '#ff8fd0', 0.8); shape(c, poly(8, hy + 2.6, 6.6, hy - 4, 4.4, hy + 1.4), '#ff8fd0', 0.8); break;
    default: if (EQ_NUEVOS.head[E.head]) EQ_NUEVOS.head[E.head](c, hy);   // los nuevos, en 07f-objetos-nuevos.js
  }
  if (E.weapon && !EQ_BACK[u.type]) { if (EQ_MIRROR[u.type]) { c.save(); c.translate(hx, hdy); c.scale(-1, 1); drawWeapon(c, E.weapon, 0, 0); c.restore(); } else drawWeapon(c, E.weapon, hx, hdy); }
  switch (E.acc) {
    case 'microfono_oro': line(c, [ax, ay + 4, ax, ay - 4], OL, 2.4); shape(c, el(ax, ay - 6, 3.4, 4), '#ffcb3d', 1.3); break;
    case 'nucleo_plasma': shape(c, el(ax, ay, 5.4, 5.4), '#0e7490', 1.3); dot(c, ax, ay, 2.6, '#7df3ff'); break;
    case 'cartucho_dorado': shape(c, rr(ax - 4.5, ay - 6, 9, 11, 1.4), '#ffcb3d', 1.3); c.fillStyle = '#a16207'; c.fillRect(ax - 3, ay - 4, 6, 4); break;
    case 'taza': shape(c, rr(ax - 3.5, ay - 4, 7, 8, 1.4), '#fff', 1.3); c.beginPath(); c.arc(ax + 4, ay, 2, -1.2, 1.2); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#2e8bff'; c.fillRect(ax - 3, ay - 1, 6, 1.4); break;
    case 'pase_caducado': c.save(); c.translate(ax, ay); c.rotate(-0.3); shape(c, rr(-5, -3, 10, 6, 1), '#ffe14d', 1.2); line(c, [-3, 0, 3, 0], '#e63946', 1); c.restore(); break;
    case 'almohada': c.beginPath(); c.arc(0, hy + 18, 7, 0.1, Math.PI - 0.1); c.strokeStyle = OL; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#7dd3fc'; c.lineWidth = 4; c.stroke(); break;
    case 'silla_gamer': shape(c, rr(ax - 6, ay - 12, 7, 16, 2), '#e63946', 1.3); line(c, [ax - 5, ay - 8, ax - 1, ay - 8], '#1f2937', 1.4); break;
    case 'cofre': shape(c, rr(ax - 5, ay - 3, 10, 7, 1.4), '#a16207', 1.3); line(c, [ax - 5, ay, ax + 5, ay], '#ffcb3d', 1.4); dot(c, ax, ay + 1, 1, '#ffcb3d'); break;
    case 'diploma': c.save(); c.translate(ax, ay - 2); c.rotate(-0.15); shape(c, rr(-6, -4.5, 12, 9, 1), '#8a5a33', 1.2); shape(c, rr(-4.4, -3, 8.8, 6, 0.6), '#fff6ea', 0.8); line(c, [-3, -1, 3, -1], '#a08ab8', 0.8); line(c, [-3, 1, 1.5, 1], '#a08ab8', 0.8); dot(c, 2.6, 1.6, 1.1, '#e63946'); c.restore(); break;
    case 'corbata_ceo': { const ty = ny; shape(c, poly(-2.4, ty, 2.4, ty, 1.6, ty + 3, -1.6, ty + 3), '#b0213a', 1.1); shape(c, poly(-1.6, ty + 3, 1.6, ty + 3, 3, ty + 12, 0, ty + 15, -3, ty + 12), '#e63946', 1.1); line(c, [-1.6, ty + 7, 2, ty + 5.5], '#ffcb3d', 0.9); line(c, [-2.4, ty + 11, 2.6, ty + 9], '#ffcb3d', 0.9); break; }
    case 'bebida_xxl': shape(c, rr(ax - 3.6, ay - 7, 7.2, 12, 1.8), '#7be04a', 1.3); line(c, [ax - 3.6, ay - 4, ax + 3.6, ay - 4], OL, 1); shape(c, poly(ax - 1.5, ay - 1, ax + 1.5, ay - 2, ax - 0.5, ay + 3), '#ffcb3d', 0.6); break;
    case 'disco_fisico': shape(c, el(ax, ay, 6.4, 6.4), '#e5e7eb', 1.3); c.beginPath(); c.arc(ax, ay, 4.2, -0.6, 0.9); c.strokeStyle = '#ff8fd0'; c.lineWidth = 1.2; c.stroke(); dot(c, ax, ay, 1.6, OL); break;
    case 'alfombrilla': shape(c, rr(ax - 8, ay + 1, 16, 5, 1.6), '#2b2d42', 1.2); line(c, [ax - 6, ay + 3.5, ax + 6, ay + 3.5], '#a855f7', 1.1); break;
    case 'boton_pausa': shape(c, el(ax, ay, 5.8, 5.8), '#ff3348', 1.3); c.fillStyle = '#fff6ea'; c.fillRect(ax - 2.6, ay - 2.6, 1.8, 5.2); c.fillRect(ax + 0.8, ay - 2.6, 1.8, 5.2); break;
    default: if (EQ_NUEVOS.acc[E.acc]) EQ_NUEVOS.acc[E.acc](c, ax, ay, ny);
  }
  c.restore();
}
function drawWeapon(c, id, hx, hdy) {   // v0.9.15: las armas del gashapón (la mano está en hx, hdy)
  switch (id) {
    case 'zanahoria_oro': c.save(); c.translate(hx + 1, hdy - 4); c.rotate(0.25); shape(c, c2 => { c2.moveTo(-3.6, -14); c2.quadraticCurveTo(0, -17, 3.6, -14); c2.lineTo(0.8, 6); c2.quadraticCurveTo(0, 7.4, -0.8, 6); c2.closePath(); }, '#ffcb3d', 1.4); shape(c, poly(-1, -15, -4, -21, 0, -17, 3, -22, 1.4, -15), '#5cc23a', 1.1); c.restore(); break;
    case 'raton_campeon': shape(c, el(hx + 3, hdy - 3, 4.6, 6), '#ffcb3d', 1.4); line(c, [hx + 3, hdy - 9, hx + 3, hdy - 5], OL, 1); dot(c, hx + 3, hdy - 1, 1.2, '#22c55e'); break;
    case 'claqueta_oro': c.save(); c.translate(hx + 2, hdy - 5); c.rotate(-0.3); shape(c, rr(-7, -4, 14, 9, 1), '#ffcb3d', 1.4); shape(c, poly(-7, -4, -6, -9, 7, -9, 7, -4), '#1f2937', 1.2); c.restore(); break;
    case 'espada_carton': line(c, [hx, hdy, hx + 4, hdy - 16], OL, 4.4); line(c, [hx, hdy, hx + 4, hdy - 16], '#c8a27a', 2.6); line(c, [hx - 3, hdy - 2, hx + 3, hdy], OL, 2.4); break;
    case 'raton_dpi': shape(c, el(hx + 3, hdy - 2, 4, 5.4), '#1f2937', 1.4); line(c, [hx + 3, hdy - 7, hx + 3, hdy - 4], '#22e3ff', 1); dot(c, hx + 3, hdy, 1.2, '#ff3df0'); break;
    case 'teclado_rgb': c.save(); c.translate(hx + 2, hdy - 2); c.rotate(-0.5); shape(c, rr(-8, -3, 16, 6, 1.4), '#1f2937', 1.3); ['#ff3348', '#ffcb3d', '#7be04a', '#22e3ff', '#a855f7'].forEach((col, i) => { c.fillStyle = col; c.fillRect(-6.6 + i * 2.8, -1.4, 2, 2.6); }); c.restore(); break;
    case 'banhammer_oro': line(c, [hx, hdy, hx + 3, hdy - 14], OL, 3.6); line(c, [hx, hdy, hx + 3, hdy - 14], '#8a5a33', 2); c.save(); c.translate(hx + 3, hdy - 16); c.rotate(0.3); shape(c, rr(-7, -4, 14, 8, 2), '#ffcb3d', 1.4); c.restore(); break;
    case 'mando_cable': c.beginPath(); c.moveTo(hx, hdy - 4); c.quadraticCurveTo(hx - 14, hdy - 16, hx - 6, hdy - 28); c.strokeStyle = OL; c.lineWidth = 1.4; c.stroke(); shape(c, rr(hx - 7, hdy - 7, 14, 8, 3.4), '#2b2d42', 1.3); dot(c, hx - 3.5, hdy - 3, 1.2, '#ff3348'); dot(c, hx + 3.5, hdy - 3, 1.2, '#22e3ff'); break;
    case 'baguette': c.save(); c.translate(hx + 2, hdy - 9); c.rotate(0.5); shape(c, rr(-3.2, -15, 6.4, 28, 3.2), '#d9a35f', 1.4); for (const yy of [-9, -3, 3, 9]) line(c, [-1.8, yy, 1.8, yy - 2], '#a86b2d', 1); c.restore(); break;
    case 'lanzaconfeti': shape(c, poly(hx - 2.5, hdy, hx + 2.5, hdy, hx + 7, hdy - 15, hx - 7, hdy - 15), '#ffcb3d', 1.4); line(c, [hx - 5, hdy - 9, hx + 5, hdy - 9], '#ff3df0', 1.2); dot(c, hx - 5, hdy - 19, 1.5, '#ff5fa8'); dot(c, hx + 1, hdy - 21, 1.5, '#7be04a'); dot(c, hx + 6, hdy - 18, 1.5, '#63cfe0'); break;
    default: if (EQ_NUEVOS.weapon[id]) EQ_NUEVOS.weapon[id](c, hx, hdy);
  }
}

;
// Fans of Rumble · Dibujo (3/4): edificios, barras de vida y proyectiles
'use strict';

function drawStruct(s) {
  if (s.hidden) return;
  const key = s.alive ? s.skin + '_' + s.role : (SPR[s.skin + '_rubble'] ? s.skin + '_rubble' : 'x_rubble'); const sp = SPR[key];
  const sc = s.alive ? 1 : (s.r / 24) * 0.95;
  let sx = 1, sy = 1; if (s.hitT > 0) { const k = s.hitT / 0.12; sx = 1 + 0.03 * k; sy = 1 - 0.03 * k; } if (s.recoil > 0) sy *= 1 - s.recoil * 0.2;
  ctx.save(); ctx.translate(s.x, s.y); ctx.scale(sc * sx, sc * sy);
  ctx.drawImage(s.corrupt ? corruptOf(key) : sp.c, -sp.ax, -sp.ay, sp.wd, sp.ht);
  if (s.alive && s.hitT > 0) { ctx.globalAlpha = (s.hitT / 0.12) * 0.55; ctx.drawImage(sp.w, -sp.ax, -sp.ay, sp.wd, sp.ht); ctx.globalAlpha = 1; }
  ctx.restore();
  if (!s.alive) return;
  if (s.skin === 'y' && s.role === 'base') {   // v0.9.13: la luz de la PayStation
    const ph2 = S && S.e.phase2 && s.team === 'e', r = (10 + (0.6 + 0.4 * Math.sin(G.t * 4)) * 5) * (s.castT > 0 ? 1.9 : 1) * (ph2 ? 1.3 : 1), ex = s.x, ey = s.y - 118;
    const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, r); g.addColorStop(0, ph2 ? 'rgba(255,90,90,.95)' : 'rgba(255,220,110,.95)'); g.addColorStop(1, 'rgba(255,180,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, ey, r, 0, Math.PI * 2); ctx.fill();
  }
  if (s.team === 'e' && s.role === 'base' && G.bossOn && s.skin !== 'e' && s.skin !== 'y' && s.skin !== 'i') {   // jefe corrupto: aura roja
    const r = 40 + 6 * Math.sin(G.t * 4) + (s.castT > 0 ? 18 : 0), cy = s.y - TOPS[s.skin + '_base'] * 0.55;
    const g = ctx.createRadialGradient(s.x, cy, 0, s.x, cy, r * 1.4); g.addColorStop(0, 'rgba(255,40,80,.28)'); g.addColorStop(1, 'rgba(255,40,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, cy, r * 1.4, 0, Math.PI * 2); ctx.fill();
  }
  if (s.skin === 'e' && s.role === 'base') {
    const ex = s.x - 9, ey = s.y - 121; const ph2 = S && S.e.phase2;
    const r = (11 + (0.6 + 0.4 * Math.sin(G.t * 4)) * 5) * (s.castT > 0 ? 1.9 : 1) * (ph2 ? 1.3 : 1);
    const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, r); g.addColorStop(0, 'rgba(255,90,100,.95)'); g.addColorStop(1, 'rgba(255,40,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, ey, r, 0, Math.PI * 2); ctx.fill();
    if (ph2) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(G.t * 8); ctx.strokeStyle = '#ff3348'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(s.x, s.y - 118, 34, 26, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
  }
  if (s.skin === 'e' && s.role === 'tower') {
    for (let i = 0; i < 6; i++) if (Math.sin(G.t * 6 + i * 13.7 + s.x) > 0.55) { ctx.fillStyle = '#ffffff'; ctx.fillRect(s.x - 11.5 + ((i * 7) % 3) * 4, s.y - 61 + i * 9.4 + 2.2, 2.4, 2); }
  }
  const gl = SKINS[s.skin].glow && SKINS[s.skin].glow[s.role];
  if (gl && s.hackedT <= 0) {
    const fx = s.x + gl[0], fy = s.y - gl[1], r = gl[2] * (0.85 + 0.15 * Math.sin(G.t * 9 + s.x));
    const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, r); g.addColorStop(0, `rgba(${gl[3]},.5)`); g.addColorStop(1, `rgba(${gl[3]},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fx, fy, r, 0, Math.PI * 2); ctx.fill();
  }
  if (s.hackedT > 0) {   // hackeada por HackerKid
    const top = TOPS[s.skin + '_' + s.role];
    ctx.save(); ctx.globalAlpha = 0.55 + 0.3 * Math.sin(G.t * 30); ctx.fillStyle = '#7be04a';
    for (let i = 0; i < 7; i++) ctx.fillRect(s.x - 24 + ((i * 37 + Math.floor(G.t * 20) * 13) % 48), s.y - top * ((i * 0.17 + G.t * 1.7) % 1), 5 + (i % 3) * 5, 2);
    ctx.restore();
    text('</>', s.x, s.y - top - 34 + Math.sin(G.t * 8) * 2, 14, '#7be04a');
  }
}
function bar(x, y, w, frac, team, h) {
  ctx.fillStyle = 'rgba(20,10,32,.88)'; ctx.beginPath(); rrPath(ctx, x - w / 2 - 2, y - 2, w + 4, h + 4, 3.5); ctx.fill();
  if (frac > 0) { ctx.fillStyle = team === 'p' ? '#ffb02e' : '#4aa3ff'; ctx.beginPath(); rrPath(ctx, x - w / 2, y, Math.max(2.5, w * frac), h, 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x - w / 2 + 1, y + 1, Math.max(0, w * frac - 2), h * 0.35); }
}
function text(str, x, y, size, color) {
  ctx.font = `${size}px ${FONT_D}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2.5, size * 0.3); ctx.strokeStyle = OL; ctx.strokeText(tr(str), x, y); ctx.fillStyle = color; ctx.fillText(tr(str), x, y);
}
function drawBars(e) {
  if (e.kind === 'struct') {
    if (!e.alive) return;
    const isBase = e.role === 'base', w = isBase ? 92 : 58, h = isBase ? 10 : 8;
    const y = e.team === 'e' && isBase ? e.y + 26 : e.y - TOPS[e.skin + '_' + e.role] - 14;
    bar(e.x, y, w, e.hp / e.maxHp, e.team, h);
    ctx.font = `${isBase ? 10 : 9}px ${FONT_D}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(Math.ceil(e.hp), e.x, y + h / 2 + 1);
    if (isBase) text(e.team === 'e' ? G.ebaseName : FACTIONS[G.faction].base, e.x, e.team === 'e' ? y + 22 : y - 11, 12, e.team === 'e' ? '#cfe4ff' : '#ffe2c4');
    return;
  }
  const u = e; if (u.deployT > 0) return;
  const y = u.y - (u.z || 0) - topOf(u) - 9;
  const bw = clamp(u.r * 2.3, 26, 46);
  if (u.hp < u.maxHp || isLeader(u.type) || (u.shieldMax && u.shield < u.shieldMax)) {
    bar(u.x, y, bw, u.hp / u.maxHp, u.team, 5);
    if (u.shield > 0) { ctx.fillStyle = 'rgba(20,10,32,.88)'; ctx.fillRect(u.x - bw / 2 - 1, y - 5, bw + 2, 4.4); ctx.fillStyle = '#7df3ff'; ctx.fillRect(u.x - bw / 2, y - 4, bw * u.shield / u.shieldMax, 2.4); }
  }
  if (u.stunT > 0 && u.stunKind === 'daze') {
    for (let i = 0; i < 3; i++) { const a = G.t * 6 + (i * Math.PI * 2) / 3; ctx.save(); ctx.translate(u.x + Math.cos(a) * 10, y - 6 + Math.sin(a) * 3.5); ctx.beginPath(); starPath(ctx, 0, 0, 4, 1.7); ctx.fillStyle = '#ffcb3d'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore(); }
    return;
  }
  if (u.stunT > 0 && u.stunKind === 'stone') { if (u.stoneTxt) text(u.stoneTxt, u.x, y - 12, 10, '#d1d5db'); return; }
  if (u.banT > 0) { text('BANEADO', u.x, y - 10, 11, '#d8b4fe'); return; }   // v0.9.15
  if (u.stunT > 0 && u.stunKind === 'update') {   // v0.9.15: Actualización obligatoria
    const k = 1 - Math.max(0, u.stunT) / 3, bw2 = 34; ctx.fillStyle = OL; ctx.fillRect(u.x - bw2 / 2 - 1.5, y - 17.5, bw2 + 3, 8); ctx.fillStyle = '#0f172a'; ctx.fillRect(u.x - bw2 / 2, y - 16, bw2, 5); ctx.fillStyle = '#22e3ff'; ctx.fillRect(u.x - bw2 / 2, y - 16, bw2 * Math.min(0.99, 0.02 + k * 0.4), 5);
    text('1/47', u.x, y - 23, 9, '#7df3ff'); return;
  }
  if (u.stunT > 0 && u.stunKind === 'lag') { text('LAG', u.x, y - 12 + Math.sin(G.t * 20 + u.id) * 1.5, 12, '#ff4b5c'); return; }
  if (u.disarmT > 0) { for (let i = 0; i < 3; i++) { const a = G.t * 9 + i * 2.1; ctx.fillStyle = '#5b3a1c'; ctx.beginPath(); ctx.arc(u.x + Math.cos(a) * 9, y - 4 + Math.sin(a * 1.7) * 5, 1.6, 0, Math.PI * 2); ctx.fill(); } }
  if (u.confT > 0) text('?', u.x + Math.sin(G.t * 6 + u.id) * 6, y - 12, 13, '#ff7af0');
  if (u.zombT > 0) text('Zz', u.x + 10, y - 10 + Math.sin(G.t * 3) * 2, 10, '#b9a8ff');
  if (u.markT > 0) { const mx = u.x + bw / 2 + 8, my = y - 6; ctx.save(); ctx.lineWidth = 3.4; ctx.strokeStyle = OL; ctx.beginPath(); ctx.arc(mx, my, 4, 0, Math.PI * 2); ctx.moveTo(mx + 3, my + 3); ctx.lineTo(mx + 6.5, my + 6.5); ctx.stroke(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#ffe14d'; ctx.stroke(); ctx.restore(); }   // marcado por el Detective
  if (u.olvT > 0 && u.olvOn) text('?', u.x - bw / 2 - 8, y + 2, 13, '#ecc98f');   // las torres aún no se acuerdan
  if (u.d.life && u.d.life - (u.lifeT || 0) < 6) { const rem = Math.ceil(u.d.life - (u.lifeT || 0)); text(rem + ' s', u.x, y - 10, 11, '#ff8a8a'); }   // licencia a punto de caducar
  if (u.rage > 0 && !u.jump && !SAVE.noBadges) { const fx = u.x + bw / 2 + 7, fy = y + 1; flame(fx, fy, 1 + u.rage * 0.06); text(String(u.rage), fx + 8, fy + 2, 10, '#ffcb3d'); }
  if (facOf(u.team) === 'heroes' && S[u.team].xpLvl > 0 && !SAVE.noBadges) { const fx = u.x + bw / 2 + 7, fy = y + 2; ctx.beginPath(); starPath(ctx, fx, fy, 5.4, 2.5); ctx.fillStyle = '#ffcb3d'; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = OL; ctx.stroke(); text(String(S[u.team].xpLvl), fx + 8, fy + 1, 10, '#ffe9a8'); }
  if (u.ab && !SAVE.noBadges) {   // habilidad del gashapón: chapita con su color de rareza (v0.9.22: se puede quitar en Opciones)
    const A = ABILITIES[u.ab], R = RARITY[A.rar], fx = u.x - bw / 2 - 8, fy = y + 2;
    ctx.beginPath(); ctx.arc(fx, fy, 6.4, 0, Math.PI * 2); ctx.fillStyle = R[2]; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = OL; ctx.stroke();
    ctx.beginPath(); ctx.arc(fx, fy, 4.4, 0, Math.PI * 2); ctx.fillStyle = R[1]; ctx.fill();
    ctx.font = '6.5px ' + FONT_D; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = OL; ctx.fillText(A.ic, fx, fy + 0.6);
  }
  if (u.labelT > 0) { ctx.globalAlpha = Math.min(1, u.labelT * 2); text((cardDef(u.type) || { name: '' }).name + (u.sequel ? ' 2' : '') + (u.lvl > 1 ? ' · Nv ' + u.lvl : ''), u.x, y - 9, 12, u.corrupt ? '#f0b8ff' : '#d6e8ff'); ctx.globalAlpha = 1; }
  if (u.stunT > 0 && u.stunKind === 'net') {   // v0.9.13: sin conexión (jefes de Phony)
    ctx.save(); ctx.translate(u.x, y - 14 + Math.sin(G.t * 6 + u.id) * 1.5); ctx.lineCap = 'round';
    for (const [r, w] of [[9, 4.6], [5.6, 4.6]]) { ctx.beginPath(); ctx.arc(0, 4, r, Math.PI * 1.22, Math.PI * 1.78); ctx.lineWidth = w; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#a9c8ff'; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 3.4, 2, 0, Math.PI * 2); ctx.fillStyle = '#a9c8ff'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(8, 6); ctx.lineWidth = 4.4; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#ff3348'; ctx.stroke(); ctx.restore();
    return;
  }
  if (u.stunT > 0) {
    ctx.save(); ctx.translate(u.x, y - 15 + Math.sin(G.t * 6 + u.id) * 1.5);
    ctx.beginPath(); ctx.moveTo(-7, 6); ctx.lineTo(-7, -2); ctx.arc(0, -2, 7, Math.PI, 0); ctx.lineTo(7, 6); ctx.closePath();
    ctx.fillStyle = '#b9bfcc'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = OL; ctx.stroke();
    ctx.fillStyle = OL; ctx.font = '7px ' + FONT_D; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('RIP', 0, 1); ctx.restore();
  }
}
function flame(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -6.5); ctx.bezierCurveTo(1.2, -3.2, 4.6, -1.6, 4.6, 1.8); ctx.arc(0, 1.8, 4.6, 0, Math.PI); ctx.bezierCurveTo(-4.6, -0.2, -3.2, -1.2, -2.2, -2.8); ctx.bezierCurveTo(-1.8, -1.4, -1, -0.8, -0.3, -0.6); ctx.bezierCurveTo(-0.8, -2.8, -1.1, -4.4, 0, -6.5); ctx.closePath();
  ctx.fillStyle = '#ffcb3d'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = OL; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 2.6, 2.3, 0, Math.PI * 2); ctx.fillStyle = '#ff5a2a'; ctx.fill();
  ctx.restore();
}
function drawProj(p) {
  const X = p.x, Y = p.y - p.z;
  if (p.kind === 'trash') {
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#140a1e'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 5, 2.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(X, Y); ctx.rotate(G.t * 9); ctx.lineWidth = 1.4; ctx.strokeStyle = OL;
    ctx.beginPath(); ctx.moveTo(-4.5, 4.5); ctx.quadraticCurveTo(-7, -2, -1.5, -5); ctx.lineTo(0, -6.5); ctx.lineTo(1.5, -5); ctx.quadraticCurveTo(7, -2, 4.5, 4.5); ctx.quadraticCurveTo(0, 7, -4.5, 4.5); ctx.closePath(); ctx.fillStyle = '#2a2e3a'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffcb3d'; ctx.fillRect(-1.6, -6, 3.2, 1.6);
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(1.5, -9, 1.6 + Math.random() * 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); return;
  }
  if (p.kind === 'acorn' || p.kind === 'carrot') {
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#140a1e'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 4, 1.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(X, Y); ctx.rotate(G.t * 14); ctx.lineWidth = 1.4; ctx.strokeStyle = OL;
    if (p.kind === 'acorn') { ctx.beginPath(); ctx.ellipse(0, 1, 3.6, 4, 0, 0, Math.PI * 2); ctx.fillStyle = '#9a6a33'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -2.4, 4.2, 2, 0, 0, Math.PI * 2); ctx.fillStyle = '#5b3a1c'; ctx.fill(); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(-3.5, -6); ctx.lineTo(3.5, -6); ctx.lineTo(0, 8); ctx.closePath(); ctx.fillStyle = '#ff8a1f'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -8, 3, 2.4, 0, 0, Math.PI * 2); ctx.fillStyle = '#5cc23a'; ctx.fill(); ctx.stroke(); }
    ctx.restore(); return;
  }
  const ORB = { plasma: ['#a98bff', 'rgba(120,90,255,0)', 9], shadow: ['#9a5cff', 'rgba(60,200,150,0)', 10], frost: ['#9ff0ff', 'rgba(120,220,255,0)', 9], soulfire: ['#5ef2a0', 'rgba(40,200,120,0)', 11], venom: ['#7be04a', 'rgba(60,200,60,0)', 9], fireball: ['#ff8a1f', 'rgba(255,60,20,0)', 15] }[p.kind];
  if (ORB) {
    if (p.kind === 'soulfire' || p.kind === 'fireball') { ctx.globalAlpha = 0.25; ctx.fillStyle = '#140a1e'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 4, 1.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; if (Math.random() < 0.6) parts.push({ type: 'dust', x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 10, g: 0, life: 0.3, max: 0.3, size: 3, color: p.kind === 'fireball' ? '#ffb347' : '#7dffb8' }); }
    const g = ctx.createRadialGradient(X, Y, 0, X, Y, ORB[2]); g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, ORB[0]); g.addColorStop(1, ORB[1]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, ORB[2], 0, Math.PI * 2); ctx.fill(); return;
  }
  const ang = Math.atan2((p.ty - p.sy) * 0.85, p.tx - p.sx);
  if (p.kind === 'pixel') { ctx.save(); ctx.translate(X, Y); ctx.fillStyle = 'rgba(255,154,60,.45)'; ctx.fillRect(-6, -6, 12, 12); ctx.fillStyle = '#ff9a3c'; ctx.fillRect(-4, -4, 8, 8); ctx.fillStyle = '#fff3c4'; ctx.fillRect(-2, -2, 4, 4); ctx.restore(); return; }
  if (p.kind === 'popcorn') {
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#140a1e'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 4, 1.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(X, Y); ctx.rotate(G.t * 6); ctx.lineWidth = 1.2; ctx.strokeStyle = OL;
    for (const [ox, oy, r] of [[0, 0, 3.4], [3.2, -2, 2.6], [-3, -1.6, 2.6], [0.6, 3, 2.4]]) { ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fillStyle = '#fff7e0'; ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(0.6, 0.4, 1.2, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return;
  }
  if (p.kind === 'missile') {
    if (Math.random() < 0.7) parts.push({ type: 'dust', x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 6, g: 0, life: 0.35, max: 0.35, size: 2.6, color: '#d1d5db' });
    ctx.save(); ctx.translate(X, Y); ctx.rotate(ang); ctx.lineWidth = 1.4; ctx.strokeStyle = OL;
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(-7, -2); ctx.lineTo(-12 - Math.random() * 4, 0); ctx.lineTo(-7, 2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); rrPath(ctx, -7, -2.6, 11, 5.2, 2); ctx.fillStyle = '#e5e7eb'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -2.6); ctx.lineTo(8, 0); ctx.lineTo(4, 2.6); ctx.closePath(); ctx.fillStyle = '#dc2626'; ctx.fill(); ctx.stroke(); ctx.restore(); return;
  }
  if (p.kind === 'disc') {
    ctx.save(); ctx.translate(X, Y); ctx.scale(1, 0.75); ctx.rotate(G.t * 18); ctx.lineWidth = 1.4; ctx.strokeStyle = OL;
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fillStyle = '#e5e7eb'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 4.2, -0.6, 0.9); ctx.strokeStyle = '#ff8fd0'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 4.2, 2.4, 3.8); ctx.strokeStyle = '#7dd3fc'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 1.5, 0, Math.PI * 2); ctx.fillStyle = OL; ctx.fill(); ctx.restore(); return;
  }
  if (p.kind === 'contract' || p.kind === 'paper') {
    ctx.save(); ctx.translate(X, Y); ctx.rotate(G.t * 9); ctx.lineWidth = 1.3; ctx.strokeStyle = OL;
    ctx.beginPath(); rrPath(ctx, -4.5, -6, 9, 12, 1); ctx.fillStyle = p.kind === 'paper' ? '#f5f0e1' : '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9ca3af'; ctx.fillRect(-3, -3.6, 6, 1); ctx.fillRect(-3, -1.4, 6, 1); ctx.fillRect(-3, 0.8, 4, 1);
    if (p.kind === 'contract') { ctx.beginPath(); ctx.arc(2, 3.6, 1.6, 0, Math.PI * 2); ctx.fillStyle = '#dc2626'; ctx.fill(); } else { ctx.fillStyle = '#dc2626'; ctx.fillRect(-3, -5.4, 6, 1.2); }
    ctx.restore(); return;
  }
  if (p.kind === 'shell') {
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#140a1e'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 5, 2.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(X, Y, 5, 0, Math.PI * 2); ctx.fillStyle = '#374151'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = OL; ctx.stroke();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(X + 2, Y - 5, 1.6 + Math.random() * 1.4, 0, Math.PI * 2); ctx.fill(); return;
  }
  if (p.kind === 'heart' || p.kind === 'meme' || p.kind === 'clip' || p.kind === 'card' || p.kind === 'gif' || p.kind === 'note' || p.kind === 'code') {
    ctx.save(); ctx.translate(X, Y); ctx.lineWidth = 1.4; ctx.strokeStyle = OL;
    if (p.kind === 'heart') { const sc = 1 + 0.15 * Math.sin(G.t * 20); ctx.scale(sc, sc); ctx.beginPath(); heartPath(ctx, 0, 0, 5); ctx.fillStyle = '#ff5fa8'; ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(-2, -2, 1.3, 0, Math.PI * 2); ctx.fill(); }
    else if (p.kind === 'meme') { ctx.rotate(G.t * 8); ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fillStyle = '#ffe14d'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(-2.2, -1.4, 1.2, Math.PI, 0); ctx.moveTo(3.4, -1.4); ctx.arc(2.2, -1.4, 1.2, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 1, 3, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#5a1530'; ctx.fill(); ctx.fillStyle = '#60a5fa'; ctx.fillRect(-5.4, 0, 1.4, 2.6); ctx.fillRect(4, 0, 1.4, 2.6); }
    else if (p.kind === 'clip') { ctx.rotate(G.t * 10); ctx.fillStyle = '#1f2937'; ctx.fillRect(-6, -4.5, 12, 9); ctx.strokeRect(-6, -4.5, 12, 9); ctx.fillStyle = '#c4b5fd'; ctx.fillRect(-4, -2.6, 8, 5.2); ctx.fillStyle = '#fff'; for (const xx of [-5, -2, 1, 4]) { ctx.fillRect(xx, -4, 1.2, 1); ctx.fillRect(xx, 3, 1.2, 1); } }
    else if (p.kind === 'card') { ctx.scale(Math.cos(G.t * 14), 1); ctx.beginPath(); rrPath(ctx, -4.5, -6, 9, 12, 1.6); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#22c55e'; ctx.fillRect(-3, -4.4, 6, 8.8); }
    else if (p.kind === 'gif') { ctx.rotate(Math.sin(G.t * 12) * 0.3); ctx.beginPath(); rrPath(ctx, -8, -5, 16, 10, 2.4); ctx.fillStyle = ['#ff3df0', '#22e3ff', '#ffe14d'][Math.floor(G.t * 10) % 3]; ctx.fill(); ctx.stroke(); txt(ctx, 'GIF', 0, 0.6, 6.4, OL); }
    else if (p.kind === 'note') { ctx.translate(0, Math.sin(G.t * 16 + p.sx) * 3); const col = p.sx % 2 > 1 ? '#22e3ff' : '#ff8fd0'; ctx.beginPath(); ctx.ellipse(-1.5, 3, 3.4, 2.5, -0.4, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); ctx.fillStyle = OL; ctx.fillRect(1.2, -7, 1.6, 10); ctx.beginPath(); ctx.moveTo(2.8, -7); ctx.quadraticCurveTo(7, -5, 5.6, -1); ctx.lineWidth = 1.8; ctx.stroke(); }
    else { ctx.lineJoin = 'round'; ctx.font = '10px ' + FONT_D; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeText('</>', 0, 0); ctx.fillStyle = '#7be04a'; ctx.fillText('</>', 0, 0); }
    ctx.restore(); return;
  }
  if (p.kind === 'arrow') {
    ctx.save(); ctx.translate(X, Y); ctx.rotate(ang); ctx.lineCap = 'round';
    ctx.strokeStyle = OL; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(4, 0); ctx.stroke();
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(4, 0); ctx.stroke();
    ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(-14, -3); ctx.lineTo(-14, 3); ctx.closePath(); ctx.fill();
    ctx.translate(6.5, 0); ctx.rotate(-Math.PI / 2); ctx.beginPath(); heartPath(ctx, 0, 0, 3); ctx.fillStyle = '#ff3d7a'; ctx.fill(); ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore(); return;
  }
  if (p.kind === 'wave') {
    const a = Math.atan2(p.ty - p.sy, p.tx - p.sx);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.9 - i * 0.25; ctx.strokeStyle = OL; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X - Math.cos(a) * i * 6, Y - Math.sin(a) * i * 6, 7 - i, a - 0.9, a + 0.9); ctx.stroke(); ctx.strokeStyle = '#e6dcff'; ctx.lineWidth = 2.2; ctx.stroke(); }
    ctx.globalAlpha = 1; return;
  }
  // rayos rectos: [color, largo, grosor]
  const B = { laser: ['#33e0ff', 20, 7], eyelaser: ['#ff3348', 20, 7], neon: ['#ff3df0', 20, 7], bolt: ['#ffd23f', 18, 8], bullet: ['#ffd23f', 10, 5], snipe: ['#ff3df0', 40, 6], payray: ['#ffcb3d', 20, 7], rgb: [['#ff3df0', '#22e3ff', '#7be04a', '#ffe14d'][Math.floor(G.t * 12) % 4], 20, 7] }[p.kind] || ['#ff3348', 20, 7];
  const dx = p.tx - p.sx, dy = (p.ty - p.z) - (p.sy - p.sz), d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  ctx.lineCap = 'round'; ctx.strokeStyle = B[0]; ctx.globalAlpha = 0.45; ctx.lineWidth = B[2];
  ctx.beginPath(); ctx.moveTo(X - ux * B[1], Y - uy * B[1]); ctx.lineTo(X, Y); ctx.stroke();
  ctx.globalAlpha = 1; ctx.lineWidth = B[2] * 0.37; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(X - ux * B[1] * 0.8, Y - uy * B[1] * 0.8); ctx.lineTo(X, Y); ctx.stroke();
  if (p.kind === 'bolt') { ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X, Y); for (let i = 1; i < 4; i++) ctx.lineTo(X - ux * i * 6 + rand(-3, 3), Y - uy * i * 6 + rand(-3, 3)); ctx.stroke(); }
}

;
// Fans of Rumble · Dibujo (4/4): partículas y fantasmas
'use strict';

function drawPart(p) {
  const k = Math.max(0, p.life / p.max);
  switch (p.type) {
    case 'body': {   // v0.9.15: se desploma hacia atrás
      const sp = SPR[p.key]; if (!sp) break; const f = Math.min(1, (1 - k) * 2.4), e = 1 - (1 - f) * (1 - f) * (1 - f);
      ctx.save(); ctx.globalAlpha = Math.min(1, k * 2.4) * 0.92; ctx.translate(p.x - p.face * e * 4, p.y); ctx.rotate(-p.face * e * 1.4); ctx.scale(p.face * p.ms * (1 + 0.06 * e), p.ms * (1 - 0.12 * e));
      ctx.drawImage(p.cor ? corruptOf(p.key) : sp.c, -sp.ax, -sp.ay, sp.wd, sp.ht); ctx.restore(); break;
    }
    case 'dust': ctx.globalAlpha = k * 0.8; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y - p.z, p.size * (1.5 - 0.5 * k), 0, Math.PI * 2); ctx.fill(); break;
    case 'smoke': ctx.globalAlpha = k * 0.4; ctx.fillStyle = '#5f6170'; ctx.beginPath(); ctx.arc(p.x, p.y - p.z, p.size * (1.7 - 0.7 * k), 0, Math.PI * 2); ctx.fill(); break;
    case 'cone': { const r = lerp(p.r1, p.r0, k); ctx.globalAlpha = k; ctx.strokeStyle = p.color; ctx.lineWidth = p.lw * k + 1; ctx.beginPath(); ctx.arc(p.x, p.y, r, p.a - HEAL_CONE / 2, p.a + HEAL_CONE / 2); ctx.stroke(); break; }
    case 'ring': { const r = lerp(p.r1, p.r0, k); ctx.globalAlpha = k; ctx.strokeStyle = p.color; ctx.lineWidth = p.lw * k + 1; ctx.beginPath(); ctx.ellipse(p.x, p.y, r, p.circ ? r : r * 0.42, 0, 0, Math.PI * 2); ctx.stroke(); break; }
    case 'spark': ctx.globalAlpha = k; ctx.strokeStyle = p.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y - p.z); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.z - p.vy * 0.03 + p.vz * 0.03); ctx.stroke(); break;
    case 'chip': ctx.globalAlpha = Math.min(1, k * 2.5); ctx.save(); ctx.translate(p.x, p.y - p.z); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7); ctx.lineWidth = 1; ctx.strokeStyle = OL; ctx.strokeRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7); ctx.restore(); break;
    case 'gear': ctx.globalAlpha = Math.min(1, k * 2.5); ctx.save(); ctx.translate(p.x, p.y - p.z); ctx.rotate(p.rot);
      ctx.setLineDash([2, 2]); ctx.lineWidth = 3; ctx.strokeStyle = '#6e7890'; ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#b8c1d3'; ctx.beginPath(); ctx.arc(0, 0, p.size * 0.75, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = OL; ctx.beginPath(); ctx.arc(0, 0, p.size * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.restore(); break;
    case 'ghost': { ctx.globalAlpha = k * 0.85; const gx = p.x + Math.sin(p.life * 6) * 3, gy = p.y - p.z;
      ctx.beginPath(); ctx.ellipse(gx, gy - 14, 6, 2, 0, 0, Math.PI * 2); ctx.strokeStyle = '#ffcb3d'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(gx - 6, gy + 6); ctx.lineTo(gx - 6, gy - 3); ctx.arc(gx, gy - 3, 6, Math.PI, 0); ctx.lineTo(gx + 6, gy + 6); ctx.lineTo(gx + 3, gy + 3.5); ctx.lineTo(gx, gy + 6); ctx.lineTo(gx - 3, gy + 3.5); ctx.closePath();
      ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = OL; ctx.stroke();
      ctx.fillStyle = OL; ctx.beginPath(); ctx.arc(gx - 2.2, gy - 3, 1, 0, Math.PI * 2); ctx.arc(gx + 2.2, gy - 3, 1, 0, Math.PI * 2); ctx.fill(); break; }
    case 'quip': {   // bocadillo con la frase de despedida
      const a = Math.min(1, (1 - k) * 10, k * 4); ctx.globalAlpha = a;
      ctx.font = `800 12.5px "Baloo 2", "Trebuchet MS", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(p.txt).width + 16, bx = clamp(p.x, tw / 2 + 4, W - tw / 2 - 4), by = p.y - p.z;
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = OL; ctx.lineWidth = 2;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx - tw / 2, by - 11, tw, 22, 9); else ctx.rect(bx - tw / 2, by - 11, tw, 22);
      ctx.moveTo(p.x - 4, by + 11); ctx.lineTo(p.x, by + 18); ctx.lineTo(p.x + 4, by + 11);
      ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fillRect(p.x - 3, by + 9, 6, 3);
      ctx.fillStyle = OL; ctx.fillText(tr(p.txt), bx, by + 1); ctx.globalAlpha = 1; break;
    }
    case 'stamp': { const age = 1 - k; const sc = age < 0.15 ? lerp(2.2, 1, age / 0.15) : 1; ctx.globalAlpha = Math.min(1, k * 2.5); ctx.save(); ctx.translate(p.x, p.y - p.z); ctx.rotate(-0.15); ctx.scale(sc, sc);
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(-36, -9, 72, 18); ctx.strokeStyle = p.color; ctx.lineWidth = 2.2; ctx.strokeRect(-36, -9, 72, 18);
      ctx.fillStyle = p.color; ctx.font = '13px ' + FONT_D; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tr(p.txt), 0, 1.5); ctx.restore(); break; }
    case 'grave': {
      const age = p.max - p.life, pop = Math.min(1, age / 0.18), fade = Math.min(1, p.life / 0.3);
      ctx.globalAlpha = fade; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(pop, pop);
      const g = ctx.createRadialGradient(0, -8, 0, 0, -8, 18); g.addColorStop(0, 'rgba(94,242,160,.5)'); g.addColorStop(1, 'rgba(94,242,160,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -8, 18, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-7, -10); ctx.arc(0, -10, 7, Math.PI, 0); ctx.lineTo(7, 0); ctx.closePath(); ctx.fillStyle = '#9a99ad'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = OL; ctx.stroke();
      ctx.fillStyle = OL; ctx.fillRect(-0.8, -14, 1.6, 8); ctx.fillRect(-3, -11.5, 6, 1.6);
      ctx.restore(); break; }
    case 'plus': { ctx.globalAlpha = Math.min(1, k * 2); const px = p.x, py = p.y - p.z; ctx.fillStyle = OL; ctx.fillRect(px - 1.9, py - 5.4, 3.8, 10.8); ctx.fillRect(px - 5.4, py - 1.9, 10.8, 3.8); ctx.fillStyle = '#8cf05a'; ctx.fillRect(px - 0.9, py - 4.4, 1.8, 8.8); ctx.fillRect(px - 4.4, py - 0.9, 8.8, 1.8); break; }
    case 'zap': {   // rayo en cadena de ThunderGod
      ctx.globalAlpha = Math.min(1, k * 1.6); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const R = mulberry32((p.seed + Math.floor(G.t * 30)) | 0); const pts = [];
      for (let i = 0; i < p.pts.length - 1; i++) { const [ax, ay, az] = p.pts[i], [bx, by, bz] = p.pts[i + 1]; for (let j = 0; j < 6; j++) { const t = j / 6, jx = j ? (R() - 0.5) * 12 : 0, jy = j ? (R() - 0.5) * 12 : 0; pts.push([lerp(ax, bx, t) + jx, lerp(ay - az, by - bz, t) + jy]); } }
      const last = p.pts[p.pts.length - 1]; pts.push([last[0], last[1] - last[2]]);
      for (const [w, c] of [[7, 'rgba(255,225,77,.45)'], [3.2, '#ffe14d'], [1.4, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); }
      break; }
    case 'beam': { ctx.globalAlpha = k; ctx.lineCap = 'round'; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -G.t * 60; ctx.strokeStyle = p.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x0, p.y0 - p.z0); ctx.lineTo(p.x1, p.y1 - p.z1); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0; break; }
    case 'note': { ctx.globalAlpha = Math.min(1, k * 2); const px = p.x, py = p.y - p.z; ctx.beginPath(); ctx.ellipse(px - 1.5, py + 3, 3, 2.2, -0.4, 0, Math.PI * 2); ctx.fillStyle = p.col; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL; ctx.stroke(); ctx.fillStyle = OL; ctx.fillRect(px + 1, py - 6, 1.4, 9); break; }
    case 'card': {   // carta viral de MemeLord
      const age = p.max - p.life, sc = Math.min(1, age / 0.15) * 1.1, flip = Math.cos(Math.min(1, age / 0.35) * Math.PI);
      ctx.globalAlpha = Math.min(1, k * 3); ctx.save(); ctx.translate(p.x, p.y - p.z - age * 14); ctx.scale(sc * Math.abs(flip), sc);
      ctx.beginPath(); rrPath(ctx, -10, -13, 20, 26, 3); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OL; ctx.stroke();
      if (flip > 0) { ctx.fillStyle = '#22c55e'; ctx.fillRect(-7, -10, 14, 20); txt(ctx, '?', 0, 1, 12, '#fff'); }
      else {
        const col = { heal: '#bbf7d0', stun: '#fef08a', fire: '#fed7aa', dogs: '#fde7c0' }[p.k]; ctx.fillStyle = col; ctx.fillRect(-7, -10, 14, 20);
        if (p.k === 'heal') { ctx.fillStyle = '#16a34a'; ctx.fillRect(-1.6, -6, 3.2, 12); ctx.fillRect(-6, -1.6, 12, 3.2); }
        else if (p.k === 'stun') { ctx.beginPath(); starPath(ctx, 0, 0, 7, 3); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.lineWidth = 1.2; ctx.stroke(); }
        else if (p.k === 'fire') { ctx.scale(1.3, 1.3); ctx.beginPath(); ctx.moveTo(0, -6); ctx.bezierCurveTo(2, -3, 5, -1, 5, 2); ctx.arc(0, 2, 5, 0, Math.PI); ctx.bezierCurveTo(-5, -1, -2, -2, 0, -6); ctx.fillStyle = '#ff7a1a'; ctx.fill(); ctx.lineWidth = 1; ctx.stroke(); }
        else { const sp = SPR.suchdog; ctx.drawImage(sp.c, -sp.ax * 0.42, -sp.ay * 0.42 + 9, sp.wd * 0.42, sp.ht * 0.42); }
      }
      ctx.restore(); break; }
    case 'impact': { const a = 1 - k, r = p.size * (0.45 + a * 0.85); ctx.globalAlpha = Math.min(1, k * 1.6); ctx.save(); ctx.translate(p.x, p.y - p.z); ctx.rotate(p.rot);
      ctx.beginPath(); starPath(ctx, 0, 0, r, r * 0.34, 4); ctx.fillStyle = p.color; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore(); break; }
    case 'flash': { const r = p.size * (0.55 + (1 - k) * 0.6), fy = p.y - p.z, g = ctx.createRadialGradient(p.x, fy, 0, p.x, fy, r);
      g.addColorStop(0, `rgba(255,255,245,${0.8 * k})`); g.addColorStop(0.35, `rgba(${p.rgb},${0.5 * k})`); g.addColorStop(1, `rgba(${p.rgb},0)`);
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, fy, r, 0, Math.PI * 2); ctx.fill(); break; }
    case 'slash': { const a = 1 - k, a0 = p.ang - 0.95, a1 = a0 + 1.9 * Math.min(1, a * 2.2); ctx.save(); ctx.translate(p.x, p.y - p.z); ctx.scale(1, 0.62); ctx.lineCap = 'round'; ctx.globalAlpha = Math.min(1, k * 2);
      ctx.beginPath(); ctx.arc(0, 0, p.size, Math.max(a0, a1 - 1.3), a1);
      const W2 = p.w || 1; ctx.strokeStyle = 'rgba(32,16,44,.55)'; ctx.lineWidth = (8 * k + 2) * W2; ctx.stroke(); ctx.strokeStyle = p.color; ctx.lineWidth = (5.5 * k + 1) * W2; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = (2.2 * k + 0.5) * W2; ctx.stroke();
      ctx.globalAlpha = Math.min(1, k * 2) * 0.35; ctx.beginPath(); ctx.arc(0, 0, p.size * 0.78, Math.max(a0, a1 - 1.1), a1); ctx.strokeStyle = p.color; ctx.lineWidth = (3 * k + 1) * W2; ctx.stroke(); ctx.restore(); break; }
    case 'hitline': { const a = 1 - k, r1 = p.r0 + p.len * (0.35 + a * 0.9), r0 = p.r0 + p.len * a * 0.85; ctx.globalAlpha = Math.min(1, k * 2); ctx.strokeStyle = p.color; ctx.lineCap = 'round'; ctx.lineWidth = 2.6 * k + 0.6;   // v0.9.24
      ctx.beginPath(); ctx.moveTo(p.x + Math.cos(p.a) * r0, p.y - p.z + Math.sin(p.a) * r0 * 0.75); ctx.lineTo(p.x + Math.cos(p.a) * r1, p.y - p.z + Math.sin(p.a) * r1 * 0.75); ctx.stroke(); break; }
    case 'clapper': {   // v0.9.13: claqueta de cine
      const age = p.max - p.life, pop = Math.min(1, age / 0.15), shut = Math.min(1, age / 0.35), a = -0.55 * (1 - shut);
      ctx.globalAlpha = Math.min(1, k * 3); ctx.save(); ctx.translate(p.x, p.y - p.z - age * 8); ctx.scale(pop, pop); ctx.lineWidth = 1.6; ctx.strokeStyle = OL;
      ctx.beginPath(); rrPath(ctx, -9, -2, 18, 12, 1.4); ctx.fillStyle = '#2b2d3a'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillRect(-7, 2, 14, 1.4); ctx.fillRect(-7, 5.4, 10, 1.4);
      ctx.save(); ctx.translate(-9, -2); ctx.rotate(a); ctx.beginPath(); ctx.rect(0, -4.4, 18, 4.4); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = OL; for (const sx of [2, 7, 12]) { ctx.beginPath(); ctx.moveTo(sx, -4.4); ctx.lineTo(sx + 2.6, -4.4); ctx.lineTo(sx + 1, 0); ctx.lineTo(sx - 1.6, 0); ctx.closePath(); ctx.fill(); }
      ctx.restore(); ctx.restore(); break; }
    case 'conf': ctx.globalAlpha = 1; ctx.save(); ctx.translate(p.x, p.y - p.z); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.fillRect(-3.5, -2, 7, 4); ctx.restore(); break;
    case 'env': { if (p.t < 0) break; ctx.globalAlpha = 1; ctx.save(); ctx.translate(p.x, p.y - p.z); ctx.rotate(p.rot + Math.sin(G.t * 10) * 0.15);
      if (p.k === 'lic') {   // v0.9.13: licencia revocada (Phony)
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.beginPath(); rrPath(ctx, -8, -5.5, 16, 11, 1.6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffcb3d'; ctx.fillRect(-6, -3.6, 4, 3); ctx.fillStyle = '#9ca3af'; ctx.fillRect(-1, -3.4, 6, 1); ctx.fillRect(-1, -1.4, 6, 1);
        ctx.beginPath(); ctx.moveTo(-6, 1); ctx.lineTo(6, 4.6); ctx.moveTo(6, 1); ctx.lineTo(-6, 4.6); ctx.lineWidth = 1.8; ctx.strokeStyle = '#ff3348'; ctx.stroke(); ctx.restore(); break;
      }
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.rect(-8, -5.5, 16, 11); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -5.5); ctx.lineTo(0, 1); ctx.lineTo(8, -5.5); ctx.stroke(); ctx.fillStyle = '#ff3348'; ctx.beginPath(); ctx.arc(0, 1.5, 2, 0, Math.PI * 2); ctx.fill(); ctx.restore(); break; }
  }
  ctx.globalAlpha = 1;
}
function drawNum(n) {
  const k = n.life / n.max; const age = n.max - n.life; const sc = age < 0.1 ? lerp(n.tx ? 1.3 : 1.6, 1, age / 0.1) : 1;
  let x = n.x, tw = 0;
  if (n.tx) { ctx.font = `${n.size}px ${FONT_D}`; tw = ctx.measureText(n.txt).width + 16; x = clamp(x, tw / 2 + 4, W - tw / 2 - 4); }
  ctx.globalAlpha = Math.min(1, k * (n.tx ? 5 : 3.5)); ctx.save(); ctx.translate(x, n.y - n.z); ctx.scale(sc, sc);
  if (n.tx) { const th = n.size + 9; ctx.fillStyle = 'rgba(20,10,32,.74)'; ctx.beginPath(); rrPath(ctx, -tw / 2, -th / 2 - 1, tw, th, th / 2); ctx.fill(); }
  text(n.txt, 0, 0, n.size, n.color); ctx.restore(); ctx.globalAlpha = 1;
}
// v0.9.105: la carta que espera CAOS se queda en el sitio, apagada, hasta que se paga
function drawPend() {
  const c = S.p.pend; if (!c || G.state !== 'play') return;
  const x = c.x, y = verAbajo() ? VISTA_YC - c.y : c.y, card = CFG.cards[c.key], s = SPR[c.key]; if (!card || !s) return;
  ctx.save(); glowArea(ctx, x, y + 1, 40, '#ffd34d', 1.4, 0.4); ctx.globalAlpha = 0.55 + 0.15 * Math.sin(G.t * 8);
  for (let i = 0; i < card.count; i++) { const ox = card.count > 1 ? (i - (card.count - 1) / 2) * 22 : 0, oy = card.count > 1 ? (i % 2) * 6 : 0; ctx.drawImage(s.c, x + ox - s.ax, y + oy - s.ay, s.wd, s.ht); }
  ctx.globalAlpha = 1; text(tr('Esperando CAOS…'), clamp(x, 90, W - 90), y - TYPES[c.key].top - 20, 15, '#ffe28a'); ctx.restore();
}
// la unidad que se ve mientras arrastras su carta, con los pies en (x, y); el arte pintado la pinta colgando (pintado/colgado.js)
function drawGhostUnit(key, x, y) { const s = SPR[key]; ctx.drawImage(s.c, x - s.ax, y - s.ay, s.wd, s.ht); }
function drawGhost() {
  const key = (input.dragging && input.card) || input.selected; const g = input.ghost; if (!key || !g) return;
  if ((g.fy == null ? g.y : g.fy) >= TRAY_Y - 4) return;   // con el dedo sobre las cartas se cancela
  if (isSpell(key)) {   // v0.9.15: el hechizo cae en el sitio exacto, en cualquier parte del campo
    const C = CFG.cards[key], D = C.spell, x = clamp(g.x, BOUNDS.x0, BOUNDS.x1), y = clamp(g.y, BOUNDS.y0, BOUNDS.y1), rich = S.p.chaos >= C.cost;
    ctx.save(); glowArea(ctx, x, y, D.r, rich ? D.col || '#ffffff' : '#ff4b5c', 1.1 + 0.15 * Math.sin(G.t * 6), 1);   // v0.9.72: brillo, sin rayas
    ctx.globalAlpha = rich ? 0.95 : 0.45; drawSpellBit(ctx, D.fx, x, y - 22 + Math.sin(G.t * 4) * 3, 0, D.col, 2.6);
    ctx.globalAlpha = 1; if (!rich) text(`Faltan ${Math.ceil(C.cost - S.p.chaos)} de CAOS`, clamp(x, 90, W - 90), y - D.r - 14, 13, '#ff8a96');
    ctx.restore(); return;
  }
  const sp = snapSpot('p', g.x, g.y), x = sp.x, y = sp.y;
  const card = CFG.cards[key]; const rich = S.p.chaos >= card.cost, can = canDeploy('p', key); const good = rich && can;
  ctx.save();
  if (Math.hypot(g.x - x, g.y - y) > 8) { ctx.globalAlpha = 0.45; ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(x, y); ctx.stroke(); ctx.globalAlpha = 1; }
  glowArea(ctx, x, y + 1, 40, good ? '#ffffff' : '#ff4b5c', 1.6, 0.4);   // v0.9.72: brillo en el suelo, sin rayas
  ctx.globalAlpha = good ? 0.82 : 0.42;
  for (let i = 0; i < card.count; i++) { const ox = card.count > 1 ? (i - (card.count - 1) / 2) * 22 : 0, oy = card.count > 1 ? (i % 2) * 6 : 0; drawGhostUnit(key, x + ox, y + oy); }
  ctx.globalAlpha = 1;
  if (good && y > RIVER.y) { const bx = laneBridge(x < W / 2 ? 0 : 1); const b = (G.t * 1.8) % 1; for (let i = 0; i < 3; i++) { const yy = RIVER.bottom + 10 - i * 15 - b * 15; ctx.globalAlpha = Math.max(0, 0.95 - i * 0.28); ctx.beginPath(); ctx.moveTo(bx - 12, yy + 6); ctx.lineTo(bx, yy - 4); ctx.lineTo(bx + 12, yy + 6); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 3.4; ctx.strokeStyle = '#fff'; ctx.stroke(); } ctx.globalAlpha = 1; }
  else if (!good) { const msg = !can ? (S.p.leaderCd > 0 ? `Vuelve en ${Math.ceil(S.p.leaderCd)} s` : 'Ya está en el campo') : `Faltan ${Math.ceil(card.cost - S.p.chaos)} de CAOS`; text(msg, clamp(x, 90, W - 90), y - TYPES[key].top - 20, 17, '#ffb3bc'); }
  ctx.restore();
}


;
// Fans of Rumble · Brillos (v0.9.72): las zonas del campo se pintan con un degradado suave del color de cada cosa,
// como el cono de MeerCat: más fuerte en el centro, un borde que brilla un poco y se desvanece hacia fuera. Sin rayas ni puntitos.
// Lo usan los hechizos (al apuntar y al caer), el aura de algunas unidades, el aro del líder, la ralentización y los avisos de los campos.
'use strict';
const RGB_DE = {};
function rgbOf(col) {
  if (RGB_DE[col]) return RGB_DE[col];
  let h = String(col || '#ffffff').replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return (RGB_DE[col] = isNaN(n) ? [255, 255, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255]);
}
// c: el lienzo · (x, y) centro · r radio · col color · a fuerza (0-1) · sy aplastado (1 = círculo; menos de 1 = en el suelo)
function glowArea(c, x, y, r, col, a, sy) {
  if (!(a > 0) || !(r > 0)) return;
  const [R, Gr, B] = rgbOf(col), k = (f, v) => `rgba(${R},${Gr},${B},${Math.min(1, f * a).toFixed(3)})`;
  c.save(); c.translate(x, y); c.scale(1, sy || 1);
  const g = c.createRadialGradient(0, 0, r * 0.04, 0, 0, r);
  g.addColorStop(0, k(0.32)); g.addColorStop(0.7, k(0.17)); g.addColorStop(0.9, k(0.34)); g.addColorStop(1, k(0));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.restore();
}

;
// Fans of Rumble · Dibujo sobre el líder de los objetos nuevos del gashapón (octubre de 2026). Los llama drawEquip/drawWeapon de 07b-unidades.js
// cuando el objeto no es de los de antes. Cada uno: arma (c, hx, hdy: la mano), cabeza (c, hy: lo alto de la cabeza), accesorio (c, ax, ay: el costado; ny: el cuello).
'use strict';
const EQ_NUEVOS = {
  weapon: {
    palo_selfie: (c, hx, hdy) => { line(c, [hx, hdy, hx + 5, hdy - 20], OL, 3.2); line(c, [hx, hdy, hx + 5, hdy - 20], '#9ca3af', 1.6); shape(c, rr(hx + 1, hdy - 30, 8, 12, 1.6), '#1f2937', 1.3); dot(c, hx + 5, hdy - 26, 1.6, '#22e3ff'); },
    cable_hdmi: (c, hx, hdy) => {
      for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(hx + 2, hdy - 4 - i * 4, 5, 2.6, 0, 0, Math.PI * 2); c.strokeStyle = OL; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = '#4b5563'; c.lineWidth = 1.4; c.stroke(); }
      shape(c, rr(hx + 5, hdy - 20, 5, 6, 1), '#9ca3af', 1.2); c.fillStyle = '#ffcb3d'; c.fillRect(hx + 6, hdy - 23, 3, 3);
    },
    pincho_kebab: (c, hx, hdy) => { line(c, [hx, hdy + 2, hx + 4, hdy - 22], OL, 2.6); line(c, [hx, hdy + 2, hx + 4, hdy - 22], '#c8a27a', 1.4); for (const [k, col] of [[-6, '#8b4513'], [-10, '#7be04a'], [-14, '#8b4513'], [-18, '#e63946']]) shape(c, el(hx + 0.6 - k * 0.17, hdy + k, 3.4, 2.4), col, 1.1); },
    micro_karaoke: (c, hx, hdy) => { line(c, [hx, hdy + 2, hx + 2, hdy - 10], OL, 3.6); line(c, [hx, hdy + 2, hx + 2, hdy - 10], '#ff5fa8', 2); shape(c, el(hx + 2.6, hdy - 14, 4.6, 4.6), '#e5e7eb', 1.4); line(c, [hx - 1, hdy - 14, hx + 6, hdy - 14], '#9ca3af', 0.8); line(c, [hx + 2.6, hdy - 18, hx + 2.6, hdy - 10], '#9ca3af', 0.8); },
    mazo_hotfix: (c, hx, hdy) => { line(c, [hx, hdy, hx + 3, hdy - 15], OL, 3.6); line(c, [hx, hdy, hx + 3, hdy - 15], '#8a5a33', 2); c.save(); c.translate(hx + 3, hdy - 17); c.rotate(0.25); shape(c, rr(-8, -4.5, 16, 9, 2), '#9ca3af', 1.4); shape(c, rr(-3, -3, 6, 6, 1), '#22c55e', 1); line(c, [-1.6, 0, 1.6, 0], '#fff', 1); line(c, [0, -1.6, 0, 1.6], '#fff', 1); c.restore(); },
    joystick: (c, hx, hdy) => { shape(c, rr(hx - 4, hdy - 4, 12, 6, 2), '#1f2937', 1.3); line(c, [hx + 2, hdy - 4, hx + 3, hdy - 12], OL, 2.2); line(c, [hx + 2, hdy - 4, hx + 3, hdy - 12], '#9ca3af', 1); shape(c, el(hx + 3, hdy - 13.5, 3, 3), '#ff3348', 1.2); dot(c, hx + 6, hdy - 1, 1, '#ffcb3d'); },
    katana_steam: (c, hx, hdy) => {
      c.save(); c.translate(hx + 1, hdy - 2); c.rotate(0.18);
      line(c, [0, 4, 0, -4], OL, 3.6); line(c, [0, 4, 0, -4], '#1b2838', 2.2); line(c, [-3.5, -4.5, 3.5, -4.5], OL, 2.4); line(c, [-3.5, -4.5, 3.5, -4.5], '#ffcb3d', 1.2);
      shape(c, c2 => { c2.moveTo(-1.6, -5); c2.lineTo(1.6, -5); c2.lineTo(1.2, -24); c2.lineTo(-0.4, -27); c2.lineTo(-1.6, -24); c2.closePath(); }, '#e5e7eb', 1.2);
      shape(c, rr(2.5, -2, 6, 3.6, 0.8), '#7be04a', 0.9); c.restore();
    },
  },
  head: {
    gorro_abuela: (c, hy) => { shape(c, c2 => { c2.arc(0, hy + 4, 9.5, Math.PI, 0); c2.closePath(); }, '#e63946', 1.5); line(c, [-9, hy + 1.5, 9, hy + 1.5], '#fff6ea', 1.6); line(c, [-7, hy - 2.5, 7, hy - 2.5], '#fff6ea', 1.2); shape(c, el(0, hy - 6.5, 3.2, 3.2), '#fff6ea', 1.2); },
    gorro_cumple: (c, hy) => { shape(c, poly(-7, hy + 2, 0, hy - 16, 7, hy + 2), '#a855f7', 1.5); for (const [x, y, col] of [[-2.5, hy - 2, '#ffcb3d'], [2.5, hy - 6, '#7df3ff'], [0, hy - 10, '#ff5fa8']]) dot(c, x, y, 1.3, col); shape(c, el(0, hy - 17, 2.4, 2.4), '#ffcb3d', 1.1); },
    casco_moto: (c, hy) => { shape(c, c2 => { c2.arc(0, hy + 7, 11, Math.PI * 1.02, Math.PI * 1.98); c2.lineTo(11, hy + 13); c2.lineTo(-11, hy + 13); c2.closePath(); }, '#2e8bff', 1.6); shape(c, rr(-8, hy + 6, 16, 5, 2), '#1f2937', 1.2); line(c, [-6, hy + 7.2, 1, hy + 7.2], '#7df3ff', 1); },
    mascara_luchador: (c, hy) => { shape(c, el(0, hy + 9, 10, 8.5), '#e63946', 1.5); for (const s of [-1, 1]) { shape(c, el(s * 4, hy + 9, 3, 2.2, s * 0.3), '#fff6ea', 1); line(c, [s * 7, hy + 6, s * 2, hy + 7], '#ffcb3d', 1.2); } line(c, [0, hy + 1, 0, hy + 5], '#ffcb3d', 1.4); },
    corona_troll: (c, hy) => { shape(c, poly(-9, hy + 2, -10, hy - 9, -5, hy - 3, 0, hy - 12, 5, hy - 3, 10, hy - 9, 9, hy + 2), '#ffcb3d', 1.5); dot(c, 0, hy - 2, 1.8, '#7be04a'); dot(c, -6, hy - 1, 1.2, '#a855f7'); dot(c, 6, hy - 1, 1.2, '#a855f7'); },
  },
  acc: {
    patinete: (c, ax, ay) => { line(c, [ax + 3, ay - 10, ax + 1, ay + 6], OL, 2.4); line(c, [ax + 3, ay - 10, ax + 1, ay + 6], '#9ca3af', 1.2); line(c, [ax, ay - 10, ax + 6, ay - 10], OL, 1.8); shape(c, rr(ax - 6, ay + 5, 9, 2.6, 1), '#22c55e', 1); dot(c, ax - 5, ay + 9, 1.8, OL); dot(c, ax + 2, ay + 9, 1.8, OL); },
    bolsa_pipas: (c, ax, ay) => { shape(c, rr(ax - 4.5, ay - 6, 9, 11, 2), '#ffcb3d', 1.3); c.fillStyle = '#e63946'; c.fillRect(ax - 4.5, ay - 6, 9, 2.4); for (const [x, y] of [[-2, 0], [1.5, 1.5], [0, -2.5]]) shape(c, el(ax + x, ay + y, 1.1, 0.7, 0.6), '#f5f0dc', 0.6); },
    llavero_suerte: (c, ax, ay) => { c.beginPath(); c.arc(ax, ay - 6, 2.4, 0, Math.PI * 2); c.strokeStyle = '#9ca3af'; c.lineWidth = 1.2; c.stroke(); line(c, [ax, ay - 3.6, ax, ay - 1], '#9ca3af', 1); for (const [x, y] of [[-2, 1], [2, 1], [-2, 4.6], [2, 4.6]]) shape(c, el(ax + x, ay + y, 2.1, 2.1), '#22c55e', 0.9); },
    mochila_ruedas: (c, ax, ay) => { shape(c, rr(ax - 6, ay - 8, 9, 13, 2.4), '#2e8bff', 1.3); line(c, [ax - 4.5, ay - 3, ax + 1.5, ay - 3], '#1d5fc9', 1.2); dot(c, ax - 4, ay + 6.5, 1.8, OL); dot(c, ax + 1, ay + 6.5, 1.8, OL); },
    powerbank: (c, ax, ay) => { shape(c, rr(ax - 3.8, ay - 7, 7.6, 12, 1.6), '#1f2937', 1.3); for (let i = 0; i < 3; i++) { c.fillStyle = '#7be04a'; c.fillRect(ax - 2.2, ay + 2 - i * 3, 4.4, 2); } c.fillStyle = OL; c.fillRect(ax - 1.4, ay - 8.6, 2.8, 1.8); },
    capa_heroe: (c, ax, ay, ny) => { for (const s of [-1, 1]) shape(c, poly(s * 7, ny + 2, s * 10, ny + 2, s * 15, ny + 21, s * 8, ny + 17), '#e63946', 1.3); dot(c, -7, ny + 2.5, 1.6, '#ffcb3d'); dot(c, 7, ny + 2.5, 1.6, '#ffcb3d'); },
  },
};

;
// Fans of Rumble · Habilidades locas: su dibujo en la batalla (la lógica está en 06h-habilidades-locas.js). Solo lee el estado: no cambia la partida.
// locasSuelo() y locasAire() las llama render() (07a-escena.js) junto a los hechizos; locaPose() y locaEncima() las llama drawUnit() (07b-unidades.js).
'use strict';
// las caritas de los que se quedan mirando el baile (dibujadas, para que salgan aunque el móvil no tenga emojis): risa, ojos de corazón, estrellas y alucinado
function locaCarita(x, y, n) {
  shape(ctx, el(x, y, 8, 8), '#ffd23f', 1.8);
  if (n === 0) { for (const s of [-1, 1]) line(ctx, [x + s * 4.5, y - 1.5, x + s * 2.5, y - 3.5, x + s * 0.8, y - 1.5], OL, 1.3); shape(ctx, c => { c.arc(x, y + 1.5, 4, 0, Math.PI); c.closePath(); }, '#e63946', 1.2); }
  else if (n === 1) { for (const s of [-1, 1]) shape(ctx, c => heartPath(c, x + s * 3.2, y - 1.5, 1.7), '#ff3d6e', 0); line(ctx, [x - 3, y + 3.5, x, y + 5, x + 3, y + 3.5], OL, 1.3); }
  else if (n === 2) { for (const s of [-1, 1]) shape(ctx, c => starPath(c, x + s * 3.3, y - 1.5, 2.6, 1.1), '#fff6ea', 0.8); shape(ctx, el(x, y + 3.6, 2.6, 1.6), OL, 0); }
  else { for (const s of [-1, 1]) shape(ctx, el(x + s * 3.2, y - 2, 1.9, 2.4), '#fff6ea', 1); shape(ctx, el(x, y + 3.5, 2, 2.6), OL, 0); }
}
function locaRotulo(s, x, y, size, col) {   // texto con borde, traducido
  ctx.font = `${size}px ${FONT_D}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  s = tr(s); ctx.lineWidth = Math.max(2.5, size / 3.5); ctx.strokeStyle = OL; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y);
}
// cómo se mueve el cuerpo: transparente (Clipping), parpadeo (Lag), baile (emotes) y el estirón al transformarse (Modo Súper)
function locaPose(u) {
  const P = { a: 1, ang: 0, sx: 1, sy: 1, z: 0 };
  if (u.clipT > 0) P.a = 0.5 + Math.sin(G.t * 30 + u.id) * 0.1;
  if (u.lagFx > 0) P.a *= Math.random() < 0.5 ? 0.3 : 1;
  if (u.bailaT > 0) { const k = G.t * 16; let c = Math.cos(k); if (Math.abs(c) < 0.15) c = c < 0 ? -0.15 : 0.15; P.sx = c; P.z = Math.abs(Math.sin(k)) * 6; }
  if (u.superT > 0) { const k = Math.min(1, (G.t - (u.superIni || 0)) / 0.35), pop = k < 1 ? 1 + Math.sin(k * Math.PI) * 0.28 : 1 + Math.sin(G.t * 10) * 0.03; P.sx *= pop; P.sy *= pop; }
  return P;
}
// encima del cuerpo: pelo de punta y chispas (Modo Súper), contorno dorado (Modo Dios), cuadrícula verde (Clipping), monedas (Pay to Win)
function locaEncima(u, x, yb, T, ms) {
  const top = T.top * ms, r = Math.max(u.r, 10);
  if (u.superT > 0) {
    ctx.save(); ctx.translate(x, yb - top + 4); ctx.beginPath();
    const n = 7; for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI, rr2 = i % 2 ? 9 : 20 + Math.sin(G.t * 12 + i) * 2; ctx.lineTo(Math.cos(a) * r * 0.9 * (i % 2 ? 0.8 : 1), Math.sin(a) * rr2); }
    ctx.closePath(); ctx.fillStyle = '#ffe14d'; ctx.globalAlpha = 0.95; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore();
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = Math.random(); ctx.fillStyle = Math.random() < 0.5 ? '#fff6a8' : '#ffcb3d'; ctx.beginPath(); ctx.arc(x + (Math.random() - 0.5) * r * 2.6, yb - Math.random() * top * 1.2, 1.2 + Math.random() * 1.6, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  if (u.godT > 0) {
    ctx.save(); ctx.globalAlpha = 0.55 + Math.sin(G.t * 12) * 0.25; ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 2.5; ctx.shadowColor = '#ffcb3d'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.ellipse(x, yb - top * 0.48, r * 1.35, top * 0.62, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    if (Math.floor(G.t * 4) % 2 === 0) locaRotulo('GOD MODE', x, yb - top - 14, 9, '#ffe14d');
  }
  if (u.clipT > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(x - r * 1.4, yb - top - 4, r * 2.8, top + 6); ctx.clip(); ctx.strokeStyle = 'rgba(123,224,74,.75)'; ctx.lineWidth = 1;
    const off = (G.t * 18) % 6; for (let gx = -r * 1.4 - 6 + off; gx < r * 1.4; gx += 6) { ctx.beginPath(); ctx.moveTo(x + gx, yb - top - 4); ctx.lineTo(x + gx, yb + 2); ctx.stroke(); }
    for (let gy = -top - 4 + off; gy < 2; gy += 6) { ctx.beginPath(); ctx.moveTo(x - r * 1.4, yb + gy); ctx.lineTo(x + r * 1.4, yb + gy); ctx.stroke(); }
    ctx.restore();
  }
  if (u.p2wFx > 0) { ctx.globalAlpha = Math.min(1, u.p2wFx * 3); locaRotulo('$$$', x + 10, yb - top - 6 - (0.35 - u.p2wFx) * 40, 11, '#ffcb3d'); ctx.globalAlpha = 1; }
}
function locasSuelo() {
  if (!LOCAS) return;
  for (const q of LOCAS.cupulas) {   // Bullet Time: una cúpula azulada que se desvanece
    const a = q.t < 0.2 ? q.t / 0.2 : Math.max(0, 1 - Math.max(0, q.t - q.dur) / 0.4), k = Math.min(1, q.t / 0.2);
    ctx.save(); ctx.globalAlpha = 0.9 * a; ctx.fillStyle = 'rgba(120,190,255,.16)'; ctx.strokeStyle = 'rgba(160,215,255,.9)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.lineDashOffset = -G.t * 20;
    ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r * k, q.r * 0.55 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 10; i++) { const an = i * 0.63 + G.t * 0.4, rr2 = (q.r * 0.3 + ((G.t * 30 + i * 17) % (q.r * 0.6))) * k; ctx.beginPath(); ctx.moveTo(q.x + Math.cos(an) * rr2, q.y + Math.sin(an) * rr2 * 0.55); ctx.lineTo(q.x + Math.cos(an) * (rr2 + 10), q.y + Math.sin(an) * (rr2 + 10) * 0.55); ctx.strokeStyle = 'rgba(200,230,255,.7)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.restore();
  }
  for (const m of LOCAS.manos) {   // la sombra de la mano del CEO crece antes del golpe
    const k = Math.min(1, m.t / 0.75), a = m.t < 1.05 ? 0.15 + 0.4 * k : Math.max(0, 0.55 - (m.t - 1.05) * 1.2);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#140a1e'; ctx.beginPath(); ctx.ellipse(m.x, m.y, 20 + 46 * k, 8 + 18 * k, 0, 0, Math.PI * 2); ctx.fill();
    if (m.t < 0.75) { ctx.globalAlpha = 0.5 + Math.sin(G.t * 20) * 0.3; ctx.strokeStyle = '#ff4b5c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(m.x, m.y, 66, 26, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  }
  for (const u of units) {
    if (!u.alive || !u.loca) continue;
    if (u.superT > 0) { const p = 0.5 + Math.sin(G.t * 9 + u.id) * 0.2, g = ctx.createRadialGradient(u.x, u.y, 2, u.x, u.y, u.r * 2.6); g.addColorStop(0, `rgba(255,225,77,${p})`); g.addColorStop(1, 'rgba(255,225,77,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(u.x, u.y, u.r * 2.6, u.r * 1.2, 0, 0, Math.PI * 2); ctx.fill(); }
    if (u.godT > 0) { ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.ellipse(u.x, u.y, u.r * 1.8, u.r * 0.7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }
  for (const c of LOCAS.cajas) if (!c.cogida) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#140a1e'; ctx.beginPath(); ctx.ellipse(c.x, c.y, 11, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
}
function locaMano(x, y) {   // la mano del CEO, con su manga de traje y su gemelo dorado (y = la palma toca el suelo)
  shape(ctx, rr(x - 22, y - 150, 44, 104, 6), '#2b2d42', 3); shape(ctx, rr(x - 28, y - 56, 56, 15, 5), '#fff6ea', 3); dot(ctx, x + 14, y - 49, 3.4, '#ffcb3d');
  shape(ctx, el(x, y - 26, 30, 22), '#f2c79a', 3);
  for (let i = 0; i < 4; i++) shape(ctx, rr(x - 27 + i * 14, y - 18, 12, 22, 6), '#f2c79a', 2.6);
  shape(ctx, el(x - 32, y - 32, 9, 13), '#f2c79a', 2.6);
}
function locasAire() {
  if (!LOCAS) return;
  for (const m of LOCAS.manos) {
    let off = null;
    if (m.t >= 0.45 && m.t < 0.75) off = 340 * (1 - Math.pow((m.t - 0.45) / 0.3, 2));
    else if (m.t >= 0.75 && m.t < 1.05) off = 0;
    else if (m.t >= 1.05) off = 340 * Math.pow((m.t - 1.05) / 0.45, 2);
    if (off != null) locaMano(m.x, m.y - off);
  }
  for (const b of LOCAS.cuerpos) {   // el ragdoll volando y girando
    const s = SPR[b.type], T = TYPES[b.type]; if (!s) continue;
    const k = Math.min(1, b.t / b.dur), px = b.x0 + (b.x1 - b.x0) * k, py = b.y0 + (b.y1 - b.y0) * k, z = Math.sin(k * Math.PI) * 90, top = T.top * b.ms;
    ctx.save(); ctx.globalAlpha = b.t <= b.dur ? 1 : Math.max(0, 1 - (b.t - b.dur) / 0.45); ctx.translate(px, py - z - top / 2);
    ctx.rotate(k * Math.PI * 3 * (b.face || 1)); const sq = b.t > b.dur ? 1 + Math.min(0.4, (b.t - b.dur) * 2) : 1; ctx.scale((b.face || 1) * b.ms * sq, b.ms / sq);
    ctx.drawImage(s.c, -s.ax, -s.ay + T.top / 2, s.wd, s.ht); ctx.restore();
  }
  for (const c of LOCAS.cajas) {   // la lootbox: cae, bota, brilla; al cogerla se abre con rayos
    const z = c.t < 0.5 ? Math.abs(Math.cos(c.t * 9)) * 40 * (1 - c.t / 0.5) : 0, y = c.y - z;
    if (c.cogida) {
      const k = (c.t - c.tc) / 0.8; ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(c.x, c.y - 10); ctx.rotate(G.t); ctx.fillStyle = '#ffcb3d';
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - 0.12) * 50 * k + 8, Math.sin(a - 0.12) * 50 * k); ctx.lineTo(Math.cos(a + 0.12) * 50 * k, Math.sin(a + 0.12) * 50 * k + 8); ctx.closePath(); ctx.fill(); }
      ctx.restore(); continue;
    }
    const fade = c.t > c.vida - 1.5 ? (Math.floor(G.t * 8) % 2 ? 0.4 : 1) : 1;
    ctx.save(); ctx.globalAlpha = fade; const g = 0.5 + Math.sin(G.t * 6) * 0.3;
    ctx.shadowColor = '#ffcb3d'; ctx.shadowBlur = 10 * g; shape(ctx, rr(c.x - 10, y - 18, 20, 16, 3), '#a855f7', 2.4); ctx.shadowBlur = 0;
    shape(ctx, rr(c.x - 11.5, y - 22, 23, 6, 2.5), '#7b22ff', 2.2); line(ctx, [c.x, y - 22, c.x, y - 2], '#ffcb3d', 2.2); locaRotulo('?', c.x, y - 9, 10, '#fff6ea'); ctx.restore();
  }
  for (const q of LOCAS.glitches) {   // Wallhack: píxeles verdes donde estaba y donde aparece, y un rastro
    const a = 1 - q.t / 0.7; ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(123,224,74,.7)'; ctx.lineWidth = 2; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(q.x0, q.y0 - 12); ctx.lineTo(q.x1, q.y1 - 12); ctx.stroke(); ctx.setLineDash([]);
    for (const [px, py] of [[q.x0, q.y0], [q.x1, q.y1]]) for (let i = 0; i < 9; i++) { const sx = Math.sin(i * 12.9 + q.x0) * 16, sy = Math.cos(i * 7.3 + q.y1) * 18 - 14 - q.t * 20; ctx.fillStyle = i % 3 ? '#7be04a' : '#d9ffbf'; ctx.fillRect(px + sx, py + sy, 4, 4); }
    ctx.restore();
  }
  for (const f of LOCAS.fantasmas) {   // Lag: el fantasma con interferencias donde estaba
    const s = SPR[f.type]; if (!s) continue; const a = 1 - f.t / 0.6;
    for (const [dx, col] of [[-3, 'rgba(255,75,92,1)'], [3, 'rgba(34,227,255,1)']]) { ctx.save(); ctx.globalAlpha = 0.35 * a; ctx.translate(f.x + dx + (Math.random() - 0.5) * 4, f.y); ctx.scale((f.face || 1) * f.ms, f.ms); ctx.drawImage(s.w || s.c, -s.ax, -s.ay, s.wd, s.ht); ctx.restore(); }
    ctx.save(); ctx.globalAlpha = 0.5 * a; ctx.translate(f.x, f.y); ctx.scale((f.face || 1) * f.ms, f.ms); ctx.drawImage(s.c, -s.ax, -s.ay, s.wd, s.ht); ctx.restore();
  }
  for (const p of LOCAS.pings) {   // Ping 999: una barra de carga encima del que va a recibir el golpe
    const o = p.o; if (!o.alive) continue; const y = o.y - topOf(o) - 16;
    ctx.fillStyle = OL; ctx.fillRect(o.x - 14, y - 3, 28, 6); ctx.fillStyle = '#7df3ff'; ctx.fillRect(o.x - 13, y - 2, 26 * Math.min(1, p.t), 4);
  }
  for (const u of units) {
    if (!u.alive) continue;
    if (u.stunT > 0 && u.stunKind === 'emote') locaCarita(u.x, u.y - topOf(u) - 13 + Math.sin(G.t * 8 + u.id) * 2, u.emoteN || 0);
    if (u.bailaT > 0) for (let i = 0; i < 2; i++) { const a = G.t * 4 + i * Math.PI; locaRotulo(i ? '♫' : '♪', u.x + Math.cos(a) * u.r * 1.8, u.y - topOf(u) * 0.7 + Math.sin(a * 1.3) * 8, 12, i ? '#ff9be6' : '#7df3ff'); }
  }
}

;
// Fans of Rumble · Controles: tocar y arrastrar cartas
'use strict';
/* =========================================================
   UI / INPUT
   ========================================================= */
const stage = $('#stage'), ui = $('#ui');
// tray: slot -1 = leader (always there), slots 0-3 = hand
$('#cards').innerHTML = [-1, 0, 1, 2, 3].map(s => `<button class="card" data-slot="${s}"><span class="card-art"><canvas></canvas></span><span class="cost ol"></span><span class="card-lvl"></span><span class="card-name ol"></span><span class="card-tag"></span><span class="card-charge"></span><span class="card-lock ol" hidden></span></button>`).join('');
const elCards = [...document.querySelectorAll('#cards .card')];
for (const el of elCards) { el._slot = +el.dataset.slot; el._art = el.querySelector('canvas'); el._charge = el.querySelector('.card-charge'); el._lock = el.querySelector('.card-lock'); el._wasPoor = true; el._lockTxt = ''; el._key = null; }
const input = { card: null, slot: null, dragging: false, pointerId: null, startX: 0, startY: 0, selected: null, selSlot: null, ghost: null, touch: false };
const slotKey = s => (s < 0 ? FACTIONS[verFac()].leader : S[verEquipo()].hand[s]);
function renderCard(el, k) {
  const c = CFG.cards[k]; el.dataset.card = k; el.dataset.rarity = c.rarity; el.dataset.spell = c.spell ? '1' : '';
  el.querySelector('.cost').textContent = c.cost; el.querySelector('.card-name').textContent = c.name; el.querySelector('.card-tag').textContent = c.tag;
  fitText(el.querySelector('.card-name'), 13.5, 8); fitText(el.querySelector('.card-tag'), 10.5, 7.5);
  el.querySelector('.card-lvl').textContent = 'NV ' + uSave(k).lvl;
  el.setAttribute('aria-label', `${c.name}, ${c.rar}, cuesta ${c.cost} de CAOS`);
  drawArt(el._art, k, 86, 58);
}
$('#fac-grid').innerHTML = FACTION_ORDER.map(f => { const F = FACTIONS[f]; return `<button class="diff-opt fac-opt" data-fac="${f}" aria-pressed="false" style="--fc: ${FAC_COLOR[f]}"><canvas></canvas><b class="ol">${F.name}</b><small>${ICONS[F.icon]} ${F.pname}</small></button>`; }).join('');

;
// Fans of Rumble · Menús (1/3): el chat falso, la imagen para compartir, la campaña y el antes de jugar
// La cartera, la colección, el inventario, el gashapón y la tienda son comunes: core/js/sistema/.
'use strict';
/* =========================================================
   CHAT, COMPARTIR, CAMPAÑA, PREMIOS Y MARCADOR
   ========================================================= */
const RANK = r => (r > 1 ? ' ' + '★'.repeat(r) : '');
function avgLevel(f) { const F = FACTIONS[f]; const ks = [F.leader, ...F.units]; return Math.max(1, Math.round(ks.reduce((a, k) => a + uSave(k).lvl, 0) / ks.length)); }
/* ---------- sátira: chat falso en directo ---------- */
const chatSt = { t: 6 };
// PvP: el chat es solo de este cliente (no se sincroniza). Los avisos de la simulación hablan siempre desde el equipo 'p'; el que juega desde el asiento de arriba
// los recibe al revés: lo del rival llega como «suyo». Aquí se le dan la vuelta (y se descartan los que solo tienen sentido para el equipo propio).
const CHAT_ESPEJO = { deploy: 'enemyBig', leader: 'enemyBig', enemyBig: 'deploy', baseLowP: 'baseLowE', baseLowE: 'baseLowP', leaderDown: 'eLeaderDown', eLeaderDown: 'leaderDown', win: 'lose', lose: 'win', towerP: 'towerP', towerE: 'towerE', comeback: 'comeback', idle: 'idle', start: 'start', full: 'full', close: 'close' };
function chatSay(kind, extra, key) {
  if (SAVE.chatOff) return;
  if (PVP.on && PVP.seat === 'e' && !VISTA_SW) { kind = CHAT_ESPEJO[kind]; if (!kind) return; }
  const box = $('#chat'); if (!box) return;
  const lines = (ownerOf() === 'phony' && CHAT_PH[kind]) || (ownerOf() === 'iahorro' && CHAT_IA[kind]) || CHAT[kind]; if (!lines) return;
  const own = (CHAT_FAC[G.faction] || {})[kind];
  const vs = kind === 'idle' ? CHAT_VS[G.efac] : null;
  const bossI = G.mode === 'boss' ? (G.bossWi == null ? CEO_WI : G.bossWi) : G.level && G.level.boss ? G.level.wi : -1, bl = bossI >= 0 && (kind === 'idle' || kind === 'boss' || kind === 'start') ? CHAT_BOSS[bossI] : null;
  const choose = () => { const r = Math.random(); let t = bl && r < 0.3 ? pick(bl) : own && r < 0.62 ? pick(own) : vs && r < 0.8 ? pick(vs) : pick(lines); if (key && CHAT_UNIT[key] && Math.random() < 0.65) t = pick(CHAT_UNIT[key]); return t; };
  const recent = chatSt.recent || (chatSt.recent = []); let txt = choose();
  for (let i = 0; i < 8 && recent.includes(txt); i++) txt = choose();   // v0.9.13: sin repetir lo que acaba de salir
  recent.push(txt); if (recent.length > 10) recent.shift();
  if (extra) txt = txt.replace('{X}', extra);
  txt = txt.replace(/\{yo\}/g, esc(pname()));   // v0.9.26: el chat te llama por tu nombre
  const fu = CHAT_USERS_FAC[G.faction], [nm, col] = fu && Math.random() < 0.3 ? pick(fu) : pick(CHAT_USERS);
  const d = document.createElement('div'); d.className = 'cl';
  d.innerHTML = `<b style="color:${col}">${nm}</b>: ${txt}`;
  box.appendChild(d);
  while (box.children.length > 4) box.removeChild(box.firstChild);
  setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 650); }, 6500);
}
function chatBurst(kind, n) { chatSay(kind); for (let i = 1; i < n; i++) setTimeout(() => { if (G.state === 'play' || G.state === 'ending') chatSay(kind); }, 500 + i * 650 + Math.random() * 400); }
function chatTick(dt) { chatSt.t -= dt; if (chatSt.t <= 0) { chatSay('idle'); chatSt.t = rand(5, 10); } }
function chatClear() { const b = $('#chat'); if (b) b.innerHTML = ''; chatSt.t = 6; chatSt.lastDep = null; chatSt.fullT = 0; chatSt.kq = []; chatSt.closeSaid = false; for (const k in chatCd) delete chatCd[k]; }
// v0.9.12: comentarios de lo que pasa. Cada tipo tiene su probabilidad y su pausa, y nunca dos seguidos en menos de 1,2 s
const chatCd = {};
function chatEv(kind, extra, key, prob = 1, cd = 5) {
  if (SAVE.chatOff || G.state !== 'play' || Math.random() > prob) return;
  if (chatCd[kind] != null && G.t - chatCd[kind] < cd) return;
  if (chatCd._any != null && G.t - chatCd._any < 1.2) return;
  chatCd[kind] = chatCd._any = G.t; chatSt.t = Math.max(chatSt.t, 3.5); chatSay(kind, extra, key);
}
function chatWatch(dt) {   // CAOS a tope sin gastar, nadie juega cartas, final igualado
  if (chatSt.lastDep == null) chatSt.lastDep = G.t;
  const mi = PVP.on ? PVP.seat : 'p';
  if (S[mi].chaos >= CFG.chaosMax - 0.01) { chatSt.fullT = (chatSt.fullT || 0) + dt; if (chatSt.fullT > 6) { chatSt.fullT = 0; chatEv('full', null, null, 1, 25); } } else chatSt.fullT = 0;
  if (mi === 'p' && G.t - chatSt.lastDep > 18) chatEv('afk', null, null, 1, 30);
  if (!chatSt.closeSaid && G.mode !== 'boss' && G.time < 20 && S.p.crowns === S.e.crowns) { chatSt.closeSaid = true; chatEv('close', null, null, 1, 0); }
}
/* ---------- sátira: imagen para compartir ---------- */
function shareHeadline() {
  const R = G.rewards || {}, w = G.winner;
  let key = G.mode === 'boss' ? 'boss' : R.unlock ? 'unlock' : w === 'p' ? 'win' : 'lose';
  const HL = key !== 'boss' && ownerOf() === 'phony' ? HEADLINES_PH : key !== 'boss' && ownerOf() === 'iahorro' ? HEADLINES_IA : HEADLINES;
  return pick(HL[key]).replace('{c}', S.p.crowns).replace('{L}', CFG.cards[FACTIONS[G.faction].leader].name).replace('{F}', FACTIONS[G.faction].name).replace('{U}', R.unlock ? capFirst(losOf(R.unlock)) : '').replace('{S}', fmt(R.score || 0)).replace('{B}', G.bossName || 'El jefe');
}
function wrapLines(c, str, maxW) {
  const words = str.split(' '), out = []; let cur = '';
  for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (c.measureText(t).width > maxW && cur) { out.push(cur); cur = wd; } else cur = t; }
  if (cur) out.push(cur); return out;
}
function makeShareImage() {
  const Wd = 720, Hd = 900, cv2 = document.createElement('canvas'); cv2.width = Wd; cv2.height = Hd;
  const c = cv2.getContext('2d'), w = G.winner, R = G.rewards || {};
  const g = c.createLinearGradient(0, 0, 0, Hd); g.addColorStop(0, '#3b1d63'); g.addColorStop(1, '#140a20'); c.fillStyle = g; c.fillRect(0, 0, Wd, Hd);
  c.globalAlpha = 0.07; c.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 137) % Wd, (i * 251) % Hd, 18 + (i % 5) * 9, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1;
  const T = (str, x, y, size, col, font = FONT_D, align = 'center') => { c.font = `${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(4, size * 0.22); c.strokeStyle = OL; c.strokeText(tr(str), x, y); c.fillStyle = col; c.fillText(tr(str), x, y); };
  T('FANS OF', Wd / 2, 58, 34, '#ffffff'); T('RUMBLE', Wd / 2, 108, 70, '#ff8a1f');
  // periódico
  c.save(); c.translate(Wd / 2, 300); c.rotate(-0.025);
  c.fillStyle = '#f5efe1'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); if (c.roundRect) c.roundRect(-300, -130, 600, 260, 14); else c.rect(-300, -130, 600, 260); c.fill(); c.stroke();
  c.fillStyle = '#20102c'; c.font = `26px ${FONT_D}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tr('EL DIARIO DEL GAMER · ÚLTIMA HORA'), 0, -100);
  c.fillRect(-270, -80, 540, 3);
  c.font = `bold 30px "Trebuchet MS", system-ui, sans-serif`; const lines = wrapLines(c, tr(shareHeadline()), 520).slice(0, 4);
  lines.forEach((ln, i) => c.fillText(ln, 0, -40 + i * 38 - (lines.length - 3) * 14));
  c.restore();
  // líder
  const lk = FACTIONS[G.faction].leader, sp = SPR[lk];
  if (sp) { const hh = 290, ww = sp.wd * hh / sp.ht; c.save(); c.globalAlpha = 0.35; c.fillStyle = '#000'; c.beginPath(); c.ellipse(175, 745, 95, 22, 0, 0, Math.PI * 2); c.fill(); c.restore(); c.drawImage(sp.c, 175 - ww / 2, 745 - hh * 0.97, ww, hh); }
  const title = G.mode === 'boss' ? (w === 'e' ? 'DERROTA' : !bases.e.alive ? 'JEFE DERROTADO' : G.bossWi === CEO_WI ? 'DAÑO AL CEO' : 'DAÑO AL JEFE') : w === 'p' ? '¡VICTORIA!' : w === 'e' ? 'DERROTA' : 'EMPATE';
  T(title, Wd / 2 + 120, 520, title.length > 10 ? 52 : 62, w === 'e' ? '#ff6b7a' : '#ffe14d');
  const sub = G.mode === 'boss' ? fmt(R.score || 0) + ' de daño' : G.mode === 'camp' && w === 'p' ? '★'.repeat(R.stars || 0) + ' · ' + G.level.name : `${S.p.crowns} - ${S.e.crowns} coronas`;
  T(sub, Wd / 2 + 120, 590, 32, '#ffffff');
  T(`${FACTIONS[G.faction].name} contra ${enemyLabel(G.efac)}`, Wd / 2 + 120, 640, 22, '#cdb9ea', `"Trebuchet MS", system-ui, sans-serif`);
  T(`${S.p.kills} enemigos despedidos · ${S.p.deployed} cartas`, Wd / 2 + 120, 680, 22, '#cdb9ea', `"Trebuchet MS", system-ui, sans-serif`);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, Hd - 120, Wd, 120);
  T('¿Te atreves con Microblizz?', Wd / 2, Hd - 84, 30, '#ffffff');
  T(GAME_URL, Wd / 2, Hd - 46, 22, '#9ef07a', `"Trebuchet MS", system-ui, sans-serif`);
  c.font = `14px system-ui, sans-serif`; c.fillStyle = 'rgba(255,255,255,.55)'; c.textAlign = 'center'; c.fillText(tr('Juego de humor. Microblizz no existe (por suerte).'), Wd / 2, Hd - 16);
  return cv2;
}
async function shareResult() {
  play('select');
  const cv2 = makeShareImage(), url = cv2.toDataURL('image/png'), text = `${tr(shareHeadline())} · ${tr('Juega a Fans of Rumble:')} https://${GAME_URL}/`;
  try {
    const blob = await new Promise(r => cv2.toBlob(r, 'image/png'));
    const file = new File([blob], 'fans-of-rumble.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text, title: 'Fans of Rumble' }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  let framed = true; try { framed = window.self !== window.top; } catch (e) { /* iframe de otro dominio */ }
  $('#share-img').src = url; $('#share-dl').href = url; $('#share-dl').hidden = framed;   // dentro de un marco la descarga no funciona: se guarda la imagen a mano
  $('#scr-share').hidden = false;
}
/* ---------- campaña ---------- */
const lvlStars = id => SAVE.camp[id] || 0;
const worldOpen = wi => worldOpenD(wi, 'n');
const levelOpen = l => SAVE.testAll || (worldOpen(l.wi) && (l.li === 0 || lvlStars(`${l.wi + 1}-${l.li}`) > 0));
const findLevel = id => { const [w, l] = id.split('-').map(Number); return WORLDS[w - 1].levels[l - 1]; };
function nextLevel(L) { const Wd = WORLDS[L.wi]; if (L.li < Wd.levels.length - 1) return Wd.levels[L.li + 1]; return WORLDS[L.wi + 1] ? WORLDS[L.wi + 1].levels[0] : null; }
const enemyLabel = f => (isCorp(f) ? CORP[f] : FACTIONS[f].corr || FACTIONS[f].name + ' corrompidos');
function buildCamp() {
  const d = campDiff, list = $('#world-list'); let cur = 0;
  for (const b of document.querySelectorAll('[data-cd]')) { b.setAttribute('aria-pressed', String(b.dataset.cd === d)); b.classList.toggle('dim', b.dataset.cd !== 'n' && b.dataset.cd !== 'f' && !WORLDS.some((w, wi) => worldOpenD(wi, b.dataset.cd))); }
  $('#camp-sub').textContent = CAMP_SUB[d];
  $('#camp-mod').innerHTML = (d === 'm' ? mitBoxHtml() : '') + (cdRoll(d) ? modBoxHtml(d) : '');   // la Mítica semanal: 10d-mitica-semanal.js
  const rb = $('#btn-rl-again'); if (rb) rb.onclick = () => { play('select'); openRoulette(d); };
  list.innerHTML = WORLDS.map((w, wi) => {
    const open = worldOpenD(wi, d), stars = w.levels.reduce((a, l) => a + starsVer(l.id, d), 0); if (open) cur = wi;
    const nodes = w.levels.map(l => { const st = starsVer(l.id, d), ok = levelOpenD(l, d); return `<button class="node${d !== 'n' ? ' cd-' + d : ''}${l.boss ? ' boss' : ''}${ok && !st ? ' next' : ''}" data-lv="${l.id}" ${ok ? '' : 'disabled'}><b class="ol">${l.boss ? 'JEFE' : wi + 1 + '-' + (l.li + 1)}</b><small>${l.name}</small><span class="st">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></span></button>`; }).join('');
    const lv = d === 'n' ? '' : `Nivel ${CDIFF[d].lvl(w.levels[0])}${CDIFF[d].lvl(w.levels[0]) !== CDIFF[d].lvl(w.levels[3]) ? '-' + CDIFF[d].lvl(w.levels[3]) : ''} · `;
    const nextTxt = wi === CEO_WI ? 'Premio: abre el sótano y la Campaña 2' : wi === 11 ? 'Premio: abre la Campaña 3' : wi === WORLDS.length - 1 ? 'El final de la partida' : 'Premio: abre el mundo ' + (wi + 2);
    const reward = d === 'f' ? lv + 'premios a la mitad' : d === 'h' ? lv + 'premios dobles' : d === 'x' ? lv + 'premios x2,5' : d === 'm' ? lv + (SAVE.mythPrize[wi] ? 'legendario conseguido' : 'su jefe da un legendario') : w.unlock ? `Premio: se unen ${losOf(w.unlock)}` : nextTxt;
    const lockTxt = d === 'h' ? 'Pásate este mundo en Normal para jugarlo en Difícil.' : d === 'x' ? 'Pásate este mundo en Difícil para jugarlo en Heroica.' : d === 'm' ? 'Pásate este mundo en Heroica para jugarlo en Mítica.' : d === 'f' ? 'Bloqueado: gana al jefe del mundo anterior en Fácil (o ábrelo en Normal).' : w.openAfter ? (w.camp === 3 ? 'Bloqueado: gana al Presidente de Phony (mundo 12) para empezar la Campaña 3.' : 'Bloqueado: gana al CEO de Microblizz (mundo 7) para empezar la Campaña 2.') : 'Bloqueado: gana al jefe del mundo anterior.';
    const port = w.efac === 'microblizz' ? (wi ? 'parchebot' : 'becario') : w.efac === 'phony' ? (wi === 11 ? 'remasterbot' : 'descargabot') : w.efac === 'iahorro' ? (wi === IA_FINAL ? 'iahorro' : 'copiapega') : FACTIONS[w.efac].leader;
    const head = wi === 0 ? '<div class="camp-head ol">CAMPAÑA 1 · LA REBELIÓN DE LOS FANS<small>contra Microblizz</small></div>' : w.camp === 2 && WORLDS[wi - 1].camp !== 2 ? '<div class="camp-head c2 ol">CAMPAÑA 2 · LA ERA DIGITAL<small>contra Phony y su PayStation</small></div>' : w.camp === 3 && WORLDS[wi - 1].camp !== 3 ? '<div class="camp-head c3 ol">CAMPAÑA 3 · FIN DE LA PARTIDA<small>contra IAhorro, la IA del ahorro… de sueldos</small></div>' : '';
    return head + `<div class="world${open ? '' : ' locked'}${(d === 'm' || d === 'x') && open ? ' cd-' + d : ''}" data-wi="${wi}" style="--wc:${d === 'f' ? '#1f6e46' : d === 'h' ? '#8a2b3a' : d === 'x' ? '#8a4516' : d === 'm' ? '#5b2a8f' : w.efac === 'microblizz' ? '#1d3f8a' : w.efac === 'phony' ? '#8a6a12' : w.efac === 'iahorro' ? '#0e5a6e' : FAC_COLOR[w.efac] + '77'}"><div class="world-head"><canvas data-k="${port}"></canvas><div class="world-name ol">${wi + 1}. ${w.name}<small>${enemyLabel(w.efac)} · ${reward}</small></div><div class="world-stars ol">★ ${stars}/12</div></div><p class="world-story">${open ? w.story : lockTxt}</p>${w.unlock && !isUnlocked(w.unlock) ? unlockChip(w.unlock, d) : ''}<div class="nodes">${nodes}</div></div>`;
  }).join('');
  for (const cv of list.querySelectorAll('canvas[data-k]')) drawArt(cv, cv.dataset.k, 52, 46);
  for (const cv of list.querySelectorAll('canvas[data-kc]')) drawArt(cv, cv.dataset.kc, 34, 30);   // v0.9.71: el líder de la facción que se libera
  list.querySelectorAll('[data-lv]').forEach(b => { b.onclick = () => { play('select'); openPrep('camp', findLevel(b.dataset.lv)); }; });
  const el = list.querySelector(`[data-wi="${cur}"]`); if (el) list.scrollTop = Math.max(0, el.offsetTop - list.offsetTop - 8);
}
function openCamp() { updateWallets(); show('scr-camp'); buildCamp(); }
/* ---------- antes de jugar: elegir facción ---------- */
function openPrep(mode, lvl) {
  G.prep = { mode, lvl: lvl || null, cd: mode === 'camp' ? campDiff : 'n' };
  const info = $('#prep-info');
  if (mode === 'camp') {
    const cd = campDiff, C = CDIFF[cd], pay = C.pay || 1, Wd = WORLDS[lvl.wi], st = starsD(lvl.id, cd), sv = starsVer(lvl.id, cd), fr = lvl.boss ? ECON.camp.boss : ECON.camp.first;
    $('#prep-title').textContent = lvl.boss ? `JEFE DEL MUNDO ${lvl.wi + 1}` : `NIVEL ${lvl.wi + 1}-${lvl.li + 1}`;
    let extra = '';
    if (cdHard(cd)) {
      const who = Wd.efac === 'microblizz' ? 'Sus FallenHero y Parche Día 1 llevan' : Wd.efac === 'phony' ? 'Sus Servidor Caído y Remaster 70 € llevan' : Wd.efac === 'iahorro' ? 'Sus Granja de Servidores y Clonador 3000 llevan' : `${CFG.cards[FACTIONS[Wd.efac].leader].name} lleva`;
      extra += `<div class="gear-list"><span class="gear-who">${who}:</span>${ENEMY_GEAR[cd][lvl.wi].map(id => gearRow(id, C.q)).join('')}</div>`;
      if (cdRoll(cd)) extra += modRows(weekMods(cd));
    }
    const ffi = lvl.boss && cdHard(cd) && worldFac(lvl.wi) && !(SAVE.facItem || {})[worldFac(lvl.wi)] ? ` · Y su objeto de facción: ${ITEMS[FAC_ITEM[worldFac(lvl.wi)]].name}` : '';
    const prize = (cd === 'm' && lvl.boss && !SAVE.mythPrize[lvl.wi] ? ' · Al ganar por primera vez: ¡un objeto o habilidad legendario!' : '') + ffi;
    const ubox = lvl.boss && Wd.unlock && !isUnlocked(Wd.unlock) ? unlockBox(Wd.unlock, cd) : '';   // v0.9.71
    info.innerHTML = `${cd !== 'n' ? `<span class="cd-badge ${cd} ol">${C.name.toUpperCase()}</span>` : ''}<b class="ol">${lvl.name}</b><br>Mundo ${lvl.wi + 1}: ${Wd.name}. Rival: ${enemyLabel(Wd.efac)}, nivel ${cd === 'n' ? lvl.elvl : C.lvl(lvl)}${lvl.boss ? ', con jefe y sus habilidades' : ''}.${extra}<br><span class="stars">${'★'.repeat(sv)}<span style="color:#4a3866">${'★'.repeat(3 - sv)}</span></span> Estrellas: ganar · sin perder ninguna torre · tirando su base.<br><span class="rw">${sv ? `Recompensa: ${ECON.camp.replay * pay} de oro` : `${cd === 'm' ? 'Primera vez esta semana' : 'Primera vez'}: ${fr[0] * pay} de oro y ${fr[1] * pay} gemas`}${sv < 3 ? ` · 3 estrellas: +${ECON.camp.stars3[0] * pay} de oro y ${ECON.camp.stars3[1] * pay} gemas` : ''}${prize}</span>` + ubox;
    for (const cv of info.querySelectorAll('canvas[data-kc]')) drawArt(cv, cv.dataset.kc, 46, 42);
  } else if (mode === 'sandbox') {   // v0.9.20
    $('#prep-title').textContent = 'SALA DE PRUEBAS';
    info.innerHTML = 'Aquí no se gana ni se pierde nada: <b>CAOS infinito</b>, el tiempo no corre y tú decides qué enemigos salen y en qué campo. Prueba tu mazo, tus hechizos y tu equipo.<br><span class="rw">Sin premios ni experiencia.</span>';
  } else if (mode === 'arena') {   // v0.9.20
    $('#prep-title').textContent = 'ARENA';   // v0.9.35: la pantalla la pinta buildArenaPrep desde syncMenu, ya con la clase .arena puesta
  } else if (mode === 'boss') {
    $('#prep-title').textContent = 'MODO JEFE';
    buildBossPrep();   // v0.9.15
  } else {
    $('#prep-title').textContent = 'PARTIDA RÁPIDA';
    quickInfo();   // v0.9.71: el texto cambia con la dificultad (js/10c-rapida-ceo.js)
  }
  $('#diff-label').hidden = $('#diff-row').hidden = mode !== 'quick';
  $('#boss-pick').hidden = $('#bdiff-row').hidden = $('#boss-fac').hidden = mode !== 'boss';
  if (!isUnlocked(G.faction)) setFaction(SAVE.unlocked[0]);
  $('#scr-prep').classList.toggle('arena', mode === 'arena'); $('#scr-prep').classList.toggle('jefe', mode === 'boss'); $('#scr-prep').classList.remove('fac-abierta');   // v0.9.71: el Modo Jefe también   // v0.9.35: la arena tiene su propia distribución
  if (mode !== 'boss') $('#btn-play').disabled = false;   // el Modo Jefe lo apaga mientras miras un jefe bloqueado (lo decide buildBossPrep)
  if (mode !== 'arena' && mode !== 'boss') $('#btn-play').textContent = 'JUGAR';
  syncMenu(); updateWallets(); show('scr-prep'); fitText($('#prep-title'), 52, 26);
  for (const nb of document.querySelectorAll('#fac-grid .fac-opt b')) fitText(nb, 16, 10);   // v0.9.13: «Comunidad Gamer» también cabe
}
function setupMatch(mode, lvl, cd, pvp) {
  G.mode = mode; G.level = lvl || null; G.cdiff = mode === 'camp' ? cd || 'n' : 'n'; resetMods(); G.pvp = mode === 'pvp' ? pvp : null;   // pvp: { p: equipo, e: equipo } (ver 04b-simulacion.js)
  if (mode === 'camp') {
    const Wd = WORLDS[lvl.wi]; G.efac = Wd.efac; G.elvl = lvl.elvl; G.bossOn = !!lvl.boss; G.bossName = lvl.boss || 'SurvivalBot';
    G.diffCfg = Object.assign({}, CFG.diff.normal, { aiIncome: lvl.income, think: [0.6, 1.2], bossCd: 18, stun: 2, despido: 20 + lvl.elvl * 2 });
    G.ebaseName = lvl.boss ? lvl.boss.toUpperCase() : Wd.efac === 'microblizz' ? 'SEDE DE MICROBLIZZ' : Wd.efac === 'phony' ? 'SEDE DE PHONY' : Wd.efac === 'iahorro' ? 'IAHORRO' : FACTIONS[Wd.efac].base;
  } else if (mode === 'boss') {   // v0.9.15: el jefe y la dificultad que elegiste
    const sel = SAVE.bossSel || { wi: CEO_WI, d: 'n' }, wi = bossOpen(sel.wi) ? sel.wi : CEO_WI, d = BDIFF[sel.d] ? sel.d : 'n', B = bossOf(wi), BD = BDIFF[d];
    G.bossWi = wi; G.bossDiff = d;
    G.efac = B.efac; G.elvl = Math.min(12, avgLevel(G.faction) + BD.lvl); G.bossOn = true; G.bossName = B.name; G.ebaseName = wi === CEO_WI ? 'EL CEO' : B.name.toUpperCase();
    G.diffCfg = Object.assign({}, CFG.diff.normal, { aiIncome: B.inc * BD.inc, think: BD.think.slice(), bossCd: BD.cd, stun: BD.stun, despido: 20 + G.elvl * 2 });
  } else if (mode === 'sandbox') {   // v0.9.20: sala de pruebas
    G.efac = SB.fac; G.elvl = avgLevel(G.faction); G.bossOn = false; G.bossName = ''; G.ebaseName = 'MUÑECO DE PRUEBAS'; G.diffCfg = Object.assign({}, CFG.diff.normal);
  } else if (mode === 'pvp') {   // dos jugadores: cada lado sale de su equipo (mazo, niveles, estrellas, habilidades y objetos), sin IA, sin ruleta ni ajustes de dificultad
    G.faction = pvp.p.fac; G.efac = pvp.e.fac; G.elvl = 1; G.bossOn = false; G.bossName = ''; G.ebaseName = 'RIVAL';
    G.diffCfg = Object.assign({}, CFG.diff.normal, { aiIncome: 1, think: [1, 1], bossCd: 99, stun: 0, despido: 0 });
  } else if (mode === 'arena') {   // v0.9.20: arena contra «jugadores» inventados
    arenaSetup();
  } else {
    G.efac = 'microblizz'; G.elvl = avgLevel(G.faction); G.bossOn = true; G.bossName = 'SurvivalBot'; G.ebaseName = 'SURVIVALBOT'; G.diffCfg = CFG.diff[G.diff];
    if (G.diff === 'ceo') setupCeoQuick();   // v0.9.71
  }
  const deck = mode === 'arena' ? G.arenaDeck : mode === 'sandbox' ? null : mode === 'boss' ? WORLDS[G.bossWi].levels[3].deck || null : G.level && G.level.deck ? G.level.deck : G.efac === 'microblizz' && mode === 'quick' ? ['becario', 'starbot', 'fallen'] : null;
  // la IA clásica (guion fijo, muy flojita) solo queda en las primeras fases de la campaña y en la partida rápida de quien no ha acabado el tutorial; v3: lo demás, la IA nueva con tácticas
  G.classicAI = G.efac === 'microblizz' && !!deck && deck.every(k => ['becario', 'starbot', 'fallen'].includes(k)) && (mode === 'camp' || !SAVE.tut.done);
  G.edeck = deck;
  G.eextra = mode === 'arena' ? (G.arenaSpells || []) : mode === 'sandbox' || mode === 'pvp' ? [] : enemyExtras(mode, lvl);   // v0.9.15: hechizos y mata-sanadores de la CPU
  if (mode === 'boss' && BDIFF[G.bossDiff].gear) { const BD = BDIFF[G.bossDiff]; G.egear = ENEMY_GEAR[BD.gear][G.bossWi]; G.egearQ = BD.q; if (isCorp(G.efac)) G.egearOn = G.efac === 'phony' ? PH_GEAR_ON : G.efac === 'iahorro' ? IA_GEAR_ON : MB_GEAR_ON; }
  if (G.cdiff !== 'n') setupHardMode(lvl);
  G.terrain = mode === 'sandbox' ? SB.terrain : terrainFor(mode, lvl);   // v0.9.18: campo especial de algunos jefes
}
// v0.9.15: la CPU también lanza hechizos (y en Difícil y Mítica saca a su mata-sanadores)
function enemyExtras(mode, lvl) {
  const F = FACTIONS[G.efac], g = F.gacha || [], dmg = g.find(k => CFG.cards[k].spell && CFG.cards[k].spell.kind === 'dmg'), crazy = g.find(k => CFG.cards[k].rarity === 'legendary'), killer = g.find(k => CFG.units[k]);
  const own = F.spells ? F.spells.slice() : dmg ? [dmg] : [];
  if (mode === 'quick') return G.diff === 'ceo' ? own.concat([killer]).filter(Boolean) : G.diff === 'normal' ? own : [];
  if (mode === 'boss') return own.concat(G.bossDiff === 'm' ? [killer, crazy] : G.bossDiff === 'h' ? [killer] : []).filter(Boolean);
  if (!lvl || lvl.elvl < 3) return [];   // el primer mundo, sin hechizos
  const cd = G.cdiff || 'n';
  if (cd === 'f') return [];   // v0.9.55: en Fácil la CPU no lanza hechizos
  return own.concat(cd === 'm' ? [killer, crazy] : cd === 'h' || cd === 'x' ? [killer] : []).filter(Boolean);
}
function startGame() {
  const P = G.prep || { mode: 'quick' };
  if (!isUnlocked(G.faction)) { toast('Esa facción todavía está bloqueada'); play('deny'); return; }
  if (P.mode === 'quick' && G.diff === 'ceo' && !ceoListo && !G.autoplay) { ceoRuleta(() => { ceoListo = true; startGame(); }); return; }   // v0.9.71: la ruleta gira antes de cada partida
  ceoListo = false;
  setupMatch(P.mode, P.lvl, P.cd); startMatch();
}

;
// Fans of Rumble · Menús (2/3): las recompensas al terminar, el marcador y la ficha de cada carta
'use strict';

/* ---------- recompensas al terminar ---------- */
function grantRewards() {
  if (G.mode === 'sandbox' || G.mode === 'pvp') return { gold: 0, gems: 0, xp: [], stars: 0, unlock: null, record: false, ready: [], passXp: 0 };   // v0.9.20: la sala de pruebas no da nada
  const R = { gold: 0, gems: 0, xp: [], stars: 0, unlock: null, record: false, ready: [] }, win = G.winner === 'p', w = G.winner;
  for (const [k, n] of Object.entries(S.p.plays)) {
    const us = uSave(k); if (us.lvl >= ECON.maxLvl) continue;
    const x = Math.round(n * ECON.xpPerPlay * (win ? ECON.winXpMult : 1)); us.xp += x; R.xp.push([k, x]); if (canLevel(k)) R.ready.push(k);
  }
  if (G.mode === 'quick') R.gold = win ? ECON.quick[G.diff] : ECON.quick.lose;
  if (G.mode === 'quick' && G.diff === 'ceo' && win) {   // v0.9.71 · v0.9.112: y sus logros (CEO, sin perder torres, con «Torres de cartón»)
    stat('ceowin', 1);   // octubre de 2026: el premio del CEO va todo en oro (ECON.quick.ceo)
    if (S.e.crowns === 0) stat('ceoflaw', 1);
    if (G.mod && G.mod.deb && G.mod.deb.id === 'carton') stat('ceocarton', 1);
  }
  else if (G.mode === 'arena') arenaReward(R, w);   // v0.9.20
  else if (G.mode === 'camp') {
    const L = G.level, cd = G.cdiff || 'n', pay = CDIFF[cd].pay || 1, prev = starsD(L.id, cd), prevW = cd === 'm' ? mitStars(L.id) : prev;   // Mítica: el premio de primera vez y el de 3 estrellas vuelven cada semana (prevW)
    if (win) {
      R.stars = 1 + (S.e.crowns === 0 ? 1 : 0) + (G.endReason === 'base' ? 1 : 0);
      if (!prevW) { const fr = L.boss ? ECON.camp.boss : ECON.camp.first; R.gold += fr[0] * pay; R.gems += fr[1] * pay; } else R.gold += ECON.camp.replay * pay;
      if (R.stars === 3 && prevW < 3) { R.gold += ECON.camp.stars3[0] * pay; R.gems += ECON.camp.stars3[1] * pay; }
      campOf(cd)[L.id] = Math.max(prev, R.stars);
      if (cd === 'm') mitGana(L.id, R.stars);   // la Mítica semanal (10d-mitica-semanal.js)
      const Wd = WORLDS[L.wi];
      if (L.boss && cd !== 'f' && Wd.unlock && !isUnlocked(Wd.unlock)) {   // la facción liberada se une a ti (v0.9.55: en Fácil no se libera). v0.9.71: sus cartas empiezan a nivel 1, para subirlas tú
        SAVE.unlocked.push(Wd.unlock); R.unlock = Wd.unlock; stat('unlock', 1);
      }
      missionEvent('star', R.stars);
      if (L.boss && L.wi === CEO_WI && cd !== 'f') stat('ceo', 1);
      if (L.boss && WORLDS[L.wi].unlock === 'olvidados' && cd !== 'f') stat('olvido', 1);
      if (L.boss && L.wi === 11 && cd !== 'f') stat('phonyboss', 1);
      if (L.boss && L.wi === IA_FINAL && cd !== 'f') stat('iaboss', 1);   // v0.9.23
      if (L.boss && cdHard(cd)) stat(cd === 'h' ? 'hardboss' : cd === 'x' ? 'heroboss' : 'mythboss', 1);
      if (L.boss && cd === 'm' && !SAVE.mythPrize[L.wi]) { SAVE.mythPrize[L.wi] = 1; R.prize = legendaryPrize(); const clv = ECO.ganar('objeto', {}, { tipo: 'objeto', regalo: 'mito', mundo: L.wi + 1, id: R.prize.id, q: R.prize.q }); if (clv) R.prize.pend = clv; }
      const ff = worldFac(L.wi); if (L.boss && cdHard(cd) && ff && !(SAVE.facItem || {})[ff]) { SAVE.facItem = SAVE.facItem || {}; SAVE.facItem[ff] = 1; R.facItem = newCopy('eq', FAC_ITEM[ff], 2); const clv = ECO.ganar('objeto', {}, { tipo: 'objeto', regalo: 'facitem', fac: ff, id: R.facItem.id, q: R.facItem.q }); if (clv) R.facItem.pend = clv; }
    } else R.gold += ECON.camp.lose * pay;
  } else if (G.mode === 'boss') {   // v0.9.15: premios por jefe y dificultad, y un extra si lo derrotas
    const wi = G.bossWi == null ? CEO_WI : G.bossWi, d = G.bossDiff || 'n', BD = BDIFF[d], key = wi + d, hp = bases.e.maxHp, sc = Math.round(S.p.bossDmg), kill = !bases.e.alive && w !== 'e';
    R.score = sc; R.pct = Math.min(100, Math.floor(sc / hp * 100)); R.gold = Math.floor(sc / 40 * BD.pay); R.boss = { wi, d, key, tiers: [], kill, first: false };
    let bits = SAVE.bossPay[key] || 0;
    BOSS_TIERS.forEach((f, i) => { if (sc >= hp * f && !(bits & (1 << i))) { bits |= 1 << i; R.gems += BOSS_TGEMS[i] * BD.pay; R.boss.tiers.push(i); } });
    if (kill) { R.boss.bonus = BOSS_KGOLD * BD.pay + Math.round(Math.max(0, G.time)) * 2; R.gold += R.boss.bonus; if (!(bits & 8)) { bits |= 8; R.gems += BOSS_KGEMS * BD.pay; R.boss.first = true; } stat('bosskill', 1); if (d === 'm') stat('bosskillm', 1); }
    SAVE.bossPay[key] = bits;
    if (sc > (SAVE.bossRec[key] || 0)) { SAVE.bossRec[key] = sc; R.record = true; }
    if (sc > (SAVE.bestBoss || 0)) SAVE.bestBoss = sc;
    missionEvent('boss', 1);
  }
  if (win) missionEvent('win', 1);
  missionEvent('play', 1); if (G.mode === 'camp' || G.mode === 'quick') missionEvent(G.mode, 1);
  missionEvent('caos', Math.round(S.p.spent)); missionEvent('leader', S.p.plays[FACTIONS[G.faction].leader] || 0);
  if (win && S.e.crowns === 0) missionEvent('flawless', 1);
  if (win && G.endReason === 'base') missionEvent('base', 1);
  if (win) missionEvent('facwin', 1, G.faction);
  R.passXp = win ? PASS.xpWin : PASS.xpLose; R.passUp = addPassXp(R.passXp);
  missionEvent('card', S.p.deployed); missionEvent('kill', S.p.kills); missionEvent('tower', Math.min(S.p.crowns, 2 + (G.endReason === 'base' ? 1 : 0)));
  if (win && !SAVE.tut.done && SAVE.tut.step === 0) tutStep(1);   // partida guiada: primera victoria
  // v0.9.14: estadísticas de los logros (cartas jugadas, enemigos por tipo, rachas y secretos)
  for (const [k, n] of Object.entries(S.p.plays)) stat('play_' + k, n);
  for (const [k, n] of Object.entries(S.p.kb || {})) stat('ek_' + k, n);
  stat('ekf_' + G.efac, S.p.kills); stat('eleader', S.p.kl || 0);
  const ST = SAVE.stats, real = G.mode !== 'boss', rwin = win && real;
  if (rwin) { stat('fwin_' + G.faction, 1); ST.curStreak = (ST.curStreak || 0) + 1; ST.bestStreak = Math.max(ST.bestStreak || 0, ST.curStreak); }
  else if (G.winner === 'e') { ST.curStreak = 0; stat('lose', 1); }
  if (new Date().getHours() < 5) stat('night', 1);
  if (rwin && S.e.crowns >= 2) stat('comeback', 1);
  if (rwin && S.p.deployed > 0 && Object.keys(S.p.plays).every(isLeader)) stat('onlylead', 1);
  if (real && !S.p.deployed) stat('strike', 1);
  if (rwin && S.p.spent <= 30) stat('cheapwin', 1);
  if (S.p.spent >= 100) stat('bigspend', 1);
  if (S.p.kills >= 60) stat('massacre', 1);
  const myBase = structs.find(x => x.team === 'p' && x.role === 'base'); if (rwin && myBase && myBase.hp / myBase.maxHp < 0.15) stat('closecall', 1);
  if (rwin && G.endReason === 'base' && CFG.matchTime - G.time < 100) stat('fastwin', 1);
  if (rwin && G.endReason === 'hp') stat('hpwin', 1);
  if (rwin && G.mode === 'quick' && G.diff === 'easy') stat('easywin', 1);
  ECO.ganar('partida', R, G.mode === 'camp' ? { tipo: 'camp', nivel: G.level.id, dif: G.cdiff || 'n', estrellas: R.stars, victoria: win, jefe: !!G.level.boss } : { tipo: 'otro', victoria: win }); saveGame(); return R;
}

function fit() {
  const bw = document.body.clientWidth, bh = document.body.clientHeight;
  const narrow = bw < 600, pad = narrow ? 0 : 24;
  // tall phones get extra room: HUD moves above the arena, cards get more thumb space
  const LH = narrow ? clamp(Math.round((W * bh) / Math.max(1, bw)), H, 1170) : H;
  let w = bw - pad * 2, h = (w * LH) / W;
  if (h > bh - pad * 2) { h = bh - pad * 2; w = (h * W) / LH; }
  w = Math.max(200, Math.floor(w)); h = Math.floor((w * LH) / W);
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  const extra = LH - H; VIEW.LH = LH; VIEW.top = Math.round(extra * 0.45); VIEW.bot = extra - VIEW.top;
  ui.style.height = LH + 'px'; ui.style.setProperty('--top', VIEW.top + 'px'); ui.style.setProperty('--bot', VIEW.bot + 'px');
  ui.style.transform = `scale(${w / W})`; VIEW.sc = w / W;
  document.documentElement.classList.toggle('ahorro', !!SAVE.ahorro);   // v0.9.63: el modo ahorro también apaga los brillos de las cartas
  const dpr = Math.min(window.devicePixelRatio || 1, SAVE.ahorro ? 1.25 : 3);   // v0.9.39: en modo ahorro se dibuja con menos píxeles (lo que más pesa en un móvil sencillo)
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  VIEW.k = cv.width / W;
}
function toLogical(e) {   // v0.9.18: x, y = punto del campo (con el zoom); sy = altura en la pantalla (para saber si el dedo está sobre las cartas)
  const r = stage.getBoundingClientRect(), sx = ((e.clientX - r.left) / r.width) * W, sy = ((e.clientY - r.top) / r.height) * VIEW.LH;
  return { x: (sx - CAM.ox) / CAM.z, y: (sy - CAM.oy) / CAM.z - VIEW.top, sy: sy - VIEW.top };
}

let bannerTimer = null;
// v0.9.9: cada cartel se queda el tiempo justo para leerlo (más si es largo) y los siguientes esperan su turno
const bannerQ = []; let bannerOn = false;
function banner(title, sub, kind, now) {
  if (now) bannerClear();
  if (bannerQ.some(q => q.title === title && q.sub === sub)) return;
  bannerQ.push({ title, sub, kind }); if (bannerQ.length > 3) bannerQ.splice(0, bannerQ.length - 3);
  if (!bannerOn) nextBanner();
}
function nextBanner() {
  const B = bannerQ.shift(), b = $('#banner'); if (!B) { bannerOn = false; return; }
  bannerOn = true;
  b.querySelector('.b-title').textContent = B.title; const bs = b.querySelector('.b-sub'); bs.textContent = B.sub || ''; bs.hidden = !B.sub;
  b.className = B.kind || ''; void b.offsetWidth; b.className = 'show ' + (B.kind || '');
  const dur = clamp(1500 + (B.title.length + (B.sub || '').length) * 45, 2600, 4800);
  clearTimeout(bannerTimer); bannerTimer = setTimeout(() => { b.className = B.kind || ''; bannerTimer = setTimeout(nextBanner, 300); }, dur);
}
function bannerClear() { bannerQ.length = 0; clearTimeout(bannerTimer); bannerOn = false; const b = $('#banner'); if (b) b.className = ''; }
function showTut(force) { if ((G.tutSeen && !force) || G.autoplay) return; $('#tut').hidden = false; if (!G.tutMatch) setTimeout(hideTut, 14000); }
function hideTut() { $('#tut').hidden = true; G.tutSeen = true; }

const hud = {
  cache: {},
  reset() { this.cache = {}; $('#x2').hidden = true; $('#score').hidden = G.mode !== 'boss'; },
  update() { vistaOn(() => this.dibuja()); },   // el asiento de arriba ve su lado como si fuera el de abajo (19c-vista.js)
  dibuja() {
    if (!S) return; const c = this.cache; const ch = S.p.chaos;
    const fw = ((ch / CFG.chaosMax) * 100).toFixed(1) + '%'; if (c.fw !== fw) { $('#chaos-fill').style.width = fw; c.fw = fw; }
    const cn = Math.floor(ch); if (c.cn !== cn) { $('#chaos-num').textContent = cn; c.cn = cn; }
    const ts = Math.ceil(G.time); if (c.ts !== ts) { $('#timer').textContent = Math.floor(ts / 60) + ':' + String(ts % 60).padStart(2, '0'); $('#timer').classList.toggle('low', ts <= 30); c.ts = ts; }
    if (c.cp !== S.p.crowns) { $('#crown-p').textContent = S.p.crowns; c.cp = S.p.crowns; }
    if (c.ce !== S.e.crowns) { $('#crown-e').textContent = S.e.crowns; c.ce = S.e.crowns; }
    if (G.mode === 'boss') { const sc = `DAÑO ${fmt(S.p.bossDmg)} · ${Math.floor(S.p.bossDmg / bases.e.maxHp * 100)} %`; if (c.sc !== sc) { $('#score').textContent = sc; c.sc = sc; } }
    let pn = '';
    if (G.faction === 'streamers') pn = S.p.hypeLvl ? '+' + S.p.hypeLvl * 5 + '%' : S.p.hype + '/' + CFG.passives.streamers.per;
    else if (G.faction === 'heroes') pn = String(S.p.xpLvl);
    else if (G.faction === 'gamer') pn = S.p.comm ? '+' + S.p.comm * 5 + '%' : '';
    if (c.pn !== pn) { const em = $('#pass-n'); if (em) { em.textContent = pn; em.hidden = !pn; } c.pn = pn; }
    const lk = FACTIONS[G.faction].leader;
    const mio = PVP.on ? PVP.seat : 'p';   // en PvP, `units` y `revives` no se intercambian en la vista: mi equipo es el de mi asiento (si no, el héroe del rival de tu misma facción salía como «en el campo»)
    const leaderOut = units.some(u => u.alive && u.team === mio && u.type === lk), leaderRising = revives.some(r => r.team === mio && r.type === lk);
    const nk = S.p.queue[0];
    if (c.next !== nk) { drawArt($('#next-art canvas'), nk, 34, 34); $('#next-art').dataset.rarity = CFG.cards[nk].rarity; $('#next-art').title = 'Siguiente: ' + CFG.cards[nk].name; c.next = nk; }
    for (const el of elCards) {
      const k = slotKey(el._slot), kk = k + '|' + uSave(k).lvl;   // el nivel va en la clave: si subes la carta en la colección, se repinta
      if (el._key !== kk) { renderCard(el, k); if (el._key && G.state === 'play') { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); } el._key = kk; el._poor = undefined; el._h = undefined; }
      const cost = CFG.cards[k].cost, poor = ch < cost;
      const hgt = poor ? ((1 - ch / cost) * 100).toFixed(1) + '%' : '0%'; if (el._h !== hgt) { el._charge.style.height = hgt; el._h = hgt; }
      if (el._poor !== poor) { el.classList.toggle('poor', poor); el._poor = poor; }
      if (el._wasPoor && !poor && G.state === 'play') { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
      el._wasPoor = poor;
      const sel = (input.selected !== null && input.selSlot === el._slot) || (input.dragging && input.slot === el._slot); if (el._sel !== sel) { el.classList.toggle('selected', sel); el._sel = sel; }
      if (k === lk) { const txt = leaderOut ? 'EN EL CAMPO' : leaderRising ? (G.faction === 'pop' ? 'SECUELA' : 'RENACIENDO') : S.p.leaderCd > 0 ? 'VUELVE EN ' + Math.ceil(S.p.leaderCd) : ''; if (el._lockTxt !== txt) { el._lock.textContent = txt; el._lock.hidden = !txt; el._lockTxt = txt; } }
    }
  },
};

// v0.9.10: ficha de la carta al mantenerla pulsada (dedo o ratón) sin arrastrarla
function roleOf(k) {
  const u = CFG.units[k], c = CFG.cards[k], r = [];
  if (c.spell) return ['Hechizo', { dmg: 'Daño', heal: 'Cura' }[c.spell.kind] || 'Efecto loco', c.spell.side === 'ally' ? 'Sobre los tuyos' : 'Sobre el rival'];   // v0.9.15
  if (u.leap) r.push('Mata-sanadores');
  if (isLeader(k)) r.push('Líder');
  if (u.healer) r.push('Curandera');
  else if (u.kamikaze) r.push('Kamikaze: va a por las torres');
  else if (u.buildings) r.push('Asedio: solo ataca edificios');
  else if (!isLeader(k) && u.hp * (c.count || 1) >= 700) r.push('Tanque');
  if (!u.healer && !u.kamikaze) r.push(u.ranged ? 'A distancia' : 'Cuerpo a cuerpo');
  if ((c.count || 1) > 1) r.push(`Salen ${c.count}`);
  return r;
}
function showCardTip(k) {
  G.tutTipSeen = true;
  if (isSpell(k)) { showSpellTip(k); return; }   // v0.9.15
  const c = CFG.cards[k], u = CFG.units[k], lv = uSave(k).lvl, m = 1 + (lv - 1) * ECON.lvlStep, tip = $('#card-tip');
  const es = effStats(k, G.faction), bst = es.boosts.length ? `<span class="boost">Con todo puesto: ${es.boosts.join(', ')}</span>` : '';
  const stats = (u.healer ? `Vida ${fmt(es.hp)} · Cura ${u.heal} cada ${fmtV(u.healCd)} s a los que tiene delante (en un cono)` : `Vida ${fmt(es.hp)}${c.count > 1 ? ' cada una' : ''} · Daño ${fmt(es.dmg)}${u.buildings ? ' a edificios' : ''}`) + bst;
  const ab = invGet(SAVE.abEquip[k]);
  let extra = ab ? `<div class="tip-ab">Habilidad del gashapón: <b>${ABILITIES[ab.id].name}</b> (${QTIERS[tierOf(avgQ(ab))].name}): ${descOf(ab)}</div>` : '';
  if (isLeader(k)) { const E = SAVE.equip[G.faction] || {}, its = Object.keys(SLOTS).map(sl => invGet(E[sl])).filter(Boolean); if (its.length) extra += `<div class="tip-ab">Equipo: ${its.map(it => `<b>${ITEMS[it.id].name}</b> (${QTIERS[tierOf(avgQ(it))].name})`).join(', ')}.</div>`; }
  tip.innerHTML = `<div class="tip-head"><canvas></canvas><div><b class="ol">${c.name} <small>Nv ${lv}</small></b><span class="tip-tags"><i class="tcost">${c.cost} de CAOS</i>${roleOf(k).map(t => `<i>${t}</i>`).join('')}${c.rarity === 'leader' ? '' : `<i>${c.rar}</i>`}</span></div></div><p>${c.desc}</p><div class="tip-stats">${stats}</div>${extra}`;
  drawArt(tip.querySelector('canvas'), k, 64, 52); tip.hidden = false;
}
function hideCardTip() { const t = document.getElementById('card-tip'); if (t) t.hidden = true; }
function selectCard(slot) {
  if (G.state !== 'play') return;
  if (input.selected !== null && input.selSlot === slot) { input.selected = null; input.selSlot = null; return; }
  input.selected = slotKey(slot); input.selSlot = slot; play('select');
  if (input.touch) toast('Ahora toca tu lado del campo');
}
for (const el of elCards) {
  el.addEventListener('pointerdown', e => {
    if (G.state !== 'play') return;
    e.preventDefault(); audioInit();
    input.card = slotKey(el._slot); input.slot = el._slot; input.pointerId = e.pointerId; input.dragging = false; input.startX = e.clientX; input.startY = e.clientY; input.touch = e.pointerType !== 'mouse';
    clearTimeout(input.tipT); input.tipShown = false; const pid = e.pointerId;
    input.tipT = setTimeout(() => { if (input.card && !input.dragging && input.pointerId === pid && G.state === 'play') { showCardTip(input.card); input.tipShown = true; } }, 420);
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  el.addEventListener('click', e => { if (e.detail === 0) selectCard(el._slot); });
  el.addEventListener('contextmenu', e => e.preventDefault());   // sin menú del sistema al mantener pulsado
}
window.addEventListener('pointermove', e => {
  if (input.card && e.pointerId === input.pointerId) {
    if (!input.dragging && Math.hypot(e.clientX - input.startX, e.clientY - input.startY) > 10) { input.dragging = true; input.selected = null; input.selSlot = null; clearTimeout(input.tipT); if (input.tipShown) { input.tipShown = false; hideCardTip(); } }
    if (input.dragging) { const p = toLogical(e); input.ghost = { x: p.x, y: p.y - (input.touch ? 40 / CAM.z : 0) - FIELD_DY, fy: p.sy }; }
  }
});
function endPointer(e, cancelled) {
  if (!input.card || e.pointerId !== input.pointerId) return;
  clearTimeout(input.tipT);
  if (input.tipShown) { input.tipShown = false; hideCardTip(); input.card = null; input.slot = null; input.dragging = false; input.pointerId = null; return; }   // solo quería leer la ficha
  const k = input.card;
  if (!cancelled) {
    if (!input.dragging && Math.hypot(e.clientX - input.startX, e.clientY - input.startY) > 10) input.dragging = true;
    if (input.dragging) { const p = toLogical(e); const y = p.y - (input.touch ? 40 / CAM.z : 0) - FIELD_DY; if (p.sy < TRAY_Y - 4) tryPlayerDeploy(input.slot, k, p.x, y); }
    else selectCard(input.slot);
  }
  input.card = null; input.slot = null; input.dragging = false; input.pointerId = null; if (input.selected === null) input.ghost = null;
}
window.addEventListener('pointerup', e => endPointer(e, false));
window.addEventListener('pointercancel', e => endPointer(e, true));
function fieldTap(e) {
  if (G.state === 'play' && S.p.pend && !PVP.on) {   // tocar la carta que espera la cancela (en PvP no: la espera es corta y no hay jugada para anularla)
    const p = toLogical(e); if (p.sy < TRAY_Y && Math.hypot(p.x - S.p.pend.x, p.y - FIELD_DY - S.p.pend.y) < 40) { simCmd({ team: 'p', cancel: true, key: '', x: 0, y: 0 }); toast('Carta cancelada'); return; }
  }
  if (G.state !== 'play' || input.selected === null) return;
  audioInit(); const p = toLogical(e); if (p.sy >= TRAY_Y) return;
  if (tryPlayerDeploy(input.selSlot, slotKey(input.selSlot), p.x, p.y - FIELD_DY)) { input.selected = null; input.selSlot = null; input.ghost = null; }
}
cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') fieldTap(e); });   // con el dedo va en camTouchEnd (v0.9.18: por si es un pellizco)
cv.addEventListener('pointermove', e => { if (input.selected && !input.card && e.pointerType === 'mouse') { const p = toLogical(e); input.ghost = { x: p.x, y: p.y - FIELD_DY, fy: p.sy }; } });
cv.addEventListener('pointerleave', () => { if (!input.card) input.ghost = null; });
window.addEventListener('keydown', e => {
  if (G.state === 'play' && ['1', '2', '3', '4', '5'].includes(e.key)) { input.touch = false; selectCard(+e.key - 2); }
  if (e.key === 'Escape') { if (G.state === 'play') { if (input.selected !== null) { input.selected = null; input.selSlot = null; } else pauseGame(); } else if (G.state === 'paused') resumeGame(); }
});


;
// Fans of Rumble · Menús (3/3): empezar la partida y la pantalla final
'use strict';

/* ---------- screens ---------- */
// v0.9.13: el campo cambia según tu facción y la empresa rival (se pinta de nuevo solo si hace falta)
let BG_KEY = '';
function ensureBG(plaza) { const key = verFac() + '|' + plaza; if (BG_KEY !== key) { BG = buildBG(verFac(), plaza); BG_KEY = key; } }
function startMatch() {
  ensureBG({ phony: 'ph', iahorro: 'ia' }[ownerOf()] || 'mb');
  audioInit(); hideScreens(); simSeed(G.seedNext); G.seedNext = null; resetMatch(); chatClear(); G.state = 'countdown'; camReset(); terrainStart();
  G.tutMatch = !G.autoplay && G.mode !== 'pvp' && !SAVE.tut.done && SAVE.tut.step === 0; tutBattleStart(); applySpeed(); applyMatchMods(); hudMods();
  const F = FACTIONS[verFac()];
  banner('PASIVA: ' + F.passive, F.banner, F.kind);
  const L = G.level;
  const intro = G.mode === 'pvp' ? [PVP.rival || 'RIVAL', PVP_MODOS[PVP.modo || 'estandar'][0] + ' · ' + (G.terrain && TERRAINS[G.terrain] ? TERRAINS[G.terrain].name : 'Campo normal')]
    : G.mode === 'boss' ? [G.bossName, BOSS_QUOTE[G.bossWi] || (G.bossWi === CEO_WI ? '«Os he comprado. Ahora os cierro.»' : isCorp(G.efac) ? '«Hemos comprado vuestro juego… y lo vamos a cerrar.»' : '«Microblizz me ha ascendido. Ahora despido yo.»')]
    : L && L.boss ? [L.boss, BOSS_QUOTE[L.wi] || (G.efac === 'microblizz' ? (L.wi ? '«Os he comprado. Ahora os cierro.»' : '«Hemos comprado vuestro juego… y lo vamos a cerrar.»') : '«Microblizz me ha ascendido. Ahora despido yo.»')]
    : L ? [L.name, isCorp(G.efac) ? `Mundo ${L.wi + 1}: ${WORLDS[L.wi].name}` : `${enemyLabel(G.efac)} por ${ownerName()}`]
    : ['SurvivalBot', '«Hemos comprado vuestro juego… y lo vamos a cerrar.»'];
  setTimeout(() => { if (G.state === 'countdown' || G.state === 'play') { banner(intro[0], intro[1], 'enemy'); if (G.cdiff !== 'n') hardBanner(); else if (G.mode === 'boss' && G.bossDiff !== 'n') banner(BDIFF[G.bossDiff].name.toUpperCase(), `Rival de nivel ${G.elvl}, tropas de élite${G.egear ? ' y equipo' : ''}. Su sede: ${fmt(bases.e.maxHp)} de vida`, 'enemy'); } }, 2400);
  const seq = ['3', '2', '1', '¡CAOS!']; let i = 0; const el = $('#count');
  const tick = () => {
    if (G.state !== 'countdown') return;
    el.textContent = seq[i]; el.className = 'ol-big' + (i === 3 ? ' go' : ''); void el.offsetWidth; el.classList.add('pop');
    play(i < 3 ? 'tick' : 'go'); i++;
    if (i < seq.length) setTimeout(tick, 800); else setTimeout(() => { if (G.state === 'countdown') { G.state = 'play'; if (G.tutMatch) showTut(true); else if (!(SAVE.stats.card > 0)) showTut(); chatBurst('start', 2); if (G.cdiff !== 'n') setTimeout(() => { if (G.state === 'play') chatSay(G.cdiff === 'h' ? 'hard' : 'mythic'); }, 2600); } }, 500);
  };
  setTimeout(tick, 900);
}
function pauseGame() { if (G.state !== 'play') return; if (PVP.on) { pvpRendirse(); return; } /* en PvP no hay pausa */ G.state = 'paused'; input.card = null; input.dragging = false; show('scr-pause'); }
function resumeGame() { if (G.state !== 'paused') return; hideScreens(); G.state = 'play'; }
function goHome() { if (PVP.on) pvpFin(); if (G.terrain) { G.terrain = null; terrainStart(); }   // v0.9.19: el menú vuelve al campo de siempre
  ensureBG('mb'); setTagline(); $('#hud-mods').hidden = true; G.state = 'title'; chatClear(); resetMatch(); hud.update(); drawTitleArt(); updateWallets(); show('scr-title'); profileChip(); idleSc.tick = 0; achDay(); titlePopups(); }
function toMenu() { chatClear(); if (G.mode === 'camp') { G.state = 'title'; resetMatch(); hud.update(); openCamp(); } else goHome(); }
// v0.9.13: lo que dice cada jefe nuevo al empezar
const BOSS_QUOTE = { 7: '«Microblizz me encerró aquí abajo. Ahora no sale nadie.»', 8: '«¿Discos? Eso es del siglo pasado. Ahora pagas cada mes.»', 9: '«Phony me paga por ganar. Tú pagas por jugar.»', 10: '«Phony quiere otra secuela. Y la vas a protagonizar tú.»', 11: '«Todo lo que compraste es mío. Lo borro cuando quiera.»' };
function showEnd() {
  chatClear(); bannerClear();   // v0.9.11: sin carteles de la partida encima de la pantalla final
  if (G.mode === 'pvp') { G.rewards = grantRewards(); pvpShowEnd(); return; }
  $('#btn-share').hidden = false;
  const w = G.winner, R = G.rewards = grantRewards(), t = $('#end-title');
  if (G.mode === 'boss') { t.textContent = w === 'e' ? 'DERROTA' : bases.e.alive ? '¡FIN DEL TURNO!' : G.bossWi === CEO_WI ? '¡CEO DESPEDIDO!' : '¡JEFE DERROTADO!'; t.className = 'end-title ol-big ' + (w === 'e' ? 'lose' : 'win'); }
  else { t.textContent = w === 'p' ? '¡VICTORIA!' : w === 'e' ? 'DERROTA' : 'EMPATE'; t.className = 'end-title ol-big ' + (w === 'p' ? 'win' : w === 'e' ? 'lose' : ''); }
  $('#end-crowns').innerHTML = G.mode === 'camp' && w === 'p' ? [0, 1, 2].map(i => `<span class="${i < R.stars ? 'on' : 'off'}">${STAR_SVG}</span>`).join('') : G.mode === 'boss' ? '' : [0, 1, 2].map(i => `<span class="${i < S.p.crowns ? 'on' : 'off'}">${CROWN_SVG}</span>`).join('');
  let sub;
  if (G.mode === 'boss') sub = `${G.bossName}${G.bossDiff !== 'n' ? ' (' + BDIFF[G.bossDiff].name + ')' : ''}: ${fmt(R.score)} de daño, el ${R.pct} % de su vida${R.record ? ' · ¡NUEVO RÉCORD!' : ' · Récord: ' + fmt(SAVE.bossRec[R.boss.key] || 0)}`;
  else if (G.mode === 'camp' && w === 'p') sub = `${tr(G.level.name)}${G.cdiff && G.cdiff !== 'n' ? ' (' + tr(CDIFF[G.cdiff].name) + ')' : ''}: ${R.stars === 3 ? tr('¡3 estrellas!') : R.stars + ' ' + tr(R.stars === 1 ? 'estrella' : 'estrellas') + ' ' + tr(S.e.crowns ? '(perdiste una torre)' : '(te faltó tirar su base)')}`;
  else sub = { base: w === 'p' ? `Has tirado ${isCorp(G.efac) ? FACTIONS[G.efac].end : 'su base'}.` : `Han tirado ${FACTIONS[G.faction].end}.`, crowns: `Tiempo: ${S.p.crowns} coronas contra ${S.e.crowns}.`, hp: 'Empate a coronas: gana quien conserva más vida en sus torres.', draw: 'Mismas coronas y misma vida.' }[G.endReason] || '';
  $('#end-sub').textContent = sub;
  let rw = '';
  if (R.unlock) rw += `<span class="rw-chip big ol">¡NUEVA FACCIÓN: ${FACTIONS[R.unlock].name.toUpperCase()}!</span>`;
  if (R.prize) rw += `<span class="rw-chip big ol">¡LEGENDARIO: ${defOf(R.prize).name.toUpperCase()}!</span>`;
  if (R.facItem) rw += `<span class="rw-chip big ol">¡OBJETO DE FACCIÓN: ${defOf(R.facItem).name.toUpperCase()}!</span>`;
  if (R.boss && R.boss.kill) rw += `<span class="rw-chip big ol">¡DERROTADO CON ${Math.round(Math.max(0, G.time))} S DE SOBRA! +${fmt(R.boss.bonus)} DE ORO${R.boss.first ? ' Y GEMAS' : ''}</span>`;
  if (R.boss && R.boss.tiers.length) rw += `<div class="rw-xp" style="color:#ffe06a">Premio por llegar al ${R.boss.tiers.map(i => Math.round(BOSS_TIERS[i] * 100) + ' %').join(', ')} de su vida.</div>`;
  if (R.gold) rw += `<span class="rw-chip ol">${COIN_SVG}+${fmt(R.gold)}</span>`;
  if (R.gems) rw += `<span class="rw-chip ol">${GEM_SVG}+${fmt(R.gems)}</span>`;
  if (R.xp.length) rw += `<div class="rw-xp">Experiencia: ${R.xp.map(([k, x]) => `${tr(CFG.cards[k].name)} +${x}`).join(' · ')}</div>`;
  if (R.ready.length) rw += `<div class="rw-xp" style="color:#9ef07a">¡Listas para subir de nivel en la Colección: ${R.ready.map(k => tr(CFG.cards[k].name)).join(', ')}!</div>`;
  if (R.arena) rw += `<span class="rw-chip big ol">${R.arena.d >= 0 ? '+' : ''}${R.arena.d} COPAS · ${fmt(R.arena.cups)} · LIGA ${R.arena.league.toUpperCase()}</span>`;   // v0.9.20
  if (R.arena && R.arena.regalo) rw += `<span class="rw-chip ol">${TICKET_SVG}+${R.arena.regalo} ${R.arena.regalo > 1 ? 'TIRADAS GRATIS' : 'TIRADA GRATIS'}</span>`;   // v0.9.35: regalo del camino de la arena
  $('#end-rewards').innerHTML = rw; adEndOffer(R);   // v0.9.16: premio x2 con anuncio
  $('#end-pass').innerHTML = passLevel() >= PASS.levels && !R.passUp ? 'Pase de batalla completado' : `Pase de batalla: +${R.passXp} puntos${R.passUp ? ` · <b style="color:#ffe14d">¡NIVEL ${passLevel()}!</b>` : ` · ${SAVE.pass.xp - passLevel() * PASS.xpPer}/${PASS.xpPer} para el nivel ${passLevel() + 1}`}`;
  $('#end-quote').textContent = R.unlock ? `${capFirst(losOf(R.unlock))} se libran de ${ownerName()} y se unen a la rebelión.` : pick((ownerOf() === 'phony' ? QUOTES_PH : ownerOf() === 'iahorro' ? QUOTES_IA : QUOTES)[w || 'd']);
  $('#st-cards').textContent = S.p.deployed; $('#st-kills').textContent = S.p.kills; $('#st-chaos').textContent = Math.round(S.p.spent);
  let nx = G.mode === 'camp' && w === 'p' ? nextLevel(G.level) : null; if (nx && !levelOpenD(nx, G.cdiff || 'n')) nx = null;
  $('#btn-next').hidden = !nx; $('#btn-next').textContent = nx && nx.wi !== G.level.wi ? 'MUNDO ' + (nx.wi + 1) : 'SIGUIENTE';
  $('#btn-again').textContent = G.mode === 'quick' ? 'REVANCHA' : 'REPETIR';
  $('#btn-again').className = nx ? 'btn-ghost ol' : 'btn-big ol';
  updateWallets(); show('scr-end');
  if (R.unlock) setTimeout(() => { if (!$('#scr-end').hidden) showUnlock(R.unlock); }, 1200);   // v0.9.71: la celebración de la facción nueva (no se cierra sola)
}

;
// Fans of Rumble · Facción nueva: cómo se explica que al ganar al jefe de un mundo se libera su facción (v0.9.71)
// · En la campaña: una etiqueta dorada con el líder en cada mundo que libera una facción (unlockChip).
// · Antes de jugar contra ese jefe: un recuadro «SI GANAS…» (unlockBox).
// · Al ganar: una ventana grande «¡NUEVA FACCIÓN!» que no se cierra sola (showUnlock), con «VER EN COLECCIÓN» y «SEGUIR».
// En Fácil no se libera ninguna facción: lo dicen la etiqueta y el recuadro.
'use strict';
function unlockChip(f, d) {
  const L = FACTIONS[f].leader;
  return d === 'f'
    ? `<div class="unlock-chip off"><canvas data-kc="${L}"></canvas><span>En Fácil no se libera: gana al jefe en Normal y ${losOf(f)} se unen a ti.</span></div>`
    : `<div class="unlock-chip"><canvas data-kc="${L}"></canvas><span>¡Gana al jefe y ${losOf(f)} se unen a ti!</span></div>`;
}
function unlockBox(f, d) {
  const L = FACTIONS[f].leader;
  return d === 'f'
    ? `<div class="unlock-box off"><canvas data-kc="${L}"></canvas><div><b class="ol">EN FÁCIL NO SE LIBERA</b><span>Gana a este jefe en Normal para que ${losOf(f)} se unan a ti.</span></div></div>`
    : `<div class="unlock-box"><canvas data-kc="${L}"></canvas><div><b class="ol">SI GANAS…</b><span>${FACTIONS[f].name}: ¡se unen a la rebelión! Sus cartas empiezan a nivel 1.</span></div></div>`;
}
function showUnlock(f) {
  if (!$('#scr-unlock')) $('#ui').insertAdjacentHTML('beforeend', `<section id="scr-unlock" class="screen modal" hidden role="dialog" aria-label="Nueva facción">
    <div class="modal-card unlock-card"><div class="unlock-rays"></div><h3 class="ol-big" id="unlock-title">¡NUEVA FACCIÓN!</h3><canvas id="unlock-art"></canvas>
      <b class="ol unlock-name" id="unlock-name"></b><div class="unlock-passive" id="unlock-passive"></div>
      <p class="unlock-note">Sus cartas empiezan a nivel 1: súbelas en la Colección. Ya puedes elegirla al jugar.</p>
      <button class="btn-big ol" id="unlock-coll">VER EN COLECCIÓN</button><button class="btn-ghost ol" id="unlock-ok">SEGUIR</button></div></section>`);
  const F = FACTIONS[f];
  $('#scr-unlock').style.setProperty('--fc', FAC_COLOR[f]);
  $('#unlock-name').textContent = F.name.toUpperCase();
  $('#unlock-passive').innerHTML = `${ICONS[F.icon] || ''}<div><b>${F.passive}</b><span>${passiveText(f)}</span></div>`;
  drawArt($('#unlock-art'), F.leader, 150, 130);
  $('#unlock-ok').onclick = () => { play('select'); $('#scr-unlock').hidden = true; };
  $('#unlock-coll').onclick = () => { play('select'); $('#scr-unlock').hidden = true; goHome(); $('#btn-coll').click(); collFac = f; buildColl(); };
  $('#scr-unlock').hidden = false; play('crown');
}

;
// Fans of Rumble · Dificultades de la campaña (Fácil, Normal, Difícil, Heroica y Mítica), equipo del rival y efectos nuevos
'use strict';
/* =========================================================
   v0.9.12: Difícil y Mítica (mundo a mundo), equipo del rival y efectos nuevos.
   v0.9.55: Fácil (antes de Normal) y Heroica (entre Difícil y Mítica). La ruleta está en 10b-ruleta.js.
   Cada dificultad tiene sus propias estrellas. Cómo se abren los mundos:
     · Fácil: los mundos que tengas abiertos en Normal, y además sigue su propio camino (gana al jefe en Fácil y se abre el siguiente en Fácil).
       Ganar en Fácil NO libera facciones ni abre mundos de Normal.
     · Normal: como siempre.   · Difícil: pásate el mundo en Normal.   · Heroica: pásatelo en Difícil.
     · Mítica: pásatelo en Heroica (quien ya tenía estrellas en Mítica en ese mundo lo sigue teniendo abierto).
   Cifras de cada una (Daniel las ajusta aquí):
     lvl: nivel del rival · inc: CAOS de la CPU (x el del nivel) · incMin: mínimo de CAOS de la CPU (1 = el tuyo) · start: CAOS con que empieza la CPU (normal 5)
     elite: vida y daño de sus tropas · think: segundos que tarda en pensar (menos = más rápida; Normal 0,6-1,2) · bossCd y stun: habilidad del jefe
     hp y dmg: vida y daño de sus torres y sede · pay: multiplicador de premios · q: calidad de su equipo (0,5 = 100 %)
     hard: IA agresiva y equipo · buf: gira la ruleta de la CPU · deb: gira tu castigo
   ========================================================= */
const CDIFF = {
  f: { name: 'Fácil', easy: true, lvl: l => Math.max(1, l.elvl - 2), inc: 0.75, incMin: 0, start: 3, elite: 0.85, think: [1.0, 1.8], bossCd: 24, stun: 1.5, hp: 0.8, dmg: 0.75, pay: 0.5 },
  n: { name: 'Normal' },
  h: { name: 'Difícil', hard: true, lvl: l => Math.min(10, l.elvl + 5), inc: 1.45, incMin: 1.05, start: 7, elite: 1.1, think: [0.4, 0.85], bossCd: 14, stun: 2.5, hp: 1.3, dmg: 1.2, pay: 2, q: 0.6 },
  x: { name: 'Heroica', hard: true, buf: true, lvl: l => Math.min(11, Math.max(8, l.elvl + 6)), inc: 1.6, incMin: 1.2, start: 8, elite: 1.18, think: [0.35, 0.78], bossCd: 12, stun: 2.6, hp: 1.42, dmg: 1.28, pay: 2.5, q: 0.8 },
  m: { name: 'Mítica', hard: true, buf: true, deb: true, lvl: l => Math.min(12, Math.max(9, l.elvl + 7)), inc: 1.8, incMin: 1.35, start: 9, elite: 1.25, think: [0.3, 0.7], bossCd: 11, stun: 2.8, hp: 1.55, dmg: 1.35, pay: 3, q: 1 },
};
const CD_ORDEN = ['f', 'n', 'h', 'x', 'm'];
const cdHard = d => !!(CDIFF[d] && CDIFF[d].hard);   // Difícil, Heroica y Mítica: equipo, élite, IA agresiva y objeto de facción
const cdRoll = d => !!(CDIFF[d] && CDIFF[d].buf);    // Heroica y Mítica: ruleta de la semana
const CAMP_SUB = {
  f: 'Fácil: rivales más flojos, sin hechizos ni equipo, para practicar o subir tus cartas con calma. Premios a la mitad, y aquí no se liberan facciones.',
  n: 'Libera cada mundo corrompido y su facción se unirá a ti. Campaña 1: Microblizz. Al ganar al CEO se abren el sótano y la Campaña 2, contra Phony; y al ganar a Phony, la Campaña 3, contra IAhorro.',
  h: 'Difícil: rivales de nivel 6 a 10 y líderes equipados. Te hará falta subir tus cartas y equiparlas bien. Premios dobles.',
  x: 'Heroica: rivales de nivel 8 a 11, buen equipo y la ruleta de la semana, pero solo con la ventaja de la CPU (sin castigo para ti). Premios x2,5.',
  m: 'Mítica, el verdadero desafío: rivales de nivel 9 a 12, equipo perfecto y la ruleta de la semana. Premios triples y un legendario por cada jefe.',
};
// equipo del rival en cada mundo: lo lleva su líder (en los mundos de Microblizz, sus FallenHero y Parche Día 1)
const ENEMY_GEAR = {
  h: [['espada_carton', 'cuernos', 'taza'], ['raton_dpi', 'corona_carton', 'almohada'], ['baguette', 'gorra_reves', 'bebida_xxl'], ['mando_cable', 'casco_vr', 'disco_fisico'], ['teclado_rgb', 'gorro_aluminio', 'silla_gamer'], ['lanzaconfeti', 'orejas_gato', 'cofre'], ['banhammer_oro', 'auriculares', 'alfombrilla'],
      ['baguette', 'cuernos', 'almohada'], ['raton_dpi', 'casco_vr', 'cofre'], ['teclado_rgb', 'auriculares', 'bebida_xxl'], ['lanzaconfeti', 'corona_carton', 'alfombrilla'], ['banhammer_oro', 'gorro_aluminio', 'silla_gamer']],
  m: [['baguette', 'casco_vr', 'bebida_xxl'], ['lanzaconfeti', 'gorro_aluminio', 'almohada'], ['banhammer_oro', 'orejas_gato', 'silla_gamer'], ['teclado_rgb', 'auriculares', 'boton_pausa'], ['lanzaconfeti', 'auriculares', 'alfombrilla'], ['banhammer_oro', 'orejas_gato', 'boton_pausa'], ['banhammer_oro', 'auriculares', 'boton_pausa'],
      ['banhammer_oro', 'auriculares', 'almohada'], ['baguette', 'auriculares', 'boton_pausa'], ['teclado_rgb', 'orejas_gato', 'boton_pausa'], ['lanzaconfeti', 'auriculares', 'alfombrilla'], ['banhammer_oro', 'auriculares', 'boton_pausa']],
};
const MB_GEAR_ON = ['fallen', 'parchebot'], PH_GEAR_ON = ['servidorbot', 'remasterbot'], IA_GEAR_ON = ['granjaserv', 'clonador'];
// v0.9.23: equipo del rival en los mundos de la Campaña 3
ENEMY_GEAR.h.push(['raton_dpi', 'auriculares', 'silla_gamer'], ['teclado_rgb', 'casco_vr', 'cofre'], ['lanzaconfeti', 'orejas_gato', 'bebida_xxl'], ['banhammer_oro', 'gorro_aluminio', 'alfombrilla']);
ENEMY_GEAR.m.push(['banhammer_oro', 'auriculares', 'boton_pausa'], ['teclado_rgb', 'orejas_gato', 'boton_pausa'], ['baguette', 'auriculares', 'alfombrilla'], ['banhammer_oro', 'casco_vr', 'boton_pausa']);
ENEMY_GEAR.x = ENEMY_GEAR.m;   // v0.9.55: la Heroica lleva el equipo de la Mítica, pero de menos calidad (q)
let campDiff = 'n';
const CAMP_KEY = { f: 'campF', h: 'campH', x: 'campX', m: 'campM' };
const campOf = d => (CAMP_KEY[d] ? SAVE[CAMP_KEY[d]] || (SAVE[CAMP_KEY[d]] = {}) : SAVE.camp);
const starsD = (id, d) => campOf(d || 'n')[id] || 0;
const anyStarsD = (wi, d) => WORLDS[wi].levels.some(l => starsD(l.id, d) > 0);
function worldOpenD(wi, d) {
  if (SAVE.testAll) return true;
  if (d === 'h') return starsD(`${wi + 1}-4`, 'n') > 0;
  if (d === 'x') return starsD(`${wi + 1}-4`, 'h') > 0;
  if (d === 'm') return starsD(`${wi + 1}-4`, 'x') > 0 || anyStarsD(wi, 'm');
  const w = WORLDS[wi], prev = w.openAfter || (wi ? `${wi}-4` : null);
  if (d === 'f') return !prev || worldOpenD(wi, 'n') || starsD(prev, 'f') > 0;
  return !prev || starsD(prev, 'n') > 0;
}
const levelOpenD = (l, d) => worldOpenD(l.wi, d) && (SAVE.testAll || l.li === 0 || starsD(`${l.wi + 1}-${l.li}`, d) > 0);
for (const b of document.querySelectorAll('[data-cd]')) b.addEventListener('click', () => { campDiff = b.dataset.cd; play('select'); buildCamp(); if (rlPending(campDiff)) openRoulette(campDiff); });
function gearRow(id, q) { const D = ITEMS[id], T = QTIERS[tierOf(q)]; return `<div class="gear-row"><span class="gi"${miniFondo(D.rar)}>${miniIcono('eq', id)}</span><span><b class="ol">${D.name}</b> <i class="gq" style="color:${T.col}">${qStars(T)} ${T.name}</i><br>${descOf({ k: 'eq', id, q: D.st.map(() => q) })}</span></div>`; }
function resetMods() { G.mod = null; G.pInc = 1; G.pDeployAdd = 0; G.pRespawnM = 1; G.eKillChaos = 0; G.egear = null; G.egearQ = 0.5; G.egearOn = []; }
function setupHardMode(lvl) {
  const cd = G.cdiff, C = CDIFF[cd];
  G.elvl = C.lvl(lvl);
  if (C.easy) { G.diffCfg = Object.assign({}, G.diffCfg, { aiIncome: Math.max(C.incMin, lvl.income * C.inc), think: C.think.slice(), bossCd: C.bossCd, stun: C.stun }); return; }   // Fácil: sin equipo ni ruleta
  G.diffCfg = Object.assign({}, G.diffCfg, { aiIncome: Math.max(C.incMin, lvl.income * C.inc), think: C.think.slice(), bossCd: C.bossCd, stun: C.stun, despido: 24 + G.elvl * 3 });
  if (isCorp(G.efac)) { G.edeck = FACTIONS[G.efac].units.slice(); G.classicAI = false; G.egearOn = G.efac === 'phony' ? PH_GEAR_ON : G.efac === 'iahorro' ? IA_GEAR_ON : MB_GEAR_ON; }
  G.egear = ENEMY_GEAR[cd][lvl.wi]; G.egearQ = C.q;
  if (C.buf) {
    const M = G.mod = weekMods(cd);
    if (M.deb.id === 'recorte') G.pInc = 0.7;
    if (M.deb.id === 'carga') G.pDeployAdd = 1.5;
    if (M.deb.id === 'vacaciones') G.pRespawnM = 2;
    if (M.buf.id === 'inversion') G.diffCfg.aiIncome *= 1.3;
    if (M.buf.id === 'despidos') G.eKillChaos = 1;
  }
}
function applyMatchMods() {   // al empezar: torres, sede y CAOS inicial según la dificultad y la ruleta
  if (G.mode !== 'camp' || !G.cdiff || G.cdiff === 'n') return;
  const C = CDIFF[G.cdiff], M = G.mod;
  for (const st of structs) {
    if (st.team === 'e') { st.hp = st.maxHp = Math.round(st.maxHp * C.hp * (M && M.buf.id === 'blindaje' ? 1.4 : 1)); st.dmg = Math.round(st.dmg * C.dmg); if (M && M.buf.id === 'torretas') st.cd *= 0.6; }
    else if (M && M.deb.id === 'carton') st.hp = st.maxHp = Math.round(st.maxHp * 0.65);
  }
  S.e.chaos = C.start;
  if (M && M.deb.id === 'sincaos') S.p.chaos = 0;
}
function hardBanner() {
  const M = G.mod;
  if (G.cdiff === 'f') banner('FÁCIL', 'Rivales más flojos. ¡A practicar!', 'chaos');
  else if (G.cdiff === 'm' && M) banner('MÍTICA', `Tu castigo: ${M.deb.name} · CPU: ${M.buf.name}`, 'chaos');
  else if (G.cdiff === 'x' && M) banner('HEROICA', `Ventaja de la CPU: ${M.buf.name}`, 'enemy');
  else banner('DIFÍCIL', isCorp(G.efac) ? 'Sus robots grandes van equipados' : `${CFG.cards[FACTIONS[G.efac].leader].name} va equipado hasta los dientes`, 'enemy');
}
// v0.9.13: en Difícil, Heroica y Mítica (y en Fácil) se ve arriba a la izquierda qué está en juego (tócalo para leerlo entero)
function hudMods() {
  const box = $('#hud-mods'); if (!box) return;
  const qc = G.mode === 'quick' && G.diff === 'ceo';   // v0.9.71: la partida rápida CEO también enseña su ruleta
  const bh = G.mode === 'boss' && G.bossDiff && G.bossDiff !== 'n', on = bh || qc || (G.mode === 'camp' && G.cdiff && G.cdiff !== 'n');
  box.hidden = !on; if (!on) { box.innerHTML = ''; return; }
  const C = qc ? { name: 'CEO' } : bh ? BDIFF[G.bossDiff] : CDIFF[G.cdiff], M = bh ? null : G.mod;
  let h = `<div class="hm lvl" data-hm="lvl"><b>${C.name.toUpperCase()}</b>rival de nivel ${G.elvl}</div>`;
  if (M && M.deb.id) h += `<div class="hm bad" data-hm="deb"><b>TU CASTIGO</b>${M.deb.name}</div>`;
  if (M) h += `<div class="hm good" data-hm="buf"><b>CPU</b>${M.buf.name}</div>`;
  box.innerHTML = h;
  for (const el of box.querySelectorAll('[data-hm]')) el.onclick = () => {
    const k = el.dataset.hm, t = k === 'deb' ? `${M.deb.name}: ${M.deb.desc}` : k === 'buf' ? `Ventaja de la CPU, ${M.buf.name}: ${M.buf.desc}` : qc ? `CEO: rival de nivel ${G.elvl}, más agresivo y con mata-sanadores.` : !bh && C.easy ? `${C.name}: rival de nivel ${G.elvl}, con menos CAOS, tropas más flojas y torres más débiles.` : `${C.name}: rival de nivel ${G.elvl}, más CAOS y tropas de élite${G.egear ? '; su líder va equipado' : ''}.`;
    toast(t, true);
  };
}
// vida, daño y extras de verdad: nivel + habilidad del gashapón + equipo del líder
function effStats(k, fac) {
  const d = CFG.units[k], lv = uSave(k).lvl, m = 1 + (lv - 1) * ECON.lvlStep;
  const u = { type: k, d, team: 'p', r: d.r, mHp: 1, mDmg: 1, mSpeed: 1, mCd: 1, mScale: 1, stealthT: 0 };
  applyAbility(u);
  if (isLeader(k)) { const E = SAVE.equip[fac] || {}; for (const sl in SLOTS) { const it = invGet(E[sl]); if (it && it.k === 'eq' && ITEMS[it.id] && it.id !== 'cofre') applyItem(u, it); } }
  const pc = x => Math.round((x - 1) * 100), sg = n => (n > 0 ? '+' : '') + n + ' %', b = [];
  if (pc(u.mHp)) b.push(sg(pc(u.mHp)) + ' de vida');
  if (pc(u.mDmg)) b.push(sg(pc(u.mDmg)) + ' de daño');
  if (pc(u.mSpeed)) b.push(sg(pc(u.mSpeed)) + ' de velocidad');
  if (u.mCd !== 1) b.push('ataca un ' + Math.round((1 / u.mCd - 1) * 100) + ' % más rápido');
  if (u.mRange && pc(u.mRange)) b.push(sg(pc(u.mRange)) + ' de alcance');
  if (u.regen) b.push('se cura un ' + fmtV(rnd(u.regen * 100, 1)) + ' % por segundo');
  if (u.abArmor) b.push('recibe un ' + Math.round(u.abArmor * 100) + ' % menos de daño');
  const st = 1 + cardStars(k) * ECON.starStep;   // v0.9.15: estrellas
  return { hp: d.hp * m * u.mHp * st, dmg: d.dmg * m * u.mDmg * st, boosts: b, u };
}
// lo que la colección común enseña de cada carta de este juego
const cardStats = (k, es) => { const c = CFG.cards[k], u = CFG.units[k]; return u.healer ? `Vida ${Math.round(es.hp)} · Cura ${u.heal}` : `Vida ${Math.round(es.hp)}${c.count > 1 ? ' (x' + c.count + ')' : ''} · Daño ${Math.round(es.dmg)}`; };
const cardDesc = k => CFG.cards[k].desc;
const passiveText = fac => FACTIONS[fac].passiveText;
// al entrar en el campo, tus cartas enseñan su habilidad y su equipo (así se ve que funcionan)
const OWN_CALLOUT = ['speedrun', 'modofoto', 'microtrans', 'gigante', 'sigilo'];
function showLoadout(u) {
  if ((u.team !== 'p' && !G.pvp) || u.summon || u.isClone) return;
  if (u.ab && !OWN_CALLOUT.includes(u.ab)) addNum(u.x, u.y, topOf(u) + 26, ABILITIES[u.ab].name.toUpperCase(), '#ffe06a', 13);
  if (u.equip) addNum(u.x, u.y, topOf(u) + 40, 'EQUIPADO', '#ffcb3d', 12);
}
function legendaryPrize() {
  const k = Math.random() < 0.5 ? 'ab' : 'eq', DB = k === 'ab' ? ABILITIES : ITEMS, pool = Object.keys(DB).filter(id => DB[id].rar === 'legendary' && !DB[id].pass && (k === 'ab' || !DB[id].fac) && enCatalogo(DB, id));
  return newCopy(k, pick(pool), 3);
}
// ---- efectos nuevos (habilidades y objetos de la v0.9.12)
function onLand(u) {
  if (u.loca) LOCAS.llega(u);   // habilidades locas
  if (u.abRun) { u.runT = u.abRun; addNum(u.x, u.y, topOf(u) + 18, '¡SPEEDRUN!', '#7df3ff', 13); }
  if (u.abDrink) { u.drinkT = 10; addNum(u.x, u.y, topOf(u) + 44, '¡BEBIDA XXL!', '#9ef07a', 12); }
  if (u.abSteal && S && G.state === 'play') {
    const foe = other(u.team), n = Math.min(S[foe].chaos, u.abSteal);
    if (n > 0.05) { S[foe].chaos -= n; S[u.team].chaos = Math.min(CFG.chaosMax, S[u.team].chaos + n); addNum(u.x, u.y, topOf(u) + 22, `¡MICROPAGO! +${fmtV(rnd(n, 1))} CAOS`, '#ff9be6', 13); if (u.team === 'p') chatEv('ability', null, null, 0.4, 15); }
  }
  if (u.abPhoto) {
    let n = 0; for (const o of units) if (o.alive && o.team !== u.team && !o.immuneCC && o.deployT <= 0 && dst(o, u) <= 85) { o.stunT = Math.max(o.stunT, u.abPhoto); o.stunKind = 'daze'; n++; }
    flashAt(u.x, u.y, 18, 100, '255,255,255', 0.55); ring(u.x, u.y, 8, 85, 'rgba(255,255,255,.9)', 0.35, 4, true); addNum(u.x, u.y, topOf(u) + 22, '¡FOTO!', '#ffffff', 15); play('zap');
    if (n && u.team === 'p') chatEv('ability', null, null, 0.4, 15);
  }
  if (u.abGiant) addNum(u.x, u.y, topOf(u) + 12, '¡MODO GIGANTE!', '#ffcb3d', 13);
  if (u.geared && u.team === 'e') addNum(u.x, u.y, topOf(u) + 30, 'EQUIPADO', '#ffcb3d', 12);
  showLoadout(u);
}
function tickExtras(u, dt) {
  LOCAS.tick(u, dt);   // habilidades locas (y la cámara lenta del Bullet Time, que afecta a cualquiera)
  if (u.ignT > 0) u.ignT -= dt;
  for (const k of ['disarmT', 'zombT', 'shrinkT', 'confT', 'hasteT', 'crunchT']) if (u[k] > 0) { u[k] -= dt; if (k === 'confT' && u[k] <= 0) { u.target = null; u.retarget = 0; } }   // v0.9.15: efectos de hechizos
  if (u.crunchT > 0) {   // v0.9.20: hechizo Crunch: pega el doble de rápido pero se va quemando
    u.crAcc = (u.crAcc || 0) + u.maxHp * (u.crunchDrain || 0.04) * dt; u.crTk = (u.crTk || 0) + dt;
    if (u.crTk >= 0.5 && u.crAcc >= 1) { const n = Math.floor(u.crAcc); u.crAcc -= n; u.crTk = 0; if (u.hp - n >= 1) u.hp -= n; else hurt(u, n, null, 'rage'); if (Math.random() < 0.12) addNum(u.x, u.y, topOf(u) + 16, pick(['¡CRUNCH!', '¿Y las vacaciones?', 'Café nº 14']), '#ff8a3d', 12); }
  }
  if (u.bshT > 0) { u.bshT -= dt; if (u.bshT <= 0) u.bshield = 0; }
  if (u.actT > 0) u.actT -= dt;
  if (u.markT > 0) u.markT -= dt;
  if (u.d.fury && !u.furySaid && u.hp < u.maxHp * u.d.fury.f) { u.furySaid = true; addNum(u.x, u.y, topOf(u) + 20, '¡FURIA DE TITÁN!', '#ff8a3d', 15); flashAt(u.x, u.y, topOf(u) * 0.5, 60, '255,120,40', 0.3); shake(3); play('slam'); }
  if (u.runT > 0) { u.runT -= dt; if (Math.random() < dt * 14) parts.push({ type: 'dust', x: u.x - u.face * 8, y: u.y, z: 3, vx: 0, vy: 0, vz: 6, g: 0, life: 0.4, max: 0.4, size: 3, color: '#cfe9ff' }); }
  if (u.drinkT > 0) u.drinkT -= dt;
  if (u.invulnT > 0) { u.invulnT -= dt; if (Math.random() < dt * 8) ring(u.x, u.y, 4, u.r * 2.3, 'rgba(125,243,255,.85)', 0.25, 3); }
  if (u.abAura) {
    u.auraT = (u.auraT || 0) - dt; if (u.auraT > 0) return; u.auraT = 1; let any = false;
    for (const a of units) if (a.alive && a.team === u.team && a.deployT <= 0 && a.hp < a.maxHp && dst(a, u) <= 80) { a.hp = Math.min(a.maxHp, a.hp + a.maxHp * u.abAura); any = true; }
    if (any) ring(u.x, u.y, 4, 80, 'rgba(140,240,90,.45)', 0.45, 2, true);
  }
}
function deathExtras(t, src) {
  if (G.state !== 'play') return;
  if (t.loca) LOCAS.muere(t);   // habilidades locas
  if (t.abRage) {
    const dmg = t.abRage * (t.mLvl || 1);
    for (const o of units) if (o.alive && o.team !== t.team && hyp(o.x - t.x, o.y - t.y) - o.r <= 64) hurt(o, dmg, null, 'aoe');
    ring(t.x, t.y, 8, 80, 'rgba(255,90,90,.9)', 0.45, 6); puff(t.x, t.y, 10, '#ff6b6b', 70, 8, false, 12); addNum(t.x, t.y, topOf(t) + 26, '¡RAGE QUIT!', '#ff6b6b', 16); shake(4); play('trash');
    if (t.team === 'p') chatEv('ability', null, null, 0.5, 15);
  }
  if (t.abDlc) { S[t.team].chaos = Math.min(CFG.chaosMax, S[t.team].chaos + t.abDlc); addNum(t.x, t.y, topOf(t) + 30, `DLC: +${fmtV(t.abDlc)} CAOS`, '#d08cff', 13); }
  if (src && src.abMagnet && src.alive && src.kind === 'unit') { S[src.team].chaos = Math.min(CFG.chaosMax, S[src.team].chaos + src.abMagnet); addNum(src.x, src.y, topOf(src) + 14, `+${fmtV(src.abMagnet)} CAOS`, '#f3a6ff', 11); }
  if (t.team === 'p' && G.eKillChaos && !t.summon) S.e.chaos = Math.min(CFG.chaosMax, S.e.chaos + G.eKillChaos);
}
function confetti(u, t, dmg) {   // Lanzaconfeti: el golpe salpica a los de alrededor
  for (const o of units) if (o !== t && o.alive && o.team !== u.team && targetable(o) && dst(o, t) - o.r <= 48) hurt(o, dmg, u, 'aoe');
  chips(t.x, t.y, topOf(t) * 0.6, 8, ['#ff5fa8', '#ffe14d', '#7be04a', '#63cfe0', '#d08cff'], 'chip', 3);
}

;
// Fans of Rumble · Ruleta de la semana: Mítica (tu castigo + ventaja de la CPU) y Heroica (solo la ventaja de la CPU)
'use strict';
/* =========================================================
   v0.9.12: ruleta de la Mítica. v0.9.55: la Heroica gira solo la ruleta de la CPU (con su propia semilla,
   así su ventaja no tiene por qué coincidir con la de la Mítica). Las dos cambian cada lunes y son iguales para todo el mundo.
   ========================================================= */
const MYTH_DEB = [
  { id: 'recorte', short: 'Recorte', name: 'Recorte de presupuesto', desc: 'tu CAOS se recarga un 30 % más lento.' },
  { id: 'lag', short: 'Lag', name: 'Lag', desc: 'tus unidades van un 20 % más lentas.' },
  { id: 'parche', short: 'Parche', name: 'Parche sorpresa', desc: 'tus unidades tienen un 20 % menos de vida.' },
  { id: 'carga', short: 'Carga', name: 'Pantalla de carga', desc: 'tus cartas tardan 1,5 segundos más en entrar.' },
  { id: 'vacaciones', short: 'Sin líder', name: 'Líder de vacaciones', desc: 'tu líder tarda el doble en volver.' },
  { id: 'carton', short: 'Cartón', name: 'Torres de cartón', desc: 'tus torres y tu base tienen un 35 % menos de vida.' },
  { id: 'sincaos', short: 'Sin CAOS', name: 'Sin presupuesto', desc: 'empiezas cada partida sin CAOS.' },
  { id: 'becarios', short: 'Becarios', name: 'Becarios en prácticas', desc: 'tus unidades hacen un 20 % menos de daño.' },
];
const MYTH_BUF = [
  { id: 'horas', short: 'Horas extra', name: 'Horas extra', desc: 'sus unidades atacan un 30 % más rápido.' },
  { id: 'inversion', short: 'Inversión', name: 'Inversión millonaria', desc: 'la CPU gana CAOS un 30 % más rápido.' },
  { id: 'blindaje', short: 'Blindaje', name: 'Torres blindadas', desc: 'sus torres y su sede tienen un 40 % más de vida.' },
  { id: 'robots', short: 'Robots', name: 'Robots nuevos', desc: 'sus unidades tienen un 25 % más de vida.' },
  { id: 'torretas', short: 'Torretas', name: 'Torretas turbo', desc: 'sus torres disparan un 40 % más rápido.' },
  { id: 'bonus', short: 'Bonus', name: 'Bonus de productividad', desc: 'sus unidades hacen un 25 % más de daño.' },
  { id: 'despidos', short: 'Despidos', name: 'Despidos rentables', desc: 'cada unidad tuya que cae le da 1 de CAOS.' },
  { id: 'turbo', short: 'Turbo', name: 'Turbo', desc: 'sus unidades van un 25 % más rápido.' },
];
const NO_DEB = { id: '', short: '', name: '', desc: '' };   // la Heroica no te castiga: así los `M.deb.id === …` no se cumplen nunca
function mythicWeek() { const sd = seedOf('mitica-' + weekStr()); return { deb: MYTH_DEB[sd % MYTH_DEB.length], buf: MYTH_BUF[Math.floor(sd / 8) % MYTH_BUF.length] }; }
function heroicWeek() { const sd = seedOf('heroica-' + weekStr()); return { deb: NO_DEB, buf: MYTH_BUF[sd % MYTH_BUF.length] }; }
const weekMods = d => (d === 'x' ? heroicWeek() : mythicWeek());
const rlSeenKey = d => (d === 'x' ? 'rlWeekX' : 'rlWeek');
const rlPending = d => (d === 'm' || d === 'x') && SAVE[rlSeenKey(d)] !== weekStr();
function modRows(M) {
  return (M.deb.id ? `<div class="mod-row bad"><b>TU CASTIGO</b>${M.deb.name}: ${M.deb.desc}</div>` : '') + `<div class="mod-row good"><b>VENTAJA DE LA CPU</b>${M.buf.name}: ${M.buf.desc}</div>`;
}
function modBoxHtml(d) {
  const M = weekMods(d);
  return `<div class="mod-box"><div class="mod-head ol">${d === 'x' ? 'ESTA SEMANA EN HEROICA' : 'ESTA SEMANA EN MÍTICA'}<small>cambia en ${untilStr(true)}</small></div>${modRows(M)}<button class="chip-btn" id="btn-rl-again">VER LA RULETA</button></div>`;
}
const RL = { phase: 'p', ang: 0, spin: null, wk: null, d: 'm' };
function openRoulette(d) {
  RL.d = d === 'x' ? 'x' : 'm'; RL.wk = weekMods(RL.d); RL.phase = RL.d === 'x' ? 'c' : 'p'; RL.ang = 0; RL.spin = null;
  rlPhaseUi(false); $('#scr-roulette').hidden = false; drawRoulette();
}
function rlPhaseUi(done) {
  const p = RL.phase === 'p', r = $('#rl-res'), hero = RL.d === 'x';
  const q = RL.d === 'q';   // v0.9.71: partida rápida CEO, una ruleta nueva en cada partida
  $('#rl-title').textContent = q ? (p ? 'TU CASTIGO EN ESTA PARTIDA' : 'LA VENTAJA DE LA CPU') : p ? 'TU CASTIGO DE LA SEMANA' : hero ? 'LA VENTAJA DE LA CPU EN HEROICA' : 'LA VENTAJA DE LA CPU';
  $('#rl-sub').textContent = q ? (p ? 'Modo CEO: la ruleta de Microblizz gira en cada partida. Primero, tu castigo.' : 'Y ahora, el regalo de Microblizz para la CPU. ¡Suerte!') : p ? 'La ruleta de Microblizz decide cómo te complica la Mítica esta semana. Cambia cada lunes.' : hero ? 'En Heroica no hay castigo para ti, pero Microblizz le hace un regalo a la CPU. Cambia cada lunes.' : 'Y ahora, el regalo de Microblizz para la CPU.';
  r.className = 'rl-res ' + (p ? 'bad' : 'good');
  if (done) { const x = p ? RL.wk.deb : RL.wk.buf; r.innerHTML = `<b class="ol">${x.name}</b>${x.desc.charAt(0).toUpperCase() + x.desc.slice(1)}`; } else r.innerHTML = '';
  $('#btn-rl').textContent = !done ? '¡GIRAR!' : p ? 'SIGUIENTE' : '¡A JUGAR!';
  $('#btn-rl').disabled = false; $('#btn-rl-skip').hidden = !!done && !p;
  $('#btn-rl-skip').textContent = q ? 'No jugar' : 'Saltar la animación';
}
function rlClose(jugar) {
  if (RL.d === 'q') { RL.spin = null; $('#scr-roulette').hidden = true; play('select'); const f = RL.alAcabar; RL.alAcabar = null; if (jugar === true && f) f(); return; }   // CEO: «¡A JUGAR!» empieza la partida; «No jugar», no
  RL.spin = null; $('#scr-roulette').hidden = true; const k = rlSeenKey(RL.d); if (SAVE[k] !== weekStr()) { SAVE[k] = weekStr(); saveGame(); } play('select'); if (!$('#scr-camp').hidden) buildCamp(); }
$('#btn-rl').addEventListener('click', () => {
  if (RL.spin) return;
  if (!$('#rl-res').innerHTML) { rlSpin(); return; }
  if (RL.phase === 'p') { RL.phase = 'c'; RL.ang = 0; rlPhaseUi(false); drawRoulette(); play('select'); return; }
  rlClose(true);
});
$('#btn-rl-skip').addEventListener('click', () => rlClose(false));
function rlSpin() {
  if (RL.d !== 'q') stat('rlspin', 1);   // el logro es de la ruleta de la Mítica
  const list = RL.phase === 'p' ? MYTH_DEB : MYTH_BUF, TAU = Math.PI * 2, seg = TAU / list.length;
  const idx = list.indexOf(RL.phase === 'p' ? RL.wk.deb : RL.wk.buf), want = -(idx * seg + seg / 2);
  const from = RL.ang, to = from + ((((want - from) % TAU) + TAU) % TAU) + TAU * (REDUCED ? 1 : 5);
  RL.spin = { from, to, t0: performance.now(), dur: REDUCED ? 900 : 3800, last: Math.floor(from / seg) };
  $('#btn-rl').disabled = true; audioInit(); play('roll');
  requestAnimationFrame(rlFrame);
}
function rlFrame(now) {
  const sp = RL.spin; if (!sp || $('#scr-roulette').hidden) { RL.spin = null; return; }
  const k = Math.min(1, (now - sp.t0) / sp.dur), e = 1 - Math.pow(1 - k, 3), seg = Math.PI * 2 / (RL.phase === 'p' ? MYTH_DEB : MYTH_BUF).length;
  RL.ang = sp.from + (sp.to - sp.from) * e;
  const cur = Math.floor(RL.ang / seg); if (cur !== sp.last) { sp.last = cur; play('tick'); }
  drawRoulette();
  if (k < 1) { requestAnimationFrame(rlFrame); return; }
  RL.spin = null; rlPhaseUi(true); play(RL.phase === 'p' ? 'sad' : 'womp');
}
function drawRoulette() {
  const cv = $('#rl-cv'), R2 = 2, SZ = 300; if (cv.width !== SZ * R2) { cv.width = SZ * R2; cv.height = SZ * R2; }
  const c = cv.getContext('2d'); c.setTransform(R2, 0, 0, R2, 0, 0); c.clearRect(0, 0, SZ, SZ);
  const p = RL.phase === 'p', list = p ? MYTH_DEB : MYTH_BUF, n = list.length, seg = Math.PI * 2 / n, cx = 150, cy = 158, r = 124;
  const cols = p ? ['#ff6b6b', '#b0213a'] : RL.d === 'x' ? ['#ff9a3d', '#a8551a'] : ['#4f8dff', '#1d3f8a'];
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(cx, cy + 6, r + 10, 0, Math.PI * 2); c.fill();
  c.fillStyle = OL; c.beginPath(); c.arc(cx, cy, r + 10, 0, Math.PI * 2); c.fill();
  c.fillStyle = p ? '#ffcb3d' : RL.d === 'x' ? '#ffd9a8' : '#9fd0ff'; c.beginPath(); c.arc(cx, cy, r + 6, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + RL.ang + i * seg;
    c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, a0, a0 + seg); c.closePath(); c.fillStyle = cols[i % 2]; c.fill(); c.lineWidth = 2.5; c.strokeStyle = OL; c.stroke();
    c.save(); c.translate(cx, cy); c.rotate(a0 + seg / 2); c.textAlign = 'right'; c.textBaseline = 'middle';
    const txt = tr(list[i].short);
    let fs = 16; c.font = `${fs}px ${FONT_D}`; while (c.measureText(txt).width > r - 44 && fs > 9) { fs -= 1; c.font = `${fs}px ${FONT_D}`; }
    c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = OL; c.strokeText(txt, r - 10, 1); c.fillStyle = '#fff6ea'; c.fillText(txt, r - 10, 1); c.restore();
  }
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, on = RL.spin ? (Math.floor(performance.now() / 120) + i) % 2 === 0 : i % 2 === 0; c.beginPath(); c.arc(cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6), 3, 0, Math.PI * 2); c.fillStyle = on ? '#fff6ea' : '#7a5310'; c.fill(); }
  c.beginPath(); c.arc(cx, cy, 24, 0, Math.PI * 2); c.fillStyle = '#ffcb3d'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke();
  c.font = `11px ${FONT_D}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = OL; c.fillText(p ? tr('TÚ') : 'CPU', cx, cy + 1);
  c.beginPath(); c.moveTo(cx - 15, cy - r - 20); c.lineTo(cx + 15, cy - r - 20); c.lineTo(cx, cy - r + 8); c.closePath(); c.fillStyle = '#fff6ea'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OL; c.stroke();
}

;
// Fans of Rumble · Partida rápida «CEO» (v0.9.71): la tercera dificultad de la partida rápida.
// · La CPU juega 2 niveles por encima de tu nivel medio (hasta 12), piensa más rápido, gana más CAOS y saca a su mata-sanadores.
// · Antes de CADA partida gira la ruleta de Microblizz: un castigo para ti y una ventaja para la CPU (las listas de la Mítica, en 10b-ruleta.js).
// · Premio si ganas: ECON.quick.ceo de oro (ajustes.js).
'use strict';
const CEO_Q = { lvlAdd: 2, maxLvl: 12 };
let ceoListo = false;   // true justo después de girar la ruleta: la partida que empieza ya tiene su castigo y su ventaja

// la ruleta de esta partida: castigo y ventaja al azar, y se enseña girando (mismas pantallas que la de la Mítica)
function ceoRuleta(alAcabar) {
  G.ceoMods = { deb: pick(MYTH_DEB), buf: pick(MYTH_BUF) };
  RL.d = 'q'; RL.wk = G.ceoMods; RL.phase = 'p'; RL.ang = 0; RL.spin = null; RL.alAcabar = alAcabar;
  rlPhaseUi(false); $('#scr-roulette').hidden = false; drawRoulette();
}

// la llama setupMatch en la partida rápida CEO: nivel, IA y lo que ha salido en la ruleta (los mismos efectos que la Mítica)
function setupCeoQuick() {
  G.elvl = Math.min(CEO_Q.maxLvl, avgLevel(G.faction) + CEO_Q.lvlAdd);
  G.diffCfg = Object.assign({}, CFG.diff.ceo, { despido: 24 + G.elvl * 3 });
  const M = G.mod = G.ceoMods || { deb: pick(MYTH_DEB), buf: pick(MYTH_BUF) };
  if (M.deb.id === 'recorte') G.pInc = 0.7;
  if (M.deb.id === 'carga') G.pDeployAdd = 1.5;
  if (M.deb.id === 'vacaciones') G.pRespawnM = 2;
  if (M.buf.id === 'inversion') G.diffCfg.aiIncome *= 1.3;
  if (M.buf.id === 'despidos') G.eKillChaos = 1;
}

// el texto de la partida rápida (cambia con la dificultad elegida)
function quickInfo() {
  const Q = ECON.quick, ceo = G.diff === 'ceo';
  $('#prep-info').innerHTML = `Contra Microblizz. Tus cartas juegan con su nivel y Microblizz se pone a tu nivel medio.<br><span class="rw">Recompensa: ${Q.easy} de oro en Becario, ${Q.normal} en Ejecutivo o ${Q.ceo} en CEO si ganas (${Q.lose} si pierdes), y experiencia para tus cartas.</span>`
    + (ceo ? `<div class="ceo-box"><b class="ol">MODO CEO</b><span>La CPU juega ${CEO_Q.lvlAdd} niveles por encima de tu media y antes de cada partida gira la ruleta de Microblizz: un castigo para ti y una ventaja para la CPU.</span></div>` : '');
}

;
// Fans of Rumble · MÍTICA SEMANAL: cada lunes las estrellas de la Mítica vuelven a 0 y las que ganas suben tu puesto en el Salón de la Fama
'use strict';
/* =========================================================
   Idea de Daniel (9-10-2026). Cómo va:
     · Los niveles de la Mítica NO se cierran: lo que tenías abierto sigue abierto (eso lo dicen SAVE.campM y el servidor, como siempre).
     · Lo que vuelve a 0 son las estrellas que se VEN en la Mítica: las de esta semana, en SAVE.mitW = { sem: weekStr(), st: { nivel: estrellas } }.
     · Decisión de Daniel: el oro y las gemas también vuelven cada semana. El premio de primera vez (o de jefe) y el de 3 estrellas se
       cobran mirando las estrellas de esta semana; el legendario de cada jefe y el objeto de facción siguen siendo una sola vez.
     · El Salón lo cuenta el servidor (servidor/23-mitica-semanal.sql): cada victoria en Mítica apunta allí las estrellas de la semana.
     · SAVE.mitHist guarda lo que hiciste cada semana (para «De siempre» sin conexión) y SAVE.mitPremio, los premios del lunes ya dados.
     · Premio del lunes: un título para el armario si acabaste entre los 10 primeros la semana anterior (MIT_PREMIOS).
   ========================================================= */
function mitSem() {
  const s = weekStr(); let W = SAVE.mitW;
  if (!W || typeof W !== 'object' || W.sem !== s) {
    if (W && W.sem && W.st) {   // la semana que se acaba se guarda en el historial (solo las 26 últimas)
      const H = SAVE.mitHist || (SAVE.mitHist = {}), n = Object.values(W.st).reduce((a, b) => a + b, 0);
      if (n) H[W.sem] = n;
      const ks = Object.keys(H); if (ks.length > 26) for (const k of ks.slice(0, ks.length - 26)) delete H[k];
    }
    W = SAVE.mitW = { sem: s, st: {} };
  }
  return W;
}
const mitStars = id => mitSem().st[id] || 0;
const starsVer = (id, d) => (d === 'm' ? mitStars(id) : starsD(id, d));   // las estrellas que se PINTAN en la campaña
const mitSemana = () => Object.values(mitSem().st).reduce((a, b) => a + b, 0);
const mitSiempre = () => mitSemana() + Object.values(SAVE.mitHist || {}).reduce((a, b) => a + b, 0);
function mitGana(id, n) { const W = mitSem(); if (n > (W.st[id] || 0)) W.st[id] = n; }

// la caja de arriba de la Mítica: cuenta atrás, tus estrellas y el botón al Salón (abre su pestaña con data-salon)
function mitBoxHtml() {
  return `<div class="mit-box"><div class="mod-head ol">TEMPORADA MÍTICA<small class="mit-reloj">Se reinicia en ${untilStr(true)}</small></div>`
    + `<div class="mit-cuentas"><span><small>ESTA SEMANA</small><b class="ol">★ ${fmt(mitSemana())}</b></span><span><small>DE SIEMPRE</small><b class="ol">★ ${fmt(mitSiempre())}</b></span></div>`
    + `<p class="mit-txt">Cada lunes las estrellas de la Mítica vuelven a 0 (y con ellas sus premios de oro y gemas), pero los niveles siguen abiertos. Las que ganes suben tu puesto en el Salón de la Fama.</p>`
    + `<button class="chip-btn" data-salon="mitica">VER LA CLASIFICACIÓN</button></div>`;
}

/* ---------- el premio del lunes: los 10 primeros de la semana anterior se llevan un título ---------- */
const MIT_PREMIOS = [[1, 'mitico1'], [3, 'mitico3'], [10, 'mitico10']];   // [hasta el puesto, título] (los títulos están en retos-armario.js)
let mitPremioVisto = false;
async function mitPremio() {
  if (mitPremioVisto || typeof CUENTA === 'undefined' || !CUENTA.activa) return;
  mitPremioVisto = true;
  let d; try { d = await CUENTA.rpc('clasificacion', { p_juego: AJUSTES.id, p_tabla: 'mitica_pasada' }); } catch (e) { mitPremioVisto = false; return; }
  const yo = d && d.yo, sem = d && d.semana; if (!yo || !sem) return;
  const P = SAVE.mitPremio || (SAVE.mitPremio = {}); if (P[sem]) return;
  const tramo = MIT_PREMIOS.find(([h]) => yo.puesto <= h); if (!tramo) return;
  P[sem] = yo.puesto; darLook('titulo', tramo[1]); saveGame();
  toast(`¡Quedaste ${fmt(yo.puesto)}.º en la Mítica! Título nuevo en tu armario: «${tituloDef(tramo[1]).name}»`, true);
}
hook('pantalla', id => { if (id === 'scr-title' || id === 'scr-camp') setTimeout(mitPremio, 1500); });

;
// Fans of Rumble · RETOS de este juego: sus misiones, sus logros y lo que enseña su perfil.
// El sistema (cómo se cuentan, se cobran y se pintan misiones, logros, pase de batalla, premio diario y perfil) es común
// y está en core/js/retos.js. Aquí solo van los datos. Para añadir una misión o un logro basta con escribirlo aquí.
'use strict';
const facLvl = f => [FACTIONS[f].leader, ...FACTIONS[f].units].reduce((a, k) => a + uSave(k).lvl, 0);
function gearN(f) { const k = FACTIONS[f].leader, E = SAVE.equip[f] || {}; let n = invGet(SAVE.abEquip[k]) ? 1 : 0; for (const sl in SLOTS) { const it = invGet(E[sl]); if (it && it.k === 'eq') n++; } return n; }
const worldStars = (wi, d) => WORLDS[wi].levels.reduce((a, l) => a + starsD(l.id, d), 0);
const allStars = d => WORLDS.reduce((a, w, wi) => a + worldStars(wi, d), 0);
const ownCount = k => new Set(SAVE.inv.filter(it => it.k === k).map(it => it.id)).size;
function campStars() {
  let got = 0, max = 0;
  for (const w of WORLDS) for (const l of w.levels) { max += 3; got += starsD(l.id, 'n'); }
  return [got, max];
}

const RETOS = {
  /* ---------- misiones diarias: cada día, la fija y 5 al azar de esta lista (v0.9.67) ----------
     tit: el título gracioso · txt: lo que hay que hacer · r: premio propio [oro, gemas, pase] */
  diariasN: 6,
  fijas: [{ id: 'dmeta5', tit: 'Empleado del día', txt: 'Completa 5 misiones diarias.', goal: 5, ev: 'dailydone', r: [150, 10, 40], alCobrar: 'meta5' }],
  diarias: [
  { id: 'win2', tit: 'Doble despido', txt: 'Gana 2 partidas.', goal: 2, ev: 'win' },
  { id: 'cards20', tit: 'Reparto de tareas', txt: 'Juega 20 cartas.', goal: 20, ev: 'card' },
  { id: 'kills40', tit: 'Recorte de plantilla', txt: 'Derrota a 40 enemigos.', goal: 40, ev: 'kill' },
  { id: 'towers3', tit: 'Reforma de oficinas', txt: 'Derriba 3 torres.', goal: 3, ev: 'tower' },
  { id: 'stars3', tit: 'Valoración positiva', txt: 'Consigue 3 estrellas en la campaña.', goal: 3, ev: 'star' },
  { id: 'boss1', tit: 'Reunión con el jefe', txt: 'Juega una partida del Modo Jefe.', goal: 1, ev: 'boss' },
  { id: 'pull1', tit: 'Una cápsula y lo dejo', txt: 'Gira una vez el gashapón.', goal: 1, ev: 'pull' },
  { id: 'lvl1', tit: 'Ascenso exprés', txt: 'Sube de nivel una unidad.', goal: 1, ev: 'lvlup' },
  { id: 'play3', tit: 'Jornada completa', txt: 'Juega 3 partidas.', goal: 3, ev: 'play' },
  { id: 'leader5', tit: 'El jefe baja al campo', txt: 'Saca a tu líder 5 veces.', goal: 5, ev: 'leader' },
  { id: 'flawless', tit: 'Ni un rasguño', txt: 'Gana sin perder ninguna torre.', goal: 1, ev: 'flawless' },
  { id: 'camp2', tit: 'Modo historia', txt: 'Juega 2 partidas de la campaña.', goal: 2, ev: 'camp' },
  { id: 'quick2', tit: 'Pausa para el café', txt: 'Juega 2 partidas rápidas.', goal: 2, ev: 'quick' },
  { id: 'caos120', tit: 'Presupuesto ejecutado', txt: 'Gasta 120 de CAOS.', goal: 120, ev: 'caos' },
  { id: 'base1', tit: 'Cierre de sede', txt: 'Tira una base enemiga.', goal: 1, ev: 'base' },
  { id: 'facwin', tit: 'Orgullo de facción', txt: 'Gana una partida con {F}.', goal: 1, ev: 'facwin' },
  { id: 'gift', tit: 'Lo único gratis', txt: 'Recoge el regalo diario de la tienda.', goal: 1, ev: 'gift' },
  { id: 'arena2', tit: 'Afterwork en la Arena', txt: 'Juega 2 partidas en la Arena.', goal: 2, ev: 'arena' },
  { id: 'arenawin1', tit: 'Clasificación trimestral', txt: 'Gana 1 partida en la Arena.', goal: 1, ev: 'arenawin', r: [120, 15, 30] },
  { id: 'camp5', tit: 'Maratón de historia', txt: 'Juega 5 partidas de la campaña.', goal: 5, ev: 'camp' },
  { id: 'kills100', tit: 'ERE masivo', txt: 'Derrota a 100 enemigos.', goal: 100, ev: 'kill' },
  { id: 'cards40', tit: 'Productividad de récord', txt: 'Juega 40 cartas.', goal: 40, ev: 'card' },
  { id: 'facwin2', tit: 'Doble orgullo', txt: 'Gana 2 partidas con {F}.', goal: 2, ev: 'facwin' },
  { id: 'caos200', tit: 'Barra libre de CAOS', txt: 'Gasta 200 de CAOS.', goal: 200, ev: 'caos' },
  { id: 'quick3', tit: 'Tres cafés', txt: 'Juega 3 partidas rápidas.', goal: 3, ev: 'quick' },
  ],
  /* ---------- misiones semanales: cada lunes, la fija y 5 al azar (v0.9.71). Pensadas para unos 5 días jugando bastante (~10 partidas al día) ---------- */
  semanalesN: 6,
  fijasSemana: [{ id: 'wmeta7', tit: 'Empleado del mes (en una semana)', txt: 'Sé Empleado del día 7 veces esta semana.', goal: 7, ev: 'meta5', r: [600, 25, 400], alCobrar: 'meta7' }],
  semanales: [
  { id: 'wwin', tit: 'Semana de resultados', txt: 'Gana 30 partidas.', goal: 30, ev: 'win' },
  { id: 'wkill', tit: 'Reestructuración total', txt: 'Derrota a 2.500 enemigos.', goal: 2500, ev: 'kill' },
  { id: 'wtower', tit: 'Demolición controlada', txt: 'Derriba 75 torres.', goal: 75, ev: 'tower' },
  { id: 'wstar', tit: 'Reseñas de cinco estrellas', txt: 'Consigue 40 estrellas en la campaña.', goal: 40, ev: 'star' },
  { id: 'wcard', tit: 'Montaña de papeleo', txt: 'Juega 1.300 cartas.', goal: 1300, ev: 'card' },
  { id: 'wboss', tit: 'Comité de dirección', txt: 'Juega 8 partidas del Modo Jefe.', goal: 8, ev: 'boss' },
  { id: 'wlvl', tit: 'Plan de carrera', txt: 'Sube 12 niveles de unidades.', goal: 12, ev: 'lvlup' },
  { id: 'wpull', tit: 'Adicción patrocinada', txt: 'Gira 30 veces el gashapón.', goal: 30, ev: 'pull' },
  { id: 'wdaily', tit: 'Trabajador incansable', txt: 'Completa 25 misiones diarias.', goal: 25, ev: 'dailydone' },
  { id: 'wflaw', tit: 'Auditoría limpia', txt: 'Gana 15 partidas sin perder torres.', goal: 15, ev: 'flawless' },
  { id: 'warena', tit: 'Liga de empresa', txt: 'Gana 12 partidas en la Arena.', goal: 12, ev: 'arenawin' },
  { id: 'wplay', tit: 'Fichaje completo', txt: 'Juega 50 partidas.', goal: 50, ev: 'play' },
  { id: 'wcaos', tit: 'Presupuesto anual', txt: 'Gasta 4.000 de CAOS.', goal: 4000, ev: 'caos' },
  { id: 'wbase', tit: 'Cierre de sedes', txt: 'Tira 20 bases enemigas.', goal: 20, ev: 'base' },
  { id: 'wleader', tit: 'El jefe no descansa', txt: 'Saca a tu líder 25 veces.', goal: 25, ev: 'leader' },
  { id: 'wcamp', tit: 'Temporada de historia', txt: 'Juega 25 partidas de la campaña.', goal: 25, ev: 'camp' },
  { id: 'wquick', tit: 'Pausas para el café', txt: 'Juega 20 partidas rápidas.', goal: 20, ev: 'quick' },
  { id: 'warena2', tit: 'Temporada de la Arena', txt: 'Juega 20 partidas en la Arena.', goal: 20, ev: 'arena' },
  ],
  noCuenta: () => G.mode === 'sandbox' && G.state !== 'title',          // la sala de pruebas no cuenta para logros ni misiones
  antesDeRevisar() { if (SAVE.achV !== 2) achInit(); },                 // las partidas guardadas de la 0.9.13 pasan al formato nuevo (js/11-logros.js)
  trasMisiones: L => adMissionOffer(L),                                 // cambiar una misión con anuncio
  trasSemanales: L => adMissionOffer(L, true),                          // también las semanales (menos la fija)
  trasNombre() { if (SAVE.tut.done) titlePopups(); else tutTick(); },   // la primera vez, después del nombre viene la partida guiada
};

;
// Fans of Rumble · RETOS (2/3): los avatares, el nombre y lo que enseña el perfil. Se añaden a RETOS, que se crea en retos.js
'use strict';
Object.assign(RETOS, {
  avatares: () => FACTION_ORDER.filter(f => FACTIONS[f].leader && (SAVE.unlocked.includes(f) || SAVE.testAll)).map(f => FACTIONS[f].leader),
  nombre: { primera: '<b>¡Hola! Soy Lola</b>, me despidió Microblizz. Antes de empezar, ¿cómo quieres que te llame? Será tu nombre en la <b>Arena</b> y en el chat.',
    cambio: 'Así te verán en la <b>Arena</b> y en el chat de las partidas.' },

  /* ---------- perfil: la liga (copas del PvP Estándar) bajo el nombre y las casillas de números ---------- */
  perfil() {
    const M = pvpMio('estandar'), c = pvpCopas('estandar'), L = arenaLeague(c), [sg, sm] = campStars();
    const fa = FACTION_ORDER.filter(f => FACTIONS[f].leader), fu = fa.filter(f => SAVE.unlocked.includes(f)).length;
    const games = M.w + M.l, pct = games ? Math.round(M.w / games * 100) + ' %' : '—';
    return { chip: 'Liga ' + L, sub: `Liga ${L} · ${fmt(c)} copas`, celdas: [
      ['PVP', `${M.w} - ${M.l}`, `ganadas - perdidas · ${pct}`],
      ['RÉCORD DE COPAS', fmt(Math.max(M.best, c)), 'tu mejor marca'],
      ['CAMPAÑA', `${sg} / ${sm} ★`, 'estrellas en normal'],
      celdaLogros(),
      ['FACCIONES', `${fu} / ${fa.length}`, 'desbloqueadas'],
      celdaRacha()] };
  },

});

;
// Fans of Rumble · RETOS (3/3): los logros de este juego. Se añaden a RETOS, que se crea en retos.js
'use strict';
Object.assign(RETOS, {
  /* ---------- logros: más de 1.500, en familias por niveles (I, II, III…). Entre todos dan unas 25.000 gemas ----------
     fam(id, categoría, de dónde sale el progreso (una estadística o una función), metas, gemas de cada meta, nombre (o uno por nivel),
         texto de la meta, broma, ids de los logros de la 0.9.13 (para no perder lo cobrado) y pista (logros secretos)) */
  logros(famComun, veces) {
    const fam = (id, cat, src, goals, gems, name, txt, joke, al, hint) => { const f = famComun(id, cat, src, goals, gems, name, txt, joke, hint); f.al = al || {}; return f; };
    // -- Batallas
    fam('win', 'b', 'win', [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500], [20, 10, 15, 25, 100, 60, 70, 90, 120, 200],
      ['Primera victoria', 'Cogiendo carrerilla', 'Diez de diez', 'Veterano de la rebelión', 'Pesadilla de Microblizz', 'Cien veces no', 'Imparable', 'Leyenda de la rebelión', 'Mil victorias', 'El terror de los CEO'],
      g => veces(g, 'Gana tu primera partida.', 'Gana {n} partidas.'),
      ['Microblizz ya está nerviosa.', 'Microblizz convoca una reunión de crisis.', 'Microblizz contrata a un consultor.', 'Microblizz culpa a los becarios.', 'El CEO ya no duerme bien.', 'El CEO vende un yate.', 'El CEO vende el otro yate.', 'Microblizz pide un rescate.', 'Microblizz pone tu foto en la entrada.', 'Los CEO de todo el mundo tiemblan.'], { 1: 'win1', 50: 'win50' });
    fam('play', 'b', 'play', [1, 10, 25, 50, 100, 250, 500, 1000, 2500], [5, 5, 10, 15, 20, 30, 45, 60, 90], 'Fichando', g => veces(g, 'Juega tu primera partida.', 'Juega {n} partidas.'), 'Aquí sí cuentan tus horas.');
    fam('kill', 'b', 'kill', [50, 200, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000], [5, 10, 50, 30, 35, 45, 55, 70, 90, 120], 'Adiós, robots', g => `Derrota a ${fmt(g)} enemigos.`, 'Microblizz tendrá que comprar más.', { 500: 'kill500' });
    fam('tower', 'b', 'tower', [5, 30, 100, 250, 500, 1000, 2500], [5, 50, 30, 35, 45, 60, 90], 'Torres fuera', g => `Derriba ${fmt(g)} torres.`, 'Según Microblizz, sobraban.', { 30: 'tower30' });
    fam('base', 'b', 'base', [1, 10, 25, 50, 100, 250, 500], [10, 60, 30, 40, 50, 65, 90], 'Juego salvado', g => veces(g, 'Tira una base enemiga.', 'Tira {n} bases enemigas.'), 'Otro juego que no se cierra.', { 10: 'base10' });
    fam('flaw', 'b', 'flawless', [1, 10, 25, 50, 100, 250], [10, 60, 35, 45, 60, 90], 'Sin un rasguño', g => veces(g, 'Gana una partida sin perder ninguna torre.', 'Gana {n} partidas sin perder ninguna torre.'), 'Ni una torre para Microblizz.', { 10: 'flaw10' });
    fam('card', 'b', 'card', [50, 250, 1000, 2500, 5000, 10000, 25000], [5, 5, 10, 15, 25, 35, 50], 'Mazo caliente', g => `Juega ${fmt(g)} cartas.`, 'Cada carta, un becario menos.');
    fam('caos', 'b', 'caos', [100, 500, 2000, 5000, 10000, 25000, 50000, 100000], [5, 5, 10, 15, 20, 30, 40, 60], 'Agente del CAOS', g => `Gasta ${fmt(g)} de CAOS.`, 'El CAOS es gratis. De momento.');
    fam('quick', 'b', 'quick', [1, 10, 50, 100, 250, 500], [5, 5, 10, 15, 25, 40], 'Partida rápida', g => veces(g, 'Juega una partida rápida.', 'Juega {n} partidas rápidas.'), 'Rápida como un despido.');
    fam('campp', 'b', 'camp', [1, 10, 50, 100, 250, 500], [5, 5, 10, 15, 25, 40], 'Modo historia', g => veces(g, 'Juega una partida de la campaña.', 'Juega {n} partidas de la campaña.'), 'La historia que Microblizz quiere borrar.');
    fam('bossp', 'b', 'boss', [1, 5, 10, 25, 50, 100], [5, 5, 10, 15, 25, 40], 'Cita con el CEO', g => veces(g, 'Juega una partida del Modo Jefe.', 'Juega {n} partidas del Modo Jefe.'), 'Siempre tiene un hueco en la agenda para ti.');
    fam('boss', 'b', () => SAVE.bestBoss || 0, [1500, 4000, 6000, 8000, 10000, 12000], [15, 60, 40, 50, 60, 80], 'Golpe al bolsillo', g => `Haz ${fmt(g)} de daño en una partida del Modo Jefe.`, 'Le duele más que perder dinero.', { 4000: 'boss4k' });
    fam('bkill', 'b', 'bosskill', [1, 5, 10, 25, 50], [15, 20, 25, 40, 60], 'Despido del jefe', g => veces(g, 'Derrota a un jefe en el Modo Jefe.', 'Derrota a {n} jefes en el Modo Jefe.'), 'Recursos Humanos está en shock.');
    fam('bkall', 'b', () => WORLDS.filter((w, i) => ['n', 'h', 'm'].some(d => (SAVE.bossPay[i + d] || 0) & 8)).length, [3, 6, 9, 12], [20, 30, 40, 80], 'Cazajefes', g => g === 12 ? 'Derrota a los 12 jefes en el Modo Jefe.' : `Derrota a ${g} jefes distintos en el Modo Jefe.`, 'Los colecciona como cromos.');
    fam('bkmyth', 'b', () => WORLDS.filter((w, i) => (SAVE.bossPay[i + 'm'] || 0) & 8).length, [1, 3, 6, 12], [30, 50, 80, 150], 'Jefe de jefes', g => veces(g, 'Derrota a un jefe en Mítica (Modo Jefe).', 'Derrota a {n} jefes distintos en Mítica (Modo Jefe).'), 'Ni el consejo de administración se lo cree.');
    fam('lead', 'b', 'leader', [10, 50, 100, 250, 500, 1000], [5, 5, 10, 15, 25, 40], 'Líder de verdad', g => `Saca a tu líder ${fmt(g)} veces.`, 'Un jefe que sí baja al campo.');
    fam('wstreak', 'b', () => SAVE.stats.bestStreak || 0, [3, 5, 10, 15, 25], [10, 15, 30, 45, 80], 'En racha', g => `Gana ${g} partidas seguidas.`, 'Microblizz pide revisar la jugada.');
    // -- Facciones
    const FAC_ACH = { animales: ['Manada salvaje', 'La rabia también es una pasiva.'], nomuertos: ['Ejército eterno', 'Ni muertos trabajan ya para Microblizz.'], streamers: ['En directo', '¡Dale a la campanita!'], heroes: ['Leyenda viva', 'Los dioses vuelven a estar de buen humor.'], ciber: ['Alto voltaje', 'Firmware libre, por fin.'], memes: ['Viral', 'Este logro ya es un meme.'], gamer: ['GG', 'GG, Phony. GG.'], olvidados: ['Recordados', 'Por fin alguien se acuerda de ellos.'], pop: ['Taquillazo', 'Y sin remake.'] , creadores: ['Hecho a mano', 'Sin crunch y sin rendirse.'] };
    for (const f of FACTION_ORDER) {
      const F = FACTIONS[f], L = CFG.cards[F.leader].name, [nm, jk] = FAC_ACH[f], n0 = ACHF.length;
      fam('fw_' + f, 'f', 'fwin_' + f, [1, 10, 25, 50, 100, 250, 500], [5, 10, 15, 20, 25, 35, 50], nm, g => veces(g, `Gana una partida con ${F.name}.`, `Gana {n} partidas con ${F.name}.`), jk);
      fam('fl_' + f, 'f', () => facLvl(f), [14, 28, 42, 56, 70], [5, 10, 15, 20, 30], `Plantilla de ${F.name}`, g => g >= 70 ? `Sube las 7 cartas de ${F.name} a nivel 10.` : `Suma ${g} niveles entre las 7 cartas de ${F.name}.`, 'Aquí se asciende por méritos.');
      fam('fp_' + f, 'f', () => Math.round(idlePower(f) * 100), [120, 150, 200, 250, 300], [5, 10, 15, 20, 35], `Poder de ${L}`, g => `Sube el poder de ${L} a ${g} (nivel, habilidad y equipo).`, 'Se nota en las horas extra.');
      fam('fg_' + f, 'f', () => gearN(f), [1, 2, 3, 4], [5, 5, 5, 10], `${L} bien equipado`, g => g === 4 ? `Pon a ${L} una habilidad y sus 3 objetos.` : g === 1 ? `Equipa a ${L} con una habilidad o un objeto.` : `Equipa a ${L} con ${g} cosas (habilidad u objetos).`, 'Bien vestido para la reunión.');
      for (let i = n0; i < ACHF.length; i++) ACHF[i].fac = f;
    }
    fam('unlock', 'f', () => Math.max(SAVE.stats.unlock || 0, SAVE.unlocked.length - 1), [1, 2, 3, 4, 5, 6, 7, 8], [50, 20, 20, 20, 25, 25, 30, 50], 'La rebelión crece', g => g === 1 ? 'Libera una facción en la campaña.' : g === 8 ? 'Libera todas las facciones.' : `Libera ${g} facciones en la campaña.`, 'Se van de Microblizz sin avisar.', { 1: 'unlock1' });
    // -- Cartas: cada una tiene sus logros de jugarla y de subirla de nivel
    for (const f of FACTION_ORDER) for (const k of [FACTIONS[f].leader, ...FACTIONS[f].units]) {
      const nm = CFG.cards[k].name, jk = `Carta de ${FACTIONS[f].name}.`;
      fam('cp_' + k, 'c', 'play_' + k, [1, 10, 50, 100, 250, 500, 1000], [5, 5, 5, 5, 5, 10, 15], `Fan de ${nm}`, g => veces(g, `Juega a ${nm} por primera vez.`, `Juega a ${nm} {n} veces.`), jk);
      fam('cl_' + k, 'c', () => uSave(k).lvl, [2, 3, 5, 7, 10], [5, 5, 5, 5, 10], `Ascenso de ${nm}`, g => `Sube a ${nm} a nivel ${g}.`, g => (g === 10 ? 'Nivel máximo. Ni el CEO llega tan alto.' : jk));
      ACHF[ACHF.length - 1].fac = ACHF[ACHF.length - 2].fac = f;
    }
    for (const f of FACTION_ORDER) for (const k of FACTIONS[f].gacha || []) {   // v0.9.15: cartas del gashapón
      const nm = CFG.cards[k].name, jk = CFG.cards[k].spell ? 'Hechizo del gashapón de cartas.' : 'Mata-sanadores del gashapón de cartas.';
      fam('cp_' + k, 'c', 'play_' + k, [1, 10, 50, 100], [5, 5, 5, 10], `Fan de ${nm}`, g => veces(g, `Juega ${CFG.cards[k].spell ? 'el hechizo ' : 'a '}${nm} por primera vez.`, `Juega ${CFG.cards[k].spell ? 'el hechizo ' : 'a '}${nm} {n} veces.`), jk);
      fam('cl_' + k, 'c', () => uSave(k).lvl, [3, 6, 10], [5, 5, 10], `Ascenso de ${nm}`, g => `Sube ${CFG.cards[k].spell ? 'el hechizo ' : 'a '}${nm} a nivel ${g}.`, jk);
      ACHF[ACHF.length - 1].fac = ACHF[ACHF.length - 2].fac = f;
    }
    fam('lvl', 'c', 'lvlup', [1, 10, 25, 50, 100, 250, 500], [5, 10, 50, 50, 50, 65, 90], 'Subida de sueldo', g => veces(g, 'Sube de nivel una carta.', 'Sube {n} niveles a tus cartas.'), 'A ti sí te suben el sueldo.', { 25: 'lvl25' });
    // -- Campaña: estrellas de cada mundo en cada dificultad, estrellas totales y jefes
    const DIF_ACH = { f: [' (Fácil)', ' en Fácil', [3, 5, 5, 10], [5, 10, 20, 30, 50], 'Hasta un becario lo consigue.'], n: ['', '', [5, 5, 10, 15], [10, 20, 40, 60, 100], 'Cada estrella, un juego salvado.'], h: [' (Difícil)', ' en Difícil', [5, 10, 15, 20], [15, 30, 50, 80, 150], 'Microblizz pide refuerzos.'], x: [' (Heroica)', ' en Heroica', [8, 12, 18, 25], [18, 35, 60, 95, 175], 'La CPU tenía enchufe, y aun así.'], m: [' (Mítica)', ' en Mítica', [10, 15, 20, 30], [20, 40, 70, 110, 200], 'Ni la ruleta de la semana pudo contigo.'] };
    for (const d of ['f', 'n', 'h', 'x', 'm']) {   // v0.9.67: también Fácil (antes no tenía logros de estrellas)
      const [tag, en, gw, gs, jk] = DIF_ACH[d];
      WORLDS.forEach((Wd, wi) => fam(`w${wi + 1}${d}`, 'k', () => worldStars(wi, d), [3, 6, 9, 12], gw, `${Wd.name}${tag}`, g => g === 12 ? `Consigue las 12 estrellas del mundo ${wi + 1}${en}.` : `Consigue ${g} estrellas en el mundo ${wi + 1}${en}.`, jk));
      const tot = WORLDS.length * 12;
      fam('st_' + d, 'k', () => allStars(d), [10, 25, 50, 100, tot], gs, `Coleccionista de estrellas${tag}`, g => g === tot ? `Consigue todas las estrellas de la campaña${en}.` : `Consigue ${g} estrellas en la campaña${en}.`, jk);
    }
    fam('ceo', 'k', 'ceo', [1], [150], 'Compra cancelada', () => 'Gana al CEO de Microblizz.', 'El CEO tendrá que vender su yate.', { 1: 'ceo' });
    fam('olvido', 'k', 'olvido', [1], [80], 'Recuerdos recuperados', () => 'Libera a los Olvidados del sótano de Microblizz.', 'Por fin alguien se acuerda de ellos.', { 1: 'olvido' });
    fam('phony', 'k', 'phonyboss', [1], [150], 'Devolvednos los discos', () => 'Gana al Presidente de Phony.', 'Tu colección de discos está a salvo.', { 1: 'phony' });
    fam('iaboss', 'k', 'iaboss', [1], [200], 'Desconectada', () => 'Apaga a IAhorro (mundo 16).', 'Los juegos vuelven a tener alma.');   // v0.9.23
    fam('hard', 'k', 'hardboss', [1, 5, 12, 25, 50], [80, 50, 70, 90, 130], 'Esto ya es otra cosa', g => veces(g, 'Gana a un jefe en Difícil.', 'Gana a {n} jefes en Difícil.'), 'Microblizz pide refuerzos.', { 1: 'hard1' });
    fam('hero', 'k', 'heroboss', [1, 5, 12, 25, 50], [110, 65, 85, 110, 165], 'Heroicidades', g => veces(g, 'Gana a un jefe en Heroica.', 'Gana a {n} jefes en Heroica.'), 'Microblizz le dio ventaja a la CPU y ni con esas.');
    fam('myth', 'k', 'mythboss', [1, 5, 12, 25, 50], [150, 80, 100, 130, 200], 'Leyenda mítica', g => veces(g, 'Gana a un jefe en Mítica.', 'Gana a {n} jefes en Mítica.'), 'Ni la ruleta de Microblizz ha podido contigo.', { 1: 'myth1' });
    fam('rl', 'k', 'rlspin', [1, 5, 10, 25], [5, 10, 15, 25], 'La ruleta de la semana', g => veces(g, 'Gira la ruleta de la semana.', 'Gira {n} veces la ruleta de la semana.'), 'La casa siempre gana. O casi.');
    // -- Enemigos: cada bot de las empresas, cada facción corrompida y los líderes rivales
    const ENEMY_ACH = { becario: ['Sin becarios', 'Becarios', 'Trabajan gratis… y se nota.'], starbot: ['Estrellas fugaces', 'StarBots', 'Su valoración media: una estrella.'], fallen: ['Héroes caídos', 'FallenHeroes', 'Antes era tu héroe favorito.'], cajabotin: ['Cajas abiertas', 'CajaBotines', 'Dentro solo había otra caja.'], soportebot: ['Incidencia cerrada', 'SoporteBots', 'Su respuesta: «reinicia el juego».'], parchebot: ['Parcheado', 'Parches Día 1', 'Pesa 80 GB y no arregla nada.'],
      descargabot: ['Descarga cancelada', 'Descarga99', 'Se quedó en el 99 %.'], licenciabot: ['Licencia revocada', 'LicenciaBots', 'Ahora el juego es tuyo. De verdad.'], plusbot: ['Suscripción cancelada', 'PayPlus', 'Sin permanencia.'], cobradlc: ['DLC gratis', 'CobraDLC', 'El final del juego ya no se vende aparte.'], servidorbot: ['Servidor reiniciado', 'Servidores Caídos', 'Ha vuelto a caer. Por tu culpa.'], remasterbot: ['Mejor el original', 'Remasters 70 €', 'El de 2005 se veía mejor.'] };
    for (const k in ENEMY_ACH) { const [nm, pl, jk] = ENEMY_ACH[k]; fam('ek_' + k, 'e', 'ek_' + k, [10, 50, 100, 250, 500, 1000, 2500], [5, 5, 10, 10, 15, 25, 35], nm, g => `Derrota a ${fmt(g)} ${pl}.`, jk); }
    const CORR_ACH = { gamer: 'Gamers corrompidos', pop: 'personajes de Cultura Pop corrompidos' };
    for (const f of FACTION_ORDER) if (WORLDS.some(w => w.efac === f)) fam('ef_' + f, 'e', 'ekf_' + f, [25, 100, 250, 500, 1000], [5, 10, 15, 20, 30], `Rescate: ${FACTIONS[f].name}`, g => `Derrota a ${fmt(g)} ${CORR_ACH[f] || FACTIONS[f].name + ' corrompidos'}.`, 'No es nada personal: es para liberarlos.');
    fam('ef_microblizz', 'e', 'ekf_microblizz', [100, 500, 1000, 2500, 5000, 10000], [5, 10, 15, 25, 35, 50], 'Contra Microblizz', g => `Derrota a ${fmt(g)} enemigos de Microblizz.`, 'Despidos, pero al revés.');
    fam('ef_iahorro', 'e', 'ekf_iahorro', [100, 500, 1000, 2500, 5000], [5, 10, 15, 25, 40], 'Contra IAhorro', g => `Derrota a ${fmt(g)} bots de IAhorro.`, 'Ningún prompt sobrevive.');   // v0.9.23
    fam('ef_phony', 'e', 'ekf_phony', [100, 500, 1000, 2500, 5000, 10000], [5, 10, 15, 25, 35, 50], 'Contra Phony', g => `Derrota a ${fmt(g)} enemigos de Phony.`, 'Suscripción cancelada.');
    fam('elead', 'e', 'eleader', [1, 10, 25, 50, 100, 250], [5, 10, 15, 25, 40, 60], 'Cazalíderes', g => veces(g, 'Derrota a un líder enemigo.', 'Derrota a {n} líderes enemigos.'), 'Sin jefe, el equipo se toma el día libre.');
    // -- Gashapón y tesoro
    fam('pull', 'g', 'pull', [1, 10, 50, 100, 250, 500, 1000, 2500, 5000], [5, 5, 10, 50, 30, 35, 50, 70, 100], 'Adicto a las cápsulas', g => veces(g, 'Gira el gashapón por primera vez.', 'Gira {n} veces el gashapón.'), 'Microblizz te manda una postal.', { 100: 'pull100' });
    fam('x10', 'g', 'x10', [1, 10, 25, 50, 100], [10, 15, 25, 40, 60], 'De diez en diez', g => veces(g, 'Haz una tirada x10.', 'Haz {n} tiradas x10.'), 'Diez veces más ilusión.');
    fam('x50', 'g', 'x50', [1, 5, 10, 25, 50], [30, 40, 50, 70, 100], 'Modo ballena', g => veces(g, 'Haz una tirada x50.', 'Haz {n} tiradas x50.'), 'El CEO le ha puesto tu nombre a su yate.', { 1: 'x50' });
    fam('leg', 'g', 'leg', [1, 5, 10, 25, 50, 100], [10, 15, 25, 40, 60, 90], 'Suerte legendaria', g => veces(g, 'Consigue una legendaria en el gashapón.', 'Consigue {n} legendarias en el gashapón.'), 'Salen 3 de cada 100. Dicen.');
    fam('epic', 'g', 'epic', [1, 10, 25, 50, 100, 250], [5, 10, 15, 25, 35, 55], 'Épico', g => veces(g, 'Consigue una épica en el gashapón.', 'Consigue {n} épicas en el gashapón.'), 'Épico de verdad, no como el último parche.');
    fam('perfect', 'g', 'perfect', [1, 3, 5, 10, 25], [100, 40, 50, 70, 100], 'Perfeccionista', g => veces(g, 'Consigue una copia de calidad CEO (perfecta).', 'Consigue {n} copias de calidad CEO (perfecta).'), 'Sale una vez de cada cien.', { 1: 'perfect' });
    fam('scrap', 'g', 'scrap', [10, 50, 100, 250, 500, 1000, 2500], [5, 40, 25, 35, 45, 60, 90], 'Despido masivo', g => `Despide ${fmt(g)} copias en el inventario.`, 'Como Microblizz, pero con cosas.', { 50: 'scrap50' });
    fam('reroll', 'g', 'reroll', [1, 5, 25, 50, 100, 250], [5, 30, 25, 35, 50, 70], 'Segunda oportunidad', g => veces(g, 'Vuelve a tirar los números de una copia.', 'Vuelve a tirar los números de una copia {n} veces.'), 'Más oportunidades de las que da Microblizz.', { 5: 'reroll5' });
    const N_AB = Object.keys(ABILITIES).filter(k => enCatalogo(ABILITIES, k)).length, N_EQ = Object.keys(ITEMS).filter(k => enCatalogo(ITEMS, k)).length;
    fam('ownab', 'g', () => ownCount('ab'), [5, 10, 15, 20, N_AB], [10, 20, 30, 45, 80], 'Coleccionista de habilidades', g => g === N_AB ? 'Consigue todas las habilidades.' : `Consigue ${g} habilidades distintas.`, 'Hazte con todas. Sin gastar. Bueno, casi.');
    fam('owneq', 'g', () => ownCount('eq'), [5, 10, 15, 20, N_EQ], [10, 20, 30, 45, 80], 'Coleccionista de objetos', g => g === N_EQ ? 'Consigue todos los objetos.' : `Consigue ${g} objetos distintos.`, 'Tu armario es más grande que la sede de Microblizz.');
    fam('owncd', 'g', () => Object.keys(SAVE.cards || {}).length, [1, 5, 10, 20, 36], [10, 15, 25, 40, 70], 'Coleccionista de cartas', g => g === 36 ? 'Consigue las 36 cartas del gashapón de cartas.' : veces(g, 'Consigue una carta del gashapón de cartas.', 'Consigue {n} cartas del gashapón de cartas.'), 'Hechizos, mata-sanadores y cero remordimientos.');
    fam('stars', 'g', () => Object.values(SAVE.cards || {}).reduce((a, c) => a + (c.st || 0), 0), [5, 25, 50, 100, 180], [10, 15, 25, 40, 70], 'Lluvia de estrellas', g => `Suma ${g} estrellas en tus cartas del gashapón.`, 'Cinco estrellas, como las reseñas compradas.');
    fam('goldb', 'g', () => SAVE.gold, [1000, 5000, 10000, 25000, 50000, 100000, 250000], [5, 10, 15, 20, 30, 45, 70], 'Hucha de oro', g => `Ten ${fmt(g)} de oro a la vez.`, 'El CEO quiere saber tu secreto.');
    fam('gemb', 'g', () => SAVE.gems, [500, 1000, 2500, 5000], [10, 15, 30, 50], 'Hucha de ballena', g => `Ten ${fmt(g)} gemas a la vez.`, g => (g === 2500 ? 'Justo lo que cuesta una tirada x50.' : 'Ahorrar también es un arte.'));
    // -- Constancia
    fam('days', 'd', 'days', [1, 3, 7, 14, 30, 60, 100, 150, 200, 365], [5, 10, 15, 20, 30, 40, 50, 60, 70, 100], 'Fichaje diario', g => veces(g, 'Juega un día.', 'Juega {n} días distintos.'), 'Más constante que los servidores de Phony.');
    fam('lstreak', 'd', () => (SAVE.login && SAVE.login.best) || 0, [3, 7], [15, 50], 'Fan de verdad', g => `Entra ${g} días seguidos.`, 'Microblizz no consigue echarte.', { 7: 'streak7' });
    fam('daily', 'd', 'dailydone', [1, 10, 25, 50, 100, 250, 500, 1000], [5, 10, 15, 20, 30, 40, 60, 80], 'Misión cumplida', g => veces(g, 'Completa una misión diaria.', 'Completa {n} misiones diarias.'), 'Más productivo que un consejo de dirección.');
    fam('weekly', 'd', 'weekdone', [1, 5, 10, 25, 50, 100], [10, 15, 25, 40, 60, 100], 'Semana completa', g => veces(g, 'Completa una misión semanal.', 'Completa {n} misiones semanales.'), 'Te has ganado el fin de semana.');
    fam('passl', 'd', () => passLevel(), [1, 5, 10, 15, 20, 25, 30], [5, 10, 15, 20, 25, 30, 50], 'Pase de batalla', g => `Llega al nivel ${g} del pase de batalla.`, 'Dura hasta que Microblizz lo cierre.');
    fam('gift', 'd', 'gift', [1, 7, 30, 100, 365], [5, 10, 20, 40, 80], 'Regalo de la casa', g => veces(g, 'Recoge el regalo diario de la tienda.', 'Recoge {n} veces el regalo diario de la tienda.'), 'Lo único gratis de la tienda.');
    fam('login', 'd', 'login', [1, 7, 30, 100, 365], [5, 10, 20, 40, 80], 'Premio diario', g => veces(g, 'Cobra el premio diario.', 'Cobra {n} premios diarios.'), 'Microblizz te premia para que no te vayas.');
    fam('idle', 'd', 'idle', [1, 10, 50, 100, 250, 500], [10, 15, 25, 40, 60, 90], 'Horas extra', g => veces(g, 'Recoge lo que gana tu líder en HORAS EXTRA.', 'Recoge {n} veces las HORAS EXTRA.'), 'Aquí las horas extra sí se pagan.');
    fam('idleh', 'd', 'idleh', [12, 50, 100, 250, 500, 1000, 2500], [10, 15, 20, 30, 40, 60, 100], 'Jornada interminable', g => `Cobra ${fmt(g)} horas en las HORAS EXTRA.`, 'Tu líder pide vacaciones.');
    fam('idleg', 'd', 'idleg', [1000, 10000, 50000, 100000, 500000], [10, 20, 35, 55, 100], 'Sueldo extra', g => `Gana ${fmt(g)} de oro en las HORAS EXTRA.`, 'Mejor pagado que en Microblizz.');
    fam('idlei', 'd', 'idlei', [1, 5, 10, 25, 50], [10, 20, 30, 50, 80], 'Objetos perdidos', g => veces(g, 'Tu líder encuentra un objeto en las HORAS EXTRA.', 'Tu líder encuentra {n} objetos en las HORAS EXTRA.'), 'Nadie sabe de dónde los saca.');
    // -- Secretos: no se sabe qué piden hasta que se consiguen (solo hay una pista)
    const SECRETS = [
      ['night', 'night', 1, 40, 'Turno de noche', 'Juega una partida entre las 0:00 y las 5:00.', 'Microblizz también te vigila de noche.', 'Pista: hay horas en las que hasta Microblizz duerme.'],
      ['comeback', 'comeback', 1, 50, 'Remontada épica', 'Gana una partida después de perder dos torres.', 'El CEO ya había abierto el champán.', 'Pista: nunca te rindas, aunque vayas perdiendo.'],
      ['onlylead', 'onlylead', 1, 40, 'Hombre orquesta', 'Gana una partida jugando solo a tu líder.', 'El resto del equipo estaba de vacaciones.', 'Pista: ¿quién necesita equipo?'],
      ['strike', 'strike', 1, 20, 'Huelga general', 'Termina una partida sin jugar ninguna carta.', 'Ni un becario trabajaría tan poco.', 'Pista: a veces lo mejor es no hacer nada.'],
      ['cheap', 'cheapwin', 1, 50, 'Bajo coste', 'Gana una partida gastando 30 de CAOS o menos.', 'Más rentable que Microblizz.', 'Pista: ganar sin gastar.'],
      ['spend', 'bigspend', 1, 30, 'Derroche', 'Gasta 100 de CAOS en una sola partida.', 'Microblizz quiere ficharte para finanzas.', 'Pista: el CAOS está para gastarlo.'],
      ['massacre', 'massacre', 1, 40, 'Despidos al revés', 'Derrota a 60 enemigos en una sola partida.', 'Recursos humanos no da abasto.', 'Pista: muchísimos enemigos en una sola partida.'],
      ['close', 'closecall', 1, 40, 'Por los pelos', 'Gana con tu base por debajo del 15 % de vida.', 'Ni el VAR lo tenía claro.', 'Pista: ganar cuando todo parecía perdido.'],
      ['fast', 'fastwin', 1, 50, 'Speedrun', 'Tira la base enemiga en menos de 100 segundos.', 'Más rápido que un despido.', 'Pista: el reloj es tu enemigo.'],
      ['time', 'hpwin', 1, 30, 'Hasta el último segundo', 'Gana por vida cuando se acaba el tiempo.', 'Se decidió en la foto finish.', 'Pista: se acaba el tiempo y vais empatados.'],
      ['tut', () => (SAVE.tut && SAVE.tut.done ? 1 : 0), 1, 20, 'Ya me lo sé', 'Termina la partida guiada.', 'Bienvenido a la rebelión.', 'Pista: lo primero es lo primero.'],
      ['howto', 'howto', 1, 20, 'Leer las instrucciones', 'Abre «Cómo se juega».', 'Nadie lo hace. Tú sí.', 'Pista: está en el menú principal.'],
      ['speed', 'speed2', 1, 20, 'Con prisa', 'Pon la partida a velocidad x2.', 'El tiempo es oro. Y el oro, de Microblizz.', 'Pista: hay un botón para ir más rápido.'],
      ['share', 'share', 1, 30, 'Fama mundial', 'Comparte el resultado de una partida.', 'Microblizz ha visto tu publicación.', 'Pista: presume de tus victorias.'],
      ['export', 'export', 1, 20, 'Copia de seguridad', 'Exporta tu progreso en Opciones.', 'Que no te lo cierren.', 'Pista: mira en Opciones.'],
      ['scrapp', 'scrapperf', 1, 60, 'Esto no se tira', 'Despide una copia de calidad CEO (perfecta).', '¿Seguro que no la querías?', 'Pista: despedir algo que no deberías.'],
      ['broke', 'broke', 1, 30, 'Sin blanca', 'Quédate con 0 gemas después de girar el gashapón.', 'Microblizz te quiere mucho.', 'Pista: gástalo todo.'],
      ['starter', () => (SAVE.starter ? 1 : 0), 1, 20, 'Cliente fiel', 'Consigue el pack de bienvenida de la tienda.', 'Gratis en esta versión. Shh.', 'Pista: algo de la tienda.'],
      ['prem', () => (SAVE.pass && SAVE.pass.prem ? 1 : 0), 1, 30, 'VIP', 'Activa el pase premium.', 'Gratis en esta versión. Que no se entere el CEO.', 'Pista: el pase tiene dos caminos.'],
      ['full', 'idlefull', 1, 30, 'Almacén lleno', 'Recoge las HORAS EXTRA con el almacén lleno (12 h).', 'Tu líder ya estaba durmiendo.', 'Pista: deja trabajar a tu líder mucho, mucho tiempo.'],
      ['swap', 'idleswap', 1, 20, 'Cambio de turno', 'Cambia de líder en las HORAS EXTRA.', 'Turno de día, turno de noche.', 'Pista: cualquiera puede hacer horas extra.'],
      ['mute', 'mute', 1, 20, 'Silencio, se juega', 'Quita el sonido.', 'Así no oyes al CEO.', 'Pista: ssshhh.'],
      ['lose', 'lose', 10, 30, 'Aprender a perder', 'Pierde 10 partidas.', 'Microblizz lo celebra con otro yate.', 'Pista: de los errores se aprende.'],
      ['easy', 'easywin', 10, 20, 'Becario eterno', 'Gana 10 partidas rápidas contra el Becario.', 'Por algo se empieza.', 'Pista: el rival más fácil.'],
      ['pause', 'pause', 10, 20, 'Pausa para el café', 'Pausa la partida 10 veces.', 'Un derecho básico. Menos en Microblizz.', 'Pista: tómate un respiro.'],
      ['news', 'news', 1, 20, 'Al día', 'Lee las novedades del juego.', 'Las notas de Microblizz son de broma. ¿O no?', 'Pista: el juego cambia; entérate.'],
    ];
    for (const [id, src, goal, gm, nm, txt, jk, hint] of SECRETS) fam('s_' + id, 's', src, [goal], [gm], nm, () => txt, jk, null, hint);
  },
});

;
// Fans of Rumble · RETOS: el armario (marcos del avatar y títulos) y los dos pases (Temporada y PvP). Solo datos.
// El sistema está en core/js/armario.js (marcos y títulos) y core/js/retos.js (pases). Los marcos se dibujan en armario.js (MARCO_ARTE).
// rar: la rareza (los colores de siempre). serie: lo tienes desde el principio. Lo demás se gana en los pases.
'use strict';
Object.assign(RETOS, {
  armario: {
    marcos: {
      normal:      { name: 'De serie', rar: 'basic', serie: true },
      billetes:    { name: 'Billetes', rar: 'rare' },
      corporativo: { name: 'Corporativo', rar: 'rare' },
      carton:      { name: 'Caja de despido', rar: 'epic' },
      accionista:  { name: 'Accionista', rar: 'epic' },
      maletin:     { name: 'Maletín de oro', rar: 'epic' },
      ceo:         { name: 'Trono del CEO', rar: 'legendary' },
      duelista:    { name: 'Duelista', rar: 'rare' },
      neon:        { name: 'Neón de sala', rar: 'rare' },
      paytowin:    { name: 'Pay to Win', rar: 'epic' },
      leyenda:     { name: 'Leyenda del sofá', rar: 'legendary' },
      trofeo:      { name: 'Trofeo de plástico', rar: 'legendary' },
      // noviembre de 2026: los de la tienda de gemas (js/ajustes-tienda.js). arte: los colores del marco (como MARCO_ARTE de core/js/armario.js)
      diafana:     { name: 'Oficina diáfana', rar: 'rare', de: 'En la tienda de gemas', arte: { a: '#d9dde6', b: '#6b7385', fa: '#3e2363', fb: '#1f1233' } },
      vistas:      { name: 'Despacho con vistas', rar: 'epic', de: 'En la tienda de gemas', arte: { a: '#a9dcff', b: '#1d5fc9', fa: '#4a9be0', fb: '#173d8f', brillo: '#8fd0ff' } },
      phony:       { name: 'Nube de Phony', rar: 'epic', de: 'En la tienda de gemas', arte: { a: '#f3a6ff', b: '#7b22ff', fa: '#5a1a8f', fb: '#26143c', brillo: '#d43cff' } },
    },
    titulos: {
      becario:     { name: 'Becario sin sueldo', rar: 'basic', serie: true },
      fiel:        { name: 'Cliente fiel', rar: 'basic' },
      minoritario: { name: 'Accionista minoritario', rar: 'common' },
      despedido:   { name: 'Despedido del mes', rar: 'rare' },
      riesgo:      { name: 'Inversor de riesgo', rar: 'epic' },
      agresivo:    { name: 'Ejecutivo agresivo', rar: 'rare' },
      tiburon:     { name: 'Tiburón de las fusiones', rar: 'epic' },
      consejo:     { name: 'Consejo de administración', rar: 'epic' },
      ceof:        { name: 'CEO en funciones', rar: 'legendary' },
      sofa:        { name: 'Duelista de sofá', rar: 'common' },
      sinpase:     { name: 'Sin pase y sin miedo', rar: 'epic' },
      pray:        { name: 'Pay to Pray', rar: 'rare' },
      ballena:     { name: 'Ballena competitiva', rar: 'epic' },
      tarjeta:     { name: 'Leyenda con tarjeta', rar: 'legendary' },
      // premios del lunes de la Mítica semanal (js/10d-mitica-semanal.js): de: dice en el armario dónde se ganan
      mitico10:    { name: 'Top 10 de la Mítica', rar: 'rare', de: 'Acaba una semana entre los 10 primeros de la Mítica' },
      mitico3:     { name: 'Podio mítico', rar: 'epic', de: 'Acaba una semana entre los 3 primeros de la Mítica' },
      mitico1:     { name: 'Empleado de la semana', rar: 'legendary', de: 'Gana una semana de la Mítica' },
    },
    // v0.9.104: frases y emoticonos para la partida (core/js/frases.js y js/22-frases.js). t: el texto · k: el personaje (su adorno se dibuja en core/js/frases-arte.js) · anim: se mueve en la partida
    frases: {
      hola:        { t: '¡Hola!', rar: 'basic', serie: true },
      bien:        { t: 'Bien jugado', rar: 'basic', serie: true },
      gracias:     { t: '¡Gracias!', rar: 'basic', serie: true },
      uy:          { t: 'Uy…', rar: 'basic', serie: true },
      feature:     { t: 'Es una característica, no un bug', rar: 'rare' },
      parche:      { t: 'Lo arreglamos en el parche del día 1', rar: 'common' },
      reiniciar:   { t: '¿Has probado a reiniciar?', rar: 'rare' },
      feedback:    { t: 'Tu feedback es muy importante para nosotros', rar: 'epic' },
      rrhh:        { t: 'Nos vemos en Recursos Humanos', rar: 'rare' },
      reunion:     { t: 'Esta reunión podía ser un email', rar: 'epic' },
      reestructura: { t: 'Reestructuración estratégica', rar: 'epic' },
      despido:     { t: 'Te despido con cariño', rar: 'epic' },
      tarjeta:     { t: 'Esto lo arreglo con la tarjeta', rar: 'legendary' },
      ggez:        { t: 'GG EZ… según mi abogado', rar: 'rare' },
      lag:         { t: '¡LAG!', rar: 'common' },
      sinergias:   { t: 'Sinergias', rar: 'common' },
      primera:     { t: 'Era mi primera partida, lo juro', rar: 'epic' },
      skill:       { t: 'Skill issue (tuyo)', rar: 'epic' },
      // noviembre de 2026: el pack «Reunión que pudo ser un correo» de la tienda de gemas (js/ajustes-tienda.js)
      offline:     { t: 'Lo hablamos offline', rar: 'epic', de: 'En la tienda de gemas' },
      calendario:  { t: 'Te mando un calendario', rar: 'epic', de: 'En la tienda de gemas' },
      alinear:     { t: 'Tenemos que alinearnos', rar: 'epic', de: 'En la tienda de gemas' },
      kpi:         { t: 'Eso no está en mis KPI', rar: 'epic', de: 'En la tienda de gemas' },
    },
    emotes: {
      risa:     { name: 'Me parto', k: 'bunny', rar: 'basic', serie: true },
      llanto:   { name: 'Drama', k: 'squirrel', rar: 'basic', serie: true },
      guino:    { name: 'Guiño', k: 'fox', rar: 'basic', serie: true },
      rezo:     { name: 'Por favor', k: 'meercat', rar: 'basic', serie: true },
      boom:     { name: 'Bum', k: 'beaver', rar: 'common' },
      muu:      { name: 'Muuu', k: 'mechavaca', rar: 'rare' },
      basura:   { name: 'Eso es basura', k: 'junkcoon', rar: 'epic' },
      directo:  { name: 'En directo', k: 'twitchking', rar: 'rare', anim: true },
      calavera: { name: 'Estás muerto', k: 'necrolord', rar: 'epic' },
      heroe:    { name: 'Pose de héroe', k: 'epicchampion', rar: 'rare' },
      billetes: { name: 'Lluvia de billetes', k: 'cajabotin', rar: 'legendary', anim: true },
      sofa:     { name: 'Desde el sofá', k: 'memelord', rar: 'common' },
      trofeo:   { name: 'Tryhard', k: 'progamer', rar: 'epic' },
      robot:    { name: 'Bip bup', k: 'cybermarine', rar: 'rare' },
      hacha:    { name: 'Al ataque', k: 'vikingo', rar: 'rare' },
      estrella: { name: 'Micrófono de oro', k: 'directora', rar: 'legendary', anim: true },
    },
  },

  /* ---------- PASE DE TEMPORADA (v0.9.92): temporada nueva, más larga, con capítulos y un hito cada 5 niveles ----------
     id: cambia en cada temporada (todos empiezan de cero y el Ejecutivo se vuelve a comprar). fin: último día (hora de Madrid). */
  pase: {
    id: 't1b', name: 'Temporada 1: La Gran Compra', levels: 50, xpPer: 800, eur: 4.99, xpWin: 100, xpLose: 40, xpDaily: 60, xpWeekly: 250, fin: '2026-11-22',
    capitulos: [
      { hasta: 10, tit: 'Microblizz compra la cafetera', txt: 'La primera adquisición. Ahora el café es de suscripción.' },
      { hasta: 20, tit: 'Microblizz compra tu estudio indie favorito', txt: 'Y lo cierra «para cuidarlo mejor».' },
      { hasta: 30, tit: 'Microblizz compra un museo', txt: 'Los cuadros ahora llevan anuncios antes de poder mirarlos.' },
      { hasta: 40, tit: 'Microblizz compra tu partida guardada', txt: 'Para continuar, acepta los nuevos términos (2.000 páginas).' },
      { hasta: 50, tit: 'Microblizz se compra a sí misma', txt: 'El CEO firma consigo mismo y se pone un bonus por la operación.' },
    ],
    // los hitos (cada 5 niveles); lo demás, oro, gemas y alguna tirada
    hitos: {
      free: { 5: { titulo: 'fiel' }, 10: { marco: 'billetes' }, 15: { tickets: 2 }, 20: { titulo: 'minoritario' }, 25: { marco: 'carton' }, 30: { tickets: 3 }, 35: { titulo: 'despedido' }, 40: { marco: 'maletin' }, 45: { titulo: 'riesgo' }, 50: { item: 'diploma' } },
      paid: { 5: { marco: 'corporativo' }, 10: { titulo: 'agresivo' }, 15: { tickets: 3 }, 20: { marco: 'accionista' }, 25: { titulo: 'tiburon' }, 30: { tickets: 4 }, 35: { titulo: 'consejo' }, 40: { marco: 'ceo' }, 45: { titulo: 'ceof' }, 50: { item: 'corbata_ceo' } },
    },
    // v0.9.104: frases y emoticonos en niveles que daban oro o gemas
    frases: {
      free: { 3: { frase: 'feature' }, 8: { emote: 'boom' }, 18: { frase: 'parche' }, 28: { emote: 'muu' }, 38: { frase: 'reiniciar' }, 48: { emote: 'basura' } },
      paid: { 2: { frase: 'feedback' }, 7: { emote: 'directo' }, 12: { frase: 'rrhh' }, 17: { emote: 'calavera' }, 22: { frase: 'reunion' }, 27: { emote: 'heroe' }, 32: { frase: 'reestructura' }, 37: { frase: 'despido' }, 42: { frase: 'tarjeta' }, 48: { emote: 'billetes' } },
    },
    premio(track, i) {
      const H = this.hitos[track][i] || this.frases[track][i]; if (H) return H;
      if (track === 'free') return i % 3 === 0 ? { gems: 15 } : { gold: 150 };
      return i % 2 === 0 ? { gems: 30 } : { gold: 400 };
    },
  },

  /* ---------- PASE PVP: solo se sube jugando PvP en línea. Todo es para lucirse (nada de vida ni daño). ---------- */
  pasePvp: {
    id: 'p1', name: 'Pase Competitivo Pro', levels: 30, xpPer: 300, eur: 2.99, xpWin: 100, xpLose: 40, fin: '2026-11-22',
    hitos: {
      free: { 5: { titulo: 'sofa' }, 10: { marco: 'duelista' }, 15: { tickets: 2 }, 20: { titulo: 'sinpase' }, 25: { tickets: 3 }, 30: { marco: 'leyenda' } },
      paid: { 5: { titulo: 'pray' }, 10: { marco: 'neon' }, 15: { titulo: 'ballena' }, 20: { marco: 'paytowin' }, 25: { titulo: 'tarjeta' }, 30: { marco: 'trofeo' } },
    },
    frases: {
      free: { 3: { frase: 'ggez' }, 13: { emote: 'sofa' }, 23: { frase: 'lag' }, 28: { emote: 'trofeo' } },
      paid: { 2: { frase: 'sinergias' }, 8: { emote: 'robot' }, 12: { frase: 'primera' }, 18: { emote: 'hacha' }, 22: { frase: 'skill' }, 28: { emote: 'estrella' } },
    },
    premio(track, i) {
      const H = this.hitos[track][i] || this.frases[track][i]; if (H) return H;
      if (track === 'free') return i % 2 === 0 ? { gems: 10 } : { gold: 200 };
      return i % 2 === 0 ? { gems: 20 } : { gold: 500 };
    },
  },
});

;
// Fans of Rumble · RETOS: logros nuevos de la 0.9.112 (PvP, CEO, misiones fijas, Mítica semanal, sanadores y armario).
// Van aparte porque retos-logros.js ya está lleno: se suman a los de siempre envolviendo RETOS.logros, y añaden la pestaña PvP.
// Lo que cuentan: pvpwin y pvpcomeback (19e-pvp-pantallas.js), frase (22-frases.js), ceowin, ceoflaw y ceocarton (09b-recompensas-y-hud.js),
// meta5 y meta7 (las misiones fijas, retos.js), towerheal (06f-sanadores.js). El resto se mira en la partida guardada.
'use strict';
RETOS.categorias = [['all', 'Todos'], ['b', 'Batallas'], ['f', 'Facciones'], ['c', 'Cartas'], ['k', 'Campaña'], ['e', 'Enemigos'], ['g', 'Gashapón'], ['d', 'Constancia'], ['p', 'PvP'], ['s', 'Secretos']];
const LOGROS_ANTES = RETOS.logros;
const PVP_LIGAS = [[1050, 'Junior'], [1150, 'Senior'], [1300, 'Director'], [1500, 'CEO']];   // las de ARENA.leagues (19-arena.js), que se carga después
// marcos y títulos que se pueden ganar (los de serie no cuentan)
const armGanables = () => { const A = RETOS.armario || {}; return ['marcos', 'titulos'].reduce((a, t) => a + Object.keys(A[t] || {}).filter(id => !A[t][id].serie).length, 0); };
const armTengo = () => { const A = RETOS.armario || {}, L = typeof lookDe === 'function' ? lookDe() : {}; return ['marcos', 'titulos'].reduce((a, t) => a + (L[t] || []).filter(id => A[t] && A[t][id] && !A[t][id].serie).length, 0); };
RETOS.logros = (famComun, veces) => {
  LOGROS_ANTES(famComun, veces);
  const fam = (id, cat, src, goals, gems, name, txt, joke, hint) => famComun(id, cat, src, goals, gems, name, txt, joke, hint);
  // -- PvP
  fam('pvpw', 'p', 'pvpwin', [1, 5, 25, 50, 100, 250], [15, 15, 25, 35, 50, 80], 'Cara a cara', g => veces(g, 'Gana una partida PvP.', 'Gana {n} partidas PvP.'), 'Esta vez el rival no era un robot.');
  fam('pvpliga', 'p', () => Math.max(0, ...Object.values(SAVE.pvp || {}).map(m => Math.max(m.best || 0, m.copas || 0))), PVP_LIGAS.map(l => l[0]), [15, 25, 40, 80],
    'Trepa corporativo', g => `Llega a la liga ${PVP_LIGAS.find(l => l[0] === g)[1]} en el PvP.`, 'Ascenso por méritos. Por fin.');
  fam('pvpchat', 'p', 'frase', [10, 50, 200], [5, 10, 20], 'Relaciones públicas', g => `Usa ${fmt(g)} frases o emoticonos en el chat.`, 'Comunicación corporativa de primer nivel.');
  // -- lo nuevo de estas semanas
  fam('ceow', 'b', 'ceowin', [1, 5, 10, 25, 50, 100], [15, 15, 20, 30, 45, 70], 'Despacho del CEO', g => veces(g, 'Gana una partida rápida en CEO.', 'Gana {n} partidas rápidas en CEO.'), 'Ahora el despacho es tuyo.');
  fam('towerh', 'b', 'towerheal', [500, 2000, 10000, 50000], [5, 15, 30, 60], 'Mantenimiento de edificios', g => `Tus sanadores curan ${fmt(g)} de vida a tus torres.`, 'Sin presupuesto, pero con tiritas.');
  fam('meta5', 'd', 'meta5', [1, 7, 30, 100, 365], [5, 10, 20, 40, 80], 'Empleado ejemplar', g => veces(g, 'Sé Empleado del día.', 'Sé Empleado del día {n} veces.'), 'Tu foto ya cuelga en la pared de la oficina.');
  fam('meta7', 'd', 'meta7', [1, 4, 12, 52], [15, 25, 40, 100], 'Empleado del año', g => veces(g, 'Completa «Empleado del mes».', 'Completa «Empleado del mes» {n} veces.'), 'Microblizz te sube el sueldo un 0,1 %.');
  const tot = armGanables(), metas = [3, 6, 10].filter(x => x < tot).concat(tot);
  fam('armario', 'd', armTengo, metas, [10, 15, 25, 60].slice(-metas.length), 'Fondo de armario', g => (g === tot ? 'Consigue todos los marcos y títulos.' : `Consigue ${g} marcos o títulos.`), 'Vestido para el éxito. Y para el despido.');
  fam('mitsem', 'k', () => Object.values(SAVE.mitHist || {}).filter(n => n > 0).length + (typeof mitSemana === 'function' && mitSemana() > 0 ? 1 : 0), [1, 4, 12, 26, 52], [10, 15, 30, 50, 100],
    'Habitual de la Mítica', g => veces(g, 'Consigue estrellas en la Mítica una semana.', 'Consigue estrellas en la Mítica {n} semanas distintas.'), 'La ruleta ya te saluda por tu nombre.');
  fam('mittop', 'k', () => Object.values(SAVE.mitPremio || {}).filter(p => p <= 10).length, [1, 5, 10], [30, 60, 100],
    'Top 10', g => veces(g, 'Acaba entre los 10 primeros de la Mítica semanal.', 'Acaba {n} semanas entre los 10 primeros de la Mítica semanal.'), 'Sales en la foto del Salón de la Fama.');
  // -- secretos nuevos
  for (const [id, src, gm, nm, txt, jk, hint] of [
    ['carton', 'ceocarton', 60, 'Contra todo pronóstico', 'Gana en CEO con el castigo «Torres de cartón».', 'Las torres eran de cartón. Tu estrategia, no.', 'Pista: gana al CEO con las torres más frágiles.'],
    ['ceoflaw', 'ceoflaw', 60, 'Ni un rasguño ejecutivo', 'Gana en CEO sin perder ninguna torre.', 'El CEO pide revisar las cámaras.', 'Pista: contra el CEO, sin un rasguño.'],
    ['pvpcb', 'pvpcomeback', 60, 'Te lo dije', 'Gana una partida PvP después de perder dos torres.', 'Tu rival ya estaba escribiendo «GG».', 'Pista: contra otra persona, nunca te rindas.'],
  ]) fam('s_' + id, 's', src, [1], [gm], nm, () => txt, jk, hint);
};

;
// Fans Of · RETOS (1/2): misiones diarias y semanales y premio diario (los pases están en pases.js). Los logros, el nombre, el perfil y los botones están en retos-pantallas.js
// Es el SISTEMA común: el código de js/09-menus.js, js/11-logros.js y js/20b-perfil.js de Fans of Rumble, con su mismo aspecto.
// Los DATOS son de cada juego. Antes de este archivo, el juego define en su js/retos.js:
//   RETOS.diarias y RETOS.semanales   las misiones que pueden salir: { id, txt, goal, ev }
//   RETOS.logros(fam, veces)          sus logros, llamando a fam(…) por cada familia
//   RETOS.perfil()                    lo que enseña el perfil: { sub: 'texto bajo el nombre', chip: 'el del botón del menú (si es otro)',
//                                     celdas: [[título, valor, nota], …] }  (celdaLogros() y celdaRacha() dan las dos casillas comunes)
// Opcionales, para lo que solo tiene un juego:
//   RETOS.categorias                  las pestañas de logros, si no son las de siempre
//   RETOS.noCuenta()                  true mientras lo que pasa no debe contar (una sala de pruebas)
//   RETOS.antesDeRevisar()            algo que hacer antes de repasar los logros (convertir una partida guardada antigua)
//   RETOS.trasMisiones(lista)         algo que añadir bajo las misiones diarias · RETOS.trasSemanales(lista): lo mismo bajo las semanales
//   RETOS.fijas / RETOS.fijasSemana   misiones que salen siempre las primeras (del día / de la semana); no entran en el sorteo
//   RETOS.diariasN / RETOS.semanalesN cuántas misiones hay en total (fijas incluidas); por defecto, 4 y 4
// Cada misión puede llevar además: tit (título, va encima de txt, que pasa a ser la descripción), r: [oro, gemas, pase] (premio propio)
// y alCobrar: 'evento' (al cobrarla, avisa de ese evento; así una semanal puede contar las veces que se cobra una diaria).
//   RETOS.avatares()                  qué líderes se pueden elegir de avatar · RETOS.nombre = { primera, cambio }: los textos de «¿cómo te llamas?»
//   RETOS.trasNombre()                qué hacer después de elegir nombre (por defecto, lo que toque enseñar en el menú)
// y avisa de lo que pasa en la partida con missionEvent('ganar', 1) o stat('lo-que-sea', 1).
'use strict';
/* =========================================================
   MISIONES (cuatro diarias y cuatro semanales, las mismas para todo el mundo cada día)
   ========================================================= */
const MISSIONS = RETOS.diarias, WEEKLY = RETOS.semanales, FIJAS = RETOS.fijas || [], FIJAS_W = RETOS.fijasSemana || [], DAILY_N = RETOS.diariasN || 4, WEEKLY_N = RETOS.semanalesN || 4;
const ECON_W = { gold: 300, gems: 10 };   // lo que da cada misión semanal
function weekStr() { const d = new Date(), back = (d.getDay() + 6) % 7, m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back); return `${m.getFullYear()}-${m.getMonth() + 1}-${m.getDate()}`; }
const seedOf = str => { let h = 7; for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const mDef = (m, weekly) => (weekly ? [...FIJAS_W, ...WEEKLY] : [...FIJAS, ...MISSIONS]).find(x => x.id === m.id);
const mFija = (m, weekly) => (weekly ? FIJAS_W : FIJAS).some(f => f.id === m.id);   // las fijas no se cambian con anuncio
const mText = (m, M) => M.txt.replace('{F}', m.fac ? FACTIONS[m.fac].name : '');
function ensureDaily() {
  const day = todayStr(); if (SAVE.daily && SAVE.daily.day === day && SAVE.daily.list.length === DAILY_N && SAVE.daily.list.every(m => mDef(m))) return;
  const R = mulberry32(seedOf(day)), pool = MISSIONS.slice(), list = FIJAS.slice();
  while (list.length < DAILY_N) list.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
  const facs = FACTION_ORDER.filter(isUnlocked);
  SAVE.daily = { day, list: list.map(m => ({ id: m.id, prog: 0, claimed: false, fac: m.ev === 'facwin' ? facs[Math.floor(R() * facs.length)] : undefined })) }; saveGame();
}
function ensureWeekly() {
  const wk = weekStr();
  if (SAVE.weekly && SAVE.weekly.week === wk && SAVE.weekly.list.every(m => mDef(m, true))) {
    // una fija nueva a mitad de semana se añade delante sin volver a sortear (así no se pierde lo que llevas)
    const L = SAVE.weekly.list, falta = FIJAS_W.filter(f => !L.some(m => m.id === f.id));
    if (falta.length) L.unshift(...falta.map(f => ({ id: f.id, prog: 0, claimed: false })));
    // si ahora hay más semanales que cuando se sorteó la semana, se añaden las que faltan (las que ya tenías siguen igual)
    if (L.length < WEEKLY_N) { const R = mulberry32(seedOf('w+' + wk)), pool = WEEKLY.filter(x => !L.some(m => m.id === x.id)); while (L.length < WEEKLY_N && pool.length) L.push({ id: pool.splice(Math.floor(R() * pool.length), 1)[0].id, prog: 0, claimed: false }); }
    if (falta.length || L.length !== SAVE.weekly._n) { SAVE.weekly._n = L.length; saveGame(); }
    return;
  }
  const R = mulberry32(seedOf('w' + wk)), pool = WEEKLY.slice(), list = FIJAS_W.slice();
  while (list.length < WEEKLY_N) list.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
  SAVE.weekly = { week: wk, _n: list.length, list: list.map(m => ({ id: m.id, prog: 0, claimed: false })) }; saveGame();
}
// algo ha pasado: cuenta para las estadísticas (logros) y para las misiones de hoy y de esta semana
function missionEvent(ev, n, fac) {
  if (!n) return;
  stat(ev, n);
  ensureDaily(); ensureWeekly();
  for (const m of SAVE.daily.list) { const M = mDef(m); if (M && M.ev === ev && !m.claimed && (!m.fac || m.fac === fac)) m.prog = Math.min(M.goal, m.prog + n); }
  for (const m of SAVE.weekly.list) { const M = mDef(m, true); if (M && M.ev === ev && !m.claimed) m.prog = Math.min(M.goal, m.prog + n); }
}
let missionTab = 'd';
function untilStr(weekly) {
  const now = new Date(), d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (weekly ? 7 - (now.getDay() + 6) % 7 : 1));
  const h = Math.max(1, Math.ceil((d - now) / 3600000));
  return h >= 48 ? `${Math.floor(h / 24)} días` : h >= 24 ? '1 día y ' + (h - 24) + ' h' : h + ' h';
}
function buildMissions() {
  ensureDaily(); ensureWeekly();
  const W = missionTab === 'w', L = W ? SAVE.weekly.list : SAVE.daily.list;
  for (const b of document.querySelectorAll('[data-mt]')) b.setAttribute('aria-pressed', String(b.dataset.mt === missionTab));
  achScan(); const nA = achReady(); $('[data-mt="a"]').textContent = nA ? `Logros (${nA})` : 'Logros';
  $('#ach-bar').hidden = missionTab !== 'a';
  if (missionTab === 'a') { buildAchs(); return; }
  $('#mission-sub').textContent = W ? `${WEEKLY_N} misiones grandes cada semana. Cada una da ${ECON_W.gold} de oro, ${ECON_W.gems} gemas y ${PASS.xpWeekly} puntos de pase. Se renuevan en ${untilStr(true)}.` : ECON.mission[1] > 0 ? `${DAILY_N} misiones nuevas cada día. Cada una da ${ECON.mission[0]} de oro, ${ECON.mission[1]} gemas y ${PASS.xpDaily} puntos de pase. Se renuevan en ${untilStr(false)}.` : `${DAILY_N} misiones nuevas cada día. Cada una da ${ECON.mission[0]} de oro y ${PASS.xpDaily} puntos de pase. Se renuevan en ${untilStr(false)}.`;
  const rw = W ? [ECON_W.gold, ECON_W.gems, PASS.xpWeekly] : [ECON.mission[0], ECON.mission[1], PASS.xpDaily];
  $('#mission-list').innerHTML = L.map((m, i) => {
    const M = mDef(m, W), done = m.prog >= M.goal, RR = M.r || rw;
    return `<div class="mission${m.claimed ? ' done' : ''}${mFija(m, W) ? ' fija' : ''}"><div>${M.tit ? `<b>${M.tit}</b><span class="ach-txt">${mText(m, M)}</span>` : `<b>${mText(m, M)}</b>`}<div class="xpbar"><i style="width:${(m.prog / M.goal) * 100}%"></i><span>${fmt(m.prog)} / ${fmt(M.goal)}</span></div></div><button class="btn-up" data-claim="${i}" ${done && !m.claimed ? '' : 'disabled'}>${m.claimed ? 'HECHA' : 'COBRAR'}<small>${COIN_SVG}${RR[0]}${RR[1] > 0 ? ` ${GEM_SVG}${RR[1]}` : ''}</small><small>+${RR[2]} pase</small></button></div>`;
  }).join('');
  if (!W && RETOS.trasMisiones) RETOS.trasMisiones(L);
  if (W && RETOS.trasSemanales) RETOS.trasSemanales(L);
  for (const b of document.querySelectorAll('[data-claim]')) b.onclick = () => {
    const m = L[+b.dataset.claim], Mx = mDef(m, W); if (m.claimed || m.prog < Mx.goal) return;
    const RR = Mx.r || rw;
    m.claimed = true; ECO.ganar('mision', { gold: RR[0], gems: RR[1] }, { tipo: 'mision', periodo: W ? 'w' : 'd', id: m.id });
    const up = addPassXp(RR[2]); if (!W) missionEvent('dailydone', 1); else stat('weekdone', 1);
    if (Mx.alCobrar) missionEvent(Mx.alCobrar, 1);
    saveGame(); play('crown'); updateWallets(); buildMissions();
    toast(up ? `¡Pase de batalla: nivel ${passLevel()}!` : `+${RR[2]} puntos de pase`);
  };
}
function openMissions(tab) { if (tab) missionTab = tab; updateWallets(); show('scr-missions'); buildMissions(); $('#mission-list').scrollTop = 0; }


/* =========================================================
   LOGROS: familias por niveles (I, II, III…). Cada nivel es un logro y da gemas una sola vez.
   ========================================================= */
const ACH_CATS = RETOS.categorias || [['all', 'Todos'], ['b', 'Batallas'], ['f', 'Facciones'], ['c', 'Cartas'], ['k', 'Campaña'], ['e', 'Enemigos'], ['g', 'Gashapón'], ['d', 'Constancia'], ['s', 'Secretos']];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const ACHF = [];
// id, categoría, de dónde sale el progreso (una estadística o una función), metas, gemas de cada meta,
// nombre (o uno por nivel), texto de la meta, broma y pista (logros secretos)
function fam(id, cat, src, goals, gems, name, txt, joke, hint) {
  const f = { id, cat, goals, gems: gems.map(g => Math.max(1, Math.round(g * (ECON.logrosGemas == null ? 1 : ECON.logrosGemas)))), txt, joke, hint };   // ECON.logrosGemas (ajustes.js): la fracción que dan de verdad
  if (typeof src === 'function') f.prog = src; else f.ev = src;
  if (Array.isArray(name)) f.names = name; else f.name = name;
  ACHF.push(f); return f;
}
const veces = (g, uno, varias) => (g === 1 ? uno : varias.replace('{n}', fmt(g)));
RETOS.logros(fam, veces);   // los logros de este juego
const achName = (f, i) => (f.names ? f.names[i] : f.goals.length > 1 ? `${f.name} ${ROMAN[i]}` : f.name);
const achJoke = (f, i) => (typeof f.joke === 'function' ? f.joke(f.goals[i]) : Array.isArray(f.joke) ? f.joke[i] : f.joke || '');
const achProgF = f => (f.prog ? f.prog() : SAVE.stats[f.ev] || 0);
const popc = b => { let n = 0; while (b) { n += b & 1; b >>>= 1; } return n; };
let achNew = 0, achNewName = '', achT = 0, achScanT = 0;
// apunta una estadística (lo que cuentan los logros). Los logros se revisan un momento después, todos de una vez
function stat(ev, n) { if (!n || (RETOS.noCuenta && RETOS.noCuenta())) return; SAVE.stats[ev] = (SAVE.stats[ev] || 0) + n; achSoon(); }
function achSoon() { if (!achScanT) achScanT = setTimeout(() => { achScanT = 0; achScan(); }, 0); }
function achScan() {   // marca los niveles conseguidos (se quedan aunque luego bajes) y avisa con un solo mensaje
  if (RETOS.antesDeRevisar) RETOS.antesDeRevisar();
  for (const f of ACHF) {
    const p = achProgF(f), R0 = SAVE.achR[f.id] || 0; let R = R0;
    for (let i = 0; i < f.goals.length; i++) if (p >= f.goals[i]) R |= 1 << i;
    if (R === R0) continue;
    SAVE.achR[f.id] = R; const nw = R & ~R0 & ~(SAVE.achC[f.id] || 0);
    for (let i = 0; i < f.goals.length; i++) if (nw & (1 << i)) { achNew++; achNewName = achName(f, i); }
  }
  if (achNew && !achT) achT = setTimeout(achToast, 700);
}
function achToast() {
  achT = 0; if (!achNew) return;
  const n = achNew; achNew = 0;
  if (!$('#scr-missions').hidden && missionTab === 'a') { buildMissions(); return; }   // ya los estás viendo
  toast(n > 1 ? `¡${fmt(n)} logros nuevos! Cóbralos en Misiones` : `¡Logro: ${achNewName}! Cóbralo en Misiones`, true); play('crown');
  if (!$('#scr-title').hidden) updateBadges();
}
const achReady = () => { let r = 0; if (!SAVE.achR) return 0; for (const f of ACHF) r += popc((SAVE.achR[f.id] || 0) & ~(SAVE.achC[f.id] || 0)); return r; };
function achTotals() {
  const T = { n: 0, g: 0, N: 0, Gt: 0, ready: 0, rg: 0 };
  const AC0 = SAVE.achC || {}, AR0 = SAVE.achR || {};   // una partida guardada antigua puede no tenerlos todavía
  for (const f of ACHF) { const C = AC0[f.id] || 0, R = AR0[f.id] || 0; f.goals.forEach((x, i) => { T.N++; T.Gt += f.gems[i]; if (C & (1 << i)) { T.n++; T.g += f.gems[i]; } else if (R & (1 << i)) { T.ready++; T.rg += f.gems[i]; } }); }
  return T;
}
function achClaim(list) {   // cobra todos los niveles conseguidos de estas familias
  let n = 0, g = 0, last = ''; const claves = [];
  for (const f of list) {
    const C = SAVE.achC[f.id] || 0, R = SAVE.achR[f.id] || 0, nw = R & ~C; if (!nw) continue;
    f.goals.forEach((x, i) => { if (nw & (1 << i)) { n++; g += f.gems[i]; last = achName(f, i); claves.push(f.id + ':' + i); } }); SAVE.achC[f.id] = C | R;
  }
  if (!n) return 0;
  ECO.ganar('premio', { gems: g }, { tipo: 'logros', claves }); saveGame(); play('crown'); updateWallets(); updateBadges(); buildMissions();
  toast(n > 1 ? `+${fmt(g)} gemas por ${fmt(n)} logros` : `+${fmt(g)} gemas por «${last}»`, true);
  return g;
}
let achCat = 'all';
function achRowData(f) {
  const C = SAVE.achC[f.id] || 0, R = SAVE.achR[f.id] || 0, n = f.goals.length;
  let ready = 0, gems = 0, cur = -1, nc = 0;
  for (let i = 0; i < n; i++) { if (C & (1 << i)) nc++; else { if (cur < 0) cur = i; if (R & (1 << i)) { ready++; gems += f.gems[i]; } } }
  const i = cur < 0 ? n - 1 : cur, p = achProgF(f);
  return { f, p, i, ready, gems, nc, n, done: cur < 0, hidden: !!f.hint && !R, lk: !!f.fac && !isUnlocked(f.fac), fr: cur < 0 ? 2 : Math.min(1, p / f.goals[i]) };
}

;
// Fans Of · PASES: el pase de temporada (todos los juegos) y el pase PvP (solo el juego que lo trae). Cada uno con dos pistas:
// la gratis y la de pago (de prueba: no cobra nada). Va después de core/js/retos.js.
// Los DATOS son de cada juego (opcionales; sin ellos sale el pase de siempre, de 30 niveles):
//   RETOS.pase    = { id, name, levels, xpPer, eur, gemas, xpWin, xpLose, xpDaily, xpWeekly, fin: 'AAAA-MM-DD', capitulos: [{ hasta, tit, txt }], premio(pista, nivel) }
//   RETOS.pasePvp = lo mismo para el PvP (sus puntos solo llegan de partidas PvP en línea).
// gemas: lo que cuesta la pista de pago con las dos monedas (PLAN-MONEDAS.md: el pase se paga en moneda comprada; eur queda para la tienda con dinero real).
// id: cambia en cada temporada; con un id nuevo todos empiezan de cero y la pista de pago se vuelve a comprar (el servidor lleva lo mismo).
// Un premio es { gold } | { gems } | { tickets } | { item } | { marco } | { titulo } (estos dos van al armario: core/js/armario.js).
'use strict';
const PASS = Object.assign({ name: 'Temporada 1: La Gran Compra', sub: 'Dura hasta que Microblizz la cierre', levels: 30, xpPer: 400, eur: 4.99, gemas: 500, xpWin: 100, xpLose: 40, xpDaily: 60, xpWeekly: 250 }, RETOS.pase || {});
const PASS_Q = 0.9;   // los objetos del pase salen siempre con calidad Excelente
const PASS_PVP = RETOS.pasePvp ? Object.assign({ name: 'Pase PvP', levels: 30, xpPer: 300, eur: 2.99, gemas: 300, xpWin: 100, xpLose: 40 }, RETOS.pasePvp) : null;
// t: el de temporada · p: el de PvP. k: dónde se guarda · ev: el evento con el que el servidor comprueba el cobro
const PASES = { t: { C: PASS, k: 'pass', ev: 'pase', compra: 'compra-pase', evCompra: 'pase-premium', pago: 'EJECUTIVO', nombrePago: 'Pase Ejecutivo', corto: 'Ejecutivo', clase: 'pt-t' } };
if (PASS_PVP) PASES.p = { C: PASS_PVP, k: 'passPvp', ev: 'pase-pvp', compra: 'compra-pase-pvp', evCompra: 'pase-pvp-premium', pago: 'PASE DEL PASE', nombrePago: 'Pase del Pase', corto: 'Pase del Pase', clase: 'pt-p' };
let passTab = 't';
// candado que se ve sobre fondo oscuro (el arco claro con su contorno)
const CANDADO_SVG = '<svg viewBox="0 0 16 18" aria-hidden="true"><path d="M4.6 8V5.6a3.4 3.4 0 0 1 6.8 0V8" stroke="#20102c" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M4.6 8V5.6a3.4 3.4 0 0 1 6.8 0V8" stroke="#e7dcf7" stroke-width="1.6" fill="none" stroke-linecap="round"/><rect x="2.2" y="7.6" width="11.6" height="9" rx="2" fill="#ffcb3d" stroke="#20102c" stroke-width="1.5"/><circle cx="8" cy="11.4" r="1.3" fill="#20102c"/><rect x="7.4" y="11.6" width="1.2" height="2.6" rx=".6" fill="#20102c"/></svg>';

// el pase de siempre (para los juegos que no traen el suyo)
function passRewardBase(track, i) {
  if (track === 'free') {
    if (i === PASS.levels) return { item: 'diploma' };
    if (i % 10 === 0) return { tickets: 1 };
    if (i % 3 === 0) return { gems: 15 };
    return { gold: 150 };
  }
  if (i === PASS.levels) return { item: 'corbata_ceo' };
  if (i % 5 === 0) return { tickets: 2 };
  if (i % 2 === 0) return { gems: 30 };
  return { gold: 400 };
}
const pRewardBruto = (p, track, i) => (PASES[p].C.premio ? PASES[p].C.premio(track, i) : p === 't' ? passRewardBase(track, i) : { gold: 0 });
// Con las dos monedas (PLAN-MONEDAS.md) la pista de pago se compra con gemas, así que no puede dar oro ni tiradas (sería comprada → ganada y comprada → azar):
// el oro pasa a gemas al precio del cambio y cada tirada vale lo que cuesta en oro, también en gemas, y de eso solo el % de MONEDAS.pasePct (para encadenar un pase tras otro
// sin que sobren gemas). El servidor hace la misma cuenta (servidor/48-cambio-oro-gemas.sql y 49-pase-ajustado.sql).
function pReward(p, track, i) {
  const r = pRewardBruto(p, track, i);
  if (track !== 'paid' || !MONEDAS.activo() || !(r.gold || r.tickets)) return r;
  const c = MONEDAS.conf(), conv = Math.floor((r.gold || 0) / c.cambio) + (r.tickets || 0) * Math.floor(ECON.pull * c.ratio / c.cambio), gemas = Math.floor(conv * MONEDAS.pasePct(p) / 100);   // % de la fila monedas: la pista se queda cerca del precio
  const o = Object.assign({}, r, { gems: (r.gems || 0) + gemas }); delete o.gold; delete o.tickets; return o;
}
const passReward = (track, i) => pRewardBruto('t', track, i);   // herramientas/datos.html la usa para subir el pase al servidor (lo bruto: el servidor convierte igual que pReward)

// lo guardado de un pase; si la temporada es otra, se empieza de cero
function pSave(p) {
  const P = PASES[p], C = P.C; let S = SAVE[P.k];
  if (!S || typeof S !== 'object' || (C.id && S.id !== C.id)) S = SAVE[P.k] = { xp: 0, prem: false, free: [], paid: [] };
  if (C.id) S.id = C.id;
  if (!Array.isArray(S.free)) S.free = [];
  if (!Array.isArray(S.paid)) S.paid = [];
  if (typeof S.xp !== 'number') S.xp = 0;
  return S;
}
for (const p in PASES) pSave(p);
const pLevel = p => Math.min(PASES[p].C.levels, Math.floor(pSave(p).xp / PASES[p].C.xpPer));
const hoyISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const pFin = p => !!(PASES[p].C.fin && hoyISO() > PASES[p].C.fin);
const pDias = p => (PASES[p].C.fin ? Math.max(0, Math.ceil((new Date(PASES[p].C.fin + 'T23:59:59') - Date.now()) / 86400000)) : null);
function pAddXp(p, n) {
  if (pFin(p) || !n) return 0;
  const C = PASES[p].C, S = pSave(p), before = pLevel(p);
  S.xp = Math.min(C.levels * C.xpPer, S.xp + n);
  return pLevel(p) - before;
}
const pReady = (p, track, i) => { const S = pSave(p); return i <= pLevel(p) && !S[track === 'free' ? 'free' : 'paid'].includes(i) && (track === 'free' || S.prem); };
function pClaimable(p) { let n = 0; for (let i = 1; i <= pLevel(p); i++) { if (pReady(p, 'free', i)) n++; if (pReady(p, 'paid', i)) n++; } return n; }
function pClaim(p, track, i) {
  if (!pReady(p, track, i)) return false;
  const r = pReward(p, track, i), pista = track === 'free' ? 'free' : 'paid';
  giveReward(r, { tipo: PASES[p].ev, pista, nivel: i }); pSave(p)[pista].push(i);
  return r;
}
// lo que usaban los juegos antes de que hubiera dos pases (todo del de temporada, salvo los avisos, que cuentan los dos)
const passLevel = () => pLevel('t');
const addPassXp = n => pAddXp('t', n);
const passReady = (track, i) => pReady('t', track, i);
const claimPass = (track, i) => pClaim('t', track, i);
const passClaimable = () => Object.keys(PASES).reduce((a, p) => a + pClaimable(p), 0);

/* ---------- premios: dar, enseñar y contar ---------- */
function rewardHtml(r) {
  if (r.gold) return `${COIN_SVG}${fmt(r.gold)}`;
  if (r.gems) return `${GEM_SVG}${fmt(r.gems)}`;
  if (r.tickets) return `${TICKET_SVG}${r.tickets} ${r.tickets > 1 ? 'tiradas' : 'tirada'}`;
  if (r.item) return `<span class="itm">${ITEMS[r.item].name}</span>`;
  if (r.marco && typeof marcoDef === 'function' && marcoDef(r.marco)) return `<span class="itm">Marco ${marcoDef(r.marco).name}</span>`;
  if (r.titulo && typeof tituloDef === 'function' && tituloDef(r.titulo)) return `<span class="itm">«${tituloDef(r.titulo).name}»</span>`;
  if ((r.frase || r.emote) && typeof fraseDef === 'function' && fraseDef(r)) return `<span class="itm">${r.frase ? '«' + tr(fraseDef(r).t) + '»' : tr(fraseDef(r).name)}</span>`;
  return '';
}
const rewardTxt = r => (r.gold ? `${fmt(r.gold)} de oro` : r.gems ? `${fmt(r.gems)} gemas` : r.tickets ? `${r.tickets} ${r.tickets > 1 ? 'tiradas gratis' : 'tirada gratis'} del gashapón`
  : r.item ? ITEMS[r.item].name : r.marco && typeof marcoDef === 'function' && marcoDef(r.marco) ? `el marco ${marcoDef(r.marco).name}` : r.titulo && typeof tituloDef === 'function' && tituloDef(r.titulo) ? `el título «${tituloDef(r.titulo).name}»` : (r.frase || r.emote) && typeof fraseNombre === 'function' ? fraseNombre(r) : '');
function giveReward(r, evento) {
  const clave = ECO.ganar('premio', r, evento);
  if (r.item) { const it = addCopy('eq', r.item, Array.from({ length: Math.max(1, ITEMS[r.item].st.length) }, () => PASS_Q)); if (clave && evento && evento.tipo === 'pase') it.pend = clave; }   // el servidor crea la de verdad (copiasDelServidor)
  if (r.marco && typeof darLook === 'function') darLook('marco', r.marco);
  if (r.titulo && typeof darLook === 'function') darLook('titulo', r.titulo);
  if (r.frase && typeof darLook === 'function') darLook('frase', r.frase);
  if (r.emote && typeof darLook === 'function') darLook('emote', r.emote);
}
const esLook = r => !!(r && (r.marco || r.titulo || r.frase || r.emote));

/* =========================================================
   PANTALLA: pestañas (si hay pase PvP), la tarjeta de arriba y la lista de niveles con sus capítulos y sus hitos
   ========================================================= */
const diasTxt = n => (n <= 0 ? 'termina hoy' : n === 1 ? 'termina mañana' : `termina en ${n} días`);
const esHito = i => i % 5 === 0;
const esGordo = r => !!(r && (r.marco || r.titulo || r.frase || r.emote || r.item || r.tickets));   // un premio que no es oro ni gemas
const ESTRELLA_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.6l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.5l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z" fill="#ffcb3d" stroke="#20102c" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.6 7.6l1.4-3" stroke="#fff6c8" stroke-width="1.4" stroke-linecap="round"/></svg>';
// lo que cuesta de premio en una casilla: los hitos con dibujo (marco) o con el título en su color
function passCelda(p, track, i) {
  const S = pSave(p), lv = pLevel(p), r = pReward(p, track, i), pista = track === 'free' ? 'free' : 'paid';
  const got = S[pista].includes(i), ready = pReady(p, track, i), cerrada = track === 'paid' && !S.prem;
  const D = r.marco && typeof marcoDef === 'function' ? marcoDef(r.marco) : r.titulo && typeof tituloDef === 'function' ? tituloDef(r.titulo) : (r.frase || r.emote) && typeof fraseDef === 'function' ? fraseDef(r) : null;
  const gordo = esHito(i) && esGordo(r);
  const cls = 'pr-cell' + (track === 'paid' ? ' prem' : '') + (gordo ? ' hito' : '') + (D ? ' look' : '') + (got ? ' done' : ready ? ' ready' : i > lv || cerrada ? ' locked' : '');
  const st = D ? ` style="--rc:${rarColor(D.rar)};--rd:${rarColor(D.rar, 2)}"` : '';
  let dentro;
  if (r.marco && D) dentro = `<canvas class="pr-mk" data-mk="${r.marco}" aria-hidden="true"></canvas><span class="pr-lbl"><small>MARCO</small><b>${esc(D.name)}</b></span>`;
  else if (r.titulo && D) dentro = `<span class="pr-lbl"><small>TÍTULO</small>${tituloHtml(r.titulo)}</span>`;
  else if ((r.frase || r.emote) && typeof fraseCelda === 'function' && fraseCelda(r)) dentro = fraseCelda(r);
  else if (r.item) dentro = `<span class="pr-lbl"><small>OBJETO EXCLUSIVO</small><b>${esc(ITEMS[r.item].name)}</b></span>`;
  else dentro = `<span class="pr-val">${rewardHtml(r)}</span>`;
  const marca = gordo && ready ? '<span class="pr-go">¡COBRAR!</span>' : got ? '<span class="pr-ok" aria-label="Cobrado">✓</span>' : cerrada ? `<span class="pr-lk">${CANDADO_SVG}</span>` : '';
  return `<button class="${cls}"${st} data-pc="${track}:${i}" ${ready ? '' : 'tabindex="-1"'}>${gordo ? `<i class="pr-rib">${ESTRELLA_SVG}</i>` : ''}${dentro}${marca}</button>`;
}
// el próximo hito con premio para el armario: para animar a seguir
function passProximo(p) {
  const C = PASES[p].C, lv = pLevel(p);
  for (let i = lv + 1; i <= C.levels; i++) for (const tr of ['free', 'paid']) { const r = pReward(p, tr, i); if (r.marco || r.titulo || r.item) return { i, r, tr }; }   // los hitos (las frases no cuentan como premio gordo)
  return null;
}
function buildPass() {
  if (!PASES[passTab]) passTab = 't';
  const p = passTab, P = PASES[p], C = P.C, S = pSave(p), lv = pLevel(p), into = S.xp - lv * C.xpPer, maxed = lv >= C.levels, fin = pFin(p), nClaim = pClaimable(p);
  const cols = document.querySelector('.pass-cols'); if (cols) cols.hidden = true;   // los encabezados van ahora dentro de la lista
  const tabs = PASES.p ? `<div class="pass-tabs">${Object.keys(PASES).map(k => { const n = pClaimable(k); return `<button class="pass-tab ${PASES[k].clase}" data-pt="${k}" aria-pressed="${k === p}">${k === 't' ? 'TEMPORADA' : 'PVP'}${n ? `<i class="pt-dot ol">${n}</i>` : ''}</button>`; }).join('')}</div>` : '';
  const dias = pDias(p);
  const sub = fin ? 'La temporada ha terminado: cobra lo que te falte.' : dias != null ? `${C.levels} niveles · ${diasTxt(dias)}` : C.sub || '';
  const pr = passProximo(p);
  const prox = pr && !fin ? `<div class="ph-next"><span>Próximo premio gordo: <b>nivel ${pr.i}</b>${pr.tr === 'paid' ? ` (${P.nombrePago})` : ''}</span><em>${rewardHtml(pr.r)}</em></div>` : '';
  const reglas = p === 'p' ? `<div class="ph-reglas"><span>Partida PvP <b>+${C.xpLose}</b></span><span>Ganar <b>+${C.xpWin}</b></span><span class="ph-limpio">Juego limpio: aquí todo es para lucirse</span></div>` : '';
  $('#pass-top').className = 'pass-top pass-hero ' + P.clase;
  $('#pass-top').innerHTML = tabs + `<div class="ph-main"><div class="ph-lvl ol"><small>NIVEL</small>${lv}</div><div class="ph-name"><b class="ol">${esc(C.name)}</b><small>${sub}${S.prem ? ` · <span class="ph-vip">${P.nombrePago} ✓</span>` : ''}</small></div></div>
    <div class="xpbar ph-bar"><i style="width:${maxed ? 100 : (into / C.xpPer) * 100}%"></i><span>${maxed ? '¡PASE COMPLETADO!' : `${fmt(into)} / ${fmt(C.xpPer)} puntos para el nivel ${lv + 1}`}</span></div>${reglas}${prox}
    <div class="pass-actions"><button class="btn-vip ol" id="btn-buy-pass" ${S.prem ? 'disabled' : ''}>${S.prem ? P.pago + ' ✓' : `${P.pago} <small>${MONEDAS.activo() ? `${GEM_SVG}${fmt(C.gemas || 0)}` : eur(C.eur)}</small>`}</button><button class="btn-up" id="btn-claim-all" ${nClaim ? '' : 'disabled'}>COBRAR TODO${nClaim ? ` (${nClaim})` : ''}</button></div>`;
  // la lista: encabezado fijo, capítulos y niveles
  let rows = `<div class="pass-head ${P.clase}"><span></span><span class="ol">GRATIS</span><span class="ol">${P.pago}</span></div>`;
  const caps = C.capitulos || []; let desde = 1;
  for (let i = 1; i <= C.levels; i++) {
    const ci = caps.findIndex((c, k) => i === (k ? caps[k - 1].hasta + 1 : 1));
    if (ci >= 0) {
      const K = caps[ci], ini = ci ? caps[ci - 1].hasta + 1 : 1, est = lv >= K.hasta ? 'hecho' : lv >= ini - 1 ? 'ahora' : 'luego';
      rows += `<div class="pass-cap ${est}"><span class="pc-n ol">CAPÍTULO ${ci + 1}</span><b class="ol">${esc(K.tit)}</b><small>${esc(K.txt)}</small><i>${est === 'hecho' ? 'Completado ✓' : `Niveles ${ini} a ${K.hasta}`}</i></div>`;
      desde = ini;
    }
    rows += `<div class="pass-row${i <= lv ? ' reached' : ''}${i === lv + 1 && !fin ? ' cur' : ''}${esHito(i) && (esGordo(pReward(p, 'free', i)) || esGordo(pReward(p, 'paid', i))) ? ' hito' : ''}" data-row="${i}"><div class="pr-n ol">${i}</div>${passCelda(p, 'free', i)}${passCelda(p, 'paid', i)}</div>`;
  }
  const list = $('#pass-list'); list.innerHTML = rows; list.className = 'scroll-list pass-list ' + P.clase;
  if (typeof pintaAvatar === 'function') for (const cv of list.querySelectorAll('canvas[data-mk]')) pintaAvatar(cv, 46, cv.dataset.mk, avatarOf());
  if (typeof pintaEmotes === 'function') pintaEmotes(list);
  list.querySelectorAll('[data-pc]').forEach(b => { b.onclick = () => {
    const [tr, i] = b.dataset.pc.split(':'); const r = pClaim(p, tr, +i);
    if (!r) { if (tr === 'paid' && !pSave(p).prem) buyPass(p); else if (+i > pLevel(p)) { play('deny'); toast(`Llega al nivel ${i} para cobrarlo`); } return; }
    saveGame(); play('crown'); updateWallets(); buildPass(); updateBadges();
    if (esLook(r) && typeof lookPremioBox === 'function') lookPremioBox(r); else toast('Has cobrado: ' + rewardTxt(r), true);
  }; });
  $('#btn-buy-pass').onclick = () => buyPass(p);
  $('#btn-claim-all').onclick = () => {
    let n = 0; const looks = [];
    for (let i = 1; i <= pLevel(p); i++) for (const tr of ['free', 'paid']) { const r = pClaim(p, tr, i); if (r) { n++; if (esLook(r)) looks.push(r); } }
    if (!n) return;
    saveGame(); play('win'); updateWallets(); buildPass(); updateBadges();
    if (looks.length && typeof lookPremioBox === 'function') lookPremioBox(looks[looks.length - 1], looks.length);
    else toast(`¡${n} recompensas cobradas!`, true);
  };
  for (const b of document.querySelectorAll('[data-pt]')) b.onclick = () => { if (passTab === b.dataset.pt) return; passTab = b.dataset.pt; play('select'); buildPass(); };
  // se baja hasta lo primero que puedas cobrar (o hasta tu nivel), con su capítulo si está cerca
  const listo = list.querySelector('.pr-cell.ready'), cur = (listo && listo.closest('.pass-row')) || list.querySelector(`[data-row="${Math.max(1, Math.min(C.levels, lv + 1))}"]`), cap = cur && [...list.querySelectorAll('.pass-cap')].filter(k => k.offsetTop <= cur.offsetTop).pop(), head = list.querySelector('.pass-head');
  if (cur) { const hh = head ? head.offsetHeight : 0; let y = cur.offsetTop - list.offsetTop - hh - 140; if (cap && cur.offsetTop - cap.offsetTop < 330) y = cap.offsetTop - list.offsetTop - hh - 6; list.scrollTop = Math.max(0, y); }
}
function buyPass(p = passTab) {
  const P = PASES[p], C = P.C, S = pSave(p); if (S.prem) return;
  let nM = 0, nT = 0; for (let i = 1; i <= C.levels; i++) { const r = pReward(p, 'paid', i); if (r.marco) nM++; if (r.titulo) nT++; }
  const extra = (nM ? `${nM} ${nM > 1 ? 'marcos' : 'marco'}` : '') + (nM && nT ? ' y ' : '') + (nT ? `${nT} ${nT > 1 ? 'títulos' : 'título'}` : '');
  const txt = p === 'p'
    ? `El <b>Pase del Pase</b>: porque un pase solo no bastaba. ${extra ? `<b>${extra}</b> para presumir en el PvP, ` : ''}más oro y gemas. No da ninguna ventaja en la partida.`
    : `Desbloquea la pista Ejecutiva de la ${esc(C.name)}: más oro, gemas, tiradas gratis${extra ? `, <b>${extra}</b>` : ''} y la <b>Corbata del CEO</b>, exclusiva.`;
  if (MONEDAS.activo()) {   // con las dos monedas el pase se paga en gemas (el servidor las cobra al apuntar el evento, servidor/47-monedas-rumble.sql)
    const precio = C.gemas || 0;
    confirmBox(P.nombrePago.toUpperCase(), `${txt}<span class="big">${GEM_SVG} ${fmt(precio)}</span><small>Se paga con gemas${C.id ? ' y vale para esta temporada' : ''}. Las gemas se compran en la tienda y caen poco a poco jugando.</small>`, 'COMPRAR', () => {
      if (SAVE.gems < precio) { play('deny'); confirmBox('FALTAN GEMAS', `Te faltan <b>${fmt(precio - SAVE.gems)} gemas</b>.<small>Se compran en la tienda y caen poco a poco jugando.</small>`, 'IR A LA TIENDA', () => openShop('gems')); return; }
      S.prem = true; ECO.gastar(P.compra, { gems: precio }, { tipo: P.evCompra }); saveGame(); play('win'); updateWallets(); buildPass(); updateBadges();
      toast(p === 'p' ? '¡Ya tienes el Pase del Pase!' : '¡Ya eres Ejecutivo!', true);
    });
    return;
  }
  confirmBox(P.nombrePago.toUpperCase(), `${txt}<span class="big">${eur(C.eur)}</span><small>Versión de prueba: no se cobra nada.${C.id ? ' Vale para esta temporada.' : ''}</small>`, 'COMPRAR', () => {
    S.prem = true; ECO.ganar(P.compra, {}, { tipo: P.evCompra }); saveGame(); play('win'); updateWallets(); buildPass(); updateBadges();
    toast(p === 'p' ? '¡Ya tienes el Pase del Pase! (sin cobrar nada)' : '¡Ya eres Ejecutivo! (sin cobrar nada)', true);
  });
}
function openPass(tab) { if (tab && PASES[tab]) passTab = tab; updateWallets(); show('scr-pass'); buildPass(); }
// al acabar una partida: puntos de pase por jugar. Devuelve el trocito que se enseña en la pantalla del final
function passMatch(win) {
  const xp = win ? PASS.xpWin : PASS.xpLose, up = addPassXp(xp);
  return `<div class="rw-xp">Pase de batalla: +${xp} puntos${up ? ` · ¡NIVEL ${passLevel()}!` : ''}</div>`;
}
// de dónde sale un marco o un título (lo pregunta el armario)
function paseOrigen(t, id) {
  for (const p in PASES) for (let i = 1; i <= PASES[p].C.levels; i++) for (const tr of ['free', 'paid']) {
    const r = pReward(p, tr, i); if (r[t] !== id) continue;
    const quien = tr === 'paid' ? PASES[p].corto : p === 'p' ? 'Pase PvP' : 'Temporada';
    return `${quien} · nivel ${i}`;
  }
  return '';
}
