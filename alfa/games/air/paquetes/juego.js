// Fans Of · paquete games/air/paquetes/juego.js (construir, ADR 276): 11 archivos; la tabla de líneas va en games/air/paquetes/juego.js.lineas.json
// Fans of Air · Misión (dominio, sin DOM ni reloj ni azar propio): el estado de una misión en dos fases (aire y tierra), el escudo,
// el combustible, los puntos, el combo de RABIA, la transición (piloto automático) y el final (cumplida o fallida, y por qué). Las reglas de cada fase están en
// aire.js y tierra.js; principal.js llama a paso() 60 veces por segundo y convierte e.eventos en efectos y sonidos.
'use strict';
var AIR = globalThis.AIR || (globalThis.AIR = {});
(function (A) {
  const TRANSICION = 2.6;   // segundos de «cielo despejado» antes de bajar a la base

  A.nuevaMision = function (AJ, { caza = 'bunny' } = {}) {
    const c = AJ.cazas.find((q) => q.id === caza) || AJ.cazas[0];
    return {
      aj: AJ, caza: c, fase: 'aire', t: 0, escudo: c.escudo, misiles: c.misiles, bombas: c.bombas, puntos: 0, combustible: AJ.combustible.max, finMotivo: null,
      derribos: 0, destruidos: 0, disparos: 0, aciertos: 0, combo: 0, comboT: 0, fin: null, finT: 0, transicionT: 0, eventos: [],
      ids: 1, aire: A.aire.nueva(AJ, c), tierra: null,
    };
  };

  // Un paso de la misión. orden = { mx, my (−1..1), fuego (mantener), especial (pulsación: misil o bomba) }; rnd = azar (0..1).
  A.paso = function (e, dt, orden, rnd) {
    e.eventos = [];
    if (e.fin) { e.finT += dt; return e; }
    e.t += dt;
    const o = orden || { mx: 0, my: 0, fuego: false, especial: false };
    if (e.fase === 'aire') A.aire.paso(e, dt, o, rnd);
    else if (e.fase === 'transicion') transicion(e, dt);
    else A.tierra.paso(e, dt, o, rnd);
    combo(e, dt);
    gastar(e, dt);
    if (e.escudo <= 0) { e.escudo = 0; A.terminar(e, 'fallida', 'derribado'); }
    return e;
  };

  // El combustible baja con cada segundo de vuelo; avisa cuando queda poco y, si se acaba, la misión falla.
  function gastar(e, dt) {
    const C = e.aj.combustible, antes = e.combustible;
    e.combustible = Math.max(0, e.combustible - dt);
    if (antes > C.aviso && e.combustible <= C.aviso) e.eventos.push({ tipo: 'combustibleBajo' });
    if (e.combustible <= 0) A.terminar(e, 'fallida', 'combustible');
  }

  function transicion(e, dt) {
    A.aire.autopiloto(e, dt);
    e.transicionT -= dt;
    if (e.transicionT > 0) return;
    e.fase = 'tierra';
    e.tierra = A.tierra.nueva(e.aj, e.caza);
    e.eventos.push({ tipo: 'faseTierra' });
  }

  // La RABIA de CrazyBunny: los derribos seguidos (menos de 3 s entre uno y otro) aceleran la ametralladora.
  function combo(e, dt) {
    if (e.combo <= 0) return;
    e.comboT -= dt;
    if (e.comboT <= 0) { e.combo = 0; e.eventos.push({ tipo: 'comboFin' }); }
  }

  A.despejado = function (e) {   // el jefe del aire ha caído: pausa de «cielo despejado» y a la tierra
    e.fase = 'transicion'; e.transicionT = TRANSICION;
    e.eventos.push({ tipo: 'despejado' });
  };

  A.derribo = function (e, puntos) {
    e.derribos++; e.combo = Math.min(10, e.combo + 1); e.comboT = 3;
    A.sumar(e, puntos);
  };

  A.danar = function (e, cuanto, motivo) {
    if (e.fin) return;
    e.escudo = Math.max(0, e.escudo - cuanto);
    e.eventos.push({ tipo: 'dano', cuanto, motivo });
  };

  A.sumar = function (e, puntos) { e.puntos += puntos; };

  A.terminar = function (e, como, motivo) {
    if (e.fin) return;
    e.finMotivo = motivo || null;
    const P = e.aj.puntos, precision = e.disparos ? e.aciertos / e.disparos : 0;
    const bonus = como === 'cumplida' ? Math.round(e.escudo * P.escudoRestante + precision * P.precision) : 0;
    e.puntos += bonus;
    e.fin = como; e.finT = 0; e.bonus = bonus; e.precision = precision;
    e.eventos.push({ tipo: 'fin', como, motivo: e.finMotivo, puntos: e.puntos, bonus });
  };

  A.util = {
    limita: (v, min, max) => Math.max(min, Math.min(max, v)),
    dist: (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    // acercar v a objetivo con una respuesta suave (k por segundo)
    acerca: (v, objetivo, k, dt) => v + (objetivo - v) * Math.min(1, k * dt),
  };
})(AIR);

;
// Fans of Air · Vuelo (dominio, sin DOM ni reloj): vectores 3D y cómo vuela el caza en la fase aérea, como el original. El caza
// tiene posición (x este, y altura, z norte, en metros) y tres ejes: f (hacia donde apunta el morro), u (su techo) y r (su ala
// derecha). La palanca a los lados lo alabea (y, inclinado, vira solo); arriba o abajo lo cabecea, así que se puede rizar el rizo y
// volar boca abajo. Sube y pierde velocidad, pica y la gana; arriba del todo o muy lento entra en pérdida (el morro cae); si toca
// el suelo, se estrella. camara() pasa un punto del mundo a lo que ve el piloto, para el dominio (fijar blancos) y la vista.
'use strict';
var AIR = globalThis.AIR || (globalThis.AIR = {});
(function (A) {
  const V3 = A.v3 = {
    suma: (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }),
    resta: (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }),
    escala: (a, k) => ({ x: a.x * k, y: a.y * k, z: a.z * k }),
    punto: (a, b) => a.x * b.x + a.y * b.y + a.z * b.z,
    cruz: (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x }),
    largo: (a) => Math.hypot(a.x, a.y, a.z),
    unidad: (a) => { const n = Math.hypot(a.x, a.y, a.z) || 1; return { x: a.x / n, y: a.y / n, z: a.z / n }; },
    dist: (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z),
    copia: (a) => ({ x: a.x, y: a.y, z: a.z }),
  };
  // Lo más cerca que pasa el tramo a-b del punto p (para que una bala rápida no atraviese a un enemigo entre dos pasos).
  V3.distTramo = function (p, a, b) {
    const ab = V3.resta(b, a), n = V3.punto(ab, ab);
    const t = n ? Math.max(0, Math.min(1, V3.punto(V3.resta(p, a), ab) / n)) : 0;
    return V3.dist(p, V3.suma(a, V3.escala(ab, t)));
  };
  // Gira el vector unitario `dir` hacia `quiere` como mucho `max` radianes (lo que vira un enemigo o un misil en un paso).
  V3.girarHacia = function (dir, quiere, max) {
    const ang = Math.acos(Math.max(-1, Math.min(1, V3.punto(dir, quiere))));
    if (ang < 1e-4) return V3.copia(quiere);
    const t = Math.min(1, max / ang);
    return V3.unidad(V3.suma(V3.escala(dir, 1 - t), V3.escala(quiere, t)));
  };

  const VU = A.vuelo = {};
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));

  VU.nuevo = (AJ, caza) => ({ pos: { x: 0, y: AJ.aire.vuelo.altInicio, z: 0 }, f: { x: 0, y: 0, z: 1 }, u: { x: 0, y: 1, z: 0 },
    r: { x: 1, y: 0, z: 0 }, vel: AJ.aire.vuelo.vel * caza.vel, avisoT: 0 });

  VU.alabeo = (j) => Math.atan2(-j.r.y, j.u.y);   // inclinación respecto al horizonte (positivo: ala derecha abajo)
  VU.rumbo = (j) => Math.atan2(j.f.x, j.f.z);     // hacia dónde apunta, visto desde arriba (0 = norte)
  VU.velocidad = (j) => V3.escala(j.f, j.vel);

  // Las tres rotaciones del caza: cabeceo (sobre el ala), alabeo (sobre el morro) y viraje (sobre la vertical del mundo).
  function cabecear(j, a) {
    const c = Math.cos(a), s = Math.sin(a), f = j.f, u = j.u;
    j.f = V3.suma(V3.escala(f, c), V3.escala(u, s)); j.u = V3.resta(V3.escala(u, c), V3.escala(f, s));
  }
  function alabear(j, a) {
    const c = Math.cos(a), s = Math.sin(a), r = j.r, u = j.u;
    j.r = V3.resta(V3.escala(r, c), V3.escala(u, s)); j.u = V3.suma(V3.escala(u, c), V3.escala(r, s));
  }
  function virar(j, a) {
    const c = Math.cos(a), s = Math.sin(a), g = (v) => ({ x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c });
    j.f = g(j.f); j.u = g(j.u); j.r = g(j.r);
  }
  function ortonormal(j) { j.f = V3.unidad(j.f); j.r = V3.unidad(V3.cruz(j.u, j.f)); j.u = V3.cruz(j.f, j.r); }
  // El morro hacia el suelo, esté como esté el caza (en pérdida o arriba del todo).
  function caerMorro(j, a) { cabecear(j, -a * (j.u.y >= 0 ? 1 : -1)); }

  // Un paso de vuelo con la orden { mx, my } (−1..1; my > 0 = tirar de la palanca = morro arriba). Devuelve los avisos del paso.
  VU.paso = function (j, dt, o, AJ, caza) {
    const P = AJ.aire.vuelo, k = Math.sqrt(caza.vel), mx = limita(o.mx || 0, -1, 1), my = limita(o.my || 0, -1, 1);
    alabear(j, mx * P.alabeo * k * dt);
    if (Math.abs(mx) < 0.1) nivelar(j, P, dt);
    cabecear(j, my * P.cabeceo * k * dt);
    virar(j, -j.r.y * P.viraje * dt);   // inclinado, vira solo hacia el ala que baja
    acelerar(j, P, caza, dt);
    j.pos = V3.suma(j.pos, V3.escala(j.f, j.vel * dt));
    ortonormal(j);
    return limites(j, P, dt);
  };

  // Sin tocar los lados, el caza vuelve poco a poco a nivel (salvo boca abajo o muy inclinado: ahí manda el piloto).
  function nivelar(j, P, dt) { const a = VU.alabeo(j); if (Math.abs(a) < 1.2) alabear(j, -a * Math.min(1, P.nivelar * dt)); }

  function acelerar(j, P, caza, dt) {
    const crucero = P.vel * caza.vel;
    j.vel = limita(j.vel + (-j.f.y * P.gravedad + (crucero - j.vel) * 0.5) * dt, P.velMin * 0.8, P.velMax * caza.vel);
  }

  function limites(j, P, dt) {
    const avisos = [];
    j.avisoT -= dt;
    if (j.pos.y <= 0) { j.pos.y = 0; return ['estrellado']; }
    if (j.pos.y > P.altMax) { j.pos.y = P.altMax; caerMorro(j, P.perdida * dt); avisos.push('alturaMax'); }
    else if (j.vel < P.velMin) { caerMorro(j, P.perdida * dt); avisos.push('perdida'); }
    else if (j.pos.y < P.altAviso && j.f.y < 0) avisos.push('alturaBaja');
    if (!avisos.length || j.avisoT > 0) return [];
    j.avisoT = P.aviso;
    return avisos;
  }

  // El piloto automático entre fases: nivela las alas y baja suave hacia la base.
  VU.autopiloto = function (j, dt, AJ, caza) {
    const objetivo = j.pos.y > 250 ? -0.25 : 0;
    alabear(j, -VU.alabeo(j) * Math.min(1, 2 * dt));
    cabecear(j, (objetivo - j.f.y) * Math.min(1, 1.5 * dt) * (j.u.y >= 0 ? 1 : -1));
    j.vel = AJ.aire.vuelo.vel * caza.vel;
    j.pos = V3.suma(j.pos, V3.escala(j.f, j.vel * dt));
    j.pos.y = Math.max(150, j.pos.y);
    ortonormal(j);
  };

  // Un punto del mundo visto desde la cabina: x a la derecha, y hacia arriba, z hacia delante (z <= 0: detrás del piloto).
  VU.camara = function (j, p) {
    const d = V3.resta(p, j.pos);
    return { x: V3.punto(d, j.r), y: V3.punto(d, j.u), z: V3.punto(d, j.f) };
  };
})(AIR);

;
// Fans of Air · El aire (dominio): el combate aéreo en 3D de verdad (el vuelo está en vuelo.js). Pocos enemigos a la vez salen a
// lo lejos, por delante o a los lados: te persiguen, te disparan adonde vas a estar (hay que maniobrar para esquivar), te pasan y
// vuelven. Ametralladora por delante del morro, retícula que fija al que tienes centrado y misiles que lo persiguen. Al caer,
// algunos sueltan un premio en paracaídas (misiles, bombas, reparación o combustible) que viene hacia ti si pasas cerca. Con los
// derribos de la misión llega SurvivalBot; al caer él, cielo despejado y piloto automático hacia la base.
'use strict';
var AIR = globalThis.AIR || (globalThis.AIR = {});
(function (A) {
  const V3 = A.v3, VU = A.vuelo, AIRE = A.aire = {};

  AIRE.nueva = (AJ, caza) => ({ jugador: VU.nuevo(AJ, caza), enemigos: [], balas: [], misiles: [], tiros: [], premios: [],
    fijando: { id: null, t: 0, fijado: false }, spawnT: 1.5, fuegoT: 0, jefe: null, estado: 'patrulla', despejadoT: 0, especialAntes: false, lado: 1 });

  AIRE.paso = function (e, dt, o, rnd) {
    const a = e.aire;
    for (const aviso of VU.paso(a.jugador, dt, o, e.aj, e.caza)) avisar(e, aviso);
    if (e.fin) return;
    armas(e, a, dt, o);
    aparecer(e, a, dt, rnd);
    for (const en of [...a.enemigos]) enemigo(e, a, en, dt, rnd);
    if (a.jefe) enemigo(e, a, a.jefe, dt, rnd);
    balas(e, a, dt, rnd);
    misiles(e, a, dt, rnd);
    tiros(e, a, dt);
    premios(e, a, dt);
    fijar(e, a, dt);
    if (a.estado === 'despejado') { a.despejadoT -= dt; if (a.despejadoT <= 0) A.despejado(e); }
  };

  AIRE.autopiloto = (e, dt) => VU.autopiloto(e.aire.jugador, dt, e.aj, e.caza);

  function avisar(e, aviso) {
    e.eventos.push({ tipo: aviso });
    if (aviso === 'estrellado') A.terminar(e, 'fallida', 'estrellado');
  }

  const quitar = (lista, x) => { const i = lista.indexOf(x); if (i >= 0) lista.splice(i, 1); };
  const todos = (a) => (a.jefe ? a.enemigos.concat([a.jefe]) : a.enemigos);
  const datos = (e, en) => (en.tipo === 'jefe' ? e.aj.aire.jefe : e.aj.aire.enemigos[en.tipo]);

  // ---------- tus armas ----------
  function salida(j, lado, adelante) {   // de dónde sale un disparo: bajo el ala, un poco por delante
    return V3.suma(V3.suma(j.pos, V3.escala(j.f, adelante)), V3.suma(V3.escala(j.r, lado * 3), V3.escala(j.u, -1.5)));
  }

  function armas(e, a, dt, o) {
    const j = a.jugador, B = e.aj.aire.bala;
    a.fuegoT -= dt;
    if (o.fuego && a.fuegoT <= 0) {
      a.lado = -a.lado;
      a.balas.push({ pos: salida(j, a.lado, 6), v: V3.escala(j.f, B.vel + j.vel), vida: B.vida });
      a.fuegoT = B.cada / (1 + e.caza.rabia * e.combo); e.disparos++;
      e.eventos.push({ tipo: 'disparo' });
    }
    const pulsa = o.especial && !a.especialAntes;
    a.especialAntes = !!o.especial;
    if (pulsa) lanzarMisil(e, a);
  }

  function lanzarMisil(e, a) {
    if (e.misiles <= 0) { e.eventos.push({ tipo: 'sinMisiles' }); return; }
    const j = a.jugador, f = a.fijando, objetivo = f.fijado ? f.id : null;
    e.misiles--;
    a.misiles.push({ pos: salida(j, e.misiles % 2 ? 4 : -4, 5), dir: V3.copia(j.f), vel: e.aj.aire.misil.vel + j.vel, vida: e.aj.aire.misil.vida, objetivo });
    e.eventos.push({ tipo: 'misil', fijado: objetivo !== null });
  }

  // El primero que toque el tramo recorrido en este paso (con margen r).
  function tocado(a, desde, hasta, r) { return todos(a).find((en) => V3.distTramo(en.pos, desde, hasta) < en.radio + r) || null; }

  function balas(e, a, dt, rnd) {
    const B = e.aj.aire.bala;
    for (const b of [...a.balas]) {
      const antes = b.pos;
      b.pos = V3.suma(b.pos, V3.escala(b.v, dt)); b.vida -= dt;
      const en = tocado(a, antes, b.pos, B.radio);
      if (en) { quitar(a.balas, b); e.aciertos++; herir(e, a, en, B.dano, b.pos, rnd); }
      else if (b.vida <= 0) quitar(a.balas, b);
    }
  }

  const objetivoDe = (a, id) => (id === null ? null : todos(a).find((en) => en.id === id) || null);

  function misiles(e, a, dt, rnd) {
    const M = e.aj.aire.misil;
    for (const m of [...a.misiles]) {
      const obj = objetivoDe(a, m.objetivo), antes = m.pos;
      if (obj) m.dir = V3.girarHacia(m.dir, V3.unidad(V3.resta(obj.pos, m.pos)), M.giro * dt);
      m.pos = V3.suma(m.pos, V3.escala(m.dir, m.vel * dt)); m.vida -= dt;
      const en = tocado(a, antes, m.pos, M.radio);
      if (en) { quitar(a.misiles, m); e.eventos.push({ tipo: 'explosion', pos: V3.copia(en.pos), grande: true }); herir(e, a, en, M.dano, en.pos, rnd); }
      else if (m.vida <= 0) quitar(a.misiles, m);
    }
  }

  function herir(e, a, en, dano, donde, rnd) {
    en.vida -= dano;
    e.eventos.push({ tipo: 'impacto', pos: V3.copia(donde), jefe: en.tipo === 'jefe', id: en.id });
    if (en.tipo === 'jefe') { A.sumar(e, e.aj.aire.jefe.puntosGolpe); if (en.vida <= 0) jefeDerribado(e, a); return; }
    if (en.vida > 0) return;
    A.derribo(e, e.aj.aire.enemigos[en.tipo].puntos);
    e.eventos.push({ tipo: 'derribo', pos: V3.copia(en.pos), enemigo: en.tipo, combo: e.combo });
    quitar(a.enemigos, en);
    soltarPremio(e, a, en, rnd);
  }

  // La retícula: el enemigo más centrado delante del morro; si lo mantienes centrado `fijar` segundos, el misil lo persigue.
  function fijar(e, a, dt) {
    const j = a.jugador, M = e.aj.aire.misil, f = a.fijando;
    let mejor = null, mejorAng = M.cono;
    for (const en of todos(a)) {
      const c = VU.camara(j, en.pos);
      if (c.z <= 50 || c.z > M.alcance) continue;
      const ang = Math.atan2(Math.hypot(c.x, c.y), c.z);
      if (ang < mejorAng) { mejorAng = ang; mejor = en; }
    }
    if (!mejor) { if (f.id !== null) e.eventos.push({ tipo: 'fijadoPerdido' }); Object.assign(f, { id: null, t: 0, fijado: false }); return; }
    if (mejor.id !== f.id) Object.assign(f, { id: mejor.id, t: 0, fijado: false });
    f.t += dt;
    if (!f.fijado && f.t >= e.caza.fijar) { f.fijado = true; e.eventos.push({ tipo: 'fijado' }); }
  }

  // ---------- los enemigos ----------
  function aparecer(e, a, dt, rnd) {
    const O = e.aj.aire.oleada;
    if (a.estado !== 'patrulla') return;
    if (e.derribos >= e.aj.aire.derribos) { llegaJefe(e, a); return; }
    a.spawnT -= dt;
    if (a.spawnT > 0 || a.enemigos.length >= O.maximo) return;
    a.spawnT = O.cada;
    const tipo = rnd() < 0.7 ? 'becario' : 'caja', d = e.aj.aire.enemigos[tipo];
    a.enemigos.push({ id: e.ids++, tipo, pos: lejos(e, a.jugador, rnd), dir: null, vida: d.vida, radio: d.radio, disparaT: 1 + rnd() * d.dispara, huirT: 0 });
  }

  // Un sitio a lo lejos, por delante o a los lados del caza (nunca justo detrás), a una altura parecida.
  function lejos(e, j, rnd) {
    const O = e.aj.aire.oleada, P = e.aj.aire.vuelo, ang = VU.rumbo(j) + (rnd() - 0.5) * 2.6, d = O.cerca + rnd() * (O.lejos - O.cerca);
    const y = Math.max(300, Math.min(P.altMax - 300, j.pos.y + (rnd() - 0.5) * 500));
    return { x: j.pos.x + Math.sin(ang) * d, y, z: j.pos.z + Math.cos(ang) * d };
  }

  // Te persigue; si te pasa muy cerca se aleja un rato y vuelve. Dispara cuando te tiene delante.
  function enemigo(e, a, en, dt, rnd) {
    const d = datos(e, en), j = a.jugador, hacia = V3.unidad(V3.resta(j.pos, en.pos)), dist = V3.dist(j.pos, en.pos);
    if (!en.dir) en.dir = hacia;
    en.huirT -= dt; en.disparaT -= dt;
    if (dist < 220 && en.huirT <= 0) en.huirT = 2.5;
    const quiere = en.huirT > 0 ? V3.unidad(V3.suma(V3.escala(hacia, -1), { x: 0, y: 0.3, z: 0 })) : hacia;
    en.dir = V3.girarHacia(en.dir, quiere, d.giro * dt);
    en.pos = V3.suma(en.pos, V3.escala(en.dir, d.vel * dt));
    en.pos.y = Math.max(150, en.pos.y);
    if (en.huirT <= 0 && en.disparaT <= 0 && dist > 250 && dist < d.alcanceTiro && V3.punto(en.dir, hacia) > Math.cos(d.cono)) disparaRafaga(e, a, en, d, rnd);
    if (dist < e.aj.aire.choque.radio + en.radio * 0.5) chocar(e, a, en);
    else if (dist > 4500 && en.tipo !== 'jefe') { en.pos = lejos(e, j, rnd); en.dir = null; }
  }

  function chocar(e, a, en) {
    A.danar(e, e.aj.aire.choque.dano, 'choque');
    e.eventos.push({ tipo: 'explosion', pos: V3.copia(en.pos), grande: false });
    if (en.tipo === 'jefe') { en.huirT = 3; return; }
    quitar(a.enemigos, en);
  }

  function disparaRafaga(e, a, en, d, rnd) {
    const n = d.rafaga || 1;
    for (let k = 0; k < n; k++) dispara(e, a, en, d.tiro, (k - (n - 1) / 2) * 0.05);
    en.disparaT = d.dispara / e.caza.sigilo * (0.7 + rnd() * 0.6);
  }

  // Un disparo enemigo apunta adonde vas a estar si sigues recto: volando recto te da; virando o cabeceando, no.
  function dispara(e, a, en, clase, desvio) {
    const j = a.jugador, T = e.aj.aire.tiro, t = V3.dist(en.pos, j.pos) / T.vel;
    const dir = V3.unidad(V3.suma(V3.unidad(V3.resta(V3.suma(j.pos, V3.escala(VU.velocidad(j), t)), en.pos)), V3.escala(j.r, desvio)));
    a.tiros.push({ pos: V3.copia(en.pos), v: V3.escala(dir, T.vel), vida: T.vida, clase });
    e.eventos.push({ tipo: 'tiroEnemigo', clase });
  }

  function tiros(e, a, dt) {
    const j = a.jugador, T = e.aj.aire.tiro;
    for (const s of [...a.tiros]) {
      const antes = s.pos;
      s.pos = V3.suma(s.pos, V3.escala(s.v, dt)); s.vida -= dt;
      if (V3.distTramo(j.pos, antes, s.pos) < T.radio) { quitar(a.tiros, s); A.danar(e, T.dano, s.clase); e.eventos.push({ tipo: 'golpe', pos: V3.copia(j.pos) }); }
      else if (s.vida <= 0) quitar(a.tiros, s);
    }
  }

  // ---------- premios ----------
  function soltarPremio(e, a, en, rnd) {
    const P = e.aj.aire.premios, d = e.aj.aire.enemigos[en.tipo];
    if (rnd() >= d.premio) return;
    const total = P.tipos.reduce((s, t) => s + t[1], 0);
    let r = rnd() * total, tipo = P.tipos[0][0];
    for (const [t, peso] of P.tipos) { if (r < peso) { tipo = t; break; } r -= peso; }
    a.premios.push({ id: e.ids++, tipo, pos: V3.copia(en.pos), vida: P.vida });
    e.eventos.push({ tipo: 'premioSuelto', premio: tipo });
  }

  function premios(e, a, dt) {
    const P = e.aj.aire.premios, j = a.jugador;
    for (const p of [...a.premios]) {
      p.vida -= dt; p.pos.y -= P.cae * dt;
      const dist = V3.dist(p.pos, j.pos);
      if (dist < P.iman) p.pos = V3.suma(p.pos, V3.escala(V3.unidad(V3.resta(j.pos, p.pos)), Math.min(dist, (j.vel + 160) * dt)));
      if (V3.dist(p.pos, j.pos) < P.coger) { quitar(a.premios, p); coger(e, p.tipo); }
      else if (p.vida <= 0 || p.pos.y <= 0) quitar(a.premios, p);
    }
  }

  const COGER = {
    misiles: (e, P) => { e.misiles = Math.min(e.caza.misiles, e.misiles + P.misiles); },
    bombas: (e, P) => { e.bombas = Math.min(e.caza.bombas + P.bombasExtra, e.bombas + P.bombas); },
    reparacion: (e, P) => { e.escudo = Math.min(e.caza.escudo, e.escudo + P.reparacion); },
    combustible: (e, P) => { e.combustible = Math.min(e.aj.combustible.max, e.combustible + P.combustible); },
  };
  function coger(e, tipo) { COGER[tipo](e, e.aj.aire.premios); e.eventos.push({ tipo: 'premio', premio: tipo }); }
  AIRE.coger = coger;

  // ---------- el jefe ----------
  function llegaJefe(e, a) {
    const J = e.aj.aire.jefe, j = a.jugador;
    a.estado = 'jefe';
    a.jefe = { id: e.ids++, tipo: 'jefe', pos: V3.suma(j.pos, V3.escala(V3.unidad({ x: j.f.x, y: 0, z: j.f.z }), 1800)), dir: null, vida: J.vida, radio: J.radio, disparaT: 2, huirT: 0 };
    a.jefe.pos.y = Math.max(400, j.pos.y);
    e.eventos.push({ tipo: 'jefe' });
  }

  function jefeDerribado(e, a) {
    A.sumar(e, e.aj.aire.jefe.puntos); e.derribos++;
    e.eventos.push({ tipo: 'jefeDerribado', pos: V3.copia(a.jefe.pos) });
    a.jefe = null; a.estado = 'despejado'; a.despejadoT = 1.2; a.tiros = []; a.enemigos = [];
  }
})(AIR);

;
// Fans of Air · La tierra (dominio): la fase de ataque a la base de Microblizz, en vista isométrica como el original. El caza
// vuela libre por un mapa grande sin pararse (es un reactor): vira hacia donde empujas la palanca y rebota en los bordes.
// Ametralladora hacia donde apunta el morro y bombas que caen un poco por delante y estallan al rato. Oficinas, servidores y la
// Torre del CEO son los objetivos primarios (la flecha del HUD señala el más cercano); torretas y tanques disparan si te acercas.
// Destruir todos los primarios cumple la misión.
'use strict';
var AIR = globalThis.AIR || (globalThis.AIR = {});
(function (A) {
  const T = A.tierra = {};

  T.nueva = function (AJ) {
    const Tj = AJ.tierra;
    const objetivos = Tj.mapa.map((o, i) => {
      const base = Tj.bases.find((b) => o.x >= b.x && o.x <= b.x + b.w && o.y >= b.y && o.y <= b.y + b.h);
      return { id: i + 1, tipo: o.tipo, x: o.x, y: o.y, vida: Tj.objetivos[o.tipo].vida, disparaT: 1 + (i % 3) * 0.5, dir: i % 2 ? 1 : -1,
        patrulla: base ? [base.x + 60, base.x + base.w - 60] : [o.x - 150, o.x + 150] };
    });
    return { jugador: { x: Tj.inicio.x, y: Tj.inicio.y, rumbo: Tj.inicio.rumbo }, objetivos, balas: [], bombas: [], tiros: [], fuegoT: 0,
      especialAntes: false, fin: false, finT: 0, t: 0 };
  };

  // El objetivo primario vivo más cercano al caza (adonde apunta la flecha), o null si no queda ninguno.
  T.objetivo = function (t, AJ) {
    const j = t.jugador;
    let mejor = null, mejorD = Infinity;
    for (const ob of t.objetivos) {
      if (!AJ.tierra.objetivos[ob.tipo].primario) continue;
      const d = Math.hypot(ob.x - j.x, ob.y - j.y);
      if (d < mejorD) { mejorD = d; mejor = ob; }
    }
    return mejor;
  };
  // Dónde caería ahora una bomba: un poco por delante del morro.
  T.puntoBomba = (t, AJ) => ({ x: t.jugador.x + Math.cos(t.jugador.rumbo) * AJ.tierra.bomba.delante, y: t.jugador.y + Math.sin(t.jugador.rumbo) * AJ.tierra.bomba.delante });

  T.paso = function (e, dt, o, rnd) {
    const t = e.tierra;
    if (t.fin) { t.finT -= dt; if (t.finT <= 0) A.terminar(e, 'cumplida'); return; }
    t.t += dt;
    moverJugador(e, t, dt, o);
    armas(e, t, dt, o);
    for (const ob of t.objetivos) objetivo(e, t, ob, dt, rnd);
    balas(e, t, dt);
    bombas(e, t, dt);
    tiros(e, t, dt);
  };

  function quitar(lista, x) { const i = lista.indexOf(x); if (i >= 0) lista.splice(i, 1); }
  const normaliza = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  // Vira hacia donde empuja la palanca (lo que permita el giro del caza), avanza siempre y rebota en los bordes del mapa.
  function moverJugador(e, t, dt, o) {
    const j = t.jugador, AJ = e.aj.tierra, V = AJ.vel * e.caza.vel, m = Math.hypot(o.mx || 0, o.my || 0);
    if (m > 0.25) { const d = normaliza(Math.atan2(o.my, o.mx) - j.rumbo); j.rumbo = normaliza(j.rumbo + A.util.limita(d, -AJ.giro * dt, AJ.giro * dt)); }
    j.x += Math.cos(j.rumbo) * V * dt; j.y += Math.sin(j.rumbo) * V * dt;
    if (j.x < AJ.margen || j.x > AJ.ancho - AJ.margen) { j.x = A.util.limita(j.x, AJ.margen, AJ.ancho - AJ.margen); j.rumbo = normaliza(Math.PI - j.rumbo); }
    if (j.y < AJ.margen || j.y > AJ.alto - AJ.margen) { j.y = A.util.limita(j.y, AJ.margen, AJ.alto - AJ.margen); j.rumbo = normaliza(-j.rumbo); }
  }

  function armas(e, t, dt, o) {
    const j = t.jugador, B = e.aj.tierra.bala;
    t.fuegoT -= dt;
    if (o.fuego && t.fuegoT <= 0) {
      t.balas.push({ x: j.x + Math.cos(j.rumbo) * 30, y: j.y + Math.sin(j.rumbo) * 30, vx: Math.cos(j.rumbo) * B.vel, vy: Math.sin(j.rumbo) * B.vel, recorrido: 0 });
      t.fuegoT = B.cada / (1 + e.caza.rabia * e.combo); e.disparos++;
      e.eventos.push({ tipo: 'disparo' });
    }
    const pulsa = o.especial && !t.especialAntes;
    t.especialAntes = !!o.especial;
    if (pulsa) soltarBomba(e, t);
  }

  function soltarBomba(e, t) {
    if (e.bombas <= 0) { e.eventos.push({ tipo: 'sinBombas' }); return; }
    const p = T.puntoBomba(t, e.aj);
    e.bombas--;
    t.bombas.push({ x: p.x, y: p.y, t: e.aj.tierra.bomba.cae });
    e.eventos.push({ tipo: 'bomba' });
  }

  function objetivo(e, t, ob, dt, rnd) {
    const AJ = e.aj.tierra, d = AJ.objetivos[ob.tipo], j = t.jugador;
    if (d.mueve) { ob.x += ob.dir * d.mueve * dt; if (ob.x < ob.patrulla[0] || ob.x > ob.patrulla[1]) { ob.dir = -ob.dir; ob.x = A.util.limita(ob.x, ob.patrulla[0], ob.patrulla[1]); } }
    if (!d.dispara || Math.hypot(ob.x - j.x, ob.y - j.y) > AJ.tiro.alcance) return;
    ob.disparaT -= dt;
    if (ob.disparaT > 0) return;
    ob.disparaT = d.dispara / e.caza.sigilo * (0.8 + rnd() * 0.4);
    const n = d.final ? 3 : 1;
    for (let k = 0; k < n; k++) dispara(e, t, ob, (k - (n - 1) / 2) * 0.35);
  }

  // Un tiro desde el suelo hacia donde está el caza (con `desvio` radianes para las ráfagas en abanico).
  function dispara(e, t, desde, desvio) {
    const j = t.jugador, V = e.aj.tierra.tiro.vel, ang = Math.atan2(j.y - desde.y, j.x - desde.x) + desvio;
    t.tiros.push({ x: desde.x, y: desde.y, vx: Math.cos(ang) * V, vy: Math.sin(ang) * V, recorrido: 0 });
    e.eventos.push({ tipo: 'tiroEnemigo', clase: 'suelo' });
  }

  function blanco(e, t, p, radio) {
    const AJ = e.aj.tierra;
    return t.objetivos.find((ob) => Math.hypot(ob.x - p.x, ob.y - p.y) < radio + AJ.objetivos[ob.tipo].radio * 0.7) || null;
  }

  function balas(e, t, dt) {
    const B = e.aj.tierra.bala;
    for (const b of [...t.balas]) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.recorrido += B.vel * dt;
      if (b.recorrido > B.alcance) { quitar(t.balas, b); continue; }
      const ob = blanco(e, t, b, B.radio);
      if (!ob) continue;
      quitar(t.balas, b); e.aciertos++;
      herir(e, t, ob, B.dano, b);
    }
  }

  function bombas(e, t, dt) {
    const AJ = e.aj.tierra, R = AJ.bomba.radio * e.caza.radioBomba;
    for (const b of [...t.bombas]) {
      b.t -= dt;
      if (b.t > 0) continue;
      quitar(t.bombas, b);
      e.eventos.push({ tipo: 'estallido', x: b.x, y: b.y, radio: R });
      for (const ob of [...t.objetivos]) if (Math.hypot(ob.x - b.x, ob.y - b.y) < R + AJ.objetivos[ob.tipo].radio * 0.5) herir(e, t, ob, AJ.bomba.dano, ob);
    }
  }

  function herir(e, t, ob, dano, donde) {
    const d = e.aj.tierra.objetivos[ob.tipo];
    ob.vida -= dano;
    e.eventos.push({ tipo: 'impactoSuelo', x: donde.x, y: donde.y });
    if (ob.vida > 0) return;
    quitar(t.objetivos, ob); e.destruidos++;
    A.sumar(e, d.puntos);
    e.eventos.push({ tipo: 'destruido', x: ob.x, y: ob.y, objetivo: ob.tipo, final: !!d.final, primario: !!d.primario });
    if (d.primario && !T.objetivo(t, e.aj)) { t.fin = true; t.finT = 2.2; t.tiros = []; e.eventos.push({ tipo: 'baseArrasada' }); }
  }

  function tiros(e, t, dt) {
    const j = t.jugador, AJ = e.aj.tierra;
    for (const s of [...t.tiros]) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.recorrido += AJ.tiro.vel * dt;
      if (s.recorrido > AJ.tiro.recorrido) { quitar(t.tiros, s); continue; }
      if (Math.hypot(s.x - j.x, s.y - j.y) >= AJ.radioJugador + AJ.tiro.radio) continue;
      quitar(t.tiros, s);
      A.danar(e, AJ.tiro.dano, 'suelo');
      e.eventos.push({ tipo: 'golpe', x: s.x, y: s.y });
    }
  }
})(AIR);

;
// Fans of Air · Efectos: chispas, explosiones (anillo y partículas), humo de los misiles, temblor de pantalla y carteles grandes
// (¡FIJADO!, ¡DERRIBADO!, ¡CIELO DESPEJADO!…). Todo en coordenadas de pantalla (1280x720): las vistas convierten lo del mundo.
'use strict';
var AIR = globalThis.AIR || (globalThis.AIR = {});
(function (A) {
  const FX = A.efectos = { particulas: [], anillos: [], temblor: 0, carteles: [] };
  const COLORES = ['#ffe14a', '#ff8a2a', '#ff5a3a', '#fff'];

  // Una explosión: partículas que salen en todas direcciones y un anillo que crece. escala = tamaño (1 normal, 3 enorme).
  FX.explosion = function (x, y, escala, n) {
    for (let i = 0; i < (n || 14); i++) {
      const ang = Math.random() * Math.PI * 2, v = (60 + Math.random() * 220) * escala;
      FX.particulas.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: 0.4 + Math.random() * 0.5, t: 0,
        r: (3 + Math.random() * 5) * escala, color: COLORES[Math.floor(Math.random() * COLORES.length)], gravedad: 0 });
    }
    FX.anillos.push({ x, y, r: 6 * escala, vr: 260 * escala, t: 0, vida: 0.45, color: '#ffe14a' });
    FX.anillos.push({ x, y, r: 2 * escala, vr: 140 * escala, t: 0, vida: 0.35, color: '#fff' });
  };

  // Chispas de un impacto que no destruye (balas en un bombardero, en la Torre…).
  FX.chispas = function (x, y, escala, color) {
    for (let i = 0; i < 6; i++) {
      const ang = Math.random() * Math.PI * 2, v = (40 + Math.random() * 120) * escala;
      FX.particulas.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: 0.25, t: 0, r: 2.5 * escala, color: color || '#ffe14a', gravedad: 0 });
    }
  };

  // Humo que deja un misil o un caza tocado.
  FX.humo = function (x, y, escala, color) {
    FX.particulas.push({ x, y, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30 + 20, vida: 0.6, t: 0, r: 4 * escala, color: color || 'rgba(220,220,230,.6)', gravedad: 0, crece: 1 });
  };

  FX.cartel = function (texto, color, dura, sub) { FX.carteles = [{ texto, color, dura, t: 0, sub: sub || null }]; };   // uno cada vez: el nuevo sustituye al anterior

  FX.limpiar = function () { FX.particulas = []; FX.anillos = []; FX.carteles = []; FX.temblor = 0; };

  FX.paso = function (dt) {
    for (const p of FX.particulas) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.crece) p.r += 18 * dt; }
    FX.particulas = FX.particulas.filter((p) => p.t < p.vida);
    for (const a of FX.anillos) { a.t += dt; a.r += a.vr * dt; }
    FX.anillos = FX.anillos.filter((a) => a.t < a.vida);
    for (const c of FX.carteles) c.t += dt;
    FX.carteles = FX.carteles.filter((c) => c.t < c.dura);
    FX.temblor = Math.max(0, FX.temblor - dt * 40);
  };

  FX.dibujar = function (g) {
    for (const p of FX.particulas) {
      g.globalAlpha = Math.max(0, 1 - p.t / p.vida); g.fillStyle = p.color;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    for (const a of FX.anillos) {
      g.globalAlpha = Math.max(0, 1 - a.t / a.vida); g.strokeStyle = a.color; g.lineWidth = 4;
      g.beginPath(); g.arc(a.x, a.y, a.r, 0, 7); g.stroke();
    }
    g.globalAlpha = 1;
  };

  // Carteles: entran de golpe, se quedan y se van encogiendo al final.
  FX.dibujarCarteles = function (g, texto) {
    for (const c of FX.carteles) {
      const queda = c.dura - c.t, k = c.t < 0.15 ? c.t / 0.15 : queda < 0.3 ? queda / 0.3 : 1;
      g.save(); g.translate(640, 120); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.globalAlpha = k;
      texto(g, c.texto, 0, 0, 34, c.color);
      if (c.sub) texto(g, c.sub, 0, 44, 13, '#fff');
      g.restore();
    }
    g.globalAlpha = 1;
  };
})(AIR);

;
// Fans of Air · Pantalla de juego: textos con la letra de píxeles, el HUD de la fase de tierra (retrato y escudo, objetivos, puntos,
// bombas y la brújula hacia el objetivo), los mandos táctiles (palanca donde pones el dedo y dos botones) y el aviso de girar el
// móvil. En el aire el HUD es el panel de la cabina (cabina.js). Los menús están en menu.js; las vistas en vista-aire.js y vista-tierra.js.
'use strict';
var AIR = globalThis.AIR || (globalThis.AIR = {});
(function (A) {
  const F = (n) => n + "px 'Press Start 2P', monospace";
  const UI = A.ui = { botones: { fuego: { x: 1170, y: 590, r: 68 }, especial: { x: 1030, y: 640, r: 50 } } };

  // La letra de píxeles dibuja las mayúsculas con tilde como minúsculas: en pantalla van sin tilde (como en los carteles de recreativa).
  const SIN_TILDE = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U' };
  function texto(g, t, x, y, tam, color, alin) {
    t = String(t).replace(/[ÁÉÍÓÚ]/g, (c) => SIN_TILDE[c]);
    g.font = F(tam); g.textAlign = alin || 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    g.lineWidth = Math.max(4, tam / 4.5); g.strokeStyle = '#111'; g.strokeText(t, x, y);
    g.fillStyle = color; g.fillText(t, x, y);
  }
  UI.texto = texto;

  function barra(g, x, y, w, h, v, color) {
    g.fillStyle = '#111'; g.fillRect(x - 3, y - 3, w + 6, h + 6);
    g.fillStyle = '#333'; g.fillRect(x, y, w, h);
    g.fillStyle = color; g.fillRect(x, y, w * Math.max(0, Math.min(1, v)), h);
  }
  UI.barra = barra;

  function retrato(g, img, x, y, alto) {
    g.fillStyle = '#111'; g.fillRect(x - 3, y - 3, alto + 6, alto + 6);
    g.fillStyle = '#2a3250'; g.fillRect(x, y, alto, alto);
    if (!img) return;
    const k = alto / img.height, w = img.width * k;
    g.save(); g.beginPath(); g.rect(x, y, alto, alto); g.clip();
    g.drawImage(img, x + (alto - w) / 2, y, w, alto);
    g.restore();
  }

  function escudo(g, e, img) {
    const c = e.caza, bajo = e.escudo / c.escudo < 0.3, parpadea = bajo && Math.floor(performance.now() / 160) % 2;
    retrato(g, img, 16, 14, 64);
    texto(g, tr('ESCUDO'), 92, 32, 10, '#ccc', 'left');
    barra(g, 92, 42, 260, 16, e.escudo / c.escudo, parpadea ? '#fff' : bajo ? '#ff5a3a' : '#5fe05f');
    texto(g, Math.ceil(e.escudo), 360, 56, 10, '#fff', 'left');
    texto(g, tr(c.nombre).toUpperCase(), 92, 78, 9, c.color, 'left');
  }

  function objetivo(g, e) {
    const AJ = e.aj;
    g.fillStyle = 'rgba(10,12,30,.7)'; g.fillRect(440, 10, 400, 54);
    texto(g, tr('ARRASA LA BASE DE MICROBLIZZ'), 640, 32, 11, '#ffe14a');
    texto(g, tr('Objetivos') + ' ' + e.destruidos + '/' + AJ.tierra.mapa.length, 640, 54, 10, '#fff');
  }

  // La brújula: una flecha hacia el objetivo primario más cercano, con su nombre y a cuánto está (como la del original).
  const NOMBRE = { oficina: 'OFICINA', servidor: 'SERVIDOR', torre: 'TORRE DEL CEO' };
  function brujula(g, e) {
    const t = e.tierra, j = t.jugador, ob = A.tierra.objetivo(t, e.aj), cx = 52, cy = 176, R = 34;
    g.fillStyle = '#111'; g.beginPath(); g.arc(cx, cy, R + 4, 0, 7); g.fill();
    g.fillStyle = '#06200f'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    g.strokeStyle = 'rgba(95,224,95,.4)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R * 0.6, 0, 7); g.stroke();
    if (!ob) { texto(g, tr('¡BASE ARRASADA!'), 96, 182, 9, '#5fe05f', 'left'); return; }
    const ang = Math.atan2(ob.y - j.y, ob.x - j.x), d = Math.round(Math.hypot(ob.x - j.x, ob.y - j.y) / 10);
    g.save(); g.translate(cx, cy); g.rotate(ang);
    g.fillStyle = '#ffe14a'; g.strokeStyle = '#111'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(R - 6, 0); g.lineTo(-12, -14); g.lineTo(-4, 0); g.lineTo(-12, 14); g.closePath(); g.fill(); g.stroke();
    g.restore();
    texto(g, tr('OBJETIVO') + ': ' + tr(NOMBRE[ob.tipo] || ob.tipo), 96, 170, 9, '#ffe14a', 'left');
    texto(g, d + ' m', 96, 192, 9, '#fff', 'left');
  }

  function municion(g, e) {
    const n = e.bombas, max = e.caza.bombas, y = 104;
    texto(g, tr('BOMBAS'), 92, y, 9, '#ccc', 'left');
    for (let i = 0; i < max; i++) {
      const x = 190 + i * 18;
      g.fillStyle = i < n ? '#ffe14a' : '#333'; g.strokeStyle = '#111'; g.lineWidth = 2;
      g.beginPath(); g.arc(x, y - 5, 7, 0, 7); g.fill(); g.stroke();
    }
    if (e.combo > 1) texto(g, tr('RABIA') + ' x' + e.combo, 92, y + 24, 9, '#ff8a2a', 'left');
  }

  // El HUD de la fase de tierra; en el aire lo dibuja todo la cabina (cabina.js).
  UI.hud = function (g, e, img) {
    if (e.fase !== 'tierra') return;
    escudo(g, e, img);
    objetivo(g, e);
    texto(g, tr('PUNTOS'), 1264, 30, 10, '#ccc', 'right');
    texto(g, String(e.puntos).padStart(6, '0'), 1264, 56, 14, '#ffe14a', 'right');
    const C = e.aj.combustible, poco = e.combustible < C.aviso && Math.floor(performance.now() / 250) % 2;
    texto(g, tr('COMB'), 1056, 92, 9, '#ccc', 'right');
    barra(g, 1064, 82, 200, 12, e.combustible / C.max, poco ? '#ff5a3a' : '#ff8a2a');
    municion(g, e);
    brujula(g, e);
  };

  // Mandos táctiles: la palanca aparece donde apoyas el dedo (lado izquierdo); los botones, abajo a la derecha.
  UI.mandos = function (g, joy, e, tactil) {
    if (!tactil) {   // con teclado, las teclas en el hueco de los botones
      const enAire = e.fase !== 'tierra', x = 1140, y0 = enAire ? 560 : 600;
      texto(g, tr('FLECHAS / WASD'), x, y0, 8, '#9aa4c8'); texto(g, tr('ESPACIO: FUEGO'), x, y0 + 26, 8, '#9aa4c8');
      texto(g, tr(enAire ? 'M: MISIL' : 'M: BOMBA'), x, y0 + 52, 8, '#9aa4c8');
      return;
    }
    if (joy.activo) palanca(g, joy);
    const B = UI.botones, enAire = e.fase !== 'tierra';
    boton(g, B.fuego, '#ff5a3a', tr('FUEGO'), A.vista.img['boton-fuego']);
    boton(g, B.especial, '#3a8cff', tr(enAire ? 'MISIL' : 'BOMBA'), A.vista.img['boton-misil']);
  };

  // La palanca: una base metálica donde pusiste el dedo y el pomo que sigue al dedo, con su sombra y el gatillo.
  function palanca(g, joy) {
    const x = joy.ox + joy.dx * 50, y = joy.oy + joy.dy * 50;
    g.globalAlpha = 0.55;   // la base, medio transparente para no tapar la cabina
    g.fillStyle = '#1c1f27'; g.strokeStyle = '#8a92a6'; g.lineWidth = 4; g.beginPath(); g.arc(joy.ox, joy.oy, 72, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = '#4a5263'; g.lineWidth = 2; g.beginPath(); g.arc(joy.ox, joy.oy, 46, 0, 7); g.stroke();
    g.fillStyle = '#c9ced8'; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.arc(joy.ox + Math.cos(a) * 60, joy.oy + Math.sin(a) * 60, 4, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 6, y + 8, 28, 22, 0, 0, 7); g.fill();
    const pomo = g.createRadialGradient(x - 8, y - 10, 4, x, y, 30); pomo.addColorStop(0, '#6a7080'); pomo.addColorStop(1, '#1c1f27');
    g.fillStyle = pomo; g.strokeStyle = '#0d0f14'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 28, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#ff5a3a'; g.beginPath(); g.arc(x, y - 6, 7, 0, 7); g.fill();   // el gatillo
  }

  // Un botón de recreativa (dibujo de Yoshi) que se hunde al pulsarlo; si no ha cargado, uno redondo por código.
  function boton(g, b, color, etiqueta, img) {
    const pulsado = b.pulsado != null, k = pulsado ? 0.92 : 1, r = b.r * k;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(b.x + 5, b.y + 7, b.r, 0, 7); g.fill();
    if (img) { g.globalAlpha = pulsado ? 1 : 0.9; g.drawImage(img, b.x - r * 1.18, b.y - r * 1.18, r * 2.36, r * 2.36); g.globalAlpha = 1; }
    else {
      const cara = g.createRadialGradient(b.x - r * 0.3, b.y - r * 0.35, r * 0.1, b.x, b.y, r);
      cara.addColorStop(0, '#fff'); cara.addColorStop(0.25, color); cara.addColorStop(1, '#111');
      g.fillStyle = '#2a2e38'; g.beginPath(); g.arc(b.x, b.y, r + 8, 0, 7); g.fill();
      g.fillStyle = cara; g.strokeStyle = '#111'; g.lineWidth = 4; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill(); g.stroke();
    }
    texto(g, etiqueta, b.x, b.y + 5, b.r > 60 ? 13 : 10, '#fff');
  }

  UI.girar = function (g) {
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, 1280, 720);
    texto(g, tr('Gira el móvil para jugar'), 640, 360, 22, '#fff');
  };
})(AIR);

;
// Fans of Air · La cabina: el panel de instrumentos de la fase aérea, como el del original. De izquierda a derecha: la pantalla
// de DAÑOS (la silueta del caza, que se enciende al recibir, y el escudo; ahí salen también los avisos, como en el original:
// «ALTURA MÁXIMA», «¡SUBE!», «+2 MISILES»…), el RADAR (visto desde arriba con el morro hacia arriba: enemigos, jefe, premios y
// disparos a tu alrededor), la pantalla de MISIÓN (objetivo, altura, velocidad, combustible, puntos y el piloto) y los MISILES.
// A la derecha queda sitio para los botones táctiles (pantalla.js). Ocupa de y = 490 a 720 del lienzo de 1280x720.
'use strict';
var AIR = globalThis.AIR || (globalThis.AIR = {});
(function (A) {
  const CAB = A.cabina = { golpeT: -9, aviso: null };
  const Y0 = 490, ALTO = 230;
  // las pantallas, justo en los huecos del panel pintado por Yoshi (panel-cabina.jpg, repintado desde un boceto con estas medidas)
  const DANOS = { x: 23, y: 505, w: 261, h: 202 }, RADAR = { x: 303, y: 505, w: 222, h: 202 }, MISION = { x: 544, y: 505, w: 329, h: 202 }, ARMAS = { x: 892, y: 505, w: 97, h: 202 };
  const texto = (g, ...a) => A.ui.texto(g, ...a);

  // Los avisos de la pantalla izquierda: [texto, color, segundos].
  const PREMIO = { misiles: ['+2 MISILES', '#9fe0ff'], bombas: ['+3 BOMBAS', '#ffe14a'], reparacion: ['REPARACIÓN', '#5fe05f'], combustible: ['COMBUSTIBLE', '#ff8a2a'] };
  const AVISOS = {
    alturaMax: () => ['ALTURA MÁXIMA', '#ff7ac8', 2], alturaBaja: () => ['¡ALTURA! ¡SUBE!', '#ff5a3a', 1.6], perdida: () => ['¡PÉRDIDA!', '#ff5a3a', 1.6],
    combustibleBajo: () => ['¡POCO COMBUSTIBLE!', '#ff8a2a', 3], premio: (ev) => [PREMIO[ev.premio][0], PREMIO[ev.premio][1], 2],
    jefe: () => ['¡SURVIVALBOT!', '#ff5a3a', 2.5], sinMisiles: () => ['SIN MISILES', '#ff5a3a', 1.2],
  };
  CAB.evento = function (ev) {
    if (ev.tipo === 'dano') CAB.golpeT = performance.now();
    const a = AVISOS[ev.tipo] && AVISOS[ev.tipo](ev);
    if (a) CAB.aviso = { texto: a[0], color: a[1], hasta: performance.now() + a[2] * 1000 };
  };
  CAB.reiniciar = function () { CAB.aviso = null; CAB.golpeT = -9; };

  // Parte un texto en dos líneas si no cabe (para los avisos grandes de la pantalla izquierda).
  function partir(t) { const p = t.split(' '); return t.length > 11 && p.length > 1 ? [p.slice(0, Math.ceil(p.length / 2)).join(' '), p.slice(Math.ceil(p.length / 2)).join(' ')] : [t]; }
  function aviso(g, t) {
    const z = DANOS, a = CAB.aviso;
    g.fillStyle = a.color; g.fillRect(z.x + 8, z.y + 28, z.w - 16, 124);
    if (Math.floor(t * 4) % 2) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(z.x + 8, z.y + 28, z.w - 16, 124); }
    const l = partir(tr(a.texto));
    l.forEach((s, i) => texto(g, s, z.x + z.w / 2, z.y + 98 + (i - (l.length - 1) / 2) * 30, 14, '#fff'));
  }

  // Una pantalla del panel: marco de metal biselado con cuatro tornillos, cristal oscuro con líneas de barrido y un reflejo.
  function pantalla(g, z, titulo, color) {
    if (A.vista.img['panel-cabina']) { cristal(g, z, titulo, color); return; }   // el panel de Yoshi ya trae los marcos
    const m = 8, bisel = g.createLinearGradient(0, z.y - m, 0, z.y + z.h + m);
    bisel.addColorStop(0, '#8a92a6'); bisel.addColorStop(0.5, '#4a5263'); bisel.addColorStop(1, '#20242d');
    g.fillStyle = '#0d0f14'; g.fillRect(z.x - m - 2, z.y - m - 2, z.w + 2 * m + 4, z.h + 2 * m + 4);
    g.fillStyle = bisel; g.fillRect(z.x - m, z.y - m, z.w + 2 * m, z.h + 2 * m);
    g.fillStyle = '#111'; g.fillRect(z.x - 2, z.y - 2, z.w + 4, z.h + 4);
    g.fillStyle = color || '#081018'; g.fillRect(z.x, z.y, z.w, z.h);
    g.fillStyle = 'rgba(255,255,255,.035)'; for (let y = z.y + 2; y < z.y + z.h; y += 4) g.fillRect(z.x, y, z.w, 1);   // líneas de barrido
    for (const [x, y] of [[z.x - m / 2, z.y - m / 2], [z.x + z.w + m / 2, z.y - m / 2], [z.x - m / 2, z.y + z.h + m / 2], [z.x + z.w + m / 2, z.y + z.h + m / 2]]) tornillo(g, x, y, 3.2);
    if (titulo) rotulo(g, z, titulo);
  }
  function cristal(g, z, titulo, color) {
    g.fillStyle = color || '#081018'; g.fillRect(z.x, z.y, z.w, z.h);
    g.fillStyle = 'rgba(255,255,255,.035)'; for (let y = z.y + 2; y < z.y + z.h; y += 4) g.fillRect(z.x, y, z.w, 1);
    if (titulo) rotulo(g, z, titulo);
  }
  function rotulo(g, z, titulo) {
    g.fillStyle = '#1b2230'; g.fillRect(z.x + 6, z.y + 6, Math.min(z.w - 12, titulo.length * 9 + 14), 16);
    texto(g, titulo, z.x + 13, z.y + 19, 8, '#9fe0ff', 'left');
  }
  // El reflejo del cristal, encima de todo lo de la pantalla.
  function brillo(g, z) {
    const r = g.createLinearGradient(z.x, z.y, z.x + z.w * 0.6, z.y + z.h);
    r.addColorStop(0, 'rgba(255,255,255,.09)'); r.addColorStop(0.35, 'rgba(255,255,255,.02)'); r.addColorStop(0.36, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(z.x, z.y, z.w, z.h);
  }
  function tornillo(g, x, y, r) {
    g.fillStyle = '#c9ced8'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.strokeStyle = '#3a3f4a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - r * 0.7, y - r * 0.7); g.lineTo(x + r * 0.7, y + r * 0.7); g.stroke();
  }

  function base(g, t) {
    const img = A.vista.img['panel-cabina'];
    if (img) g.drawImage(img, 0, Y0, 1280, ALTO);
    else {
      const metal = g.createLinearGradient(0, Y0, 0, 720); metal.addColorStop(0, '#5a6070'); metal.addColorStop(0.08, '#3a3f4a'); metal.addColorStop(1, '#262a33');
      g.fillStyle = metal; g.fillRect(0, Y0, 1280, ALTO);
      for (let x = 12; x < 1280; x += 42) tornillo(g, x, Y0 + 9, 2.5);
    }
    g.fillStyle = '#0d0f14'; g.fillRect(0, Y0 - 6, 1280, 7);
    // lucecitas del panel: verdes fijas y una ámbar que parpadea
    for (let k = 0; k < 4; k++) { g.fillStyle = k === 3 && Math.floor(t * 2) % 2 ? '#ffb02a' : '#3adf6a'; g.beginPath(); g.arc(1010 + k * 16, Y0 + 20, 4, 0, 7); g.fill(); }
  }

  // La pantalla de DAÑOS: la silueta del caza visto desde arriba; se enciende al recibir y se va poniendo roja al perder escudo.
  function danos(g, e, t) {
    const c = e.caza, img = A.vista.img['cenital-' + c.id], f = e.escudo / c.escudo, golpe = performance.now() - CAB.golpeT < 140;
    pantalla(g, DANOS, tr('DAÑOS'), golpe ? '#5a1a1a' : f < 0.3 ? '#2a0b10' : '#0b1020');
    const cx = DANOS.x + DANOS.w / 2, cy = DANOS.y + 92, h = 120;
    if (CAB.aviso && performance.now() < CAB.aviso.hasta) aviso(g, t);
    else if (img) {
      const w = h * img.width / img.height;
      g.save(); g.translate(cx, cy);
      if (golpe) g.filter = 'brightness(4)'; else if (f < 0.6) g.filter = 'sepia(1) saturate(4) hue-rotate(-40deg)';   // tocado: se va poniendo rojo
      g.drawImage(img, -w / 2, -h / 2, w, h);
      g.restore();
    } else { g.fillStyle = c.color; g.beginPath(); g.moveTo(cx, cy - 50); g.lineTo(cx + 44, cy + 36); g.lineTo(cx, cy + 20); g.lineTo(cx - 44, cy + 36); g.closePath(); g.fill(); }
    if (f < 0.3 && Math.floor(t * 4) % 2) texto(g, tr('¡ESCUDO BAJO!'), cx, cy - 56, 9, '#ff5a3a');
    texto(g, tr('ESCUDO'), DANOS.x + 10, DANOS.y + 178, 8, '#ccc', 'left');
    A.ui.barra(g, DANOS.x + 80, DANOS.y + 167, 140, 12, f, f < 0.3 ? '#ff5a3a' : '#5fe05f');
    texto(g, Math.ceil(e.escudo), DANOS.x + DANOS.w - 6, DANOS.y + 178, 8, '#fff', 'right');
  }

  // El radar: tú en el centro con el morro hacia arriba; alrededor, a escala, lo que hay hasta `ALCANCE_RADAR` metros.
  const ALCANCE_RADAR = 2600;
  function radar(g, e, t) {
    pantalla(g, RADAR, tr('RADAR'));
    const a = e.aire, j = a.jugador, cx = RADAR.x + RADAR.w / 2, cy = RADAR.y + 104, R = 78, rumbo = A.vuelo.rumbo(j), c = Math.cos(rumbo), s = Math.sin(rumbo);
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    g.fillStyle = '#06200f'; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    g.strokeStyle = 'rgba(95,224,95,.35)'; g.lineWidth = 1;
    for (const r of [R * 0.33, R * 0.66]) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke();
    const ang = (t * 2.2) % (Math.PI * 2);   // barrido que gira
    g.fillStyle = 'rgba(95,224,95,.16)'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, ang, ang + 0.5); g.closePath(); g.fill();
    const punto = (p, r, color) => {
      const dx = p.x - j.pos.x, dz = p.z - j.pos.z, lado = dx * c - dz * s, frente = dx * s + dz * c, k = R / ALCANCE_RADAR;
      const d = Math.hypot(lado, frente) * k, f = d > R - 4 ? (R - 4) / d : 1;
      g.fillStyle = color; g.beginPath(); g.arc(cx + lado * k * f, cy - frente * k * f, r, 0, 7); g.fill();
    };
    for (const pr of a.premios) punto(pr.pos, 3, '#ffe14a');
    for (const s2 of a.tiros) punto(s2.pos, 2, '#ff7ac8');
    for (const en of a.enemigos) punto(en.pos, 4, '#5fe05f');
    if (a.jefe) punto(a.jefe.pos, 7, Math.floor(t * 6) % 2 ? '#ff5a3a' : '#fff');
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx, cy - 8); g.lineTo(cx + 6, cy + 5); g.lineTo(cx - 6, cy + 5); g.closePath(); g.fill();
    g.restore();
    g.strokeStyle = '#4a5468'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
  }

  // Objetivo arriba; abajo, los instrumentos: altura (ALT), velocidad (VEL) y combustible (COMB).
  function mision(g, e, t) {
    const AJ = e.aj, z = MISION, img = A.vista.img['r-' + e.caza.id], j = e.aire.jugador;
    pantalla(g, z, tr('MISIÓN'));
    if (img) { const h = 64, w = img.width * h / img.height; g.save(); g.beginPath(); g.rect(z.x + z.w - 76, z.y + 8, 68, 64); g.clip(); g.drawImage(img, z.x + z.w - 76 + (68 - w) / 2, z.y + 8, w, h); g.restore(); g.strokeStyle = '#4a5468'; g.lineWidth = 2; g.strokeRect(z.x + z.w - 76, z.y + 8, 68, 64); }
    objetivo(g, e, z);
    const alt = Math.round(j.pos.y), bajo = j.pos.y < AJ.aire.vuelo.altAviso, poco = e.combustible < AJ.combustible.aviso, parpadeo = Math.floor(t * 4) % 2;
    instrumento(g, z, 0, 'ALT', alt + ' m', j.pos.y / AJ.aire.vuelo.altMax, bajo && parpadeo ? '#ff5a3a' : '#9fe0ff');
    instrumento(g, z, 1, 'VEL', Math.round(j.vel * 3.6) + ' km/h', j.vel / (AJ.aire.vuelo.velMax * e.caza.vel), '#5fe05f');
    instrumento(g, z, 2, 'COMB', Math.ceil(e.combustible) + ' s', e.combustible / AJ.combustible.max, poco && parpadeo ? '#ff5a3a' : '#ff8a2a');
    texto(g, tr('PUNTOS'), z.x + 10, z.y + 180, 8, '#ccc', 'left');
    texto(g, String(e.puntos).padStart(6, '0'), z.x + 90, z.y + 180, 10, '#ffe14a', 'left');
  }

  function objetivo(g, e, z) {
    const AJ = e.aj;
    if (e.fase === 'transicion') { texto(g, tr('¡LOS TENEMOS!'), z.x + 10, z.y + 42, 10, '#5fe05f', 'left'); texto(g, tr('PILOTO AUTOMÁTICO'), z.x + 10, z.y + 64, 8, '#ffe14a', 'left'); }
    else if (e.aire.jefe) { texto(g, tr('¡SURVIVALBOT!'), z.x + 10, z.y + 42, 10, '#ff5a3a', 'left'); A.ui.barra(g, z.x + 10, z.y + 54, 220, 8, e.aire.jefe.vida / AJ.aire.jefe.vida, '#ff5a3a'); }
    else { texto(g, tr('DESPEJA EL CIELO'), z.x + 10, z.y + 42, 10, '#ffe14a', 'left'); texto(g, tr('Derribos') + ' ' + Math.min(e.derribos, AJ.aire.derribos) + '/' + AJ.aire.derribos + (e.combo > 1 ? '  ' + tr('RABIA') + ' x' + e.combo : ''), z.x + 10, z.y + 64, 8, e.combo > 1 ? '#ff8a2a' : '#fff', 'left'); }
  }

  function instrumento(g, z, i, nombre, valor, f, color) {
    const y = z.y + 90 + i * 24;
    texto(g, tr(nombre), z.x + 10, y + 9, 8, '#9aa4c8', 'left');
    A.ui.barra(g, z.x + 66, y, 150, 10, f, color);
    texto(g, valor, z.x + z.w - 10, y + 9, 8, '#fff', 'right');
  }

  function armas(g, e, t) {
    const z = ARMAS;
    pantalla(g, z, tr('MISILES'));
    for (let i = 0; i < e.caza.misiles; i++) {
      const x = z.x + 24 + (i % 2) * 40, y = z.y + 46 + Math.floor(i / 2) * 36, hay = i < e.misiles;
      g.fillStyle = hay ? (e.aire.fijando.fijado && i === e.misiles - 1 && Math.floor(t * 8) % 2 ? '#ff5a3a' : '#9fe0ff') : '#2a3040'; g.strokeStyle = '#111'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 7, y + 4); g.lineTo(x + 3, y + 4); g.lineTo(x + 3, y + 12); g.lineTo(x - 3, y + 12); g.lineTo(x - 3, y + 4); g.lineTo(x - 7, y + 4); g.closePath(); g.fill(); g.stroke();
    }
    if (e.aire.fijando.fijado) texto(g, tr('FIJADO'), z.x + z.w / 2, z.y + 180, 8, '#ff5a3a');
  }

  CAB.dibujar = function (g, e, t) {
    base(g, t);
    danos(g, e, t);
    radar(g, e, t);
    mision(g, e, t);
    armas(g, e, t);
    for (const z of [DANOS, RADAR, MISION, ARMAS]) brillo(g, z);
  };
})(AIR);

;
// Fans of Air · Vista del aire desde la cabina, con el vuelo de verdad de vuelo.js: el cielo y el mar se parten por el horizonte
// donde toque según cómo vaya el caza (inclinado, cabeceando o boca abajo), a juego como en el original; la espuma de las olas y
// las nubes están en el mundo (se ven la altura y la velocidad), y enemigos, disparos, balas,
// misiles y premios se dibujan en perspectiva de lejos a cerca. Flechas en el borde para lo que queda fuera de la vista, y la
// retícula fija en el centro. El panel de instrumentos de abajo lo dibuja cabina.js.
'use strict';
var AIR = globalThis.AIR || (globalThis.AIR = {});
(function (A) {
  const V = A.vista = A.vista || { img: {}, W: 1280, H: 720 };
  const VA = V.aire = { nubes: [], golpes: {} };
  const C = { x: 640, y: 245 }, ALTO_VISTA = 490, F = 700;   // centro de la vista (adonde apunta el morro) y distancia focal en píxeles
  const SPRITE = { becario: 'dron-becario', caja: 'bombardero-caja', jefe: 'jefe-survivalbot' };
  const ANCHO = { becario: 30, caja: 50, jefe: 80 };   // ancho en metros de cada enemigo (algo exagerado, para que se vean)
  const COLOR = { becario: '#3a6cff', caja: '#e2b324', jefe: '#8a8a9a' };
  const TIRO = { cafe: '#6b3a1e', caja: '#e2b324', carta: '#ff7ac8' };
  const PREMIO = { misiles: '#9fe0ff', bombas: '#ffe14a', reparacion: '#5fe05f', combustible: '#ff8a2a' };
  const OLA = 160, ALCANCE = 3600;   // tamaño del trozo de mar con su ola y hasta dónde se dibujan

  // Un punto del mundo en la pantalla (o null si queda detrás del piloto).
  function P(j, p) {
    const c = A.vuelo.camara(j, p);
    if (c.z < 2) return null;
    const s = F / c.z;
    return { x: C.x + c.x * s, y: C.y - c.y * s, s, c };
  }
  VA.pantalla = (e, p) => P(e.aire.jugador, p) || { x: -9999, y: -9999, s: 0 };

  VA.evento = function (ev) { if (ev.tipo === 'impacto' && ev.id !== undefined) VA.golpes[ev.id] = performance.now(); };

  // ---------- cielo, suelo y horizonte ----------
  // El horizonte en pantalla: el punto más cercano al centro y el giro (0 = derecho, π = boca abajo).
  function horizonte(j) {
    const a = j.r.y, b = j.u.y, n = a * a + b * b;
    if (n < 1e-4) return null;   // mirando recto arriba o abajo: no se ve el horizonte
    return { x: C.x - j.f.y * a / n * F, y: C.y + j.f.y * b / n * F, giro: Math.atan2(a, b) };
  }

  // El cielo y el mar, a juego como en el original: el cielo azul se aclara hacia el horizonte, donde una franja de calima lo
  // junta con el mar, que se oscurece al acercarse. Todo gira con el caza (boca abajo, el mar queda arriba).
  function fondo(g, j) {
    const h = horizonte(j);
    g.save(); g.beginPath(); g.rect(0, 0, 1280, ALTO_VISTA); g.clip();
    if (!h) { g.fillStyle = j.f.y > 0 ? '#3a7be0' : '#082a5c'; g.fillRect(0, 0, 1280, ALTO_VISTA); g.restore(); return; }
    g.translate(h.x, h.y); g.rotate(h.giro);
    const cielo = g.createLinearGradient(0, -900, 0, 0);
    cielo.addColorStop(0, '#3a7be0'); cielo.addColorStop(0.6, '#6aa8ee'); cielo.addColorStop(0.92, '#a9d6f7'); cielo.addColorStop(1, '#e4f4ff');
    g.fillStyle = cielo; g.fillRect(-3000, -3000, 6000, 3000);
    const mar = g.createLinearGradient(0, 0, 0, 800);
    mar.addColorStop(0, '#bfe3f5'); mar.addColorStop(0.04, '#3b8fc8'); mar.addColorStop(0.35, '#165a9e'); mar.addColorStop(1, '#082a5c');
    g.fillStyle = mar; g.fillRect(-3000, 0, 6000, 3000);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-3000, -3, 6000, 5);   // la línea del horizonte, con brillo
    g.restore();
  }

  // Las olas: espuma repartida por el mar (siempre en el mismo sitio de cada trozo, con una semilla), que pasa por debajo del
  // caza: así se ven la velocidad y la altura (más cerca del agua, más grandes y más rápidas).
  function semilla(i, k) { let h = (i * 73856093) ^ (k * 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function olas(g, j, t) {
    const n = Math.ceil(ALCANCE / OLA), i0 = Math.floor(j.pos.x / OLA), k0 = Math.floor(j.pos.z / OLA), h = horizonte(j), giro = h ? h.giro : 0;
    g.save(); g.beginPath(); g.rect(0, 0, 1280, ALTO_VISTA); g.clip();
    for (let i = i0 - n; i <= i0 + n; i++) for (let k = k0 - n; k <= k0 + n; k++) {
      const r = semilla(i, k);
      if (r > 0.55) continue;
      const vaiven = Math.sin(t * 1.5 + r * 20) * 6;
      const c = A.vuelo.camara(j, { x: i * OLA + semilla(k, i) * OLA, y: 0, z: k * OLA + r * OLA + vaiven });
      if (c.z < 8 || c.z > ALCANCE) continue;
      const s = F / c.z, x = C.x + c.x * s, y = C.y - c.y * s, w = (10 + r * 18) * s;
      if (x < -60 || x > 1340 || y < -40 || y > ALTO_VISTA + 40 || w < 0.8) continue;
      g.fillStyle = 'rgba(255,255,255,' + Math.min(0.75, 0.25 + s * 0.4) + ')';
      g.beginPath(); g.ellipse(x, y, w, Math.max(0.6, w * 0.18), giro, 0, 7); g.fill();
    }
    g.restore();
  }

  // ---------- nubes de verdad: bolas blancas agrupadas, en el mundo, alrededor del caza ----------
  function nubes(j) {
    if (!VA.nubes.length) for (let i = 0; i < 14; i++) VA.nubes.push(nuevaNube(j, 1000 + Math.random() * 2300));
    for (let i = 0; i < VA.nubes.length; i++) if (A.v3.dist(VA.nubes[i], j.pos) > 3400) VA.nubes[i] = nuevaNube(j, 2800);
  }
  function nuevaNube(j, d) {
    const ang = A.vuelo.rumbo(j) + (Math.random() - 0.5) * 2.4, r = 40 + Math.random() * 60, bolas = [];
    for (let b = 0; b < 6; b++) bolas.push({ dx: (b - 2.5) * r * 0.55 + (Math.random() - 0.5) * r * 0.3, dy: Math.random() * r * 0.35 + (b === 2 || b === 3 ? r * 0.3 : 0), r: r * (0.45 + Math.random() * 0.35) });
    return { x: j.pos.x + Math.sin(ang) * d, y: 450 + Math.random() * 1500, z: j.pos.z + Math.cos(ang) * d, bolas };
  }
  function nube(g, j, n, p) {
    const h = horizonte(j), giro = h ? h.giro : 0, c = Math.cos(giro), s = Math.sin(giro), k = p.s;
    g.save(); g.globalAlpha = Math.min(0.95, 0.35 + k * 2);
    for (const capa of [['#c9dbee', 0.12], ['#ffffff', 0]]) {   // sombra azulada debajo y blanco encima
      g.fillStyle = capa[0];
      for (const b of n.bolas) {
        const dx = b.dx * k, dy = (-b.dy + capa[1] * b.r * 2) * k;
        g.beginPath(); g.arc(p.x + dx * c - dy * s, p.y + dx * s + dy * c, b.r * k, 0, 7); g.fill();
      }
    }
    g.restore();
  }

  // ---------- lo que vuela ----------
  function enemigo(g, en, p, t) {
    const img = V.img[SPRITE[en.tipo]], w = Math.max(6, ANCHO[en.tipo] * p.s), tocado = performance.now() - (VA.golpes[en.id] || 0) < 90;
    if (img) {
      const h = w * img.height / img.width;
      g.save(); g.translate(p.x, p.y);
      if (tocado) g.filter = 'brightness(3)';
      g.drawImage(img, -w / 2, -h / 2, w, h);
      g.restore();
    } else {
      g.fillStyle = tocado ? '#fff' : COLOR[en.tipo]; g.strokeStyle = '#111'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(p.x, p.y - w * 0.25); g.lineTo(p.x + w / 2, p.y + w * 0.2); g.lineTo(p.x - w / 2, p.y + w * 0.2); g.closePath(); g.fill(); g.stroke();
    }
    if (en.tipo === 'jefe') { g.fillStyle = 'rgba(255,90,58,' + (0.5 + 0.5 * Math.sin(t * 12)) + ')'; g.beginPath(); g.arc(p.x, p.y - w * 0.1, 4 + w * 0.03, 0, 7); g.fill(); }
  }

  function tiro(g, s, p, t) {
    const r = Math.max(3, 2.5 * p.s);
    g.fillStyle = TIRO[s.clase] || '#fff'; g.strokeStyle = '#111'; g.lineWidth = 2;
    g.save(); g.translate(p.x, p.y);
    if (s.clase === 'caja') { g.rotate(t * 6); g.fillRect(-r, -r, 2 * r, 2 * r); g.strokeRect(-r, -r, 2 * r, 2 * r); }
    else if (s.clase === 'carta') { g.fillStyle = '#fff'; g.fillRect(-r * 1.3, -r * 0.9, 2.6 * r, 1.8 * r); g.strokeRect(-r * 1.3, -r * 0.9, 2.6 * r, 1.8 * r); g.fillStyle = '#ff7ac8'; g.fillRect(-r * 0.8, -r * 0.4, 1.6 * r, 0.3 * r); }
    else { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); }
    g.restore();
  }

  function bala(g, j, b) {
    const p = P(j, b.pos), q = P(j, A.v3.resta(b.pos, A.v3.escala(b.v, 0.025)));
    if (!p || !q) return;
    g.strokeStyle = '#ffe14a'; g.lineWidth = Math.max(2, Math.min(8, 0.6 * p.s)); g.lineCap = 'round';
    g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke();
  }

  function misil(g, m, p) {
    if (Math.random() < 0.7) A.efectos.humo(p.x, p.y, Math.min(2, p.s * 0.4 + 0.3));
    const r = Math.max(3, Math.min(10, p.s * 0.8));
    g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 2;
    g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#ff8a2a'; g.beginPath(); g.arc(p.x, p.y + r, r * 0.6, 0, 7); g.fill();
  }

  // Un premio: caja de su color colgando de un paracaídas.
  function premio(g, pr, p, t) {
    const w = Math.max(10, Math.min(70, 6 * p.s)), y = p.y + Math.sin(t * 3 + pr.id) * 2;
    g.strokeStyle = '#111'; g.lineWidth = 2;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, y - w * 1.1, w * 0.9, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ff5a3a'; g.beginPath(); g.arc(p.x, y - w * 1.1, w * 0.9, Math.PI * 1.33, Math.PI * 1.66); g.lineTo(p.x, y - w * 1.1); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(p.x - w * 0.9, y - w * 1.1); g.lineTo(p.x - w * 0.4, y - w * 0.4); g.moveTo(p.x + w * 0.9, y - w * 1.1); g.lineTo(p.x + w * 0.4, y - w * 0.4); g.stroke();
    g.fillStyle = PREMIO[pr.tipo]; g.fillRect(p.x - w / 2, y - w / 2, w, w); g.strokeRect(p.x - w / 2, y - w / 2, w, w);
    if (w > 22) A.ui.texto(g, tr(ETIQUETA[pr.tipo]), p.x, y + w / 2 + 14, 8, PREMIO[pr.tipo]);
  }
  const ETIQUETA = { misiles: 'MISILES', bombas: 'BOMBAS', reparacion: 'REPARAR', combustible: 'COMBUSTIBLE' };

  // Lo que queda fuera de la vista se señala con una flecha en el borde (rojo los enemigos, de su color los premios).
  function flecha(g, c, color) {
    const ang = Math.atan2(-c.y, c.x), rx = 590, ry = 205, x = C.x + Math.cos(ang) * rx, y = C.y + Math.sin(ang) * ry;
    g.save(); g.translate(x, y); g.rotate(ang);
    g.fillStyle = color; g.strokeStyle = '#111'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(18, 0); g.lineTo(-10, -13); g.lineTo(-4, 0); g.lineTo(-10, 13); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  const fuera = (p) => !p || p.x < 30 || p.x > 1250 || p.y < 20 || p.y > ALTO_VISTA - 20;

  // Todo lo del mundo se pinta de lejos a cerca para que lo cercano tape a lo lejano.
  function mundo(g, e, t) {
    const a = e.aire, j = a.jugador, cola = [], flechas = [];
    const mete = (obj, pinta, colorFlecha) => {
      const p = P(j, obj.pos || obj);
      if (colorFlecha && fuera(p)) flechas.push([A.vuelo.camara(j, obj.pos || obj), colorFlecha]);
      if (p) cola.push({ z: p.c.z, pinta: () => pinta(p) });
    };
    for (const n of VA.nubes) mete(n, (p) => nube(g, j, n, p));
    for (const en of a.enemigos) mete(en, (p) => enemigo(g, en, p, t), '#ff5a3a');
    if (a.jefe) mete(a.jefe, (p) => enemigo(g, a.jefe, p, t), '#ff3a8a');
    for (const s of a.tiros) mete(s, (p) => tiro(g, s, p, t));
    for (const pr of a.premios) mete(pr, (p) => premio(g, pr, p, t), PREMIO[pr.tipo]);
    for (const m of a.misiles) mete(m, (p) => misil(g, m, p));
    cola.sort((p, q) => q.z - p.z);
    g.save(); g.beginPath(); g.rect(0, 0, 1280, ALTO_VISTA); g.clip();
    for (const c of cola) c.pinta();
    for (const b of a.balas) bala(g, j, b);
    for (const [c, color] of flechas) flecha(g, c, color);
    g.restore();
  }

  // La retícula: cuatro esquinas fijas en el centro, el progreso del fijado y el recuadro sobre el blanco fijado.
  function reticula(g, e, t) {
    const a = e.aire, f = a.fijando, x = C.x, y = C.y, L = 46;
    const color = f.fijado ? (Math.floor(t * 10) % 2 ? '#ff5a3a' : '#fff') : f.id !== null ? '#ffe14a' : 'rgba(255,255,255,.8)';
    g.strokeStyle = color; g.lineWidth = 3; g.lineCap = 'butt';
    g.beginPath();
    for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x + dx * L, y + dy * (L - 16)); g.lineTo(x + dx * L, y + dy * L); g.lineTo(x + dx * (L - 16), y + dy * L); }
    g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.moveTo(x, y - 6); g.lineTo(x, y + 6);
    g.stroke();
    if (f.id !== null && !f.fijado) { g.strokeStyle = '#ffe14a'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, f.t / e.caza.fijar)); g.stroke(); }
    A.ui.texto(g, tr('MISIL') + ' x' + e.misiles, x, y + L + 22, 8, f.fijado ? '#ff5a3a' : '#ccc');
    if (!f.fijado) return;
    const en = (a.jefe && a.jefe.id === f.id) ? a.jefe : a.enemigos.find((q) => q.id === f.id), p = en && P(a.jugador, en.pos);
    if (!p) return;
    const w = Math.max(40, ANCHO[en.tipo] * p.s * 0.8);
    g.strokeStyle = '#ff5a3a'; g.lineWidth = 3; g.strokeRect(p.x - w / 2, p.y - w / 2, w, w);
    A.ui.texto(g, tr('FIJADO'), p.x, p.y - w / 2 - 10, 10, '#ff5a3a');
  }

  VA.dibujar = function (g, e, dt, t) {
    const j = e.aire.jugador;
    nubes(j);
    fondo(g, j);
    olas(g, j, t);
    mundo(g, e, t);
    A.efectos.dibujar(g);
    if (e.fase === 'aire' && !e.fin) reticula(g, e, t);
    A.cabina.dibujar(g, e, t);
  };

  VA.reiniciar = function () { VA.nubes = []; VA.golpes = {}; };
})(AIR);

;
// Fans of Air · Vista de la tierra, isométrica como el original: la cámara sigue al caza por el mapa grande (con un poco de
// adelanto hacia donde vuela); el suelo de la base con sus manchas, las zonas de asfalto inclinadas, los caminos, árboles y
// matorrales repartidos con una semilla fija, los objetivos con su sombra y su daño, las bombas cayendo con su punto de mira,
// las balas, los tiros de las defensas y tu caza (visto desde arriba, girado hacia donde vuela) con su sombra en el suelo.
'use strict';
var AIR = globalThis.AIR || (globalThis.AIR = {});
(function (A) {
  const V = A.vista = A.vista || { img: {}, W: 1280, H: 720 };
  const VT = V.tierra = { golpes: {}, cam: null };
  const COLOR = { oficina: '#6a7280', servidor: '#9aa4c8', torreta: '#3a6cff', tanque: '#2d4a8a', torre: '#1b2a6e' };
  const ESCALA = { torre: 1.5 };   // ancho del dibujo respecto al radio (2.3 si no se dice): la Torre es alta y se dibuja más estrecha
  const CELDA = 150, SESGO = 0.35;  // rejilla de la decoración y lo que se inclinan las zonas de asfalto (aire isométrico)

  VT.evento = function (ev) { if (ev.tipo === 'impactoSuelo') VT.golpes[Math.round(ev.x) + ':' + Math.round(ev.y)] = performance.now(); };

  // Un azar fijo por celda del mapa, para que los árboles salgan siempre en el mismo sitio sin guardarlos.
  function semilla(i, k) { let h = (i * 73856093) ^ (k * 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

  // La cámara: el caza en el centro, un poco adelantada hacia donde vuela, sin salirse del mapa.
  function camara(e, dt) {
    const j = e.tierra.jugador, AJ = e.aj.tierra;
    const ox = A.util.limita(j.x + Math.cos(j.rumbo) * 110, 640, AJ.ancho - 640), oy = A.util.limita(j.y + Math.sin(j.rumbo) * 110, 360, AJ.alto - 360);
    if (!VT.cam) VT.cam = { x: ox, y: oy };
    VT.cam.x = A.util.acerca(VT.cam.x, ox, 4, dt); VT.cam.y = A.util.acerca(VT.cam.y, oy, 4, dt);
    return { x: VT.cam.x - 640, y: VT.cam.y - 360 };
  }

  function enBase(AJ, x, y) { return AJ.bases.some((b) => x >= b.x - 40 && x <= b.x + b.w + 40 && y >= b.y - 40 && y <= b.y + b.h + 40); }

  function suelo(g, cam, e) {
    const AJ = e.aj.tierra;
    g.fillStyle = '#c0661f'; g.fillRect(0, 0, 1280, 720);
    const i0 = Math.floor(cam.x / CELDA) - 1, k0 = Math.floor(cam.y / CELDA) - 1;
    for (let i = i0; i < i0 + 11; i++) for (let k = k0; k < k0 + 7; k++) {   // manchas de tierra más oscura
      const r = semilla(i, k);
      if (r < 0.45) continue;
      const x = i * CELDA + semilla(i, k + 7) * CELDA - cam.x, y = k * CELDA + semilla(i + 7, k) * CELDA - cam.y;
      g.fillStyle = r > 0.8 ? 'rgba(90,40,10,.18)' : 'rgba(255,200,120,.12)';
      g.beginPath(); g.ellipse(x, y, 40 + r * 60, 18 + r * 24, 0, 0, 7); g.fill();
    }
    caminos(g, cam, AJ);
    for (const b of AJ.bases) asfalto(g, b.x - cam.x, b.y - cam.y, b.w, b.h);
  }

  // Caminos grises entre el inicio y las bases, inclinados como el resto.
  function caminos(g, cam, AJ) {
    const centros = AJ.bases.map((b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 }));
    const tramos = [[{ x: AJ.inicio.x, y: AJ.inicio.y }, centros[2]], [centros[2], centros[0]], [centros[0], centros[1]], [centros[1], centros[3]], [centros[2], centros[3]]];
    g.strokeStyle = '#7a7f88'; g.lineWidth = 70; g.lineCap = 'round';
    for (const [a, b] of tramos) { g.beginPath(); g.moveTo(a.x - cam.x, a.y - cam.y); g.lineTo(b.x - cam.x, b.y - cam.y); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.setLineDash([24, 26]);
    for (const [a, b] of tramos) { g.beginPath(); g.moveTo(a.x - cam.x, a.y - cam.y); g.lineTo(b.x - cam.x, b.y - cam.y); g.stroke(); }
    g.setLineDash([]);
  }

  function asfalto(g, x, y, w, h) {
    const s = h * SESGO;
    g.fillStyle = '#6e7278'; g.strokeStyle = '#9aa0aa'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x + s, y); g.lineTo(x + w + s, y); g.lineTo(x + w - s, y + h); g.lineTo(x - s, y + h); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2;
    for (let k = 1; k < 4; k++) { const yy = y + h * k / 4, dx = s - 2 * s * k / 4; g.beginPath(); g.moveTo(x + dx + 20, yy); g.lineTo(x + w + dx - 20, yy); g.stroke(); }
  }

  function decoracion(g, cam, e) {
    const AJ = e.aj.tierra, arbol = V.img.arbol, mata = V.img.matorral;
    const i0 = Math.floor(cam.x / CELDA) - 1, k0 = Math.floor(cam.y / CELDA) - 1;
    for (let k = k0; k < k0 + 7; k++) for (let i = i0; i < i0 + 11; i++) {
      const r = semilla(i + 3, k + 5);
      if (r < 0.5) continue;
      const wx = i * CELDA + semilla(i, k + 9) * CELDA, wy = k * CELDA + semilla(i + 9, k) * CELDA;
      if (enBase(AJ, wx, wy)) continue;
      const x = wx - cam.x, y = wy - cam.y, grande = r > 0.75, img = grande ? arbol : mata;
      if (img) { const w = grande ? 64 : 42, h = w * img.height / img.width; g.drawImage(img, x - w / 2, y - h + 8, w, h); }
      else { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 6, y + 4, grande ? 22 : 14, grande ? 9 : 6, 0, 0, 7); g.fill(); g.fillStyle = grande ? '#2f6a2a' : '#3f7a34'; g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - (grande ? 16 : 8), grande ? 22 : 13, 0, 7); g.fill(); g.stroke(); }
    }
  }

  function objetivo(g, cam, e, ob, t) {
    const d = e.aj.tierra.objetivos[ob.tipo], x = ob.x - cam.x, y = ob.y - cam.y, img = V.img['suelo-' + ob.tipo];
    if (x < -200 || x > 1480 || y < -260 || y > 920) return;
    const tocado = performance.now() - (VT.golpes[Math.round(ob.x) + ':' + Math.round(ob.y)] || 0) < 90;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 10, y + 12, d.radio, d.radio * 0.7, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y);
    if (ob.tipo === 'tanque') g.rotate(ob.dir > 0 ? 0.25 : -0.25);
    if (tocado) g.filter = 'brightness(3)';
    if (img) { const w = d.radio * (ESCALA[ob.tipo] || 2.3), h = w * img.height / img.width; g.drawImage(img, -w / 2, -h / 2, w, h); }
    else { g.fillStyle = COLOR[ob.tipo]; g.strokeStyle = '#111'; g.lineWidth = 4; g.fillRect(-d.radio, -d.radio, d.radio * 2, d.radio * 2); g.strokeRect(-d.radio, -d.radio, d.radio * 2, d.radio * 2); }
    g.restore();
    if (ob.vida < d.vida) A.ui.barra(g, x - 30, y - d.radio - 16, 60, 6, ob.vida / d.vida, d.final ? '#ff5a3a' : '#ffe14a');
    if (d.primario && Math.floor(t * 2) % 2) { g.strokeStyle = 'rgba(255,225,74,.7)'; g.lineWidth = 2; g.setLineDash([8, 8]); g.beginPath(); g.arc(x, y, d.radio + 14, 0, 7); g.stroke(); g.setLineDash([]); }
  }

  function caza(g, cam, e, t) {
    const j = e.tierra.jugador, img = V.img['cenital-' + e.caza.id], x = j.x - cam.x, y = j.y - cam.y;
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.save(); g.translate(x + 30, y + 44); g.rotate(j.rumbo + Math.PI / 2); g.beginPath(); g.ellipse(0, 0, 22, 40, 0, 0, 7); g.fill(); g.restore();
    g.save(); g.translate(x, y); g.rotate(j.rumbo + Math.PI / 2);
    g.fillStyle = 'rgba(255,170,60,' + (0.5 + 0.3 * Math.sin(t * 40)) + ')';
    g.beginPath(); g.ellipse(0, 40, 9, 16, 0, 0, 7); g.fill();
    if (img) { const w = 110, h = w * img.height / img.width; g.drawImage(img, -w / 2, -h / 2, w, h); }
    else { g.fillStyle = e.caza.color; g.strokeStyle = '#111'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -50); g.lineTo(44, 36); g.lineTo(0, 20); g.lineTo(-44, 36); g.closePath(); g.fill(); g.stroke(); }
    g.restore();
  }

  function mira(g, cam, e, t) {
    if (e.bombas <= 0 || e.tierra.fin) return;
    const p = A.tierra.puntoBomba(e.tierra, e.aj), x = p.x - cam.x, y = p.y - cam.y, R = e.aj.tierra.bomba.radio * e.caza.radioBomba;
    g.strokeStyle = 'rgba(255,225,74,' + (0.55 + 0.3 * Math.sin(t * 6)) + ')'; g.lineWidth = 3; g.setLineDash([10, 8]);
    g.beginPath(); g.arc(x, y, R * 0.55, 0, 7); g.stroke();
    g.setLineDash([]);
    g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x + 12, y); g.moveTo(x, y - 12); g.lineTo(x, y + 12); g.stroke();
  }

  function bombas(g, cam, e) {
    const AJ = e.aj.tierra;
    for (const b of e.tierra.bombas) {
      const x = b.x - cam.x, y = b.y - cam.y, k = b.t / AJ.bomba.cae;   // k = 1 recién soltada, 0 a punto de estallar
      g.strokeStyle = 'rgba(255,90,58,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 14 + 30 * (1 - k), 0, 7); g.stroke();
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 10 * k, y + 8 * k, 10, 6, 0, 0, 7); g.fill();
      g.fillStyle = '#2a2a2a'; g.strokeStyle = '#111'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(x, y - 60 * k, 9 + 9 * k, 14 + 12 * k, 0, 0, 7); g.fill(); g.stroke();
    }
  }

  function disparos(g, cam, e) {
    g.strokeStyle = '#ffe14a'; g.lineWidth = 6; g.lineCap = 'round';
    for (const b of e.tierra.balas) { const x = b.x - cam.x, y = b.y - cam.y, n = Math.hypot(b.vx, b.vy) || 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x - b.vx / n * 22, y - b.vy / n * 22); g.stroke(); }
    g.fillStyle = '#ff5a3a'; g.strokeStyle = '#111'; g.lineWidth = 2;
    for (const s of e.tierra.tiros) { g.beginPath(); g.arc(s.x - cam.x, s.y - cam.y, 10, 0, 7); g.fill(); g.stroke(); }
  }

  VT.dibujar = function (g, e, dt, t) {
    const cam = camara(e, dt);
    VT.ultimaCam = cam;
    suelo(g, cam, e);
    decoracion(g, cam, e);
    for (const ob of [...e.tierra.objetivos].sort((p, q) => p.y - q.y)) objetivo(g, cam, e, ob, t);
    bombas(g, cam, e);
    mira(g, cam, e, t);
    disparos(g, cam, e);
    A.efectos.dibujar(g);
    caza(g, cam, e, t);
  };

  // Dónde se ve un punto del mapa (para los efectos, que van en pantalla).
  VT.pantalla = (e, p) => { const cam = VT.ultimaCam || { x: 0, y: 0 }; return { x: p.x - cam.x, y: p.y - cam.y }; };
  VT.reiniciar = function () { VT.cam = null; VT.golpes = {}; };
})(AIR);

;
// Fans of Air · Menús: la pantalla de título, el hangar de La Madriguera (tres tarjetas de caza con su piloto, sus barras y su
// habilidad, el botón DESPEGAR y el de la PALANCA) y la pantalla de misión cumplida o fallida con el resumen. Qué zona se toca lo dice tocarHangar().
'use strict';
var AIR = globalThis.AIR || (globalThis.AIR = {});
(function (A) {
  const UI = A.ui, texto = UI.texto;
  const TARJETA = (i) => ({ x: 70 + i * 390, y: 112, w: 360, h: 440 });
  const DESPEGAR = { x: 640, y: 628, w: 340, h: 64 }, PALANCA = { x: 70, y: 600, w: 300, h: 56 };

  UI.titulo = function (g, t, img) {
    if (img.cielo) g.drawImage(img.cielo, -128, -40, 1536, 800); else { g.fillStyle = '#1b2a6e'; g.fillRect(0, 0, 1280, 720); }
    g.fillStyle = 'rgba(10,12,30,.45)'; g.fillRect(0, 0, 1280, 720);
    texto(g, 'FANS OF AIR', 640, 230, 56, '#ffe14a');
    texto(g, tr('Los Animales Locos contra la fuerza aérea de Microblizz'), 640, 300, 15, '#fff');
    texto(g, tr('Despeja el cielo y bombardea la Torre del CEO'), 640, 340, 11, '#ff8a2a');
    if (Math.floor(t * 2) % 2) texto(g, tr('Toca para despegar'), 640, 460, 16, '#fff');
    texto(g, tr('Teclado: flechas o WASD · ESPACIO ametralladora · M misil / bomba'), 640, 600, 10, '#ccc');
  };

  // Parte un texto en líneas que quepan en `ancho` con la letra de `tam` píxeles.
  function lineas(g, t, ancho, tam) {
    g.font = tam + "px 'Press Start 2P', monospace";
    const out = []; let linea = '';
    for (const palabra of String(t).split(' ')) {
      const prueba = linea ? linea + ' ' + palabra : palabra;
      if (g.measureText(prueba).width > ancho && linea) { out.push(linea); linea = palabra; } else linea = prueba;
    }
    if (linea) out.push(linea);
    return out;
  }

  function tarjeta(g, c, i, elegido, img, t) {
    const z = TARJETA(i), max = { vel: 1.3, escudo: 150, misiles: 8, bombas: 12 };
    g.fillStyle = elegido ? 'rgba(40,30,20,.92)' : 'rgba(10,12,30,.82)'; g.fillRect(z.x, z.y, z.w, z.h);
    g.strokeStyle = elegido ? '#ff8a2a' : '#3a4a6a'; g.lineWidth = elegido ? 6 : 3; g.strokeRect(z.x, z.y, z.w, z.h);
    const r = img['r-' + c.id];
    if (r) { const h = 96, w = r.width * h / r.height; g.drawImage(r, z.x + 16, z.y + 14, w, h); }
    texto(g, tr(c.nombre).toUpperCase(), z.x + 124, z.y + 44, 12, c.color, 'left');
    texto(g, tr('Piloto') + ': ' + c.piloto, z.x + 124, z.y + 72, 8, '#ccc', 'left');
    const avion = img['hangar-' + c.id] || img['caza-' + c.id];
    if (avion) { const w = 230, h = w * avion.height / avion.width, sube = elegido ? Math.sin(t * 3) * 6 : 0; g.drawImage(avion, z.x + z.w / 2 - w / 2, z.y + 125 + sube - h / 2 + 50, w, h); }
    const filas = [['VELOCIDAD', c.vel / max.vel, '#5fe05f'], ['ESCUDO', c.escudo / max.escudo, '#9fe0ff'], ['MISILES', c.misiles / max.misiles, '#fff'], ['BOMBAS', c.bombas / max.bombas, '#ffe14a']];
    filas.forEach(([n, v, color], k) => { texto(g, tr(n), z.x + 20, z.y + 262 + k * 26, 8, '#ccc', 'left'); UI.barra(g, z.x + 130, z.y + 251 + k * 26, 200, 10, v, color); });
    lineas(g, tr(c.texto), z.w - 40, 8).forEach((l, k) => texto(g, l, z.x + 20, z.y + 376 + k * 18, 8, '#fff', 'left'));
  }

  UI.hangar = function (g, AJ, sel, img, t, mejor) {
    if (img.hangar) g.drawImage(img.hangar, 0, 0, 1280, 720); else { g.fillStyle = '#2a1e12'; g.fillRect(0, 0, 1280, 720); }
    g.fillStyle = 'rgba(10,12,30,.35)'; g.fillRect(0, 0, 1280, 720);
    texto(g, tr('HANGAR DE LA MADRIGUERA'), 640, 50, 22, '#ffe14a');
    texto(g, tr('Elige tu caza'), 640, 84, 11, '#fff');
    if (mejor) texto(g, tr('Mejor misión') + ': ' + mejor, 1264, 40, 9, '#ccc', 'right');
    AJ.cazas.forEach((c, i) => tarjeta(g, c, i, c.id === sel.caza, img, t));
    const b = DESPEGAR, brilla = Math.floor(t * 2) % 2;
    g.fillStyle = brilla ? '#ff9a3a' : '#ff8a2a'; g.strokeStyle = '#111'; g.lineWidth = 5;
    g.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h); g.strokeRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);
    texto(g, tr('DESPEGAR'), b.x, b.y + 8, 20, '#fff');
    texto(g, tr('Inclina para virar y tira para subir · Mantén al enemigo en la retícula para fijarlo · Recoge los premios'), 640, 700, 8, '#ccc');
    palanca(g, sel);
  };

  UI.tocarHangar = function (p, AJ) {
    const dentro = (z) => p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h;
    if (dentro(PALANCA)) return { palanca: true };
    const i = AJ.cazas.findIndex((c, k) => dentro(TARJETA(k)));
    if (i >= 0) return { caza: AJ.cazas[i].id };
    const b = DESPEGAR;
    if (Math.abs(p.x - b.x) <= b.w / 2 + 10 && Math.abs(p.y - b.y) <= b.h / 2 + 10) return { jugar: true };
    return null;
  };

  // El botón de la palanca: «AVIÓN» (hacia ti sube el morro, como el original) o «NORMAL» (hacia arriba sube).
  function palanca(g, sel) {
    const z = PALANCA;
    g.fillStyle = sel.normal ? '#3a6cff' : '#2d9a46'; g.strokeStyle = '#111'; g.lineWidth = 4;
    g.fillRect(z.x, z.y, z.w, z.h); g.strokeRect(z.x, z.y, z.w, z.h);
    texto(g, tr('PALANCA') + ': ' + tr(sel.normal ? 'NORMAL' : 'AVIÓN'), z.x + z.w / 2, z.y + 25, 11, '#fff');
    texto(g, tr(sel.normal ? 'Arriba sube el morro' : 'Hacia ti sube el morro'), z.x + z.w / 2, z.y + 45, 7, '#fff');
  }

  const POR_QUE = { derribado: 'Los becarios lo celebran con café. Vuelve a intentarlo.', estrellado: '¡Te has estrellado! Vigila la altura y tira de la palanca a tiempo.',
    combustible: 'Sin combustible. Los enemigos derribados sueltan bidones: recógelos.' };

  UI.final = function (g, e, t, record, img) {
    const bien = e.fin === 'cumplida', AJ = e.aj;
    if (img.hangar) g.drawImage(img.hangar, 0, 0, 1280, 720); else { g.fillStyle = '#2a1e12'; g.fillRect(0, 0, 1280, 720); }
    g.fillStyle = 'rgba(10,12,30,.72)'; g.fillRect(0, 0, 1280, 720);
    texto(g, tr(bien ? '¡MISIÓN CUMPLIDA!' : 'MISIÓN FALLIDA'), 640, 130, 40, bien ? '#5fe05f' : '#ff5a3a');
    texto(g, tr(bien ? 'La base de Microblizz ha caído. El CEO «replanteará su estrategia».' : (POR_QUE[e.finMotivo] || POR_QUE.derribado)), 640, 180, 10, '#fff');
    const primarios = AJ.tierra.mapa.filter((o) => AJ.tierra.objetivos[o.tipo].primario).length;
    const filas = [[tr('Aviones derribados'), e.derribos], [tr('Objetivos bombardeados'), e.destruidos + '/' + AJ.tierra.mapa.length],
      [tr('Objetivos primarios'), Math.min(primarios, e.tierra ? primarios - e.tierra.objetivos.filter((o) => AJ.tierra.objetivos[o.tipo].primario).length : 0) + '/' + primarios],
      [tr('Puntería'), Math.round((e.disparos ? e.aciertos / e.disparos : 0) * 100) + '%'], [tr('Bonus de escudo y puntería'), e.bonus || 0]];
    filas.forEach(([n, v], k) => { texto(g, n, 560, 270 + k * 40, 12, '#ccc', 'right'); texto(g, v, 720, 270 + k * 40, 12, '#fff', 'left'); });
    texto(g, tr('PUNTOS'), 560, 490, 16, '#ffe14a', 'right'); texto(g, e.puntos, 720, 490, 16, '#ffe14a', 'left');
    if (record) texto(g, tr('¡NUEVO RÉCORD!'), 640, 550, 16, Math.floor(t * 4) % 2 ? '#fff' : '#ff8a2a');
    if (e.finT > 1.2 && Math.floor(t * 2) % 2) texto(g, tr('Toca para volver al hangar'), 640, 630, 13, '#fff');
  };
})(AIR);

;
// Fans of Air · Principal: arranca el lienzo, lee el dedo y el teclado, mueve la misión a 60 pasos por segundo, convierte los
// eventos del dominio en efectos (explosiones, carteles, temblor, vibración y sonidos: los de Yoshi si están, si no pitidos
// sintetizados) y pasa entre pantallas: título, hangar, misión y final. Guarda en el navegador el caza elegido y el récord.
'use strict';
var AIR = globalThis.AIR || (globalThis.AIR = {});
(function (A) {
  const CV = document.getElementById('juego'), G = CV.getContext('2d'), V = A.vista, UI = A.ui, FX = A.efectos, PASO = 1 / 60;
  const est = { modo: 'titulo', e: null, t: 0, acum: 0, ultimo: 0, fuego: false, especial: false, sel: { caza: 'bunny', normal: false }, mejor: 0, record: false, tactil: false, flash: -9 };
  const joy = { activo: false, id: -1, ox: 0, oy: 0, dx: 0, dy: 0 }, teclas = {};
  A._est = est;   // para las pruebas automáticas y el panel DEV

  function ajusta() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), k = Math.min(innerWidth / V.W, innerHeight / V.H);
    CV.style.width = Math.floor(V.W * k) + 'px'; CV.style.height = Math.floor(V.H * k) + 'px';
    CV.width = Math.floor(V.W * k * dpr); CV.height = Math.floor(V.H * k * dpr);
  }

  // ---------- guardado (solo comodidad: si falla, se empieza con lo de siempre) ----------
  function guardar() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ caza: est.sel.caza, normal: est.sel.normal, mejor: est.mejor })); }
    catch (err) { console.warn('Air: no se guarda', err); }
  }
  function leer() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
      if (A.AJ.cazas.some((c) => c.id === d.caza)) est.sel.caza = d.caza;
      est.mejor = Number(d.mejor) || 0;
      est.sel.normal = !!d.normal;
    } catch (err) { console.warn('Air: no se lee lo guardado', err); }
  }

  // ---------- sonido: los mp3 de Yoshi (audio/) si cargan; si no, pitidos sintetizados ----------
  let AC = null;
  const AUDIO = {};
  function cargarAudio() {
    for (const n of ['misil', 'explosion', 'bomba']) {   // los de Yoshi que valen; ametralladora, fijado e impacto van sintetizados
      const a = new Audio(); a.preload = 'auto';
      a.addEventListener('canplaythrough', () => { AUDIO[n] = a; }, { once: true });
      a.addEventListener('error', () => { AUDIO[n] = null; });
      a.src = 'audio/' + n + '.mp3';
    }
  }
  function sintetiza(f, dura, tipo, sube, vol) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const o = AC.createOscillator(), v = AC.createGain(), t = AC.currentTime;
      o.type = tipo || 'square'; o.frequency.setValueAtTime(f, t);
      if (sube) o.frequency.exponentialRampToValueAtTime(f * sube, t + dura);
      v.gain.setValueAtTime(vol || 0.1, t); v.gain.exponentialRampToValueAtTime(0.001, t + dura);
      o.connect(v).connect(AC.destination); o.start(t); o.stop(t + dura);
    } catch (err) { console.warn('Air: sin sonido', err); }
  }
  const SINTE = {
    ametralladora: () => sintetiza(900, 0.05, 'square', 0.4, 0.05),
    misil: () => sintetiza(200, 0.5, 'sawtooth', 4, 0.1),
    explosion: () => { sintetiza(90, 0.5, 'sawtooth', 0.3, 0.14); sintetiza(50, 0.6, 'square', 0.5, 0.1); },
    fijado: () => { sintetiza(1200, 0.08, 'square'); setTimeout(() => sintetiza(1500, 0.1, 'square'), 110); },
    bomba: () => sintetiza(1400, 0.6, 'sine', 0.25, 0.08),
    impacto: () => sintetiza(300, 0.08, 'square', 0.6, 0.07),
    toque: () => sintetiza(520, 0.06, 'square'),
    alarma: () => { for (let i = 0; i < 3; i++) setTimeout(() => sintetiza(660, 0.18, 'square', 0.75, 0.1), i * 220); },
    fanfarria: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => sintetiza(f, 0.2, 'square'), i * 120)),
    error: () => sintetiza(160, 0.2, 'sawtooth', 0.6, 0.08),
  };
  function sonar(n, vol) {
    const a = AUDIO[n];
    if (a) { try { const c = a.cloneNode(); c.volume = vol || 0.5; c.play().catch(() => {}); return; } catch (err) { console.warn('Air: sin audio', err); } }
    if (SINTE[n]) SINTE[n]();
  }
  function vibrar(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (err) { console.warn('Air: sin vibración', err); } }

  // ---------- eventos del dominio -> efectos ----------
  const escala = (p) => Math.max(0.3, Math.min(3, p.s * 0.15));   // tamaño de un efecto según lo cerca que pase (p.s = píxeles por metro)
  const enAire = (ev) => V.aire.pantalla(est.e, ev.pos), enTierra = (ev) => V.tierra.pantalla(est.e, ev);
  const EFECTOS = {
    disparo: () => sonar('ametralladora', 0.25),
    misil: () => sonar('misil'),
    fijado: () => sonar('fijado'),   // el FIJADO ya sale en la retícula y en la cabina
    sinMisiles: () => sonar('error'),   // el aviso sale en la cabina
    sinBombas: () => { sonar('error'); FX.cartel(tr('SIN BOMBAS'), '#ff5a3a', 0.8); },
    impacto: (ev) => { const p = enAire(ev); FX.chispas(p.x, p.y, escala(p)); sonar('impacto', 0.3); },
    derribo: (ev) => { const p = enAire(ev); FX.explosion(p.x, p.y, escala(p) * 1.4); FX.temblor = 6; sonar('explosion', 0.6); if (ev.combo > 1) FX.cartel(tr('RABIA') + ' x' + ev.combo, '#ff8a2a', 0.7); },
    explosion: (ev) => { const p = enAire(ev); FX.explosion(p.x, p.y, escala(p) * (ev.grande ? 1.8 : 1.2), 22); FX.temblor = 8; sonar('explosion'); },
    golpe: (ev) => { FX.temblor = 14; est.flash = est.t; vibrar(40); sonar('impacto'); if (est.e.fase === 'tierra') { const p = enTierra(ev); FX.chispas(p.x, p.y, 1.2, '#ff5a3a'); } },
    dano: (ev) => { if (ev.motivo === 'choque') { FX.temblor = 18; est.flash = est.t; vibrar(70); } },
    jefe: () => { FX.cartel(tr('¡SURVIVALBOT!'), '#ff5a3a', 2.2, tr('El robot de los despidos')); sonar('alarma'); },
    alturaMax: () => sonar('alarma'),
    alturaBaja: () => sonar('alarma'),
    perdida: () => sonar('alarma'),
    combustibleBajo: () => sonar('alarma'),
    estrellado: () => { FX.explosion(640, 300, 4, 50); FX.temblor = 34; est.flash = est.t; vibrar(200); sonar('explosion'); },
    premioSuelto: () => sintetiza(880, 0.1, 'triangle', 1.3),
    premio: () => { [660, 880, 1100].forEach((f, i) => setTimeout(() => sintetiza(f, 0.08, 'square'), i * 70)); vibrar(20); },
    jefeDerribado: (ev) => { const p = enAire(ev); for (let i = 0; i < 4; i++) setTimeout(() => FX.explosion(p.x + (Math.random() - 0.5) * 120, p.y + (Math.random() - 0.5) * 80, Math.max(1.5, escala(p) * 2), 28), i * 160); FX.temblor = 26; vibrar(120); sonar('explosion'); },
    despejado: () => { FX.cartel(tr('¡LOS TENEMOS!'), '#5fe05f', 2.6, tr('Piloto automático: rumbo a la base de Microblizz')); sonar('fanfarria'); },
    faseTierra: () => { V.tierra.reiniciar(); FX.cartel(tr('ATAQUE A TIERRA'), '#ffe14a', 2.4, tr('Sigue la flecha y arrasa la base')); },
    bomba: () => sonar('bomba'),
    estallido: (ev) => { const p = enTierra(ev); FX.explosion(p.x, p.y, ev.radio / 60, 26); FX.temblor = 12; vibrar(30); sonar('explosion'); },
    impactoSuelo: (ev) => { const p = enTierra(ev); FX.chispas(p.x, p.y, 1); sonar('impacto', 0.25); },
    destruido: (ev) => { const p = enTierra(ev); FX.explosion(p.x, p.y, ev.final ? 3 : 1.6, ev.final ? 40 : 18); FX.temblor = ev.final ? 30 : 8; sonar('explosion', 0.7); if (ev.final) FX.cartel(tr('¡LA TORRE HA CAÍDO!'), '#5fe05f', 2.2); else if (ev.primario) FX.cartel(tr('¡OBJETIVO DESTRUIDO!'), '#5fe05f', 1.2); },
    baseArrasada: () => { FX.cartel(tr('¡BASE ARRASADA!'), '#5fe05f', 2.2, tr('Misión cumplida: vuelta a La Madriguera')); },
    fin: (ev) => { est.record = ev.puntos > est.mejor; if (est.record) est.mejor = ev.puntos; guardar(); sonar(ev.como === 'cumplida' ? 'fanfarria' : 'error'); },
  };

  // ---------- entrada ----------
  function aLogico(ev) { const r = CV.getBoundingClientRect(); return { x: (ev.clientX - r.left) * V.W / r.width, y: (ev.clientY - r.top) * V.H / r.height }; }
  const dentro = (p, b) => Math.hypot(p.x - b.x, p.y - b.y) < b.r + 16;

  function abajo(ev) {
    ev.preventDefault();
    if (ev.pointerType === 'touch') est.tactil = true;
    const p = aLogico(ev);
    if (est.modo !== 'juego') { tocarFuera(p); return; }
    const B = UI.botones;
    if (dentro(p, B.fuego)) { est.fuego = true; B.fuego.pulsado = ev.pointerId; return; }
    if (dentro(p, B.especial)) { est.especial = true; B.especial.pulsado = ev.pointerId; return; }
    if (p.x < V.W * 0.55 && !joy.activo) Object.assign(joy, { activo: true, id: ev.pointerId, ox: p.x, oy: p.y, dx: 0, dy: 0 });
  }
  function mueve(ev) {
    if (!joy.activo || ev.pointerId !== joy.id) return;
    const p = aLogico(ev), dx = (p.x - joy.ox) / 60, dy = (p.y - joy.oy) / 60, m = Math.hypot(dx, dy);
    joy.dx = m > 1 ? dx / m : dx; joy.dy = m > 1 ? dy / m : dy;
  }
  function arriba(ev) {
    if (ev.pointerId === joy.id) Object.assign(joy, { activo: false, id: -1, dx: 0, dy: 0 });
    const B = UI.botones;
    if (B.fuego.pulsado === ev.pointerId) { B.fuego.pulsado = null; est.fuego = !!teclas[' ']; }
    if (B.especial.pulsado === ev.pointerId) { B.especial.pulsado = null; est.especial = false; }
  }

  function tocarFuera(p) {
    if (est.modo === 'titulo') { est.modo = 'hangar'; sonar('toque'); return; }
    if (est.modo === 'final') { if (est.e.finT > 1.2) { est.modo = 'hangar'; sonar('toque'); } return; }
    if (est.modo !== 'hangar') return;
    const t = UI.tocarHangar(p, A.AJ);
    if (!t) return;
    if (t.jugar) { empezar(); return; }
    if (t.palanca) est.sel.normal = !est.sel.normal; else est.sel.caza = t.caza;
    sonar('toque'); guardar();
  }

  const ESPECIAL = { m: true, x: true }, IZQ = { arrowleft: true, a: true }, DER = { arrowright: true, d: true };
  function teclaJuego(k, baja, ev) {
    if (k === ' ') { est.fuego = baja || UI.botones.fuego.pulsado != null; ev.preventDefault(); }
    if (ESPECIAL[k]) { est.especial = baja || UI.botones.especial.pulsado != null; if (baja) est.pulso = true; }   // pulso: que una pulsación corta no se pierda entre dos pasos
  }
  function teclaMenu(k) {
    if (k === ' ' || k === 'enter') { if (est.modo === 'hangar') empezar(); else tocarFuera({ x: -1, y: -1 }); return; }
    if (est.modo !== 'hangar' || !(IZQ[k] || DER[k])) return;
    const ids = A.AJ.cazas.map((c) => c.id), i = ids.indexOf(est.sel.caza), d = IZQ[k] ? -1 : 1;
    est.sel.caza = ids[(i + d + ids.length) % ids.length]; sonar('toque'); guardar();
  }
  function tecla(ev, baja) {
    const k = ev.key.toLowerCase();
    teclas[k] = baja;
    if (est.modo === 'juego') teclaJuego(k, baja, ev);
    else if (baja) teclaMenu(k);
  }

  // En el aire, la palanca hacia ti (abajo) sube el morro, como en un avión; con la opción «normal» del hangar, al revés.
  function orden() {
    const T = (a, b) => (teclas[a] || teclas[b] ? 1 : 0), invierte = est.e && est.e.fase !== 'tierra' && est.sel.normal ? -1 : 1;
    const mx = joy.dx + T('arrowright', 'd') - T('arrowleft', 'a'), my = (joy.dy + T('arrowdown', 's') - T('arrowup', 'w')) * invierte;
    const especial = est.especial || !!est.pulso;
    est.pulso = false;
    return { mx: Math.max(-1, Math.min(1, mx)), my: Math.max(-1, Math.min(1, my)), fuego: est.fuego, especial };
  }

  // ---------- misión ----------
  function empezar() {
    est.e = A.nuevaMision(A.AJ, { caza: est.sel.caza });
    Object.assign(est, { modo: 'juego', record: false, fuego: false, especial: false, acum: 0 });
    FX.limpiar(); V.aire.reiniciar(); V.tierra.reiniciar(); A.cabina.reiniciar();
    guardar(); sonar('toque');
    FX.cartel(tr('DESPEJA EL CIELO'), '#ffe14a', 2, tr('Derriba a la patrulla de Microblizz'));
  }

  function simular(dt) {
    const e = est.e;
    A.paso(e, dt, orden(), Math.random);
    for (const ev of e.eventos) {
      if (EFECTOS[ev.tipo]) EFECTOS[ev.tipo](ev);
      V.aire.evento(ev); V.tierra.evento(ev); A.cabina.evento(ev);
    }
    if (e.fin && e.finT > 0.9 && est.modo === 'juego') est.modo = 'final';
  }

  function avanzar(dt) {
    est.acum += dt;
    while (est.acum >= PASO) { simular(PASO); est.acum -= PASO; }
  }

  function pintarMision(dt) {
    const e = est.e;
    if (FX.temblor > 0) G.translate((Math.random() - 0.5) * FX.temblor, (Math.random() - 0.5) * FX.temblor);
    if (e.fase === 'tierra') V.tierra.dibujar(G, e, dt, est.t); else V.aire.dibujar(G, e, dt, est.t);
    if (est.t - est.flash < 0.18) { G.fillStyle = 'rgba(255,60,40,' + (0.45 * (1 - (est.t - est.flash) / 0.18)) + ')'; G.fillRect(-40, -40, 1360, 800); }
    UI.hud(G, e, V.img['r-' + e.caza.id]);
    FX.dibujarCarteles(G, UI.texto);
    if (est.modo === 'juego') UI.mandos(G, joy, e, est.tactil);
  }

  function fotograma(ahora) {
    const dt = Math.min(0.05, (ahora - (est.ultimo || ahora)) / 1000);
    est.ultimo = ahora; est.t += dt;
    const k = CV.width / V.W;
    G.setTransform(k, 0, 0, k, 0, 0);
    G.fillStyle = '#0b1020'; G.fillRect(0, 0, V.W, V.H);
    if (innerHeight > innerWidth * 1.1) { UI.girar(G); requestAnimationFrame(fotograma); return; }
    FX.paso(dt);
    if (est.modo === 'juego') { avanzar(dt); pintarMision(dt); }
    else if (est.modo === 'final') { UI.final(G, est.e, est.t, est.record, V.img); }
    else if (est.modo === 'hangar') UI.hangar(G, A.AJ, est.sel, V.img, est.t, est.mejor);
    else UI.titulo(G, est.t, V.img);
    requestAnimationFrame(fotograma);
  }

  function imagenes() {
    const n = ['cielo', 'hangar', 'panel-cabina', 'boton-fuego', 'boton-misil', 'arbol', 'matorral', 'dron-becario', 'bombardero-caja', 'jefe-survivalbot'];
    for (const c of A.AJ.cazas) n.push('cenital-' + c.id, 'hangar-' + c.id, 'r-' + c.id);
    for (const o of Object.keys(A.AJ.tierra.objetivos)) n.push('suelo-' + o);
    return n;
  }
  V.cargar = function (nombres) {
    for (const n of nombres) {
      const im = new Image();
      im.onload = () => { V.img[n] = im; };
      im.src = 'img/' + n + (/^(cielo|hangar|panel-cabina)$/.test(n) ? '.jpg' : '.png');
    }
  };

  async function arranca() {
    ajusta(); leer();
    V.cargar(imagenes()); cargarAudio();
    try { await Promise.race([document.fonts.load("12px 'Press Start 2P'"), new Promise((r) => setTimeout(r, 2000))]); } catch (err) { console.warn('Air: sin letra propia', err); }
    document.getElementById('carga').hidden = true;
    CV.addEventListener('pointerdown', abajo); CV.addEventListener('pointermove', mueve);
    addEventListener('pointerup', arriba); addEventListener('pointercancel', arriba);
    addEventListener('keydown', (ev) => tecla(ev, true)); addEventListener('keyup', (ev) => tecla(ev, false));
    addEventListener('resize', ajusta);
    requestAnimationFrame(fotograma);
  }
  arranca();
})(AIR);
