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
