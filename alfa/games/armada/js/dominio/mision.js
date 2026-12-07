// Fans of Armada · dominio · MISIÓN: lo que trae un escenario de campaña al combate (ADR 345, 348, 350 y 351): su objetivo, los refuerzos
// del enemigo, los asteroides, si lo lleva, el convoy (una nave del bando del jugador que no recibe sus órdenes, sigue una ruta fija desde
// el principio y tiene que llegar viva al objetivo) y, si lo lleva, el fuego de apoyo de la estación del jefe: cada pocos turnos marca al
// planificar una zona sobre la nave del jugador más cercana a la estación y, a mitad del turno, golpea a las que sigan dentro. Se gana al
// cumplir el objetivo (aunque queden enemigos) y se pierde si caen todas las naves del jugador o el convoy, o si pasa el turno `limite`
// del escenario sin cumplirlo.
'use strict';
AR.mision = {
  // la misión de un escenario: escenario = { objetivo: { x, y, radio, turnos }, refuerzos: [{ turno, naves, sitio }], asteroides: [{ x, y, r }],
  // convoy: { casco, salida, ruta }, apoyo: { desde, cada, instante, radio, dano, tipo }, limite (opcional: el último turno para cumplirlo) }. Un objetivo { destruir } cuenta las naves de
  // ese casco entre las enemigas y los refuerzos. Las naves de los refuerzos se hacen ya (con ids que siguen a las `enemigas` del principio) y entran
  // al empezar su turno. Resultado: { objetivo, refuerzos: [{ turno, naves }], asteroides, escoltadas, apoyo, zona }, o 'objetivo-invalido' /
  // 'asteroides-invalidos' / 'refuerzos-invalidos' (un turno que no sea entero mayor que 1, o un sitio sin x, y u orientación) /
  // 'convoy-invalido' / 'apoyo-invalido' / 'limite-invalido' (o el error de una nave)
  de(cfg, escenario, enemigas) {
    const objetivo = AR.Objetivo.nuevo(AR.mision.conTotal(escenario));
    if (!objetivo.ok) return objetivo;
    const asteroides = escenario.asteroides ?? [];
    const roca = a => a && Number.isFinite(a.x) && Number.isFinite(a.y) && a.r > 0;
    if (!Array.isArray(asteroides) || !asteroides.every(roca)) return AR.error('asteroides-invalidos');
    const refuerzos = AR.mision.refuerzos(cfg, escenario.refuerzos ?? [], enemigas);
    if (!refuerzos.ok) return refuerzos;
    const convoy = escenario.convoy ? AR.mision.convoy(cfg, escenario.convoy) : AR.ok([]);
    if (!convoy.ok) return convoy;
    if (escenario.apoyo && !AR.mision.apoyoBien(escenario.apoyo, cfg)) return AR.error('apoyo-invalido');
    const limite = escenario.limite ?? null;
    if (limite !== null && !(Number.isInteger(limite) && limite > 0)) return AR.error('limite-invalido', { limite });
    return AR.ok({ limite, objetivo: objetivo.valor, refuerzos: refuerzos.valor, asteroides: asteroides.map(a => ({ x: a.x, y: a.y, r: a.r })), escoltadas: convoy.valor,
      apoyo: escenario.apoyo ? { ...escenario.apoyo } : null, zona: null });
  },
  // el objetivo del escenario; uno de destruir lleva además `total`: cuántas naves de ese casco saca (al principio y en los refuerzos)
  conTotal(escenario) {
    const o = escenario.objetivo;
    if (!o || o.destruir === undefined) return o;
    const cascos = [...(escenario.enemigas ?? []), ...(escenario.refuerzos ?? []).flatMap(r => r.naves ?? [])].map(n => (typeof n === 'string' ? n : n && n.casco));
    return { ...o, total: cascos.filter(c => c === o.destruir).length };
  },
  // el fuego de apoyo vale si sale de un casco que existe, cada un número entero de turnos, a un instante dentro del turno, con radio y
  // daño positivos y un tipo de daño que existe
  apoyoBien(a, cfg) {
    return Object.hasOwn(cfg.cascos, a.desde) && Number.isInteger(a.cada) && a.cada > 0 && a.instante >= 0 && a.instante < cfg.turno.duracion
      && a.radio > 0 && a.dano > 0 && Object.hasOwn(cfg.multiplicadores, a.tipo);
  },
  // al empezar a planificar un turno: si toca fuego de apoyo (el turno es múltiplo de `cada`) y su estación sigue viva, la zona que marca,
  // centrada en la nave viva del jugador (o del convoy) más cercana a la estación; si no, ninguna. Devuelve la zona, o null
  apunta(m, propias, enemigos, turno) {
    const a = m.apoyo;
    const estacion = a && enemigos.find(n => n.viva && n.casco === a.desde);
    const vivas = propias.filter(n => n.viva);
    if (!estacion || turno % a.cada !== 0 || !vivas.length) {
      m.zona = null;
      return null;
    }
    vivas.sort((x, y) => AR.geo.dist(estacion, x) - AR.geo.dist(estacion, y) || (x.id > y.id) - (x.id < y.id));
    m.zona = { x: vivas[0].x, y: vivas[0].y, radio: a.radio, de: estacion.id };
    return { ...m.zona };
  },
  // las reglas del fuego de apoyo para AR.turno.ejecuta (la zona marcada, cuándo cae, su daño y desde dónde), o null si este turno no hay
  // o su estación ha caído
  reglasApoyo(m, enemigos) {
    const z = m.zona;
    const estacion = z && enemigos.find(n => n.id === z.de && n.viva);
    if (!estacion) return null;
    const a = m.apoyo;
    return { zona: { x: z.x, y: z.y, radio: z.radio }, instante: a.instante, dano: a.dano, tipo: a.tipo, de: estacion.id, bando: estacion.bando };
  },
  // las naves de los refuerzos de un escenario, ya hechas, con ids a partir de `desde`. Resultado: [{ turno, naves }], o
  // 'refuerzos-invalidos' (o el error de una nave)
  refuerzos(cfg, lista, desde) {
    if (!Array.isArray(lista)) return AR.error('refuerzos-invalidos');
    const hechos = [];
    let id = desde;
    for (const r of lista) {
      if (!(r && Number.isInteger(r.turno) && r.turno > 1 && AR.escuadras.pose(r.sitio))) return AR.error('refuerzos-invalidos', { turno: r && r.turno });
      const pedidas = AR.escuadras.pide(cfg, r.naves);
      const naves = pedidas.ok ? AR.escuadras.linea(cfg, 'enemigo', pedidas.valor, r.sitio, { desde: id }) : pedidas;
      if (!naves.ok) return naves;
      hechos.push({ turno: r.turno, naves: naves.valor });
      id += naves.valor.length;
    }
    return AR.ok(hechos);
  },
  // el convoy: c = { casco, salida: { x, y, orientacion }, ruta: [{ x, y, orientacion }] }. Una nave escoltada (id 'convoy-1') que sale ya
  // con la orden de recorrer la ruta entera (metida en el mapa, como cualquier orden), sin parar en los pasos intermedios. Resultado: [la nave], o 'convoy-invalido' (o el error de
  // la nave)
  convoy(cfg, c) {
    const bien = c && Object.hasOwn(cfg.cascos, c.casco) && AR.escuadras.pose(c.salida) && Array.isArray(c.ruta) && c.ruta.length > 0 && c.ruta.every(AR.escuadras.pose);
    if (!bien) return AR.error('convoy-invalido');
    const pedida = AR.escuadras.pide(cfg, [c.casco]);
    const naves = pedida.ok ? AR.escuadras.linea(cfg, 'jugador', pedida.valor, c.salida, { prefijo: 'convoy', escolta: true }) : pedida;
    if (!naves.ok) return naves;
    const nave = naves.valor[0];
    const [primero, ...siguientes] = c.ruta.map(p => ({ ...AR.geo.dentro(p, cfg.mapa), orientacion: p.orientacion }));
    const sitio = { ...primero, siguientes };
    nave.fijaOrden({ ...sitio, modo: 'rapido', viaje: AR.rumbo.viaje(nave.cinematica(), sitio, 'rapido', cfg.turno, cfg.movimiento) });
    return AR.ok([nave]);
  },
  // quién gana con esta misión en el turno que toca jugar: 'enemigo' si caen todas las naves del jugador o alguna escoltada, 'jugador'
  // si se cumple el objetivo, 'enemigo' si ya ha pasado el turno límite sin cumplirlo, '' si sigue
  ganador(jugadores, m, turno) {
    if (!jugadores.some(n => n.viva) || m.escoltadas.some(n => !n.viva)) return 'enemigo';
    if (m.objetivo.cumplido) return 'jugador';
    return m.limite !== null && turno > m.limite ? 'enemigo' : '';
  },
  // acaba un turno: con convoy, el objetivo cuenta sus naves en vez de las del jugador; las enemigas cuentan siempre (las de un objetivo de destruir)
  cuenta(m, jugadores, enemigos) {
    m.objetivo.cuenta([...(m.escoltadas.length ? m.escoltadas : jugadores), ...enemigos]);
  },
  // lo que pinta la pantalla: el objetivo, los asteroides, el turno de los refuerzos que faltan, la ruta que le queda al convoy y la zona
  // del fuego de apoyo de este turno (o null) y los turnos que quedan para cumplir el objetivo (contando este; null sin límite)
  estado(m, turno) {
    const ruta = m.escoltadas.filter(n => n.viva && n.orden).map(n => ({ id: n.id, pasos: [{ x: n.orden.x, y: n.orden.y }, ...n.orden.siguientes.map(s => ({ x: s.x, y: s.y }))] }));
    return { objetivo: m.objetivo.estado(), asteroides: m.asteroides.map(a => ({ ...a })), refuerzos: m.refuerzos.map(r => ({ turno: r.turno, naves: r.naves.length })), convoy: ruta,
      apoyo: m.zona && { x: m.zona.x, y: m.zona.y, radio: m.zona.radio }, quedan: m.limite === null ? null : Math.max(0, m.limite - turno + 1) };
  },
};
