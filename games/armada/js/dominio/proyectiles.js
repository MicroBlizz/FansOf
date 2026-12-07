// Fans of Armada · dominio · PROYECTILES: lo que sale de un arma que no es instantánea y vuela hasta dar con una nave enemiga, ser
// derribado o perderse. Un proyectil es un objeto plano (se copia para pintar) que se mueve con el mismo paso que las naves. Sin guía va
// recto hacia donde estará el blanco si sigue como va; con guía (`giro`) gira hacia él, como mucho giro × dt por paso. Choca al entrar en
// el círculo del escudo (largo × radio) de una nave de otro bando. Funciones puras: no cambian nada, devuelven proyectiles nuevos.
'use strict';
AR.proyectiles = {
  // el menor tiempo positivo en que a·t² + b·t + c = 0, o null si no hay
  tiempo(a, b, c) {
    if (Math.abs(a) < 1e-9) return b < 0 ? -c / b : null;
    const disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const raiz = Math.sqrt(disc);
    const validos = [(-b - raiz) / (2 * a), (-b + raiz) / (2 * a)].filter(t => t > 0);
    return validos.length ? Math.min(...validos) : null;
  },
  // el rumbo al que disparar desde un punto, a esa velocidad, para dar con un blanco ({ x, y, vx, vy }) que sigue como va. Sin solución
  // (el blanco es más rápido que el proyectil y se aleja), directo hacia donde está
  intercepcion(desde, blanco, velocidad) {
    const dx = blanco.x - desde.x;
    const dy = blanco.y - desde.y;
    const t = AR.proyectiles.tiempo(blanco.vx ** 2 + blanco.vy ** 2 - velocidad ** 2, 2 * (dx * blanco.vx + dy * blanco.vy), dx * dx + dy * dy);
    if (t === null) return AR.geo.rumbo(desde, blanco);
    return AR.geo.rumbo(desde, { x: blanco.x + blanco.vx * t, y: blanco.y + blanco.vy * t });
  },

  // el proyectil que sale de un disparo. tiro = { id, de, bando, a, torre, arma, desde: { x, y } }; mira = el blanco en ese instante
  // ({ x, y, vx, vy }). Un proyectil: { id, de, bando, a, torre, tipo, dano, x, y, vx, vy, velocidad, giro (0: sin guía), recorrido,
  // alcance, derribable, emp (segundos; 0: nada) }
  nuevo(tiro, mira) {
    const arma = tiro.arma;
    const v = AR.geo.avanza({ x: 0, y: 0 }, AR.proyectiles.intercepcion(tiro.desde, mira, arma.velocidad), arma.velocidad);
    return {
      id: tiro.id, de: tiro.de, bando: tiro.bando, a: tiro.a, torre: tiro.torre, forma: arma.forma, tipo: arma.tipo, dano: arma.dano,
      x: tiro.desde.x, y: tiro.desde.y, vx: v.x, vy: v.y, velocidad: arma.velocidad, giro: arma.giro || 0, recorrido: 0,
      alcance: arma.alcance, derribable: Boolean(arma.derribable), emp: arma.emp || 0,
    };
  },
  // el proyectil dt segundos después. blanco = el blanco vivo ({ x, y }) o null si ya no está (cayó): sin él, o sin guía, sigue recto
  avanza(p, blanco, dt) {
    let { vx, vy } = p;
    if (blanco && p.giro > 0) {
      const rumbo = AR.geo.giraHacia(Math.atan2(vy, vx) * 180 / Math.PI, AR.geo.rumbo(p, blanco), p.giro * dt);
      ({ x: vx, y: vy } = AR.geo.avanza({ x: 0, y: 0 }, rumbo, p.velocidad));
    }
    return { ...p, x: p.x + vx * dt, y: p.y + vy * dt, vx, vy, recorrido: p.recorrido + p.velocidad * dt };
  },
  // si se ha perdido: ha recorrido más que su alcance × `margen`
  caducado: (p, margen) => p.recorrido > p.alcance * margen,
  // con qué nave de otro bando (de las vivas dadas: id, bando, x, y, largo) choca al ir de `antes` a `despues`, entrando en su escudo
  // (largo × radio): la primera que toca por el camino (con las dos a la vez, la de id menor). Devuelve { nave, punto } o null
  golpea(antes, despues, naves, radio) {
    const toques = naves.filter(n => n.bando !== antes.bando)
      .map(n => ({ nave: n, s: AR.geo.entrada(antes, despues, n, n.largo * radio) }))
      .filter(c => c.s !== null)
      .sort((a, b) => a.s - b.s || a.nave.id.localeCompare(b.nave.id));
    if (!toques.length) return null;
    const { nave, s } = toques[0];
    return { nave, punto: { x: antes.x + (despues.x - antes.x) * s, y: antes.y + (despues.y - antes.y) * s } };
  },
  // la trayectoria prevista de un proyectil en `pasos` pasos suponiendo las naves quietas donde están: [{ x, y }] desde donde está. Si acaba
  // dando con una nave, el último punto lleva fin: 'impacto' y nave; si se pierde, fin: 'perdido'. reglas = { turno, escudo, proyectiles }
  prevision(p, naves, pasos, reglas) {
    const vivas = naves.filter(n => n.viva);
    const puntos = [{ x: p.x, y: p.y }];
    let actual = p;
    for (let i = 0; i < pasos; i++) {
      const siguiente = AR.proyectiles.avanza(actual, vivas.find(n => n.id === actual.a) || null, reglas.turno.paso);
      const choque = AR.proyectiles.golpea(actual, siguiente, vivas, reglas.escudo.radio);
      if (choque) return [...puntos, { ...choque.punto, fin: 'impacto', nave: choque.nave.id }];
      if (AR.proyectiles.caducado(siguiente, reglas.proyectiles.caduca)) return [...puntos, { x: siguiente.x, y: siguiente.y, fin: 'perdido' }];
      puntos.push({ x: siguiente.x, y: siguiente.y });
      actual = siguiente;
    }
    return puntos;
  },
};
