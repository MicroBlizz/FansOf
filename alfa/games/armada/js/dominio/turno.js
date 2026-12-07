// Fans of Armada · dominio · TURNO: la ejecución de un turno. Con las órdenes ya puestas, avanza el tiempo en pasos fijos: todas las naves
// se mueven, después se decide quién dispara con las posiciones de ese instante y por último se aplican los impactos (así el orden de
// las naves no da ventaja). Sin azar ni reloj: el mismo plan da siempre el mismo turno. Devuelve los cuadros y los sucesos para animarlo.
'use strict';
AR.turno = {
  // el blanco prioritario de una nave, si sigue vivo y es enemigo; si no, null
  prioritario(nave, naves) {
    return naves.find(n => n.viva && n.bando !== nave.bando && n.id === nave.blanco) || null;
  },
  // el blanco de una nave: su blanco prioritario si sigue vivo y es enemigo; si no, el enemigo vivo más cercano
  blanco(nave, naves) {
    const prioritario = AR.turno.prioritario(nave, naves);
    if (prioritario) return prioritario;
    const enemigos = naves.filter(n => n.viva && n.bando !== nave.bando);
    enemigos.sort((a, b) => AR.geo.dist(nave, a) - AR.geo.dist(nave, b));
    return enemigos[0] || null;
  },
  // los disparos que salen de una nave en este instante (sus torres empiezan a recargar), sin aplicar todavía
  disparosDe(nave, naves, t) {
    const blanco = AR.turno.blanco(nave, naves);
    if (!blanco) return [];
    return nave.torresATiro(blanco).map(i => {
      const arma = nave.dispara(i).valor;
      return { t, de: nave.id, a: blanco.id, torre: i, tipo: arma.tipo, dano: arma.dano, misil: Boolean(arma.misil), desde: { x: nave.x, y: nave.y } };
    });
  },
  // aplica los disparos y devuelve los sucesos: cada misil que derriba la defensa puntual del blanco, cada impacto con su sector y lo
  // que quitó, y las naves que caen. Se aplican por quién dispara y con qué torre, no por el orden de las naves: si a un blanco le llegan
  // más misiles que cargas, la regla de cuál derriba no depende de cómo estén guardadas
  impactos(naves, disparos) {
    const sucesos = [];
    const orden = [...disparos].sort((a, b) => (a.de < b.de ? -1 : a.de > b.de ? 1 : a.torre - b.torre));
    for (const d of orden) {
      const blanco = naves.find(n => n.id === d.a);
      if (d.misil && blanco.derriba()) {
        sucesos.push({ suceso: 'derribado', t: d.t, de: d.de, a: d.a, torre: d.torre, tipo: d.tipo });
        continue;
      }
      const antes = blanco.viva;
      const r = blanco.recibe(d.dano, d.tipo, d.desde);
      sucesos.push({ suceso: 'impacto', t: d.t, de: d.de, a: d.a, torre: d.torre, tipo: d.tipo, sector: r.valor.sector, quitado: r.valor.quitado });
      if (antes && !blanco.viva) sucesos.push({ suceso: 'destruida', t: d.t, nave: blanco.id });
    }
    return sucesos;
  },
  // un paso del turno: seguir al blanco, mover, recargar torres, escudo y antimisiles, chocar, disparar y aplicar. Devuelve los sucesos de
  // ese instante
  paso(naves, reglas, t) {
    const turno = reglas.turno;
    const vivas = naves.filter(n => n.viva);
    for (const n of vivas) n.sigue(AR.turno.prioritario(n, naves));   // todas miran a la misma foto, sin ventaja por el orden
    for (const n of vivas) {
      n.mueve(turno.paso, reglas.movimiento, reglas.mapa);
      n.enfria(turno.paso);
      n.recarga(turno.paso, reglas.escudo);
    }
    const choques = AR.choques.resuelve(vivas, reglas.choques, t);
    const disparan = vivas.filter(n => n.viva && n.fuego);   // una nave que cae en un choque ya no dispara, ni la que tiene el fuego apagado
    return [...choques, ...AR.turno.impactos(naves, disparan.flatMap(n => AR.turno.disparosDe(n, naves, t)))];
  },
  // ejecuta el turno entero sobre las naves (las cambia) y devuelve { cuadros, sucesos }; al acabar, las órdenes que siguen a un blanco
  // se quedan mirando a donde acabó.
  // reglas = { turno, movimiento, choques, escudo } de las cifras
  ejecuta(naves, reglas) {
    const turno = reglas.turno;
    const cuadros = [];
    const sucesos = [];
    for (let i = 0; i < AR.rumbo.pasos(turno); i++) {
      sucesos.push(...AR.turno.paso(naves, reglas, i * turno.paso));
      cuadros.push(naves.map(n => n.foto()));
    }
    for (const n of naves.filter(x => x.viva)) {
      n.sigue(AR.turno.prioritario(n, naves));   // la orden que sigue a un blanco queda mirando adonde acabó
    }
    return { cuadros, sucesos };
  },
};
