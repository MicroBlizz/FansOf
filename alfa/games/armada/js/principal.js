// Fans of Armada · PRINCIPAL: la composición. Crea los casos de uso con las cifras y los une con el lienzo, el puntero y la pantalla. Lleva
// las fases del juguete: elegir casco, planificar (dar la orden, arrastrarla por sus asas y marcar el blanco), ver la ejecución animada y
// vuelta a planificar o final.
'use strict';
NUCLEO.alCargar(() => {
  const lienzo = document.getElementById('cv');
  const c = lienzo.getContext('2d');
  const casos = AR.creaCasos(ARMADA);
  const REPRODUCCION = 4000;   // lo que dura en pantalla la ejecución de un turno, en milisegundos
  const ARRASTRE = 25;         // a partir de cuántas unidades de mapa un arrastre elige el ángulo
  let fase = 'elige';
  let agarre = null;           // lo que se está arrastrando: { tipo: 'giro' | 'sitio' | 'mapa', ancla } (ancla: dónde se pulsó)

  function quitaCarga() {
    const carga = document.getElementById('carga');
    if (carga) carga.remove();
    NUCLEO.listo();   // la splash de core espera a esto para irse
  }
  // qué frase toca mientras se planifica, según lo que tarde la orden en cumplirse
  function frasePlan(v) {
    const p = v.prevision;
    if (!v.orden || p.turnos === 0) return { fase: 'plan' };
    if (p.turnos === null) return { fase: 'muyLejos', datos: { t: ARMADA.movimiento.previstos } };
    if (p.turnos === 1) return { fase: 'ya' };
    return { fase: v.tarda ? 'lejos' : 'cerca', datos: { t: p.turnos } };
  }
  function pintaPlan() {
    const v = casos.vista().valor;
    const frase = frasePlan(v);
    AR.pintar.dibuja(c, { mapa: ARMADA.mapa, naves: v.naves, arcos: true, orden: v.orden, prevision: v.prevision, blanco: v.blanco });
    AR.pantalla.estado(v.turno, frase.fase, frase.datos, true);
    AR.pantalla.viaje(v.orden ? v.orden.modo : null);
  }
  // el botón de viaje: pasa de llegar cuanto antes a mantener el frente, y al revés
  function cambiaViaje() {
    const orden = fase === 'plan' ? casos.orden().valor : null;
    if (!orden) return;
    if (casos.viaja(orden.modo === 'rapido' ? 'frente' : 'rapido').ok) pintaPlan();
  }
  function trasElTurno(ganador) {
    if (!ganador) {
      fase = 'plan';
      pintaPlan();
      return;
    }
    fase = 'fin';
    AR.pantalla.estado(casos.vista().valor.turno - 1, fase);
    AR.pantalla.fin(ganador, empieza);
  }
  function pintaEjecucion(vista) {
    AR.pintar.dibuja(c, vista);
    AR.pantalla.progreso(vista.avance);
  }
  function confirma() {
    if (fase !== 'plan') return;
    const conOrden = Boolean(casos.vista().valor.orden);
    const r = casos.confirma();
    if (!r.ok) return;
    fase = 'anima';
    AR.pantalla.estado(casos.vista().valor.turno - 1, conOrden ? 'anima' : 'quieta');
    AR.animacion.reproduce(r.valor, ARMADA, REPRODUCCION, pintaEjecucion, () => trasElTurno(r.valor.ganador));
  }

  // del puntero al mapa: el lienzo se estira con CSS, así que se deshace la escala
  function alMapa(ev) {
    const r = lienzo.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * lienzo.width / r.width, y: (ev.clientY - r.top) * lienzo.height / r.height };
  }
  // pulsar: sobre un asa de la orden se agarra; sobre el enemigo, se le da prioridad de fuego (o se le quita si ya la tenía); en el
  // mapa, una orden nueva en ese sitio (la nave conserva el ángulo que tiene ahora)
  function pulsa(ev) {
    if (fase !== 'plan') return;
    const p = alMapa(ev);
    const v = casos.vista().valor;
    const que = AR.puntero.queAgarra(p, v);
    if (que.tipo === 'enemigo') casos.apunta(v.blanco === que.id ? null : que.id);
    else agarre = { tipo: que.tipo, ancla: p };
    if (que.tipo === 'mapa') casos.planifica(p);
    pintaPlan();
  }
  // lo que hace cada arrastre con la orden, según lo agarrado
  const ARRASTRES = {
    giro: (p, orden) => casos.planifica(orden, AR.geo.rumbo(orden, p)),
    sitio: (p, orden) => casos.planifica(p, orden.orientacion),
    mapa: (p, orden) => (AR.geo.dist(agarre.ancla, p) < ARRASTRE ? AR.ok(orden) : casos.planifica(agarre.ancla, AR.geo.rumbo(agarre.ancla, p))),
  };
  function arrastra(ev) {
    if (fase !== 'plan' || !agarre || !ev.buttons) return;
    const orden = casos.orden().valor;
    if (orden && ARRASTRES[agarre.tipo](alMapa(ev), orden).ok) pintaPlan();
  }
  function suelta() {
    agarre = null;
  }

  function empieza() {
    fase = 'elige';
    AR.pantalla.estado(1, fase);
    AR.pantalla.elige(ARMADA.cascos, ARMADA.turno.duracion, casco => {
      if (!casos.empieza(casco).ok) return;
      fase = 'plan';
      pintaPlan();
    });
  }

  AR.pantalla.monta(document.getElementById('ar-ui'), confirma, cambiaViaje);
  c.fillStyle = AR.pintar.COLOR.fondo;
  c.fillRect(0, 0, lienzo.width, lienzo.height);
  // prototipo: fuera del modo desarrollo (localhost o ?dev=1) solo sale el aviso
  if (!NUCLEO.desarrollo) {
    AR.pantalla.cerrado();
    quitaCarga();
    return;
  }
  lienzo.addEventListener('pointerdown', pulsa);
  lienzo.addEventListener('pointermove', arrastra);
  lienzo.addEventListener('pointerup', suelta);
  lienzo.addEventListener('pointercancel', suelta);
  empieza();
  quitaCarga();
});
