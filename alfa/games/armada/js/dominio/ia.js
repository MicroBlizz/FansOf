// Fans of Armada · dominio · IA: la orden del enemigo para un turno. Busca quedarse a una fracción de su mayor alcance, va rodeando al
// blanco y se pone de costado a él (donde disparan todas sus torres). Sin azar: el mismo tablero da la misma orden.
'use strict';
AR.ia = {
  // de los dos costados posibles hacia el blanco, el que menos obliga a girar
  deCostado(nave, punto, blanco) {
    const alBlanco = AR.geo.rumbo(punto, blanco);
    const opciones = [alBlanco + 90, alBlanco - 90];
    opciones.sort((a, b) => Math.abs(AR.geo.dif(nave.orientacion, a)) - Math.abs(AR.geo.dif(nave.orientacion, b)));
    return AR.geo.norm(opciones[0]);
  },
  // la pose a la que quiere ir la nave este turno, dentro del mapa
  orden(nave, blanco, cfg, mapa) {
    const desdeBlanco = AR.geo.rumbo(blanco, nave);
    const punto = AR.geo.dentro(AR.geo.avanza(blanco, desdeBlanco + cfg.rodeo, nave.alcanceMaximo * cfg.distancia), mapa);
    return { x: punto.x, y: punto.y, orientacion: AR.ia.deCostado(nave, punto, blanco) };
  },
  // los sectores del escudo que apaga: el contrario al que enseñará al blanco cuando llegue a su pose (su carga pasa a los otros tres).
  // No lo concentra todo en uno: así le queda algo en los costados si la rodean (banco de planes, escenario 5)
  apagados(pose, blanco) {
    return [AR.OPUESTO[AR.geo.sector(pose.orientacion, AR.geo.rumbo(pose, blanco))]];
  },
  // si usa la habilidad de su capitán este turno: lista y útil (los motores siempre, para esquivar; la andanada a tiro; los escudos si le
  // queda poco)
  habilidad(nave, blanco, cfg) {
    if (!nave.habilidadLista) return false;
    const d = AR.geo.dist(nave, blanco);
    const h = cfg.habilidad;
    const e = nave.foto().defensas;
    const util = {
      motores: () => true,
      andanada: () => d < nave.alcanceMaximo * h.cerca,
      escudos: () => AR.SECTORES.reduce((t, s) => t + e.escudo[s], 0) < h.escudo * AR.SECTORES.reduce((t, s) => t + e.tope[s], 0),
    }[nave.capitan.habilidad];
    return Boolean(util && util());
  },
  // la pose de una nave taller (ADR 350): junto a la aliada viva a la que más blindaje le falta (la más cercana si ninguna tiene daño), a
  // (su radio de reparación × cfg.taller.cerca) de adonde va (su pose en `destinos`, id -> pose de este turno; sin ella, de donde está),
  // del lado contrario al blanco y de costado a él.
  // Sin aliadas, null
  junto(nave, blanco, aliadas, cfg, mapa, destinos) {
    const otras = aliadas.filter(n => n.viva && n.id !== nave.id);
    if (!otras.length) return null;
    const falta = n => n.foto().defensas.max.blindaje - n.blindaje;
    otras.sort((a, b) => falta(b) - falta(a) || AR.geo.dist(nave, a) - AR.geo.dist(nave, b) || (a.id > b.id) - (a.id < b.id));
    const a = destinos[otras[0].id] || otras[0];
    const punto = AR.geo.dentro(AR.geo.avanza(a, AR.geo.rumbo(blanco, a), nave.reparacion.radio * cfg.taller.cerca), mapa);
    return { x: punto.x, y: punto.y, orientacion: AR.ia.deCostado(nave, punto, blanco) };
  },
  // el plan entero de una nave para un turno: su pose (la de una nave taller, junto a sus `aliadas`, adonde van según `destinos`), el
  // sectores del escudo que apaga y si usa la habilidad del capitán
  plan(nave, blanco, cfg, mapa, aliadas = [], destinos = {}) {
    const pose = (nave.reparacion && AR.ia.junto(nave, blanco, aliadas, cfg, mapa, destinos)) || AR.ia.orden(nave, blanco, cfg, mapa);
    return { ...pose, apagados: AR.ia.apagados(pose, blanco), habilidad: AR.ia.habilidad(nave, blanco, cfg) };
  },
  // los planes de las naves vivas de un bando (id -> plan): las taller las últimas, para ir adonde van sus aliadas este turno; las fijas
  // (la estación) no llevan plan. blancoDe(nave) da el blanco de cada una
  planes(naves, blancoDe, cfg, mapa) {
    const vivas = naves.filter(n => n.viva);
    const poses = {};
    for (const n of AR.ia.enOrden(naves).filter(x => !x.fija)) poses[n.id] = AR.ia.plan(n, blancoDe(n), cfg, mapa, vivas, poses);
    return poses;
  },
  // el orden en que planifican las naves vivas de un bando: las taller al final
  enOrden(naves) {
    const vivas = naves.filter(n => n.viva);
    return [...vivas.filter(x => !x.reparacion), ...vivas.filter(x => x.reparacion)];
  },
};
