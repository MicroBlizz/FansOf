// Fans of Pop · RAID, la PELEA contra el jefe CEO a pantalla completa (adaptador de pantalla, tarea 488, nodo n4; opción C del boceto que
// eligió Pepins el 30-11-2026). Tras el flag 'raid-jefe': cuando el CEO baja a pelear, el tablero se oscurece y el CEO ocupa casi toda la
// ventana; entra cayendo con foco, temblor y el rótulo «¡EL CEO BAJA EN PERSONA!»; cambia en sus 3 fases (PP_RAID_PELEA.fase), cada golpe
// saca un número grande y monedas, los golpes de los demás jugadores llegan desde los lados y al vencerle cae K.O. con lluvia de monedas.
// · enPelea(r): ¿se pinta la pelea? · sitio(r, v) → { x, y, tam } del CEO grande (o null) · pinta(c, r, v, dt, imagen)
// · golpe(r, px, py, dano): lo llama PP_RAID_SUCESOS tras un golpe tuyo que ha valido. Las poses de Yoshi (sl-ceo-<pose>) se cargan aquí;
//   mientras no estén, sale el CEO de siempre con el color de su fase.
// · Tarea 525: al subir de fase, destello, temblor, rótulo, sonido y frase del CEO; en la pelea suena la canción del CEO de Rumble
//   ('boss6'), más deprisa en la fase 3, y al acabar vuelve la de la raid (sinPelea, lo llama la pantalla).
'use strict';
const PP_RAID_PELEA_VISTA = (() => {
  const ANCHO = 540, CAE_S = 0.9, ROTULO = [0.55, 2.5], FOCO_S = 2.6, KO_S = 0.8;
  const POSES = Object.freeze(['sl-ceo-pelea', 'sl-ceo-sinchaqueta', 'sl-ceo-llora', 'sl-ceo-ko']);
  const BRILLO = Object.freeze([null, 'rgba(255, 122, 42, 0.55)', 'rgba(255, 42, 80, 0.7)']);   // el aura de cada fase
  const ROTULO_FASE = Object.freeze({ 2: '¡SE QUITA LA CHAQUETA!', 3: '¡ESTÁ LLORANDO!' }), DESTELLO_S = 0.35;
  const MUSICA = 'boss6', PRISA = 1.18;   // la canción del CEO en Rumble; la prisa, la de Rumble en la fase 2 de sus jefes
  const estados = new WeakMap();   // por raid abierta: { t, ko, vistos, mios }
  const poses = {};

  const activa = () => NUCLEO.flag('raid-jefe', 'Pop: pelea contra el jefe CEO de la raid a pantalla completa, con ataques, punto débil y golpe de equipo (tarea 488)', false);
  const enPelea = r => !!r && (r.humor === 'pelea' || r.humor === 'vencido') && activa();
  function cargaPoses() {
    for (const k of POSES) {
      if (k in poses) continue;
      poses[k] = null;
      const im = new Image();
      im.onload = () => { poses[k] = im; };
      const src = 'img-liso/' + k + '.png';
      im.src = typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src;   // con su huella o su ?v= (ADR 276); en los tests, sin core, tal cual
    }
  }
  function de(r) {
    let s = estados.get(r);
    if (!s) { s = { t: 0, ko: null, vistos: r.resumen ? r.resumen.jefe.golpes : 0, mios: 0 }; estados.set(r, s); cargaPoses(); }
    return s;
  }
  const sitio = (r, v) => (enPelea(r) ? { x: v.x + v.w / 2, y: v.y + v.h * 0.5, tam: Math.min(v.w * 0.8, v.h * 0.62) } : null);
  const faseDe = r => (r.resumen ? PP_RAID_PELEA.fase(r.resumen.jefe.vida, r.resumen.jefe.golpes, PP_CFG.raid.pelea) : 1);
  // la hora del servidor ahora mismo (ms), con el desfase que se ve en cada estado que llega: los ataques y el punto débil van con ella
  function horaSrv(r, s) {
    if (r.resumen && r.resumen.ahora !== s.ahoraVisto) { s.ahoraVisto = r.resumen.ahora; s.desfase = r.resumen.ahora - Date.now(); }
    return Date.now() + (s.desfase || 0);
  }
  const sale = (t, d) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t / d)), 3);   // de 0 a 1, frenando al final

  // un golpe tuyo que ha valido: número grande, monedas que saltan y un temblor más fuerte que el de antes
  function golpe(r, px, py, dano = 1) {
    if (!enPelea(r)) return false;
    const s = de(r);
    s.mios += dano;
    r.fx.flota('-' + dano, px + (Math.random() - 0.5) * 60, py - 50, dano > 1 ? '#ffd84a' : '#fff', dano > 1 ? 64 : 46);
    r.fx.lluvia(px, py, r.vista(), dano > 1 ? 8 : 2);
    r.fx.tiembla(dano > 1 ? 1 : 0.6);
    if (dano > 1) play('slam');   // el punto débil: un golpe pesado
    return true;
  }
  // un toque en el CEO antes de pegarle: si lo para un ataque (el maletín, una factura) se lo queda el ataque y no hay golpe
  // (devuelve 'bloquea'); si brilla el punto débil y le das en la corbata, 'debil' (vale por cfg.debil.vale); si no, null: un golpe normal
  function toca(r, px, py) {
    if (!enPelea(r) || r.humor !== 'pelea') return null;
    const s = de(r), ms = horaSrv(r, s), fase = faseDe(r), p = sitio(r, r.vista());
    if (PP_RAID_PELEA_ATAQUES.bloquea(r, px, py, ms, fase, p)) return 'bloquea';
    return PP_RAID_PELEA.debil(ms, PP_CFG.raid.pelea).activo && enDebil(p, px, py) ? 'debil' : null;
  }
  // el punto débil: la corbata del CEO
  const debilDe = p => ({ x: p.x, y: p.y + p.tam * 0.17, r: p.tam * 0.12 });
  const enDebil = (p, px, py) => { const d = debilDe(p); return Math.hypot(px - d.x, py - d.y) <= d.r * 1.25; };
  function pintaDebil(c, p, ms, fase) {
    const d = debilDe(p), t = performance.now() / 1000;
    if (!PP_RAID_PELEA.debil(ms, PP_CFG.raid.pelea).activo || PP_RAID_PELEA.escudo(ms, fase, PP_CFG.raid.pelea)) return;
    c.save();
    c.strokeStyle = '#ffd84a'; c.lineWidth = 7; c.shadowColor = '#ffd84a'; c.shadowBlur = 18;
    c.beginPath(); c.arc(d.x, d.y, d.r * (1 + Math.sin(t * 10) * 0.12), 0, Math.PI * 2); c.stroke();
    c.restore();
    ppTexto(c, tr('¡PUNTO DÉBIL!'), d.x, d.y + d.r + 30, 26, '#ffd84a', 'center', '#7a1030');
  }
  // la barra del GOLPE DE EQUIPO (la carga la lleva el servidor: golpes de todos en la ventana) y su estallido cuando sube `veces`
  function pintaEquipo(c, r, p, ms) {
    const e = r.resumen && r.resumen.jefe.equipo;
    if (!e) return;
    const k = PP_RAID_PELEA.cargaVisible({ carga: e.carga, desdeMs: e.desde }, ms, PP_CFG.raid.pelea);
    const w = 300, x = p.x - w / 2, y = p.y + p.tam * 0.55;
    c.fillStyle = '#3a1030'; c.beginPath(); c.roundRect(x, y, w, 30, 15); c.fill();
    if (k > 0) { c.fillStyle = '#22d6b4'; c.beginPath(); c.roundRect(x + 4, y + 4, (w - 8) * k, 22, 11); c.fill(); }
    ppTexto(c, tr('GOLPE DE EQUIPO'), p.x, y + 22, 18, '#fff', 'center', '#3a1030');
  }
  function miraEquipo(r, s, p) {
    const e = r.resumen && r.resumen.jefe.equipo;
    if (!e) return;
    if (s.veces === undefined) { s.veces = e.veces; return; }
    if (e.veces <= s.veces) return;
    s.veces = e.veces;
    const dano = Math.min(PP_CFG.raid.pelea.equipo.dano, Math.max(0, r.resumen.jefe.golpes - s.vistos - s.mios));   // lo que quitó de verdad
    s.mios += dano;   // esa vida no la cuenta como golpes de otros
    r.fx.flota(tr('¡GOLPE DE EQUIPO!'), p.x, p.y - p.tam * 0.45, '#4ff0cf', 54);
    r.fx.flota('-' + dano, p.x, p.y, '#ffd84a', 90);
    r.fx.lluvia(p.x, p.y, r.vista(), 40);
    r.fx.tiembla(1.8);
    play('boom');
    ppVibra(80);
  }
  // vida que le has quitado tú sin golpe (el martillo o la superbomba contra el jefe): que no salga como de otros
  function tuyo(r, n) { if (enPelea(r)) de(r).mios += n; }
  // los golpes de los demás (lo que ha bajado su vida y no has hecho tú): un número que entra por un lado
  function ajenos(r, s, v) {
    const ahora = r.resumen.jefe.golpes, otros = ahora - s.vistos - s.mios;
    s.vistos = ahora; s.mios = 0;
    if (otros <= 0 || s.ko !== null) return;
    const izq = Math.random() < 0.5;
    r.fx.flota(tr('Equipo') + ' -' + otros, izq ? v.x + 70 : v.x + v.w - 70, v.y + v.h * (0.3 + Math.random() * 0.4), '#4ff0cf', 30);
  }

  function telon(c, v, s) {
    c.fillStyle = `rgba(28, 6, 30, ${0.8 * sale(s.t, 0.6)})`;
    c.fillRect(0, 0, ANCHO, PP_V.H);
    if (s.t >= FOCO_S) return;
    const a = 1 - Math.max(0, s.t - FOCO_S + 0.6) / 0.6;
    const g = c.createRadialGradient(v.x + v.w / 2, v.y + v.h * 0.5, 20, v.x + v.w / 2, v.y + v.h * 0.5, v.w * 0.6);
    g.addColorStop(0, `rgba(255, 240, 190, ${0.5 * a})`); g.addColorStop(1, 'rgba(255, 240, 190, 0)');
    c.fillStyle = g; c.fillRect(0, 0, ANCHO, PP_V.H);
  }
  // el aura de enfado de las fases 2 y 3, que late detrás del CEO
  function aura(c, tam, color, t) {
    const r = tam * (0.62 + Math.sin(t * 8) * 0.04), g = c.createRadialGradient(0, 0, tam * 0.2, 0, 0, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(255, 42, 80, 0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  }
  // el CEO: su pose de Yoshi si ya está, si no el de siempre con el aura de su fase; se aplasta al pegarle y cae de lado al perder
  function ceo(c, r, s, p, fase, imagen) {
    const ko = s.ko !== null, t = performance.now() / 1000;
    const im = poses[POSES[ko ? 3 : fase - 1]] || imagen('sl-ceo');
    const cae = sale(s.t, CAE_S), y = p.y - (1 - cae) * (p.y + p.tam);
    const aplasta = (r.golpe || 0) * 0.16, respira = Math.sin(t * 2.4) * 0.03;
    c.save();
    c.fillStyle = 'rgba(0, 0, 0, 0.3)'; c.beginPath(); c.ellipse(p.x, p.y + p.tam * 0.47, p.tam * 0.36 * cae, p.tam * 0.06, 0, 0, Math.PI * 2); c.fill();
    c.translate(p.x + (r.golpe ? Math.sin(t * 70) * p.tam * 0.03 * r.golpe : 0), y + p.tam * 0.5);
    c.rotate(ko ? Math.min(1.3, (s.t - s.ko) * 2.4) : Math.sin(t * 1.6) * 0.04);
    c.scale(1 + respira + aplasta, 1 - respira - aplasta);
    c.translate(0, -p.tam * 0.5);
    if (!ko && BRILLO[fase - 1]) aura(c, p.tam, BRILLO[fase - 1], t);
    if (im) c.drawImage(im, -p.tam / 2, -p.tam / 2, p.tam, p.tam);
    c.restore();
  }
  function rotulo(c, v, s) {
    if (s.t < ROTULO[0] || s.t > ROTULO[1] || s.ko !== null) return;
    const k = sale(s.t - ROTULO[0], 0.25);
    c.save(); c.translate(v.x + v.w / 2, v.y + v.h * 0.84); c.scale(k, k); c.rotate(-0.06);
    c.fillStyle = '#ff2a5a'; c.beginPath(); c.roundRect(-230, -52, 460, 104, 22); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke();
    ppTexto(c, tr('¡EL CEO BAJA'), 0, -12, 38, '#fff', 'center', '#7a1030');
    ppTexto(c, tr('EN PERSONA!'), 0, 32, 38, '#fff', 'center', '#7a1030');
    c.restore();
  }
  function knockout(c, r, v, s, p) {
    if (s.ko === null) return;
    const k = sale(s.t - s.ko - KO_S * 0.5, 0.3);
    if (k <= 0) return;
    c.save(); c.translate(v.x + v.w / 2, p.y - p.tam * 0.55); c.scale(k, k);
    ppTexto(c, tr('¡K.O.!'), 0, 0, 96, '#ffd84a', 'center', '#7a1030');
    c.restore();
  }
  // cuando le vencen: una vez, lluvia de monedas grande y temblor
  // al subir de fase (no al entrar a media pelea): destello, temblor, rótulo, sonido y la frase de esa fase
  function miraFase(r, s, p, fase) {
    if (s.fase === undefined || s.ko !== null) { s.fase = fase; return; }
    if (fase <= s.fase) return;
    s.fase = fase; s.destello = s.t;
    r.fx.tiembla(1.6);
    r.fx.flota(tr(ROTULO_FASE[fase]), p.x, p.y - p.tam * 0.55, '#ffd84a', 60);
    play('summon');
    r.voces.ceo('fase' + fase, true);
    ppVibra(70);
  }
  function destello(c, v, s) {
    const a = s.destello === undefined ? 0 : 1 - (s.t - s.destello) / DESTELLO_S;
    if (a <= 0) return;
    c.save(); c.globalAlpha = a * 0.8; c.fillStyle = '#fff'; c.fillRect(v.x, v.y, v.w, v.h); c.restore();
  }
  function musica(s, fase) { ppMusica(s.ko === null ? MUSICA : 'boss', s.ko === null && fase === 3 ? PRISA : 1); }
  // fuera de la pelea, la música de la raid de siempre (si aún sonaba la del CEO)
  function sinPelea() { if (PP_MUS.quiere === MUSICA) ppMusica('boss'); }
  function miraKo(r, s, v, p) {
    if (s.ko !== null || r.humor !== 'vencido') return;
    s.ko = s.t;
    play('win');
    r.fx.lluvia(p.x, p.y, v, 60);
    r.fx.tiembla(1.4);
  }

  function pinta(c, r, v, dt, imagen) {
    const s = de(r), p = sitio(r, v), fase = faseDe(r);
    s.t += dt;
    miraEquipo(r, s, p);
    if (r.resumen) ajenos(r, s, v);
    miraKo(r, s, v, p);
    if (s.t > CAE_S) miraFase(r, s, p, fase);
    musica(s, fase);
    telon(c, v, s);
    ceo(c, r, s, p, fase, imagen);
    if (!s.entro && s.t > CAE_S) { s.entro = true; play('horn'); }   // aterriza el CEO
    if (s.ko === null && s.t > CAE_S) {
      const ms = horaSrv(r, s);
      PP_RAID_PELEA_ATAQUES.avanza(r, ms, fase, p);
      PP_RAID_PELEA_ATAQUES.pinta(c, r, ms, fase, p, imagen);
      pintaDebil(c, p, ms, fase);
      pintaEquipo(c, r, p, ms);
    }
    rotulo(c, v, s);
    knockout(c, r, v, s, p);
    destello(c, v, s);
  }

  return Object.freeze({ enPelea, sitio, pinta, golpe, toca, tuyo, activa, sinPelea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PELEA_VISTA;
