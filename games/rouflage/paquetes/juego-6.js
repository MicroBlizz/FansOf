// Fans Of · paquete games/rouflage/paquetes/juego-6.js (construir, ADR 276): 14 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-6.js.lineas.json
// Fans of Rouflage · ME GUSTA, NO ME GUSTA y REPORTAR el escenario del anfitrión en la sala CON AMIGOS (sala-escenario.js). Los invitados votan
// (uno por persona, se puede cambiar) o reportan (dibujo inapropiado, nombre ofensivo u otra cosa, con un texto corto) y el anfitrión ve sus me gusta.
// Si el escenario está oculto (3 reportes pendientes o el dueño baneado) se ve la sala de serie. Si el anfitrión está baneado, se le dice claro.
// Servidor: servidor/60-rouflage-votos.sql (rouflage_escenario_votar, rouflage_escenario_reportar; oculto y megusta llegan con el escenario).
// En la red de pruebas (?pvp=local) todo va simulado entre pestañas (localStorage); &baneado=1 (o =AAAA-MM-DD) hace de anfitrión baneado.
// Lo llaman salaEspPaso (salaVotosPaso, salaVotosLee, salaVotosError). Los iconos, dibujados aquí en SVG con el contorno del juego.
'use strict';
const SALA_VOTOS = { megusta: 0, mivoto: 0, oculto: false, baneo: '', retirado: false, enviando: false, motivo: '', codigo: '', avisado: '', vAnf: 0, tMira: 0, mirando: false };

/* ---------- la red: servidor de verdad y la simulada ---------- */
(() => {
  const S = RFRED.servidor, L = RFRED.local;
  S.escVotar = v => RFRED.rpc('rouflage_escenario_votar', { p_voto: v });
  S.escReportar = (m, t) => RFRED.rpc('rouflage_escenario_reportar', { p_motivo: m, p_texto: t || null });
  const yo = Math.random().toString(36).slice(2, 9), CLAVE = 'rf-pruebas-votos';
  const lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null') || { votos: {}, reportes: [] }; } catch (_) { return { votos: {}, reportes: [] }; } };
  const pon = p => { try { localStorage.setItem(CLAVE, JSON.stringify(p)); } catch (_) { /* sin guardar */ } };
  const oculto = p => new Set(p.reportes.map(r => r.quien)).size >= 3;
  const megusta = p => Object.values(p.votos).filter(v => v === 1).length;
  const baneo = () => { try { const q = new URLSearchParams(location.search).get('baneado'); return q ? 'baneado:' + (/^\d{4}-\d\d-\d\d$/.test(q) ? q : 'siempre') : ''; } catch (_) { return ''; } };
  const sube = L.escenario, ver = L.escenarioVer;
  L.escenario = d => {
    const b = baneo(); if (b) { try { localStorage.removeItem('rf-pruebas-escenario'); } catch (_) { /* nada */ } return Promise.reject(new Error(b)); }
    const p = lee(); if (oculto(p)) d = null;
    return sube(d).then(() => ({ oculto: oculto(p), megusta: megusta(p) }));
  };
  L.escenarioVer = v => ver(v).then(r => { const p = lee(), oc = oculto(p), x = Object.assign({}, r, { oculto: oc, megusta: megusta(p), mivoto: p.votos[yo] || 0 }); if (oc) x.datos = null; return x; });
  L.escVotar = v => { const p = lee(); if (v) p.votos[yo] = v; else delete p.votos[yo]; pon(p); return Promise.resolve({ ok: true, mivoto: v, megusta: megusta(p) }); };
  L.escReportar = (m, t) => {
    const p = lee();
    if (p.reportes.filter(r => r.quien === yo && Date.now() - r.creado < 864e5).length >= 5) return Promise.reject(new Error('tope_reportes'));
    let esc = null; try { esc = (JSON.parse(localStorage.getItem('rf-pruebas-escenario') || 'null') || {}).d || null; } catch (_) { /* nada */ }
    p.reportes.push({ quien: yo, motivo: m, texto: t || '', escenario: esc, creado: Date.now() }); pon(p);
    return Promise.resolve({ ok: true });
  };
  // un baneado que intenta CREAR una sala con amigos: el texto claro (el de la fecha sale en la sala, salaVotosAviso)
  const errorTexto = RFRED.errorTexto;
  RFRED.errorTexto = e => /baneado/.test(String((e && e.message) || e)) ? 'Microblizz te ha quitado lo de crear salas con amigos por un reporte. Puedes unirte a la sala de un amigo con su código.' : errorTexto(e);
})();

/* ---------- los iconos (SVG con el contorno grueso del juego) ---------- */
const SALA_VOTOS_ICO = (() => {
  const O = '#20102c', sv = (w, h, d) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${d}</svg>`;
  return {
    // el sello de APROBADO: tampón verde redondo con su visto bueno, un poco torcido
    si: sv(30, 30, `<g transform="rotate(-12 15 15)"><circle cx="15" cy="15" r="12.5" fill="#7ee04a" stroke="${O}" stroke-width="3"/><circle cx="15" cy="15" r="8.6" fill="none" stroke="#2f7a1a" stroke-width="1.6" stroke-dasharray="2.4 1.6"/><path d="M9.5 15.5l4 4 7.5-9" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>`),
    // el sello de DESPEDIDO: tampón rojo rectangular con su cruz
    no: sv(30, 30, `<g transform="rotate(9 15 15)"><rect x="3" y="6" width="24" height="18" rx="3.5" fill="#ff4b5c" stroke="${O}" stroke-width="3"/><rect x="6.4" y="9.2" width="17.2" height="11.6" rx="2" fill="none" stroke="#8a1626" stroke-width="1.5"/><path d="M11 11.5l8 7M19 11.5l-8 7" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/></g>`),
    // el chivatazo: un banderín de aviso en su palo, con la exclamación
    rep: sv(30, 30, `<path d="M8 27V4" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/><path d="M9 5h15.5l-4 5.5 4 5.5H9z" fill="#ffcb3d" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M15.6 7.6v4" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><circle cx="15.6" cy="14" r="1.4" fill="${O}"/>`),
    // el sello grande de «RECIBIDO» del gracias
    sello: sv(120, 70, `<g transform="rotate(-8 60 35)"><rect x="6" y="10" width="108" height="50" rx="9" fill="#2e8bff" stroke="${O}" stroke-width="4"/><rect x="13" y="17" width="94" height="36" rx="5" fill="none" stroke="#fff6ea" stroke-width="2" stroke-dasharray="5 3"/><text x="60" y="43" text-anchor="middle" font-family="Luckiest Guy, Arial Black, sans-serif" font-size="21" fill="#fff6ea" stroke="${O}" stroke-width="3.5" paint-order="stroke">${tr('RECIBIDO')}</text></g>`),
  };
})();
function salaVotosIconos(raiz) { raiz.querySelectorAll('i[data-ico]:not(.puesto)').forEach(i => { i.innerHTML = SALA_VOTOS_ICO[i.dataset.ico] || ''; i.classList.add('puesto'); }); }

/* ---------- lo que llega con el escenario (de sala-escenario.js) ---------- */
// r: la respuesta de subirlo (soyAnf) o de leerlo. Oculto: los demás ven la sala de serie
function salaVotosLee(r, soyAnf) {
  if (!r) return;
  if (r.megusta != null) SALA_VOTOS.megusta = r.megusta | 0;
  if (!soyAnf && r.mivoto != null && !SALA_VOTOS.enviando) SALA_VOTOS.mivoto = r.mivoto | 0;
  SALA_VOTOS.oculto = !!r.oculto;
  if (soyAnf) { SALA_VOTOS.baneo = ''; SALA_VOTOS.retirado = false; if (r.v != null) SALA_VOTOS.vAnf = r.v; }
  if (!soyAnf && r.oculto) SALA_ESP.datos = null;
}
// al subirlo: ¿está baneado o le retiraron ese dibujo? Devuelve true si es eso (y no hay que reintentar enseguida)
function salaVotosError(e) {
  const m = String((e && e.message) || e), b = /baneado:?([\w-]*)/.exec(m);
  if (b) SALA_VOTOS.baneo = b[1] || 'siempre';
  else if (/escenario_retirado/.test(m)) SALA_VOTOS.retirado = true;
  else return false;
  const clave = SALA_VOTOS.baneo + '|' + SALA_VOTOS.retirado;
  if (SALA_VOTOS.avisado !== clave && typeof avisa === 'function') { SALA_VOTOS.avisado = clave; play('deny'); avisa(salaVotosAviso(true), 'malo'); }
  if (!E('p-busca').hidden) salaVotosPinta(true);
  return true;
}
// el aviso de la sala: al anfitrión, por qué no se ve su escenario; a los invitados, que está escondido
function salaVotosAviso(soyAnf) {
  if (soyAnf && SALA_VOTOS.baneo) return SALA_VOTOS.baneo === 'siempre'
    ? tr('Microblizz ha retirado tu escenario de las salas por un reporte, para siempre. Tus amigos ven la sala de serie.')
    : tr('Microblizz ha retirado tu escenario de las salas por un reporte hasta el {f}. Tus amigos ven la sala de serie.', { f: salaVotosFecha(SALA_VOTOS.baneo) });
  if (soyAnf && SALA_VOTOS.retirado) return tr('Microblizz ha retirado este dibujo por un reporte. Pinta otra cosa en MI ESCENARIO para volver a enseñarlo.');
  if (soyAnf && SALA_VOTOS.oculto) return tr('Tu escenario está en revisión por unos reportes: mientras, tus amigos ven la sala de serie.');
  if (!soyAnf && SALA_VOTOS.oculto) return tr('Este escenario está escondido mientras lo revisa Microblizz. Aquí tenéis la sala de serie.');
  return '';
}
function salaVotosFecha(iso) { try { return new Date(iso + 'T12:00:00Z').toLocaleDateString(LOCALE_RF, { day: 'numeric', month: 'long' }); } catch (_) { return iso; } }

/* ---------- la barra de votos ---------- */
function salaVotosPaso(i, soyAnf) {
  if (!i) { E('esc-votos').hidden = E('esc-mio').hidden = E('esc-aviso').hidden = true; salaVotosCierra(); return; }
  if (SALA_VOTOS.codigo !== i.codigo) { Object.assign(SALA_VOTOS, { megusta: 0, mivoto: 0, oculto: false, codigo: i.codigo }); salaVotosCierra(); }
  // el anfitrión mira sus me gusta cada 6 s (con la versión que subió, para que no le manden su propio escenario otra vez)
  const red = RFRED.red, V = SALA_VOTOS;
  if (soyAnf && red.escenarioVer && !V.mirando && Date.now() - (V.tMira || 0) > 6000) {
    V.tMira = Date.now(); V.mirando = true;
    Promise.resolve(red.escenarioVer(V.vAnf || 0)).then(r => { if (r && r.megusta != null) V.megusta = r.megusta | 0; if (r && r.oculto != null && !V.baneo) V.oculto = !!r.oculto; })
      .catch(() => { /* sin servidor nuevo: sin contador */ }).finally(() => { V.mirando = false; });
  }
  salaVotosPinta(soyAnf);
}
function salaVotosPinta(soyAnf) {
  salaVotosIconos(E('p-busca'));
  const hay = soyAnf || !!SALA_ESP.datos, V = SALA_VOTOS;
  E('esc-votos').hidden = soyAnf || !hay;
  E('esc-mio').hidden = !soyAnf || !!V.baneo;
  E('esc-mio-t').textContent = V.megusta === 1 ? tr('A 1 amigo le gusta tu escenario') : tr('A {n} amigos les gusta tu escenario', { n: V.megusta });
  E('ev-n').textContent = V.megusta;
  E('b-ev-si').classList.toggle('activo', V.mivoto === 1); E('b-ev-si').setAttribute('aria-pressed', String(V.mivoto === 1));
  E('b-ev-no').classList.toggle('activo', V.mivoto === -1); E('b-ev-no').setAttribute('aria-pressed', String(V.mivoto === -1));
  const av = salaVotosAviso(soyAnf), p = E('esc-aviso');
  p.hidden = !av; p.textContent = av; p.classList.toggle('malo', soyAnf && !!(V.baneo || V.retirado));
}
function salaVotosVota(v) {
  const V = SALA_VOTOS, red = RFRED.red; if (!red.escVotar || V.enviando) return;
  const nuevo = V.mivoto === v ? 0 : v, antes = { mivoto: V.mivoto, megusta: V.megusta };      // pulsar el que ya tienes lo quita
  V.megusta += (nuevo === 1 ? 1 : 0) - (V.mivoto === 1 ? 1 : 0); V.mivoto = nuevo; V.enviando = true;
  play(nuevo === 1 ? 'crown' : nuevo === -1 ? 'pop' : 'select'); salaVotosPinta(false);
  Promise.resolve(red.escVotar(nuevo)).then(r => { if (r && r.megusta != null) V.megusta = r.megusta | 0; })
    .catch(() => { Object.assign(V, antes); avisa(tr('No se ha podido votar. Prueba otra vez.'), 'malo'); })
    .finally(() => { V.enviando = false; if (!E('p-busca').hidden) salaVotosPinta(false); });
}

/* ---------- el cuadro de reportar ---------- */
function salaVotosAbre() {
  play('select'); SALA_VOTOS.motivo = '';
  E('esc-rep-form').hidden = false; E('esc-rep-gracias').hidden = true; E('esc-rep-error').hidden = true;
  E('esc-rep-texto').value = ''; E('b-rep-si').disabled = true;
  E('esc-rep').querySelectorAll('.ev-m').forEach(b => b.classList.remove('activo'));
  E('esc-rep').hidden = false;
}
function salaVotosCierra() { E('esc-rep').hidden = true; }
function salaVotosManda() {
  const V = SALA_VOTOS, red = RFRED.red; if (!V.motivo || V.enviando || !red.escReportar) return;
  V.enviando = true; E('b-rep-si').disabled = true;
  Promise.resolve(red.escReportar(V.motivo, E('esc-rep-texto').value.trim().slice(0, 200)))
    .then(() => { play('crown'); E('esc-rep-form').hidden = true; E('esc-rep-gracias').hidden = false; })
    .catch(e => {
      const m = String((e && e.message) || e), err = E('esc-rep-error'); err.hidden = false; play('deny');
      err.textContent = /tope_reportes/.test(m) ? tr('Ya has mandado muchos reportes hoy. Mañana más.') : /sin_escenario/.test(m) ? tr('Este escenario ya no está aquí.') : tr('No se ha podido mandar. Prueba otra vez.');
      E('b-rep-si').disabled = false;
    })
    .finally(() => { V.enviando = false; });
}
(() => {
  E('b-ev-si').onclick = () => salaVotosVota(1);
  E('b-ev-no').onclick = () => salaVotosVota(-1);
  E('b-ev-rep').onclick = salaVotosAbre;
  E('b-rep-no').onclick = () => { play('select'); salaVotosCierra(); };
  E('b-rep-ok').onclick = () => { play('select'); salaVotosCierra(); };
  E('b-rep-si').onclick = salaVotosManda;
  E('esc-rep').addEventListener('click', ev => {
    if (ev.target === E('esc-rep')) { salaVotosCierra(); return; }
    const b = ev.target.closest('.ev-m'); if (!b) return;
    play('select'); SALA_VOTOS.motivo = b.dataset.m; E('b-rep-si').disabled = false;
    E('esc-rep').querySelectorAll('.ev-m').forEach(x => x.classList.toggle('activo', x === b));
  });
})();

;
// Fans of Rouflage (prototipo) · CAOS PRIMORDIAL: el medidor de core (ENERGIA, core/js/sistema/energia.js: icono, n/5 y la barra dorada que se llena) fijo en una esquina en
// TODOS los menús (título, PvP, sala, clasificación, final…), igual que el monedero de los demás juegos, y escondido mientras se juega. Lleva a la tienda del caos primordial.
// También lo de antes de buscar partida: sin caos primordial (y sin ilimitado) se enseña el aviso con lo que falta y el anuncio que da +1. Lo cobra y lo valida el servidor.
'use strict';
const CAJA_ENERGIA = document.createElement('div'); CAJA_ENERGIA.id = 'rf-energia'; CAJA_ENERGIA.className = 'wallet'; CAJA_ENERGIA.hidden = true;
document.body.appendChild(CAJA_ENERGIA);
let energiaHtml = '', energiaPide = 0, energiaEnMenu = false;
function energiaPinta() {
  if (typeof ENERGIA === 'undefined') return;
  const h = energiaEnMenu ? ENERGIA.botonMonedero() : '';
  if (h === energiaHtml) return;
  energiaHtml = h; CAJA_ENERGIA.innerHTML = h; CAJA_ENERGIA.hidden = !h;
  const b = CAJA_ENERGIA.querySelector('button'); if (b) b.onclick = () => { play('select'); ENERGIA.abrirTienda(); };
}
// lo llama pantalla(): con cualquier menú a la vista se enseña, y se le pregunta al servidor al entrar (y cada pocos segundos mientras no haya respuesta)
function energiaMenu(hayMenu) {
  energiaEnMenu = !!hayMenu;
  if (energiaEnMenu && typeof ENERGIA !== 'undefined' && (!ENERGIA.estado || Date.now() - energiaPide > 20000)) { energiaPide = Date.now(); ENERGIA.cargar().then(energiaPinta); }
  energiaPinta();
}
setInterval(() => { if (energiaEnMenu) { energiaPinta(); if (typeof ENERGIA !== 'undefined' && !ENERGIA.estado && Date.now() - energiaPide > 5000) { energiaPide = Date.now(); ENERGIA.cargar().then(energiaPinta); } } }, 1000);
// ¿se puede buscar partida? Sin caos primordial (y sin ilimitado) se enseña el aviso (lo que falta y el anuncio que da +1) y no se entra en la cola
function energiaPermite() {
  if (typeof ENERGIA === 'undefined' || !ENERGIA.sinEnergia()) return true;
  ENERGIA.avisoSin(); return false;
}
// el servidor dijo «sin_energia» (la nuestra estaba pasada): se vuelve a leer y se enseña el aviso
function energiaError(e) {
  if (typeof ENERGIA === 'undefined' || !ENERGIA.esError(e)) return false;
  ENERGIA.cargar().then(() => { energiaPinta(); ENERGIA.avisoSin(); });
  return true;
}

;
// Fans of Rouflage · ARMARIO (dibujo, 1 de 2): la galleta vestida y lo que se le pone en el cuerpo, dibujado con las mismas ayudas y
// colores que los personajes del Rumble (core/js/serie/arte/base.js: shape, el, rr, poly, line, dot…; aquí copiadas dentro de ARD para
// no chocar con las de util.js). Medidas de la galleta en «Firmes»: pies en 0,0; cabeza con el centro en 0,-41.5 y radio 11.5 (CABEZA).
// Cada pieza tiene `detras(c)` (bajo el cuerpo) o `delante(c)` (sobre él); los ojos y bocas dibujan sobre la cara (x,y = centro de los ojos).
'use strict';
// los móviles con navegador viejo no tienen roundRect (da «c.roundRect is not a function» al dibujar el armario y los iconos): la hacemos con arcos
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    const q = Math.max(0, Math.min(Array.isArray(r) ? +r[0] || 0 : +r || 0, Math.abs(w) / 2, Math.abs(h) / 2));
    this.moveTo(x + q, y); this.arcTo(x + w, y, x + w, y + h, q); this.arcTo(x + w, y + h, x, y + h, q); this.arcTo(x, y + h, x, y, q); this.arcTo(x, y, x + w, y, q); this.closePath();
  };
}
const ARD = (() => {
  const OL = '#20102c', T = Math.PI * 2;
  function shape(c, build, fill, lw = 2.2) { c.beginPath(); build(c); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke(); } }
  const el = (x, y, rx, ry, rot = 0) => c => c.ellipse(x, y, rx, ry, rot, 0, T);
  const rr = (x, y, w, h, r) => c => c.roundRect(x, y, w, h, r);
  const poly = (...p) => c => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
  function line(c, p, color, lw) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); }
  function dot(c, x, y, r, color) { c.beginPath(); c.arc(x, y, r, 0, T); c.fillStyle = color; c.fill(); }
  function starPath(c, x, y, r1, r2, n = 5) { c.moveTo(x, y - r1); for (let i = 1; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n; const r = i % 2 ? r2 : r1; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }
  function otxt(c, t, x, y, size, color, max) { c.font = size + 'px "Luckiest Guy", "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(2, size * 0.32); c.strokeStyle = OL; c.strokeText(t, x, y, max); c.fillStyle = color; c.fillText(t, x, y, max); }

  /* ---------- la galleta (misma silueta que alubia.js) ---------- */
  function capsula(c, x, y, largo, ang, r) { const x2 = x + Math.cos(ang) * largo, y2 = y + Math.sin(ang) * largo; c.moveTo(x2 + Math.cos(ang - Math.PI / 2) * r, y2 + Math.sin(ang - Math.PI / 2) * r); c.arc(x2, y2, r, ang - Math.PI / 2, ang + Math.PI / 2); c.arc(x, y, r, ang + Math.PI / 2, ang + Math.PI * 1.5); c.closePath(); }
  function traza(c) {
    capsula(c, -6, -12, 8, Math.PI / 2 + 0.02, 5.2); capsula(c, 6, -12, 8, Math.PI / 2 - 0.02, 5.2);
    capsula(c, -10, -27, 9, Math.PI / 2 + 0.12, 4.3); capsula(c, 10, -28, 9, Math.PI / 2 - 0.12, 4.3);
    c.moveTo(-9, -32); c.bezierCurveTo(-3, -34, 3, -34, 9, -32); c.bezierCurveTo(13, -24, 14, -15, 12.5, -10); c.bezierCurveTo(10, -6, -10, -6, -12.5, -10); c.bezierCurveTo(-14, -15, -13, -24, -9, -32); c.closePath();
    c.moveTo(11.5, -41.5); c.arc(0, -41.5, 11.5, 0, T); c.closePath();
  }
  const CX = 2, CY = -41.5;   // el centro de los ojos (pintaCara de alubia.js)
  // la cara de la campaña: ojos con brillo, coloretes y sonrisa. ojos/boca: funciones de las piezas puestas (o nada = la de siempre)
  function cara(c, ojos, boca, x = CX, y = CY) {
    if (ojos) ojos(c, x, y); else for (const s of [-1, 1]) { shape(c, el(x + s * 4.4, y - 0.5, 1.9, 2.5), OL, 0); dot(c, x + s * 4.4 + 0.7, y - 1.5, 0.7, '#fff'); }
    for (const s of [-1, 1]) shape(c, el(x + s * 7.2, y + 3.4, 2, 1.2), 'rgba(255,120,150,0.45)', 0);
    if (boca) boca(c, x, y); else { c.beginPath(); c.arc(x, y + 2.6, 2.5, 0.25, Math.PI - 0.25); c.lineWidth = 1.3; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); }
  }
  // o = { papel (id), espalda, cabeza (piezas), ojos, boca (funciones), sinCara, esc }
  function vestida(c, w, h, o = {}) {
    // con mascota, la galleta se corre a la izquierda; en MASCOTAS (o.mascotaAparte) se aparta más y la mascota va a su lado, grande y viva (o.t)
    const e = o.esc || h / 78, aparte = o.mascota && o.mascotaAparte; c.save(); c.translate(w / 2 - (aparte ? 24 * e : o.mascota ? 9 * e : 0), h * 0.95); c.scale(e, e);
    if (o.espalda && ESPALDAS[o.espalda]) ESPALDAS[o.espalda](c);
    shape(c, el(0, 1, 15, 3.6), 'rgba(20,10,40,.3)', 0);
    c.beginPath(); traza(c); c.lineWidth = 6; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke();
    shape(c, traza, COLOR_PAPEL[o.papel] || COLOR_PAPEL.blanco, 0);
    if (PAPEL[o.papel]) { c.save(); c.beginPath(); traza(c); c.clip(); PAPEL[o.papel](c); c.restore(); }
    if (!o.sinCara) cara(c, o.ojos, o.boca);
    if (o.cabeza && CABEZAS[o.cabeza]) CABEZAS[o.cabeza](c);
    if (o.mascota && ARD.MASCOTAS && ARD.MASCOTAS[o.mascota]) { const k = aparte ? 1.6 : 1.05; c.save(); c.translate(aparte ? 44 : 27, 0); c.scale(k, k); ARD.MASCOTAS[o.mascota](c, { t: o.t == null ? 0.6 : o.t, mov: 0, susto: false, sem: 0, contento: !!aparte }); c.restore(); }      // su mascota, delante y a un lado (mascotas-vivas.js)
    c.restore();
  }
  /* ---------- iconos (gotas, acciones, candado, nada) ---------- */
  const ICONOS = {
    gotas(c, w) { const r = w * .36; shape(c, g => { g.arc(w / 2, w / 2, r, .5, T - .1); g.arc(w * .82, w * .38, r * .32, -1.1, 2.2, true); g.closePath(); }, '#d9a25b', w * .09); for (const [x, y] of [[.4, .45], [.55, .62], [.36, .66]]) dot(c, w * x, w * y, w * .05, '#6b3c1c'); },
    acciones(c, w) { shape(c, rr(w * .22, w * .32, w * .56, w * .56, w * .12), '#ff6fb5', w * .09); shape(c, rr(w * .28, w * .16, w * .44, w * .18, w * .05), '#ffcb3d', w * .09); for (const [x, y, r] of [[.4, .52, .06], [.6, .66, .05], [.45, .74, .04], [.62, .46, .04]]) dot(c, w * x, w * y, w * r, '#fff'); },
    candado(c, w) { c.beginPath(); c.arc(w / 2, w * .42, w * .22, Math.PI, 0); c.lineWidth = w * .13; c.strokeStyle = OL; c.stroke(); c.lineWidth = w * .07; c.strokeStyle = '#cdb9ea'; c.stroke(); shape(c, rr(w * .2, w * .42, w * .6, w * .46, w * .08), '#ffcb3d', w * .1); },
    xp(c, w) { shape(c, g => starPath(g, w / 2, w / 2, w * .44, w * .2), '#39d5e8', w * .08); },
    nada(c, w) { c.lineWidth = w * .08; c.strokeStyle = 'rgba(205,185,234,.7)'; c.lineCap = 'round'; c.beginPath(); c.arc(w / 2, w / 2, w * .3, 0, T); c.moveTo(w * .29, w * .71); c.lineTo(w * .71, w * .29); c.stroke(); },
  };
  /* ---------- ojos y bocas (sobre la cara; x,y = centro de los ojos) ---------- */
  const ojoNormal = (c, x, y, s) => { shape(c, el(x + s * 4.4, y - 0.5, 1.9, 2.5), OL, 0); dot(c, x + s * 4.4 + 0.7, y - 1.5, 0.7, '#fff'); };
  const OJOS = {
    campana: null,
    espiral(c, x, y) { c.beginPath(); for (let q = 0; q < 3.4 * Math.PI; q += 0.3) { const r = 0.24 * q; c.lineTo(x - 4.4 + Math.cos(q) * r, y - 0.5 + Math.sin(q) * r); } c.strokeStyle = '#8a2bff'; c.lineWidth = 1.3; c.stroke(); ojoNormal(c, x, y, 1); },
    grandes(c, x, y) { for (const s of [-1, 1]) { shape(c, el(x + s * 4.6, y - 0.6, 3.2, 3.6), '#fff', 1.4); dot(c, x + s * 4.2, y, 1.6, OL); dot(c, x + s * 4.6, y - 0.8, 0.6, '#fff'); } },
    dormido(c, x, y) { for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 4.4, y - 1.2, 2.3, 0.2, Math.PI - 0.2); c.lineWidth = 1.4; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); } },
    guino(c, x, y) { line(c, [x - 6.4, y - 0.5, x - 2.4, y - 0.5], OL, 1.4); ojoNormal(c, x, y, 1); },
    bizco(c, x, y) { for (const s of [-1, 1]) { shape(c, el(x + s * 4.6, y - 0.6, 2.8, 3), '#fff', 1.2); dot(c, x + s * 2.6, y - 0.2, 1.3, OL); } },
    gafas(c, x, y) { for (const s of [-1, 1]) { shape(c, el(x + s * 4.4, y - 0.5, 3.4, 3.4), 'rgba(57,213,232,.45)', 1.5); dot(c, x + s * 4.4, y - 0.3, 1.5, OL); } line(c, [x - 1, y - 0.5, x + 1, y - 0.5], OL, 1.5); },
    sol(c, x, y) { for (const s of [-1, 1]) shape(c, rr(x + s * 4.4 - 3.6, y - 2.6, 7.2, 4.4, 1.6), '#20102c', 1.2); line(c, [x - 0.8, y - 1, x + 0.8, y - 1], OL, 1.4); dot(c, x - 6, y - 1.8, 0.7, 'rgba(255,255,255,.7)'); },
    foxgafas(c, x, y) {   // las gafas moradas de SlyFox (ART.fox), con sus ojos
      shape(c, rr(x - 12.6, y - 3.8, 25.2, 6.6, 3.2), '#7b2cbf', 1.8); shape(c, el(x - 5, y - 0.5, 3, 1.7), '#fff', 0); shape(c, el(x + 5, y - 0.5, 3, 1.7), '#fff', 0); dot(c, x - 4, y - 0.3, 1.2, OL); dot(c, x + 6, y - 0.3, 1.2, OL);
      line(c, [x - 8, y - 1.7, x - 2, y - 1.9], OL, 1.3); line(c, [x + 2, y - 1.9, x + 8, y - 1.7], OL, 1.3);
      shape(c, poly(x + 10, y - 1.8, x + 18.5, y - 5.8, x + 17, y - 0.1), '#6a22a8', 1.4); shape(c, poly(x + 10, y + 0.1, x + 18, y + 2.7, x + 14.8, y + 4.9), '#6a22a8', 1.4);
    },
    estrellas(c, x, y) { for (const s of [-1, 1]) shape(c, g => starPath(g, x + s * 4.4, y - 0.5, 3, 1.3), '#ffcb3d', 1); },
    corazones(c, x, y) { for (const s of [-1, 1]) { const hx = x + s * 4.4, hy = y - 0.5; shape(c, g => { g.moveTo(hx, hy + 2.6); g.bezierCurveTo(hx - 4, hy - 0.4, hx - 2, hy - 3.6, hx, hy - 1.4); g.bezierCurveTo(hx + 2, hy - 3.6, hx + 4, hy - 0.4, hx, hy + 2.6); }, '#ff4b5c', 1); } },
    monoculo(c, x, y) { ojoNormal(c, x, y, -1); shape(c, el(x + 4.4, y - 0.5, 3.6, 3.6), 'rgba(255,255,255,.25)', 1.4); c.beginPath(); c.arc(x + 4.4, y - 0.5, 3.6, 0, T); c.lineWidth = 1; c.strokeStyle = '#ffcb3d'; c.stroke(); dot(c, x + 4.4, y - 0.3, 1.5, OL); line(c, [x + 6.8, y + 2, x + 8.6, y + 9], '#ffcb3d', 1); },
    laser(c, x, y) { for (const s of [-1, 1]) { shape(c, el(x + s * 4.4, y - 0.5, 2.2, 2.6), '#ff4b5c', 1.2); dot(c, x + s * 4.4, y - 0.5, 1, '#fff'); } c.save(); c.globalAlpha = 0.6; line(c, [x - 4.4, y - 0.5, x - 14, y - 10], '#ff4b5c', 1.6); line(c, [x + 4.4, y - 0.5, x + 14, y - 10], '#ff4b5c', 1.6); c.restore(); },
    necro(c, x, y) { for (const s of [-1, 1]) { shape(c, el(x + s * 4.4, y - 0.5, 2.6, 2.8), '#1a1022', 0); dot(c, x + s * 4.4, y - 0.5, 1.25, '#5ef2d0'); } },
    visor(c, x, y) { shape(c, rr(x - 2.5, y - 2.4, 12.4, 4.2, 1.9), '#22e3ff', 1.2); line(c, [x - 1, y - 1, x + 8, y - 1], '#fff', 0.8); shape(c, g => { g.moveTo(x - 11, y - 2); g.quadraticCurveTo(x - 19, y - 5, x - 22, y + 1); g.quadraticCurveTo(x - 17, y - 0.6, x - 11, y + 1.6); g.closePath(); }, '#ff3df0', 1.2); },
  };
  const BOCAS = {
    sonrisa: null,
    o(c, x, y) { shape(c, el(x, y + 3.6, 1.4, 1.8), OL, 0); },
    lengua(c, x, y) { c.beginPath(); c.arc(x, y + 2.6, 2.5, 0.25, Math.PI - 0.25); c.lineWidth = 1.3; c.strokeStyle = OL; c.stroke(); shape(c, el(x + 1, y + 5, 1.3, 1.5), '#ff6f8f', 0.8); },
    conejo(c, x, y) { c.beginPath(); c.arc(x, y + 2.6, 2.5, 0.25, Math.PI - 0.25); c.lineWidth = 1.3; c.strokeStyle = OL; c.stroke(); shape(c, rr(x - 2.2, y + 4.3, 1.6, 2, 0.5), '#fff', 0.8); shape(c, rr(x - 0.3, y + 4.3, 1.6, 2, 0.5), '#fff', 0.8); },
    ardilla(c, x, y) { shape(c, el(x, y + 2.2, 1.6, 1.1), '#3a1a12', 0); shape(c, rr(x - 1.9, y + 3.6, 3.8, 3.2, 0.9), '#fff', 1); line(c, [x, y + 3.6, x, y + 6.6], OL, 0.8); },
    bigote(c, x, y) { shape(c, g => { g.moveTo(x - 7, y + 4); g.quadraticCurveTo(x - 4, y + 0.5, x, y + 3); g.quadraticCurveTo(x + 4, y + 0.5, x + 7, y + 4); g.quadraticCurveTo(x + 3, y + 5.5, x, y + 4.2); g.quadraticCurveTo(x - 3, y + 5.5, x - 7, y + 4); }, '#3a1a12', 1); },
    sorpresa(c, x, y) { shape(c, el(x, y + 4, 2, 2.6), OL, 0); shape(c, el(x, y + 4.6, 1.2, 1.2), '#ff6f8f', 0); },
    vampiro(c, x, y) { c.beginPath(); c.arc(x, y + 2.6, 2.5, 0.25, Math.PI - 0.25); c.lineWidth = 1.3; c.strokeStyle = OL; c.stroke(); for (const s of [-1, 1]) shape(c, poly(x + s * 2.6, y + 3.2, x + s * 1.9, y + 6.2, x + s * 1.1, y + 3.4), '#fff', 0.7); },
    barba(c, x, y) { shape(c, g => { g.moveTo(x - 7.5, y + 1); g.quadraticCurveTo(x - 9, y + 12, x, y + 14); g.quadraticCurveTo(x + 9, y + 12, x + 7.5, y + 1); g.quadraticCurveTo(x, y + 6, x - 7.5, y + 1); }, '#d9a25b', 1.6); shape(c, el(x, y + 3.6, 1.6, 1.1), '#3a1a12', 0); },
    bufanda(c, x, y) { shape(c, rr(x - 10, y + 3, 20, 6.5, 3), '#ff4b5c', 1.6); for (let k = -8; k < 10; k += 4) line(c, [x + k, y + 4, x + k - 1.5, y + 8.5], '#c22a3a', 1); shape(c, rr(x + 4, y + 8, 5, 9, 2), '#ff4b5c', 1.4); },
    silbando(c, x, y) { shape(c, el(x + 1.6, y + 3.8, 1.3, 1.6), OL, 0); shape(c, el(x + 9, y + 1, 1.7, 1.2, -0.5), '#ffcb3d', 1); line(c, [x + 10.4, y + 0.6, x + 10.4, y - 4.8], OL, 1.4); line(c, [x + 10.4, y - 4.8, x + 13, y - 3.8], OL, 1.4); },
    dienton(c, x, y) { c.beginPath(); c.arc(x, y + 2.6, 2.5, 0.25, Math.PI - 0.25); c.lineWidth = 1.3; c.strokeStyle = OL; c.stroke(); shape(c, rr(x - 1.2, y + 4.2, 2.4, 2.6, 0.5), '#fff', 0.8); },
    colmillos(c, x, y) { shape(c, g => { g.moveTo(x - 5, y + 2.5); g.quadraticCurveTo(x, y + 6.5, x + 5.5, y + 1.7); g.quadraticCurveTo(x, y + 4.4, x - 5, y + 2.5); }, '#5a1530', 1.1); c.fillStyle = '#fff'; c.fillRect(x - 1.8, y + 2.9, 1.6, 1.4); c.fillRect(x + 1.2, y + 2.7, 1.6, 1.4); },
  };
  /* ---------- papeles ---------- */
  const COLOR_PAPEL = { blanco: '#f4f1fa', kraft: '#c99a62', cuadricula: '#ffffff', rayas: '#fffdf4', periodico: '#e8e2d2', purpurina: '#d9a6ff', carton: '#b98a4f', regalo: '#58b8ff', mapa: '#efe0b4', partitura: '#fbf6ea', arcoiris: '#ff4b5c', celofan: '#8fe3ff', tornasol: '#bfeefa', negro: '#1f2937', oro: '#facc15', morado: '#6b4a9a', verde: '#22c55e' };
  const PAPEL = {
    cuadricula: c => { c.strokeStyle = 'rgba(70,120,200,.4)'; c.lineWidth = .6; for (let k = -70; k < 20; k += 4) line(c, [-30, k, 30, k], 'rgba(70,120,200,.4)', .6); for (let k = -30; k < 30; k += 4) line(c, [k, -70, k, 10], 'rgba(70,120,200,.4)', .6); },
    rayas: c => { for (let k = -70; k < 20; k += 5) line(c, [-30, k, 30, k], 'rgba(70,120,200,.45)', .7); line(c, [-8, -70, -8, 10], 'rgba(255,75,92,.6)', .7); },
    periodico: c => { c.fillStyle = 'rgba(40,30,50,.35)'; for (let k = -62; k < 0; k += 3) for (let x = -14; x < 14; x += 9) if ((k + x * 7) % 5) c.fillRect(x, k, 7, 1.2); c.fillStyle = 'rgba(40,30,50,.6)'; c.fillRect(-12, -30, 24, 4); },
    purpurina: c => { for (let k = 0; k < 90; k++) { const x = Math.sin(k * 12.9898) * 15, y = -60 + ((k * 7.31) % 62); c.fillStyle = ['#fff', '#ffcb3d', '#ff6fb5', '#39d5e8'][k % 4]; c.fillRect(x, y, 1.1, 1.1); } },
    carton: c => { for (let k = -70; k < 20; k += 3) { c.beginPath(); c.moveTo(-30, k); c.quadraticCurveTo(0, k + 1.5, 30, k); c.strokeStyle = 'rgba(90,60,20,.35)'; c.lineWidth = 1.2; c.stroke(); } },
    regalo: c => { c.fillStyle = '#ff4b5c'; c.fillRect(-2.5, -70, 5, 80); c.fillRect(-30, -24, 60, 5); for (let k = 0; k < 30; k++) dot(c, Math.sin(k * 3.1) * 12, -55 + (k * 2.1) % 50, .9, '#ffcb3d'); },
    mapa: c => { c.beginPath(); c.moveTo(-12, -50); c.bezierCurveTo(0, -46, 4, -30, 10, -20); c.strokeStyle = 'rgba(40,110,80,.5)'; c.lineWidth = 1; c.stroke(); c.setLineDash([1.5, 1.5]); c.beginPath(); c.moveTo(-8, -15); c.quadraticCurveTo(6, -28, 2, -45); c.strokeStyle = 'rgba(255,75,92,.8)'; c.stroke(); c.setLineDash([]); line(c, [-2, -30, 2, -26], 'rgba(255,75,92,.9)', 1.4); line(c, [2, -30, -2, -26], 'rgba(255,75,92,.9)', 1.4); },
    partitura: c => { for (let g = -58; g < 0; g += 14) for (let k = 0; k < 5; k++) line(c, [-30, g + k * 1.6, 30, g + k * 1.6], 'rgba(40,30,50,.45)', .5); for (let k = 0; k < 8; k++) shape(c, el(-12 + k * 3.5, -55 + (k % 3) * 1.6 + Math.floor(k / 3) * 14, 1, .8, -.4), 'rgba(40,30,50,.7)', 0); },
    // el papel arcoíris: franjas de todos los colores de arriba abajo, con un brillo
    arcoiris: c => { ['#ff4b5c', '#ff7a1a', '#ffcb3d', '#7ee04a', '#39d5e8', '#3a7de0', '#b45cff'].forEach((col, k) => { c.fillStyle = col; c.fillRect(-30, -62 + k * 10.2, 60, 10.6); }); for (let k = 0; k < 7; k++) { c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-30, -59 + k * 10.2, 60, 1.2); } },
    // el papel tornasol: plástico de envolver arrugado, transparente y tornasolado (arrugas brillantes en zigzag y destellos)
    tornasol: c => {
      const g = c.createLinearGradient(-30, -70, 30, 10); g.addColorStop(0, 'rgba(255,170,220,.35)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(0.6, 'rgba(170,255,200,.3)'); g.addColorStop(1, 'rgba(255,230,140,.35)');
      c.fillStyle = g; c.fillRect(-30, -70, 60, 80);
      const arrugas = [[-16, -62, 10], [-4, -50, -12], [8, -66, 8], [-20, -36, 14], [4, -28, -10], [14, -44, 9], [-10, -14, 12], [10, -8, -9]];
      for (const [x, y, d] of arrugas) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + d * 0.5, y + 4); c.lineTo(x + d * 0.2, y + 8); c.lineTo(x + d, y + 12); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.1; c.stroke(); c.strokeStyle = 'rgba(40,120,150,.25)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x + 1, y + 1); c.lineTo(x + d * 0.5 + 1, y + 5); c.stroke(); }
      for (const [x, y] of [[-12, -56], [12, -30], [-6, -22], [16, -60]]) { line(c, [x - 2.5, y, x + 2.5, y], '#fff', 1); line(c, [x, y - 2.5, x, y + 2.5], '#fff', 1); }
    },
    // la cinta adhesiva: el papel azul claro con dos tiras de celo en diagonal
    celofan: c => { c.fillStyle = 'rgba(255,255,255,.35)'; shape(c, poly(-14, -60, -4, -60, -18, -10, -28, -10), 'rgba(255,255,255,.35)', 0); shape(c, poly(6, -60, 10, -60, -4, -10, -8, -10), 'rgba(255,255,255,.35)', 0); },
    oro: c => { line(c, [0, -32, 0, -12], '#ca8a04', 1.4); shape(c, g => starPath(g, 0, -22, 4.2, 1.9), '#fff7d6', 1); },
    negro: c => { line(c, [-9, -22, 9, -22], '#ff3df0', 1.6); line(c, [-1, -32, 4, -22], '#374151', 1.4); },
    morado: c => { shape(c, poly(-4, -32, 4, -32, 6, -8, -6, -8), '#2a1840', 1.2); shape(c, rr(-10, -22, 20, 3.6, 1.2), '#5c6d8a', 1.2); dot(c, 0, -20.2, 1.9, '#efeadf'); },
    verde: c => { shape(c, g => { g.moveTo(-14, -28); g.lineTo(14, -18); g.lineTo(14, -13); g.lineTo(-14, -23); g.closePath(); }, '#15803d', 0); shape(c, rr(-13, -12, 26, 4, 1.4), '#15803d', 1.3); c.fillStyle = '#fff'; c.font = '700 8px sans-serif'; c.textAlign = 'center'; c.fillText('1', 1, -22); },
  };
  /* ---------- en la cabeza (delante) ---------- */
  const CABEZAS = {
    orejas(c) { shape(c, el(-7, -57, 5, 13, -0.14), '#f7f3ff'); shape(c, el(-7, -56, 2.2, 9, -0.14), '#ffb3cf', 0); shape(c, el(6, -53, 4.8, 9, 0.22), '#f7f3ff'); shape(c, el(13.5, -60, 4.4, 8, 1.15), '#f7f3ff'); shape(c, el(13.5, -60, 1.9, 5.2, 1.15), '#ffb3cf', 0); },
    corona(c) { c.save(); c.translate(-1, -49); c.rotate(-0.16); shape(c, poly(-7, 2, -7, -5, -3.5, -1.5, 0, -7, 3.5, -1.5, 7, -5, 7, 2), '#ffcb3d', 2); dot(c, 0, -0.5, 1.3, '#ff4b5c'); c.restore(); },
    orejasFox(c) { shape(c, poly(-15, -42, -16, -60, -3, -49), '#e8702a'); shape(c, poly(15, -42, 16, -60, 3, -49), '#e8702a'); shape(c, poly(-15.4, -52, -16, -60, -10.5, -55.4), '#2b1622', 0); shape(c, poly(15.4, -52, 16, -60, 10.5, -55.4), '#2b1622', 0); },
    orejasArdilla(c) { shape(c, poly(-13, -44, -15, -57, -5, -49), '#b14d1c'); shape(c, poly(13, -44, 15, -57, 5, -49), '#b14d1c'); shape(c, poly(-12, -47, -13.4, -53, -8, -49), '#ff9bb0', 0); shape(c, poly(12, -47, 13.4, -53, 8, -49), '#ff9bb0', 0); },
    orejasCoon(c) { shape(c, poly(-12, -46, -11.5, -56, -5, -50), '#8d8f99', 1.8); shape(c, poly(12, -46, 11.5, -56, 5, -50), '#8d8f99', 1.8); shape(c, poly(-10.6, -48, -10.4, -53.4, -7.2, -50.4), '#ff9bb0', 0); shape(c, poly(10.6, -48, 10.4, -53.4, 7.2, -50.4), '#ff9bb0', 0); shape(c, g => { g.moveTo(-11, -44); g.quadraticCurveTo(-6, -48.5, 0, -44.6); g.quadraticCurveTo(6, -48.5, 11, -44); g.quadraticCurveTo(6, -39.6, 0, -42); g.quadraticCurveTo(-6, -39.6, -11, -44); g.closePath(); }, '#2b2d3a', 0); },
    orejasDog(c) { shape(c, poly(-12, -47, -13, -58, -5, -51), '#e8a04a', 1.8); shape(c, poly(12, -47, 13, -58, 5, -51), '#e8a04a', 1.8); shape(c, poly(-10.6, -49, -11.4, -54.8, -7.4, -50.6), '#fff7ea', 0); shape(c, poly(10.6, -49, 11.4, -54.8, 7.4, -50.6), '#fff7ea', 0); },
    cofia(c) { shape(c, rr(-5.6, -56.5, 11.2, 5, 1.4), '#ffffff', 1.4); c.fillStyle = '#ff4b5c'; c.fillRect(-0.8, -55.8, 1.6, 3.6); c.fillRect(-1.8, -54.8, 3.6, 1.6); },
    aureola(c) { c.beginPath(); c.ellipse(0, -60, 8, 2.4, 0, 0, T); c.lineWidth = 3.4; c.strokeStyle = OL; c.stroke(); c.lineWidth = 1.8; c.strokeStyle = '#ffcb3d'; c.stroke(); },
    cascoBeaver(c) { shape(c, g => { g.moveTo(-10.4, -47); g.quadraticCurveTo(-10.4, -57, 0, -57.4); g.quadraticCurveTo(10.4, -57, 10.4, -47); g.closePath(); }, '#ffcb3d', 1.8); line(c, [0, -56.6, 0, -48], '#f2a81f', 1.8); shape(c, rr(-12.6, -48.2, 25.2, 2.8, 1.2), '#f2a81f', 1.4); },
    gorra(c) { const x = 0, y = -41.5, r = 11.5; shape(c, g => { g.moveTo(x - r, y - 2); g.quadraticCurveTo(x - r, y - r - 2.5, x, y - r - 2.5); g.quadraticCurveTo(x + r, y - r - 2.5, x + r, y - 2); g.lineTo(x + r + 6, y - 1); g.lineTo(x - r, y - 1); g.closePath(); }, '#3a7de0', 2); },
    antena(c) { line(c, [-1, -51.5, -1, -58.5], OL, 4); line(c, [-1, -51.5, -1, -58.5], '#c3cbe0', 1.8); dot(c, -1, -59.5, 3.8, OL); dot(c, -1, -59.5, 2.3, '#7ee04a'); },
    cascoGamer(c) { c.beginPath(); c.arc(0, -42, 13, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = OL; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = '#22c55e'; c.lineWidth = 2.4; c.stroke(); shape(c, rr(-15.5, -47, 5.5, 10, 2), '#1f2937', 1.6); shape(c, rr(10, -47, 5.5, 10, 2), '#1f2937', 1.6); c.beginPath(); c.moveTo(12, -39); c.quadraticCurveTo(11, -33, 5, -33.6); c.strokeStyle = OL; c.lineWidth = 1.5; c.stroke(); dot(c, 5, -33.6, 1.4, '#22c55e'); },
    yelmo(c) { shape(c, g => { g.moveTo(-11.6, -43); g.quadraticCurveTo(-12, -58, 0, -58.2); g.quadraticCurveTo(12, -58, 11.6, -43); g.lineTo(9, -43); g.lineTo(9, -48.6); g.lineTo(-9, -48.6); g.lineTo(-9, -43); g.closePath(); }, '#facc15', 1.6); line(c, [-9, -52.6, 9, -52.6], '#ca8a04', 1.2); shape(c, g => { g.moveTo(-3, -57); g.quadraticCurveTo(-5, -68, 10, -69); g.quadraticCurveTo(3, -65, 5.6, -57.4); g.closePath(); }, '#ef4444', 1.5); },
    cuernosNecro(c) { shape(c, el(-11, -47, 7, 4.6, -0.2), '#5c6d8a'); shape(c, el(11, -47, 7, 4.6, 0.2), '#5c6d8a'); shape(c, poly(-14, -49.5, -20, -58, -10, -51.5), '#8d9cc0', 1.4); shape(c, poly(14, -49.5, 20, -58, 10, -51.5), '#8d9cc0', 1.4); },
    cuernos(c) { for (const s of [-1, 1]) shape(c, g => { g.moveTo(s * 5, -51); g.quadraticCurveTo(s * 12, -58, s * 9, -66); g.quadraticCurveTo(s * 9, -57, s * 1, -52); g.closePath(); }, '#ff4b5c', 1.8); },
    chistera(c) { shape(c, rr(-8, -68, 16, 14, 1), '#2b2240'); shape(c, el(0, -53.5, 13, 3), '#2b2240'); c.fillStyle = '#ff4b5c'; c.fillRect(-8, -58, 16, 3); },
    flor(c) { for (let k = 0; k < 5; k++) { const a = k / 5 * T; shape(c, el(7 + Math.cos(a) * 4, -54 + Math.sin(a) * 4, 3, 3), '#ff6fb5', 1.4); } shape(c, el(7, -54, 2.4, 2.4), '#ffcb3d', 1.4); },
    fiesta(c) { shape(c, poly(-6, -52, 2, -70, 8, -51), '#39d5e8', 1.8); dot(c, 2, -70, 2.4, OL); dot(c, 2, -70, 1.6, '#ff6fb5'); line(c, [-3, -58, 6, -60], '#fff', 1.2); },
    lazo(c) { for (const s of [-1, 1]) shape(c, poly(5, -52, 5 + s * 7, -57, 5 + s * 7, -47), '#ff4b5c', 1.6); dot(c, 5, -52, 2.6, OL); dot(c, 5, -52, 1.8, '#ff4b5c'); },
    hoja(c) { shape(c, g => { g.moveTo(0, -53); g.quadraticCurveTo(10, -64, 4, -70); g.quadraticCurveTo(-4, -62, 0, -53); g.closePath(); }, '#7ee04a', 1.8); line(c, [1, -55, 4, -66], '#3f9a2a', 1); },
    pulpo(c) { shape(c, g => { g.arc(0, -55, 8, Math.PI, 0); g.lineTo(8, -52); for (let k = 0; k < 4; k++) g.quadraticCurveTo(6 - k * 4, -48, 4 - k * 4, -52); g.closePath(); }, '#b45cff', 1.8); dot(c, -3, -56, 1.2, OL); dot(c, 3, -56, 1.2, OL); },
    medusa(c) { for (const [x, a] of [[-9, -0.5], [-4, -0.2], [2, 0.1], [7, 0.4], [10, 0.7]]) { c.save(); c.translate(x, -51); c.rotate(a); shape(c, g => { g.moveTo(-1.5, 0); g.quadraticCurveTo(-3, -6, 0, -10); g.quadraticCurveTo(3, -6, 1.5, 0); g.closePath(); }, '#4ade80', 1.3); dot(c, 0, -9, 0.8, '#ff4b5c'); c.restore(); } },
  };
  /* ---------- espalda (detrás) ---------- */
  const ESPALDAS = {};      // las piezas de la espalda: armario-espaldas.js (se rellena al cargarlo, justo después de este archivo)
  return { OL, T, shape, el, rr, poly, line, dot, starPath, otxt, traza, cara, vestida, ICONOS, OJOS, BOCAS, COLOR_PAPEL, PAPEL, CABEZAS, ESPALDAS };
})();

;
// Fans of Rouflage · ARMARIO (dibujo): lo que se lleva en la ESPALDA (detrás del cuerpo: alas, colas, mochilas, capas…), con las ayudas de
// dibujo de ARD (armario-dibujo.js). Antes estaba dentro de armario-dibujo.js; armario-dibujo3.js añade más piezas.
'use strict';
Object.assign(ARD.ESPALDAS, (() => {
  const { OL, T, shape, el, rr, poly, line, dot } = ARD;
  return {
    capa(c) { shape(c, poly(-10, -36, 6, -34, -6, -3, -25, -7), '#ff7a1a'); },
    colaFox(c) { shape(c, g => { g.moveTo(-10, -8); g.bezierCurveTo(-28, -2, -40, -12, -38, -26); g.bezierCurveTo(-30, -20, -20, -22, -10, -20); g.closePath(); }, '#e8702a'); shape(c, g => { g.moveTo(-38, -26); g.bezierCurveTo(-39, -18, -35, -12, -29, -9); g.bezierCurveTo(-31, -15, -32, -20, -30, -22); g.closePath(); }, '#fff4e6', 2); },
    colaArdilla(c) { shape(c, g => { g.moveTo(-10, -6); g.bezierCurveTo(-34, -2, -40, -30, -28, -44); g.bezierCurveTo(-20, -53, -8, -48, -11, -39); g.bezierCurveTo(-14, -33, -20, -34, -20, -28); g.bezierCurveTo(-20, -20, -12, -16, -10, -6); g.closePath(); }, '#b14d1c'); c.beginPath(); c.moveTo(-17, -12); c.bezierCurveTo(-30, -16, -32, -32, -24, -40); c.strokeStyle = '#f0a065'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); },
    colaCoon(c) { const tail = g => { g.moveTo(-10, -7); g.bezierCurveTo(-24, -5, -34, -16, -30, -30); g.bezierCurveTo(-28, -36, -21, -35, -21.5, -29); g.bezierCurveTo(-23, -21, -18, -14, -9, -14.5); g.closePath(); }; shape(c, tail, '#8d8f99', 0); c.save(); c.beginPath(); tail(c); c.clip(); for (const p of [[-15, -16, -22, -7], [-22, -19, -31, -15], [-23, -25, -32, -24], [-21, -31, -29, -34]]) line(c, p, '#3b3d47', 2.6); c.restore(); shape(c, tail, null, 2.2); },
    colaBeaver(c) { shape(c, el(-18, -5, 10, 5, -0.35), '#6b4a2e'); c.save(); c.beginPath(); c.ellipse(-18, -5, 10, 5, -0.35, 0, T); c.clip(); for (let i = -3; i <= 3; i++) { line(c, [-24 + i * 3, -11, -14 + i * 3, 1], '#4e3420', .8); line(c, [-24 + i * 3, 1, -14 + i * 3, -11], '#4e3420', .8); } c.restore(); },
    alasAngel(c) { c.save(); c.translate(0, -8); c.scale(1.35, 1.35); shape(c, g => { g.moveTo(-3, -25); g.quadraticCurveTo(-17, -36, -21, -22); g.quadraticCurveTo(-15, -23, -13, -17); g.quadraticCurveTo(-9, -21, -3, -19); g.closePath(); }, '#ffffff', 1.6); shape(c, g => { g.moveTo(3, -25); g.quadraticCurveTo(17, -36, 21, -22); g.quadraticCurveTo(15, -23, 13, -17); g.quadraticCurveTo(9, -21, 3, -19); g.closePath(); }, '#ffffff', 1.6); line(c, [-15, -28, -11, -22.5], '#d6def0', 1); line(c, [15, -28, 11, -22.5], '#d6def0', 1); c.restore(); },
    alasMurci(c) { for (const s of [-1, 1]) shape(c, g => { g.moveTo(s * 10, -30); g.lineTo(s * 33, -38); g.quadraticCurveTo(s * 30, -28, s * 34, -20); g.quadraticCurveTo(s * 26, -24, s * 24, -16); g.quadraticCurveTo(s * 18, -22, s * 10, -18); g.closePath(); }, '#4a3a6a'); },
    alasMariposa(c) { for (const s of [-1, 1]) { shape(c, el(s * 20, -34, 10, 8, s * .5), '#ff6fb5'); shape(c, el(s * 17, -20, 6, 5, -s * .4), '#39d5e8'); dot(c, s * 21, -35, 2.4, '#fff'); } },
    capaAzul(c) { shape(c, g => { g.moveTo(-11, -34); g.lineTo(11, -34); g.lineTo(22, -2); g.quadraticCurveTo(0, 3, -22, -2); g.closePath(); }, '#2563eb'); },
    capaNecro(c) { shape(c, g => { g.moveTo(-11, -34); g.lineTo(11, -34); g.lineTo(19, -2); g.quadraticCurveTo(0, 2, -19, -2); g.closePath(); }, '#3b2457'); c.beginPath(); c.moveTo(-18.5, -3.4); c.quadraticCurveTo(0, 0.6, 18.5, -3.4); c.strokeStyle = '#5ef2d0'; c.lineWidth = 1.8; c.stroke(); },
    katana(c) { c.save(); c.globalAlpha = 0.35; line(c, [9, -22, 30, -50], '#22e3ff', 6); c.restore(); line(c, [9, -22, 30, -50], OL, 3.8); line(c, [9, -22, 30, -50], '#a5f3fc', 2); line(c, [10, -23.4, 29.4, -49.2], '#fff', 0.7); line(c, [5.6, -17.6, 9.6, -22.6], OL, 3.4); line(c, [5.6, -17.6, 9.6, -22.6], '#ff3df0', 1.6); },
    teclado(c) { c.save(); c.translate(19, -34); c.rotate(0.45); shape(c, rr(-5, -26, 10, 26, 2), '#111827', 1.6); ['#ff3348', '#ffcb3d', '#7be04a', '#22e3ff', '#a855f7', '#ff3df0'].forEach((col, i) => { c.fillStyle = col; c.fillRect(-3.4, -23.6 + i * 4, 2.6, 2.6); c.fillRect(0.6, -23.6 + i * 4, 2.6, 2.6); }); c.restore(); },
    baston(c) { line(c, [16, -2, 19, -62], OL, 4.2); line(c, [16, -2, 19, -62], '#5a4630', 2.2); shape(c, el(19, -65, 5, 4.6), '#efeadf', 1.5); dot(c, 17.3, -65.6, 1.3, '#5ef2d0'); dot(c, 20.7, -65.6, 1.3, '#5ef2d0'); },
    mochila(c) { shape(c, rr(8, -31, 12, 18, 4), '#7ee04a'); shape(c, rr(10, -24, 8, 4, 1), '#5cbf2c', 1.4); },
    propulsor(c) { shape(c, rr(-20, -32, 9, 20, 3), '#c3cbe0'); shape(c, poly(-19, -12, -15.5, -2, -12, -12), '#ff7a1a', 1.4); shape(c, poly(-18, -12, -15.5, -6, -13, -12), '#ffe27a', 0); },
    colaGato(c) { c.beginPath(); c.moveTo(-9, -10); c.bezierCurveTo(-22, -8, -26, -24, -18, -32); c.strokeStyle = OL; c.lineWidth = 7; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#444058'; c.lineWidth = 3.6; c.stroke(); },
  };
})());

;
// Fans of Rouflage · ARMARIO (dibujo, 2 de 2): los iconos de lo que no va en el cuerpo: bomba de humo, rastro del silbido, fantasma,
// efecto al congelarte, sello de despido, linterna, marco, título y gesto. Mismas ayudas que armario-dibujo.js (se añaden a ARD).
// Cada dibujo recibe (c, w): un cuadrado de w×w.
'use strict';
Object.assign(ARD, (() => {
  const { OL, T, shape, el, rr, poly, line, dot, starPath, otxt, vestida, cara, traza } = ARD;
  function humo(c, w, colores) {   // la bomba con su nube, al estilo de los hechizos del Rumble
    const col = colores || ['#9aa3b8', '#c8cfdc'];
    c.save(); c.translate(w / 2, w / 2); c.scale(w / 100, w / 100);
    for (const [i, [x, y, r]] of [[-16, -6, 13], [14, -8, 12], [0, -18, 14], [-6, 4, 12], [10, 6, 11]].entries()) shape(c, el(x, y, r, r * 0.9), col[i % col.length], 2.4);
    shape(c, el(0, 30, 9, 7), '#3d4063', 2.4); shape(c, rr(-3, 20, 6, 5, 1.5), '#9aa3b8', 1.6);
    c.restore();
  }
  function sabana(c, w, color = '#f4f1fa') {
    c.save(); c.translate(w / 2, w * .62); const e = w / 70; c.scale(e, e);
    shape(c, g => { g.moveTo(-14, 0); g.lineTo(-14, -14); g.arc(0, -14, 14, Math.PI, 0); g.lineTo(14, 0); for (let k = 0; k < 4; k++) g.quadraticCurveTo(14 - k * 7 - 3.5, 6 - (k % 2) * 4, 14 - (k + 1) * 7, 0); g.closePath(); }, color, 3);
    shape(c, el(-5, -15, 2, 2.8), OL, 0); shape(c, el(5, -15, 2, 2.8), OL, 0); c.restore();
  }
  function rastro(c, w, tipo) {
    c.lineWidth = w * .035; c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(w * .2, w * .8, w * .55, -1.2, -.35); c.stroke(); c.beginPath(); c.arc(w * .2, w * .8, w * .4, -1.2, -.35); c.stroke();
    for (const [i, [x, y]] of [[.45, .55], [.62, .38], [.78, .24]].entries()) {
      c.save(); c.translate(w * x, w * y); const s = w * .11;
      if (tipo === 'ondas') shape(c, el(0, 0, s * .4, s * .4), '#ffcb3d', w * .02);
      else if (tipo === 'notas') { shape(c, el(0, s * .6, s * .45, s * .35, -.4), ['#ffcb3d', '#ff6fb5', '#39d5e8'][i], w * .02); line(c, [s * .4, s * .5, s * .4, -s * .7, s * .9, -s * .4], OL, w * .03); }
      else if (tipo === 'pajaros') shape(c, poly(-s, 0, s, -s * .3, 0, s * .6), '#f4f1fa', w * .02);
      else if (tipo === 'burbujas') { shape(c, el(0, 0, s * (.5 + i * .15), s * (.5 + i * .15)), 'rgba(143,227,255,.5)', w * .02); dot(c, -s * .2, -s * .2, s * .12, '#fff'); }
      else if (tipo === 'estrellas') shape(c, g => starPath(g, 0, 0, s * .9, s * .4), '#ffcb3d', w * .02);
      else if (tipo === 'zzz') otxt(c, 'Z', 0, 0, s * 1.8, '#b48cff');
      else if (tipo === 'arcoiris') { c.lineWidth = w * .04; ['#ff4b5c', '#ffcb3d', '#7ee04a', '#39d5e8'].forEach((col, k) => { c.strokeStyle = col; c.beginPath(); c.arc(0, s * .6, s * (1 - k * .2), Math.PI, 0); c.stroke(); }); }
      else if (tipo === 'bellotas') { shape(c, el(0, s * .3, s * .5, s * .56), '#9a6a33', w * .016); shape(c, el(0, -s * .16, s * .6, s * .28), '#5b3a1c', w * .016); line(c, [0, -s * .44, s * .14, -s * .7], OL, w * .014); }
      else if (tipo === 'chispas') { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4; line(c, [Math.cos(a) * s * .3, Math.sin(a) * s * .3, Math.cos(a) * s, Math.sin(a) * s], '#ffe27a', w * .03); } }
      c.restore();
    }
  }
  // el fantasma del armario: el de la tienda, con su dibujo vivo de la partida (fantasmas-vivos.js) en el instante t; la galleta, el suyo
  function fantasma(c, w, tipo, t = 0.6) {
    if (tipo !== 'galleta' && typeof fantasmaVivo === 'function') { c.save(); c.translate(w / 2, w * 0.93); c.scale(w / 78, w / 78); fantasmaVivo(c, tipo, t, {}); c.restore(); return; }
    if (tipo === 'sabana') return sabana(c, w);
    if (tipo === 'dorado') return sabana(c, w, '#ffe27a');
    if (tipo === 'avion') { shape(c, poly(w * .1, w * .5, w * .9, w * .22, w * .5, w * .82, w * .44, w * .58), '#f4f1fa', w * .05); line(c, [w * .44, w * .58, w * .9, w * .22], OL, w * .05); return; }
    if (tipo === 'galleta') {   // la galleta con cola de Casper (espectador.js)
      c.save(); c.translate(w / 2, w * .95); c.scale(w / 72, w / 72); c.globalAlpha = .92;
      const s = g => { g.beginPath(); g.moveTo(-9, -32); g.bezierCurveTo(-3, -34, 3, -34, 9, -32); g.bezierCurveTo(13.5, -24, 14, -14, 11, -7); g.bezierCurveTo(8, -1, 4, 3, -1, 6); g.bezierCurveTo(-5, 9, -9, 7, -6, 3); g.bezierCurveTo(-6, 1, -10, 2, -11, -6); g.bezierCurveTo(-14, -14, -13.5, -24, -9, -32); g.closePath(); g.moveTo(11.5, -41.5); g.arc(0, -41.5, 11.5, 0, T); g.closePath(); };
      c.lineWidth = 6; c.strokeStyle = OL; c.lineJoin = 'round'; s(c); c.stroke(); line(c, [-10, -27, -18, -30], OL, 9); line(c, [10, -28, 18, -36], OL, 9);
      c.fillStyle = '#f4f1fa'; s(c); c.fill(); line(c, [-10, -27, -18, -30], '#f4f1fa', 5.5); line(c, [10, -28, 18, -36], '#f4f1fa', 5.5);
      cara(c); c.restore(); return;
    }
    if (tipo === 'caja') { shape(c, rr(w * .22, w * .35, w * .56, w * .45, 1), '#b98a4f', w * .04); shape(c, poly(w * .22, w * .35, w * .12, w * .22, w * .42, w * .22, w * .5, w * .35), '#c99a62', w * .04); shape(c, el(w * .4, w * .55, w * .03, w * .045), OL, 0); shape(c, el(w * .6, w * .55, w * .03, w * .045), OL, 0); return; }
    if (tipo === 'bola') { shape(c, g => { for (let k = 0; k < 12; k++) { const a = k / 12 * T, r = w * (.3 + (k % 2) * .06); g.lineTo(w / 2 + Math.cos(a) * r, w * .52 + Math.sin(a) * r); } g.closePath(); }, '#ece6d8', w * .04); line(c, [w * .35, w * .45, w * .55, w * .58, w * .62, w * .4], 'rgba(32,16,44,.35)', w * .02); return; }
    if (tipo === 'globo') { line(c, [w / 2, w * .66, w * .48, w * .95], OL, w * .02); shape(c, el(w / 2, w * .4, w * .24, w * .28), '#ff6fb5', w * .04); shape(c, el(w * .43, w * .38, w * .025, w * .04), OL, 0); shape(c, el(w * .57, w * .38, w * .025, w * .04), OL, 0); return; }
    if (tipo === 'nube') { shape(c, g => { g.arc(w * .35, w * .5, w * .16, Math.PI * .5, Math.PI * 1.5); g.arc(w * .5, w * .38, w * .18, Math.PI, 0); g.arc(w * .66, w * .5, w * .16, Math.PI * 1.5, Math.PI * .5); g.closePath(); }, '#e8eefc', w * .04); shape(c, el(w * .44, w * .48, w * .025, w * .04), OL, 0); shape(c, el(w * .58, w * .48, w * .025, w * .04), OL, 0); return; }
    if (tipo === 'polaroid') { shape(c, rr(w * .22, w * .16, w * .56, w * .68, 1), '#fff', w * .04); c.fillStyle = '#39275e'; c.fillRect(w * .28, w * .22, w * .44, w * .44); c.save(); c.translate(w * .28, w * .2); sabana(c, w * .44); c.restore(); otxt(c, tr('ADIÓS'), w / 2, w * .76, w * .08, '#fff6ea'); return; }
    sabana(c, w);
  }
  function congelar(c, w, tipo) {
    vestida(c, w, w, { sinCara: true });
    c.save(); c.globalAlpha = .9;
    if (tipo === 'destello') for (let k = 0; k < 8; k++) { const a = k / 8 * T; line(c, [w / 2 + Math.cos(a) * w * .2, w * .45 + Math.sin(a) * w * .2, w / 2 + Math.cos(a) * w * .42, w * .45 + Math.sin(a) * w * .42], '#fff', w * .03); }
    else if (tipo === 'escarcha') for (const [x, y] of [[.3, .3], [.72, .5], [.4, .75]]) for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; line(c, [w * x - Math.cos(a) * w * .07, w * y - Math.sin(a) * w * .07, w * x + Math.cos(a) * w * .07, w * y + Math.sin(a) * w * .07], '#8fe3ff', w * .025); }
    else if (tipo === 'pegatina') shape(c, poly(w * .62, w * .2, w * .8, w * .2, w * .62, w * .38), '#e0dbe8', w * .02);
    else if (tipo === 'confeti') for (let k = 0; k < 18; k++) { c.save(); c.translate(w * (.15 + (k * .37) % .7), w * (.1 + (k * .53) % .8)); c.rotate(k); shape(c, rr(-w * .025, -w * .012, w * .05, w * .024, 1), ['#ff4b5c', '#ffcb3d', '#7ee04a', '#39d5e8'][k % 4], w * .008); c.restore(); }
    else if (tipo === 'flash') { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(w / 2, w * .45, w * .42, 0, T); c.fill(); }
    else if (tipo === 'tinta') for (let k = 0; k < 7; k++) dot(c, w * (.25 + (k * .41) % .5), w * (.2 + (k * .29) % .7), w * (.04 + (k % 3) * .02), 'rgba(57,40,94,.7)');
    c.restore();
  }
  function sello(c, w, tipo) {
    if (tipo === 'grapa') { shape(c, rr(w * .25, w * .35, w * .5, w * .4, 1), '#fff', w * .03); line(c, [w * .35, w * .3, w * .35, w * .4, w * .65, w * .4, w * .65, w * .3], '#9aa3b8', w * .05); return; }
    if (tipo === 'firma') { c.beginPath(); c.moveTo(w * .15, w * .6); c.bezierCurveTo(w * .3, w * .2, w * .35, w * .8, w * .5, w * .45); c.bezierCurveTo(w * .6, w * .3, w * .7, w * .7, w * .85, w * .4); c.strokeStyle = '#2e8bff'; c.lineWidth = w * .03; c.lineCap = 'round'; c.stroke(); return; }
    if (tipo === 'huella') { shape(c, el(w / 2, w * .58, w * .14, w * .12), 'rgba(255,75,92,.85)', 0); for (const [x, y] of [[.36, .4], [.46, .34], [.56, .34], [.66, .4]]) dot(c, w * x, w * y, w * .05, 'rgba(255,75,92,.85)'); return; }
    const col = { rojo: '#ff4b5c', oro: '#ffcb3d', azul: '#2e8bff', verde: '#7ee04a' }[tipo] || '#ff4b5c';
    c.save(); c.translate(w / 2, w / 2); c.rotate(-.18); c.scale(w / 100, w / 100);
    shape(c, rr(-46, -17, 92, 34, 5), col + '22', 3.6); c.strokeStyle = col; c.lineWidth = 2.6; c.strokeRect(-42, -13, 84, 26);
    otxt(c, tr(tipo === 'oro' ? 'ASCENDIDO' : 'DESPEDIDO'), 0, 1, 15, col, 78);
    c.restore();
  }
  function linterna(c, w, col, borde) {
    c.save(); c.scale(w / 100, w / 100);
    shape(c, rr(2, 2, 96, 96, 12), '#120b22', 3);
    const g = c.createRadialGradient(20, 70, 2, 20, 70, 90); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(20, 70); c.lineTo(95, 15); c.lineTo(98, 65); c.closePath(); c.fill();
    if (borde === 'puntos') c.setLineDash([3, 3]);
    if (borde) { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 70); c.lineTo(95, 15); c.moveTo(20, 70); c.lineTo(98, 65); c.stroke(); c.setLineDash([]); }
    if (borde === 'estrellas') for (let k = 1; k < 4; k++) shape(c, gg => starPath(gg, 20 + k * 20, 70 - k * 14, 5, 2.2), '#ffcb3d', 1);
    c.save(); c.translate(20, 72); c.rotate(-0.55); shape(c, rr(-10, -5, 20, 10, 3), '#3d4063', 2); shape(c, rr(8, -7, 6, 14, 2), col.replace(/^rgba\(/, 'rgb(').replace(/,[^,]*\)$/, ')'), 2); c.restore();
    c.restore();
  }
  const COLOR_MARCO = { madera: '#b98a4f', oro: '#ffcb3d', neon: '#39d5e8', cinta: '#f4e6a0', pixel: '#7ee04a', corcho: '#c99a62' };
  // el marco: `dibuja(c, w, h)` pinta lo de dentro (la galleta del perfil); si no, una galleta de siempre
  function marco(c, w, tipo, dibuja, h = w) {
    const col = COLOR_MARCO[tipo] || COLOR_MARCO.madera, x = w * .1, y = h * .08, mw = w * .8, mh = h * .84, b = w * .055;
    shape(c, rr(x - b, y - b, mw + 2 * b, mh + 2 * b, w * .05), col, w * .03);
    if (tipo === 'corcho') for (let k = 0; k < 60; k++) dot(c, x - b + (k * 37.3) % (mw + 2 * b), y - b + (k * 53.7) % (mh + 2 * b), w * .012, 'rgba(90,50,10,.3)');
    if (tipo === 'madera') for (let k = 0; k < 4; k++) line(c, [x - b + 2, y + mh * (.1 + k * .25), x - b + 2, y + mh * (.2 + k * .25)], 'rgba(90,50,10,.35)', w * .012);
    shape(c, rr(x, y, mw, mh, w * .02), '#2a1746', w * .025);
    c.save(); c.beginPath(); c.rect(x, y, mw, mh); c.clip(); if (dibuja) dibuja(c, w, h); else vestida(c, w, h * .9, { esc: w / 100 }); c.restore();
    if (tipo === 'neon') { c.save(); c.shadowColor = col; c.shadowBlur = w * .08; c.lineWidth = w * .03; c.strokeStyle = col; c.strokeRect(x, y, mw, mh); c.restore(); }
    if (tipo === 'cinta') for (const [cx, r] of [[x, -.7], [x + mw, .7]]) { c.save(); c.translate(cx, y); c.rotate(r); shape(c, rr(-w * .12, -w * .035, w * .24, w * .07, 1), 'rgba(244,230,160,.85)', w * .012); c.restore(); }
    if (tipo === 'corcho') for (const [cx, cy] of [[x, y], [x + mw, y]]) { dot(c, cx, cy, w * .045, OL); dot(c, cx, cy, w * .032, '#ff4b5c'); dot(c, cx - w * .01, cy - w * .01, w * .01, '#fff'); }
    if (tipo === 'pixel') { c.fillStyle = OL; for (const [cx, cy] of [[x, y], [x + mw, y], [x, y + mh], [x + mw, y + mh]]) c.fillRect(cx - w * .04, cy - w * .04, w * .08, w * .08); }
    if (tipo === 'oro') for (const [cx, cy] of [[x, y], [x + mw, y], [x, y + mh], [x + mw, y + mh]]) shape(c, g => starPath(g, cx, cy, w * .05, w * .022, 4), '#fff7d6', w * .012);
  }
  function titulo(c, w, txt, col) { shape(c, rr(w * .03, w * .32, w * .94, w * .36, w * .1), '#160d28', w * .032); c.lineWidth = w * .016; c.strokeStyle = col; c.beginPath(); c.roundRect(w * .07, w * .36, w * .86, w * .28, w * .08); c.stroke(); otxt(c, tr(txt), w / 2, w * .51, w * .13, col, w * .8); }
  function gesto(c, w, tipo) {
    vestida(c, w, w, { esc: w / 84 });
    c.save(); c.translate(w / 2, w * .95); c.scale(w / 84, w / 84);
    const extra = {
      saludo: () => otxt(c, tr('¡HOLA!'), 16, -64, 9, '#fff6ea'),
      baile: () => { for (const s of [-1, 1]) shape(c, g => starPath(g, s * 22 - 2, -50, 4.5, 2), '#ffcb3d', 1.2); },
      reverencia: () => shape(c, el(0, -66, 4, 4), '#ffcb3d', 1.5),
      risa: () => { otxt(c, 'JA', 18, -56, 9, '#ffcb3d'); otxt(c, 'JA', -20, -50, 9, '#ffcb3d'); },
      llorar: () => { shape(c, el(-3, -36, 1.4, 2.4), '#8fe3ff', 0); shape(c, el(8, -36, 1.4, 2.4), '#8fe3ff', 0); },
      selfie: () => { shape(c, rr(14, -48, 8, 13, 2), '#3d4063', 1.5); dot(c, 18, -45, 1.2, '#39d5e8'); },
      cafe: () => { shape(c, rr(13, -26, 8, 9, 1.5), '#fff', 1.5); c.beginPath(); c.moveTo(16, -28); c.quadraticCurveTo(18, -32, 16, -35); c.strokeStyle = '#c3cbe0'; c.lineWidth = 1; c.stroke(); },
      dormir: () => { otxt(c, 'Z', 16, -56, 9, '#b48cff'); otxt(c, 'z', 22, -64, 7, '#b48cff'); },
    };
    if (extra[tipo]) extra[tipo](); c.restore();
  }
  return { humo, rastro, fantasma, congelar, sello, linterna, marco, titulo, gesto, COLOR_MARCO };
})());

;
// Fans of Rouflage · ARMARIO (dibujo, 3): las piezas de cuerpo de los personajes del Rumble que faltaban (CyberMarine, HackerKid, Minotaur,
// StreamKing…): lo que se pone en la cabeza, en la espalda, los ojos y las bocas nuevos. Mismo estilo y mismas medidas que armario-dibujo.js
// (cabeza con el centro en 0,-41.5 y radio 11.5; los ojos y las bocas reciben el centro de los ojos). Se añaden a las tablas de ARD.
'use strict';
(() => {
  const { OL, T, shape, el, rr, poly, line, dot, starPath, CABEZAS, ESPALDAS, OJOS, BOCAS } = ARD;
  const cupula = (c, col, y0 = -43, y1 = -58, w = 12) => shape(c, g => { g.moveTo(-w, y0); g.quadraticCurveTo(-w - 1, y1, 0, y1 - 0.4); g.quadraticCurveTo(w + 1, y1, w, y0); g.closePath(); }, col, 1.8);
  const cuerno = (c, s, x, y, col) => shape(c, g => { g.moveTo(s * x, y); g.quadraticCurveTo(s * (x + 11), y - 2, s * (x + 8), y - 14); g.quadraticCurveTo(s * (x + 4), y - 6, s * (x - 3), y - 2); g.closePath(); }, col, 1.7);

  /* ---------- en la cabeza ---------- */
  Object.assign(CABEZAS, {
    cascoMarine(c) { cupula(c, '#2f6fe0'); shape(c, rr(-9.5, -51.5, 19, 4.6, 2), '#22e3ff', 1.3); line(c, [0, -58.4, 0, -52], '#1d4ed8', 1.6); },
    capucha(c) { c.beginPath(); c.arc(0, -42, 13.4, Math.PI * 0.86, Math.PI * 2.14); c.lineWidth = 6.6; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); c.lineWidth = 4.2; c.strokeStyle = '#166534'; c.stroke(); shape(c, poly(-6, -55.5, 0, -60, 6, -55.5), '#166534', 1.6); },
    gorroNeon(c) { cupula(c, '#111827', -45, -56, 11.5); line(c, [-11.4, -46.6, 11.4, -46.6], '#ff3df0', 2.2); shape(c, poly(8, -48, 20, -45.6, 19, -43.4, 8, -45.2), '#111827', 1.5); },
    cinta(c) { shape(c, poly(-11.4, -48.6, -21, -46, -18, -44.6, -21.6, -42, -11.4, -45.2), '#ef4444', 1.4); shape(c, rr(-11.8, -51.6, 23.6, 5, 1.6), '#ef4444', 1.7); line(c, [-11, -49.1, 11, -49.1], '#fff', 1.2); },
    vapor(c) { for (const [x, y, r] of [[-14, -49, 3.6], [-17, -54, 2.6], [14, -49, 3.6], [17, -54, 2.6]]) shape(c, el(x, y, r, r), '#fff', 1.3); line(c, [4, -52.4, 7.4, -49.4, 5.2, -47.6, 8.4, -45.4], '#ef4444', 1.5); },
    pantallaRec(c) { shape(c, rr(-10, -67, 20, 15, 3), '#6d28d9', 1.8); shape(c, rr(-8, -65, 16, 10, 1.6), '#0f172a', 1.1); c.fillStyle = '#22e3ff'; for (const [x, y] of [[-3, -63], [1, -63], [-5, -60.4], [-3, -60.4], [-1, -60.4], [1, -60.4], [3, -60.4], [-5, -57.8], [3, -57.8]]) c.fillRect(x, y, 2, 2); shape(c, rr(-5, -53, 10, 2.4), '#4c1d95', 1.2); },
    alitas(c) { for (const s of [-1, 1]) { shape(c, el(s * 14.4, -51, 5.4, 2.8, -s * 0.6), '#fff', 1.4); shape(c, el(s * 12.4, -47.6, 4, 2.2, -s * 0.2), '#fbcfe8', 1.2); } shape(c, g => { g.moveTo(0, -55); g.bezierCurveTo(-9, -62, -3, -68, 0, -62); g.bezierCurveTo(3, -68, 9, -62, 0, -55); g.closePath(); }, '#ff6fb5', 1.5); },
    cascoAlado(c) { cupula(c, '#cbd5e1', -43.4, -57.6, 11.6); line(c, [0, -57.6, 0, -49], '#94a3b8', 1.5); for (const s of [-1, 1]) { shape(c, g => { g.moveTo(s * 11, -50); g.quadraticCurveTo(s * 22, -56, s * 24, -66); g.quadraticCurveTo(s * 18, -62, s * 15, -60); g.quadraticCurveTo(s * 18, -57, s * 11, -53); g.closePath(); }, '#fff', 1.5); } },
    coronaRayos(c) { shape(c, poly(-10, -51.6, -11, -61, -5.6, -55.6, -2, -64.5, 2, -55.6, 7, -64, 11, -55, 10, -51.6), '#fde047', 1.7); shape(c, poly(-1, -62, 3, -57, 0.4, -57, 2.6, -52.4, -3, -58.4, -0.4, -58.4), '#38bdf8', 1.1); },
    cuernosToro(c) { cuerno(c, -1, 8, -49, '#f1e8cf'); cuerno(c, 1, 8, -49, '#f1e8cf'); shape(c, el(0, -53, 6.6, 3.2), '#5b3a20', 1.4); },
    coronaPixel(c) { shape(c, poly(-9.4, -51.6, -9.4, -62, -6, -62, -6, -58, -2.6, -58, -2.6, -65, 2.6, -65, 2.6, -58, 6, -58, 6, -62, 9.4, -62, 9.4, -51.6), '#ffcb3d', 1.7); c.fillStyle = '#ff4b5c'; c.fillRect(-1.2, -63, 2.4, 2.4); },
    orejasSynth(c) { shape(c, poly(-11, -47, -12.4, -60, -3.4, -51), '#c026d3', 1.7); shape(c, poly(11, -47, 12.4, -60, 3.4, -51), '#c026d3', 1.7); c.beginPath(); c.arc(0, -42, 13, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 4.4; c.strokeStyle = OL; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = '#22e3ff'; c.stroke(); shape(c, rr(-15, -45, 4.6, 8, 2), '#22e3ff', 1.4); shape(c, rr(10.4, -45, 4.6, 8, 2), '#22e3ff', 1.4); },
    sombreroStonks(c) { shape(c, g => { g.moveTo(-8.8, -51); g.quadraticCurveTo(-9.6, -62.5, 0, -62.6); g.quadraticCurveTo(9.6, -62.5, 8.8, -51); g.closePath(); }, '#1f2937', 1.7); shape(c, el(0, -51.4, 13.4, 2.8), '#1f2937', 1.6); c.fillStyle = '#16a34a'; c.fillRect(-8.6, -55.2, 17.2, 2.4); shape(c, poly(-3, -56.6, 0, -61, 3, -56.6, 1.2, -56.6, 1.2, -53.4, -1.2, -53.4, -1.2, -56.6), '#4ade80', 0.9); },
    orejasChonk(c) { shape(c, poly(-11.6, -46, -12.4, -58, -3.6, -50), '#fb923c', 1.7); shape(c, poly(11.6, -46, 12.4, -58, 3.6, -50), '#fb923c', 1.7); for (const x of [-3.4, 0, 3.4]) line(c, [x, -53.4, x * 0.8, -49.4], '#9a3412', 1.5); },
    huesoPelo(c) { line(c, [-8, -58.4, 8, -54], OL, 5.4); line(c, [-8, -58.4, 8, -54], '#f5f5f4', 3.2); for (const [x, y] of [[-8.6, -60], [-8.8, -56.6], [8.6, -55.6], [8.8, -52.4]]) shape(c, el(x, y, 2.3, 2.3), '#f5f5f4', 1.2); },
    cerebro(c) { shape(c, g => { g.moveTo(-8.6, -51); g.bezierCurveTo(-13, -58, -6, -63, -2, -59); g.bezierCurveTo(1, -64, 9, -62, 8.6, -55); g.bezierCurveTo(12, -54, 10, -50, 7, -51); g.closePath(); }, '#f9a8d4', 1.6); c.beginPath(); c.moveTo(-6, -56); c.quadraticCurveTo(-3, -60, 0, -56); c.quadraticCurveTo(3, -52.6, 6, -57); c.strokeStyle = '#be185d'; c.lineWidth = 1.1; c.stroke(); },
    gorroMago(c) { c.save(); c.globalAlpha = 0.9; shape(c, poly(-9.4, -50, 3, -74, 10.4, -50), '#6366f1', 1.7); shape(c, el(0.4, -50.4, 14.6, 3.2), '#4f46e5', 1.6); c.restore(); shape(c, g => starPath(g, 1, -60, 2.4, 1, 5), '#ffe27a', 0.8); dot(c, -3, -54, 1, '#ffe27a'); },
    cascoViking(c) { cuerno(c, -1, 9, -48, '#fff7ea'); cuerno(c, 1, 9, -48, '#fff7ea'); cupula(c, '#9ca3af', -45, -57.4, 11.6); shape(c, rr(-11.8, -48.4, 23.6, 3, 1.2), '#6b7280', 1.4); },
    boina(c) { shape(c, el(1.6, -53.6, 12.6, 5, -0.16), '#18181b', 1.7); line(c, [3, -58.4, 3.8, -61], OL, 3); shape(c, g => starPath(g, -6, -53.4, 2.5, 1.1, 5), '#ffcb3d', 0.9); },
    sombreroDetective(c) { shape(c, rr(-8.6, -62.4, 17.2, 12, 4), '#78716c', 1.7); c.fillStyle = '#1c1917'; c.fillRect(-8.6, -55.8, 17.2, 3); shape(c, el(0, -51.4, 15, 3.1), '#57534e', 1.7); line(c, [-3, -62.2, -1, -58.4], '#44403c', 1.2); },
    flashCabeza(c) { shape(c, rr(-8, -64.6, 16, 9.6, 2.4), '#e5e7eb', 1.8); shape(c, rr(-5.8, -62.6, 11.6, 5, 1.2), '#fde047', 1.1); for (const a of [-0.9, -0.3, 0.3, 0.9]) line(c, [Math.sin(a) * 11, -66 - Math.cos(a) * 1.5, Math.sin(a) * 15, -69 - Math.cos(a) * 2.4], '#facc15', 1.5); },
    coronaStream(c) { shape(c, poly(-10, -51.6, -10.6, -62, -5.4, -56.4, 0, -64, 5.4, -56.4, 10.6, -62, 10, -51.6), '#9146ff', 1.7); dot(c, 0, -57.4, 2.4, OL); dot(c, 0, -57.4, 1.6, '#ef4444'); },
    cascoMod(c) { cupula(c, '#475569', -43.6, -57.6, 11.8); c.beginPath(); c.arc(0, -51.6, 3.9, 0, T); c.lineWidth = 2.8; c.strokeStyle = OL; c.stroke(); c.lineWidth = 1.5; c.strokeStyle = '#ef4444'; c.stroke(); line(c, [-2.6, -54.4, 2.6, -48.8], '#ef4444', 1.5); },
    orejasVaca(c) { cuerno(c, -1, 5, -50, '#fff7ea'); cuerno(c, 1, 5, -50, '#fff7ea'); for (const s of [-1, 1]) { shape(c, el(s * 13.4, -46.4, 5.4, 3, s * 0.5), '#fff', 1.6); shape(c, el(s * 14, -46.4, 2, 1.4, s * 0.5), '#18181b', 0); } },
  });

  /* ---------- espalda (detrás del cuerpo) ---------- */
  const rueda = (c, x, y, r, col, lw = 2.2) => shape(c, el(x, y, r, r), col, lw);
  Object.assign(ESPALDAS, {
    mochilaMarine(c) { line(c, [-17, -33, -17, -50], OL, 3.4); line(c, [-17, -33, -17, -50], '#cbd5e1', 1.6); dot(c, -17, -51, 2.3, '#22e3ff'); shape(c, rr(-24, -34, 13, 24, 3), '#2f6fe0', 2); line(c, [-19, -31, -19, -13], '#22e3ff', 1.4); },
    portatil(c) { c.save(); c.translate(16, -26); c.rotate(0.28); shape(c, rr(-2, -13, 16, 13, 1.6), '#374151', 1.8); shape(c, rr(0, -11, 12, 9, 1), '#0f172a', 0.8); c.fillStyle = '#4ade80'; c.fillRect(1.6, -9.4, 5, 1.2); c.fillRect(1.6, -6.8, 8, 1.2); c.fillRect(1.6, -4.4, 3.6, 1.2); c.restore(); },
    rifle(c) { line(c, [4, -12, 34, -50], OL, 5); line(c, [4, -12, 34, -50], '#374151', 2.8); line(c, [10, -17.6, 17, -26.6], '#ff3df0', 1.2); shape(c, rr(15, -33, 8, 3, 1.2), '#111827', 1.3); dot(c, 34, -50, 1.6, '#ff3df0'); },
    cronometro(c) { rueda(c, -19, -22, 10, '#fff7ea', 2.2); shape(c, rr(-21.4, -34.4, 4.8, 3.4, 1), '#cbd5e1', 1.4); line(c, [-19, -22, -19, -28], '#ef4444', 1.5); line(c, [-19, -22, -14.6, -20], OL, 1.3); dot(c, -19, -22, 1.2, OL); },
    mandoRoto(c) { c.save(); c.translate(19, -24); c.rotate(0.5); shape(c, g => { g.moveTo(-9, -4); g.quadraticCurveTo(-11, 5, -4, 6); g.lineTo(0, 1); g.lineTo(-2, -2); g.lineTo(0, -5); g.closePath(); }, '#ef4444', 1.7); shape(c, g => { g.moveTo(11, -3); g.quadraticCurveTo(13, 6, 6, 6); g.lineTo(2, 2); g.lineTo(4, -1); g.lineTo(1, -5); g.closePath(); }, '#ef4444', 1.7); dot(c, -6, -1, 1.4, OL); dot(c, 8, 0, 1.4, OL); c.restore(); },
    joystick(c) { shape(c, rr(14, -16, 14, 9, 2.4), '#6d28d9', 1.9); line(c, [21, -16, 21, -29], OL, 3.6); line(c, [21, -16, 21, -29], '#cbd5e1', 1.6); rueda(c, 21, -31, 4.2, '#ef4444', 1.8); dot(c, 19.8, -32.2, 1, '#fff'); },
    arcoCupido(c) { c.beginPath(); c.moveTo(14, -52); c.quadraticCurveTo(32, -30, 14, -6); c.strokeStyle = OL; c.lineWidth = 4.6; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#ff6fb5'; c.lineWidth = 2.4; c.stroke(); line(c, [14, -52, 14, -6], '#fff7ea', 0.9); line(c, [14, -29, 30, -29], OL, 1.5); shape(c, poly(30, -29, 25, -32.6, 25, -25.4), '#ff4b5c', 1); },
    escudoRedondo(c) { rueda(c, -20, -24, 12, '#cbd5e1', 2.4); rueda(c, -20, -24, 7, '#2563eb', 1.5); rueda(c, -20, -24, 2.6, '#cbd5e1', 1.2); },
    martilloRayo(c) { line(c, [16, -4, 24, -52], OL, 4.8); line(c, [16, -4, 24, -52], '#5a4630', 2.6); shape(c, rr(15, -62, 18, 11, 2.4), '#94a3b8', 1.9); shape(c, poly(26, -61, 22, -56, 25, -56, 22, -51, 29, -57.4, 26, -57.4), '#fde047', 0.9); },
    hachaDoble(c) { line(c, [16, -2, 18, -64], OL, 4.4); line(c, [16, -2, 18, -64], '#5a4630', 2.2); for (const s of [-1, 1]) shape(c, g => { g.moveTo(18, -60 - s * 3); g.quadraticCurveTo(18 + s * 15, -66 - s * 4, 18 + s * 12, -50 + s * 2); g.quadraticCurveTo(18 + s * 6, -53, 18, -50 + s * 2); g.closePath(); }, '#cbd5e1', 1.8); },
    capaMeme(c) { shape(c, g => { g.moveTo(-11, -34); g.lineTo(11, -34); g.lineTo(23, -2); g.quadraticCurveTo(0, 3, -23, -2); g.closePath(); }, '#f97316', 2.2); c.fillStyle = '#fed7aa'; for (const [x, y] of [[-12, -14], [-4, -9], [6, -15], [12, -8], [-8, -22], [4, -24]]) c.fillRect(x, y, 3, 3); },
    tecladoSynth(c) { c.save(); c.translate(-20, -16); c.rotate(-0.55); shape(c, rr(-4, -26, 9, 30, 2), '#111827', 1.8); for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#22e3ff' : '#f4f1fa'; c.fillRect(-2.4, -24 + k * 4, 5.4, 3); } c.restore(); },
    flechaStonks(c) { shape(c, poly(-27, -9, -19, -9, -19, -26, -13, -26, -23, -42, -33, -26, -27, -26), '#16a34a', 2); line(c, [-23, -37, -23, -14], '#86efac', 1); },
    colaChonk(c) { shape(c, el(-19, -10, 11, 6, -0.5), '#fb923c', 2); c.save(); c.beginPath(); c.ellipse(-19, -10, 11, 6, -0.5, 0, T); c.clip(); for (const x of [-26, -20, -14]) line(c, [x, -22, x + 6, 2], '#9a3412', 2); c.restore(); },
    costillar(c) { for (const [y, w] of [[-30, 14], [-23, 16], [-16, 14]]) { c.beginPath(); c.arc(-4, y, w, Math.PI * 0.82, Math.PI * 1.18); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#f5f5f4'; c.stroke(); } line(c, [-18, -34, -18, -12], '#f5f5f4', 2); },
    brazoZombi(c) { line(c, [-8, -14, -24, -22], OL, 7); line(c, [-8, -14, -24, -22], '#84cc16', 4.4); rueda(c, -26, -23, 4.6, '#84cc16', 1.8); line(c, [-28, -26, -31, -29], '#84cc16', 2); line(c, [-26, -28, -26, -32], '#84cc16', 2); },
    colaEspectro(c) { c.save(); c.globalAlpha = 0.82; shape(c, g => { g.moveTo(-8, -26); g.bezierCurveTo(-26, -30, -30, -6, -36, -4); g.quadraticCurveTo(-30, -3, -27, -8); g.quadraticCurveTo(-23, -1, -17, -6); g.quadraticCurveTo(-13, 0, -8, -6); g.closePath(); }, '#e0f2fe', 1.8); c.restore(); },
    escudoViking(c) { rueda(c, -20, -24, 13, '#a16207', 2.4); for (let k = -2; k <= 2; k++) line(c, [-20 + k * 4.8, -35, -20 + k * 4.8, -13], '#713f12', 1); rueda(c, -20, -24, 4, '#9ca3af', 1.6); },
    claqueta(c) { c.save(); c.translate(15, -26); c.rotate(0.3); shape(c, rr(0, -12, 17, 12, 1.2), '#18181b', 1.8); c.save(); c.beginPath(); c.rect(0.6, -17, 16, 4.8); c.clip(); shape(c, rr(0, -17, 17, 5, 1), '#fff', 1.6); c.fillStyle = '#18181b'; for (let x = -2; x < 18; x += 6) { c.beginPath(); c.moveTo(x, -17); c.lineTo(x + 3, -17); c.lineTo(x + 0.4, -12); c.lineTo(x - 2.6, -12); c.fill(); } c.restore(); line(c, [3, -7, 14, -7], '#fff', 1); line(c, [3, -4, 10, -4], '#fff', 1); c.restore(); },
    lupa(c) { line(c, [10, -10, 22, -26], OL, 5); line(c, [10, -10, 22, -26], '#5a4630', 2.8); c.beginPath(); c.arc(28, -36, 10, 0, T); c.fillStyle = 'rgba(190,235,255,.5)'; c.fill(); c.lineWidth = 4.2; c.strokeStyle = OL; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = '#fbbf24'; c.stroke(); line(c, [23, -40, 26, -43], '#fff', 1.4); },
    camaraGrande(c) { shape(c, rr(12, -34, 18, 13, 2.4), '#27272a', 1.9); shape(c, rr(16, -37, 7, 4, 1.2), '#27272a', 1.4); rueda(c, 24, -27.4, 4.6, '#e5e7eb', 1.8); rueda(c, 24, -27.4, 2.2, '#38bdf8', 1); dot(c, 14.4, -31.6, 1, '#ef4444'); },
    anilloLuz(c) { c.beginPath(); c.arc(0, -42, 21, 0, T); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#fff7ea'; c.stroke(); line(c, [0, -21, 0, -4], OL, 3.4); line(c, [0, -21, 0, -4], '#9ca3af', 1.6); },
    martillo(c) { line(c, [16, -4, 22, -50], OL, 5); line(c, [16, -4, 22, -50], '#5a4630', 2.8); shape(c, rr(11, -64, 22, 14, 2.4), '#475569', 2); c.beginPath(); c.arc(22, -57, 4.2, 0, T); c.lineWidth = 1.6; c.strokeStyle = '#ef4444'; c.stroke(); line(c, [19, -60, 25, -54], '#ef4444', 1.6); },
    tanqueMecha(c) { shape(c, rr(-25, -35, 14, 24, 3), '#f472b6', 2); shape(c, rr(-21, -44, 6, 10, 1.6), '#9ca3af', 1.6); for (const [x, y, r] of [[-18, -49, 3.4], [-14, -54, 2.6], [-21, -56, 2.2]]) dot(c, x, y, r, 'rgba(235,235,245,.85)'); c.fillStyle = '#18181b'; c.fillRect(-23, -26, 4, 4); c.fillRect(-18, -20, 3, 3); },
  });

  /* ---------- ojos y bocas nuevos (c, x, y = centro de los ojos) ---------- */
  Object.assign(OJOS, {
    enfadado(c, x, y) { for (const s of [-1, 1]) { shape(c, el(x + s * 4.4, y - 0.2, 2.3, 2.6), '#fff', 1.2); dot(c, x + s * 4.4, y, 1.2, OL); line(c, [x + s * 7.4, y - 4.2, x + s * 2.4, y - 2.4], OL, 1.7); } },
    pixel(c, x, y) { c.fillStyle = OL; for (const s of [-1, 1]) { c.fillRect(x + s * 4.4 - 1.6, y - 2.6, 3.2, 5.2); } c.fillStyle = '#22e3ff'; for (const s of [-1, 1]) c.fillRect(x + s * 4.4 - 0.6, y - 1.6, 1.2, 1.2); },
    electrico(c, x, y) { for (const s of [-1, 1]) { shape(c, poly(x + s * 4.4 + 1.6, y - 4, x + s * 4.4 - 1.6, y, x + s * 4.4 + 0.4, y, x + s * 4.4 - 1.2, y + 4, x + s * 4.4 + 2.2, y - 1.2, x + s * 4.4 + 0.2, y - 1.2), '#facc15', 1); } },
    neonojos(c, x, y) { for (const s of [-1, 1]) { c.save(); c.shadowColor = '#22e3ff'; c.shadowBlur = 3; shape(c, el(x + s * 4.4, y - 0.4, 2, 2.6), '#a5f3fc', 0.9); c.restore(); dot(c, x + s * 4.4 + 0.3, y - 0.4, 0.9, '#0f172a'); } },
    dorados(c, x, y) { for (const s of [-1, 1]) { shape(c, el(x + s * 4.4, y - 0.4, 2.4, 2.8), '#fde047', 1); dot(c, x + s * 4.4, y - 0.4, 1, OL); } line(c, [x - 8, y - 4.4, x - 2.4, y - 3.4], '#fde047', 1.2); line(c, [x + 8, y - 4.4, x + 2.4, y - 3.4], '#fde047', 1.2); },
    cruces(c, x, y) { for (const s of [-1, 1]) { line(c, [x + s * 4.4 - 1.8, y - 2, x + s * 4.4 + 1.8, y + 2], OL, 1.5); line(c, [x + s * 4.4 + 1.8, y - 2, x + s * 4.4 - 1.8, y + 2], OL, 1.5); } },
  });
  Object.assign(BOCAS, {
    grito(c, x, y) { shape(c, el(x, y + 4.4, 3.6, 3.2), '#5a1530', 1.4); c.fillStyle = '#fff'; c.fillRect(x - 2.6, y + 1.8, 5.2, 1.6); },
    gato(c, x, y) { c.beginPath(); c.moveTo(x - 4, y + 2.4); c.quadraticCurveTo(x - 2, y + 5.6, x, y + 2.8); c.quadraticCurveTo(x + 2, y + 5.6, x + 4, y + 2.4); c.lineWidth = 1.3; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); dot(c, x, y + 1.6, 1, '#ff6fb5'); },
    dientes(c, x, y) { shape(c, rr(x - 4.8, y + 2, 9.6, 4.4, 1), '#fff', 1.3); for (const k of [-1.6, 1.6]) line(c, [x + k, y + 2, x + k, y + 6.4], OL, 0.8); },
  });
})();

;
// Fans of Rouflage · ARMARIO (dibujo, 4): los papeles (la «piel» de la galleta) de los personajes del Rumble que faltaban. Cada uno es un
// color de fondo (COLOR_PAPEL) y, si lleva dibujo, una función que pinta sobre la galleta recortada (PAPEL; el cuerpo está más o menos entre
// x -14..14 e y -53..-6). Se añaden a las tablas de ARD.
'use strict';
(() => {
  const { shape, el, poly, line, dot, starPath, COLOR_PAPEL, PAPEL } = ARD;
  const motas = (c, col, pts, r) => { for (const [x, y] of pts) dot(c, x, y, r, col); };
  Object.assign(COLOR_PAPEL, {
    marine: '#2f6fe0', hacker: '#14532d', neon: '#111827', speedrun: '#ef4444', ragequit: '#b91c1c', recre: '#6d28d9', cupido: '#fbcfe8', escudo: '#cbd5e1',
    trueno: '#fde047', minotauro: '#7c4a2a', meme: '#f97316', synth: '#c026d3', stonks: '#16a34a', chonk: '#fb923c', hueso: '#f5f5f4', zombi: '#84cc16',
    espectro: '#e0f2fe', vikingo: '#a16207', directora: '#18181b', detective: '#a8a29e', paparazzi: '#fafafa', streamer: '#9146ff', martillo: '#475569', mecha: '#f472b6',
  });
  Object.assign(PAPEL, {
    marine: c => { c.fillStyle = '#1d4ed8'; c.fillRect(-30, -22, 60, 4); shape(c, poly(-6, -34, 6, -34, 0, -24), '#22e3ff', 1); },
    hacker: c => { c.fillStyle = '#4ade80'; c.font = '700 6px monospace'; c.textAlign = 'center'; for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) c.fillText((k * 3 + j * 5) % 2 ? '1' : '0', -9 + j * 6, -46 + k * 7); },
    neon: c => { line(c, [-30, -36, 30, -36], '#22e3ff', 1.8); line(c, [-30, -20, 30, -20], '#ff3df0', 1.8); line(c, [-8, -52, -8, -6], 'rgba(34,227,255,.5)', 1); },
    speedrun: c => { line(c, [-30, -30, 30, -30], '#fff', 3); line(c, [-30, -21, 30, -21], '#fff', 3); },
    ragequit: c => { line(c, [-3, -52, 0, -44, -5, -39, -1, -32], '#450a0a', 1.4); line(c, [6, -26, 2, -20, 7, -14], '#450a0a', 1.2); },
    recre: c => { c.fillStyle = '#22e3ff'; for (const [x, y] of [[-8, -40], [4, -40], [-4, -34], [-8, -28], [4, -28], [-12, -22], [8, -22]]) c.fillRect(x, y, 4, 4); line(c, [-30, -16, 30, -16], '#a78bfa', 1.4); },
    escudo: c => { line(c, [0, -52, 0, -6], '#94a3b8', 1.6); line(c, [-30, -30, 30, -30], '#94a3b8', 1.6); shape(c, g => starPath(g, 0, -30, 5, 2, 5), '#2563eb', 1); },
    trueno: c => { shape(c, poly(3, -50, -6, -32, -1, -32, -5, -12, 7, -34, 1.6, -34, 6, -50), '#38bdf8', 1.2); },
    minotauro: c => { for (const y of [-40, -28, -16]) { c.beginPath(); c.moveTo(-30, y); c.quadraticCurveTo(0, y + 4, 30, y); c.strokeStyle = 'rgba(60,30,10,.5)'; c.lineWidth = 1.5; c.stroke(); } },
    meme: c => { c.fillStyle = '#fff'; c.font = '700 14px Arial Black, sans-serif'; c.textAlign = 'center'; c.strokeStyle = '#18181b'; c.lineWidth = 2.4; c.strokeText('?', 0, -22); c.fillText('?', 0, -22); },
    synth: c => { shape(c, g => g.arc(0, -22, 8, Math.PI, 0), '#fde047', 0); for (const y of [-20, -16, -12]) line(c, [-30, y, 30, y], '#22e3ff', 1.1); },
    stonks: c => { line(c, [-12, -12, -6, -24, -1, -18, 5, -34, 11, -28], '#fff', 2); shape(c, poly(8, -38, 14, -30, 8, -32), '#fff', 0); },
    chonk: c => { for (const x of [-10, -3, 4, 11]) line(c, [x, -48, x - 2, -8], '#9a3412', 2.2); },
    hueso: c => { for (const y of [-38, -30, -22, -14]) { c.beginPath(); c.arc(0, y, 11, Math.PI * 0.12, Math.PI * 0.88); c.strokeStyle = '#a8a29e'; c.lineWidth = 2; c.stroke(); } line(c, [0, -44, 0, -10], '#a8a29e', 2); },
    zombi: c => { shape(c, el(-7, -30, 4, 3.4), '#bef264', 0); line(c, [4, -40, 10, -32], '#365314', 1.2); for (const k of [0, 2, 4]) line(c, [3 + k, -42, 6 + k, -34], '#365314', 0.9); motas(c, '#4d7c0f', [[8, -18], [-6, -14]], 2); },
    espectro: c => { c.save(); c.globalAlpha = 0.7; for (const [x, y] of [[-6, -38], [6, -22], [-4, -14]]) { c.beginPath(); c.moveTo(x - 6, y); c.quadraticCurveTo(x, y - 6, x + 6, y); c.strokeStyle = '#7dd3fc'; c.lineWidth = 1.6; c.stroke(); } c.restore(); },
    vikingo: c => { c.fillStyle = '#713f12'; for (let x = -16; x < 16; x += 4) { c.beginPath(); c.moveTo(x, -34); c.lineTo(x + 2, -29); c.lineTo(x + 4, -34); c.fill(); } line(c, [-30, -25, 30, -25], '#451a03', 2.4); dot(c, 0, -25, 2.4, '#fbbf24'); },
    directora: c => { shape(c, g => starPath(g, 0, -30, 6, 2.6, 5), '#ffcb3d', 1); line(c, [-30, -16, 30, -16], '#ffcb3d', 1.2); },
    detective: c => { line(c, [0, -34, 0, -6], '#57534e', 1.4); motas(c, '#44403c', [[-3, -30], [-3, -22], [-3, -14]], 1.4); shape(c, poly(-6, -34, 0, -28, -6, -26), '#78716c', 1); shape(c, poly(6, -34, 0, -28, 6, -26), '#78716c', 1); },
    paparazzi: c => { for (const [x, y] of [[-8, -40], [7, -28], [-5, -16]]) { line(c, [x - 4, y, x + 4, y], '#facc15', 1.6); line(c, [x, y - 4, x, y + 4], '#facc15', 1.6); } },
    streamer: c => { motas(c, '#e9d5ff', [[-6, -36], [0, -36], [6, -36]], 1.3); line(c, [-9, -26, 8, -26], '#e9d5ff', 1.6); line(c, [-9, -20, 4, -20], '#e9d5ff', 1.6); dot(c, 8, -46, 2, '#ef4444'); },
    martillo: c => { c.beginPath(); c.arc(0, -30, 8, 0, Math.PI * 2); c.strokeStyle = '#ef4444'; c.lineWidth = 2; c.stroke(); line(c, [-5.6, -35.6, 5.6, -24.4], '#ef4444', 2); },
    mecha: c => { shape(c, el(-7, -38, 5, 4), '#18181b', 0); shape(c, el(7, -24, 5.4, 4.4), '#18181b', 0); shape(c, el(-5, -14, 3.6, 3), '#18181b', 0); },
  });
  // los corazones de CupidArcher
  PAPEL.cupido = c => { for (const [x, y, s] of [[-6, -36, 1], [6, -26, 0.8], [-3, -16, 0.7]]) shape(c, g => { g.moveTo(x, y + 4 * s); g.bezierCurveTo(x - 8 * s, y - 2 * s, x - 3 * s, y - 8 * s, x, y - 3 * s); g.bezierCurveTo(x + 3 * s, y - 8 * s, x + 8 * s, y - 2 * s, x, y + 4 * s); g.closePath(); }, '#ff4b5c', 1); };
})();

;
// Fans of Rouflage · MASCOTAS (el registro): ARD.MASCOTAS[id](c, o) dibuja la mascota `id` con los pies en 0,0 mirando a la derecha, y
// ARD.mascotaIcono(id) la pinta como icono en el armario. Los dibujos son las mascotas vivas (mascotas-vivas*.js), que se apuntan aquí con
// registraMascotasVivas, y las clásicas (los dibujos de antes, mascotas-clasicas.js) como «<id>-clasico». Cómo se mueven en la
// partida: mascotas.js.
'use strict';
Object.assign(ARD, (() => {
  const MASCOTAS = {};
  const mascotaIcono = id => (c, w, t) => { c.save(); c.translate(w * 0.47, w * 0.8); c.scale(w / 38, w / 38); if (MASCOTAS[id]) MASCOTAS[id](c, { t: t == null ? 0.6 : t, mov: 0, susto: false, sem: 0 }); c.restore(); };      // con t, animada (arPintaVista)
  return { MASCOTAS, mascotaIcono };
})());

;
// Fans of Rouflage · MASCOTAS VIVAS (Daniel, 5-11-2026: «como los colados, sin uniones, que no sean un círculo con patas»): cada mascota es
// una sola silueta de cortador de galletas, igual que el colado (alubia.js): todas sus piezas (tronco, cabeza, hocico, orejas, cuatro patas,
// cola, tentáculos) se trazan en un mismo camino, se le pone el contorno grueso por detrás y el relleno por delante, así no se ve ninguna
// costura. Lo de dentro (panza, manchas, rayas, orejas de otro tono) se pinta recortado a la silueta, sin contorno propio. Las piezas se
// mueven con inercia: las patas siguen un paso de verdad (diagonales juntas), y las orejas y la cola van con retraso y rebotan (muelles).
// MASCOTAS_VIVAS[id](c, o) dibuja con los pies en 0,0 mirando a la derecha (unos 20 de alto); o = { t, mov, susto, acc, k (0..1 de la
// acción), m (estado: sus muelles), mira (-1..1, hacia su dueño), contento }. Por ahora gato, perro y pulpo; el resto sigue en
// armario-mascotas.js hasta rehacerlas. Se carga justo después de armario-mascotas.js y sustituye ahí a estas tres (ARD.MASCOTAS).
'use strict';

// una pata que anda, desde la cadera (hx, hy): el pie va hacia DELANTE (+x, adonde mira) mientras está levantado y hacia atrás apoyado en el
// suelo (así empuja); plegada (sentada) se dobla hacia delante. F: fase del paso; cor: 0 quieta, 1 andando. Devuelve [cadera x, y, pie x, y]
function mascotaPata(F, cor, hx, hy, largo, plega = 0) {
  const pie = -cor * Math.cos(F) * 3, alza = cor * Math.max(0, Math.sin(F)) * 2.2;
  return [hx, hy, hx + pie + plega * 3, hy + largo - alza - plega * (largo - 1.5)];
}

// las piezas comunes (silueta, muelles, caras…), para las mascotas de mascotas-vivas2.js
const MV_KIT = {};

const MASCOTAS_VIVAS = (() => {
  const OL = '#20102c', T = Math.PI * 2;
  // ---- piezas de la silueta (todas en el mismo sentido de giro: se suman al rellenar, como las del colado) ----
  function capsula(c, x1, y1, x2, y2, r1, r2 = r1) {
    const a = Math.atan2(y2 - y1, x2 - x1), n = a - Math.PI / 2;
    c.moveTo(x2 + Math.cos(n) * r2, y2 + Math.sin(n) * r2);
    c.arc(x2, y2, r2, n, n + Math.PI);
    c.arc(x1, y1, r1, n + Math.PI, n + T);
    c.closePath();
  }
  const ovalo = (c, x, y, rx, ry, rot = 0) => { c.moveTo(x + Math.cos(rot) * rx, y + Math.sin(rot) * rx); c.ellipse(x, y, rx, ry, rot, 0, T); c.closePath(); };
  // un triángulo siempre en el mismo sentido de giro que las demás piezas: si va al revés, al juntarse con otra pieza abre un agujero
  const tri = (c, ...p) => {
    if ((p[2] - p[0]) * (p[5] - p[1]) - (p[3] - p[1]) * (p[4] - p[0]) < 0) p = [p[0], p[1], p[4], p[5], p[2], p[3]];
    c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.lineTo(p[4], p[5]); c.closePath();
  };
  // una cadena (cola, tentáculo): trozos que se estrechan, cada uno con su ángulo
  function cadena(c, x, y, angs, largo, r0, r1) {
    let px = x, py = y;
    angs.forEach((a, i) => { const nx = px + Math.cos(a) * largo, ny = py + Math.sin(a) * largo, ra = r0 + (r1 - r0) * (i / angs.length), rb = r0 + (r1 - r0) * ((i + 1) / angs.length); capsula(c, px, py, nx, ny, ra, rb); px = nx; py = ny; });
    return [px, py];
  }
  // la silueta: contorno grueso por detrás y relleno por delante (sin costuras); luego `dentro` pinta recortado a ella
  function silueta(c, traza, color, dentro) {
    c.beginPath(); traza(c);
    c.lineJoin = 'round'; c.lineWidth = 3.2; c.strokeStyle = OL; c.stroke();
    c.fillStyle = color; c.fill();
    if (dentro) { c.save(); c.clip(); dentro(c); c.restore(); }
  }
  const mancha = (c, f, color) => { c.beginPath(); f(c); c.fillStyle = color; c.fill(); };

  // ---- movimiento ----
  function muelle(m, k, objetivo, dt, rigidez = 90, freno = 9) {
    const s = m.muelles[k] || (m.muelles[k] = { x: objetivo, v: 0 });
    s.v += ((objetivo - s.x) * rigidez - s.v * freno) * dt; s.x += s.v * dt;
    return s.x;
  }
  const dtDe = o => { const m = o.m; m.muelles = m.muelles || {}; const d = Math.min(0.05, Math.max(0, o.t - (m.tMuelle ?? o.t))); m.tMuelle = o.t; return d; };
  const pataAnda = mascotaPata;
  const parpadea = o => !o.susto && ((o.t + (o.m.sem || 0)) % 3.7) < 0.11;
  // el gesto de la cara: susto, duerme, serio (cazando u olfateando), feliz (cerca de su dueño, a ratos) o normal
  const gesto = o => o.susto ? 'susto' : o.acc === 'duerme' ? 'duerme' : (o.acc === 'caza' || o.acc === 'olfatea') ? 'serio'
    : (o.contento && ((o.t + (o.m.sem || 0)) % 5) < 1.6) || o.acc === 'saluda' || o.acc === 'rueda' ? 'feliz' : 'normal';
  function ojo(c, x, y, r, o, ceja = 0) {
    const mx = (o.mira || 0) * 0.45, g = gesto(o);
    c.lineCap = 'round';
    if (g === 'duerme') { c.beginPath(); c.moveTo(x - r, y + 0.2); c.quadraticCurveTo(x, y + r * 0.7, x + r, y + 0.2); c.lineWidth = 1; c.strokeStyle = OL; c.stroke(); return; }
    if (g === 'feliz') { c.beginPath(); c.moveTo(x - r, y + 0.4); c.quadraticCurveTo(x, y - r * 1.2, x + r, y + 0.4); c.lineWidth = 1.1; c.strokeStyle = OL; c.stroke(); return; }
    if (g === 'serio' || g === 'susto') {      // la ceja: decidida (baja hacia dentro) o preocupada (sube hacia dentro)
      const d = g === 'serio' ? 1 : -1; c.beginPath(); c.moveTo(x - r * 1.1, y - r * 1.5 - d * ceja * 0.5); c.lineTo(x + r * 1.1, y - r * 1.5 + d * ceja * 0.5);
      c.lineWidth = 0.9; c.strokeStyle = OL; c.stroke();
    }
    if (o.susto) { mancha(c, cc => ovalo(cc, x, y, r * 1.2, r * 1.3), '#fff'); c.lineWidth = 0.8; c.strokeStyle = OL; c.stroke(); mancha(c, cc => ovalo(cc, x + 0.3, y, r * 0.45, r * 0.45), OL); return; }
    if (parpadea(o)) { c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x, y + r * 0.8, x + r, y); c.lineWidth = 1; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); return; }
    mancha(c, cc => ovalo(cc, x + mx, y, r * 0.78, r), OL); mancha(c, cc => ovalo(cc, x + mx + r * 0.28, y - r * 0.38, r * 0.3, r * 0.3), '#fff');
  }
  const colorete = (c, x, y) => mancha(c, cc => ovalo(cc, x, y, 1.6, 0.95), 'rgba(255,120,165,.85)');      // rosa casi opaco: se ve también sobre verdes y grises
  const sonrisa = (c, x, y, w = 1.3) => { c.beginPath(); c.arc(x, y - 0.6, w, 0.4, Math.PI - 0.4); c.lineWidth = 0.9; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); };
  // la boca según el gesto: feliz, abierta con lengüita; susto, una «o»; duerme, una rayita; serio, recta; si no, la sonrisa
  function boca(c, x, y, o, w = 1.2) {
    const g = gesto(o); c.lineCap = 'round'; c.strokeStyle = OL; c.lineWidth = 0.9;
    if (g === 'feliz') { mancha(c, q => { q.moveTo(x - w, y - 0.5); q.quadraticCurveTo(x, y + w * 1.8, x + w, y - 0.5); q.closePath(); }, OL); mancha(c, q => ovalo(q, x, y + w * 0.55, w * 0.5, w * 0.35), '#ff6f8f'); return; }
    if (g === 'susto') { mancha(c, q => ovalo(q, x, y + 0.2, 0.75, 0.95), OL); return; }
    if (g === 'duerme' || g === 'serio') { c.beginPath(); c.moveTo(x - w * 0.6, y); c.lineTo(x + w * 0.6, y); c.stroke(); return; }
    sonrisa(c, x, y, w);
  }
  // las zetas de dormir: suben, se balancean y se desvanecen (dibujadas, no letras)
  function zetas(c, x, y, t) {
    for (let i = 0; i < 3; i++) {
      const q = ((t * 0.6 + i / 3) % 1), s = 1 + q * 1.4;
      c.save(); c.globalAlpha = Math.sin(q * Math.PI); c.translate(x + q * 5 + Math.sin(q * 6) * 1, y - q * 10);
      c.beginPath(); c.moveTo(-s, -s); c.lineTo(s, -s); c.lineTo(-s, s); c.lineTo(s, s);
      c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 2.2; c.strokeStyle = OL; c.stroke(); c.lineWidth = 1; c.strokeStyle = '#fff'; c.stroke();
      c.restore();
    }
  }
  // dormir: se tumba entera (todas las patas plegadas, la cabeza baja) y respira despacio
  const dormido = o => (o.acc === 'duerme' ? env(o.k, 0.12) : 0);
  const env = (k, a = 0.25) => Math.min(1, k / a) * Math.min(1, (1 - k) / a);      // entra y sale suave

  // ---------- EL GATO ----------
  // tronco alargado, cabeza con orejas de punta, cuatro patas y cola larga en cadena que ondea con retraso. Naranja con rayas y panza crema.
  // Acciones: sienta (enrosca la cola), lame (se lame la pata), estira (culo en alto), duerme (zetas), caza (se agacha, menea el culo y salta)
  function gato(c, o) {
    const dt = dtDe(o), m = o.m, F = o.t * 13, cor = o.mov ? 1 : 0;
    const sienta = o.acc === 'sienta' ? env(o.k) : 0, estira = o.acc === 'estira' ? Math.sin(o.k * Math.PI) : 0, lame = o.acc === 'lame' ? env(o.k, 0.15) : 0;
    const duerme = dormido(o), caza = o.acc === 'caza' ? env(o.k, 0.1) : 0;
    // cazando: se agacha, menea el culo y al final salta sobre la presa
    const salto = o.acc === 'caza' && o.k > 0.72 ? Math.sin((o.k - 0.72) / 0.28 * Math.PI) * 7 : 0, meneaCulo = caza * (o.k < 0.72 ? Math.sin(o.t * 22) * 1.2 : 0);
    const bote = cor * Math.abs(Math.sin(F)) * 1.4 + Math.sin(o.t * (duerme ? 1.4 : 2.6)) * (duerme ? 0.45 : 0.25) + salto;
    const baja = duerme * 4.2 + caza * 2.6 * (salto ? 0 : 1);
    const cadX = -5.5 + meneaCulo, cadY = -8.5 - bote + sienta * 3.5 - estira * 1.5 + baja, homX = 5, homY = -8.5 - bote + estira * 2.5 - sienta * 2 + baja;
    const caY = muelle(m, 'caY', homY - 4.2 + duerme * 2.5, dt, 120, 11), caX = homX + 3 + estira * 1.5 - sienta * 0.5 + caza * 0.8;
    const colaA = muelle(m, 'cola0', -2.1 + sienta * 1.7 + cor * 0.6 + Math.sin(o.t * 2) * 0.2, dt, 55, 7);
    const angs = [0, 1, 2, 3, 4].map(i => colaA + muelle(m, 'cola' + (i + 1), (Math.sin(o.t * 2.4 - i * 0.8) * 0.28 + cor * Math.sin(F - i) * 0.1) * (i + 1) * 0.6 - sienta * 0.5 * i, dt, 70 - i * 8, 7));
    const orejas = [-1, 1].map(k => muelle(m, 'oreja' + k, (cor ? -0.25 : 0) + (o.susto ? -0.55 : 0) + (((o.t * 0.8 + k) % 4.5) < 0.12 ? 0.35 : 0), dt, 170, 8));
    const lameP = lame * Math.sin(o.k * Math.PI * 8) * 0.8;
    const traza = cc => {
      capsula(cc, cadX, cadY, homX, homY, 4.4, 4);                                     // el tronco
      cadena(cc, cadX - 2.5, cadY - 1.5, angs.map((a, i) => a + i * 0.12), 2.6, 1.7, 1.2);      // la cola
      cc.save(); cc.translate(caX, caY); cc.rotate(muelle(m, 'cabR', (o.mira || 0) * 0.12 + lame * 0.45 - estira * 0.15, dt, 110, 10));
      ovalo(cc, 0, 0, 4.9, 4.3);                                                       // la cabeza
      orejas.forEach((r, i) => { const k = i ? 1 : -1; cc.save(); cc.translate(k * 2.4, -2.8); cc.rotate(r * k); tri(cc, -2.1, 0.6, 2.1, 0.6, 0.1, -4.4); cc.restore(); });
      cc.restore();
      // patas: de atrás (cadera) y de delante (hombro); sentado, las de atrás se pliegan; lamiendo, la de delante sube a la boca
      for (const [hx, hy, ph, pl] of [[cadX + 1.2, cadY + 2, 0, sienta], [cadX - 1.2, cadY + 2, Math.PI, sienta], [homX - 1, homY + 2, Math.PI / 2, 0], [homX + 1.2, homY + 2, Math.PI * 1.5, 0]]) {
        const p = pataAnda(F + ph, cor, hx, hy, 6.5 + bote - salto + (hy === homY + 2 ? sienta * 2 : 0) - estira * (hx > 0 ? 0 : 3) - baja, Math.max(pl, duerme));
        if (lame && hx === homX + 1.2) { capsula(cc, hx, hy, caX + 2 + lameP, caY + 3.5, 1.5); continue; }
        capsula(cc, ...p, 1.6, 1.5);
      }
    };
    silueta(c, traza, '#ff9a3d', cc => {
      mancha(cc, k => ovalo(k, 1.5, cadY + 3, 6, 2.6), '#ffe7c7');                       // panza
      cc.lineWidth = 1.3; cc.strokeStyle = '#d9671a'; cc.lineCap = 'round';
      for (const f of [0.15, 0.38, 0.6]) { const x = cadX + (homX - cadX) * f, y = cadY + (homY - cadY) * f; cc.beginPath(); cc.moveTo(x, y - 4.6); cc.quadraticCurveTo(x + 0.8, y - 2.4, x, y - 1); cc.stroke(); }      // rayas, sobre el lomo
      cc.save(); cc.translate(caX, caY); cc.rotate(muelle(m, 'cabR', 0, 0));
      orejas.forEach((r, i) => { const k = i ? 1 : -1; cc.save(); cc.translate(k * 2.4, -2.8); cc.rotate(r * k); mancha(cc, q => tri(q, -1.05, -0.2, 1.05, -0.2, 0.1, -2.9), '#ff9fb5'); cc.restore(); });
      mancha(cc, q => ovalo(q, 1.8, 1.8, 2.7, 1.8), '#ffe7c7');                          // morro
      cc.restore();
    });
    c.save(); c.translate(caX, caY); c.rotate(muelle(m, 'cabR', 0, 0));
    ojo(c, -0.3, -0.6, 1.25, o, 1); ojo(c, 2.6, -0.6, 1.25, o, -1); colorete(c, 3.9, 1.4);
    mancha(c, q => tri(q, 2, 0.9, 3.2, 0.9, 2.6, 1.7), '#ff6f8f');
    if (lame) mancha(c, q => ovalo(q, 3, 3 + Math.abs(lameP), 0.9, 1.2), '#ff6f8f'); else boca(c, 2.6, 2.7, o, 1);
    c.lineWidth = 0.55; c.strokeStyle = OL; c.beginPath(); for (const d of [-0.5, 0.7]) { c.moveTo(4.4, 1.6 + d * 0.5); c.lineTo(7.2, 1.2 + d); } c.stroke();
    c.restore();
    if (duerme) zetas(c, caX + 3, caY - 5, o.t);
  }

  // ---------- EL PERRO ----------
  // tronco, cabeza con hocico alargado y orejas caídas (de otro tono, recortadas dentro), cuatro patas y cola que menea; con mancha en el
  // lomo. Acciones: sienta, jadea (lengua fuera), rueda (panza arriba y pedalea), duerme, olfatea (morro al suelo, olisqueando)
  function perro(c, o) {
    const dt = dtDe(o), m = o.m, F = o.t * 12, cor = o.mov ? 1 : 0;
    const sienta = o.acc === 'sienta' ? env(o.k) : 0, rueda = o.acc === 'rueda' ? env(o.k, 0.2) : 0, jadea = (o.acc === 'jadea' || cor) && !o.susto;
    const duerme = dormido(o), olfatea = o.acc === 'olfatea' ? env(o.k, 0.15) : 0;
    const bote = cor * Math.abs(Math.sin(F)) * 1.3 + Math.sin(o.t * (jadea ? 13 : duerme ? 1.4 : 3)) * (jadea ? 0.3 : duerme ? 0.45 : 0.18);
    const baja = duerme * 4.2;
    const cadX = -5.5, cadY = -8.5 - bote + sienta * 3.5 + baja, homX = 5, homY = -9 - bote - sienta * 2 + baja + olfatea * 1.2;
    const caY = muelle(m, 'caY', homY - 4.4 + duerme * 2.8 + olfatea * 5.5, dt, 110, 10), caX = homX + 2.8 + olfatea * 1.5;
    const meneo = Math.sin(o.t * (o.contento ? 24 : 9)) * (o.contento ? 0.55 : 0.25);
    const colaA = muelle(m, 'cola', -1 + meneo - sienta * 0.6, dt, 150, 8);
    const orejaR = muelle(m, 'oreja', Math.sin(F) * 0.35 * cor + (o.susto ? -1 : 0) + (o.contento ? Math.sin(o.t * 5) * 0.1 : 0), dt, 50, 4.5);
    const pedalea = rueda ? Math.sin(o.t * 16) : 0;
    c.save();
    if (rueda) { c.translate(0, -7); c.rotate(-rueda * Math.PI); c.translate(0, 7 - rueda * 1.5); }
    const cabR = muelle(m, 'cabR', (o.mira || 0) * 0.12 + (o.contento ? Math.sin(o.t * 4) * 0.08 : 0) + olfatea * (0.45 + Math.sin(o.t * 9) * 0.12), dt, 100, 10);
    const traza = cc => {
      capsula(cc, cadX, cadY, homX, homY, 4.6, 4.3);
      cadena(cc, cadX - 3, cadY - 2, [colaA, colaA - 0.25, colaA - 0.5], 2.3, 1.6, 1);
      cc.save(); cc.translate(caX, caY); cc.rotate(cabR);
      ovalo(cc, 0, 0, 4.7, 4.4);
      capsula(cc, 2, 1.2, 5.6, 1.4, 2.6, 2.1);                                        // el hocico
      cc.save(); cc.translate(-1.6, -2.6); cc.rotate(0.35 + orejaR); capsula(cc, 0, 0, -0.6, 5.2, 1.9, 2.3); cc.restore();      // la oreja
      cc.restore();
      for (const [hx, hy, ph, pl] of [[cadX + 1.2, cadY + 2, 0, sienta], [cadX - 1.2, cadY + 2, Math.PI, sienta], [homX - 1, homY + 2, Math.PI / 2, 0], [homX + 1.2, homY + 2, Math.PI * 1.5, 0]]) {
        const p = pataAnda(F + ph + pedalea * 2, cor || (rueda ? 0.7 : 0), hx, hy, 6.5 + bote + (hx > 0 ? sienta * 2 - olfatea * 1.2 : 0) - baja, Math.max(pl, duerme));
        capsula(cc, ...p, 1.7, 1.6);
      }
    };
    silueta(c, traza, '#e3ad72', cc => {
      mancha(cc, k => ovalo(k, -3, cadY - 2.4, 3.4, 2.6, 0.2), '#a8662e');             // la mancha del lomo
      mancha(cc, k => ovalo(k, 1.5, cadY + 3, 6, 2.4), '#fff3e0');                      // panza
      cc.save(); cc.translate(caX, caY); cc.rotate(cabR);
      mancha(cc, k => capsula(k, 2, 1.6, 5.6, 1.8, 2.2, 1.8), '#fff3e0');               // hocico claro
      cc.save(); cc.translate(-1.6, -2.6); cc.rotate(0.35 + orejaR); mancha(cc, k => capsula(k, 0, 0, -0.6, 5.2, 1.9, 2.3), '#a8662e'); cc.restore();
      cc.restore();
    });
    c.save(); c.translate(caX, caY); c.rotate(cabR);
    mancha(c, q => ovalo(q, 6.4, 0.6, 1.25, 0.95), OL);                                 // nariz
    ojo(c, 0.3, -1, 1.25, o, 1); ojo(c, 3, -1.3, 1.15, o, -1); colorete(c, 1.6, 1.8);
    if (jadea && gesto(o) !== 'feliz') mancha(c, q => q.roundRect(3.3, 2.8, 1.9, 1.6 + Math.abs(Math.sin(o.t * 13)) * 1.3, 0.9), '#ff6f8f'); else boca(c, 4, 3, o, 1.1);
    if (olfatea) for (let i = 0; i < 2; i++) { const q = (o.t * 2.5 + i * 0.5) % 1; c.globalAlpha = (1 - q) * 0.8; mancha(c, k => ovalo(k, 7.5 + q * 3, 1 + q * 1.5 - i, 0.8 + q, 0.6 + q * 0.8), '#fff'); c.globalAlpha = 1; }      // olisqueos
    c.restore();
    if (duerme) zetas(c, caX + 3, caY - 5, o.t);
    c.restore();
  }

  // ---------- EL PULPO ----------
  // cabeza grande y ocho tentáculos de la misma silueta (sin costuras), que ondean con retraso y se rizan en la punta. No anda: se impulsa
  // juntando los tentáculos y abriéndolos. Acciones: burbuja (sube y explota), colores (cambia de golpe), saluda, duerme, tinta (chorrito)
  function pulpo(c, o) {
    const dt = dtDe(o), m = o.m, cor = o.mov ? 1 : 0;
    const golpe = cor ? (o.t * 3) % 1 : 0, encoge = cor ? (golpe < 0.3 ? golpe / 0.3 : Math.max(0, 1 - (golpe - 0.3) / 0.3)) : 0;
    const duerme = dormido(o), tinta = o.acc === 'tinta' ? o.k : 0;
    const y0 = -12 + Math.sin(o.t * (duerme ? 1.2 : 2.4)) * (duerme ? 0.5 : 1.2) - encoge * 1.5 + duerme * 4;
    const tonos = ['#b45cff', '#ff6f8f', '#39d5e8', '#7ee04a', '#ffcb3d'];
    const color = o.acc === 'colores' ? tonos[Math.floor(o.k * 9) % tonos.length] : '#b45cff';
    const tentaculos = [];
    for (let i = 0; i < 8; i++) {
      const base = -5.6 + i * 1.6, lado = base < -0.2 ? -1 : 1, saluda = o.acc === 'saluda' && i === 7;
      let a = Math.PI / 2 - base * (0.17 + duerme * 0.18) + muelle(m, 'ten' + i, encoge * 0.5 * lado, dt, 45, 6);      // dormido, los tentáculos se esparcen por el suelo
      if (saluda) a = -0.9 + Math.sin(o.k * Math.PI * 6) * 0.5;
      const angs = [];
      for (let j = 0; j < 4; j++) { a += Math.sin(o.t * 4 - j * 0.9 + i * 1.4) * (0.15 + cor * 0.1) * (1 - encoge * 0.6) - lado * (j > 1 ? 0.3 : 0.08); angs.push(a); }
      tentaculos.push({ base, angs });
    }
    const traza = cc => {
      cc.save(); cc.translate(0, y0); cc.scale(1 - encoge * 0.12, 1 + encoge * 0.2); ovalo(cc, 0, -3, 6.6, 7.2); cc.restore();
      for (const t of tentaculos) cadena(cc, t.base, y0 + 2.6, t.angs, 2.3, 1.5, 0.75);
    };
    silueta(c, traza, color, cc => {
      cc.save(); cc.translate(0, y0);
      mancha(cc, k => ovalo(k, -2.2, -7, 2.2, 1.4, -0.4), 'rgba(255,255,255,.35)');
      for (const [x, y] of [[-3.8, -2], [3.8, -5], [-0.8, -8.5]]) mancha(cc, k => ovalo(k, x, y, 0.85, 0.85), 'rgba(255,255,255,.4)');
      cc.restore();
    });
    c.save(); c.translate(0, y0);
    ojo(c, -0.6, -1, 1.4, o, 1); ojo(c, 2.8, -1, 1.4, o, -1); colorete(c, 4.3, 1.2);
    if (o.acc === 'burbuja' && o.k < 0.5) { const r = o.k * 5.5 + 0.4; mancha(c, q => ovalo(q, 4.6 + r * 0.5, 1.6, r * 0.7, r * 0.7), 'rgba(160,230,255,.5)'); c.lineWidth = 0.7; c.strokeStyle = OL; c.stroke(); }
    else boca(c, 1.2, 1.9, o, 1);
    c.restore();
    if (duerme) zetas(c, 5, y0 - 9, o.t);
    if (tinta) for (let i = 0; i < 5; i++) {      // un chorrito de tinta por detrás: nubes que crecen y se desvanecen
      const q = Math.min(1, Math.max(0, tinta * 1.6 - i * 0.12)); if (!q || q >= 1) continue;
      c.globalAlpha = (1 - q) * 0.85; mancha(c, k => ovalo(k, -6 - q * 10 - i * 1.5, y0 + 4 + Math.sin(i * 2) * 2, 1.5 + q * 3.5, 1.2 + q * 3), '#2a1745'); c.globalAlpha = 1;
    }
    if (o.acc === 'burbuja' && o.k >= 0.5) {
      const q = (o.k - 0.5) * 2, bx = 7 + Math.sin(q * 9) * 1.5, by = y0 + 1.6 - q * 16;
      if (q < 0.85) { mancha(c, k => ovalo(k, bx, by, 2.4, 2.4), 'rgba(160,230,255,.5)'); c.lineWidth = 0.7; c.strokeStyle = OL; c.stroke(); }
      else for (let a = 0; a < 6; a++) mancha(c, k => ovalo(k, bx + Math.cos(a) * (q - 0.85) * 28, by + Math.sin(a) * (q - 0.85) * 28, 0.6, 0.6), '#a0e6ff');
    }
  }

  Object.assign(MV_KIT, { OL, T, capsula, ovalo, tri, silueta, mancha, muelle, dtDe, pataAnda, gesto, ojo, boca, colorete, zetas, dormido, env });
  return { gato, perro, pulpo };
})();

// lo que sabe hacer cada una estando quieta, y cuánto dura (segundos); mascotas.js elige entre estas en vez de las de siempre
const MASCOTAS_VIVAS_ACC = {
  gato: { sienta: 3.2, lame: 1.6, estira: 1.4, duerme: 4.5, caza: 2.2 },
  perro: { sienta: 3, jadea: 2.2, rueda: 1.8, duerme: 4.5, olfatea: 2.2 },
  pulpo: { burbuja: 1.8, colores: 1.4, saluda: 1.4, duerme: 4.5, tinta: 1.4 },
};

// el armario, la habitación y Mi escenario dibujan con ARD.MASCOTAS: las vivas también salen ahí (cada sitio, con su propio estado de
// muelles). Lo llama cada archivo de mascotas vivas con las suyas
function registraMascotasVivas(ids) {
  for (const id of ids) {
    const estados = new Map();
    ARD.MASCOTAS[id] = (c, o) => {
      const clave = o.m || c.canvas; let m = estados.get(clave); if (!m) { m = { muelles: {}, sem: Math.random() * 9 }; estados.set(clave, m); if (estados.size > 20) estados.delete(estados.keys().next().value); }
      MASCOTAS_VIVAS[id](c, { t: o.t || 0, mov: o.mov ? 1 : 0, susto: !!o.susto, acc: '', k: 0, m, mira: 0.3, contento: !o.mov });
    };
  }
}
registraMascotasVivas(Object.keys(MASCOTAS_VIVAS));

;
// Fans of Rouflage · MASCOTAS VIVAS DE CUATRO PATAS: conejo, zorro, ardilla, mapache, hurón, castor y vaca, hechos como el gato y el perro (mascotas-vivas.js):
// una sola silueta sin costuras, patas con paso de verdad, orejas y cola con muelles, gestos en la cara y cinco cosas propias cada uno.
// Comparten un esqueleto de cuatro patas, cuadrupedo(c, o, s), al que cada animal le pasa su forma (s): colores, largo del tronco, tipo de
// orejas y de cola, hocico, manchas, si anda o va a saltos, y lo que hacen sus acciones propias (s.pose cambia la postura; s.encima dibuja
// lo que lleva en las manos; s.cabeza, lo que lleva en la cabeza dentro de la silueta, como cuernos). Usa las piezas de MV_KIT.
'use strict';

(() => {
  const K = MV_KIT, { OL, capsula, ovalo, tri, silueta, mancha, muelle, dtDe, pataAnda, gesto, ojo, boca, colorete, zetas, dormido, env } = K;
  // los puntos de una cadena (cola): para trazarla y para pintar por dentro (anillos, punta blanca)
  function puntosCadena(x, y, angs, largo) { const p = [[x, y]]; for (const a of angs) { const [px, py] = p[p.length - 1]; p.push([px + Math.cos(a) * largo, py + Math.sin(a) * largo]); } return p; }
  const trazaCadena = (c, p, r0, r1) => { for (let i = 1; i < p.length; i++) capsula(c, ...p[i - 1], ...p[i], r0 + (r1 - r0) * (i - 1) / (p.length - 1), r0 + (r1 - r0) * i / (p.length - 1)); };

  // ---- la postura del momento (todas las cuentas; el dibujo va aparte) ----
  function postura(o, s, dt) {
    const m = o.m, cor = o.mov ? 1 : 0, F = o.t * (s.saltos ? 9 : 12);
    const P = { cor, F, sienta: o.acc === 'sienta' ? env(o.k) : 0, duerme: dormido(o), olfatea: o.acc === 'olfatea' ? env(o.k, 0.15) : 0, alto: 0, ladeo: 0, cabExtra: 0, manos: 0 };
    // a saltos (conejo): todas las patas a la vez y un bote grande; andando: el bote pequeño de cada pisada
    P.bote = s.saltos ? cor * Math.max(0, Math.sin(F)) * 4.5 : cor * Math.abs(Math.sin(F)) * 1.3;
    if (s.saltos) P.ladeo = -cor * Math.cos(F) * Math.max(0, Math.sign(Math.sin(F))) * 0.22;      // a saltos: morro arriba al subir, abajo al caer
    P.bote += Math.sin(o.t * (P.duerme ? 1.4 : 2.6)) * (P.duerme ? 0.45 : 0.22);
    if (s.pose) s.pose(o, P);
    const L = s.largo || 11, cadX = -L / 2, homX = L / 2, y = -(s.altoPatas || 6.5) - 2;
    P.baja = P.duerme * ((s.altoPatas || 6.5) - 2.3) + (P.agacha || 0);
    P.cadX = cadX + (P.culo || 0); P.homX = homX;
    P.cadY = y - P.bote + P.sienta * 3.5 + P.baja - P.alto;
    P.homY = y - P.bote - P.sienta * (s.erguido ? 5 : 2) + P.baja + P.olfatea * 1.2 - P.alto - (s.altoDel || 0);      // altoDel: los hombros más altos (patas de delante largas)
    P.caX = homX + (s.cuello || 2.8) + P.olfatea * 1.5;
    P.caY = muelle(m, 'caY', P.homY - (s.rCabeza || 4.8) + P.duerme * 2.6 + P.olfatea * 5.5 + P.cabExtra, dt, 110, 10);
    P.cabR = muelle(m, 'cabR', (o.mira || 0) * 0.12 + P.olfatea * (0.45 + Math.sin(o.t * 9) * 0.12) + (o.contento ? Math.sin(o.t * 4) * 0.06 : 0) + P.ladeo, dt, 100, 10);
    P.orejaR = muelle(m, 'oreja', (s.saltos ? -cor * Math.sin(F) * 0.4 : Math.sin(F) * 0.2 * cor) + (o.susto ? -0.6 : 0) + (P.orejaExtra || 0), dt, s.orejaFloja ? 45 : 150, s.orejaFloja ? 4.5 : 8);
    P.colaA = muelle(m, 'cola0', (s.colaBase ?? -1.9) + P.sienta * (s.erguido ? -0.2 : 0.9) + cor * 0.5 + Math.sin(o.t * 2.2) * 0.18 + (P.colaExtra || 0), dt, 55, 7);
    P.colaOnda = i => muelle(m, 'cola' + i, Math.sin(o.t * 2.4 - i * 0.8) * (s.colaOnda ?? 0.22) * (i + 1) * 0.5 + cor * Math.sin(F - i) * 0.08 - P.duerme * 0.35 * i + (s.colaRizo || 0) * i, dt, 70 - i * 8, 7);
    return P;
  }

  // ---- el dibujo ----
  function cuadrupedo(c, o, s) {
    const dt = dtDe(o), P = postura(o, s, dt), m = o.m;
    const cola = puntosCadena(P.cadX - 2, P.cadY - 1.5, Array.from({ length: s.colaTrozos || 4 }, (_, i) => P.colaA + P.colaOnda(i + 1)), s.colaLargo || 2.6);
    const patas = [[P.cadX + 1.2, 0, P.sienta], [P.cadX - 1.2, Math.PI, P.sienta], [P.homX - 1, Math.PI / 2, 0], [P.homX + 1.2, Math.PI * 1.5, 0]].map(([hx, ph, pl], i) => {
      const hy = (i < 2 ? P.cadY : P.homY) + 2, delante = i >= 2;
      const fase = s.saltos ? P.F + (delante ? 0.7 : -0.45) : P.F + ph;      // a saltos: las de atrás empujan antes y las de delante llegan después
      if (delante && P.manos) return [hx, hy, P.caX + 0.5 + (i === 3 ? 1.5 : -0.5), P.caY + 4 + Math.sin(o.t * 14 + i) * 0.6 * P.manos];      // las manos a la boca
      return pataAnda(fase, P.cor, hx, hy, (s.altoPatas || 6.5) + P.bote + (delante ? P.sienta * (s.erguido ? 5 : 2) - P.olfatea * 1.2 + (s.altoDel || 0) : 0) - P.baja, Math.max(pl, P.duerme));
    });
    const traza = cc => {
      capsula(cc, P.cadX, P.cadY, P.homX, P.homY, s.gordo || 4.5, (s.gordo || 4.5) - 0.3);
      if (s.cola === 'pompon') ovalo(cc, P.cadX - 4, P.cadY - 1.5, 2.6, 2.6);
      else if (s.cola === 'pala') { cc.save(); cc.translate(P.cadX - 2.5, P.cadY + 1); cc.rotate(P.colaA); ovalo(cc, -4.2, 0, 4.4, 1.9); cc.restore(); }      // castor: cola plana
      else trazaCadena(cc, cola, s.colaR0 || 1.6, s.colaR1 || 1.1);
      cc.save(); cc.translate(P.caX, P.caY); cc.rotate(P.cabR);
      ovalo(cc, 0, 0, s.rCabeza || 4.8, (s.rCabeza || 4.8) * 0.92);
      if (s.hocico) capsula(cc, 2, 1.2, 2 + s.hocico, 1.5, 2.4, 1.7);
      orejas(cc, s, P, false);
      if (s.cabeza) s.cabeza(cc, P, false);      // lo que lleva en la cabeza dentro de la silueta (cuernos…)
      cc.restore();
      // las patas: de atrás y de delante con su grosor (conejo: ancas gordas y pies largos atrás, patas finas delante)
      patas.forEach((p, i) => { const g = i < 2 ? (s.grosorPataTras || s.grosorPata || 1.6) : (s.grosorPataDel || s.grosorPata || 1.6); capsula(cc, ...p, g, g - 0.1); if (i < 2 && s.pieTras) capsula(cc, p[2] - 0.8, p[3], p[2] + s.pieTras, p[3] + 0.2, g * 0.75, g * 0.8); });
      if (s.anca) for (const k of [-1, 1]) ovalo(cc, P.cadX + k * 0.6, P.cadY + 1.8 + P.sienta * 0.5, s.anca, s.anca * 0.95);      // las ancas, encima de las patas de atrás
    };
    silueta(c, traza, s.color, cc => {
      if (s.panza) mancha(cc, k => ovalo(k, 1.5, (P.cadY + P.homY) / 2 + 3, (s.largo || 11) / 2, 2.4), s.panza);
      if (s.manchas) s.manchas(cc, P, cola);
      cc.save(); cc.translate(P.caX, P.caY); cc.rotate(P.cabR);
      orejas(cc, s, P, true);
      if (s.morro) mancha(cc, k => ovalo(k, 2 + (s.hocico || 0) * 0.6, 1.8, 2.6 + (s.hocico || 0) * 0.4, 1.8), s.morro);
      if (s.antifaz) s.antifaz(cc);
      if (s.cabeza) s.cabeza(cc, P, true);
      cc.restore();
    });
    c.save(); c.translate(P.caX, P.caY); c.rotate(P.cabR);
    const nx = 3 + (s.hocico || 0);
    ojo(c, -0.2, -0.8, 1.25, o, 1); ojo(c, 2.7, -0.9, 1.2, o, -1); if (!s.sinColorete) colorete(c, 3.6, 1.6);
    if (!s.sinNariz) mancha(c, k => ovalo(k, nx, 1, s.nariz || 0.9, (s.nariz || 0.9) * 0.75), s.colorNariz || OL);
    if (s.bigotes) { c.lineWidth = 0.5; c.strokeStyle = OL; c.beginPath(); for (const d of [-0.4, 0.7]) { c.moveTo(nx + 0.8, 1.4 + d * 0.4); c.lineTo(nx + 3.4, 1 + d); } c.stroke(); }
    if (s.cara) s.cara(c, o, P); else boca(c, nx - 0.6, 2.8, o, 1);
    c.restore();
    if (s.encima) s.encima(c, o, P);
    if (P.duerme) zetas(c, P.caX + 3, P.caY - 6, o.t);
  }
  // las orejas: largas (conejo), de punta (zorro, ardilla) o redondas (mapache, hurón); `dentro`: el color de dentro, recortado
  function orejas(c, s, P, dentro) {
    for (const k of [-1, 1]) {
      c.save(); c.translate(k * 2.2 - 0.4, -(s.rCabeza || 4.8) * 0.6); c.rotate(P.orejaR * (k > 0 ? 1 : 1.25) + k * 0.12 + (s.orejaGiro || 0));
      if (s.orejas === 'larga') { if (dentro) mancha(c, q => capsula(q, 0, -1, 0, -7.5, 0.9, 0.9), s.dentroOreja); else capsula(c, 0, 0, 0, -8, 1.9, 1.7); }
      else if (s.orejas === 'redonda') { if (dentro) mancha(c, q => ovalo(q, 0, -1.6, 0.9, 0.9), s.dentroOreja); else ovalo(c, 0, -1.4, 1.9, 1.9); }
      else if (dentro) mancha(c, q => tri(q, -1, -0.4, 1, -0.4, 0.2, -(s.picoOreja || 4.4) + 1.6), s.dentroOreja); else tri(c, -2.1, 0.6, 2.1, 0.6, 0.2, -(s.picoOreja || 4.4));
      c.restore();
    }
  }

  // ---------- los cinco ----------
  const ESPECIES = {
    // CONEJO (rehecho el 5-11-2026, Daniel: «las patas de atrás fuertes y grandes y las de delante finas y altas», y una boca de conejo):
    // va a saltos; ancas gordas con pies largos atrás, patas finas y altas delante (el lomo sube hacia los hombros); orejas largas y flojas;
    // cola de pompón; nariz rosa con la «y» de conejo debajo y dos paletas, y la boca nunca se abre (Daniel: «los conejos reales son muy inexpresivos»). Brinco (salta y se retuerce en el aire) y nariz (la mueve sin parar)
    conejo: {
      color: '#f7f3ff', panza: '#ffffff', orejas: 'larga', orejaFloja: true, dentroOreja: '#ffb3cf', cola: 'pompon', saltos: true, largo: 8, gordo: 4.6,
      sinNariz: true, sinColorete: true, altoPatas: 3.6, altoDel: 2.6, grosorPataTras: 1.7, grosorPataDel: 1.0, pieTras: 3, anca: 3.3, rCabeza: 5, cuello: 2.2,
      pose: (o, P) => {
        if (o.acc === 'brinco') { const q = Math.sin(o.k * Math.PI); P.alto = q * 8; P.ladeo = Math.sin(o.k * Math.PI * 2) * 0.4; P.orejaExtra = -q * 0.6; }
        if (o.acc === 'nariz') P.orejaExtra = -0.35;
      },
      // la cara de conejo: nariz rosa (en «nariz» tiembla), la «y» hasta la boca, las dos paletas y, si está contento, la boca abierta debajo
      cara: (c, o) => {
        const w = o.acc === 'nariz' ? Math.sin(o.t * 30) * 0.25 : 0, nx = 2.9, ny = 0.9 + w;
        mancha(c, k => { k.moveTo(nx - 0.9, ny - 0.5); k.lineTo(nx + 0.9, ny - 0.5); k.lineTo(nx, ny + 0.55); k.closePath(); }, '#ff7aa0');
        c.lineWidth = 0.55; c.strokeStyle = OL; c.lineCap = 'round'; c.beginPath(); c.moveTo(nx, ny + 0.5); c.lineTo(nx, ny + 1.5); c.moveTo(nx - 1.1, ny + 2.2); c.quadraticCurveTo(nx, ny + 1.2, nx + 1.1, ny + 2.2); c.stroke();
        mancha(c, k => { k.rect(nx - 0.85, ny + 1.75, 0.8, 1.1); k.rect(nx + 0.05, ny + 1.75, 0.8, 1.1); }, '#ffffff');      // las paletas
        c.lineWidth = 0.4; c.beginPath(); c.rect(nx - 0.85, ny + 1.75, 1.7, 1.1); c.moveTo(nx, ny + 1.75); c.lineTo(nx, ny + 2.85); c.stroke();
        // (Daniel, 5-11-2026: «los conejos reales son muy inexpresivos»: la boca no se abre nunca; el gesto va en los ojos y las orejas)
      },
      // las ancas, sombreadas para que se vean gordas sobre el cuerpo
      manchas: (c, P) => { for (const k of [-1, 1]) mancha(c, q => ovalo(q, P.cadX + k * 0.6, P.cadY + 1.8 + P.sienta * 0.5, 3.1, 2.95), '#ece5f8'); },
    },
    // ZORRO: hocico largo, orejas de punta grandes y cola gorda con la punta blanca. Salta (el salto del zorro: arriba y de cabeza al suelo)
    zorro: {
      color: '#e8702a', panza: '#fff4e6', morro: '#fff4e6', hocico: 2.4, orejas: 'punta', picoOreja: 5.2, dentroOreja: '#3b2318', largo: 11,
      colaTrozos: 4, colaR0: 2.4, colaR1: 3, colaLargo: 2.8, colaBase: -2.5, colaOnda: 0.16, bigotes: true,
      manchas: (c, P, cola) => { const [x, y] = cola[cola.length - 1]; mancha(c, k => ovalo(k, x, y, 3.4, 3.4), '#fff4e6'); },
      pose: (o, P) => {
        if (o.acc === 'salta') { const q = o.k; P.alto = Math.sin(Math.min(1, q / 0.7) * Math.PI) * 10 * (q < 0.7 ? 1 : 0); P.ladeo = q < 0.35 ? -0.5 : q < 0.7 ? 0.9 : 0.6 * (1 - (q - 0.7) / 0.3); P.agacha = q > 0.7 ? 2 : 0; P.cabExtra = q > 0.7 ? 3 : 0; }
      },
    },
    // ARDILLA: se sienta erguida, cola enorme y esponjosa que se enrosca hacia arriba. Bellota (la coge con las manos y la mordisquea) y cola
    ardilla: {
      color: '#c2641f', panza: '#f0a065', orejas: 'punta', picoOreja: 3.8, dentroOreja: '#f0a065', largo: 8, gordo: 4.4, altoPatas: 5.5, erguido: true,
      colaTrozos: 5, colaR0: 2.2, colaR1: 3.6, colaLargo: 3, colaBase: -2.35, colaRizo: 0.2, colaOnda: 0.1, bigotes: true,      // la cola sube por detrás y se riza al final
      manchas: (c, P, cola) => { c.lineWidth = 1.1; c.strokeStyle = '#f0a065'; c.beginPath(); cola.slice(2).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); },
      pose: (o, P) => {
        if (o.acc === 'bellota') { P.sienta = Math.max(P.sienta, env(o.k, 0.15)); P.manos = env(o.k, 0.15); P.cabExtra = Math.sin(o.t * 16) * 0.4 * P.manos; }
        if (o.acc === 'cola') P.colaExtra = Math.sin(o.k * Math.PI * 8) * 0.35;
      },
      encima: (c, o, P) => { if (!P.manos) return; c.save(); c.translate(P.caX + 2.4, P.caY + 4.6); mancha(c, k => ovalo(k, 0, 0.6, 1.5, 1.8), '#8a5226'); c.lineWidth = 0.9; c.strokeStyle = OL; c.stroke(); mancha(c, k => ovalo(k, 0, -0.9, 1.7, 1), '#5b3417'); c.stroke(); c.restore(); },
    },
    // MAPACHE: gris con antifaz negro y cola de anillos. Lava (se frota las manos, como lavando algo) y olfatea
    mapache: {
      color: '#8d8f99', panza: '#d4d6dd', morro: '#e9eaee', hocico: 1.4, orejas: 'redonda', dentroOreja: '#3b3d47', largo: 10.5, gordo: 4.9,
      colaTrozos: 4, colaR0: 2, colaR1: 2.3, colaLargo: 2.6, colaBase: -2.4, bigotes: true,
      antifaz: c => mancha(c, k => { k.moveTo(-3.6, -1.9); k.quadraticCurveTo(1.3, -3, 4.6, -1.6); k.quadraticCurveTo(4.8, 0.6, 3.6, 0.6); k.quadraticCurveTo(1.3, -0.4, -1, 0.6); k.quadraticCurveTo(-3.8, 0.6, -3.6, -1.9); }, '#3b3d47'),
      manchas: (c, P, cola) => { for (let i = 1; i < cola.length; i += 1) { const [x, y] = cola[i]; if (i % 2) mancha(c, k => ovalo(k, x, y, 2.6, 1.2, Math.atan2(y - cola[i - 1][1], x - cola[i - 1][0]) + Math.PI / 2), '#3b3d47'); } },
      pose: (o, P) => { if (o.acc === 'lava') { P.sienta = Math.max(P.sienta, env(o.k, 0.15)); P.manos = env(o.k, 0.15); P.cabExtra = 1.5 * P.manos; } },
      encima: (c, o, P) => { if (!P.manos) return; for (let i = 0; i < 3; i++) { const q = (o.t * 2 + i / 3) % 1; c.globalAlpha = (1 - q) * 0.9; mancha(c, k => ovalo(k, P.caX + 2 + Math.sin(i * 2) * 2, P.caY + 4 - q * 6, 0.7 + q, 0.7 + q), '#bfe9ff'); c.globalAlpha = 1; } },
    },
    // HURÓN: tronco muy largo y patas cortas, antifaz claro y la cinta roja de la serie. Baile (el baile de guerra del hurón: brincos de lado
    // con el lomo arqueado y la boca abierta) y olfatea
    huron: {
      color: '#b9ad9d', panza: '#e7ddcc', orejas: 'redonda', dentroOreja: '#e7ddcc', largo: 15, gordo: 3.8, altoPatas: 4.5, rCabeza: 4.2, hocico: 1.4, morro: '#efe6d7',
      colaTrozos: 4, colaR0: 1.6, colaR1: 1.1, colaLargo: 2.4, colaBase: -2.7, colaOnda: 0.18,
      antifaz: c => { mancha(c, k => ovalo(k, 0.8, -0.8, 3.6, 1.5), '#5b4d3d'); mancha(c, k => k.rect(-4.6, -4.4, 9, 1.6), '#e8443a'); },
      manchas: (c, P, cola) => { for (let i = 2; i < cola.length; i++) mancha(c, k => ovalo(k, ...cola[i], 1.8, 1.8), '#6b5d4d'); },
      pose: (o, P) => {
        if (o.acc === 'baile') { const q = (o.k * 4) % 1; P.alto = Math.sin(q * Math.PI) * 4; P.ladeo = Math.sin(o.k * Math.PI * 8) * 0.3; P.agacha = -1.5; P.culo = Math.sin(o.k * Math.PI * 4) * 1.5; }
      },
      cara: (c, o, P) => { if (o.acc === 'baile') mancha(c, k => ovalo(k, 3.6, 2.8, 1, 1.2), OL); else boca(c, 3.6, 2.8, o, 0.9); },
    },
  };

  // ---------- tanda 2 ----------
  Object.assign(ESPECIES, {
    // CASTOR: marrón, dientes grandes y cola plana de escamas. Roe (mordisquea un palo sujetándolo) y golpe (levanta la cola y la estampa)
    castor: {
      color: '#8b5a2b', panza: '#c99a62', morro: '#c99a62', hocico: 1, orejas: 'redonda', dentroOreja: '#5d3a1a', largo: 10, gordo: 5.2, altoPatas: 4.8, cola: 'pala', colaBase: 0.1, bigotes: true,
      manchas: (c, P) => { c.save(); c.translate(P.cadX - 2.5, P.cadY + 1); c.rotate(P.colaA); mancha(c, k => ovalo(k, -4.2, 0, 4.4, 1.9), '#4e3420'); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 0.5; c.beginPath(); for (let x = -7.5; x < -1; x += 1.6) { c.moveTo(x, -2); c.lineTo(x + 1.2, 2); c.moveTo(x + 1.2, -2); c.lineTo(x, 2); } c.stroke(); c.restore(); },
      pose: (o, P) => {
        if (o.acc === 'roe') { P.sienta = Math.max(P.sienta, env(o.k, 0.15)); P.manos = env(o.k, 0.15); P.cabExtra = Math.sin(o.t * 22) * 0.35 * P.manos; }
        if (o.acc === 'golpe') { const q = o.k; P.colaExtra = q < 0.6 ? -q / 0.6 * 1.4 : -1.4 + (q - 0.6) / 0.1 * 1.6; if (q > 0.7) P.colaExtra = 0.2; }
      },
      cara: (c, o) => { mancha(c, k => k.rect(2.5, 2.3, 1.6, 1.8), '#fff'); c.lineWidth = 0.6; c.strokeStyle = OL; c.strokeRect(2.5, 2.3, 1.6, 1.8); c.beginPath(); c.moveTo(3.3, 2.3); c.lineTo(3.3, 4.1); c.stroke(); },
      encima: (c, o, P) => {
        if (P.manos) { c.save(); c.translate(P.caX + 3, P.caY + 4.4); c.rotate(-0.2); mancha(c, k => k.roundRect(-3.5, -0.8, 7, 1.6, 0.8), '#a8743e'); c.lineWidth = 0.8; c.strokeStyle = OL; c.stroke(); c.restore(); }
        if (o.acc === 'golpe' && o.k > 0.6 && o.k < 0.95) for (let i = 0; i < 5; i++) { const q = (o.k - 0.6) / 0.35; c.globalAlpha = 1 - q; mancha(c, k => ovalo(k, P.cadX - 7 + Math.cos(i * 1.3) * q * 8, -1 - Math.abs(Math.sin(i * 1.3)) * q * 5, 1.4, 1), '#e8e1d4'); c.globalAlpha = 1; }
      },
    },
    // VACA: blanca con manchas negras, morro rosa, cuernitos y cola con borla. Muge (abre la boca y salen ondas) y rumia (mastica de lado)
    vaca: {
      color: '#ffffff', morro: '#fbcfe8', hocico: 1.6, orejas: 'redonda', orejaGiro: 1.2, dentroOreja: '#fbcfe8', largo: 11.5, gordo: 5.2, altoPatas: 6, rCabeza: 4.9,
      colaTrozos: 3, colaR0: 0.9, colaR1: 0.8, colaLargo: 2.6, colaBase: 1.9, colaOnda: 0.12, colorNariz: '#e36aa0',
      cabeza: (c, P, dentro) => { for (const k of [-1, 1]) { if (dentro) mancha(c, q => tri(q, k * 1.6 - 0.6, -3.8, k * 1.6 + 0.6, -3.8, k * 2.2, -6.8), '#f3d9a4'); else tri(c, k * 1.6 - 0.9, -3.4, k * 1.6 + 0.9, -3.4, k * 2.2, -7.2); } },
      manchas: (c, P, cola) => { mancha(c, k => ovalo(k, P.cadX + 1.5, P.cadY - 1.6, 3, 2.4, 0.3), OL); mancha(c, k => ovalo(k, P.homX - 2, P.homY - 2.5, 2.2, 1.8, -0.4), OL); mancha(c, k => ovalo(k, ...cola[cola.length - 1], 1.6, 1.6), OL); },
      pose: (o, P) => { if (o.acc === 'muge') { P.cabExtra = -1.2 * env(o.k, 0.2); P.ladeo = -0.25 * env(o.k, 0.2); } },
      cara: (c, o) => {
        if (o.acc === 'muge') { const a = env(o.k, 0.2); mancha(c, k => ovalo(k, 3.4, 3, 1.3, 0.6 + a), OL); c.lineWidth = 0.8; c.strokeStyle = OL; for (let i = 0; i < 3; i++) { const q = (o.t * 1.6 + i / 3) % 1; c.globalAlpha = (1 - q) * a; c.beginPath(); c.arc(5.5 + q * 4, 2.5, 2 + q * 4, -0.6, 0.6); c.stroke(); } c.globalAlpha = 1; return; }
        if (o.acc === 'rumia') { const w = Math.sin(o.t * 9) * 0.8; c.lineWidth = 0.9; c.strokeStyle = OL; c.beginPath(); c.moveTo(2.4 + w, 3.2); c.lineTo(4 + w, 3.2); c.stroke(); return; }
        boca(c, 3.2, 3.1, o, 0.9);
      },
    },
  });

  for (const [id, s] of Object.entries(ESPECIES)) MASCOTAS_VIVAS[id] = (c, o) => cuadrupedo(c, o, s);
  Object.assign(MASCOTAS_VIVAS_ACC, {
    conejo: { sienta: 3, duerme: 4.5, brinco: 0.9, nariz: 1.6, olfatea: 2 },
    zorro: { sienta: 3, duerme: 4.5, salta: 1.4, olfatea: 2.2 },
    ardilla: { sienta: 3, duerme: 4.5, bellota: 2.6, cola: 1.2 },
    mapache: { sienta: 3, duerme: 4.5, lava: 2.4, olfatea: 2.2 },
    huron: { sienta: 3, duerme: 4.5, baile: 2, olfatea: 2.2 },
    castor: { sienta: 3, duerme: 4.5, roe: 2.4, golpe: 1.2, olfatea: 2 },
    vaca: { sienta: 3, duerme: 4.5, muge: 1.8, rumia: 2.4, olfatea: 2 },
  });
  registraMascotasVivas(Object.keys(ESPECIES));
})();

;
// Fans of Rouflage · MASCOTAS VIVAS DE DOS PATAS: suricato, kaiju, pollito y zombi, hechos como las demás vivas (mascotas-vivas.js): una sola
// silueta sin costuras, gestos en la cara y cinco cosas propias cada una. Comparten un esqueleto de pie, bipedo(c, o, s): tronco derecho,
// cabeza encima, dos piernas que andan, dos bracitos (o alas) que van al revés que las piernas y cola si la tienen. Cada animal le pasa su
// forma (s) y lo que hacen sus acciones (s.pose cambia la postura; s.extra añade piezas a la silueta, como las púas del kaiju o la cresta;
// s.encima dibuja por encima). Usa las piezas de MV_KIT.
'use strict';

(() => {
  const { OL, capsula, ovalo, tri, silueta, mancha, muelle, dtDe, pataAnda, ojo, boca, colorete, zetas, dormido, env } = MV_KIT;
  function puntosCadena(x, y, angs, largo) { const p = [[x, y]]; for (const a of angs) { const [px, py] = p[p.length - 1]; p.push([px + Math.cos(a) * largo, py + Math.sin(a) * largo]); } return p; }

  function postura(o, s, dt) {
    const m = o.m, cor = o.mov ? 1 : 0, F = o.t * (s.lento ? 7 : 13);
    const P = { cor, F, duerme: dormido(o), sienta: o.acc === 'sienta' ? env(o.k) : 0, inclina: 0, alto: 0, brazos: 0, cabExtra: 0, ladeo: 0 };
    P.bote = cor * Math.abs(Math.sin(F)) * 1.2 + Math.sin(o.t * (P.duerme ? 1.4 : 2.6)) * (P.duerme ? 0.4 : 0.22);
    if (s.pose) s.pose(o, P);
    const piernas = s.piernas || 5;
    P.baja = P.duerme * (piernas - 1.2) + P.sienta * (piernas - 2.5);
    P.cadX = 0; P.cadY = -piernas - 1.5 - P.bote + P.baja - P.alto;
    const incl = cor * 0.12 + P.inclina + P.duerme * 0.5;
    P.pechoX = P.cadX + Math.sin(incl) * (s.tronco || 7); P.pechoY = P.cadY - Math.cos(incl) * (s.tronco || 7);
    P.caX = P.pechoX + 1.2 + (s.cuelloX || 0); P.caY = muelle(m, 'caY', P.pechoY - (s.rCabeza || 4.6) + 1.5 + P.cabExtra + P.duerme * 2, dt, 110, 10);
    P.cabR = muelle(m, 'cabR', (o.mira || 0) * 0.12 + P.ladeo + (o.contento ? Math.sin(o.t * 4) * 0.06 : 0), dt, 100, 10);
    P.brazoR = [0, 1].map(i => muelle(m, 'brazo' + i, (cor ? Math.sin(F + i * Math.PI) * 0.6 : Math.sin(o.t * 2 + i) * 0.08) + P.brazos * (i ? 1 : 1.1), dt, 120, 9));
    P.colaA = muelle(m, 'cola0', (s.colaBase ?? 2.6) + Math.sin(o.t * 2) * 0.12 + cor * Math.sin(F) * 0.1, dt, 50, 7);
    P.cresta = muelle(m, 'cresta', -cor * 0.4 + (o.susto ? 0.5 : 0), dt, 140, 7);
    return P;
  }

  function bipedo(c, o, s) {
    const dt = dtDe(o), P = postura(o, s, dt), m = o.m;
    const cola = s.cola ? puntosCadena(P.cadX - 2, P.cadY + 1, Array.from({ length: s.cola.trozos }, (_, i) => P.colaA + muelle(m, 'cola' + (i + 1), Math.sin(o.t * 2.4 - i * 0.8) * 0.15 * (i + 1) * 0.5, dt, 60, 7) - i * (s.cola.curva || 0)), s.cola.largo) : null;
    const hombro = [P.pechoX + 0.6 + (s.hombroX || 0), P.pechoY + 2];
    const brazos = [0, 1].map(i => { const a = (s.brazoAng ?? Math.PI / 2 + 0.35) + P.brazoR[i]; return [...hombro, hombro[0] + Math.cos(a) * (s.brazo || 4), hombro[1] + Math.sin(a) * (s.brazo || 4)]; });
    const piernas = [0, 1].map(i => pataAnda(P.F + i * Math.PI, P.cor, P.cadX + (i ? 1.4 : -1.4), P.cadY + 1, (s.piernas || 5) + P.bote - P.baja + 1, Math.max(P.duerme, P.sienta)));
    const traza = cc => {
      capsula(cc, P.cadX, P.cadY, P.pechoX, P.pechoY, s.anchoCadera || 4.4, s.anchoPecho || 3.6);
      if (cola) for (let i = 1; i < cola.length; i++) capsula(cc, ...cola[i - 1], ...cola[i], s.cola.r0 - (s.cola.r0 - s.cola.r1) * (i - 1) / (cola.length - 1), s.cola.r0 - (s.cola.r0 - s.cola.r1) * i / (cola.length - 1));
      cc.save(); cc.translate(P.caX, P.caY); cc.rotate(P.cabR); ovalo(cc, 0, 0, s.rCabeza || 4.6, (s.rCabeza || 4.6) * 0.95); if (s.cabeza) s.cabeza(cc, P, false); cc.restore();
      for (const p of piernas) capsula(cc, ...p, s.grosorPierna || 1.6, s.grosorPierna || 1.6);
      for (const b of brazos) capsula(cc, ...b, s.grosorBrazo || 1.2, s.grosorBrazo || 1.2);
      if (s.extra) s.extra(cc, P, cola);
    };
    silueta(c, traza, s.color, cc => {
      if (s.panza) mancha(cc, k => capsula(k, P.cadX + 1, P.cadY - 0.5, P.pechoX + 1, P.pechoY + 1.5, (s.anchoCadera || 4.4) * 0.6, (s.anchoPecho || 3.6) * 0.55), s.panza);
      if (s.manchas) s.manchas(cc, P, cola);
      cc.save(); cc.translate(P.caX, P.caY); cc.rotate(P.cabR); if (s.cabeza) s.cabeza(cc, P, true); cc.restore();
    });
    c.save(); c.translate(P.caX, P.caY); c.rotate(P.cabR);
    ojo(c, -0.2, -0.6, 1.25, o, 1); ojo(c, 2.6, -0.7, 1.2, o, -1); colorete(c, 3.4, 1.6);
    if (s.cara) s.cara(c, o, P); else boca(c, 2.4, 2.4, o, 1);
    c.restore();
    if (s.encima) s.encima(c, o, P);
    if (P.duerme) zetas(c, P.caX + 3, P.caY - 6, o.t);
  }

  const ESPECIES = {
    // SURICATO: alto y estirado, antifaz oscuro, orejitas y cola fina. Vigila (se pone de puntillas y mira a un lado y a otro) y cava
    suricato: {
      color: '#d9b27c', panza: '#f3e2c3', piernas: 4.5, tronco: 9, anchoCadera: 4, anchoPecho: 3, rCabeza: 4, brazo: 3.6, grosorBrazo: 1,
      cola: { trozos: 4, largo: 2.4, r0: 1.3, r1: 0.7, curva: -0.15 }, colaBase: 2.3,
      cabeza: (c, P, dentro) => { if (dentro) { for (const x of [-0.2, 2.6]) mancha(c, k => ovalo(k, x, -0.5, 1.8, 1.6), '#7a5530'); mancha(c, k => ovalo(k, 3.8, 0.8, 1.2, 1), '#3b2318'); } else { ovalo(c, -2.8, -1, 1.4, 1.4); capsula(c, 1.5, 0.6, 4.6, 0.8, 2, 1.2); } },
      pose: (o, P) => {
        if (o.acc === 'vigila') { const a = env(o.k, 0.15); P.alto = a * 2; P.brazos = -0.6 * a; P.ladeo = Math.sin(o.k * Math.PI * 3) * 0.35 * a; }
        if (o.acc === 'cava') { const a = env(o.k, 0.15); P.inclina = 0.9 * a; P.brazos = Math.sin(o.t * 20) * 0.8 * a - 0.3 * a; P.cabExtra = 2 * a; }
      },
      encima: (c, o, P) => { if (o.acc !== 'cava') return; for (let i = 0; i < 4; i++) { const q = (o.t * 2.5 + i / 4) % 1; c.globalAlpha = 1 - q; mancha(c, k => ovalo(k, P.pechoX + 3 - q * 10, -1 - Math.sin(q * Math.PI) * 6, 1, 0.8), '#b08a5a'); c.globalAlpha = 1; } },
    },
    // KAIJU: el lagartito monstruo de la serie: verde, púas en el lomo, cola gorda. Ruge (abre la boca, tiembla y salen ondas) y pisa
    // (pisotón que levanta polvo)
    kaiju: {
      color: '#34d399', panza: '#bbf7d0', piernas: 4.6, tronco: 7.5, anchoCadera: 5, anchoPecho: 4, rCabeza: 4.8, brazo: 3.4, grosorBrazo: 1.3, grosorPierna: 2, brazoAng: 0.5, hombroX: 2.4,
      cola: { trozos: 4, largo: 2.6, r0: 3, r1: 1.2, curva: -0.08 }, colaBase: 2.7, cuelloX: 0.8,
      extra: (c, P, cola) => {      // púas: por la espalda y la cola
        const pts = puasKaiju(P, cola);
        for (const [x, y, a] of pts) { c.save(); c.translate(x, y); c.rotate(a); tri(c, -1.7, 1.4, 1.7, 1.4, 0, -2.6); c.restore(); }
      },
      manchas: (c, P, cola) => { const pts = puasKaiju(P, cola); for (const [x, y, a] of pts) { c.save(); c.translate(x, y); c.rotate(a); mancha(c, k => tri(k, -1, 1.4, 1, 1.4, 0, -1.6), '#f472b6'); c.restore(); } },
      pose: (o, P) => {
        if (o.acc === 'ruge') { const a = env(o.k, 0.15); P.inclina = -0.25 * a; P.brazos = -1.2 * a; P.cabExtra = -1 * a; P.ladeo = -0.3 * a + Math.sin(o.t * 40) * 0.05 * a; }
        if (o.acc === 'pisa') { const q = o.k; P.alto = q < 0.5 ? Math.sin(q / 0.5 * Math.PI / 2) * 3 : Math.max(0, 3 - (q - 0.5) / 0.08 * 3); }
      },
      cara: (c, o) => {
        if (o.acc === 'ruge') { const a = env(o.k, 0.15); mancha(c, k => { k.moveTo(1.4, 1.6); k.lineTo(5, 1.4); k.lineTo(4.4, 2.2 + a * 2.4); k.closePath(); }, OL); mancha(c, k => tri(k, 2, 1.6, 2.6, 1.6, 2.3, 2.4), '#fff'); mancha(c, k => tri(k, 3.4, 1.5, 4, 1.5, 3.7, 2.3), '#fff'); c.lineWidth = 0.8; c.strokeStyle = OL; for (let i = 0; i < 3; i++) { const q = (o.t * 2 + i / 3) % 1; c.globalAlpha = (1 - q) * a; c.beginPath(); c.arc(6 + q * 5, 1.8, 2 + q * 5, -0.7, 0.7); c.stroke(); } c.globalAlpha = 1; return; }
        boca(c, 2.6, 2.6, o, 1.1);
      },
      encima: (c, o, P) => { if (o.acc !== 'pisa' || o.k < 0.55) return; const q = Math.min(1, (o.k - 0.55) / 0.4); for (let i = -2; i <= 2; i++) { c.globalAlpha = 1 - q; mancha(c, k => ovalo(k, i * (3 + q * 6), -1 - q * 3, 1.6 + q * 1.5, 1.2 + q), '#e8e1d4'); } c.globalAlpha = 1; },
    },
    // POLLITO: amarillo y redondito de pecho pero con patas largas de pollo, alitas, pico naranja y cresta roja que rebota. Picotea (pico
    // al suelo varias veces) y aletea (bate las alas y da saltitos)
    pollo: {
      color: '#fde047', panza: '#fef9c3', piernas: 4, tronco: 4.5, anchoCadera: 5.4, anchoPecho: 4.6, rCabeza: 4, brazo: 3.4, grosorBrazo: 1.8, grosorPierna: 0.9, cuelloX: 0.4,
      cola: { trozos: 1, largo: 2.6, r0: 2, r1: 1 }, colaBase: -2.5,
      cabeza: (c, P, dentro) => { if (dentro) return; c.save(); c.translate(-0.6, -3.6); c.rotate(P.cresta); tri(c, -1.8, 0.8, 0, -2.6, 0.6, 0.8); tri(c, 0, 0.8, 1.6, -2.2, 2, 0.8); c.restore(); },
      manchas: (c, P) => { c.save(); c.translate(P.caX, P.caY); c.rotate(P.cabR); c.translate(-0.6, -3.6); c.rotate(P.cresta); mancha(c, k => k.rect(-2.5, -3, 5, 3.4), '#ef4444'); c.restore(); },
      pose: (o, P) => {
        if (o.acc === 'picotea') { const q = Math.max(0, Math.sin(o.k * Math.PI * 8)); P.inclina = 1 * q * env(o.k, 0.1); P.cabExtra = 3 * q * env(o.k, 0.1); }
        if (o.acc === 'aletea') { const a = env(o.k, 0.1); P.brazos = (-1.5 + Math.sin(o.t * 30) * 1) * a; P.alto = Math.abs(Math.sin(o.k * Math.PI * 4)) * 3 * a; }
      },
      cara: (c, o) => { const ab = o.acc === 'aletea' || gestoFeliz(o) ? 0.7 : 0; mancha(c, k => tri(k, 3.6, 0.2 - ab * 0.3, 6.4, 1, 3.6, 1.8), '#fb923c'); c.lineWidth = 0.8; c.strokeStyle = OL; c.stroke(); if (ab) mancha(c, k => tri(k, 3.6, 1.2, 5.6, 1.6, 3.6, 2.4), '#ea7a20'); },
    },
    // ZOMBI: verde, anda despacio y torcido con los brazos por delante, ropa rota y un ojo más grande. Gruñe (tiembla con la boca abierta)
    // y tambalea (casi se cae y se recupera)
    zombi: {
      color: '#84cc16', panza: '#a3a3a3', piernas: 5, tronco: 7, anchoCadera: 4, anchoPecho: 3.8, rCabeza: 4.6, brazo: 4.4, grosorBrazo: 1.3, brazoAng: -0.15, hombroX: 1.6, lento: true,
      manchas: (c, P) => { mancha(c, k => { k.moveTo(P.cadX - 4, P.cadY + 1); k.lineTo(P.cadX + 4, P.cadY + 1); k.lineTo(P.cadX + 3, P.cadY + 3); k.lineTo(P.cadX + 1, P.cadY + 1.8); k.lineTo(P.cadX - 1, P.cadY + 3.2); k.lineTo(P.cadX - 3, P.cadY + 1.8); k.closePath(); }, '#5b4a8a'); mancha(c, k => ovalo(k, P.pechoX - 2.4, P.pechoY + 2.4, 1, 0.8), '#4d7c0f'); },
      pose: (o, P) => {
        P.inclina += 0.08 + Math.sin(o.t * 1.7) * 0.05; P.ladeo += 0.18;
        if (o.acc === 'gruñe') { const a = env(o.k, 0.15); P.ladeo += Math.sin(o.t * 35) * 0.06 * a - 0.2 * a; P.brazos = -0.4 * a; }
        if (o.acc === 'tambalea') { const q = o.k; P.inclina += Math.sin(q * Math.PI * 2) * 0.7 * (1 - q); P.brazos = Math.sin(q * Math.PI * 6) * 0.9 * (1 - q); }
      },
      cara: (c, o) => {
        if (o.acc === 'gruñe') { const a = env(o.k, 0.15); mancha(c, k => ovalo(k, 2.4, 2.6, 1.6, 0.5 + a), OL); return; }
        c.lineWidth = 0.9; c.strokeStyle = OL; c.lineCap = 'round'; c.beginPath(); c.moveTo(1.2, 2.8); c.lineTo(2.2, 2.4); c.lineTo(3.2, 2.9); c.lineTo(4, 2.5); c.stroke();
      },
    },
  };
  const gestoFeliz = o => MV_KIT.gesto(o) === 'feliz';
  // las púas del kaiju: tres en el borde de la espalda, por fuera del tronco y apuntando hacia atrás y arriba: [x, y, giro]
  function puasKaiju(P, cola) {
    const ang = Math.atan2(P.pechoY - P.cadY, P.pechoX - P.cadX), nx = Math.cos(ang - Math.PI / 2), ny = Math.sin(ang - Math.PI / 2), giro = ang - 0.35;
    const lomo = [0.15, 0.5, 0.85].map(f => [P.cadX + (P.pechoX - P.cadX) * f + nx * 4.2, P.cadY + (P.pechoY - P.cadY) * f + ny * 4.2, giro]);
    return lomo;
  }

  for (const [id, s] of Object.entries(ESPECIES)) MASCOTAS_VIVAS[id] = (c, o) => bipedo(c, o, s);
  Object.assign(MASCOTAS_VIVAS_ACC, {
    suricato: { sienta: 3, duerme: 4.5, vigila: 2.6, cava: 2 },
    kaiju: { sienta: 3, duerme: 4.5, ruge: 1.8, pisa: 1.2 },
    pollo: { sienta: 3, duerme: 4.5, picotea: 1.8, aletea: 1.4 },
    zombi: { sienta: 3, duerme: 4.5, 'gruñe': 1.8, tambalea: 1.6 },
  });
  registraMascotasVivas(Object.keys(ESPECIES));
})();

;
// Fans of Rouflage · MASCOTAS VIVAS QUE VUELAN: murciélago, cupido, fantasma y dron, hechos como las demás vivas (mascotas-vivas.js): una
// sola silueta sin costuras, gestos en la cara y cinco cosas propias cada una. Flotan a un palmo del suelo (la sombra se queda abajo,
// mascotas.js) y se mecen; al ir deprisa se inclinan hacia delante y baten más rápido. Cada uno es su propia función, con las piezas de MV_KIT.
'use strict';

(() => {
  const { OL, capsula, ovalo, tri, silueta, mancha, muelle, dtDe, gesto, ojo, boca, colorete, zetas, dormido, env } = MV_KIT;
  // lo común de los que vuelan: altura (baja al dormir), meneo y la inclinación al ir deprisa
  function vuelo(o, alto = 15) {
    const cor = o.mov ? 1 : 0, duerme = dormido(o);
    return { cor, duerme, y: -alto + Math.sin(o.t * (cor ? 9 : 3)) * (cor ? 1.4 : 1) + duerme * (alto - 6), incl: muelle(o.m, 'incl', cor * 0.3, dtDe(o) || 0.016, 60, 8) };
  }

  // ---------- MURCIÉLAGO ----------
  // morado, orejas grandes y alas de membrana con el borde festoneado que baten. Cuelga (se da la vuelta boca abajo, envuelto en las alas)
  // y voltereta (da una vuelta entera en el aire)
  function murcielago(c, o) {
    const V = vuelo(o, 16), m = o.m, cuelga = o.acc === 'cuelga' ? env(o.k, 0.15) : 0, vuelta = o.acc === 'voltereta' ? o.k * Math.PI * 2 : 0;
    const bate = V.duerme || cuelga ? -0.9 : Math.sin(o.t * (V.cor ? 22 : 12)) * 0.75;
    c.save(); c.translate(0, V.y - cuelga * 2); c.rotate(V.incl + vuelta + cuelga * Math.PI);
    const ala = (cc, k) => { cc.save(); cc.scale(k, 1); cc.translate(2.4, -1); cc.rotate(-bate); cc.moveTo(0, -1.4); cc.lineTo(5, -4.4); cc.lineTo(9.6, -2.6); cc.quadraticCurveTo(8.4, -0.4, 9, 1.6); cc.quadraticCurveTo(7, 0.4, 6, 2.4); cc.quadraticCurveTo(4.6, 0.8, 3, 2.6); cc.quadraticCurveTo(1.6, 1, 0, 1.6); cc.closePath(); cc.restore(); };
    const traza = cc => { ovalo(cc, 0, 0, 4.2, 4.8); tri(cc, -3.6, -2.6, -1, -3.8, -3.2, -8.2); tri(cc, 1, -3.8, 3.6, -2.6, 3.2, -8.2); ala(cc, 1); ala(cc, -1); capsula(cc, -1, 4, -1.2, 6.2, 0.7); capsula(cc, 1, 4, 1.2, 6.2, 0.7); };
    silueta(c, traza, '#6d4aa8', cc => { mancha(cc, k => ovalo(k, 0, 1.4, 2.6, 2.6), '#9b7ad6'); mancha(cc, k => tri(k, -3, -3, -1.6, -3.6, -2.8, -6.6), '#f0a3c8'); mancha(cc, k => tri(k, 1.6, -3.6, 3, -3, 2.8, -6.6), '#f0a3c8'); });
    ojo(c, -1.4, -1, 1.15, o, 1); ojo(c, 1.4, -1, 1.15, o, -1); colorete(c, 2.6, 0.8);
    if (gesto(o) === 'feliz' || o.acc === 'voltereta') boca(c, 0, 1.8, o, 1); else { mancha(c, k => tri(k, -1, 1.5, -0.4, 1.5, -0.7, 2.6), '#fff'); mancha(c, k => tri(k, 0.4, 1.5, 1, 1.5, 0.7, 2.6), '#fff'); }
    c.restore();
    if (V.duerme || cuelga) zetas(c, 4, V.y - 6, o.t);
  }

  // ---------- CUPIDO ----------
  // un corazón rosa con alitas de plumas blancas. Late (bombea más grande y suelta corazoncitos) y flecha (tensa un arquito y dispara)
  function corazon(cc, x, y, r) { cc.moveTo(x, y + r * 0.9); cc.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.9, y - r * 1.5, x, y - r * 0.55); cc.bezierCurveTo(x + r * 0.9, y - r * 1.5, x + r * 1.6, y - r * 0.2, x, y + r * 0.9); cc.closePath(); }
  function cupido(c, o) {
    const V = vuelo(o, 15), late = o.acc === 'late' ? Math.max(0, Math.sin(o.k * Math.PI * 6)) : 0, flecha = o.acc === 'flecha' ? o.k : 0;
    const bate = V.duerme ? -0.4 : Math.sin(o.t * (V.cor ? 20 : 10)) * 0.6, r = 5.2 * (1 + late * 0.18 + Math.sin(o.t * 4) * 0.02);
    c.save(); c.translate(0, V.y); c.rotate(V.incl * 0.6);
    const ala = (cc, k) => { cc.save(); cc.scale(k, 1); cc.translate(4, -2.4); cc.rotate(-0.3 - bate); ovalo(cc, 3, -1.2, 3.4, 1.6, -0.2); ovalo(cc, 3.4, 0.6, 3, 1.4, 0.1); ovalo(cc, 2.6, 2, 2.2, 1.2, 0.3); cc.restore(); };
    silueta(c, cc => ala(cc, -1), '#ffffff'); silueta(c, cc => ala(cc, 1), '#ffffff');      // las alas, cada una su silueta (van por detrás)
    silueta(c, cc => corazon(cc, 0, 0, r), '#ff6f9f', cc => mancha(cc, k => ovalo(k, -2.2, -3.2, 1.4, 0.9, -0.5), 'rgba(255,255,255,.55)'));
    ojo(c, -1.4, -1.2, 1.1, o, 1); ojo(c, 1.4, -1.2, 1.1, o, -1); colorete(c, 2.8, 0.6); boca(c, 0, 1, o, 0.9);
    if (flecha) {      // el arquito y la flecha: tensa hasta la mitad, dispara y la flecha sale volando
      c.save(); c.translate(6, 0); c.lineWidth = 0.9; c.strokeStyle = '#a8743e'; c.beginPath(); c.arc(0, 0, 3.2, -1.2, 1.2); c.stroke();
      const tensa = flecha < 0.5 ? flecha * 2 : 0; c.strokeStyle = '#fff'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(Math.cos(-1.2) * 3.2, Math.sin(-1.2) * 3.2); c.lineTo(-tensa * 2, 0); c.lineTo(Math.cos(1.2) * 3.2, Math.sin(1.2) * 3.2); c.stroke();
      const fx = flecha < 0.5 ? -tensa * 2 : (flecha - 0.5) * 50; c.strokeStyle = OL; c.lineWidth = 0.8; c.beginPath(); c.moveTo(fx, 0); c.lineTo(fx + 6, 0); c.stroke(); mancha(c, k => corazon(k, fx + 6.8, 0.2, 1.2), '#ff6f9f'); c.restore();
    }
    c.restore();
    if (late) for (let i = 0; i < 3; i++) { const q = (o.t * 1.4 + i / 3) % 1; c.globalAlpha = 1 - q; mancha(c, k => corazon(k, -5 + i * 5, V.y - 6 - q * 9, 1.2 + q), '#ff6f9f'); c.globalAlpha = 1; }
    if (V.duerme) zetas(c, 4, V.y - 6, o.t);
  }

  // ---------- FANTASMA ----------
  // una sábana con el borde de abajo que ondea y dos bracitos. Buu (se estira, abre la boca y asusta) e invisible (se vuelve transparente)
  function fantasma(c, o) {
    const V = vuelo(o, 13), buu = o.acc === 'buu' ? env(o.k, 0.2) : 0, invis = o.acc === 'invisible' ? env(o.k, 0.2) : 0;
    c.save(); c.globalAlpha = 1 - invis * 0.8; c.translate(0, V.y); c.rotate(V.incl * 0.5); c.scale(1 - buu * 0.08, 1 + buu * 0.22);
    const traza = cc => {
      cc.moveTo(-5.6, 6); cc.lineTo(-5.6, -2); cc.bezierCurveTo(-5.6, -9.4, 5.6, -9.4, 5.6, -2); cc.lineTo(5.6, 6);
      for (let i = 0; i <= 4; i++) { const x = 5.6 - i * 2.8, y = 6 + Math.sin(o.t * 6 + i * 1.3) * 1.2 + (i % 2 ? 1.2 : 0); cc.lineTo(x, y); }
      cc.closePath();
      const br = Math.sin(o.t * 3) * 0.3 - buu * 1.1; capsula(cc, 4.4, 0.6, 7.6, 1.2 + br * 3, 1.3, 1.1); capsula(cc, -4.4, 0.6, -7, 2 - br * 2, 1.3, 1.1);
    };
    silueta(c, traza, '#eef2ff', cc => mancha(cc, k => ovalo(k, -2.2, -5.4, 2, 1.2, -0.4), '#ffffff'));
    ojo(c, -1.6, -2.2, 1.3, o, 1); ojo(c, 1.8, -2.2, 1.3, o, -1); colorete(c, 3.2, 0);
    if (buu) mancha(c, k => ovalo(k, 0.2, 1.2, 1.4 * buu + 0.4, 1.8 * buu + 0.4), OL); else boca(c, 0.2, 0.9, o, 1);
    c.restore();
    if (V.duerme) zetas(c, 4, V.y - 9, o.t);
  }

  // ---------- DRON ----------
  // una cajita con ojo rojo y cuatro hélices que giran. Escanea (barre el suelo con un rayo) y foto (flash); dormido aterriza y las hélices paran
  function dron(c, o) {
    const V = vuelo(o, 17), escanea = o.acc === 'escanea' ? env(o.k, 0.15) : 0, foto = o.acc === 'foto' ? o.k : 0;
    const gira = V.duerme ? 0 : o.t * 60;
    c.save(); c.translate(0, V.y); c.rotate(V.incl * 0.7);
    const traza = cc => { cc.roundRect(-5, -3, 10, 6, 2.4); capsula(cc, -4, -2.4, -8.6, -4.4, 0.8); capsula(cc, 4, -2.4, 8.6, -4.4, 0.8); capsula(cc, -3, 3, -4, 6, 0.7); capsula(cc, 3, 3, 4, 6, 0.7); };
    silueta(c, traza, '#3a4258', cc => { mancha(cc, k => k.rect(-5, -3, 10, 1.6), '#596582'); mancha(cc, k => ovalo(k, 1.6, 0.4, 2.4, 2.2), '#1b2030'); });
    for (const x of [-8.6, 8.6]) { c.save(); c.translate(x, -5.2); c.scale(Math.abs(Math.cos(gira + x)) * 0.8 + 0.2, 1); mancha(c, k => ovalo(k, 0, 0, 4.2, 0.7), 'rgba(220,226,240,.9)'); c.lineWidth = 0.6; c.strokeStyle = OL; c.stroke(); c.restore(); }
    const g = gesto(o), ojoR = g === 'duerme' ? 0.3 : g === 'susto' ? 1.6 : 1.2;
    mancha(c, k => ovalo(k, 1.6 + (o.mira || 0) * 0.5, 0.4, ojoR, ojoR), V.duerme ? '#5a2030' : '#ff3b4f'); mancha(c, k => ovalo(k, 2 + (o.mira || 0) * 0.5, 0, 0.4, 0.4), '#fff');
    if (escanea) { const a = Math.sin(o.t * 3) * 0.5; c.globalAlpha = 0.35 * escanea; mancha(c, k => { k.moveTo(1.6, 2); k.lineTo(1.6 + Math.sin(a) * 14 - 4, 18); k.lineTo(1.6 + Math.sin(a) * 14 + 4, 18); k.closePath(); }, '#ff3b4f'); c.globalAlpha = 1; }
    c.restore();
    if (foto > 0.4 && foto < 0.6) { c.globalAlpha = 0.8 - Math.abs(foto - 0.5) * 8; mancha(c, k => ovalo(k, 1.6, V.y, 8, 8), '#ffffff'); c.globalAlpha = 1; }
    if (V.duerme) zetas(c, 6, V.y - 6, o.t);
  }

  Object.assign(MASCOTAS_VIVAS, { murcielago, cupido, fantasma, dron });
  Object.assign(MASCOTAS_VIVAS_ACC, {
    murcielago: { duerme: 4.5, cuelga: 3, voltereta: 1 },
    cupido: { duerme: 4.5, late: 1.8, flecha: 1.4 },
    fantasma: { duerme: 4.5, buu: 1.4, invisible: 2.2 },
    dron: { duerme: 4.5, escanea: 2.6, foto: 1 },
  });
  registraMascotasVivas(['murcielago', 'cupido', 'fantasma', 'dron']);
})();

;
// Fans of Rouflage · MASCOTAS VIVAS QUE REPTAN Y CACHARROS: serpiente, bichito (mariquita), nanobot, recreativa y calavera, hechos como las
// demás vivas (mascotas-vivas.js): una sola silueta sin costuras, gestos en la cara y sus cosas propias. Cada uno es su propia función,
// con las piezas de MV_KIT.
'use strict';

(() => {
  const { OL, capsula, ovalo, tri, silueta, mancha, muelle, dtDe, gesto, ojo, boca, colorete, zetas, dormido, env } = MV_KIT;

  // ---------- SERPIENTE ----------
  // un cuerpo continuo (cadena de trozos que se estrechan hacia la cola) que avanza en ondas; lengua bífida. Enrosca (se hace un ovillo
  // y levanta la cabeza) y sisea (lengua fuera muchas veces y cabeza que se balancea)
  function serpiente(c, o) {
    dtDe(o);
    const cor = o.mov ? 1 : 0, duerme = dormido(o), enrosca = o.acc === 'enrosca' ? env(o.k, 0.15) : 0, sisea = o.acc === 'sisea' ? env(o.k, 0.12) : 0;
    const n = 9, pts = [];
    for (let i = 0; i < n; i++) {
      const recta = [8 - i * 2.6, -2.6 + Math.sin(o.t * (cor ? 10 : 3) - i * 0.9) * (cor ? 2.2 : 1) * (i / n)];
      const a = i * 0.75 - 0.2, rr = 4.6 - i * 0.3, ovillo = [Math.cos(a) * rr - 1, -3 + Math.sin(a) * rr * 0.55];      // enroscada: en espiral
      const f = Math.max(enrosca, duerme);
      pts.push([recta[0] * (1 - f) + ovillo[0] * f, recta[1] * (1 - f) + ovillo[1] * f]);
    }
    const cab = [pts[0][0] + 2.2, pts[0][1] - 1.5 - enrosca * 6 + Math.sin(o.t * 6) * sisea * 0.6], radio = i => 2.6 - i * 0.2;
    const traza = cc => { for (let i = n - 1; i > 0; i--) capsula(cc, ...pts[i], ...pts[i - 1], radio(i), radio(i - 1)); capsula(cc, ...pts[0], cab[0] - 1, cab[1], radio(0), 2.6); ovalo(cc, cab[0], cab[1], 3.6, 2.9); };
    silueta(c, traza, '#22c55e', cc => { for (let i = 1; i < n; i += 2) mancha(cc, k => ovalo(k, ...pts[i], radio(i) * 0.75, radio(i) * 0.55), '#86efac'); });
    c.save(); c.translate(cab[0], cab[1]);
    ojo(c, 0, -0.8, 1.1, o, 1); ojo(c, 2.2, -0.9, 1, o, -1); colorete(c, 2.6, 1);
    const lengua = sisea ? Math.max(0, Math.sin(o.t * 26)) : ((o.t % 2.6) < 0.25 ? 1 : 0);
    if (lengua) { c.strokeStyle = '#ef4444'; c.lineWidth = 0.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(3.4, 0.9); c.lineTo(5.4, 0.9); c.lineTo(6.4, 0.2); c.moveTo(5.4, 0.9); c.lineTo(6.4, 1.6); c.stroke(); }
    else boca(c, 2, 1.4, o, 0.8);
    c.restore();
    if (duerme) zetas(c, cab[0] + 2, cab[1] - 5, o.t);
  }

  // ---------- BICHITO (mariquita) ----------
  const antenasBicho = (ant, y0) => [[0, -1], [1, 1]].map(([i, s]) => [5.4 + s * 0.6, y0 - 2, 6 + s * 1.2 + Math.sin(ant[i]) * 2, y0 - 5.4 + Math.abs(ant[i])]);
  // caparazón rojo con lunares que se abre en dos alas para volar, cabecita negra con antenas que rebotan y seis patitas que corren.
  // Vuela (abre el caparazón, despega un poco y aterriza) y antenas (las mueve buscando algo)
  function bichito(c, o) {
    const dt = dtDe(o), m = o.m, cor = o.mov ? 1 : 0, duerme = dormido(o), vuela = o.acc === 'vuela' ? Math.sin(o.k * Math.PI) : 0, antenas = o.acc === 'antenas' ? env(o.k, 0.15) : 0;
    const y0 = -4.5 + duerme * 1.2 - vuela * 7, F = o.t * 20;
    const ant = [0, 1].map(i => muelle(m, 'ant' + i, (cor ? Math.sin(F * 0.5 + i) * 0.25 : 0) + antenas * Math.sin(o.t * 9 + i * 2) * 0.5, dt, 120, 6));
    const abre = vuela ? 0.9 : 0;
    const traza = cc => {
      for (let i = 0; i < 3; i++) { const hx = -2.6 + i * 2.6, p = cor * Math.sin(F + i * 2) * 1.4; capsula(cc, hx, y0 + 2, hx + 1 + p, y0 + 4.4 - duerme * 1.2 + vuela * 2, 0.6); }
      ovalo(cc, 5, y0 - 0.2, 2.6, 2.4);                                                  // cabeza
      for (const a of antenasBicho(ant, y0)) capsula(cc, ...a, 0.35, 0.75);
      cc.save(); cc.translate(0, y0); cc.rotate(-abre * 0.5); ovalo(cc, -0.6, 0, 5.8, 4.2); cc.restore();      // caparazón (se abre al volar)
    };
    silueta(c, traza, '#e53e3e', cc => {
      mancha(cc, k => ovalo(k, 5, y0 - 0.2, 2.6, 2.4), '#1f1a2e');
      for (const a of antenasBicho(ant, y0)) mancha(cc, k => capsula(k, ...a, 0.35, 0.75), '#1f1a2e');      // antenas negras, finas
      cc.save(); cc.translate(0, y0); cc.rotate(-abre * 0.5); for (const [x, y, r] of [[-3, -1.6, 1.2], [0.6, -2.2, 1], [-1, 1.4, 1.1], [2.6, 0.6, 0.9]]) mancha(cc, k => ovalo(k, x, y, r, r), '#1f1a2e');
      cc.lineWidth = 0.8; cc.strokeStyle = '#1f1a2e'; cc.beginPath(); cc.moveTo(4.6, -2.6); cc.quadraticCurveTo(0, -1, -6, 1); cc.stroke(); cc.restore();
    });
    if (vuela) for (const k of [-1, 1]) { c.globalAlpha = 0.5; mancha(c, q => ovalo(q, -2 + k * 1.5, y0 - 4, 4, 1.6, -0.6 + k * Math.sin(o.t * 50) * 0.4), '#e0f2fe'); c.globalAlpha = 1; }
    c.save(); c.translate(5, y0 - 0.2); for (const x of [0.4, 1.8]) mancha(c, k => ovalo(k, x, -0.4, 0.95, 1.05), '#ffffff'); ojo(c, 0.4, -0.4, 0.7, o, 1); ojo(c, 1.8, -0.4, 0.65, o, -1); c.restore();      // ojos blancos sobre la cabeza negra
    if (duerme) zetas(c, 6, y0 - 5, o.t);
  }

  // ---------- NANOBOT ----------
  // robotito redondo con pantalla de cara, antena con luz que parpadea y dos piernas cortas de muelle. Escanea (la antena gira y la luz se
  // pone verde) y baile (baile de robot a golpes)
  function nanobot(c, o) {
    const dt = dtDe(o), m = o.m, cor = o.mov ? 1 : 0, duerme = dormido(o), escanea = o.acc === 'escanea' ? env(o.k, 0.12) : 0, baile = o.acc === 'baile' ? env(o.k, 0.08) : 0;
    const paso = Math.floor(o.t * 4), golpe = baile ? (paso % 2 ? 1 : -1) : 0, F = o.t * 14;
    const y0 = -9 - cor * Math.abs(Math.sin(F)) * 1.2 + duerme * 2.5 + (baile ? Math.abs(Math.sin(o.t * 12.5)) * -1.2 : 0);
    const antR = muelle(m, 'antena', cor * 0.3 + golpe * 0.4, dt, 160, 6), giro = baile ? golpe * 0.15 : 0;
    const traza = cc => {
      for (const k of [-1, 1]) { const p = cor * Math.sin(F + (k > 0 ? Math.PI : 0)) * 1.3; capsula(cc, k * 2.4, y0 + 4, k * 2.4 + p, -1 + (baile && k === golpe ? -1.2 : 0), 1.2, 1.4); }
      cc.save(); cc.translate(0, y0); cc.rotate(giro); ovalo(cc, 0, 0, 6, 5.6);
      for (const k of [-1, 1]) capsula(cc, k * 5.4, 1, k * (7.4 + baile * 1.2), 3 - baile * golpe * k * 3, 1, 1);
      cc.save(); cc.translate(-1, -5.2); cc.rotate(antR + escanea * o.t * 6); capsula(cc, 0, 0, 0, -3, 0.5, 0.5); cc.restore();
      cc.restore();
    };
    silueta(c, traza, '#cbd5e1', cc => { cc.save(); cc.translate(0, y0); cc.rotate(giro); mancha(cc, k => k.roundRect(-3.6, -2.6, 7.6, 5.2, 2), '#0f172a'); mancha(cc, k => ovalo(k, -3.4, -3.6, 1.6, 1, -0.5), 'rgba(255,255,255,.6)'); cc.restore(); });
    c.save(); c.translate(0, y0); c.rotate(giro);
    c.save(); c.translate(-1, -5.2); c.rotate(antR + escanea * o.t * 6); const luz = escanea ? '#4ade80' : (o.t % 1.2) < 0.6 ? '#ef4444' : '#7f1d1d'; mancha(c, k => ovalo(k, 0, -3.6, 1.3, 1.3), luz); c.lineWidth = 0.8; c.strokeStyle = OL; c.stroke(); c.restore();
    // la cara en la pantalla: píxeles de luz (ojos según el gesto, boca)
    const g = gesto(o), px = (x, y, w = 0.9, h = 0.9) => mancha(c, k => k.rect(x, y, w, h), '#22e3ff');
    const mx = (o.mira || 0) * 0.5;
    if (g === 'duerme') { px(-2.2, -0.4, 1.6, 0.5); px(0.8, -0.4, 1.6, 0.5); }
    else if (g === 'feliz') { px(-2.2 + mx, -0.8, 0.6, 0.6); px(-1.6 + mx, -1.4, 0.6, 0.6); px(-1 + mx, -0.8, 0.6, 0.6); px(0.8 + mx, -0.8, 0.6, 0.6); px(1.4 + mx, -1.4, 0.6, 0.6); px(2 + mx, -0.8, 0.6, 0.6); }
    else if (g === 'susto') { px(-2.4, -1.6, 1.6, 1.6); px(0.8, -1.6, 1.6, 1.6); }
    else { px(-2 + mx, -1.2, 1.1, 1.4); px(1 + mx, -1.2, 1.1, 1.4); }
    if (g === 'feliz' || baile) { px(-1.2, 1, 2.6, 0.5); px(-1.6, 0.6, 0.5, 0.5); px(1.3, 0.6, 0.5, 0.5); } else if (g === 'susto') px(-0.4, 0.8, 1, 1); else px(-0.9, 1, 2, 0.5);
    c.restore();
    if (duerme) zetas(c, 5, y0 - 8, o.t);
  }

  // ---------- RECREATIVA ----------
  // una maquinita de arcade con patitas: pantalla con su cara de píxeles y tres botones planos (nada que sobresalga de la caja). Juega (en la pantalla sale un marcianito que se
  // mueve) y premio (la pantalla parpadea de colores y salta)
  function recreativa(c, o) {
    dtDe(o);
    const cor = o.mov ? 1 : 0, duerme = dormido(o), juega = o.acc === 'juega' ? env(o.k, 0.1) : 0, premio = o.acc === 'premio' ? o.k : 0, F = o.t * 13;
    const salto = premio ? Math.abs(Math.sin(premio * Math.PI * 3)) * 3 : 0, y0 = -1 - cor * Math.abs(Math.sin(F)) * 1.2 - salto + duerme * 1.5, ladeo = cor * Math.sin(F) * 0.06;
    const traza = cc => {
      for (const k of [-1, 1]) { const p = cor * Math.sin(F + (k > 0 ? Math.PI : 0)) * 1.4; capsula(cc, k * 3, y0 - 1, k * 3 + p, -0.8, 1.3); }
      cc.save(); cc.translate(0, y0); cc.rotate(ladeo); cc.moveTo(-6, -1); cc.lineTo(-6, -15); cc.lineTo(-4.6, -18.6); cc.lineTo(5.2, -18.6); cc.lineTo(6, -15); cc.lineTo(6, -1); cc.closePath(); cc.restore();      // caja lisa, sin nada que sobresalga
    };
    silueta(c, traza, '#6d28d9', cc => { cc.save(); cc.translate(0, y0); cc.rotate(ladeo); mancha(cc, k => k.rect(-6, -18.6, 12, 2.6), '#facc15'); mancha(cc, k => k.rect(-4, -5, 8, 3), '#4c1d95'); cc.restore(); });
    c.save(); c.translate(0, y0); c.rotate(ladeo);
    const fondo = premio ? ['#22e3ff', '#f472b6', '#facc15', '#4ade80'][Math.floor(o.t * 12) % 4] : '#0f172a';
    mancha(c, k => k.roundRect(-4.4, -14.6, 8.8, 7, 1.2), fondo); c.lineWidth = 1; c.strokeStyle = OL; c.stroke();
    const px = (x, y, w = 1, h = 1, col = premio ? '#0f172a' : '#22e3ff') => mancha(c, k => k.rect(x, y, w, h), col), g = gesto(o);
    if (juega) { const x = Math.sin(o.t * 4) * 2.2; px(x - 1, -12.6, 2.2, 1, '#4ade80'); px(x - 1.6, -11.6, 3.4, 1, '#4ade80'); px(x - 1.6, -10.6, 0.8, 0.8, '#4ade80'); px(x + 1, -10.6, 0.8, 0.8, '#4ade80'); px(-0.4, -8.8 - ((o.t * 3) % 1) * 3, 0.5, 1, '#fff'); }
    else if (g === 'duerme') { px(-2.8, -11.4, 1.6, 0.5); px(0.9, -11.4, 1.6, 0.5); }
    else if (g === 'feliz' || premio) { px(-2.8, -11.6, 0.6, 0.6); px(-2.2, -12.2, 0.6, 0.6); px(-1.6, -11.6, 0.6, 0.6); px(1, -11.6, 0.6, 0.6); px(1.6, -12.2, 0.6, 0.6); px(2.2, -11.6, 0.6, 0.6); px(-1.4, -9.8, 2.8, 0.6); }
    else if (g === 'susto') { px(-2.8, -12.4, 1.6, 1.6); px(1, -12.4, 1.6, 1.6); px(-0.5, -9.8, 1, 1); }
    else { px(-2.6, -12.2, 1.2, 1.5); px(1.2, -12.2, 1.2, 1.5); px(-1.2, -9.6, 2.4, 0.6); }
    ['#ef4444', '#facc15', '#22e3ff'].forEach((col, i) => { const pulsa = juega && Math.floor(o.t * 6) % 3 === i ? 0.4 : 0; mancha(c, k => ovalo(k, -2.4 + i * 2.4, -3.4 + pulsa, 0.95, 0.75 - pulsa * 0.5), col); });      // tres botones planos (sin palanca)
    c.restore();
    if (duerme) zetas(c, 5, y0 - 20, o.t);
  }

  // ---------- CALAVERA ----------
  // una calavera simpática que va a saltitos y castañetea los dientes; la mandíbula es parte de la silueta y se abre. Castañetea (tiembla
  // y chocan los dientes) y gira (da una vuelta sobre sí misma)
  function calavera(c, o) {
    const dt = dtDe(o), m = o.m, cor = o.mov ? 1 : 0, duerme = dormido(o), cast = o.acc === 'castañetea' ? env(o.k, 0.1) : 0, gira = o.acc === 'gira' ? Math.sin(o.k * Math.PI * 2) : 0;
    const bote = cor * Math.abs(Math.sin(o.t * 9)) * 4, y0 = -7.5 - bote + duerme * 1, apl = cor ? 1 - Math.min(1, Math.abs(Math.sin(o.t * 9)) * 4) * 0 : 1;
    const mand = muelle(m, 'mand', cor * Math.abs(Math.sin(o.t * 9)) * 1.2 + cast * Math.max(0, Math.sin(o.t * 40)) * 1.4 + (gesto(o) === 'susto' ? 1.4 : 0), dt, 200, 10);
    const tiembla = cast ? Math.sin(o.t * 50) * 0.4 : 0;
    c.save(); c.translate(tiembla, y0); c.scale(1 - Math.abs(gira) * 0.75 * (apl ? 1 : 1), 1);
    const traza = cc => { ovalo(cc, 0, -2, 6.2, 5.8); cc.roundRect(-3.6, 2, 7.2, 3 + mand, 1.4); };
    silueta(c, traza, '#f5f5f4', cc => { mancha(cc, k => ovalo(k, -2.6, -4.8, 1.8, 1.1, -0.4), '#ffffff'); cc.lineWidth = 0.6; cc.strokeStyle = '#a8a29e'; cc.beginPath(); for (const x of [-1.8, 0, 1.8]) { cc.moveTo(x, 2.6 + mand * 0.5); cc.lineTo(x, 4.6 + mand); } cc.moveTo(-3.6, 3.2 + mand * 0.5); cc.lineTo(3.6, 3.2 + mand * 0.5); cc.stroke(); });
    const g = gesto(o);
    for (const [x, k] of [[-2.2, 1], [2.2, -1]]) {
      if (g === 'duerme') { c.beginPath(); c.moveTo(x - 1.4, -2); c.quadraticCurveTo(x, -1, x + 1.4, -2); c.lineWidth = 1.1; c.strokeStyle = OL; c.stroke(); continue; }
      mancha(c, q => ovalo(q, x, -2, 1.8, 2.1), OL);
      if (g === 'susto') mancha(c, q => ovalo(q, x, -2, 0.6, 0.6), '#ff4b5c'); else if (g === 'feliz') { c.beginPath(); c.moveTo(x - 1, -1.6); c.quadraticCurveTo(x, -3.2, x + 1, -1.6); c.lineWidth = 0.8; c.strokeStyle = '#fff'; c.stroke(); } else mancha(c, q => ovalo(q, x + 0.5 + (o.mira || 0) * 0.4, -2.6, 0.5, 0.5), '#fff');
    }
    mancha(c, q => tri(q, -0.6, 0.8, 0.6, 0.8, 0, -0.4), OL);
    colorete(c, 4, 0.4); colorete(c, -4, 0.4);
    c.restore();
    if (duerme) zetas(c, 5, y0 - 8, o.t);
  }

  Object.assign(MASCOTAS_VIVAS, { serpiente, bichito, nanobot, recreativa, calavera });
  Object.assign(MASCOTAS_VIVAS_ACC, {
    serpiente: { duerme: 4.5, enrosca: 3, sisea: 1.6 },
    bichito: { duerme: 4.5, vuela: 1.6, antenas: 2 },
    nanobot: { duerme: 4.5, escanea: 2.4, baile: 2.4 },
    recreativa: { duerme: 4.5, juega: 3, premio: 1.4 },
    calavera: { duerme: 4.5, 'castañetea': 1.4, gira: 1 },
  });
  registraMascotasVivas(['serpiente', 'bichito', 'nanobot', 'recreativa', 'calavera']);
})();

;
// Fans of Rouflage · MASCOTAS CLÁSICAS: los dibujos de antes de las mascotas vivas (Daniel, 5-11-2026: «mi hija dice que le gustaban más las
// originales»), recuperados tal cual y vendidos aparte: cada una es la pieza «<id>-clasico» del armario, de la tienda y del gachapón, al lado de
// su versión viva (armario-datos-rumble.js). Cada función dibuja con los pies en 0,0 mirando a la derecha (mide unos 20 de alto; la galleta,
// unos 55): o = { t: segundos, mov: 0 quieto / 1 corriendo, susto: huyendo }. Casi todos salen de bicho(), un cuerpo redondo al que se le
// cambian color, orejas, cola y cara. Cómo se mueven en la partida: pintaMascotaClasica en mascotas.js. Se registran en ARD.MASCOTAS.
'use strict';
const MASCOTAS_CLASICAS = (() => {
  const { OL, T, shape, el, rr, poly, line, dot } = ARD;
  // el bote: corriendo, botecitos (el cuerpo sube y las patas siguen en el suelo); quieto, un vaivén suave
  const salto = o => (o.mov ? Math.abs(Math.sin(o.t * 11)) * 3.2 : Math.sin(o.t * 3) * 0.5);
  // estirar y aplastar: corriendo se estira en lo alto del bote y se aplasta al caer; quieto, respira (sy: alto, sx: ancho)
  const estira = o => { const sy = o.mov ? 0.88 + 0.18 * Math.abs(Math.sin(o.t * 11)) : 1 + Math.sin(o.t * 2.6) * 0.035; return [1 / Math.sqrt(sy), sy]; };
  const patas = (c, o, col, y = -1.2, sep = 4) => { for (const k of [-1, 1]) { const p = o.mov ? Math.sin(o.t * 11 + k * 1.6) * 2.8 : 0, alto = o.mov ? Math.max(0, Math.sin(o.t * 11 + k * 1.6)) * 1.4 : 0; shape(c, el(k * sep + p, y - alto, 2.6, 1.8), col, 1.5); } };
  // parpadea cada pocos segundos (cada mascota a su ritmo, con o.sem)
  const parpadea = o => !o.susto && ((o.t + (o.sem || 0)) % 3.4) < 0.12;
  // los ojos: dos puntos con brillo; con susto, grandes y blancos; al parpadear, dos rayitas
  const ojos = (c, o, x = 3.4, y = -9.6, sep = 4.2) => { for (const k of [0, 1]) { const ex = x + k * sep; if (o.susto) { shape(c, el(ex, y, 2.5, 2.8), '#fff', 1.1); dot(c, ex + 0.6, y, 1.1, OL); } else if (parpadea(o)) line(c, [ex - 1.5, y, ex + 1.5, y], OL, 1.2); else { shape(c, el(ex, y, 1.5, 1.9), OL, 0); dot(c, ex + 0.5, y - 0.7, 0.55, '#fff'); } } };
  // la boquita (sonrisa; con susto, una «o») y un poco de colorete: lo que les da cara de peluche
  const boca = (c, o, x, y) => { if (o.susto) shape(c, el(x, y + 0.4, 1.1, 1.4), OL, 0); else { c.beginPath(); c.arc(x, y - 0.6, 1.5, 0.35, Math.PI - 0.35); c.strokeStyle = OL; c.lineWidth = 1.1; c.lineCap = 'round'; c.stroke(); } };
  const colorete = (c, x, y) => shape(c, el(x, y, 1.9, 1.1), 'rgba(255,110,150,.45)', 0);
  // s: { c cuerpo, p panza, rx, ry, orejas(c), atras(c,o), delante(c,o), cara(c,o), pata, sinBoca }
  function bicho(c, o, s) {
    const rx = s.rx || 8.6, ry = s.ry || 7.2, b = salto(o), [sx, sy] = estira(o);
    c.save(); c.translate(0, -b);
    if (s.atras) s.atras(c, o);
    patas(c, o, s.pata || s.c, -1.2 + b, rx * 0.46);
    c.save(); c.translate(0, -1); c.scale(sx, sy); c.translate(0, 1);      // el cuerpo se estira desde abajo; las patas no
    shape(c, el(0, -1 - ry, rx, ry), s.c, 1.9);
    if (s.p) shape(c, el(1.4, -ry * 0.55 - 1, rx * 0.58, ry * 0.5), s.p, 0);
    // las orejas van con un poco de retraso: se balancean al correr y se mueven de vez en cuando estando quieto
    if (s.orejas) { const r = o.mov ? Math.sin(o.t * 11 - 0.8) * 0.07 : (((o.t + (o.sem || 0)) % 5) < 0.3 ? Math.sin(o.t * 40) * 0.05 : 0); c.save(); c.translate(3, -1 - ry * 1.6); c.rotate(r); c.translate(-3, 1 + ry * 1.6); s.orejas(c, o, ry); c.restore(); }
    if (s.sinOjos !== true) { ojos(c, o, 3.4, -ry - 2.4); colorete(c, 2.4, -ry + 0.6); if (!s.sinBoca) boca(c, o, 6.6, -ry + 1.6); }
    if (s.cara) s.cara(c, o, ry);
    if (s.delante) s.delante(c, o, ry);
    c.restore(); c.restore();
  }
  const nariz = (c, x, y, col = '#ff6fb5') => shape(c, el(x, y, 1.3, 1), col, 0.9);
  const tri = (c, x1, y1, x2, y2, x3, y3, col) => shape(c, poly(x1, y1, x2, y2, x3, y3), col, 1.5);
  const cola = (c, o, x, y, rx, ry, rot, col, mueve = 0.2) => shape(c, el(x, y, rx, ry, rot + Math.sin(o.t * (o.mov ? 11 : 3)) * mueve * 1.6), col, 1.7);

  const CLASICAS = {
    conejo: (c, o) => bicho(c, o, { c: '#f7f3ff', p: '#fff', atras: (g, q) => dot(g, -8.6, -6, 3, '#fff'), orejas: g => { shape(g, el(-1, -19.6, 2.6, 7.4, -0.1), '#f7f3ff', 1.6); shape(g, el(5.4, -19.2, 2.4, 7, 0.2), '#f7f3ff', 1.6); shape(g, el(-1, -19.4, 1.1, 5, -0.1), '#ffb3cf', 0); }, cara: g => nariz(g, 8.6, -8.4) }),
    ardilla: (c, o) => bicho(c, o, { sinBoca: true, c: '#c2641f', p: '#f0a065', atras: (g, q) => { cola(g, q, -9, -12, 4.4, 9, -0.5, '#b14d1c', 0.25); line(g, [-11, -8, -9, -17], '#f0a065', 1.4); }, orejas: g => { tri(g, -1, -14.4, -2.4, -19, 2.4, -15.4, '#c2641f'); tri(g, 5, -14.8, 6.6, -19.4, 8.4, -14, '#c2641f'); }, cara: g => { shape(g, rr(7, -6.6, 1.8, 2.4, 0.5), '#fff', 0.8); } }),
    zorro: (c, o) => bicho(c, o, { c: '#e8702a', p: '#fff4e6', atras: (g, q) => { cola(g, q, -10, -8, 6, 3.4, -0.5, '#e8702a', 0.25); shape(g, el(-14.4, -10, 2.4, 2, -0.5), '#fff4e6', 1.2); }, orejas: g => { tri(g, -2, -14, -3, -21, 3, -15, '#e8702a'); tri(g, 5, -14.6, 7.4, -21, 9, -13.6, '#e8702a'); tri(g, -2.6, -18, -3, -21, -0.2, -18.4, '#2b1622'); tri(g, 6.6, -18.4, 7.4, -21, 8.6, -17.6, '#2b1622'); }, cara: g => nariz(g, 8.8, -8.4, OL) }),
    castor: (c, o) => bicho(c, o, { sinBoca: true, c: '#8b5a2b', p: '#c99a62', atras: (g, q) => { cola(g, q, -10, -3, 5.6, 2.6, -0.2, '#4e3420', 0.12); }, orejas: g => { dot(g, -0.6, -15.2, 2.2, '#8b5a2b'); dot(g, 7.6, -14.8, 2.2, '#8b5a2b'); }, cara: g => { nariz(g, 8.8, -8.6, OL); shape(g, rr(7, -6.4, 2.2, 2.8, 0.5), '#fff', 0.9); } }),
    suricato: (c, o) => bicho(c, o, { c: '#d9b27c', p: '#f3e2c3', ry: 8.4, rx: 7.2, orejas: g => { dot(g, 0, -17.4, 1.8, '#a8794a'); dot(g, 7, -17.2, 1.8, '#a8794a'); }, cara: (g, q, ry) => { for (const x of [3.4, 7.6]) shape(g, el(x, -ry - 2.4, 2.4, 2.8, 0.3), 'rgba(60,35,15,.55)', 0); nariz(g, 9.2, -ry - 1.6, OL); }, delante: g => ojos(g, { susto: false, t: 0 }, 3.4, -10.4, 4.2) }),
    mapache: (c, o) => bicho(c, o, { c: '#8d8f99', p: '#d4d6dd', atras: (g, q) => { cola(g, q, -10, -7, 6, 3.2, -0.5, '#8d8f99', 0.25); for (const x of [-12, -9, -6]) line(g, [x, -10, x + 1, -5], '#3b3d47', 1.5); }, orejas: g => { dot(g, -0.4, -15, 2.4, '#8d8f99'); dot(g, 7.4, -14.6, 2.4, '#8d8f99'); }, cara: g => { shape(g, el(5.4, -9.6, 7, 2.4), '#2b2d35', 0); ojos(g, { susto: true, t: 0 }, 3.4, -9.6, 4.2); nariz(g, 9, -8, OL); } }),
    vaca: (c, o) => bicho(c, o, { sinBoca: true, c: '#fff', p: '#fbcfe8', atras: g => line(g, [-8.6, -8, -11, -3], OL, 1.5), orejas: g => { shape(g, el(-2, -14.6, 3.2, 1.8, 0.3), '#fbcfe8', 1.4); shape(g, el(9.4, -13.4, 3.2, 1.8, -0.3), '#fbcfe8', 1.4); tri(g, 0.4, -15.4, 0.8, -19.6, 3, -15.6, '#fff7ea'); tri(g, 5, -15.6, 6.4, -19.6, 7.8, -15, '#fff7ea'); }, cara: g => { shape(g, el(2, -12.4, 2.6, 2, 0), '#18181b', 0); shape(g, el(-4, -4, 3, 2.4, 0), '#18181b', 0); shape(g, el(8.6, -6.4, 3.4, 2.6), '#fbcfe8', 1.3); dot(g, 8, -6.4, 0.5, OL); dot(g, 9.4, -6.4, 0.5, OL); } }),
    huron: (c, o) => bicho(c, o, { sinBoca: true, c: '#b9ad9d', p: '#e7ddcc', rx: 11.4, ry: 5.8, atras: (g, q) => cola(g, q, -13, -6, 5, 2, -0.2, '#6b5d4d', 0.2), orejas: g => { dot(g, 3, -12.6, 1.8, '#b9ad9d'); dot(g, 9, -12.4, 1.8, '#b9ad9d'); }, cara: g => { shape(g, el(6.4, -7.6, 5.6, 2, 0), '#3b3329', 0); ojos(g, { susto: true, t: 0 }, 4.4, -7.6, 3.6); nariz(g, 11.2, -6.4, '#ff6fb5'); shape(g, rr(1.6, -12.8, 10, 2.4, 1), '#ef4444', 1.1); } }),
    perro: (c, o) => bicho(c, o, { sinBoca: true, c: '#e8a04a', p: '#fff7ea', atras: (g, q) => { const w = Math.sin(q.t * (q.mov ? 16 : 7)) * 3; line(g, [-8, -8, -12, -13 + w], OL, 3.4); line(g, [-8, -8, -12, -13 + w], '#e8a04a', 1.8); }, orejas: g => { shape(g, el(-1.6, -12.6, 2.6, 4.6, 0.5), '#9a5a1c', 1.5); shape(g, el(8.4, -12, 2.6, 4.6, -0.5), '#9a5a1c', 1.5); }, cara: g => { nariz(g, 9, -8.6, OL); shape(g, el(8.2, -5.2, 1.5, 2.2), '#ff6fb5', 1); } }),
    gato: (c, o) => bicho(c, o, { c: '#fb923c', p: '#fff0dc', rx: 9.8, ry: 8, atras: (g, q) => { g.save(); g.beginPath(); g.moveTo(-9, -6); g.bezierCurveTo(-18, -4 + Math.sin(q.t * 4) * 3, -17, -18, -12, -20); g.strokeStyle = OL; g.lineWidth = 5.2; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#fb923c'; g.lineWidth = 3; g.stroke(); g.restore(); }, orejas: g => { tri(g, -2.4, -15, -3.6, -22, 2.6, -16.4, '#fb923c'); tri(g, 5.4, -16.4, 8.4, -22, 9.6, -14.6, '#fb923c'); }, cara: (g, q, ry) => { for (const x of [-1, 2]) line(g, [x + 1, -ry - 8.6, x, -ry - 5], '#9a3412', 1.4); nariz(g, 9, -8.2); line(g, [9.4, -7.6, 13.6, -8.6], OL, 0.8); line(g, [9.4, -6.8, 13.6, -6.2], OL, 0.8); } }),
    nanobot: (c, o) => bicho(c, o, { c: '#cbd5e1', p: '#e2e8f0', sinOjos: true, pata: '#64748b', atras: g => { line(g, [-3, -15, -4, -19], OL, 3); line(g, [-3, -15, -4, -19], '#cbd5e1', 1.4); dot(g, -4, -20, 1.8, '#ef4444'); }, cara: (g, q) => { shape(g, rr(0.4, -13.4, 11, 6, 2.4), '#0f172a', 1.4); const e = q.susto ? 2.2 : 1.4; dot(g, 4, -10.4, e, '#22e3ff'); dot(g, 8.6, -10.4, e, '#22e3ff'); } }),
    calavera: (c, o) => bicho(c, o, { c: '#f5f5f4', p: null, rx: 8, ry: 7.6, sinOjos: true, pata: '#e7e5e4', cara: (g, q) => { for (const x of [2.4, 7.4]) { shape(g, el(x, -10.4, 2.4, 2.9), OL, 0); if (q.susto) dot(g, x, -10.4, 0.9, '#fff'); } shape(g, poly(5, -7.4, 4, -5.6, 6, -5.6), OL, 0); for (const x of [2, 4, 6.4, 8.6]) line(g, [x, -3.6, x, -1.2], OL, 1.1); } }),
    zombi: (c, o) => bicho(c, o, { c: '#84cc16', p: '#bef264', atras: g => { line(g, [-5, -9, -12, -11], OL, 4.6); line(g, [-5, -9, -12, -11], '#84cc16', 2.6); }, cara: (g, q) => { shape(g, el(3.6, -9.8, 2.4, 2.6), '#fff', 1.1); dot(g, 3.9, -9.8, 1, OL); line(g, [7, -10.6, 10, -8.8], OL, 1.4); line(g, [7, -8.8, 10, -10.6], OL, 1.4); line(g, [3, -5.6, 8, -4.8], OL, 1.2); for (const x of [4, 6, 8]) line(g, [x, -6, x, -4], OL, 0.8); line(g, [-1, -16.6, 2, -14.6], '#365314', 1.3); }, sinOjos: true }),
    fantasma: (c, o) => {
      const b = Math.sin(o.t * 4) * 1.6, w = Math.sin(o.t * 8) * 1.2;
      c.save(); c.translate(0, -5 - b); c.globalAlpha = 0.9;
      shape(c, g => { g.moveTo(-8, 0); g.bezierCurveTo(-9, -17, 9, -17, 8, 0); g.quadraticCurveTo(5.4, 3.4 + w, 2.6, 0); g.quadraticCurveTo(0, 3.4 - w, -2.6, 0); g.quadraticCurveTo(-5.4, 3.4 + w, -8, 0); g.closePath(); }, '#e0f2fe', 1.9);
      c.globalAlpha = 1; ojos(c, o, 0.4, -7.6, 4.8); for (const x of [-4, 8.4]) shape(c, el(x, -4.6, 1.8, 1.1), 'rgba(255,120,150,.5)', 0);
      c.restore();
    },
    kaiju: (c, o) => bicho(c, o, { c: '#34d399', p: '#bbf7d0', rx: 9.2, ry: 7.8, atras: (g, q) => { cola(g, q, -11, -5, 6.4, 3, -0.3, '#34d399', 0.25); }, orejas: (g, q, ry) => { for (const [x, h] of [[-5, 4.4], [-0.6, 5.4], [3.8, 4.4]]) tri(g, x - 2.2, -ry - 1.8, x, -ry - 1.8 - h, x + 2.2, -ry - 1.8, '#f472b6'); }, cara: (g, q, ry) => { line(g, [5.4, -5.4, 10, -6.2], OL, 1.4); shape(g, rr(7, -7.2, 1.6, 1.8, 0.4), '#fff', 0.7); nariz(g, 9.2, -ry - 3, OL); } }),
    bichito: (c, o) => {
      const b = salto(o) * 0.5; c.save(); c.translate(0, -b);
      for (const k of [-1, 0, 1]) { const p = o.mov ? Math.sin(o.t * 18 + k) * 1.6 : 0; line(c, [k * 3.6, -4, k * 3.6 + 2 + p, 0], OL, 1.4); line(c, [k * 3.6, -4, k * 3.6 - 3 + p, 0], OL, 1.4); }
      shape(c, el(-0.6, -6.4, 8.4, 6.2), '#ef4444', 1.9); line(c, [-0.6, -12.4, -0.6, -0.4], OL, 1.3); dot(c, -4, -7, 1.4, OL); dot(c, 3, -7, 1.4, OL); dot(c, -4, -3.4, 1, OL); dot(c, 3, -3.4, 1, OL);
      shape(c, el(8.2, -6.6, 3.6, 3.4), '#27272a', 1.6); line(c, [9.8, -9.2, 12, -13], OL, 1.2); line(c, [8, -9.4, 8, -13.6], OL, 1.2); dot(c, 9.4, -7.4, 0.9, '#fff');
      c.restore();
    },
    recreativa: (c, o) => {
      const b = salto(o) * 0.6; c.save(); c.translate(0, -b); patas(c, o, '#4c1d95', -1 + b, 3.4);
      shape(c, rr(-7, -19, 14, 18, 2), '#6d28d9', 1.9); shape(c, rr(-5, -17, 10, 7, 1.2), '#0f172a', 1); c.fillStyle = o.susto ? '#ef4444' : '#22e3ff'; c.fillRect(-2.8, -15.4, 2, 2); c.fillRect(1, -15.4, 2, 2); c.fillRect(-2.8, -12.6, 5.8, 1.2);
      shape(c, rr(-5.6, -8, 11.2, 3, 1), '#4c1d95', 1.1); dot(c, -2.6, -6.5, 1.1, '#ef4444'); dot(c, 2.4, -6.5, 1.1, '#fde047');
      c.restore();
    },
    cupido: (c, o) => {
      const b = Math.sin(o.t * 5) * 1.8, a = Math.sin(o.t * (o.mov ? 22 : 10)) * 0.5;
      c.save(); c.translate(0, -11 - b);
      for (const s of [-1, 1]) { c.save(); c.translate(s * 4.4, -2); c.rotate(s * (0.5 + a)); shape(c, el(s * 4.4, -3, 5.4, 2.6, 0), '#fff', 1.4); c.restore(); }
      shape(c, g => { g.moveTo(0, 8); g.bezierCurveTo(-13, 0, -6, -11, 0, -4); g.bezierCurveTo(6, -11, 13, 0, 0, 8); g.closePath(); }, '#ff6fb5', 1.9);
      ojos(c, o, -1.2, -0.8, 4.4);
      c.restore();
    },
    murcielago: (c, o) => {
      const b = Math.sin(o.t * 5) * 1.4, a = Math.sin(o.t * (o.mov ? 24 : 12));
      c.save(); c.translate(0, -10 - b);
      for (const s of [-1, 1]) shape(c, g => { g.moveTo(s * 3, -2); g.quadraticCurveTo(s * 14, -9 - a * 5, s * 16, -3 - a * 6); g.quadraticCurveTo(s * 11, -4, s * 9, 1); g.quadraticCurveTo(s * 7, -2, s * 4, 3); g.closePath(); }, '#4a3a6a', 1.7);
      shape(c, el(0, 0, 6.6, 6, 0), '#4a3a6a', 1.9); tri(c, -4.6, -4, -5.4, -10, -1.2, -5.4, '#4a3a6a'); tri(c, 4.6, -4, 5.4, -10, 1.2, -5.4, '#4a3a6a');
      ojos(c, o, -1.8, -1, 3.6); line(c, [-1.4, 3, -1.4, 5], '#fff', 1.2); line(c, [1.6, 3, 1.6, 5], '#fff', 1.2);
      c.restore();
    },
    pulpo: (c, o) => {
      const b = o.mov ? Math.abs(Math.sin(o.t * 12)) * 1.6 : Math.sin(o.t * 3) * 0.5; c.save(); c.translate(0, -b);
      for (let k = 0; k < 4; k++) { const x = -6 + k * 4, w = Math.sin(o.t * (o.mov ? 14 : 5) + k * 1.4) * 2; c.beginPath(); c.moveTo(x, -6); c.quadraticCurveTo(x + w, -3, x - w * 0.6, 0); c.strokeStyle = OL; c.lineWidth = 4.4; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#b45cff'; c.lineWidth = 2.4; c.stroke(); }
      shape(c, el(0, -12, 8.8, 8.2), '#b45cff', 1.9); ojos(c, o, -1.2, -11.6, 5); for (const x of [-5, 6.6]) shape(c, el(x, -8.8, 1.8, 1.1), 'rgba(255,120,200,.55)', 0);
      c.restore();
    },
    serpiente: (c, o) => {
      c.save(); const v = o.mov ? 11 : 4;
      for (let k = 7; k >= 0; k--) { const x = -12 + k * 3.4, y = -4.4 + Math.sin(o.t * v - k * 0.9) * 2.4; shape(c, el(x, y, 3.6 - k * 0.1, 3.4 - k * 0.1), k % 2 ? '#22c55e' : '#4ade80', 1.5); }
      const hy = -4.4 + Math.sin(o.t * v - 7 * 0.9) * 2.4; shape(c, el(15, hy - 1.4, 4.4, 3.8), '#4ade80', 1.7); ojos(c, o, 14, hy - 2.4, 3); if (!o.mov || Math.sin(o.t * 9) > 0) line(c, [19, hy - 1, 22, hy - 1, 23.4, hy - 2.4], '#ef4444', 1);
      c.restore();
    },
    dron: (c, o) => {
      const b = Math.sin(o.t * 4) * 1.6, g = o.susto ? 1.4 : 1; c.save(); c.translate(0, -12 - b);
      for (const s of [-1, 1]) { const a = o.t * 40 * s; line(c, [s * 9 - Math.cos(a) * 5, -5, s * 9 + Math.cos(a) * 5, -5], 'rgba(200,210,230,.85)', 1.6); line(c, [s * 5, -2, s * 9, -5], OL, 1.6); }
      shape(c, el(0, 0, 7.6 * g, 5.4), '#374151', 1.9); shape(c, el(3.6, -0.4, 3, 2.6), '#0f172a', 1.2); dot(c, 3.8, -0.4, 1.4, '#ef4444'); line(c, [-3, 4, -3, 7], OL, 1.4); line(c, [3, 4, 3, 7], OL, 1.4);
      c.restore();
    },
    pollo: (c, o) => bicho(c, o, { sinBoca: true, c: '#fde047', p: '#fef9c3', rx: 7.4, ry: 7.4, atras: g => tri(g, -7, -9, -13, -12, -9, -5, '#fbbf24'), orejas: g => { tri(g, 0, -15.4, 1.6, -19.6, 3.4, -15, '#ef4444'); tri(g, 2.6, -15, 4.6, -19, 6, -14.6, '#ef4444'); }, cara: g => tri(g, 9.2, -9.4, 13.4, -8.2, 9.2, -6.8, '#f97316'), pata: '#f97316' }),
  };
  for (const [id, f] of Object.entries(CLASICAS)) ARD.MASCOTAS[id + '-clasico'] = f;
  return Object.keys(CLASICAS);      // los ids de las mascotas que tienen versión clásica
})();
