// Fans of Armada · PRINCIPAL: la composición. Crea los casos de uso con las cifras y los une con el lienzo, el puntero, el teclado y la
// pantalla. Lleva las fases del juguete: elegir la escuadra, planificar (seleccionar nave, dar la orden, arrastrar sus pasos por sus asas,
// añadir o quitar pasos, la barra de la nave y marcar el blanco), ver la ejecución animada y vuelta a planificar o final.
'use strict';
NUCLEO.alCargar(() => {
  const lienzo = document.getElementById('cv');
  const c = lienzo.getContext('2d');
  const casos = AR.creaCasos(ARMADA);
  const REPRODUCCION = 4000;   // lo que dura en pantalla la ejecución de un turno, en milisegundos
  const ARRASTRE = 25;         // a partir de cuántas unidades de mapa (con el mapa entero) un arrastre elige el ángulo
  let fase = 'elige';
  let menuEscudo = false;   // si el mini menú del escudo de la nave seleccionada está abierto
  let escenario = null;   // el id del escenario de campaña que se juega (en ARMADA.campana), o null en la escaramuza
  let flota = null;   // la flota de la campaña (AR.astillero), la de la partida guardada o la de partida del escenario
  // los cascos en 3D con su modelo (AR.modelosMapa), salvo con ?vista=plano o sin WebGL. Se crea al pintar la primera vez (fuera del modo
  // desarrollo no se pinta nada) y, al llegar un modelo, se repinta el plan si se está planificando (la ejecución ya pinta a cada cuadro)
  const PLANO = new URLSearchParams(location.search).get('vista') === 'plano';
  let modelos;
  let zoom = null;     // los gestos de la cámara (AR.zoom): acercar, mover y VER TODO; se monta solo en modo desarrollo
  let ultima = null;   // la última vista pintada, para repintarla cuando se mueve la cámara (también fuera de la planificación)
  let lab = null;      // el laboratorio (AR.creaLaboratorio) mientras se está en él; null en la escaramuza y la campaña
  let laboratorioHecho = null;   // el laboratorio, creado la primera vez que se entra (conserva el montaje)
  let seleccionAnimada = null;   // la nave seleccionada mientras se anima el turno (para el inspector del laboratorio)
  function dibuja(vista) {
    if (modelos === undefined) modelos = PLANO ? null : AR.modelosMapa.crea(ARMADA.mapa, ARMADA.aspecto, lienzo, alLlegarModelo);
    ultima = vista;
    const camara = zoom ? zoom.vista() : AR.camara.entera();
    const conCamara = { ...vista, matriz: AR.camara.matriz(camara), limpia: Boolean(lab) && lab.limpia() };
    const encuadre = { matriz: conCamara.matriz, ventana: AR.camara.ventana(camara, ARMADA.mapa) };
    const naves = lab ? lab.viste(vista.naves) : vista.naves;   // en el laboratorio, cada nave con la facción de su pieza
    AR.pintar.dibuja(c, modelos ? { ...conCamara, modelos: { puestas: modelos.dibuja(naves, encuadre) } } : conCamara);
  }
  // al llegar un modelo se repinta lo que se ve si está quieto: el plan o el montaje del laboratorio (la ejecución ya pinta a cada cuadro)
  function alLlegarModelo() {
    if (fase === 'plan') pintaPlan();
    else if (fase === 'monta' && ultima) dibuja(ultima);
  }
  let agarre = null;           // lo que se está arrastrando: { tipo: 'giro' | 'sitio' | 'mapa', indice, ancla } (indice: el paso; ancla: dónde se pulsó)

  function quitaCarga() {
    const carga = document.getElementById('carga');
    if (carga) carga.remove();
    NUCLEO.listo();   // la splash de core espera a esto para irse
  }
  // qué frase toca mientras se planifica, según lo que tarde la orden en cumplirse
  function frasePlan(v) {
    const p = v.prevision;
    if (v.suelta) return { fase: 'deriva' };
    if (!v.orden || p.turnos === 0) return { fase: 'plan' };
    if (p.turnos === null) return { fase: 'muyLejos', datos: { t: ARMADA.movimiento.previstos } };
    if (p.turnos === 1) return { fase: 'ya' };
    return { fase: v.tarda ? 'lejos' : 'cerca', datos: { t: p.turnos } };
  }
  function pintaPlan() {
    const v = casos.vista().valor;
    const frase = frasePlan(v);
    dibuja({ mapa: ARMADA.mapa, naves: v.naves, arcos: true, seleccionada: v.seleccionada, orden: v.orden, prevision: v.prevision,
      otras: v.otras, blanco: v.blanco, suelta: v.suelta, maxPasos: ARMADA.ruta.pasos, proyectiles: v.proyectiles, avisan: v.avisan, chatarra: v.chatarra.piezas,
      mision: v.mision });
    AR.pantalla.estado(v.turno, frase.fase, frase.datos, true);
    AR.pantalla.chatarra(v.chatarra.recogida);
    AR.pantalla.objetivo(v.mision && v.mision.objetivo, escenario, v.mision && v.mision.quedan);
    AR.pantalla.viaje(v.orden ? v.orden.modo : null);
    const nave = v.escuadra.find(n => n.id === v.seleccionada);
    AR.pantalla.barra({ orden: !!v.orden, suelta: v.suelta, fuego: nave.fuego, escudo: nave.escudo, menuEscudo, capitan: nave.capitan, formacion: nave.formacion });
    AR.pantalla.escuadra(v.escuadra, v.seleccionada, selecciona);
    if (lab) lab.enCombate(v.naves, v.seleccionada);
  }
  // elegir la nave que se manda: pulsándola, en la lista o con el tabulador
  function selecciona(id) {
    if (fase === 'plan' && casos.selecciona(id).ok) pintaPlan();
  }
  // el tabulador salta de nave mientras se planifica, salvo con un botón enfocado: así se sigue llegando a ellos con el teclado
  function tecla(ev) {
    if (ev.key !== 'Tab' || fase !== 'plan' || ev.target.closest('button')) return;
    ev.preventDefault();
    if (casos.siguiente().ok) pintaPlan();
  }
  // la barra de la nave seleccionada: frenar, borrar la orden (a la deriva) y no disparar (o volver a disparar)
  function enPlan(hacer) {
    if (fase === 'plan' && hacer().ok) pintaPlan();
  }
  const BARRA = {
    frena: () => enPlan(() => casos.frena()),
    suelta: () => enPlan(() => casos.suelta()),
    fuego: () => enPlan(() => {
      const v = casos.vista().valor;
      return casos.fuego(!v.escuadra.find(n => n.id === v.seleccionada).fuego);
    }),
    // la nave entra en la formación o sale de ella
    formacion: () => enPlan(() => {
      const v = casos.vista().valor;
      return casos.forma(!v.escuadra.find(n => n.id === v.seleccionada).formacion);
    }),
    // la habilidad del capitán se pide o se retira para este turno
    capitan: () => enPlan(() => {
      const v = casos.vista().valor;
      return casos.habilidad(!v.escuadra.find(n => n.id === v.seleccionada).capitan.pedida);
    }),
    // el botón del escudo abre o cierra su mini menú
    escudo: () => enPlan(() => {
      menuEscudo = !menuEscudo;
      return AR.ok(menuEscudo);
    }),
    // cada sector del mini menú se enciende o se apaga (su carga pasa a los demás)
    sector: s => enPlan(() => {
      const v = casos.vista().valor;
      return casos.enciende(s, v.escuadra.find(n => n.id === v.seleccionada).escudo.apagados.includes(s));
    }),
  };
  // el botón de viaje: rápido, mantener frente y, si hay un blanco marcado, mantener el ángulo con él; y vuelta a empezar
  function cambiaViaje() {
    const v = fase === 'plan' ? casos.vista().valor : null;
    if (!v || !v.orden) return;
    const modos = v.blanco ? ['rapido', 'frente', 'blanco'] : ['rapido', 'frente'];
    const siguiente = modos[(modos.indexOf(v.orden.modo) + 1) % modos.length];
    if (casos.viaja(siguiente).ok) pintaPlan();
  }
  function trasElTurno(ganador) {
    if (!ganador) {
      fase = 'plan';
      pintaPlan();
      return;
    }
    fase = 'fin';
    menuEscudo = false;
    zoom.entera();   // el cartel del final y lo que sigue ven el mapa entero
    const v = casos.vista().valor;
    AR.pantalla.estado(v.turno - 1, fase);
    AR.pantalla.objetivo(v.mision && v.mision.objetivo, escenario);
    if (lab) {
      AR.pantalla.fin(ganador, laboratorio, null, { c: v.chatarra.recogida });
      return;
    }
    if (escenario) {
      const e = ARMADA.campana[escenario];
      const propias = v.naves.filter(n => n.bando === 'jugador' && !n.escolta);   // el convoy no es de la flota
      flota = AR.astillero.trasCombate(flota, propias, v.chatarra.recogida, ARMADA, ganador === 'jugador');   // ninguna se pierde (ADR 361)
      if (ganador === 'jugador') flota = AR.astillero.gana(flota, e, ARMADA);
      AR.almacen.guarda(flota);   // si el navegador no deja guardar, se sigue con la flota de memoria
      AR.pantalla.fin(ganador, () => astillero(e.oferta), escenario, { c: v.chatarra.recogida });
      return;
    }
    AR.pantalla.fin(ganador, empieza, null, { c: v.chatarra.recogida });
  }
  let misionEnCurso = null;   // la misión que se pinta mientras se anima el turno
  function pintaEjecucion(vista) {
    dibuja({ ...vista, mision: misionEnCurso });
    AR.pantalla.chatarra(vista.recogida);
    AR.pantalla.progreso(vista.avance);
    if (lab) lab.enCombate(vista.naves, seleccionAnimada, vista.avance);
  }
  function confirma() {
    if (fase !== 'plan') return;
    const conOrden = casos.vista().valor.escuadra.some(n => n.viva && n.marca !== 'sin');
    misionEnCurso = casos.vista().valor.mision;
    const r = casos.confirma();
    if (!r.ok) return;
    fase = 'anima';
    menuEscudo = false;
    AR.pantalla.estado(casos.vista().valor.turno - 1, conOrden ? 'anima' : 'quieta');
    seleccionAnimada = casos.vista().valor.seleccionada;
    if (lab) lab.reproduce(r.valor, REPRODUCCION, pintaEjecucion, () => trasElTurno(r.valor.ganador));
    else AR.animacion.reproduce(r.valor, ARMADA, REPRODUCCION, pintaEjecucion, () => trasElTurno(r.valor.ganador));
  }

  // pulsar en el punto `p` del mapa (AR.zoom ya ha deshecho el estirado del lienzo y la cámara): sobre el «+» o la «✕» se añade o
  // quita un paso; sobre un asa de un paso se agarra; sobre un enemigo, la seleccionada le da prioridad de fuego (o se la quita si ya la
  // tenía); sobre una nave propia, se selecciona; en el mapa, una orden nueva en ese sitio (la nave conserva el ángulo que tiene ahora)
  function pulsa(p) {
    if (fase === 'monta') return lab.pulsa(p);
    if (lab && fase === 'anima' && ultima && lab.toca(p, ultima.naves)) return lab.enCombate(ultima.naves, seleccionAnimada, ultima.avance);   // en pausa
    if (fase !== 'plan') return;
    const v = casos.vista().valor;
    const que = AR.puntero.queAgarra(p, { ...v, maxPasos: ARMADA.ruta.pasos });
    // en el laboratorio, el primer toque a un enemigo solo lo inspecciona; el segundo ya le da prioridad de fuego, como siempre
    if (lab && lab.toca(p, v.naves) === 'nueva' && que.tipo === 'enemigo') return pintaPlan();
    if (que.tipo === 'nave') return selecciona(que.id);
    if (que.tipo === 'mas') return enPlan(() => casos.anadePaso());
    if (que.tipo === 'quita') return enPlan(() => casos.quitaPaso());
    if (que.tipo === 'enemigo') casos.apunta(v.blanco === que.id ? null : que.id);
    else agarre = { tipo: que.tipo, indice: que.indice, ancla: p };
    if (que.tipo === 'mapa') casos.planifica(p);
    pintaPlan();
  }
  // lo que hace cada arrastre con la orden, según lo agarrado (el giro y el sitio, del paso agarrado)
  const ARRASTRES = {
    giro: (p, orden) => casos.gira(agarre.indice, AR.geo.rumbo(AR.puntero.pasos(orden)[agarre.indice], p)),
    sitio: p => casos.mueve(p, agarre.indice),
    // el umbral es de pantalla: con la vista acercada, en unidades de mapa es menor
    mapa: (p, orden) => (AR.geo.dist(agarre.ancla, p) < ARRASTRE / zoom.vista().z ? AR.ok(orden) : casos.planifica(agarre.ancla, AR.geo.rumbo(agarre.ancla, p))),
  };
  function arrastra(p) {
    if (fase === 'monta') return lab.arrastra(p);
    if (fase !== 'plan' || !agarre) return;
    const orden = casos.orden().valor;
    if (orden && ARRASTRES[agarre.tipo](p, orden).ok) pintaPlan();
  }
  function suelta() {
    agarre = null;
    if (lab) lab.suelta();
  }

  // la cabecera sin escuadra, chatarra ni objetivo, para las pantallas fuera del combate
  function cabeceraLimpia() {
    AR.pantalla.estado(1, fase);
    AR.pantalla.escuadra(null);
    AR.pantalla.chatarra(0);
    AR.pantalla.objetivo(null);
  }
  // la pantalla de inicio: escaramuza o campaña
  function inicio() {
    fase = 'elige';
    menuEscudo = false;
    escenario = null;
    if (lab) lab.oculta();
    lab = null;
    cabeceraLimpia();
    AR.pantalla.inicio(empieza, campana, NUCLEO.desarrollo ? laboratorio : null);
  }
  // el laboratorio (tarea 903): el montaje, con las naves de la vez anterior; EMPEZAR juega con ellas y las reglas de la partida
  function laboratorio() {
    lab = laboratorioHecho = laboratorioHecho || AR.creaLaboratorio({ cfg: ARMADA, ui: document.getElementById('ar-ui'), dibuja,
      acerca: id => { const n = ultima && ultima.naves.find(x => x.id === id); if (n) zoom.centra(n, ARMADA.camara.maximo * 0.8); },
      al: {
        empieza(piezas) {
          if (!casos.monta(piezas).ok) return laboratorio();
          AR.pantalla.cierraCartel();   // el del final, si se reinicia desde él
          fase = 'plan';
          zoom.entera();
          pintaPlan();
        },
        salir: inicio,
        montaje: laboratorio,
        // repinta lo que se ve con sus cifras de ahora: el plan entero, o la última vista (el montaje o el turno en pausa)
        repinta: () => { if (fase === 'plan') pintaPlan(); else if (ultima) dibuja(ultima); },
        trampea: (bando, trampas) => casos.trampea(bando, trampas),
        pilota: (bando, si) => casos.pilota(bando, si),
        // el último turno otra vez, desde el plan que le sigue o desde el final
        repite() {
          if (fase !== 'plan' && fase !== 'fin') return;
          const antes = fase;
          fase = 'anima';
          menuEscudo = false;
          AR.pantalla.cierraCartel();   // el del final vuelve a salir al acabar
          if (!lab.repite(pintaEjecucion, () => trasElTurno(antes === 'fin' ? casos.vista().valor.ganador : ''))) fase = antes;
        },
      } });
    fase = 'monta';
    menuEscudo = false;
    escenario = null;
    AR.pantalla.cierraCartel();   // el del final, si se viene de él por MONTAJE
    cabeceraLimpia();
    zoom.entera();
    lab.monta();
  }
  // la flota guardada si vale; si no (no hay, o está mal), la de partida de la campaña
  function flotaGuardada() {
    const leida = AR.almacen.lee();
    const valida = leida.ok && leida.valor ? AR.astillero.valida(leida.valor, ARMADA) : null;
    return valida && valida.ok ? valida.valor : AR.astillero.nueva(ARMADA);
  }
  // el astillero tras el escenario: cada acción rehace la flota (y la guarda al salir); oferta = la del escenario
  function astillero(oferta) {
    let vendidos = [];
    let elegido = null;
    const pinta = () => AR.pantalla.astillero({ flota, cascos: ARMADA.cascos, modulos: ARMADA.modulos, oferta, vendidos, elegido }, acciones);
    const acciones = {
      repara(i, capa) {
        const r = AR.astillero.repara(flota, i, capa);
        if (r.ok) flota = r.valor;
        pinta();
      },
      elige(i, hueco) {
        elegido = { nave: i, hueco };
        pinta();
      },
      monta(modulo) {
        const r = elegido ? AR.astillero.monta(flota, elegido.nave, elegido.hueco, modulo, oferta, vendidos, ARMADA) : null;
        if (r && r.ok) ({ flota, vendidos } = r.valor);
        pinta();
      },
      // da a esa nave uno de los huecos de más del premio del jefe
      amplia(i) {
        const r = AR.astillero.amplia(flota, i);
        if (r.ok) flota = r.valor;
        pinta();
      },
      // al salir se guarda; con el sistema acabado sale su final: VOLVER al mapa con la flota guardada (sus huecos de más, para el
      // siguiente sistema) o CAMPAÑA NUEVA
      salir() {
        AR.almacen.guarda(flota);
        if (AR.sistema.acabado(flota, ARMADA)) AR.pantalla.finSistema(mapa, nueva);
        else mapa();
      },
    };
    pinta();
  }
  // la campaña: el mapa del sistema, con la flota de memoria o, la primera vez, la guardada (si no se pudo guardar, no se pierde lo jugado)
  function campana() {
    flota = flota ?? flotaGuardada();
    mapa();
  }
  // una campaña nueva: la flota de partida, guardada, y al mapa
  function nueva() {
    flota = AR.astillero.nueva(ARMADA);
    AR.almacen.guarda(flota);
    mapa();
  }
  // el mapa del sistema: jugar el nodo que toca, empezar una campaña nueva o volver al inicio
  function mapa() {
    fase = 'elige';
    menuEscudo = false;
    escenario = null;
    cabeceraLimpia();
    AR.pantalla.mapa({ nodos: AR.sistema.nodos(flota, ARMADA), naves: flota.naves.length, chatarra: flota.chatarra, actual: AR.sistema.actual(flota, ARMADA), acabado: AR.sistema.acabado(flota, ARMADA) }, {
      juega,
      nueva,
      volver: inicio,
    });
  }
  // un escenario de la campaña: su cartel y, al pulsar EMPEZAR, su combate con la flota
  function juega(id) {
    const e = ARMADA.campana[id];
    AR.pantalla.escenario(id, { t: e.objetivo.turnos, r: e.refuerzos[0]?.turno, l: e.limite, a: e.apoyo?.cada }, () => {
      if (!casos.empieza(AR.astillero.pedidas(flota, ARMADA), e.enemigas, e).ok) {   // una flota que no sirve: se vuelve a la de partida
        flota = AR.astillero.nueva(ARMADA);
        AR.almacen.guarda(flota);
        mapa();
        return;
      }
      escenario = id;
      fase = 'plan';
      zoom.entera();   // cada combate empieza viendo el mapa entero
      pintaPlan();
    });
  }
  // la escaramuza: elegir las dos escuadras
  function empieza() {
    fase = 'elige';
    menuEscudo = false;
    escenario = null;
    AR.pantalla.estado(1, fase);
    AR.pantalla.escuadra(null);
    AR.pantalla.elige(ARMADA.cascos, ARMADA.capitanes, ARMADA.modulos, ARMADA.turno.duracion, ARMADA.combate.maxNaves, (propias, enemigas) => {
      if (!casos.empieza(propias, enemigas.length ? enemigas : propias).ok) return;
      fase = 'plan';
      zoom.entera();
      pintaPlan();
    });
  }

  AR.encaje.monta({ caja: document.getElementById('stage'), capa: document.getElementById('ar-ui'), aviso: document.getElementById('ar-gira'),
    tactil: !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) });
  AR.pantalla.monta(document.getElementById('ar-ui'), confirma, cambiaViaje, BARRA);
  c.fillStyle = AR.pintar.COLOR.fondo;
  c.fillRect(0, 0, lienzo.width, lienzo.height);
  // prototipo: fuera del modo desarrollo (localhost o ?dev=1) solo sale el aviso
  if (!NUCLEO.desarrollo) {
    AR.pantalla.cerrado();
    quitaCarga();
    return;
  }
  // un dedo o el botón izquierdo juegan mientras se planifica; dos dedos, la rueda o los botones derecho y central mueven la cámara
  zoom = AR.zoom.monta({ lienzo, ui: document.getElementById('ar-ui'), mapa: ARMADA.mapa, cfg: ARMADA.camara,
    mano: { combate: () => ['plan', 'anima', 'monta'].includes(fase), planifica: () => fase === 'plan' || fase === 'monta' || (fase === 'anima' && Boolean(lab) && lab.pausado()), pulsa, arrastra, suelta },
    alCambiar: () => { if (ultima) dibuja(ultima); } });
  document.addEventListener('keydown', tecla);
  inicio();
  quitaCarga();
});
