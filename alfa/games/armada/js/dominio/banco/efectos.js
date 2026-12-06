// Fans of Armada · dominio · EFECTOS: partículas (humo, fogonazos, chispas, estelas, explosiones), proyectiles (obús y misil) y haces de
// láser. Sin reloj ni azar propios: el tiempo (dt) y el azar (rng, que da [0,1)) llegan de fuera. Posiciones y velocidades son [x,y,z].
'use strict';
AR.efectos = {
  TOPE: 4000,
  VIDA: { humo: 1.6, fogonazo: 0.12, chispa: 0.4, propulsion: 0.35, auxiliar: 0.25, estela: 1.2, explosion: 0.6 },
  TAM: { humo: 3, fogonazo: 4, chispa: 1, propulsion: 2, auxiliar: 1.5, estela: 2, explosion: 5 },
  DISTANCIA_IMPACTO: 8,
  nuevo: () => ({ particulas: [], proyectiles: [], haces: [], impactos: [] }),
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
  _canon(estado, d, rng) {
    const dir = AR.efectos._unit(AR.efectos._resta(d.hacia, d.desde));
    estado.proyectiles.push({ tipo: 'obus', pos: [...d.desde], vel: dir.map(n => n * 420), blanco: d.blanco, edad: 0 });
    AR.efectos.emite(estado, 'fogonazo', d.desde, dir.map(n => n * 20), rng, 1);
    AR.efectos.emite(estado, 'humo', d.desde, dir.map(n => n * 15), rng, 4);
  },
  _misil(estado, d, rng) {
    const dir = AR.efectos._unit(AR.efectos._resta(d.hacia, d.desde));
    const vel = dir.map(n => n * 80);
    vel[2] += 30;
    estado.proyectiles.push({ tipo: 'misil', pos: [...d.desde], vel, blanco: d.blanco, edad: 0, estela: 0 });
    AR.efectos.emite(estado, 'humo', d.desde, dir.map(n => n * 15), rng, 2);
  },
  _laser(estado, d, rng) {
    estado.haces.push({ torre: d.torre, blanco: d.blanco, vida: 0.7, max: 0.7 });
    AR.efectos.emite(estado, 'fogonazo', d.desde, [0, 0, 0], rng, 1);
  },
  dispara(estado, d, rng) {
    const f = { canon: AR.efectos._canon, misil: AR.efectos._misil, laser: AR.efectos._laser }[d.familia];
    if (f) f(estado, d, rng);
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
  // el misil acelera, gira hacia su blanco y deja estela
  _guia(estado, q, dt, rng, objetivo) {
    const dir = AR.efectos._unit(q.vel);
    const rapidez = Math.min(260, Math.hypot(q.vel[0], q.vel[1], q.vel[2]) + 300 * dt);
    const nueva = objetivo ? AR.efectos._giraVector(dir, AR.efectos._unit(AR.efectos._resta(objetivo, q.pos)), 240 * dt) : dir;
    q.vel = nueva.map(n => n * rapidez);
    q.estela += dt;
    while (q.estela >= 0.03) {
      q.estela -= 0.03;
      AR.efectos.emite(estado, 'estela', q.pos, [0, 0, 0], rng, 1);
    }
  },
  // avanza un proyectil: 'impacta', 'caduca' (se apaga sin explotar) o null si sigue volando
  _proyectil(estado, q, dt, rng, blancos) {
    const objetivo = blancos[q.blanco];
    if (q.tipo === 'misil') AR.efectos._guia(estado, q, dt, rng, objetivo);
    const antes = q.pos;
    q.pos = q.pos.map((n, i) => n + q.vel[i] * dt);
    q.edad += dt;
    if (objetivo && AR.efectos._distSegmento(objetivo, antes, q.pos) < AR.efectos.DISTANCIA_IMPACTO) return 'impacta';
    return q.edad >= (q.tipo === 'misil' ? 4 : 3) ? 'caduca' : null;
  },
  _impacto(estado, q, rng) {
    AR.efectos.emite(estado, 'explosion', q.pos, [0, 0, 0], rng, 1);
    AR.efectos.emite(estado, 'chispa', q.pos, [0, 0, 0], rng, 6);
    AR.efectos.emite(estado, 'humo', q.pos, [0, 0, 0], rng, 3);
    estado.impactos.push({ pos: [...q.pos], tipo: q.tipo });
  },
  // avanza dt segundos; blancos = { id: [x,y,z] }
  paso(estado, dt, rng, blancos) {
    estado.particulas.forEach(p => AR.efectos._particula(p, dt));
    estado.particulas = estado.particulas.filter(p => p.vida > 0);
    estado.proyectiles = estado.proyectiles.filter(q => {
      const fin = AR.efectos._proyectil(estado, q, dt, rng, blancos);
      if (fin === 'impacta') AR.efectos._impacto(estado, q, rng);
      return !fin;
    });
    estado.haces.forEach(h => { h.vida -= dt; });
    estado.haces = estado.haces.filter(h => h.vida > 0);
  },
};
