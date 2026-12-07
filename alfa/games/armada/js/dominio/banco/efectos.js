// Fans of Armada · dominio · EFECTOS: partículas (humo, fogonazos, chispas, estelas, explosiones), proyectiles (balas, obuses, granadas,
// pulsos, misiles, EMP y torpedos) y haces (láser y railgun). Sin reloj ni azar propios: el tiempo (dt) y el azar (rng, que da [0,1)) llegan de fuera. Posiciones y velocidades son [x,y,z].
'use strict';
AR.efectos = {
  TOPE: 4000,
  VIDA: { humo: 1.6, fogonazo: 0.12, chispa: 0.4, propulsion: 0.35, auxiliar: 0.25, estela: 1.2, explosion: 0.6, chispa_escudo: 0.35 },
  TAM: { humo: 3, fogonazo: 4, chispa: 1, propulsion: 2, auxiliar: 1.5, estela: 2, explosion: 5, chispa_escudo: 1.5 },
  DISTANCIA_IMPACTO: 8,
  TOPE_GOLPES: 64,
  FRENO_ESCUDO: 0.4,   // el cañón que atraviesa el escudo sigue con esta parte de su velocidad
  nuevo: () => ({ particulas: [], proyectiles: [], haces: [], impactos: [], golpes: [], trazas: [], cuenta: 0 }),
  _recorta(estado) {
    const sobra = estado.particulas.length - AR.efectos.TOPE;
    if (sobra > 0) estado.particulas.splice(0, sobra);
  },
  // n partículas de un tipo con una pequeña dispersión de velocidad y de vida
  emite(estado, tipo, pos, vel, rng, n = 1) {
    const disp = Math.max(2, 0.2 * Math.hypot(vel[0], vel[1], vel[2]));
    const azar = k => (rng() * 2 - 1) * k;
    for (let i = 0; i < n; i++) {
      const vida = AR.efectos.VIDA[tipo] * (1 + azar(0.25));
      estado.particulas.push({
        tipo, x: pos[0], y: pos[1], z: pos[2],
        vx: vel[0] + azar(disp), vy: vel[1] + azar(disp), vz: vel[2] + azar(disp),
        vida, max: vida, tam: AR.efectos.TAM[tipo],
      });
    }
    AR.efectos._recorta(estado);
  },
  // un vector unitario (si es nulo, hacia +x)
  _unit(v) {
    const l = Math.hypot(v[0], v[1], v[2]);
    return l > 0 ? v.map(n => n / l) : [1, 0, 0];
  },
  _resta: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  // ---- las familias de arma (las del juguete, ajustes.js ARMADA.armas): de tiro recto, de artillería (cae en parábola), guiadas y de haz.
  // Son cifras de aspecto (cómo se ven volar en el banco), no las del juguete: el equilibrio vive en ARMADA.armas
  // tipo de proyectil -> clase de daño: qué hace el escudo con él (energía: se para; cinética: pasa frenada; explosiva: revienta)
  CLASE: { bala: 'cinetica', obus: 'cinetica', granada: 'cinetica', pulso: 'energia', misil: 'explosiva', emp: 'explosiva', torpedo: 'explosiva' },
  RECTOS: { gatling: { tipo: 'bala', vel: 900, humo: 0 }, canon: { tipo: 'obus', vel: 420, humo: 4 }, pulsos: { tipo: 'pulso', vel: 1200, humo: 0 } },
  // los guiados (los derriba la defensa puntual): rapidez máxima, aceleración, giro en grados/s, vida en s y el empujón con que salen
  GUIADOS: {
    misil: { vmax: 260, acel: 300, giro: 240, vida: 4, sale: 80 },
    emp: { vmax: 260, acel: 300, giro: 240, vida: 4, sale: 80 },
    torpedo: { vmax: 110, acel: 60, giro: 40, vida: 9, sale: 40 },
  },
  ARTILLERIA: { vel: 220, gravedad: 60 },
  _recto(estado, d, rng) {
    const r = AR.efectos.RECTOS[d.familia];
    const dir = AR.efectos._unit(AR.efectos._resta(d.hacia, d.desde));
    estado.proyectiles.push({ tipo: r.tipo, pos: [...d.desde], vel: dir.map(n => n * r.vel), blanco: d.blanco, edad: 0 });
    AR.efectos.emite(estado, 'fogonazo', d.desde, dir.map(n => n * 20), rng, 1);
    if (r.humo) AR.efectos.emite(estado, 'humo', d.desde, dir.map(n => n * 15), rng, r.humo);
  },
  // la granada sube y cae: sale con la vertical justa para llegar al blanco en el tiempo que tarda a ARTILLERIA.vel
  _artilleria(estado, d, rng) {
    const A = AR.efectos.ARTILLERIA, delta = AR.efectos._resta(d.hacia, d.desde);
    const t = Math.max(0.2, Math.hypot(delta[0], delta[1]) / A.vel);
    const vel = [delta[0] / t, delta[1] / t, delta[2] / t + A.gravedad * t / 2];
    estado.proyectiles.push({ tipo: 'granada', pos: [...d.desde], vel, blanco: d.blanco, edad: 0, gravedad: A.gravedad, vida: t + 1 });
    AR.efectos.emite(estado, 'fogonazo', d.desde, [0, 0, 0], rng, 1);
    AR.efectos.emite(estado, 'humo', d.desde, [0, 0, 10], rng, 6);
  },
  _guiado(estado, d, rng) {
    const g = AR.efectos.GUIADOS[d.familia];
    const dir = AR.efectos._unit(AR.efectos._resta(d.hacia, d.desde));
    const vel = dir.map(n => n * g.sale);
    vel[2] += 30;
    estado.proyectiles.push({ tipo: d.familia, pos: [...d.desde], vel, blanco: d.blanco, edad: 0, estela: 0, vida: g.vida });
    AR.efectos.emite(estado, 'humo', d.desde, dir.map(n => n * 15), rng, 2);
  },
  // el láser de haz se sostiene; el railgun es un instante y atraviesa el escudo
  _haz(estado, d, rng) {
    const rail = d.familia === 'railgun';
    estado.haces.push({ tipo: rail ? 'rail' : 'laser', torre: d.torre, blanco: d.blanco, vida: rail ? 0.3 : 0.7, max: rail ? 0.3 : 0.7 });
    AR.efectos.emite(estado, 'fogonazo', d.desde, [0, 0, 0], rng, rail ? 2 : 1);
  },
  dispara(estado, d, rng) {
    const e = AR.efectos;
    if (e.RECTOS[d.familia]) e._recto(estado, d, rng);
    else if (e.GUIADOS[d.familia]) e._guiado(estado, d, rng);
    else if (d.familia === 'artilleria') e._artilleria(estado, d, rng);
    else if (d.familia === 'laser' || d.familia === 'railgun') e._haz(estado, d, rng);
  },
  _particula(p, dt) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    p.vida -= dt;
    if (p.tipo === 'humo' || p.tipo === 'estela') {
      const k = Math.max(0, 1 - 0.6 * dt);
      p.vx *= k; p.vy *= k; p.vz *= k;
      p.z += 6 * dt;
    }
    if (p.tipo === 'humo') p.tam *= 1 + dt * 0.8;
  },
  // la distancia de un punto al segmento a-b
  _distSegmento(p, a, b) {
    const ab = AR.efectos._resta(b, a);
    const ap = AR.efectos._resta(p, a);
    const l2 = ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2];
    const t = l2 > 0 ? Math.min(1, Math.max(0, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / l2)) : 0;
    return Math.hypot(ap[0] - ab[0] * t, ap[1] - ab[1] * t, ap[2] - ab[2] * t);
  },
  // gira la dirección actual hacia la deseada sin pasarse de `maximo` grados
  _giraVector(dir, deseada, maximo) {
    const dot = Math.min(1, Math.max(-1, dir[0] * deseada[0] + dir[1] * deseada[1] + dir[2] * deseada[2]));
    const ang = Math.acos(dot) * 180 / Math.PI;
    if (ang <= maximo) return deseada;
    const f = maximo / ang;
    return AR.efectos._unit(dir.map((n, i) => n * (1 - f) + deseada[i] * f));
  },
  // el guiado acelera, gira hacia su blanco y deja estela
  _guia(estado, q, dt, rng, objetivo) {
    const g = AR.efectos.GUIADOS[q.tipo];
    const dir = AR.efectos._unit(q.vel);
    const rapidez = Math.min(g.vmax, Math.hypot(q.vel[0], q.vel[1], q.vel[2]) + g.acel * dt);
    const nueva = objetivo ? AR.efectos._giraVector(dir, AR.efectos._unit(AR.efectos._resta(objetivo, q.pos)), g.giro * dt) : dir;
    q.vel = nueva.map(n => n * rapidez);
    q.estela += dt;
    while (q.estela >= 0.03) {
      q.estela -= 0.03;
      AR.efectos.emite(estado, 'estela', q.pos, [0, 0, 0], rng, 1);
    }
  },
  // avanza un proyectil (caduca a los q.vida s, o a los 3): 'escudo' (choca con la barrera del blanco; deja el corte en q.corte), 'impacta', 'caduca' (se apaga sin explotar) o
  // null si sigue volando
  _proyectil(estado, q, dt, rng, blancos, barreras) {
    const objetivo = blancos[q.blanco];
    const guiado = AR.efectos.GUIADOS[q.tipo];
    if (guiado) AR.efectos._guia(estado, q, dt, rng, objetivo);
    if (q.gravedad) q.vel[2] -= q.gravedad * dt;
    const antes = q.pos;
    q.pos = q.pos.map((n, i) => n + q.vel[i] * dt);
    q.edad += dt;
    const corte = barreras[q.blanco] && !q.frenado ? AR.escudos.corta(barreras[q.blanco], antes, q.pos) : null;
    if (corte) {
      q.pos = corte.punto;
      q.corte = corte;
      return 'escudo';
    }
    if (objetivo && AR.efectos._distSegmento(objetivo, antes, q.pos) < AR.efectos.DISTANCIA_IMPACTO) return 'impacta';
    return q.edad >= (q.vida || 3) ? 'caduca' : null;
  },
  _impacto(estado, q, rng) {
    AR.efectos.emite(estado, 'explosion', q.pos, [0, 0, 0], rng, 1);
    AR.efectos.emite(estado, 'chispa', q.pos, [0, 0, 0], rng, 6);
    AR.efectos.emite(estado, 'humo', q.pos, [0, 0, 0], rng, 3);
    estado.impactos.push({ pos: [...q.pos], tipo: q.tipo });
  },
  // un golpe en el escudo de una nave (corte, de AR.escudos.corta): lo apunta para dibujar la onda y lanza chispas hacia fuera
  golpeEscudo(estado, nave, corte, rng, fuerza = 1, tipo = 'obus') {
    const e = AR.efectos;
    estado.cuenta += 1;
    estado.golpes.push({ n: estado.cuenta, tipo, nave, punto: [...corte.punto], local: [...corte.local], sector: corte.sector, vida: 0.9, max: 0.9, fuerza });
    const sobra = estado.golpes.length - e.TOPE_GOLPES;
    if (sobra > 0) estado.golpes.splice(0, sobra);
    e.emite(estado, 'chispa_escudo', corte.punto, corte.fuera.map(n => n * 40), rng, 6);
  },
  // lo que hace el escudo con cada clase (Arkioner, 7-12-2026, ADR 333): lo explosivo revienta contra él, la energía se queda en él y lo
  // cinético lo atraviesa frenado (la granada deja de caer y sigue recta hacia el blanco, o su parábola ya no llegaría). Dice si sigue volando
  _enEscudo(estado, q, rng, objetivo) {
    AR.efectos.golpeEscudo(estado, q.blanco, q.corte, rng, 1, q.tipo);
    const clase = AR.efectos.CLASE[q.tipo];
    if (clase === 'explosiva') {
      AR.efectos._impacto(estado, q, rng);
      return false;
    }
    if (clase === 'energia') return false;
    const rapidez = Math.hypot(q.vel[0], q.vel[1], q.vel[2]) * AR.efectos.FRENO_ESCUDO;
    const dir = q.gravedad && objetivo ? AR.efectos._unit(AR.efectos._resta(objetivo, q.pos)) : AR.efectos._unit(q.vel);
    q.vel = dir.map(n => n * rapidez);
    q.gravedad = 0;
    q.frenado = true;
    return true;
  },
  // la defensa puntual derriba un misil: una trazadora desde `desde` y un estallido pequeño donde estaba; el misil desaparece
  derriba(estado, q, desde, rng) {
    estado.proyectiles = estado.proyectiles.filter(p => p !== q);
    estado.trazas.push({ desde: [...desde], hasta: [...q.pos], vida: 0.25, max: 0.25 });
    AR.efectos.emite(estado, 'chispa', q.pos, [0, 0, 0], rng, 8);
    AR.efectos.emite(estado, 'fogonazo', q.pos, [0, 0, 0], rng, 1);
  },
  // resuelve el fin de un proyectil y dice si se queda en el aire
  _resuelve(estado, q, dt, rng, blancos, barreras) {
    const fin = AR.efectos._proyectil(estado, q, dt, rng, blancos, barreras);
    if (fin === 'impacta') AR.efectos._impacto(estado, q, rng);
    if (fin === 'escudo') return AR.efectos._enEscudo(estado, q, rng, blancos[q.blanco]);
    return !fin;
  },
  // avanza dt segundos; blancos = { id: [x,y,z] }, barreras = { id: barrera de AR.escudos }
  paso(estado, dt, rng, blancos, barreras = {}) {
    estado.particulas.forEach(p => AR.efectos._particula(p, dt));
    estado.particulas = estado.particulas.filter(p => p.vida > 0);
    estado.proyectiles = estado.proyectiles.filter(q => AR.efectos._resuelve(estado, q, dt, rng, blancos, barreras));
    estado.golpes.forEach(g => { g.vida -= dt; });
    estado.golpes = estado.golpes.filter(g => g.vida > 0);
    estado.trazas.forEach(t => { t.vida -= dt; });
    estado.trazas = estado.trazas.filter(t => t.vida > 0);
    estado.haces.forEach(h => { h.vida -= dt; });
    estado.haces = estado.haces.filter(h => h.vida > 0);
  },
};
