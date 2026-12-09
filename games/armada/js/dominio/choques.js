// Fans of Armada · dominio · CHOQUES: dos naves que se tocan y se acercan chocan, sean del bando que sean. Rebotan como cuerpos con masa
// (la ligera sale más despedida), se separan para no quedarse metidas una en otra y se hacen daño: el que sale de la energía del choque
// (la masa y la velocidad con que se acercan), repartido entre las dos al revés de su blindaje, así que la que tiene menos sale peor
// parada. El daño entra como cinético por el sector que mira a la otra nave. Contra una nave del otro bando, si ese sector tiene carga, el
// borde de la nave es su escudo (largo × cfg.radioEscudo, en vez del casco) y el golpe se queda entero en el escudo: nada lo atraviesa, y
// lo que sobre al vaciarlo pasa al blindaje como siempre. Funciones puras salvo `choca` y `resuelve`, que cambian las naves.
'use strict';
AR.choques = {
  // lo que cuenta de una nave para chocar con `otra`: dónde está, cómo se mueve, su masa, su tamaño, el blindaje que le queda, si le
  // pone el escudo (solo contra el otro bando: los escudos aliados se dejan pasar, y una escuadra en formación no se empuja; y con carga
  // en el sector que mira a la otra) y su borde: largo × cfg.radioEscudo con escudo, largo × cfg.radio sin él
  cuerpo(n, otra, cfg) {
    const escudo = Boolean(otra && cfg.radioEscudo && n.bando !== otra.bando && n.escudoHacia(otra));
    return { ...n.cinematica(), masa: n.masa, largo: n.largo, blindaje: n.blindaje, escudo, borde: n.largo * (escudo ? cfg.radioEscudo : cfg.radio) };
  },
  // si dos cuerpos se tocan y se acercan: la normal (de a hacia b), cuánto se meten uno en otro y la velocidad con que se acercan; si
  // no, null. Se tocan a menos de la suma de sus bordes (sin borde, largo × radio)
  contacto(a, b, cfg) {
    const d = AR.geo.dist(a, b);
    const alcance = (a.borde ?? a.largo * cfg.radio) + (b.borde ?? b.largo * cfg.radio);
    if (d >= alcance) return null;
    const n = d > 0 ? { x: (b.x - a.x) / d, y: (b.y - a.y) / d } : { x: 1, y: 0 };
    const acerca = (a.vx - b.vx) * n.x + (a.vy - b.vy) * n.y;
    return acerca > 0 ? { n, mete: alcance - d, acerca } : null;
  },
  // el choque entre dos cuerpos en contacto: para cada uno, el cambio de velocidad, cuánto se aparta y el daño que recibe
  calcula(a, b, c, cfg) {
    const inversa = { a: 1 / a.masa, b: 1 / b.masa };
    const suma = inversa.a + inversa.b;
    const impulso = (1 + cfg.rebote) * c.acerca / suma;
    const energia = 0.5 * c.acerca * c.acerca * (1 - cfg.rebote * cfg.rebote) / suma;
    const fragil = { a: 1 / Math.max(cfg.blindajeMinimo, a.blindaje), b: 1 / Math.max(cfg.blindajeMinimo, b.blindaje) };
    const parte = (quien, signo) => ({
      dv: { x: signo * impulso * inversa[quien] * c.n.x, y: signo * impulso * inversa[quien] * c.n.y },
      aparta: { x: signo * c.mete * inversa[quien] / suma * c.n.x, y: signo * c.mete * inversa[quien] / suma * c.n.y },
      dano: energia * cfg.dano * fragil[quien] / (fragil.a + fragil.b),
    });
    return { a: parte('a', -1), b: parte('b', 1) };
  },
  // choca dos naves en contacto: les aplica el rebote, las separa y les hace el daño. Devuelve sus sucesos: el choque (con el punto, lo
  // que quitó a cada una y cuáles pusieron el escudo), los módulos que se rompen y las que caen
  choca(na, nb, c, cfg, t) {
    const ca = AR.choques.cuerpo(na, nb, cfg);
    const cb = AR.choques.cuerpo(nb, na, cfg);
    const r = AR.choques.calcula(ca, cb, c, cfg);
    const punto = { x: (na.x + nb.x) / 2, y: (na.y + nb.y) / 2 };
    const quitado = {};
    const escudos = [];
    const sucesos = [];
    const lados = [[na, nb, r.a, ca], [nb, na, r.b, cb]];
    for (const [nave, otra, parte, cuerpo] of lados) {   // el daño, antes de mover: entra por el mismo sector que decidió el borde
      const antes = nave.viva;
      if (cuerpo.escudo) escudos.push(nave.id);
      const golpe = parte.dano > 0 ? nave.recibe(parte.dano, 'cinetica', otra, cuerpo.escudo ? 0 : undefined).valor : null;
      quitado[nave.id] = golpe && golpe.quitado;
      if (golpe && golpe.averia && golpe.averia.roto) sucesos.push({ suceso: 'averia', t, nave: nave.id, hueco: golpe.averia.hueco, roto: true });
      if (antes && !nave.viva) sucesos.push({ suceso: 'destruida', t, nave: nave.id });
    }
    for (const [nave, , parte] of lados) nave.choca(parte.dv, parte.aparta);
    return [{ suceso: 'choque', t, naves: [na.id, nb.id], punto, quitado, escudos }, ...sucesos];
  },
  // todos los choques de un instante entre las naves vivas, cada pareja una vez (cfg = ARMADA.choques con `radioEscudo`, el del escudo).
  // Cambia las naves y devuelve los sucesos
  resuelve(naves, cfg, t) {
    const vivas = naves.filter(n => n.viva);
    const sucesos = [];
    for (let i = 0; i < vivas.length; i++) {
      for (let j = i + 1; j < vivas.length; j++) {
        if (!vivas[i].viva || !vivas[j].viva) continue;   // la que ha caído en un choque anterior de este instante ya no choca
        const c = AR.choques.contacto(AR.choques.cuerpo(vivas[i], vivas[j], cfg), AR.choques.cuerpo(vivas[j], vivas[i], cfg), cfg);
        if (c) sucesos.push(...AR.choques.choca(vivas[i], vivas[j], c, cfg, t));
      }
    }
    return sucesos;
  },
};
