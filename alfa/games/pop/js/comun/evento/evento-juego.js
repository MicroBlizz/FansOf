// Fans of Pop · MUNDOS EVENTO en el juego (tarea 857): SAVE.evento al día con la hora, copos y estrellas por victoria y la entrada a un nivel del Mundo de Nieve.
// Las reglas están en js/comun/evento/evento.js (PP_EVENTO) y los niveles en evento-niveles.js; aquí solo la partida guardada y la hora (ppFeriaAhora, la de la Feria).
// Abierto a todos (Pepins, 23-12-2026). Las estrellas del evento van aparte: no tocan SAVE.mejor ni el camino.
'use strict';
const PP_EVENTO_ID = PP_EVENTO.EVENTOS[0].id;
// pone SAVE.evento al día: { estado (de PP_EVENTO), estrellas: { nivel: n }, pendientes: premios de un evento ya cerrado por entregar }. Devuelve la ventana
function ppEventoAlDia() {
  const v = PP_EVENTO.ventana(ppFeriaAhora(), PP_EVENTO_ID);
  const E = SAVE.evento || {};
  const r = PP_EVENTO.alDia(E.estado, v);
  // con el evento cerrado, los regalos de Difícil y Pesadilla alcanzados y sin recoger también se entregan solos
  const m = v.abierta ? { premios: [], cogidos: E.regalosModo || [] } : PP_EVENTO_MODOS.liquida(E.estrellas, E.regalosModo);
  const entregar = [...r.entregar, ...m.premios];
  SAVE.evento = { ...E, estado: r.estado, estrellas: E.estrellas || {}, regalosModo: [...m.cogidos], pendientes: [...(E.pendientes || []), ...entregar] };   // ...E: guarda también lo de la pantalla (exclusivos, entregados, bienvenida, estreno)
  if (entregar.length) ppGuarda();
  return v;
}
// una victoria del nivel l: suma los copos si el evento está abierto y guarda sus estrellas. Devuelve { n, subio } o null (cerrado)
function ppEventoGana(estrellas, jefe, l, modo = 0) {
  const v = ppEventoAlDia();
  if (!v.abierta) return null;
  const n = PP_EVENTO.copos(estrellas, jefe), r = PP_EVENTO.suma(SAVE.evento.estado, n);
  if (!r.ok) return null;
  const x = PP_EVENTO.daExtras(r.estado);   // pasados los 50 copos, un Muñeco de Nieve repetido cada 5
  SAVE.evento.estado = x.estado;
  for (let k = 0; k < x.n; k++) ppViaGana(PP_EVENTO.EXTRA.companero);
  const k = PP_EVENTO_MODOS.clave(modo, l);
  SAVE.evento.estrellas[k] = Math.max(SAVE.evento.estrellas[k] || 0, estrellas);
  ppGuarda();
  return { n, subio: r.subio, extras: x.n };
}
// el final de un nivel del evento (lo llama ppSalaHecha): solo copos, sin premio de camino, tickets ni pase
function ppEventoHecha(T) {
  const d = T.d;
  if (d.fases > 1) {   // el CEO Papá Noel: tres tableros seguidos; cuentan las estrellas del peor
    PP_P.evPeor = d.fase ? Math.min(PP_P.evPeor, T.estrellas) : T.estrellas;
    if (d.fase + 1 < d.fases) { ppEventoSiguienteFase(T); return; }
    T.estrellas = PP_P.evPeor;
  }
  T.premio = { monedas: 0, cofre: 0 };
  T.evento = ppEventoGana(T.estrellas, d.jefe, d.l, d.modo);
  ppBarraAyudas();
  ppVentanaSalaHecha();
}
// el CEO aguanta otro tablero: se avisa y entra el siguiente. Entre tablero y tablero no se pierde corazón por salir
function ppEventoSiguienteFase(T) {
  const d = T.d, quedan = d.fases - d.fase - 1;
  ppMarcaDentro(false);
  ppFlota(quedan === 1 ? tr('¡Un tablero más!') : tr('¡Quedan {n} tableros!', { n: quedan }), null, 'medio', '#ff4f5e');
  setTimeout(() => {
    if (!PP_P || PP_P.T !== T || PP_PANT.actual !== 'sala') return;
    if (ppEventoAlDia().abierta) ppEventoEntra(d.l, d.modo, d.fase + 1); else ppIrA('mapa');   // cerrado entre dos tableros: al camino
  }, 1100);
}
// entra en el nivel l del Mundo de Nieve en ese modo; no hace nada con el evento cerrado. Los modos y el CEO, de momento solo en pruebas
function ppEventoEntra(l, modo = 0, fase = 0) {
  if (!ppEventoAlDia().abierta) return;
  const nuevo = ppEsPruebas(), fases = nuevo && l === PP_EVENTO_JEFE ? PP_EVENTO_MODOS.FASES_JEFE : 1;
  const d = ppEventoFicha(l, nuevo ? modo : 0, fase, fases);
  if (!PP_P && !ppSigueCamino()) ppNuevaRuta();   // sin ruta en marcha (nadie ha pulsado JUGAR aún), la de siempre
  if (!d) return;
  const nombre = fases > 1 ? tr('CEO Papá Noel') : tr('Mundo de Nieve') + ' · ' + l;
  ppEntraEn(d, d.modo ? nombre + ' · ' + tr(PP_EVENTO_MODOS.NOMBRES[d.modo]) : nombre);
}
