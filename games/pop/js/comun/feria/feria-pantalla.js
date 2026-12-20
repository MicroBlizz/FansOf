// Fans of Pop · FERIA DEL FINDE (pantalla; tarea #97, ADR 151): el botón del lateral con su reloj, la ventana «camino de feria» con
// sus 10 paradas y Lola marcando por dónde vas, la bienvenida de Lola el viernes, los cofres, la línea «+N tickets de la Feria»
// de las victorias y la entrega sola de lo no recogido. Las reglas están en el dominio (js/comun/feria/feria.js, PP_FERIA); aquí solo se lee la
// hora del móvil (ppFeriaAhora, que el panel DEV puede adelantar), el azar de los cofres (Math.random) y la partida guardada (SAVE.feria).
'use strict';
// la hora del móvil; en la alfa o en localhost, el panel DEV la puede mover (SAVE.devFeria, en ms) sin tocar el dominio
const ppFeriaAhora = () => new Date(Date.now() + (ppEsPruebas() ? SAVE.devFeria || 0 : 0));
// las paradas del camino de feria (en % de la caja), de abajo arriba
const PP_FERIA_SUBE_MS = 1100;   // lo que tarda el globo recogido en irse al cielo (css/feria.css, pp-sube)
const PP_FERIA_PUNTOS = [[20, 92], [50, 88], [80, 80], [70, 64], [40, 58], [18, 46], [42, 34], [74, 28], [58, 13], [26, 6]];
// el ticket: el de Yoshi (fe-ticket, tarea 485) o, sin él, el vale dorado de código (css/feria.css)
const ppTicketHtml = (grande = false) => (ppTieneImg('fe-ticket') ? `<img class="pp-tk pp-tk-arte${grande ? ' pp-tk-grande' : ''}" src="${ppDibujoRuta('fe-ticket')}" alt="">`
  : `<span class="pp-tk${grande ? ' pp-tk-grande' : ''}"></span>`);

/* ---------- el estado al día ---------- */
// pone SAVE.feria al día con la hora de ahora y entrega solo lo que quedara sin recoger de un finde que ya acabó. Primero el estado
// nuevo y luego los premios, que se apuntan en `entregados` (guardado) para contarlos al llegar al camino aunque se cierre el juego antes
function ppFeriaAlDia() {
  const v = PP_FERIA.ventana(ppFeriaAhora());
  const F = SAVE.feria || {};
  const r = PP_FERIA.alDia(F.estado, v);
  SAVE.feria = { estado: r.estado, bienvenida: F.bienvenida || '', entregados: F.entregados || [] };
  for (const p of r.entregar) SAVE.feria.entregados.push(ppFeriaDa(p));
  if (r.entregar.length) ppGuarda();
  return v;
}
// da un premio de un tramo (un cofre se abre aquí, con azar: solo se gana jugando, ADR 004) y devuelve lo que se dio
function ppFeriaDa(premio) {
  const base = premio.cofre ? PP_FERIA.abreCofre(premio.cofre, Math.random, ['red']).premio : premio, id = ppFeriaCompanero(premio);
  const p = id ? { ...base, companero: id } : base;
  ppDaPremio(p);
  return p;
}
// el compañero que da además un tramo (la Mariquita y la Mariposa; js/comun/coleccion/companeros-datos.js, VIAS); si no, null.
// `premio` es el objeto del propio tramo (PP_FERIA.coge y alDia devuelven los de PP_FERIA.TRAMOS), y por él se sabe qué tramo es
function ppFeriaCompanero(premio) {
  return PP_COLE.deFeria(PP_FERIA.TRAMOS.findIndex(t => t.premio === premio));
}

/* ---------- tras ganar un nivel (js/comun/partida/partida.js) ---------- */
// toda victoria, nueva o repetida, da tickets mientras la feria está abierta. Devuelve { n, subio } o null
// `extra`: tickets de más (el Feriante de los compañeros, js/comun/mundos/habilidades-niveles.js)
function ppFeriaGana(estrellas, jefe, extra = 0) {
  return ppFeriaSuma(PP_FERIA.tickets(estrellas, jefe) + extra);
}
// suma n tickets si la feria está abierta (las victorias y los cofres de la raid entre todos, js/modos/raid/adaptadores/sucesos.js). { n, subio } o null
function ppFeriaSuma(n) {
  const v = ppFeriaAlDia();
  if (!v.abierta) return null;
  const r = PP_FERIA.suma(SAVE.feria.estado, n);
  if (!r.ok) return null;
  SAVE.feria.estado = r.estado; ppGuarda();
  return { n, subio: r.subio };
}
// la línea de tickets de las ventanas de victoria (js/comun/pantallas/pantallas.js)
function ppFeriaLinea(T) {
  if (!T || !T.feria) return '';
  const sube = T.feria.subio > 0 ? `<p class="pp-sub"><b>${tr('¡Nuevo premio en la feria!')}</b></p>` : '';
  return `<div class="pp-gana-tk">${ppTicketHtml()} ${(T.feria.n === 1 ? tr('+1 ticket de la Feria') : tr('+{n} tickets de la Feria', { n: T.feria.n }))}</div>${sube}`;
}

/* ---------- el botón del lateral (js/comun/tienda/ofertas.js) ---------- */
// «2d 14h», «5h 3m» o «12m»
function ppFeriaRelojCorto(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
  if (d) return tr('{d}d {h}h', { d, h });
  return h ? tr('{h}h {m}m', { h, m }) : tr('{m}m', { m });
}
// el icono del botón: la carpa de feria (tarea 463, Pepins 30-11-2026; antes un ticket que, cerrada, salía gris). Con el dibujo
// de Yoshi cargado (i-feria), ese; si no, la carpa de código (css/feria.css)
const ppFeriaCarpaHtml = () => (PP_IMG['i-feria'] ? ppIcono('i-feria', 58) : '<span class="pp-feria-carpa"></span>');
function ppFeriaBotonLateral(L) {
  const v = ppFeriaAlDia(), E = SAVE.feria.estado;
  const aviso = v.abierta && PP_FERIA.pendientes(E).length > 0;
  const b = document.createElement('button'); b.type = 'button';
  b.className = 'pp-lado pp-lado-feria' + (v.abierta ? '' : ' pp-apagado') + (aviso ? ' pp-aviso' : '');
  b.innerHTML = `${ppFeriaCarpaHtml()}<b>${v.abierta ? ppFeriaRelojCorto(v.cierraEn) : tr('Vie')}</b>`;
  b.onclick = () => { play('select'); if (v.abierta) ppVentanaFeria(); else ppVentanaFeriaCerrada(); };
  L.appendChild(b);
}

/* ---------- la ventana: camino de feria ---------- */
function ppVentanaFeria() {
  const v = ppFeriaAlDia();
  if (!v.abierta) { ppVentanaFeriaCerrada(); return; }
  const E = SAVE.feria.estado, ultima = v.cierraEn < 3 * 3600000;
  const t = ppAbre(`<h2>${tr('Feria del finde')}</h2>
    <span class="pp-feria-reloj">${ultima ? tr('¡Última hora! Acaba en {t}', { t: ppFeriaRelojCorto(v.cierraEn) }) : tr('Acaba en {t}', { t: ppFeriaRelojCorto(v.cierraEn) })}</span>
    <p class="pp-sub">${tr('Tickets {tk}: 1 por nivel, 2 con 3 estrellas, 3 por jefe.', { tk: ppTicketHtml() })}</p>`, true);
  t.classList.add('pp-ventana-feria');   // la ventana entera con cielo de feria (tarea 485, css/feria.css)
  const camino = ppFeriaCamino(E);
  t.appendChild(camino);
  PP_FERIA_LIENZO.pon(camino);   // confeti al tocar (js/comun/feria/feria-fiesta-lienzo.js)
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${ppFeriaFaltan(E)}</p>`);
  ppFeriaBotonAnuncio(t);
  ppBotonVolver(t, () => { ppCierra(); ppPintaLateral(); }, { tema: 'feria' });
}
// el anuncio de más (tarea 368, Pepins 12-12-2026): VER ANUNCIO y +1 ticket, 1 al día; no hay comprar tickets con monedas
function ppFeriaBotonAnuncio(t) {
  if (!ppHayAnuncios()) return;
  const C = PP_CFG.anuncioExtra.feria, dia = ppAnuncioDia('feria');
  if (dia.quedan() <= 0) return;
  t.appendChild(ppBotonAnuncio(ppTextoAnuncio('VER ANUNCIO: +{n} TICKET', 'GRATIS: +{n} TICKET', { n: C.tickets }), 'pop-feria', () => {
    if (ppFeriaSuma(C.tickets)) { dia.apunta(); play('ppPremio'); }   // sin ticket (la Feria acaba de cerrar o ya está completa), no se gasta el del día
    ppVentanaFeria();   // la ventana se pinta otra vez con el ticket y, si toca, sus globos (o la de cerrada)
  }, { sub: dia.texto() }));
}
// qué falta para el siguiente premio (y si hay paradas por recoger)
function ppFeriaFaltan(E) {
  const sig = PP_FERIA.siguiente(E.tickets);
  const txt = sig ? tr('Tienes {n} {tk}. Faltan {f} para el siguiente premio.', { n: E.tickets, tk: ppTicketHtml(), f: sig.faltan }) : tr('¡Feria completa!');
  return txt + (PP_FERIA.pendientes(E).length ? ` <b>${tr('Toca los globos que brillan para recoger.')}</b>` : '');
}
// el icono de una parada: el cofre, la moneda, el infinito o la primera ayuda
function ppFeriaIcono(p, px) {
  const id = ppFeriaCompanero(p);
  if (id) return ppViaDibujoHtml(id, px + 10);   // el tramo con compañero lo enseña a él
  if (p.cofre) return ppIcono('i-cofre', px + 10, '#ff9ccf');
  if (p.monedas) return ppIcono('i-moneda', px);
  if (p.infinitas) return ppIcono('i-infinito', px, '#ff4a6a');
  return ppIcono('i-' + Object.keys(p.ayudas)[0], px, '#ffd1ec');
}
// un globo de color (fe-globo-<color>, de Yoshi) o, sin el dibujo, el de código (css/feria.css)
const ppFeriaGloboHtml = color => (ppTieneImg('fe-globo-' + color) ? `<img class="pp-globo" src="${ppDibujoRuta('fe-globo-' + color)}" alt="">`
  : `<i class="pp-globo pp-globo-${color}"></i>`);
// los globitos de adorno que suben al cielo por detrás del camino (tarea 485); el azar es solo adorno
const ppFeriaGlobitosHtml = () => `<div class="pp-feria-cielo" aria-hidden="true">${PP_FERIA_FIESTA.globitos(5, Math.random).map(g => `<span class="pp-feria-globito" `
  + `style="left:${g.izq}%;width:${g.tam}px;animation-duration:${g.sube}s;animation-delay:${g.retraso}s">${ppFeriaGloboHtml(g.color)}</span>`).join('')}</div>`;
function ppFeriaCamino(E) {
  const caja = document.createElement('div'); caja.className = 'pp-feria';
  const d = PP_FERIA_PUNTOS.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join(' ');
  const alcanzados = PP_FERIA.tramo(E.tickets);
  caja.innerHTML = `${ppFeriaGlobitosHtml()}<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" class="pp-feria-via"/><path d="${d}" class="pp-feria-raya"/>${ppFeriaHecho(E, alcanzados)}</svg>`;
  PP_FERIA.TRAMOS.forEach((T, k) => caja.appendChild(ppFeriaParada(E, T, k, alcanzados)));
  caja.appendChild(ppFeriaLola(E, alcanzados));
  return caja;
}
function ppFeriaParada(E, T, k, alcanzados) {
  const cogido = E.cogidos.includes(k), listo = k < alcanzados && !cogido;
  const p = document.createElement('div');
  p.className = 'pp-parada' + (T.premio.cofre ? ' pp-parada-cofre' : '') + (k < alcanzados ? ' pp-alcanzado' : '') + (listo ? ' pp-listo' : '') + (cogido ? ' pp-cogido' : '');
  p.style.left = PP_FERIA_PUNTOS[k][0] + '%'; p.style.top = `calc(${PP_FERIA_PUNTOS[k][1]}% - 22px)`;
  // cada parada cuelga de un globo de color (tarea 485); el de la recogida ya subió al cielo y deja su ficha dorada
  const globo = cogido ? '' : ppFeriaGloboHtml(PP_FERIA_FIESTA.globo(k));
  p.innerHTML = `${listo ? `<b class="pp-parada-recoge">${tr('¡Recoge!')}</b>` : ''}<div class="pp-bola">${globo}<span class="pp-premio-ico">${ppFeriaIcono(T.premio, 30)}</span></div><small>${T.tk}</small>`;
  if (listo) p.onclick = () => ppFeriaRecoge(k, p);
  return p;
}
// dónde va Lola (en % de la caja): entre la última parada alcanzada (`n` alcanzadas) y la siguiente, según los tickets
function ppFeriaPuntoLola(E, n) {
  const P = PP_FERIA_PUNTOS, T = PP_FERIA.TRAMOS, a = n ? P[n - 1] : [8, 100], b = P[Math.min(n, P.length - 1)];
  const de = n ? T[n - 1].tk : 0, hasta = n < T.length ? T[n].tk : de, r = hasta > de ? (E.tickets - de) / (hasta - de) : 0;
  return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r];
}
// el camino ya andado, pintado de rosa fuerte desde la primera parada hasta Lola (tarea 463); sin paradas alcanzadas, nada
function ppFeriaHecho(E, n) {
  if (!n) return '';
  const puntos = [...PP_FERIA_PUNTOS.slice(0, n), ppFeriaPuntoLola(E, n)];
  return `<path d="${puntos.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join(' ')}" class="pp-feria-hecho"/>`;
}
// Lola, marcando por dónde vas
function ppFeriaLola(E, n) {
  const [x, y] = ppFeriaPuntoLola(E, n);
  const yo = document.createElement('div'); yo.className = 'pp-feria-yo';
  yo.appendChild(ppMiniatura('sl-lola', 46));
  yo.style.left = x + '%'; yo.style.top = y + '%';
  return yo;
}
// recoger la parada k: el premio va a la cuenta al momento; si se tocó en la ventana (`el`), su globo sube al cielo con un
// estallido de confeti y, al rato, se sigue (el cofre, o el camino de nuevo), salvo que ya se haya cerrado la ventana
function ppFeriaRecoge(k, el) {
  const r = PP_FERIA.coge(SAVE.feria.estado, k);
  if (!r.ok) return;
  SAVE.feria.estado = r.estado;
  const dado = ppFeriaDa(r.premio);
  play('ppPremio'); ppPintaLateral(); ppBarraAyudas();
  const sigue = () => (r.premio.cofre ? ppVentanaFeriaCofre(r.premio.cofre, dado) : ppVentanaFeria());
  if (!el) { sigue(); return; }
  el.classList.add('pp-suelta');
  el.parentNode.querySelectorAll('.pp-listo').forEach(x => { x.onclick = null; });   // mientras sube, nada más se recoge (si no, se perdía un cofre)
  PP_FERIA_LIENZO.estallaEn(el, 40);
  setTimeout(() => { if (el.isConnected) sigue(); }, PP_FERIA_SUBE_MS);
}
function ppVentanaFeriaCofre(cual, dado) {
  const gordo = cual === 'gordo';
  play('ppVictoria'); ppVibra([20, 30, 20]);
  const t = ppAbre(`<h2>${gordo ? tr('¡Cofre gordo!') : tr('¡Cofre!')}</h2><div class="pp-cofre">${ppIcono('i-cofre', gordo ? 120 : 92, '#ff9ccf')}</div>
    <p class="pp-sub">${tr('Ha salido:')}</p>${ppPremioCandyHtml(dado, 34)}`);
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', ppVentanaFeria));
}

/* ---------- cerrada, bienvenida y entrega ---------- */
function ppVentanaFeriaCerrada() {
  const v = PP_FERIA.ventana(ppFeriaAhora());
  const t = ppAbre(`<h2>${tr('La feria vuelve el viernes')}</h2><p class="pp-sub">${tr('La Feria abre el viernes y cierra el domingo.')}</p>
    <span class="pp-feria-reloj">${tr('Abre en {t}', { t: ppFeriaRelojCorto(v.abreEn) })}</span>`);
  ppBotonVolver(t, ppCierra, { tema: 'feria' });
}
function ppVentanaFeriaBienvenida(v) {
  const t = ppAbre(`<div class="pp-feria-lola"></div><h2>${tr('¡Ha llegado la Feria del finde!')}</h2>
    <p class="pp-sub">${tr('Cada nivel ganado te da tickets {tk}. Júntalos y gana premios.', { tk: ppTicketHtml() })}</p>
    <span class="pp-feria-reloj">${tr('Acaba en {t}', { t: ppFeriaRelojCorto(v.cierraEn) })}</span>`);
  $pp('.pp-feria-lola').appendChild(ppMiniatura('sl-lola', 90));
  t.appendChild(ppBoton(tr('¡A JUGAR!'), 'pp-btn', ppCierra));
  t.appendChild(ppBoton(tr('VER PREMIOS'), 'pp-btn2 pp-oro', ppVentanaFeria));
}
function ppVentanaFeriaEntregada() {
  const lista = SAVE.feria.entregados.splice(0).map(p => ppPremioCandyHtml(p, 30)).join(''); ppGuarda();
  const t = ppAbre(`<h2>${tr('Feria del finde')}</h2><p class="pp-sub">${tr('Te quedaban premios sin recoger: ya están en tu cuenta.')}</p>${lista}`);
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', () => { ppCierra(); ppPintaLateral(); }));
}
// al llegar al camino (js/comun/pase/pase.js): lo entregado solo y, el primer rato de cada finde, la bienvenida. true si abrió una ventana
function ppFeriaAlLlegar() {
  const v = ppFeriaAlDia();
  if (SAVE.feria.entregados.length) { ppVentanaFeriaEntregada(); return true; }
  if (!v.abierta || SAVE.feria.bienvenida === v.id) return false;
  SAVE.feria.bienvenida = v.id; ppGuarda(); ppVentanaFeriaBienvenida(v);
  return true;
}
