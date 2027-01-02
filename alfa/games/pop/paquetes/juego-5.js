// Fans Of · paquete games/pop/paquetes/juego-5.js (construir, ADR 276): 78 archivos; la tabla de líneas va en games/pop/paquetes/juego-5.js.lineas.json
// Fans of Pop · MUNDO DE NIEVE, el catálogo de los exclusivos (tarea 857): dónde vive de verdad cada exclusivo del evento (js/comun/evento/evento.js). Lo apunta ppEventoEntregaExclusivo
// (evento-entrega.js) en SAVE.evento.exclusivos y de ahí sale lo que se tiene:
// · 'marco:acebo' es el marco `acebo` del perfil y 'avatar:duende', la pegatina `duende` (el avatar premiable más sencillo: el personaje del perfil es un amigo del álbum con sus cifras de
//   juego); ambos del catálogo del perfil (js/comun/coleccion/perfil-catalogo.js, `evento: true`), tuyos mientras estén apuntados (ppEventoPerfil, que lee perfil-juego.js; sin `logro`: el servidor aún no los conoce).
// · 'companero:copito' es el compañero `muneco` (js/comun/coleccion/companeros-evento.js; Copito ya es un amigo del Jardín), que se entrega con ppViaGana.
// · 'skin:bola-navidad' es el pop `navidad` de la biblioteca de pops (js/comun/pops/, tarea 708); entra con PP_POPS_JUEGO.da. Abierto a todos desde el 23-12-2026.
'use strict';
// el pop de la biblioteca de cada exclusivo 'skin'
const PP_EVENTO_POP = Object.freeze({ 'bola-navidad': 'navidad' });
// los exclusivos que el juego ya sabe dar de verdad: el avatar y el marco siempre (están en el perfil), el compañero si PP_COMP_EV está cargado y la skin si lo está la biblioteca de pops (solo en pruebas)
function ppEventoCatalogoHay(tipo) {
  if (tipo === 'companero') return typeof PP_COMP_EV !== 'undefined' && !!PP_COMP_EV;
  if (tipo === 'skin') return typeof PP_POPS_JUEGO !== 'undefined' && !!PP_POPS_JUEGO;
  return tipo === 'avatar' || tipo === 'marco';
}
// el id del compañero de un exclusivo 'companero' (null si no hay)
const ppEventoCompaneroId = ex => (typeof PP_COMP_EV !== 'undefined' && PP_COMP_EV && PP_COMP_EV.DE_EXCLUSIVO[ex.id]) || null;
// la cosa del catálogo de verdad de un exclusivo: { tipo, id } del perfil o del álbum; null si no existe
function ppEventoCosa(ex) {
  if (ex.tipo === 'marco') return { tipo: 'marco', id: ex.id };
  if (ex.tipo === 'avatar') return { tipo: 'pegatina', id: ex.id };
  if (ex.tipo === 'skin') return PP_EVENTO_POP[ex.id] && ppEventoCatalogoHay('skin') ? { tipo: 'skin', id: PP_EVENTO_POP[ex.id] } : null;
  const id = ex.tipo === 'companero' ? ppEventoCompaneroId(ex) : null;
  return id ? { tipo: 'companero', id } : null;
}
// el nombre del exclusivo salido de su catálogo (`falso`, el de PP_EVENTO_VISTA.NOMBRES, si no está)
function ppEventoNombre(ex, falso) {
  const c = ppEventoCosa(ex);
  if (!c) return falso;
  if (c.tipo === 'skin') return falso;   // su nombre ya es el de NOMBRES (el de la biblioteca de pops es el mismo)
  const cat = c.tipo === 'companero' ? (typeof PP_COMP !== 'undefined' ? PP_COMP.NUEVOS : {}) : (typeof PP_PERFIL_CAT !== 'undefined' ? Object.fromEntries((PP_PERFIL_CAT[c.tipo] || []).map(x => [x.id, x])) : {});
  const d = cat[c.id];
  return (d && d.nombre) || falso;
}
// lo que el evento da de verdad al entregar un exclusivo NUEVO: el compañero entra en la colección (el marco y el avatar ya son tuyos al apuntarse)
function ppEventoCatalogoDa(ex) {
  const c = ppEventoCosa(ex);
  if (c && c.tipo === 'companero') ppViaGana(c.id);
  if (c && c.tipo === 'skin') PP_POPS_JUEGO.da(c.id);
}
// ¿el exclusivo es un pop y la biblioteca de pops aún está cerrada para este jugador? Entonces se apunta y se guarda para cuando se abra (Pepins, 23-12-2026)
const ppEventoPopCerrado = ex => ex.tipo === 'skin' && !(typeof PP_POPS_JUEGO !== 'undefined' && PP_POPS_JUEGO && PP_POPS_JUEGO.activo());
// los pops apuntados por el evento: la biblioteca los da al abrirse (PP_POPS_JUEGO.alDia)
function ppEventoPopsGuardados() {
  const lista = (typeof SAVE !== 'undefined' && SAVE.evento && SAVE.evento.exclusivos) || [];
  return lista.filter(x => x.tipo === 'skin' && PP_EVENTO_POP[x.id]).map(x => PP_EVENTO_POP[x.id]);
}
// lo del perfil que dan los exclusivos apuntados: { 'marco:acebo': true, 'pegatina:duende': true } (yo.evento en js/comun/coleccion/perfil-juego.js; el avatar es una pegatina)
function ppEventoPerfil() {
  const lista = (typeof SAVE !== 'undefined' && SAVE.evento && SAVE.evento.exclusivos) || [];
  const r = {};
  for (const x of lista) { const c = ppEventoCosa(x); if (c && c.tipo !== 'companero' && c.tipo !== 'skin') r[c.tipo + ':' + c.id] = true; }
  return r;
}

;
// Fans of Pop · MUNDO DE NIEVE, entrega de premios (tarea 857): da lo recogido (monedas, ayudas, infinitas, el cofre pequeño y los exclusivos de Navidad), la línea «+N copos»
// de las victorias, a dónde lleva SIGUIENTE y lo que se entrega solo al cerrar el evento (SAVE.evento.pendientes). Las reglas, en evento-vista-reglas.js (PP_EVENTO_VISTA).
// SAVE.evento (además de lo de evento-juego.js): exclusivos [{ tipo, id }], entregados [{ dado, exclusivo }] (ya dados, por contar), bienvenida (id del evento) y estreno (1 sin tocar, 2 visto).
'use strict';
/* ---------- los exclusivos: UN solo punto de enganche ---------- */
// ¿hay catálogo real de este tipo (avatar, marco, compañero, skin)? Lo dice evento-catalogo.js (ppEventoCatalogoHay); la skin es un pop de la biblioteca (tarea 708, PP_POPS_JUEGO.da)
// entrega un exclusivo { tipo, id }: lo apunta en SAVE.evento.exclusivos y, la primera vez, lo da de verdad (ppEventoCatalogoDa: el compañero a la colección; el marco y el avatar
// son tuyos al apuntarse) y la skin entra en la biblioteca de pops. Devuelve { tipo, id, nombre (el de su catálogo) }
function ppEventoEntregaExclusivo(ex) {
  const v = PP_EVENTO_VISTA.exclusivo(ex), r = Object.freeze({ ...v, nombre: ppEventoNombre(ex, v.nombre) });
  SAVE.evento = SAVE.evento || {};
  const lista = SAVE.evento.exclusivos = SAVE.evento.exclusivos || [];
  if (!PP_EVENTO_VISTA.tiene(lista, ex)) { lista.push({ tipo: ex.tipo, id: ex.id }); ppEventoCatalogoDa(ex); }
  return r;
}
// da un premio de un tramo (el cofre se abre aquí, con azar: solo se gana jugando, ADR 004). Devuelve { dado, exclusivo } con lo que se ha dado (o null en exclusivo)
function ppEventoDa(premio) {
  const { base: todo, exclusivo } = PP_EVENTO_VISTA.separa(premio);
  const { munecos = 0, ...propio } = todo;
  // la Bola de Navidad con los pops cerrados: cofre pequeño ahora y la bola guardada
  const base = exclusivo && ppEventoPopCerrado(exclusivo) ? { ...propio, cofre: 'pequeno' } : propio;
  const dado = base.cofre ? PP_FERIA.abreCofre(base.cofre, Math.random, ['red']).premio : base;
  if (Object.keys(dado).length) ppDaPremio(dado);
  const ex = exclusivo ? ppEventoEntregaExclusivo(exclusivo) : null;
  for (let k = 0; k < munecos; k++) ppColeGana(PP_EVENTO.EXTRA.companero);   // sin un aviso por muñeco: salen juntos en la ventana del premio
  ppGuarda();
  return { dado, exclusivo: ex, munecos };
}
/* ---------- la victoria (js/comun/victoria/pantalla-victoria.js) ---------- */
// la línea «+N copos del Mundo de Nieve» de la ventana de victoria; nada si el nivel no es del evento
function ppEventoLinea(T) {
  const l = PP_EVENTO_VISTA.linea(T && T.evento);
  if (!l) return '';
  const sube = l.nuevo ? `<p class="pp-sub"><b>${tr('¡Nuevo premio en el Mundo de Nieve!')}</b></p>` : ''
    + (l.extras ? `<p class="pp-sub"><b>${tr('+{n} Muñeco de Nieve repetido', { n: l.extras })}</b></p>` : '');
  const texto = l.uno ? tr('+1 copo del Mundo de Nieve') : tr('+{n} copos del Mundo de Nieve', { n: l.n });
  return `<div class="pp-gana-ev">${PP_EVENTO_DIBUJO.copoMini(26)} ${texto}</div>${sube}`;
}
// el botón SIGUIENTE de la victoria de un nivel del evento (js/comun/pantallas/pantallas.js): el nivel siguiente y, tras el último, la ventana del evento
function ppEventoSiguiente() {
  const d = PP_P && PP_P.T && PP_P.T.d;
  const s = PP_EVENTO_VISTA.siguiente(d ? d.l : PP_EVENTO_JEFE, PP_EVENTO_JEFE);
  ppCierra();
  const modo = (d && d.modo) || 0;
  if (s.tipo === 'nivel') { ppEventoEntra(s.l, modo); return; }
  ppIrA('mapa'); ppVentanaEvento(modo);
}
/* ---------- lo que se entrega solo al cerrar el evento ---------- */
// da los premios que PP_EVENTO.alDia dejó en `pendientes` y los apunta en `entregados` (guardado) para contarlos al llegar al camino, aunque se cierre el juego antes
function ppEventoEntregaSola() {
  const E = SAVE.evento;
  E.entregados = E.entregados || [];
  while (E.pendientes.length) {   // de uno en uno: lo dado se apunta y se guarda antes de pasar al siguiente, y nada se pierde si se corta
    E.entregados.push(ppEventoDa(E.pendientes[0]));
    E.pendientes.shift();
    ppGuarda();
  }
}
function ppVentanaEventoEntregada() {
  const lista = SAVE.evento.entregados.splice(0).map(ppEventoPremioHtml).join(''); ppGuarda();
  const t = ppAbre(`<h2>${tr('Mundo de Nieve')}</h2><p class="pp-sub">${tr('Te quedaban premios sin recoger: ya están en tu cuenta.')}</p>${lista}`);
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', () => { ppCierra(); ppPintaLateral(); }));
}
const ppEventoMunecoHtml = px => `<img src="${ppDibujoRuta('sl-muneco')}" alt="" style="width:${px}px;height:${px}px;object-fit:contain;flex:none;max-width:none;vertical-align:middle">`;
// lo dado en HTML: lo de siempre con sus iconos y, si hay exclusivo, «¡Nuevo! <nombre>» con su dibujo
function ppEventoPremioHtml(r) {
  const nuevo = r.exclusivo ? `<p class="pp-ev-nuevo">${PP_EVENTO_DIBUJO.exclusivo(r.exclusivo.tipo, r.exclusivo.id, 56)}<b>${tr('¡Nuevo! {n}', { n: tr(r.exclusivo.nombre) })}</b></p>` : '';
  const sueltas = Object.keys(r.dado).length ? ppPremioCandyHtml(r.dado, 30) : '';
  const luego = r.exclusivo && ppEventoPopCerrado(r.exclusivo) ? `<p class="pp-sub">${tr('Te aparecerá cuando lleguen los pops nuevos.')}</p>` : '';
  const munecos = r.munecos ? `<p class="pp-ev-nuevo">${ppEventoMunecoHtml(44)}<b>${tr('+{n} Muñeco de Nieve repetido', { n: r.munecos })}</b></p>` : '';
  return nuevo + luego + munecos + sueltas;
}
// al llegar al camino (js/comun/pase/pase.js): lo entregado solo y, la primera vez, Lola enseñando el botón nuevo. true si ha salido algo
function ppEventoAlLlegar() {
  const v = ppEventoAlDia(), E = SAVE.evento;
  if (E.pendientes.length) ppEventoEntregaSola();
  if ((E.entregados || []).length) { ppVentanaEventoEntregada(); return true; }
  if (!v.abierta || E.bienvenida === v.id) return false;
  E.bienvenida = v.id; E.estreno = 1; ppGuarda();
  ppPintaLateral();   // el botón sale con la manita (css/primeros.css, .pp-lado.pp-nuevo)
  ppLolaDice(tr('¡Ha llegado la nieve! Toca el copo.'));
  return true;
}

;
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
    || [1, 2].some(m => PP_EVENTO_MODOS.regalos(E.estrellas, E.regalosModo, m).some(r => r.estado === 'listo'));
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
  PP_EVENTO_MODO = modo;
  const v = ppEventoAlDia();
  if (!v.abierta) { ppCierra(); ppPintaLateral(); return; }
  const E = SAVE.evento;
  if (ppEventoSorpresa(v, E)) return;
  const t = ppAbre(`${ppEventoCopitosHtml()}<h2><span class="pp-ev-tit">${tr('Mundo de Nieve')}<i class="pp-ev-gorro-tit">${PP_EVENTO_DIBUJO.gorro(38)}</i></span></h2><span class="pp-ev-reloj">${tr('Acaba en {t}', { t: ppFeriaRelojCorto(v.cierraEn) })}</span>`, true);
  t.classList.add('pp-ventana-evento');
  if (PP_EVENTO_ENTERO.every(ppTieneImg)) t.classList.add('pp-ev-entero');   // el mundo entero flocado de Yoshi (casillas, borde y barra; css/evento.css)
  t.appendChild(ppEventoPestanas(PP_EVENTO_MODO));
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

;
// Fans of Pop · MUNDO DE NIEVE, el CEO Papá Noel en su nivel (tarea 1018): su dibujo asomado sobre el tablero y su barra de vida en la cabecera,
// que baja con cada burbuja. Solo pinta; los tres tableros los llevan evento-juego.js y evento-niveles.js.
'use strict';
// la vida que le queda, de 0 a 1: los tableros que faltan más lo que queda levantado de este
function ppEventoVida(T) {
  const total = T.d.need.reduce((a, b) => a + b, 0), quedan = T.up.reduce((a, b) => a + b, 0);
  return (T.d.fases - T.d.fase - 1 + Math.min(1, quedan / total)) / T.d.fases;
}
function ppEventoPintaVida(c, T, aviso) {
  const w = aviso.ancho, h = 20, x = aviso.x - w / 2, y = aviso.y - h / 2;
  c.save();
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill();
  const v = ppEventoVida(T);
  if (v > 0) { c.fillStyle = '#e8434f'; c.beginPath(); c.roundRect(x + 3, y + 3, Math.max(h - 6, (w - 6) * v), h - 6, (h - 6) / 2); c.fill(); }
  c.restore();
}
// asomado por encima del tablero, sin tapar burbujas; tiembla más cuando le queda poco
function ppEventoPintaJefe(c, T, t) {
  if (!T.d || !(T.d.fases > 1)) return;
  const im = PP_IMG['ev-ceo-navidad']; if (!im) return;
  const g = ppGeom(T.n), alto = 124, ancho = alto * im.width / im.height;
  const tiembla = ppEventoVida(T) < 0.34 ? Math.sin(t * 40) * 2 : Math.sin(t * 2) * 2;
  c.drawImage(im, g.x + (g.lado - ancho) / 2 + tiembla, g.y - alto + 8, ancho, alto);
}

;
// Fans of Pop · BOLA DE NIEVE del Muñeco de Nieve (dominio, tarea 1024; Pepins, 27-12-2026): qué burbujas revienta, lo que canta y los
// momentos de su animación. Funciones puras: sin SAVE, reloj, azar ni dibujo (lo suena bola-nieve-canto.js y lo pinta bola-nieve.js).
'use strict';
const PP_BOLA_REGLAS = (() => {
  const f = o => Object.freeze(o);
  // las `k` burbujas de `sol` (las levantadas) más juntas (`centro(i)` da su [x, y])
  function bloque(sol, k, centro) {
    if (sol.length <= k) return sol.slice(0, k);
    let mejor = null, menos = Infinity;
    for (const a of sol) {
      const [ax, ay] = centro(a);
      const cerca = sol.map(i => { const [x, y] = centro(i); return { i, d: Math.hypot(x - ax, y - ay) }; }).sort((p, q) => p.d - q.d).slice(0, k);
      const suma = cerca.reduce((s, p) => s + p.d, 0);
      if (suma < menos - 0.001) { menos = suma; mejor = cerca.map(p => p.i); }
    }
    return mejor;
  }
  // el motivo de «Shchedryk» (Leontóvich, 1916; el de «Carol of the Bells», sin la letra ni el arreglo de 1936, que tienen derechos),
  // pasado a MAYOR y más deprisa para que suene alegre (Pepins, 27-12-2026: en menor sonaba «un poco siniestra»): si, la, si, sol en 3/4.
  // Cada nota: [Hz, en qué tiempo entra, cuántos tiempos dura, vocal]. Canta «la, la»
  const SI = 493.88, LA = 440, SOL = 392, PULSO = 60 / 190, COMPASES = 6;
  const OSTINATO = f([f([SI, 0, 1, 'a']), f([LA, 1, 0.5, 'a']), f([SI, 1.5, 0.5, 'a']), f([SOL, 2, 1, 'a'])]);
  // la segunda voz, desde el tercer compás (sol, fa sostenido, mi, re), y el bajo saltarín de cada compás: abajo en el 1, acorde en el 2 y el 3
  const BAJA = f([392, 369.99, 329.63, 293.66]);
  const BAJOS = f([196, 146.83, 196, 146.83, 130.81, 146.83]);
  const ACORDES = f([f([493.88, 587.33]), f([440, 587.33]), f([493.88, 587.33]), f([440, 587.33]), f([523.25, 659.25]), f([440, 587.33])]);
  const ENTRA = 0.25;   // segundos antes de la primera nota
  const enTiempo = t => ENTRA + t * PULSO;
  const notas = f(Array.from({ length: COMPASES }, (_, c) => OSTINATO.map(([hz, t, d, vocal]) => f({ hz, t: enTiempo(c * 3 + t), dur: d * PULSO, vocal }))).flat());
  const coro = f(BAJA.map((hz, c) => f({ hz, t: enTiempo((c + 2) * 3), dur: 3 * PULSO, vocal: 'o' })));
  const FIN_CANTO = enTiempo(COMPASES * 3);
  // una bola de nieve pequeña en cada tiempo de la canción: sale del muñeco, por un lado y por otro, y se estampa en un sitio del tablero
  // (x, y de 0 a 1). Solo adorno: no revienta nada
  const VUELA = 0.34;
  const bolitas = f(Array.from({ length: COMPASES * 3 }, (_, k) => f({ t: enTiempo(k), lado: k % 2 ? 1 : -1,
    x: k % 2 ? 0.55 + 0.4 * ((k * 0.618) % 1) : 0.05 + 0.4 * ((k * 0.618) % 1), y: 0.15 + 0.75 * ((k * 0.414) % 1) })));
  // la animación (segundos): sube a escena, hace la bola, la lanza, cae (revienta), y al acabar de cantar vuelve a su hueco
  const T = f({ sube: 0.45, lanza: 1.25, llega: 1.7, vuelve: FIN_CANTO, fin: FIN_CANTO + 0.45 });
  // de 0 a 1 entre a y b
  const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  // el golpe de la nota que suena a los t segundos: 1 al entrar y baja (para el bote del muñeco y el vaivén de las campanas)
  function pulso(t) {
    let n = null, k = -1;
    for (let j = 0; j < notas.length && notas[j].t <= t; j++) { n = notas[j]; k = j; }
    return n ? f({ fuerza: Math.max(0, 1 - (t - n.t) / 0.25), lado: k % 2 ? 1 : -1 }) : f({ fuerza: 0, lado: 1 });
  }
  return f({ bloque, notas, coro, bolitas, VUELA, BAJOS, ACORDES, ENTRA, PULSO, FIN_CANTO, T, tramo, pulso });
})();

;
// Fans of Pop · BOLA DE NIEVE, el CANTO (tarea 1024): el Muñeco de Nieve canta «Carol of the Bells» hecho por código, como los demás
// sonidos de Pop, y alegre: voces que cantan «la, la» con un carillón encima, un bajo saltarín, cascabeles en cada medio tiempo y un «tachán».
// Las notas salen de bola-nieve-reglas.js. Mientras canta, la música del nivel baja.
'use strict';
const PP_BOLA_CANTO = (() => {
  // dónde resuena cada vocal (Hz): sus dos formantes
  const VOCALES = Object.freeze({ i: [320, 2300], a: [800, 1250], o: [480, 920] });
  let libre = 0;   // hasta cuándo está cantando: otra bola mientras tanto no lo empieza de nuevo
  // la onda de una voz que canta `vocal` en la nota hz: armónicos que caen, más fuertes junto a los formantes
  function onda(hz, vocal) {
    const [f1, f2] = VOCALES[vocal], n = 24, re = new Float32Array(n), im = new Float32Array(n);
    const res = (h, f, ancho) => 1 / (1 + ((h - f) / ancho) ** 2);
    for (let k = 1; k < n; k++) { const h = hz * k; im[k] = (0.12 + res(h, f1, 130) + 0.6 * res(h, f2, 220)) / k ** 0.7; }
    return AC.createPeriodicWave(re, im);
  }
  function voz(out, n, t0, vol, cents) {
    const t = t0 + n.t, fin = t + n.dur, o = AC.createOscillator(), g = AC.createGain(), v = AC.createOscillator(), gv = AC.createGain();
    o.setPeriodicWave(onda(n.hz, n.vocal)); o.frequency.value = n.hz; o.detune.value = cents;
    v.frequency.value = 5.6; gv.gain.value = 14; v.connect(gv); gv.connect(o.detune);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.035);
    g.gain.setValueAtTime(vol, Math.max(t + 0.04, fin - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, fin + 0.07);
    o.connect(g); g.connect(out); o.start(t); v.start(t); o.stop(fin + 0.1); v.stop(fin + 0.1);
  }
  // un cascabel: tres pitiditos agudos muy cortos y flojos
  function cascabel(cuando, vol) { [5274, 6272, 7040].forEach((hz, k) => ppCampana(hz, cuando + k * 0.008, vol, 0.09)); }
  // agenda la canción desde dentro de `cuando` segundos, con las voces hacia `out`
  function agenda(out, cuando = 0.02) {
    const R = PP_BOLA_REGLAS, t0 = AC.currentTime + cuando;
    for (const n of R.notas) {
      const corta = { ...n, dur: n.dur * 0.72 };   // picadas: saltan
      for (const c of [-5, 5]) voz(out, corta, t0, 0.075, c);
      ppCampana(n.hz * 4, cuando + n.t, 0.035, 0.22);   // el carillón
    }
    for (const n of R.coro) voz(out, n, t0, 0.045, 0);
    R.BAJOS.forEach((hz, c) => {
      const t = cuando + R.ENTRA + c * 3 * R.PULSO;
      ppCampana(hz, t, 0.12, 0.28);
      for (const k of [1, 2]) for (const a of R.ACORDES[c]) ppCampana(a, t + k * R.PULSO, 0.035, 0.16);
    });
    for (let k = 0; k < R.bolitas.length * 2; k++) cascabel(cuando + R.ENTRA + k * R.PULSO / 2, k % 2 ? 0.008 : 0.016);
    [783.99, 987.77, 1174.66, 1567.98].forEach((hz, k) => ppCampana(hz, cuando + R.FIN_CANTO + k * 0.07, 0.11, 0.9));
    cascabel(cuando + R.FIN_CANTO + 0.28, 0.03);
  }
  function canta() {
    if (!AC || sonidoApagado() || AC.currentTime < libre) return;
    const t0 = AC.currentTime + 0.02;
    libre = t0 + PP_BOLA_REGLAS.FIN_CANTO;
    agenda(ppSalida(1));
    if (M.bus) { M.bus.gain.setTargetAtTime(volMusica() * 0.15, t0, 0.1); M.bus.gain.setTargetAtTime(volMusica(), libre + 0.4, 0.35); }
  }
  return Object.freeze({ VOCALES, agenda, canta });
})();

;
// Fans of Pop · BOLA DE NIEVE, la ANIMACIÓN (tarea 1024; Pepins, «una animación única espectacular navideña»): el Muñeco de Nieve salta
// encima del tablero entre campanas, canta, hace rodar una bola enorme y la lanza; al caer revienta las burbujas que ha elegido entre copos
// y estrellas. No para el juego: solo se pinta. Los momentos, en bola-nieve-reglas.js; el canto, en bola-nieve-canto.js.
'use strict';
const PP_BOLA_NIEVE = (() => {
  const R = PP_BOLA_REGLAS, TAU = Math.PI * 2, suave = k => k * k * (3 - 2 * k);
  // empieza: el muñeco `id` del hueco k lanza a las burbujas `objetivos` de un tablero de n. Da los segundos que tarda en caer
  function lanza(id, k, objetivos, n) {
    const g = ppGeom(n), cs = objetivos.map(i => ppCentro(g, i));
    const x = cs.reduce((s, c) => s + c[0], 0) / cs.length, y = cs.reduce((s, c) => s + c[1], 0) / cs.length;
    PP_FX.bola = { t: 0, id, k, n, x, y, cs, lado: g.celda, caida: false };
    PP_BOLA_CANTO.canta();
    return R.T.llega;
  }
  // el estallido: copos y estrellas, dos ondas y el temblor
  function estalla(b) {
    for (let j = 0; j < 70; j++) {
      const a = rand(0, TAU), v = rand(120, 620);
      PP_FX.parts.push({ x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, r: rand(4, 10), t: 0, vida: rand(0.7, 1.3),
        col: ['#ffffff', '#d6eeff', '#ffffff', '#ffd64a', '#ff5a6e', '#7fe08a'][j % 6], forma: j % 3 ? 'copo' : 'estrella' });
    }
    PP_FX.ondas.push({ x: b.x, y: b.y, t: 0, r: 260 }, { x: b.x, y: b.y, t: 0, r: 150 });
    PP_FX.temblor = Math.max(PP_FX.temblor, 1.3);
    ppVibra([40, 30, 80]);
  }
  function avanza(dt) {
    const b = PP_FX.bola; if (!b) return;
    b.t += dt;
    if (!b.caida && b.t >= R.T.llega) { b.caida = true; estalla(b); }
    if (b.t >= R.T.fin) PP_FX.bola = null;
  }
  // dónde está el muñeco: de su hueco a la escena (encima del tablero), y de vuelta
  function sitio(b) {
    const g = ppGeom(b.n), [x0, y0] = ppHuecoEquipo(b.k, b.n), x1 = PP_V.W / 2, y1 = g.y + 6;
    const k = suave(R.tramo(b.t, 0, R.T.sube) - R.tramo(b.t, R.T.vuelve, R.T.fin));
    return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 90, k };
  }
  function campana(c, x, y, r, giro) {
    c.save(); c.translate(x, y - r); c.rotate(giro); c.translate(0, r);
    c.lineWidth = 3; c.strokeStyle = '#a86a00'; c.fillStyle = '#ffcf3f';
    c.beginPath(); c.moveTo(-r, r * 0.55); c.quadraticCurveTo(-r * 0.55, r * 0.4, -r * 0.55, -r * 0.2);
    c.bezierCurveTo(-r * 0.55, -r, r * 0.55, -r, r * 0.55, -r * 0.2); c.quadraticCurveTo(r * 0.55, r * 0.4, r, r * 0.55); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, r * 0.75, r * 0.2, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.globalAlpha *= 0.7; c.beginPath(); c.ellipse(-r * 0.22, -r * 0.3, r * 0.1, r * 0.28, 0.3, 0, TAU); c.fill(); c.globalAlpha /= 0.7;
    c.fillStyle = '#e8364f';   // el lazo
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -r * 0.82); c.lineTo(s * r * 0.62, -r * 1.12); c.lineTo(s * r * 0.55, -r * 0.62); c.closePath(); c.fill(); }
    c.beginPath(); c.arc(0, -r * 0.82, r * 0.16, 0, TAU); c.fill(); c.restore();
  }
  // las notas de música que suben del muñeco mientras canta
  function notas(c, x, y, t) {
    for (let j = 0; j < R.notas.length; j++) {
      const e = t - R.notas[j].t; if (e < 0 || e > 1) continue;
      const lado = j % 2 ? 1 : -1, nx = x + lado * (56 + e * 80) + Math.sin(e * 7) * 8, ny = y - 6 - e * 90;
      c.save(); c.globalAlpha = 1 - e; c.translate(nx, ny); c.rotate(lado * 0.2);
      c.fillStyle = c.strokeStyle = ['#ffffff', '#ffd64a', '#ff8fa3'][j % 3]; c.lineWidth = 3.5; c.lineCap = 'round';
      c.beginPath(); c.ellipse(0, 0, 8, 6, -0.4, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(7, -1); c.lineTo(7, -26); c.quadraticCurveTo(17, -22, 16, -13); c.stroke(); c.restore();
    }
  }
  function bolaDeNieve(c, x, y, r, giro) {
    c.save(); c.translate(x, y); c.rotate(giro);
    const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#b9defa');
    c.fillStyle = g; c.strokeStyle = '#6fa9d8'; c.lineWidth = 3;
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffffff';
    for (let j = 0; j < 5; j++) { const a = j * TAU / 5; c.beginPath(); c.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.13, 0, TAU); c.fill(); }
    c.restore();
  }
  // las bolitas de cada tiempo: vuelan en arco desde el muñeco y se estampan en el tablero
  function bolitas(c, b, s) {
    const g = ppGeom(b.n);
    for (const q of R.bolitas) {
      const e = b.t - q.t; if (e < 0 || e > R.VUELA + 0.3) continue;
      const x1 = g.x + q.x * g.lado, y1 = g.y + q.y * g.lado, k = Math.min(1, e / R.VUELA), x0 = s.x + q.lado * 40;
      if (k < 1) { bolaDeNieve(c, x0 + (x1 - x0) * k, s.y + (y1 - s.y) * k - Math.sin(k * Math.PI) * 120, 23 + Math.sin(k * Math.PI) * 11, e * 14 * q.lado); continue; }
      const p = (e - R.VUELA) / 0.3;   // el «plof»
      c.fillStyle = `rgba(255, 255, 255, ${0.85 * (1 - p)})`; c.beginPath(); c.arc(x1, y1, 26 + p * 30, 0, TAU); c.fill();
      c.strokeStyle = `rgba(111, 169, 216, ${1 - p})`; c.lineWidth = 6 * (1 - p); c.beginPath(); c.arc(x1, y1, 30 + p * 48, 0, TAU); c.stroke();
      for (let j = 0; j < 9; j++) { const a = j * TAU / 9 + q.lado; c.beginPath(); c.arc(x1 + Math.cos(a) * (28 + p * 66), y1 + Math.sin(a) * (28 + p * 66) + p * p * 30, 10 * (1 - p), 0, TAU); c.fill(); }
      PP_NAVIDAD_FX.forma(c, { x: x1, y: y1, t: e, forma: 'estrella', col: `rgba(255, 214, 74, ${1 - p})` }, 15);
    }
  }
  function pinta(c, t) {
    const b = PP_FX.bola; if (!b) return;
    const s = sitio(b), p = R.pulso(b.t), T = R.T;
    c.save();
    // la noche de nieve: el tablero se oscurece un momento (hasta que cae la bola) y nieva fuerte mientras canta
    const noche = R.tramo(b.t, 0, 0.3) - R.tramo(b.t, T.llega, T.llega + 0.35);
    if (noche > 0) { c.fillStyle = `rgba(16, 36, 92, ${0.42 * noche})`; c.fillRect(0, 0, PP_V.W, PP_V.H); }
    const nieve = R.tramo(b.t, 0, 0.4) - R.tramo(b.t, T.vuelve, T.fin);
    c.fillStyle = `rgba(255, 255, 255, ${0.9 * nieve})`;
    for (const q of PP_NAVIDAD_FX.copos(b.t * 3.5 + 9, PP_V.H, PP_V.W)) { c.beginPath(); c.arc(q.x, q.y, q.r * 1.3, 0, TAU); c.fill(); }
    // la escarcha donde ha caído
    const hielo = b.caida ? 1 - R.tramo(b.t, T.llega, T.llega + 1.4) : 0;
    if (hielo > 0) for (const [x, y] of b.cs) {
      c.fillStyle = `rgba(214, 240, 255, ${0.65 * hielo})`; c.beginPath(); c.arc(x, y, b.lado * 0.52, 0, TAU); c.fill();
      PP_NAVIDAD_FX.forma(c, { x, y, t: b.t * 0.3, forma: 'copo', col: `rgba(255, 255, 255, ${hielo})` }, b.lado * 0.2);
    }
    // el muñeco: un foco detrás, las campanas a los lados y él, que bota con cada nota
    if (s.k > 0.05) {
      const luz = c.createRadialGradient(s.x, s.y, 10, s.x, s.y, 130);
      luz.addColorStop(0, `rgba(255, 240, 170, ${0.55 * s.k})`); luz.addColorStop(1, 'rgba(255, 240, 170, 0)');
      c.fillStyle = luz; c.beginPath(); c.arc(s.x, s.y, 130, 0, TAU); c.fill();
      for (const lado of [-1, 1]) campana(c, s.x + lado * 112 * s.k, s.y - 4, 30 * s.k, lado * 0.15 + p.fuerza * p.lado * 0.55);
    }
    ppSlimeRepuestoOImagen(c, b.id, s.x, s.y - p.fuerza * 9 * s.k, 34 + 32 * s.k + p.fuerza * 3, t, 1);
    notas(c, s.x, s.y, b.t);
    bolitas(c, b, s);
    // la bola: crece sobre su cabeza y vuela dando vueltas hasta las burbujas
    if (b.t > T.sube && b.t < T.llega) {
      const hace = R.tramo(b.t, T.sube, T.lanza), v = R.tramo(b.t, T.lanza, T.llega), x0 = s.x, y0 = s.y - 100;
      for (let e = 5; e >= 0; e--) {
        const k = Math.max(0, v - e * 0.07), x = x0 + (b.x - x0) * k, y = y0 + (b.y - y0) * k - Math.sin(k * Math.PI) * 130;
        const r = 14 + 30 * suave(hace) + Math.sin(k * Math.PI) * 12;
        if (!e) bolaDeNieve(c, x, y, r, b.t * 9);
        else if (v > 0) { c.fillStyle = `rgba(255, 255, 255, ${0.55 - e * 0.09})`; c.beginPath(); c.arc(x, y, r * (1 - e * 0.13), 0, TAU); c.fill(); }
      }
    }
    // el fogonazo al caer
    const flash = b.caida ? 1 - R.tramo(b.t, T.llega, T.llega + 0.3) : 0;
    if (flash > 0) { c.fillStyle = `rgba(255, 255, 255, ${0.6 * flash})`; c.beginPath(); c.arc(b.x, b.y, b.lado * (1.2 + (1 - flash) * 1.6), 0, TAU); c.fill(); }
    c.restore();
  }
  // hace pop en las casillas donde cae, sin salpicar a sus vecinas; da lo mismo que un toque (lo usa también el vídeo de la jugada)
  function golpea(T, celdas) {
    const { pops, grietas } = ppGiganteGolpe(T.n, T.mask, T.esp, T.up, celdas);
    T.pops += pops.length;
    T.hecho = ppResuelto(T);
    return { pops, grietas, subes: [], hecho: T.hecho, golpes: pops.length + grietas.length, slime: true };
  }
  // la habilidad: el muñeco `id` del hueco k revienta `cuantas` burbujas juntas (solo esas, sin salpicar a sus vecinas; como la bomba de
  // las ayudas, pero más pequeña). Se apunta a las levantadas; si al caer ya no queda alguna, se vuelve a mirar cuáles son
  function suelta(id, k, cuantas) {
    const T = PP_P.T, elige = () => { const g = ppGeom(T.n); return R.bloque([...T.up.keys()].filter(i => T.mask[i] && T.up[i] && !(T.mec && PP_MEC.detras(T.mec, T.up).includes(i))), cuantas, i => ppCentro(g, i)); };
    const apunta = elige(); if (!apunta.length) return;
    ppFxHabilidad(id); PP_ATAQUE_FX.suena(id);
    const cae = lanza(id, k, apunta, T.n);
    T.bolas = (T.bolas || 0) + 1;
    setTimeout(() => {
      T.bolas--;
      if (!PP_P || PP_P.T !== T || T.hecho) return;
      const celdas = apunta.every(i => T.up[i]) ? apunta : elige(); if (!celdas.length) return ppMiraSinToques(T);
      if (typeof PP_VIDEO !== 'undefined') PP_VIDEO.mira(T);
      const r = golpea(T, celdas);
      if (T.mec) ppMecResuelve(T); else T.sol = new Set(T.hecho ? [] : ppOptimo(T.n, T.mask, Array.from(T.up), 80000, T.esp));
      const i = celdas[0];
      if (typeof PP_VIDEO !== 'undefined') PP_VIDEO.salto(T, i, r, { id, hueco: k, dur: cae, celdas });
      ppFxToque(T, i, r); PP_ATAQUE_FX.golpe(T, i, id);
      ppManitaSigue(T);
      ppComboAmigo(T, r, i);
      ppTrasToque(T, i, r);
      if (!T.hecho) ppMiraSinToques(T);   // si era el último toque, ahora se ofrece seguir
    }, cae * 1000);
  }
  return Object.freeze({ lanza, golpea, suelta, avanza, pinta });
})();

;
// Fans of Pop · LA FIESTA DE LA VENTANA DE LA FERIA (tarea 485): dominio puro, sin pantalla, sin reloj y sin azar propio (entra por
// parámetro). Dice de qué color es el globo de cada parada, cómo sale el confeti al tocar (un estallido desde el dedo que cae con la
// gravedad) y los globitos de adorno que suben al cielo por detrás del camino. Lo pinta js/comun/feria/feria-fiesta-lienzo.js.
'use strict';
const PP_FERIA_FIESTA = (() => {
  const GLOBOS = Object.freeze(['rosa', 'menta', 'amarillo', 'celeste', 'naranja']);   // img-liso/fe-globo-<color>.png
  const COLORES = Object.freeze(['#ff6eb5', '#ffd64a', '#6ad1ff', '#7be08a', '#ffa64d', '#ffffff']);
  const GRAVEDAD = 900;      // px/s², la del confeti
  const DESVANECE = 0.7;     // desde aquí de su vida se va apagando
  const TOPE = 160;          // trocitos vivos a la vez, como mucho (el móvil no da tirones)
  const mezcla = (a, b, u) => a + u * (b - a);
  // el globo de la parada k: los cinco colores, en rueda
  const globo = k => GLOBOS[Number.isInteger(k) && k >= 0 ? k % GLOBOS.length : 0];
  // n trocitos que salen de (x, y) hacia arriba y a los lados, cada uno con su velocidad, giro, color, tamaño y vida (s)
  function estallido(n, x, y, azar) {
    if (!Number.isInteger(n) || n <= 0 || !Number.isFinite(x) || !Number.isFinite(y) || typeof azar !== 'function') return Object.freeze([]);
    const lista = [];
    for (let k = 0; k < n; k++) {
      const ang = mezcla(-Math.PI * 0.95, -Math.PI * 0.05, azar()), v = mezcla(220, 520, azar());
      lista.push(Object.freeze({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, giro: mezcla(0, 6.3, azar()), vgiro: mezcla(-12, 12, azar()),
        color: COLORES[k % COLORES.length], tam: mezcla(6, 12, azar()), dura: mezcla(0.9, 1.5, azar()) }));
    }
    return Object.freeze(lista);
  }
  // dónde está un trocito a los t segundos de salir; null si aún no ha salido o ya acabó
  function en(p, t) {
    if (!(t >= 0) || t >= p.dura) return null;
    const vida = t / p.dura, alfa = vida <= DESVANECE ? 1 : 1 - (vida - DESVANECE) / (1 - DESVANECE);
    return { x: p.x + p.vx * t, y: p.y + p.vy * t + GRAVEDAD * t * t / 2, giro: p.giro + p.vgiro * t, alfa };
  }
  // lo vivo tras sumar una tanda: si pasa del tope, se van los más viejos
  function suma(vivos, nuevos) {
    const todos = vivos.concat(nuevos);
    return todos.length > TOPE ? todos.slice(todos.length - TOPE) : todos;
  }
  // los globitos de adorno que suben por detrás: dónde salen (% del ancho), su color, tamaño (px), cuánto tardan en subir (s) y su retraso
  function globitos(n, azar) {
    if (!Number.isInteger(n) || n <= 0 || typeof azar !== 'function') return Object.freeze([]);
    const lista = [];
    for (let k = 0; k < n; k++) {
      const franja = 100 / n;   // repartidos a lo ancho, cada uno en su franja
      lista.push(Object.freeze({ izq: k * franja + mezcla(0.15, 0.85, azar()) * franja, color: GLOBOS[(k * 2 + 1) % GLOBOS.length],
        tam: Math.round(mezcla(22, 34, azar())), sube: mezcla(9, 14, azar()), retraso: -mezcla(0, 14, azar()) }));
    }
    return Object.freeze(lista);
  }
  return Object.freeze({ GLOBOS, COLORES, GRAVEDAD, TOPE, globo, estallido, en, suma, globitos });
})();

;
// Fans of Pop · EL CONFETI DE LA VENTANA DE LA FERIA EN UN LIENZO (tarea 485): un <canvas> encima del camino que, al tocar en
// cualquier sitio, suelta un estallido de confeti desde el dedo (más grande al recoger una parada). Las cuentas están en
// js/comun/feria/feria-fiesta.js; el bucle solo corre mientras hay confeti vivo y se para solo al cerrar la ventana.
'use strict';
const PP_FERIA_LIENZO = (() => {
  let est = null;   // { caja, lienzo, ctx, vivos, t0, corre }
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ajusta(e) {
    const dpr = window.devicePixelRatio || 1, w = e.caja.clientWidth, h = e.caja.clientHeight;
    if (e.lienzo.width !== Math.round(w * dpr) || e.lienzo.height !== Math.round(h * dpr)) {
      e.lienzo.width = Math.round(w * dpr); e.lienzo.height = Math.round(h * dpr);
    }
    e.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }
  function trozo(ctx, p, d) {
    ctx.save();
    ctx.globalAlpha = d.alfa;
    ctx.translate(d.x, d.y); ctx.rotate(d.giro);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.tam / 2, -p.tam * 0.3, p.tam, p.tam * 0.6);
    ctx.restore();
  }
  function cuadro(e) {
    if (est !== e || !e.caja.isConnected) { if (est === e) est = null; return; }
    const ahora = (performance.now() - e.t0) / 1000, { w, h } = ajusta(e);
    e.ctx.clearRect(0, 0, w, h);
    e.vivos = e.vivos.filter(v => {
      const d = PP_FERIA_FIESTA.en(v.p, ahora - v.desde);
      if (d) trozo(e.ctx, v.p, d);
      return !!d;
    });
    e.corre = e.vivos.length > 0;
    if (e.corre) requestAnimationFrame(() => cuadro(e));
  }
  // suelta n trocitos desde (x, y), en px dentro de la caja
  function estalla(x, y, n = 14) {
    const e = est;
    if (!e || !e.caja.isConnected || sinMovimiento()) return;
    const desde = (performance.now() - e.t0) / 1000;
    e.vivos = PP_FERIA_FIESTA.suma(e.vivos, PP_FERIA_FIESTA.estallido(n, x, y, Math.random).map(p => ({ p, desde })));   // el azar es solo adorno
    if (!e.corre) { e.corre = true; requestAnimationFrame(() => cuadro(e)); }
  }
  // estalla desde el centro de un elemento de dentro de la caja (la parada que se recoge)
  function estallaEn(el, n) {
    if (!est || !el) return;
    const c = est.caja.getBoundingClientRect(), r = el.getBoundingClientRect();
    estalla(r.left + r.width / 2 - c.left, r.top + r.height / 2 - c.top, n);
  }
  // pone el lienzo en la caja del camino: cada toque, un estallido
  function pon(caja) {
    const lienzo = document.createElement('canvas'); lienzo.className = 'pp-feria-confeti';
    caja.appendChild(lienzo);
    est = { caja, lienzo, ctx: lienzo.getContext('2d'), vivos: [], t0: performance.now(), corre: false };
    caja.addEventListener('pointerdown', ev => {
      const c = caja.getBoundingClientRect();
      estalla(ev.clientX - c.left, ev.clientY - c.top);
    });
  }
  return Object.freeze({ pon, estalla, estallaEn });
})();

;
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

;
// Fans of Pop · CARRERA DE GLOBOS (datos; tarea 125, ADR 309): los empleados del CEO que corren contra ti, sus excusas graciosas
// cuando se paran y lo que narra Lola. Solo datos: las reglas están en carrera-reglas.js y carrera-rivales.js; el inglés, en idioma/en-carrera.js.
'use strict';
const PP_CARRERA_DATOS = Object.freeze((() => {
  const f = Object.freeze;
  // id, nombre y dibujo (img-liso/sl-<dibujo>.png). Todos trabajan para el CEO: salen con la chapa «CEO»
  const e = (id, nombre, dibujo) => f({ id, nombre, dibujo });
  const EMPLEADOS = f([
    e('becario', 'El Becario', 'becario'),
    e('slimebote', 'Slimebote', 'slimebote'),
    e('capi', 'Capi del Café', 'capibara'),
    e('grapas', 'Sra. Grapas', 'pinguino'),
    e('excelito', 'Excelito', 'mapache'),
    e('fax', 'Don Fax', 'pato'),
    e('ventas', 'Zorro de Ventas', 'zorro'),
    e('rrhh', 'Osito de RRHH', 'osito'),
    e('medusa', 'Medusa Becaria', 'medusa'),
    e('contable', 'Castor Contable', 'castor'),
    e('recepcion', 'Suri de Recepción', 'suricata'),
    e('informatico', 'Erizo Informático', 'erizo'),
  ]);
  // lo que dice un empleado cuando se para en una vuelta (frases cortas, sin nombre: el globo ya dice quién es)
  const EXCUSAS = f([
    '¡Se me escapa el café!',
    'Tengo reunión. Otra vez.',
    'Estoy haciendo una foto.',
    'Se ha atascado la impresora.',
    'Contestando un correo del CEO.',
    'He perdido la grapadora.',
    'Pausa para el bocadillo.',
    'Reiniciando el ordenador.',
    'Firmando papeles.',
    'Buscando mis gafas.',
    'Me he dormido en la silla.',
    'Atendiendo el teléfono.',
  ]);
  return f({ EMPLEADOS, EXCUSAS });
})());

;
// Fans of Pop · CARRERA DE GLOBOS (reglas; tarea 125): una carrera de 10 globos (tú y 9 rivales) hasta la meta; los 5 primeros en llegar
// cobran premio y hay un tope de premios al día. Dominio puro: sin reloj, Math.random, SAVE, localStorage ni DOM (el azar llega como azar() en [0,1)).
// Estado: { numero, ids (los 9 rivales), puntos, contados (niveles ya contados), llegada (ids por orden de llegada) }. Todo va congelado y nunca se muta.
// Los rivales de relleno son de carrera-rivales.js y sus datos de carrera-datos.js. Errores de reglas: { ok:false, error:'nombre' }.
'use strict';
const PP_CARRERA = (() => {
  const f = Object.freeze;
  const REGLAS = f({ jugadores: 10, meta: 15, premiados: 5, topeDia: 3 });
  const PREMIOS = f([f({ monedas: 100, ayudas: 2 }), f({ monedas: 60, ayudas: 1 }), f({ monedas: 40, ayudas: 1 }), f({ monedas: 25, ayudas: 0 }), f({ monedas: 15, ayudas: 0 })]);
  const AYUDAS = f(['martillo', 'bomba', 'toques3', 'pista', 'deshacer']);
  const ok = r => f({ ok: true, ...r });
  const error = e => f({ ok: false, error: e });
  const cadena = x => typeof x === 'string' && x !== '';
  const esObjeto = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const entero = x => Number.isInteger(x) && x >= 0;
  const rivalesValidos = ids => Array.isArray(ids) && ids.length === REGLAS.jugadores - 1 && ids.every(cadena) && !ids.includes('tu') && new Set(ids).size === ids.length;

  const nueva = (numero, ids) => {
    if (!rivalesValidos(ids)) return error('rivales');
    const puntos = { tu: 0 };
    ids.forEach(id => { puntos[id] = 0; });
    return ok({ estado: f({ numero, ids: f([...ids]), puntos: f(puntos), contados: f([]), llegada: f([]) }) });
  };
  const terminada = e => e.llegada.includes('tu') || e.llegada.length >= REGLAS.premiados;
  const puestoFinal = e => (e.llegada.includes('tu') ? e.llegada.indexOf('tu') + 1 : null);

  // sube los puntos de un jugador (con tope en la meta) y, si llega, lo apunta en la llegada
  const sube = (e, id, pasos) => {
    const antes = e.puntos[id], despues = Math.min(REGLAS.meta, antes + pasos), llego = despues >= REGLAS.meta && antes < REGLAS.meta;
    const estado = f({ ...e, puntos: f({ ...e.puntos, [id]: despues }), llegada: llego ? f([...e.llegada, id]) : e.llegada });
    return { estado, pasos: despues - antes, llego };
  };

  const clasificacion = e => {
    const pos = id => (id === 'tu' ? -1 : e.ids.indexOf(id));
    const resto = ['tu', ...e.ids].filter(id => !e.llegada.includes(id)).sort((a, b) => e.puntos[b] - e.puntos[a] || pos(a) - pos(b));
    return f([...e.llegada, ...resto].map((id, i) => f({ id, puntos: e.puntos[id], puesto: i + 1 })));
  };
  const puestoDe = (clasif, id) => clasif.find(c => c.id === id).puesto;

  const anota = (e, clave, doble) => {
    if (!cadena(clave)) return error('clave');
    if (terminada(e)) return error('terminada');
    if (e.contados.includes(clave)) return error('ya_contado');
    const antes = clasificacion(e), mio = puestoDe(antes, 'tu');
    const r = sube({ ...e, contados: f([...e.contados, clave]) }, 'tu', doble ? 2 : 1);
    const despues = clasificacion(r.estado), ahora = puestoDe(despues, 'tu');
    const adelantados = antes.filter(c => c.id !== 'tu' && c.puesto < mio && puestoDe(despues, c.id) > ahora).map(c => c.id);
    return ok({ estado: r.estado, pasos: r.pasos, llego: r.llego, adelantados: f(adelantados) });
  };

  const avanza = (e, id, pasos) => {
    if (id === 'tu' || !e.ids.includes(id)) return error('no_existe');
    if (terminada(e)) return error('terminada');
    if (e.llegada.includes(id)) return ok({ estado: e, pasos: 0, llego: false });
    const r = sube(e, id, pasos);
    return ok({ estado: r.estado, pasos: r.pasos, llego: r.llego });
  };

  const premio = (puesto, azar) => {
    const p = PREMIOS[puesto - 1];
    if (!p) return null;
    const ayudas = {};
    for (let i = 0; i < p.ayudas; i++) {
      const a = AYUDAS[Math.min(AYUDAS.length - 1, Math.floor(azar() * AYUDAS.length))];
      ayudas[a] = (ayudas[a] || 0) + 1;
    }
    return f({ monedas: p.monedas, ayudas: f(ayudas) });
  };

  // la ventana de n jugadores con tú en medio; en los bordes se desplaza para que salgan siempre n
  const vecinos = (clasif, n = 5) => {
    const yo = clasif.findIndex(c => c.id === 'tu');
    const ini = Math.max(0, Math.min(yo - Math.floor(n / 2), clasif.length - n));
    return f(clasif.slice(ini, ini + n).map(c => c.id));
  };

  // tope de premios al día
  const topeVacio = () => f({ dia: '', cobradas: 0 });
  const diaValido = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
  const normalizaTope = raro => {
    if (!esObjeto(raro) || !diaValido(raro.dia) || !entero(raro.cobradas)) return topeVacio();
    return f({ dia: raro.dia, cobradas: Math.min(raro.cobradas, REGLAS.topeDia) });
  };
  const hoy = (tope, dia) => { const t = normalizaTope(tope); return t.dia === dia ? t.cobradas : 0; };
  const puedeCobrar = (tope, dia) => diaValido(dia) && hoy(tope, dia) < REGLAS.topeDia;
  const cobra = (tope, dia) => (puedeCobrar(tope, dia) ? ok({ tope: f({ dia, cobradas: hoy(tope, dia) + 1 }) }) : error('tope'));

  // estado guardado roto o viejo: null si no sirve
  const puntosValidos = (p, todos) => esObjeto(p) && todos.every(id => entero(p[id]) && p[id] <= REGLAS.meta);
  const listasValidas = (r, todos) => Array.isArray(r.contados) && r.contados.every(cadena) && Array.isArray(r.llegada)
    && r.llegada.every(id => todos.includes(id) && r.puntos[id] === REGLAS.meta) && new Set(r.llegada).size === r.llegada.length
    && r.llegada.length === todos.filter(id => r.puntos[id] === REGLAS.meta).length;
  const normaliza = r => {
    if (!esObjeto(r) || !entero(r.numero) || !rivalesValidos(r.ids)) return null;
    const todos = ['tu', ...r.ids];
    if (!puntosValidos(r.puntos, todos) || !listasValidas(r, todos)) return null;
    const puntos = Object.fromEntries(todos.map(id => [id, r.puntos[id]]));
    return f({ numero: r.numero, ids: f([...r.ids]), puntos: f(puntos), contados: f([...new Set(r.contados)]), llegada: f([...r.llegada]) });
  };

  return f({ REGLAS, PREMIOS, AYUDAS, nueva, anota, avanza, clasificacion, terminada, puestoFinal, premio, vecinos, topeVacio, normalizaTope, puedeCobrar, cobra, normaliza });
})();
if (typeof module !== 'undefined') module.exports = PP_CARRERA;

;
// Fans of Pop · CARRERA DE GLOBOS (rivales de relleno; tarea 125): los empleados del CEO que corren contra ti sin servidor. Cada uno tiene un
// ritmo (pasos medios por cada nivel que cuenta el jugador) y a veces se para con una excusa. Dominio puro: el azar llega como azar() en [0,1).
// Garantías de cada vuelta: nunca se paran todos los que siguen en carrera y nunca pasan a ir todos por delante de ti. Depende de PP_CARRERA
// (carrera-reglas.js) y PP_CARRERA_DATOS (carrera-datos.js), que se cargan antes. Todo va congelado.
'use strict';
const PP_CARRERA_RIVALES = (() => {
  const f = Object.freeze;
  const RITMOS = f([1.5, 1.35, 1.25, 1.1, 1.0, 0.9, 0.8, 0.65, 0.5]);
  const PAUSA = 0.15;
  const R = PP_CARRERA, D = PP_CARRERA_DATOS;

  const mezcla = (lista, azar) => {
    const a = [...lista];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.min(i, Math.floor(azar() * (i + 1)));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const redondea = x => Math.round(x * 100) / 100;

  // 9 empleados distintos con un ritmo cada uno (los ritmos repartidos al azar, con hasta 0.1 de ruido)
  const elige = azar => {
    const ids = mezcla(D.EMPLEADOS.map(e => e.id), azar).slice(0, R.REGLAS.jugadores - 1);
    const ritmos = mezcla(RITMOS, azar);
    return f(ids.map((id, i) => f({ id, ritmo: redondea(ritmos[i] + (azar() * 2 - 1) * 0.1) })));
  };

  // lo que hace un rival en esta vuelta: se para con una excusa o avanza lo que dé su ritmo
  const decide = (r, azar) => (azar() < PAUSA
    ? { id: r.id, ritmo: r.ritmo, pasos: 0, excusa: Math.floor(azar() * D.EXCUSAS.length) }
    : { id: r.id, ritmo: r.ritmo, pasos: Math.floor(r.ritmo + azar()), excusa: null });

  // si todos se paran, el de mayor ritmo (salvo `excluido`) avanza 1 y pierde la excusa
  const refuerzo = (decs, excluido) => {
    if (!decs.every(d => d.pasos === 0)) return decs;
    const mejor = decs.filter(d => d.id !== excluido).reduce((m, d) => (d.ritmo > m.ritmo ? d : m), { id: null, ritmo: -1 });
    return decs.map(d => (d.id === mejor.id ? { ...d, pasos: 1, excusa: null } : d));
  };

  // si tras la vuelta todos irían delante de ti y antes no, el que menos puntos tiene se queda quieto (y otro cubre la pausa)
  const noTodosDelante = (e, decs) => {
    const paso = Object.fromEntries(decs.map(d => [d.id, d.pasos])), tu = e.puntos.tu;
    const despues = id => Math.min(R.REGLAS.meta, e.puntos[id] + (paso[id] || 0));
    if (e.ids.every(id => e.puntos[id] > tu) || !e.ids.every(id => despues(id) > tu)) return decs;
    const quieto = e.ids.reduce((m, id) => (e.puntos[id] < e.puntos[m] ? id : m));
    return refuerzo(decs.map(d => (d.id === quieto ? { ...d, pasos: 0, excusa: null } : d)), quieto);
  };

  // aplica los pasos con las reglas; si la carrera termina a mitad de vuelta, los que quedan no se mueven
  const aplica = (estado, decs) => decs.reduce((acc, d) => {
    const r = R.avanza(acc.estado, d.id, d.pasos);
    return r.ok
      ? { estado: r.estado, sucesos: [...acc.sucesos, f({ id: d.id, pasos: r.pasos, excusa: d.excusa, llego: r.llego })] }
      : { estado: acc.estado, sucesos: [...acc.sucesos, f({ id: d.id, pasos: 0, excusa: null, llego: false })] };
  }, { estado, sucesos: [] });

  // una vuelta: el jugador ha ganado un nivel que cuenta y cada rival en carrera juega la suya
  const vuelta = (estado, rivales, azar) => {
    if (R.terminada(estado)) return f({ ok: false, error: 'terminada' });
    const enCarrera = rivales.filter(r => estado.puntos[r.id] < R.REGLAS.meta);
    const decs = noTodosDelante(estado, refuerzo(enCarrera.map(r => decide(r, azar)), null));
    const r = aplica(estado, decs);
    return f({ ok: true, estado: r.estado, sucesos: f(r.sucesos) });
  };

  return f({ RITMOS, PAUSA, elige, vuelta });
})();
if (typeof module !== 'undefined') module.exports = PP_CARRERA_RIVALES;

;
// Fans of Pop · CARRERA DE GLOBOS (Lola narra; tarea 125): la frase corta que dice Lola en la ventana de la carrera según cómo va.
// Puro: recibe la clasificación (PP_CARRERA.clasificacion), lo que pasó en la última vuelta, el final y el nombre de cada rival, y devuelve
// { t, v }: el texto en español con sus huecos {x} y los valores (la ventana lo pasa por tr). Sin SAVE, reloj, azar ni DOM.
'use strict';
const PP_CARRERA_NARRA = (() => {
  const f = Object.freeze;
  const frase = (t, v = {}) => f({ t, v: f(v) });
  // la carrera acabó: llegaste con premio, sin premio por el tope o no llegaste entre los 5
  const final = fin => {
    if (!fin.puesto) return frase('¡Cinco globos ya meriendan! Empieza otra carrera.');
    if (fin.tope) return frase('¡Llegaste {p}.º! Hoy ya no quedan premios, pero ¡qué carrerón!', { p: fin.puesto });
    return frase('¡Llegaste {p}.º! Toma tu cesta de merienda.', { p: fin.puesto });
  };
  // lo más gracioso de la última vuelta: alguien que llegó o una excusa
  const suceso = (ultimos, nombre, excusas) => {
    const llego = ultimos.find(s => s.llego);
    if (llego) return frase('¡{nombre} ya está merendando!', { nombre: nombre(llego.id) });
    const parado = ultimos.find(s => Number.isInteger(s.excusa) && excusas[s.excusa]);
    return parado ? frase('{nombre}: «{excusa}»', { nombre: nombre(parado.id), excusa: excusas[parado.excusa] }) : null;
  };
  // cómo vas tú
  const como = (clasif, nombre) => {
    const tu = clasif.find(x => x.id === 'tu'), lider = clasif[0];
    if (tu.puntos === 0) return frase('¡Gana niveles y tu globo sube! Difíciles y jefes, el doble.');
    if (tu.puesto === 1) return frase('¡Vas primero! Que no te alcancen.');
    if (lider.puntos - tu.puntos >= 4) return frase('¡{nombre} va como un cohete!', { nombre: nombre(lider.id) });
    if (tu.puesto <= 5) return frase('Vas {p}.º. ¡Estás en premio!', { p: tu.puesto });
    return frase('Vas {p}.º. ¡Los 5 primeros ganan premio!', { p: tu.puesto });
  };
  // `excusas`: la lista de PP_CARRERA_DATOS.EXCUSAS; `nombre(id)`: el nombre del rival
  const dice = ({ clasif, ultimos = [], fin, nombre, excusas = [] }) =>
    (fin ? final(fin) : suceso(ultimos, nombre, excusas) || como(clasif, nombre));
  return f({ dice });
})();
if (typeof module !== 'undefined') module.exports = PP_CARRERA_NARRA;

;
// Fans of Pop · CARRERA DE GLOBOS (aplicación; tarea 125, ADR 309): guarda la carrera en SAVE.carrera, la avanza al ganar un nivel, empieza
// la siguiente al recoger y cobra el premio con el tope del día. Aquí entran el reloj (el día), el azar y SAVE; las reglas son de
// carrera-reglas.js y los empleados del CEO, de carrera-rivales.js. Sin servidor: los rivales son siempre empleados del CEO (la 586 trae gente).
// Abierta para todos (web, alfa y app) desde el nivel NIVEL ganado.
// SAVE.carrera: { estado, rivales, tope, fin: { puesto, premio } al acabar, ultimos: lo que pasó en la última vuelta, visto: { puesto, puntos } (para animar la subida de tu globo) }.
'use strict';
const PP_CARRERA_JUEGO = (() => {
  const R = PP_CARRERA, RIV = PP_CARRERA_RIVALES;
  const NIVEL = 12;   // se abre al ganar el nivel 12 (la Feria del finde se abre en el 11)
  const pad = n => String(n).padStart(2, '0');
  const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const abierta = () => !!PP_P && PP_P.nivel >= NIVEL;

  // una carrera nueva con 9 empleados del CEO al azar
  function empieza(numero) {
    const rivales = RIV.elige(Math.random);
    const r = R.nueva(numero, rivales.map(x => x.id));
    return { estado: r.estado, rivales, fin: null, ultimos: [], visto: null };
  }
  // los rivales guardados si son uno por cada id de la carrera, con su ritmo; si no, null
  const rivalesDe = (lista, ids) => (Array.isArray(lista) && lista.length === ids.length
    && ids.every(id => lista.some(x => x && x.id === id && typeof x.ritmo === 'number')) ? lista : null);
  // la carrera guardada, válida; si falta o está rota, una nueva (conserva el tope del día)
  function alDia() {
    const C = SAVE.carrera || {};
    const estado = R.normaliza(C.estado);
    const rivales = estado && rivalesDe(C.rivales, estado.ids);
    const tope = R.normalizaTope(C.tope);
    if (estado && rivales) SAVE.carrera = { ...C, estado, rivales, tope };
    else { SAVE.carrera = { ...empieza(1), tope }; ppGuarda(); }
    return SAVE.carrera;
  }
  // el final de la carrera: tu puesto y el premio ganado (si llegaste entre los 5); el tope del día se mira al recoger
  function cierra(C) {
    const puesto = R.puestoFinal(C.estado);
    C.fin = { puesto, premio: puesto ? R.premio(puesto, Math.random) : null };
  }
  // el final tal como se enseña hoy: `tope` si hay premio pero hoy ya no quedan, y entonces sin premio
  function fin() {
    const F = alDia().fin;
    if (!F) return null;
    const tope = !!F.premio && !R.puedeCobrar(SAVE.carrera.tope, hoy());
    return { puesto: F.puesto, premio: tope ? null : F.premio, tope };
  }
  // tras ganar un nivel (js/comun/partida/partida.js): cuenta si la carrera está abierta. Devuelve { pasos, puesto, llego },
  // { pendiente: true } si la carrera ya acabó y falta recoger (la victoria lo recuerda) o null
  function gana(d) {
    if (!abierta() || !d) return null;
    const C = alDia();
    if (C.fin) return { pendiente: true };
    const r = R.anota(C.estado, ppPrefijo(d.dif) + d.g, !!(d.jefe || d.dificil || d.dif));
    if (!r.ok) return null;
    const v = RIV.vuelta(r.estado, C.rivales, Math.random);
    C.estado = v.ok ? v.estado : r.estado;
    C.ultimos = v.ok ? v.sucesos.filter(s => s.pasos || s.excusa !== null || s.llego) : [];
    if (R.terminada(C.estado)) cierra(C);
    ppGuarda();
    return { pasos: r.pasos, puesto: R.clasificacion(C.estado).find(x => x.id === 'tu').puesto, llego: r.llego };
  }
  // ¿este nivel contaría para la carrera en marcha si lo ganas ahora? (abierta, sin acabar y sin haberlo contado ya; lo mismo que mira `gana`). Los místicos lo usan para negar el mítico
  function cuenta(d) {
    if (!abierta() || !d) return false;
    const C = alDia();
    return !C.fin && !R.terminada(C.estado) && !C.estado.contados.includes(ppPrefijo(d.dif) + d.g);
  }
  // recoger al acabar: da el premio (cuenta para el tope del día) y empieza la siguiente carrera
  function recoge() {
    const C = alDia();
    if (!C.fin) return null;
    const t = C.fin.premio ? R.cobra(C.tope, hoy()) : null;
    if (t && t.ok) ppDaPremio(C.fin.premio);
    SAVE.carrera = { ...empieza(C.estado.numero + 1), tope: t && t.ok ? t.tope : C.tope };
    ppGuarda();
    return t && t.ok ? C.fin.premio : null;
  }
  // lo que la ventana ya enseñó (para el saltito con confeti al adelantar)
  function vio(puesto, puntos) { alDia().visto = { puesto, puntos }; ppGuarda(); }
  const empleado = id => PP_CARRERA_DATOS.EMPLEADOS.find(e => e.id === id) || null;
  // la línea de la carrera en la ventana de victoria (js/comun/victoria/pantalla-victoria.js)
  function linea(T) {
    const c = T && T.carrera;
    if (!c) return '';
    const txt = c.pendiente ? tr('¡Carrera acabada! Recoge tu cesta en el globo del lateral.')
      : c.llego ? tr('¡Tu globo ha llegado a la merienda!') : tr('+{n} en la carrera de globos · vas {p}.º', { n: c.pasos, p: c.puesto });
    return `<div class="pp-gana-carrera">${txt}</div>`;
  }
  const cobradasHoy = () => { const C = alDia(); return C.tope.dia === hoy() ? C.tope.cobradas : 0; };
  return Object.freeze({ NIVEL, abierta, alDia, fin, gana, cuenta, recoge, vio, empleado, cobradasHoy, linea });
})();

;
// Fans of Pop · SALTAR AL JEFE (dominio; tarea #95, ADR 152): cuando te atascas en el jefe de un mundo, abres el mundo siguiente
// pagando perlas y el jefe se queda PENDIENTE, esperándote. Las reglas, en funciones puras y datos congelados (sin reloj, azar, SAVE,
// red ni dibujo): cuándo se ofrece y si llegan las perlas. Qué pasa al saltar y al ganarle después lo decide PP_AVANCE (avance-reglas.js);
// los pendientes son la lista de mundos con el jefe saltado (PP_P.pendientes). El precio y los fallos están en PP_CFG.saltarJefe (js/comun/partida/ajustes.js). Los errores son resultados con nombre:
// no_es_jefe, modo, no_toca, ultimo_mundo, pocos_fallos, ya_pendiente, no_pendiente y faltan_perlas.
'use strict';
const PP_SALTO = Object.freeze((() => {
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = (e, mas = {}) => Object.freeze({ ok: false, error: e, ...mas });
  const natural = n => Number.isInteger(n) && n >= 0;
  // la lista tal como se guarda: mundos (enteros desde 0), sin repetir y en orden; lo que no vale se descarta
  const limpia = lista => Object.freeze([...new Set((Array.isArray(lista) ? lista : []).filter(natural))].sort((a, b) => a - b));
  const esPendiente = (lista, mundo) => limpia(lista).includes(mundo);
  // lo que cuesta saltar el jefe de `mundo`: el de siempre, o el propio del jefazo si `cfg.jefazos` lo trae (tarea 573: el del mundo 20, 60)
  const precio = (mundo, cfg) => (cfg.jefazos && Number.isInteger(cfg.jefazos[mundo]) ? cfg.jefazos[mundo] : cfg.perlas);
  // ¿sale el botón? Solo en el jefe fácil que toca (`toca`: lo dice PP_AVANCE.ofrecible, ya calculado), nunca en el último mundo, y desde
  // `cfg.fallos` fallos en ese jefe (contando el que se acaba de perder). `mundos`: cuántos mundos hay.
  function ofrece({ jefe, dif, toca, mundo, fallos, mundos }, cfg) {
    if (!jefe) return error('no_es_jefe');
    if (dif) return error('modo');
    if (!toca) return error('no_toca');
    if (mundo + 1 >= mundos) return error('ultimo_mundo');
    if (!(fallos >= cfg.fallos)) return error('pocos_fallos');
    return ok({ siguiente: mundo + 1, perlas: precio(mundo, cfg) });
  }
  // ¿llegan las perlas? Si no, cuántas faltan (para «Te faltan N perlas»)
  function paga(perlas, precio) {
    const tengo = natural(perlas) ? perlas : 0;
    return tengo >= precio ? ok({ quedan: tengo - precio }) : error('faltan_perlas', { faltan: precio - tengo });
  }
  return { limpia, esPendiente, precio, ofrece, paga };
})());
if (typeof module !== 'undefined') module.exports = PP_SALTO;

;
// Fans of Pop · PRIMEROS PASOS (dominio; tarea #140): los primeros minutos de una partida NUEVA. Cada cosa (Duelos, Memoria, el Pase,
// la hucha…) se abre al GANAR su nivel y Lola la estrena una sola vez; los niveles 1 a 3 van seguidos y sin perder corazones (la primera vez); la
// barra de ayudas sale desde el 4 y algunas explicaciones de Lola esperan a su nivel. En los niveles 1 y 2, la victoria corta (tarea 684). Una partida VIEJA (de antes de esto) lo ve todo
// como siempre. Funciones puras y datos congelados: sin reloj, azar, SAVE, red ni dibujo. La tabla está en PP_CFG.primeros (js/comun/partida/ajustes.js).
// `p` es la situación de la partida: { nueva: si va con los primeros pasos, nivel: cuántos niveles del camino lleva ganados (PP_P.nivel), jefeJardin: si ya ha pasado al jefe del Jardín }.
// Los niveles de la tabla cuentan desde 1 («se abre al ganar el nivel 3»); `g` es el nivel global desde 0, como en js/comun/mundos/niveles.js.
'use strict';
const PP_PRIMEROS = Object.freeze((() => {
  const natural = n => Number.isInteger(n) && n >= 0;
  const ganados = p => (natural(p && p.nivel) ? p.nivel : 0);
  const conPasos = p => !!(p && p.nueva);
  // el nivel al ganar el cual se abre `cosa` (0 si no está en la tabla: abierta siempre)
  const nivelDe = (cfg, cosa) => { const c = cfg.cosas[cosa]; return (c && c.nivel) || 0; };
  // las que no van por nivel dicen en `tras` qué hecho de la partida (`p`) las abre
  const condicion = (cfg, cosa) => { const c = cfg.cosas[cosa]; return (c && c.tras) || null; };
  // ¿se ve ya `cosa`? En una partida vieja, todo
  const abierto = (cfg, cosa, p) => {
    const tras = condicion(cfg, cosa);
    return !conPasos(p) || (tras ? !!p[tras] : ganados(p) >= nivelDe(cfg, cosa));
  };
  // la primera cosa ya abierta que aún no se ha estrenado (en orden de nivel), o null. `vistos`: { cosa: true } de las ya estrenadas;
  // `hay(cosa)`: si existe en esta copia del juego (el Perfil y los corazones entre amigos van con su propio flag)
  function estreno(cfg, p, vistos = {}, hay = () => true) {
    if (!conPasos(p)) return null;
    const lista = Object.keys(cfg.cosas).filter(k => abierto(cfg, k, p) && !(vistos && vistos[k]) && hay(k));
    lista.sort((a, b) => nivelDe(cfg, a) - nivelDe(cfg, b));
    return lista.length ? lista[0] : null;
  }
  // lo que Lola dice y regala al estrenar `cosa` (null si se estrena sola, con su ventana o con el primer rescate)
  function regalito(cfg, cosa) {
    const c = cfg.cosas[cosa];
    if (!c || !c.texto) return null;
    return Object.freeze({ texto: c.texto, premio: Object.freeze({ ...(c.regalo || {}) }) });
  }
  // ¿sale ya el botón de `cosa` en el lateral del camino? Abierta (o ya estrenada), sí; cerrada, solo la que se abre la siguiente, con su
  // candado (las del mismo nivel, juntas), para que el camino no llegue cargado de candados (tarea 686, opción A de Arkioner, 13-12-2026).
  // Cuentan las del lateral que salen cerradas (`candado: false`: la que no se enseña hasta abrirse) y existen aquí (`hay`). Lo que no es
  // del lateral, como siempre
  const enLateral = (cfg, k) => cfg.cosas[k].lugar === 'lateral' && cfg.cosas[k].candado !== false;
  function asoma(cfg, p, cosa, vistos = {}, hay = () => true) {
    if (abierto(cfg, cosa, p) || (vistos && vistos[cosa]) || !cfg.cosas[cosa] || !enLateral(cfg, cosa)) return true;
    const cerradas = Object.keys(cfg.cosas).filter(k => enLateral(cfg, k) && hay(k) && !abierto(cfg, k, p) && !(vistos && vistos[k]));
    return nivelDe(cfg, cosa) <= Math.min(...cerradas.map(k => nivelDe(cfg, k)));
  }
  const camino = (p, g, dif) => conPasos(p) && !dif && natural(g);
  // JUGAR en una partida nueva sin estrenar entra directo en el nivel 1
  const directo = p => conPasos(p) && ganados(p) === 0;
  // tras ganar el nivel g, SIGUIENTE entra directo en el siguiente (solo dentro de los `seguidos` primeros y solo si era la primera vez:
  // al ganarlo, el camino ya va por g + 1; si va más allá, repetías un nivel ya pasado y SIGUIENTE vuelve al camino; tarea 104)
  const seguido = (cfg, p, g, dif) => camino(p, g, dif) && g + 1 < cfg.seguidos && ganados(p) <= g + 1;
  // quedarse sin toques (o salir a medias) en el nivel g no cuesta corazón. Solo la primera vez: repetir uno ya ganado es como un
  // nivel normal, para que no se pueda sacar nada gratis de ellos (Pepins, tarea 406)
  const sinCorazon = (cfg, p, g, dif) => camino(p, g, dif) && g < cfg.sinCorazon && g >= ganados(p);
  // la barra de ayudas en el nivel g (los duelos la tienen siempre)
  const verAyudas = (cfg, p, g, nim) => !camino(p, g, 0) || !!nim || g + 1 >= cfg.ayudasDesde;
  // ¿la explicación `k` de Lola espera a un nivel más adelante? (fuera de un nivel del camino, nunca)
  const tutoEspera = (cfg, p, k, g) => camino(p, g, 0) && natural(cfg.tutos[k]) && g + 1 < cfg.tutos[k];
  // ¿el consejo `k` de Lola espera a que lleves más niveles ganados? (tarea 684: un solo globo por nivel en los niveles 1 a 3)
  const despues = (cfg, p, k) => conPasos(p) && natural(cfg.despues[k]) && ganados(p) < cfg.despues[k];
  // ¿la victoria del nivel g es la corta (estrellas, monedas y SIGUIENTE)? En los primeros y solo la primera vez (`nuevo`: esta victoria
  // ha hecho avanzar el camino); repetir uno ya ganado da la completa, con su «A por 3 estrellas» (tarea 684)
  const victoriaCorta = (cfg, p, g, dif, nuevo) => camino(p, g, dif) && g < cfg.victoriaCorta && !!nuevo;
  return { nivelDe, condicion, abierto, asoma, estreno, regalito, directo, seguido, sinCorazon, verAyudas, tutoEspera, despues, victoriaCorta };
})());
if (typeof module !== 'undefined') module.exports = PP_PRIMEROS;

;
// Fans of Pop · INVITAR A CREAR CUENTA (dominio; tarea #155): Pop se juega sin cuenta. Al ganar el nivel 5 Lola invita, con cariño, a guardar el
// progreso; si el jugador dice «más tarde» vuelve a invitar una sola vez en el nivel 10. La cuenta solo es obligatoria para comprar con dinero real.
// Funciones puras y datos congelados: sin reloj, azar, SAVE, red ni dibujo. La tabla está en PP_CFG.cuenta (js/comun/partida/ajustes.js).
// `e` es la situación: { activo: si el flag está abierto y la cuenta funciona, invitado: sin email ni Google, nivel: niveles ganados,
// visto: 0 aún no se invitó, 1 se invitó una vez, 2 ya se recordó }.
'use strict';
const PP_CUENTA = Object.freeze((() => {
  const natural = n => Number.isInteger(n) && n >= 0;
  const nivel = e => (natural(e && e.nivel) ? e.nivel : 0);
  const visto = e => (natural(e && e.visto) ? e.visto : 0);
  const sinCuenta = e => !!(e && e.activo && e.invitado);
  // qué invitación toca ahora: 'primera', 'recuerdo' o null (nada). Nunca a quien ya tiene cuenta
  function invita(cfg, e) {
    if (!sinCuenta(e)) return null;
    if (visto(e) === 0 && nivel(e) >= cfg.primera) return 'primera';
    if (visto(e) === 1 && nivel(e) >= cfg.recuerdo) return 'recuerdo';
    return null;
  }
  // cómo queda `visto` tras enseñar la invitación `motivo`: se enseña una sola vez cada una, diga lo que diga el jugador
  const trasVer = motivo => (motivo === 'primera' ? 1 : 2);
  // comprar con dinero real exige cuenta: a un invitado se le pide antes de nada
  const exigeParaComprar = sinCuenta;
  return { invita, trasVer, exigeParaComprar };
})());
if (typeof module !== 'undefined') module.exports = PP_CUENTA;

;
// Fans of Pop · EL CAMINO CON EL AVANCE POR DIFICULTAD (tarea 809, nodo N4, ADR 402): lo que pregunta el camino a PP_AVANCE.
// · ppAvanceVaPor(m, dif): por qué nivel (desde 0) va ese mundo en esa dificultad; cada una avanza por separado (el camino, la ficha, MI NIVEL, SIGUIENTE).
// · ppAvanceOfrece(m, k): ¿se puede elegir la dificultad k en el mundo m? Ninguna en un mundo cerrado; solo la fácil hasta acabar el tramo de entrada; después, las tres.
//   Con ella, ppDifAbierto y ppPesAbierta (partida.js) deciden si el camino enseña el selector FÁCIL · DIFÍCIL · PESADILLA y qué nivel se puede tocar.
// · ppEsPrimeraVez(g, dif): ¿es la primera vez de ese nivel (amigos atrapados)? El siguiente del fácil de SU mundo.
// · ppAvisoElegirDificultad(): Lola avisa una vez de que ya se puede elegir dificultad (sustituye a los avisos por mundo de antes).
// · ppNivelPorDefecto(): el nivel al que entra ppEntra() sin elegir (JUGAR, ¡A JUGAR!, banner de amigos); el siguiente del fácil del mundo más alto abierto.
'use strict';
const ppAvanceVaPor = (m, dif) => PP_AVANCE.vaPor(ppAvanceEstado(), m, dif === 2 ? 2 : dif ? 1 : 0);   // dif llega como false/true/0/1/2
const ppAvanceOfrece = (m, k) => PP_AVANCE.dificultades(ppAvanceEstado(), ppAvanceCfg(), m).includes(k);
function ppEsPrimeraVez(g, dif) {
  const [m, l] = ppMundoDe(g);
  return PP_AVANCE.primeraVez(ppAvanceEstado(), m, dif || 0, l);
}
// la ventana de Lola: una sola vez, en cuanto el tramo está hecho (ya jugado antes de la 809, al llegar al camino). Devuelve true si ha salido
function ppAvisoElegirDificultad() {
  const avisados = SAVE.modosAvisados || {};
  if (avisados.dificultades || !PP_P || !ppAvanceOfrece(0, 1)) return false;
  SAVE.modosAvisados = { ...avisados, dificultades: 1 };
  ppGuarda();
  const t = ppAbre(`<h2>${tr('¡Ya puedes elegir dificultad!')}</h2>`);
  t.appendChild(ppCompMini('lola', 110));
  const p = document.createElement('p');
  p.className = 'pp-sub';
  p.textContent = tr('En cada mundo abierto puedes jugar FÁCIL, DIFÍCIL o PESADILLA. Cada una lleva su propio camino, y ganar al jefe de cualquiera abre el mundo siguiente.');
  t.appendChild(p);
  t.appendChild(ppBoton(tr('¡ENTENDIDO!'), 'pp-btn', ppCierra));
  return true;
}
// la ficha para entrar sin elegir nivel: el siguiente del fácil del mundo más alto abierto (en su nivel 1 si
// no hay avance; acabado el mundo, su último)
function ppNivelPorDefecto() {
  const m = ppMundoAbierto();
  return PP_AVANCE.inicio(ppAvanceCfg(), m) + Math.min(PP_AVANCE.vaPor(ppAvanceEstado(), m, 0), PP_MUNDOS[m].niveles - 1);
}

;
// Fans of Pop · SALTOS DE LOS AMIGOS (dominio, tarea 494 del tablero): la barra rosa de los amigos que saltan al tablero
// (`fx.salta`: cada cuántos pops saltan). Se llena con cada burbuja reventada y, al llegar, el amigo salta y la barra baja.
// Cada nivel empieza con la barra vacía (Pepins, 01-12-2026, reporte 108: «no puede ser que esté cargada entre niveles»).
// En los tableros grandes de las regiones 2 y 3 hacen falta más pops para saltar (tarea 699, Pepins 09-12-2026, ADR 368): `cada` estira `salta`
// en proporción a los pops que pide el nivel frente a uno medio de la región 1 (`referencia`), para que salten más o menos las mismas veces
// que allí. La región 1 no cambia (sus niveles están fijados y ya cuadran con la curva): `factorDe` da 1 antes de `desdeMundo`.
// Funciones puras: sin SAVE, reloj, azar ni dibujo; la partida (js/comun/partida/partida.js) guarda lo que devuelven.
'use strict';
const PP_SALTOS = Object.freeze({
  referencia: 32,   // los pops (la suma de `need`) de un nivel medio de pop-it de la región 1 (mundos 2 a 10)
  desdeMundo: 10,   // el primer mundo (desde 0) donde se estira: el 11, el primero de la región 2
  // cuánto se estira la barra en un nivel que pide `need` (los golpes de cada burbuja): 1 hasta la referencia; más, en proporción
  factor: need => Math.max(1, (need || []).reduce((a, b) => a + (b > 0 ? b : 0), 0) / PP_SALTOS.referencia),
  // el del nivel `d` (de ppNivel o del generador, con su `mundo` desde 0): 1 en la región 1 o sin mundo
  factorDe: d => (d && d.mundo >= PP_SALTOS.desdeMundo ? PP_SALTOS.factor(d.need) : 1),
  // cada cuántos pops salta en ese nivel uno que salta cada `salta` (entero; con factor 1, el mismo)
  cada: (salta, factor = 1) => Math.round(salta * Math.max(1, factor || 1)),
  // la carga al empezar un nivel: todos a 0, también los que venían a medias del nivel anterior
  alEmpezar: () => ({}),
  // suma `pops` burbujas a la barra de un amigo que salta cada `salta`: la carga nueva y si salta ahora (como mucho una vez por toque)
  suma(carga, pops, salta) {
    const llena = (carga || 0) + pops;
    return llena >= salta ? { carga: llena - salta, salta: true } : { carga: llena, salta: false };
  },
});

;
// Fans of Pop · COMPAÑEROS QUE SE ACTIVAN AL TOCARLOS (dominio, tarea 494 del tablero; Pepins, opción A del boceto de compañeros):
// con la nueva dificultad los amigos ya no actúan solos, se tocan. Cada uno tiene un estado: 'carga' (su barra se llena),
// 'listo' (brilla en dorado y espera tu toque), 'armado' (el Cofre, tras tocarlo, espera tu siguiente toque grande) o 'usado' (ya no
// le queda nada en este nivel). Funciones puras: sin SAVE, reloj, azar ni dibujo; js/comun/partida/pulsar.js guarda lo que devuelven.
'use strict';
const PP_PULSAR = Object.freeze({
  // el estado de todos al empezar un nivel: ninguno guardado (cada uno parte de `nuevo`)
  alEmpezar: () => ({}),
  // qué clase de compañero es según lo que hace (`fx`): 'salta', 'pista' (Lola), 'gratis' (El Becario), 'extra' (Nubecita),
  // 'premio' (el Cofre) o null si no se activa al tocarlo (los de los flags nuevos que no saltan se quedan como están)
  tipoDe(fx) {
    const f = fx || {};
    if (f.salta) return 'salta';
    if (f.combo && f.pista) return 'pista';
    if (f.combo && f.gratis) return 'gratis';
    if (f.extra) return 'extra';
    return f.premio ? 'premio' : null;
  },
  // su estado al empezar el nivel: Nubecita y el Cofre ya vienen listos (una vez por nivel); los demás, a cargar desde 0
  nuevo(fx) {
    const tipo = PP_PULSAR.tipoDe(fx);
    if (!tipo) return null;
    return Object.freeze({ tipo, estado: tipo === 'extra' || tipo === 'premio' ? 'listo' : 'carga', carga: 0 });
  },
  // el que salta suma `pops` burbujas a su barra (`salta`: las que pide); al llenarla queda listo y, mientras lo está, no sigue cargando
  suma(e, salta, pops) {
    if (!e || e.estado !== 'carga') return e;
    const llena = e.carga + pops;
    return llena >= salta ? Object.freeze({ ...e, estado: 'listo', carga: salta }) : Object.freeze({ ...e, carga: llena });
  },
  // Lola y El Becario miran tu combo: con COMBO x`fx.combo` (y cada vez que se repite) quedan listos
  sube(e, fx, combo) {
    if (!e || e.estado !== 'carga' || !(combo > 0) || combo % fx.combo !== 0) return e;
    return Object.freeze({ ...e, estado: 'listo' });
  },
  // tocar su hueco: si está listo, `{ estado, tipo }` con lo que pasa después (los que cargan, vuelven a 0; Nubecita, usada; el Cofre, armado); si no, null
  toca(e) {
    if (!e || e.estado !== 'listo') return null;
    const sigue = e.tipo === 'extra' ? 'usado' : e.tipo === 'premio' ? 'armado' : 'carga';
    return Object.freeze({ tipo: e.tipo, estado: Object.freeze({ ...e, estado: sigue, carga: 0 }) });
  },
  // el Cofre armado y un toque que da premio (`da`: 'vida', 'toque' o null, de PP_HAB.premio): el nuevo estado, usado; si no, null
  premio(e, da) {
    if (!e || e.estado !== 'armado' || !da) return null;
    return Object.freeze({ ...e, estado: 'usado' });
  },
  // ¿Se puede usar solo cuando te quedas sin toques para que no se pierda? Nubecita y El Becario, si están listos
  salva: e => !!e && e.estado === 'listo' && (e.tipo === 'extra' || e.tipo === 'gratis'),
  // lo que se llena la barra (de 0 a 1) o null si no tiene: el que salta, por pops; Lola y El Becario, por combo (null si no hay nivel)
  parte(fx, carga, combo) {
    if (fx.salta) return (carga || 0) / fx.salta;
    return fx.combo && combo !== null && combo !== undefined ? (combo % fx.combo) / fx.combo : null;
  },
  // el rótulo corto del hueco: { texto (clave de tr), armado } o null
  rotulo(e) {
    if (!e) return null;
    if (e.estado === 'listo') return Object.freeze({ texto: '¡TÓCAME!', armado: false });
    return e.estado === 'armado' ? Object.freeze({ texto: '¡ARMADO!', armado: true }) : null;
  },
  // la frase de «cuándo actúa» del bocadillo del equipo: { texto (clave de tr), datos, barra: 'rosa' | 'azul' | null }
  ayuda(e, fx, toque) {
    const f = fx || {}, sin = (texto, datos = {}) => ({ texto, datos, barra: null });
    if (!e) return sin('Sin barra: actúa solo cuando le toca.');
    if (e.estado === 'usado') return sin('Ya lo has usado en este nivel.');
    if (e.estado === 'armado') return sin('Armado: tu siguiente toque de {n} pops o más da +1 corazón.', { n: toque });
    if (e.estado === 'listo') return sin('¡Listo! Tócalo para que actúe.');
    if (e.tipo === 'salta') return { texto: 'La barra rosa se llena con cada pop. Cuando brille, tócalo.', datos: {}, barra: 'rosa' };
    return { texto: 'La barra azul sube con 3 pops o más. Con COMBO x{n} brilla: tócalo.', datos: { n: f.combo }, barra: 'azul' };
  },
  // lo que hace el compañero al tocarlo, para el bocadillo; null si basta lo que ya dice su ficha: { texto (clave de tr), datos }
  hace(tipo, fx) {
    if (tipo === 'pista') return { texto: 'Al tocarla, te marca una burbuja buena.', datos: {} };
    if (tipo === 'gratis') return { texto: 'Al tocarlo, tu siguiente toque no cuenta.', datos: {} };
    return tipo === 'extra' ? { texto: 'Al tocarla, +{n} toque extra. Una vez por nivel.', datos: { n: (fx || {}).extra } } : null;
  },
});

;
// Fans of Pop · COMPAÑEROS QUE SE ACTIVAN AL TOCARLOS (aplicación, tarea 494 del tablero; la nueva dificultad, js/comun/partida/dificultad.js): guarda el estado de
// cada amigo en el nivel (PP_P.pulsar), lo carga con los pops y los combos, y hace lo suyo al tocar su hueco de «Tu equipo». Las reglas
// son de js/comun/partida/pulsar-reglas.js; lo llaman partida.js (ppTrasToque, ppCombosEquipo, ppPremioGordo, ppMiraSinToques), marcador.js (el hueco)
// y equipo-explica.js (el toque del hueco). En pesadilla y duelos nada de esto actúa y todo queda como siempre.
'use strict';
// ¿actúan así en el nivel `d`? Niveles normales y difíciles de pop-it; no en pesadilla, duelos ni la práctica de combos
const ppPulsarActivo = d => !!d && !d.nim && !d.lo && !d.practica;
// el estado de un amigo ahora (si no se ha movido, el de partida de su clase); null si no se activa al tocarlo
const ppPulsarDe = id => (PP_P && PP_P.pulsar && PP_P.pulsar[id]) || PP_PULSAR.nuevo(ppFxDe(id));
function ppPulsarPon(id, e) { PP_P.pulsar = PP_P.pulsar || {}; PP_P.pulsar[id] = e; }
// el aviso de que uno está listo: suena y su hueco empieza a brillar (lo pinta marcador.js)
function ppPulsarAvisa(antes, e) { if (antes && e && antes.estado !== 'listo' && e.estado === 'listo') play('ppPista'); }
// un toque reventó `pops` burbujas: el que salta carga su barra (con el flag cerrado, lo de siempre en js/comun/partida/partida.js)
function ppPulsarCarga(id, pops, fx) {
  const T = PP_P && PP_P.T, mis = typeof PP_MIS_JUEGO !== 'undefined' ? PP_MIS_JUEGO.pasiva(T, id) : null;   // los místicos (tarea 839): js/comun/misticos/misticos-juego.js
  if (mis === 'no') return;
  const antes = ppPulsarDe(id), e = PP_PULSAR.suma(antes, fx.salta, pops);
  ppPulsarPon(id, e); ppPulsarAvisa(antes, e);
  if (e && e.estado === 'listo' && mis === 'solo') PP_MIS_JUEGO.saltaSolo(T, id, k => ppPulsarToca(id, k));   // saltan SOLOS: encima de su hueco va su botón
}
// en un tablero grande los que saltan piden más pops (PP_SALTOS.cada): Lola lo explica la primera vez (tarea 699)
function ppPulsarGrande(d) {
  if (ppPulsarActivo(d) && PP_SALTOS.factorDe(d) >= 1.5 && ppEquipoNivel(d).some(id => ppFxDe(id).salta)) ppTutorial('saltosGrande');
}
// tu combo ha subido: Lola y El Becario pueden quedar listos
function ppPulsarCombo(T) {
  for (const id of ppEquipoNivel(T.d)) {
    const fx = ppFxDe(id); if (!fx.combo) continue;
    const antes = ppPulsarDe(id), e = PP_PULSAR.sube(antes, fx, T.combo);
    ppPulsarPon(id, e); ppPulsarAvisa(antes, e);
  }
}
// lo que hace cada uno al tocarlo (`k`: su hueco, de donde salta el que salta)
const PP_PULSAR_HACE = Object.freeze({
  salta: (T, id, k, fx) => ppSaltaSlime(id, k, fx.golpes),
  pista: (T, id) => { ppPista(T); if (T.pista !== null) { PP_FX.pista = 0.6; ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); play('ppPista'); } },
  gratis: (T, id, k, fx) => { T.gratis += fx.gratis; ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('Siguiente toque gratis'), null, 'abajo', '#3a8ee6'); play('ppPista'); },
  extra: (T, id, k, fx) => { T.limite += fx.extra; ppFxHabilidad(id); ppFlota(tr('+{n} toques extra', { n: fx.extra }), null, 'medio', '#ff8a2a'); play('ppPista'); },
  premio: (T, id) => { ppFxHabilidad(id); ppFlota(tr('¡Premio armado!'), null, 'abajo', '#ff8a2a'); play('ppPista'); },
});
// tocar el hueco `k` (el compañero `id`): si estaba listo, hace lo suyo y devuelve true; si no, false y el toque abre su explicación
function ppPulsarToca(id, k) {
  const T = PP_P && PP_P.T, e = ppPulsarDe(id), r = PP_PULSAR.toca(e);
  if (!T || T.hecho || T.parado || !ppPulsarActivo(T.d) || !r) return false;
  if (r.tipo === 'pista' && T.pista !== null) { PP_FX.pista = 0.6; return true; }   // ya hay una marcada: se enseña y no se gasta
  ppPulsarPon(id, r.estado);
  PP_PULSAR_HACE[r.tipo](T, id, k, ppFxDe(id));
  return true;
}
// el premio del Cofre: si estaba armado y este toque lo da, se gasta y vale (true); si no, nada
function ppPulsarPremio(id, da) {
  const e = PP_PULSAR.premio(ppPulsarDe(id), da);
  if (e) ppPulsarPon(id, e);
  return !!e;
}
// te quedas sin toques con Nubecita o El Becario listos: se usan solos para que no se pierdan (true si uno te ha salvado)
function ppPulsarSalva(T) {
  if (!ppPulsarActivo(T.d)) return false;
  const eq = ppEquipoNivel(T.d), k = eq.findIndex(id => id && PP_PULSAR.salva(ppPulsarDe(id)));
  return k >= 0 && ppPulsarToca(eq[k], k);
}
// lo que se llena la barra del hueco de `id` (marcador.js): la de los pops de siempre o, con el flag, la del estado de ahora
function ppPulsarParte(P, id, fx) {
  if (P.T && P.T.lo) return null;
  const e = ppPulsarActivo(P.T && P.T.d) ? ppPulsarDe(id) : null;
  return PP_PULSAR.parte(fx, e ? e.carga : P.carga[id], P.T ? P.T.combo : null);
}
// el latido del que está listo (0 a 1): su hueco brilla en dorado y bota
const ppPulsarLatido = (id, t) => {
  const e = PP_P && PP_P.T && ppPulsarActivo(PP_P.T.d) ? ppPulsarDe(id) : null;
  return e && e.estado === 'listo' ? Math.abs(Math.sin(t * 5)) : 0;
};
// el rótulo corto en el hueco (en el lugar de la barra); true si se ha pintado
function ppPulsarRotulo(c, id, x, y) {
  const r = PP_P && PP_P.T && ppPulsarActivo(PP_P.T.d) ? PP_PULSAR.rotulo(ppPulsarDe(id)) : null;
  if (!r) return false;
  c.fillStyle = r.armado ? '#ff8a2a' : '#ffd64a'; c.beginPath(); c.roundRect(x - 40, y + 28, 80, 20, 10); c.fill();
  c.lineWidth = 2; c.strokeStyle = '#1a1030'; c.stroke();
  ppTextoCabe(c, tr(r.texto), x, y + 39, 15, 72, '#3a2400', r.armado ? '#ff8a2a' : '#ffd64a');
  return true;
}
// la frase del bocadillo de equipo-explica.js con el flag: { texto, datos, barra, hace } o null si no vale en este nivel
function ppPulsarAyuda(id, T) {
  if (!ppPulsarActivo(T.d)) return null;
  const e = ppPulsarDe(id), fx = ppFxNivel(id);
  return { ...PP_PULSAR.ayuda(e, fx, Math.max(PP_CFG.cofrePops.toque, PP_CFG.cofrePops.vida - (fx.premioAntes || 0))), hace: e ? PP_PULSAR.hace(e.tipo, fx) : null };
}

;
// Fans of Pop · TRAMOS, las reglas (dominio puro, tarea 545, ADR 289): qué tramo es un nivel del camino, cuánto margen (y cuántos toques) sobró al ganarlo, cuántas burbujas quedaban al perderlo, qué medidas
// se mandan y cuándo algo es «raro». Sin SAVE, reloj, azar, flag ni DOM: lo que devuelve lo manda js/comun/partida/tramos-juego.js a TRAMOS (core/js/sistema/tramos.js).
// El tramo es el número del nivel como lo ve el jugador (desde 1): `n<N>` normal, `d<N>` difícil y `p<N>` pesadilla (SAVE.mejor usa las mismas letras, pero desde 0).
// El duelo por un compañero escondido va aparte, por la rareza del compañero (que es lo que fija su dificultad): `ayudante-comun`, `-raro`, `-epico`, `-legendario`,
// con el nivel donde salió como medida `nivel` (Arkioner, 8-12: «hay que ver los niveles de ayudantes separados de su nivel»).
'use strict';
const PP_TRAMOS_R = Object.freeze((() => {
  const finito = n => typeof n === 'number' && isFinite(n);
  const PREFIJO = Object.freeze(['n', 'd', 'p']);   // por dificultad: 0 normal, 1 difícil, 2 pesadilla
  const RAREZA = Object.freeze({ c: 'comun', r: 'raro', e: 'epico', l: 'legendario' });   // las de PP_COMP.RAREZAS, sin tildes (el tramo es ^[a-z0-9_.-]+$)
  const delCamino = d => Number.isInteger(d.g) && d.g >= 0;
  // el tramo de un nivel `d`, o null si no cuenta (la práctica de combos `practica`, un nivel sin número o un duelo sorpresa sin rareza conocida)
  function tramoDe(d) {
    if (!d || d.practica || !delCamino(d)) return null;
    if (d.esc) return RAREZA[d.esc.rar] ? 'ayudante-' + RAREZA[d.esc.rar] : null;   // el duelo sorpresa: aparte de su nivel
    return PREFIJO[d.dif || 0] + (d.g + 1);   // contado desde 1, como lo ve el jugador (en SAVE.mejor la clave va desde 0)
  }
  // lo que un duelo sorpresa manda además: el nivel donde salió y si era por un repetido
  const extraDe = d => (d && d.esc && delCamino(d) ? { nivel: d.g + 1, repetido: d.esc.repetido ? 1 : 0 } : {});
  // la clave del nivel en SAVE.mejor: el número desde 0, con 'd' delante en difícil y 'p' en pesadilla (la normal va sin letra)
  const claveMejor = d => ['', 'd', 'p'][d.dif || 0] + d.g;
  // si el nivel ya estaba ganado antes de empezar este intento (un duelo sorpresa nunca: es otro tramo)
  const yaGanado = (d, mejor) => !!d && !d.esc && !!mejor && typeof mejor === 'object' && claveMejor(d) in mejor;
  // los toques que sobraron entre los del nivel (0..1, con tres decimales); null si no hay cuenta que hacer (duelos por turnos: sin límite de toques)
  function margen(limite, toques) {
    if (!finito(limite) || !finito(toques) || limite <= 0) return null;
    const m = (limite - toques) / limite;
    return Math.round(Math.max(0, Math.min(1, m)) * 1000) / 1000;
  }
  // los toques que sobraron al ganar, en número (los que sale a pagar la fiesta de toques); null sin cuenta que hacer
  const sobran = (limite, toques) => (finito(limite) && finito(toques) && limite > 0 ? Math.max(0, Math.floor(limite - toques)) : null);
  // las burbujas que quedaban por reventar (levantadas y dentro del tablero) al perder; null sin tablero
  function quedan(up, mask) {
    if (!up || !mask || typeof up.length !== 'number') return null;
    let q = 0; for (let i = 0; i < up.length; i++) if (mask[i] && up[i]) q++;
    return q;
  }
  const entero = n => Number.isInteger(n) && n >= 0;
  // las medidas de un intento: solo lo que vale y con nombres del contrato (`^[a-z_]{1,24}$`, números)
  function medidas(dato) {
    const o = dato || {}, m = {};
    if (finito(o.estrellas) && o.estrellas >= 0) m.estrellas = o.estrellas;
    if (o.saltoJefe) m.salto_jefe = 1;
    if (o.siguio) m.siguio = 1;
    if (o.repite) m.repite = 1;   // el nivel ya estaba ganado: el intento no cuenta como primero
    if (Number.isInteger(o.nivel) && o.nivel > 0) m.nivel = o.nivel;   // duelo sorpresa: el nivel donde salió
    if (o.repetido) m.repetido = 1;
    if (entero(o.sobran)) m.sobran = o.sobran;   // al ganar: toques que sobraron (Arkioner, 8-12)
    if (entero(o.quedan)) m.quedan = o.quedan;   // al perder: burbujas que quedaban por reventar
    return m;
  }
  // lo que nunca debería pasar al ganar: más toques gastados que los del nivel (el nombre que se manda, o null)
  const raroAlGanar = (limite, toques) => (finito(limite) && finito(toques) && toques > limite ? 'toques_pasados' : null);
  return { tramoDe, extraDe, claveMejor, yaGanado, margen, sobran, quedan, medidas, raroAlGanar };
})());

;
// Fans of Pop · TRAMOS, el enganche (aplicación, tarea 545, ADR 289; grifo `pop-tramos`): manda a TRAMOS (core/js/sistema/tramos.js) cómo acaba cada intento de
// un nivel del camino, para el tablero de monitorización. Las reglas (qué tramo, qué margen, qué medidas) son de js/comun/partida/tramos-reglas.js.
// Lo llaman partida.js (ppEntraEn: empieza; ppSalaHecha: gana; ppTrasToque, ppSinToques y ppSalNivel: pierde y abandona), nimnivel.js (ppNimFin: pierde)
// potenciadores.js (ppNimDeshacer: sigue) y escondidos-duelo.js (el duelo sorpresa: descarta el nivel al ir al duelo; gana y pierde el duelo, su propio tramo). Con el grifo cerrado no hace nada. Un intento se manda UNA sola vez: lo que llega después de su fin se ignora.
// «Seguir» (anuncio o perlas al quedarte sin toques) no cierra el intento: sigue abierto y, si ganas, se manda ganado con `siguio: 1`; perdido solo sale cuando
// de verdad terminas (Rendirse, sin corazones). Excepción: en un duelo por turnos perder es inmediato y DESHACER Y SEGUIR abre un intento nuevo (con `siguio: 1`).
// Si un intento queda abierto y entras en otro nivel por un camino que no avisó (panel DEV, atrás del navegador), el viejo se manda como abandonado.
'use strict';
const PP_TRAMOS_PARTIDA = (() => {
  const FLAG = 'pop-tramos', DESCRIPCION = 'Mandar cómo acaba cada nivel para el tablero de monitorización';
  let configurado = false, abierto = null;   // abierto: el intento de la partida en curso, si aún no ha acabado
  const activo = () => typeof NUCLEO !== 'undefined' && NUCLEO.grifo(FLAG, 'Pop: ' + DESCRIPCION, true);
  function prepara() {
    if (!configurado) { TRAMOS.configurar({ juego: 'pop', grifo: FLAG, abiertoSinFila: true, descripcion: 'Pop: ' + DESCRIPCION }); configurado = true; }
  }
  function abre(T, tramo, siguio, repite) {
    prepara();
    const intento = { tramo, h: TRAMOS.empieza(tramo), fin: false, siguio: siguio ? 1 : 0, repite: repite ? 1 : 0, extra: (T.d && PP_TRAMOS_R.extraDe(T.d)) || {} };
    T.tramo = abierto = intento;
  }
  // el cierre único: manda `resultado` si el intento sigue abierto; devuelve si lo mandó
  function cierra(T, resultado, margen, extra) {
    const i = T && T.tramo;
    if (!i || i.fin) return false;
    i.fin = true; if (abierto === i) abierto = null;
    TRAMOS.fin(i.h, resultado, { margen, medidas: PP_TRAMOS_R.medidas(Object.assign({ siguio: i.siguio, repite: i.repite }, i.extra, extra)) });
    return true;
  }
  // al entrar en un nivel (ppEntraEn, js/comun/partida/partida.js): abre el intento de su tramo (null si no es del camino o el grifo está cerrado)
  function empieza(T) {
    if (abierto && !abierto.fin) cierra({ tramo: abierto }, 'abandonado', null);   // el anterior se dejó sin avisar
    const tramo = activo() ? PP_TRAMOS_R.tramoDe(T.d) : null;
    T.tramo = null;
    if (tramo) abre(T, tramo, false, typeof SAVE !== 'undefined' && PP_TRAMOS_R.yaGanado(T.d, SAVE.mejor));   // repite: el nivel ya estaba ganado, no es un primer intento
  }
  // nivel limpiado (ppSalaHecha): ganado con el margen que sobró; `saltado`: era un jefe pendiente que se había saltado con perlas
  function gana(T, saltado) {
    const i = T.tramo; if (!i || i.fin) return;
    const raro = PP_TRAMOS_R.raroAlGanar(T.limite, T.toques);
    if (raro) TRAMOS.raro(raro, 'tramo ' + i.tramo + ': ' + T.toques + ' de ' + T.limite);
    cierra(T, 'ganado', T.nim ? null : PP_TRAMOS_R.margen(T.limite, T.toques), { estrellas: T.estrellas, saltoJefe: saltado, sobran: T.nim ? null : PP_TRAMOS_R.sobran(T.limite, T.toques) });
  }
  // sin toques de verdad, sin corazones o duelo perdido; con las burbujas que quedaban por reventar (no en un duelo por turnos)
  const pierde = T => cierra(T, 'perdido', null, { quedan: T && !T.nim ? PP_TRAMOS_R.quedan(T.up, T.mask) : null });
  const abandona = T => cierra(T, 'abandonado', null);   // salir a medias
  // el intento se cierra sin mandar nada ni subir el contador (el jugador no llegó a tocar nada)
  function descarta(T) { const i = T && T.tramo; if (i && !i.fin) { i.fin = true; if (abierto === i) abierto = null; TRAMOS.descarta(i.h); } }
  // salir del nivel (ppSalNivel): abandonado solo si el jugador estaba dentro (SAVE.dentro); si no tocó nada, el intento se descarta
  const sal = T => (typeof SAVE !== 'undefined' && SAVE.dentro ? abandona(T) : descarta(T));
  // seguir tras perder en un duelo por turnos (DESHACER Y SEGUIR): un intento nuevo del mismo tramo
  function sigue(T) { if (T && T.tramo && T.tramo.fin) abre(T, T.tramo.tramo, true, T.tramo.repite); }
  // el intento ha pedido seguir con toques de más (anuncio o perlas): sigue abierto y se apunta
  function siguio(T) { if (T && T.tramo && !T.tramo.fin) T.tramo.siguio = 1; }
  return Object.freeze({ empieza, gana, pierde, abandona, descarta, sal, sigue, siguio });
})();

;
// Fans of Pop · PARTIDA: el camino por los MUNDOS (js/comun/mundos/niveles.js), nivel a nivel, y el MODO DIFÍCIL de cada mundo ya ganado.
// Entrar en un nivel, el equipo de amigos (slimes) de cada nivel, las estrellas, ganar o perder, el paso de un mundo al siguiente y el
// guardado del camino para seguir otro día. El toque y lo que hacen los amigos en el tablero (combos, premios, saltos) están en
// js/comun/partida/toque.js. Los corazones, las monedas y los cofres están en js/comun/tienda/monedero.js.
// Se puede repetir cualquier nivel ya pasado para sacar más estrellas (los amigos solo se rescatan la primera vez).
// Las pantallas (pantallas.js) y el dibujo (pintar.js) leen de PP_P.
'use strict';
let PP_P = null;
function ppNuevaRuta() {
  PP_P = { v: 2, equipo: [], carga: {}, estrellas: 0, est: [], nivel: 0, pendientes: [], fac: {}, abierto: 0, dif: {}, estD: {}, pes: {}, estP: {}, salas: 0, T: null, tipo: null, rescatados: [], fin: null };
  SAVE.partidas++; ppGuardaCamino();
}
// el camino se guarda entero (sin el tablero abierto) cada vez que cambia: al volver, se sigue en el mismo nivel
function ppGuardaCamino() {
  if (!PP_P) return;
  const { T, ...resto } = PP_P;
  SAVE.run = PP_P.fin ? null : JSON.parse(JSON.stringify(resto));
  ppGuarda();
}
// los caminos de antes de los mundos (sin v: 2) no valen: se empieza de nuevo
function ppSigueCamino() { if (!SAVE.run || SAVE.run.v !== 2) return false; PP_P = Object.assign({ T: null, dif: {}, estD: {}, pes: {}, estP: {}, pendientes: [] }, JSON.parse(JSON.stringify(SAVE.run))); PP_P = PP_AVANCE.migra(PP_P, ppAvanceCfg()); return true; }   // la migración solo añade (js/comun/partida/avance-juego.js)
// --- el jefe PENDIENTE (tarea #95, js/comun/camino/saltar-jefe.js): PP_P.pendientes = mundos cuyo jefe se saltó pagando perlas; el camino ya va por delante ---
const ppPendiente = m => PP_SALTO.esPendiente(PP_P.pendientes, m);
// --- el modo difícil: se abre al ganar al jefe (PP_P.dif[m] = niveles pasados); todo mundo abierto ofrece las tres tras el tramo ---
const ppDifAbierto = m => ppAvanceOfrece(m, 1);
// por qué nivel (desde 0) va el camino de ese mundo y modo; el avance de ese modo (avance-camino.js)
const ppVaPor = (m, dif) => ppAvanceVaPor(m, dif);
// la PESADILLA se abre al ganar su difícil entero (mundos/niveles.js, ppNivelPesadilla)
const ppPesAbierta = m => ppAvanceOfrece(m, 2);
const ppEstDe = dif => (dif === 2 ? (PP_P.estP = PP_P.estP || {}) : dif ? PP_P.estD : PP_P.est);   // el récord de estrellas de ese modo
// el mundo del camino ahora; sin partida abierta, el guardado o el primero
const ppMundoActual = () => ppMundoAbierto();   // js/comun/partida/avance-juego.js: el más alto abierto en cualquier dificultad (tarea 809)
// el equipo que ayuda en el nivel `d`: el de su modo (js/comun/coleccion/coleccion-juego.js, tarea #142)
// (en una práctica guiada, nadie: ni premios, ni habilidades, ni carga de saltos; js/comun/practicas/practica-juego.js. Tampoco en el jefe
// que es el tutorial del duelo, js/comun/nim/primer-jefe.js)
// Con el equipo aún cerrado (antes del jefe del Jardín) tampoco actúa nadie (tarea 1046)
const ppEquipoNivel = d => (!ppPrimerosVe('equipo') || (d && (d.practica || PP_PRIMER_JEFE.es(d))) ? [] : ppEquipoDe(ppModoDeNivel(d)));
// lo del equipo que cuenta al crear el tablero del nivel `d` (`equipo`: los del camino, que no salen atrapados)
function ppFx(d) {
  const fx = { pista: 0, equipo: ppEquipoNivel(d) };
  if (!ppPulsarActivo(d)) for (const id of ppEquipoNivel(d)) if (ppFxDe(id).pista) fx.pista += ppFxDe(id).pista;   // con la nueva dificultad, Lola marca al tocarla
  // atrapados: los de rescate que aún no tienes (tarea #142); en el hueco de copia, uno que ya tienes (PP_RESCATES)
  fx.atrapables = PP_COLE.atrapables(ppCole());
  fx.copia = PP_COLE.deCofre(ppCole(), ppAzar(7919 + d.g)) || null;
  return fx;
}
// ¿está en el equipo que ayuda en el nivel que se juega ahora?
const ppEnEquipo = id => !!PP_P && ppEquipoNivel(PP_P.T && PP_P.T.d).includes(id);
// entrar en un nivel (`g` global; sin nada, el siguiente del camino normal); sin corazones no se entra
function ppEntra(g = ppNivelPorDefecto(), dif = false) {
  if (g >= PP_TOTAL_NIVELES) return;
  const base = ppNivel(g, dif), primera = ppEsPrimeraVez(g, dif);
  if (!ppHayCorazon() && !PP_PRIMER_JEFE.es(base)) { ppVentanaSinCorazones(); return; }   // el jefe tutorial no cuesta corazón: se entra sin ellos
  const d = primera || !base.amigos ? base : Object.assign({}, base, { amigos: 0 });   // repitiendo, ya no hay amigos atrapados
  const titulo = ppTituloNivel(d, g, dif);
  if (PP_PRACTICA.antes(d, () => ppEntraEn(d, titulo))) return;   // si toca, una práctica guiada antes: la de combos o una de las nuevas (js/comun/practicas/practica-juego.js)
  ppEntraEn(d, titulo);
}
// entra en el tablero del nivel `d` (del camino o del duelo por un compañero escondido, coleccion/escondidos-duelo.js)
function ppEntraEn(d, titulo) {
  d = PP_DM.asaltoDe(d);   // el jefazo con el primer asalto ganado: el segundo (js/comun/nim/duelo-manias-juego.js)
  const dibujos = PP_CARGA.deMundo(d.mundo);   // la entrada de todos los caminos (mapa, JUGAR, SIGUIENTE, saltar jefe, panel DEV, escondidos): sus dibujos primero
  if (PP_CORTINILLA.salePara(d)) dibujos.push(...PP_CARGA.deFondos(ppCortFondos(d)));   // la cortinilla VS pinta el panel de perfil del rival y el tuyo: solo sus dos fondos
  if (PP_CARGA.espera(dibujos, () => ppEntraEn(d, titulo))) return;
  const dif = d.dif;
  ppLolaDejaCamino();   // lo que Lola decía del camino no se cuela en el nivel (tarea 1085)
  ppCortCancela();
  d = PP_PRIMER_JEFE.marca(d);   // el primer jefe de fácil sin ganar: el tutorial del duelo (d.guiado)
  PP_P.tipo = d.jefe ? 'jefe' : 'sala';
  PP_P.carga = PP_SALTOS.alEmpezar();   // la barra rosa de los amigos que saltan empieza vacía en cada nivel (tarea 494)
  PP_P.pulsar = PP_PULSAR.alEmpezar();   // nueva dificultad: el estado de cada amigo en este nivel (js/comun/partida/pulsar.js)
  // en PESADILLA los amigos descansan (Daniel, 31-10-2026: «con los ayudantes es muy fácil»): ni pista de Lola, ni saltos, ni toques extra
  const T = PP_P.T = ppNuevoTablero(d, d.lo ? { pista: 0, equipo: ppEquipoNivel(d) } : ppFx(d));
  T.titulo = titulo;
  PP_TRAMOS_PARTIDA.empieza(T);   // el intento de este nivel del camino, para la monitorización (js/comun/partida/tramos-juego.js)
  PP_ZOOM.empieza(T);   // 7x7 o más: el tablero entero y el zoom con los dedos (js/comun/zoom/zoom-tablero.js)
  ppEscEntra(T, d);   // a veces una burbuja brilla y trae un compañero escondido (js/comun/coleccion/escondidos-juego.js)
  PP_PRIMER_JEFE.empieza(T);
  if (d.nim) ppNimEmpieza(T);   // jefe, o nivel difícil fuera de fácil: duelo por turnos contra el rival del mundo (js/comun/nim/nimnivel.js)
  else ppMargenAlEmpezar(T, d);
  ppHabEntraNivel(T, d);   // lo que hacen al empezar los compañeros de Niveles y de Pesadilla (js/habilidades-*.js)
  if (ppPulsarActivo(d)) T.marcas = null;   // con la nueva dificultad, Lola no marca sola ni de más: marca al tocarla
  PP_AYUDA.modo = null;
  const manita = !dif && !d.nim && ((d.mundo === 0 && d.l <= 2) || (!!d.mec && d.l === 1));   // en los dos primeros niveles la manita señala qué tocar
  if (manita) { T.mano = true; T.pista = [...T.sol][0]; }
  ppCortinillaSi(T, d, dif, manita);   // antes de pintar la sala: así ni Lola ni las ayudas se adelantan a la cortinilla
  ppIrA('sala');
  ppFxEntraSala(T);
  ppBarraAyudas();
  if (d.lo && !d.practica && ppHabDescansan()) ppFlota(tr('En Pesadilla tus amigos descansan'), null, 'medio', '#ff8a8a');
  if (T.extra) ppFlota(tr('+{n} toques extra', { n: T.extra }), null, 'medio', '#ff8a2a');
  if (!PP_CORTINILLA.salePara(d)) ppEmpiezaNivel(T, d, dif, manita);
}
const ppTituloNivel = (d, g, dif) => (d.jefe ? tr('¡Nivel jefe!') : tr('Nivel {n}', { n: g + 1 })) + (dif === 2 ? ' · ' + tr('Pesadilla') : dif ? ' · ' + tr('Difícil') : '');
// la racha de victorias y Nubecita dan toques de margen al empezar un nivel de pop-it (js/comun/pase/pase.js, PP_SLIMES); en pesadilla, no
// la racha, nunca por encima del tope de hoy (una partida vieja puede guardar 3 de cuando el tope era 3: tarea #353)
const ppRachaToques = () => Math.min(SAVE.racha || 0, PP_CFG.racha.max);
function ppMargenAlEmpezar(T, d) {
  if (d.practica) return;   // una práctica guiada va con los toques justos de su guion: ni racha ni Nubecita (tarea 1005)
  const extra = ppRachaToques() + (ppEnEquipo('nubecita') && !ppPulsarActivo(d) ? ppFxDe('nubecita').extra : 0);   // con la nueva dificultad, Nubecita se toca
  if (extra && !d.tutorial && !d.lo) { T.limite += extra; T.extra = extra; }
}
// un nivel con duelo abre con su cortinilla (ADR 098): el nivel espera a que se pulse su botón ¡A JUGAR! (ADR 100)
function ppCortinillaSi(T, d, dif, manita) {
  if (PP_CORTINILLA.salePara(d)) ppCortEmpieza(d, () => ppEmpiezaNivel(T, d, dif, manita));
}
// lo que pasa al empezar de verdad un nivel (tras la cortinilla del jefe, si la hay)
function ppEmpiezaNivel(T, d, dif, manita) {
  if (!PP_P || PP_P.T !== T) return;   // saliste del nivel durante la cortinilla
  ppBarraAyudas();   // las ayudas esperaban a que se quitara la cortinilla
  ppAntesDeEmpezar(T);   // tras fallar este nivel, se ofrece +3 toques (js/comun/tienda/potenciadores.js)
  if (T.pista !== null && !manita) { ppFxHabilidad('lola'); PP_ATAQUE_FX.luce('lola'); }   // luce: su ataque, solo se ve (js/comun/ataques/ataques-fx.js)
  if (d.mec) ppTutorialesMecanica(d);   // primero la bola, el carrusel o la tetera: es lo que hay que entender (mecanicas-partida.js)
  ppTutorialesCamino(d, dif);
  ppTutorialesNivel(d);
  if (T.nim && T.nim.turno === 'espera') ppHabNimPrevia(T);   // Pellizco y Saque de los compañeros de duelo (js/comun/nim/habilidades-duelo.js)
  if (!PP_LOLA.actual && PP_LOLA.cola.length) ppLolaSiguiente();   // lo que esperó a la cortinilla
  ppLolaMomento();   // si no ha dicho nada, uno de los consejos que esperaban (js/comun/pantallas/lola.js)
}
// lo que explica Lola: el principio de cada mundo, los primeros niveles, el primer difícil y la primera pesadilla
function ppTutorialesCamino(d, dif) {
  if (d.practica) return;   // una práctica guiada trae su propia Lola (practicas/practica-juego.js): ni modoPesadilla, ni despedidos, ni la regla de la pesadilla (segunda manita)
  if (!dif && d.mundo === 0 && d.l <= 3) ppTutorial('w1n' + d.l);
  if (!dif && d.mundo > 0 && d.l === 1) ppTutorial('w' + (d.mundo + 1) + 'n1');
  if (dif === 2) ppTutorial('modoPesadilla'); else if (dif) ppTutorial('modoDificil');
  if (dif === 2) PP_PES_LOLA.explica(PP_P.T, d);   // la regla propia de esa Pesadilla del Valle (js/comun/mundos/pesadilla-lola.js, tarea 574)
  if (dif === 2 && ppHabDescansan()) ppTutorial('despedidos');
}
// lo que explica Lola de los combos: la explicación entera, pasados los tres primeros niveles del mundo 1 (sale al empezar un nivel:
// ppTutorialesNivel); antes, o en un duelo, la frase corta tras el primer x2
const ppComboExplica = d => !d.nim && (d.mundo > 0 || d.l > 3);
// y según el nivel: primer duelo, jefe, equipo, monedas
function ppTutorialesNivel(d) {
  if (d.practica) return;   // una práctica guiada trae su propia Lola; estos salen al entrar en el nivel de verdad
  if (d.guiado) { PP_PRIMER_JEFE.tutoriales(PP_P.T); return; }   // el jefe tutorial: solo sus frases
  ppPulsarGrande(d);   // tarea 699
  const regla = d.nim && d.nim.regla;   // duelos nuevos (nim/duelo-cruz.js): su regla y la barra; el truco de las filas, solo en filas
  if (d.nim && d.nim.mania && d.nim.mania !== 'nada') ppTutorial('mania_' + d.nim.mania);   // la manía del jefe va primero (tarea 152)
  if (d.nim && d.nim.diagonal) ppTutorial('diagonal');
  if (regla === 'tramo') ppTutorial('dueloTramo'); else if (regla === 'cruz') ppTutorial('dueloCruz');
  if (d.nim && (!regla || regla === 'filas')) { ppTutorial('nimNivel'); ppTutorial('trucoNim'); }   // su texto es el de las filas
  if (regla) ppTutorial('dueloBarra');
  if (d.jefe) ppTutorial('jefe');
  if (ppPrimerosVe('equipo') && ppEquipoNivel(d).length) ppTutorial('amigo');
  if (ppComboExplica(d)) ppTutorial('combos');   // tarea 396
  ppExplicaTutorial(d); ppTutorialesEquipoR3(d);   // el equipo (coleccion/equipo-explica.js) y los escondidos r3 (mundos/habilidades-niveles.js)
  if (SAVE.monedas > 0) ppTutorial('monedas');
  if (PP_P && PP_P.T && PP_ZOOM.activo(PP_P.T.n)) ppTutorial('zoom');   // tarea 571: el zoom con los dedos de los tableros de 7x7 o más
}
// el camino solo avanza si era el siguiente nivel de esa dificultad; `saltado`: era un jefe pendiente (saltar-jefe-juego.js): cuenta como nuevo, el camino ya iba por delante
function ppAvanzaCamino(d, g) {
  return ppAvanceGana(d, g);   // la pieza PP_AVANCE manda (js/comun/partida/avance-juego.js)
}
function ppSalaHecha() {
  const T = PP_P.T, d = T.d, g = d.g; play('ppSala');
  T.estrellas = ppEstrellas(T);
  if (d.evento) { ppEventoHecha(T); return; }   // un nivel del Mundo de Nieve: solo copos (js/comun/evento/evento-juego.js)
  const est = ppEstDe(d.dif), antes = est[g] || 0;
  est[g] = Math.max(antes, T.estrellas); PP_P.estrellas += Math.max(0, T.estrellas - antes);
  T.premio = ppPremioNivel(ppPrefijo(d.dif) + g, T.estrellas, d.jefe, d.dif === 2 ? 3 : d.dif ? 2 : 1, d.mundo);   // difícil, el doble; pesadilla, el triple
  PP_DORADO.alGanar(T);   // el nivel dorado sorpresa: el doble (js/comun/camino/dorado-juego.js, tarea 966)
  ppFiestaAlPremio(T);   // las monedas de los toques sobrantes (js/comun/victoria/victoria-fiesta.js)
  ppHabAlGanar(T);   // Limpieza y Hucha: monedas de más (js/comun/mundos/habilidades-niveles.js)
  T.intento = ((SAVE.fallos || {})[ppClaveNivel(d)] || 0) + 1;   // para la pantalla de victoria (js/comun/victoria/pantalla-victoria.js)
  ppBorraFallos(d); ppBarraAyudas(); setTimeout(ppSubeMarcas, 1500);   // estrellas al ranking mundial (js/comun/amigos/ranking.js)
  const presos = Object.values(T.slimes);
  const { nuevo, saltado, abre } = ppAvanzaCamino(d, g);
  PP_TRAMOS_PARTIDA.gana(T, saltado);   // js/comun/partida/tramos-juego.js
  ppGuardaCamino();
  T.feria = ppFeriaGana(T.estrellas, d.jefe, ppHabTickets(T));   // tickets de la Feria del finde: toda victoria, nueva o repetida (js/comun/feria/feria-pantalla.js); el Feriante, uno más
  T.pase = ppPaseGana(nuevo, T.estrellas, T.feria ? T.feria.n : 0);   // puntos por toda victoria y sus tickets (js/comun/pase/pase-nuevo.js)
  T.carrera = PP_CARRERA_JUEGO.gana(d);   // carrera de globos (tarea 125)
  ppRetosAlGanar(T);   // los retos del mundo y su sello (js/comun/retos/retos-juego.js)
  T.antes = { racha: SAVE.racha || 0, hucha: SAVE.hucha || 0, nuevo };   // la pantalla de victoria enseña lo que suman la racha y la hucha
  if (nuevo) ppPremiosCandy(d, T.estrellas);   // racha, hucha y puntos del pase (js/comun/pase/pase.js y js/comun/tienda/ofertas.js)
  ppViasAlGanar(T, nuevo, presos);   // rescate, cofre, jefe y duelos dan compañeros (js/comun/coleccion/companeros-vias.js)
  if (ppVentanaJefe(d, nuevo, abre)) return;
  if (!presos.length) { ppVentanaSalaHecha(); return; }
  play('ppRescate');
  if (T.rescates) ppVentanaRescateCole(T.rescates); else ppVentanaRescate(presos);   // ya están en la colección
}
// la ventana del jefe ganado; devuelve si salió. Sale si este jefe abre un mundo (`abre`, en cualquier dificultad), o si es el jefe fácil del último
// mundo del juego (¡Pronto llegan más mundos!), o si con él toca el final de una región (solo con una victoria fácil, ppHistoriaFinal)
function ppVentanaJefe(d, nuevo, abre) {
  if (!nuevo || !d.jefe) return false;
  if (abre === null && (d.dif || !ppVentanaJefeToca(d))) return false;
  play('ppVictoria');
  ppVentanaMundoAbre(abre, d.dif);
  return true;
}
const ppVentanaJefeToca = d => d.mundo + 1 >= PP_MUNDOS.length || ppHistoriaFinal(0) !== '';
// un amigo se une al equipo (si está lleno, `fuera` es el que se va)
function ppRecluta(id, fuera) {
  if (fuera) { PP_P.equipo = PP_P.equipo.filter(k => k !== fuera); delete PP_P.carga[fuera]; }
  if (PP_P.equipo.length >= ppHuecos()) return false;
  PP_P.equipo.push(id); PP_P.rescatados.push(id); PP_P.carga[id] = 0;
  SAVE.vistos[id] = true; ppGuardaCamino();
  return true;
}
// sin toques y quedan burbujas: se pierde un corazón (vuelven solos, uno cada 30 minutos) y se repite el nivel
// sin toques: en los niveles gratis se repite sin más; si no, se ofrece seguir (anuncio o perlas, js/comun/tienda/tienda.js)
function ppSinToquesOSeguir(T) { if (ppPrimerosGratis()) { T.hecho = true; ppSinToques(); } else ppOfreceSeguir(T); }
function ppSinToques() {
  PP_TRAMOS_PARTIDA.pierde(PP_P.T);   // el intento acaba aquí (seguir con anuncio o perlas no llega: js/comun/partida/tramos-juego.js)
  if (ppPrimerosGratis()) { ppMarcaDentro(false); play('ppDano'); ppVentanaSinToquesGratis(); return; }   // niveles 1 a 3 de una partida nueva (tarea #140)
  PP_P.T.rachaAntes = SAVE.racha || 0;   // para decir en «¡Casi!» si se ha perdido la racha (js/comun/victoria/pantalla-victoria.js)
  ppMarcaDentro(false); ppPierdeVida(ppHabSalvaRacha()); ppApuntaFallo(PP_P.T.d); play('ppDano'); ppVibra([30, 40, 30]); ppFxDano(); ppGuardaCamino();   // ppHabSalvaRacha: Racha a salvo (js/comun/mundos/habilidades-niveles.js)
  if (!ppHayCorazon()) { setTimeout(() => ppSinCorazones(), 400); return; }
  ppVentanaSinToques();
}
// sin corazones: el camino no se pierde; se espera a que vuelvan o se llenan con monedas
function ppSinCorazones() { play('ppDerrota'); ppVentanaSinCorazones(); }
// repetir el nivel que se acaba de jugar
function ppOtraVez() { const d = PP_P.T && PP_P.T.d; ppCierra(); if (d && d.evento) ppEventoEntra(d.l, d.modo); else if (d) ppEntra(d.g, d.dif); else ppEntra(); }
// salir de un nivel a medias (pausa): si ya habías tocado, cuesta un corazón
function ppSalNivel() { const T = PP_P.T; if (T) { ppEscDueloSale(T); T.hecho = true; PP_TRAMOS_PARTIDA.sal(T); if (SAVE.dentro) { ppMarcaDentro(false); if (!ppPrimerosGratis()) ppPierdeVida(); } } }
function ppTermina(victoria) {
  PP_P.fin = victoria ? 'victoria' : 'derrota';
  if (victoria) SAVE.victorias++;
  if (PP_P.salas > SAVE.record) SAVE.record = PP_P.salas;
  if (PP_P.estrellas > (SAVE.estrellas || 0)) SAVE.estrellas = PP_P.estrellas;
  ppGuardaCamino();
  play(victoria ? 'ppVictoria' : 'ppDerrota');
  ppSintonia(victoria ? 'win' : 'lose');
  setTimeout(() => ppVentanaFin(victoria), victoria ? 900 : 500);
}

;
// Fans of Pop · EL TOQUE: lo que pasa al tocar una burbuja del nivel abierto y lo que hacen los amigos (slimes) en el tablero:
// los combos del equipo, el premio gordo de la Caja de botín, la miel de la Copita y los saltos que revientan burbujas gratis.
// Entrar en un nivel, ganarlo y el camino están en js/comun/partida/partida.js (PP_P); se carga justo después.
'use strict';
// un toque del jugador en la burbuja i del nivel abierto
function ppToque(i) {
  const T = PP_P.T; if (!T || T.hecho || T.parado) return;
  if (PP_PRACTICA.bloquea(T, i)) return;   // en una práctica guiada solo vale la burbuja de la manita
  T.tocado = true;   // desde aquí Lola no habla hasta que acabe el nivel (js/comun/pantallas/lola.js)
  if (T.nim) { ppNimToque(i); if (T.nim.regla !== 'tramo') PP_PRACTICA.tras(T); return; }   // deslizando, la práctica avanza al soltar
  if (ppEscAntesDeToque(T, i)) return;   // la burbuja arcoíris de un compañero nuevo: se abre la ventana de su duelo (js/comun/coleccion/escondidos-juego.js)
  if (ppHabAntesDeToque(T, i)) return;   // Volteo de Pesadilla y la foto para Marcha atrás (js/comun/mundos/habilidades-pesadilla.js)
  if (PP_AYUDA.modo) { ppAplicaAyuda(i); return; }   // martillo o bomba
  if (T.mec) { i = ppMecToque(T, i); if (i === null) return; }   // la tetera, al tocarla, se inclina; después se toca su fila (mecanicas-partida.js)
  const video = typeof PP_VIDEO === 'undefined' ? null : PP_VIDEO, foto = video && video.antes(T), r = ppToca(T, i); if (!r) return;
  if (video) video.toque(T, foto, i, r);   // la mejor jugada del nivel, para su vídeo (js/comun/victoria/video-juego.js, tarea 962)
  if (i < 0) i = T.mec.c;   // el chorro sale de la tetera: de ahí los efectos
  if (r.recien) ppFlota(tr('¡Té listo! Toca la tetera'), null, 'abajo', '#c98a2e');
  ppMarcaDentro(!T.d.practica);   // desde el primer toque, salir a medias cuesta un corazón (en una práctica guiada, no)
  ppLolaToque();
  ppFxToque(T, i, r);
  if (PP_POPS_JUEGO.alReventar(r.pops.length)) ppFlota(tr('¡Estrella de maestría!'), null, 'medio', '#e0a800');   // el pop puesto (js/comun/pops/pops-juego.js)
  ppManitaSigue(T);
  PP_PRACTICA.tras(T);   // en una práctica guiada, la manita va al siguiente paso
  if (r.libre && r.chorro === null) ppFlota(tr('¡Gratis!'), null, 'medio', '#3a8ee6');
  const bueno = r.golpes >= 3;   // un toque que revienta (o resquebraja) 3 o más
  if (T.combo >= 2 && bueno) { ppFxCombo(T.combo, i); ppTutoCombo(T); }
  PP_COMBO.toque(T, bueno);   // monedas, ranking de la semana, misiones y logros de combo (js/comun/combos/combos.js, tarea 396)
  ppTrasToque(T, i, r);
  if (T.hecho) return;
  if (T.combo > 0 && bueno && !T.lo) ppCombosEquipo(T);
  ppPremioGordo(T, r);   // antes de mirar si te has quedado sin toques: un +1 te puede salvar
  ppHabTrasToque(T);   // Buen comienzo y las marcas de más de Lola y la Linterna (js/comun/mundos/habilidades-niveles.js)
  ppMiraSinToques(T);
}
// sin toques: ya no se puede tocar, pero se espera a los amigos que estén saltando (pueden acabarlo ellos); luego se ofrece
// seguir (anuncio o perlas, js/comun/tienda/tienda.js) o rendirse y perder el corazón. Antes, Al rescate da sus toques (una vez por nivel)
function ppMiraSinToques(T) {
  if (T.bolaEspera) T.bolaEspera = T.parado = false;
  if (T.toques < T.limite || T.gratis !== 0) return;
  if (T.bolas) { T.bolaEspera = T.parado = true; return; }   // con una Bola de nieve en el aire, se decide cuando caiga (bola-nieve.js vuelve a mirar)
  if (ppHabRescata(T) || ppPulsarSalva(T)) return;
  // si mientras tanto el salto de un amigo te da un toque gratis (Horas extra con un combo, tarea 396), se sigue jugando
  T.parado = true; setTimeout(() => { if (!PP_P || PP_P.T !== T || T.hecho) return; if (T.gratis > 0) T.parado = false; else ppSinToquesOSeguir(T); }, 800);
}
// la manita de los primeros niveles pasa a la siguiente de la solución
function ppManitaSigue(T) { if (T.mano && T.mec) { T.pista = ppMecPista(T); return; } if (T.mano) { const s = [...T.sol]; T.pista = s.length ? s[0] : null; } }
// los combos: Horas extra (el siguiente toque gratis) y el Chivatazo de Lola (una de la solución); con la nueva dificultad, solo los dejan listos
function ppCombosEquipo(T) {
  if (ppPulsarActivo(T.d)) { ppPulsarCombo(T); return; }
  const becario = ppFxDe('becario'), lola = ppFxDe('lola');
  if (ppEnEquipo('becario') && T.combo % becario.combo === 0) { T.gratis += becario.gratis; ppFxHabilidad('becario'); PP_ATAQUE_FX.luce('becario'); ppFlota(tr('Siguiente toque gratis'), null, 'abajo', '#3a8ee6'); play('ppPista'); }
  if (ppEnEquipo('lola') && T.combo % lola.combo === 0 && T.pista === null) { ppPista(T); if (T.pista !== null) { PP_FX.pista = 0.6; ppFxHabilidad('lola'); PP_ATAQUE_FX.luce('lola'); play('ppPista'); } }
}
// tarea 396: el salto de un amigo que revienta 3 o más sube tu combo, con su letrero y lo que da (js/comun/combos/combos.js)
// (devuelve si lo ha subido; `i`, la burbuja donde ha caído, para poner allí el letrero)
function ppComboAmigo(T, r, i = -1) {
  if (!PP_COMBO.amigo(T, r.golpes)) return false;
  if (T.combo >= 2) ppFxCombo(T.combo, i);
  if (!T.hecho) ppCombosEquipo(T);
  return true;
}
// tras el primer x2, lo que explica Lola de los combos (ppComboExplica, js/comun/partida/partida.js)
const ppTutoCombo = T => ppTutorial(ppComboExplica(T.d) ? 'combos' : 'combo');
// el premio gordo de la Caja de botín: un toque de 4 da +1 toque; uno de 5, +1 corazón (si falta alguno y hoy no ha dado ya 3: tarea #236)
// (con estrellas, el corazón desde 4 pops y uno más al día: js/comun/coleccion/coleccion.js, tarea #294). Con la nueva dificultad (js/comun/partida/dificultad.js) ya no da toques
function ppPremioGordo(T, r) {
  const fx = ppFxDe('cofre'), sinToques = true, da = PP_HAB.premio(r.pops.length, PP_CFG.cofrePops, fx.premioAntes, sinToques);
  if (!ppEnEquipo('cofre') || !da || T.lo) return;
  const vida = da === 'vida' && ppCofreDaVida(PP_HAB.extra(fx.premio));
  if (sinToques && !vida) return;   // sin corazón que dar (llenos o tope de hoy), el Cofre armado no se gasta
  if (ppPulsarActivo(T.d) && !ppPulsarPremio('cofre', da)) return;   // con la nueva dificultad, solo si lo tocaste antes
  ppFxHabilidad('cofre'); play('ppPremio');
  PP_ATAQUE_FX.luce('cofre', vida ? 'corazones' : 'toques');   // solo se ve: a los corazones o a los toques (js/comun/ataques/ataques-fx.js)
  if (vida) { SAVE.cofreHoy++; ppSumaVida(1); ppFxCura(1); ppFlota(tr('¡PREMIO DOBLE!'), null, 'abajo', '#ff8a2a'); }
  else { T.limite++; ppFlota(ppTextoMasToque(PP_SLIMES.cofre.nombre), null, 'abajo', '#ff8a2a'); }   // con su motivo (tarea #182)
}
// lo que pasa después de cualquier toque (del jugador o de un amigo): castigos, cargar a los que saltan y acabar el nivel
function ppTrasToque(T, i, r) {
  ppRetosToque(T, r, i);   // los retos del mundo (js/comun/retos/retos-juego.js)
  ppEscTrasToque(T, r);   // la primera acción decide qué pasa con la burbuja arcoíris (js/comun/coleccion/escondidos-juego.js)
  if (r.castigo) {
    for (let k = 0; k < r.castigo; k++) ppPierdeVida();
    play('ppDano'); ppVibra([30, 40, 30]); ppFxDano();
    if (!ppHayCorazon()) { T.hecho = true; PP_TRAMOS_PARTIDA.pierde(T); ppMarcaDentro(false); setTimeout(() => ppSinCorazones(), 500); return; }
  }
  if (r.hecho && PP_PRACTICA.resuelto(T)) return;   // una práctica guiada no se gana: pasa al nivel
  if (r.hecho) { PP_P.salas++; ppMarcaDentro(false); ppFxConfeti(T); setTimeout(() => { if (PP_P && PP_P.T === T) ppFiestaToques(T, ppSalaHecha); }, 520); return; }   // los toques sobrantes, antes de la victoria (victoria/victoria-fiesta.js)
  ppAvisoPocosToques(T, r);   // «¡Quedan 3 toques!» al llegar a pocos (js/comun/partida/marcador.js, tarea 443)
  // los que saltan se cargan con cada pop (también los de otros amigos: hay reacciones en cadena)
  if (T.lo) return;   // en pesadilla los amigos no saltan
  const pulsa = ppPulsarActivo(T.d);
  ppEquipoNivel(T.d).forEach((id, k) => {
    const fx = ppFxNivel(id); if (!fx.salta) return;
    if (pulsa) { ppPulsarCarga(id, r.pops.length, fx); return; }   // nueva dificultad: se llena y queda listo, no salta solo
    const s = PP_SALTOS.suma(PP_P.carga[id], r.pops.length, fx.salta);   // js/comun/partida/saltos-reglas.js
    PP_P.carga[id] = s.carga;
    if (s.salta) ppSaltaSlime(id, k, fx.golpes);
  });
}
// la Copita de Ambrosía vuela a una camaleona y le pega miel: no cambia más de cara en este nivel (T.miel; PP_CAMALEON.tras)
function ppPegaMiel(T, id, k, i) {
  ppFxHabilidad(id); PP_ATAQUE_FX.suena(id); ppFxVuelo(id, k, i, T.n, 0.5);
  setTimeout(() => { if (PP_P && PP_P.T === T) T.miel.add(i); }, 500);
}
// un amigo salta desde su hueco del equipo y revienta gratis burbujas de la solución
function ppSaltaSlime(id, k, golpes) {
  const T = PP_P.T, fx = ppFxDe(id);
  if (fx.mecanica && ppMecAyuda(T, fx)) { T.jugada = null; ppFxHabilidad(id); PP_ATAQUE_FX.suena(id); PP_ATAQUE_FX.luce(id); return; }   // región 6 (mecanicas-partida.js); el vídeo no repite la ayuda: la jugada acaba ahí
  if (fx.bola) return PP_BOLA_NIEVE.suelta(id, k, fx.golpes);   // el Muñeco de Nieve no salta: lanza su Bola de nieve (js/comun/evento/bola-nieve.js)
  // Copito, Medusita y los de la región 2 van antes a las piezas de su tipo que sigan arriba (ppSuyasDe, js/comun/mundos/regiones/aspas.js); los demás, a burbujas de la solución
  const suyas = ppSuyasDe(T.esp, T.up, fx, T.miel, T.mask, T.n).filter(j => !T.mec || PP_MEC.tocable(T.mec, T.up, j));
  if (fx.miel && suyas.length) return ppPegaMiel(T, id, k, suyas[Math.floor(Math.random() * suyas.length)]);
  // con cohetes, los de la solución en su orden (el primero no levanta nada; js/comun/dibujo/cohetes.js); si no, al azar
  const objetivos = suyas.length ? ppDestinosSalto(suyas.sort(() => Math.random() - 0.5), golpes, fx.mismo) : (ppSolEnOrden(T) ? [...T.sol] : [...T.sol].sort(() => Math.random() - 0.5)).slice(0, golpes);
  if (!objetivos.length) return;
  ppFxHabilidad(id); PP_ATAQUE_FX.suena(id);   // el sonido de su ataque (js/comun/ataques/ataques-fx.js; con el flag cerrado, ppSalto)
  let comboSubido = false;   // un salto sube el combo una vez, como un toque tuyo, aunque golpee varias burbujas (tarea 396)
  objetivos.forEach((i, g) => {
    const dur = 0.5 + g * 0.18;
    ppFxVuelo(id, k, i, T.n, dur);
    setTimeout(() => {
      if (!PP_P || PP_P.T !== T || T.hecho) return;
      let j = i; if (!ppSaltoSirve(T, fx, suyas, j)) { const s = [...T.sol]; if (!s.length) return; j = s[0]; }   // si ya no sirve, otra de la solución (aspas.js)
      if (typeof PP_VIDEO !== 'undefined') PP_VIDEO.mira(T);
      const r = ppToca(T, j, true); if (!r) return;
      if (typeof PP_VIDEO !== 'undefined') PP_VIDEO.salto(T, j, r, { id, hueco: k, dur });
      ppFxToque(T, j, r); PP_ATAQUE_FX.golpe(T, j, id);
      PP_ESPACIO_DIBUJO.salto(T, j);   // región 4: onda y portal a la vista (tarea 747)
      ppManitaSigue(T);
      if (!comboSubido) comboSubido = ppComboAmigo(T, r, j);
      ppTrasToque(T, j, r);
    }, dur * 1000);
  });
}

;
// Fans of Pop · LETRAS DEL DUELO (tarea #129, reporte 23 de Pepins: «en el duelo se ve todo muy pequeño»). En los duelos (jefes y
// niveles difíciles del camino, el CEO de la portada y contra gente) la cabecera, la regla y los textos que flotan (los de Lola) van
// más grandes. Aquí, las reglas sin dibujo: el tamaño y la duración de un texto que flota y cómo se parte un texto en líneas.
// Los de Lola en un duelo salen en un bocadillo blanco (tarea 805).
// El dibujo está en js/comun/dibujo/pintar.js (ppPintaFlota), js/comun/nim/nimnivel.js (ppMarcadorNim) y js/modos/duelo/duelo.js (ppPintaDuelo).
'use strict';
// alto del panel de arriba en los duelos (antes 150): cabe la regla en dos líneas
const PP_CABECERA_DUELO = 182;   // con 960 de alto el tablero empieza en 200: el panel acaba justo ahí
// En un duelo el texto va en un bocadillo blanco con letra de color (tarea 805, ADR 398: Pepins, «no da tiempo a leer o sale muy pequeñito
// en azul»), unas 10 letras por segundo: entre 3 y 7 s. `anchoDuelo`: lo que cabe de texto dentro del bocadillo; `entra`/`sale`: lo que tarda
// en aparecer y en irse, en fracción del rato
const PP_FLOTA = Object.freeze({
  normal: Object.freeze({ tam: 34, dura: 1, grande: false }),   // fuera de los duelos, como siempre
  tamDuelo: 40, letrasPorSegundo: 10, durMin: 3, durMax: 7, anchoDuelo: 400, sale: 0.15,
  bocadillo: Object.freeze({ letra: '#c43a84', borde: '#ff8cc6', fondo: '#fff', ancho: 460, radio: 22, margen: 15 }),
});
// Un texto que flota: fuera de los duelos, el de siempre (1 s); en un duelo, en bocadillo y más rato cuanto más largo sea (para
// que dé tiempo a leer los consejos de Lola)
function ppFlotaEstilo(s, enDuelo) {
  if (!enDuelo) return PP_FLOTA.normal;
  const dura = Math.min(PP_FLOTA.durMax, Math.max(PP_FLOTA.durMin, String(s).length / PP_FLOTA.letrasPorSegundo));
  return Object.freeze({ tam: PP_FLOTA.tamDuelo, dura, grande: true });
}
// La opacidad con `k` de 0 (sale) a 1 (se va): el normal se apaga desde el principio; el bocadillo se queda entero y se va al final
function ppFlotaAlfa(k, grande) {
  const f = Math.min(1, Math.max(0, k));
  return grande ? Math.min(1, (1 - f) / PP_FLOTA.sale) : 1 - f;
}
// Parte `s` en líneas de como mucho `ancho` (lo mide `mide`, que da el ancho de un trozo). Palabra a palabra; una palabra que no
// cabe sola va en su propia línea.
function ppPartirLineas(s, ancho, mide) {
  const lineas = [];
  for (const p of String(s).split(' ').filter(Boolean)) {
    const ultima = lineas.length ? lineas[lineas.length - 1] : null, junta = ultima === null ? p : ultima + ' ' + p;
    if (ultima !== null && mide(junta) <= ancho) lineas[lineas.length - 1] = junta;
    else lineas.push(p);
  }
  return lineas.length ? lineas : [''];
}

;
// Fans of Pop · HABILIDADES DE NIVELES (aplicación; tarea #142, ADR 157, nodo n3): lo que hacen en los niveles de pop-it los compañeros
// nuevos del equipo de Niveles: Imán de estrellas (estrella), Feriante (ticket), Buen comienzo (primero), Al rescate (rescate), Racha a
// salvo (racha), Limpieza (limpia) y la marca de más del Chivatazo a 5 estrellas (tarea #294); y lo común a los tres modos (el equipo
// del nivel que se juega, sus huecos en el panel y si en Pesadilla los amigos descansan). 
// cuentas están en js/comun/coleccion/habilidades.js; las 11 habilidades de siempre, en js/comun/partida/partida.js.
'use strict';
// el equipo que ayuda en el nivel `d`: el de su modo, y nadie en una práctica guiada (ppEquipoNivel, js/comun/partida/partida.js; tarea 1005)
const ppHabEquipo = d => ppEquipoNivel(d);
const ppHabSuma = (d, k) => PP_HAB.suma(ppHabEquipo(d), ppFxDe, k);
// el primero del equipo del nivel con esa habilidad (para que brille al actuar)
const ppHabQuien = (d, k) => PP_HAB.conHab(ppHabEquipo(d), ppFxDe, k)[0] || null;
// las veces que ayuda una habilidad de «una vez» en el equipo del nivel (1; 2 a las 5 estrellas)
const ppHabUsos = (d, k) => PP_HAB.usos(ppHabEquipo(d), ppFxDe, k);
// los huecos del panel «Tu equipo» en el nivel que se juega
function ppHuecosNivel() {
  const T = PP_P && PP_P.T;
  return ppCole().cas[ppModoDeNivel(T && T.d)];
}
// ¿en Pesadilla los amigos descansan? Solo si no hay equipo de Pesadilla
function ppHabDescansan() {
  return !ppEquipoDe('P').length && ppEquipoDe('N').length > 0;
}
// al entrar en un nivel: lo de Niveles aquí; lo de Pesadilla en js/comun/mundos/habilidades-pesadilla.js; lo de los duelos, al empezar el duelo
function ppHabEntraNivel(T, d) {
  if (d.tutorial) return;
  if (d.nim) return;
  if (d.lo) { ppHabEntraPesadilla(T, d); return; }
  T.iman = ppHabSuma(d, 'estrella');
  T.rescate = ppHabSuma(d, 'rescate');
  const lola = ppHabQuien(d, 'pista');   // el Chivatazo a 5 estrellas: una marca de más cuando ya no queda la del principio
  T.marcas = lola ? { id: lola, n: PP_HAB.extra(ppHabUsos(d, 'pista')) } : null;
}
// Lola explica, la primera vez, lo que hace cada escondido de la región 3 que llevas en el equipo de este nivel (Duelos o Pesadilla; PP_TUTO.r3_<habilidad>,
// js/comun/pantallas/lola.js; tarea 723). Lo llama ppTutorialesNivel (js/comun/partida/partida.js), tras la cortinilla
function ppTutorialesEquipoR3(d) {
  for (const id of ppHabEquipo(d)) if (PP_COMP.R3.includes(id) && PP_COMP.INFO[id].via.t === 'escondido') ppTutorial('r3_' + PP_COMP.INFO[id].hab);
  ppTutorialesPocas(d); ppTutorialesCompanerosR4(d); ppTutorialesCompanerosR5(d);
}
// y la primera vez que llevas a un compañero de la región 4 en un nivel que tiene lo suyo: de planetas o de agujeros (PP_TUTO.r4_planeta y r4_agujero; tarea 747)
function ppTutorialesCompanerosR4(d) {
  if (d.nim || !d.esp) return;
  const hay = tipos => Array.prototype.some.call(d.esp, e => tipos.includes(e));
  for (const id of ppEquipoNivel(d)) {
    if (!PP_COMP.R4.includes(id)) continue;
    const p = ppFxDe(id).prefiere;
    if (p === 'agujero' && hay([PP_ESP.agujeroRosa, PP_ESP.agujeroMenta])) ppTutorial('r4_agujero');
    else if ((p === PP_ESP.planeta || (Array.isArray(p) && p.includes(PP_ESP.planeta))) && hay([PP_ESP.planeta])) ppTutorial('r4_planeta');
  }
}
// y la primera vez que llevas a un compañero de la región 5 de los de la gigante en un nivel que la tiene (PP_TUTO.r5_gigante; tarea 951)
function ppTutorialesCompanerosR5(d) {
  if (d.nim || !d.esp || !Array.prototype.includes.call(d.esp, PP_ESP.gigante)) return;
  if (ppEquipoNivel(d).some(id => PP_COMP.R5.includes(id) && [].concat(ppFxDe(id).prefiere).includes(PP_ESP.gigante))) ppTutorial('r5_gigante');
}
// y la primera vez que salen las piezas contadas de un mundo (su `pocas`, tarea 730: las de los compañeros antes de su mundo; PP_TUTO.pocas_<tipo>)
function ppTutorialesPocas(d) { if (!d.nim) for (const tipo of ppPocasEn(PP_MUNDOS[d.mundo], d.esp)) ppTutorial('pocas_' + tipo); }
// después de cada toque tuyo: Buen comienzo y las marcas de más (Chivatazo en Niveles, Linterna en Pesadilla)
function ppHabTrasToque(T) {
  if (T.habP) { PP_PES_APP.trasToque(T); PP_PES_R3_APP.trasToque(T); }   // Pesadilla de la región 2: Tirita y mejor intento (js/comun/mundos/pesadilla-companeros.js); de la 3, Caliente o frío
  ppHabPrimerToque(T);
  if (T.pista !== null) return;
  if (T.habP) ppHabRemarcaLO(T); else ppHabRemarca(T);
}
// el Chivatazo a 5 estrellas: si ya no hay burbuja marcada, Lola marca otra (una vez por nivel)
function ppHabRemarca(T) {
  const m = T.marcas; if (!m || !m.n) return;
  ppPista(T); if (T.pista === null) return;
  m.n--; PP_FX.pista = 0.6; ppFxHabilidad(m.id); PP_ATAQUE_FX.luce(m.id); play('ppPista');
}
// Buen comienzo: con tu primer toque del nivel, salta y hace pop gratis en una de la solución
function ppHabPrimerToque(T) {
  if (T.habPrimero) return;
  T.habPrimero = true;
  ppHabEquipo(T.d).forEach((id, k) => { const n = ppFxDe(id).primero; if (n) ppSaltaSlime(id, k, n); });
}
// Al rescate: al quedarte sin toques, una vez por nivel, toques de más. true si los ha dado (o si el Guardar partida te ha devuelto atrás)
function ppHabRescata(T) {
  if (T.habP && PP_PES_R3_APP.alSinToques(T)) return true;   // antes, el Guardar partida de la región 3 te devuelve a lo guardado (js/comun/mundos/pesadilla-companeros-r3.js)
  const n = PP_HAB.rescate(T.rescate || 0, T.rescateUsado);
  if (!n) return false;
  T.rescateUsado = true; T.limite += n;
  const id = ppHabQuien(T.d, 'rescate'); if (id) { ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); }
  ppFlota(tr('¡Al rescate! +{n} toques', { n }), null, 'medio', '#3a8ee6'); play('ppPremio');
  return true;
}
// Racha a salvo: una vez al día (dos a las 5 estrellas; en hora local), perder un nivel no rompe la racha. true si la salva (y apunta
// en SAVE el día y las veces)
function ppHabSalvaRacha() {
  const T = PP_P && PP_P.T;
  if (!T || ppModoDeNivel(T.d) !== 'N') return false;
  const r = PP_HAB.racha(ppHabUsos(T.d, 'racha'), SAVE.racha, SAVE.rachaSalva, PP_HAB.diaLocal(new Date()));
  if (!r.salva) return false;
  SAVE.rachaSalva = r.usado;
  const id = ppHabQuien(T.d, 'racha'); if (id) { ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); }
  ppFlota(tr('¡Victorias seguidas a salvo!'), null, 'abajo', '#ff8a2a');
  return true;
}
// el Feriante: tickets de la Feria de más al ganar con 3 estrellas
const ppHabTickets = T => PP_HAB.ticketsExtra(T.estrellas, ppHabSuma(T.d, 'ticket'));
// al ganar: la Limpieza (monedas por cada toque que sobra) y, en un nivel con duelo, la Hucha de Duelos. Se suman al premio del nivel
function ppHabAlGanar(T) {
  if (T.habP) PP_PES_APP.gana(T);
  const d = T.d, extra = ppHabSuma(d, 'dMonedas') + (T.nim ? 0 : PP_HAB.limpia(T.limite, T.toques, ppHabSuma(d, 'limpia')));
  if (!extra) return;
  SAVE.monedas += extra; T.premio.monedas += extra; ppGuarda();
}

;
// Fans of Pop · HABILIDADES DE PESADILLA (aplicación; tarea #142, ADR 157, nodo n4): el equipo de Pesadilla ayuda UNA vez por nivel
// (Linterna, Marcha atrás y Volteo, dos a las 5 estrellas: tarea #294).
// Al empezar: Calma (pCalma, toques de margen), Toque fantasma (pGratis, el primer toque no cuenta) y Linterna (pPista, marca una de la
// solución). Con botón en la barra de ayudas (#pp-ayudas, con la miniatura del compañero; desaparece al usarlo): Marcha atrás (pDeshaz,
// deshace tu último toque: se guarda una foto del tablero antes de cada toque) y Volteo (pVolteo, das la vuelta a una sola burbuja).
// (js/comun/mundos/habilidades-niveles.js decide cuándo se llama). Las cuentas, en js/comun/coleccion/habilidades.js.
'use strict';
// al entrar en un nivel de Pesadilla: T.habP = { usados: { id: veces que ya ha ayudado }, foto } y las ayudas que actúan solas
function ppHabEntraPesadilla(T, d) {
  T.habP = { usados: {}, foto: null };
  let fila = 0;   // los avisos, uno debajo de otro
  for (const id of ppHabEquipo(d)) {
    const fx = ppFxDe(id), txt = ppHabAlEmpezarLO(T, fx);
    if (!txt) continue;
    T.habP.usados[id] = 1; ppFxHabilidad(id); PP_ATAQUE_FX.luce(id);   // luce: su ataque hacia lo que toca, solo se ve (js/comun/ataques/ataques-fx.js)
    ppFlota(txt, null, ['abajo', 35 * fila++], '#3a8ee6');
  }
}
// lo que hace uno al empezar (y el texto que sale), o null si el suyo es de botón (o no es de Pesadilla)
function ppHabAlEmpezarLO(T, fx) {
  if (fx.pCalma) { T.limite += fx.pCalma; return tr('+{n} toques extra', { n: fx.pCalma }); }
  if (fx.pGratis) { T.gratis += fx.pGratis; return tr('Tu primer toque no cuenta'); }
  if (fx.pPista) { ppPista(T); return T.pista === null ? null : tr('Te marca una burbuja buena'); }
  const r2 = PP_PES_APP.alEmpezar(T, fx);   // los de la región 2: Bola de cristal, Descarte, Tirita, Repetición y Vista previa (js/comun/mundos/pesadilla-companeros.js)
  return r2 === null ? PP_PES_R3_APP.alEmpezar(T, fx) : r2;   // y los de la región 3: Arranque, Filas en verde y Caliente o frío (js/comun/mundos/pesadilla-companeros-r3.js)
}
// las de «una vez» de Pesadilla, cuya cifra son sus veces por nivel (js/comun/coleccion/coleccion.js); ¿le queda alguna a este compañero?
const PP_HAB_USOS_LO = Object.freeze(['pPista', 'pDeshaz', 'pVolteo', 'pFoto', 'pGuarda']);
const ppHabLeQueda = (T, id) => !!T.habP && PP_HAB.queda(PP_HAB.usosDe(ppFxDe(id), PP_HAB_USOS_LO), T.habP.usados[id]);
// ¿queda alguien en el equipo con esta habilidad sin usar?
const ppHabPorUsar = (T, k) => !!T.habP && ppHabEquipo(T.d).some(id => ppFxDe(id)[k] && ppHabLeQueda(T, id));
// la Linterna a 5 estrellas: si ya no hay burbuja marcada, marca otra (lo llama ppHabTrasToque, js/comun/mundos/habilidades-niveles.js)
function ppHabRemarcaLO(T) {
  const id = ppHabEquipo(T.d).find(c => ppFxDe(c).pPista && ppHabLeQueda(T, c)); if (!id) return;
  ppPista(T); if (T.pista === null) return;
  T.habP.usados[id]++; PP_FX.pista = 0.6; ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); play('ppPista');
}
// antes de cada toque del jugador: la foto para Marcha atrás y, si se está eligiendo burbuja para el Volteo, voltearla.
// Con el martillo o la bomba no hay foto (Marcha atrás no deshace una ayuda pagada). true si el toque ya se ha usado aquí
function ppHabAntesDeToque(T, i) {
  if (!T.habP) return false;
  if (ppHabPorUsar(T, 'pDeshaz')) T.habP.foto = PP_AYUDA.modo && !T.habModo ? null : Object.freeze({ ...PP_HAB.foto(T), ...PP_PES_APP.foto(T), ...PP_PES_R3_APP.foto(T) });   // + lo de la Tirita, la Repetición, el Arranque y el Caliente o frío
  if (!T.habModo) { PP_PES_APP.antes(T, i); PP_PES_R3_APP.antes(T, i); return false; }   // la foto de la Tirita (js/comun/mundos/pesadilla-companeros.js); el Arranque y el Caliente o frío (región 3)
  ppHabVoltea(T, i);
  return true;
}
/* ---------- los botones de la barra de ayudas ---------- */
const PP_HAB_BOTON = Object.freeze({ pDeshaz: id => ppHabDeshazLO(id), pVolteo: id => ppHabEligeVolteo(id), pFoto: id => PP_PES_R3_APP.fotoSol(id), pGuarda: id => PP_PES_R3_APP.guarda(id) });   // y los de la región 3
// uno por compañero con botón que aún no ha ayudado en este nivel (lo llama ppBarraAyudas, js/comun/tienda/potenciadores.js)
function ppHabBotones(barra, T) {
  if (!T.habP || T.nim) return;
  for (const id of ppHabEquipo(T.d)) {
    const k = Object.keys(PP_HAB_BOTON).find(c => ppFxDe(id)[c]);
    if (!k || !ppHabLeQueda(T, id)) continue;
    const bt = document.createElement('button');
    bt.type = 'button'; bt.className = 'pp-ayuda' + (T.habModo === id || (k === 'pGuarda' && PP_PES_R3_APP.guardada(T)) ? ' pp-activa' : '');   // con partida guardada, encendido
    bt.appendChild(ppMiniatura('sl-' + id, 52));
    const nombre = tr(PP_COMP.HAB[PP_COMP.INFO[id].hab].nombre);
    bt.insertAdjacentHTML('beforeend', `<b>${tr('GRATIS')}</b><i>${nombre}</i>`);   // con su nombre debajo, como las ayudas (tarea #269)
    bt.setAttribute('aria-label', nombre);
    bt.onclick = () => { play('select'); PP_HAB_BOTON[k](id); };
    barra.appendChild(bt);
  }
}
// ¿se puede usar ahora una ayuda de botón? (no con el nivel acabado, parado sin toques o con la cortinilla)
const ppHabLibre = T => !!T && !T.hecho && !T.parado && !ppCortActiva();
// Marcha atrás: el tablero vuelve a la foto de antes de tu último toque
function ppHabDeshazLO(id) {
  const T = PP_P && PP_P.T; if (!ppHabLibre(T)) return;
  const r = PP_HAB.vuelve(T.habP.foto);
  if (!r.ok) { ppFlota(tr('Aún no hay nada que deshacer'), null, 'medio', '#ff6ec7'); return; }
  Object.assign(T, r.tablero, { habModo: null }); PP_PES_APP.deshace(T, T.habP.foto); PP_PES_R3_APP.deshace(T, T.habP.foto);   // el toque deshecho sale también del mejor intento y la Tirita vuelve a como estaba
  T.habP.usados[id] = (T.habP.usados[id] || 0) + 1; T.habP.foto = null;
  PP_FX.celdas = {}; for (let i = 0; i < T.up.length; i++) if (T.mask[i]) PP_FX.celdas[i] = { t: 0, dir: T.up[i] ? 'sube' : 'pop', demora: 0 };
  ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡Deshecho!'), null, 'medio', '#4fc964'); play('ppCura');
  ppBarraAyudas();
}
// Volteo: el botón pone a elegir burbuja (otra pulsación, lo cancela); el siguiente toque la voltea
function ppHabEligeVolteo(id) {
  const T = PP_P && PP_P.T; if (!ppHabLibre(T)) return;
  T.habModo = T.habModo === id ? null : id; PP_AYUDA.modo = null;
  if (T.habModo) ppFlota(tr('Toca la burbuja a la que quieras dar la vuelta'), null, 'medio', '#ff8a2a');
  ppBarraAyudas();
}
function ppHabVoltea(T, i) {
  const id = T.habModo, r = PP_HAB.voltea(T.up, T.mask, i, up => ppResuelveLO(T.n, T.mask, up, T.reg));
  if (!r.ok) { if (r.error === 'sin_solucion') ppFlota(tr('Esa no: así no se podría ganar'), null, 'medio', '#ff6ec7'); return; }
  T.habModo = null; T.habP.usados[id] = (T.habP.usados[id] || 0) + 1;
  T.up = r.up; T.sol = r.sol; if (!r.sube) T.pops++;
  T.hecho = ppResuelto(T);
  if (T.pista !== null && !T.sol.has(T.pista)) T.pista = null;
  const res = { pops: r.sube ? [] : [i], grietas: [], subes: r.sube ? [i] : [], castigo: 0, hecho: T.hecho, golpes: r.sube ? 0 : 1 };
  ppMarcaDentro(true); ppFxHabilidad(id); PP_ATAQUE_FX.luce(id, 'tablero', i); ppFxToque(T, i, res); play('ppPremio');
  ppTrasToque(T, i, res);
  ppBarraAyudas();
}

;
// Fans of Pop · COMPAÑEROS DE PESADILLA DE LA REGIÓN 2 (aplicación; tarea 152, nodo B3c): lo que hacen en el nivel de Pesadilla (Lights Out)
// la Suricata Vidente (pBola: ves cuántos toques faltan como mínimo), la Suricata del Mal de Ojo (pDescarte: 3 burbujas tachadas que no hay que
// tocar), el Botiquinete (pTirita: +1 toque por cada fila que hundes), el Relojito Eterno (pRepite: al reintentar, tu mejor intento) y la parte
// de estado del Satelitín (pVista; el dedo, en js/comun/mundos/pesadilla-vista.js). Las cuentas, en js/comun/coleccion/habilidades-pesadilla.js;
// el dibujo, en js/comun/mundos/pesadilla-pinta.js. Todo vive en T.habP.r2 (se crea al empezar el nivel solo si alguno está en el equipo de
// Pesadilla) y los ganchos son tres líneas: al empezar (ppHabAlEmpezarLO), tras cada toque (ppHabTrasToque) y al ganar (ppHabAlGanar).
'use strict';
const PP_PES_APP = (() => {
  // el estado de estas habilidades en el nivel: núcleo del tablero (una vez), último análisis y su firma, marcas del Descarte, filas con Tirita ya
  // cobrada, el toque en curso ({ i, antes }) y los toques del mejor intento
  function estado(T) {
    return T.habP.r2 || (T.habP.r2 = { base: null, ana: null, firma: '', marcas: [], filas: new Set(), ultimo: null, repite: [] });
  }
  // lo que hay en el tablero ahora, con la cuenta cacheada mientras no cambie (la firma es el tablero): se pide al pintar, sin coste si nada cambió
  function analisis(T) {
    const E = estado(T), firma = T.up.join('');
    if (E.ana && E.firma === firma) return E.ana;
    if (!E.base) E.base = PP_PES.nucleo(T.n, T.mask, (n, m, i) => ppAfectaLO(T.reg, n, m, i));
    E.ana = PP_PES.analiza(T.n, [...T.sol], E.base); E.firma = firma;
    if (E.marcas.length) E.marcas = PP_PES.vigentes(E.marcas, PP_PES.descartables(T.n, T.mask, T.up, [...T.sol], E.base, E.ana, T.up.length));   // una marca que ya no vale se cae
    return E.ana;
  }
  // ¿hay en el equipo de Pesadilla de este nivel alguien con esa habilidad? (su id, o null)
  const quien = (T, k) => (T && T.habP && T.habP.r2 ? ppHabQuien(T.d, k) : null);
  /* ---------- al empezar el nivel ---------- */
  // Descarte: tacha las burbujas (tantas como diga su cifra) que no están en NINGUNA solución mínima; si el núcleo es demasiado grande para mirarlas
  // todas, solo las que no están en ninguna solución. Nunca una que otra solución pueda necesitar
  function descarta(T, fx) {
    const E = estado(T), a = analisis(T);
    E.marcas = PP_PES.descartables(T.n, T.mask, T.up, [...T.sol], E.base, a, fx.pDescarte);
    return E.marcas.length ? tr('Te tacha burbujas que no hay que tocar') : null;
  }
  // Repetición: el intento anterior de ESTE nivel se cierra (si fue mejor, pasa a ser tu mejor intento) y empieza el nuevo. Vive en PP_P.repite
  // (la partida en marcha); otro nivel, o salir al título, lo borra
  function repite(T) {
    const E = estado(T), g = T.d.g;
    let R = PP_P.repite;
    if (R && R.g === g) R.mejor = PP_PES.mejorIntento(R.mejor, R.ahora); else PP_P.repite = R = { g, mejor: null, ahora: null };
    R.ahora = { celdas: [], quedan: PP_PES.quedan(T.up, T.mask) };
    E.repite = R.mejor ? PP_PES.netas(R.mejor.celdas) : [];
    return E.repite.length ? tr('Tu mejor intento, marcado') : tr('Si reintentas, verás tu mejor intento');
  }
  // el letrero que sale al empezar de cada una (y lo que hace entonces)
  const EMPIEZA = Object.freeze({
    pBola: T => { estado(T); return tr('Ves cuántos toques faltan'); },
    pDescarte: (T, fx) => descarta(T, fx),
    pTirita: T => { estado(T); return tr('Cada fila que hundas del todo: +1 toque'); },
    pRepite: T => repite(T),
    pVista: T => { estado(T); return tr('Mantén una burbuja pulsada para ver qué cambia'); },
  });
  // lo llama ppHabAlEmpezarLO (js/comun/mundos/habilidades-pesadilla.js): el texto, o null si este compañero no es de estos
  function alEmpezar(T, fx) {
    const k = Object.keys(EMPIEZA).find(c => fx[c]);
    return k ? EMPIEZA[k](T, fx) : null;
  }
  /* ---------- en cada toque ---------- */
  // antes de un toque normal (no martillo ni bomba): la foto de las burbujas para la Tirita. Lo llama ppHabAntesDeToque
  function antes(T, i) {
    const E = T.habP.r2; if (!E) return;
    E.ultimo = PP_AYUDA.modo || !T.mask[i] ? null : { i, antes: Uint8Array.from(T.up) };
  }
  // Tirita: +1 toque por cada fila que este toque hunde del todo y que aún no había cobrado
  function tirita(T, u) {
    const id = quien(T, 'pTirita'); if (!id) return;
    const E = T.habP.r2, filas = PP_PES.filasHundidas(T.n, T.mask, u.antes, T.up).filter(y => !E.filas.has(y));
    if (!filas.length) return;
    filas.forEach(y => E.filas.add(y)); T.limite += filas.length;
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); play('ppPremio');
    ppFlota(filas.length === 1 ? tr('¡Fila hundida! +1 toque') : tr('¡Filas hundidas! +{n} toques', { n: filas.length }), null, 'abajo', '#3a8ee6');
  }
  // Repetición: apunta el toque en el intento que corre
  function anota(T, i) {
    const R = PP_P && PP_P.repite;
    if (!R || R.g !== T.d.g || !R.ahora || !quien(T, 'pRepite')) return;
    R.ahora.celdas.push(i); R.ahora.quedan = PP_PES.quedan(T.up, T.mask);
  }
  // después de cada toque tuyo (lo llama ppHabTrasToque, antes de mirar si te quedas sin toques: una Tirita te puede salvar)
  function trasToque(T) {
    const E = T.habP.r2, u = E && E.ultimo; if (!u) return;
    E.ultimo = null;
    tirita(T, u); anota(T, u.i);
  }
  // lo que la foto de Marcha atrás guarda de estas habilidades (se mezcla con PP_HAB.foto, js/comun/mundos/habilidades-pesadilla.js): el límite de toques,
  // las filas con Tirita ya cobrada y cuántos toques lleva el intento de la Repetición; {} si no hay nada de esto en el nivel
  function foto(T) {
    const E = T.habP.r2; if (!E) return {};
    const R = PP_P && PP_P.repite, vale = R && R.g === T.d.g && R.ahora;
    return { limite: T.limite, filas: [...E.filas], celdas: vale ? R.ahora.celdas.length : null };
  }
  // Marcha atrás deshace tu último toque (lo llama ppHabDeshazLO, con la foto `f`): sale también del intento (se recorta a los toques que había),
  // y la Tirita devuelve su +1 de límite y sus filas ya cobradas
  function deshace(T, f) {
    const E = T.habP.r2, R = PP_P && PP_P.repite;
    if (E && f && f.filas) { T.limite = f.limite; E.filas = new Set(f.filas); E.ultimo = null; }
    if (!R || R.g !== T.d.g || !R.ahora || !f || f.celdas === null || f.celdas === undefined) return;
    R.ahora.celdas.length = Math.min(R.ahora.celdas.length, f.celdas); R.ahora.quedan = PP_PES.quedan(T.up, T.mask);
  }
  // al ganar el nivel ya no hay intento que enseñar (lo llama ppHabAlGanar)
  function gana(T) { if (PP_P && PP_P.repite && PP_P.repite.g === T.d.g) PP_P.repite = null; }
  return Object.freeze({ analisis, quien, alEmpezar, antes, foto, deshace, trasToque, gana });
})();

;
// Fans of Pop · COMPAÑEROS DE PESADILLA DE LA REGIÓN 3 (aplicación; tarea 723): lo que hacen en el nivel de Pesadilla (Lights Out) los cinco escondidos de noche
// del Mundo Píxel. Al empezar: Arranque (pArranque: los toques de la primera fila que son de la solución no gastan toque), Filas en verde (pVerde) y Caliente o
// frío (pCalor: tras cada toque su barrita sube si te acercaste y baja si no). Con botón en la barra de ayudas: Foto de la solución (pFoto: la solución mínima,
// 2 segundos) y Guardar partida (pGuarda: la primera pulsación guarda el tablero y la segunda vuelve a él). Las cuentas, en js/comun/coleccion/habilidades-pesadilla-r3.js;
// el dibujo, en js/comun/mundos/pesadilla-pinta-r3.js. Su estado vive en T.habP.r3 y los ganchos son los de la región 2 (js/comun/mundos/habilidades-pesadilla.js).
'use strict';
const PP_PES_R3_APP = (() => {
  const FOTO_SEG = 2;
  // el estado: casillas del Arranque aún gratis, la barrita y el mínimo antes del toque, la partida guardada y la Foto (pedida y hasta cuándo se ve)
  // (y su propia cuenta del tablero: la de la región 2 se usa solo si ya existe, para no encender sus ganchos sin un compañero suyo en el equipo)
  const estado = T => T.habP.r3 || (T.habP.r3 = { arranque: new Set(), calor: PP_PES_R3.CALOR.salida, antes: null, guardada: null, fotoPide: false, fotoHasta: -1, base: null, ana: null, firma: '' });
  function analisis(T) {
    if (T.habP.r2) return PP_PES_APP.analisis(T);
    const E = estado(T), firma = T.up.join('');
    if (E.ana && E.firma === firma) return E.ana;
    if (!E.base) E.base = PP_PES.nucleo(T.n, T.mask, (n, m, i) => ppAfectaLO(T.reg, n, m, i));
    E.ana = PP_PES.analiza(T.n, [...T.sol], E.base); E.firma = firma;
    return E.ana;
  }
  const optima = T => [...analisis(T).optima];
  const quien = (T, k) => (T && T.habP && T.habP.r3 ? ppHabQuien(T.d, k) : null);
  /* ---------- al empezar el nivel ---------- */
  function arranque(T) {
    const E = estado(T);
    E.arranque = new Set(PP_PES_R3.arranque(T.n, T.mask, optima(T)));
    return E.arranque.size ? tr('Los toques buenos de la primera fila, gratis') : null;
  }
  const EMPIEZA = Object.freeze({
    pArranque: T => arranque(T),
    pVerde: T => { estado(T); return tr('Las filas que ya no hacen falta, en verde'); },
    pCalor: T => { estado(T); return tr('Tras cada toque te digo si te acercas'); },
  });
  // lo llama ppHabAlEmpezarLO: el texto, o null si este compañero no es de estos (los de botón solo preparan su estado)
  function alEmpezar(T, fx) {
    if (fx.pFoto || fx.pGuarda) estado(T);
    const k = Object.keys(EMPIEZA).find(c => fx[c]);
    return k ? EMPIEZA[k](T) : null;
  }
  /* ---------- en cada toque ---------- */
  // antes de un toque normal (no martillo ni bomba; ya con la foto de Marcha atrás hecha): el Arranque lo hace gratis y el Caliente o frío mira dónde estabas
  function antes(T, i) {
    const E = T.habP.r3; if (!E || PP_AYUDA.modo || !T.mask[i]) return;
    if (E.arranque.delete(i)) { T.gratis++; ppFxHabilidad(quien(T, 'pArranque')); ppFlota(tr('¡Toque gratis!'), null, 'abajo', '#3a8ee6'); }
    E.antes = quien(T, 'pCalor') ? analisis(T).minimo : null;
  }
  // después de cada toque tuyo: la barrita del Caliente o frío
  function trasToque(T) {
    const E = T.habP.r3; if (!E || E.antes === null || T.hecho) return;
    const r = PP_PES_R3.calor(E.calor, E.antes, analisis(T).minimo);
    E.calor = r.nivel; E.antes = null;
    ppFlota(r.sube ? tr('¡Caliente!') : tr('Frío…'), null, 'abajo', r.sube ? '#ff6a3a' : '#3a8ee6');
  }
  // lo que la foto de Marcha atrás guarda de estas (se mezcla con PP_HAB.foto): las casillas del Arranque y la barrita
  function foto(T) {
    const E = T.habP.r3; if (!E) return {};
    return { r3arranque: [...E.arranque], r3calor: E.calor };
  }
  function deshace(T, f) {
    const E = T.habP.r3; if (!E || !f || !f.r3arranque) return;
    E.arranque = new Set(f.r3arranque); E.calor = f.r3calor; E.antes = null;
  }
  /* ---------- los botones ---------- */
  // Foto de la solución: la solución mínima se ve 2 segundos (la cuenta del tiempo, al pintar)
  function fotoSol(id) {
    const T = PP_P && PP_P.T; if (!ppHabLibre(T)) return;
    estado(T).fotoPide = true; T.habP.usados[id] = (T.habP.usados[id] || 0) + 1;
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡Mira bien! 2 segundos'), null, 'medio', '#ff8a2a'); play('ppPista');
    ppBarraAyudas();
  }
  // ¿se está viendo la Foto ahora? (la primera vez que se pinta tras pedirla, arranca su tiempo). Devuelve las casillas o null
  function fotoVista(T, t) {
    const E = T.habP && T.habP.r3; if (!E) return null;
    if (E.fotoPide) { E.fotoPide = false; E.fotoHasta = t + FOTO_SEG; }
    return t < E.fotoHasta ? optima(T) : null;
  }
  // Guardar partida: la primera pulsación guarda; la segunda vuelve a lo guardado (y ahí se gasta)
  function guarda(id) {
    const T = PP_P && PP_P.T; if (!ppHabLibre(T)) return;
    const E = estado(T);
    if (!E.guardada) {
      E.guardada = Object.freeze({ ...PP_HAB.foto(T), ...PP_PES_APP.foto(T), ...foto(T) });
      ppFxHabilidad(id); ppFlota(tr('¡Partida guardada! Pulsa otra vez para volver'), null, 'medio', '#4fc964'); play('ppPista');
      ppBarraAyudas(); return;
    }
    vuelve(T, id);
  }
  // vuelve a la partida guardada y gasta el Guardar partida. true si ha vuelto
  function vuelve(T, id) {
    const E = estado(T), f = E.guardada, r = f ? PP_HAB.vuelve(f) : { ok: false };
    if (!r.ok) return false;
    Object.assign(T, r.tablero, { habModo: null }); PP_PES_APP.deshace(T, f); deshace(T, f);
    E.guardada = null; T.habP.usados[id] = (T.habP.usados[id] || 0) + 1; T.habP.foto = null;
    PP_FX.celdas = {}; for (let i = 0; i < T.up.length; i++) if (T.mask[i]) PP_FX.celdas[i] = { t: 0, dir: T.up[i] ? 'sube' : 'pop', demora: 0 };
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡De vuelta a tu partida guardada!'), null, 'medio', '#4fc964'); play('ppCura');
    ppBarraAyudas();
    return true;
  }
  // al quedarte sin toques con una partida guardada, vuelves a ella sola (con el botón ya no se puede: el nivel está parado). Lo llama ppHabRescata
  function alSinToques(T) {
    const id = guardada(T) && ppHabQuien(T.d, 'pGuarda');
    return id ? vuelve(T, id) : false;
  }
  // ¿hay partida guardada? (su botón se ve encendido)
  const guardada = T => !!(T && T.habP && T.habP.r3 && T.habP.r3.guardada);
  // Filas en verde: las filas que ya no necesitan toques (vacío si no está en el equipo)
  const verdes = T => (quien(T, 'pVerde') ? PP_PES_R3.filasVerdes(T.n, T.mask, optima(T)) : []);
  // la barrita del Caliente o frío (null si no está en el equipo)
  const calor = T => (quien(T, 'pCalor') ? T.habP.r3.calor : null);
  return Object.freeze({ alEmpezar, antes, trasToque, foto, deshace, fotoSol, fotoVista, guarda, guardada, alSinToques, verdes, calor });
})();

;
// Fans of Pop · VISTA PREVIA DEL SATELITÍN (adaptador; tarea 152, nodo B3c): con el Satelitín en el equipo de Pesadilla, dejar el dedo sobre una
// burbuja sin levantarlo enseña qué casillas cambiarían; al soltar tras verlo no se gasta toque. Un toque corto va como siempre, pero se da al
// SOLTAR (sin Satelitín el toque se da al pulsar, como antes: este archivo no entra). Si el dedo se va de la burbuja antes de verlo, no hay toque.
// Los dedos llegan desde js/principal.js; lo que se ve lo pinta js/comun/mundos/pesadilla-pinta.js. Los tableros de Pesadilla son de 6x6 como mucho:
// no tienen zoom (js/comun/zoom/zoom-tablero.js), y con él activo este archivo no actúa.
'use strict';
const PP_VISTA = (() => {
  const ESPERA = 350, MARGEN = 14;   // ms hasta que se ve; píxeles del lienzo que puede moverse el dedo sin que cuente como arrastre
  const est = { id: null, T: null, i: -1, x: 0, y: 0, ver: false, fuera: false, reloj: 0 };
  const libre = () => { clearTimeout(est.reloj); Object.assign(est, { id: null, T: null, i: -1, ver: false, fuera: false, reloj: 0 }); };
  // ¿ahora un toque en la burbuja va por la vista previa? Solo en un nivel de Pesadilla con Satelitín y sin otra ayuda eligiendo burbuja
  function aplica(T) {
    if (!T || !T.habP || !PP_PES_APP.quien(T, 'pVista') || !ppHabLibre(T) || PP_PANT.actual !== 'sala') return false;
    return !T.habModo && !PP_AYUDA.modo && !PP_ZOOM.activo(T.n);
  }
  const celdaEn = (T, x, y) => { const i = ppCeldaEn(ppGeom(T.n), x, y); return i >= 0 && T.mask[i] ? i : -1; };
  function muestra() {
    if (est.id === null || !PP_P || PP_P.T !== est.T) { libre(); return; }   // otro tablero: no hay nada que soltar
    if (!aplica(est.T)) return;   // (cortinilla, ayuda eligiendo...) no se enseña nada; el dedo sigue siendo nuestro y al soltar se resuelve (arriba)
    est.ver = true; play('ppPista'); ppFxHabilidad(PP_PES_APP.quien(est.T, 'pVista'));
  }
  // pulsar: true si el Satelitín se queda con el dedo (entonces el toque, si lo hay, se da al soltar)
  function abajo(id, x, y) {
    const T = PP_P && PP_P.T;
    if (est.id !== null || !aplica(T)) return false;
    const i = celdaEn(T, x, y); if (i < 0) return false;
    Object.assign(est, { id, T, i, x, y, ver: false, fuera: false }); est.reloj = setTimeout(muestra, ESPERA);
    return true;
  }
  // mover: viendo, la vista sigue al dedo; sin ver, alejarse de la burbuja lo deja en arrastre (ya no habrá toque)
  function mueve(id, x, y) {
    if (id !== est.id) return false;
    if (est.ver) { const i = celdaEn(est.T, x, y); if (i >= 0) est.i = i; return true; }
    if (Math.hypot(x - est.x, y - est.y) > MARGEN) est.fuera = true;
    return true;
  }
  // soltar: tras ver, nada; sin ver y sin arrastre, el toque de siempre (ppToque mira si ahora vale; si el tablero ya no es el mismo, nada)
  function arriba(id) {
    if (id !== est.id) return false;
    const { T, i, ver, fuera } = est; libre();
    if (!ver && !fuera && PP_P && PP_P.T === T) ppToque(i);
    return true;
  }
  // las casillas que enseña ahora (con cómo cambiarían), o [] si no hay vista
  const celdas = T => (est.ver && est.T === T ? PP_PES.vista(T.n, T.mask, T.up, est.i, (n, m, i) => ppAfectaLO(T.reg, n, m, i)) : []);
  return Object.freeze({ abajo, mueve, arriba, cancela: libre, celdas });
})();

;
// Fans of Pop · LOLA EXPLICA LA REGLA DE LA PESADILLA DEL VALLE (adaptador; tarea 574, sigue a la 572 y a PP_PES_REGLA, regiones/pesadilla-reglas.js).
// La primera vez que juegas la Pesadilla de cada regla (aspa, aspa grande, larga, damero, aspa y cruz) Lola dice UNA frase corta y la manita señala una
// burbuja con sus casillas brillando (lo que cambiaría): enseñar jugando, sin leer (Pepins, 09-12-2026, boceto A). Desaparece con el primer toque. Aparte, en
// el mundo del damero cada burbuja lleva su marca durante todo el nivel: X = aspa, + = cruz (boceto C). Sin arte nuevo: solo trazos. Las frases están en
// PP_TUTO (js/comun/pantallas/lola.js, claves pes_<regla>); lo llaman ppTutorialesCamino (js/comun/partida/partida.js) y ppPesPinta (pesadilla-pinta.js).
'use strict';
const PP_PES_LOLA = (() => {
  const COLOR = Object.freeze({ brillo: '#ffd23f', tinta: '#1a1030', marca: '#ffffff' });
  // la clave de la frase de una regla (null si esa Pesadilla es la de siempre y no hay nada nuevo que explicar)
  const claveDe = reg => (reg && PP_TUTO['pes_' + reg] ? 'pes_' + reg : null);
  // al empezar un nivel de Pesadilla: si Lola dice la frase ahora (primera vez), el tablero guarda su demostración: la burbuja de la solución y lo que cambiaría
  function explica(T, d) {
    const k = claveDe(d.reg); if (!T || !d.lo || !k) return;
    const antes = !!SAVE.tuto[k]; ppTutorial(k);
    if (antes || !SAVE.tuto[k] || !T.sol.size) return;
    const i = [...T.sol][0];
    T.demo = { i, celdas: ppAfectaLO(T.reg, T.n, T.mask, i) };
  }
  // ¿se ve ahora la demostración? Hasta el primer toque, y no mientras entra el tablero
  const verDemo = T => !!(T.demo && !T.tocado && !T.hecho);
  // la marca de una burbuja del damero: X (aspa) o + (cruz), con borde oscuro para verse sobre cualquier color
  function marca(c, cx, cy, r, aspa) {
    const k = r * 0.36; c.lineCap = 'round';
    for (const [col, ancho] of [[COLOR.tinta, 9], [COLOR.marca, 5]]) {
      c.lineWidth = ancho; c.strokeStyle = col; c.beginPath();
      if (aspa) { c.moveTo(cx - k, cy - k); c.lineTo(cx + k, cy + k); c.moveTo(cx + k, cy - k); c.lineTo(cx - k, cy + k); }
      else { c.moveTo(cx - k * 1.2, cy); c.lineTo(cx + k * 1.2, cy); c.moveTo(cx, cy - k * 1.2); c.lineTo(cx, cy + k * 1.2); }
      c.stroke();
    }
  }
  function pintaMarcas(c, T, g, r) {
    c.save(); c.globalAlpha = 0.85;
    for (let i = 0; i < T.up.length; i++) { if (!T.mask[i]) continue; const [cx, cy] = ppCentro(g, i); marca(c, cx, cy, r, (i % T.n + Math.floor(i / T.n)) % 2 === 0); }
    c.restore();
  }
  // las casillas que cambiarían: aro amarillo que late, y en la que se toca, la manita
  function pintaDemo(c, T, g, r, t) {
    const pulso = 0.5 + 0.5 * Math.sin(t * 5);
    c.save();
    for (const i of T.demo.celdas) {
      const [cx, cy] = ppCentro(g, i);
      c.beginPath(); c.arc(cx, cy, r * (1.02 + 0.06 * pulso), 0, Math.PI * 2); c.fillStyle = 'rgba(255,210,63,' + (0.25 + 0.2 * pulso) + ')'; c.fill();
      c.lineWidth = 7; c.strokeStyle = COLOR.tinta; c.stroke(); c.lineWidth = 4; c.strokeStyle = COLOR.brillo; c.stroke();
    }
    c.restore();
    const [mx, my] = ppCentro(g, T.demo.i); ppMano(c, mx, my, t);
  }
  // lo que se pinta encima del tablero de Pesadilla (lo llama ppPesPinta)
  function pinta(c, T, t) {
    if (!T.lo || !T.reg || T.hecho || PP_FX.entrada > 0.02) return;
    const g = ppGeom(T.n), r = g.celda * 0.4;
    if (T.reg === 'damero') pintaMarcas(c, T, g, r);
    if (verDemo(T)) pintaDemo(c, T, g, r, t);
  }
  return Object.freeze({ claveDe, explica, verDemo, pinta });
})();

;
// Fans of Pop · DIBUJO DE LOS COMPAÑEROS DE PESADILLA DE LA REGIÓN 3 (adaptador; tarea 723): sobre el tablero, las Filas en verde (una banda verde en cada fila
// que ya no necesita toques), la Foto de la solución (aros amarillos en las casillas de la solución, 2 segundos) y la barrita del Caliente o frío (5 rayitas
// de azul a rojo encima del tablero). Sin arte nuevo: solo trazos. Lo llama ppPesPinta (js/comun/mundos/pesadilla-pinta.js); el estado, en
// js/comun/mundos/pesadilla-companeros-r3.js.
'use strict';
const PP_PES_R3_COLOR = Object.freeze({ verde: '#4fc964', foto: '#ffd64a', tinta: '#1a1030', calor: Object.freeze(['#3a8ee6', '#5ab8e8', '#ffd64a', '#ff9a3a', '#ff5a3a']) });
// una fila en verde: banda redondeada de la primera a la última casilla de la forma en esa fila
function ppPesR3PintaFila(c, g, mask, y) {
  const xs = []; for (let x = 0; x < g.n; x++) if (mask[y * g.n + x]) xs.push(x);
  if (!xs.length) return;
  const x0 = xs[0], x1 = xs[xs.length - 1];
  c.save(); c.lineWidth = 5; c.strokeStyle = PP_PES_R3_COLOR.verde; c.fillStyle = 'rgba(79,201,100,0.2)';
  c.beginPath(); c.roundRect(g.x + x0 * g.celda - 4, g.y + y * g.celda + 3, (x1 - x0 + 1) * g.celda + 8, g.celda - 6, g.celda / 2); c.fill(); c.stroke(); c.restore();
}
// una casilla de la Foto: aro amarillo con brillo
function ppPesR3PintaFoto(c, cx, cy, r) {
  c.save(); c.beginPath(); c.arc(cx, cy, r * 1.05, 0, Math.PI * 2); c.fillStyle = 'rgba(255,214,74,0.35)'; c.fill();
  c.lineWidth = 7; c.strokeStyle = PP_PES_R3_COLOR.tinta; c.stroke(); c.lineWidth = 4; c.strokeStyle = PP_PES_R3_COLOR.foto; c.stroke(); c.restore();
}
// la barrita del Caliente o frío: 5 rayitas, encendidas hasta su nivel
function ppPesR3PintaCalor(c, g, nivel) {
  const n = PP_PES_R3.CALOR.tope, ancho = 26, hueco = 5, total = n * ancho + (n - 1) * hueco, x0 = g.x + g.lado / 2 - total / 2, y = g.y - 30;
  c.save();
  for (let k = 0; k < n; k++) {
    c.beginPath(); c.roundRect(x0 + k * (ancho + hueco), y, ancho, 16, 6);
    c.fillStyle = k < nivel ? PP_PES_R3_COLOR.calor[k] : 'rgba(255,255,255,0.35)'; c.fill();
    c.lineWidth = 3; c.strokeStyle = PP_PES_R3_COLOR.tinta; c.stroke();
  }
  c.restore();
}
// lo que se pinta encima del tablero de un nivel de Pesadilla con estos compañeros (nada si no hay ninguno o aún entra el tablero)
function ppPesPintaR3(c, T, t) {
  if (!T.habP || !T.habP.r3 || T.hecho || PP_FX.entrada > 0.02) return;
  const g = ppGeom(T.n), r = g.celda * 0.4;
  for (const y of PP_PES_R3_APP.verdes(T)) ppPesR3PintaFila(c, g, T.mask, y);
  const foto = PP_PES_R3_APP.fotoVista(T, t);
  if (foto) for (const i of foto) { const [cx, cy] = ppCentro(g, i); ppPesR3PintaFoto(c, cx, cy, r); }
  const calor = PP_PES_R3_APP.calor(T);
  if (calor !== null) ppPesR3PintaCalor(c, g, calor);
}

;
// Fans of Pop · DIBUJO DE LOS COMPAÑEROS DE PESADILLA DE LA REGIÓN 2 (adaptador; tarea 152, nodo B3c): sobre el tablero, la cuenta de la Bola de
// cristal («Mínimo: N»), las X del Descarte, los números de tu mejor intento (Repetición) y las casillas de la Vista previa (naranja: se
// levantaría; azul: se hundiría). Sin arte nuevo: solo trazos. Lo llama ppPintaSala (js/comun/dibujo/pintar.js) tras el tablero; el estado, en
// js/comun/mundos/pesadilla-companeros.js y el dedo, en js/comun/mundos/pesadilla-vista.js.
'use strict';
const PP_PES_COLOR = Object.freeze({ sube: '#ff8a2a', baja: '#3a8ee6', tacha: '#e0344a', intento: '#1f9ea0', tinta: '#1a1030' });
// la X roja del Descarte sobre una burbuja
function ppPesPintaTacha(c, cx, cy, r) {
  c.save(); c.beginPath(); c.arc(cx, cy, r * 0.95, 0, Math.PI * 2); c.fillStyle = 'rgba(26,16,48,0.35)'; c.fill();
  c.lineCap = 'round'; const k = r * 0.5;
  for (const [color, ancho] of [[PP_PES_COLOR.tinta, 11], [PP_PES_COLOR.tacha, 6]]) {
    c.lineWidth = ancho; c.strokeStyle = color; c.beginPath(); c.moveTo(cx - k, cy - k); c.lineTo(cx + k, cy + k); c.moveTo(cx + k, cy - k); c.lineTo(cx - k, cy + k); c.stroke();
  }
  c.restore();
}
// el número de tu mejor intento, en un aro
function ppPesPintaNumero(c, cx, cy, r, n) {
  c.save(); c.beginPath(); c.arc(cx, cy, r * 0.62, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fill();
  c.lineWidth = 5; c.strokeStyle = PP_PES_COLOR.intento; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);
  ppTexto(c, String(n), cx, cy + 1, 26, PP_PES_COLOR.tinta, 'center', '#ffffff'); c.restore();
}
// una casilla de la vista previa: aro del color de lo que le pasaría y una flecha (arriba: se levanta; abajo: se hunde)
function ppPesPintaVista(c, cx, cy, r, sube) {
  const col = sube ? PP_PES_COLOR.sube : PP_PES_COLOR.baja, s = sube ? -1 : 1;
  c.save(); c.beginPath(); c.arc(cx, cy, r * 1.05, 0, Math.PI * 2); c.fillStyle = col + '55'; c.fill(); c.lineWidth = 6; c.strokeStyle = col; c.stroke();
  c.beginPath(); c.moveTo(cx - r * 0.3, cy - s * r * 0.15); c.lineTo(cx + r * 0.3, cy - s * r * 0.15); c.lineTo(cx, cy + s * r * 0.3); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = PP_PES_COLOR.tinta; c.stroke(); c.restore();
}
// el rótulo de la cuenta: «Mínimo: N» (con el núcleo demasiado grande, «Mínimo: N o menos»: solo se sabe una cota)
function ppPesPintaBola(c, T, g) {
  const a = PP_PES_APP.analisis(T); if (!T.sol.size) return;
  ppTexto(c, a.exacto ? tr('Mínimo: {n}', { n: a.minimo }) : tr('Mínimo: {n} o menos', { n: a.minimo }), g.x + g.lado, g.y - 16, 24, '#fff', 'right', PP_PES_COLOR.tinta);
}
// lo que se pinta encima del tablero de un nivel de Pesadilla con estos compañeros (nada si no hay ninguno o aún entra el tablero)
function ppPesPinta(c, T, t) {
  PP_PES_LOLA.pinta(c, T, t);   // la regla de la Pesadilla del Valle: la demostración de Lola y las marcas del damero (pesadilla-lola.js, tarea 574)
  ppPesPintaR3(c, T, t);   // los de la región 3: filas en verde, la Foto de la solución y la barrita del Caliente o frío (js/comun/mundos/pesadilla-pinta-r3.js)
  if (!T.habP || !T.habP.r2 || T.hecho || PP_FX.entrada > 0.02) return;
  const E = T.habP.r2, g = ppGeom(T.n), r = g.celda * 0.4;
  if (PP_PES_APP.quien(T, 'pBola')) ppPesPintaBola(c, T, g);
  if (PP_PES_APP.quien(T, 'pDescarte')) { PP_PES_APP.analisis(T); for (const i of E.marcas) { const [cx, cy] = ppCentro(g, i); ppPesPintaTacha(c, cx, cy, r); } }
  if (E.repite.length) {
    E.repite.forEach((i, k) => { const [cx, cy] = ppCentro(g, i); ppPesPintaNumero(c, cx, cy, r, k + 1); });
    ppTexto(c, tr('Tu mejor intento'), g.x, g.y - 16, 22, '#fff', 'left', PP_PES_COLOR.tinta);
  }
  for (const v of PP_VISTA.celdas(T)) { const [cx, cy] = ppCentro(g, v.i); ppPesPintaVista(c, cx, cy, r, v.sube); }
}

;
// Fans of Pop · HABILIDADES DE DUELOS (aplicación; tarea #142, ADR 157, nodo n5): lo que hace el equipo de Duelos SOLO contra la máquina
// (los niveles con duelo de js/comun/nim/nimnivel.js y el duelo contra el CEO de js/modos/duelo/duelo.js; js/modos/duelo/pvp.js no llama a nada de aquí: contra gente el
// duelo es limpio). Lupa (dPista, una pista gratis por duelo), Otra vez (dDeshaz, un deshacer gratis por duelo, en tu turno), Despiste
// (dFallo, el rival se equivoca más), Saque (dSaque, eliges quién empieza), Pellizco (dQuita, quitas una burbuja antes de empezar) y
// Hucha (dMonedas, monedas de más al ganar). A 5 estrellas (tarea #294): dos lupas, dos deshacer, dos burbujas quitadas y el Saque te
// chiva con quién empiezas ganando. Las cuentas, en js/comun/coleccion/habilidades.js; el Pellizco y el Saque del duelo contra el CEO, en js/modos/duelo/duelo.js.
// Los cinco de la región 2 (tarea 152, B3b; solo en los niveles con duelo, no en el del CEO): Escudo (dEscudo, tu primer turno la barra de estrellas no baja; tarea 798), Turbo (dTurbo, dos turnos
// seguidos), Prohibido el paso (dCierra), Regalito (dRegalo) y Cañonazo (dCanon); las tres últimas solo en duelos por filas. Su lógica, pura, en js/comun/nim/duelo-mesa.js.
'use strict';
// el equipo de Duelos
const ppHabDEquipo = () => (PP_P && PP_P.T && PP_P.T.d && (PP_P.T.d.practica || PP_P.T.d.guiado) ? [] : ppEquipoDe('D'));   // en una práctica guiada o el jefe tutorial el equipo no actúa (tarea 1005): descuadraría sus pasos
const ppHabDQuien = k => PP_HAB.conHab(ppHabDEquipo(), ppFxDe, k)[0] || null;
const ppHabDTiene = k => ppHabDQuien(k) !== null;
const ppHabDSuma = k => PP_HAB.suma(ppHabDEquipo(), ppFxDe, k);
// las veces por duelo de una de «una vez» (1; 2 a las 5 estrellas)
const ppHabDUsos = k => PP_HAB.usos(ppHabDEquipo(), ppFxDe, k);
// quién luce al dar una pista (tarea 836): el compañero de la Lupa (dPista) si la pista es la gratis del equipo; Lola si es la suya, comprada o tras perder
const ppHabDQuienPista = gratis => (gratis && ppHabDUsos('dPista') ? ppHabDQuien('dPista') : 'lola');
// Otra vez: ¿queda algún deshacer gratis en este duelo? (N: el estado del duelo del nivel, T.nim; N.deshacesGratis, los gastados)
const ppHabDDeshazGratis = N => PP_HAB.queda(ppHabDUsos('dDeshaz'), N.deshacesGratis);
// Despiste: la probabilidad de fallo del rival con lo que suma el equipo
const ppHabDFallo = base => PP_HAB.fallo(base, ppHabDSuma('dFallo'));
// Hucha: las monedas de más al ganar al CEO (los niveles con duelo las suman a su premio: ppHabAlGanar). Devuelve cuántas
function ppHabDMonedas() {
  const n = ppHabDSuma('dMonedas');
  if (n) { SAVE.monedas += n; ppFxHabilidad(ppHabDQuien('dMonedas')); PP_ATAQUE_FX.luce(ppHabDQuien('dMonedas')); }   // luce: solo se ve (js/comun/ataques/ataques-fx.js)
  return n;
}
/* ---------- antes del primer turno: Pellizco y Saque ---------- */
// ¿hay algo que hacer antes del primer turno?
const ppHabDPrevia = () => !ppDmEnJuego() && (ppHabDTiene('dQuita') || ppHabDTiene('dSaque'));   // con manía, Pellizco y Saque no actúan
// los pasos de antes del primer turno. `p`: { T, natural() → 'yo' | 'rival' (quién empezaría sin Saque), empieza(quien) };
// p.quitadas: las burbujas que ya ha quitado el Pellizco; p.sinQuitar: se ha saltado
const ppHabDQuitaMas = p => !p.sinQuitar && PP_HAB.queda(ppHabDUsos('dQuita'), p.quitadas) && PP_HAB.puedeQuitar(p.T.up, p.T.mask);
function ppHabDPreviaSigue(p) {
  if (ppHabDQuitaMas(p)) { ppHabDVentanaQuita(p); return; }
  if (ppHabDTiene('dSaque')) { ppHabDVentanaSaque(p); return; }
  p.empieza(p.natural());
}
function ppHabDVentanaQuita(p) {
  const id = ppHabDQuien('dQuita');
  const t = ppAbre(`<h2>${tr(PP_COMP.HAB.quita.nombre)}</h2><p class="pp-sub">${tr('{n} puede quitar una burbuja del tablero antes de empezar.', { n: tr(ppSlimeDe(id).nombre) })}</p>`);
  t.appendChild(ppBoton(tr('ELEGIR BURBUJA'), 'pp-btn', () => { ppCierra(); p.eligiendo = id; ppFlota(tr('Toca la burbuja que quieras quitar'), null, 'medio', '#ff8a2a'); }));
  t.appendChild(ppBoton(tr('Saltar'), 'pp-btn2 pp-azul', () => { ppCierra(); p.sinQuitar = true; ppHabDPreviaSigue(p); }));
}
function ppHabDVentanaSaque(p) {
  const id = ppHabDQuien('dSaque');
  const t = ppAbre(`<h2>${tr(PP_COMP.HAB.salida.nombre)}</h2><p class="pp-sub">${tr('{n} te deja elegir quién empieza el duelo.', { n: tr(ppSlimeDe(id).nombre) })}</p>${ppHabDChivaSaque(p)}`);
  const elige = quien => () => { ppCierra(); ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); p.empieza(quien); };
  t.appendChild(ppBoton(tr('EMPIEZO YO'), 'pp-btn', elige('yo')));
  t.appendChild(ppBoton(tr('EMPIEZA EL RIVAL'), 'pp-btn2 pp-azul', elige('rival')));
}
// el Saque a 5 estrellas: con quién empiezas ganando (Nim: gana quien mueve si ppNimGana); sin estrellas de más, nada
function ppHabDChivaSaque(p) {
  if (!PP_HAB.extra(ppHabDUsos('dSaque'))) return '';
  return `<p class="pp-sub">${ppNimGanaT(p.T) ? tr('Truco: si empiezas tú, vas ganando.') : tr('Truco: si empieza el rival, vas ganando.')}</p>`;
}
// el toque que quita la burbuja del Pellizco (`estado`: T.nim o PP_DUELO). true si el toque era para eso
function ppHabDQuitaToque(estado, i) {
  const p = estado && estado.previa; if (!p || !p.eligiendo) return false;
  const T = p.T, r = PP_HAB.quita(T.up, T.mask, i);
  if (!r.ok) return true;
  T.up = r.up;
  ppFxToque(T, i, { pops: [i], grietas: [], subes: [], hecho: false }); ppFxHabilidad(p.eligiendo); PP_ATAQUE_FX.luce(p.eligiendo, 'tablero', i); play('ppSalto');
  p.eligiendo = null; p.quitadas = (p.quitadas || 0) + 1;
  ppHabDPreviaSigue(p);
  return true;
}
// en un nivel con duelo (lo llama ppEmpiezaNivel cuando T.nim.turno es 'espera', puesto por ppNimEmpieza)
function ppHabNimPrevia(T) {
  T.nim.previa = { T, natural: () => (ppNimGanaT(T) ? 'yo' : 'rival'), empieza: quien => ppHabNimTurno(T, quien) };
  ppHabDPreviaSigue(T.nim.previa);
}
function ppHabNimTurno(T, quien) {
  const N = T.nim; N.previa = null;
  if (!PP_P || PP_P.T !== T || N.fin) return;
  N.turno = quien;
  if (quien === 'rival') setTimeout(() => ppNimRival(T), 700); else ppNimFoto(T);
  ppNimBoton(); ppBarraAyudas();
}
const PP_HAB_D2 = (() => {
  /* ---------- los compañeros de la región 2: Escudo, Turbo, Prohibido el paso, Regalito y Cañonazo (niveles con duelo; N = T.nim) ---------- */
  // su estado en el duelo: usadas de cada una, la que se está eligiendo, el Turbo armado, la fila cerrada al rival y el Escudo (ya visto y ya gastado)
  const estado = N => (N.habD = N.habD || { usadas: {}, modo: null, turbo: false, cerrado: null, escudoVisto: false, escudoGastado: false });
  // las que cambian las filas solo valen por filas (con la escalera de duelos, en el difícil de cada mundo; no en los jefes de tramo o cruz)
  const porFilas = N => !N.regla || N.regla === 'filas';
  const MESA = Object.freeze({ dCierra: true, dRegalo: true, dCanon: true });
  // ¿le queda una vez a esta? (con la forma del duelo y su turno)
  const leQueda = (N, k) => PP_HAB.queda(ppHabDUsos(k), estado(N).usadas[k]);
  const gasta = (N, k) => { const h = estado(N); h.usadas[k] = (h.usadas[k] || 0) + 1; h.modo = null; };
  // ¿es tu turno y puedes actuar (nada a medias, sin ventana ni cortinilla)?
  const libre = T => !!T && !!T.nim && T.nim.turno === 'yo' && !T.nim.fin && !T.nim.previa && !T.hecho && !ppCortActiva();
  const mesaFilas = T => PP_DUELO_MESA.cuentas(T.mask, T.up, T.nim.grupo || PP_DUELO_MESA.base(T.n, T.mask));
  // el grupo de la burbuja i (la fila, si no se ha partido ninguna)
  const grupoDe = (T, i) => (T.nim.grupo ? T.nim.grupo[i] : Math.floor(i / T.n));
  // Escudo (tarea 798): en tu primer turno de cada duelo la barra de estrellas no baja. ¿La para ahora? (sin efectos; lo mira ppDcReloj)
  const escudoCubre = N => ppHabDTiene('dEscudo') && !estado(N).escudoGastado;
  // la primera vez que la para, el Conejo luce y lo dice
  function escudoEstrena(N) {
    const h = estado(N), id = ppHabDQuien('dEscudo'); if (h.escudoVisto) return;
    h.escudoVisto = true; if (!id) return;
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡Escudo! La barra no baja este turno'), null, 'medio', '#4fc964'); play('ppPremio');
  }
  // le toca al rival: si ya te cubrió un turno, se gasta (lo llama ppNimRival)
  function escudoAcaba(N) { const h = estado(N); if (h.escudoVisto) h.escudoGastado = true; }
  // ¿hay Turbo armado y por gastar? Al acabar tu jugada, en vez de pasar al rival, vuelves a jugar (lo llama ppNimListo)
  const turboArmado = N => !!(N.habD && N.habD.turbo);
  function turboJuega(T) {
    const N = T.nim, id = ppHabDQuien('dTurbo');
    gasta(N, 'dTurbo'); N.habD.turbo = false;
    N.fila = null; N.esta = []; N.inicio = null; N.pistaNim = null;
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id); ppFlota(tr('¡Turbo! Vuelves a jugar'), null, 'medio', '#ff8a2a'); play('ppSalto');
    ppNimFoto(T); ppNimBoton(); ppBarraAyudas();
  }
  // ¿gana el rival que mueve ahora? Con una fila cerrada, solo cuentan sus jugadas permitidas
  const ganaRival = T => {
    const h = T.nim.habD;
    return h && h.cerrado !== null && h.cerrado !== undefined ? PP_DUELO_MESA.ganaSin(ppFilasDuelo(T), h.cerrado, ppNimGana) : ppNimGanaT(T);
  };
  // la fila cerrada al rival para su turno (la apaga ppNimRival al jugar: solo vale un turno); null si no hay
  function cierreRival(N) {
    const h = N.habD; if (!h || h.cerrado === null || h.cerrado === undefined) return null;
    return h.cerrado;
  }
  // los botones: uno por compañero de duelo con habilidad de botón que aún no ha ayudado (los llama ppBarraAyudas, js/comun/tienda/potenciadores.js)
  const BOTON = Object.freeze({ dTurbo: id => turboBoton(id), dCierra: id => eligeBoton(id, 'dCierra'), dRegalo: id => eligeBoton(id, 'dRegalo'), dCanon: id => eligeBoton(id, 'dCanon') });
  function botones(barra, T) {
    const N = T.nim;
    if (N.dm) return;   // con manía (jefes del Valle Arcoíris), las de botón no actúan: el motor de la manía no las conoce (js/comun/nim/duelo-manias-juego.js)
    for (const k of Object.keys(BOTON)) {
      const id = ppHabDQuien(k);
      if (!id || !leQueda(N, k) || (MESA[k] && !porFilas(N))) continue;
      const h = estado(N), bt = document.createElement('button');
      bt.type = 'button'; bt.className = 'pp-ayuda' + (h.modo === k || (k === 'dTurbo' && h.turbo) ? ' pp-activa' : ''); bt.dataset.id = id;   // su hueco del equipo (ppBarraEquipoDuelo)
      bt.appendChild(ppMiniatura('sl-' + id, 52));
      const nombre = tr(PP_COMP.HAB[PP_COMP.INFO[id].hab].nombre);
      bt.insertAdjacentHTML('beforeend', `<b>${tr('GRATIS')}</b><i>${nombre}</i>`);
      bt.setAttribute('aria-label', nombre);
      bt.onclick = () => { play('select'); BOTON[k](id); };
      barra.appendChild(bt);
    }
  }
  // Turbo: pulsarlo lo arma (otra vez, lo desarma); se gasta al acabar la jugada
  function turboBoton() {
    const T = PP_P && PP_P.T; if (!libre(T)) return;
    const h = estado(T.nim); h.turbo = !h.turbo; h.modo = null;
    ppFlota(h.turbo ? tr('Turbo: tras tu jugada, vuelves a jugar') : tr('Turbo desactivado'), null, 'medio', '#ff8a2a');
    ppBarraAyudas();
  }
  // Prohibido el paso, Regalito y Cañonazo: el botón pone a elegir (otra pulsación, cancela); el siguiente toque en el tablero lo aplica
  function eligeBoton(id, k) {
    const T = PP_P && PP_P.T; if (!libre(T)) return;
    const N = T.nim, h = estado(N);
    if (N.esta.length) { ppFlota(tr('Úsalo al empezar tu turno'), null, 'medio', '#ff6ec7'); return; }
    if (k === 'dCierra' && mesaFilas(T).filter(v => v > 0).length < 2) { ppFlota(tr('Solo queda una fila: no se puede cerrar'), null, 'medio', '#ff6ec7'); return; }
    h.modo = h.modo === k ? null : k; PP_AYUDA.modo = null; if (N.habD3) { N.habD3.modo = null; N.habD3.desde = null; }   // y el Teletransporte a medias (región 3)
    if (h.modo) ppFlota(fraseDe(k), null, 'medio', '#ff8a2a');
    ppBarraAyudas();
  }
  // lo que dice al ponerse a elegir
  const fraseDe = k => ({ dCierra: tr('Toca una burbuja de la fila que quieras cerrar'), dRegalo: tr('Toca una burbuja que ya hizo pop para volver a subirla'), dCanon: tr('Toca la última burbuja de la primera parte') })[k];
  // el toque que elige: la fila a cerrar, la burbuja a subir o el sitio del corte. true si el toque era para eso (lo llama ppNimToque)
  function mesaToque(T, i) {
    const N = T.nim, k = N.habD && N.habD.modo; if (!k) return false;
    if (!libre(T) || i < 0 || !T.mask[i]) return true;   // elegir pide tu turno y un sitio del tablero
    const id = ppHabDQuien(k);
    if (k === 'dRegalo') regala(T, N, i, id); else if (k === 'dCanon') corta(T, N, i, id); else cierra(T, N, i, id);
    return true;
  }
  function regala(T, N, i, id) {
    const r = PP_DUELO_MESA.revive(T.mask, T.up, i);
    if (!r.ok) { ppFlota(tr('Toca una burbuja que ya hizo pop'), null, 'medio', '#ff6ec7'); return; }
    T.up = r.up; PP_FX.celdas[i] = { t: 0, dir: 'sube', demora: 0 };
    gasta(N, 'dRegalo'); luce(id, i, tr('¡Regalito! Una burbuja más'));
  }
  function corta(T, N, i, id) {
    const r = PP_DUELO_MESA.parte(T.mask, T.up, N.grupo || PP_DUELO_MESA.base(T.n, T.mask), i);
    if (!r.ok) { ppFlota(r.error === 'sin_resto' ? tr('Ahí no se puede cortar: tiene que quedar algo a cada lado') : tr('Toca una burbuja que esté arriba'), null, 'medio', '#ff6ec7'); return; }
    if (!N.grupo) { N.motorBase = N.motor; N.motor = null; }   // el motor de la escalera de duelos no conoce las filas partidas: se juega con la cuenta del Nim por grupos
    N.grupo = r.grupo; gasta(N, 'dCanon'); luce(id, i, tr('¡Fila partida en dos!'));
  }
  function cierra(T, N, i, id) {
    const g = grupoDe(T, i);
    if (!T.up[i] || !PP_DUELO_MESA.cierreValido(mesaFilas(T), g)) { ppFlota(tr('Esa fila no se puede cerrar'), null, 'medio', '#ff6ec7'); return; }
    estado(N).cerrado = g; gasta(N, 'dCierra'); luce(id, i, tr('¡Fila cerrada para el rival!'));
  }
  function luce(id, i, frase) {
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id, 'tablero', i); ppFlota(frase, null, 'medio', '#ff8a2a'); play('ppSalto'); ppBarraAyudas();
  }
  // al volver atrás con Deshacer: las filas como en la foto `destino` y sin nada a medias (los usos gastados no vuelven)
  function vuelveA(N, destino) {
    N.antes = null;   // el turno vuelve a empezar: ¿ganabas?, se mira de nuevo
    if (N.habD) { N.habD.modo = null; N.habD.turbo = false; N.habD.cerrado = null; }
    N.grupo = destino.grupo ? Array.from(destino.grupo) : null;
    if (!N.grupo && N.motorBase !== undefined) { N.motor = N.motorBase; N.motorBase = undefined; }
  }
  // la foto de las filas, para Deshacer (null: las de siempre)
  const fotoGrupo = N => (N.grupo ? Array.from(N.grupo) : null);
  // las filas partidas y la cerrada, dibujadas (las llama ppPintaFilaNim, js/comun/nim/nimnivel.js)
  function pinta(c, T, t) {
    const N = T.nim, g = ppGeom(T.n);
    if (N.grupo) for (let i = 0; i + 1 < N.grupo.length; i++) {
      if (!T.mask[i] || !T.mask[i + 1] || (i + 1) % T.n === 0 || N.grupo[i] === N.grupo[i + 1]) continue;
      const [x, y] = ppCentro(g, i);
      c.save(); c.lineWidth = 5; c.strokeStyle = '#e8504a'; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(x + g.celda / 2, y - g.celda * 0.46); c.lineTo(x + g.celda / 2, y + g.celda * 0.46); c.stroke(); c.restore();
    }
    const cerrado = cierreRival(N), r = cerrado === null ? null : PP_DUELO_MESA.tramo(T.n, N.grupo || PP_DUELO_MESA.base(T.n, T.mask), cerrado);
    if (!r || N.fin) return;
    c.save(); c.lineWidth = 6; c.strokeStyle = '#e8504a'; c.fillStyle = 'rgba(232,80,74,0.18)'; c.globalAlpha = 0.7 + Math.sin(t * 5) * 0.2;
    c.beginPath(); c.roundRect(g.x - 6 + r.x0 * g.celda, g.y + r.fila * g.celda + 2, (r.x1 - r.x0 + 1) * g.celda + 12, g.celda - 4, g.celda / 2); c.fill(); c.stroke(); c.restore();
  }
  return Object.freeze({ botones, turboBoton, eligeBoton, leQueda, mesaToque, escudoCubre, escudoEstrena, escudoAcaba, turboArmado, turboJuega, ganaRival, cierreRival, grupoDe, vuelveA, fotoGrupo, pinta });
})();

;
// Fans of Pop · HABILIDADES DE DUELOS DE LA REGIÓN 3 (aplicación; tarea 723): los cinco escondidos de día del Mundo Píxel en los niveles con duelo contra la
// máquina (no en el del CEO ni contra gente). Todas con botón en la barra de ayudas (con la miniatura del compañero; se va al gastarlo), una vez por duelo
// (dos a las 5 estrellas): Teletransporte (dTele: tocas una burbuja y luego un hueco de otra fila), Lag (dLag: armado, al pulsar ¡LISTO! el rival tiene que
// reventar 2 o más), Encoger (dEncoger: las filas de 3 o más pierden 1 al momento), Doble fila (dDoble: armada, ese turno vales en dos filas) y Pausa
// (dPausa: ese turno la barra de estrellas no baja; solo en duelos con barra). Las que cambian las filas solo en duelos por filas, como las de la región 2.
// Su lógica pura, en js/comun/nim/duelo-mesa-r3.js; los ganchos, en js/comun/nim/nimnivel.js, js/comun/nim/duelo-cruz.js y js/comun/tienda/potenciadores.js.
'use strict';
const PP_HAB_D3 = (() => {
  // su estado en el duelo: usadas de cada una, la que se está eligiendo, la burbuja de salida del Teletransporte, lo armado y las filas tocadas este turno
  const estado = N => (N.habD3 = N.habD3 || { usadas: {}, modo: null, desde: null, lag: false, lagRival: false, doble: false, filas: [], pausa: false });
  const porFilas = N => !N.regla || N.regla === 'filas';
  // las que piden duelo por filas y la de la barra de estrellas
  const FILAS = Object.freeze({ dTele: true, dLag: true, dEncoger: true, dDoble: true });
  const leQueda = (N, k) => PP_HAB.queda(ppHabDUsos(k), estado(N).usadas[k]);
  const gasta = (N, k) => { const h = estado(N); h.usadas[k] = (h.usadas[k] || 0) + 1; h.modo = null; };
  // el tablero cambiado por Encoger o Teletransporte pasa a ser la foto del principio de tu turno (no se apila: DESHACER no lo devuelve y sigue llevándote al turno anterior)
  const retrata = T => { const f = T.nim.fotos; if (f && f.length) f.pop(); ppNimFoto(T); };
  const libre = T => !!T && !!T.nim && T.nim.turno === 'yo' && !T.nim.fin && !T.nim.previa && !T.hecho && !ppCortActiva();
  const grupo = T => T.nim.grupo || PP_DUELO_MESA.base(T.n, T.mask);
  function luce(id, frase, i) {
    ppFxHabilidad(id); PP_ATAQUE_FX.luce(id, i === undefined ? undefined : 'tablero', i); ppFlota(frase, null, 'medio', '#ff8a2a'); play('ppSalto'); ppBarraAyudas();
  }
  // ¿sale su botón? Le queda una vez y vale en este duelo
  const vale = (N, k) => leQueda(N, k) && (!FILAS[k] || porFilas(N)) && (k !== 'dPausa' || !!N.barra);
  // ¿está encendido? (eligiendo o armado)
  const activa = (h, k) => h.modo === k || (k === 'dLag' && h.lag) || (k === 'dDoble' && h.doble);
  const BOTON = Object.freeze({ dTele: id => elige(id), dLag: id => arma(id, 'lag'), dEncoger: id => encoge(id), dDoble: id => arma(id, 'doble'), dPausa: id => pausa(id) });
  // los botones: uno por compañero de duelo de la región 3 que aún puede ayudar (los llama ppBarraAyudas, js/comun/tienda/potenciadores.js)
  function botones(barra, T) {
    const N = T.nim; if (N.dm) return;   // con manía, como los de la región 2, no actúan
    for (const k of Object.keys(BOTON)) {
      const id = ppHabDQuien(k); if (!id || !vale(N, k)) continue;
      const bt = document.createElement('button'), nombre = tr(PP_COMP.HAB[PP_COMP.INFO[id].hab].nombre);
      bt.type = 'button'; bt.className = 'pp-ayuda' + (activa(estado(N), k) ? ' pp-activa' : ''); bt.dataset.id = id;   // su hueco del equipo (ppBarraEquipoDuelo)
      bt.appendChild(ppMiniatura('sl-' + id, 52));
      bt.insertAdjacentHTML('beforeend', `<b>${tr('GRATIS')}</b><i>${nombre}</i>`);
      bt.setAttribute('aria-label', nombre);
      bt.onclick = () => { play('select'); pulsa(k); };
      barra.appendChild(bt);
    }
  }
  // al empezar tu turno, sin nada reventado aún
  function alEmpezarTurno(T) {
    if (T.nim.esta.length) { ppFlota(tr('Úsalo al empezar tu turno'), null, 'medio', '#ff6ec7'); return false; }
    return true;
  }
  // Teletransporte: el botón pone a elegir (otra pulsación, lo cancela)
  function elige() {
    const T = PP_P && PP_P.T; if (!libre(T) || !alEmpezarTurno(T)) return;
    const h = estado(T.nim); h.modo = h.modo === 'dTele' ? null : 'dTele'; h.desde = null; PP_AYUDA.modo = null; if (T.nim.habD) T.nim.habD.modo = null;   // y deja la elección de la región 2 que hubiera a medias
    if (h.modo) ppFlota(tr('Toca la burbuja que quieras pasar a otra fila'), null, 'medio', '#ff8a2a');
    ppBarraAyudas();
  }
  // Lag y Doble fila: pulsarlo lo arma (otra vez, lo desarma); se gastan al usarse
  function arma(id, clave) {
    const T = PP_P && PP_P.T; if (!libre(T)) return;
    const h = estado(T.nim);
    if (clave === 'doble' && !alEmpezarTurno(T)) return;
    h[clave] = !h[clave]; h.modo = null;
    const frases = { lag: [tr('Lag: el rival tendrá que hacer pop en 2 o más'), tr('Lag desactivado')], doble: [tr('Doble fila: este turno puedes usar dos filas'), tr('Doble fila desactivada')] };
    ppFlota(frases[clave][h[clave] ? 0 : 1], null, 'medio', '#ff8a2a');
    ppBarraAyudas();
  }
  function encoge(id) {
    const T = PP_P && PP_P.T; if (!libre(T) || !alEmpezarTurno(T)) return;
    const r = PP_DUELO_R3.encoge(T.mask, T.up, grupo(T));
    if (!r.ok) { ppFlota(tr('Ninguna fila tiene 3 o más'), null, 'medio', '#ff6ec7'); return; }
    T.up = r.up; for (const i of r.quitadas) PP_FX.celdas[i] = { t: 0, dir: 'pop', demora: 0 };
    gasta(T.nim, 'dEncoger'); luce(id, tr('¡Encogidas! Las filas largas pierden 1'));
    retrata(T);
  }
  function pausa(id) {
    const T = PP_P && PP_P.T; if (!libre(T)) return;
    estado(T.nim).pausa = true; gasta(T.nim, 'dPausa'); luce(id, tr('¡Pausa! La barra no baja este turno'));
  }
  // el toque del Teletransporte: la burbuja de salida y luego el hueco. true si el toque era para eso (lo llama ppNimToque)
  function toque(T, i) {
    const N = T.nim, h = N.habD3; if (!h || h.modo !== 'dTele') return false;
    if (!libre(T) || i < 0 || !T.mask[i]) return true;
    if (h.desde === null) {
      if (!PP_DUELO_R3.salidaValida(T.mask, T.up, i)) { ppFlota(tr('Toca una burbuja que esté arriba'), null, 'medio', '#ff6ec7'); return true; }
      h.desde = i; ppFlota(tr('Ahora toca un hueco de otra fila'), null, 'medio', '#ff8a2a'); return true;
    }
    const r = PP_DUELO_R3.teletransporta(T.mask, T.up, grupo(T), h.desde, i);
    if (!r.ok) { ppFlota(r.error === 'misma_fila' ? tr('Tiene que ser otra fila') : tr('Toca un hueco donde ya hizo pop'), null, 'medio', '#ff6ec7'); return true; }
    PP_FX.celdas[h.desde] = { t: 0, dir: 'pop', demora: 0 }; PP_FX.celdas[i] = { t: 0, dir: 'sube', demora: 0.15 };
    T.up = r.up; h.desde = null; gasta(N, 'dTele');
    luce(ppHabDQuien('dTele'), tr('¡Teletransporte!'), i);
    retrata(T);
    return true;
  }
  // el Turbo da otra jugada: sus filas empiezan de cero (si la Doble fila ya se gastó, se acaba)
  function nuevaJugada(N) { const h = N.habD3; if (!h) return; if (h.filas.length > 1) h.doble = false; h.filas = []; }
  // la burbuja de salida elegida, para marcarla (o null)
  const salida = N => (N.habD3 && N.habD3.modo === 'dTele' ? N.habD3.desde : null);
  // Doble fila: ¿vale tocar en la fila `fila`? (null: no hay Doble fila armada y manda la regla de siempre). Lo llama ppNimToque
  function filaVale(N, fila) {
    const h = N.habD3; if (!h || !h.doble) return null;
    return PP_DUELO_R3.filaVale(h.filas, fila, true);
  }
  // apunta la fila del toque; la segunda fila gasta la Doble fila
  function anota(N, fila) {
    const h = N.habD3; if (!h || !h.doble || h.filas.includes(fila)) return;
    h.filas.push(fila);
    if (h.filas.length === 2) { gasta(N, 'dDoble'); luce(ppHabDQuien('dDoble'), tr('¡Doble fila!')); }
  }
  // al pulsar ¡LISTO! y pasar el turno al rival: el Lag armado pasa a su turno; la Pausa y la Doble fila se acaban
  function finTurno(N) {
    const h = N.habD3; if (!h) return;
    if (h.lag) { h.lag = false; h.lagRival = true; gasta(N, 'dLag'); luce(ppHabDQuien('dLag'), tr('¡Lag! El rival tiene que hacer pop en 2 o más')); }
    h.pausa = false; h.doble = false; h.filas = []; h.modo = null; h.desde = null;
  }
  // lo que manda en el turno del rival: cuántas tiene que reventar como mínimo (1 sin Lag)
  const minimoRival = N => (N.habD3 && (N.habD3.lagRival || N.habD3.lag) ? 2 : 1);
  // tras jugar el rival, el Lag se acaba
  const rivalJugo = N => { if (N.habD3) N.habD3.lagRival = false; };
  // ¿gana el rival que mueve ahora? Con Lag, solo sus jugadas de 2 o más (null: sin Lag, manda lo de siempre)
  function ganaRival(T, cerrado) {
    const N = T.nim; if (minimoRival(N) < 2) return null;
    return PP_DUELO_R3.ganaSin(ppFilasDuelo(T), cerrado, 2, ppNimGana);
  }
  // la barra de estrellas está parada este turno (lo mira ppDcReloj, js/comun/nim/duelo-cruz.js)
  const pausada = N => !!(N.habD3 && N.habD3.pausa);
  // al volver atrás con Deshacer: nada a medias (lo gastado no vuelve)
  function vuelveA(N) { const h = N.habD3; if (h) { h.modo = null; h.desde = null; h.lag = false; h.doble = false; h.filas = []; } }
  // pulsar el botón de una (también lo usan los tests)
  const pulsa = k => { const id = ppHabDQuien(k); if (id) BOTON[k](id); };
  return Object.freeze({ botones, pulsa, toque, salida, nuevaJugada, filaVale, anota, finTurno, minimoRival, rivalJugo, ganaRival, pausada, vuelveA, leQueda });
})();

;
// Fans of Pop · NIVELES DUELO (Daniel, 30-10-2026: el pop-it en solitario le parecía demasiado fácil y eligió la mezcla): los
// jefes del camino (y, en difícil y pesadilla, los niveles difíciles) son un duelo Nim contra el rival del mundo (PP_RIVALES y ppNivelNim en niveles.js),
// sobre la forma de tablero del nivel. Por turnos, cada uno revienta las que quiera de UNA fila y pulsa ¡LISTO! (si no queda otra que pulsar, pasa solo); pierde quien
// revienta la última. Empieza quien tiene la posición ganadora (siempre tú, o el rival primero si la de salida es perdedora),
// así que con juego perfecto siempre se puede ganar. El rival juega perfecto (ppNimJugada, aquí; también la usa el duelo contra el CEO, js/modos/duelo/duelo.js) salvo cuando se
// despista (`fallo`). Estrellas: 3 sin errores, 2 con uno, 1 con más (un error = dejarle al rival una posición ganadora).
// Perder cuesta un corazón, como quedarse sin toques. Los amigos de siempre no actúan en los duelos; el
// equipo de Duelos sí (js/comun/nim/habilidades-duelo.js).
'use strict';
// cuántas burbujas levantadas quedan en cada fila
// (con una fila partida por el Cañonazo, cada trozo cuenta como una fila: js/comun/nim/duelo-mesa.js)
const ppFilasDuelo = T => { if (T.nim && T.nim.grupo) return PP_DUELO_MESA.cuentas(T.mask, T.up, T.nim.grupo); const f = new Array(T.n).fill(0); for (let i = 0; i < T.up.length; i++) if (T.mask[i] && T.up[i]) f[Math.floor(i / T.n)]++; return f; };
// la jugada perfecta del Nim «pierde quien coge la última» (o una al azar, si el CEO se despista): [fila, cuántas]
function ppNimJugada(filas, fallo) {
  const vivas = filas.map((h, k) => [h, k]).filter(([h]) => h > 0);
  if (Math.random() < fallo) { const [h, k] = vivas[Math.floor(Math.random() * vivas.length)]; return [k, 1 + Math.floor(Math.random() * Math.min(h, 3))]; }
  const grandes = vivas.filter(([h]) => h > 1), unos = vivas.filter(([h]) => h === 1).length;
  if (grandes.length === 0) return [vivas[0][1], 1];                         // solo quedan filas de una: se coge una
  if (grandes.length === 1) { const [h, k] = grandes[0]; return [k, unos % 2 ? h : h - 1]; }   // deja un número impar de filas de una
  const x = vivas.reduce((a, [h]) => a ^ h, 0);
  if (x) for (const [h, k] of vivas) if ((h ^ x) < h) return [k, h - (h ^ x)];
  const [h, k] = vivas.reduce((a, b) => (b[0] > a[0] ? b : a)); return [k, 1];   // va perdiendo: coge una y espera un fallo
}
// ¿gana quien mueve ahora? (Nim «pierde quien coge la última»): si todas las filas tienen 0 o 1, gana con un número par de filas;
// si no, gana si el XOR de las filas no es 0
function ppNimGana(filas) {
  const v = filas.filter(h => h > 0);
  if (!v.length) return true;
  if (!v.some(h => h > 1)) return v.length % 2 === 0;
  return v.reduce((a, h) => a ^ h, 0) !== 0;
}
function ppNimEmpieza(T) {
  const d = T.d;
  T.nim = { rival: d.nim.rival, fallo: ppHabDFallo(d.nim.fallo), turno: 'yo', fila: null, esta: [], errores: 0, fin: null, fotos: [], pistaNim: null };
  ppDcEmpieza(T);   // con la escalera de duelos: su regla, su motor y la barra de estrellas (js/comun/nim/duelo-cruz.js)
  if (ppHabDPrevia()) T.nim.turno = 'espera';   // Pellizco y Saque del equipo de Duelos, al empezar el nivel (ppEmpiezaNivel, js/comun/nim/habilidades-duelo.js)
  else if (!ppNimGanaT(T)) { T.nim.turno = 'rival'; setTimeout(() => ppNimRival(T), 1300); }
  else ppNimFoto(T);   // la foto de cada turno tuyo, para DESHACER (js/comun/tienda/potenciadores.js)
  ppNimBoton();
}
// ¿deja la regla sumar la burbuja i a lo que llevas reventado este turno? Con la Doble fila armada valen dos filas (null: sin ella, la regla de siempre)
function ppNimPuede(T, i) {
  const N = T.nim, fila = PP_HAB_D2.grupoDe(T, i), doble = PP_HAB_D3.filaVale(N, fila);
  if (doble !== null) return doble;
  return N.motor ? ppDcPuede(T, i) : N.fila === null || fila === N.fila;
}
// ¿queda alguna burbuja arriba que puedas sumar a tu jugada? Si no, el turno pasa solo, sin ¡LISTO! (tarea 1063)
const ppNimQueda = T => Array.from(T.up).some((v, i) => v && T.mask[i] && ppNimPuede(T, i));
function ppNimToque(i) {
  const T = PP_P.T, N = T.nim;
  if (ppHabDQuitaToque(N, i)) return;   // el Pellizco antes del primer turno (js/comun/nim/habilidades-duelo.js)
  if (PP_HAB_D2.mesaToque(T, i)) return;   // Prohibido el paso, Regalito y Cañonazo: elegir fila o burbuja (js/comun/nim/habilidades-duelo.js)
  if (PP_HAB_D3.toque(T, i)) return;   // el Teletransporte de la región 3: la burbuja y el hueco (js/comun/nim/habilidades-duelo-r3.js)
  if (N.fin || N.turno !== 'yo' || i < 0 || !T.mask[i] || !T.up[i]) return;
  if (N.regla === 'tramo') { ppDcArrastraEmpieza(T, i); return; }   // el jefe del mundo: se desliza (js/comun/nim/duelo-cruz.js)
  const fila = PP_HAB_D2.grupoDe(T, i);   // la fila, o el trozo de fila si el Cañonazo la ha partido
  if (!ppNimPuede(T, i)) { ppFlota(N.motor ? ppDcAvisoRegla(N) : tr('¡Solo en la misma fila!'), null, 'medio', '#ff6ec7'); play('ppDano'); return; }
  if (!N.esta.length) { if (N.antes === null || N.antes === undefined) N.antes = ppNimGanaT(T); N.inicio = Array.from(T.up); }   // ¿empezabas tu turno ganando? (la de la PRIMERA jugada del turno: con Turbo no se recalcula) y el tablero de entonces
  N.fila = fila; N.esta.push(i); ppMarcaDentro(!T.d.practica); ppLolaToque(); PP_HAB_D3.anota(N, fila);
  T.up[i] = 0; T.pops++;
  ppFxToque(T, i, { pops: [i], grietas: [], subes: [], hecho: false });
  if (ppFilasDuelo(T).every(v => v === 0)) { if (PP_DM.activo(N)) PP_DM.juegaYo(T, N.esta); else ppNimFin(T, false); return; }   // has reventado la última (con manía, lo decide el motor: js/comun/nim/duelo-manias-juego.js)
  if (!T.d.practica && !ppNimQueda(T)) { ppNimListo(); return; }   // en las prácticas no: enseñan el botón
  ppNimBoton();
}
function ppNimListo() {
  const T = PP_P && PP_P.T, N = T && T.nim; if (!N || N.fin || N.turno !== 'yo' || !N.esta.length || PP_PRACTICA.bloqueaBoton(T, 'listo')) return;   // (deslizando, sin botón: nunca la bloquea)
  if (PP_DM.activo(N)) { PP_DM.juegaYo(T, N.esta); return; }   // con manía, la jugada entera al motor (js/comun/nim/duelo-manias-juego.js)
  // un error: empezabas ganando y le dejas al rival una posición en la que gana él
  // (con el Turbo armado, vuelves a jugar y el error se mira al acabar la segunda; con una fila cerrada, solo cuentan las jugadas que el rival puede hacer; el error ya no quita estrellas: solo avisa; tarea 798)
  const turbo = PP_HAB_D2.turboArmado(N);
  // con el Lag armado, solo cuentan las jugadas de 2 o más del rival (js/comun/nim/habilidades-duelo-r3.js)
  const conLag = PP_HAB_D3.ganaRival(T, PP_HAB_D2.cierreRival(N)), ganaRival = conLag === null ? PP_HAB_D2.ganaRival(T) : conLag;
  if (!turbo && N.antes && ganaRival) { N.errores++; ppDcError(N); if (N.errores === 1) ppFlota(tr('Hmm… eso le viene bien'), null, 'medio', '#ff8a2a'); }
  if (turbo) { PP_HAB_D3.nuevaJugada(N); PP_HAB_D2.turboJuega(T); return; }
  PP_HAB_D3.finTurno(N);   // el Lag pasa al turno del rival; la Pausa y la Doble fila se acaban
  N.turno = 'rival'; N.fila = null; N.esta = []; N.inicio = null; N.antes = null; N.pistaNim = null; ppNimBoton(); ppBarraAyudas();
  PP_PRACTICA.pulsado(T);   // en la práctica de una ayuda de duelo, al siguiente paso
  setTimeout(() => ppNimRival(T), 700);
}
function ppNimRival(T) {
  if (!PP_P || PP_P.T !== T || T.nim.fin || PP_PANT.actual !== 'sala') return;
  PP_HAB_D2.escudoAcaba(T.nim);   // tu primer turno ya pasó: el Escudo deja de parar la barra (js/comun/nim/habilidades-duelo.js)
  if (ppCortActiva()) { setTimeout(() => ppNimRival(T), 120); return; }   // la cortinilla del jefe: el primer turno sale nada más acabar
  if (PP_PANT.pausa || !$pp('#pp-modal').hidden) { setTimeout(() => ppNimRival(T), 500); return; }
  const N = T.nim, cierre = PP_HAB_D2.cierreRival(N), libreDeLag = PP_HAB_D3.minimoRival(N) < 2;
  const sitios = N.motor && cierre === null && libreDeLag ? ppDcRivalCeldas(T) : ppNimRivalFila(T), cuantas = sitios.length;
  if (N.habD) N.habD.cerrado = null;   // el cierre de Prohibido el paso solo vale este turno
  PP_HAB_D3.rivalJugo(N);   // y el Lag, también
  N.fila = PP_HAB_D2.grupoDe(T, sitios[0]); N.rivalEsta = sitios; PP_FX.brilla.rival = 1;
  // si abre él la partida (aún no ha reventado nada nadie), lo dice en grande y va más despacio: si no, al leer «Tu turno» ya
  // faltaban burbujas y parecía que las habías reventado tú (tarea #180)
  const abre = !T.pops, r = abre ? PP_CFG.rivalNim.abre : PP_CFG.rivalNim.normal;
  if (abre) ppFlota(tr('¡Empieza {n}!', { n: tr(ppSlimeDe(N.rival).nombre) }), null, 'medio', '#ff8a2a');
  sitios.slice(0, cuantas).forEach((i, k) => setTimeout(() => ppNimRivalPop(T, i, k === cuantas - 1), r.espera + r.paso * k));
}
// la jugada del rival de siempre (flag cerrado): unas cuantas de una fila, perfecta salvo cuando se despista (`fallo`)
// (con una fila cerrada por Prohibido el paso, la jugada perfecta sale de js/comun/nim/duelo-mesa.js y no toca esa fila)
function ppNimRivalFila(T) {
  const cierre = PP_HAB_D2.cierreRival(T.nim), filas = ppFilasDuelo(T), minimo = PP_HAB_D3.minimoRival(T.nim);   // con Lag, 2 o más (js/comun/nim/duelo-mesa-r3.js)
  const [fila, cuantas] = minimo > 1 ? PP_DUELO_R3.jugadaRival(filas, cierre, minimo, ppNimGana, T.nim.fallo, Math.random)
    : cierre === null ? ppNimJugada(filas, T.nim.fallo) : PP_DUELO_MESA.jugadaRival(filas, cierre, ppNimGana, T.nim.fallo, Math.random);
  return ppNimSitios(T, fila, filas[fila]).sort(() => Math.random() - 0.5).slice(0, cuantas);
}
// hasta `k` burbujas arriba de la fila (o del trozo de fila) `y`, en orden
function ppNimSitios(T, y, k) {
  if (T.nim.grupo) return PP_DUELO_MESA.celdas(T.mask, T.up, T.nim.grupo, y).slice(0, k);
  const sitios = []; for (let x = 0; x < T.n && sitios.length < k; x++) { const i = y * T.n + x; if (T.mask[i] && T.up[i]) sitios.push(i); }
  return sitios;
}
// una burbuja del rival; tras la última de su jugada, te toca
function ppNimRivalPop(T, i, ultima) {
  const N = T.nim;
  if (PP_DM.activo(N)) { PP_DM.popRival(T, i, ultima); return; }   // con manía: las duras aguantan y la jugada entera va al motor
  if (!PP_P || PP_P.T !== T || N.fin) return;
  T.up[i] = 0; T.pops++;
  ppFxToque(T, i, { pops: [i], grietas: [], subes: [], hecho: false });
  if (ppFilasDuelo(T).every(v => v === 0)) { ppNimFin(T, true); return; }   // el rival ha reventado la última: ganas
  if (ultima) setTimeout(() => { if (PP_P && PP_P.T === T && !N.fin) { N.turno = 'yo'; N.fila = null; N.rivalEsta = null; ppNimFoto(T); ppNimBoton(); ppBarraAyudas(); PP_PRIMER_JEFE.turno(T); } }, 500);
}
function ppNimFin(T, gano, soloVentana = false) {
  const N = T.nim;
  if (T.d.practica) { N.fin = 'gana'; T.hecho = true; ppNimBoton(); PP_PRACTICA.resuelto(T); return; }   // la práctica de una ayuda: ni premio ni récord, al nivel
  if (T.d.esc) { ppEscDueloFin(T, gano); return; }   // el duelo por un compañero escondido acaba a su manera (js/comun/coleccion/escondidos-duelo.js)
  if (gano && !soloVentana && PP_DM.otroAsalto(T)) return;   // el jefazo: ganado el primer asalto, entra el segundo (js/comun/nim/duelo-manias-juego.js)
  if (!soloVentana) {
    N.fin = gano ? 'gana' : 'pierde'; N.pistaNim = null; ppNimBoton(); ppBarraAyudas();
    ppMarcaDentro(false);
    if (gano) { SAVE.dueloNivel = (SAVE.dueloNivel || 0) + 1; ppGuarda(); T.hecho = true; T.toques = 0; PP_P.salas++; setTimeout(() => { if (PP_P && PP_P.T === T) ppSalaHecha(); }, 900); return; }
    T.hecho = true; PP_TRAMOS_PARTIDA.pierde(T);   // js/comun/partida/tramos-juego.js
    if (!ppPrimerosGratis()) ppPierdeVida(); ppApuntaFallo(T.d); play('ppDano'); ppVibra([30, 40, 30]); ppFxDano(); ppGuardaCamino();
  }
  setTimeout(() => { if (PP_P && PP_P.T === T && N.fin === 'pierde') ppNimVentanaDerrota(T, N); }, soloVentana ? 0 : 900);
}
// la ventana de «te ha ganado» del duelo; también a donde vuelve el NO de confirmar deshacer con perlas (tarea 438)
function ppNimVentanaDerrota(T, N) {
  if (T.d.guiado) { PP_PRIMER_JEFE.derrota(T); return; }
  const t = ppAbre(`<h2>${tr('¡{n} te ha ganado!', { n: tr(ppSlimeDe(N.rival).nombre) })}</h2><p class="pp-sub">${ppInfinitas() ? `${tr('Te ha tocado la última burbuja.')} ${PP_INFINITAS.frase()}` : `${tr('Te ha tocado la última burbuja.')} ${ppQuedanTexto()}`}</p>`);
  // como el +5 movimientos de Candy Crush: deshacer tu última jugada y recuperar el corazón
  const n = ppTengo('deshacer'), b = ppBoton('', 'pp-btn', () => ppConfirmaAyuda('deshacer', ppEsc(tr('DESHACER Y SEGUIR')), () => ppNimDeshacer(true), () => { if (PP_P && PP_P.T === T && N.fin === 'pierde') ppNimVentanaDerrota(T, N); else ppCierra(); },
    { titulo: 'DESHACER Y SEGUIR', texto: 'Sigues el duelo desde el último turno en que podías ganar.' }));
  b.innerHTML = `${tr('DESHACER Y SEGUIR')} · ${n ? tr('tienes {n}', { n }) : ppPerlasPrecioHtml(PP_CFG.ayudas.deshacer.perlas, 26)}`;
  t.appendChild(b);
  t.appendChild(ppBoton(tr('¡OTRA VEZ!'), 'pp-btn2 pp-verde', ppOtraVez));
  ppBotonSaltarJefe(t, T.d);   // atascado en el jefe: abrir el mundo siguiente con perlas (tarea #95, js/comun/camino/saltar-jefe-juego.js)
  t.appendChild(ppBoton(tr('Al camino'), 'pp-btn2 pp-azul', ppAlCamino));
}
// el botón ¡LISTO!: solo en tu turno y con algo reventado
// ¡LISTO!: solo en tu turno y con algo reventado; en el duelo del camino va en la fila de las ayudas (tarea 343, css/ayudas.css)
function ppNimBoton() {
  const T = PP_P && PP_P.T, N = T && T.nim, b = $pp('#pp-listo'); if (!b) return;
  b.classList.toggle('pp-en-fila', !!N);
  b.hidden = !(N && !N.fin && N.turno === 'yo' && N.esta.length && PP_PANT.actual === 'sala');
  b.classList.toggle('pp-senala', PP_PRACTICA.senala(T, 'listo'));
}
/* ---------- dibujo ---------- */
// arriba: los corazones y el monedero (los pinta el marcador), el rival con su nombre, el título, de quién es el turno
// y la regla en dos líneas. Todo grande (tarea #129); lo que no cabe en su sitio encoge.
function ppMarcadorNim(c, T, t) {
  const N = T.nim, br = PP_FX.brilla.rival || 0, rival = tr(ppSlimeDe(N.rival).nombre), D = ppSitios(T.n).duelo, R = D.rival;
  ppSlimeRepuestoOImagen(c, N.rival, R.x, R.y - br * 12, R.r, t, 1);
  ppTextoCabe(c, rival, R.x, R.nombreY, 24, R.ancho, '#fff', '#3a3a6a');
  if (!N.barra) for (let k = 0; k < 3; k++) ppEstrella(c, D.estrellas.x + k * D.estrellas.paso, D.estrellas.y, 30, k < ppEstrellas(T));   // sin barra, entre el monedero y el rival (con barra, al lado del tablero: ppPintaFilaNim)
  ppTextoCabe(c, T.titulo || '', D.titulo.x, D.titulo.y, D.titulo.tam, D.titulo.ancho, '#ffd64a', '#7a4a8a');
  const txt = N.fin ? (N.fin === 'gana' ? tr('¡Ganas!') : tr('¡Gana {n}!', { n: rival })) : N.turno === 'yo' ? tr('Tu turno') : tr('Piensa {n}…', { n: rival });
  ppTextoCabe(c, txt, D.turno.x, D.turno.y, D.turno.tam, D.turno.ancho, N.turno === 'yo' ? '#ffd64a' : '#fff', '#c43a84');
  if (D.regla.parte) { ppReglaEnColumna(c, D.regla, [...ppReglaFrases(N.regla, N, '#7a4a8a', '#fff'), ...ppDmFrases(N)]); return; }
  ppReglaDuelo(c, D.regla, '#7a4a8a', '#fff', N.regla, N);
  ppDmCabecera(c, N, D.regla, D.regla.y + 52);   // la manía del jefe, debajo (js/comun/nim/duelo-manias-pinta.js)
}
// las frases de la regla del duelo, cada una con su color y su borde (con manía en diagonal, la regla dice también la diagonal; con
// «Al revés», lo de la última burbuja lo dice la manía)
function ppReglaFrases(regla = 'filas', N = null, col, borde) {
  const dm = N && N.dm, texto = dm && dm.diagonal ? PP_DC_REGLA_DIAG[regla] : PP_DC_REGLA[regla];
  const frases = [[tr(texto || PP_DC_REGLA.filas), col, borde]];
  if (!(dm && dm.mania === 'alreves')) frases.push([tr('¡Pierde quien haga pop en la última!'), col, borde]);
  return frases;
}
// la regla del duelo en dos líneas (tarea #129): arriba en el camino, debajo del tablero en el duelo de la portada
function ppReglaDuelo(c, R, col, borde, regla = 'filas', N = null) {
  ppReglaFrases(regla, N, col, borde).forEach(([s], k) => ppTextoCabe(c, s, R.x, R.y + k * Math.round(R.tam * 0.86), R.tam, R.ancho, col, borde));
}
// la regla en poco ancho (el panel apaisado): cada frase en las líneas que pida, con la letra más chica si no caben de alto
function ppReglaEnColumna(c, R, frases) {
  let tam = R.tam + 1, lineas, paso;
  do {
    tam--; paso = Math.round(tam * 0.82);
    c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
    lineas = frases.flatMap(([s, col, borde]) => ppPartirLineas(s, R.ancho, x => c.measureText(x).width).map(l => [l, col, borde]));
  } while (lineas.length * paso > R.alto && tam > 14);
  lineas.forEach(([l, col, borde], k) => ppTextoCabe(c, l, R.x, R.y + k * paso, tam, R.ancho, col, borde));
}
// la burbuja de salida del Teletransporte (js/comun/nim/habilidades-duelo-r3.js), con un aro cian que late
function ppPintaSalidaTele(c, T, g, t) {
  const i = PP_HAB_D3.salida(T.nim); if (i === null) return;
  const [x, y] = ppCentro(g, i);
  c.save(); c.lineWidth = 7; c.strokeStyle = '#30c8d8'; c.globalAlpha = 0.65 + Math.sin(t * 8) * 0.3;
  c.beginPath(); c.arc(x, y, g.celda * 0.48, 0, Math.PI * 2); c.stroke(); c.restore();
}
// la fila en la que se está jugando, marcada
function ppPintaFilaNim(c, T, t) {
  const N = T.nim, g = ppGeom(T.n);
  if (N.barra) ppDcPintaBarra(c, T, t);   // la barra de estrellas, de pie a la derecha del tablero (js/comun/nim/duelo-cruz-pinta.js)
  // la pista de Lola: aros que laten en las burbujas que hay que reventar
  if (N.pistaNim) for (const i of N.pistaNim) {
    if (!T.up[i]) continue;
    const [x, y] = ppCentro(g, i);
    c.save(); c.lineWidth = 6; c.strokeStyle = '#3a8ee6'; c.globalAlpha = 0.55 + Math.sin(t * 7) * 0.35;
    c.beginPath(); c.arc(x, y, g.celda * (0.46 + Math.sin(t * 7) * 0.03), 0, Math.PI * 2); c.stroke(); c.restore();
  }
  ppDmPinta(c, T, t);   // nata, dorada y candado de la manía (js/comun/nim/duelo-manias-pinta.js)
  if (N.motor && N.regla !== 'filas') { ppDcPintaLinea(c, T, t); return; }   // fila, columna o tramo (js/comun/nim/duelo-cruz-pinta.js)
  if (N.habD || N.grupo) PP_HAB_D2.pinta(c, T, t);   // la fila cerrada y los cortes del Cañonazo (js/comun/nim/habilidades-duelo.js)
  ppPintaSalidaTele(c, T, g, t);   // la burbuja elegida para el Teletransporte (región 3)
  if (N.fila === null || N.fin) return;
  const r = N.grupo ? PP_DUELO_MESA.tramo(T.n, N.grupo, N.fila) : { fila: N.fila, x0: 0, x1: T.n - 1 };   // la fila entera o su trozo
  c.save(); c.lineWidth = 6; c.strokeStyle = N.turno === 'yo' ? '#ffd64a' : '#8a8aa8'; c.globalAlpha = 0.6 + Math.sin(t * 6) * 0.3;
  c.beginPath(); c.roundRect(g.x - 6 + r.x0 * g.celda, g.y + r.fila * g.celda + 2, (r.x1 - r.x0 + 1) * g.celda + 12, g.celda - 4, g.celda / 2); c.stroke(); c.restore();
}

;
// Fans of Pop · DUELOS NUEVOS (aplicación; tarea 486, ADR 266): la escalera de reglas de los duelos contra la máquina.
// El difícil de cada mundo sigue por filas; el jefe de cada mundo juega fila o columna deslizando por burbujas seguidas
// ('tramo'); el jefe final de región, fila o columna tocando las que quieras ('cruz'). Los jefes van en tableros de hasta 16 burbujas
// para que el rival, la Pista y el Deshacer sigan siendo exactos. El rival ya no falla al azar: ve más o menos jugadas (su `vista`).
// Las estrellas van en una barra que se vacía solo en tu turno, segundos por estrella según las burbujas (ADR 448; los errores no quitan, tarea 798); ganando nunca bajas de 1.
// Las reglas, puras: js/comun/nim/duelo-reglas.js, js/comun/nim/duelo-estrellas.js y js/comun/nim/duelo-escalera.js. Las cifras: js/modos/duelo/ajustes-duelos.js.
// La parte del generador de niveles (regla, tablero y vista de cada duelo) está en js/comun/nim/duelo-nivel.js.
// Con el flag cerrado nada de esto se usa: d.nim no lleva `regla` y nimnivel.js sigue como siempre.
'use strict';
/* ---------- empezar ---------- */
// lo nuevo del estado del duelo (T.nim): la barra de estrellas (en todos, también el de un escondido; tarea 798) y su motor de reglas.
// Sin regla (duelo de un escondido), sin motor: sigue el Nim por filas de nimnivel.js
function ppDcEmpieza(T) {
  const N = T.nim, regla = T.d.nim.regla, cfg = PP_CFG.dueloCruz;
  let burbujas = 0; for (let i = 0; i < T.mask.length; i++) if (T.mask[i] && T.up[i]) burbujas++;
  N.barra = PP_DUELO_ESTRELLAS.crea({ seg: PP_DUELO_ESTRELLAS.segPorEstrella(burbujas, cfg.barra), trozo: cfg.trozo });
  if (!regla) return;
  N.regla = regla; N.vista = T.d.nim.vista; N.motor = PP_DUELO_REGLAS.crea(regla, T.n, T.mask);
  N.inicio = null; N.arrastre = null;
  PP_DM.empieza(T);   // el jefe con manía: su motor (js/comun/nim/duelo-manias-juego.js)
}
// ¿gana quien mueve? Con el motor nuevo si lo hay; si no (flag cerrado, duelo del CEO de la portada), la cuenta del Nim por filas
const ppNimGanaT = T => (T.nim && T.nim.motor ? T.nim.motor.gana(T.up) : ppNimGana(ppFilasDuelo(T)));
/* ---------- tu turno: tocar (filas y cruz) ---------- */
// ¿puede la burbuja i sumarse a lo que llevas reventado este turno? (N.inicio: el tablero al empezar tu turno)
function ppDcPuede(T, i) {
  const N = T.nim;
  return N.motor.encamino(N.inicio || T.up, [...N.esta, i]);
}
const ppDcAvisoRegla = N => (N.dm && N.dm.diagonal ? tr('¡Solo en la misma fila, columna o diagonal!') : N.regla === 'filas' ? tr('¡Solo en la misma fila!') : tr('¡Solo en la misma fila o columna!'));
/* ---------- tu turno: deslizar (tramo) ---------- */
// las celdas en línea recta de a hasta b (misma fila o columna), o null
// (con `diagonal`, también en diagonal: los jefes del Valle Arcoíris)
function ppDcSegmento(n, a, b, diagonal = false) {
  const [ax, ay, bx, by] = [a % n, Math.floor(a / n), b % n, Math.floor(b / n)], diag = diagonal && Math.abs(ax - bx) === Math.abs(ay - by);
  if (ax !== bx && ay !== by && !diag) return null;
  const paso = ax === bx ? n : ay === by ? 1 : (bx - ax) * (by - ay) > 0 ? n + 1 : n - 1, k = Math.abs(b - a) / paso, dir = b >= a ? 1 : -1, s = [];
  for (let j = 0; j <= k; j++) s.push(a + dir * paso * j);
  return s.sort((x, y) => x - y);
}
// el dedo baja en la burbuja i: empieza el tramo
function ppDcArrastraEmpieza(T, i) {
  const N = T.nim;
  if (!(N.dm ? N.motor.encamino(T.up, [i]) : N.motor.legal(T.up, [i]))) return;   // con manía basta con que empiece una jugada (mínimo 2)
  N.arrastre = { desde: i, celdas: [i] }; ppMarcaDentro(!T.d.practica); play('select');
  if (!T.d.practica && !T.jefeGuia) ppLolaToque();   // en la práctica y el jefe tutorial, la frase se quita al soltar una jugada que vale
}
// el dedo pasa por la celda i: el tramo va de la primera a esta si es legal (si no, se queda como estaba)
function ppDcArrastra(T, i) {
  const N = T.nim, a = N && N.arrastre; if (!a || i < 0 || N.turno !== 'yo' || N.fin) return;
  const s = ppDcSegmento(T.n, a.desde, i, !!(N.dm && N.dm.diagonal));
  if (s && s.length !== a.celdas.length && N.motor.legal(T.up, s)) { a.celdas = s; play('select'); }
}
// el dedo se levanta: se revientan las del tramo y le toca al rival
function ppDcSuelta(T) {
  const N = T.nim, a = N && N.arrastre; if (!a) return;
  N.arrastre = null;
  if (N.turno !== 'yo' || N.fin) return;
  if (PP_DM.activo(N)) { PP_DM.juegaYo(T, a.celdas); return; }   // con manía: el motor la mira, la aplica y dice qué pasa (js/comun/nim/duelo-manias-juego.js)
  if (!N.motor.legal(T.up, a.celdas) || !ppDcVale(T, a.celdas)) return;
  if (N.antes === null || N.antes === undefined) N.antes = N.motor.gana(T.up);   // la de la primera jugada del turno (con Turbo no se recalcula; ppNimListo la borra al pasar el turno)
  for (const i of a.celdas) { T.up[i] = 0; T.pops++; N.esta.push(i); }
  ppFxToque(T, a.celdas[0], { pops: a.celdas, grietas: [], subes: [], hecho: false });
  if (ppFilasDuelo(T).every(v => v === 0)) { ppNimFin(T, false); return; }   // has reventado la última
  ppNimListo();
}
// ¿vale soltar estas? En una práctica guiada, solo las de la manita; en el jefe tutorial, lo que diga primer-jefe.js. Si no, no gasta nada
function ppDcVale(T, celdas) {
  if (!T.d.practica) return PP_PRIMER_JEFE.suelta(T, celdas);
  if (PP_PRACTICA.vale(T, celdas)) return true;
  ppFlota(tr(PP_PRIMER_JEFE_R.AVISO), null, 'medio', '#ff6ec7');
  return false;
}
// el gesto se ha cancelado: el tramo a medias se descarta sin reventar nada
function ppDcCancela(T) { T.nim.arrastre = null; }
/* ---------- el rival ---------- */
// las burbujas que revienta el rival: ve `vista` medias jugadas; con el Despiste del equipo, a veces solo ve la siguiente
function ppDcRivalCeldas(T) {
  const N = T.nim, despiste = Math.random() < ppHabDFallo(0);
  return N.motor.elige(T.up, despiste ? 1 : N.vista, Math.random);
}
/* ---------- la barra de estrellas ---------- */
// corre solo en tu turno: parada en el del rival, con la cortinilla, la pausa, una ventana o Lola hablando (lo llama el bucle, js/principal.js)
function ppDcReloj(T, dt) {
  const N = T && T.nim; if (!N || !N.barra || N.fin || N.turno !== 'yo' || N.previa) return;
  if (PP_PANT.pausa || !$pp('#pp-modal').hidden || ppCortActiva() || PP_LOLA.actual) return;
  if (ppDcHabilidadPara(N)) return;
  N.barra = PP_DUELO_ESTRELLAS.avanza(N.barra, dt);
}
// ¿la para una habilidad este turno? La Pausa de la Consolita (js/comun/nim/habilidades-duelo-r3.js) o el Escudo del Conejo Muralla en tu primer
// turno (js/comun/nim/habilidades-duelo.js; la primera vez lo dice)
function ppDcHabilidadPara(N) {
  if (PP_HAB_D3.pausada(N)) return true;
  if (!PP_HAB_D2.escudoCubre(N)) return false;
  PP_HAB_D2.escudoEstrena(N);
  return true;
}
// ¿se ve PARADA en la barra? En el turno del rival y cuando la para una habilidad (sin efectos: solo para pintar)
const ppDcParada = N => !N.fin && (N.turno !== 'yo' || PP_HAB_D3.pausada(N) || PP_HAB_D2.escudoCubre(N));
function ppDcError(N) { if (N.barra) N.barra = PP_DUELO_ESTRELLAS.error(N.barra); }
/* ---------- ayudas ---------- */
// Pista con el motor: la jugada que gana desde aquí (o, a mitad de turno, lo que falta de ella). Devuelve las celdas, [] si ya está, o null
function ppDcPistaCeldas(T) {
  const N = T.nim;
  if (!N.esta.length) return N.motor.ganadora(T.up);
  return N.motor.ganadoraCon(N.inicio, N.esta);
}
// Deshacer tras perder: la última foto tuya desde la que aún se gana
function ppDcVuelta(T) {
  const fotos = T.nim.fotos || [];
  for (let k = fotos.length - 1; k >= 0; k--) if (T.nim.dm ? PP_DM.ganaFoto(T.nim, fotos[k]) : T.nim.motor.gana(fotos[k].up)) return k;   // con manía, con lo que guardaba su motor
  return fotos.length - 1;
}
// Lola marca con aros la jugada que gana desde aquí y lo dice (sin cobrar); false si no hay ninguna
function ppDcMarcaGanadora(T) {
  const N = T.nim, j = N.motor.ganadora(T.up);
  if (!j) return false;
  ppDcLolaMarca(N, j, N.regla === 'tramo' ? tr('Lola: «Desliza por estas»') : tr('Lola: «Haz pop en estas»'));
  return true;
}
function ppDcLolaMarca(N, celdas, frase) {
  N.pistaNim = celdas; ppNimPistaLuce(N); play('ppPista');
  ppFlota(frase, null, 'medio', '#3a8ee6');
}
// la Pista (cobra solo si dice algo útil): la jugada entera, lo que falta de ella, que ya está, o que así ya no se gana
function ppDcPista(T) {
  const N = T.nim, celdas = ppDcPistaCeldas(T);
  if (!celdas) {
    ppFlota(N.esta.length ? tr('Lola: «Con estas ya no se puede ganar. Prueba Deshacer.»') : tr('Lola: «Ahora no hay jugada segura… ¡a ver si se equivoca!»'), null, 'medio', '#ff8a2a');
    return;
  }
  if (!ppPagaPista(N)) return;
  if (!celdas.length) ppDcLolaMarca(N, [], tr('Lola: «¡Así está perfecto! Pulsa ¡LISTO!»'));
  else if (N.esta.length) ppDcLolaMarca(N, celdas, tr('Lola: «Haz pop en estas también»'));
  else ppDcMarcaGanadora(T);
  PP_PRACTICA.pulsado(T);   // en la práctica de la pista, al siguiente paso
  ppBarraAyudas();
}

;
// Fans of Pop · EL PRIMER JEFE ES EL TUTORIAL DEL DUELO, en el juego (aplicación; tarea 1046 del tablero). Las reglas, en
// js/comun/nim/primer-jefe-reglas.js. El nivel guiado es el jefe de verdad (tablero, rival, premio y estrellas), marcado con d.guiado al entrar:
// así dura hasta que se sale de él aunque al ganarlo ya tenga récord. Con d.guiado no actúa ningún compañero, no hay ayudas y perder o salir
// no cuesta corazón ni racha. La manita, las frases y el bloqueo del primer intento (SAVE.tuto.jefeGuiado) se apagan con los consejos.
// · es(d) · marca(d) · empieza(T) · tutoriales(T) · turno(T) · suelta(T, celdas) · pinta(c, T, g, t) · mano(c, g, celdas, t) · derrota(T)
'use strict';
const PP_PRIMER_JEFE = (() => {
  const R = PP_PRIMER_JEFE_R;
  const es = d => !!d && (d.guiado || R.esGuiado(d, SAVE.mejor));
  const marca = d => (es(d) ? Object.assign({}, d, { guiado: true }) : d);
  function empieza(T) { if (T.d.guiado) T.jefeGuia = { primero: !SAVE.tuto.jefeGuiado, dicho: 0, clave: '', celdas: null }; }
  // el número de tu turno: una foto por cada turno tuyo (js/comun/tienda/potenciadores.js, ppNimFoto)
  const numero = T => (T.nim.fotos || []).length;
  // ¿se guía este turno? Con los consejos apagados, nunca
  const activa = T => !!T.jefeGuia && !SAVE.sinConsejos && !!T.nim && !T.nim.fin && T.nim.turno === 'yo' && R.guiaEn(numero(T));
  function celdas(T) {
    const G = T.jefeGuia, clave = T.up.join('');
    if (G.clave !== clave) { G.clave = clave; G.celdas = R.jugada(T.nim.motor, T.up); }
    return G.celdas;
  }
  // la frase de este turno: se queda hasta que sueltas tu jugada (toque), y la barra de estrellas espera con ella
  function turno(T) {
    const G = T.jefeGuia;
    if (!G || SAVE.sinConsejos || T.nim.fin || T.nim.turno !== 'yo') return;
    const hechos = numero(T), n = R.guiaEn(hechos) && !celdas(T) ? R.TURNOS + 1 : hechos;   // sin jugada que gane no hay burbujas marcadas: la frase de jugar solo
    const t = R.frase(n);
    if (!t || G.dicho >= n) return;
    G.dicho = n;
    PP_LOLA.cola.push({ t: tr(t), ya: true, toque: true });
    if (!PP_LOLA.actual && !ppCortActiva()) ppLolaSiguiente();
  }
  // en lugar de los consejos de siempre del nivel: su regla y el de «jefe» quedan sabidos; la barra y las ayudas esperan al jefe siguiente
  function tutoriales(T) {
    if (SAVE.sinConsejos) { ppTutorial('dueloTramo'); ppTutorial('jefe'); return; }   // apuntados como páginas nuevas de la agenda
    SAVE.tuto.dueloTramo = SAVE.tuto.jefe = true; ppGuarda();
    turno(T);
  }
  // al soltar el dedo: false si no vale (primer intento y no es la enseñada): no gasta nada
  function suelta(T, elegidas) {
    if (!T.jefeGuia) return true;
    if (activa(T)) {
      if (!R.vale(celdas(T), elegidas, T.jefeGuia.primero)) { ppFlota(tr(R.AVISO), null, 'medio', '#ff6ec7'); return false; }
      if (!SAVE.tuto.jefeGuiado) { SAVE.tuto.jefeGuiado = true; ppGuarda(); }
    }
    ppLolaToque();
    return true;
  }
  // la manita que desliza de la primera a la última burbuja, en bucle; con una sola, la toca
  function mano(c, g, lista, t) {
    if (lista.length === 1) { const [x, y] = ppCentro(g, lista[0]); ppMano(c, x, y, t); return; }
    const [x, y] = R.punto(lista.map(i => ppCentro(g, i)), t);
    ppMano(c, x, y, 0);   // sin el vaivén de arriba abajo: se desliza
  }
  // las burbujas de la jugada, con aros como los de la pista de Lola, y la manita encima (lo llama ppPintaTablero)
  function pinta(c, T, g, t) {
    if (!activa(T) || ppCortActiva()) return;
    const lista = celdas(T); if (!lista) return;
    c.save(); c.lineWidth = 6; c.strokeStyle = '#3a8ee6'; c.globalAlpha = 0.55 + Math.sin(t * 7) * 0.35;
    for (const i of lista) { const [x, y] = ppCentro(g, i); c.beginPath(); c.arc(x, y, g.celda * (0.46 + Math.sin(t * 7) * 0.03), 0, Math.PI * 2); c.stroke(); }
    c.restore();
    if (!T.nim.arrastre) mano(c, g, lista, t);   // con el dedo puesto, se aparta
  }
  // perdido el guiado: se dice que no cuesta nada y se repite, sin vender Deshacer (lo llama ppNimVentanaDerrota)
  function derrota(T) {
    const t = ppAbre(`<h2>${tr('¡{n} te ha ganado!', { n: tr(ppSlimeDe(T.nim.rival).nombre) })}</h2><p class="pp-sub">${tr('Te ha tocado la última burbuja.')} ${tr('Aquí no pierdes corazones.')}</p>`);
    t.appendChild(ppBoton(tr('¡OTRA VEZ!'), 'pp-btn', ppOtraVez));
    ppBotonSaltarJefe(t, T.d);
    t.appendChild(ppBoton(tr('Al camino'), 'pp-btn2 pp-azul', ppAlCamino));
  }
  return Object.freeze({ es, marca, empieza, tutoriales, turno, suelta, mano, pinta, derrota });
})();

;
// Fans of Pop · DUELOS NUEVOS (dibujo; tarea 486, ADR 266): la línea en juego (fila, columna o tramo que llevas, la cruz de la primera
// burbuja en 'cruz' y la jugada del rival) y la barra de 3 estrellas de arriba, que se vacía en tu turno. La lógica, en js/comun/nim/duelo-cruz.js.
'use strict';
// una cápsula alrededor de unas celdas que están en la misma fila o columna
function ppDcCapsula(c, g, celdas, color, t) {
  if (ppDcEsDiagonal(g.n, celdas)) { ppDcCapsulaDiagonal(c, g, celdas, color, t); return; }
  const xs = celdas.map(i => i % g.n), ys = celdas.map(i => Math.floor(i / g.n));
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  c.save(); c.lineWidth = 6; c.strokeStyle = color; c.globalAlpha = 0.6 + Math.sin(t * 6) * 0.3;
  c.beginPath(); c.roundRect(g.x + x0 * g.celda + 2, g.y + y0 * g.celda + 2, (x1 - x0 + 1) * g.celda - 4, (y1 - y0 + 1) * g.celda - 4, g.celda / 2); c.stroke(); c.restore();
}
// ¿van en diagonal? (dos o más celdas sin fila ni columna repetida)
function ppDcEsDiagonal(n, celdas) {
  return celdas.length > 1 && new Set(celdas.map(i => i % n)).size === celdas.length && new Set(celdas.map(i => Math.floor(i / n))).size === celdas.length;
}
// la cápsula girada que va de la primera a la última celda de una diagonal
function ppDcCapsulaDiagonal(c, g, celdas, color, t) {
  const orden = celdas.slice().sort((a, b) => a - b), [x0, y0] = ppCentro(g, orden[0]), [x1, y1] = ppCentro(g, orden[orden.length - 1]);
  const largo = Math.hypot(x1 - x0, y1 - y0), r = g.celda * 0.48;
  c.save(); c.lineWidth = 6; c.strokeStyle = color; c.globalAlpha = 0.6 + Math.sin(t * 6) * 0.3;
  c.translate((x0 + x1) / 2, (y0 + y1) / 2); c.rotate(Math.atan2(y1 - y0, x1 - x0));
  c.beginPath(); c.roundRect(-largo / 2 - r, -r, largo + 2 * r, 2 * r, r); c.stroke(); c.restore();
}
// todas las celdas de la forma en la fila y en la columna de i (la cruz de la primera burbuja en 'cruz'), y sus diagonales si el jefe juega en diagonal
function ppDcCruzDe(T, i) {
  const x = i % T.n, y = Math.floor(i / T.n), fila = [], col = [], d1 = [], d2 = [];
  for (let k = 0; k < T.n; k++) { fila.push(y * T.n + k); col.push(k * T.n + x); }
  if (!(T.nim && T.nim.dm && T.nim.dm.diagonal)) return [fila, col];
  for (let k = -T.n; k <= T.n; k++) {
    if (x + k >= 0 && x + k < T.n && y + k >= 0 && y + k < T.n) d1.push((y + k) * T.n + x + k);
    if (x - k >= 0 && x - k < T.n && y + k >= 0 && y + k < T.n) d2.push((y + k) * T.n + x - k);
  }
  return [fila, col, d1, d2].filter(l => l.length > 1);
}
// el tramo que vas deslizando: la cápsula y un velo dorado sobre cada burbuja que se va a reventar al soltar
function ppDcPintaTramo(c, g, celdas, t) {
  c.save(); c.fillStyle = 'rgba(255,214,74,0.45)'; c.strokeStyle = '#ffd64a'; c.lineWidth = 5;
  for (const i of celdas) { const [x, y] = ppCentro(g, i); c.beginPath(); c.arc(x, y, g.celda * 0.42, 0, Math.PI * 2); c.fill(); c.stroke(); }
  c.restore();
  ppDcCapsula(c, g, celdas, '#ffd64a', t);
}
// lo que se marca en el tablero de un duelo nuevo (lo llama ppPintaFilaNim, js/comun/nim/nimnivel.js)
function ppDcPintaLinea(c, T, t) {
  const N = T.nim, g = ppGeom(T.n), oro = '#ffd64a';
  if (N.fin) return;
  if (N.turno !== 'yo') { if (N.rivalEsta && N.rivalEsta.length) ppDcCapsula(c, g, N.rivalEsta, '#8a8aa8', t); return; }
  if (N.arrastre) { ppDcPintaTramo(c, g, N.arrastre.celdas, t); return; }
  if (!N.esta.length) return;
  if (N.esta.length === 1 && N.regla === 'cruz') { for (const l of ppDcCruzDe(T, N.esta[0])) ppDcCapsula(c, g, l, oro, t); return; }
  ppDcCapsula(c, g, N.esta, oro, t);
}
// la barra de estrellas (tarea 798): de pie a la derecha del tablero, en el hueco entre la bandeja y el borde (Pepins eligió la C del boceto),
// una cápsula que se vacía de arriba abajo, partida en tres trozos con cada estrella sobre el suyo (la de abajo no se apaga nunca). La que
// estás a punto de perder late sus últimos segundos y, cuando no corre, encima sale un redondel de pausa. Los duelos van en tableros de 4 a 6
// (siempre 440 de lado, ppLadoTablero): el hueco es el mismo en todos
function ppDcPintaBarra(c, T, t) {
  const N = T.nim, B = PP_DUELO_ESTRELLAS, v = B.valor(N.barra), g = ppGeomBase(T.n), w = 14, alto = g.lado - 40;
  const x = Math.min(PP_V.W - 14, g.x + g.lado + 36), abajo = g.y + 20 + alto, parada = ppDcParada(N);
  c.save(); c.translate(x, abajo); c.rotate(-Math.PI / 2); ppDcPintaCapsula(c, 0, -w / 2, alto, w, Math.max(w, alto * v / 3)); c.restore();
  c.save(); c.lineWidth = 3; c.strokeStyle = '#5a2a4a';
  for (let k = 1; k < 3; k++) { const y = abajo - alto * k / 3; c.beginPath(); c.moveTo(x - w / 2 + 2, y); c.lineTo(x + w / 2 - 2, y); c.stroke(); }
  c.restore();
  const q = B.queda(N.barra), late = !parada && q !== null && q <= PP_CFG.dueloCruz.avisoSeg, k0 = Math.ceil(v) - 1;
  for (let k = 0; k < 3; k++) ppEstrella(c, x, abajo - alto * (k + 0.5) / 3, k === k0 && late ? 24 * (1.12 + Math.sin(t * 12) * 0.12) : 24, v > k);
  if (parada) ppDcPintaParada(c, x, g.y + 2);
}
// la cápsula, como los medidores de Rouflage pero vaciándose: borde oscuro, fondo hundido y el relleno de color con brillo. Se pinta tumbada
// (de pie, girada); el degradado va fijo (rosa al principio, oro al final): al vaciarse, se van los colores de las estrellas que pierdes
function ppDcPintaCapsula(c, x, top, w, h, lleno) {
  c.save();
  c.fillStyle = 'rgba(60,20,50,0.55)'; c.beginPath(); c.roundRect(x, top, w, h, h / 2); c.fill();
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#ff6eb5'); g.addColorStop(0.5, '#ff8a2a'); g.addColorStop(1, '#ffd64a');
  c.fillStyle = g; c.beginPath(); c.roundRect(x, top, lleno, h, h / 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.roundRect(x + h / 4, top + 3, Math.max(0, lleno - h / 2), h / 4, h / 8); c.fill();
  c.lineWidth = 3; c.strokeStyle = '#5a2a4a'; c.beginPath(); c.roundRect(x, top, w, h, h / 2); c.stroke();
  c.restore();
}
// el redondel azul de pausa encima de la barra: está parada (sin texto: se entiende sin leer)
function ppDcPintaParada(c, cx, cy) {
  c.save();
  c.fillStyle = '#3a8ee6'; c.beginPath(); c.arc(cx, cy, 13, 0, Math.PI * 2); c.fill();
  c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
  c.fillStyle = '#fff'; c.fillRect(cx - 5, cy - 6, 4, 12); c.fillRect(cx + 1, cy - 6, 4, 12);
  c.restore();
}
// la primera línea de la regla del duelo según su tipo (la segunda, «pierde quien haga pop en la última», es la de siempre: ppReglaDuelo)
const PP_DC_REGLA = Object.freeze({ filas: 'Una sola fila por turno', tramo: 'Burbujas seguidas, en fila o en columna', cruz: 'Las que quieras, de una fila o columna' });
// con los jefes del Valle Arcoíris (manías en diagonal, tarea 152)
const PP_DC_REGLA_DIAG = Object.freeze({ tramo: 'Seguidas, en fila, columna o diagonal', cruz: 'Las que quieras, de una fila, columna o diagonal' });

;
// Fans of Pop · LAS MANÍAS EN EL DUELO (aplicación; tarea 152, nodo A10b): une el motor con manías (js/comun/nim/duelo-manias.js) al duelo de siempre
// (js/comun/nim/nimnivel.js y duelo-cruz.js). El motor guarda lo que el tablero no dice (golpes de las duras, línea cerrada, brotes, dorada); aquí
// se le pasa cada jugada entera al acabar el turno, se copia lo que devuelve al tablero (las duras que aguantan vuelven, el brote sube) y se
// decide si repite, de quién es el turno y quién gana. El jefazo pelea a dos asaltos: ganado el primero, entra el segundo; perder el segundo
// solo repite el segundo (PP_P.asaltos, se guarda con el camino). Sin manía (d.nim sin `mania`) nada de esto se usa.
'use strict';
// ¿el duelo que se juega ahora lleva manía? (para apagar lo que el motor de la manía no conoce)
const ppDmEnJuego = () => !!(typeof PP_P !== 'undefined' && PP_P && PP_P.T && PP_P.T.d && PP_P.T.d.nim && PP_P.T.d.nim.mania);
const PP_DM = (() => {
  const activo = N => !!(N && N.dm);
  // el estado del motor con el tablero `up` y el turno de quien mueve
  const con = (N, up, turno = N.dm.e.turno) => ({ ...N.dm.e, up: Array.from(up), turno });
  // el motor con la forma que espera el duelo de siempre (todo por `up`): el rival elige con su turno
  function adaptador(N) {
    const m = N.dm.m;
    return Object.freeze({
      legal: (up, celdas) => m.legal(con(N, up), celdas),
      encamino: (up, celdas) => m.encamino(con(N, up), celdas),
      gana: up => m.gana(con(N, up)),
      distancia: up => m.distancia(con(N, up)),
      ganadora: up => m.ganadora(con(N, up)),
      ganadoraCon: (up, celdas) => m.ganadoraCon(con(N, up), celdas),
      elige: (up, vista, azar) => m.elige(con(N, up, 'rival'), vista, azar),
      jugadas: up => m.jugadas(con(N, up)),
    });
  }
  // al empezar el duelo (lo llama ppDcEmpieza): el motor de la manía en lugar del de siempre
  function empieza(T) {
    const x = T.d.nim; if (!x.mania) return;
    const m = PP_DUELO_MANIAS.crea({ regla: x.regla, n: T.n, mask: Array.from(T.mask), diagonal: !!x.diagonal, mania: x.mania, duras: x.duras, dorada: x.dorada, planeta: x.planeta, gemelas: x.gemelas });
    const N = T.nim;
    N.dm = { m, e: m.inicio(Array.from(T.up)), mania: x.mania, diagonal: !!x.diagonal, duras: x.duras || [], planeta: x.planeta, gemelas: x.gemelas, n: T.n, mask: Array.from(T.mask) };
    N.motor = adaptador(N);
  }
  // lo que cae ADEMÁS de `celdas` jugando desde el tablero `up` (planeta y gemelas; [] con las otras manías): para la vista previa y los avisos
  function extras(N, up, celdas) {
    const d = N.dm, esp = ['planeta', 'gemelas', 'planetagemelas'].includes(d.mania);
    if (!esp || typeof PP_DM_EXPANDE === 'undefined') return [];
    return PP_DM_EXPANDE.extras({ n: N.dm.n, mask: N.dm.mask, mania: d.mania, planeta: d.planeta, gemelas: d.gemelas }, celdas, up);
  }
  // si cayó algo extra, lo dice corto: su anillo y/o su gemela
  function avisaExtras(N, celdas, ex) {
    if (!ex.length) return;
    const gem = new Set((N.dm.gemelas || []).flat()), todas = new Set([...celdas, ...ex]);
    const anillo = N.dm.planeta !== undefined && N.dm.planeta !== null && todas.has(N.dm.planeta) ? new Set(PP_DM_EXPANDE.anillo(N.dm.n, N.dm.mask, N.dm.planeta)) : new Set();
    if (ex.some(c => anillo.has(c))) ppFlota(tr('¡Cae también su anillo!'), null, ['medio', 40], '#ff9a3c');
    if (ex.some(c => gem.has(c))) ppFlota(tr('¡Y su gemela!'), null, ['medio', 80], '#ff8fc8');
  }
  // ¿es una dura que aún no se ha tocado? (aguanta el primer pop)
  const duraEntera = (N, i) => N.dm.duras.includes(i) && !N.dm.e.golpes.includes(i);
  // copia al tablero el que devuelve el motor: lo que cae revienta, lo que vuelve (dura que aguanta, brote) sube; las duras tocadas se agrietan
  function copia(T, up, tocadas) {
    const pops = [], subes = [];
    for (let i = 0; i < T.up.length; i++) {
      if (T.up[i] && !up[i]) { pops.push(i); T.pops++; } else if (!T.up[i] && up[i]) subes.push(i);
      T.up[i] = up[i] ? 1 : 0;
    }
    const grietas = tocadas.filter(i => up[i] && !subes.includes(i));
    const i0 = [...pops, ...subes, ...grietas][0];
    if (i0 !== undefined) ppFxToque(T, i0, { pops, grietas, subes, hecho: false });
  }
  const limpiaTurno = N => { N.fila = null; N.esta = []; N.inicio = null; N.antes = null; N.pistaNim = null; };
  // tu jugada entera (al soltar el tramo o al pulsar ¡LISTO!): `N.inicio` o el tablero de ahora es el de antes de jugar
  function juegaYo(T, celdas) {
    const N = T.nim, d = N.dm, antes = con(N, N.inicio || T.up, 'yo');
    if (!d.m.legal(antes, celdas)) { ppFlota(aviso(N, celdas), null, 'medio', '#ff6ec7'); play('ppDano'); return; }
    const gano = d.m.gana(antes), r = d.m.aplica(antes, celdas);
    const malo = r.fin ? r.fin !== 'yo' : r.repite ? !d.m.gana(r.estado) : d.m.gana(r.estado);
    if (gano && malo) { N.errores++; ppDcError(N); if (N.errores === 1) ppFlota(tr('Hmm… eso le viene bien'), null, 'medio', '#ff8a2a'); }
    const ex = extras(N, antes.up, celdas);
    d.e = r.estado; copia(T, r.estado.up, celdas); limpiaTurno(N); avisaExtras(N, celdas, ex);
    if (r.fin) { ppNimFin(T, r.fin === 'yo'); return; }
    if (r.brote !== null && r.brote !== undefined) ppFlota(tr('¡Le ha brotado una burbuja!'), null, 'medio', '#4fc964');
    if (r.repite) { ppFlota(tr('¡Burbuja dorada! Juegas otra vez'), null, 'medio', '#ffb400'); ppNimFoto(T); ppNimBoton(); ppBarraAyudas(); return; }
    N.turno = 'rival'; ppNimBoton(); ppBarraAyudas();
    setTimeout(() => ppNimRival(T), 700);
  }
  // una burbuja de la jugada del rival: cae (o se agrieta si es una dura entera); con la última se aplica la jugada entera
  function popRival(T, i, ultima) {
    const N = T.nim; if (!PP_P || PP_P.T !== T || N.fin) return;
    if (!duraEntera(N, i)) { T.up[i] = 0; T.pops++; }
    ppFxToque(T, i, { pops: T.up[i] ? [] : [i], grietas: T.up[i] ? [i] : [], subes: [], hecho: false });
    if (ultima) setTimeout(() => terminaRival(T), 300);
  }
  function terminaRival(T) {
    const N = T.nim, d = N.dm; if (!PP_P || PP_P.T !== T || N.fin) return;
    const antes = Array.from(T.up); for (const i of N.rivalEsta || []) antes[i] = 1;
    const r = d.m.aplica(con(N, antes, 'rival'), N.rivalEsta), ex = extras(N, antes, N.rivalEsta);
    d.e = r.estado; copia(T, r.estado.up, []); avisaExtras(N, N.rivalEsta, ex);
    if (r.fin) { ppNimFin(T, r.fin === 'yo'); return; }
    if (r.repite) { ppFlota(tr('¡{n} coge la dorada y repite!', { n: tr(ppSlimeDe(N.rival).nombre) }), null, 'medio', '#ffb400'); setTimeout(() => ppNimRival(T), 900); return; }
    setTimeout(() => { if (PP_P && PP_P.T === T && !N.fin) { N.turno = 'yo'; N.fila = null; N.rivalEsta = null; ppNimFoto(T); ppNimBoton(); ppBarraAyudas(); } }, 300);
  }
  // por qué no vale lo que llevas: la manía o la regla
  function aviso(N, celdas) {
    if (N.dm.mania === 'tope3' && celdas.length > 3) return tr('¡Como mucho 3 por turno!');
    if (N.dm.mania === 'minimo2') return tr('¡Mínimo dos, si quedan!');
    if (N.dm.mania === 'candado' && N.dm.e.cand) return tr('¡Esa línea está cerrada!');
    if (N.dm.mania === 'dosfilas') return tr('¡Como mucho en dos líneas!');
    return N.dm.diagonal ? tr('¡Solo en la misma fila, columna o diagonal!') : ppDcAvisoRegla(N);
  }
  // DESHACER: la foto guarda también el estado del motor
  const foto = N => (activo(N) ? N.dm.e : null);
  function vuelveA(N, destino) { if (activo(N) && destino.dm) N.dm.e = destino.dm; }
  // ---- el jefazo a dos asaltos ----
  const claveAsalto = d => (d.dif || 0) + ':' + d.g;
  function segundoDe(d) {
    const s = d.nim.segundo, { lado, mask, need, ...resto } = s;
    return { ...d, lado, mask, need, nim: { ...d.nim, ...resto, duras: resto.duras, dorada: resto.dorada, planeta: resto.planeta, gemelas: resto.gemelas, asalto: 2, segundo: null } };
  }
  // al entrar en el jefazo: si ya ganaste el primer asalto, directo al segundo (lo llama ppEntraEn)
  const asaltoDe = d => (d.nim && d.nim.segundo && PP_P && PP_P.asaltos && PP_P.asaltos[claveAsalto(d)] === 2 ? segundoDe(d) : d);
  // al ganar un duelo (lo llama ppNimFin): tras el primer asalto entra el segundo (true); tras el segundo, se borra la marca
  function otroAsalto(T) {
    const d = T.d; if (!d.nim || !d.nim.asalto || !PP_P) return false;
    PP_P.asaltos = PP_P.asaltos || {};
    if (d.nim.asalto === 2 || !d.nim.segundo) { delete PP_P.asaltos[claveAsalto(d)]; ppGuardaCamino(); return false; }
    PP_P.asaltos[claveAsalto(d)] = 2; ppGuardaCamino();
    T.nim.fin = 'gana'; ppNimBoton(); ppBarraAyudas(); play('ppPremio');
    ppFlota(tr('¡Primer asalto ganado! Ahora el segundo'), null, 'medio', '#4fc964');
    setTimeout(() => { if (PP_P && PP_P.T === T) ppEntraEn(segundoDe(d), T.titulo); }, 1600);
    return true;
  }
  // ¿se ganaba desde esa foto de DESHACER? (con lo que guardaba el motor entonces)
  const ganaFoto = (N, foto) => N.dm.m.gana({ ...(foto.dm || N.dm.e), up: Array.from(foto.up), turno: 'yo' });
  return { activo, ganaFoto, extras, empieza, juegaYo, popRival, aviso, foto, vuelveA, asaltoDe, otroAsalto, duraEntera };
})();

;
// Fans of Pop · LAS MANÍAS EN EL DUELO (dibujo; tarea 152, nodo A10b): la línea cerrada del candado (velo rosa y su candado), la burbuja dorada
// que brilla, la nata de las duras que aún aguantan un pop (ppDmUpVisto) y la manía en la cabecera. Todo por código; lo llaman ppPintaFilaNim y ppMarcadorNim
// (js/comun/nim/nimnivel.js). La lógica, js/comun/nim/duelo-manias-juego.js.
'use strict';
// lo que dice la cabecera de cada manía (la tercera línea, bajo la regla)
const PP_DM_TEXTO = Object.freeze({
  tope3: 'Como mucho 3 por turno', minimo2: 'Mínimo 2 por turno, si quedan', candado: 'No vale la línea que acaba de usar el otro',
  dorada: 'Quien hace pop en la dorada repite', dosfilas: 'Puedes jugar en dos líneas a la vez', alreves: '¡Hoy GANA quien haga pop en la última!',
  duras: 'Las de nata aguantan un pop', rebrote: 'Tras tu turno brota una burbuja (2 veces)',
  planeta: 'Si tocas el planeta, cae su anillo', gemelas: 'Si quitas una gemela, cae su pareja', planetagemelas: 'Planeta y gemelas a la vez',
});
// colores de la región 4: el planeta naranja y las dos parejas de gemelas (rosa y menta; nada de lila ni gris)
const PP_DM_COLOR_PLANETA = '#ffb36b', PP_DM_COLORES_GEMELAS = Object.freeze(['#ff8fc8', '#7fe8d4']);
const PP_DM_AGUJERO_GEMELAS = Object.freeze(['i-agujero-rosa', 'i-agujero-menta']);
// las celdas de una línea por su nombre: f<y> fila, c<x> columna, d<k> diagonal ↘ (k = x - y + n - 1), a<k> diagonal ↙ (k = x + y)
function ppDmCeldasLinea(n, nombre) {
  const k = Number(nombre.slice(1)), t = nombre[0], out = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if ((t === 'f' && y === k) || (t === 'c' && x === k) || (t === 'd' && x - y + n - 1 === k) || (t === 'a' && x + y === k)) out.push(y * n + x);
  }
  return out;
}
// el candado de la línea cerrada: el kawaii de todo Pop (img-liso/candado.svg; Daniel eligió la opción B el 06-12-2026, tarea 673). Se pide
// la primera vez que hace falta y se pinta en cuanto llega (el lienzo se repinta cada fotograma); sin navegador (los tests), nada
const PP_DM_CANDADO = { im: null };
function ppDmCandado(c, x, y, s) {
  if (!PP_DM_CANDADO.im && typeof Image !== 'undefined') {
    const im = PP_DM_CANDADO.im = new Image();
    im.onerror = () => setTimeout(() => { PP_DM_CANDADO.im = null; }, 1000);   // si falla (la red del móvil), se vuelve a pedir al cabo de 1 s
    im.src = ppDibujoRuta('candado', '.svg');
  }
  const im = PP_DM_CANDADO.im, k = s * 1.5;
  if (im && im.complete && im.naturalWidth) c.drawImage(im, x - k / 2, y - k / 2, k, k);
}
function ppDmPintaCandado(c, T, g) {
  const cand = T.nim.dm.e.cand; if (!cand) return;
  const celdas = ppDmCeldasLinea(T.n, cand).filter(i => T.mask[i]);
  c.save(); c.fillStyle = 'rgba(255,110,181,0.30)';   // velo rosa, nada de lila (tarea 673)
  for (const i of celdas) { const [x, y] = ppCentro(g, i); c.beginPath(); c.arc(x, y, g.celda * 0.46, 0, Math.PI * 2); c.fill(); }
  c.restore();
  const [x, y] = ppCentro(g, celdas[0]); ppDmCandado(c, x - g.celda * 0.36, y - g.celda * 0.32, g.celda * 0.42);
}
function ppDmPintaDorada(c, T, g, t) {
  const i = T.nim.dm.e.dorada; if (i === null || i === undefined || !T.up[i]) return;
  const [x, y] = ppCentro(g, i), r = g.celda * 0.4;
  c.save(); c.globalAlpha = 0.55 + Math.sin(t * 5) * 0.2; c.fillStyle = '#ffc22e'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.globalAlpha = 1; c.lineWidth = 5; c.strokeStyle = '#fff3b0'; c.beginPath(); c.arc(x, y, r + 4 + Math.sin(t * 5) * 2, 0, Math.PI * 2); c.stroke();
  c.restore();
}
// la nata: la de nata que aún aguanta un pop se ve como la doble de los niveles (el dibujo de Yoshi con nata, 'b-<color>-doble'):
// el tablero y las caritas la pintan con este `up` (Pepins, 09-12-2026; antes era una nube pintada por código)
const ppDmUpVisto = (T, i) => (T.up[i] === 1 && PP_DM.activo(T.nim) && PP_DM.duraEntera(T.nim, i) ? 2 : T.up[i]);
// ---- planeta y gemelas (tarea 748): todo por código sobre el tablero, con el zoom de ppGeom ----
// la insignia de una esquina de la burbuja: el dibujo de Yoshi si ya ha llegado; si no, un círculo con el color de la manía
function ppDmInsignia(c, k, x, y, lado, col) {
  if (PP_IMG[k]) { ppDibujaEn(c, k, x, y, lado, true); return; }
  c.beginPath(); c.arc(x, y, lado * 0.32, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#1a1030'; c.stroke();
}
// la casilla planeta, mientras siga arriba: su dibujo pequeño en la esquina (no tapa el color de la burbuja) y su anillo, con un aro suave
function ppDmPintaPlaneta(c, T, g, t) {
  const d = T.nim.dm, p = d.planeta;
  if (p === null || p === undefined || !T.up[p]) return;
  c.save(); c.lineWidth = 3; c.strokeStyle = PP_DM_COLOR_PLANETA; c.setLineDash([5, 7]); c.globalAlpha = 0.3 + Math.sin(t * 3) * 0.08;
  for (const i of PP_DM_EXPANDE.anillo(T.n, T.mask, p)) {
    if (!T.up[i]) continue;
    const [x, y] = ppCentro(g, i); c.beginPath(); c.arc(x, y, g.celda * 0.46, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
  const [x, y] = ppCentro(g, p); c.save(); c.globalAlpha = 0.95;
  ppIconoEsp(c, 'i-planeta', x + g.celda * 0.2, y - g.celda * 0.2, g.celda * 0.62, PP_DM_COLOR_PLANETA); c.restore();
}
// la línea fina punteada y curva entre dos gemelas
function ppDmPintaUnion(c, g, a, b, col, t) {
  const [ax, ay] = ppCentro(g, a), [bx, by] = ppCentro(g, b), mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay;
  c.save(); c.globalAlpha = 0.6; c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([6, 8]); c.lineDashOffset = -t * 12;
  c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx - dy * 0.18, my + dx * 0.18, bx, by); c.stroke(); c.restore();
}
// una pareja de gemelas: halo y insignia en cada casilla que siga arriba y la línea entre las dos
function ppDmPintaPareja(c, T, g, par, k, t) {
  const col = PP_DM_COLORES_GEMELAS[k % 2], arriba = par.filter(i => T.up[i]);
  if (arriba.length === 2) ppDmPintaUnion(c, g, par[0], par[1], col, t);
  for (const i of arriba) {
    const [x, y] = ppCentro(g, i);
    // solo el aro del color (con relleno la burbuja se veía apagada, casi gris)
    c.save(); c.globalAlpha = 0.8 + Math.sin(t * 3 + k) * 0.12; c.lineWidth = 4; c.strokeStyle = col; c.beginPath(); c.arc(x, y, g.celda * 0.47, 0, Math.PI * 2); c.stroke(); c.restore();
    ppDmInsignia(c, PP_DM_AGUJERO_GEMELAS[k % 2], x + g.celda * 0.2, y - g.celda * 0.2, g.celda * 0.4, col);
  }
}
// VISTA PREVIA: las burbujas que caerían además de las que llevas (aro pulsante del color de la manía). El motor es el que manda; esto solo enseña
function ppDmPintaPrevia(c, T, g, t) {
  const N = T.nim, d = N.dm;
  if (N.turno !== 'yo' || N.fin) return;
  const celdas = [...N.esta, ...(N.arrastre ? N.arrastre.celdas : [])]; if (!celdas.length) return;
  const gem = new Map(); (d.gemelas || []).forEach((par, k) => par.forEach(i => gem.set(i, PP_DM_COLORES_GEMELAS[k % 2])));
  c.save(); c.lineWidth = 6;
  for (const i of PP_DM.extras(N, N.inicio || T.up, celdas)) {
    if (!T.up[i]) continue;
    const [x, y] = ppCentro(g, i);
    c.strokeStyle = gem.get(i) || PP_DM_COLOR_PLANETA; c.globalAlpha = 0.6 + Math.sin(t * 8) * 0.3;
    c.beginPath(); c.arc(x, y, g.celda * (0.46 + Math.sin(t * 8) * 0.03), 0, Math.PI * 2); c.stroke();
  }
  c.restore();
}
// el planeta y las gemelas de la manía (si la lleva)
function ppDmPintaEspacio(c, T, g, t) {
  const d = T.nim.dm; if (!['planeta', 'gemelas', 'planetagemelas'].includes(d.mania)) return;
  ppDmPintaPlaneta(c, T, g, t);
  (d.gemelas || []).forEach((par, k) => ppDmPintaPareja(c, T, g, par, k, t));
  ppDmPintaPrevia(c, T, g, t);
}
// lo que pinta la manía sobre el tablero (lo llama ppPintaFilaNim)
function ppDmPinta(c, T, t) {
  if (!PP_DM.activo(T.nim)) return;
  const g = ppGeom(T.n);
  ppDmPintaDorada(c, T, g, t); ppDmPintaCandado(c, T, g); ppDmPintaEspacio(c, T, g, t);
}
// la manía del jefe en la cabecera, con su color (o nada)
function ppDmFrases(N) {
  const k = N.dm && PP_DM_TEXTO[N.dm.mania];
  return k ? [[tr(k), '#ff8a2a', '#fff']] : [];
}
// la tercera línea de la cabecera
function ppDmCabecera(c, N, R, y) {
  for (const [s, col, borde] of ppDmFrases(N)) ppTextoCabe(c, s, R.x, y, Math.round(R.tam * 0.8), R.ancho, col, borde);
}

;
// Fans of Pop · CHISPAS (tarea #110, «vida al hacer pop»): las cuentas de las chispas de cada pop, del botecito de la bandeja y
// del confeti de fin de nivel. Dominio puro: sin pantalla, sin reloj y sin azar suelto (el azar entra por parámetro, una función
// que da un número de 0 a 1). Devuelve partículas con la misma forma que las de PP_FX.parts (js/comun/dibujo/efectos.js), que las mueve y pinta.
'use strict';
const PP_CHISPAS = (() => {
  // pastel: blanco, amarillo, rosa, azul cielo y verde menta (nada de gris ni lila)
  const COLORES = Object.freeze(['#ffffff', '#fff3a0', '#ffb3d9', '#9fdcff', '#a8f0c6']);
  const VIDA = 0.45, TOPE = 400, BOTE_DUR = 0.18, BOTE_PX = 5, VUELTA = Math.PI * 2;
  const entre = (azar, a, b) => a + azar() * (b - a);

  // las chispas de UN pop: de 6 a 8, repartidas en círculo desde el centro de la burbuja, sin gravedad; `colores`, los del pop puesto (tarea 708)
  // `formas`: si se dan, cada chispa lleva la suya por turnos (el copo y la estrella del Mundo de Nieve, js/comun/dibujo/navidad-fx.js)
  function chispas(cx, cy, azar, colores = COLORES, formas = null) {
    const n = 6 + Math.min(2, Math.floor(azar() * 3)), giro = azar() * VUELTA, res = [];
    for (let k = 0; k < n; k++) {
      const a = giro + k * VUELTA / n, v = entre(azar, 150, 230);
      res.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: entre(azar, 2.5, 4.5), t: 0, vida: VIDA, g: 0, col: colores[k % colores.length], ...(formas ? { forma: formas[k % formas.length] } : {}) });
    }
    return res;
  }

  // el confeti de fin de nivel: de 60 a 80 papelitos que caen despacio desde encima de la pantalla, a lo ancho
  function confeti(ancho, azar) {
    const n = 60 + Math.min(20, Math.floor(azar() * 21)), res = [];
    for (let k = 0; k < n; k++) {
      res.push({ x: entre(azar, 0, ancho), y: entre(azar, -160, -10), vx: entre(azar, -60, 60), vy: entre(azar, 120, 320), r: entre(azar, 4, 8), t: 0, vida: entre(azar, 1.6, 2.6), g: 260, col: COLORES[k % COLORES.length] });
    }
    return res;
  }

  // el botecito de la bandeja: cuántos píxeles de diseño baja el tablero a los t segundos del toque (baja y vuelve; fuera de tiempo, 0)
  function bote(t) {
    if (!(t >= 0) || t >= BOTE_DUR) return 0;
    return BOTE_PX * Math.sin(t / BOTE_DUR * Math.PI);
  }

  // el tope de partículas vivas: si hay más, se quedan las más nuevas (las últimas de la lista)
  function recorta(parts, tope = TOPE) {
    return parts.length > tope ? parts.slice(parts.length - tope) : parts;
  }

  // en un mundo píxel (región 3, tarea 618, Pepins eligió «cuadraditos» el 08-12-2026) cada partícula es un cuadrado de la rejilla de
  // PIXEL px que encoge a saltos: dónde va y cuánto mide
  const PIXEL = 4;
  const enRejilla = (v, u) => Math.round(v / u) * u;
  function cuadro(p, u = PIXEL) {
    const f = Math.max(0, 1 - p.t / p.vida), lado = Math.max(u, Math.ceil(p.r * 2 * f / u) * u);
    return { x: enRejilla(p.x - lado / 2, u), y: enRejilla(p.y - lado / 2, u), lado };
  }
  // la onda de un golpe en un mundo píxel: un anillo de cuadrados de 2 píxeles de lado, de radio `r`; a partir de 2/3 de su vida (`k`), a media luz
  function anillo(x, y, r, k, u = PIXEL) {
    const radio = enRejilla(r, u), n = Math.max(16, Math.floor(radio / 2)), puntos = [];
    for (let i = 0; i < n; i++) { const a = i * VUELTA / n; puntos.push({ x: enRejilla(x + Math.cos(a) * radio, u), y: enRejilla(y + Math.sin(a) * radio, u) }); }
    return { lado: 2 * u, luz: k < 2 / 3 ? 1 : 0.5, puntos };
  }

  return Object.freeze({ COLORES, VIDA, TOPE, BOTE_DUR, BOTE_PX, PIXEL, chispas, confeti, bote, recorta, cuadro, anillo });
})();

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, el dibujo por código de las 44 piezas de las cositas (tarea #160, ADR 197; revisión
// del 21-11-2026: «cada compañero tiene un ataque diferente»). Copia el estilo cozy del boceto aprobado: solo relleno pastel y un
// brillo blanco, NUNCA contorno. Así cada compañero se distingue ya, sin esperar a los dibujos de Yoshi (img-liso/fx-<pieza>.png),
// que lo sustituyen cuando llegan. Cada pieza construye sus formas en un lienzo centrado (tamaño s) y llama a pinta(color, linea)
// para rellenarlas (linea: el trazo ES la forma, en pastel). Además: los colores y trazos que comparten los estilos (rgb, mezcla,
// rutas de estrella, destello, corazón…), el halo de cada pieza y dónde va su brillo. Lo usa js/comun/ataques/ataques-estilos.js.
'use strict';
const PP_ATAQUE_PIEZAS = (() => {
  const TAU = Math.PI * 2, f = o => Object.freeze(o);
  const lerp = (a, b, k) => a + (b - a) * k;
  function rgb(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return [255, 255, 255];
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mezcla(hex, otro, k) {
    const a = rgb(hex), b = rgb(otro);
    return '#' + a.map((v, i) => Math.round(lerp(v, b[i], k)).toString(16).padStart(2, '0')).join('');
  }
  const rgba = (hex, a) => 'rgba(' + rgb(hex).join(',') + ',' + a + ')';
  function circulo(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
  function elipse(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); }
  // un polígono con los puntos en unidades de s
  function poli(c, s, puntos) { c.beginPath(); for (const [x, y] of puntos) c.lineTo(x * s, y * s); c.closePath(); }
  function estrellaRuta(c, puntas, fuera, dentro) {
    c.beginPath();
    for (let i = 0; i < puntas * 2; i++) { const r = i % 2 ? dentro : fuera, a = -Math.PI / 2 + i * Math.PI / puntas; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.closePath();
  }
  function destelloRuta(c, s) {
    const q = s * 0.12;
    c.beginPath(); c.moveTo(0, -s);
    c.quadraticCurveTo(q, -q, s, 0); c.quadraticCurveTo(q, q, 0, s); c.quadraticCurveTo(-q, q, -s, 0); c.quadraticCurveTo(-q, -q, 0, -s);
    c.closePath();
  }
  function corazonRuta(c, s) {
    c.beginPath(); c.moveTo(0, s * 0.8);
    c.bezierCurveTo(-s * 1.15, s * 0.05, -s * 0.7, -s * 0.95, 0, -s * 0.38);
    c.bezierCurveTo(s * 0.7, -s * 0.95, s * 1.15, s * 0.05, 0, s * 0.8);
    c.closePath();
  }
  function circulos(c, lista, s) {
    c.beginPath();
    for (const [x, y, r] of lista) { c.moveTo(x * s + r * s, y * s); c.arc(x * s, y * s, r * s, 0, TAU); }
  }
  function copoRuta(c, s) {
    c.lineCap = 'round'; c.lineWidth = s * 0.17; c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6, ca = Math.cos(a), sa = Math.sin(a), p = (x, y) => [x * ca - y * sa, x * sa + y * ca];
      c.moveTo(...p(0, 0)); c.lineTo(...p(0, -s * 0.9));
      c.moveTo(...p(0, -s * 0.5)); c.lineTo(...p(-s * 0.24, -s * 0.72));
      c.moveTo(...p(0, -s * 0.5)); c.lineTo(...p(s * 0.24, -s * 0.72));
    }
  }
  // una gota: punta arriba y panza abajo
  function gotaRuta(c, s, k = 1) {
    c.beginPath(); c.moveTo(0, -0.9 * s * k);
    c.quadraticCurveTo(0.65 * s * k, 0, 0.55 * s * k, 0.35 * s * k); c.arc(0, 0.35 * s * k, 0.55 * s * k, 0, Math.PI);
    c.quadraticCurveTo(-0.65 * s * k, 0, 0, -0.9 * s * k); c.closePath();
  }
  function hojaRuta(c, s) {
    c.beginPath(); c.moveTo(0, -0.9 * s); c.quadraticCurveTo(0.75 * s, -0.2 * s, 0, 0.8 * s); c.quadraticCurveTo(-0.75 * s, -0.2 * s, 0, -0.9 * s); c.closePath();
  }
  function trazo(c, s, ancho, puntos) {
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = s * ancho; c.beginPath();
    for (const [x, y] of puntos) c.lineTo(x * s, y * s);
  }
  function hoja(c, s, pinta, relleno, nervio) {
    c.save(); c.rotate(0.5); hojaRuta(c, s); pinta(relleno);
    trazo(c, s, 0.09, [[0, -0.6], [0, 0.65]]); pinta(nervio, true); c.restore();
  }
  function burbuja(c, s, pinta, fuera, dentro) { circulo(c, 0, 0, s * 0.7); pinta(fuera); circulo(c, s * 0.08, s * 0.1, s * 0.5); pinta(dentro); }

  /* ---------- las piezas (las 44 de PP_ATAQUES.piezas y las del motor: destello, corazón, gotita, confeti y burbujita) ---------- */
  const PIEZAS = {
    zanahoria(c, s, pinta) {
      for (const a of [-0.55, 0, 0.55]) { elipse(c, Math.sin(a) * s * 0.3, -s * 0.68, s * 0.15, s * 0.36, a); pinta('#a8eaa6'); }
      c.beginPath(); c.moveTo(-s * 0.44, -s * 0.4); c.quadraticCurveTo(0, -s * 0.66, s * 0.44, -s * 0.4);
      c.quadraticCurveTo(s * 0.3, s * 0.4, s * 0.07, s * 0.95); c.quadraticCurveTo(0, s * 1.05, -s * 0.07, s * 0.95);
      c.quadraticCurveTo(-s * 0.3, s * 0.4, -s * 0.44, -s * 0.4); c.closePath(); pinta('#ffb27c');
    },
    huella(c, s, pinta) {
      elipse(c, 0, s * 0.3, s * 0.46, s * 0.36); pinta('#ffb6d6');
      circulos(c, [[-0.52, -0.18, 0.19], [-0.19, -0.52, 0.19], [0.19, -0.52, 0.19], [0.52, -0.18, 0.19]], s); pinta('#ffc8e0');
    },
    azucar(c, s, pinta) {
      c.beginPath(); c.roundRect(-s * 0.5, -s * 0.5, s, s, s * 0.22); pinta('#ffeaf5');
      c.beginPath(); c.roundRect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.56, s * 0.12); pinta('#ffcfe6');
    },
    nube(c, s, pinta) { circulos(c, [[-0.45, 0.12, 0.34], [0, -0.14, 0.46], [0.45, 0.12, 0.34], [0, 0.22, 0.36]], s); pinta('#f4faff'); },
    copo(c, s, pinta) { copoRuta(c, s); pinta('#a6dcff', true); circulo(c, 0, 0, s * 0.24); pinta('#e6f6ff'); },
    'cristal-hielo'(c, s, pinta) {
      poli(c, s, [[0, -1], [0.46, -0.22], [0.3, 0.8], [-0.3, 0.8], [-0.46, -0.22]]); pinta('#b8e4ff');
      poli(c, s, [[0, -1], [-0.46, -0.22], [-0.3, 0.8], [0, 0.8]]); pinta('#e2f5ff');
    },
    lupa(c, s, pinta) {
      trazo(c, s, 0.28, [[0.3, 0.3], [0.86, 0.86]]); pinta('#f2b888', true);
      circulo(c, -s * 0.12, -s * 0.12, s * 0.54); pinta('#ffd690');
      circulo(c, -s * 0.12, -s * 0.12, s * 0.4); pinta('#e8f7ff');
    },
    estrellita(c, s, pinta) { estrellaRuta(c, 5, s, s * 0.5); pinta('#ffe27a'); },
    clip(c, s, pinta) {
      c.lineWidth = s * 0.16; c.beginPath(); c.roundRect(-s * 0.32, -s * 0.85, s * 0.64, s * 1.7, s * 0.32); pinta('#a8d4ff', true);
      c.beginPath(); c.roundRect(-s * 0.14, -s * 0.58, s * 0.28, s * 1.1, s * 0.14); pinta('#cfe6ff', true);
    },
    cafe(c, s, pinta) {
      c.lineWidth = s * 0.16; circulo(c, s * 0.5, s * 0.2, s * 0.24); pinta('#f6e2d0', true);
      c.beginPath(); c.roundRect(-s * 0.5, -s * 0.2, s, s * 0.85, s * 0.24); pinta('#f6e2d0');
      elipse(c, 0, -s * 0.2, s * 0.46, s * 0.13); pinta('#d8a880');
      trazo(c, s, 0.1, [[-0.15, -0.45], [-0.05, -0.62], [-0.15, -0.8]]); pinta('#eaf4ff', true);
      trazo(c, s, 0.1, [[0.15, -0.45], [0.25, -0.62], [0.15, -0.8]]); pinta('#eaf4ff', true);
    },
    moneda(c, s, pinta) { circulo(c, 0, 0, s * 0.8); pinta('#ffd66e'); circulo(c, 0, 0, s * 0.56); pinta('#ffe7a6'); estrellaRuta(c, 5, s * 0.3, s * 0.15); pinta('#ffd66e'); },
    llave(c, s, pinta) {
      c.beginPath(); c.roundRect(-s * 0.15, -s * 0.1, s * 1.05, s * 0.22, s * 0.1); pinta('#ffd98a');
      poli(c, s, [[0.55, 0.1], [0.72, 0.1], [0.72, 0.4], [0.55, 0.4]]); pinta('#ffd98a');
      circulo(c, -s * 0.45, 0, s * 0.42); pinta('#ffd98a'); circulo(c, -s * 0.45, 0, s * 0.2); pinta('#fff3cf');
    },
    billete(c, s, pinta) {
      c.save(); c.rotate(-0.2); c.beginPath(); c.roundRect(-s * 0.9, -s * 0.52, s * 1.8, s * 1.04, s * 0.16); pinta('#b4e6ac');
      c.beginPath(); c.roundRect(-s * 0.7, -s * 0.34, s * 1.4, s * 0.68, s * 0.1); pinta('#d4f4cc');
      circulo(c, 0, 0, s * 0.24); pinta('#b4e6ac'); c.restore();
    },
    corbata(c, s, pinta) {
      poli(c, s, [[-0.2, -0.55], [0.2, -0.55], [0.36, 0.55], [0, 0.95], [-0.36, 0.55]]); pinta('#a6b8ec');
      poli(c, s, [[-0.3, -0.9], [0.3, -0.9], [0.2, -0.5], [-0.2, -0.5]]); pinta('#8ea4e4');
      poli(c, s, [[-0.06, -0.3], [0.1, -0.3], [0.22, 0.45], [0.1, 0.55]]); pinta('#c4d2f6');
    },
    'burbuja-rosa'(c, s, pinta) { burbuja(c, s, pinta, '#ffc0dc', '#ffe2ef'); },
    burbuja(c, s, pinta) { burbuja(c, s, pinta, '#b8e2ff', '#e4f5ff'); },
    concha(c, s, pinta) {
      c.beginPath(); c.moveTo(0, s * 0.7); c.arc(0, s * 0.15, s * 0.85, Math.PI * 1.08, Math.PI * 1.92); c.closePath(); pinta('#ffc2d6');
      for (const a of [-0.55, -0.2, 0.2, 0.55]) { trazo(c, s, 0.08, [[0, 0.6], [Math.sin(a) * 0.75, 0.15 - Math.cos(a) * 0.75]]); pinta('#ffe2ec', true); }
      c.beginPath(); c.roundRect(-s * 0.25, s * 0.55, s * 0.5, s * 0.3, s * 0.1); pinta('#ffb0c8');
    },
    perla(c, s, pinta) { circulo(c, 0, 0, s * 0.62); pinta('#fff0f6'); circulo(c, s * 0.1, s * 0.12, s * 0.42); pinta('#fffafc'); },
    gota(c, s, pinta) { gotaRuta(c, s); pinta('#a8d8ff'); gotaRuta(c, s, 0.55); pinta('#d6eeff'); },
    arcoiris(c, s, pinta) {
      c.lineCap = 'round'; c.lineWidth = s * 0.2;
      ['#ffb0c8', '#ffe08a', '#b8ecc0', '#bcdcff'].forEach((col, i) => { c.beginPath(); c.arc(0, s * 0.4, s * (0.88 - i * 0.2), Math.PI, TAU); pinta(col, true); });
      circulos(c, [[-0.68, 0.45, 0.22], [-0.42, 0.5, 0.2], [0.68, 0.45, 0.22], [0.42, 0.5, 0.2]], s); pinta('#ffffff');
    },
    'polvo-hada'(c, s, pinta) {
      for (const [x, y, k, col] of [[-0.35, -0.3, 0.55, '#e8f7a8'], [0.4, -0.05, 0.42, '#c8f0b8'], [-0.1, 0.45, 0.36, '#fff0a0']]) {
        c.save(); c.translate(x * s, y * s); destelloRuta(c, s * k); pinta(col); c.restore();
      }
      circulos(c, [[0.45, -0.6, 0.08], [0.3, 0.6, 0.07], [-0.65, 0.25, 0.07]], s); pinta('#ffffff');
    },
    flor(c, s, pinta) {
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5; elipse(c, Math.sin(a) * s * 0.48, -Math.cos(a) * s * 0.48, s * 0.28, s * 0.4, a); pinta('#fff6fb'); }
      circulo(c, 0, 0, s * 0.3); pinta('#ffe08a');
    },
    cascabel(c, s, pinta) {
      circulo(c, 0, s * 0.15, s * 0.64); pinta('#ffd66e');
      c.beginPath(); c.roundRect(-s * 0.5, s * 0.15, s, s * 0.12, s * 0.06); pinta('#ffe8a8');
      circulo(c, 0, s * 0.5, s * 0.1); pinta('#f4c460');
      elipse(c, -s * 0.28, -s * 0.6, s * 0.28, s * 0.16, 0.4); pinta('#ffa0b4'); elipse(c, s * 0.28, -s * 0.6, s * 0.28, s * 0.16, -0.4); pinta('#ffa0b4');
    },
    estrella(c, s, pinta) { c.lineJoin = 'round'; c.lineWidth = s * 0.2; estrellaRuta(c, 5, s * 0.9, s * 0.48); pinta('#ffe27a', true); pinta('#ffe27a'); estrellaRuta(c, 5, s * 0.5, s * 0.26); pinta('#fff2b4'); },
    planeta(c, s, pinta) {
      circulo(c, 0, 0, s * 0.52); pinta('#d4c0ff');
      elipse(c, 0, -s * 0.12, s * 0.38, s * 0.12, -0.3); pinta('#e6daff');
      c.lineWidth = s * 0.14; elipse(c, 0, 0, s * 0.92, s * 0.26, -0.3); pinta('#ffd0ea', true);
    },
    bellota(c, s, pinta) {
      elipse(c, 0, s * 0.2, s * 0.42, s * 0.55); pinta('#f2b886');
      elipse(c, 0, -s * 0.3, s * 0.56, s * 0.3); pinta('#d8aa7c');
      trazo(c, s, 0.12, [[0, -0.55], [0.08, -0.8]]); pinta('#d8aa7c', true);
    },
    'hoja-otono'(c, s, pinta) { hoja(c, s, pinta, '#ffb070', '#ffd6a8'); },
    hoja(c, s, pinta) { hoja(c, s, pinta, '#a8e8a0', '#d6f6ce'); },
    astilla(c, s, pinta) {
      c.save(); c.rotate(0.7); poli(c, s, [[-0.18, -0.9], [0.2, -0.75], [0.16, 0.9], [-0.2, 0.7]]); pinta('#ecc89c');
      trazo(c, s, 0.07, [[0, -0.6], [0.02, 0.6]]); pinta('#f8e0c4', true); c.restore();
    },
    mandarina(c, s, pinta) {
      circulo(c, 0, s * 0.1, s * 0.68); pinta('#ffb870'); circulo(c, -s * 0.05, s * 0.15, s * 0.5); pinta('#ffc88e');
      elipse(c, s * 0.22, -s * 0.62, s * 0.26, s * 0.12, -0.5); pinta('#a8e8a0');
    },
    pez(c, s, pinta) {
      poli(c, s, [[0.35, 0], [0.9, -0.42], [0.9, 0.42]]); pinta('#c2dcff');
      elipse(c, -s * 0.12, 0, s * 0.6, s * 0.4); pinta('#a6cfff');
      circulo(c, -s * 0.4, -s * 0.06, s * 0.1); pinta('#ffffff');
    },
    pluma(c, s, pinta) {
      c.save(); c.rotate(0.6); elipse(c, 0, -s * 0.1, s * 0.32, s * 0.78); pinta('#fff0a6');
      trazo(c, s, 0.08, [[0, -0.7], [0, 0.95]]); pinta('#ffe07a', true); c.restore();
    },
    miel(c, s, pinta) { gotaRuta(c, s); pinta('#ffd060'); gotaRuta(c, s, 0.55); pinta('#ffe6a0'); },
    ticket(c, s, pinta) {
      c.save(); c.rotate(-0.25); c.beginPath(); c.roundRect(-s * 0.85, -s * 0.48, s * 1.7, s * 0.96, s * 0.14); pinta('#ffb8b8');
      c.beginPath(); c.roundRect(-s * 0.85, -s * 0.12, s * 1.7, s * 0.24, 0); pinta('#fff4f4');
      circulos(c, [[0.45, -0.48, 0.1], [0.45, 0.48, 0.1]], s); pinta('#ffe0e0'); c.restore();
    },
    luz(c, s, pinta) { circulo(c, 0, 0, s * 0.62); pinta('#ecffa8'); circulo(c, 0, 0, s * 0.38); pinta('#fdffe0'); },
    manzana(c, s, pinta) {
      circulos(c, [[-0.24, 0.12, 0.5], [0.24, 0.12, 0.5]], s); pinta('#ff9e9e');
      trazo(c, s, 0.1, [[0, -0.3], [0.05, -0.65]]); pinta('#d8aa7c', true);
      elipse(c, s * 0.28, -s * 0.55, s * 0.24, s * 0.11, -0.5); pinta('#a8e8a0');
    },
    tinta(c, s, pinta) {
      circulos(c, [[0, 0, 0.55], [-0.4, -0.3, 0.3], [0.45, -0.25, 0.28], [0.35, 0.42, 0.3], [-0.38, 0.38, 0.26]], s); pinta('#d4b4f2');
      circulos(c, [[-0.8, -0.65, 0.1], [0.82, 0.1, 0.09], [-0.1, 0.88, 0.08]], s); pinta('#d4b4f2');
    },
    pua(c, s, pinta) {
      c.save(); c.rotate(0.6); poli(c, s, [[0, -1], [0.17, 0.85], [-0.17, 0.85]]); pinta('#dcb48e');
      poli(c, s, [[0, -1], [0, 0.85], [-0.17, 0.85]]); pinta('#ecd0b0'); c.restore();
    },
    shuriken(c, s, pinta) { c.lineJoin = 'round'; c.lineWidth = s * 0.14; estrellaRuta(c, 4, s * 0.9, s * 0.3); pinta('#c8cedc', true); pinta('#c8cedc'); circulo(c, 0, 0, s * 0.16); pinta('#eef0f6'); },
    humo(c, s, pinta) { circulos(c, [[-0.4, 0.2, 0.36], [0.1, -0.1, 0.45], [0.48, 0.25, 0.3], [0, 0.4, 0.3]], s); pinta('#e6e6f0'); },
    alga(c, s, pinta) {
      c.lineCap = 'round'; c.lineWidth = s * 0.24; c.beginPath(); c.moveTo(0, s * 0.9);
      c.bezierCurveTo(s * 0.5, s * 0.4, -s * 0.5, -s * 0.2, s * 0.1, -s * 0.9); pinta('#a8e8b4', true);
      c.lineWidth = s * 0.08; pinta('#d4f6da', true);
    },
    bambu(c, s, pinta) {
      c.beginPath(); c.roundRect(-s * 0.22, -s * 0.9, s * 0.44, s * 1.8, s * 0.16); pinta('#b8e8a0');
      for (const y of [-0.3, 0.3]) { c.beginPath(); c.roundRect(-s * 0.26, y * s - s * 0.06, s * 0.52, s * 0.12, s * 0.06); pinta('#d8f4c6'); }
      elipse(c, s * 0.45, -s * 0.5, s * 0.3, s * 0.12, -0.6); pinta('#a0e090');
    },
    tuerca(c, s, pinta) {
      poli(c, s, [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * TAU / 6) * 0.78, Math.sin(i * TAU / 6) * 0.78])); pinta('#d6dae8');
      circulo(c, 0, 0, s * 0.32); pinta('#f4f6fb');
    },
    'chispa-electrica'(c, s, pinta) { poli(c, s, [[0.15, -0.95], [-0.45, 0.1], [-0.02, 0.1], [-0.2, 0.95], [0.48, -0.15], [0.05, -0.15]]); pinta('#fff08a'); },
    destello(c, s, pinta) { destelloRuta(c, s); pinta('#fff4b8'); },
    corazon(c, s, pinta) { corazonRuta(c, s); pinta('#ffa6cc'); },
    gotita(c, s, pinta, color) { circulo(c, 0, 0, s * 0.55); pinta(color); },
    confeti(c, s, pinta, color) { c.beginPath(); c.roundRect(-s * 0.3, -s * 0.55, s * 0.6, s * 1.1, s * 0.22); pinta(color); },
    burbujita(c, s, pinta, color) {
      circulo(c, 0, 0, s * 0.62); pinta(color);
      circulo(c, s * 0.08, s * 0.1, s * 0.44); pinta(mezcla(color, '#ffffff', 0.45));
    },
  };
  // el halo de cada pieza (si no lo tiene, el color de la estela en pastel)
  const HALO = f({
    zanahoria: '#ffd0a6', huella: '#ffc6e0', azucar: '#ffbfe0', nube: '#b9ddff', copo: '#bfe6ff', 'cristal-hielo': '#bfe6ff', lupa: '#ffe0a0',
    estrellita: '#fff0a0', destello: '#fff2b0', corazon: '#ffc2dc', clip: '#bfe0ff', cafe: '#f2d4b8', moneda: '#ffe48a', llave: '#ffe08a',
    billete: '#c8f0bc', corbata: '#c4d0f8', 'burbuja-rosa': '#ffc8e2', burbuja: '#c4e6ff', concha: '#ffd0e0', perla: '#ffe8f4', gota: '#bfe2ff',
    arcoiris: '#ffe6f2', 'polvo-hada': '#e4f8b0', flor: '#fff0c0', cascabel: '#ffe08a', estrella: '#fff0a0', planeta: '#e4d6ff', bellota: '#f8d2aa',
    'hoja-otono': '#ffd0a0', astilla: '#f4dcbc', mandarina: '#ffd2a0', pez: '#c8e0ff', pluma: '#fff4b8', miel: '#ffe08a', hoja: '#c8f2c0',
    ticket: '#ffcccc', luz: '#f4ffb0', manzana: '#ffc4c4', tinta: '#e4ccff', pua: '#f0d4b4', shuriken: '#dde2ee', humo: '#eeeef6', alga: '#c4f2cc',
    bambu: '#ccf0b8', tuerca: '#e4e8f2', 'chispa-electrica': '#fff4a0',
  });
  // dónde va el brillo blanco de cada pieza ([x, y, radio] en unidades de s)
  const BRILLO = f({
    zanahoria: [-0.2, -0.26, 0.1], huella: [-0.16, 0.16, 0.09], azucar: [-0.26, -0.26, 0.1], nube: [-0.14, -0.3, 0.11],
    'cristal-hielo': [-0.15, -0.45, 0.08], lupa: [-0.3, -0.3, 0.1], estrellita: [-0.16, -0.18, 0.1], corazon: [-0.32, -0.3, 0.12],
    gotita: [-0.18, -0.18, 0.13], burbujita: [-0.22, -0.24, 0.13], copo: [-0.06, -0.06, 0.08], moneda: [-0.3, -0.32, 0.12],
    'burbuja-rosa': [-0.26, -0.28, 0.14], burbuja: [-0.26, -0.28, 0.14], perla: [-0.2, -0.22, 0.14], gota: [-0.18, 0.1, 0.1],
    cascabel: [-0.24, -0.08, 0.12], estrella: [-0.15, -0.2, 0.1], planeta: [-0.2, -0.24, 0.1], bellota: [-0.16, 0.05, 0.1],
    mandarina: [-0.25, -0.15, 0.12], pez: [-0.2, -0.18, 0.1], miel: [-0.18, 0.1, 0.1], luz: [-0.2, -0.2, 0.13], manzana: [-0.38, -0.08, 0.12],
    tinta: [-0.18, -0.2, 0.1], cafe: [-0.3, 0.1, 0.1], billete: [-0.55, -0.3, 0.08], concha: [-0.3, -0.25, 0.1], tuerca: [-0.35, -0.35, 0.08],
  });
  return f({ PIEZAS: f(PIEZAS), HALO, BRILLO, rgb, mezcla, rgba, circulo, elipse, destelloRuta });
})();

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, los dos estilos cozy de dibujo (tarea #160, ADR 197, revisión de Pepins del 21-11-2026:
// «el reborde negro rompe la magia»). Nada lleva contorno oscuro. Cada compañero pinta siempre en su estilo (PP_ATAQUE.de):
// · 'hada' (brillo de hada): halo pastel, resplandor blanco suave, destellitos de cuatro puntas, polvo que titila y corazoncitos.
// · 'acuarela': piezas translúcidas con el color corrido a los bordes y el centro claro, manchas de aguada que se secan despacio.
// Las piezas son sprites cacheados por estilo|pieza|color: el dibujo de Yoshi (img-liso/fx-<pieza>.png) con el halo del estilo
// si ya llegó; si no, su dibujo por código (js/comun/ataques/ataques-piezas.js, las 44) y, si la pieza no tiene dibujo, una burbujita del color
// de la estela. Copia el boceto aprobado (boceto https://claude.ai/artifact/3VYoR6TzMupFhxK5yHwvnn). Los golpes están en
// js/comun/ataques/ataques-golpes.js y los aros de luz, sin sombra en vivo, en js/comun/ataques/ataques-luces.js. Lo usa js/comun/ataques/ataques-fx.js; solo se llama con el flag 'ataques-companeros' abierto.
'use strict';
const PP_ATAQUE_ESTILO = (() => {
  const E = 1.7;                                  // E: píxeles del juego por píxel del boceto
  const SPR = { lado: 128, s: 36 };               // cada sprite: un lienzo de 128 con la pieza de tamaño 36
  const DESVANECE = Object.freeze({ hada: 1.6, acuarela: 0.9 });   // lo que se apaga por segundo un punto de la estela
  const { PIEZAS, HALO, BRILLO, mezcla, rgba, circulo, elipse, destelloRuta } = PP_ATAQUE_PIEZAS;
  const limita = v => Math.max(0, Math.min(1, v));
  const pastel = col => mezcla(col, '#ffffff', 0.3);   // el color de la estela, aclarado para que sea cozy
  const azar = (a, b) => a + Math.random() * (b - a);  // solo para la textura de los sprites (se pintan una vez)

  /* ---------- los dibujos de Yoshi ---------- */
  const imgs = {};   // pieza → Image cargada, null mientras llega, false si no existe
  // la imagen de una pieza de las cositas si ya llegó; la pide la primera vez (las pinta Yoshi)
  function imagen(pieza) {
    if (!(pieza in PP_ATAQUES.piezas)) return null;
    if (pieza in imgs) return imgs[pieza] || null;
    imgs[pieza] = null;
    const im = new Image();
    im.onload = () => { imgs[pieza] = im; };
    im.onerror = () => { imgs[pieza] = false; };
    im.src = ppDibujoRuta('fx-' + pieza);   // con su huella o su ?v= (ADR 276)
    return null;
  }

  /* ---------- sprites de cada estilo (se pintan una vez y se reutilizan) ---------- */
  const almacen = new Map();
  function lienzo(clave, pinta) {
    let cv = almacen.get(clave);
    if (cv) return cv;
    cv = document.createElement('canvas');
    cv.width = cv.height = SPR.lado;
    const c = cv.getContext('2d');
    c.translate(SPR.lado / 2, SPR.lado / 2);
    pinta(c);
    almacen.set(clave, cv);
    return cv;
  }
  function brilloPieza(c, nombre, s, alfa) {
    const b = BRILLO[nombre]; if (!b) return;
    c.fillStyle = 'rgba(255,255,255,' + alfa + ')';
    elipse(c, b[0] * s, b[1] * s, b[2] * s * 1.25, b[2] * s * 0.85, -0.6); c.fill();
  }
  const rellenoPlano = c => (col, linea) => { if (linea) { c.strokeStyle = col; c.stroke(); } else { c.fillStyle = col; c.fill(); } };
  // la pieza en sí: el dibujo de Yoshi o el de código, con el relleno que diga el estilo
  function pieza(c, d, pinta) {
    if (d.im) c.drawImage(d.im, -SPR.s, -SPR.s, SPR.s * 2, SPR.s * 2); else PIEZAS[d.nombre](c, SPR.s, pinta, d.color);
  }
  function spriteHada(c, d) {
    const s = SPR.s, halo = HALO[d.nombre] || mezcla(d.color, '#ffffff', 0.3);
    const g = c.createRadialGradient(0, 0, s * 0.15, 0, 0, s * 1.65);
    g.addColorStop(0, rgba(halo, 0.75)); g.addColorStop(0.45, rgba(halo, 0.3)); g.addColorStop(1, rgba(halo, 0));
    c.fillStyle = g; circulo(c, 0, 0, s * 1.65); c.fill();
    c.save(); c.shadowColor = 'rgba(255,255,255,1)'; c.shadowBlur = 12; pieza(c, d, rellenoPlano(c)); c.restore();
    brilloPieza(c, d.nombre, s, 0.95);
    if (d.nombre === 'destello' || d.nombre === 'confeti') return;
    c.save(); c.translate(s * 0.66, -s * 0.66); destelloRuta(c, s * 0.28);
    c.shadowColor = '#ffffff'; c.shadowBlur = 6; c.fillStyle = '#ffffff'; c.fill(); c.restore();
  }
  function spriteAcuarela(c, d) {
    const s = SPR.s, halo = HALO[d.nombre] || d.color;
    for (const [x, y, r] of [[-0.3, 0.2, 0.75], [0.35, -0.1, 0.7], [0.05, 0.35, 0.6]]) { c.fillStyle = rgba(halo, 0.16); circulo(c, x * s, y * s, r * s); c.fill(); }
    c.save(); c.globalAlpha = 0.72;
    if (d.im) { c.shadowColor = rgba(halo, 0.9); c.shadowBlur = 8; }
    pieza(c, d, (col, linea) => {
      c.shadowColor = rgba(col, 0.9); c.shadowBlur = 8;
      if (linea) { c.strokeStyle = col; c.stroke(); } else { c.fillStyle = col; c.fill(); c.fill(); }
    });
    c.restore();
    // el pigmento se acumula en los bordes y el centro queda claro
    c.save(); c.globalCompositeOperation = 'source-atop';
    const g = c.createRadialGradient(-s * 0.15, -s * 0.2, s * 0.05, 0, 0, s * 1.05);
    g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(0.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(-64, -64, 128, 128);
    for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(255,255,255,' + azar(0.12, 0.32).toFixed(2) + ')'; circulo(c, azar(-s, s), azar(-s, s), azar(1.5, 4)); c.fill(); }
    c.restore();
    brilloPieza(c, d.nombre, s, 0.6);
  }
  // el sprite de una pieza en un estilo: el dibujo de Yoshi si llegó, el de código si lo hay, y si no una burbujita de `color`
  // (el color ya en pastel: lo aclara quien llama)
  function sprite(estilo, nombre, color) {
    const im = imagen(nombre), dibujo = im || PIEZAS[nombre] ? nombre : 'burbujita';
    const d = { nombre: dibujo, im, color };
    return lienzo(estilo + '|' + nombre + '|' + color + (im ? '|i' : ''), c => (estilo === 'acuarela' ? spriteAcuarela : spriteHada)(c, d));
  }
  // mancha suave: en hada un punto de luz; en acuarela una aguada de bordes difusos
  function manchaHada(c, color) {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 60);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.22, rgba(mezcla(color, '#ffffff', 0.4), 0.85));
    g.addColorStop(0.55, rgba(color, 0.35)); g.addColorStop(1, rgba(color, 0));
    c.fillStyle = g; circulo(c, 0, 0, 60); c.fill();
  }
  function manchaAcuarela(c, color) {
    c.shadowColor = rgba(color, 0.8); c.shadowBlur = 14;
    for (let i = 0; i < 6; i++) { c.fillStyle = rgba(color, 0.3); circulo(c, azar(-14, 14), azar(-14, 14), azar(18, 30)); c.fill(); }
    c.shadowBlur = 0; c.globalCompositeOperation = 'source-atop';
    const g = c.createRadialGradient(-6, -8, 2, 0, 0, 46);
    g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(-64, -64, 128, 128);
  }
  const mancha = (estilo, color) => lienzo(estilo + '|mancha|' + color, c => (estilo === 'acuarela' ? manchaAcuarela : manchaHada)(c, color));
  // pon: dibuja un sprite centrado; tam es el tamaño de la pieza (sx: aplastado de lado, para el confeti que gira)
  function pon(c, spr, x, y, tam, rot, alfa, sx) {
    const lado = SPR.lado * tam / SPR.s;
    if (lado < 0.5 || alfa <= 0) return;
    c.save(); c.globalAlpha = limita(alfa); c.translate(x, y);
    if (rot) c.rotate(rot);
    if (sx !== undefined) c.scale(sx, 1);
    c.drawImage(spr, -lado / 2, -lado / 2, lado, lado);
    c.restore();
  }
  /* ---------- la estela y las cositas ---------- */
  function pintaPunto(c, q) {
    const spr = mancha(q.estilo, q.col), N = PP_ATAQUE.FIESTA;
    if (q.estilo === 'acuarela') pon(c, spr, q.x, q.y, 11 * E * (0.7 + 0.3 * q.v) * N.estela, q.rot, 0.3 * Math.min(1, q.v * 1.5));
    else pon(c, spr, q.x, q.y, 10 * E * (0.4 + 0.6 * q.v) * N.estela, 0, 0.6 * q.v);
  }
  // el polvo titila: en hada destellitos; en acuarela gotitas de color y algún brillito
  function pintaPolvo(c, p) {
    const tw = 0.5 + 0.5 * Math.sin((p.max - p.vida) * 16 + p.fase), fuera = Math.min(1, p.vida / 0.5);
    if (p.estilo !== 'acuarela') return pon(c, sprite('hada', 'destello', p.color), p.x, p.y, p.s * (0.55 + 0.45 * tw), 0, fuera * (0.35 + 0.65 * tw));
    if (p.fase < 1.2) return pon(c, sprite('acuarela', 'destello', p.color), p.x, p.y, p.s * 0.8 * (0.6 + 0.4 * tw), 0, fuera * (0.3 + 0.5 * tw));
    const col = mezcla(pastel(p.color), PP_ATAQUE.CONFETI[Math.floor(p.fase) % PP_ATAQUE.CONFETI.length], 0.4);
    return pon(c, sprite('acuarela', 'gotita', col), p.x, p.y, p.s * 1.3, 0, fuera * 0.75);
  }
  function pintaCosita(c, p) {
    if (p.pieza === 'polvo') return pintaPolvo(c, p);
    const edad = p.max - p.vida, ent = Math.min(1, edad / 0.15), fuera = Math.min(1, p.vida / 0.5);
    const sx = p.pieza === 'confeti' ? 0.25 + 0.75 * Math.abs(Math.cos(edad * 7 + p.fase)) : undefined;
    const col = p.pieza === 'confeti' ? p.color : pastel(p.color);   // el confeti ya viene en pastel
    return pon(c, sprite(p.estilo, p.pieza, col), p.x, p.y, p.s * (0.5 + 0.5 * ent), p.rot, fuera, sx);
  }

  return Object.freeze({ DESVANECE, pastel, mezcla, sprite, mancha, pon, pintaPunto, pintaCosita });
})();

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, las luces sin sombra en vivo (tarea 454 del tablero; propuesta B de
// docs/pop/RENDIMIENTO-MOVIL.md). El resplandor de los aros de luz, las chispas de los fuegos, los pétalos de escarcha y las
// pompas de jabón se pintaban con shadowBlur en cada fotograma, que en un móvil es lo más caro del lienzo. Aquí van sin sombra en
// vivo: los aros con un degradado guardado (sirve a cualquier tamaño y no se emborrona, y su resplandor mide lo mismo que la
// sombra de antes), las chispas con su trazo en tres pasadas, y los pétalos y las pompas como dibujos hechos una vez y estirados
// (su resplandor crece con su tamaño: casi igual que antes en el tamaño de siempre). Lo usan js/comun/ataques/ataques-golpes.js y js/comun/ataques/ataques-fx.js; solo con el flag 'ataques-companeros' abierto.
'use strict';
const PP_ATAQUE_LUCES = (() => {
  const TAU = Math.PI * 2;
  const { mezcla, rgba } = PP_ATAQUE_PIEZAS;
  const almacen = new Map();
  const guarda = (clave, crea) => { let v = almacen.get(clave); if (!v) { v = crea(); almacen.set(clave, v); } return v; };
  // un dibujo de `ancho`×`alto` pintado una sola vez
  function lienzo(clave, ancho, alto, pinta) {
    return guarda(clave, () => {
      const cv = document.createElement('canvas');
      cv.width = ancho; cv.height = alto;
      pinta(cv.getContext('2d'));
      return cv;
    });
  }

  /* ---------- el aro de luz: degradado guardado en unidades de radio 1 ---------- */
  // el resplandor de cada estilo (lo que antes era la sombra): en hada blanco; en acuarela de su color
  const RESPLANDOR = Object.freeze({ hada: Object.freeze({ blur: 12, pico: 0.5 }), acuarela: Object.freeze({ blur: 9, pico: 0.4 }) });
  // el grosor y el resplandor relativos al radio, en escalones (pocos degradados distintos para todos los tamaños)
  const escalonG = q => Math.pow(2, Math.round(Math.log2(Math.max(0.02, Math.min(2, q))) * 3) / 3);
  const escalonB = q => Math.pow(2, Math.round(Math.log2(Math.max(0.05, Math.min(8, q))) * 4) / 4);
  // de dónde a dónde llega el resplandor (radio 1): desde dentro de la banda hasta fuera, con `qg` el grosor y `qb` el resplandor
  function anillo(qg, qb) {
    const a = Math.max(0, 1 - qg / 2 - qb), z = 1 + qg / 2 + qb;
    return { a, z, t: x => (x - a) / (z - a) };
  }
  function degradado(c, estilo, color, qg, qb) {
    return guarda('aro|' + estilo + '|' + color + '|' + qg + '|' + qb, () => {
      const R = RESPLANDOR[estilo] || RESPLANDOR.hada, base = estilo === 'acuarela' ? color : '#ffffff', { a, z, t } = anillo(qg, qb);
      const g = c.createRadialGradient(0, 0, a, 0, 0, z), b0 = 1 - qg / 2, b1 = 1 + qg / 2;
      for (const [x, k] of [[a, 0], [(a + b0) / 2, 0.3], [b0, 1], [b1, 1], [(b1 + z) / 2, 0.3], [z, 0]]) g.addColorStop(Math.max(0, Math.min(1, t(x))), rgba(base, R.pico * k));
      return g;
    });
  }
  // un aro de luz de radio r: el resplandor (degradado) y, encima, sus trazos nítidos. En hada doble (su color y blanco); en
  // acuarela ancho y aguado
  function aro(c, estilo, r, color, grosor) {
    if (!(r > 0) || !(grosor > 0)) return;
    const acu = estilo === 'acuarela', R = RESPLANDOR[estilo] || RESPLANDOR.hada, ancho = acu ? grosor * 1.6 : grosor;
    const qg = escalonG(ancho / r), qb = escalonB(R.blur / r), { a, z } = anillo(qg, qb);
    c.save(); c.scale(r, r);
    c.fillStyle = degradado(c, estilo, color, qg, qb);
    c.beginPath(); c.arc(0, 0, z, 0, TAU); c.arc(0, 0, a, 0, TAU, true); c.fill();
    c.restore();
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU);
    if (acu) {
      c.lineWidth = grosor * 1.6; c.strokeStyle = rgba(color, 0.42); c.stroke();
      c.lineWidth = grosor * 0.7; c.strokeStyle = rgba(color, 0.35); c.stroke();
    } else {
      c.lineWidth = grosor; c.strokeStyle = mezcla(color, '#ffffff', 0.35); c.stroke();
      c.lineWidth = grosor * 0.4; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke();
    }
    c.restore();
  }

  /* ---------- la chispa de los fuegos: el trazo con su resplandor en tres pasadas, sin sombra ---------- */
  // una chispa de (x0, y0) a (x1, y1) de `ancho` de grosor (sin contorno: el trazo es la luz); el resplandor mide lo mismo que la
  // sombra de antes (8 en hada, 6 en acuarela) a cualquier largo
  function rayita(c, estilo, x0, y0, x1, y1, ancho, col) {
    if (!(ancho > 0) || (x0 === x1 && y0 === y1)) return;
    const acu = estilo === 'acuarela', luz = acu ? col : '#ffffff', blur = acu ? 6 : 8;
    c.save(); c.lineCap = 'round';
    if (acu) c.globalAlpha *= 0.7;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
    c.lineWidth = ancho + blur; c.strokeStyle = rgba(luz, 0.18); c.stroke();
    c.lineWidth = ancho + blur / 2; c.strokeStyle = rgba(luz, 0.32); c.stroke();
    c.lineWidth = ancho; c.strokeStyle = acu ? col : mezcla(col, '#ffffff', 0.2); c.stroke();
    c.restore();
  }

  /* ---------- el pétalo de escarcha: ya pintado, apuntando hacia arriba desde el centro ---------- */
  const PETALO = Object.freeze({ largo: 96, margen: 40 });
  function petaloDe(estilo) {
    const L = PETALO.largo, M = PETALO.margen;
    return lienzo('petalo|' + estilo, Math.ceil(L * 0.4) + 2 * M, L + 2 * M, c => {
      c.translate(Math.ceil(L * 0.4) / 2 + M, L + M);
      c.beginPath(); c.moveTo(0, -L * 0.06); c.lineTo(L * 0.2, -L * 0.55); c.lineTo(0, -L); c.lineTo(-L * 0.2, -L * 0.55); c.closePath();
      if (estilo === 'acuarela') { c.shadowColor = 'rgba(143,208,255,.9)'; c.shadowBlur = 26; c.fillStyle = 'rgba(159,214,255,.45)'; c.fill(); c.fill(); return; }
      const lg = c.createLinearGradient(0, 0, 0, -L);
      lg.addColorStop(0, '#bfe6ff'); lg.addColorStop(1, '#ffffff');
      c.shadowColor = '#ffffff'; c.shadowBlur = 32; c.fillStyle = lg; c.fill();
    });
  }
  // un pétalo de `L` de largo que sale del centro hacia arriba (quien llama lo gira)
  function petalo(c, estilo, L) {
    if (!(L > 0)) return;
    const spr = petaloDe(estilo), k = L / PETALO.largo;
    c.save(); c.scale(k, k); c.drawImage(spr, -spr.width / 2, -(PETALO.largo + PETALO.margen)); c.restore();
  }

  /* ---------- la pompa de jabón irisada (en acuarela, más translúcida y con el borde corrido) ---------- */
  const POMPA = Object.freeze({ r: 64, margen: 12 });
  function pompaDe(estilo) {
    const R = POMPA.r, lado = 2 * (R + POMPA.margen);
    return lienzo('pompa|' + estilo, lado, lado, c => {
      const acu = estilo === 'acuarela', k = acu ? 0.75 : 1;
      c.translate(lado / 2, lado / 2);
      const gr = c.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R);
      gr.addColorStop(0, 'rgba(255,255,255,' + 0.08 * k + ')'); gr.addColorStop(0.72, 'rgba(200,232,255,' + 0.2 * k + ')');
      gr.addColorStop(0.86, 'rgba(255,180,228,' + 0.6 * k + ')'); gr.addColorStop(1, 'rgba(170,240,255,' + 0.85 * k + ')');
      c.fillStyle = gr;
      if (acu) { c.shadowColor = 'rgba(200,180,255,.8)'; c.shadowBlur = 10; }
      c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
      c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.85)';
      c.beginPath(); c.ellipse(-R * 0.38, -R * 0.4, R * 0.22, R * 0.12, -0.7, 0, TAU); c.fill();
    });
  }
  function pompa(c, estilo, x, y, r, alfa) {
    if (!(r > 0) || alfa <= 0) return;
    const spr = pompaDe(estilo), lado = spr.width * r / POMPA.r;
    c.save(); c.globalAlpha *= alfa; c.drawImage(spr, x - lado / 2, y - lado / 2, lado, lado); c.restore();
  }
  return Object.freeze({ RESPLANDOR, escalonG, escalonB, anillo, aro, rayita, petalo, pompa });
})();

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, el dibujo de los golpes (tarea #160, ADR 197; revisión del 21-11-2026: cada compañero
// golpea a su manera y SIEMPRE con sus cositas). Al llegar a la burbuja: el fondo del estilo (resplandor en hada, manchón de
// aguada en acuarela), un aro de luz por onda y el dibujo propio de su golpe (PP_ATAQUE.EXTRA): flor de burbujitas, escarcha,
// brillo, ola con perlita, fuegos artificiales pastel, pompas de jabón, tinta pastel en remolino, chaparrón o corro de cositas.
// Todo cozy y sin contorno, en los dos estilos (los sprites y manchas de js/comun/ataques/ataques-estilos.js; los aros, chispas, pétalos y
// pompas, ya pintados y sin sombra en vivo, de js/comun/ataques/ataques-luces.js). Se dibujan en las unidades del
// boceto (320 de ancho) escaladas por E. Lo usa js/comun/ataques/ataques-fx.js; solo con el flag 'ataques-companeros' abierto.
'use strict';
const PP_ATAQUE_GOLPES = (() => {
  const TAU = Math.PI * 2, E = 1.7;
  const ES = PP_ATAQUE_ESTILO, { sprite, mancha, pon, mezcla } = ES, LUZ = PP_ATAQUE_LUCES;
  const aroDeLuz = (c, estilo, r, color, grosor) => LUZ.aro(c, estilo, r, color, grosor);
  const lerp = (a, b, k) => a + (b - a) * k;
  const sube = k => 1 - Math.pow(1 - k, 3);
  const apaga = (u, desde) => (u < desde ? 1 : 1 - (u - desde) / (1 - desde));   // entero hasta `desde` y luego se apaga
  const confeti = i => PP_ATAQUE.CONFETI[i % PP_ATAQUE.CONFETI.length];
  // la cosita i-ésima del compañero, en su estilo
  const cosa = (g, i) => sprite(g.estilo, g.piezas[i % g.piezas.length], g.col);

  // una pompa de jabón irisada y una chispa de los fuegos (ya pintadas: js/comun/ataques/ataques-luces.js)
  const pompa = (c, g, x, y, r, a) => LUZ.pompa(c, g.estilo, x, y, r, a);
  const rayita = (c, g, x0, y0, x1, y1, ancho, col) => LUZ.rayita(c, g.estilo, x0, y0, x1, y1, ancho, col);
  function palmera(c, g, u, cx, cy) {
    if (u <= 0) return;
    const e = sube(Math.min(1, u * 1.6)), a = apaga(u, 0.45), n = 10;
    c.globalAlpha = a;
    for (let i = 0; i < n; i++) {
      const ang = g.giro + i * TAU / n, r1 = (6 + 34 * e) * g.k, r0 = r1 * 0.45, cae = 14 * u * u * g.k;
      const x1 = cx + Math.cos(ang) * r1, y1 = cy + Math.sin(ang) * r1 + cae;
      rayita(c, g, cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 + cae * 0.5, x1, y1, 2.4 * g.k * (1 - u * 0.7), confeti(i));
      pon(c, i % 2 ? sprite(g.estilo, 'destello', g.col) : cosa(g, i >> 1), x1, y1, (i % 2 ? 3 : 4.5) * g.k, ang, a);
    }
  }

  const GOLPES = {
    resplandor(c, g) {
      const u = g.t / g.dur;
      pon(c, mancha(g.estilo, g.col), 0, 0, 30 * g.k * (0.6 + 0.4 * sube(u)), 0, Math.pow(1 - u, 2) * 0.9);
    },
    manchon(c, g) {
      const u = g.t / g.dur, e = sube(Math.min(1, u * 2.5)), a = (u < 0.4 ? 1 : 1 - (u - 0.4) / 0.6) * 0.6;
      for (const m of g.manchas) pon(c, mancha('acuarela', m.col), m.dx * e * g.k, m.dy * e * g.k, m.r * g.k * (0.5 + 0.5 * e), m.rot, a);
    },
    aro(c, g) {
      const u = g.t / g.dur, e = sube(Math.min(1, u * 1.3));
      c.globalAlpha = Math.pow(1 - u, 2) * (g.estilo === 'acuarela' ? 0.8 : 0.9);
      aroDeLuz(c, g.estilo, (22 + 34 * e) * g.k, g.col, (6 * (1 - e) + 2) * g.k * 0.8);
    },
    // el estallido: una flor de burbujitas pastel con sus cositas dentro y un destello en medio
    flor(c, g) {
      const u = g.t / g.dur, e = sube(Math.min(1, u * 1.7)), a = apaga(u, 0.5), n = 7, col = mezcla(g.col, '#ffffff', 0.25);
      for (let i = 0; i < n; i++) {
        const ang = g.giro + i * TAU / n + u * 0.5, d = (8 + 26 * e) * g.k, ang2 = ang + Math.PI / n, d2 = d * 0.58;
        pon(c, sprite(g.estilo, 'burbujita', col), Math.cos(ang) * d, Math.sin(ang) * d, (3 + 5 * e) * g.k * (1 - 0.3 * u), 0, a);
        pon(c, cosa(g, i), Math.cos(ang2) * d2, Math.sin(ang2) * d2, (2.5 + 3.5 * e) * g.k, ang2 * 0.3, a);
      }
      pon(c, sprite(g.estilo, 'destello', g.col), 0, 0, 9 * g.k * Math.sin(Math.min(1, u * 2) * Math.PI), g.giro, a);
    },
    // el zarpazo: un destello de escarcha que se abre como una flor, con sus cositas en las puntas y la primera en medio
    escarcha(c, g) {
      const u = g.t / g.dur, e = sube(Math.min(1, u * 2.2)), a = apaga(u, 0.5), L = (8 + 24 * e) * g.k;
      c.rotate(g.giro * 0.2 + u * 0.5); c.globalAlpha = a;
      for (let i = 0; i < 6; i++) {
        c.save(); c.rotate(i * TAU / 6); LUZ.petalo(c, g.estilo, L); c.restore();
        const ang = -Math.PI / 2 + i * TAU / 6;
        pon(c, cosa(g, i), Math.cos(ang) * (L + 6), Math.sin(ang) * (L + 6), 4.5 * g.k * e, ang, a);
      }
      pon(c, cosa(g, 0), 0, 0, 8 * g.k * (0.6 + 0.4 * e), 0, a);
    },
    // la chispa: un brillo con sus cositas que giran alrededor
    chispa(c, g) {
      const u = g.t / g.dur, a = 1 - u * u;
      pon(c, mancha(g.estilo, '#ffe08a'), 0, 0, 24 * g.k * (0.6 + 0.4 * sube(u)), 0, a * 0.7);
      pon(c, sprite(g.estilo, 'destello', g.col), 0, 0, 24 * g.k * Math.sin(Math.min(1, u * 1.25) * Math.PI), u * 1.2, a);
      for (let i = 0; i < 6; i++) {
        const ang = g.giro + i * TAU / 6 + u * 1.2, d = (10 + 28 * sube(u)) * g.k;
        pon(c, cosa(g, i), Math.cos(ang) * d, Math.sin(ang) * d, 5 * g.k * (1 - u * 0.4), ang * 0.3, a);
      }
    },
    // la ola: dos aros de agua que se abren, burbujitas que suben, sus cositas montadas en la ola y una perlita que brilla
    ola(c, g) {
      const u = g.t / g.dur, a = apaga(u, 0.45);
      for (const [r, ret] of [[1, 0], [0.7, 0.18]]) {
        const v = Math.max(0, u - ret), e = sube(Math.min(1, v * 1.5));
        if (v > 0) { c.save(); c.globalAlpha = a * (1 - e * 0.5); aroDeLuz(c, g.estilo, (14 + 50 * e) * r * g.k, '#a8e0ff', 4 * g.k * (1 - e * 0.6)); c.restore(); }
      }
      const e = sube(Math.min(1, u * 1.5)), R = (14 + 50 * e) * g.k;
      for (let i = 0; i < 5; i++) {
        const ang = g.giro + i * TAU / 5 + Math.sin(u * 6 + i) * 0.15;
        pon(c, cosa(g, i), Math.cos(ang) * R, Math.sin(ang) * R * 0.8 - Math.sin(u * 8 + i) * 3, 6 * g.k, Math.sin(u * 6 + i) * 0.4, a);
        pon(c, sprite(g.estilo, 'burbujita', '#c4e8ff'), Math.cos(ang + 0.6) * R * 0.5, -u * 46 * g.k - i * 4, (2 + i % 3) * g.k, 0, a);
      }
      const brilla = 0.6 + 0.4 * Math.sin(u * 14);
      pon(c, sprite(g.estilo, 'perla', g.col), 0, 0, 10 * g.k * (0.7 + 0.3 * e), 0, a);
      pon(c, sprite(g.estilo, 'destello', '#ffffff'), -3.5 * g.k, -3.5 * g.k, 7 * g.k * brilla, u * 2, a * brilla);
    },
    // los fuegos: dos palmeras de chispas pastel que estallan hacia fuera y caen un poco, con sus cositas en las puntas
    fuegos(c, g) {
      const u = g.t / g.dur;
      palmera(c, g, u, 0, 0);
      palmera(c, g, (u - 0.25) / 0.75, 16 * g.k * Math.cos(g.giro), -14 * g.k);
    },
    // las pompas: pompas de jabón irisadas con una cosita dentro que suben meciéndose y estallan suaves soltando un destello
    pompas(c, g) {
      const u = g.t / g.dur;
      for (let i = 0; i < 7; i++) {
        const fin = 0.55 + 0.06 * i, x = Math.sin(g.giro + i * 2.4) * 26 * g.k + Math.sin(u * 7 + i) * 4, y = (8 - (8 + 60 * u) * (0.6 + i * 0.07)) * g.k;
        if (u < fin) {
          const r = (8 + i % 3 * 3) * g.k * (0.4 + 0.6 * sube(Math.min(1, u * 3)));
          pon(c, cosa(g, i), x, y, r * 0.55, Math.sin(u * 4 + i) * 0.4, 0.9);
          pompa(c, g, x, y, r, 1);
        } else {
          const v = Math.min(1, (u - fin) / 0.25);
          for (let j = 0; j < 4; j++) { const ang = j * TAU / 4 + i; pon(c, sprite(g.estilo, 'destello', g.col), x + Math.cos(ang) * 9 * v * g.k, y + Math.sin(ang) * 9 * v * g.k, 2.5 * g.k * (1 - v), 0, 1 - v); }
        }
      }
    },
    // la tinta: manchas de tinta pastel que se abren y sus cositas girando en remolino hacia fuera
    tinta(c, g) {
      const u = g.t / g.dur, e = sube(Math.min(1, u * 2)), a = apaga(u, 0.4), tinta = mezcla(g.col, '#d4b4f2', 0.45);
      for (let i = 0; i < 5; i++) {
        const ang = g.giro + i * TAU / 5, d = 16 * e * g.k;
        pon(c, mancha(g.estilo, i % 2 ? tinta : mezcla(tinta, confeti(i), 0.4)), Math.cos(ang) * d, Math.sin(ang) * d, (18 + 8 * (i % 3)) * g.k * (0.4 + 0.6 * e), ang, a * 0.85);
      }
      for (let i = 0; i < 8; i++) {
        const ang = g.giro + i * TAU / 8 + u * 5, d = (4 + 38 * u) * g.k;
        pon(c, cosa(g, i), Math.cos(ang) * d, Math.sin(ang) * d, 6 * g.k * (1 - u * 0.4), ang, a);
      }
    },
    // el chaparrón: sus cositas caen desde arriba sobre la burbuja y salpican un aro pequeño al llegar
    chaparron(c, g) {
      const u = g.t / g.dur;
      for (let i = 0; i < 9; i++) {
        const ini = i * 0.05, v = (u - ini) / 0.45, x = Math.sin(g.giro + i * 2.1) * 30 * g.k, y1 = Math.cos(i * 1.7) * 10 * g.k;
        if (v <= 0) continue;
        if (v < 1) { pon(c, cosa(g, i), x, lerp(-90 * g.k, y1, v * v), 6 * g.k, Math.sin(i + u * 6) * 0.4, Math.min(1, v * 3)); continue; }
        const w = Math.min(1, (v - 1) * 0.9);
        pon(c, cosa(g, i), x, y1 + w * 6 * g.k, 6 * g.k * (1 - w * 0.5), 0, 1 - w);
        c.save(); c.translate(x, y1); c.globalAlpha = (1 - w) * 0.8; aroDeLuz(c, g.estilo, (3 + 10 * w) * g.k, g.col, 2 * g.k); c.restore();
      }
    },
    // el corro: sus cositas dan vueltas alrededor de la burbuja, se abren y se apagan, con destellitos entre ellas
    carrusel(c, g) {
      const u = g.t / g.dur, e = sube(Math.min(1, u * 1.4)), a = apaga(u, 0.55), giro = g.giro + 9 * sube(u), R = (10 + 28 * e) * g.k;
      for (let i = 0; i < 8; i++) {
        const ang = giro + i * TAU / 8;
        pon(c, cosa(g, i), Math.cos(ang) * R, Math.sin(ang) * R, 6 * g.k * (0.6 + 0.4 * e), ang + Math.PI / 2, a);
        pon(c, sprite(g.estilo, 'destello', g.col), Math.cos(ang + 0.4) * R * 0.75, Math.sin(ang + 0.4) * R * 0.75, 2.5 * g.k, 0, a * (0.5 + 0.5 * Math.sin(u * 20 + i)));
      }
    },
  };
  // los extras de PP_ATAQUE.EXTRA con dibujo propio ('anillo' es solo otra onda)
  const DIBUJO_EXTRA = Object.freeze(['flor', 'escarcha', 'chispa', 'ola', 'fuegos', 'pompas', 'tinta', 'chaparron', 'carrusel']);
  // lo que dura cada dibujo propio (los que llevan más cositas, algo más)
  const DURA = Object.freeze({ pompas: 1.5, chaparron: 1.6, carrusel: 1.4, tinta: 1.3, fuegos: 1.3, ola: 1.3 });
  function pinta(c, g) {
    if (g.t < 0) return;
    c.save(); c.translate(g.x, g.y); c.scale(E, E);
    GOLPES[g.tipo](c, g);
    c.restore();
  }
  // los golpes de un ataque al llegar a (x, y): el fondo del estilo (resplandor o manchón de aguada), un aro de luz por onda y
  // el dibujo propio de su golpe con sus cositas; `g` es PP_ATAQUE.golpe y `rnd` el azar
  function golpes(x, y, g, ataque, rnd) {
    const col = ES.pastel(ataque.color), base = { x, y, t: 0, k: g.k, col, estilo: ataque.estilo, giro: rnd() * TAU, piezas: ataque.piezas };
    const de = o => Object.assign({}, base, o), out = [];
    if (ataque.estilo === 'acuarela') {
      const manchas = PP_ATAQUE.CONFETI.slice(0, 4).map(cc => ({ col: mezcla(col, cc, 0.5), dx: lerp(-14, 14, rnd()), dy: lerp(-14, 14, rnd()), r: lerp(14, 22, rnd()), rot: rnd() * TAU }));
      out.push(de({ tipo: 'manchon', dur: 1.9, fondo: true, manchas }));
    } else out.push(de({ tipo: 'resplandor', dur: 0.8 }));
    for (const o of g.ondas) out.push(de({ tipo: 'aro', dur: 1, t: -o.retraso, k: o.k }));
    if (DIBUJO_EXTRA.includes(g.extra)) out.push(de({ tipo: g.extra, dur: DURA[g.extra] || 1.1 }));
    return out;
  }
  return Object.freeze({ GOLPES, DIBUJO_EXTRA, golpes, pinta });
})();

;
// Fans of Pop · ATAQUES DE LOS COMPAÑEROS, lo que se ve y se oye (tarea #160, ADR 197).
// El compañero que salta vuela por su ruta PROPIA (revisión del 21-11-2026: un ataque por compañero), se
// estira al despegar (con su cara de siempre), deja una estela de su color llena de sus cositas, golpea con doble aro de luz,
// su golpe propio y una ráfaga de cositas y confeti, y el tablero se mece un poco (intensidad Fiesta), todo cozy y sin
// contorno, en el estilo fijo del compañero (hada o acuarela). Las cuentas están en js/comun/ataques/ataques.js (PP_ATAQUE), el dibujo de
// cada estilo en js/comun/ataques/ataques-estilos.js (PP_ATAQUE_ESTILO, con las piezas de js/comun/ataques/ataques-piezas.js o los dibujos
// img-liso/fx-<pieza>.png de Yoshi si ya llegaron) y los golpes en js/comun/ataques/ataques-golpes.js. Lo engancha js/comun/dibujo/efectos.js (vuelo y avance), js/comun/dibujo/pintar.js
// (dibujo) y js/comun/partida/partida.js (golpe y sonido).
// Los que NO saltan (revisión del 25-11-2026, Pepins) lucen su ataque con luce(id, tipo): vuelan de su hueco a lo que tocan
// (la burbuja que marcan, el contador de la cabecera o el tablero: js/comun/ataques/ataques-destino.js) y vuelven, con un golpe suave de su
// estilo al llegar; el contador brilla un instante y la burbuja de la pista queda marcada con su aro de luz, su lupa (su primera
// cosita) y destellos que giran mientras siga la pista. Solo se ve: lo llaman junto a ppFxHabilidad sin tocar lo que hace la habilidad.
// Con muchos ataques a la vez manda el presupuesto de efectos (tarea 454 del tablero, js/comun/ataques/ataques-presupuesto.js): pasado su tope,
// cada estela, ráfaga y golpe nuevo sale con menos piezas (con el ahorro de batería, el tope es la mitad).
'use strict';
const PP_ATAQUE_FX = (() => {
  const estado = { parts: [], puntos: [], golpes: [], brillos: [], marca: null };
  // el ataque de un compañero: su habilidad (la ficha del álbum) y su color, por si no tiene fila de cositas
  function ataqueDe(id) {
    const info = PP_COMP.INFO[id], sl = ppSlimeDe(id) || {};
    return PP_ATAQUE.de(id, info ? info.hab : null, sl.color2 || sl.color || '#ffffff');
  }
  function limpia() { estado.parts = []; estado.puntos = []; estado.golpes = []; estado.brillos = []; estado.marca = null; }
  // un vuelo nuevo (lo crea ppFxVuelo): lleva su ataque
  function prepara(v, n) { v.ataque = ataqueDe(v.id); v.acc = 0; v.n = n; }
  const caja = () => { const A = PP_DISPOSICION.avisos(PP_V); return { ancho: A.ancho, alto: A.alto }; };
  function punto(v) {
    const a = { x: v.x0, y: v.y0 }, b = { x: v.x1, y: v.y1 }, u = v.t / v.dur;
    return v.luce ? PP_ATAQUE_DESTINO.ruta(v.ataque.vuelo, a, b, u, caja(), undefined, contexto(v)) : encaja(PP_ATAQUE.ruta(v.ataque.vuelo, a, b, u, contexto(v)));
  }
  // en apaisado hay poco sitio por arriba: el arco del salto frena en el borde en vez de salirse
  function encaja(p) { return typeof PP_V !== 'undefined' && PP_V.forma === 'apaisada' ? { ...p, y: PP_ATAQUE_DESTINO.suave(p.y, 0, PP_V.H, 24) } : p; }
  // el centro y el lado del tablero de un vuelo (los tipos de ataque nuevos, js/comun/ataques/ataques-modos.js, se mueven respecto al tablero)
  function contexto(v) {
    if (!v.ctx) { const g = ppGeom(v.n || (v.luce && v.luce.T && v.luce.T.n) || 5); v.ctx = { cx: g.x + g.lado / 2, cy: g.y + g.lado / 2, lado: g.lado }; }   // una vez por vuelo
    return v.ctx;
  }
  // los momentos de un vuelo (una corona de cositas en el centro, una cascada desde arriba): cada uno sale una vez, a su hora
  function momentos(v) {
    const lista = PP_ATAQUE_MODOS.momentos(v.ataque.vuelo);
    if (!lista.length) return;
    v.hechos = v.hechos || {};
    const u = v.luce ? idaDe(v) : v.t / v.dur;   // los que lucen: lo que llevan de ida
    lista.forEach((m, k) => { if (!v.hechos[k] && u >= m.u) { v.hechos[k] = true; dispara(v, m); } });
  }
  const idaDe = v => { const r = PP_ATAQUE_DESTINO.tramo(v.t / v.dur); return r.ida ? r.k : 1; };
  function dispara(v, m) {
    const p = punto(v), a = v.ataque, g = PP_ATAQUE.golpe(a.golpe, false);
    if (m.tipo === 'cascada') return sueltaCositas(PP_ATAQUE_MODOS.cascada(v.x1, p.y, a, Math.random, Math.round(14 * m.escala)));
    sueltaCositas(PP_ATAQUE.rafaga(p.x, p.y, Object.freeze({ ...g, rafaga: Math.max(1, Math.round((g.rafaga || 0) * m.escala)) }), a, Math.random));
  }
  // la estela sale en el vuelo de los que saltan y en la ida de los que lucen (a la vuelta, limpio)
  const dejaEstela = v => v.ataque && v.t < v.dur && (!v.luce || v.t < v.dur * PP_ATAQUE_DESTINO.IDA);
  // la estela de un vuelo en este paso: un punto de luz (o de aguada) y las cositas que tocan, cada una con su mota de polvo
  function estela(v, dt) {
    const p = punto(v), e = PP_ATAQUE.emite(v.acc, dt, (v.luce ? PP_ATAQUE.INTENSIDAD.normal : PP_ATAQUE.FIESTA).porSegundo * (v.luce ? 1 : PP_ATAQUE_MODOS.densidad(v.ataque.vuelo))), a = v.ataque;   // los que lucen, más suave
    v.acc = e.acc;
    if (PRES.cuantas(1, estado.puntos.length, PRES.TOPE.puntos, cabe())) estado.puntos.push({ x: p.x, y: p.y, v: 1, rot: Math.random() * Math.PI * 2, col: PP_ATAQUE_ESTILO.pastel(a.color), estilo: a.estilo });
    const cositas = [], polvo = [];   // por separado: si el presupuesto recorta, quedan de las dos
    for (let k = 0; k < e.n; k++) { cositas.push(PP_ATAQUE.cosita(p.x, p.y, a, Math.random)); polvo.push(PP_ATAQUE.polvo(p.x, p.y, a, Math.random)); }
    sueltaCositas(cositas.concat(polvo));
  }
  /* ---------- el presupuesto de efectos (js/comun/ataques/ataques-presupuesto.js): con muchos ataques a la vez, cada uno nuevo pinta menos ---------- */
  const PRES = PP_ATAQUE_PRESUPUESTO;
  const cabe = () => 1 / PP_AHORRO.pasoParticulas();   // con el ahorro de batería, la mitad
  function sueltaCositas(lista) { estado.parts.push(...PRES.recorta(lista, estado.parts.length, PRES.TOPE.cositas, cabe())); }
  function sueltaGolpes(lista) { estado.golpes.push(...PRES.golpes(lista, estado.golpes.length, PRES.TOPE.golpes, cabe())); }
  function avanza(dt, vuelos) {
    for (const v of vuelos) if (dejaEstela(v)) estela(v, dt);
    for (const v of vuelos) if (v.ataque) momentos(v);
    for (const v of vuelos) if (v.luce && !v.luce.llego && v.t >= v.dur * PP_ATAQUE_DESTINO.IDA) llega(v);
    estado.parts = PP_ATAQUE.avanzaCositas(estado.parts, dt);
    for (const b of estado.brillos) b.t += dt;
    estado.brillos = estado.brillos.filter(b => b.t < b.dur);
    avanzaMarca(dt);
    for (const q of estado.puntos) q.v -= dt * PP_ATAQUE_ESTILO.DESVANECE[q.estilo];
    estado.puntos = estado.puntos.filter(q => q.v > 0);
    for (const g of estado.golpes) g.t += dt;
    estado.golpes = estado.golpes.filter(g => g.t < g.dur);
  }
  // el golpe del compañero `id` al llegar a la burbuja i
  // `grande: true` en su fila de PP_ATAQUES.cositas: golpea con la fuerza del CEO (los místicos, tarea 839)
  const ataqueFila = id => PP_ATAQUES.cositas[id] || {};
  function golpe(T, i, id) {
    const a = ataqueDe(id), grande = id === 'ceo' || !!ataqueFila(id).grande, g = PP_ATAQUE.golpe(a.golpe, grande), [x, y] = ppCentro(ppGeom(T.n), i);
    sueltaGolpes(PP_ATAQUE_GOLPES.golpes(x, y, g, a, Math.random));
    sueltaCositas(PP_ATAQUE.rafaga(x, y, g, a, Math.random));
    PP_FX.temblor = Math.max(PP_FX.temblor, g.temblor);
    ppVibra(grande ? [40, 30, 60] : 30);
  }
  // el sonido al despegar: el de la forma si sonidos.js lo tiene; si no, el salto de siempre
  function suena(id) {
    const s = ataqueDe(id).sonido;
    play(s && typeof SFX[s] === 'function' ? s : 'ppSalto');
  }

  /* ---------- los que no saltan lucen su ataque hacia lo que tocan (js/comun/ataques/ataques-destino.js) ---------- */
  const DUR_LUCE = 1.5;   // segundos de ida y vuelta
  const pantalla = () => (PP_PANT.actual === 'duelo' ? 'duelo' : 'sala');
  const tableroAhora = () => (pantalla() === 'duelo' ? PP_MODOS.pide('duelo', 'tablero') : PP_P && PP_P.T) || null;   // el del duelo lo da su modo (js/comun/pantallas/modos.js)
  // las burbujas que marca ahora la pista: la de los niveles (T.pista) o las de la jugada que gana en un nivel con duelo
  // (solo las que siguen arriba: en un duelo, la jugada que gana sigue en pistaNim hasta acabar el turno)
  function marcadas(T) {
    const m = T.pista !== null && T.pista !== undefined ? [T.pista] : (T.nim && T.nim.pistaNim) || [];
    return m.filter(i => !T.up || T.up[i]);
  }
  const deCelda = (T, i) => { const [x, y] = ppCentro(ppGeom(T.n), i); return { x, y }; };
  const centroTablero = T => { const g = ppGeom(T.n); return { x: g.x + g.lado / 2, y: g.y + g.lado / 2 }; };
  // de dónde sale: de su hueco del equipo si está a la vista; el CEO del duelo, de su cara; si no, desde abajo de la pantalla
  function origen(id, T) {
    if (id === 'ceo' && pantalla() === 'duelo') return { x: 400, y: 100 };
    const k = !T.nim && pantalla() === 'sala' ? ppEquipoNivel(T.d).indexOf(id) : -1;
    if (k < 0) return { x: PP_DISPOSICION.avisos(PP_V).x, y: PP_V.H + 20 };
    const [x, y] = ppHuecoEquipo(k, T.n);
    return { x, y };
  }
  // adónde va y qué deja al llegar: el brillo del contador o la marca en las burbujas de la pista
  function destino(tipo, T, celda) {
    const zona = pantalla() === 'sala' && T.nim ? 'nim' : pantalla(), S = PP_DISPOSICION.de(PP_V, T.n);
    const suyos = { sala: S.marcador.contadores, nim: S.duelo.contadores }[zona];   // los de la forma apaisada; de pie, los de siempre
    const c = (suyos && suyos[tipo]) || PP_ATAQUE_DESTINO.cabecera(tipo, zona), m = tipo === 'pista' ? marcadas(T) : [];
    if (c) return { b: c, brillo: true, marca: null };
    if (m.length) return { b: deCelda(T, m[0]), brillo: false, marca: m.slice() };
    return { b: celda === undefined ? centroTablero(T) : deCelda(T, celda), brillo: false, marca: null };
  }
  // el compañero `id` luce su ataque hacia lo que toca su habilidad (o `tipo`, si quien llama lo sabe mejor: el corazón del
  // Premio doble) o, en el tablero, hacia la burbuja `celda`. 
  function luce(id, tipo, celda) {
    const T = tableroAhora();
    if (!T) return;
    const info = PP_COMP.INFO[id], a = origen(id, T), d = destino(tipo || PP_ATAQUE_DESTINO.tipo(info ? info.hab : null), T, celda);
    PP_FX.vuelos.push({ id, x0: a.x, y0: a.y, x1: d.b.x, y1: d.b.y, t: 0, dur: DUR_LUCE, ataque: ataqueDe(id), acc: 0, luce: { brillo: d.brillo, marca: d.marca, T, llego: false } });
  }
  // al llegar: un golpe suave de su estilo (intensidad normal, sin temblor) y el brillo del contador o la marca de la pista
  function llega(v) {
    const a = v.ataque, g = PP_ATAQUE.golpe(a.golpe, false, PP_ATAQUE.INTENSIDAD.normal), L = v.luce;
    L.llego = true;
    sueltaGolpes(PP_ATAQUE_GOLPES.golpes(v.x1, v.y1, g, a, Math.random));
    sueltaCositas(PP_ATAQUE.rafaga(v.x1, v.y1, g, a, Math.random, PP_ATAQUE.INTENSIDAD.normal.tam));
    if (L.brillo) estado.brillos.push({ x: v.x1, y: v.y1, t: 0, dur: 0.9, col: PP_ATAQUE_ESTILO.pastel(a.color), estilo: a.estilo });
    if (L.marca) estado.marca = { celdas: L.marca, T: L.T, ataque: a, t: 0 };
  }
  // la marca dura lo que dure la pista en alguna de sus burbujas (y en el mismo tablero)
  const sigueMarca = m => m.T === tableroAhora() && m.celdas.some(i => marcadas(m.T).includes(i));
  function avanzaMarca(dt) {
    if (!estado.marca) return;
    estado.marca.t += dt;
    if (!sigueMarca(estado.marca)) estado.marca = null;
  }

  /* ---------- dibujo (en el estilo de cada compañero: js/comun/ataques/ataques-estilos.js) ---------- */
  // detrás el manchón de aguada; luego la estela, las cositas y delante los aros y el dibujo propio de cada golpe
  function pinta(c) {
    const E = PP_ATAQUE_ESTILO, G = PP_ATAQUE_GOLPES;
    for (const g of estado.golpes) if (g.fondo) G.pinta(c, g);
    for (const q of estado.puntos) E.pintaPunto(c, q);
    for (const p of estado.parts) E.pintaCosita(c, p);
    for (const g of estado.golpes) if (!g.fondo) G.pinta(c, g);
    for (const b of estado.brillos) pintaBrillo(c, b);
    if (estado.marca && sigueMarca(estado.marca)) pintaMarca(c, estado.marca);
  }
  // el contador que recibe el ataque brilla un instante: un punto de luz (o de aguada) y un aro que se abre
  function pintaBrillo(c, b) {
    const E = PP_ATAQUE_ESTILO, u = b.t / b.dur, e = 1 - Math.pow(1 - u, 3), al = Math.pow(1 - u, 1.5);
    E.pon(c, E.mancha(b.estilo, b.col), b.x, b.y, 30 * (0.7 + 0.3 * e), 0, al * 0.6);
    c.save(); c.translate(b.x, b.y); c.globalAlpha = al;
    PP_ATAQUE_LUCES.aro(c, b.estilo, 22 + 30 * e, b.col, 6 * (1 - e) + 2);
    c.restore();
  }
  // la burbuja marcada (como en el boceto cozy de Lola): un resplandor, su aro de luz que late, destellos que giran y la lupa
  // (la primera cosita del compañero) flotando arriba a la derecha
  function pintaMarca(c, m) {
    const E = PP_ATAQUE_ESTILO, a = m.ataque, r = ppGeom(m.T.n).celda * 0.4, ent = Math.min(1, m.t / 0.35), pulso = 1 + 0.05 * Math.sin(m.t * 4);
    const hada = a.estilo !== 'acuarela', n = hada ? 5 : 3, ahora = marcadas(m.T);
    for (const i of m.celdas) {
      if (!ahora.includes(i)) continue;
      const p = deCelda(m.T, i);
      E.pon(c, E.mancha(a.estilo, '#ffe08a'), p.x, p.y, r * 0.75 * ent, 0, hada ? 0.55 : 0.45);
      c.save(); c.translate(p.x, p.y);
      PP_ATAQUE_LUCES.aro(c, a.estilo, (r + 8) * pulso * ent, E.pastel(a.color), 10);   // su aro de luz, de su color
      PP_ATAQUE_LUCES.aro(c, a.estilo, (r + 8) * pulso * ent, '#ffd45c', 4);
      c.restore();
      for (let k = 0; k < n; k++) {
        const ang = m.t * 1.2 + k * Math.PI * 2 / n, rr = (r + 18) * ent, tw = 0.75 + 0.25 * Math.sin(m.t * 5 + k * 1.7);
        E.pon(c, E.sprite(a.estilo, 'destello', E.pastel(a.color)), p.x + Math.cos(ang) * rr, p.y + Math.sin(ang) * rr, r * 0.45 * tw, 0, ent * tw);
      }
      E.pon(c, E.sprite(a.estilo, a.piezas[0], E.pastel(a.color)), p.x + r * 0.6, p.y - r * 0.75 + Math.sin(m.t * 2.5) * 3, r * 0.6 * ent, -0.3, ent);
    }
  }
  // lo que lleva de despegue (para el estirón: los que lucen despegan una vez, a la ida) y cuánto ha crecido en el aire (0 a 1)
  const despegue = (v, u) => { if (!v.luce) return u; const r = PP_ATAQUE_DESTINO.tramo(u); return r.ida ? r.k : 1; };
  function crece(v, u) {
    if (!v.luce) return Math.sin(u * Math.PI);
    const r = PP_ATAQUE_DESTINO.tramo(u);
    return r.ida ? Math.sin(r.k * Math.PI / 2) : Math.cos(r.k * Math.PI / 2);
  }
  // el compañero en el aire: por su ruta, girando lo que diga y estirado al despegar, con su cara de siempre
  function pintaVuelo(c, v, t) {
    const u = Math.min(1, v.t / v.dur), p = punto(v), [sx, sy] = PP_ATAQUE.estira(despegue(v, u));
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(sx, sy);
    ppSlimeRepuestoOImagen(c, v.id, 0, 0, 34 + crece(v, u) * 10, t, 1);
    c.restore();
  }
  return Object.freeze({ ataqueDe, limpia, prepara, avanza, golpe, suena, luce, pinta, pintaVuelo, estado });
})();

;
// Fans of Pop · EFECTOS: lo que hace que el pop se SIENTA. Cada burbuja tiene su propia animación de aplastar y estirar
// (squash & stretch) al cambiar de estado, salen gotitas de gelatina, la pantalla tiembla un pelín, el slime salta fuera
// de su burbuja al liberarlo y el corazón perdido parpadea. Solo estado y avance; el dibujo está en pintar.js.
// Con el estilo de mundos (js/comun/mundos/estilo-mundo.js) cada pop suelta además chispas pastel, la bandeja da un
// botecito y al acabar el nivel llueve confeti: las cuentas están en js/comun/dibujo/chispas.js (PP_CHISPAS).
'use strict';
const PP_FX = { celdas: {}, pulsada: -1, parts: [], temblor: 0, dano: 0, saltos: [], textos: [], entrada: 0, pista: 0, vuelos: [], bola: null, brilla: {}, combo: null, comboCola: [], ondas: [], bote: Infinity };
// si el tablero `T` es de un mundo píxel (región 3): su fondo se pinta en píxeles (js/comun/dibujo/yoshi-nuevo.js)
function ppFxEsPixel(T) {
  const M = T && T.d && PP_MUNDOS[T.d.mundo];
  return !!M && PP_YOSHI.esPixel(M.fondo);
}
function ppFxEntraSala(T) {
  PP_FX.celdas = {}; PP_FX.parts = []; PP_FX.saltos = []; PP_FX.textos = []; PP_FX.vuelos = []; PP_FX.bola = null; PP_FX.ondas = []; PP_FX.combo = null; PP_FX.comboCola = []; PP_FX.pulsada = -1; PP_FX.entrada = 1; PP_FX.temblor = 0; PP_FX.bote = Infinity;
  PP_FX.pixel = ppFxEsPixel(T);   // en un mundo píxel, las chispas, el confeti y las ondas van en cuadraditos (tarea 618)
  PP_ATAQUE_FX.limpia();   // la estela y los golpes de los ataques de los compañeros (js/comun/ataques/ataques-fx.js)
  for (let i = 0; i < T.up.length; i++) PP_FX.celdas[i] = { t: 9, dir: T.up[i] ? 'sube' : 'pop', demora: (i % T.n + Math.floor(i / T.n)) * 0.045 };
  if (T.pista !== null) { PP_FX.pista = 0.6; play('ppPista'); }
}
function ppFxToque(T, i, r) {
  const n = T.n, estilo = ppEstiloDeTablero(T);
  PP_TUNEL_DIBUJO.toque(T, i, r);   // región 3: el «+1» de la moneda y la flechita del pop que no se ve
  PP_ESPACIO_DIBUJO.toque(T, i, r);   // región 4: el aro del planeta y el destello de los agujeros (js/comun/dibujo/espacio-dibujo.js)
  for (const j of r.pops) { PP_FX.celdas[j] = { t: 0, dir: 'pop', demora: j === i ? 0 : 0.05 }; }
  for (const j of r.subes) { PP_FX.celdas[j] = { t: 0, dir: 'sube', demora: j === i ? 0 : 0.05 }; }
  ppFxGrietas(T, i, r);
  // sonidos: el pop de la tocada primero, las vecinas un pelín después
  r.pops.forEach((j, k) => setTimeout(() => play('ppPopTablero', j), j === i ? 0 : 45 + k * 20));
  r.subes.forEach((j, k) => setTimeout(() => play('ppUnpop', j), 60 + k * 20));
  ppVibra(r.pops.length > 2 ? 18 : 10);
  PP_FX.temblor = Math.max(PP_FX.temblor, 0.25 + 0.08 * r.pops.length);
  ppFxVida(n, r.pops, estilo);
  if (T.mec) PP_MEC_DIBUJO.toque(T, r);   // la bola que rueda, el carrusel que gira o el chorro de té (mecanicas-dibujo.js)
  PP_GIGANTE_DIBUJO.estalla(T, r.pops);   // región 5: el estallido de la gigante
  // gotitas de gelatina desde cada burbuja reventada
  const g = ppGeom(n);
  for (const j of r.pops) {
    const [cx, cy] = ppCentro(g, j), col = T.slimes[j] ? ppSlimeDe(T.slimes[j]).color : null;   // ppSlimeDe: también los Animales atrapados (tarea #142)
    for (let k = 0; k < 7; k++) { const a = rand(0, Math.PI * 2), v = rand(90, 260); PP_FX.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: rand(3, 7), t: 0, vida: rand(0.35, 0.6), col: col || ppColorBurbuja(j, n, 0) }); }
  }
  if (r.hecho) ppFxTodosSaltan(T, g);
}
function ppFxGrietas(T, i, r) {
  // las dobles que pierden la nata: rebotan (como al subir) y sueltan nata y virutas; en el Mundo de Nieve, un «puf» de nieve (más copos, blancos)
  const gg = ppGeom(T.n), puf = !!ppEstiloDeTablero(T).nevada;
  for (const j of r.grietas || []) {
    PP_FX.celdas[j] = { t: 0, dir: 'sube', demora: j === i ? 0 : 0.05 };
    const [cx, cy] = ppCentro(gg, j);
    for (let k = 0; k < (puf ? 16 : 9); k++) { const a = rand(0, Math.PI * 2), v = rand(80, 220); PP_FX.parts.push({ x: cx, y: cy - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, r: rand(3, 6), t: 0, vida: rand(0.4, 0.7), col: puf ? ['#ffffff', '#eaf6ff', '#d6eeff'][k % 3] : ['#ffffff', '#fff3d6', '#ff6ec7', '#5be7ff', '#ffd64a'][k % 5], ...(puf && k % 2 ? { forma: 'copo' } : {}) }); }
    setTimeout(() => play('ppUnpop', j), 30);
  }
}
// nivel superado: los slimes salen de sus burbujas de un salto y salpica el centro del tablero
function ppFxTodosSaltan(T, g) {
  // los slimes salen de sus burbujas de un salto
  for (const j in T.slimes) { const [cx, cy] = ppCentro(g, +j); PP_FX.saltos.push({ id: T.slimes[j], x: cx, y: cy, t: 0 }); }
  for (let k = 0; k < 30; k++) { const a = rand(0, Math.PI * 2), v = rand(120, 380); PP_FX.parts.push({ x: ppSitios(T.n).cx, y: g.y + g.lado / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, r: rand(4, 9), t: 0, vida: rand(0.6, 1.1), col: ['#ff6ec7', '#5be7ff', '#ffd64a', '#9dff6e'][k % 4] }); }
  ppVibra([20, 30, 20, 30, 40]);
}
// «vida al hacer pop» (tarea #110): chispas pastel en círculo desde cada burbuja que hace pop y el botecito de la bandeja
// `estilo`: el del tablero; si trae `chispas` (el Mundo de Nieve), sus colores y sus formas mandan sobre los del pop puesto
function ppFxVida(n, pops, estilo = null) {
  PP_FX.bote = 0;
  const g = ppGeom(n), suyas = estilo && estilo.chispas;
  const colores = (suyas && PP_POPS_REVENTAR.COLORES[suyas.colores]) || PP_POPS_REVENTAR.colores() || undefined;   // las del pop puesto (js/comun/pops/pops-reventar.js)
  for (const j of pops) { const [cx, cy] = ppCentro(g, j); PP_FX.parts.push(...PP_CHISPAS.chispas(cx, cy, Math.random, colores, suyas ? suyas.formas : null)); }
  PP_FX.parts = PP_CHISPAS.recorta(PP_FX.parts);
}
// cuánto baja el tablero ahora mismo por el botecito (píxeles de diseño; 0 si no toca): lo usa el dibujo de la sala
function ppFxBote() { return PP_CHISPAS.bote(PP_FX.bote); }
// lluvia de confeti al superar todas las burbujas del nivel (T es el tablero; hoy cae a lo ancho de la pantalla)
function ppFxConfeti(T) {
  if (!T) return;
  PP_FX.parts = PP_CHISPAS.recorta(PP_FX.parts.concat(PP_CHISPAS.confeti(ppFxVista().ancho, Math.random)));
}
function ppFxDano() { PP_FX.dano = 1; PP_FX.temblor = Math.max(PP_FX.temblor, 0.6); ppFlota(tr('-1 corazón'), null, 'corazones', '#ff5a5a', false); }
function ppFxCura(n) { const C = ppFxVista().cura; ppFlota('+' + n, null, 'corazones', '#7bff7b', false); for (let k = 0; k < 12; k++) PP_FX.parts.push({ x: rand(C.desde, C.hasta), y: C.y, vx: rand(-30, 30), vy: rand(-120, -40), r: rand(3, 5), t: 0, vida: 0.8, col: '#7bff7b' }); }
// un texto que flota y se va; en los duelos, más grande y más rato (tarea #129, js/comun/dibujo/letras-duelo.js). `grande` false: el de siempre
// (el -1 y el +1 de los corazones, que salen junto a la cabecera y no deben taparla)
// en un duelo sale en bocadillo y uno nuevo quita el anterior (si no, se pisarían: duran de 3 a 7 s; tarea 805)
// `x` null: en el centro de la forma de ahora, y `y` es el nombre de una altura de PP_DISPOSICION.avisos (o ya los píxeles; ver ppFlotaSitio)
function ppFlota(s, x, y, col, grande = ppEnDuelo()) {
  if (x === null) ({ x, y } = ppFlotaSitio(y));
  if (grande) PP_FX.textos = PP_FX.textos.filter(t => !t.grande);
  PP_FX.textos.push({ s, x, y, col, t: 0, ...ppFlotaEstilo(s, grande) });
}
// (`alto` también puede ser [nombre, píxeles de más], para apilar varios)
function ppFlotaSitio(alto) {
  const A = ppFxVista(), [nombre, mas] = Array.isArray(alto) ? alto : [alto, 0];
  return { x: (A.xDe && A.xDe[nombre]) || A.x, y: (typeof nombre === 'number' ? nombre : A.y[nombre]) + mas };
}
// el centro, el ancho y las alturas de la forma de ahora (sin lienzo, como en las pruebas, la vertical). El camino apaisado trae los suyos
const ppFxVista = () => (typeof PP_PANT !== 'undefined' && PP_PANT.actual === 'mapa' && typeof ppCamino === 'function' && ppCamino().avisos)
  || PP_DISPOSICION.avisos(typeof PP_V === 'undefined' ? {} : PP_V);
const ppEnDuelo = () => PP_PANT.actual === 'duelo' || !!(PP_PANT.actual === 'sala' && PP_P && PP_P.T && PP_P.T.nim);
// un slime del equipo actúa: su hueco brilla y da un saltito
function ppFxHabilidad(id) { PP_FX.brilla[id] = 1; fire('pp-companero', id); }   // un compañero actúa: brilla su hueco y lo cuenta el medidor de fps (js/comun/partida/rendimiento-partida.js)
// el letrero de COMBO: crece con cada toque bueno seguido
// `i`: la burbuja del toque que lo hace (el letrero sale junto a ella: js/comun/combos/combo-letrero.js); -1, el sitio de siempre
// Si el de ahora apenas se ha visto (los compañeros suben el combo muy seguido), el nuevo espera en fila (PP_FX.comboCola):
// así se ve cada paso, x3, x4, x5… (Pepins, 26-11-2026, tarea 399; cuánto se ve cada uno: PP_COMBO_LETRERO.cede)
// Si el combo se rompió y empieza otra cadena, la fila se vacía y el nuevo sale ya.
function ppFxCombo(n, i = -1) {
  const L = PP_COMBO_LETRERO, cola = PP_FX.comboCola, ultimo = cola.length ? cola[cola.length - 1].n : PP_FX.combo && PP_FX.combo.n;
  const enFila = PP_FX.combo && L.sigue(n, ultimo) && (cola.length > 0 || !L.cede(PP_FX.combo.t, 1));
  if (enFila) { cola.push({ n, i }); return; }
  PP_FX.comboCola = [];
  ppFxMuestraCombo({ n, i });
}
// ¿se sigue jugando el nivel? Si se acaba o sales, lo que esperaba en la fila ya no sale (ni suena)
const ppFxEnNivel = () => typeof PP_P !== 'undefined' && !!PP_P && !!PP_P.T && !PP_P.T.hecho;
function ppFxMuestraCombo({ n, i }) { PP_FX.combo = { n, t: 0, i }; ppVibra(8 + n * 4); play('ppCombo', n); }
// un slime vuela desde su hueco del equipo hasta la burbuja i (llega en `dur` segundos)
// (con el flag 'ataques-companeros' abierto, el vuelo lleva el ataque de su habilidad: js/comun/ataques/ataques-fx.js)
function ppFxVuelo(id, k, i, n, dur) {
  const [x0, y0] = ppHuecoEquipo(k, n), [x1, y1] = ppCentro(ppGeom(n), i), v = { id, x0, y0, x1, y1, t: 0, dur };
  PP_ATAQUE_FX.prepara(v, n); PP_FX.vuelos.push(v);
}
// el golpe del slime al llegar: onda, gotitas de colores y temblor (más grande con el CEO)
function ppFxImpacto(T, i, grande) {
  const [cx, cy] = ppCentro(ppGeom(T.n), i);
  PP_FX.ondas.push({ x: cx, y: cy, t: 0, r: grande ? 220 : 120 });
  for (let k = 0; k < (grande ? 40 : 18); k++) { const a = rand(0, Math.PI * 2), v = rand(140, grande ? 520 : 360); PP_FX.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, r: rand(4, grande ? 11 : 8), t: 0, vida: rand(0.5, 0.9), col: ['#ff6ec7', '#5be7ff', '#ffd64a', '#9dff6e', '#fff'][k % 5] }); }
  PP_FX.temblor = Math.max(PP_FX.temblor, grande ? 1.2 : 0.7);
  ppVibra(grande ? [40, 30, 60] : 30);
}
// las partículas caen con la gravedad de siempre (700) salvo las que traen la suya (p.g: chispas y confeti)
function ppFxAvanzaParts(dt) {
  PP_FX.bote += dt;
  for (const p of PP_FX.parts) { p.t += dt; p.vy += (p.g === undefined ? 700 : p.g) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  PP_FX.parts = PP_FX.parts.filter(p => p.t < p.vida);
}
function ppFxAvanza(dt) {
  for (const k in PP_FX.celdas) PP_FX.celdas[k].t += dt;
  PP_FX.temblor = Math.max(0, PP_FX.temblor - dt * 2.2);
  PP_FX.dano = Math.max(0, PP_FX.dano - dt * 1.6);
  PP_FX.entrada = Math.max(0, PP_FX.entrada - dt * 1.4);
  PP_FX.pista = Math.max(0, PP_FX.pista - dt);
  ppFxAvanzaParts(dt);
  if (PP_FX.bola) PP_BOLA_NIEVE.avanza(dt);
  for (const s of PP_FX.saltos) s.t += dt;
  for (const v of PP_FX.vuelos) v.t += dt;
  PP_ATAQUE_FX.avanza(dt, PP_FX.vuelos);
  PP_FX.vuelos = PP_FX.vuelos.filter(v => v.t < v.dur);
  for (const o of PP_FX.ondas) o.t += dt;
  PP_FX.ondas = PP_FX.ondas.filter(o => o.t < 0.45);
  for (const k in PP_FX.brilla) PP_FX.brilla[k] = Math.max(0, PP_FX.brilla[k] - dt * 1.8);
  if (PP_FX.combo) {
    PP_FX.combo.t += dt;
    if (PP_COMBO_LETRERO.cede(PP_FX.combo.t, PP_FX.comboCola.length)) {   // se acaba (o deja paso al siguiente de la fila)
      PP_FX.combo = null;
      if (!ppFxEnNivel()) PP_FX.comboCola = [];
      if (PP_FX.comboCola.length) ppFxMuestraCombo(PP_FX.comboCola.shift());
    }
  }
  for (const x of PP_FX.textos) x.t += dt;
  PP_FX.textos = PP_FX.textos.filter(x => x.t < x.dura);
}
// aplastar/estirar: devuelve la escala [sx, sy] y la altura (0 = reventada, 1 = arriba) de una burbuja según su animación
function ppAnim(i, up) {
  const a = PP_FX.celdas[i]; if (!a) return [1, 1, up ? 1 : 0];
  const t = Math.max(0, a.t - a.demora);
  if (a.dir === 'pop') {
    // se hunde de golpe, rebota un poco y queda plana
    if (t > 0.42) return [1, 1, 0];
    const h = t < 0.08 ? 1 - t / 0.08 : -Math.sin((t - 0.08) / 0.34 * Math.PI) * 0.18 * (1 - (t - 0.08) / 0.34);
    const sq = t < 0.1 ? 1 + t * 3 : 1 + 0.3 * (1 - (t - 0.1) / 0.32);
    return [sq, 1, Math.max(-0.2, h)];
  }
  // sube: asoma estirada y rebota como gelatina
  if (t > 0.6) return [1, 1, 1];
  const k = t / 0.6, h = 1 - Math.pow(1 - k, 3) * Math.cos(k * 9) ;
  const sy = 1 + Math.sin(k * Math.PI * 3) * 0.22 * (1 - k), sx = 2 - sy;
  return [sx, sy, Math.min(1.25, Math.max(0, h))];
}

;
// Fans of Pop · las caritas de las burbujas (tarea #110): con el estilo del mundo, la burbuja levantada está despierta y parpadea
// a su ritmo; la hundida se duerme («u u» y una z que sube). Dominio puro arriba (el tiempo entra como parámetro), dibujo abajo.
'use strict';

const PP_CARITA = Object.freeze({ parpadeo: 0.15, periodoMin: 2.5, periodoMax: 5.5, zPorSegundo: 0.6 });

/* ---------- dominio: sin reloj, azar ni DOM ---------- */
// un número entre 0 y 1 fijo para cada burbuja (hash entero de i y una sal)
function ppHashCarita(i, sal) {
  let x = Math.imul(((i | 0) + 1) ^ sal, 0x9e3779b1);
  x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  return (x >>> 0) % 10007 / 10007;
}
// apertura de los ojos de la burbuja i en el segundo t: 1 abiertos, 0 cerrados (un parpadeo corto cada 2,5–5,5 s)
function ppParpadeo(i, t) {
  const periodo = PP_CARITA.periodoMin + ppHashCarita(i, 0x51) * (PP_CARITA.periodoMax - PP_CARITA.periodoMin);
  const desfase = ppHashCarita(i, 0xa7) * periodo;
  const fase = (((t + desfase) % periodo) + periodo) % periodo, mitad = PP_CARITA.parpadeo / 2;
  if (fase >= PP_CARITA.parpadeo) return 1;
  return Math.min(1, Math.abs(fase - mitad) / mitad);
}
// qué cara lleva: despierta la levantada, dormida la hundida; ninguna en la doble/triple, con amigo atrapado o especial (o trampa)
function ppCaraDe(up, conAmigo, especial) {
  if (conAmigo || especial) return null;
  if (up === 1) return 'despierta';
  if (up === 0) return 'dormida';
  return null;
}

/* ---------- dibujo ---------- */
function ppCaritaOjo(c, x, y, r, abre, color = '#3a1a1a') {
  const alto = r * Math.max(0.12, abre);
  c.beginPath(); c.ellipse(x, y, r * 0.8, alto, 0, 0, Math.PI * 2); c.fillStyle = color; c.fill();
  if (abre > 0.5) { c.beginPath(); c.arc(x - r * 0.25, y - alto * 0.4, r * 0.28, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); }
}
function ppCaritaColoretes(c, r) {
  c.fillStyle = 'rgba(255,120,150,0.55)';
  for (const lado of [-1, 1]) { c.beginPath(); c.ellipse(lado * r * 0.62, r * 0.22, r * 0.2, r * 0.12, 0, 0, Math.PI * 2); c.fill(); }
}
function ppCaritaDespierta(c, r, abre) {
  ppCaritaColoretes(c, r);
  ppCaritaOjo(c, -r * 0.36, -r * 0.08, r * 0.2, abre); ppCaritaOjo(c, r * 0.36, -r * 0.08, r * 0.2, abre);
  c.beginPath(); c.arc(0, r * 0.12, r * 0.2, Math.PI * 0.15, Math.PI * 0.85); c.lineWidth = Math.max(2, r * 0.1); c.strokeStyle = '#3a1a1a'; c.stroke();
}
// la z dibujada con trazos (no es texto): sube y se desvanece en bucle
function ppCaritaZ(c, r, k) {
  const s = r * 0.16 * (0.7 + 0.5 * k), x = r * 0.55 + k * r * 0.2, y = -r * 0.35 - k * r * 0.7;
  c.save(); c.globalAlpha = 1 - k; c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y - s); c.lineTo(x - s, y + s); c.lineTo(x + s, y + s);
  c.lineWidth = Math.max(3, r * 0.14); c.strokeStyle = '#3a1a1a'; c.stroke();
  c.lineWidth = Math.max(1.5, r * 0.06); c.strokeStyle = '#fff'; c.stroke();
  c.restore();
}
function ppCaritaDormida(c, r, t, i) {
  ppCaritaColoretes(c, r);
  c.lineWidth = Math.max(2, r * 0.09); c.strokeStyle = '#3a1a1a'; c.lineCap = 'round';
  for (const lado of [-1, 1]) { c.beginPath(); c.arc(lado * r * 0.36, -r * 0.1, r * 0.14, Math.PI * 0.1, Math.PI * 0.9); c.stroke(); }
  c.beginPath(); c.ellipse(0, r * 0.18, r * 0.07, r * 0.05, 0, 0, Math.PI * 2); c.fillStyle = '#3a1a1a'; c.fill();
  ppCaritaZ(c, r, (((t * PP_CARITA.zPorSegundo + ppHashCarita(i, 0x3c)) % 1) + 1) % 1);
}
// la carita en (cx, cy) con radio r; abre = apertura de los ojos (ppParpadeo)
function ppPintaCarita(c, cx, cy, r, cara, abre, t, i = 0) {
  if (!cara) return;
  c.save(); c.translate(cx, cy);
  if (cara === 'despierta') ppCaritaDespierta(c, r, abre);
  else ppCaritaDormida(c, r, t, i);
  c.restore();
}
// dónde va la cara según el estilo del mundo (js/comun/mundos/estilo-mundo.js): [desplazamiento vertical, radio], en radios de la burbuja.
// 'tapa' = sobre la tapa de arriba del macaron (visto de lado); 'centro' = en medio del botón (visto desde arriba)
const PP_CARITA_SITIO = Object.freeze({
  tapa: Object.freeze({ arriba: [-0.32, 0.55], abajo: [-0.34, 0.48] }),
  centro: Object.freeze({ arriba: [0.03, 0.74], abajo: [0.08, 0.64] }),
});
// la cara ya colocada: variada (una distinta por burbuja y nivel, js/comun/dibujo/caritas-variadas.js) o la de siempre
function ppCaritaSegunEstilo(c, y, r, cara, i, T, t, caritas) {
  if (caritas && caritas.variadas) {
    const tinta = cara === 'dormida' && caritas.tintaPulsada ? caritas.tintaPulsada : (caritas.tinta || PP_CARA_TINTA);   // pulsado, oscuro; un pop oscuro (tarea 708), clara siempre
    const g = T.d ? T.d.g : 0;
    if (caritas.tema) ppPintaCaraPartes(c, 0, y, r, PP_POPS_CARAS.elige(caritas.tema, cara, i, g), ppParpadeo(i, t), t, i, tinta, PP_POPS_TRAZOS.tablas);   // las del pop puesto (js/comun/pops/)
    else ppPintaCaraVariada(c, 0, y, r, ppCaraVariada(cara, i, g), ppParpadeo(i, t), t, i, tinta);
  }
  else ppPintaCarita(c, 0, y, r, cara, ppParpadeo(i, t), t, i);
}
// la carita de la burbuja i del tablero T, en el sitio que dice el estilo de su mundo y siguiendo su animación (ppBurbuja). `up`: como se ve
// (la de nata del duelo del jefe se ve doble, ppDmUpVisto); sin él, el de T
function ppCaritaEnBurbuja(c, cx, cy, r, i, T, t, caritas = null, up = T.up[i]) {
  if (caritas && caritas.propia) return;   // el dibujo ya trae su cara (el macaron de Yoshi): sin doble cara
  const cara = ppCaraDe(up, !!T.slimes[i], !!(T.esp && T.esp[i]) || T.trampas.has(i));   // la trampa lleva su «!»: sin cara
  if (!cara) return;
  const [sx, sy, h] = ppAnim(i, T.up[i]), sitio = PP_CARITA_SITIO[caritas ? caritas.sitio : 'tapa'];
  c.save(); c.translate(cx, cy);
  if (h > 0.05) {
    const rr = r * (0.85 + 0.15 * h);
    c.scale(sx, sy); ppCaritaSegunEstilo(c, -4 * h + rr * sitio.arriba[0], rr * sitio.arriba[1], cara, i, T, t, caritas);
  } else {
    c.scale(sx, 1); ppCaritaSegunEstilo(c, r * sitio.abajo[0], r * sitio.abajo[1], cara, i, T, t, caritas);
  }
  c.restore();
}

;
// Fans of Pop · CARITAS VARIADAS (tarea #110, Daniel 19-11-2026): muchas caras distintas en la burbuja, tanto en reposo como
// pulsada. Cada burbuja lleva la suya, fija mientras dura el nivel y distinta de un nivel a otro. Una cara es una fila de la tabla
// PP_CARA_PARTES (ojos, boca y un extra); los ojos, bocas y extras son tablas de trazos. Dominio puro arriba, dibujo abajo.
'use strict';

/* ---------- dominio: sin reloj, azar ni DOM ---------- */
const PP_CARAS = Object.freeze({
  despierta: Object.freeze(['sonrisa', 'feliz', 'guino', 'lengua', 'gatito', 'ilusion', 'asombro', 'timida', 'risa', 'silbido']),
  dormida: Object.freeze(['sueno', 'apretada', 'mareada', 'sorpresa', 'carcajada', 'burbuja', 'puchero', 'besito', 'gustito', 'lagrimita']),
});
const PP_CARA_PARTES = Object.freeze({
  // en reposo
  sonrisa: Object.freeze({ ojos: 'punto', boca: 'sonrisa', extra: null }),
  feliz: Object.freeze({ ojos: 'feliz', boca: 'abierta', extra: null }),
  guino: Object.freeze({ ojos: 'guino', boca: 'sonrisa', extra: null }),
  lengua: Object.freeze({ ojos: 'punto', boca: 'lengua', extra: null }),
  gatito: Object.freeze({ ojos: 'punto', boca: 'gato', extra: null }),
  ilusion: Object.freeze({ ojos: 'grande', boca: 'abierta', extra: 'brillo' }),
  asombro: Object.freeze({ ojos: 'redondo', boca: 'o', extra: null }),
  timida: Object.freeze({ ojos: 'punto', boca: 'linea', extra: 'rubor' }),
  risa: Object.freeze({ ojos: 'feliz', boca: 'sonrisa', extra: null }),
  silbido: Object.freeze({ ojos: 'punto', boca: 'o', extra: 'nota' }),
  // pulsada
  sueno: Object.freeze({ ojos: 'dormido', boca: 'punto', extra: 'z' }),
  apretada: Object.freeze({ ojos: 'apretado', boca: 'linea', extra: null }),
  mareada: Object.freeze({ ojos: 'espiral', boca: 'onda', extra: null }),
  sorpresa: Object.freeze({ ojos: 'redondo', boca: 'o', extra: 'gota' }),
  carcajada: Object.freeze({ ojos: 'apretado', boca: 'abierta', extra: null }),
  burbuja: Object.freeze({ ojos: 'dormido', boca: 'linea', extra: 'pompa' }),
  puchero: Object.freeze({ ojos: 'punto', boca: 'puchero', extra: null }),
  besito: Object.freeze({ ojos: 'dormido', boca: 'beso', extra: null }),
  gustito: Object.freeze({ ojos: 'feliz', boca: 'gato', extra: 'rubor' }),
  lagrimita: Object.freeze({ ojos: 'grande', boca: 'puchero', extra: 'gota' }),
});
// la cara de la burbuja i en el nivel `semilla`: `estado` es 'despierta' (levantada) o 'dormida' (pulsada), como da ppCaraDe
function ppCaraVariada(estado, i, semilla) {
  const lista = PP_CARAS[estado === 'despierta' ? 'despierta' : 'dormida'];
  const sal = (estado === 'despierta' ? 0x2d : 0x6b) + Math.imul((semilla | 0) + 1, 0x45d9f3b);
  return lista[Math.floor(ppHashCarita(i, sal) * lista.length) % lista.length];
}

/* ---------- dibujo: todo alrededor de (0, 0) y en radios r de la cara ---------- */
const PP_CARA_TINTA = '#3a1a1a';
function ppCaraTrazo(c, r, grosor = 0.1, tinta = PP_CARA_TINTA) { c.lineWidth = Math.max(2, r * grosor); c.strokeStyle = tinta; c.lineCap = 'round'; c.lineJoin = 'round'; }
function ppCaraArco(c, x, y, radio, desde, hasta) { c.beginPath(); c.arc(x, y, radio, Math.PI * desde, Math.PI * hasta); c.stroke(); }
function ppCaraLinea(c, puntos) { c.beginPath(); puntos.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
function ppCaraDisco(c, x, y, rx, ry, color) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = color; c.fill(); }

// un ojo en (x, 0): `lado` es -1 (izquierdo) o 1; `abre` es el parpadeo (1 abierto, 0 cerrado); `tinta`, el color del trazo
const PP_CARA_OJOS = Object.freeze({
  punto: (c, x, r, lado, abre, tinta) => ppCaritaOjo(c, x, 0, r * 0.2, abre, tinta),
  feliz: (c, x, r, lado, abre, tinta) => { ppCaraTrazo(c, r, 0.1, tinta); ppCaraArco(c, x, r * 0.06, r * 0.16, 1.1, 1.9); },
  dormido: (c, x, r, lado, abre, tinta) => { ppCaraTrazo(c, r, 0.09, tinta); ppCaraArco(c, x, -r * 0.04, r * 0.15, 0.1, 0.9); },
  apretado: (c, x, r, lado, abre, tinta) => { ppCaraTrazo(c, r, 0.1, tinta); ppCaraLinea(c, [[x + lado * r * 0.15, -r * 0.13], [x - lado * r * 0.1, 0], [x + lado * r * 0.15, r * 0.13]]); },   // «> <»: la punta mira a la nariz
  guino: (c, x, r, lado, abre, tinta) => (lado < 0 ? PP_CARA_OJOS.punto(c, x, r, lado, abre, tinta) : PP_CARA_OJOS.feliz(c, x, r, lado, abre, tinta)),
  grande: (c, x, r, lado, abre, tinta) => {
    ppCaritaOjo(c, x, 0, r * 0.3, abre, tinta);
    if (abre <= 0.5) return;
    if (tinta === PP_CARA_TINTA) ppCaraDisco(c, x + r * 0.08, r * 0.1, r * 0.06, r * 0.06, '#fff');
    else ppCaraDisco(c, x + r * 0.02, r * 0.03, r * 0.12, r * 0.12, PP_CARA_TINTA);   // ojo claro: pupila oscura, para que se lea
  },
  redondo: (c, x, r, lado, abre, tinta) => { ppCaraDisco(c, x, 0, r * 0.2, r * 0.2, '#fff'); ppCaraTrazo(c, r, 0.07, tinta); c.stroke(); ppCaraDisco(c, x, 0, r * 0.08, r * 0.08, PP_CARA_TINTA); },   // la pupila, oscura siempre: va sobre el blanco del ojo
  espiral: (c, x, r, lado, abre, tinta) => {
    ppCaraTrazo(c, r, 0.07, tinta); c.beginPath();
    for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 3.5, d = r * 0.2 * k / 24; c.lineTo(x + Math.cos(a) * d, Math.sin(a) * d); }
    c.stroke();
  },
});
// la boca, centrada en (0, 0)
const PP_CARA_BOCAS = Object.freeze({
  sonrisa: (c, r, tinta) => { ppCaraTrazo(c, r, 0.1, tinta); ppCaraArco(c, 0, -r * 0.06, r * 0.2, 0.15, 0.85); },
  abierta: (c, r, tinta) => {
    c.beginPath(); c.arc(0, -r * 0.02, r * 0.2, 0, Math.PI); c.closePath(); c.fillStyle = tinta; c.fill();
    ppCaraDisco(c, 0, r * 0.11, r * 0.1, r * 0.06, '#ff7a9a');
  },
  o: (c, r, tinta) => ppCaraDisco(c, 0, r * 0.04, r * 0.09, r * 0.11, tinta),
  lengua: (c, r, tinta) => {
    PP_CARA_BOCAS.sonrisa(c, r, tinta);
    c.beginPath(); c.arc(r * 0.06, r * 0.12, r * 0.09, 0, Math.PI); c.closePath(); c.fillStyle = '#ff7a9a'; c.fill(); ppCaraTrazo(c, r, 0.05, tinta); c.stroke();
  },
  gato: (c, r, tinta) => { ppCaraTrazo(c, r, 0.09, tinta); ppCaraArco(c, -r * 0.1, 0, r * 0.1, 0, 1); ppCaraArco(c, r * 0.1, 0, r * 0.1, 0, 1); },
  linea: (c, r, tinta) => { ppCaraTrazo(c, r, 0.09, tinta); ppCaraLinea(c, [[-r * 0.1, r * 0.06], [r * 0.1, r * 0.06]]); },
  onda: (c, r, tinta) => { ppCaraTrazo(c, r, 0.08, tinta); ppCaraLinea(c, [[-r * 0.2, r * 0.08], [-r * 0.1, 0], [0, r * 0.08], [r * 0.1, 0], [r * 0.2, r * 0.08]]); },
  punto: (c, r, tinta) => ppCaraDisco(c, 0, r * 0.06, r * 0.07, r * 0.05, tinta),
  puchero: (c, r, tinta) => { ppCaraTrazo(c, r, 0.1, tinta); ppCaraArco(c, 0, r * 0.2, r * 0.14, 1.2, 1.8); },
  beso: (c, r, tinta) => { ppCaraTrazo(c, r, 0.08, tinta); ppCaraArco(c, 0, 0, r * 0.06, 1.5, 2.5); ppCaraArco(c, 0, r * 0.12, r * 0.06, 1.5, 2.5); },
});
// k va de 0 a 1 en bucle (lo que sube y se desvanece)
const PP_CARA_EXTRAS = Object.freeze({
  z: (c, r, k, tinta) => ppCaritaZ(c, r, k),
  rubor: (c, r, k, tinta) => { ppCaraDisco(c, -r * 0.62, r * 0.22, r * 0.26, r * 0.16, 'rgba(255,90,130,0.5)'); ppCaraDisco(c, r * 0.62, r * 0.22, r * 0.26, r * 0.16, 'rgba(255,90,130,0.5)'); },
  brillo: (c, r, k, tinta) => {
    const s = r * 0.14 * (0.6 + 0.4 * Math.sin(k * Math.PI * 2)), x = r * 0.7, y = -r * 0.55;
    c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.3, y - s * 0.3); c.lineTo(x + s, y); c.lineTo(x + s * 0.3, y + s * 0.3);
    c.lineTo(x, y + s); c.lineTo(x - s * 0.3, y + s * 0.3); c.lineTo(x - s, y); c.lineTo(x - s * 0.3, y - s * 0.3); c.closePath(); c.fillStyle = '#fff'; c.fill();
  },
  gota: (c, r, k, tinta) => {
    const x = r * 0.72, y = -r * 0.3, s = r * 0.12;
    c.beginPath(); c.moveTo(x, y - s * 1.6); c.quadraticCurveTo(x + s * 1.3, y + s * 0.4, x, y + s); c.quadraticCurveTo(x - s * 1.3, y + s * 0.4, x, y - s * 1.6);
    c.fillStyle = '#9adfff'; c.fill(); ppCaraTrazo(c, r, 0.05, tinta); c.stroke();
  },
  pompa: (c, r, k, tinta) => {
    const s = r * (0.1 + 0.14 * (0.5 + 0.5 * Math.sin(k * Math.PI * 2)));
    c.beginPath(); c.arc(r * 0.3 + s, r * 0.34, s, 0, Math.PI * 2); c.fillStyle = 'rgba(225,246,255,0.92)'; c.fill(); ppCaraTrazo(c, r, 0.05, tinta); c.stroke();
  },
  nota: (c, r, k, tinta) => {
    const x = r * 0.6 + k * r * 0.15, y = -r * 0.3 - k * r * 0.5, s = r * 0.1;
    c.save(); c.globalAlpha = 1 - k; ppCaraDisco(c, x, y, s, s * 0.8, tinta);
    ppCaraTrazo(c, r, 0.06, tinta); ppCaraLinea(c, [[x + s * 0.8, y], [x + s * 0.8, y - s * 2.6], [x + s * 2, y - s * 2]]); c.restore();
  },
});
// la cara `nombre` (de PP_CARA_PARTES) en (cx, cy) con radio r; abre = parpadeo; t = segundos; i = su burbuja (desfasa los extras);
// `tinta`, el color de los trazos (claro sobre el botón pulsado, que es oscuro)
function ppPintaCaraVariada(c, cx, cy, r, nombre, abre, t, i = 0, tinta = PP_CARA_TINTA) {
  const p = PP_CARA_PARTES[nombre];
  if (p) ppPintaCaraPartes(c, cx, cy, r, p, abre, t, i, tinta);
}
// una cara dada por sus partes p = { ojos, boca, extra }: `tablas` da cada trazo por su nombre (las de siempre o, con un pop de la
// biblioteca, las suyas además: js/comun/pops/pops-caras.js); los trazos reciben también t para los que se mueven solos
const PP_CARA_TABLAS = Object.freeze({ ojo: k => PP_CARA_OJOS[k], boca: k => PP_CARA_BOCAS[k], extra: k => PP_CARA_EXTRAS[k] });
function ppPintaCaraPartes(c, cx, cy, r, p, abre, t, i, tinta, tablas = PP_CARA_TABLAS) {
  const k = (((t * PP_CARITA.zPorSegundo + ppHashCarita(i, 0x3c)) % 1) + 1) % 1;
  c.save(); c.translate(cx + (p.tiembla ? Math.sin(t * 40) * r * 0.025 : 0), cy);   // tiembla: la que tirita de frío
  ppCaritaColoretes(c, r);
  c.save(); c.translate(0, -r * 0.08);
  for (const lado of [-1, 1]) tablas.ojo(p.ojos)(c, lado * r * 0.36, r, lado, abre, tinta, t);
  c.restore();
  c.save(); c.translate(0, r * 0.2); tablas.boca(p.boca)(c, r, tinta, t); c.restore();
  if (p.extra) tablas.extra(p.extra)(c, r, k, tinta);
  c.restore();
}

;
// Fans of Pop · Los trazos nuevos de las CARAS TEMÁTICAS de los pops de la biblioteca (tarea 708, ADR 422): ojos de planeta que tiritan,
// de diamante, de flor, de píxel; bocas que tiritan o se relamen; vaho, copos, sudor, gafas de sol, pétalos, corona… Se suman a los de
// siempre (js/comun/dibujo/caritas-variadas.js) y se buscan primero aquí. Qué caras lleva cada pop: pops-caras-temas.js. Solo dibujo.
'use strict';
const PP_POPS_TRAZOS = (() => {
  const disco = (c, x, y, rx, ry, color) => ppCaraDisco(c, x, y, rx, ry, color);
  const trazo = (c, r, g, tinta) => ppCaraTrazo(c, r, g, tinta);
  function estrella5(c, x, y, R, rIn, relleno, borde) {
    c.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? rIn : R; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    c.closePath(); c.fillStyle = relleno; c.fill();
    if (borde) { c.lineWidth = Math.max(1.5, R * 0.18); c.strokeStyle = borde; c.stroke(); }
  }
  const tirita = t => Math.sin(t * 40);

  const OJOS = {
    // el planeta con su anillo, que tirita (Pepins: «ojos de planeta con frío»)
    planeta: (c, x, r, lado, abre, tinta, t = 0) => {
      const d = tirita(t) * r * 0.02;
      disco(c, x + d, 0, r * 0.19, r * 0.19, '#8fd3ff'); trazo(c, r, 0.06, tinta); c.stroke();
      disco(c, x + d - r * 0.05, -r * 0.06, r * 0.06, r * 0.06, '#fff');
      c.save(); c.translate(x + d, 0); c.rotate(-0.35); c.beginPath(); c.ellipse(0, 0, r * 0.32, r * 0.09, 0, Math.PI * 0.05, Math.PI * 0.95);
      c.lineWidth = r * 0.06; c.strokeStyle = '#ffd86b'; c.stroke(); c.restore();
    },
    estrella: (c, x, r, lado, abre, tinta) => estrella5(c, x, 0, r * 0.22, r * 0.1, '#ffd23f', tinta),
    diamante: (c, x, r, lado, abre, tinta, t = 0) => {
      const s = r * 0.2; c.beginPath(); c.moveTo(x, -s); c.lineTo(x + s * 0.8, 0); c.lineTo(x, s); c.lineTo(x - s * 0.8, 0); c.closePath();
      c.fillStyle = '#7ff0e6'; c.fill(); trazo(c, r, 0.06, tinta); c.stroke();
      disco(c, x - s * 0.25, -s * 0.3, s * 0.18, s * 0.18, 'rgba(255,255,255,' + (0.6 + 0.4 * Math.sin(t * 5 + lado)) + ')');
    },
    corazon: (c, x, r) => {
      const s = r * 0.12; c.beginPath(); c.moveTo(x, s * 1.2);
      c.bezierCurveTo(x - s * 2, -s * 0.2, x - s * 0.8, -s * 1.6, x, -s * 0.4); c.bezierCurveTo(x + s * 0.8, -s * 1.6, x + s * 2, -s * 0.2, x, s * 1.2);
      c.fillStyle = '#ff5c8a'; c.fill();
    },
    // con ceja de escarcha
    escarcha: (c, x, r, lado, abre, tinta) => { ppCaritaOjo(c, x, 0, r * 0.2, abre, tinta); trazo(c, r, 0.06, '#bfe9ff'); ppCaraLinea(c, [[x - r * 0.17, -r * 0.27], [x + r * 0.17, -r * 0.3]]); },
    flor: (c, x, r, lado, abre, tinta, t = 0) => {
      c.save(); c.translate(x, 0); c.rotate(t * 0.8 * lado);
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; disco(c, Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12, r * 0.09, r * 0.09, '#ffb3d1'); }
      c.restore(); disco(c, x, 0, r * 0.08, r * 0.08, '#ffcf3f');
    },
    pixel: (c, x, r, lado, abre, tinta) => { const s = r * 0.18, h = s * Math.max(0.2, abre); c.fillStyle = tinta; c.fillRect(x - s / 2, -h / 2, s, h); },
    equis: (c, x, r, lado, abre, tinta) => { const s = r * 0.12; trazo(c, r, 0.09, tinta); ppCaraLinea(c, [[x - s, -s], [x + s, s]]); ppCaraLinea(c, [[x + s, -s], [x - s, s]]); },
    gafotas: (c, x, r, lado, abre, tinta) => { ppCaritaOjo(c, x, 0, r * 0.15, abre, tinta); trazo(c, r, 0.05, tinta); c.beginPath(); c.arc(x, 0, r * 0.22, 0, Math.PI * 2); c.stroke(); },
  };
  const BOCAS = {
    tirita: (c, r, tinta, t = 0) => {
      const o = tirita(t) > 0 ? r * 0.03 : 0;
      c.beginPath(); c.roundRect(-r * 0.2, -r * 0.02 + o, r * 0.4, r * 0.16, r * 0.04); c.fillStyle = '#fff'; c.fill(); trazo(c, r, 0.05, tinta); c.stroke();
      ppCaraLinea(c, [[-r * 0.2, r * 0.06 + o], [-r * 0.1, o], [0, r * 0.12 + o], [r * 0.1, o], [r * 0.2, r * 0.06 + o]]);
    },
    inflada: (c, r, tinta) => {
      disco(c, -r * 0.55, r * 0.05, r * 0.22, r * 0.2, 'rgba(255,120,150,.55)'); disco(c, r * 0.55, r * 0.05, r * 0.22, r * 0.2, 'rgba(255,120,150,.55)');
      PP_CARA_BOCAS.punto(c, r, tinta);
    },
    dientes: (c, r, tinta) => { c.beginPath(); c.arc(0, -r * 0.02, r * 0.22, 0, Math.PI); c.closePath(); c.fillStyle = '#fff'; c.fill(); trazo(c, r, 0.06, tinta); c.stroke(); },
    // se relame: la lengua asoma por un lado y va y viene
    relame: (c, r, tinta, t = 0) => {
      PP_CARA_BOCAS.sonrisa(c, r, tinta);
      const x = r * (0.1 + 0.06 * Math.sin(t * 3));
      c.beginPath(); c.arc(x, r * 0.1, r * 0.08, 0, Math.PI); c.closePath(); c.fillStyle = '#ff7a9a'; c.fill();
    },
    pixel: (c, r, tinta) => { c.fillStyle = tinta; const s = r * 0.08; for (const [x, y] of [[-2, 0], [-1, 1], [0, 1], [1, 1], [2, 0]]) c.fillRect(x * s - s / 2, y * s - s / 2, s, s); },
  };
  const EXTRAS = {
    vaho: (c, r, k) => {
      c.save(); c.globalAlpha = 0.8 * (1 - k);
      for (let j = 0; j < 3; j++) disco(c, r * (0.25 + k * 0.5) + j * r * 0.1, r * (0.3 - k * 0.2) - j * r * 0.06, r * (0.08 + j * 0.03), r * (0.07 + j * 0.03), '#ffffff');
      c.restore();
    },
    copo: (c, r, k) => {
      c.save(); c.translate(-r * 0.62, r * 0.25); c.rotate(k * Math.PI); c.lineWidth = r * 0.04; c.strokeStyle = '#ffffff';
      for (let j = 0; j < 3; j++) { c.rotate(Math.PI / 3); ppCaraLinea(c, [[-r * 0.12, 0], [r * 0.12, 0]]); }
      c.restore();
    },
    narizroja: (c, r) => disco(c, 0, r * 0.08, r * 0.08, r * 0.07, '#ff5b5b'),
    sudor: (c, r, k, tinta) => { c.save(); c.translate(0, k * r * 0.2); c.globalAlpha = 1 - k * 0.6; PP_CARA_EXTRAS.gota(c, r, 0, tinta); c.restore(); },
    gafas: (c, r) => {
      c.save(); c.translate(0, -r * 0.08);
      for (const l of [-1, 1]) {
        c.beginPath(); c.roundRect(l * r * 0.36 - r * 0.2, -r * 0.13, r * 0.4, r * 0.26, r * 0.1); c.fillStyle = '#2b1e2e'; c.fill();
        disco(c, l * r * 0.36 - r * 0.08, -r * 0.05, r * 0.05, r * 0.03, 'rgba(255,255,255,.8)');
      }
      trazo(c, r, 0.06, '#2b1e2e'); ppCaraLinea(c, [[-r * 0.16, -r * 0.05], [r * 0.16, -r * 0.05]]); c.restore();
    },
    salpicon: (c, r, k) => {
      for (let j = 0; j < 4; j++) {
        const a = -Math.PI * (0.15 + j * 0.23), d = r * (0.75 + k * 0.35);
        c.save(); c.globalAlpha = 1 - k; disco(c, Math.cos(a) * d, Math.sin(a) * d * 0.8, r * 0.06, r * 0.08, '#8fe3ff'); c.restore();
      }
    },
    destellos: (c, r, k) => {
      for (let j = 0; j < 3; j++) {
        const f = (k + j / 3) % 1;
        c.save(); c.globalAlpha = Math.sin(f * Math.PI); estrella5(c, [-0.75, 0.75, 0.6][j] * r, [-0.5, -0.55, 0.45][j] * r, r * 0.1, r * 0.04, '#ffffff'); c.restore();
      }
    },
    eco: (c, r, k, tinta) => {
      c.save(); c.globalAlpha = 1 - k; c.fillStyle = tinta; c.font = '900 ' + (r * (0.3 + k * 0.2)) + 'px system-ui'; c.textAlign = 'center';
      c.fillText('!', r * 0.7, -r * 0.4 - k * r * 0.3); c.restore();
    },
    virutas: (c, r) => {
      const v = [[-0.62, 0.18, 0.5, '#ff6fa8'], [-0.5, 0.32, -0.4, '#7fd6ff'], [0.55, 0.2, -0.6, '#ffd23f'], [0.66, 0.34, 0.3, '#8be08b']];
      for (const [x, y, a, col] of v) { c.save(); c.translate(x * r, y * r); c.rotate(a); c.fillStyle = col; c.fillRect(-r * 0.07, -r * 0.025, r * 0.14, r * 0.05); c.restore(); }
    },
    petalo: (c, r, k) => {
      c.save(); c.globalAlpha = 1 - k; c.translate(r * (0.55 - k * 0.2), -r * 0.6 + k * r * 0.9); c.rotate(k * 4);
      disco(c, 0, 0, r * 0.1, r * 0.06, '#ffb3d1'); c.restore();
    },
    corona: (c, r) => {
      const y = -r * 0.62, s = r * 0.16; c.beginPath(); c.moveTo(-s * 1.4, y + s); c.lineTo(-s * 1.4, y - s * 0.3); c.lineTo(-s * 0.7, y + s * 0.3);
      c.lineTo(0, y - s * 0.6); c.lineTo(s * 0.7, y + s * 0.3); c.lineTo(s * 1.4, y - s * 0.3); c.lineTo(s * 1.4, y + s); c.closePath();
      c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = Math.max(1.5, r * 0.04); c.strokeStyle = '#b8860b'; c.stroke();
    },
    antenas: (c, r, k) => {
      const b = Math.sin(k * Math.PI * 2) * r * 0.04;
      for (const l of [-1, 1]) {
        c.lineWidth = Math.max(1.5, r * 0.05); c.strokeStyle = '#7be08f'; ppCaraLinea(c, [[l * r * 0.2, -r * 0.5], [l * r * 0.32 + b, -r * 0.8]]);
        disco(c, l * r * 0.32 + b, -r * 0.82, r * 0.07, r * 0.07, '#ffe066');
      }
    },
    chispa: (c, r, k) => {
      c.save(); c.globalAlpha = 1 - k; c.fillStyle = '#ffffff'; const s = r * 0.08;
      for (const [x, y] of [[0.7, -0.5], [-0.72, -0.45], [0.62, 0.42]]) c.fillRect(x * r - s / 2, y * r - s / 2 - k * r * 0.2, s, s);
      c.restore();
    },
  };
  // las tablas para ppPintaCaraPartes (js/comun/dibujo/caritas-variadas.js): primero los trazos de aquí, si no, los de siempre
  const tablas = Object.freeze({
    ojo: k => OJOS[k] || PP_CARA_OJOS[k],
    boca: k => BOCAS[k] || PP_CARA_BOCAS[k],
    extra: k => EXTRAS[k] || PP_CARA_EXTRAS[k],
  });
  const nombres = Object.freeze({ ojos: Object.keys(OJOS), bocas: Object.keys(BOCAS), extras: Object.keys(EXTRAS) });
  return Object.freeze({ tablas, nombres });
})();

;
// Fans of Pop · Qué CARAS lleva cada pop de la biblioteca (tarea 708, ADR 422; Pepins: «muchísimas y temáticas de cada mundo, como ojos
// de planeta con frío en mundos fríos»). Cada pop tiene un tema con 4 caras propias en reposo y 4 pulsado, que salen el doble de veces
// que las de siempre (PP_CARAS, js/comun/dibujo/caritas-variadas.js). Una cara es { ojos, boca, extra, tiembla }; los trazos nuevos, en
// pops-caras.js. Dominio puro: sin reloj ni azar (la elección sale de la casilla y del nivel).
'use strict';
const PP_POPS_CARAS = (() => {
  const c = (ojos, boca, extra = null, tiembla = false) => Object.freeze({ ojos, boca, extra, tiembla });
  const TEMAS = {
    dulce: { reposo: [c('corazon', 'relame', 'virutas'), c('estrella', 'lengua', 'rubor'), c('feliz', 'relame'), c('grande', 'gato', 'virutas')],
      pulsada: [c('apretado', 'inflada'), c('corazon', 'beso'), c('dormido', 'relame', 'z'), c('espiral', 'lengua', 'virutas')] },
    agua: { reposo: [c('punto', 'sonrisa', 'gafas'), c('estrella', 'abierta'), c('guino', 'gato', 'salpicon'), c('grande', 'o', 'pompa')],
      pulsada: [c('apretado', 'inflada'), c('redondo', 'o', 'salpicon'), c('dormido', 'punto', 'pompa'), c('espiral', 'onda')] },
    frio: { reposo: [c('planeta', 'tirita', null, true), c('punto', 'sonrisa', 'narizroja'), c('feliz', 'o', 'vaho'), c('escarcha', 'gato', 'copo')],
      pulsada: [c('apretado', 'o', 'vaho'), c('dormido', 'tirita', null, true), c('escarcha', 'linea', 'copo'), c('planeta', 'onda', 'narizroja', true)] },
    espacio: { reposo: [c('planeta', 'o'), c('estrella', 'abierta', 'destellos'), c('grande', 'sonrisa', 'antenas'), c('estrella', 'gato', 'antenas')],
      pulsada: [c('espiral', 'onda', 'destellos'), c('planeta', 'tirita', null, true), c('redondo', 'o', 'antenas'), c('apretado', 'dientes', 'destellos')] },
    campo: { reposo: [c('flor', 'sonrisa', 'rubor'), c('feliz', 'gato', 'petalo'), c('punto', 'o', 'nota'), c('flor', 'abierta')],
      pulsada: [c('dormido', 'punto', 'petalo'), c('apretado', 'inflada', 'rubor'), c('flor', 'beso'), c('espiral', 'onda', 'petalo')] },
    calor: { reposo: [c('punto', 'sonrisa', 'gafas'), c('feliz', 'lengua', 'sudor'), c('corazon', 'abierta'), c('guino', 'gato', 'sudor')],
      pulsada: [c('apretado', 'dientes', 'sudor'), c('espiral', 'lengua', 'sudor'), c('dormido', 'o', 'z'), c('redondo', 'o', 'gota')] },
    brillo: { reposo: [c('diamante', 'sonrisa', 'destellos'), c('grande', 'abierta', 'brillo'), c('corazon', 'gato'), c('redondo', 'o', 'eco')],
      pulsada: [c('apretado', 'dientes', 'destellos'), c('diamante', 'o'), c('redondo', 'onda', 'gota'), c('feliz', 'abierta', 'eco')] },
    sabio: { reposo: [c('gafotas', 'sonrisa'), c('gafotas', 'o', 'nota'), c('punto', 'sonrisa', 'corona'), c('guino', 'gato', 'corona')],
      pulsada: [c('gafotas', 'linea', 'z'), c('dormido', 'punto', 'corona'), c('apretado', 'inflada'), c('gafotas', 'onda', 'gota')] },
    pixel: { reposo: [c('pixel', 'pixel'), c('pixel', 'sonrisa', 'chispa'), c('estrella', 'abierta', 'chispa'), c('guino', 'pixel')],
      pulsada: [c('equis', 'pixel'), c('equis', 'o', 'chispa'), c('espiral', 'onda', 'chispa'), c('apretado', 'pixel')] },
    fiesta: { reposo: [c('estrella', 'abierta', 'destellos'), c('feliz', 'lengua', 'nota'), c('corazon', 'sonrisa', 'virutas'), c('guino', 'gato', 'nota')],
      pulsada: [c('apretado', 'abierta', 'destellos'), c('espiral', 'onda'), c('feliz', 'abierta', 'nota'), c('redondo', 'o', 'virutas')] },
    // la Bola de Navidad y el Mundo de Nieve (tarea 857): nariz roja, copos, vaho y destellos de luces
    navidad: { reposo: [c('estrella', 'sonrisa', 'narizroja'), c('feliz', 'abierta', 'copo'), c('corazon', 'gato', 'destellos'), c('guino', 'lengua', 'rubor')],
      pulsada: [c('apretado', 'o', 'vaho'), c('dormido', 'punto', 'copo'), c('espiral', 'onda', 'destellos'), c('redondo', 'abierta', 'narizroja')] },
  };
  const POR_TEMA = {
    dulce: ['pasteleria', 'heladeria', 'macaron', 'helado'],
    agua: ['playa', 'mar', 'lago', 'cascada'],
    frio: ['aurora', 'cometa'],
    espacio: ['espacio', 'nebulosa', 'anillos', 'meteoritos', 'estacion', 'asteroides', 'agujeros', 'galaxia', 'estrellas', 'portal'],
    campo: ['boton', 'bosque', 'cerezos', 'prado', 'molinos', 'huerto', 'girasoles', 'lavanda', 'mirador', 'nubes', 'puente', 'colmena'],
    calor: ['desierto', 'volcan', 'selva'],
    brillo: ['cueva', 'tesoro'],
    sabio: ['biblioteca', 'castillo'],
    pixel: ['arcade'],
    fiesta: ['feria', 'juguetes', 'liso'],
    navidad: ['navidad'],
  };
  const TEMA_DE = Object.freeze(Object.fromEntries(Object.entries(POR_TEMA).flatMap(([t, ids]) => ids.map(id => [id, t]))));
  Object.values(TEMAS).forEach(Object.freeze);

  // un número de 0 a 1 fijo para (casilla, nivel, sal): el mismo reparto en cada fotograma
  function hash(i, semilla, sal) {
    let h = Math.imul((i | 0) + 0x9e37, 0x85ebca6b) ^ Math.imul((semilla | 0) + sal, 0xc2b2ae35);
    h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2d); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }

  // las piezas sueltas (ojos, bocas, extras) de un lado de la cara: las de las caras del tema y las de siempre de ese lado
  function piezas(propias, siempre) {
    const caras = [...(propias || []), ...siempre], sin = l => [...new Set(l)];
    return { ojos: sin(caras.map(k => k.ojos)), bocas: sin(caras.map(k => k.boca)), extras: [null, ...sin(caras.map(k => k.extra).filter(Boolean))] };
  }
  const toma = (lista, i, semilla, sal) => lista[Math.floor(hash(i, semilla, sal) * lista.length)];

  // la cara de la casilla i en el nivel `semilla` con el pop `id`: `estado` 'despierta' (levantada) o 'dormida' (pulsada).
  // Devuelve sus partes. Pepins (13-12-2026): «muy muy variadas y diferentes en cada pantalla»: un tercio, las del tema; otro, las de
  // siempre (PP_CARA_PARTES); y el resto, una cara nueva armada con ojos, boca y extra sueltos de esas mismas (cientos de mezclas por nivel)
  function elige(id, estado, i, semilla, base = PP_CARAS, partes = PP_CARA_PARTES) {
    const lado = estado === 'despierta' ? 'reposo' : 'pulsada', tema = TEMAS[TEMA_DE[id]], propias = tema && tema[lado];
    const siempre = base[estado === 'despierta' ? 'despierta' : 'dormida'].map(k => partes[k]);
    const dado = hash(i, semilla, 0x51);
    if (propias && dado < 1 / 3) return toma(propias, i, semilla, 0x2b);
    if (dado < 2 / 3) return toma(siempre, i, semilla, 0x77);
    const P = piezas(propias, siempre), ojos = toma(P.ojos, i, semilla, 0x13);
    return Object.freeze({ ojos, boca: toma(P.bocas, i, semilla, 0x29), extra: toma(P.extras, i, semilla, 0x3d), tiembla: ojos === 'planeta' });
  }

  return Object.freeze({ TEMAS: Object.freeze(TEMAS), TEMA_DE, elige });
})();

;
// Fans of Pop · Lo que pasa al REVENTAR con un pop de la biblioteca puesto (tarea 708, ADR 422): su sonido y el color de sus chispas,
// todo por código. Cada tema (pops-caras-temas.js) tiene su timbre (crema, «chof» de agua, crujido de hielo, «biu» de nave…) y cada pop
// lo afina a su altura, así dos pops del mismo tema no suenan igual. Solo ondas seno y triángulo, como el resto de sonidos de Pop.
// Lo llaman SFX.ppPopTablero (js/comun/dibujo/sonidos.js) y ppFxVida (js/comun/dibujo/efectos.js); sin pop puesto, todo sigue como siempre.
'use strict';
const PP_POPS_REVENTAR = (() => {
  // los colores de las chispas por tema: pastel y alegres, sin gris ni lila
  const COLORES = Object.freeze({
    dulce: ['#ffffff', '#ffb3d9', '#ff7fa8', '#fff0c2'], agua: ['#9fdcff', '#5fd4e0', '#ffffff', '#ffe39a'],
    frio: ['#ffffff', '#bfe9ff', '#8fd3ff'], espacio: ['#ffd86b', '#7ff0e6', '#ffb3d9', '#ffffff'],
    campo: ['#ffb3d1', '#a8f0c6', '#fff3a0', '#ffffff'], calor: ['#ff9a3c', '#ffd23f', '#ff5b5b', '#fff3a0'],
    brillo: ['#7ff0e6', '#ffffff', '#ffb3d9'], sabio: ['#ffd23f', '#fff0c2', '#9fdcff'],
    pixel: ['#ffe066', '#5fe0ff', '#8be08b', '#ff7fb0'], fiesta: ['#ff5b6b', '#ffd23f', '#ffffff', '#9fdcff'],
    navidad: ['#ff3b5c', '#3ec86a', '#ffffff', '#ffd23f'],
  });
  const ORO = '#ffd23f';

  // la altura propia de cada pop: entre 0,85 y 1,2 veces la del tema, fija por su nombre
  function afinado(id) {
    let h = 7;
    for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return 0.85 + (h % 36) / 100;
  }

  // un tono que se desliza de f0 a f1 en `dur` segundos, `cuando` después de ahora
  function tono(tipo, f0, f1, dur, cuando, vol) {
    const t = AC.currentTime + 0.005 + cuando, o = AC.createOscillator(), g = AC.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  // un soplo de ruido filtrado (agua, chisporroteo, página)
  function soplo(frec, dur, vol, cuando = 0) {
    if (!noiseBuf) return;
    const t = AC.currentTime + 0.005 + cuando, s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; fl.type = 'bandpass'; fl.frequency.value = frec; fl.Q.value = 1.5;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }

  // los timbres por tema: f es la frecuencia de la nota (ya afinada)
  const TIMBRES = Object.freeze({
    dulce: f => { tono('sine', f * 0.7, f * 0.45, 0.16, 0, 0.3); tono('sine', f * 1.4, f * 1.1, 0.05, 0.02, 0.06); },
    agua: f => { tono('sine', f * 1.4, f * 0.45, 0.12, 0, 0.28); tono('triangle', f * 2.2, f * 1.1, 0.05, 0.04, 0.08); soplo(2400, 0.05, 0.05, 0.02); },
    frio: f => { [0, 0.025, 0.05].forEach((d, k) => tono('triangle', f * (2.4 + k * 0.3), f * (2.2 + k * 0.3), 0.035, d, 0.07)); tono('sine', f * 0.9, f * 1.3, 0.06, 0, 0.15); },
    espacio: f => { tono('sine', f * 2.4, f * 0.6, 0.16, 0, 0.22); tono('triangle', f * 3, f * 1.2, 0.1, 0.02, 0.05); },
    campo: f => { tono('triangle', f * 1.6, f * 2.4, 0.05, 0, 0.16); tono('triangle', f * 2.4, f * 1.8, 0.06, 0.05, 0.12); },
    calor: f => { tono('sine', f * 0.6, f * 1.5, 0.08, 0, 0.28); soplo(5200, 0.09, 0.06, 0.01); },
    brillo: f => [1, 2.76, 5.4].forEach((m, k) => tono('sine', f * 1.5 * m, f * 1.5 * m * 0.995, 0.4 - k * 0.1, 0, 0.11 / (k + 1))),
    sabio: f => { soplo(1800, 0.07, 0.07); tono('sine', f * 0.8, f * 1.2, 0.09, 0.02, 0.22); },
    pixel: f => [1, 1.5, 2].forEach((m, k) => tono('triangle', f * m, f * m, 0.03, k * 0.03, 0.14)),
    fiesta: f => { tono('triangle', f * 0.9, f * 2.1, 0.1, 0, 0.18); tono('sine', f * 0.6, f * 1.6, 0.08, 0.03, 0.2); },
    // navideño (Pepins, 23-12-2026, «campanita suave»; antes cascabeles agudos que sonaban a grillo): un pop blandito y una campanita que canta la nota
    navidad: (f, d = 0) => { tono('sine', f * 0.7, f * 0.45, 0.1, d, 0.2); tono('sine', f, f, 0.45, d, 0.22); tono('sine', f * 2, f * 2, 0.25, d, 0.05); },
  });
  const temaDe = id => PP_POPS_CARAS.TEMA_DE[id];

  // el nombre de cada sonido, para elegirlo en la pestaña Pops (tarea 863)
  const NOMBRES = Object.freeze({ dulce: 'Dulce', agua: 'Burbuja', frio: 'Cristal', espacio: 'Espacial', campo: 'Pradera', calor: 'Volcán',
    brillo: 'Campanita', sabio: 'Libro', pixel: 'Píxel', fiesta: 'Fiesta', navidad: 'Cascabel' });

  // el sonido del nivel que se juega, si su estilo trae uno propio (el Mundo de Nieve, `sonido` en js/comun/mundos/estilo-mundo.js); manda sobre el del pop
  function temaDelNivel() {
    const jugando = typeof PP_PANT !== 'undefined' && PP_PANT.actual === 'sala' && PP_P && PP_P.T;
    const tema = jugando ? ppEstiloDeTablero(PP_P.T).sonido : null;
    return TIMBRES[tema] ? tema : null;
  }
  // el tema que suena: el del pop prestado de la portada (tarea 850: suena como él), si no el sonido elegido (863), si no el del pop puesto
  function temaAhora(id) {
    const elegido = PP_POPS_JUEGO.sonido();
    if (PP_POPS_JUEGO.prestadoAhora() || !TIMBRES[elegido]) return id && temaDe(id);
    return elegido;
  }
  // en el Mundo de Nieve cada toque canta el trocito siguiente del villancico de su nivel (Pepins, 23-12-2026: de una en una no se reconocía) (Pepins, 16-12-2026: «según vas pulsando suene la melodía»;
  // «lo repartimos por los niveles del evento»). Seis, todos de dominio público y en versión nuestra (solo la melodía, por código): «Jingle Bells»
  // (Pierpont, 1857), «Shchedryk» (Leontóvich, 1916: la de «Carol of the Bells», sin el arreglo de 1936), «Deck the Halls» (galés, popular),
  // «We Wish You a Merry Christmas» (inglés, popular), «Noche de paz» (Gruber, 1818) y «Joy to the World» (Mason, 1839). Nivel 1 el primero,
  // nivel 7 otra vez el primero. Las notas, en veces el do de base (520 Hz); _ las de la octava de abajo, 2 las de arriba
  const [SOL_, LA_, SIB_, SI_, DO, RE, MIB, MI, FA, SOL, LA, SI, DO2, RE2, MI2, FA2] =
    [3 / 4, 5 / 6, 9 / 10, 15 / 16, 1, 9 / 8, 6 / 5, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8, 2, 9 / 4, 5 / 2, 8 / 3];
  const VILLANCICOS = Object.freeze([
    [MI, MI, MI, MI, MI, MI, MI, SOL, DO, RE, MI, FA, FA, FA, FA, FA, MI, MI, MI, MI, MI, RE, RE, MI, RE, SOL,
      MI, MI, MI, MI, MI, MI, MI, SOL, DO, RE, MI, FA, FA, FA, FA, FA, MI, MI, MI, SOL, SOL, FA, RE, DO],
    [...[1, 2, 3, 4].flatMap(() => [SIB_, LA_, SIB_, SOL_]), ...[1, 2].flatMap(() => [RE, DO, RE, SIB_]), FA, MIB, RE, DO, SIB_, LA_, SIB_, SOL_],
    [...[1, 2].flatMap(() => [SOL, FA, MI, RE, DO, RE, MI, DO, RE, MI, FA, RE, MI, RE, DO, SI_, DO]),
      RE, MI, FA, RE, MI, FA, SOL, RE, MI, FA, SOL, LA, SI, DO2, SI, LA, SOL, SOL, FA, MI, RE, DO, RE, MI, DO, LA, LA, LA, LA, SOL, FA, MI, RE, DO],
    [SOL_, DO, DO, RE, DO, SI_, LA_, LA_, LA_, RE, RE, MI, RE, DO, SI_, SOL_, SOL_, MI, MI, FA, MI, RE, DO, LA_, SOL_, SOL_, LA_, RE, SI_, DO],
    [SOL, LA, SOL, MI, SOL, LA, SOL, MI, RE2, RE2, SI, DO2, DO2, SOL, LA, LA, DO2, SI, LA, SOL, LA, SOL, MI, LA, LA, DO2, SI, LA, SOL, LA, SOL, MI,
      RE2, RE2, FA2, RE2, SI, DO2, MI2, DO2, SOL, MI, SOL, FA, RE, DO],
    [DO2, SI, LA, SOL, FA, MI, RE, DO, SOL, LA, LA, SI, SI, DO2, DO2, DO2, SI, LA, SOL, SOL, FA, MI, DO2, DO2, SI, LA, SOL, SOL, FA, MI],
  ].map(Object.freeze));
  // cuántas notas canta cada toque (Jingle Bells va de tres en tres; las demás, de cuatro), su separación, y el rato en que los demás pops
  // del mismo toque callan (efectos.js suelta uno cada 20 ms)
  const TROZO = Object.freeze([3, 4, 4, 4, 4, 4]), SEPARA = 0.15, MISMO_TOQUE = 0.3;
  let paso = 0, sonando = null, libre = 0;
  // la nota siguiente del villancico del nivel l (al cambiar de nivel, desde el principio)
  function siguienteNota(l) {
    const v = VILLANCICOS[((l || 1) - 1) % VILLANCICOS.length];
    if (sonando !== v) { sonando = v; paso = 0; }
    return v[paso++ % v.length];
  }
  function cantaTrozo(timbre, l) {
    const n = TROZO[((l || 1) - 1) % TROZO.length];
    for (let k = 0; k < n; k++) timbre(520 * siguienteNota(l), k * SEPARA);
    libre = AC.currentTime + MISMO_TOQUE;
  }
  // suena con la nota `nota` (multiplicador de la escala) el tema de ahora; false si no hay ninguno. Se afina con el pop que lleves (o,
  // sin pop, con el nombre del tema); en un nivel con sonido propio, su melodía
  function suena(nota) {
    const delNivel = temaDelNivel();
    if (delNivel) {
      if (AC && !sonidoApagado() && AC.currentTime >= libre) cantaTrozo(TIMBRES[delNivel], PP_P.T.d.l);
      return true;
    }
    const id = PP_POPS_JUEGO.delMomento(), tema = temaAhora(id), timbre = tema && TIMBRES[tema];
    if (!timbre) return false;
    if (AC && !sonidoApagado()) timbre(520 * nota * afinado(id || tema));
    return true;
  }
  // que se oiga un sonido al elegirlo
  function prueba(tema) {
    const alto = afinado(PP_POPS_JUEGO.delMomento() || tema);   // a la misma altura que sonará en el tablero
    if (AC && !sonidoApagado() && TIMBRES[tema]) [1, 1.25, 1.5].forEach((n, k) => setTimeout(() => TIMBRES[tema](520 * n * alto), k * 110));
  }

  // los colores de las chispas del pop puesto (null: los de siempre); el brillante lleva además chispas de oro
  function colores() {
    const id = PP_POPS_JUEGO.delMomento(), base = id && COLORES[temaDe(id)];
    if (!base) return null;
    return PP_POPS_JUEGO.brillante(id) ? [...base, ORO] : base;
  }

  return Object.freeze({ COLORES, TIMBRES, NOMBRES, VILLANCICOS, afinado, suena, prueba, colores });
})();

;
// Fans of Pop · La BIBLIOTECA DE POPS en pantalla (tarea 708, ADR 422; Pepins: «muy bonito, cozy, kawaii, flocked»): la rejilla de los 44
// pops con su contador «N de 44», la barrita del cofre, las estrellas de maestría y el marco dorado. Sale en la pestaña «Pops» de la tienda
// y desde el perfil. Tocar uno que tienes te lo pone (y suena como él); uno que falta dice dónde se gana. Estilo en css/pops.css.
// Las ventanas de «¡Pop nuevo!», «¡Tu pop brilla!» y el cofre están en pops-ventanas.js.
'use strict';
const PP_POPS_VISTA = (() => {
  const R = PP_POPS_R, J = PP_POPS_JUEGO;
  const CLASICOS = { liso: 'Liso', boton: 'Botón', macaron: 'Macaron', helado: 'Helado' };
  const dato = id => PP_POPS.find(p => p.id === id);
  const ESPECIALES = { navidad: 'Bola de Navidad' };   // los de evento (tipo 'especial'), sin mundo
  const nombre = id => (CLASICOS[id] ? tr(CLASICOS[id]) : ESPECIALES[id] ? tr(ESPECIALES[id]) : tr(PP_MUNDOS[dato(id).mundo].nombre));
  const pista = id => (dato(id).tipo === 'especial' ? tr('Premio del Mundo de Nieve') : tr('Gana el mundo {n}', { n: dato(id).mundo + 1 }));

  // el pop `id` con una cara al azar de su tema en un lienzo de `lado` px (a doble resolución); `falta`: sin tenerlo, en sombra
  function pinta(cv, id, falta, k) {
    const c = cv.getContext('2d'), L = cv.width;
    c.clearRect(0, 0, L, L);
    if (!ppDibujaEn(c, R.sprite(id, 'arriba'), L / 2, L / 2, L * 0.92, true)) return;
    if (falta) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(214,140,170,0.9)'; c.fillRect(0, 0, L, L); c.globalCompositeOperation = 'source-over'; return; }
    const tinta = R.tintaClara(id, PP_POPS) ? '#ffeef3' : PP_CARA_TINTA;
    ppPintaCaraPartes(c, L / 2, L / 2 + L * 0.02, L * 0.3, PP_POPS_CARAS.elige(id, 'despierta', k, 7), 1, 0.4, k, tinta, PP_POPS_TRAZOS.tablas);
    if (J.brillante(id)) PP_POPS_BRILLO.pinta(c, L / 2, L / 2 + 4, L * 0.4, k, 1, 0.1, id);
  }
  function muestra(id, lado, falta = false, k = 0) {
    const cv = document.createElement('canvas'); cv.width = cv.height = lado * 2; cv.style.width = cv.style.height = lado + 'px';
    cv.className = 'pp-pop-dibujo'; cv.style.animationDelay = (-(k % 7) * 0.35) + 's';   // cada uno bota a su ritmo
    pinta(cv, id, falta, k);
    J.carga(id, ['arriba']).then(() => pinta(cv, id, falta, k));
    return cv;
  }

  // las 3 estrellas de maestría (llenas las ganadas)
  function estrellas(id) {
    const n = R.maestria(J.estado(), id, PP_CFG.pops.maestria);
    return `<span class="pp-pop-est">${[1, 2, 3].map(e => `<i class="${e <= n ? 'pp-on' : ''}"></i>`).join('')}</span>`;
  }

  function carta(id, k, repinta) {
    const E = J.estado(), tiene = !!E.tiene[id], puesto = E.puesta === id, oro = tiene && R.dorado(E, id, PP_CFG.pops.maestria);
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pp-pop-carta' + (tiene ? '' : ' pp-pop-falta') + (puesto ? ' pp-pop-puesto' : '') + (oro ? ' pp-pop-oro' : '');
    b.appendChild(muestra(id, 64, !tiene, k));
    b.insertAdjacentHTML('beforeend', `<span class="pp-pop-nombre">${ppEsc(nombre(id))}</span>${tiene ? estrellas(id) : `<small>${ppEsc(pista(id))}</small>`}${puesto ? `<b class="pp-pop-marca">${tr('Puesto')}</b>` : ''}`);
    b.onclick = () => {
      if (!tiene) { play('select'); ppFlota(pista(id), null, 'bajo', '#e0558f'); return; }
      if (!R.conArte(id)) { play('select'); ppFlota(tr('Su dibujo llega pronto'), null, 'bajo', '#e0558f'); return; }   // sin arte aún (`arte: false`)
      J.pon(id); play('ppPopTablero', k); repinta();
    };
    return b;
  }
  // «Uno por mundo»: sin pop puesto, cada mundo con el suyo de siempre
  function cartaMundo(repinta) {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pp-pop-carta pp-pop-mundo' + (J.estado().puesta ? '' : ' pp-pop-puesto');
    b.innerHTML = `<span class="pp-pop-mundos"><i></i><i></i><i></i></span><span class="pp-pop-nombre">${tr('Uno por mundo')}</span><small>${tr('Cada mundo con su skin')}</small>${J.estado().puesta ? '' : `<b class="pp-pop-marca">${tr('Puesto')}</b>`}`;
    b.onclick = () => { J.pon(null); play('select'); repinta(); };
    return b;
  }

  // la cabecera: «N de 44» con su barrita y cuánto falta para el siguiente cofre
  function cabecera() {
    const E = J.estado(), n = R.cuenta(E), cada = PP_CFG.pops.cofreCada, sinLiso = n.tiene - 1, hacia = sinLiso % cada;
    const listo = J.cofres() > 0;
    return `<div class="pp-pops-cab"><div class="pp-pops-cuenta"><b>${tr('{n} de {t}', { n: n.tiene, t: n.total })}</b>
      <span class="pp-pops-barra"><i style="width:${Math.round(n.tiene / n.total * 100)}%"></i></span></div>
      <div class="pp-pops-cofre${listo ? ' pp-listo' : ''}">${ppIcono('i-cofre', 30)}<span>${listo ? tr('¡Cofre listo!') : tr('Cofre: {n} de {t}', { n: hacia, t: cada })}</span></div></div>`;
  }

  // la fila «Sonido al hacer pop» (tarea 863): «El de tu pop» y un botón por sonido; los que aún no tienes, apagados y con borde de puntos. Tocar uno lo hace
  // sonar y lo pone
  function filaSonido(repinta) {
    const f = document.createElement('div'); f.className = 'pp-pops-sonido';
    f.innerHTML = `<b>${tr('Sonido al hacer pop')}</b>`;
    const fila = document.createElement('div'); fila.className = 'pp-pops-sonidos'; f.appendChild(fila);
    const tienes = J.sonidos(), elegido = J.sonido(), N = PP_POPS_REVENTAR.NOMBRES;
    const boton = (txt, clase, toca) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-pops-son ' + clase; b.textContent = txt;
      if (toca) b.onclick = toca; else b.disabled = true;
      fila.appendChild(b);
    };
    boton(tr('El de tu pop'), elegido ? '' : 'pp-puesto', () => { J.ponSonido(null); play('ppPopTablero', 2); repinta(); });
    Object.keys(N).forEach(t => {
      if (!tienes.includes(t)) return boton(tr(N[t]), 'pp-cerrado');
      boton(tr(N[t]), elegido === t ? 'pp-puesto' : '', () => { J.ponSonido(t); PP_POPS_REVENTAR.prueba(t); repinta(); });
    });
    return f;
  }

  // la biblioteca dentro de `caja`; `repinta` la vuelve a pintar entera (tras poner un pop o abrir el cofre)
  function pintaEn(caja, repinta) {
    caja.insertAdjacentHTML('beforeend', cabecera());
    const cofre = caja.querySelector('.pp-pops-cofre.pp-listo');
    if (cofre) cofre.onclick = () => PP_POPS_VENTANAS.cofre(repinta);
    caja.appendChild(filaSonido(repinta));
    const rej = document.createElement('div'); rej.className = 'pp-pops-rejilla';
    rej.appendChild(cartaMundo(repinta));
    PP_POPS.forEach((p, k) => rej.appendChild(carta(p.id, k, repinta)));
    caja.appendChild(rej);
    ppTutorial('popsBiblioteca');
  }

  // la pestaña «Pops» de la tienda (PP_TIENDA_PESTANAS, js/comun/tienda/tienda-venta.js)
  const tienda = (tarjeta, caja) => pintaEn(caja, () => ppTienda());

  // la biblioteca en su ventana (desde el perfil); VOLVER lleva a `vuelta`
  function ventana(vuelta) {
    const t = ppAbre(`<h2>${tr('Mis pops')}</h2>`, true); t.classList.add('pp-pops-ventana');
    const caja = document.createElement('div'); caja.className = 'pp-packs pp-pops-caja'; t.appendChild(caja);
    pintaEn(caja, () => ventana(vuelta));
    ppBotonVolver(t, () => { ppCierra(); if (vuelta) vuelta(); });
  }

  // el botón del perfil: «Mis pops N de 43»
  function botonPerfil(vuelta) {
    const n = R.cuenta(J.estado()), b = document.createElement('button'); b.type = 'button'; b.className = 'pp-btn2 pp-pops-boton';
    b.textContent = tr('Mis pops: {n} de {t}', { n: n.tiene, t: n.total });
    b.onclick = () => { play('select'); ventana(vuelta); };
    return b;
  }

  return Object.freeze({ nombre, muestra, tienda, ventana, botonPerfil });
})();

;
// Fans of Pop · Las VENTANAS de la biblioteca de pops (tarea 708, ADR 422): «¡Pop nuevo!» al volver al camino tras ganar un mundo,
// «¡Tu pop brilla!» con todas las estrellas de su camino y el cofre de cada 5 pops. Salen solas al llegar al camino (ppAlLlegarAlCamino,
// js/comun/pase/pase.js) y, al cerrarlas, el camino sigue con lo que tocara. Lola lo explica la primera vez (PP_TUTO.popNuevo).
'use strict';
const PP_POPS_VENTANAS = (() => {
  const R = PP_POPS_R, J = PP_POPS_JUEGO, V = () => PP_POPS_VISTA;
  const sigue = () => { ppCierra(); ppAlLlegarAlCamino(); };

  // un pop grande que bota, con su nombre
  function grande(id, k = 0) {
    const d = document.createElement('div'); d.className = 'pp-pop-grande';
    d.appendChild(V().muestra(id, 132, false, k));
    d.insertAdjacentHTML('beforeend', `<span class="pp-pop-nombre">${ppEsc(V().nombre(id))}</span>`);
    return d;
  }

  // ¡Pop nuevo! con uno (grande, «¡PONÉRMELO!») o varios (tocar uno para ponértelo)
  function nuevos(ids) {
    J.marcaVistos(ids, 'vistos');
    const varios = ids.length > 1;
    const t = ppAbre(`<h2>${varios ? tr('¡{n} pops nuevos!', { n: ids.length }) : tr('¡Pop nuevo!')}</h2>`);
    t.classList.add('pp-pops-nuevo');
    const fila = document.createElement('div'); fila.className = 'pp-pops-fila' + (varios ? ' pp-pops-varios' : '');
    ids.forEach((id, k) => {
      const g = grande(id, k);
      if (varios) { g.classList.add('pp-pop-elige'); g.onclick = () => { J.pon(id); play('ppPopTablero', k); sigue(); }; }
      fila.appendChild(g);
    });
    t.appendChild(fila);
    if (varios) t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Toca uno para ponértelo.')}</p>`);
    else t.appendChild(ppBoton(tr('¡PONÉRMELO!'), 'pp-btn', () => { J.pon(ids[0]); play('ppPopTablero', 3); sigue(); }));
    t.appendChild(ppBoton(tr('LUEGO'), 'pp-btn2', sigue));
    play('ppPremio'); ppVibra([20, 30, 20]);
    ppTutorial('popNuevo');
  }

  function brilla(ids) {
    J.marcaVistos(ids, 'brilloVisto');
    const t = ppAbre(`<h2>${tr('¡Tu pop brilla!')}</h2><p class="pp-sub">${tr('Todas las estrellas de su camino.')}</p>`);
    t.classList.add('pp-pops-nuevo');
    const fila = document.createElement('div'); fila.className = 'pp-pops-fila';
    ids.forEach((id, k) => fila.appendChild(grande(id, k)));
    t.appendChild(fila);
    t.appendChild(ppBoton(tr('¡QUÉ BONITO!'), 'pp-btn', sigue));
    play('ppPremio');
  }

  // el cofre de pops: su premio y ¡RECOGER!; `luego` repinta lo de debajo (la biblioteca) o sigue en el camino
  function cofre(luego = sigue) {
    const t = ppAbre(`<h2>${tr('¡Cofre de pops!')}</h2><div class="pp-cofre">${ppIcono('i-cofre', 96)}</div>
      <p class="pp-sub">${tr('Por cada {n} pops que consigues.', { n: PP_CFG.pops.cofreCada })}</p>${ppPremioCandyHtml(PP_CFG.pops.cofre, 34)}`);
    t.classList.add('pp-pops-nuevo');
    t.appendChild(ppBoton(tr('¡RECOGER!'), 'pp-btn', () => { if (J.abreCofre()) { play('ppPremio'); ppVibra([20, 30, 20]); } luego(); }));
  }

  // al llegar al camino: pone la biblioteca al día y enseña lo que haya (una ventana cada vez). Devuelve si abrió una
  function alLlegar() {
    if (!J.activo()) return false;
    J.alDia();
    const E = J.estado(), nuevosIds = R.porVer(E), brillos = R.brilloPorVer(E);
    if (nuevosIds.length) { nuevos(nuevosIds.slice(0, 6)); return true; }   // más de 6: el resto, la próxima vez
    if (brillos.length) { brilla(brillos); return true; }
    if (J.cofres() > 0) { cofre(); return true; }
    return false;
  }

  return Object.freeze({ alLlegar, cofre });
})();

;
// Fans of Pop · la CÁMARA de un tablero con zoom (dominio puro; sacada de la de la raid, tarea 448, para que también la use el tablero normal
// de los mundos grandes, tarea 152 nodo A15): las cuentas para mirar un tablero de burbujas por una ventana con zoom y arrastre.
// · cámara = { x, y, z }: (x, y) es el punto del tablero (en burbujas, con decimales) que queda en el centro de la ventana; z = píxeles por burbuja.
// · vista  = { x, y, w, h }: la ventana en píxeles de diseño. · zona = { x, y, lado }: el trozo del tablero que se puede mirar.
// Nada se cambia en el sitio: cada función devuelve una cámara nueva. Sin reloj, azar, DOM ni PP_CFG.
'use strict';
const PP_CAMARA = (() => {
  const entre = (v, a, b) => Math.min(b, Math.max(a, v));

  // el zoom más lejano: la zona entera cabe a lo ancho y a lo alto
  const zMin = (vista, zona) => Math.min(vista.w, vista.h) / zona.lado;
  // centra un eje: si la ventana ve más que la zona, al centro de la zona; si no, sin salirse
  function eje(c, medio, desde, lado) {
    if (medio * 2 >= lado) return desde + lado / 2;
    return entre(c, desde + medio, desde + lado - medio);
  }
  // deja la cámara dentro de lo permitido: zoom entre el más lejano y zMax, y sin enseñar nada de fuera de la zona si se puede evitar
  function limita(cam, vista, zona, zMax) {
    const z = entre(cam.z, zMin(vista, zona), Math.max(zMax, zMin(vista, zona)));
    return Object.freeze({
      x: eje(cam.x, vista.w / z / 2, zona.x, zona.lado),
      y: eje(cam.y, vista.h / z / 2, zona.y, zona.lado),
      z,
    });
  }
  // la cámara que enseña la zona entera
  const entera = (vista, zona) => Object.freeze({ x: zona.x + zona.lado / 2, y: zona.y + zona.lado / 2, z: zMin(vista, zona) });
  // arrastrar: el dedo se mueve (dx, dy) píxeles y el tablero le sigue
  const mueve = (cam, dx, dy) => Object.freeze({ x: cam.x - dx / cam.z, y: cam.y - dy / cam.z, z: cam.z });
  // del píxel (px, py) de la pantalla al punto del tablero (con decimales)
  function aTablero(cam, vista, px, py) {
    return [cam.x + (px - vista.x - vista.w / 2) / cam.z, cam.y + (py - vista.y - vista.h / 2) / cam.z];
  }
  // del punto del tablero al píxel de la pantalla
  function aPantalla(cam, vista, bx, by) {
    return [vista.x + vista.w / 2 + (bx - cam.x) * cam.z, vista.y + vista.h / 2 + (by - cam.y) * cam.z];
  }
  // la burbuja que hay bajo el píxel: [x, y] enteros, o null si cae fuera de la zona o de la ventana
  function celdaEn(cam, vista, zona, px, py) {
    if (px < vista.x || py < vista.y || px >= vista.x + vista.w || py >= vista.y + vista.h) return null;
    const [bx, by] = aTablero(cam, vista, px, py);
    const x = Math.floor(bx), y = Math.floor(by);
    if (x < zona.x || y < zona.y || x >= zona.x + zona.lado || y >= zona.y + zona.lado) return null;
    return [x, y];
  }
  // cambia el zoom a `z` dejando quieto el punto del tablero que hay bajo el píxel (px, py): acercar donde se toca o se pellizca
  function zoomEn(cam, vista, px, py, z) {
    const [bx, by] = aTablero(cam, vista, px, py);
    return Object.freeze({ x: bx - (px - vista.x - vista.w / 2) / z, y: by - (py - vista.y - vista.h / 2) / z, z });
  }
  // las burbujas a la vista, recortadas a la zona: { x0, y0, x1, y1 } con x1 e y1 sin incluir
  function visibles(cam, vista, zona) {
    const mw = vista.w / cam.z / 2, mh = vista.h / cam.z / 2;
    return Object.freeze({
      x0: entre(Math.floor(cam.x - mw), zona.x, zona.x + zona.lado),
      y0: entre(Math.floor(cam.y - mh), zona.y, zona.y + zona.lado),
      x1: entre(Math.ceil(cam.x + mw), zona.x, zona.x + zona.lado),
      y1: entre(Math.ceil(cam.y + mh), zona.y, zona.y + zona.lado),
    });
  }
  // un paso de una cámara a otra (k de 0 a 1), para los acercamientos animados
  const mezcla = (a, b, k) => Object.freeze({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z * Math.pow(b.z / a.z, k) });

  return Object.freeze({ zMin, limita, entera, mueve, aTablero, aPantalla, celdaEn, zoomEn, visibles, mezcla });
})();
if (typeof module !== 'undefined') module.exports = PP_CAMARA;

;
// Fans of Pop · los GESTOS sobre un tablero con zoom (aplicación; nacieron en la raid, tarea 448, y los comparte el tablero normal de los mundos grandes, tarea 152): convierte los dedos sobre el tablero en tres cosas: TOCAR (un dedo que baja y
// sube sin moverse apenas y pronto), ARRASTRAR (un dedo que se mueve) y PELLIZCAR (dos dedos que se juntan o se separan; el tablero sigue además
// al punto medio). Sin DOM ni reloj: la pantalla le pasa cada dedo con su número, su sitio en píxeles de diseño y la hora en ms.
// · `alAgarrar(x0, y0)`, opcional (la grúa de Pop): al empezar a arrastrar se le pregunta si ese dedo coge algo. Si devuelve
//   { mueve(x, y), suelta(), cancela() }, el arrastre es suyo y no mueve el tablero; un segundo dedo lo cancela.
// · crea({ alTocar(x, y), alArrastrar(dx, dy), alPellizcar(x, y, factor) }, { holgura, toqueMs }) → { abajo(id, x, y, t), mueve(id, x, y),
//   arriba(id, t), suelta(), dedos() }.
'use strict';
const PP_GESTOS = (() => {
  function crea({ alTocar, alArrastrar, alPellizcar, alAgarrar = null }, { holgura = 12, toqueMs = 450 } = {}) {
    let agarre = null;         // lo que lleva cogido el dedo del gesto (`alAgarrar`)
    const soltado = como => { const a = agarre; agarre = null; if (a) a[como](); };
    const dedos = new Map();   // id → { x, y }
    let gesto = null;          // el toque en curso: { id, x0, y0, t0, movido }
    const separa = () => { const [a, b] = [...dedos.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; };
    let antes = null;          // con dos dedos: la separación y el punto medio de la última vez

    function abajo(id, x, y, t) {
      dedos.set(id, { x, y });
      if (dedos.size === 1) gesto = { id, x0: x, y0: y, t0: t, movido: false };
      else { soltado('cancela'); if (gesto) gesto.movido = true; antes = dedos.size === 2 ? separa() : null; }   // con el segundo dedo ya no es un toque
    }
    function unDedo(d, x, y) {
      const dx = x - d.x, dy = y - d.y;
      if (gesto && !gesto.movido && Math.hypot(x - gesto.x0, y - gesto.y0) > holgura) {
        gesto.movido = true;
        agarre = alAgarrar && alAgarrar(gesto.x0, gesto.y0);
      }
      if (agarre) agarre.mueve(x, y);
      else if (!gesto || gesto.movido) alArrastrar(dx, dy);   // sin gesto: el dedo que queda tras un pellizco sigue arrastrando
      return !gesto || gesto.movido;   // mientras no se ha movido de verdad, el dedo no «gasta» su sitio (el arrastre empieza suave)
    }
    function dosDedos() {
      const ahora = separa();
      if (antes && antes.d > 0 && ahora.d > 0) { alArrastrar(ahora.mx - antes.mx, ahora.my - antes.my); alPellizcar(ahora.mx, ahora.my, ahora.d / antes.d); }
      antes = ahora;
    }
    function mueve(id, x, y) {
      const d = dedos.get(id);
      if (!d) return;
      if (dedos.size === 1) { if (unDedo(d, x, y)) { d.x = x; d.y = y; } return; }
      d.x = x; d.y = y;
      if (dedos.size === 2) dosDedos();
    }
    function arriba(id, t) {
      const estaba = dedos.delete(id);
      antes = null;
      if (!estaba || !gesto || gesto.id !== id) { if (!dedos.size) gesto = null; return; }
      const g = gesto;
      gesto = null;
      soltado('suelta');
      if (!g.movido && t - g.t0 <= toqueMs) alTocar(g.x0, g.y0);
    }
    function suelta() { soltado('cancela'); dedos.clear(); gesto = null; antes = null; }
    return Object.freeze({ abajo, mueve, arriba, suelta, dedos: () => dedos.size });
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_GESTOS;

;
// Fans of Pop · el ZOOM del tablero normal, sus reglas (dominio puro; tarea 152, nodo A15, boceto aprobado por Pepins el 03-12-2026:
// https://claude.ai/artifact/AKSZxnp1SShFrMV2x6MVLm). Los tableros de 7x7 o más (región 2) se miran por la ventana de siempre con zoom:
// al empezar se ven enteros, dos dedos acercan, uno arrastrando se mueve y un toque sin arrastrar hace pop. De cerca, cada burbuja
// mide como mucho CELDA_CERCA píxeles de pantalla. Las cuentas de la cámara son las de PP_CAMARA (js/comun/zoom/camara.js).
// · base = la geometría del tablero sin zoom ({ n, x, y, lado, celda }, ppGeomBase de js/comun/dibujo/pintar.js).
// Sin reloj, azar, DOM, PP_CFG ni estado: cada función devuelve algo nuevo.
'use strict';
const PP_ZOOM_REGLAS = (() => {
  const CAM = PP_CAMARA;   // js/comun/zoom/camara.js, cargado antes (en Node, con cargar-js)
  const LADO_MIN = 7;          // desde 7x7 hay zoom (tarea 571); los de 6x6 o menos se ven siempre enteros
  const CELDA_CERCA = 64;      // de cerca, la burbuja mide unos 64 píxeles de pantalla, como en el boceto
  const CELDA_LUPA = 50;       // con la lupa, unos 50: se ve medio tablero y se toca cómodo
  const MINI = 84, MARGEN = 10;   // el cuadrito que dice qué parte se ve: abajo a la derecha de la ventana
  const BORDE = 34;            // lo que asoma la bandeja alrededor de las burbujas (ppPintaTablero la pinta 34 más ancha)

  const usa = n => n >= LADO_MIN;
  const vista = base => ({ x: base.x, y: base.y, w: base.lado, h: base.lado });
  const zona = n => ({ x: 0, y: 0, lado: n });
  // el zoom más cercano, en píxeles de diseño por burbuja (escala = píxeles de pantalla por píxel de diseño); nunca menos que «entero»
  const zMax = (base, escala) => Math.max(base.celda, CELDA_CERCA / Math.max(escala, 0.01));
  const inicial = base => CAM.entera(vista(base), zona(base.n));
  const limita = (base, cam, escala) => CAM.limita(cam, vista(base), zona(base.n), zMax(base, escala));
  const arrastra = (base, cam, dx, dy, escala) => limita(base, CAM.mueve(cam, dx, dy), escala);
  const pellizca = (base, cam, px, py, factor, escala) => limita(base, CAM.zoomEn(cam, vista(base), px, py, cam.z * factor), escala);
  // la lupa (tarea 1085): sale cuando de lejos la burbuja mide menos de CELDA_COMODA píxeles de pantalla, y acerca desde el centro
  const CELDA_COMODA = 40;
  const quiereLupa = (base, escala) => base.celda * escala < CELDA_COMODA;
  const lupa = (base, cam, escala) => (acercado(base, cam) ? inicial(base)
    : pellizca(base, cam, base.x + base.lado / 2, base.y + base.lado / 2, CELDA_LUPA / (base.celda * Math.max(escala, 0.01)), escala));
  // la geometría con zoom: la misma forma que la base, con su esquina y su celda movidas
  function geom(base, cam) {
    const [x, y] = CAM.aPantalla(cam, vista(base), 0, 0);
    return { n: base.n, x, y, lado: base.n * cam.z, celda: cam.z };
  }
  const acercado = (base, cam) => cam.z > base.celda * 1.01;
  // lo que se recorta al pintar: la ventana y lo que asoma la bandeja
  const recorte = base => ({ x: base.x - BORDE, y: base.y - BORDE, w: base.lado + BORDE * 2, h: base.lado + BORDE * 2 });
  // el cuadrito y, dentro, el marco de lo que se ve (en píxeles de diseño)
  const mini = base => ({ x: base.x + base.lado - MINI - MARGEN, y: base.y + base.lado - MINI - MARGEN, lado: MINI });
  function marco(base, cam) {
    const m = mini(base), k = MINI / base.n, v = vista(base), n = base.n, cl = t => Math.min(n, Math.max(0, t));
    const [x0, y0] = CAM.aTablero(cam, v, v.x, v.y), [x1, y1] = CAM.aTablero(cam, v, v.x + v.w, v.y + v.h);
    return { x: m.x + cl(x0) * k, y: m.y + cl(y0) * k, w: (cl(x1) - cl(x0)) * k, h: (cl(y1) - cl(y0)) * k };
  }
  const enMini = (base, px, py) => { const m = mini(base); return px >= m.x && py >= m.y && px < m.x + m.lado && py < m.y + m.lado; };

  return Object.freeze({ LADO_MIN, CELDA_CERCA, usa, zMax, inicial, limita, arrastra, pellizca, geom, acercado, recorte, mini, marco, enMini, quiereLupa, lupa });
})();
if (typeof module !== 'undefined') module.exports = PP_ZOOM_REGLAS;

;
// Fans of Pop · LA GRÚA IMÁN en la pantalla (adaptador; mundo 53, tarea 744): el contador de cambios (un botón redondo junto al tablero) y el
// arrastre de una burbuja hasta su vecina. La regla, en mundos/mecanicas/mecanicas.js (`cambia`); lo que pasa al cambiar, en
// partida/mecanicas-partida.js (ppMecCambia); los dibujos, en dibujo/mecanicas-r6-dibujo.js.
// Con el tablero entero a la vista, arrastrar desde una burbuja la cambia. De cerca (con zoom), arrastrar sigue moviendo el tablero: se toca antes
// el contador para «coger la grúa» (e.armada). Tocar y pellizcar no cambian. Lo llaman js/comun/zoom/zoom-tablero.js y dibujo/pintar.js.
'use strict';
const PP_GRUA = (() => {
  const RADIO = 34, PASO = 0.5;   // radio del botón y cuánta casilla hay que arrastrar para elegir vecina
  let arrastre = null;            // el cambio a medio hacer: { T, a, b } (b = -1: aún sin vecina)
  const hay = T => !!(T && T.mec && T.mec.tipo === 'grua');
  // ¿se puede usar ahora mismo? (con un martillo o una bomba elegidos, el dedo es de ellos)
  const libre = T => hay(T) && !T.hecho && !T.parado && !T.nim && !T.repite && !PP_AYUDA.modo;

  // el botón: frente a la lupa, al otro lado del tablero; apaisado, abajo a la izquierda (a la derecha mandan las ayudas)
  function sitio(T) {
    const L = ppSitios(T.n).lupa, b = PP_ZOOM.base();
    return PP_V.forma === 'apaisada' ? { x: b.x - RADIO - 14, y: b.y + b.lado - RADIO - 6, r: RADIO } : { x: 2 * b.x + b.lado - L.x, y: L.y, r: RADIO };
  }
  function toca(T, x, y) {
    if (!libre(T)) return false;
    const s = sitio(T);
    if (Math.hypot(x - s.x, y - s.y) > s.r + 8) return false;
    const e = T.mec;
    if (!e.usos) { ppFlota(tr('¡No quedan cambios!'), null, 'medio', '#e07a00'); play('ppUnpop', 0); return true; }
    e.armada = !e.armada; play('select');
    if (e.armada) ppFlota(tr('¡Arrastra una burbuja!'), null, 'medio', '#e07a00');
    return true;
  }
  // la vecina a la que apunta el dedo desde la casilla a (la dirección que más se ha movido), o -1
  function vecina(g, T, a, x, y) {
    const [cx, cy] = ppCentro(g, a), dx = x - cx, dy = y - cy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < g.celda * PASO) return -1;
    const col = a % g.n + (Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0), fila = Math.floor(a / g.n) + (Math.abs(dx) >= Math.abs(dy) ? 0 : Math.sign(dy));
    const b = fila * g.n + col;
    return col >= 0 && fila >= 0 && col < g.n && fila < g.n && T.mask[b] && T.up[b] ? b : -1;
  }
  function cambia(T, a, b) {
    if (!PP_P || PP_P.T !== T || !ppMecCambia(T, a, b)) { play('ppUnpop', a); return; }
    T.mec.armada = false; play('ppPista');
    PP_MEC_R6_DIBUJO.cambio(T, a, b);
  }
  // el dedo empieza a arrastrar desde (x0, y0): si coge una burbuja, el gesto es de la grúa; si no, null (y el tablero se mueve)
  function agarra(T, x0, y0, acercado) {
    if (!libre(T) || !T.mec.usos || (acercado && !T.mec.armada)) return null;
    const g = ppGeom(T.n), a = ppCeldaEn(g, x0, y0);
    if (a < 0 || !T.mask[a] || !T.up[a] || ppCeldaEn(PP_ZOOM.base(), x0, y0) < 0) return null;
    arrastre = { T, a, b: -1 };
    return Object.freeze({
      mueve: (x, y) => { if (arrastre) arrastre.b = vecina(ppGeom(T.n), T, a, x, y); },
      suelta: () => { const h = arrastre; arrastre = null; if (h && h.b >= 0) cambia(T, h.a, h.b); },
      cancela: () => { arrastre = null; },
    });
  }
  function pinta(c, T) {
    if (!hay(T) || T.nim || T.hecho || T.repite || !PP_ZOOM.activo(T.n)) return;   // solo en la sala
    PP_MEC_R6_DIBUJO.boton(c, sitio(T), T.mec);
  }
  const enCurso = T => (arrastre && arrastre.T === T ? arrastre : null);
  return Object.freeze({ toca, agarra, pinta, enCurso, sitio });
})();

;
// Fans of Pop · el ZOOM del tablero normal en la partida (adaptador; tarea 152, nodo A15): guarda la cámara del nivel en juego, le pasa los
// dedos a PP_GESTOS (tocar, arrastrar, pellizcar) y da la geometría con zoom a ppGeom (js/comun/dibujo/pintar.js), así todo lo que se pinta
// sobre el tablero (burbujas, efectos, ataques) sigue al zoom sin saberlo. Las reglas, en js/comun/zoom/zoom-reglas.js.
// Solo en la sala, con tableros de 8x8 o más y fuera de los duelos del nivel; en lo demás, ppGeom sigue igual que siempre.
'use strict';
const PP_ZOOM = (() => {
  const R = PP_ZOOM_REGLAS;
  const est = { T: null, cam: null, gestos: null };
  const escala = () => PP_V.sc || 1;

  // ¿hay zoom en el tablero de n x n que se está pintando o tocando?
  const activo = n => !!(est.T && est.cam && PP_PANT.actual === 'sala' && PP_P && PP_P.T === est.T && est.T.n === n && !est.T.nim);
  // al empezar un nivel (ppEntraEn, js/comun/partida/partida.js): el tablero entero a la vista
  function empieza(T) {
    est.T = R.usa(T.n) && !T.nim ? T : null;
    est.cam = est.T ? R.inicial(ppGeomBase(T.n)) : null;
    if (est.gestos) est.gestos.suelta();
  }
  // el lienzo ha cambiado de forma o de tamaño: el tablero entero otra vez, en su sitio nuevo
  const recoloca = () => { if (est.T) est.cam = R.inicial(ppGeomBase(est.T.n)); };
  const geom = base => (activo(base.n) ? R.geom(base, est.cam) : base);
  // al pintar el tablero con zoom, lo que se sale de su ventana no se ve
  function recorta(c, n) {
    if (!activo(n)) return;
    const r = R.recorte(ppGeomBase(n));
    c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
  }
  const base = () => ppGeomBase(est.T.n);
  // la lupa (tarea 1085): en los tableros de burbujas pequeñas, un toque acerca y otro vuelve al tablero entero
  // (nunca en la repetición de la mejor jugada ni en su vídeo, js/comun/victoria/video-juego.js, ni con el nivel acabado)
  const hayLupa = () => !!PP_P && !!PP_P.T && activo(PP_P.T.n) && !PP_P.T.hecho && !est.T.repite && R.quiereLupa(base(), escala());
  const sitioLupa = () => ppSitios(est.T.n).lupa;
  const enLupa = (x, y) => { if (!hayLupa()) return false; const L = sitioLupa(); return Math.hypot(x - L.x, y - L.y) <= L.r + 6; };
  function toca(x, y) {
    const b0 = base();
    if (enLupa(x, y)) { play('select'); est.cam = R.lupa(b0, est.cam, escala()); return; }
    if (PP_GRUA.toca(est.T, x, y)) return;   // el contador de la grúa (mundo 53, js/comun/partida/grua.js)
    if (x < b0.x || y < b0.y || x >= b0.x + b0.lado || y >= b0.y + b0.lado) return;   // fuera de la ventana no hay burbujas a la vista
    if (R.acercado(base(), est.cam) && R.enMini(base(), x, y)) { est.cam = R.inicial(base()); return; }   // el cuadrito: «ver todo»
    const i = ppCeldaEn(ppGeom(est.T.n), x, y);
    if (i >= 0) ppToque(i);
  }
  const arrastra = (dx, dy) => { est.cam = R.arrastra(base(), est.cam, dx, dy, escala()); };
  const pellizca = (x, y, f) => { est.cam = R.pellizca(base(), est.cam, x, y, f, escala()); };
  const agarra = (x, y) => PP_GRUA.agarra(est.T, x, y, R.acercado(base(), est.cam));
  const gestos = () => est.gestos || (est.gestos = PP_GESTOS.crea({ alTocar: toca, alArrastrar: arrastra, alPellizcar: pellizca, alAgarrar: agarra }));
  // los dedos (desde js/principal.js): devuelven true si el zoom se queda con el gesto
  function abajo(id, x, y, t) { if (!PP_P || !PP_P.T || !activo(PP_P.T.n)) return false; gestos().abajo(id, x, y, t); return true; }
  function mueve(id, x, y) { if (!est.gestos || !est.gestos.dedos()) return false; est.gestos.mueve(id, x, y); return true; }
  function arriba(id, t) { if (!est.gestos || !est.gestos.dedos()) return false; est.gestos.arriba(id, t); return true; }
  const cancela = () => { if (est.gestos) est.gestos.suelta(); };
  // la rueda (o el pellizco del panel táctil): sobre la ventana del tablero, y más zoom cuanto más gira
  function rueda(x, y, deltaY) {
    if (!PP_P || !PP_P.T || !activo(PP_P.T.n) || !deltaY) return false;
    const b0 = base();
    if (x < b0.x || y < b0.y || x >= b0.x + b0.lado || y >= b0.y + b0.lado) return false;
    pellizca(x, y, Math.exp(-Math.max(-100, Math.min(100, deltaY)) * 0.0014));
    return true;
  }
  // de cerca, el cuadrito de abajo a la derecha: el tablero en pequeño y el marco amarillo de lo que se ve (tocarlo lo enseña entero)
  function pintaMini(c) {
    if (!PP_P || !PP_P.T || !activo(PP_P.T.n) || !R.acercado(base(), est.cam)) return;
    const b = base(), m = R.mini(b), k = m.lado / b.n, T = est.T, f = R.marco(b, est.cam);
    c.save(); c.fillStyle = 'rgba(40,20,50,0.45)'; c.beginPath(); c.roundRect(m.x - 4, m.y - 4, m.lado + 8, m.lado + 8, 10); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < T.up.length; i++) if (T.up[i] && (!T.mask || T.mask[i])) c.fillRect(m.x + (i % b.n) * k + 1, m.y + Math.floor(i / b.n) * k + 1, k - 2, k - 2);
    c.strokeStyle = '#ffd400'; c.lineWidth = 3; c.strokeRect(f.x, f.y, f.w, f.h); c.restore();
  }
  // el botón redondo naranja con su lupa: + para acercar, - para volver
  function pintaLupa(c) {
    if (!hayLupa()) return;
    const { x, y, r } = sitioLupa(), g = c.createLinearGradient(0, y - r, 0, y + r), q = r * 0.34;
    g.addColorStop(0, '#ffc04d'); g.addColorStop(1, '#ff8a2a');
    c.save(); c.lineCap = 'round';
    c.beginPath(); c.arc(x, y + 5, r + 3, 0, Math.PI * 2); c.fillStyle = 'rgba(200,90,8,0.55)'; c.fill();
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke();
    c.beginPath(); c.arc(x - 3, y - 3, r * 0.4, 0, Math.PI * 2); c.moveTo(x + 7, y + 7); c.lineTo(x + r * 0.52, y + r * 0.52);
    c.moveTo(x - 3 - q / 2, y - 3); c.lineTo(x - 3 + q / 2, y - 3);
    if (!R.acercado(base(), est.cam)) { c.moveTo(x - 3, y - 3 - q / 2); c.lineTo(x - 3, y - 3 + q / 2); }
    c.stroke(); c.restore();
  }
  return Object.freeze({ base, activo, empieza, recoloca, geom, recorta, abajo, mueve, arriba, cancela, rueda, pintaMini, pintaLupa, enLupa });
})();

;
// Fans of Pop · LA DISPOSICIÓN DEL CAMINO (dominio puro, tarea 939): dónde va cada cosa del camino de niveles en la forma vertical (los
// niveles, por dónde avanza, el título y sus flechas, las barras de abajo y los topes de lo que no debe salirse). Se pide con
// PP_DISPOSICION.camino(vista) (disposicion-reglas.js); otra forma es otra función como esta, con los mismos nombres (la apaisada,
// disposicion-camino-apaisado-reglas.js).
'use strict';
function ppCaminoVertical(W, H) {
  const cx = W / 2;
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));
  // lo de en medio de los botones de los lados (ayudas a la izquierda, raid y regalos a la derecha), que tapan los bordes
  const dentro = x => entre(x, 95, W - 95);

  /* ---------- los niveles y el avance ---------- */
  // el nivel i con la cámara en `cam` y `paso` píxeles entre niveles: serpentea y sube
  const nodo = (i, cam, paso) => [cx + Math.sin(i * 1.15) * 140, H * 0.64 - (i - cam) * paso];
  // lo que avanza un arrastre (dx, dy), en píxeles: bajar el dedo enseña los de más arriba
  const avance = (dx, dy) => dy;
  const arrastre = (dx, dy, paso) => avance(dx, dy) / paso;   // en niveles de cámara
  const corre = (cam, paso) => [0, cam * paso];   // cuánto se ha corrido el suelo del camino
  // ¿se ve algo que está en (x, y)? Con `margen` píxeles de sobra por donde entra y sale
  const seVe = ([, y], margen) => y >= -margen && y <= H + margen;

  /* ---------- lo que acompaña a un nivel ---------- */
  // el adorno de entre el nivel i y el siguiente, `aparte` píxeles hacia el centro
  function adorno(i, cam, paso, aparte) {
    const [x, y] = nodo(i, cam, paso);
    return [entre(x > cx ? x - aparte : x + aparte, 60, W - 60), y - paso / 2];
  }
  const porFuera = x => (x < cx ? -1 : 1);   // el lado por el que asoma lo que se esconde tras un adorno
  const companero = ([x, y]) => [dentro(x + (x > cx ? -105 : 105)), y + 40];   // junto a su nivel, hacia el centro y algo más abajo
  const avisoCerrado = ([x, y]) => [entre(x, cx - 90, cx + 90), y - 92];   // el cartelito encima de un nivel cerrado
  const bocadillo = (x, ancho) => entre(x - ancho / 2, 70, W - 70 - ancho);   // el borde izquierdo de un bocadillo centrado en x
  const nombreAmigo = (x, medio) => entre(x, medio, W - medio);

  /* ---------- el fondo de noche y el rojo ---------- */
  const estrella = k => [(k * 157) % (W - 10) + 5, (k * 241) % (H * 0.8)];
  const brasa = (k, t) => [(k * 157) % (W - 10) + 5 + Math.sin(t * 1.3 + k) * 8, H - ((t * (20 + (k % 5) * 9) + k * 97) % (H + 40))];

  /* ---------- arriba: el título, sus botones y los chips ---------- */
  const titulo = {
    caja: { x: 20, y: 18, w: W - 40, h: 96 },
    mundo: { x: cx, y: 52 }, nombreY: 94, toque: { x: cx, y: 66, r: 48 },
    atras: { x: 126, y: 52 }, adelante: { x: W - 126, y: 52 },
    avisoAtras: { x: 148, y: 40 }, avisoAdelante: { x: W - 104, y: 40 },
    regiones: { x: 62, y: 66 }, agenda: { x: W - 58, y: 56, lado: 66 },
  };
  const SELECTOR_ANCHO = 150;
  const selector = { x: cx - (SELECTOR_ANCHO * 3 + 8) / 2, y: 148, ancho: SELECTOR_ANCHO };
  // la altura de los retos y del nivel dorado, bajo el título y, si lo hay, el selector de dificultad
  function chips(conSelector, conRetos) {
    const retos = conSelector ? 226 : 150;
    return { retos, dorado: retos + (conRetos ? 62 : 4) };
  }
  const libreArriba = conSelector => (conSelector ? 204 : 150) + 34;   // desde dónde vale un toque en el fondo
  const bajoTitulo = conSelector => (conSelector ? 200 : 140);   // más arriba de esto, tu nivel ya no se ve
  const chipsX = () => ({ retos: cx, dorado: cx });   // los retos y el nivel dorado, centrados uno bajo otro

  /* ---------- MI NIVEL y lo que se toca ---------- */
  // en qué eje se mira si tu nivel está a la vista, y entre qué dos puntos
  const tramo = (conSelector, abajo) => [1, bajoTitulo(conSelector), abajo];
  const botonNivel = (lado, abajo) => [cx, abajo - 50];
  // la flechita de MI NIVEL: hacia arriba o hacia abajo, según dónde quede
  function flecha(lado, fx, y) {
    const s = lado === 'arriba' ? -1 : 1;
    return [[fx - 11, y - 6 * s], [fx + 11, y - 6 * s], [fx, y + 8 * s]];
  }
  const tocable = () => true;   // ¿un toque en x es para el camino? De pie, todo el ancho
  const banderin = r => r + 96;   // cuánto sobre su jefe ondea el banderín

  /* ---------- las caras de los amigos ---------- */
  const amigoVisto = ([, y], margen, hasta) => y > -margen && y < hasta + margen;
  // la cara k de n junto al nivel (x, y): al lado con más sitio, apiladas
  const amigo = ([x, y], k, n, mitad, hueco, paso) => [x + (x < mitad ? -1 : 1) * hueco, y - 6 + (k - (n - 1) / 2) * paso];

  /* ---------- abajo: el equipo y la barra de corazones ---------- */
  function abajo(conEquipo) {
    const tope = H - 126 - (conEquipo ? 136 : 84);   // donde empiezan las barras (también el tope de los botones del lateral)
    return { tope, equipo: tope + 80, barra: tope + 32, buzon: tope - 6, libre: tope - 10 };
  }
  return {
    cx, ancho: W, alto: H, eje: 'y',
    nodo, avance, arrastre, corre, seVe, dentro, porFuera, adorno, companero, avisoCerrado, bocadillo, nombreAmigo, estrella, brasa,
    titulo, selector, chips, chipsX, libreArriba, bajoTitulo, abajo, tramo, botonNivel, flecha, tocable, banderin, amigoVisto, amigo,
    escalaDorado: 1, avisos: null, css: null,   // lo que solo cambia apaisado
    premioAyuda: { x: cx, y: H - 130 },   // adonde vuela la ayuda que regala Lola: la barra de abajo
    franja: { x: 20, w: W - 40 },   // la franja de compañeros
    premio: { x: cx, y: H * 0.45 },   // donde sale el «+monedas» de un premio grande
    adelanto: { x: 20, y: 18, w: W - 40, h: 96 },   // el cartel de un amigo que te adelanta
  };
}

;
// Fans of Pop · LA DISPOSICIÓN APAISADA DEL CAMINO (dominio puro, tarea 939): PC y tableta tumbada. Los niveles avanzan de izquierda a
// derecha y ondulan arriba y abajo; a la izquierda van en columna el menú y las ayudas, a la derecha el lateral, y en medio, arriba el
// título y abajo los corazones y el equipo. Devuelve los mismos nombres que la vertical (disposicion-camino-reglas.js).
'use strict';
const PP_CAMINO_APAISADO = Object.freeze({
  NAV: 120, AYUDAS: 90, LATERAL: 76, AIRE: 6,   // el ancho de cada columna y el aire entre ellas
  ARRIBA: 158, ABAJO: 150,   // lo que ocupan el título con sus chips y, desde abajo, las barras
  ONDA_MIN: 50, ONDA_MAX: 110,
});

// las columnas de los lados (con más ancho, algo más separadas del borde) y lo que queda en medio para el camino
function ppCaminoColumnas(W) {
  const K = PP_CAMINO_APAISADO, margen = Math.round(10 + (W - 960) / 3);
  const ayudasX = margen + K.NAV + K.AIRE + K.AYUDAS / 2;
  const izq = ayudasX + K.AYUDAS / 2 + K.AIRE, der = W - margen - K.LATERAL - K.AIRE;
  return { margen, ayudasX, izq, der, cx: (izq + der) / 2 };
}

// los niveles, su avance y lo que los acompaña
function ppCaminoApaisadoNiveles(W, H, C) {
  const K = PP_CAMINO_APAISADO, { cx, izq, der } = C;
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));
  const cy = (K.ARRIBA + H - K.ABAJO) / 2, onda = entre((H - K.ABAJO - K.ARRIBA) / 2 - 55, K.ONDA_MIN, K.ONDA_MAX);
  const nodo = (i, cam, paso) => [cx + (i - cam) * paso, cy + Math.sin(i * 1.15) * onda];
  const alOtroLado = (y, cuanto) => entre(y > cy ? y - cuanto : y + cuanto, 172, H - 172);
  function adorno(i, cam, paso, aparte) {
    const [x, y] = nodo(i, cam, paso);
    return [x + paso / 2, alOtroLado(y, aparte * 0.65)];
  }
  return {
    nodo, adorno,
    avance: dx => -dx,   // arrastrar a la izquierda enseña los siguientes
    arrastre: (dx, dy, paso) => -dx / paso,
    corre: (cam, paso) => [-cam * paso, 0],
    seVe: ([x], margen) => x >= -margen && x <= W + margen,
    porFuera: () => 1,   // a la derecha siempre: los adornos cruzan el centro al correr el camino
    dentro: x => x,   // aquí el camino corre a lo ancho: nada se aparta, se ve al llegar
    companero: ([x, y]) => [x + 45, alOtroLado(y, 105)],
    avisoCerrado: ([x, y]) => [entre(x, izq + 170, der - 170), y - 92],
    bocadillo: (x, ancho) => entre(x - ancho / 2, izq, der - ancho),
    nombreAmigo: x => x,
    amigoVisto: ([x], margen) => x > -margen && x < W + margen,
    // las caras, en fila por encima o por debajo de su nivel, hacia donde queda sitio
    amigo: ([x, y], k, n, mitad, hueco, paso) => [x + (k - (n - 1) / 2) * (paso + 12), y > cy ? y - 78 : y + 88],
    tocable: x => x >= izq && x <= der,   // bajo las columnas solo valen los botones
    banderin: r => r + 44,
  };
}

// el título, sus botones, el selector de dificultad, los chips y MI NIVEL
function ppCaminoApaisadoArriba(C) {
  const { cx, izq, der } = C, ancho = 112;
  const titulo = {
    caja: { x: cx - 250, y: 8, w: 500, h: 96 },
    mundo: { x: cx, y: 42 }, nombreY: 84, toque: { x: cx, y: 56, r: 48 },
    atras: { x: cx - 144, y: 42 }, adelante: { x: cx + 144, y: 42 },
    avisoAtras: { x: cx - 122, y: 30 }, avisoAdelante: { x: cx + 166, y: 30 },
    regiones: { x: cx - 208, y: 56 }, agenda: { x: cx + 212, y: 46, lado: 66 },
  };
  return {
    titulo,
    selector: { x: cx - 100 - (ancho * 3 + 8) / 2, y: 132, ancho },
    chips: conSelector => ({ retos: 132, dorado: conSelector ? 184 : 132 }),
    chipsX: conSelector => ({ retos: conSelector ? cx + 180 : cx + 30, dorado: izq + 118 }),
    escalaDorado: 0.85,
    libreArriba: conSelector => (conSelector ? 160 : 112),
    bajoTitulo: conSelector => (conSelector ? 160 : 112),
    tramo: () => [0, izq, der],
    botonNivel: (lado, abajo) => [lado === 'arriba' ? izq + 135 : der - 135, abajo - 50],
    // hacia la izquierda ('arriba' es «antes» en el camino) o hacia la derecha
    flecha(lado, fx, y) {
      const s = lado === 'arriba' ? -1 : 1;
      return [[fx - 6 * s, y - 11], [fx - 6 * s, y + 11], [fx + 8 * s, y]];
    },
  };
}

// lo de abajo, los avisos que flotan y dónde van los botones HTML (css/camino-apaisado.css)
function ppCaminoApaisadoAbajo(H, C) {
  const { cx, margen, ayudasX } = C;
  function abajo(conEquipo) {
    const barra = H - (conEquipo ? 122 : 62);
    return { tope: H - 8, equipo: H - 74, barra, buzon: barra - 38, libre: barra - 42 };
  }
  return {
    abajo,
    franja: { x: cx - 215, w: 430 },
    premio: { x: cx, y: H * 0.45 },
    premioAyuda: { x: ayudasX, y: H / 2 },
    adelanto: { x: cx - 250, y: 8, w: 500, h: 96 },
    avisos: {
      x: cx, ancho: C.ancho, alto: H,
      y: { corazones: H - 180, medio: H / 2 - 30, abajo: H / 2 + 5, bajo: H / 2 + 30, monedas: H / 2 + 60 },
      cura: { desde: cx - 160, hasta: cx, y: H - 122 },
    },
    css: {
      '--pp-nav-x': margen + 'px', '--pp-nav-w': PP_CAMINO_APAISADO.NAV + 'px',
      '--pp-cam-ay-x': ayudasX + 'px', '--pp-lat-x': margen + 'px',
    },
  };
}

function ppCaminoApaisado(W, H) {
  const C = { ...ppCaminoColumnas(W), ancho: W };
  return {
    cx: C.cx, ancho: W, alto: H, eje: 'x',
    ...ppCaminoApaisadoNiveles(W, H, C),
    ...ppCaminoApaisadoArriba(C),
    ...ppCaminoApaisadoAbajo(H, C),
    estrella: k => [(k * 157) % (W - 10) + 5, (k * 241) % (H * 0.8)],
    brasa: (k, t) => [(k * 157) % (W - 10) + 5 + Math.sin(t * 1.3 + k) * 8, H - ((t * (20 + (k % 5) * 9) + k * 97) % (H + 40))],
  };
}

;
// Fans of Pop · LA DISPOSICIÓN APAISADA DEL NIVEL (dominio puro, tarea 939): PC y tableta tumbada. El lienzo mide 960 x 540 o algo más
// (más ancho o más alto según la pantalla) y el nivel se reparte en columnas: a la izquierda los corazones, el título, los toques y la
// pausa; en medio el tablero; a la derecha las ayudas y, en el borde, «Tu equipo». Se pide por PP_DISPOSICION (disposicion-reglas.js).
'use strict';
const PP_APAISADA_REGLAS = Object.freeze((() => {
  const ANCHO = 960, ANCHO_MAX = 1170, ALTO = 540, ALTO_MAX = 768;
  const LADO = 440, PANEL = 196, PANEL_ALTO = 420, EQUIPO = 94, BANDEJA = 34, PIE = 46;   // BANDEJA: lo que asoma alrededor del tablero; PIE: lo que sube el panel para dejar sitio a Lola
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));

  // con 16/9 o más manda el alto (540) y crece el ancho; si la pantalla es más cuadrada, manda el ancho (960) y crece el alto
  function lienzo({ bw, bh }) {
    const r = bw / Math.max(1, bh);
    return r >= 16 / 9 ? { W: entre(Math.round(ALTO * r), ANCHO, ANCHO_MAX), H: ALTO } : { W: ANCHO, H: entre(Math.round(ANCHO / r), ALTO, ALTO_MAX) };
  }

  // las columnas: con más ancho, lo de los lados se separa del borde un tercio de lo que sobra y todo sigue centrado
  function columnas(W, H) {
    const margen = Math.round(10 + (W - ANCHO) / 3), cx = W / 2 + 4;
    const tablero = { x: cx - LADO / 2, y: Math.round((H - LADO) / 2), lado: LADO };
    const panel = { x: margen, y: Math.max(12, Math.round((H - PANEL_ALTO) / 2) - PIE), w: PANEL, h: PANEL_ALTO, cx: margen + PANEL / 2 };
    const equipoX = W - margen - EQUIPO;
    const ayudas = { x: Math.round((tablero.x + LADO + BANDEJA + equipoX) / 2), y: H / 2 };
    return { cx, margen, tablero, panel, equipoX, ayudas };
  }

  // el panel de la izquierda: la barra de recursos en dos filas, el título con sus estrellas, el aviso y los toques
  const marcador = ({ x, y, w, h, cx }) => ({
    x, y, w, alto: h,
    barra: { x: cx, y: y + 38, y2: y + 120, maximo: w - 12 },
    titulo: { x: cx, y: y + 178, ancho: w - 20 },
    estrellas: { x: cx - 30, paso: 30, y: y + 210 },
    aviso: { x: cx, y: y + 236, ancho: w - 14 },
    toques: { x: cx, dy: y + 228, centro: true },
    contadores: { corazones: { x: cx, y: y + 38 }, monedas: { x: x + 52, y: y + 120 }, toques: { x: cx, y: y + 285 } },
  });

  // el panel de un duelo por turnos, en el mismo sitio que el del nivel; la regla va partida en las líneas que pida hasta la pausa
  const panelDuelo = ({ x, y, cx }) => ({
    alto: PANEL_ALTO, vidas: { x: cx - 70, paso: 35, y: y + 28 }, monedero: { x: x + 30, y: y + 62 },
    contadores: { corazones: { x: cx, y: y + 28 }, monedas: { x: x + 42, y: y + 62 } },
    rival: { x: cx, y: y + 110, r: 30, nombreY: y + 149, ancho: PANEL - 26 },
    estrellas: { x: cx - 30, paso: 30, y: y + 166 },
    titulo: { x: cx, y: y + 179, tam: 30, ancho: PANEL - 16 },
    turno: { x: cx, y: y + 209, tam: 34, ancho: PANEL - 16 },
    regla: { x: cx, y: y + 236, tam: 22, ancho: PANEL - 18, alto: 100, parte: true },
  });

  // la cortinilla de un duelo: la cinta arriba, los dos jugadores a la izquierda (encima de la pausa) y «Así se gana» a la derecha, con
  // ¡A JUGAR! debajo de ella
  function cortina(W, H) {
    const x = (W - ANCHO) / 2, y = (H - ALTO) / 2;
    const centro = x + 698;   // el de «Así se gana» y ¡A JUGAR!
    return {
      cinta: { dx: W / 2 - 270, dy: y + 8 - 92 },   // desde donde se dibuja de pie (centrada en 270, a 92 de alto)
      yo: { x: x + 28, y: y + 104 }, otro: { x: x + 248, y: y + 104 }, escala: 0.8, vs: { x: x + 231, y: y + 220 },
      tarjeta: { dx: centro - 270, y: y + 91 },
      flota: [{ x: x + 36, y: y + 52 }, { x: x + 924, y: y + 48 }, { x: x + 452, y: y + 420 }],
      boton: { x: centro, y: y + 446 },
    };
  }

  // «Tu equipo» en columna: hasta 6 huecos, que se juntan y encogen para caber de alto
  function equipo(x, H) {
    const paso = nh => Math.min(96, Math.floor((H - 24) / nh));
    const escala = nh => Math.min(0.75, (paso(nh) - 24) / 88);
    const arriba = (nh, y0) => y0 - (paso(nh) * nh) / 2;
    return {
      x, w: EQUIPO, tituloX: null,
      y: () => H / 2,
      escala,
      caja: (y0, conAyudas, nh) => ({ x, y: arriba(nh, y0) - 6, w: EQUIPO, h: paso(nh) * nh + 12 }),
      hueco: (k, nh, y0) => [x + EQUIPO / 2, arriba(nh, y0) + k * paso(nh) + 44 * escala(nh) + 4],
      pie: nh => ({ barra: Math.round(44 * escala(nh)) - 12, nombre: Math.round(44 * escala(nh)) + 10, tam: 17, cabe: EQUIPO - 8 }),
      globo: top => Math.round((100 * top) / H),   // en qué parte de su alto se apoya el bocadillo de un hueco (así nunca se sale)
    };
  }

  // el compañero que se asoma, más pequeño y en la esquina; lo que dice sale sobre él, dentro del panel, sin llegar al tablero
  function asoma(panel) {
    const bajo = panel.y + 330;   // por encima de la pausa
    const globo = (a, ancho, alto, aire) => ({ x: panel.x - 2, y: Math.min(a.y + 20, bajo) - alto, w: Math.min(panel.w + 18, ancho + aire) });
    return { alto: 150, linea: 150, nube: (a, ancho, alto) => globo(a, ancho, alto, 76), caja: (a, ancho, alto) => globo(a, ancho, alto, 32) };
  }
  const animador = (panel, H) => ({
    sitio: () => ({ x: panel.x + 36, y: H - 34 }),
    globo: (s, ancho) => ({ x: panel.x - 2, y: panel.y + 282, w: Math.min(panel.w + 18, ancho + 36), maximo: panel.w - 18 }),
  });

  function sitios(W, H) {
    const C = columnas(W, H), { panel } = C, velo = cortina(W, H);
    // en un duelo, las ayudas y ¡LISTO! van algo más a la derecha: a su izquierda está la barra de estrellas, pegada al tablero
    const ayudasDuelo = Math.round((C.tablero.x + LADO + BANDEJA + 14 + C.equipoX) / 2);
    return {
      cx: C.cx, ancho: W,
      lienzo: { w: W, h: H },
      tablero: C.tablero,
      marcador: marcador(panel),
      duelo: { ...panelDuelo(panel), cortina: velo },
      equipo: equipo(C.equipoX, H),
      ayudas: C.ayudas,
      lupa: { x: C.ayudas.x, y: C.tablero.y + 34, r: 32 },   // en la columna de las ayudas, arriba
      asoma: asoma(panel),
      animador: animador(panel, H),
      // dónde van los botones HTML (css/apaisado.css): las ayudas, la pausa, «Tu equipo» y el «Saltar» de las prácticas
      css: {
        '--pp-ay-x': C.ayudas.x + 'px', '--pp-ay-y': C.ayudas.y + 'px', '--pp-pa-x': panel.cx + 'px', '--pp-pa-y': panel.y + 372 + 'px',
        '--pp-eq-x': C.equipoX + 'px', '--pp-saltar-x': C.ayudas.x + 'px', '--pp-ay-duelo-x': ayudasDuelo + 'px',
        '--pp-cort-x': velo.boton.x + 'px', '--pp-cort-y': velo.boton.y + 'px',
        '--pp-lola-z': String(Math.min(H / 960, (C.tablero.x - BANDEJA - 14) / 400)),
      },
    };
  }

  // los avisos que flotan: en el centro del tablero; el del corazón, junto a los corazones. Los vuelos hacen arcos más bajos y no se salen
  function avisos(W, H) {
    const { cx, panel } = columnas(W, H);
    return {
      x: cx, ancho: W, alto: H,
      y: { corazones: panel.y + 96, sobre: H / 2 - 30, medio: H / 2 - 30, abajo: H / 2 + 5, bajo: H / 2 + 30, monedas: H / 2 + 60 },
      xDe: { corazones: panel.cx },
      cura: { desde: panel.x + 20, hasta: panel.x + panel.w - 20, y: panel.y + 38 },
      bocadillo: { x: panel.cx, bajo: H - 10, ancho: panel.w + 14, cabe: panel.w - 14, tam: 22 },   // lo que se dice en un duelo: bajo la pausa, sin tapar el tablero
      arco: 60, salto: 80,
      techo: 60,   // lo más arriba que empieza el letrero del combo, para que su palabra COMBO no se corte
    };
  }

  // el fondo de los mundos (iw x ih) es vertical: nítido, centrado y a todo el alto. Con su dibujo ancho (aw x ah), que lleva los lados
  // pintados, `lados` dice dónde va ese; si la pantalla es más ancha que él, los dos crecen a la vez hasta llenarla y siguen casando
  function fondo(W, H, iw, ih, ancho = null) {
    const crece = ancho ? Math.max(1, (W * ancho.height) / (H * ancho.width)) : 1, h = H * crece;
    const centrado = (w0, h0) => ({ x: (W - (h * w0) / h0) / 2, y: (H - h) / 2, w: (h * w0) / h0, h });
    return { ...centrado(iw, ih), lados: ancho ? centrado(ancho.width, ancho.height) : null };
  }

  return { lienzo, sitios, avisos, fondo };
})());

;
// Fans of Pop · LA DISPOSICIÓN DE LA PORTADA (dominio puro, tarea 939): dónde van el logo y el pop-it de muestra en las dos formas. De pie,
// uno debajo del otro; apaisada (PC y tableta tumbada), el menú en columna a la izquierda, el logo con sus botones en medio y el pop-it a la
// derecha. Los botones son HTML (css/portada-apaisada.css). Se pide por PP_DISPOSICION (disposicion-reglas.js).
'use strict';
// `mira`: qué botones hay que medir para colocar el logo y el pop-it (el de más arriba de cada lista es su tope); los dos reciben ese tope
const PP_PORTADA_MEDIDAS = Object.freeze({
  LOGO: Object.freeze({ medio: 148, ancho: 350, y: 192, x: 270 }),   // el bloque del logo con su lema, como se dibuja de pie: medio alto, ancho y su centro
  POPIT: 260,   // medio alto de la bandeja del pop-it con su marco
  ESC: 0.8, PIE_LOGO: 345,
});

// Regla: dónde va el pop-it de la portada (su centro `cy` en el lienzo) y a qué escala. Va en `defecto` a la escala `base`
// si así no pisa la pastilla de debajo («Vas por el nivel X», que empieza en `tope`); si la pisaría (pantallas anchas, con el lienzo
// más bajo), encoge y se centra en el hueco entre el logo (`arriba`) y la pastilla (tarea #185). `medio`: su medio alto sin escalar.
function ppCajaPortada(base, defecto, medio, arriba, tope) {
  if (!(tope > arriba) || defecto + base * medio <= tope) return { cy: defecto, esc: base };
  const esc = Math.min(base, (tope - arriba) / (2 * medio));
  return { cy: tope - esc * medio, esc };
}

function ppPortadaVertical(W, H) {
  const M = PP_PORTADA_MEDIDAS, x = W / 2;
  return {
    mira: { logo: [], popit: ['record', 'seguir', 'jugar'] },
    logo: () => ({ x, y: M.LOGO.y, esc: 1 }),
    popit: tope => ({ x, ...ppCajaPortada(M.ESC, H * 0.46, M.POPIT, M.PIE_LOGO, tope - 8) }),
    css: null,
  };
}

function ppPortadaApaisada(W, H) {
  const M = PP_PORTADA_MEDIDAS, NAV = 112, AIRE = 12, ESC_MAX = 0.88;
  const margen = Math.round(10 + (W - 960) / 3), ancho = 2 * M.POPIT * ESC_MAX;
  const x = W - margen - ancho / 2, izq = margen + NAV + AIRE, der = x - ancho / 2 - AIRE, cx = (izq + der) / 2;
  // lo que cabe entre el borde de arriba y `tope`, centrado y sin pasar de `maximo`
  const centra = (tope, medio, maximo) => { const esc = Math.min(maximo, (tope - 2 * AIRE) / (2 * medio)); return { y: tope / 2, esc }; };
  return {
    mira: { logo: ['record', 'diario', 'seguir', 'jugar'], popit: ['redes'] },
    logo: tope => ({ x: cx, ...centra(tope || H, M.LOGO.medio, Math.min(1.15, (der - izq) / M.LOGO.ancho)) }),
    popit(tope) { const { y, esc } = centra(tope || H, M.POPIT, ESC_MAX); return { x, cy: y, esc }; },
    css: { '--pp-por-nav-x': margen + 'px', '--pp-por-nav-w': NAV + 'px', '--pp-por-izq': izq + 'px', '--pp-por-der': W - der + 'px', '--pp-por-popit': x + 'px' },
  };
}

;
// Fans of Pop · LA DISPOSICIÓN (dominio puro, tarea 939): qué forma toca, cuánto mide el lienzo y dónde va cada cosa de la sala de un nivel
// según la forma de la pantalla: la vertical (540 de ancho) y la apaisada de PC y tableta (disposicion-apaisada-reglas.js). Otra forma se
// añade como una entrada más en FORMAS, sin ifs en quien dibuja.
'use strict';
const PP_DISPOSICION = Object.freeze((() => {
  // el lado del tablero: el de siempre y, con 7x7 o más, algo más grande para que cada burbuja se toque cómoda en el móvil (tarea #152, nodo A6)
  const lado = n => (n >= 7 ? 470 : 440);
  const congela = o => { for (const v of Object.values(o)) if (v && typeof v === 'object') congela(v); return Object.freeze(o); };

  /* ---------- qué forma toca ---------- */
  const APAISADAS = Object.freeze(['titulo', 'sala', 'mapa']);   // las pantallas que ya saben ponerse apaisadas
  const PROPORCION = 1.25, ALTO_MINIMO = 600;
  // apaisada fuera de la app, en una pantalla ancha y alta (un móvil tumbado no llega)
  function forma({ ancho, alto, app, pantalla }) {
    const cabe = alto >= ALTO_MINIMO && ancho / alto >= PROPORCION;
    return !app && cabe && APAISADAS.includes(pantalla) ? 'apaisada' : 'vertical';
  }

  /* ---------- la forma vertical ---------- */
  const ANCHO = 540, ALTO = 960, ALTO_MAX = 1170, MARGEN = 20;
  // en un móvil (`estrecho`) el alto del lienzo sigue a la pantalla, entre 960 y 1170; en una pantalla ancha, 960
  function lienzoVertical({ estrecho, bw, bh }) {
    const H = estrecho ? Math.max(ALTO, Math.min(ALTO_MAX, Math.round((ANCHO * bh) / Math.max(1, bw)))) : ALTO;
    return { W: ANCHO, H };
  }
  // la cabecera del nivel: el panel, la barra de recursos, el título con sus estrellas y los toques; en un duelo, los corazones y el monedero
  const marcadorVertical = (cx, W) => ({
    x: MARGEN, y: 18, w: W - 2 * MARGEN, alto: 180,
    barra: { x: cx, y: 56 },
    titulo: { x: cx / 2, y: 126, ancho: 200 },
    estrellas: { x: cx / 2 - 30, paso: 30, y: 160 },
    aviso: { x: cx / 2, y: 186, ancho: 210 },
    toques: { x: W - 108, dy: 82 },
    vidas: { x: 44, paso: 40, y: 52 },
    monedero: { x: 28, y: 88 },
  });
  // «Tu equipo»: en una fila bajo el tablero (o bajo las ayudas, algo más bajito), centrada; con 5 o 6 huecos se juntan y encogen
  const equipoVertical = (cx, W) => {
    const PASO = 110, SITIO = 470;
    const escala = nh => Math.min(1, SITIO / nh / PASO);
    return {
      x: MARGEN, w: W - 2 * MARGEN, sube: 22, alto: 178, altoConAyudas: 160, tituloX: cx, tituloDy: -2,
      y: (tablero, conAyudas) => tablero.y + tablero.lado + (conAyudas ? 160 : 60),
      escala,
      caja: (y0, conAyudas) => ({ x: MARGEN, y: y0 - 22, w: W - 2 * MARGEN, h: conAyudas ? 160 : 178 }),   // el panel de detrás
      hueco: (k, nh, y0) => [cx + (k - (nh - 1) / 2) * PASO * escala(nh), y0 + 62],
      pie: nh => ({ barra: 32, nombre: 62, tam: 19, cabe: 100 * escala(nh) }),   // bajo el centro de cada hueco: su barra y su nombre
    };
  };
  // el compañero que se asoma por la esquina de abajo a la izquierda: su alto, el ancho de una línea y dónde sale lo que dice (con la nube
  // de Yoshi o, sin ella, con un bocadillo)
  const asomaVertical = W => ({
    alto: 210, linea: 280,
    nube: (a, ancho, alto) => { const x = a.x + a.w - 6; return { x, y: a.y + a.h * 0.55 - alto * 0.62, w: Math.min(470, ancho + 76, W - 4 - x) }; },
    caja: (a, ancho, alto) => ({ x: a.x + a.w + 10, y: a.y + a.h * 0.62 - alto / 2, w: Math.min(400, ancho + 32) }),
  });
  // el compañero pequeño, encima de la esquina de arriba a la izquierda del tablero, con su bocadillo a la derecha
  const ANIMADOR_VERTICAL = {
    sitio: (tablero, lado) => ({ x: tablero.x + lado * 0.55, y: tablero.y - lado * 0.42 }),
    globo: (s, ancho) => ({ x: s.x + 50, y: s.y - 24, w: Math.min(380, ancho + 36) }),
  };
  // el duelo por turnos de un nivel (js/comun/nim/nimnivel.js): su panel arriba (corazones, monedero, rival, título, turno y regla) y la
  // cortinilla (js/comun/dibujo/pintar-cortinilla.js), que también abre el duelo de la portada; la cinta y la tarjeta, trasladadas `dx`, `dy`
  // desde donde se dibujan; con `tarjeta.y` y `flota` a null, los suyos
  const dueloVertical = marcador => ({
    alto: 182, vidas: marcador.vidas, monedero: marcador.monedero, contadores: null,
    rival: { x: 400, y: 58, r: 36, nombreY: 106, ancho: 130 },
    estrellas: { x: 262, paso: 34, y: 86 },
    titulo: { x: 145, y: 134, tam: 34, ancho: 230 },
    turno: { x: 395, y: 136, tam: 36, ancho: 220 },
    regla: { x: 270, y: 163, tam: 30, ancho: 480, parte: false },
    cortina: { cinta: { dx: 0, dy: 0 }, yo: { x: 16, y: 172 }, otro: { x: 292, y: 172 }, escala: 1, vs: { x: 270, y: 317 }, tarjeta: { dx: 0, y: null }, flota: null },
  });
  // la lupa de los tableros de burbujas pequeñas (tarea 1085): encima de la esquina derecha del tablero; si la pantalla es baja y taparía la
  // cabecera, debajo, junto a las ayudas
  function lupaVertical(tablero, marcador) {
    const r = 32, x = tablero.x + tablero.lado - 12, encima = tablero.y - 46;
    return { x, r, y: encima - r > marcador.y + marcador.alto ? encima : tablero.y + tablero.lado + 62 };
  }
  function vertical(W, H, n) {
    const L = lado(n), cx = W / 2;
    // los de 7x7 o más suben 24 para no pegarse a los botones de abajo (tarea 571)
    const tablero = { x: (W - L) / 2, y: Math.round(H / 2 - L / 2 - 40 - (n >= 7 ? 24 : 0)), lado: L };
    const marcador = marcadorVertical(cx, W);
    return {
      cx, ancho: W,
      lienzo: { w: W, h: H },
      tablero,
      marcador,
      duelo: dueloVertical(marcador),
      equipo: equipoVertical(cx, W),
      ayudas: { y: tablero.y + tablero.lado },   // el borde de abajo del tablero
      lupa: lupaVertical(tablero, marcador),
      asoma: asomaVertical(W),
      animador: ANIMADOR_VERTICAL,
    };
  }

  // los avisos que flotan en el nivel y en el camino: su centro y las alturas con nombre; `cura`, de dónde salen las chispas de un corazón.
  // `sobre`: justo encima del tablero más alto (medio bocadillo y el marco), para no tapar burbujas (tarea 1085)
  const MEDIO_AVISO = 62;
  const avisosVertical = (W, H) => ({
    x: W / 2, ancho: W, alto: H,
    y: { sobre: vertical(W, H, 7).tablero.y - MEDIO_AVISO, corazones: 205, medio: 240, abajo: 275, bajo: 300, monedas: 330 },
    cura: { desde: 60, hasta: 200, y: 92 },
  });

  /* ---------- por forma ---------- */
  const camino = (W, H) => ppCaminoVertical(W, H);
  const VERTICAL = Object.freeze({ lienzo: lienzoVertical, sitios: vertical, avisos: avisosVertical, camino, portada: (W, H) => ppPortadaVertical(W, H), fondo: () => null });   // fondo: ocupa el lienzo entero
  const APAISADA = Object.freeze({
    lienzo: o => PP_APAISADA_REGLAS.lienzo(o),
    sitios: (W, H) => PP_APAISADA_REGLAS.sitios(W, H),
    avisos: (W, H) => PP_APAISADA_REGLAS.avisos(W, H),
    fondo: (...medidas) => PP_APAISADA_REGLAS.fondo(...medidas),
    portada: (W, H) => ppPortadaApaisada(W, H),   // disposicion-portada-reglas.js
    camino: (W, H) => ppCaminoApaisado(W, H),   // disposicion-camino-apaisado-reglas.js; su noche y sus brasas valen también para un nivel
  });
  const FORMAS = Object.freeze(Object.assign(Object.create(null), { vertical: VERTICAL, apaisada: APAISADA }));   // sin prototipo: 'toString' no es una forma
  function deForma(forma) {
    if (FORMAS[forma]) return FORMAS[forma];
    const e = new Error('PP_DISPOSICION: forma desconocida: ' + forma);
    e.name = 'PP_FORMA_DESCONOCIDA';
    throw e;
  }
  const lienzo = ({ forma, estrecho, bw, bh }) => Object.freeze(deForma(forma).lienzo({ estrecho, bw, bh }));
  const sitios = ({ forma, W, H, n }) => congela(deForma(forma).sitios(W, H, n));

  // los sitios de la vista de ahora ({ forma, W, H }), guardados por `n` mientras la vista no cambie: se piden en cada fotograma
  let guardados = { forma: '', W: 0, H: 0, porN: [] };
  function de(vista, n) {
    const { forma = 'vertical', W = ANCHO, H = ALTO } = vista;
    if (guardados.forma !== forma || guardados.W !== W || guardados.H !== H) guardados = { forma, W, H, porN: [] };
    return guardados.porN[n] || (guardados.porN[n] = sitios({ forma, W, H, n }));
  }
  // lo que no depende del tablero (los avisos y el camino), guardado mientras la vista no cambie
  function porVista(cual) {
    let visto = { forma: '', W: 0, H: 0, v: null };
    return vista => {
      const { forma = 'vertical', W = ANCHO, H = ALTO } = vista;
      if (visto.forma !== forma || visto.W !== W || visto.H !== H) visto = { forma, W, H, v: congela(deForma(forma)[cual](W, H)) };
      return visto.v;
    };
  }
  // dónde va nítido un fondo de `iw` x `ih` que no llena el lienzo (y sus lados pintados, si ya está su dibujo `ancho`), o null si lo llena
  const fondo = ({ forma = 'vertical', W = ANCHO, H = ALTO }, iw, ih, ancho = null) => deForma(forma).fondo(W, H, iw, ih, ancho);
  return { lado, forma, lienzo, sitios, de, fondo, avisos: porVista('avisos'), camino: porVista('camino'), portada: porVista('portada') };
})());

;
// Fans of Pop · LAS COSITAS EN AGUA, las reglas (dominio: sin reloj, azar, SAVE ni dibujo; tarea 655, ADR 320). Lo que flota por el fondo
// de los mundos se mueve como en el juego de agua con aros: al inclinar el móvil se desliza hacia el lado que baja, se balancea y vuelve
// solo a su sitio. Cada cosita es un muelle en agua: la inclinación la empuja (más a las pesadas), el muelle la devuelve y el agua la frena.
// Las burbujitas pesan «al revés»: suben hacia el lado contrario, como el aire. Lo pinta js/comun/dibujo/fondo.js.
'use strict';
const PP_AGUA_REGLAS = (() => {
  // el agua que eligió Pepins (06-12-2026): empuje con el móvil a tope (px/s² del lienzo de 540), fuerza del muelle y freno del agua
  const AGUA = Object.freeze({ empuje: 600, muelle: 6, freno: 3.5 });
  const DT_MAX = 0.05, PASOS = 4;   // un fotograma lento no hace saltar nada: como mucho 50 ms, en 4 pasitos
  const QUIETA = Object.freeze({ dx: 0, dy: 0, vx: 0, vy: 0 });
  /** El peso de la cosita `i` de las que flotan (tres tamaños: la grande pesa más) y de las burbujitas (negativo: suben). */
  const pesoFigura = i => 0.8 + (i % 3) * 0.25;
  const PESO_BURBUJITA = -0.7;
  /** Unas cositas quietas en su sitio. */
  const quietas = n => Object.freeze(Array.from({ length: n }, () => QUIETA));
  function pasito(o, peso, inc, h, a) {
    const ax = a.empuje * peso * inc.x - a.muelle * o.dx - a.freno * o.vx;
    const ay = -a.empuje * peso * inc.y - a.muelle * o.dy - a.freno * o.vy;   // bajar la parte de arriba (y > 0) las lleva hacia arriba de la pantalla
    const vx = o.vx + ax * h, vy = o.vy + ay * h;
    return { dx: o.dx + vx * h, dy: o.dy + vy * h, vx, vy };
  }
  /** Avanza `dt` segundos: cositas de antes, sus pesos (función del índice), la inclinación { x, y } de -1 a 1 → cositas nuevas. */
  function avanza(cositas, peso, inc, dt, a = AGUA) {
    const h = Math.min(DT_MAX, Math.max(0, dt || 0)) / PASOS;
    return Object.freeze(cositas.map((o, i) => {
      let r = o;
      for (let k = 0; k < PASOS; k++) r = pasito(r, peso(i), inc, h, a);
      return Object.freeze(r);
    }));
  }
  return Object.freeze({ AGUA, quietas, avanza, pesoFigura, PESO_BURBUJITA });
})();

;
// Fans of Pop · REGLAS de lo que se toca alrededor del tablero (dominio; tarea 724): qué cosita del fondo hay bajo el
// dedo, cuándo suelta una moneda (con tope al día, compartido con las cositas del camino de la tarea 718), cuándo vuelve a salir, qué
// tuberías del túnel se encienden tras un toque y qué frase dice el compañero. Funciones puras: sin SAVE, reloj, azar, DOM ni dibujo
// (el día, la hora y el número al azar llegan de fuera). Lo usa js/comun/dibujo/tablero-vida.js. Nada de esto cambia los toques del nivel.
'use strict';
const PP_TABLERO_VIDA_R = Object.freeze((() => {
  const TOPE_DIA = 3, PROB = 0.35, VUELVE = 4;   // monedas al día · probabilidad de moneda por cosita · segundos hasta que la cosita vuelve
  const FRASES = Object.freeze(['¡Ese combo mola!', '¡Vamos, que tú puedes!', '¡Pop, pop, pop!', '¡Me encantan los píxeles!']);
  // la cuenta de monedas de hoy: { dia, n }; otro día empieza de cero
  const cuentaHoy = (est, hoy) => (est && est.dia === hoy ? { dia: hoy, n: est.n } : { dia: hoy, n: 0 });
  // una cosita revienta: ¿suelta moneda? `azar` en [0, 1). Devuelve la cuenta nueva y si da
  function moneda(est, hoy, azar) {
    const c = cuentaHoy(est, hoy);
    if (c.n >= TOPE_DIA || !(azar < PROB)) return { da: false, est: c };
    return { da: true, est: { dia: hoy, n: c.n + 1 } };
  }
  // la cosita más cercana bajo el dedo (x, y) de la lista `cositas` [{ k, x, y, r }], o -1
  function cositaEn(cositas, x, y) {
    let mejor = -1, d0 = Infinity;
    for (const o of cositas) {
      const d = Math.hypot(o.x - x, o.y - y);
      if (d <= o.r && d < d0) { mejor = o.k; d0 = d; }
    }
    return mejor;
  }
  // ¿se ve la cosita `k` a la hora `t`? `ocultas`: { k: hora a la que vuelve }
  const seVe = (ocultas, k, t) => !(ocultas[k] > t);
  // la reventada `k` a la hora `t`: vuelve a salir dentro de VUELVE segundos
  const revienta = (ocultas, k, t) => Object.assign({}, ocultas, { [k]: t + VUELVE });
  // tras tocar `i`: las otras puntas del túnel (`otras`, las de ppVecinasTunel) que han reventado; cada una es un cruce de i a ella
  const cruces = (i, otras, pops) => otras.filter(o => o !== i && pops.includes(o));
  // ¿el cruce de a a b va por su fila (si no, por su columna)? `n`: lado del tablero
  const porFila = (n, a, b) => Math.floor(a / n) === Math.floor(b / n);
  // la frase número `k` del compañero (da la vuelta a la lista)
  const frase = k => FRASES[((k % FRASES.length) + FRASES.length) % FRASES.length];
  const ESPERA = 8, DURA = 2.8, PISTA = '¡Toca aquí!', VECES = 3;   // y cuántas veces por nivel sale solo el que se asoma (tarea 764)
  const ESCONDIDO = '¡Aquí se esconde un compañero! Busca la burbuja arcoíris.', ESCONDIDO_NOCHE = 'En Difícil, aquí se esconde un compañero.', RESCATE = '¡Un compañero te espera en el siguiente mundo!';   // segundos sin tocar hasta que avisa · lo que dura el bocadillo · la frase de la pista
  // la burbuja que apunta la pista: la primera de la solución que queda (`sol`: Set o lista), o -1 si no hay
  const pista = sol => { for (const i of sol || []) return i; return -1; };
  // ¿lleva `ultimo` (hora del último cambio del tablero) tanto rato parado como para avisar?
  const ocioso = (t, ultimo, espera = ESPERA) => t - ultimo >= espera;
  // lo que cambia en cuanto tocas: los toques gastados, los pops reventados y lo que queda de la solución
  const firma = (toques, pops, queda) => toques + ':' + pops + ':' + queda;
  // ¿se ve aún el bocadillo que salió a la hora t0?
  const vivo = (t0, t, dura = DURA) => t >= t0 && t - t0 < dura;
  // ¿salta el compañero? cuando el combo sube y ya es de 2 o más (cuando sale el letrero)
  const salta = (antes, ahora) => ahora >= 2 && ahora > antes;
  // ¿puede el pequeño señalar con la manita la burbuja buena? Solo en los niveles normales (dif 0; 1 es Difícil y 2 Pesadilla) y
  // MANITAS veces por nivel: regalar la jugada estropeaba los retos (Pepins 15-12-2026)
  const MANITAS = 1;
  const manita = (dif, dadas) => !dif && dadas < MANITAS;
  // ¿se asoma el grande a celebrar? cuando el combo llega a CELEBRA (una vez por cadena: hasta que se rompe y vuelve a subir), con su frase
  const CELEBRA = 5, ALEGRIA = Object.freeze(['¡Combazo!', '¡Qué pasada de combo!', '¡Eso ha sido increíble!', '¡Uooo, sigue así!']);
  const celebra = (antes, ahora) => ahora >= CELEBRA && antes < CELEBRA;
  const alegria = k => ALEGRIA[((k % ALEGRIA.length) + ALEGRIA.length) % ALEGRIA.length];
  return { MANITAS, manita, CELEBRA, ALEGRIA, celebra, alegria, ESPERA, DURA, PISTA, VECES, ESCONDIDO, ESCONDIDO_NOCHE, RESCATE, pista, ocioso, firma, vivo, TOPE_DIA, PROB, VUELVE, FRASES, cuentaHoy, moneda, cositaEn, seVe, revienta, cruces, porFila, frase, salta };
})());
if (typeof module !== 'undefined') module.exports = PP_TABLERO_VIDA_R;

;
// Fans of Pop · QUÉ DICE EL COMPAÑERO QUE SE ASOMA (dominio puro; tarea 764, Pepins 13-12-2026: «más frases divertidas, pistas,
// consejos y estadísticas»). Mezcla cuatro montones por turnos: la pista de este mundo (dónde hay un compañero que te falta), una frase
// graciosa, un consejo del juego (los mismos de Lola, ya traducidos) y una cifra tuya (estrellas, compañeros, días seguidos). Devuelve
// { t, v }: la frase en español y sus números, para tr(t, v). Sin SAVE, reloj, azar, DOM ni dibujo: el adaptador
// (js/comun/dibujo/tablero-vida.js) le pasa las pistas y las cifras.
'use strict';
const PP_COMP_DICE = (() => {
  const GRACIOSAS = Object.freeze([
    '¡Hoy estás que lo petas!', 'Me encanta el sonido del pop.', '¿Has visto mi otro calcetín?', 'Shh... estoy de incógnito.',
    'Tengo hambre de burbujas.', 'Respira hondo... ¡y pop!', 'Te estaba esperando.', '¡Eres mi persona favorita!',
    'Si fallas, no pasa nada. ¡Yo también!', 'Anoche soñé con burbujas gigantes.', '¿Una siesta? Luego, luego.', '¡Choca esos cinco!',
    '¡Ese combo mola!', '¡Vamos, que tú puedes!', '¡Pop, pop, pop!',
  ]);
  const CONSEJOS = Object.freeze([
    'Abajo tienes ayudas. ¡No gastan toques!', 'Hay más compañeros escondidos en burbujas arcoíris.', 'Gana sin fallar y empiezas con más toques.',
    'La hucha se llena al pasar niveles. ¡Rómpela!', 'Pasa niveles nuevos y sube escalones con premio.', '¡Ven cada día! El regalo del día 7 es el mejor.',
    'Antes de tocar, mira bien todo el tablero.',
  ]);
  // las cifras que se dicen y desde cuánto merece la pena decirlas (con 1 día seguido no hay nada que celebrar)
  const CIFRAS = Object.freeze([
    { k: 'estrellas', t: '¡Ya tienes {n} estrellas!', desde: 1 },
    { k: 'companeros', t: '¡Ya tienes {n} compañeros!', desde: 2 },
    { k: 'dias', t: '¡Llevas {n} días seguidos jugando!', desde: 2 },
  ]);
  const ORDEN = Object.freeze(['pista', 'graciosa', 'consejo', 'cifra']);
  const entero = n => (Number.isInteger(n) && n >= 0 ? n : 0);
  // las frases de cifras que tocan con tus números; las de 0 o casi nada no salen
  function cifras(c) {
    const x = c && typeof c === 'object' ? c : {};
    return CIFRAS.filter(f => entero(x[f.k]) >= f.desde).map(f => Object.freeze({ t: f.t, v: Object.freeze({ n: entero(x[f.k]) }) }));
  }
  const sinV = t => Object.freeze({ t, v: null });
  // la frase número `k` (0, 1, 2...): va por turnos por los montones que tienen algo y, dentro de cada uno, avanza una cada vuelta
  function elige(k, { pistas = [], cifras: c = null } = {}) {
    const montones = {
      pista: (Array.isArray(pistas) ? pistas : []).filter(p => typeof p === 'string' && p).map(sinV),
      graciosa: GRACIOSAS.map(sinV), consejo: CONSEJOS.map(sinV), cifra: cifras(c),
    };
    const llenos = ORDEN.filter(m => montones[m].length > 0);
    const n = entero(k), lista = montones[llenos[n % llenos.length]];
    return lista[Math.floor(n / llenos.length) % lista.length];
  }
  return { GRACIOSAS, CONSEJOS, CIFRAS, ORDEN, cifras, elige };
})();

;
// Fans of Pop · LA VOZ DEL COMPAÑERO QUE SE ASOMA (tarea 764, Pepins 13-12-2026: «ruiditos como Animal Crossing»): mientras se escribe su
// bocadillo, un «bli» cortito por letra, con el tono propio de cada compañero (sale de su id) y un poco más agudo en las vocales; un «puip»
// que sube al salir y un «ñe-ñe» que baja al fastidiarse. Todo por código con el motor de sonido de core (tone) y los silbatos de Pop
// (js/comun/dibujo/sonidos.js). Lo usa js/comun/dibujo/companero-asoma.js con play('ppVoz', ...), play('ppAsomaSale') y play('ppAsomaNe').
'use strict';
// el tono base de un compañero (Hz, de 330 a 700): siempre el mismo para el mismo id
function ppVozTono(id) {
  let h = 0;
  for (const ch of String(id || '')) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return 330 + (h % 371);
}
Object.assign(SFX, {
  // una letra: dos tonos muy cortos (como una sílaba), más agudo en las vocales; los espacios y signos no suenan
  ppVoz: (base = 440, letra = 'a') => {
    if (!/[a-záéíóúñü]/i.test(letra)) return;
    const f = base * (/[aeiouáéíóú]/i.test(letra) ? 1.18 : 1) * (0.94 + ((letra.charCodeAt(0) * 7) % 13) / 100);
    tone(f, f * 1.08, 0.045, 'triangle', 0.07);
    tone(f * 2, f * 2.1, 0.03, 'sine', 0.025, 0.01);
  },
  ppAsomaSale: () => { ppSilbato(523, 1046, 0.14, 0, 0.09); ppCampana(1568, 0.12, 0.06, 0.25); },
  ppAsomaNe: () => { ppSilbato(660, 520, 0.1, 0, 0.09, 10); ppSilbato(600, 440, 0.16, 0.13, 0.09, 12); },
});
Object.assign(THROTTLE, { ppVoz: 30 });

;
// Fans of Pop · EL COMPAÑERO QUE SE ASOMA por el borde izquierdo del tablero (adaptador; tarea 764, idea de Pepins del 11-12-2026): se
// apoya en el borde, saluda y dice una pista corta en su bocadillo (dónde hay más compañeros o qué hacer), sin manita. Si lo tocas, pone
// cara de fastidio, mona, y se aparta para no taparte el tablero. La animación sale de dos vídeos de Yoshi por compañero, hechos hoja:
// img-liso/an-<id>-saluda.webp y an-<id>-fastidio.webp (FOTOS fotogramas en fila; herramientas/comfyui/pop/fotogramas_asoma.py). Sin sus
// hojas no sale y el compañero pequeño de siempre (js/comun/dibujo/tablero-vida.js) hace lo de antes. Lo llaman tablero-vida.js
// (empieza, habla, toca) y pintar.js (pinta, encima del marcador).
'use strict';
const PP_ASOMA = (() => {
  const FOTOS = 12, FPS = 10, ENTRA = 0.45, SALE = 0.3, QUEDA = 6, ASOMA = 0.65, LETRAS = 28, VIDA = 1.5;   // ASOMA: qué parte de su ancho se ve · LETRAS por segundo del bocadillo · VIDA de una cosita
  const COSITAS = ['f-arcoiris', 'f-corazon', 'f-estrellita'];   // las que suelta al salir (dibujos de Yoshi de los fondos); al fastidiarse, f-gota
  const est = { id: null, fase: 'fuera', t0: 0, txt: '', dichas: 0, cositas: [], puf: -Infinity };
  const sitio = T => PP_DISPOSICION.de(PP_V, T ? T.n : 3).asoma;   // su alto y dónde sale lo que dice (js/comun/disposicion/)
  const hoja = anim => est.id && PP_IMG['an-' + est.id + '-' + anim];
  const listo = () => !!(hoja('saluda') && hoja('fastidio'));
  // al empezar un tablero con compañero: pide sus dos hojas (si no han llegado) y lo deja fuera
  function empieza(id) {
    Object.assign(est, { id, fase: 'fuera', t0: 0, txt: '', dichas: 0, cositas: [], puf: -Infinity });
    if (!id) return;
    for (const k of ['f-arcoiris', 'f-corazon', 'f-estrellita', 'f-gota', 'as-bocadillo', 'as-puf']) if (!PP_IMG[k]) ppCargaUna(k, ppDibujoRuta(k), () => new Image());
    for (const a of ['saluda', 'fastidio']) if (!PP_IMG['an-' + id + '-' + a]) ppCargaUna('an-' + id + '-' + a, ppDibujoRuta('an-' + id + '-' + a, '.webp'), () => new Image());
  }
  // sale a decir `txt` (ya traducido); si ya está fuera saludando, cambia la frase
  function habla(txt, t) {
    if (!listo()) return false;
    est.txt = txt; est.dichas = 0;
    if (est.fase === 'fuera' || est.fase === 'sale') { est.fase = 'entra'; est.t0 = t; play('ppAsomaSale'); } else if (est.fase === 'saluda') est.t0 = t;   // si ya estaba asomado, la frase nueva empieza de cero
    return true;
  }
  // la fase según el reloj: entra -> saluda (QUEDA s) -> sale -> fuera; fastidio -> sale al acabar su animación
  function avanza(t) {
    const pasa = t - est.t0;
    if (est.fase === 'entra' && pasa >= ENTRA) { est.fase = 'saluda'; est.t0 = t; suelta(COSITAS, 6, t); }
    else if (est.fase === 'saluda' && pasa >= QUEDA) { est.fase = 'sale'; est.t0 = t; }
    else if (est.fase === 'fastidio' && pasa >= FOTOS / FPS) { est.fase = 'sale'; est.t0 = t; est.puf = t; }
    else if (est.fase === 'sale' && pasa >= SALE) est.fase = 'fuera';
  }
  // n cositas de `lista` que salen de su cabeza, suben flotando y se apagan (en caja() del momento t)
  function suelta(lista, n, t) {
    for (let k = 0; k < n; k++) est.cositas.push({ k: lista[k % lista.length], t0: t + k * 0.06, a: -0.5 + k / n * 1.4, v: 70 + (k % 3) * 25, gira: (k % 2 ? 1 : -1) * 0.8 });
  }
  function pintaCositas(c, a, t) {
    est.cositas = est.cositas.filter(o => t - o.t0 < VIDA);
    for (const o of est.cositas) {
      const pasa = t - o.t0, im = PP_IMG[o.k]; if (pasa < 0 || !im) continue;
      const x = a.x + a.w * 0.75 + Math.cos(o.a) * o.v * pasa, y = a.y + a.h * 0.25 - Math.sin(o.a + 0.6) * o.v * pasa - 30 * pasa;
      const lado = 48 * (0.6 + Math.min(1, pasa * 4) * 0.4), s = lado / Math.max(im.width, im.height);
      c.save(); c.globalAlpha = Math.max(0, 1 - pasa / VIDA); c.translate(x, y); c.rotate(Math.sin(pasa * 6) * 0.15 + o.gira * pasa * 0.3);
      c.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); c.restore();
    }
  }
  // la nubecita de «puf» (Yoshi, 13-12) donde estaba su cabeza cuando se va fastidiado: crece y se deshace
  function pintaPuf(c, T, t) {
    const im = PP_IMG['as-puf'], k = (t - est.puf) / 0.6;
    if (!im || !(k >= 0 && k < 1)) return;
    const lado = 120 * (0.7 + 0.5 * k), s = lado / im.width, ALTO = sitio(T).alto;
    c.save(); c.globalAlpha = 1 - k * k;
    c.drawImage(im, 8 - lado * 0.2, PP_V.H - ALTO * 0.75 - im.height * s / 2, lado, im.height * s); c.restore();
  }
  // la caja { x, y, w, h } del dibujo en el lienzo: la esquina de abajo a la izquierda, asomando ASOMA de su ancho
  function caja(T, t) {
    const im = hoja(est.fase === 'fastidio' ? 'fastidio' : 'saluda'), ALTO = sitio(T).alto;
    const w = im.width / FOTOS * ALTO / im.height, pasa = t - est.t0;
    const suave = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
    const dentro = est.fase === 'entra' ? suave(pasa / ENTRA) : est.fase === 'sale' ? 1 - suave(pasa / SALE) : 1;
    return { x: -w + w * ASOMA * dentro, y: PP_V.H - ALTO + 16, w, h: ALTO };   // en la esquina de abajo a la izquierda (Pepins, 13-12): ahí no hay burbujas que tapar
  }
  function pinta(c, T, t) {
    if (!est.id || !listo()) return;
    avanza(t);
    pintaPuf(c, T, t);
    if (est.fase === 'fuera') { est.cositas = []; return; }
    const anim = est.fase === 'fastidio' ? 'fastidio' : 'saluda', im = hoja(anim), a = caja(T, t);
    const k = Math.min(FOTOS - 1, Math.floor(Math.max(0, t - est.t0 - (anim === 'fastidio' ? 0 : ENTRA * 0)) * FPS));   // se ve una vez y se queda en el último fotograma
    const fw = im.width / FOTOS, tiembla = anim === 'fastidio' ? Math.sin(t * 60) * 3 : 0;
    c.drawImage(im, k * fw, 0, fw, im.height, a.x + tiembla, a.y, a.w, a.h);
    pintaCositas(c, a, t);
    if (est.fase === 'saluda' && est.txt) bocadillo(c, T, a, t);
  }
  // corta `txt` en líneas que no pasen de `max` píxeles (con la letra ya puesta en c); una palabra sola demasiado larga va entera
  function parte(c, txt, max) {
    const lineas = [];
    for (const p of txt.split(' ')) {
      const ult = lineas[lineas.length - 1];
      if (ult !== undefined && c.measureText(ult + ' ' + p).width <= max) lineas[lineas.length - 1] = ult + ' ' + p; else lineas.push(p);
    }
    return lineas;
  }
  // el bocadillo blanco de borde rosa (como el de Lola) a la derecha de su cara, con la colita hacia él
  function bocadillo(c, T, a, t) {
    const n = Math.min(est.txt.length, Math.floor((t - est.t0) * LETRAS));
    for (; est.dichas < n; est.dichas++) play('ppVoz', ppVozTono(est.id), est.txt[est.dichas]);   // el «bli bli» de cada letra nueva
    c.save();
    c.font = `700 ${Math.round(22 * PP_LETRA)}px ${PP_FUENTE}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    const S = sitio(T), lineas = parte(c, est.txt, S.linea), tw = Math.max(...lineas.map(l => c.measureText(l).width)), alto = 26 * PP_LETRA, nube = PP_IMG['as-bocadillo'];
    // escribe las `n` primeras letras repartidas por las líneas, centradas en (cx, cy)
    const escribe = (cx, cy, izq) => {
      let quedan = n;
      lineas.forEach((l, i) => { const y = cy + (i - (lineas.length - 1) / 2) * alto; c.fillText(l.slice(0, Math.max(0, quedan)), izq ?? cx - c.measureText(l).width / 2, y); quedan -= l.length + 1; });
    };
    const extra = (lineas.length - 1) * alto;
    if (nube) {   // la nube blandita de Yoshi (elegida por Pepins el 13-12), estirada al tamaño de la frase; su colita, abajo a la izquierda, mira al compañero
      const h = 84 + extra * 1.3, { x, y, w } = S.nube(a, tw, h);
      c.drawImage(nube, x, y, w, h);
      c.fillStyle = '#5a2a4a'; escribe(x + w / 2, y + h * 0.49);   // el centro entre el borde rosa de arriba y el de abajo, sin la colita (medido sobre la captura de Pepins del 16-12; tarea 901)
    } else {
      const h = 46 + extra, { x, y, w } = S.caja(a, tw, h);
      c.fillStyle = '#fff'; c.strokeStyle = '#ff7ac0'; c.lineWidth = 4; c.lineJoin = 'round';
      c.beginPath(); c.roundRect(x, y, w, h, 16); c.moveTo(x, y + h * 0.5 - 8); c.lineTo(x - 12, y + h * 0.5); c.lineTo(x, y + h * 0.5 + 8); c.fill(); c.stroke();
      c.fillStyle = '#5a2a4a'; escribe(0, y + h / 2 + 1, x + 16);
    }
    c.restore();
  }
  // un toque en (x, y): si le da a él mientras está fuera, se fastidia y se aparta. true si era para él
  function toca(T, x, y, t) {
    if (!listo() || est.fase === 'fuera' || est.fase === 'fastidio' || est.fase === 'sale') return false;
    const a = caja(T, t);
    if (x < 0 || x > a.x + a.w || y < a.y || y > a.y + a.h) return false;
    est.fase = 'fastidio'; est.t0 = t; play('ppAsomaNe');
    suelta(['f-gota'], 2, t);   // dos gotitas de sudor
    return true;
  }
  const fuera = () => est.fase === 'fuera';
  return Object.freeze({ empieza, habla, pinta, toca, listo, fuera });
})();

;
// Fans of Pop · MÁS COSAS QUE TOCAR alrededor del tablero (adaptador; tarea 724, ideas 1 a 3 que eligió Pepins el 09-12-2026, y en todos
// los mundos desde ese mismo día): 1) las cositas que flotan por el fondo se tocan, hacen pop (en cuadraditos en los mundos píxel) y a veces
// sueltan 1 moneda (tope al día); 2) en los mundos píxel, las bocas de la tubería del túnel brillan cuando un pop pasa por él y tiemblan al
// tocarlas; 3) el compañero de rescate del mundo, si
// ya lo tienes, se asoma encima del tablero (arriba a la izquierda), salta con los combos y, al tocarlo o tras un rato sin tocar, dice en un
// bocadillo como el de Lola una pista corta con la manita sobre la burbuja que toca (tarea 764). Nada tapa las burbujas ni gasta toques, y con
// «Ahorro de batería» no sale. Las reglas, en js/comun/dibujo/tablero-vida-reglas.js. Lo llaman js/principal.js (el toque),
// tunel-dibujo.js (la tubería), fondo.js (qué cosita se ve) y pintar.js (el compañero; la primera vez, empieza el tablero).
'use strict';
const PP_TABLERO_VIDA = (() => {
  const R = PP_TABLERO_VIDA_R, LUZ = 0.6, TIEMBLA = 0.35, SALTO = 0.6, LADO = 76;
  const est = { T: null, ocultas: {}, bocas: [], comp: null, combo: 0, salto: -Infinity, frase: 0, alegria: 0, bocadillo: null, firma: '', cambio: 0, avisado: false, veces: 0, manitas: 0 };
  const ahora = () => PP_FONDO_AGUA.ultimoT() || 0;
  // ¿hay vida en el tablero T? En un nivel del camino (no en la portada ni en los duelos) y sin «Ahorro de batería»
  const enNivel = T => !!T && !!T.d && !T.nim && PP_AHORRO.flotantes();
  const activo = T => enNivel(T) && T === est.T && PP_PANT.actual === 'sala' && !!PP_P && PP_P.T === T;
  // la primera vez que se pinta un tablero nuevo (pinta): todo de cero, el compañero del mundo si ya es tuyo y Lola lo explica (una vez cada cosa)
  function empieza(T) {
    Object.assign(est, { T, ocultas: {}, bocas: [], comp: null, combo: 0, salto: -Infinity, bocadillo: null, firma: '', cambio: ahora(), avisado: false, veces: 0, manitas: 0 });
    if (!enNivel(T)) return;
    const id = (PP_RESCATES[T.d.mundo] || [])[0] || (T.d.mundo === 0 ? PP_LLEGADA.IDS[0] : null);   // en el Jardín, el primero que llega
    if (id && ppCole().tiene[id]) est.comp = id;
    PP_ASOMA.empieza(est.comp);   // el que se asoma grande, si ya están sus dibujos de Yoshi (js/comun/dibujo/companero-asoma.js, tarea 764)
    ppTutorial('cositas');
    if (PP_FX.pixel) ppTutorial('pixelTubo');
    if (est.comp) ppTutorial('companeroAnima');
  }
  // chispas de colores que saltan desde (x, y) (las pinta ppPintaEfectos: en un mundo píxel, cuadraditos)
  function cuadraditos(x, y, n) {
    const cols = ['#ff5ca8', '#ffd04d', '#4fd1ff', '#7dff9a', '#ffffff'];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2, v = 120 + (k % 3) * 50;
      PP_FX.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: 4 + (k % 2) * 2, t: 0, vida: 0.6, col: cols[k % cols.length] });
    }
  }
  // dónde se asoma el compañero: encima de la esquina de arriba a la izquierda del tablero (mira a la derecha, hacia las burbujas)
  const compSitio = T => ppSitios(T.n).animador.sitio(ppGeomBase(T.n), LADO);
  // el bocadillo (como el de Lola): `txt` ya dicho en el idioma de la partida, y `pista`, la burbuja a la que apunta la manita (-1: ninguna)
  function habla(txt, pista) { est.bocadillo = { txt, pista, t0: ahora() }; est.salto = ahora(); play('ppPista'); }
  // al tocarlo: la pista de lo que falta (una por nivel y nunca en Difícil ni Pesadilla, Pepins 15-12); si no toca, una frase de ánimo
  function dice(T) {
    if (PP_ASOMA.listo()) { PP_ASOMA.habla(consejo(T), ahora()); est.veces++; return; }   // el grande: un consejo, sin manita
    const i = R.manita(T.d.dif, est.manitas) ? R.pista(T.sol) : -1;
    if (i >= 0) { habla(tr(R.PISTA), i); est.manitas++; } else habla(tr(R.frase(est.frase++)), -1);
  }
  // lo que dice el que se asoma (tarea 764): por turnos, la pista de este mundo (un compañero escondido aquí que te falta, o el rescate del
  // siguiente), una frase graciosa, un consejo del juego y una cifra tuya (js/comun/dibujo/companero-dice-reglas.js)
  function consejo(T) {
    const m = T.d.mundo, cole = ppCole(), tiene = cole.tiene, pistas = [];
    for (const [id, p] of Object.entries(PP_ESC.DONDE)) if (p.mundo === m && !tiene[id]) pistas.push(p.momento === 'noche' ? R.ESCONDIDO_NOCHE : R.ESCONDIDO);
    const sig = (PP_RESCATES[m + 1] || [])[0];
    if (sig && sig !== 'copia' && !tiene[sig] && PP_MUNDOS[m + 1]) pistas.push(R.RESCATE);
    const cifras = PP_AMIGO_FICHA.cifrasPropias({ mejor: SAVE.mejor, diasSeguidos: SAVE.diasSeguidos, cole });
    const f = PP_COMP_DICE.elige(est.frase++, { pistas: [...new Set(pistas)], cifras });
    return f.v ? tr(f.t, f.v) : tr(f.t);
  }
  // ¿hay algo más hablando o mandando en el tablero (Lola, una ayuda o una habilidad)? Entonces el compañero no avisa solo
  const ocupado = T => !!PP_LOLA.actual || PP_LOLA.cola.length > 0 || !!PP_AYUDA.modo || !!T.habModo;
  // sin tocar un rato, avisa solo UNA vez por nivel (si quieres más, lo tocas); cualquier cambio del tablero reinicia la espera
  function vigila(T, t) {
    const f = R.firma(T.toques, T.pops, T.sol.size);
    if (f !== est.firma || ocupado(T)) { est.firma = f; est.cambio = t; est.bocadillo = null; return; }
    if (PP_ASOMA.listo()) { if (est.veces < R.VECES && PP_ASOMA.fuera() && !T.hecho && R.ocioso(t, est.cambio)) { est.cambio = t; dice(T); } return; }   // el grande vuelve a salir tras otro rato quieto
    if (!est.avisado && !T.hecho && R.ocioso(t, est.cambio)) { est.avisado = true; dice(T); }
  }
  // el bocadillo blanco de borde rosa, a la derecha del compañero con la colita hacia él, y la manita sobre la burbuja
  function pintaBocadillo(c, T, s, t) {
    const b = est.bocadillo;
    if (!b || !R.vivo(b.t0, t)) { est.bocadillo = null; return; }
    c.save();
    c.font = `700 ${Math.round(24 * PP_LETRA)}px ${PP_FUENTE}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    const { x, y, w, maximo } = ppSitios(T.n).animador.globo(s, c.measureText(b.txt).width), h = 48;
    c.fillStyle = '#fff'; c.strokeStyle = '#ff7ac0'; c.lineWidth = 4; c.lineJoin = 'round';
    c.beginPath(); c.roundRect(x, y, w, h, 16); c.moveTo(x, y + h * 0.5 - 8); c.lineTo(x - 12, y + h * 0.5); c.lineTo(x, y + h * 0.5 + 8); c.fill(); c.stroke();
    c.fillStyle = '#5a2a4a'; c.fillText(b.txt, x + 18, y + h / 2 + 1, maximo);
    c.restore();
    if (b.pista >= 0 && T.sol.has(b.pista)) { const [mx, my] = ppCentro(ppGeom(T.n), b.pista); ppMano(c, mx, my, t); }
  }
  // tras un toque (desde tunel-dibujo.js): las bocas de cada pop que ha cruzado el túnel brillan y escupen un cuadradito
  function tunel(T, i, r) {
    if (!activo(T) || !T.mask) return;
    const t0 = ahora(), todas = PP_TUNEL_DIBUJO.bocas(T);
    for (const o of R.cruces(i, ppVecinasTunel(T.n, T.mask, i), r.pops)) {
      const porFila = R.porFila(T.n, i, o);
      for (const j of [i, o]) {
        est.bocas.push({ i: j, porFila, t0, tiembla: false });
        const b = todas.find(x => x.i === j && x.porFila === porFila);
        if (b) cuadraditos(b.x, b.y, 3);
      }
    }
  }
  // cómo pinta tunel-dibujo.js la boca de la casilla i: { luz (0 a 1), tiembla }
  function boca(i, porFila, t) {
    let luz = 0, tiembla = false;
    for (const e of est.bocas) {
      if (e.i !== i || e.porFila !== porFila) continue;
      const pasa = t - e.t0;
      if (pasa >= 0 && pasa < LUZ) luz = Math.max(luz, 1 - pasa / LUZ);
      if (e.tiembla && pasa >= 0 && pasa < TIEMBLA) tiembla = true;
    }
    return { luz, tiembla };
  }
  // una cosita reventada paga: a veces 1 moneda, con el tope al día (SAVE.cositasMonedas lleva la cuenta de hoy). true si la dio.
  // También la usa el camino del Mundo Píxel (js/comun/camino/camino-vida.js, tarea 718): el tope es el mismo para los dos
  function cositaPaga() {
    const m = R.moneda(SAVE.cositasMonedas, ppHoy(), Math.random());
    SAVE.cositasMonedas = m.est;
    if (m.da) SAVE.monedas += 1;
    ppGuarda();
    return m.da;
  }
  // la cosita del fondo bajo el dedo (x, y) a la hora t, sin contar las que están en `ocultas`, o -1 (también la usa el camino)
  function cositaEn(x, y, t, ocultas) {
    const lista = PP_FONDO_AGUA.figuras().map((o, k) => { const p = ppFlotantePos(k, t, o); return { k, x: p.x, y: p.y, r: p.tam * 0.5 }; })
      .filter(o => R.seVe(ocultas, o.k, t));
    return R.cositaEn(lista, x, y);
  }
  // una cosita del fondo revienta: cuadraditos, pop y, a veces, una moneda
  function revientaCosita(k, x, y, t) {
    est.ocultas = R.revienta(est.ocultas, k, t);
    cuadraditos(x, y, 12); play('ppPop', k);
    if (cositaPaga()) ppFlota(tr('+1 moneda'), x, y - 30, '#e09a00');
  }
  function tocaCosita(T, x, y, t) {
    const b = ppGeomBase(T.n);
    if (x >= b.x && x <= b.x + b.lado && y >= b.y && y <= b.y + b.lado) return false;   // detrás del tablero, nada
    const k = cositaEn(x, y, t, est.ocultas);
    if (k < 0) return false;
    revientaCosita(k, x, y, t);
    return true;
  }
  // un toque en la sala (desde js/principal.js, antes que el zoom): true si era para algo de aquí. Las burbujas van siempre primero
  function toca(x, y) {
    const T = PP_P && PP_P.T;
    if (!activo(T) || T.hecho || ppCeldaEn(ppGeom(T.n), x, y) >= 0) return false;
    const t = ahora();
    if (PP_ASOMA.toca(T, x, y, t)) return true;   // al grande lo apartas
    if (est.comp && !PP_ASOMA.listo()) { const s = compSitio(T); if (Math.hypot(s.x - x, s.y - y) < LADO * 0.5) { dice(T); return true; } }
    const b = PP_TUNEL_DIBUJO.bocas(T).find(o => Math.hypot(o.x - x, o.y - y) < o.r * 1.2);
    if (b) { est.bocas.push({ i: b.i, porFila: b.porFila, t0: t, tiembla: true }); cuadraditos(b.x, b.y, 4); play('ppUnpop', b.i); return true; }
    return tocaCosita(T, x, y, t);
  }
  // en el fondo (fondo.js): ¿se pinta la figura k? La reventada no, hasta que vuelve
  const seVe = (k, t) => !est.T || R.seVe(est.ocultas, k, t);
  // el compañero (desde ppPintaSala): salta cuando sube el combo; el grande, con un combazo, se asoma a celebrarlo
  function pinta(c, T, t) {
    if (T !== est.T) empieza(T);
    if (!activo(T)) return;
    est.bocas = est.bocas.filter(e => t - e.t0 < LUZ);
    if (!est.comp) return;
    vigila(T, t);
    if (R.salta(est.combo, T.combo || 0)) est.salto = t;
    if (PP_ASOMA.listo() && R.celebra(est.combo, T.combo || 0) && PP_ASOMA.fuera()) PP_ASOMA.habla(tr(R.alegria(est.alegria++)), t);   // el grande sale a celebrar el combazo (no cuenta en las 3 veces)
    est.combo = T.combo || 0;
    if (PP_ASOMA.listo()) return;   // el grande se pinta encima del marcador (asoma)
    const s = compSitio(T), k = (t - est.salto) / SALTO, alto = k >= 0 && k < 1 ? Math.sin(k * Math.PI) * 26 : 0;
    c.save(); c.imageSmoothingEnabled = false;
    if (!ppDibujaEn(c, 'sl-' + est.comp, s.x, s.y - alto, LADO)) ppSlimeRepuesto(c, est.comp, s.x, s.y - alto, LADO * 0.4, t, 1);
    ppTrajePinta(c, est.comp, s.x, s.y - alto, LADO);
    c.restore();
    pintaBocadillo(c, T, s, t);
  }
  // el grande que se asoma (desde ppPintaSala, después del marcador: así queda encima de las ayudas)
  function asoma(c, T, t) { if (activo(T)) PP_ASOMA.pinta(c, T, t); }
  return Object.freeze({ empieza, toca, tunel, boca, seVe, pinta, asoma, cositaPaga, cositaEn });
})();

;
// Fans of Pop · EL ENCUADRE DEL FONDO, las reglas (tarea 761, Pepins 13-12-2026): en algunos mundos los botones de abajo del camino tapan
// lo importante del dibujo de Yoshi. Sin tocar el dibujo, se sube al pintarlo esa fracción del alto, y la franja de abajo se rellena con
// el propio fondo reflejado (queda bajo los botones), como hizo la región 4 en sus PNG (herramientas/comfyui/pop/preparar_region4.py, SUBE).
// Dominio puro: sin DOM ni lienzo. trozos() dice qué rectángulos de la imagen se pintan y dónde; lo pinta js/comun/camino/fondo-encuadre.js.
'use strict';
const PP_FONDO_ENCUADRE_REGLAS = Object.freeze((() => {
  // elegidos por Pepins con capturas del camino (13-12): la colmena se queda como está; el mirador sube poco para no cortar el globo
  const SUBE = Object.freeze({ 'fondo-mirador': 0.10, 'fondo-cueva': 0.14, 'fondo-volcan': 0.12, 'fondo-aurora': 0.15, 'fondo-tesoro': 0.10 });
  const de = k => SUBE[k] || 0;
  const rect = (sx, sy, sw, sh, dy, espejo) => Object.freeze({ sx, sy, sw, sh, dx: 0, dy, dw: sw, dh: sh, espejo });
  // lo que se pinta, en orden, en un lienzo de w×h con la imagen original de w×h: el dibujo subido y, debajo, su franja de abajo reflejada
  function trozos(sube, w, h) {
    const c = Math.round(h * Math.min(Math.max(sube, 0), 0.5));
    if (!c) return Object.freeze([rect(0, 0, w, h, 0, false)]);
    return Object.freeze([rect(0, c, w, h - c, 0, false), rect(0, h - c, w, c, h - c, true)]);
  }
  return { de, trozos, SUBE };
})());

;
// Fans of Pop · EL ENCUADRE DEL FONDO en el lienzo (tarea 761): prepara una sola vez, en un lienzo aparte, el dibujo de fondo subido según
// js/comun/camino/fondo-encuadre-reglas.js, y lo devuelve en lugar de la imagen. Lo usa ppPintaFondo (js/comun/dibujo/fondo.js).
'use strict';
const PP_FONDO_ENCUADRE = (() => {
  const R = PP_FONDO_ENCUADRE_REGLAS;
  const hechos = new Map();   // imagen original -> su lienzo ya encuadrado
  function pinta(c, im, t) {
    if (!t.espejo) { c.drawImage(im, t.sx, t.sy, t.sw, t.sh, t.dx, t.dy, t.dw, t.dh); return; }
    c.save(); c.translate(0, t.dy + t.dh); c.scale(1, -1); c.drawImage(im, t.sx, t.sy, t.sw, t.sh, t.dx, 0, t.dw, t.dh); c.restore();
  }
  function prepara(k, im, sube) {
    const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    const lz = document.createElement('canvas'); lz.width = w; lz.height = h;
    const c = lz.getContext('2d'); c.imageSmoothingEnabled = !PP_YOSHI.esPixel(k);   // un mundo píxel, sin suavizado
    for (const t of R.trozos(sube, w, h)) pinta(c, im, t);
    return lz;
  }
  // el dibujo del fondo `k` listo para pintar: el subido si el mundo lo pide, si no la misma imagen (también si aún no ha cargado)
  function de(k, im) {
    const sube = R.de(k);
    if (!sube || !im || !(im.naturalWidth || im.width)) return im;
    if (!hechos.has(im)) hechos.set(im, prepara(k, im, sube));
    return hechos.get(im);
  }
  return Object.freeze({ de });
})();

;
// Fans of Pop · EL FONDO de los mundos (antes en pintar.js): el dibujo de Yoshi a pantalla entera, de noche o en rojo según la dificultad,
// y lo que flota por delante (figuras y burbujitas). Desde la tarea 655 (ADR 320) lo que flota se mueve como en agua al inclinar el móvil
// (INCLINACION de core y las reglas de js/comun/dibujo/agua-reglas.js); el dibujo de fondo no se mueve nunca (Pepins: «me marea»).
// Con «Ahorro de batería» no hay figuras ni burbujitas, y entonces tampoco se lee el sensor.
'use strict';
// el agua de las cositas que flotan: un solo estado para todas las pantallas que pintan un fondo (camino, nivel, portada, duelos…),
// que avanza cada vez que se pinta un fondo con la inclinación de ahora (cero si core no la trae o está apagada)
const PP_FONDO_AGUA = (() => {
  const R = PP_AGUA_REGLAS;
  const e = { figuras: R.quietas(12), burbujitas: R.quietas(10), t: null };
  function avanza(t) {
    const inc = typeof INCLINACION !== 'undefined' ? INCLINACION.valor() : { x: 0, y: 0 };
    const dt = e.t === null ? 0 : t - e.t; e.t = t;
    e.figuras = R.avanza(e.figuras, R.pesoFigura, inc, dt);
    e.burbujitas = R.avanza(e.burbujitas, () => R.PESO_BURBUJITA, inc, dt);
    return { figuras: e.figuras, burbujitas: e.burbujitas };
  }
  const reinicia = () => { e.figuras = R.quietas(12); e.burbujitas = R.quietas(10); e.t = null; };
  return Object.freeze({ avanza, reinicia, ultimoT: () => e.t, figuras: () => e.figuras });
})();
// el fondo de un nivel: el de su ficha (`d.fondo`, el Mundo de Nieve: js/comun/evento/evento-niveles.js) si su dibujo ya llegó y, si no, el de su mundo
const ppFondoDeNivel = d => (d.fondo && ppTieneImg(d.fondo) ? d.fondo : PP_MUNDOS[d.mundo].fondo);
// `noche`: el modo difícil (el mismo fondo, oscurecido: ppNoche en mapa.js)
// `flota` ({ lista, n }): otras cositas y cuántas (la portada al azar, js/comun/pantallas/portada-azar.js); sin él, las del mundo
function ppPintaFondo(c, k, t, noche = false, flota = null) {
  PP_YOSHI.pide(k);   // y, si es de la región 2, sus dibujos
  if (noche) PP_YOSHI.pideNoche(k, noche);   // el de noche o de pesadilla de Yoshi, solo si se juega en esa dificultad (tarea 851)
  // el fondo de noche (difícil) o de Pesadilla pintado por Yoshi, si ya llegó (js/comun/dibujo/yoshi-nuevo.js: nocheDe): el mismo dibujo con cosas añadidas
  const deNoche = k + (noche === 2 ? '-pesadilla' : '-dificil'), nocheImg = noche ? PP_IMG[deNoche] : null;
  const im = PP_FONDO_ENCUADRE.de(k, nocheImg || PP_IMG[k]);   // algunos mundos, recolocados para que el camino no tape el dibujo (tarea 761)
  if (im) ppPintaDibujoFondo(c, im, k, nocheImg ? deNoche : k);
  else {
    const gr = c.createLinearGradient(0, 0, 0, PP_V.H); gr.addColorStop(0, k === 'fondo-jefe' ? '#ffe3a8' : '#ffd1ec'); gr.addColorStop(1, k === 'fondo-jefe' ? '#ffb8d0' : '#c8f0ff');
    c.fillStyle = gr; c.fillRect(0, 0, PP_V.W, PP_V.H);
  }
  if (!nocheImg) { if (noche === 2) ppRojo(c, t); else if (noche) ppNoche(c, t); }   // sin dibujo de Yoshi: difícil, de noche por código · pesadilla, en rojo
  if (!PP_AHORRO.flotantes()) return;   // «Ahorro de batería»: el fondo, solo con su dibujo (js/comun/partida/ahorro-juego.js)
  ppPintaFlotantes(c, k, t, PP_FONDO_AGUA.avanza(t), flota);
}
// el dibujo del mundo `k` a lienzo entero o, apaisado, compuesto con sus lados (js/comun/dibujo/fondo-apaisado.js): los pintados de
// `dibujo` (el fondo que se ve: el de siempre o el de su dificultad) si ya llegaron y, mientras, él mismo difuminado
function ppPintaDibujoFondo(c, im, k, dibujo) {
  const liso = PP_LISO && !PP_YOSHI.esPixel(k);   // un mundo píxel, sin suavizado
  if (PP_V.forma === 'apaisada') {
    const ancho = PP_FONDO_ENCUADRE.de(k, PP_FONDO_ANCHO.de(dibujo));
    PP_FONDO_APAISADO.pinta(c, { im, ancho, liso, ...PP_DISPOSICION.fondo(PP_V, im.width, im.height, ancho) });
    return;
  }
  c.imageSmoothingEnabled = liso; c.drawImage(im, 0, 0, PP_V.W, PP_V.H);
}
// dónde está la figura `k2` a la hora `t` y su tamaño (`o`: lo que la mueve el agua); también lo usa el toque de js/comun/dibujo/tablero-vida.js
function ppFlotantePos(k2, t, o) {
  const vel = 14 + (k2 * 7) % 17, alto = PP_V.H + 160, y = alto - 80 - ((t * vel + k2 * 211) % alto) + o.dy;
  const x = ((k2 * 131) % (PP_V.W - 40)) + 20 + Math.sin(t * 0.6 + k2 * 1.7) * 26 + o.dx;
  return { x, y, tam: 64 + (k2 % 3) * 22 };
}
// lo que flota por el fondo: unicornios, arcoíris, capibaras, animalitos y chuches (Yoshi) subiendo despacio y balanceándose,
// y burbujitas entre medias. Cada uno con su velocidad, tamaño y vaivén, que salen de t; el agua (`a`) les suma lo que las mueve el móvil.
function ppPintaFlotantes(c, k, t, a, flota = null) {
  const suyas = (flota ? flota.lista : PP_FLOTA_MUNDO[k] || PP_YOSHI.flotasDe(k)).filter(k2 => PP_IMG[k2]);   // las del mundo (js/comun/dibujo/sprites.js); si aún no hay, la mezcla
  const hay = suyas.length >= 3 ? suyas : PP_FLOTANTES.filter(k2 => PP_IMG[k2]);
  for (let k2 = 0, n = flota ? flota.n : 12; k2 < n; k2++) {
    const o = a.figuras[k2 % a.figuras.length], { x, y, tam } = ppFlotantePos(k2, t, o);   // pasadas las 12 del agua, comparten su vaivén
    if (!PP_TABLERO_VIDA.seVe(k2, t) || !PP_CAMINO_VIDA.seVe(k2, t)) continue;   // la que acabas de reventar tarda un poco en volver (tareas 724 y 718)
    if (hay.length) {
      const k3 = hay[k2 % hay.length], sp = PP_YOSHI.flotante(k3, PP_IMG);
      if (flota) c.imageSmoothingEnabled = PP_LISO && !PP_YOSHI.esPixel(k3);   // en la portada se mezclan las píxel con las lisas
      c.save(); c.globalAlpha = 0.85; c.translate(x, y); c.rotate(Math.sin(t * 0.9 + k2) * 0.18 + o.vx * 0.0015);   // se ladea un poco al deslizarse
      ppDibujaEn(c, sp, 0, 0, tam, true); c.restore();
    } else { c.save(); c.globalAlpha = 0.5; c.beginPath(); c.arc(x, y, 8 + (k2 % 4) * 5, 0, Math.PI * 2); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.restore(); }
  }
  c.save(); c.globalAlpha = 0.55;
  for (let k2 = 0; k2 < 10; k2++) {
    const o = a.burbujitas[k2], y = (PP_V.H + 40 - ((t * (24 + k2 * 5) + k2 * 173) % (PP_V.H + 80))) + o.dy, x = ((k2 * 97 + Math.sin(t + k2) * 20) % PP_V.W) + o.dx;
    c.beginPath(); c.arc(x, y, 5 + (k2 % 4) * 3, 0, Math.PI * 2); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  }
  c.restore();
}

;
// Fans of Pop · los EFECTOS DE NAVIDAD del Mundo de Nieve (tarea 857; Pepins, 16-12-2026, «todas, como recomiendas»): la nevada que cae
// despacio sobre el tablero y la forma de copo o estrella de las chispas. Solo en un estilo con `nevada` (js/comun/mundos/estilo-mundo.js).
// Dónde cae cada copo sale del tiempo y de su número (sin azar ni estado), así que se pinta igual en cada fotograma.
'use strict';
const PP_NAVIDAD_FX = (() => {
  const COPOS = 26, ANCHO = 540;   // ANCHO: el del lienzo vertical, si no se dice otro
  // un número de 0 a 1 fijo para el copo k y la sal s
  const fijo = (k, s) => { const x = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  // los copos a los t segundos en una pantalla de `alto` por `ancho`: { x, y, r }
  function copos(t, alto, ancho = ANCHO) {
    const res = [];
    for (let k = 0; k < COPOS; k++) {
      const v = 28 + fijo(k, 1) * 36, largo = alto + 40;
      const y = ((t * v + fijo(k, 2) * largo) % largo) - 20;
      res.push({ x: fijo(k, 3) * ancho + Math.sin(t * 0.7 + k) * 14, y, r: 2.2 + fijo(k, 4) * 3 });
    }
    return res;
  }
  function pinta(c, T, t) {
    if (!ppEstiloDeTablero(T).nevada) return;
    c.save(); c.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (const p of copos(t, PP_V.H, PP_V.W)) { c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); }
    c.restore();
  }
  // una chispa con forma: 'copo' (seis brazos) o 'estrella' (cinco puntas), del radio r
  function forma(c, p, r) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.t * 4);
    if (p.forma === 'copo') {
      c.strokeStyle = p.col; c.lineWidth = Math.max(1.2, r * 0.45); c.lineCap = 'round'; c.beginPath();
      for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.moveTo(-Math.cos(a) * r * 1.6, -Math.sin(a) * r * 1.6); c.lineTo(Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6); }
      c.stroke();
    } else {
      c.fillStyle = p.col; c.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? r * 0.8 : r * 1.9; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
      c.closePath(); c.fill();
    }
    c.restore();
  }
  return Object.freeze({ COPOS, copos, pinta, forma });
})();

;
// Fans of Pop · La NATA DE GOTEO de la burbuja doble (tarea 864, ADR 422): la dibujó Yoshi (preparar_goteo_pop.py) y aquí baja por la
// burbuja cuando aparece, como un glaseado que cae.
'use strict';
const PP_GOTEO = (() => {
  const DURA = 0.7, FILA = 0.07;   // segundos que tarda en bajar y retraso de cada fila
  const OLVIDA = 0.3;              // una casilla sin pintarse este rato es otra doble nueva: vuelve a caer
  const casillas = new Map();

  // ¿ese dibujo es una doble de goteo? (las teñidas por fila acaban en ~N)
  const es = k => (k.startsWith('pops/') || k.startsWith('b-')) && k.includes('-doble');

  // Cuánto ha bajado (0 a 1) la nata de la casilla `i` en el momento `t` (segundos)
  function avance(i, fila, t) {
    let c = casillas.get(i);
    if (!c || t < c.visto || t - c.visto > OLVIDA) { c = { desde: t + fila * FILA, visto: t }; casillas.set(i, c); }
    c.visto = t;
    const k = Math.min(1, Math.max(0, (t - c.desde) / DURA));
    return 1 - (1 - k) * (1 - k);   // rápida al salir y suave al llegar
  }

  // Pinta la doble `doble` sobre el pop sin nata `base`, destapada de arriba abajo con el borde en ondas
  function pinta(c, base, doble, y, lado, p) {
    if (p >= 1) { ppDibujaEn(c, doble, 0, y, lado, true); return; }
    ppDibujaEn(c, base, 0, y, lado, true);
    if (p <= 0) return;
    const x0 = -lado / 2, corte = y - lado / 2 + lado * p, onda = lado * 0.07 * (1 - p);
    c.save(); c.beginPath(); c.moveTo(x0, y - lado / 2); c.lineTo(x0 + lado, y - lado / 2);
    for (let n = 12; n >= 0; n--) c.lineTo(x0 + lado * n / 12, corte + onda * Math.sin(n * Math.PI / 2));
    c.closePath(); c.clip();
    ppDibujaEn(c, doble, 0, y, lado, true);
    c.restore();
  }

  return Object.freeze({ es, avance, pinta });
})();
