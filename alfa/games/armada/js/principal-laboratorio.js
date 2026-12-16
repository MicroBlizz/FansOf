// Fans of Armada · PRINCIPAL del LABORATORIO (tarea 903): la composición del modo laboratorio, que principal.js monta al pulsar LABORATORIO
// en el inicio (solo en modo desarrollo). Lleva el montaje (las piezas, la elegida y ponerlas en el mapa pulsando y arrastrando), une el
// tiempo (AR.labTiempo) y el inspector (AR.labInspector) con el combate de los casos de uso, y da a cada nave la facción elegida para su
// modelo. Las reglas del montaje son de AR.laboratorio; el combate es el de la partida (AR.Combate).
//   AR.creaLaboratorio({ cfg, ui, dibuja, acerca, al })  →  ver lo que devuelve, al final
//   al = { empieza(piezas), salir(), repite(), montaje() }: empezar el combate, volver al inicio, repetir el último turno y volver al montaje
'use strict';
AR.creaLaboratorio = ({ cfg, ui, dibuja, acerca, al }) => {
  const L = AR.laboratorio;
  const GIRO = 20;   // unidades de mapa que hay que arrastrar desde donde se pone una nave para girarla
  let piezas = [];
  let elegida = -1;
  let agarre = null;        // { tipo: 'mueve' | 'gira', ancla }: lo que hace el arrastre en el montaje
  let inspeccionada = null; // el id de la nave del inspector
  let ultimo = null;        // el último turno jugado ({ resultado, duracion }), para repetirlo
  let facciones = {};       // id de nave -> la facción de su pieza (null: la de serie)

  const montaje = AR.labMontaje.monta(ui, cfg, {
    anade(tipo) {
      const bando = tipo === 'jugador' ? 'jugador' : 'enemigo';
      piezas = [...piezas, L.nueva(cfg, tipo, piezas.filter(p => p.bando === bando).length)];
      elegida = piezas.length - 1;
      pintaMontaje();
    },
    elige(i) {
      elegida = i;
      pintaMontaje();
    },
    cambia(i, campo, valor) {
      cambiaPieza(i, campo, valor);
      pintaMontaje();
    },
    quita(i) {
      piezas = piezas.filter((_, k) => k !== i);
      elegida = Math.min(elegida, piezas.length - 1);
      pintaMontaje();
    },
    empieza() {
      montaje.oculta();
      ultimo = null;
      inspeccionada = null;
      al.empieza(piezas);
    },
    salir() {
      montaje.oculta();
      al.salir();
    },
  });
  const inspector = AR.labInspector.monta(ui, { acerca });
  const tiempo = AR.labTiempo.monta(ui, { repite: () => al.repite(), montaje: () => al.montaje() });

  function cambiaPieza(i, campo, valor) {
    piezas = piezas.map((p, k) => (k === i ? L.cambia(cfg, p, campo, valor) : p));
  }
  // las fotos de las piezas que se pueden montar (la que no vale, con un módulo que su casco no admite, no se pinta)
  function fotos() {
    const ids = L.ids(piezas);
    return piezas.map((p, i) => L.nave(cfg, p, ids[i])).filter(r => r.ok).map(r => r.valor.foto());
  }
  // el montaje: el panel y el mapa con las naves puestas (la elegida, con su aro y sus arcos)
  function pintaMontaje() {
    const ids = L.ids(piezas);
    facciones = Object.fromEntries(piezas.map((p, i) => [ids[i], p.faccion]));
    const r = L.combate(cfg, piezas);
    montaje.muestra(piezas, elegida, r.ok ? null : r.error);
    dibuja({ mapa: cfg.mapa, naves: fotos(), arcos: true, seleccionada: ids[elegida] ?? null });
  }
  // pulsar en el mapa del montaje: sobre una nave, se elige y se agarra para moverla; en otro sitio, la elegida va ahí y el arrastre la gira
  function pulsa(p) {
    const ids = L.ids(piezas);
    const debajo = L.bajo(p, fotos());
    if (debajo) {
      elegida = ids.indexOf(debajo.id);
      agarre = { tipo: 'mueve' };
    } else if (piezas[elegida]) {
      cambiaPieza(elegida, 'sitio', p);
      agarre = { tipo: 'gira', ancla: p };
    }
    pintaMontaje();
  }
  function arrastra(p) {
    if (!agarre || !piezas[elegida]) return;
    if (agarre.tipo === 'mueve') cambiaPieza(elegida, 'sitio', p);
    else if (AR.geo.dist(agarre.ancla, p) > GIRO) cambiaPieza(elegida, 'orientacion', AR.geo.rumbo(agarre.ancla, p));
    pintaMontaje();
  }
  // el inspector con la foto de la nave inspeccionada en estas naves (las del plan o las del cuadro que se ve); sin ella, la seleccionada
  function inspecciona(naves, seleccionada) {
    const n = naves.find(x => x.id === inspeccionada) || naves.find(x => x.id === seleccionada);
    inspector.muestra(n ? L.ficha(n, cfg) : null);
  }
  return {
    // entra en el montaje (con las piezas de la vez anterior)
    monta() {
      tiempo.corta();
      tiempo.muestra(false);
      inspector.oculta();
      agarre = null;
      pintaMontaje();
    },
    pulsa,
    arrastra,
    suelta() { agarre = null; },
    // tocar una nave en el combate la lleva al inspector. Devuelve 'nueva' si pasa a inspeccionarse, 'misma' si ya lo estaba o null
    toca(p, naves) {
      const n = L.bajo(p, naves);
      if (!n) return null;
      const antes = inspeccionada;
      inspeccionada = n.id;
      return antes === n.id ? 'misma' : 'nueva';
    },
    // cada vez que se pinta el combate: el inspector al día y la barra del tiempo (repetir, si ya hay un turno jugado)
    enCombate(naves, seleccionada) {
      tiempo.muestra(true, Boolean(ultimo));
      inspecciona(naves, seleccionada);
    },
    // las naves con la facción de su pieza, para su modelo 3D
    viste: naves => naves.map(n => (Object.hasOwn(facciones, n.id) ? { ...n, faccion: facciones[n.id] } : n)),
    // reproduce un turno con los mandos del tiempo (y lo guarda para repetirlo)
    reproduce(resultado, duracion, pinta, alAcabar) {
      ultimo = { resultado, duracion };
      tiempo.reproduce(resultado, cfg, duracion, pinta, alAcabar);
    },
    // vuelve a reproducir el último turno, igual: el combate ya está después de él
    repite(pinta, alAcabar) {
      if (!ultimo) return false;
      tiempo.reproduce(ultimo.resultado, cfg, ultimo.duracion, pinta, alAcabar);
      return true;
    },
    pausado: () => tiempo.pausado(),
    // al salir del laboratorio se esconde todo lo suyo
    oculta() {
      tiempo.corta();
      montaje.oculta();
      inspector.oculta();
      tiempo.muestra(false);
    },
  };
};
