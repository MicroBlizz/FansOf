// Fans of Pop · MUNDO DE NIEVE, lo que se ve (tarea 857): qué estado tiene cada nodo del camino y cada tramo de la barra de copos, la línea de la victoria,
// a dónde va SIGUIENTE, cómo se separa un premio con exclusivo y los copos que caen de adorno. Dominio puro: sin DOM, reloj, azar propio (llega por parámetro) ni SAVE.
// Los datos del evento (tramos, copos) son de PP_EVENTO (js/comun/evento/evento.js); el dibujo, de evento-dibujos.js y evento-pantalla.js.
'use strict';
const PP_EVENTO_VISTA = Object.freeze((() => {
  // nombre (en español, pasa por tr() al enseñarlo) de cada exclusivo: «tipo:id»; si falta, se dice el id. El catálogo real lo hará otro nodo (ppEventoEntregaExclusivo)
  const NOMBRES = Object.freeze({ 'avatar:duende': 'Duende', 'skin:bola-navidad': 'Bola de Navidad', 'marco:acebo': 'Marco de acebo', 'companero:copito': 'Muñeco de Nieve', 'avatar:ceonavidad': 'CEO Papá Noel' });
  // cada tramo con su estado: 'cogido', 'listo' (alcanzado y sin recoger) o 'cerrado' (aún no se llega)
  function tramos(estado) {
    const alcanzados = PP_EVENTO.tramo(estado.copos);
    return PP_EVENTO.TRAMOS.map((t, k) => Object.freeze({
      k, copos: t.copos, premio: t.premio, exclusivo: t.premio.exclusivo || null,
      estado: estado.cogidos.includes(k) ? 'cogido' : (k < alcanzados ? 'listo' : 'cerrado')
    }));
  }
  // los `total` niveles del camino: ganado (con sus estrellas), siguiente (el primero sin ganar) o pendiente
  function nodos(estrellas, total) {
    const e = estrellas || {}, lista = [];
    let sig = 0;
    for (let l = 1; l <= total; l++) {
      const n = Math.min(3, e[l] | 0);
      if (!n && !sig) sig = l;
      lista.push(Object.freeze({ l, estrellas: n, jefe: l === total, estado: n ? 'ganado' : (l === sig ? 'siguiente' : 'pendiente') }));
    }
    return Object.freeze(lista);
  }
  // el regalo flocado de un tramo (clave de img-liso/): abierto si ya está cogido, dorado si es exclusivo, cofre si el premio es un cofre y, si no, rojo, verde o azul por turnos;
  // null si Yoshi aún no ha dado esa imagen (`tieneImg(clave)`): entonces va la cajita de código
  function regalo(T, tieneImg) {
    const clave = T.estado === 'cogido' ? 'ev-regalo-abierto' : T.exclusivo ? 'ev-regalo-oro' : T.premio.cofre ? 'ev-cofre' : ['ev-regalo-rojo', 'ev-regalo-verde', 'ev-regalo-azul'][T.k % 3];
    return tieneImg(clave) ? clave : null;
  }
  // los copos de lo que acaba de pasar en el nivel (T.evento de ppEventoHecha: { n, subio } o null)
  function linea(ev) {
    if (!ev || !(ev.n > 0)) return null;
    return Object.freeze({ n: ev.n, uno: ev.n === 1, nuevo: ev.subio > 0, extras: ev.extras > 0 ? ev.extras : 0 });
  }
  // lo que hace SIGUIENTE tras ganar el nivel l de `total`: el siguiente nivel o, tras el último, volver a la ventana del evento
  function siguiente(l, total) {
    return l < total ? Object.freeze({ tipo: 'nivel', l: l + 1 }) : Object.freeze({ tipo: 'ventana' });
  }
  // un premio de tramo partido en lo que entrega ppDaPremio (`base`) y su exclusivo (o null)
  function separa(premio) {
    const { exclusivo, ...base } = premio;
    return Object.freeze({ base: Object.freeze(base), exclusivo: exclusivo || null });
  }
  // qué pasa al entregar un exclusivo: su tipo, su id y su nombre (el de NOMBRES o, si falta, el id)
  function exclusivo(ex) {
    const clave = ex.tipo + ':' + ex.id;
    return Object.freeze({ tipo: ex.tipo, id: ex.id, nombre: Object.hasOwn(NOMBRES, clave) ? NOMBRES[clave] : ex.id });
  }
  // ¿ya está apuntado ese exclusivo en la lista guardada?
  const tiene = (lista, ex) => (lista || []).some(x => x.tipo === ex.tipo && x.id === ex.id);
  // los copos que caen de adorno: izq (%), tam (px), dur y retraso (s); `azar` devuelve un número de 0 a 1
  function copitos(n, azar) {
    return Array.from({ length: n }, () => Object.freeze({ izq: Math.round(azar() * 96), tam: 10 + Math.round(azar() * 14), dur: 7 + Math.round(azar() * 70) / 10, retraso: -Math.round(azar() * 90) / 10 }));
  }
  // el relleno de la barra de copos, en % (de 0 a 100) sobre el último tramo
  function relleno(copos) {
    const tope = PP_EVENTO.TRAMOS[PP_EVENTO.TRAMOS.length - 1].copos;
    return Math.max(0, Math.min(100, Math.round(copos * 100 / tope)));
  }
  return Object.freeze({ NOMBRES, tramos, nodos, linea, siguiente, separa, exclusivo, tiene, copitos, relleno, regalo });
})());
