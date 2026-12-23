// Fans of Pop · MUNDOS EVENTO en el juego (tarea 857): SAVE.evento al día con la hora, copos y estrellas por victoria y la entrada a un nivel del Mundo de Nieve.
// Las reglas están en js/comun/evento/evento.js (PP_EVENTO) y los niveles en evento-niveles.js; aquí solo la partida guardada y la hora (ppFeriaAhora, la de la Feria).
// Solo en la alfa y en desarrollo (ppEsPruebas). Las estrellas del evento van aparte: no tocan SAVE.mejor ni el camino.
'use strict';
const PP_EVENTO_ID = PP_EVENTO.EVENTOS[0].id;
// pone SAVE.evento al día: { estado (de PP_EVENTO), estrellas: { nivel: n }, pendientes: premios de un evento ya cerrado por entregar }. Devuelve la ventana
function ppEventoAlDia() {
  const v = PP_EVENTO.ventana(ppFeriaAhora(), PP_EVENTO_ID);
  const E = SAVE.evento || {};
  const r = PP_EVENTO.alDia(E.estado, v);
  SAVE.evento = { ...E, estado: r.estado, estrellas: E.estrellas || {}, pendientes: [...(E.pendientes || []), ...r.entregar] };   // ...E: guarda también lo de la pantalla (exclusivos, entregados, bienvenida, estreno)
  if (r.entregar.length) ppGuarda();
  return v;
}
// una victoria del nivel l: suma los copos si el evento está abierto y guarda sus estrellas. Devuelve { n, subio } o null (cerrado)
function ppEventoGana(estrellas, jefe, l) {
  if (!ppEsPruebas()) return null;
  const v = ppEventoAlDia();
  if (!v.abierta) return null;
  const n = PP_EVENTO.copos(estrellas, jefe), r = PP_EVENTO.suma(SAVE.evento.estado, n);
  if (!r.ok) return null;
  const x = PP_EVENTO.daExtras(r.estado);   // pasados los 50 copos, un Muñeco de Nieve repetido cada 5
  SAVE.evento.estado = x.estado;
  for (let k = 0; k < x.n; k++) ppViaGana(PP_EVENTO.EXTRA.companero);
  SAVE.evento.estrellas[l] = Math.max(SAVE.evento.estrellas[l] || 0, estrellas);
  ppGuarda();
  return { n, subio: r.subio, extras: x.n };
}
// el final de un nivel del evento (lo llama ppSalaHecha): solo copos, sin premio de camino, tickets ni pase
function ppEventoHecha(T) {
  T.premio = { monedas: 0, cofre: 0 };
  T.evento = ppEventoGana(T.estrellas, T.d.jefe, T.d.l);
  ppBarraAyudas();
  ppVentanaSalaHecha();
}
// entra en el nivel l del Mundo de Nieve; no hace nada fuera de la alfa o con el evento cerrado
function ppEventoEntra(l) {
  if (!ppEsPruebas() || !ppEventoAlDia().abierta) return;
  const d = ppEventoFicha(l);
  if (!PP_P && !ppSigueCamino()) ppNuevaRuta();   // sin ruta en marcha (nadie ha pulsado JUGAR aún), la de siempre
  if (d) ppEntraEn(d, tr('Mundo de Nieve') + ' · ' + l);
}
