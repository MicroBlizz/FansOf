// La ficha de lo elegido: qué es, lo que se cuenta, sus fases, lo que tiene pendiente y sus botones.
'use strict';
(() => {
  const { LAND, HUE, hace, cuandoFue } = CIUDAD;
  const enMarcha = {
    fail: (r) => `Algo ha fallado. Se movió hace ${r}.`,
    block: (r) => `Te espera desde hace ${r}.`,
    sleep: (r) => `Dormida: lleva ${r} sin moverse.`,
    rest: () => 'Espera a otros.',
    work: (r) => `En marcha: se movió hace ${r}.`
  };
  /* lo que se cuenta de una caseta o de un tren parado en un andén */
  const historia = (o, c) => {
    const flat = o.plan.join(''),
      hechas = [...flat].filter((q) => q === 'd').length,
      rato = hace(o.since),
      partes = flat.length > 1 ? ` ${hechas} de ${flat.length} partes hechas.` : '';
    if (o.state === 'wait') return `Para revisar desde hace ${rato}. Si pides cambios, sale otro tren. Con tu visto bueno, se cierra. ${o.note}${partes}`;
    if (o.port) return `En «${c.yards[o.yard].nombre}» desde hace ${rato}. ${o.note}${partes}`;
    return enMarcha[o.state](rato) + partes;
  };
  const LUZ_BARCO = { verde: 'Puede zarpar. ', ambar: 'Espera a los checks de main. ', rojo: 'No puede zarpar: hay checks de main en rojo. ' },
    LUZ = { verde: 'En verde: el barco puede zarpar.', ambar: 'En ámbar: los checks de main aún no han acabado.', rojo: 'En rojo: el barco no zarpa hasta que main se arregle.' };
  const textoBarco = (o, c) => {
    const { cuantos } = CIUDAD.estilo,
      sin = c.load.filter((q) => q.pide).length,
      azul = sin ? `; ${sin} sin visto bueno, con luz azul` : '',
      bordo = c.sinCarga ? '' : ` ${cuantos(c.load.length, 'tarea a bordo', 'tareas a bordo')}${azul}.`;
    return `${c.signal ? LUZ_BARCO[c.signal.estado] : ''}${o.text}${bordo}`;
  };
  const textoSemaforo = (c) => LUZ[c.signal.estado] + (c.signal.leido ? ` Leído el ${cuandoFue(c.signal.leido)}.` : '');
  const flores = (o) => {
    if (!o.late) return '';
    return `En flor, con el color de su barrio, ${o.late === 1 ? 'la última' : 'las ' + o.late + ' últimas'}.`;
  };
  const delPuerto = (c) => c.sea.nombre;
  /* de cada cosa del mapa, su rótulo pequeño y su texto */
  const CUENTA = {
    train: (o, c) => [LAND[o.land][0] + (c.people.length > 1 && o.who ? ' · la lleva ' + o.who : ''), historia(o, c)],
    mini: (o) => {
      const { cuantos } = CIUDAD.estilo;
      return ['Juego en calma', `Nada en marcha. ${cuantos(o.done, 'tarea hecha', 'tareas hechas')} y ${cuantos(o.ideas, 'idea apuntada', 'ideas apuntadas')}. Con su primera tarea tendrá barrio propio.`];
    },
    belt: (o) => ['Fábrica · ' + { marcha: 'trabajando', pausa: 'en pausa', libre: 'libre' }[o.belt], o.text + (o.done ? ` Hoy lleva ${o.done}.` : '')],
    pond: (o) => ['Lo que ya está hecho', `${o.total} tareas terminadas. ${o.text} ${flores(o)}`],
    crane: (o, c) => [delPuerto(c), o.text],
    light: (o, c) => [delPuerto(c), o.text],
    ship: (o, c) => [delPuerto(c), textoBarco(o, c)],
    signal: (o, c) => [delPuerto(c), textoSemaforo(c)]
  };
  const ciudadEntera = (o) => ['De toda la ciudad', o.text];
  const fases = (o) => {
    if (o.kind !== 'train' || o.plan.join('').length < 2) return [];
    return o.plan.map((row, i) => ({
      name: 'Fase ' + (i + 1),
      rooms: [...row].map((q) => ({ look: `flex: none; width: 17px; height: 20px; border-radius: 4px; box-sizing: border-box; border: 2px solid #47292a; background: ${HUE[q]}` }))
    }));
  };
  const TIPOS = { fallo: 'Qué ha fallado', tuya: 'Qué necesita de ti', espera: 'Qué está esperando', paso: 'Siguiente paso', cambios: 'Últimos cambios pedidos' },
    FONDOS = { fail: '#fbdcd8', block: '#fdecb3', sleep: '#e6dffa', rest: '#e6dffa' };
  const caja = (full, o) => {
    const comun = 'box-sizing: border-box; background: #fffdfb; border-radius: 22px; padding: 16px 18px; display: flex; flex-direction: column; gap: 10px; ',
      ancho = o && o.kind === 'ship' ? 420 : 312;
    return (
      comun +
      (full
        ? `position: absolute; top: 70px; right: 14px; width: ${ancho}px; max-height: calc(100% - 130px); overflow: auto; box-shadow: 0 4px 18px rgba(71,41,42,.2)`
        : 'position: fixed; z-index: 3; left: 8px; right: 8px; bottom: 8px; max-height: 58vh; overflow: auto; border: 2px solid #ead9cc; box-shadow: 0 4px 18px rgba(71,41,42,.28)')
    );
  };
  /* los enlaces de la ficha: abrir la tarea y hablar con su coordinador (o el chat del proyecto) */
  const enlaces = (o) => {
    const { detail, link, kind } = o || {};
    return {
      hasDetail: !!detail,
      detail: detail || '#',
      noThread: kind === 'train' && !link,
      hasLink: !!link,
      link: link || '#',
      linkName: kind === 'hall' ? 'Abrir el chat del proyecto' : 'Hablar con su coordinador'
    };
  };
  const contenido = (o, c) => {
    if (!o) return { cardKind: '', cardTitle: '', cardText: '', hasText: false, cells: [], hasCells: false };
    const [kind, text] = (CUENTA[o.kind] || ciudadEntera)(o, c),
      cells = fases(o);
    return { cardKind: kind, cardTitle: o.name, cardText: text, hasText: !!text, cells, hasCells: cells.length > 0 };
  };

  Object.assign(CIUDAD.Pagina.prototype, {
    pending(o) {
      if (!o || o.kind !== 'train' || o.port || o.state === 'wait') return { hasPend: false };
      const p = o.pend;
      if (!p && o.state !== 'sleep') return { hasPend: false };
      return {
        hasPend: true,
        pendKind: p ? TIPOS[p.tipo] : 'Qué tiene pendiente',
        pendText: p ? p.texto : 'No consta qué falta.',
        pendLook: `border-radius: 14px; padding: 10px 12px; background: ${FONDOS[o.state] || '#e3f3df'}`
      };
    },
    valsElegido(c, o, full) {
      const graph = !!CIUDAD.pizarraDe(o);
      return {
        ...contenido(o, c),
        ...enlaces(o),
        hasCard: !this.state.watch && !!o,
        cardBox: caja(full, o),
        hasGraph: graph,
        openGraph: () => this.openBoard(),
        shut: () => this.setState({ sel: '' }),
        actLook: 'min-height: 46px; border: 2px solid #47292a; border-radius: 23px; background: #fffdfb; color: #47292a; font: inherit; font-weight: 900; cursor: pointer'
      };
    }
  });
})();
