// Fans of Armada · PRINCIPAL del LABORATORIO (tarea 903): la composición del modo laboratorio, que principal.js monta al pulsar LABORATORIO
// en el inicio (solo en modo desarrollo). Lleva el montaje (las piezas, la elegida y ponerlas en el mapa pulsando y arrastrando), une el
// tiempo (AR.labTiempo), el panel lateral (AR.labLado: inspector y registro de golpes) y las trampas (AR.labTrampas) con el combate de
// los casos de uso, y da a cada nave la facción elegida para su modelo. El montaje se guarda en el navegador (AR.almacenLab). Las reglas
// del montaje son de AR.laboratorio y AR.montajes; el combate es el de la partida (AR.Combate).
//   AR.creaLaboratorio({ cfg, ui, dibuja, acerca, al })  →  ver lo que devuelve, al final
//   al = { empieza(piezas), salir(), repite(), montaje(), repinta(), trampea(bando, trampas), pilota(bando, si) }: empezar el combate (también
//   REINICIAR), volver al inicio, repetir el último turno, volver al montaje, repintar lo que se ve (al cambiar la vista limpia) y
//   pasar a los casos de uso las trampas y quién manda
'use strict';
AR.creaLaboratorio = ({ cfg, ui, dibuja, acerca, al }) => {
  const L = AR.laboratorio;
  const GIRO = 20;   // unidades de mapa que hay que arrastrar desde donde se pone una nave para girarla
  const guardadas = AR.almacenLab.lee();
  let piezas = AR.montajes.validas(cfg, guardadas.ok ? guardadas.valor : null);   // el montaje de la última vez, si sigue valiendo
  let elegida = piezas.length ? 0 : -1;
  // las trampas de cada bando y si lo manda la IA (de serie, solo al enemigo)
  let trampas = { jugador: { escudo: false, invencible: false, recarga: false, ia: false }, enemigo: { escudo: false, invencible: false, recarga: false, ia: true } };
  let agarre = null;        // { tipo: 'mueve' | 'gira', ancla }: lo que hace el arrastre en el montaje
  let inspeccionada = null; // el id de la nave del inspector
  let ultimo = null;        // el último turno jugado ({ resultado, duracion }), para repetirlo
  let limpia = false;       // la vista limpia: los modelos solos, sin escudos ni barras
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
    // otra igual, un poco apartada para que no nazca encima
    duplica(i) {
      const p = piezas[i];
      piezas = [...piezas, L.cambia(cfg, { ...p, modulos: [...p.modulos], armas: [...p.armas] }, 'sitio', { x: p.x + 60, y: p.y + 60 })];
      elegida = piezas.length - 1;
      pintaMontaje();
    },
    vacia() {
      piezas = [];
      elegida = -1;
      pintaMontaje();
    },
    carga(id) {
      const r = AR.montajes.piezas(cfg, id);
      if (!r.ok) return;
      piezas = r.valor;
      elegida = 0;
      pintaMontaje();
    },
    empieza,
    limpia: alternaLimpia,
    salir() {
      montaje.oculta();
      al.salir();
    },
  });
  const lado = AR.labLado.monta(ui, { acerca });
  const panelTrampas = AR.labTrampas.monta(ui, {
    cambia(bando, clave, si) {
      trampas = { ...trampas, [bando]: { ...trampas[bando], [clave]: si } };
      aplicaTrampas();
      al.repinta();   // las barras y el inspector, con el escudo o el casco que acaba de rellenar
    },
  });
  const tiempo = AR.labTiempo.monta(ui, { repite: () => al.repite(), montaje: () => al.montaje(), reinicia: empieza, trampas: () => panelTrampas.alterna(), limpia: alternaLimpia });

  function alternaLimpia() {
    limpia = !limpia;
    al.repinta();
    return limpia;
  }
  // empieza (o reinicia) el combate con las piezas del montaje, con las trampas y los mandos que haya puestos
  function empieza() {
    montaje.oculta();
    tiempo.corta();
    ultimo = null;
    inspeccionada = null;
    al.empieza(piezas);
    aplicaTrampas();
  }
  // lleva a los casos de uso las trampas y quién manda cada bando, y pinta su panel
  function aplicaTrampas() {
    for (const bando of ['jugador', 'enemigo']) {
      al.trampea(bando, trampas[bando]);
      al.pilota(bando, trampas[bando].ia);
    }
    panelTrampas.muestra(trampas);
  }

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
    AR.almacenLab.guarda(piezas);   // si el navegador no deja, se sigue con las de memoria
    const r = L.combate(cfg, piezas);
    montaje.muestra(piezas, elegida, r.ok ? null : r.error, limpia);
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
  // el panel lateral: la foto de la nave inspeccionada en estas naves (las del plan o las del cuadro que se ve; sin ella, la
  // seleccionada) y los golpes del último turno hasta la fracción `avance` (de 0 a 1; sin ella, el turno entero)
  function inspecciona(naves, seleccionada, avance) {
    const n = naves.find(x => x.id === inspeccionada) || naves.find(x => x.id === seleccionada);
    lado.nave(n ? L.ficha(n, cfg) : null);
    if (!ultimo) return lado.golpes(null);
    const hasta = avance === undefined ? Infinity : Math.floor(avance * ultimo.resultado.cuadros.length) * cfg.turno.paso;
    lado.golpes(AR.registro.de(ultimo.resultado.sucesos, naves, hasta));
  }
  return {
    // entra en el montaje (con las piezas de la vez anterior)
    monta() {
      tiempo.corta();
      tiempo.muestra(false);
      lado.muestra(false);
      panelTrampas.oculta();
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
    // cada vez que se pinta el combate: el panel lateral al día y la barra del tiempo (repetir, si ya hay un turno jugado). `avance`:
    // por dónde va el turno que se reproduce (sin él, se planifica y el registro enseña el turno entero)
    enCombate(naves, seleccionada, avance) {
      tiempo.muestra(true, Boolean(ultimo), limpia);
      lado.muestra(true);
      inspecciona(naves, seleccionada, avance);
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
    limpia: () => limpia,
    // al salir del laboratorio se esconde todo lo suyo
    oculta() {
      tiempo.corta();
      montaje.oculta();
      lado.muestra(false);
      panelTrampas.oculta();
      tiempo.muestra(false);
    },
  };
};
