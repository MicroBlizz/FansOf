// Fans of Armada · dominio · IA: la orden del enemigo para un turno. Busca quedarse a una fracción de su mayor alcance, va rodeando al
// blanco hacia el lado de su escudo que tiene apagado y se pone de costado a él (donde disparan todas sus torres). Sin
// azar: el mismo tablero da la misma orden.
'use strict';
AR.ia = {
  // de los dos costados posibles hacia el blanco, el que menos obliga a girar
  deCostado(nave, punto, blanco) {
    const alBlanco = AR.geo.rumbo(punto, blanco);
    const opciones = [alBlanco + 90, alBlanco - 90];
    opciones.sort((a, b) => Math.abs(AR.geo.dif(nave.orientacion, a)) - Math.abs(AR.geo.dif(nave.orientacion, b)));
    return AR.geo.norm(opciones[0]);
  },
  // la pose a la que quiere ir la nave este turno (flanqueo, tarea 743): prueba `cfg.flanco.puntos` sitios alrededor del blanco, a una
  // fracción (cfg.distancia) de su mayor alcance, el primero el de siempre (rodeándolo cfg.rodeo grados desde donde está) y los demás
  // repartidos a partes iguales; se queda con el que menos cuesta: cfg.flanco.escudo si el sector del escudo del blanco que quedaría de
  // cara está encendido (0 si está apagado) más lo que se aparta del de siempre (de 0 a 1 por media vuelta, × cfg.flanco.giro). Así busca
  // el lado apagado del blanco si le cae a mano. Una nave que no dispara no gana nada rodeándolo y va a lo de siempre. Cada sitio, dentro
  // del mapa. `visto` (opcional): los sectores apagados del blanco al empezar el turno (la IA no ve lo que el jugador cambia mientras
  // planifica, como un rival de verdad); sin él, los de ahora. Sin azar; si empatan, el primero
  orden(nave, blanco, cfg, mapa, visto) {
    const base = AR.geo.rumbo(blanco, nave) + cfg.rodeo;
    const encendido = nave.fuego === false ? () => 0 : AR.ia.encendido(blanco, visto);
    let mejor = null;
    for (let k = 0; k < cfg.flanco.puntos; k++) {
      const giro = AR.geo.norm(k * 360 / cfg.flanco.puntos);
      const punto = AR.geo.dentro(AR.geo.avanza(blanco, base + giro, nave.alcanceMaximo * cfg.distancia), mapa);
      const coste = cfg.flanco.escudo * encendido(AR.geo.rumbo(blanco, punto)) + cfg.flanco.giro * Math.abs(giro) / 180;
      if (!mejor || coste < mejor.coste - 1e-9) mejor = { punto, coste };
    }
    return { x: mejor.punto.x, y: mejor.punto.y, orientacion: AR.ia.deCostado(nave, mejor.punto, blanco) };
  },
  // para cada rumbo desde el blanco: 1 si el sector de su escudo que mira hacia ahí está encendido y 0 si está apagado (`apagados`: los
  // que se ven; sin ellos, los de ahora). Un punto suelto, sin escudo, da 1 en todos: ningún lado es mejor
  encendido(blanco, apagados) {
    const vistos = apagados || blanco.apagados || [];
    return rumbo => (vistos.includes(AR.geo.sector(blanco.orientacion, rumbo)) ? 0 : 1);
  },
  // los sectores del escudo que apaga: ninguno. Desde que la IA rodea hacia el lado apagado (tarea 743), apagar el de detrás pierde contra
  // quien rodea (banco de planes, escenario 5: 5-15); con los cuatro encendidos, concentrar ya no le gana con claridad (escenario 5b)
  apagados() {
    return [];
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
  // sectores del escudo que apaga y si usa la habilidad del capitán. `vistos` = id -> los sectores apagados de cada blanco al empezar el turno
  plan(nave, blanco, cfg, mapa, aliadas = [], destinos = {}, vistos = {}) {
    const pose = (nave.reparacion && AR.ia.junto(nave, blanco, aliadas, cfg, mapa, destinos)) || AR.ia.orden(nave, blanco, cfg, mapa, vistos[blanco.id]);
    return { ...pose, apagados: AR.ia.apagados(pose, blanco), habilidad: AR.ia.habilidad(nave, blanco, cfg) };
  },
  // los planes de las naves vivas de un bando (id -> plan): las taller las últimas, para ir adonde van sus aliadas este turno; las fijas
  // (la estación) no llevan plan. blancoDe(nave) da el blanco de cada una; `vistos`, como en plan
  planes(naves, blancoDe, cfg, mapa, vistos = {}) {
    const vivas = naves.filter(n => n.viva);
    const poses = {};
    for (const n of AR.ia.enOrden(naves).filter(x => !x.fija)) poses[n.id] = AR.ia.plan(n, blancoDe(n), cfg, mapa, vivas, poses, vistos);
    return poses;
  },
  // el orden en que planifican las naves vivas de un bando: las taller al final
  enOrden(naves) {
    const vivas = naves.filter(n => n.viva);
    return [...vivas.filter(x => !x.reparacion), ...vivas.filter(x => x.reparacion)];
  },
};
