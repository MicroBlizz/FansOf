// Fans Of · paquete games/rouflage/paquetes/juego-8.js (construir, ADR 276): 5 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-8.js.lineas.json
// Fans of Rouflage · LA PANTALLA DE MISIONES (botón MISIONES del título, #p-misiones de pantallas-html.js): tres pestañas, HOY (la fija y las 5 del día,
// con la cuenta atrás hasta las de mañana, hora de Madrid), SEMANA (la fija y las 4 de la semana, hasta el lunes) y LOGROS (los de siempre y, al final,
// los SECRETOS: tapados con su pista hasta conseguirlos). Cada fila lleva su dibujo (contorno grueso, colores del juego), su barra y su botón COBRAR.
// Lo que se cuenta y cómo se cobra está en misiones.js.
'use strict';

const MIS_UI = { pest: 'hoy', reloj: 0 };

const misionFalta = () => { const s = Math.max(0, Math.floor((86400000 - gachaMadrid().pasado) / 1000)); return tr('Misiones nuevas en {h} h {m} min', { h: Math.floor(s / 3600), m: Math.floor(s / 60) % 60 }); };
function semanaFalta() {
  const m = gachaMadrid(), s = Math.max(0, Math.floor(((7 - (m.dow + 6) % 7) * 86400000 - m.pasado) / 1000)), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24;
  return d > 0 ? tr('Misiones nuevas el lunes: faltan {d} d {h} h', { d, h }) : tr('Misiones nuevas en {h} h {m} min', { h, m: Math.floor(s / 60) % 60 });
}
const DIF_MIS = [['facil', 'FÁCIL', 1], ['facil', 'FÁCIL', 1], ['media', 'MEDIA', 2], ['media', 'MEDIA', 2], ['dificil', 'DIFÍCIL', 3]];
// el metal de cada logro: dentro de su familia (lo que cuenta), el primero bronce, luego plata y oro
function logroMetal(l) {
  const fam = LOGROS.filter(x => !x.secreto && (x.c ? x.c === l.c : x.d === l.d)).sort((a, b) => a.n - b.n), i = fam.indexOf(l);
  return fam.length <= 1 ? 'plata' : ['bronce', 'plata', 'oro'][Math.min(2, fam.length === 2 ? i * 2 : Math.round(i * 2 / (fam.length - 1)))];
}
const elem = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

// una tarjeta: la insignia, la etiqueta (dificultad con sus estrellas, o el metal), el texto, la barra, el premio y el botón; cobrada, con su sello.
// oculto: un logro secreto aún sin descubrir (sin barra: solo su pista)
function misionFila(o) {
  const estado = o.cobrada ? 'cobrada' : o.hecho ? 'lista' : (o.val <= 0 && o.logro) || o.oculto ? 'bloqueada' : '';
  const fila = elem('div', 'mis-fila tono-' + o.tono + (o.cobrada ? ' cobrada' : o.hecho ? ' lista' : '') + (o.oculto ? ' oculta' : ''));
  const k = arLienzo(58, 58, 'mis-ico'); arPinta(k, (c, w) => pintaInsignia(c, w, o.ico, o.tono, estado)); fila.appendChild(k);
  const txt = elem('div', 'mis-txt'), cab = elem('div', 'mis-cab');
  cab.appendChild(elem('span', 'mis-tag', o.etiqueta));
  if (o.estrellas) { const es = elem('span', 'mis-estrellas'); for (let i = 0; i < 3; i++) es.appendChild(elem('i', i < o.estrellas ? 'si' : '')); cab.appendChild(es); }
  txt.appendChild(cab); txt.appendChild(elem('b', '', o.titulo)); if (o.sub) txt.appendChild(elem('small', o.oculto ? 'mis-pista' : '', o.sub));
  if (o.broma) txt.appendChild(elem('small', 'mis-broma', o.broma));
  if (!o.oculto) {
    const barra = elem('div', 'mis-barra'), relleno = elem('i'); relleno.style.width = Math.round(100 * Math.min(1, o.val / o.meta)) + '%'; barra.appendChild(relleno);
    barra.appendChild(elem('span', '', Math.min(o.val, o.meta) + ' / ' + o.meta)); txt.appendChild(barra);
  }
  fila.appendChild(txt);
  const lado = elem('div', 'mis-lado'), premio = elem('span', 'mis-premio'), g = arLienzo(22, 22); arPinta(g, (c, w) => pintaGotas(c, w));
  premio.appendChild(g); premio.appendChild(elem('b', '', '+' + o.gotas)); lado.appendChild(premio);
  if (!o.cobrada) { const bt = elem('button', 'boton mis-cobrar', tr('COBRAR')); bt.type = 'button'; bt.disabled = !o.hecho; bt.onclick = () => { MIS_UI.desde = bt.getBoundingClientRect(); misionCobra(o.id); }; lado.appendChild(bt); }
  fila.appendChild(lado);
  if (o.cobrada) fila.appendChild(elem('div', 'mis-sello', tr('COBRADA')));
  return fila;
}
// al cobrar: la mancha de pintura con el premio que vuela a «Tus gotas» está en misiones-celebra.js (misionCelebra)
const misSeccion = t => elem('div', 'mis-seccion', t);
function misionesPinta() {
  const caja = E('mis-lista'), p = MIS_UI.pest;
  E('b-mis-hoy').classList.toggle('activa', p === 'hoy'); E('b-mis-semana').classList.toggle('activa', p === 'semana'); E('b-mis-logros').classList.toggle('activa', p === 'logros');
  E('mis-gotas').textContent = String(SAVE.gotas || 0);
  caja.innerHTML = '';
  if (p === 'hoy') {
    E('mis-sub').textContent = misionFalta();
    misionesDeHoy().forEach((m, i) => {
      const [tono, et, est] = m.fija ? ['fija', 'DE CADA DÍA', 0] : DIF_MIS[Math.min(4, i - 1)];
      caja.appendChild(misionFila({ ico: m.ico, tono, etiqueta: tr(et), estrellas: est, titulo: tr(m.t), sub: m.red ? tr('En línea') : '', val: misionProgreso(m), meta: m.n, gotas: m.g, hecho: misionHecha(m), cobrada: misionCobrada(m), id: m.id }));
    });
  } else if (p === 'semana') {
    E('mis-sub').textContent = semanaFalta();
    semanalesDeEsta().forEach(m => caja.appendChild(misionFila({ ico: m.ico, tono: m.fija ? 'fija' : 'semana', etiqueta: tr(m.fija ? 'DE CADA SEMANA' : 'SEMANAL'), titulo: tr(m.t),
      val: semanalProgreso(m), meta: m.n, gotas: m.g, hecho: semanalHecha(m), cobrada: semanalCobrada(m), id: 'sem:' + m.id })));
  } else {
    const normales = LOGROS.filter(l => !l.secreto), secretos = LOGROS.filter(l => l.secreto);
    E('mis-sub').textContent = tr('Logros conseguidos: {n} de {t}', { n: normales.filter(logroHecho).length, t: normales.length });
    // primero lo que se puede cobrar, luego lo que falta y al final lo ya cobrado
    const orden = l => (logroHecho(l) && !logroCobrado(l) ? 0 : logroCobrado(l) ? 2 : 1);
    const METAL = { bronce: 'BRONCE', plata: 'PLATA', oro: 'ORO' };
    normales.slice().sort((a, b) => orden(a) - orden(b)).forEach(l => { const tono = logroMetal(l); caja.appendChild(misionFila({ ico: l.ico, tono, logro: true, etiqueta: tr(METAL[tono]), titulo: tr(l.t), sub: tr(l.d), val: logroValor(l), meta: l.n, gotas: l.g, hecho: logroHecho(l), cobrada: logroCobrado(l), id: 'logro:' + l.id })); });
    caja.appendChild(misSeccion(tr('LOGROS SECRETOS · {n} de {t}', { n: secretos.filter(logroHecho).length, t: secretos.length })));
    secretos.slice().sort((a, b) => orden(a) - orden(b)).forEach(l => {
      const ya = logroHecho(l);
      caja.appendChild(misionFila(ya ? { ico: l.ico, tono: 'secreto', logro: true, etiqueta: tr('SECRETO'), titulo: tr(l.t), sub: tr(l.d), broma: tr(l.b), val: 1, meta: 1, gotas: l.g, hecho: true, cobrada: logroCobrado(l), id: 'logro:' + l.id }
        : { ico: 'secreto', tono: 'secreto', logro: true, oculto: true, etiqueta: tr('SECRETO'), titulo: tr(l.t), sub: tr('Pista: {p}', { p: tr(l.p) }), val: 0, meta: 1, gotas: l.g, hecho: false, cobrada: false, id: 'logro:' + l.id }));
    });
  }
  E('b-mis-hoy').classList.toggle('aviso', misionesDeHoy().some(m => misionHecha(m) && !misionCobrada(m)));
  E('b-mis-semana').classList.toggle('aviso', semanalesDeEsta().some(m => semanalHecha(m) && !semanalCobrada(m)));
  E('b-mis-logros').classList.toggle('aviso', LOGROS.some(l => logroHecho(l) && !logroCobrado(l)));
}
function abreMisiones() {
  misionEstado(); semanaEstado(); logroEstado(); pantalla('p-misiones'); misionesPinta(); play('select');
  clearInterval(MIS_UI.reloj);
  MIS_UI.reloj = setInterval(() => {      // la cuenta atrás (y, si cambia el día o la semana con la pantalla abierta, las misiones nuevas)
    if (E('p-misiones').hidden) { clearInterval(MIS_UI.reloj); return; }
    const antes = SAVE.misiones && SAVE.misiones.dia, antesS = SAVE.semana && SAVE.semana.sem; misionEstado(); semanaEstado();
    if (SAVE.misiones.dia !== antes || SAVE.semana.sem !== antesS) misionesPinta();
    else if (MIS_UI.pest === 'hoy') E('mis-sub').textContent = misionFalta(); else if (MIS_UI.pest === 'semana') E('mis-sub').textContent = semanaFalta();
  }, 1000);
}
function preparaMisiones() {
  if (!PANTALLAS.includes('p-misiones')) PANTALLAS.push('p-misiones');
  E('b-misiones').onclick = abreMisiones;
  const pon = p => () => { MIS_UI.pest = p; play('select'); misionesPinta(); E('mis-lista').scrollTop = 0; PINTURA.barre(E('mis-lista'), 'azul'); };
  E('b-mis-hoy').onclick = pon('hoy'); E('b-mis-semana').onclick = pon('semana'); E('b-mis-logros').onclick = pon('logros');
  E('b-mis-volver').onclick = () => { play('select'); irTitulo(); };
  misionBoton();
}

;
// Fans of Rouflage · LA CELEBRACIÓN AL COBRAR una misión o un logro (la llama misionCobra, misiones.js): sobre el botón COBRAR revienta una mancha de
// pintura con el premio bien grande («+50» y su gota), escurre un poco y el número sale volando hasta «Tus gotas», que va contando hacia arriba hasta
// el total nuevo, da un saltito y suelta una salpicadura pequeña. Detrás vuelan unas gotas de colores. Todo dibujado (canvas y CSS), sin imágenes.
// La mancha sale cada vez de un color al azar (nunca el mismo dos veces seguidas), con una salpicadura de otro color detrás. El vuelo va fotograma a
// fotograma (requestAnimationFrame) por una curva suave, con translate3d para que el móvil lo mueva sin tirones. Con «reducir movimiento», solo sube el número.
'use strict';

const CELEB = { cuenta: 0, ultimo: -1 };
const CELEB_COL = ['#ff4b5c', '#ff7a1a', '#ffcb3d', '#7ee04a', '#39d5e8', '#3a7de0', '#ff6fb5', '#b45cff', '#2fd6a0'];      // los de la gota de pintura y alguno más
const celebAz = n => (Math.random() * n) | 0;
// dos colores distintos, el primero distinto del de la vez anterior
function celebColores() {
  let i; do i = celebAz(CELEB_COL.length); while (i === CELEB.ultimo);
  let j; do j = celebAz(CELEB_COL.length); while (Math.abs(j - i) <= 1);      // el de detrás, que no se parezca (en la lista van por tonos)
  CELEB.ultimo = i; return [CELEB_COL[i], CELEB_COL[j]];
}
const suave = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);      // entra y sale despacio
const rebote = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };      // se pasa un poco y vuelve

// una mancha de lóbulos redondos (como una gota que revienta): entre cada dos puntos del borde, una curva que se abomba hacia fuera
function celebForma(c, cx, cy, R, az, n) {
  c.beginPath(); const picos = [];
  for (let k = 0; k < n; k++) picos.push(R * (0.86 + az() * 0.22));
  for (let k = 0; k <= n; k++) {
    const a = (k % n) / n * Math.PI * 2, r = picos[k % n], x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.92;
    if (k === 0) { c.moveTo(x, y); continue; }
    const am = (k - 0.5) / n * Math.PI * 2, rm = (picos[k - 1] + r) / 2 * (1.16 + az() * 0.1);
    c.quadraticCurveTo(cx + Math.cos(am) * rm, cy + Math.sin(am) * rm * 0.92, x, y);
  }
  c.closePath();
}
// la mancha entera: la salpicadura de detrás (col2), los chorretones y la mancha (col) con su sombra y su brillo, y las gotitas sueltas de los dos colores.
// Lo que escurre crece con `t` (de 0 a 1).
function celebMancha(c, w, col, col2, semilla, t) {
  let s = semilla; const az = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cx = w / 2, cy = w * 0.44, R = w * 0.31;
  c.clearRect(0, 0, w, w); c.lineJoin = 'round';
  // la salpicadura de otro color, asomando por un lado
  s = semilla + 3; const ang = az() * Math.PI * 2, bx = cx + Math.cos(ang) * R * 0.62, by = cy + Math.sin(ang) * R * 0.5;
  celebForma(c, bx, by, R * 0.58, az, 8); c.fillStyle = col2; c.fill(); c.lineWidth = w * 0.026; c.strokeStyle = OL; c.stroke();
  // los chorretones (debajo de la mancha, para que salgan de ella)
  for (const [dx, largo] of [[-0.42, 0.55], [-0.08, 0.95], [0.3, 0.7]]) {
    const x = cx + dx * R * 1.5, y0 = cy + R * 0.55, y1 = y0 + R * largo * (0.35 + 0.65 * t), g = R * 0.13;
    c.beginPath(); c.moveTo(x - g, y0); c.lineTo(x - g * 0.8, y1); c.arc(x, y1, g * 0.95, Math.PI, 0, true); c.lineTo(x + g, y0); c.closePath();
    c.fillStyle = col; c.fill(); c.lineWidth = w * 0.028; c.strokeStyle = OL; c.stroke();
  }
  s = semilla; celebForma(c, cx, cy, R, az, 11); c.fillStyle = col; c.fill(); c.lineWidth = w * 0.032; c.strokeStyle = OL; c.stroke();
  // sombra de abajo y brillo de arriba, para que parezca pintura fresca
  c.save(); s = semilla; celebForma(c, cx, cy, R, az, 11); c.clip();
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(cx + R * 0.15, cy + R * 0.75, R * 1.1, R * 0.55, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(cx - R * 0.35, cy - R * 0.5, R * 0.42, R * 0.2, -0.5, 0, Math.PI * 2); c.fill();
  c.restore();
  // las gotitas sueltas
  s = semilla + 7;
  for (let k = 0; k < 8; k++) {
    const a = az() * Math.PI * 2, d = R * (1.15 + az() * 0.45), r = w * (0.018 + az() * 0.03);
    c.beginPath(); c.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.9, r, 0, Math.PI * 2); c.fillStyle = k % 3 ? col : col2; c.fill(); c.lineWidth = w * 0.016; c.strokeStyle = OL; c.stroke();
  }
}

function misionCelebra(n) {
  const de = MIS_UI.desde, a = E('mis-gotas'); if (!de || !a || E('p-misiones').hidden) return;
  celebraGotas(n, de, a);
}
// la mancha con el número sobre el rectángulo `de` (un botón) y el vuelo hasta el contador `a`: la usan las misiones y los códigos regalo (codigos.js)
function celebraGotas(n, de, a) {
  const total = SAVE.gotas || 0, antes = Math.max(0, total - n);
  const quieto = !Element.prototype.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (quieto) { celebCuenta(a, antes, total, 500); return; }
  a.textContent = String(antes);
  const W = 190, x0 = Math.min(innerWidth - W / 2 + 10, Math.max(W / 2 - 10, de.left + de.width / 2)), y0 = de.top + de.height / 2 - 6;      // sin salirse de la pantalla
  const [col, col2] = celebColores(), sem = 1 + celebAz(1e6);
  // la mancha con su número
  const caja = document.createElement('div'); caja.className = 'celeb-caja';
  const cv = arLienzo(W, W, 'celeb-mancha'); caja.appendChild(cv);
  const num = document.createElement('div'); num.className = 'celeb-num';
  const g = arLienzo(30, 30); arPinta(g, (c, w) => pintaGotas(c, w));
  num.appendChild(document.createTextNode('+' + n)); num.appendChild(g);
  caja.appendChild(num); document.body.appendChild(caja);
  caja.style.transform = `translate3d(${x0 - W / 2}px, ${y0 - W * 0.44}px, 0)`;
  const pinta = t => arPinta(cv, (c, w) => celebMancha(c, w, col, col2, sem, t));
  pinta(0); play('cubo');
  cv.animate([{ transform: 'scale(.15) rotate(-20deg)', opacity: 0 }, { transform: 'scale(1.18) rotate(4deg)', opacity: 1, offset: 0.45 }, { transform: 'scale(.95) rotate(0)' }, { transform: 'scale(1)' }],
    { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.3)', fill: 'forwards' });
  num.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.35)', opacity: 1, offset: 0.6 }, { transform: 'translate(-50%,-50%) scale(1)' }],
    { duration: 420, delay: 90, easing: 'cubic-bezier(.2,.9,.3,1.4)', fill: 'forwards' });
  // escurre un poco mientras se lee
  const t0 = performance.now(); let escurriendo = true;
  const escurre = ahora => { if (!escurriendo) return; const t = Math.min(1, (ahora - t0) / 1100); pinta(t); if (t < 1) requestAnimationFrame(escurre); };
  requestAnimationFrame(escurre);
  setTimeout(() => { escurriendo = false; celebVuela(caja, cv, num, a, antes, total, col, col2, n, x0, y0); }, 1050);
}
// el vuelo: el número (y las gotas que lo siguen) van por una curva hasta «Tus gotas»; la mancha se seca mientras tanto
function celebVuela(caja, cv, num, a, antes, total, col, col2, n, x0, y0) {
  const r = num.getBoundingClientRect(), nw = r.width, nh = r.height, nx = r.left + nw / 2, ny = r.top + nh / 2;
  // el número pasa al cuerpo de la página, en el mismo sitio exacto, para volar libre (sin saltos: se coloca con su centro)
  num.getAnimations().forEach(x => x.cancel());
  document.body.appendChild(num); num.classList.add('vuela');
  const pon = (el, x, y, w, h, esc, rot) => { el.style.transform = `translate3d(${x - w / 2}px, ${y - h / 2}px, 0) scale(${esc}) rotate(${rot}deg)`; };
  pon(num, nx, ny, nw, nh, 1, 0);
  cv.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.06) translateY(12px)' }], { duration: 600, easing: 'ease-in', fill: 'forwards' }).onfinish = () => caja.remove();
  // a dónde va y por dónde: una curva que sube un poco y baja hasta el número de «Tus gotas»
  const fin = () => { const f = a.getBoundingClientRect(); return [f.left + f.width / 2, f.top + f.height / 2]; };
  const curva = (p0, c1, p1, t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c1[0] + t * t * p1[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c1[1] + t * t * p1[1]];
  const [x1, y1] = fin(), ctrl = [(nx + x1) / 2 + (x1 > nx ? -70 : 70), Math.min(ny, y1) - 120];
  // las gotas que lo acompañan, cada una con su propia curva y su retraso
  const gotas = [];
  for (let i = 0; i < Math.min(10, 4 + Math.round(n / 15)); i++) {
    const d = arLienzo(20, 20); arPinta(d, (c, w) => pintaGotas(c, w)); d.className = 'mis-vuela celeb-gota'; document.body.appendChild(d);
    const p0 = [x0 + (Math.random() - 0.5) * 90, y0 + (Math.random() - 0.5) * 50];
    gotas.push({ el: d, p0, c: [ctrl[0] + (Math.random() - 0.5) * 140, ctrl[1] + (Math.random() - 0.5) * 80], ret: 60 + i * 45, dur: 700 + Math.random() * 200 });
  }
  const DUR = 820, t0 = performance.now(); let llego = false, contando = false;
  const paso = ahora => {
    const dt = ahora - t0, t = Math.min(1, dt / DUR), e = suave(t), [fx, fy] = fin();
    const [x, y] = curva([nx, ny], ctrl, [fx, fy], e);
    pon(num, x, y, nw, nh, 1 - 0.55 * e, Math.sin(t * Math.PI) * -8);
    num.style.opacity = String(t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15 * 0.6);
    if (!contando && t >= 0.7) { contando = true; celebCuenta(a, antes, total, 700); }
    if (!llego && t >= 1) { llego = true; num.remove(); celebLlega(a, col, col2); }
    let vivas = 0;
    for (const q of gotas) {
      const u = Math.min(1, Math.max(0, (dt - q.ret) / q.dur)); if (!q.el.isConnected) continue;
      const k = suave(u), [gx, gy] = curva(q.p0, q.c, [fx, fy], k);
      q.el.style.opacity = String(u <= 0 ? 0 : u < 0.15 ? u / 0.15 : u > 0.9 ? (1 - u) / 0.1 : 1);
      pon(q.el, gx, gy, 20, 20, 0.6 + 0.5 * Math.sin(u * Math.PI), u * 120);
      if (u >= 1) q.el.remove(); else vivas++;
    }
    if (!llego || vivas) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
// llega el número: «Tus gotas» da un saltito con rebote y salpica de los dos colores
function celebLlega(a, col, col2) {
  play('go');
  a.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.55)', color: '#fff6ea', offset: 0.35 }, { transform: 'scale(.92)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 480, easing: 'ease-out' });
  const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (let i = 0; i < 10; i++) {
    const p = document.createElement('i'); p.className = 'celeb-chispa'; p.style.background = i % 2 ? col : col2; document.body.appendChild(p);
    const ang = i / 10 * Math.PI * 2 + Math.random() * 0.3, d = 26 + Math.random() * 18, t0 = performance.now(), dur = 460;
    const paso = ahora => {
      const t = Math.min(1, (ahora - t0) / dur), e = rebote(Math.min(1, t * 1.1)) * 0.9 + t * 0.1;
      p.style.transform = `translate3d(${x - 5 + Math.cos(ang) * d * e}px, ${y - 5 + Math.sin(ang) * d * e + t * t * 14}px, 0) scale(${1 - 0.7 * t})`; p.style.opacity = String(1 - t);
      if (t < 1) requestAnimationFrame(paso); else p.remove();
    };
    requestAnimationFrame(paso);
  }
}
// el contador de «Tus gotas» sube deprisa hasta el total (frena al final)
function celebCuenta(a, de, hasta, ms) {
  const id = ++CELEB.cuenta, t0 = performance.now();
  const paso = ahora => {
    if (id !== CELEB.cuenta) return;
    const t = Math.min(1, (ahora - t0) / ms), v = Math.round(de + (hasta - de) * (1 - Math.pow(1 - t, 3)));
    a.textContent = String(v); if (t < 1) requestAnimationFrame(paso); else a.textContent = String(SAVE.gotas || hasta);
  };
  requestAnimationFrame(paso);
}

;
// Fans of Rouflage · LOS TALENTOS (datos y cuentas): dos niveles separados, de 1 a 20, uno de BECARIO y otro de COLADO, que suben con la experiencia de
// las partidas jugadas en ese papel (más si se juega bien). Cada nivel señalado desbloquea una HABILIDAD de ese papel; antes de cada partida se
// elige UNA (talentos-pantalla.js) y en la partida se usa con su botón (talentos-partida.js). Nada se compra: solo jugando.
// Guardado: SAVE.talentos = { xp: { becario, colado }, eleg: { becario, colado }, todo } en la partida local. Con cuenta, la experiencia la guarda y
// la sube el servidor (rf_talento_xp, servidor/61-rouflage-talentos.sql: estado.talentos = { becario, colado, … }) y aquí se usa la suya (TAL.srv).
'use strict';

// las habilidades: nv (nivel que la desbloquea), usos por partida, espera entre usos (s), dura (s del efecto). titulo: premio de presumir del armario
const HABILIDADES = [
  { id: 'contador', papel: 'becario', nv: 1, n: 'Contador de sala', d: 'Te dice cuántos colados hay en la sala donde estás.', usos: 2, espera: 18 },
  { id: 'dron', papel: 'becario', nv: 3, n: 'Dron de rastreo', d: 'Vuela hasta la sala de un colado y lo marca con su nombre. Si tira la granada, señal perdida.', usos: 1, dura: 5 },
  { id: 'silbato', papel: 'becario', nv: 6, n: 'Silbato del jefe', d: 'Pitas y todos los colados silban a la vez.', usos: 1 },
  { id: 'uv', papel: 'becario', nv: 10, n: 'Linterna ultravioleta', d: 'Durante 5 s, la pintura de los colados que alumbras brilla.', usos: 1, dura: 5 },
  { id: 'cafe', papel: 'becario', nv: 15, n: 'Café doble', d: 'Corres más rápido durante 8 s.', usos: 2, espera: 12, dura: 8 },
  { id: 'jefe', papel: 'becario', nv: 20, n: 'Jefe de becarios', d: 'El título del armario para presumir: «Jefe de becarios».', titulo: true },
  { id: 'granada', papel: 'colado', nv: 1, n: 'Granada de humo', d: 'Invisible 7 s, y los becarios de cerca, medio ciegos.', usos: 1 },
  { id: 'senuelo', papel: 'colado', nv: 3, n: 'Señuelo pintado', d: 'Deja una galleta falsa pintada como tú (quien la despida, falla) y tus garabatos llegan más lejos.', usos: 1 },
  { id: 'rapida', papel: 'colado', nv: 6, n: 'Pintura rápida mejorada', d: 'Tu pintura rápida camufla mejor y recarga antes. Va sola, sin botón.', pasiva: true },
  { id: 'gato', papel: 'colado', nv: 10, n: 'Pasos de gato', d: 'Durante 10 s andas sin que los becarios bot noten que te mueves.', usos: 2, espera: 15, dura: 10 },
  { id: 'cambiazo', papel: 'colado', nv: 15, n: 'Cambiazo', d: 'Te cambias de sitio (y de pintura) con otro colado. A los dos os llega el aviso.', usos: 1 },
  { id: 'maestro', papel: 'colado', nv: 20, n: 'Maestro del camuflaje', d: 'El título del armario para presumir: «Maestro del camuflaje».', titulo: true },
];
// cifras: la experiencia (por partida y topes), la curva y lo que hace cada habilidad
const TALENTOS = {
  max: 20, base: 40, gana: 15, topePartida: 110, linea: 1.5,
  despido: 10, fallo: 5, limpio: 10,              // becario: por despido, menos por despido improcedente y si fallas 1 o menos
  vive: 25, camoDesde: 60, camoPaso: 4, camoMax: 10, aguantePaso: 12, aguanteMax: 10,      // colado: si no le pillan, camuflaje alto y segundos aguantados
  // lo que cuesta pasar del nivel n al n+1 (n = 1…19): 60 + 40·n^1,42, redondeado a 5. En total 23 010 XP: unas 330 partidas de ese papel
  // (unas semanas). El 2 llega con 2 partidas y el 3 con unas 4 (la primera tarde)
  paso: n => Math.round((60 + 40 * Math.pow(n, 1.42)) / 5) * 5,
  rapidaMeta: 6, rapidaEspera: 30,                // pintura rápida mejorada: +6 de camuflaje máximo y 30 s de espera (en vez de 45)
  cafeVel: 1.35, dronVuela: 3.6, dronBarre: 1.1, uvVista: 1.9,
  senAlcance: 1.4, senPaso: 0.25,                 // el señuelo pintado: los garabatos (senuelos.js) llegan un 40 % más lejos y su tinta sube un 25 % cada 5 niveles de colado (nv 20: +100 %)
};
const alcanceSen = e => SEN.alcance * (e && e.hab === 'senuelo' ? TALENTOS.senAlcance : 1);
const extraSen = nivel => TALENTOS.senPaso * Math.floor(Math.min(TALENTOS.max, nivel || 1) / 5);      // 0; 0,25 (nv 5); 0,5 (nv 10)…
const tintaSen = e => Math.round(SEN.max * (1 + (e && e.hab === 'senuelo' ? extraSen(e.habNivel) : 0)));
TALENTOS.acum = [0, 0]; for (let n = 1; n < TALENTOS.max; n++) TALENTOS.acum.push(TALENTOS.acum[n] + TALENTOS.paso(n));      // acum[n]: experiencia para llegar al nivel n

const TAL = { srv: null };
// ¿hay talentos en esta partida? Contra bots, siempre; en el PvP, según la sala (AJUSTES_SALA.t de modos.js: CON TALENTOS o CLÁSICO)
const talOn = () => !J.pvp || ajusteSala(MODO.a, 't') === 1;
// la cola de BUSCAR PARTIDA que eligió el jugador (talentos-pantalla.js) para pvpBuscar
const talColaOpc = () => ({ talentos: !!talEstado().pvp });      // lo que dice el servidor (con cuenta): { becario, colado }
const papelDe = clase => (clase === 'cazador' ? 'becario' : 'colado');
const habDef = id => HABILIDADES.find(h => h.id === id) || null;
const habsDe = papel => HABILIDADES.filter(h => h.papel === papel);
function talEstado() {
  const t = SAVE.talentos = SAVE.talentos && typeof SAVE.talentos === 'object' ? SAVE.talentos : {};
  if (!t.xp || typeof t.xp !== 'object') t.xp = { becario: 0, colado: 0 };
  if (!t.eleg || typeof t.eleg !== 'object') t.eleg = { becario: 'contador', colado: 'granada' };
  if (t.todo && !arPruebasVisibles()) t.todo = false;      // los talentos a tope de DESBLOQUEAR TODO solo valen en la alfa y en localhost (ajustes.js)
  return t;
}
const talXp = papel => Math.max(0, Math.floor(TAL.srv && typeof TAL.srv[papel] === 'number' ? TAL.srv[papel] : +talEstado().xp[papel] || 0));
function talNivelDe(xp) { let n = 1; while (n < TALENTOS.max && xp >= TALENTOS.acum[n + 1]) n++; return n; }
const talNivel = papel => (talEstado().todo && arPruebasVisibles() ? TALENTOS.max : talNivelDe(talXp(papel)));
const habAbierta = (h, nivel) => !!h && (nivel == null ? talNivel(h.papel) : nivel) >= h.nv;
// la elegida de ese papel (si ya no vale, la primera: contador o granada)
function talElegida(papel) {
  const id = talEstado().eleg[papel], h = habDef(id);
  return h && h.papel === papel && !h.titulo && habAbierta(h) ? id : habsDe(papel)[0].id;
}
function talElige(papel, id) {
  const h = habDef(id); if (!h || h.papel !== papel || h.titulo || !habAbierta(h)) return false;
  talEstado().eleg[papel] = id; guardaPartida(); return true;
}
// los bots: un nivel al azar (más a menudo bajo) y una de las que tendrían. Con semilla, la misma en todos los navegadores (PvP)
function talBot(papel, semilla) {
  let s = semilla == null ? Math.random() * 1e9 : semilla;
  const az = () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
  const nivel = 1 + Math.floor(Math.pow(az(), 0.8) * TALENTOS.max), op = habsDe(papel).filter(h => !h.titulo && habAbierta(h, nivel));
  TAL.nivelBot = nivel;      // (el nivel simulado: lo usa habPon para la tinta del señuelo)
  return op[Math.floor(az() * op.length)].id;
}
// la alfa: el botón DESBLOQUEAR TODO de MI PERFIL (armario.js) lo llama para probar: true pone los dos niveles a 20; false vuelve a lo real
function talentosDesbloqueaTodo(si) {
  talEstado().todo = !!si; guardaPartida();
  if (typeof talentosRefresca === 'function') talentosRefresca();
}
// con cuenta: la experiencia que guarda el servidor (la llama RFS.aplica con el estado)
function talentosDelServidor(e) {
  const t = e && e.talentos;
  TAL.srv = t && typeof t === 'object' ? { becario: +t.becario || 0, colado: +t.colado || 0 } : null;
  if (TAL.srv) talentosTitulos();
}
// el título del nivel 20 de cada papel: se apunta en la colección (con cuenta, también lo da el servidor)
function talentosTitulos() {
  if (typeof armarioEstado !== 'function') return;
  const a = armarioEstado(); if (!a || !Array.isArray(a.tengo)) return;
  for (const [papel, id] of [['becario', 'jefe'], ['colado', 'maestro']]) if (talNivelDe(talXp(papel)) >= TALENTOS.max && !a.tengo.includes('titulos:' + id)) a.tengo.push('titulos:' + id);
}

// la experiencia de una partida para el papel que jugaste (con las cifras de TALENTOS). Devuelve { papel, xp, detalle }
function talPuntos(r, yo) {
  const T = TALENTOS, papel = papelDe(yo.clase), k = yo.pts || {};
  let extra = 0;
  if (papel === 'becario') extra = Math.max(0, Math.min(5, k.aciertos || 0) * T.despido - (k.fallos || 0) * T.fallo + ((k.fallos || 0) <= 1 && (k.aciertos || 0) > 0 ? T.limpio : 0));
  else extra = (yo.fuera ? 0 : T.vive) + Math.max(0, Math.min(T.camoMax, Math.round(((yo.camo || 0) - T.camoDesde) / T.camoPaso))) + Math.min(T.aguanteMax, Math.floor((k.aguante || 0) / T.aguantePaso));
  const publica = J.pvp && !(RFP.info && RFP.info.privada);
  const xp = Math.round(Math.min(T.topePartida, T.base + (r.victoria ? T.gana : 0) + extra) * (publica ? T.linea : 1));
  return { papel, xp };
}

;
// Fans of Rouflage · LOS DIBUJOS DE LAS HABILIDADES (talentos): uno por habilidad, con el contorno grueso y los colores del juego, en el mismo formato que
// los de las misiones (DIBUJOS_MIS de misiones-iconos.js: centrados en 0,0, de unos 34 de lado; `sombra` pinta solo la silueta oscura de detrás).
// Se añaden ahí con la clave 'tal_<id>' para usar la misma medalla (pintaInsignia) en la pantalla de TALENTOS, y pintaHabIcono los pinta sueltos (botones).
'use strict';
Object.assign(TONOS_MIS, { becario: ['#9fd0ff', '#2e6ad0'], colado: ['#a6f2be', '#22a063'], bloq: ['#8d97ad', '#4a5470'] });
(() => {
  let S = false;
  const f = (c, col, lw = 2.6) => { c.fillStyle = S ? OL : col; c.fill(); if (!S) { c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); } };
  const st = (c, col, lw) => { c.lineWidth = lw; c.strokeStyle = S ? OL : col; c.stroke(); };
  const brillo = (c, ...p) => { if (S) return; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  const ondas = (c, x, y, a0, a1, rs, col = '#fff6ea') => { if (S) return; for (const r of rs) { c.beginPath(); c.arc(x, y, r, a0, a1); c.lineWidth = 2.4; c.strokeStyle = col; c.stroke(); } };
  // una galleta pequeña (para el señuelo, el cambiazo y el maestro), de frente
  const galleta = (c, x, y, k, col, discontinua) => {
    c.save(); c.translate(x, y); c.scale(k, k);
    c.beginPath(); c.arc(0, -9, 7.5, 0, TAU); c.moveTo(-5.5, -3); c.lineTo(5.5, -3); c.lineTo(7, 11); c.lineTo(-7, 11); c.closePath();
    if (discontinua && !S) { c.setLineDash([3, 2.4]); c.fillStyle = 'rgba(255,255,255,.18)'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = '#fff6ea'; c.stroke(); c.setLineDash([]); }
    else { f(c, col, 2.6 / k); if (!S) { c.fillStyle = OL; circ(c, -2.6, -9.5, 1.3); c.fill(); circ(c, 2.6, -9.5, 1.3); c.fill(); } }
    c.restore();
  };
  const D = {
    tal_contador(c) {      // el contador de mano: cuerpo de metal, ventanita con el número, el botón y la anilla
      c.beginPath(); c.arc(-1, 13, 6.5, 0.15 * Math.PI, 0.85 * Math.PI, true); st(c, OL, 6); c.beginPath(); c.arc(-1, 13, 6.5, 0.15 * Math.PI, 0.85 * Math.PI, true); st(c, '#c9d2e2', 2.6);
      rr(c, 6, -17, 7, 7, 2); f(c, '#ff4b5c', 2.4);
      circ(c, -1, 1, 13); f(c, '#9fb3d6', 3); circ(c, -1, 1, 9.5); f(c, '#e8eef8', 2);
      rr(c, -9, -4, 16, 9, 2.5); f(c, '#20283c', 2);
      if (!S) { c.font = '400 9px ' + LETRA_GORDA; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#7ee04a'; c.fillText('02', -1, 1.2); }
      brillo(c, -10, -6, -6, -9);
    },
    tal_dron(c) {      // el dron: cuerpo con su ojo, cuatro brazos y hélices, la luz roja
      for (const [x, y] of [[-12, -7], [12, -7]]) { c.beginPath(); c.moveTo(x * 0.3, 0); c.lineTo(x, y); st(c, OL, 6); c.beginPath(); c.moveTo(x * 0.3, 0); c.lineTo(x, y); st(c, '#5d6a8a', 2.6); }
      for (const x of [-12, 12]) { c.beginPath(); c.ellipse(x, -9, 8, 2.6, 0, 0, TAU); f(c, 'rgba(220,235,255,.9)', 2); rr(c, x - 1.5, -9, 3, 4, 1); f(c, '#3d4063', 1.6); }
      rr(c, -10, -4, 20, 11, 5); f(c, '#f4f1fa', 2.8);
      circ(c, 0, 2, 4.2); f(c, '#20283c', 2); if (!S) { c.fillStyle = '#39d5e8'; circ(c, 0, 2, 2.2); c.fill(); c.fillStyle = '#fff'; circ(c, -0.8, 1.2, 0.8); c.fill(); }
      circ(c, 7, -1, 1.8); f(c, '#ff4b5c', 1.4);
      c.beginPath(); c.moveTo(-6, 7); c.lineTo(-8, 12); c.moveTo(6, 7); c.lineTo(8, 12); st(c, OL, 2.6);
      if (!S) { c.setLineDash([2, 3]); c.beginPath(); c.moveTo(-4, 14); c.lineTo(-10, 19); c.moveTo(4, 14); c.lineTo(10, 19); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,90,90,.9)'; c.stroke(); c.setLineDash([]); }
      brillo(c, -6, -2, 2, -2);
    },
    tal_silbato(c) {      // el silbato del jefe: plateado, con cordón rojo y el pitido
      c.beginPath(); c.moveTo(-14, -4); c.lineTo(3, -4); c.arc(5, 5, 9.5, -Math.PI / 2, Math.PI * 1.5); c.lineTo(-14, 5); c.closePath(); f(c, '#dfe5f0');
      circ(c, 5, 5, 3.8); f(c, '#9aa6bc', 2); brillo(c, -11, -1, 0, -1);
      c.beginPath(); c.moveTo(-14, 5); c.quadraticCurveTo(-17, 15, -6, 16); st(c, OL, 4.4); c.beginPath(); c.moveTo(-14, 5); c.quadraticCurveTo(-17, 15, -6, 16); st(c, '#ff4b5c', 2.2);
      ondas(c, -15, -8, -2.5, -1.2, [6, 10.5, 15], '#ffcb3d');
      if (!S) { c.font = '400 11px ' + LETRA_GORDA; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = OL; c.strokeText('!', 12, -12); c.fillStyle = '#ffcb3d'; c.fillText('!', 12, -12); }
    },
    tal_uv(c) {      // la linterna ultravioleta: el haz morado y la pintura que brilla
      if (!S) { c.beginPath(); c.moveTo(-2, -2); c.lineTo(17, -16); c.lineTo(17, 12); c.closePath(); const g = c.createLinearGradient(-2, 0, 17, 0); g.addColorStop(0, 'rgba(200,120,255,.95)'); g.addColorStop(1, 'rgba(200,120,255,.15)'); c.fillStyle = g; c.fill(); }
      c.save(); c.rotate(0.06); rr(c, -17, -5, 14, 9, 2.5); f(c, '#3d4063'); c.beginPath(); c.moveTo(-3, -6.5); c.lineTo(2, -8.5); c.lineTo(2, 6.5); c.lineTo(-3, 4.5); c.closePath(); f(c, '#b45cff', 2.4); c.restore();
      brillo(c, -14, -2.5, -7, -2.5);
      if (!S) for (const [x, y, r, col] of [[10, -6, 2.6, '#7effc8'], [13, 4, 2, '#ff8ce8'], [7, 1, 1.6, '#fff97e']]) { c.shadowColor = col; c.shadowBlur = 6; c.fillStyle = col; circ(c, x, y, r); c.fill(); c.shadowBlur = 0; }
      if (!S) chispa(c, 14, -12, 3.2);
    },
    tal_cafe(c) {      // el café doble: la taza con su «×2», el vapor y las rayas de correr
      if (!S) for (const [y, l] of [[-2, 7], [3, 9], [8, 6]]) { c.beginPath(); c.moveTo(-17, y); c.lineTo(-17 + l, y); c.lineWidth = 2.2; c.strokeStyle = '#fff6ea'; c.stroke(); }
      c.beginPath(); c.arc(11, 3, 4.6, -Math.PI / 2, Math.PI / 2); st(c, OL, 5.5); c.beginPath(); c.arc(11, 3, 4.6, -Math.PI / 2, Math.PI / 2); st(c, '#fff6ea', 2.4);
      c.beginPath(); c.moveTo(-8, -5); c.lineTo(10, -5); c.lineTo(8, 12); c.quadraticCurveTo(1, 15, -6, 12); c.closePath(); f(c, '#fff6ea');
      c.beginPath(); c.ellipse(1, -5, 9, 2.2, 0, 0, TAU); f(c, '#7a4a22', 1.8);
      if (!S) { c.font = '400 8px ' + LETRA_GORDA; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff7a1a'; c.fillText('×2', 1, 4); }
      if (!S) for (const x of [-2, 4]) { c.beginPath(); c.moveTo(x, -9); c.bezierCurveTo(x - 3, -12, x + 3, -14, x, -18); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); }
    },
    tal_jefe(c) {      // el título de jefe: la corbata con su corona
      c.beginPath(); c.moveTo(-4, -6); c.lineTo(4, -6); c.lineTo(2, -2); c.lineTo(6, 13); c.lineTo(0, 17); c.lineTo(-6, 13); c.lineTo(-2, -2); c.closePath(); f(c, '#ff4b5c');
      if (!S) { c.beginPath(); c.moveTo(-3, 4); c.lineTo(3, 0); c.moveTo(-4, 10); c.lineTo(4, 6); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); }
      c.beginPath(); c.moveTo(-11, -9); c.lineTo(-12, -18); c.lineTo(-6, -13); c.lineTo(0, -20); c.lineTo(6, -13); c.lineTo(12, -18); c.lineTo(11, -9); c.closePath(); f(c, '#ffcb3d');
      if (!S) { c.fillStyle = '#39d5e8'; circ(c, 0, -12.5, 1.8); c.fill(); }
      brillo(c, -8, -11, -9, -15);
    },
    tal_senuelo(c) {      // el señuelo: tu galleta pintada y, al lado, la falsa (de puntos), con la pintura
      galleta(c, 8, 4, 1.05, '#7ee04a', true);
      galleta(c, -7, 4, 1.05, '#7ee04a');
      if (!S) { c.save(); c.beginPath(); c.arc(-7, -5.5, 7.5, 0, TAU); c.moveTo(-12.5, 1); c.lineTo(-1.5, 1); c.lineTo(0, 15); c.lineTo(-14, 15); c.clip(); c.fillStyle = '#39a0e8'; c.fillRect(-15, 4, 16, 4); c.fillStyle = '#ffcb3d'; c.fillRect(-15, 10, 16, 3); c.restore(); }
      if (!S) { c.font = '400 12px ' + LETRA_GORDA; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = OL; c.strokeText('?', 15, -13); c.fillStyle = '#ffcb3d'; c.fillText('?', 15, -13); }
    },
    tal_rapida(c) {      // la pintura rápida mejorada: el rodillo con el rayo y su «+»
      c.beginPath(); c.moveTo(4, 2); c.lineTo(4, 7); c.lineTo(-4, 9); c.lineTo(-4, 16); st(c, OL, 5); c.beginPath(); c.moveTo(4, 2); c.lineTo(4, 7); c.lineTo(-4, 9); c.lineTo(-4, 16); st(c, '#c9d2e2', 2.2);
      rr(c, -7, 12, 6, 8, 2); f(c, '#3d4063', 2);
      rr(c, -14, -10, 22, 11, 4); f(c, '#ff7a1a'); if (!S) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-11, -8, 16, 2.5); }
      c.beginPath(); c.moveTo(13, -18); c.lineTo(6, -6); c.lineTo(10, -6); c.lineTo(7, 4); c.lineTo(16, -9); c.lineTo(12, -9); c.closePath(); f(c, '#ffcb3d', 2.2);
      if (!S) { c.lineWidth = 3.2; c.strokeStyle = OL; c.beginPath(); c.moveTo(13, 7); c.lineTo(13, 15); c.moveTo(9, 11); c.lineTo(17, 11); c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#7ee04a'; c.stroke(); }
    },
    tal_gato(c) {      // los pasos de gato: la huella con sus almohadillas rosas y el sigilo
      c.save(); c.rotate(-0.2);
      c.beginPath(); c.ellipse(0, 6, 8.5, 7, 0, 0, TAU); f(c, '#f4f1fa', 2.8);
      for (const [x, y, rx] of [[-9, -4, 3.4], [-3.5, -9.5, 3.6], [3.5, -9.5, 3.6], [9, -4, 3.4]]) { c.beginPath(); c.ellipse(x, y, rx, 4.4, x * 0.04, 0, TAU); f(c, '#f4f1fa', 2.4); }
      if (!S) { c.fillStyle = '#ff9cc4'; c.beginPath(); c.ellipse(0, 7, 4.4, 3.4, 0, 0, TAU); c.fill(); for (const [x, y] of [[-9, -4], [-3.5, -9.5], [3.5, -9.5], [9, -4]]) { c.beginPath(); c.ellipse(x, y + 0.6, 1.6, 2, 0, 0, TAU); c.fill(); } }
      c.restore();
      if (!S) { c.font = '400 8px ' + LETRA_GORDA; c.textAlign = 'center'; c.fillStyle = '#c9d2e2'; c.fillText('z', 14, -12); c.fillText('z', 17, -17); }
    },
    tal_cambiazo(c) {      // el cambiazo: dos galletas y las flechas que se cruzan
      galleta(c, -10, 6, 0.8, '#ffcb3d'); galleta(c, 10, 6, 0.8, '#39d5e8');
      const flecha = (a0, a1, y, col, abajo) => {
        c.beginPath(); c.arc(0, y, 10, a0, a1, abajo); st(c, OL, 5.4); c.beginPath(); c.arc(0, y, 10, a0, a1, abajo); st(c, col, 2.6);
        const a = a1, x2 = Math.cos(a) * 10, y2 = y + Math.sin(a) * 10, d = abajo ? -1 : 1;
        c.beginPath(); c.moveTo(x2 + 4 * d, y2 - 3); c.lineTo(x2, y2 + (abajo ? -1 : 1)); c.lineTo(x2 + 4.5 * d, y2 + 3.5 * (abajo ? -1 : 1)); c.closePath(); f(c, col, 2);
      };
      flecha(Math.PI * 1.1, Math.PI * 1.85, -2, '#ff7a1a', false);
      flecha(Math.PI * 0.1, Math.PI * 0.85, -4, '#7ee04a', false);
    },
    tal_maestro(c) {      // el título de maestro del camuflaje: una galleta a medio pintar con su corona
      galleta(c, 0, 6, 1.25, '#f4f1fa');
      if (!S) { c.save(); c.translate(0, 6); c.scale(1.25, 1.25); c.beginPath(); c.arc(0, -9, 7.5, 0, TAU); c.moveTo(-5.5, -3); c.lineTo(5.5, -3); c.lineTo(7, 11); c.lineTo(-7, 11); c.clip();
        for (let i = 0; i < 4; i++) { c.fillStyle = ['#7ee04a', '#39d5e8', '#ffcb3d', '#ff7a1a'][i]; c.fillRect(0, -18 + i * 8, 10, 8); } c.restore();
        c.beginPath(); c.moveTo(0, -11); c.lineTo(0, 20); c.lineWidth = 1.4; c.strokeStyle = OL; c.stroke(); }
      c.beginPath(); c.moveTo(-8, -10); c.lineTo(-9, -18); c.lineTo(-4, -14); c.lineTo(0, -20); c.lineTo(4, -14); c.lineTo(9, -18); c.lineTo(8, -10); c.closePath(); f(c, '#ffcb3d', 2.4);
    },
  };
  for (const k in D) { const g = D[k]; DIBUJOS_MIS[k] = (c, sombra) => { S = !!sombra; c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; g(c); c.restore(); S = false; }; }
  DIBUJOS_MIS.tal_granada = DIBUJOS_MIS.humo;      // la granada: la misma de la misión de la granada
})();
// el dibujo de una habilidad suelto (en los botones de la partida y las fichas pequeñas): con su sombra, escalado a w
function pintaHabIcono(c, w, id, apagado) {
  const g = DIBUJOS_MIS['tal_' + id]; if (!g) return;
  c.save(); c.scale(w / 40, w / 40); c.translate(20, 20.5);
  c.save(); c.globalAlpha = 0.4; c.translate(1.2, 2.2); g(c, true); c.restore();
  g(c, false);
  if (apagado) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(40,46,70,.62)'; c.fillRect(-22, -22, 44, 44); }
  c.restore();
}

;
// Fans of Rouflage · LOS DIBUJOS DE LOS PODERES DEL FANTASMA (fantasma-poder.js): uno por poder, con el contorno grueso y los colores del juego, en el mismo
// formato que los de las misiones y los talentos (DIBUJOS_MIS: centrados en 0,0, de unos 34 de lado; `sombra` pinta solo la silueta oscura de detrás).
// Van con la clave 'fp_<id>': la medalla de la pantalla de TALENTOS (pintaInsignia, tono 'fantasma') y pintaPoderIcono para el botón PODER de la partida.
'use strict';
TONOS_MIS.fantasma = ['#e6f4ff', '#6f9ad6'];
(() => {
  let S = false;
  const f = (c, col, lw = 2.6) => { c.fillStyle = S ? OL : col; c.fill(); if (!S) { c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); } };
  const st = (c, col, lw) => { c.lineWidth = lw; c.strokeStyle = S ? OL : col; c.stroke(); };
  const linea = (c, col, lw, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); st(c, OL, lw + 3); c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); st(c, col, lw); };
  const brillo = (c, ...p) => { if (S) return; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); };
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const letra = (c, s, x, y, tam, col) => { if (S) return; c.font = '400 ' + tam + 'px ' + LETRA_GORDA; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = OL; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
  // un fantasmita (el de la misión del fantasma, más pequeño), con los brazos arriba
  const fantasmita = (c, x, y, k) => {
    c.save(); c.translate(x, y); c.scale(k, k);
    c.beginPath(); c.moveTo(-11, 14); c.lineTo(-11, -2); c.arc(0, -3, 11, Math.PI, 0); c.lineTo(11, 14); for (let i = 0; i < 4; i++) c.quadraticCurveTo(11 - i * 5.5 - 2.75, 10 + (i % 2) * 4, 11 - (i + 1) * 5.5, 14); c.closePath(); f(c, '#eef6ff', 2.6 / k);
    if (!S) { c.fillStyle = OL; c.beginPath(); c.ellipse(-4, -3, 2, 2.8, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(4, -3, 2, 2.8, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, 4, 2.2, 3, 0, 0, TAU); c.fill(); }
    c.restore();
  };
  // una linterna de becario tumbada (cuerpo gris, cabeza y cristal)
  const linterna = (c, x, y, ang, cristal) => {
    c.save(); c.translate(x, y); c.rotate(ang);
    rr(c, -13, -4.5, 15, 9, 2.5); f(c, '#5d6a8a');
    c.beginPath(); c.moveTo(2, -6.5); c.lineTo(8, -8.5); c.lineTo(8, 8.5); c.lineTo(2, 6.5); c.closePath(); f(c, '#c9d2e2', 2.4);
    c.beginPath(); c.ellipse(8, 0, 2, 8, 0, 0, TAU); f(c, cristal, 2);
    if (!S) { c.fillStyle = '#ff4b5c'; rr(c, -7, -6.5, 4, 2.5, 1); c.fill(); }
    brillo(c, -10, -1.5, -1, -1.5);
    c.restore();
  };
  const D = {
    fp_apagon(c) {      // la linterna apagada: el cristal oscuro, un hilo de humo y el rayo tachado
      linterna(c, -3, 4, -0.35, '#3d4063');
      if (!S) { c.setLineDash([2.5, 3]); c.beginPath(); c.moveTo(6, -4); c.lineTo(17, -12); c.moveTo(7, 2); c.lineTo(17, 0); c.lineWidth = 2; c.strokeStyle = 'rgba(255,240,170,.5)'; c.stroke(); c.setLineDash([]); }
      c.beginPath(); c.moveTo(4, -10); c.quadraticCurveTo(1, -14, 4, -17); st(c, S ? OL : '#b9c6dc', 2);
      linea(c, '#ff4b5c', 3, -15, -15, 15, 15);
    },
    fp_silbido(c) {      // el silbido falso: un fantasmita silbando y las ondas
      fantasmita(c, -5, 2, 0.85);
      if (!S) for (const r of [6, 10, 14]) { c.beginPath(); c.arc(4, 4, r, -0.9, 0.5); c.lineWidth = 2.4; c.strokeStyle = '#ffcb3d'; c.stroke(); }
      letra(c, '?', 13, -11, 12, '#ffcb3d');
    },
    fp_mano(c) {      // la mano fría: una mano azulada con escarcha
      c.beginPath(); c.moveTo(-7, 14); c.lineTo(-8, 1); c.lineTo(-11, -6); c.quadraticCurveTo(-11, -9, -8, -8); c.lineTo(-5, -2); c.lineTo(-6, -14); c.quadraticCurveTo(-4, -17, -2, -14);
      c.lineTo(-1, -4); c.lineTo(0, -16); c.quadraticCurveTo(2, -19, 4, -16); c.lineTo(4, -4); c.lineTo(6, -14); c.quadraticCurveTo(8, -16, 10, -13); c.lineTo(9, -2); c.lineTo(10, 8); c.quadraticCurveTo(9, 14, 5, 15); c.closePath(); f(c, '#9fd0ff');
      brillo(c, -4, 9, -5, -1);
      if (!S) for (const [x, y, r] of [[14, -14, 3.4], [-15, 10, 2.6], [15, 6, 2.2]]) chispa(c, x, y, r);
    },
    fp_retoque(c) {      // el retoque: un pincel con pintura verde y el brillo de bien hecho
      c.save(); c.rotate(0.75);
      rr(c, -3, -4, 6, 20, 2.5); f(c, '#c98a4a');
      rr(c, -4, -9, 8, 6, 1.5); f(c, '#c9d2e2', 2.2);
      c.beginPath(); c.moveTo(-4, -9); c.quadraticCurveTo(-5, -16, 0, -20); c.quadraticCurveTo(5, -16, 4, -9); c.closePath(); f(c, '#7ee04a', 2.4);
      brillo(c, -1, 0, -1, 12);
      c.restore();
      c.beginPath(); c.moveTo(-15, 9); c.quadraticCurveTo(-9, 4, -3, 9); c.quadraticCurveTo(-8, 13, -15, 9); f(c, '#7ee04a', 2.2);
      if (!S) { chispa(c, 12, -12, 4.2); chispa(c, 15, 4, 2.6); }
    },
    fp_vaho(c) {      // el vaho: una nube fría con sus rayas de aire
      const nube = () => { c.beginPath(); for (const [x, y, r] of [[-7, 4, 7], [1, 0, 9], [9, 5, 6.5], [-1, 8, 6], [5, 9, 5]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } };
      nube(); if (S) { c.fillStyle = OL; c.fill(); } else { c.lineWidth = 5.6; c.strokeStyle = OL; c.stroke(); nube(); c.fillStyle = '#e6f2ff'; c.fill(); }
      brillo(c, -3, -5, 3, -7);
      if (!S) for (const [y, l] of [[-12, 8], [-16, 12], [-8, 5]]) { c.beginPath(); c.moveTo(-16, y); c.lineTo(-16 + l, y); c.lineWidth = 2.2; c.strokeStyle = '#9fd0ff'; c.stroke(); }
      if (!S) chispa(c, 14, -10, 3);
    },
    fp_charco(c) {      // el charco de pintura con sus gotas
      c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, r = 15 * (1 + 0.15 * Math.sin(a * 3) + 0.08 * Math.sin(a * 5)); c.lineTo(Math.cos(a) * r, 6 + Math.sin(a) * r * 0.55); } c.closePath(); f(c, '#39d5e8', 2.8);
      if (!S) { c.beginPath(); c.ellipse(-5, 3, 5, 1.6, -0.2, 0, TAU); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); }
      for (const [x, y, r] of [[-8, -10, 3], [3, -14, 2.4], [11, -8, 2]]) { c.beginPath(); c.moveTo(x, y - r * 2); c.quadraticCurveTo(x + r * 1.2, y, x, y + r); c.quadraticCurveTo(x - r * 1.2, y, x, y - r * 2); f(c, '#39d5e8', 2); }
    },
    fp_susto(c) {      // el susto: el fantasmita diciendo ¡buuu! y la exclamación
      fantasmita(c, -2, 3, 1);
      letra(c, '!', 13, -12, 15, '#ff4b5c');
      if (!S) for (const [x1, y1, x2, y2] of [[-15, -12, -11, -8], [-17, -3, -12, -3]]) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = 2.2; c.strokeStyle = '#ffcb3d'; c.stroke(); }
    },
    fp_portazo(c) {      // el portazo: la puerta con su pomo y las rayas del golpe
      rr(c, -9, -15, 16, 30, 2); f(c, '#c98a4a', 2.8);
      rr(c, -6, -12, 10, 10, 1.5); f(c, '#b07438', 1.8); rr(c, -6, 1, 10, 10, 1.5); f(c, '#b07438', 1.8);
      circ(c, 4, 0, 1.8); f(c, '#ffcb3d', 1.6);
      brillo(c, -6.5, -10, -6.5, -5);
      if (!S) for (const [x1, y1, x2, y2] of [[11, -12, 17, -16], [12, -3, 18, -3], [11, 6, 17, 10]]) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = 2.6; c.strokeStyle = '#ffcb3d'; c.stroke(); }
    },
    fp_avisar(c) {      // la baliza del becario: el rombo con su exclamación y la onda
      if (!S) { c.beginPath(); c.ellipse(0, 12, 14, 5, 0, 0, TAU); c.lineWidth = 2.4; c.strokeStyle = '#7fe8ff'; c.stroke(); }
      c.beginPath(); c.moveTo(0, -17); c.lineTo(12, -3); c.lineTo(0, 11); c.lineTo(-12, -3); c.closePath(); f(c, '#7fe8ff', 2.8);
      if (!S) { c.fillStyle = OL; c.fillRect(-1.8, -11, 3.6, 9); c.fillRect(-1.8, 0, 3.6, 3.6); }
      brillo(c, -7, -4, -1, -11);
    },
    fp_soplo(c) {      // el soplo: remolinos de aire que se llevan las gotas de pintura
      if (!S) { c.lineWidth = 2.8; c.strokeStyle = OL; }
      for (const [y, r] of [[-6, 6], [5, 5]]) {
        c.beginPath(); c.moveTo(-16, y); c.lineTo(2, y); c.arc(2, y - r, r, Math.PI / 2, -Math.PI * 0.9, true); st(c, OL, 5.5);
        c.beginPath(); c.moveTo(-16, y); c.lineTo(2, y); c.arc(2, y - r, r, Math.PI / 2, -Math.PI * 0.9, true); st(c, '#e6f2ff', 2.6);
      }
      for (const [x, y, r, col] of [[12, -10, 2.8, '#ff7a1a'], [15, 2, 2.2, '#7ee04a'], [11, 12, 2.6, '#ff5fa8']]) { circ(c, x, y, r); f(c, col, 1.8); }
    },
    fp_foco(c) {      // el foco: una bombilla grande encendida con sus rayos
      if (!S) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 13, -3 + Math.sin(a) * 13); c.lineTo(Math.cos(a) * 17.5, -3 + Math.sin(a) * 17.5); c.lineWidth = 2.6; c.strokeStyle = '#ffe07a'; c.stroke(); }
      c.beginPath(); c.arc(0, -4, 9.5, Math.PI * 0.8, Math.PI * 0.2); c.lineTo(4, 8); c.lineTo(-4, 8); c.closePath(); f(c, '#ffe07a', 2.8);
      rr(c, -5, 8, 10, 6, 2); f(c, '#9aa6bc', 2.2);
      if (!S) { c.beginPath(); c.moveTo(-3, 2); c.lineTo(-1.5, -4); c.lineTo(1.5, 2); c.lineTo(3, -4); c.lineWidth = 1.6; c.strokeStyle = '#e8731a'; c.stroke(); }
      brillo(c, -6, -7, -3, -10);
    },
  };
  for (const k in D) { const g = D[k]; DIBUJOS_MIS[k] = (c, sombra) => { S = !!sombra; c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; g(c); c.restore(); S = false; }; }
})();
// el dibujo de un poder suelto (el botón PODER): con su sombra, escalado a w
function pintaPoderIcono(c, w, id) {
  const g = DIBUJOS_MIS['fp_' + id]; if (!g) return;
  c.save(); c.scale(w / 40, w / 40); c.translate(20, 20.5);
  c.save(); c.globalAlpha = 0.4; c.translate(1.2, 2.2); g(c, true); c.restore();
  g(c, false);
  c.restore();
}
