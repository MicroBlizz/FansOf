// Fans of Pop · MUNDO DE NIEVE, pantalla (tarea 857): el botón del copo en el lateral del camino (con su reloj y su punto rojo), la ventana con el cielo nevado, el camino de
// 12 nodos y la barra de copos con sus 10 premios (los exclusivos, con marco dorado y «SOLO NAVIDAD»). Se copia de la Feria (js/comun/feria/feria-pantalla.js).
// Las reglas, en evento-vista-reglas.js; los dibujos, en evento-dibujos.js; la entrega, en evento-entrega.js; los estilos, en css/evento.css.
'use strict';
// las paradas del camino (en % de la caja), de abajo arriba y en serpiente: el nivel 1 abajo a la izquierda y el jefe arriba a la izquierda
const PP_EVENTO_PUNTOS = [[18, 88], [50, 88], [82, 88], [82, 63], [50, 63], [18, 63], [18, 38], [50, 38], [82, 38], [82, 13], [50, 13], [18, 13]];
const PP_EVENTO_COPITOS = 22;   // los copos que caen de adorno
// el arte del mundo entero flocado (Pepins, 16-12-2026, «todo flocado»; preparar_evento_mundo.py): sin todo, la ventana va como antes
const PP_EVENTO_ENTERO = ['ev-nodo-rojo', 'ev-nodo-verde', 'ev-nodo-oro', 'ev-nodo-rosa', 'ev-nodo-jefe', 'ev-jefe-pinguino', 'ev-barra-marco', 'ev-barra-relleno', 'ev-borde'];

/* ---------- el botón del lateral (js/comun/tienda/ofertas.js) ---------- */
function ppEventoBotonLateral(L) {
  if (!ppPrimerosVe('feria')) return;
  const v = ppEventoAlDia();
  if (!v.abierta) return;
  const E = SAVE.evento, aviso = PP_EVENTO.pendientes(E.estado).length > 0
    || (ppEsPruebas() && [1, 2].some(m => PP_EVENTO_MODOS.regalos(E.estrellas, E.regalosModo, m).some(r => r.estado === 'listo')));
  const b = document.createElement('button'); b.type = 'button';
  b.className = 'pp-lado pp-lado-evento' + (aviso ? ' pp-aviso' : '') + (E.estreno === 1 ? ' pp-nuevo' : '');
  b.innerHTML = `${PP_EVENTO_DIBUJO.copo(54)}<b>${ppFeriaRelojCorto(v.cierraEn)}</b>`;
  b.onclick = () => { play('select'); if (E.estreno === 1) { E.estreno = 2; ppGuarda(); } b.classList.remove('pp-nuevo'); ppVentanaEvento(); };
  L.appendChild(b);
}

/* ---------- la ventana ---------- */
// el fondo: copos y estrellitas de colores que caen (blanco, celeste, rosa, dorado), el paisaje de abajo y el marco de arriba (guirnalda y acebo)
const ppEventoCopitosHtml = () => `<div class="pp-ev-cielo" aria-hidden="true">${PP_EVENTO_VISTA.copitos(PP_EVENTO_COPITOS, Math.random).map((c, i) => `<span class="pp-ev-k${i % 4}" style="left:${c.izq}%;width:${c.tam}px;height:${c.tam}px;`
  + `animation-duration:${c.dur}s;animation-delay:${c.retraso}s"></span>`).join('')}<div class="pp-ev-paisaje">${PP_EVENTO_DIBUJO.paisaje()}</div></div>`
  + `<div class="pp-ev-marco" aria-hidden="true">${PP_EVENTO_DIBUJO.guirnalda()}${['a1', 'a2', 'a3', 'a4'].map(c => `<i class="pp-ev-aceb ${c}">${PP_EVENTO_DIBUJO.acebo()}</i>`).join('')}</div>`;
let PP_EVENTO_MODO = 0;   // la pestaña abierta: 0 normal, 1 difícil, 2 pesadilla
function ppVentanaEvento(modo = PP_EVENTO_MODO) {
  PP_EVENTO_MODO = ppEsPruebas() ? modo : 0;
  const v = ppEventoAlDia();
  if (!v.abierta) { ppCierra(); ppPintaLateral(); return; }
  const E = SAVE.evento;
  if (ppEventoSorpresa(v, E)) return;
  const t = ppAbre(`${ppEventoCopitosHtml()}<h2><span class="pp-ev-tit">${tr('Mundo de Nieve')}<i class="pp-ev-gorro-tit">${PP_EVENTO_DIBUJO.gorro(38)}</i></span></h2><span class="pp-ev-reloj">${tr('Acaba en {t}', { t: ppFeriaRelojCorto(v.cierraEn) })}</span>`, true);
  t.classList.add('pp-ventana-evento');
  if (PP_EVENTO_ENTERO.every(ppTieneImg)) t.classList.add('pp-ev-entero');   // el mundo entero flocado de Yoshi (casillas, borde y barra; css/evento.css)
  if (ppEsPruebas()) t.appendChild(ppEventoPestanas(PP_EVENTO_MODO));
  t.appendChild(ppEventoCamino(E, PP_EVENTO_MODO));
  t.appendChild(PP_EVENTO_MODO ? ppEventoRegalosModo(E, PP_EVENTO_MODO) : ppEventoBarra(E));
  ppBotonVolver(t, () => { ppCierra(); ppPintaLateral(); });
}

// Lola con gorro de Papá Noel mientras dura el evento (Pepins, 16-12-2026): el gorro de código encima de su cara (lo llama ppLolaSiguiente, css/evento.css)
function ppEventoGorroLola(cara) {
  if (!PP_EVENTO.ventana(ppFeriaAhora(), PP_EVENTO_ID).abierta) return;
  cara.insertAdjacentHTML('beforeend', `<span class="pp-lola-gorro">${PP_EVENTO_DIBUJO.gorroSuelto()}</span>`);
}

/* ---------- las pestañas y los regalos de Difícil y Pesadilla (tarea 1018) ---------- */
function ppEventoPestanas(modo) {
  const caja = document.createElement('div'); caja.className = 'pp-ev-modos';
  PP_EVENTO_MODOS.NOMBRES.forEach((n, m) => {
    const b = ppBoton(tr(n), `pp-ev-modo pp-ev-modo${m}` + (m === modo ? ' pp-ev-puesto' : ''), () => ppVentanaEvento(m));
    caja.appendChild(b);
  });
  return caja;
}
function ppEventoRegalosModo(E, modo) {
  const caja = document.createElement('div'); caja.className = 'pp-ev-barra';
  const n = PP_EVENTO_MODOS.ganados(E.estrellas, modo);
  caja.innerHTML = `<p class="pp-ev-extra">${tr(modo === 1 ? 'Regalos de Difícil' : 'Regalos de Pesadilla')} · ${n} / ${PP_EVENTO_JEFE}</p>`;
  const rejilla = document.createElement('div'); rejilla.className = 'pp-ev-premios pp-ev-premios-modo';
  PP_EVENTO_MODOS.regalos(E.estrellas, E.regalosModo, modo).forEach(r => {
    const p = ppEventoTramo({ ...r, copos: 0 }, `${r.niveles}/${PP_EVENTO_JEFE} · ${ppEventoMunecoHtml(22)}x${r.premio.munecos}`);
    if (r.estado === 'listo') p.onclick = () => ppEventoRecogeModo(modo, r.k);
    rejilla.appendChild(p);
  });
  caja.appendChild(rejilla);
  return caja;
}
function ppEventoRecogeModo(modo, k) {
  const r = PP_EVENTO_MODOS.coge(SAVE.evento.estrellas, SAVE.evento.regalosModo, modo, k);
  if (!r.ok) return;
  SAVE.evento.regalosModo = [...r.cogidos];
  ppEventoEnsena(r.premio, ppEventoDa(r.premio));
}

/* ---------- el camino de 12 niveles ---------- */
function ppEventoCamino(E, modo) {
  const estrellas = PP_EVENTO_MODOS.estrellas(E.estrellas, modo);
  const caja = document.createElement('div'); caja.className = 'pp-ev-camino';
  const d = PP_EVENTO_PUNTOS.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join(' ');
  caja.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" class="pp-ev-via"/><path d="${d}" class="pp-ev-cuerda"/>${[0, 1, 2, 3].map(k => `<path d="${d}" class="pp-ev-luz pp-ev-luz${k}"/>`).join('')}</svg>`;
  if (['ev-guirnalda2', 'ev-guirnalda3', 'ev-plato'].every(ppTieneImg)) ppEventoCaminoFlocado(caja);
  PP_EVENTO_VISTA.nodos(estrellas, PP_EVENTO_JEFE).forEach(n => caja.appendChild(ppEventoNodo(n, modo)));
  // el jefe del evento, junto a su nivel (solo se ve con el arte entero); ganado el nivel 12, se enfada y echa humo (Pepins, 16-12-2026)
  const enfadado = estrellas[PP_EVENTO_JEFE] > 0 ? ' pp-ev-enfadado' : '';
  caja.insertAdjacentHTML('beforeend', `<span class="pp-ev-pinguino${enfadado}"><img src="${ppDibujoRuta('ev-jefe-pinguino')}" alt=""></span>`);
  return caja;
}
// el camino con el arte flocado de Yoshi (Pepins, 15-12-2026, «solo con lo que ya hay»): una guirnalda entre cada dos niveles (las dos de Yoshi, por turnos;
// las de los lados, de pie) y cada bola sobre su plato de nieve. Las medidas, en % del camino (ancho) y del alto del camino (PP_EVENTO_ALTO px)
const PP_EVENTO_ALTO = 340;
function ppEventoCaminoFlocado(caja) {
  caja.classList.add('pp-ev-flocado');
  const img = (clase, src, estilo) => `<img class="${clase}" src="${ppDibujoRuta(src)}" alt="" style="${estilo}">`;
  let html = '';
  for (let k = 1; k < PP_EVENTO_PUNTOS.length; k++) {
    const [x1, y1] = PP_EVENTO_PUNTOS[k - 1], [x2, y2] = PP_EVENTO_PUNTOS[k];
    const src = k % 2 ? 'ev-guirnalda2' : 'ev-guirnalda3';
    html += y1 === y2
      ? img('pp-ev-guir', src, `left:${Math.min(x1, x2)}%;top:${y1}%;width:${Math.abs(x2 - x1)}%`)
      : img('pp-ev-guir pp-ev-guir-v', src, `left:${x1}%;top:${(y1 + y2) / 2}%;width:${Math.abs(y2 - y1) * PP_EVENTO_ALTO / 100}px`);
  }
  PP_EVENTO_PUNTOS.forEach(([x, y]) => { html += img('pp-ev-cojin', 'ev-plato', `left:${x}%;top:${y}%`); });
  caja.insertAdjacentHTML('beforeend', html);
}
function ppEventoNodo(n, modo) {
  const b = document.createElement('button'); b.type = 'button';
  b.className = `pp-ev-nodo pp-ev-${n.estado} pp-ev-c${(n.l - 1) % 4}` + (n.jefe ? ' pp-ev-jefe' : '');
  b.style.left = PP_EVENTO_PUNTOS[n.l - 1][0] + '%'; b.style.top = PP_EVENTO_PUNTOS[n.l - 1][1] + '%';
  b.innerHTML = `${n.jefe ? `<span class="pp-ev-corona">${PP_EVENTO_DIBUJO.gorro(40)}</span>` : ''}<b>${n.l}</b>${n.estado === 'ganado' ? PP_EVENTO_DIBUJO.estrellas(n.estrellas) : ''}`;
  b.onclick = () => { play('select'); ppCierra(); ppEventoEntra(n.l, modo); };
  return b;
}

/* ---------- la barra de copos ---------- */
function ppEventoBarra(E) {
  const caja = document.createElement('div'); caja.className = 'pp-ev-barra';
  const alcanza = PP_EVENTO.TRAMOS[PP_EVENTO.TRAMOS.length - 1].copos;
  caja.innerHTML = `<div class="pp-ev-progreso"><i style="width:${PP_EVENTO_VISTA.relleno(E.estado.copos)}%"></i><span>${PP_EVENTO_DIBUJO.copoMini(24)} ${E.estado.copos} / ${alcanza}</span></div>`;
  const rejilla = document.createElement('div'); rejilla.className = 'pp-ev-premios';
  PP_EVENTO_VISTA.tramos(E.estado).forEach(T => rejilla.appendChild(ppEventoTramo(T)));
  caja.appendChild(rejilla);
  // con la barra llena, lo que sigue dando jugar: un Muñeco de Nieve repetido cada 5 copos (PP_EVENTO.daExtras)
  if (E.estado.copos >= alcanza) caja.insertAdjacentHTML('beforeend', `<p class="pp-ev-extra">${tr('Cada {n} copos más: un Muñeco de Nieve repetido', { n: PP_EVENTO.EXTRA.cada })}</p>`);
  return caja;
}
function ppEventoTramo(T, pie = null) {
  const p = document.createElement('div');
  p.className = `pp-ev-tramo pp-ev-t-${T.estado}` + (T.exclusivo ? ' pp-ev-excl' : '');
  const regalo = PP_EVENTO_VISTA.regalo(T, ppTieneImg);   // su regalo flocado (o null: la cajita de código)
  p.innerHTML = `${T.exclusivo ? `<em>${tr('SOLO NAVIDAD')}</em>` : ''}<span class="pp-ev-bola pp-ev-r${T.k % 3}${regalo ? ' pp-ev-flocada' : ''}">${regalo ? `<img class="pp-ev-regalo" src="${ppDibujoRuta(regalo)}" alt="">` : ''}<i class="pp-ev-plato">${PP_EVENTO_DIBUJO.premio(T.premio, 34)}</i></span>`
    + `<small>${pie || PP_EVENTO_DIBUJO.copoMini(16) + T.copos}</small>${T.estado === 'listo' ? `<b class="pp-ev-recoge">${tr('¡Recoge!')}</b>` : ''}`;
  if (T.estado === 'listo' && !pie) p.onclick = () => ppEventoRecoge(T.k);
  return p;
}
// recoger el tramo k: el premio va a la cuenta al momento; un cofre o un exclusivo se enseñan en su ventana, lo demás repinta la ventana
function ppEventoRecoge(k) {
  const r = PP_EVENTO.coge(SAVE.evento.estado, k);
  if (!r.ok) return;
  SAVE.evento.estado = r.estado;
  ppEventoEnsena(r.premio, ppEventoDa(r.premio));
}
// lo recién recogido: un cofre o un exclusivo, en su ventana; lo demás repinta la del evento
function ppEventoEnsena(premio, dado) {
  play('ppPremio'); ppPintaLateral(); ppBarraAyudas();
  if (premio.cofre || dado.exclusivo || dado.munecos) ppVentanaEventoPremio(premio, dado); else ppVentanaEvento();
}
// la sorpresa del 24 y el 25 (PP_EVENTO.sorpresa): se da al abrir la ventana del evento y se enseña antes que ella. true si la ha dado
function ppEventoSorpresa(v, E) {
  const s = PP_EVENTO.sorpresa(ppFeriaAhora(), v, E.sorpresas || []);
  if (!s) return false;
  E.sorpresas = [...(E.sorpresas || []), s.dia];
  const dado = ppEventoDa(s.premio);
  ppPintaLateral(); ppBarraAyudas();
  ppVentanaEventoPremio(s.premio, dado, tr('¡Sorpresa de Navidad!'));
  return true;
}
function ppVentanaEventoPremio(premio, dado, titulo = null) {
  const cofre = !!premio.cofre;
  play('ppVictoria'); ppVibra([20, 30, 20]);
  const t = ppAbre(`<h2>${titulo || (cofre ? tr('¡Cofre!') : tr('¡Premio de Navidad!'))}</h2>${cofre ? `<div class="pp-cofre">${ppIcono('i-cofre', 92, '#ff9ccf')}</div><p class="pp-sub">${tr('Ha salido:')}</p>` : ''}${ppEventoPremioHtml(dado)}`);
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', () => ppVentanaEvento()));
}
