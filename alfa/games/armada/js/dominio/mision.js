// Fans of Armada · dominio · MISIÓN: lo que trae un escenario de campaña al combate (ADR 345, 348 y 350): su objetivo, los refuerzos del
// enemigo, los asteroides y, si lo lleva, el convoy: una nave del bando del jugador que no recibe sus órdenes, sigue una ruta fija desde
// el principio y tiene que llegar viva al objetivo. Se gana al cumplir el objetivo (aunque queden enemigos) y se pierde si caen todas las
// naves del jugador o el convoy.
'use strict';
AR.mision = {
  // la misión de un escenario: escenario = { objetivo: { x, y, radio, turnos }, refuerzos: [{ turno, naves, sitio }], asteroides: [{ x, y, r }],
  // convoy: { casco, salida, ruta } }. Las naves de los refuerzos se hacen ya (con ids que siguen a las `enemigas` del principio) y entran
  // al empezar su turno. Resultado: { objetivo, refuerzos: [{ turno, naves }], asteroides, escoltadas }, o 'objetivo-invalido' /
  // 'asteroides-invalidos' / 'refuerzos-invalidos' (un turno que no sea entero mayor que 1, o un sitio sin x, y u orientación) /
  // 'convoy-invalido' (o el error de una nave)
  de(cfg, escenario, enemigas) {
    const objetivo = AR.Objetivo.nuevo(escenario.objetivo);
    if (!objetivo.ok) return objetivo;
    const asteroides = escenario.asteroides ?? [];
    const roca = a => a && Number.isFinite(a.x) && Number.isFinite(a.y) && a.r > 0;
    if (!Array.isArray(asteroides) || !asteroides.every(roca)) return AR.error('asteroides-invalidos');
    const refuerzos = AR.mision.refuerzos(cfg, escenario.refuerzos ?? [], enemigas);
    if (!refuerzos.ok) return refuerzos;
    const convoy = escenario.convoy ? AR.mision.convoy(cfg, escenario.convoy) : AR.ok([]);
    if (!convoy.ok) return convoy;
    return AR.ok({ objetivo: objetivo.valor, refuerzos: refuerzos.valor, asteroides: asteroides.map(a => ({ x: a.x, y: a.y, r: a.r })), escoltadas: convoy.valor });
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
  // quién gana con esta misión: 'enemigo' si caen todas las naves del jugador o alguna escoltada, 'jugador' si se cumple el objetivo, '' si sigue
  ganador(jugadores, m) {
    if (!jugadores.some(n => n.viva) || m.escoltadas.some(n => !n.viva)) return 'enemigo';
    return m.objetivo.cumplido ? 'jugador' : '';
  },
  // acaba un turno: con convoy, el objetivo cuenta sus naves; sin él, las del jugador
  cuenta(m, jugadores) {
    m.objetivo.cuenta(m.escoltadas.length ? m.escoltadas : jugadores);
  },
  // lo que pinta la pantalla: el objetivo, los asteroides, el turno de los refuerzos que faltan y la ruta que le queda al convoy
  estado(m) {
    const ruta = m.escoltadas.filter(n => n.viva && n.orden).map(n => ({ id: n.id, pasos: [{ x: n.orden.x, y: n.orden.y }, ...n.orden.siguientes.map(s => ({ x: s.x, y: s.y }))] }));
    return { objetivo: m.objetivo.estado(), asteroides: m.asteroides.map(a => ({ ...a })), refuerzos: m.refuerzos.map(r => ({ turno: r.turno, naves: r.naves.length })), convoy: ruta };
  },
};
