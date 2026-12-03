// Fans Of · paquete games/wings/paquetes/juego.js (construir, ADR 276): 26 archivos; la tabla de líneas va en games/wings/paquetes/juego.js.lineas.json
// Fans of Wings · Misión (dominio, sin DOM ni reloj ni azar propio): el estado de una misión en dos fases (aire y tierra), el escudo,
// el combustible, los puntos, el combo de RABIA, la transición (piloto automático) y el final (cumplida o fallida, y por qué). Las reglas de cada fase están en
// aire.js y tierra.js (la misión lleva sus fases: si no trae la de tierra, acaba al despejar el cielo); principal.js llama a paso() 60 veces por segundo y convierte e.eventos en efectos y sonidos.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const TRANSICION = 2.6;   // segundos de «cielo despejado» antes de bajar a la base

  A.nuevaMision = function (AJ, { caza = 'bunny', fases = AJ.fases } = {}) {
    const c = AJ.cazas.find((q) => q.id === caza) || AJ.cazas[0];
    return {
      aj: AJ, caza: c, fases, fase: 'aire', t: 0, escudo: c.escudo, misiles: c.misiles, bombas: c.bombas, puntos: 0, combustible: AJ.combustible.max, finMotivo: null,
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
    if (!e.fases.includes('tierra')) { A.terminar(e, 'cumplida', 'cieloDespejado'); return; }   // misión solo de aire: acaba al despejar el cielo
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

  // El bonus por acabar rápido: entero hasta `hasta` segundos y después baja cada segundo, hasta cero.
  A.bonusTiempo = function (AJ, t) {
    const T = AJ.puntos.tiempo;
    return Math.max(0, Math.round(T.max - Math.max(0, t - T.hasta) * T.pierde));
  };

  // El rango de una misión por sus puntos (solo si se cumplió; fallida, siempre el más bajo) y lo que falta para el siguiente.
  A.rango = function (AJ, puntos, como) {
    const R = AJ.rangos, i = como === 'cumplida' ? R.findIndex((r) => puntos >= r[1]) : R.length - 1;
    return { letra: R[i][0], siguiente: i > 0 ? R[i - 1][0] : null, faltan: i > 0 ? Math.max(0, R[i - 1][1] - puntos) : 0 };
  };

  A.terminar = function (e, como, motivo) {
    if (e.fin) return;
    e.finMotivo = motivo || null;
    const P = e.aj.puntos, precision = e.disparos ? e.aciertos / e.disparos : 0, bien = como === 'cumplida';
    const bonus = bien ? Math.round(e.escudo * P.escudoRestante + precision * P.precision) : 0;
    const bonusTiempo = bien ? A.bonusTiempo(e.aj, e.t) : 0;
    e.puntos += bonus + bonusTiempo;
    Object.assign(e, { fin: como, finT: 0, bonus, bonusTiempo, precision, rango: A.rango(e.aj, e.puntos, como) });
    e.eventos.push({ tipo: 'fin', como, motivo: e.finMotivo, puntos: e.puntos, bonus, rango: e.rango.letra });
  };

  A.util = {
    limita: (v, min, max) => Math.max(min, Math.min(max, v)),
    dist: (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    // acercar v a objetivo con una respuesta suave (k por segundo)
    acerca: (v, objetivo, k, dt) => v + (objetivo - v) * Math.min(1, k * dt),
  };
})(WINGS);

;
// Fans of Wings · Vuelo (dominio, sin DOM ni reloj): vectores 3D y cómo vuela el caza en la fase aérea, como el original. El caza
// tiene posición (x este, y altura, z norte, en metros) y tres ejes: f (hacia donde apunta el morro), u (su techo) y r (su ala
// derecha). La palanca a los lados lo alabea (y, inclinado, vira solo); arriba o abajo lo cabecea, así que se puede rizar el rizo y
// volar boca abajo. Sube y pierde velocidad, pica y la gana; arriba del todo o muy lento entra en pérdida (el morro cae); si toca
// el suelo, se estrella. camara() pasa un punto del mundo a lo que ve el piloto, para el dominio (fijar blancos) y la vista.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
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
    r: { x: 1, y: 0, z: 0 }, vel: AJ.aire.vuelo.vel * caza.vel, avisoT: 0, turbo: 1, conTurbo: false, conFreno: false });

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

  // Un paso de vuelo con la orden { mx, my, turbo, freno } (mx y my de −1 a 1; my > 0 = tirar de la palanca = morro arriba).
  // Devuelve los avisos del paso.
  VU.paso = function (j, dt, o, AJ, caza) {
    const P = AJ.aire.vuelo, k = Math.sqrt(caza.vel), mx = limita(o.mx || 0, -1, 1), my = limita(o.my || 0, -1, 1);
    alabear(j, mx * P.alabeo * k * dt);
    if (Math.abs(mx) < 0.1) nivelar(j, P, dt);
    cabecear(j, my * P.cabeceo * k * dt);
    virar(j, -j.r.y * P.viraje * dt);   // inclinado, vira solo hacia el ala que baja
    gases(j, o, AJ.aire, dt);
    acelerar(j, AJ.aire, caza, dt);
    j.pos = V3.suma(j.pos, V3.escala(j.f, j.vel * dt));
    ortonormal(j);
    return limites(j, P, dt, caza);
  };

  // Sin tocar los lados, el caza vuelve poco a poco a nivel (salvo boca abajo o muy inclinado: ahí manda el piloto).
  function nivelar(j, P, dt) { const a = VU.alabeo(j); if (Math.abs(a) < 1.2) alabear(j, -a * Math.min(1, P.nivelar * dt)); }

  // El turbo gasta su medidor (de 1 a 0) mientras se pulsa y queda algo; al soltarlo se llena solo. El freno no gasta nada y
  // no vale a la vez que el turbo.
  function gases(j, o, AI, dt) {
    const T = AI.turbo;
    j.conTurbo = !!o.turbo && j.turbo > 0;
    j.conFreno = !!o.freno && !j.conTurbo;
    if (j.conTurbo) j.turbo = Math.max(0, j.turbo - dt / T.dura);
    else if (!o.turbo) j.turbo = Math.min(1, j.turbo + dt / T.recarga);
  }

  // La velocidad va hacia la de crucero (el doble con turbo, menos con freno, nunca tan baja que entre en pérdida); picar la sube
  // y subir la baja. Al acabarse el turbo, lo que sobra del tope se pierde poco a poco, sin frenazo.
  function acelerar(j, AI, caza, dt) {
    const P = AI.vuelo, T = AI.turbo, F = AI.freno, crucero = P.vel * caza.vel;
    const frenado = caza.flota ? 0 : Math.max(P.velMin * 1.1, crucero * F.factor);   // el caza que flota se para del todo
    const quiere = j.conTurbo ? crucero * T.factor : j.conFreno ? frenado : crucero;
    const respuesta = j.conTurbo ? T.respuesta : j.conFreno ? F.respuesta : 0.5;
    const tope = P.velMax * caza.vel * (j.conTurbo ? T.factor : 1);
    let v = j.vel + (-j.f.y * P.gravedad + (quiere - j.vel) * respuesta) * dt;
    if (v > tope) v = Math.max(tope, Math.min(v, j.vel - T.suelta * dt));
    j.vel = Math.max(caza.flota ? 0 : P.velMin * 0.8, v);
  }

  function limites(j, P, dt, caza) {
    const avisos = [];
    j.avisoT -= dt;
    if (j.pos.y <= 0) { j.pos.y = 0; return ['estrellado']; }
    if (j.pos.y > P.altMax) { j.pos.y = P.altMax; caerMorro(j, P.perdida * dt); avisos.push('alturaMax'); }
    else if (j.vel < P.velMin && !caza.flota) { caerMorro(j, P.perdida * dt); avisos.push('perdida'); }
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
})(WINGS);

;
// Fans of Wings · El aire (dominio): el combate aéreo en 3D de verdad (el vuelo está en vuelo.js). Pocos enemigos a la vez salen a
// lo lejos, por delante o a los lados: te persiguen, te disparan adonde vas a estar (hay que maniobrar para esquivar), te pasan y
// vuelven. Ametralladora por delante del morro, retícula que fija al que tienes centrado y misiles que lo persiguen. Al caer,
// algunos sueltan un premio en paracaídas (misiles, bombas, reparación o combustible) que viene hacia ti si pasas cerca. Con los
// derribos de la misión llega SurvivalBot; al caer él, cielo despejado y piloto automático hacia la base.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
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
})(WINGS);

;
// Fans of Wings · La tierra (dominio): la fase de ataque a la base de Microblizz, en vista isométrica como el original. El caza
// vuela libre por un mapa grande sin pararse (es un reactor): vira hacia donde empujas la palanca y rebota en los bordes.
// Ametralladora hacia donde apunta el morro y bombas que caen un poco por delante y estallan al rato. Oficinas, servidores y la
// Torre del CEO son los objetivos primarios (la flecha del HUD señala el más cercano); torretas y tanques disparan si te acercas.
// Destruir todos los primarios cumple la misión.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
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
})(WINGS);

;
// Fans of Wings · El plano de Barcelona (dominio, sin dibujo ni DOM): el trozo de ciudad del boceto de la tarea #99 (Eixample con la
// Sagrada Família, Glòries, Poblenou, la Vila Olímpica y la costa con el Port Olímpic), a tamaño real y en metros. Trabaja en
// coordenadas «de plano»: a a lo largo de la costa (hacia el Besòs) y b del monte hacia el mar, con la Torre Glòries en (0, 0); la
// trama de Cerdà va alineada con esos ejes (girada 45 grados respecto al norte). Los sitios salen de sus coordenadas reales
// (docs/guia/juegos/wings/BARCELONA.md dice de dónde) y las alturas de los barrios son aproximadas. aDibujo() lo pasa al mundo.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  // La referencia es la Torre Glòries. Metros por grado a la latitud de Barcelona (41,4 grados).
  const REF = Object.freeze({ lat: 41.40333, lon: 2.18944 }), M_LAT = 111050, M_LON = 83502, R2 = Math.SQRT1_2;
  const aPlano = (lat, lon) => {
    const x = (lon - REF.lon) * M_LON, y = (lat - REF.lat) * M_LAT;   // x este, y norte
    return Object.freeze({ a: (x + y) * R2, b: (x - y) * R2 });
  };

  // Los sitios con sus coordenadas reales (grados) y su altura (metros).
  const SITIOS = Object.freeze({
    torreGlories: { lat: 41.40333, lon: 2.18944, alto: 144 },
    sagrada: { lat: 41.40363, lon: 2.174356, alto: 172.5 },
    arts: { lat: 41.38667, lon: 2.19611, alto: 154 },
    mapfre: { lat: 41.38778, lon: 2.19750, alto: 154 },
    glories: { lat: 41.401958, lon: 2.186117 },      // la plaza
    verdaguer: { lat: 41.399139, lon: 2.16992 },     // Diagonal con Passeig de Sant Joan
    sagrera: { lat: 41.4229333, lon: 2.1869139 },    // la Meridiana en La Sagrera
    tibidabo: { lat: 41.4225, lon: 2.11861, alto: 512 },                       // la cima de Collserola
    torreCollserola: { lat: 41.41722, lon: 2.11417, alto: 288, base: 445 },    // sobre el turó de Vilana
    montjuic: { lat: 41.36342, lon: 2.16617, alto: 173 },                      // el castillo, en la cima
  });
  const P = Object.fromEntries(Object.entries(SITIOS).map(([k, s]) => [k, aPlano(s.lat, s.lon)]));

  // La trama: manzanas de 113,3 m con calles de 20 m (paso 133,3) y chaflanes de 15 m. Calle de la Marina en a = −820 y Gran Via
  // en b = −180; así la manzana (0, 0) es la de la Sagrada Família.
  const PASO = 400 / 3, CALLE = 20, MANZANA = PASO - CALLE, CHAFLAN = 15, MARINA = -820, GRAN_VIA = -180;
  const centro = (i, k) => ({ a: MARINA - PASO / 2 + i * PASO, b: GRAN_VIA - 5 * PASO - PASO / 2 + k * PASO });
  const TRAMA = Object.freeze({ i0: -9, i1: 15, k0: -6, k1: 18 });   // las manzanas del trozo

  // Las avenidas: rectas que pasan por Glòries con la dirección que dan los sitios reales; ancho total en metros.
  const dir = (p, q) => { const da = q.a - p.a, db = q.b - p.b, l = Math.hypot(da, db); return { a: da / l, b: db / l }; };
  const AVENIDAS = Object.freeze([
    { nombre: 'Diagonal', p: P.glories, d: dir(P.verdaguer, P.glories), ancho: 50 },
    { nombre: 'Meridiana', p: P.glories, d: dir(P.glories, P.sagrera), ancho: 50 },
    { nombre: 'Gran Via', p: { a: 0, b: GRAN_VIA }, d: { a: 1, b: 0 }, ancho: 24 },
  ]);
  const distRecta = (av, a, b) => Math.abs((a - av.p.a) * av.d.b - (b - av.p.b) * av.d.a);
  const enAvenida = (a, b, margen) => AVENIDAS.find((av) => distRecta(av, a, b) < av.ancho / 2 + (margen || 0)) || null;

  // La costa: playa recta (b de 1740 a 1790) con espigones cada 380 m y el Port Olímpic sobresaliendo delante de las dos torres.
  const COSTA = Object.freeze({ paseo: 1680, playa: 1740, mar: 1790, puerto: { a0: -720, a1: -300, b1: 2140 }, espigon: { cada: 380, largo: 130, ancho: 18 } });
  const RONDA = 1600;   // la Ronda del Litoral: entre las últimas manzanas y el paseo

  // Zonas aproximadas: el Eixample monte arriba de Gran Via (y al sur del Fort Pienc), Poblenou al otro lado, la Vila Olímpica y la
  // Ciutadella junto al mar, las plazas que no llevan edificios (Gaudí y Sagrada Família, a los lados del templo) y Glòries.
  const CIUTADELLA = { a0: -1612, a1: -1012, b0: 843, b1: 1323 };
  function zona(i, k) {
    const c = centro(i, k);
    if (i === 0 && k === 0) return 'templo';
    if ((i === 1 || i === -1) && k === 0) return 'plaza';
    if (Math.hypot(c.a - P.glories.a, c.b - P.glories.b) < 170) return 'plaza';
    if (c.b + MANZANA / 2 > RONDA) return 'ronda';
    if (c.a > CIUTADELLA.a0 && c.a < CIUTADELLA.a1 && c.b > CIUTADELLA.b0 && c.b < CIUTADELLA.b1) return 'parque';
    if (c.a > -1000 && c.a < -250 && c.b > 1050) return 'vila';
    if (c.b < GRAN_VIA || (c.a < -1150 && c.b < 450)) return 'eixample';
    return 'poblenou';
  }

  // Azar fijo por manzana (siempre sale la misma ciudad).
  function azar(i, k, s) {
    let h = Math.imul(i + 1000, 73856093) ^ Math.imul(k + 1000, 19349663) ^ Math.imul(s + 7, 83492791);
    return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  }

  const PISO = 3.4;
  // Alto de un edificio por zona: plantas al azar (de min a max) más el remate.
  const PLANTAS = { eixample: [6, 8], vila: [6, 9], poblenou: [3, 6] };
  const alto = (z, rnd) => { const [lo, hi] = PLANTAS[z]; return (lo + Math.floor(rnd() * (hi - lo + 1))) * PISO + 1.2; };

  // La esquina de una manzana con su chaflán: un cuadrado de lado `fondo` sin el pico de fuera (cinco puntos).
  function esquina(c, sa, sb, fondo) {
    const H = MANZANA / 2, oa = c.a + sa * H, ob = c.b + sb * H, ia = oa - sa * fondo, ib = ob - sb * fondo, L = CHAFLAN * R2;
    return [[ia, ib], [oa, ib], [oa, ob - sb * L], [oa - sa * L, ob], [ia, ob]];
  }
  const rect = (a0, b0, a1, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
  // Un lado de la manzana entre sus dos esquinas, partido en solares de 12 a 24 m.
  function lado(c, eje, s, fondo, rnd, fuera) {
    const H = MANZANA / 2, desde = -H + fondo, hasta = H - fondo, out = [];
    for (let p = desde; p < hasta - 1;) {
      const w = Math.min(hasta - p, 12 + rnd() * 12), q = hasta - (p + w) < 8 ? hasta : p + w;
      const borde = s * H, dentro = s * (H - fondo);
      out.push(eje === 'a' ? rect(c.a + p, c.b + Math.min(borde, dentro), c.a + q, c.b + Math.max(borde, dentro))
        : rect(c.a + Math.min(borde, dentro), c.b + p, c.a + Math.max(borde, dentro), c.b + q));
      p = q;
    }
    return out.filter((pts) => !fuera(pts));
  }
  const media = (pts) => pts.reduce((m, p) => [m[0] + p[0] / pts.length, m[1] + p[1] / pts.length], [0, 0]);

  // Lo que se quita: solares encima de una avenida, de la Torre Glòries o del puerto.
  function fuera(pts) {
    const [a, b] = media(pts);
    return !!enAvenida(a, b, 9) || Math.hypot(a - P.torreGlories.a, b - P.torreGlories.b) < 45;
  }

  // Los edificios de una manzana: { pts (polígono convexo en a, b), alto, tipo: piso | nave | torre | patio, color 0..7 }.
  function edificios(i, k) {
    const z = zona(i, k), c = centro(i, k), rnd = azar(i, k, 1), out = [];
    if (z === 'templo' || z === 'plaza' || z === 'parque' || z === 'ronda') return out;
    const pon = (pts, h, tipo) => { if (!fuera(pts)) out.push({ pts, alto: h, tipo, color: Math.floor(rnd() * 8) }); };
    if (z === 'poblenou' && rnd() < 0.35) {   // una nave industrial que ocupa casi toda la manzana
      const H = MANZANA / 2 - 3;
      pon(rect(c.a - H, c.b - H, c.a + H, c.b + H), 7 + rnd() * 6, 'nave');
      return out;
    }
    const fondo = z === 'vila' ? 18 : 24;
    for (const [sa, sb] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) pon(esquina(c, sa, sb, fondo), alto(z, rnd), 'piso');
    for (const [eje, s] of [['a', 1], ['a', -1], ['b', 1], ['b', -1]]) for (const pts of lado(c, eje, s, fondo, rnd, fuera)) out.push({ pts, alto: alto(z, rnd), tipo: 'piso', color: Math.floor(rnd() * 8) });
    const hueco = MANZANA / 2 - fondo - 4;
    if (z === 'poblenou' && rnd() < 0.3) pon(rect(c.a - 15, c.b - 15, c.a + 15, c.b + 15), 40 + Math.floor(rnd() * 14) * PISO, 'torre');   // las torres del 22@
    else if (z === 'eixample' && rnd() < 0.55) pon(rect(c.a - hueco, c.b - hueco, c.a + hueco, c.b + hueco), 4.5, 'patio');   // los bajos del interior
    return out;
  }

  // Lo lejano (sin solares, un bloque por manzana): la trama sigue hasta el pie de Collserola y a los dos lados del trozo.
  const TRAMA_LEJOS = Object.freeze({ i0: -20, i1: 28, k0: -30, k1: 18 });
  const enTrozo = (i, k) => i >= TRAMA.i0 && i <= TRAMA.i1 && k >= TRAMA.k0 && k <= TRAMA.k1;
  // Los cerros, en terrazas: la sierra de Collserola (una fila paralela a la costa con el Tibidabo como cima) y Montjuïc.
  // Las alturas de los cerros de la sierra que no son el Tibidabo son aproximadas.
  function cerros() {
    const lista = [{ nombre: 'montjuic', a: P.montjuic.a, b: P.montjuic.b, radio: 1000, alto: SITIOS.montjuic.alto }];
    for (let a = -8200; a <= 3400; a += 700) {
      const r = azar(Math.round(a / 700), 99, 3);
      lista.push({ nombre: 'collserola', a: a + r() * 200, b: P.tibidabo.b + 200 - r() * 500, radio: 700 + r() * 300, alto: 300 + r() * 160 });
    }
    lista.push({ nombre: 'tibidabo', a: P.tibidabo.a, b: P.tibidabo.b, radio: 950, alto: SITIOS.tibidabo.alto });
    lista.push({ nombre: 'vilana', a: P.torreCollserola.a, b: P.torreCollserola.b, radio: 600, alto: SITIOS.torreCollserola.base });
    return lista;
  }
  const CERROS = Object.freeze(cerros());
  // ¿Lleva bloque de ciudad esta manzana lejana? No si está en el trozo, en el mar, bajo un cerro o encima de una avenida.
  function hayLejos(i, k) {
    if (enTrozo(i, k)) return false;
    const c = centro(i, k);
    if (c.b + MANZANA / 2 > RONDA || c.b < P.tibidabo.b + 1300 || enAvenida(c.a, c.b, 30)) return false;
    return !CERROS.some((q) => Math.hypot(c.a - q.a, c.b - q.b) < q.radio + 40);
  }

  // Del plano al mundo: el caza empieza (en el origen del dominio) en el mar, delante del Port Olímpic, mirando a la ciudad (norte).
  const SALIDA = Object.freeze({ a: -500, b: 2700 });
  const aDibujo = (a, b) => [a - SALIDA.a, b - SALIDA.b];   // [x, z] de dibujo (la z de dibujo es el sur)
  const aDominio = (a, b) => ({ x: a - SALIDA.a, z: SALIDA.b - b });

  A.barcelona = Object.freeze({ REF, SITIOS, P, aPlano, PASO, CALLE, MANZANA, CHAFLAN, MARINA, GRAN_VIA, TRAMA, centro, AVENIDAS, enAvenida,
    COSTA, RONDA, CIUTADELLA, zona, edificios, media, PISO, TRAMA_LEJOS, enTrozo, CERROS, hayLejos, SALIDA, aDibujo, aDominio });
})(WINGS);

;
// Fans of Wings · Motor de dibujo 3D (WebGL, sin librerías): vectores y matrices, el programa que pinta las mallas con niebla,
// las mallas de «lonchas apiladas» (una rejilla de cubitos donde cada piso es una loncha y solo se dibujan las caras que dan al
// aire) y un lote para lo que cambia en cada imagen (balas, humo, explosiones, estelas). Las coordenadas de dibujo son las del
// dominio con el norte hacia −Z: GL.R(p) convierte un punto {x, y, z} del dominio.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const GL = A.gl = { gl: null, W: 0, H: 0 };
  let gl = null;

  const V = GL.V = {
    suma: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    resta: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    por: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    cruz: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    largo: (a) => Math.hypot(a[0], a[1], a[2]),
    norma: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    mezcla: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
    dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
  };
  GL.R = (p) => [p.x, p.y, -p.z];

  const M = GL.M = {
    mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      return o;
    },
    varias(...ms) { return ms.reduce((a, b) => M.mul(a, b)); },
    T: (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]),
    S: (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]),
    RY(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); },
    persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
    // La cámara: desde `e` mirando a `t`. Devuelve la matriz y sus tres ejes (s derecha, u arriba, f al frente).
    mira(e, t, arriba) {
      const f = V.norma(V.resta(t, e)), s = V.norma(V.cruz(f, arriba)), u = V.cruz(s, f);
      const m = new Float32Array([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0,
        -(s[0] * e[0] + s[1] * e[1] + s[2] * e[2]), -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]), f[0] * e[0] + f[1] * e[1] + f[2] * e[2], 1]);
      return { m, s, u, f };
    },
    // Un objeto colocado en `p` con sus ejes (derecha, arriba, frente), todo en coordenadas de dibujo; el morro del modelo mira a −Z.
    ejes(p, r, u, f, k) {
      const e = k || 1;
      return new Float32Array([r[0] * e, r[1] * e, r[2] * e, 0, u[0] * e, u[1] * e, u[2] * e, 0, -f[0] * e, -f[1] * e, -f[2] * e, 0, p[0], p[1], p[2], 1]);
    },
    punto: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]],
  };

  GL.hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  GL.tono = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

  // Azar con semilla y ruido suave (para que el mundo salga siempre igual).
  GL.azar = function (sem) {
    let a = sem >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  const h2 = GL.h2 = function (i, j, s) { let h = (i * 73856093) ^ (j * 19349663) ^ (s * 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  GL.ruido = function (x, y, s) {
    const i = Math.floor(x), j = Math.floor(y); let fx = x - i, fy = y - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = h2(i, j, s), b = h2(i + 1, j, s), c = h2(i, j + 1, s), d = h2(i + 1, j + 1, s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };

  // ---------- programas ----------
  // La bruma es de cada ambiente (GL.ambiente): de día, azul claro; al atardecer de Barcelona, anaranjada.
  GL.NIEBLA = 'uniform vec3 uBruma; float niebla(float d){ return floor(smoothstep(3000.0,9500.0,d)*12.0)/12.0; }';
  // El ambiente: color de la bruma y del cielo alto, tinte del mar, de las nubes y de todo lo que se pinta con mallas, y dónde
  // está el sol (un vector hacia él, o null si no se ve). GL.ponAmbiente(nombre) lo cambia.
  const AMBIENTES = {
    dia: { bruma: [0.78, 0.90, 0.98], cielo: [0.30, 0.57, 0.93], mar: [1, 1, 1], nubes: [1.3, 1.3, 1.32], tinte: [1, 1, 1], sol: null },
    atardecer: { bruma: [0.99, 0.70, 0.50], cielo: [0.20, 0.27, 0.56], mar: [0.62, 0.60, 0.82], nubes: [1.45, 1.0, 0.85], tinte: [1.08, 0.93, 0.82], sol: [-0.33, 0.12, -0.94] },
  };
  GL.ambiente = AMBIENTES.dia;
  GL.ponAmbiente = (nombre) => { GL.ambiente = AMBIENTES[nombre] || AMBIENTES.dia; };
  GL.programa = function (vs, fs) {
    const p = gl.createProgram();
    for (const [tipo, codigo] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(tipo); gl.shaderSource(sh, codigo); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error('Wings: programa de dibujo: ' + gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Wings: programa de dibujo: ' + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const nombre = gl.getActiveUniform(p, i).name; u[nombre] = gl.getUniformLocation(p, nombre); }
    return { p, u };
  };

  let pMalla = null, aPos = 0, aCol = 0;
  GL.iniciar = function (lienzo) {
    gl = GL.gl = lienzo.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    GL.alta = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0 ? 'highp' : 'mediump';
    pMalla = GL.programa(
      'attribute vec3 aPos; attribute vec3 aCol; uniform mat4 uM,uVP; uniform vec3 uOjo; varying vec3 vCol; varying float vD;' +
      'void main(){ vec4 w=uM*vec4(aPos,1.0); vD=distance(w.xyz,uOjo); vCol=aCol; gl_Position=uVP*w; }',
      'precision ' + GL.alta + ' float; varying vec3 vCol; varying float vD; uniform vec3 uTinte; uniform float uSombra,uNiebla;' + GL.NIEBLA +
      'void main(){ vec3 c = uSombra>0.5 ? vec3(0.07,0.31,0.64) : min(vCol*uTinte,vec3(1.0)); gl_FragColor=vec4(mix(c,uBruma,niebla(vD)*uNiebla),1.0); }');
    aPos = gl.getAttribLocation(pMalla.p, 'aPos'); aCol = gl.getAttribLocation(pMalla.p, 'aCol');
    gl.disable(gl.CULL_FACE);
    return true;
  };
  GL.medida = function (w, h) { GL.W = w; GL.H = h; gl.canvas.width = w; gl.canvas.height = h; gl.viewport(0, 0, w, h); };

  // Empieza a pintar mallas con esta cámara. Después: GL.malla(...) las veces que haga falta.
  GL.empiezaMallas = function (VP, ojo) {
    gl.useProgram(pMalla.p); gl.enableVertexAttribArray(aPos); gl.enableVertexAttribArray(aCol);
    gl.uniformMatrix4fv(pMalla.u.uVP, false, VP); gl.uniform3fv(pMalla.u.uOjo, ojo); gl.uniform3fv(pMalla.u.uBruma, GL.ambiente.bruma);
    GL.tinte(1, 1, 1); gl.uniform1f(pMalla.u.uNiebla, 1);
  };
  GL.tinte = (r, g, b) => { const t = GL.ambiente.tinte; gl.uniform3f(pMalla.u.uTinte, r * t[0], g * t[1], b * t[2]); };
  GL.conNiebla = (si) => gl.uniform1f(pMalla.u.uNiebla, si ? 1 : 0);
  function atributos() { gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(aCol, 3, gl.FLOAT, false, 24, 12); }
  GL.malla = function (m, matriz, sombra) {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); atributos();
    gl.uniformMatrix4fv(pMalla.u.uM, false, matriz); gl.uniform1f(pMalla.u.uSombra, sombra ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, m.n);
  };

  // ---------- mallas ----------
  // Una malla en construcción: caras de cuatro esquinas con un color y un brillo (k).
  class Malla {
    constructor() { this.d = []; }
    cara(a, b, c, d, col, k) {
      const r = col[0] * k, g = col[1] * k, bl = col[2] * k, D = this.d;
      D.push(a[0], a[1], a[2], r, g, bl, b[0], b[1], b[2], r, g, bl, c[0], c[1], c[2], r, g, bl, a[0], a[1], a[2], r, g, bl, c[0], c[1], c[2], r, g, bl, d[0], d[1], d[2], r, g, bl);
    }
    subir() {
      const buf = gl.createBuffer(), n = this.d.length / 6;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.d), gl.STATIC_DRAW);
      this.d = null;
      return { buf, n };
    }
  }
  GL.Malla = Malla;

  // El brillo de cada cara de un cubito: [arriba, abajo, este, oeste, sur, norte].
  const BRILLO = [1, 0.58, 0.86, 0.68, 0.76, 0.92];
  function carasDeCubito(m, hay, x, y, z, c, caja) {
    const [x0, x1, y0, y1, z0, z1] = caja, k = (y & 1) ? 0.965 : 1;   // las lonchas se alternan un pelín para que se note el apilado
    if (!hay(x, y + 1, z)) m.cara([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], c, BRILLO[0] * k);
    if (!hay(x, y - 1, z)) m.cara([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], c, BRILLO[1] * k);
    if (!hay(x + 1, y, z)) m.cara([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], c, BRILLO[2] * k);
    if (!hay(x - 1, y, z)) m.cara([x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], c, BRILLO[3] * k);
    if (!hay(x, y, z + 1)) m.cara([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], c, BRILLO[4] * k);
    if (!hay(x, y, z - 1)) m.cara([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], c, BRILLO[5] * k);
  }
  // Rejilla de nx·ny·nz cubitos de tamaño `vox` [ancho, alto, largo], centrada en X y Z, con el piso 0 en la altura `dy`.
  // color(x, y, z) devuelve [r, g, b] o null si ahí no hay nada.
  GL.cubitos = function (nx, ny, nz, { vox = [1, 1, 1], dy = 0, color }) {
    const R = new Array(nx * ny * nz), id = (x, y, z) => x + nx * (y + ny * z);
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) R[id(x, y, z)] = color(x, y, z);
    const hay = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < nx && y < ny && z < nz && !!R[id(x, y, z)], m = new Malla();
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const c = R[id(x, y, z)];
      if (!c) continue;
      const x0 = (x - nx / 2) * vox[0], y0 = y * vox[1] + dy, z0 = (z - nz / 2) * vox[2];
      carasDeCubito(m, hay, x, y, z, c, [x0, x0 + vox[0], y0, y0 + vox[1], z0, z0 + vox[2]]);
    }
    return m.subir();
  };

  // ---------- lote: lo que cambia en cada imagen ----------
  const lote = { d: [], buf: null };
  const CUBO = [   // las seis caras de un cubo de lado 1 centrado, con su brillo
    [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1], 1], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], 0.58],
    [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1], 0.86], [[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1], 0.68],
    [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], 0.76], [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], 0.92]];
  GL.cubo = function (c, lado, col, liso) {   // liso: todas las caras con el mismo brillo (para lo que da luz, como el fuego)
    const h = lado / 2, D = lote.d;
    for (const [a, b, e, f, brillo] of CUBO) { const k = liso ? 1 : brillo; for (const v of [a, b, e, a, e, f]) D.push(c[0] + v[0] * h, c[1] + v[1] * h, c[2] + v[2] * h, col[0] * k, col[1] * k, col[2] * k); }
  };
  GL.cuadro = function (a, b, c, d, col) { for (const v of [a, b, c, a, c, d]) lote.d.push(v[0], v[1], v[2], col[0], col[1], col[2]); };
  // Pinta lo acumulado. Con `alfa` (0 a 1) lo pinta translúcido y sin tapar lo que venga después (el fuego de los reactores).
  GL.pintaLote = function (alfa) {
    if (!lote.d.length) return;
    lote.buf = lote.buf || gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, lote.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lote.d), gl.DYNAMIC_DRAW); atributos();
    gl.uniformMatrix4fv(pMalla.u.uM, false, M.T(0, 0, 0)); gl.uniform1f(pMalla.u.uSombra, 0);
    if (alfa) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, alfa); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); gl.depthMask(false); }
    gl.drawArrays(gl.TRIANGLES, 0, lote.d.length / 6);
    if (alfa) { gl.disable(gl.BLEND); gl.depthMask(true); }
    lote.d = [];
  };
})(WINGS);

;
// Fans of Wings · Maquetas: las piezas con las que se montan los aviones chibi (fuselaje, cabina, cuerpo plano, alas, derivas,
// motores, misiles, hélices…). Cada pieza es una función que, dado un punto (medido en «unidades» desde el eje del avión, con el
// morro en z = 0), dice qué parte toca o null. Un avión es una lista de piezas por orden de prioridad más unos retoques de pintura;
// cortar() lo convierte en una rejilla de cubitos muy finos (lonchas más finas en altura). No dibuja nada: solo calcula formas.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const MQ = A.maquetas = { ky: 4 };   // ky = lonchas por unidad de altura del avión que se está cortando (para el grosor mínimo)
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));

  // Línea quebrada: puntos [z, a, b, c…] → función de z que devuelve [a, b, c…] interpolados (recuerda la última z pedida).
  MQ.perfil = function (pts) {
    let ultZ = NaN, ult = null;
    return function (z) {
      if (z === ultZ) return ult;
      let i = 1;
      while (i < pts.length - 1 && z > pts[i][0]) i++;
      const p = pts[i - 1], q = pts[i], t = entre((z - p[0]) / (q[0] - p[0]), 0, 1);
      ultZ = z; ult = p.slice(1).map((v, n) => v + (q[n + 1] - v) * t);
      return ult;
    };
  };

  // El fuselaje: en cada corte a lo largo, una elipse (o casi una caja, con exp alto) de radios y centro pts = [z, rx, ry, yc].
  function zonaFuselaje(o, ax, dy, z, rx, ry) {
    if (z < o.morro) return 'morro';
    if (o.anti && z >= o.anti[0] && z <= o.anti[1] && dy > ry * 0.55 && ax < rx * 0.6) return 'antirreflejo';
    if (dy < -ry * 0.3) return 'panza';
    return dy > ry * 0.5 && ax < rx * 0.5 ? 'lomo' : 'cuerpo';
  }
  MQ.fuselaje = function (pts, o) {
    const pf = MQ.perfil(pts), e = o.exp || 2, z0 = pts[0][0], z1 = pts[pts.length - 1][0];
    return function (ax, y, z) {
      if (z < z0 || z > z1) return null;
      const [rx, ry, yc] = pf(z), dy = y - yc;
      if (rx <= 0.05 || Math.pow(ax / rx, e) + Math.pow(Math.abs(dy) / ry, e) > 1) return null;
      return zonaFuselaje(o, ax, dy, z, rx, ry);
    };
  };

  // La cabina: una burbuja de cristal grande sobre el lomo, con el marco abajo, un arco en medio y el brillo delante.
  MQ.cabina = function (pts, z0, z1, ancho, alto) {
    const pf = MQ.perfil(pts), zm = (z0 + z1) / 2, zr = (z1 - z0) / 2;
    return function (ax, y, z) {
      const tb = (z - zm) / zr;
      if (tb < -1 || tb > 1) return null;
      const [rx, ry, yc] = pf(z), a = ax / (rx * ancho), b = (y - (yc + ry * 0.45)) / (ry * alto), d = a * a + b * b + tb * tb;
      if (d > 1 || y <= yc + ry * 0.4) return null;
      if ((d > 0.78 && y < yc + ry * 0.4 + 0.7) || Math.abs(tb) < 0.06 || (ax < 0.2 && d > 0.8)) return 'marco';
      return tb < -0.25 && a < 0.6 && b > 0.35 ? 'brillo' : 'cristal';
    };
  };

  // Un ala (o un timón de cola): de la raíz s0 a la punta s1 (media envergadura), con el borde de delante de le0 a le1 y el de
  // atrás de te0 a te1 (o.atras(ax) lo recorta, para dientes de sierra); gruesa en la raíz y afilada en la punta y los bordes.
  // o.diedro = cuánto sube (o baja, si es negativo) por cada unidad que se aleja de la raíz.
  function zonaAla(o, ax, c, dy) {
    if (o.punta && ax > o.s1 - o.punta) return 'punta';
    if (c < 0.1) return 'borde';
    if (o.franja && ax > o.franja[0] && ax < o.franja[1] && dy >= 0) return 'franja';
    return dy < 0 ? 'panza' : 'ala';
  }
  MQ.ala = function (o) {
    const g0 = o.g0 || 0.9, g1 = o.g1 || 0.35;
    return function (ax, y, z) {
      if (ax < o.s0 - 0.5 || ax > o.s1) return null;
      const s = entre((ax - o.s0) / (o.s1 - o.s0), 0, 1), le = o.le0 + (o.le1 - o.le0) * s;
      const te = o.te0 + (o.te1 - o.te0) * s - (o.atras ? o.atras(ax) : 0), c = (z - le) / Math.max(te - le, 0.001);
      if (c < 0 || c > 1) return null;
      const g = (g0 + (g1 - g0) * s) * Math.pow(entre(4 * c * (1 - c), 0, 1), 0.35), dy = y - o.y - (o.diedro || 0) * (ax - o.s0);
      if (Math.abs(dy) > Math.max(g / 2, 0.51 / MQ.ky)) return null;
      return zonaAla(o, ax, c, dy);
    };
  };

  // Un emblema: un dibujo de 7 puntos de ancho (filas de 'X' y '.') pintado a escala `esc` (tercios de unidad por punto).
  MQ.punto = function (bits, esc, col, fila) {
    const c = Math.floor(col * 3 / esc), f = Math.floor(fila * 3 / esc);
    return f >= 0 && f < bits.length && c >= 0 && c < 7 && bits[f][c] === 'X';
  };

  // Una deriva: una pared fina en |x| = o.x (inclinada hacia fuera con o.inclina), de base a0..b0 a la altura y0 y de punta
  // a1..b1 a la altura y1, con una banda de color arriba y, si se pide, el emblema del piloto: o.emblema = [bits, esc, z, y].
  function zonaDeriva(o, y, z, za) {
    const e = o.emblema;
    if (e && MQ.punto(e[0], e[1], z - e[2], e[3] - y)) return 'emblema';
    if (o.banda && y > o.y1 - o.banda) return 'punta';
    if (o.banda && y > o.y1 - o.banda - 0.45) return 'franja';
    return z < za + 0.5 ? 'borde' : 'deriva';
  }
  MQ.deriva = function (o) {
    return function (ax, y, z) {
      if (y < o.y0 || y > o.y1 || Math.abs(ax - o.x - (o.inclina || 0) * (y - o.y0)) > 0.34) return null;
      const u = (y - o.y0) / (o.y1 - o.y0), za = o.a0 + (o.a1 - o.a0) * u;
      if (z < za || z > o.b0 + (o.b1 - o.b0) * u) return null;
      return zonaDeriva(o, y, z, za);
    };
  };

  // Un motor: un tubo a lo largo en |x| = o.x, con la boca oscura delante (o.labio la rodea de color), la tobera hueca detrás y,
  // con o.fuego, su fondo encendido. o.inclina corta la boca en bisel.
  function zonaTubo(o, d, z, z0, dy) {
    const tobera = o.tobera === undefined ? 2.6 : o.tobera;
    if (o.labio && d > 0.6 && z < z0 + o.labio) return 'aro';
    if (o.boca !== 0 && z < z0 + (o.boca || 1.2) && d < 0.6) return 'toma';
    if (z > o.z1 - tobera) return tobera < 1.5 ? (d < 0.5 ? 'toma' : 'tobera') : zonaTobera(o, d, o.z1 - z, tobera - 0.7);
    if (z > o.z1 - tobera - 0.5) return 'aro';
    return dy < -o.r * 0.35 ? 'panza' : 'motor';
  }
  // La tobera es un tubo hueco de verdad: `hondo` unidades de agujero ('hueco' = aquí no hay nada, ni de otra pieza), la pared de
  // dentro oscura y, en el fondo, el fuego encendido (o negro si el motor no lleva fuego). dentro = lo que falta para la salida.
  function zonaTobera(o, d, dentro, hondo) {
    if (d >= 0.5) return d < 0.75 ? 'toma' : 'tobera';
    if (dentro < hondo) return 'hueco';
    return o.fuego ? 'fuego' : 'toma';
  }
  MQ.tubo = function (o) {
    const e = o.exp || 3, rx = o.rx || o.r;
    return function (ax, y, z) {
      const dy = y - o.y, z0 = o.z0 + (o.inclina || 0) * dy;
      if (z < z0 || z > o.z1) return null;
      const d = Math.pow(Math.abs(ax - o.x) / rx, e) + Math.pow(Math.abs(dy) / o.r, e);
      return d > 1 ? null : zonaTubo(o, d, z, z0, dy);
    };
  };

  // El cuerpo plano que une el fuselaje con las alas: de ancho w(z) (pts = [z, w]), entre las alturas y0 e y1, con el canto de
  // color y, si se piden, galones pintados en flecha (o.galones = [z…], o.pend = cuánto se retrasan al alejarse del centro).
  MQ.plano = function (pts, o) {
    const pf = MQ.perfil(pts), z0 = pts[0][0], z1 = pts[pts.length - 1][0];
    return function (ax, y, z) {
      if (z < z0 || z > z1 || y < o.y0) return null;
      const w = pf(z)[0];
      if (ax > w || y > o.y1 - 0.06 * Math.max(ax - 3, 0)) return null;
      if (y < o.y0 + (o.panza || 0.6)) return 'panza';
      if (ax > w - 0.55) return 'borde';
      for (const g of o.galones || []) if (Math.abs(z - g - o.pend * ax) < 0.78) return 'galon';
      return 'cuerpo';
    };
  };

  // Un misil (o una bomba, si es gordo) colgado en |x| = x: tubo con la punta de color y cuatro aletas detrás.
  MQ.misil = function (x, y, z0, z1, r) {
    return function (ax, Y, z) {
      if (z < z0 || z > z1) return null;
      const dx = Math.abs(ax - x), dy = Math.abs(Y - y);
      if (Math.hypot(dx, dy) <= r * entre((z - z0) / 1.6, 0.25, 1)) return z < z0 + 1.3 ? 'misilpunta' : 'misil';
      return z > z1 - 1.6 && ((dx <= 0.2 && dy <= r + 0.6) || (dy <= 0.2 && dx <= r + 0.6)) ? 'misilpunta' : null;
    };
  };

  MQ.caja = (x0, x1, y0, y1, z0, z1, parte) => (ax, y, z) => (ax >= x0 && ax <= x1 && y >= y0 && y <= y1 && z >= z0 && z <= z1 ? parte : null);
  MQ.bola = (y, z, r, parte) => (ax, Y, Z) => (ax * ax + (Y - y) * (Y - y) + (Z - z) * (Z - z) < r * r ? parte : null);
  // Una antena de aleta en el lomo, y una hélice de cuatro palas con su buje.
  MQ.antena = (z, alto) => (ax, y, Z) => (ax < 0.2 && Z > z && Z < z + 1.6 && y > 0.5 && y < alto ? 'detalle' : null);
  MQ.helice = function (x, y, z, r) {
    return function (ax, Y, Z) {
      const dx = Math.abs(ax - x), dy = Math.abs(Y - y), d = Math.hypot(dx, dy);
      if (d < 0.7 && Math.abs(Z - z) < 0.8) return 'buje';
      return d < r && (dx < 0.3 || dy < 0.3) && Math.abs(Z - z) < 0.35 ? 'pala' : null;
    };
  };

  // Qué parte hay en un punto: la primera pieza que lo toque, y después los retoques de pintura (emblemas en las alas, luces…).
  MQ.parte = function (d, x, y, z) {
    const ax = Math.abs(x);
    let p = null;
    for (let i = 0; i < d.piezas.length && !p; i++) p = d.piezas[i](ax, y, z, x);
    if (!p || p === 'hueco') return null;   // 'hueco': una pieza vacía ese sitio (el interior de una tobera)
    for (const f of d.pintas || []) p = f(p, ax, y, z, x) || p;
    return p;
  };

  // La rejilla de un avión: d = { k, ky, u (metros por unidad), ancho (media anchura), alto [abajo, arriba], largo, pal, piezas }.
  MQ.rejilla = (d) => ({ nx: Math.round(d.ancho * 2 * d.k), ny: Math.round((d.alto[1] - d.alto[0]) * d.ky), nz: Math.round(d.largo * d.k) });

  // Corta un avión en cubitos. La chapa lleva una junta cada siete unidades, es algo más clara por arriba y tiene un grano fino.
  MQ.cortar = function (d, sem) {
    const GL = A.gl, r = MQ.rejilla(d), rnd = GL.azar(sem), pal = {};
    for (const n of Object.keys(d.pal)) pal[n] = GL.hex(d.pal[n]);
    MQ.ky = d.ky;
    return GL.cubitos(r.nx, r.ny, r.nz, { vox: [d.u / d.k, d.u / d.ky, d.u / d.k], dy: d.alto[0] * d.u, color(x, y, z) {
      const p = MQ.parte(d, (x + 0.5) / d.k - d.ancho, (y + 0.5) / d.ky + d.alto[0], (z + 0.5) / d.k);
      if (!p) return null;
      return GL.tono(pal[p] || pal.cuerpo, (z % (7 * d.k) === 0 ? 0.87 : 1) * (0.9 + 0.1 * y / r.ny) * (0.975 + rnd() * 0.05));
    } });
  };

  // Dónde están las toberas y la punta del ala en metros desde el centro del modelo (para las llamas y las estelas).
  MQ.medidas = function (d) {
    const m = (p) => [p[0] * d.u, p[1] * d.u, (p[2] - d.largo / 2) * d.u];
    return { toberas: d.toberas.map(m), punta: m(d.punta), largo: d.largo * d.u };
  };
})(WINGS);

;
// Fans of Wings · Los siete aviones chibi (cortos, gorditos y con la cabina enorme), montados con las piezas de maquetas.js. Cada uno
// parte de un avión de verdad y lleva los colores y el emblema de su piloto: Zanahoria Uno (CrazyBunny, tipo Su-27, negro y naranja),
// Zorra Invisible (SlyFox, tipo F-22), Castor Bombardero (BoomBeaver, tipo A-10), Filete Rosa (MechaVaca, tipo Harrier, rosa con manchas de vaca), el dron del becario, el bombardero de cajas (un
// avión de carga) y SurvivalBot (un ala volante). Medidas en unidades: x a los lados, y arriba, z a lo largo con el morro en 0.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const MQ = A.maquetas, AV = A.aviones = {};
  const CONEJO = ['XX...XX', 'XX...XX', 'XX...XX', 'XX...XX', 'XXXXXXX', 'X.XXX.X', 'XXXXXXX', 'XXX.XXX', '.XXXXX.'];
  const ZORRO = ['X.....X', 'XX...XX', 'XXX.XXX', 'XXXXXXX', 'X.XXX.X', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  const CASTOR = ['.X...X.', 'XXXXXXX', 'X.XXX.X', 'XXXXXXX', 'XXX.XXX', '.XXXXX.', '..X.X..', '..X.X..', '.......'];
  const VACA = ['X.....X', 'XX...XX', '.XXXXX.', 'XXXXXXX', 'X.XXX.X', 'XXXXXXX', '.XXXXX.', '.X.X.X.', '.XXXXX.'];
  // Lo que llevan todos igual.
  const COMUN = { misil: '#f4f4f0', misilpunta: '#e63a2a', emblema: '#ffffff', fuego: '#ff7a1a', luzroja: '#e63a2a', luzverde: '#3fae3a', toma: '#0e0f12', tobera: '#5d6068', pala: '#5d6068', buje: '#ffd23c' };
  const pal = (p) => Object.assign({}, COMUN, p);
  // Retoques de pintura: el emblema del piloto en lo alto de cada ala y las luces de las puntas (roja a un lado, verde al otro).
  const enAla = (bits, x0, z0) => (p, ax, y, z) => (p === 'ala' && MQ.punto(bits, 2, ax - x0, z - z0) ? 'emblema' : null);
  const luces = (ax0, z0) => (p, ax, y, z, x) => (p === 'punta' && ax > ax0 && z > z0 && z < z0 + 1.4 ? (x < 0 ? 'luzroja' : 'luzverde') : null);

  function bunny() {
    const F = [[0, 0, 0, -0.8], [0.8, 1.0, 1.0, -0.8], [3, 2.2, 2.1, -0.4], [7, 3.1, 3.3, 0.6], [11, 3.4, 3.7, 1.0], [17, 3.3, 3.4, 0.8], [24, 2.6, 2.4, 0.5], [31, 1.6, 1.4, 0.2], [37, 1.1, 1.0, 0], [39.6, 0.3, 0.3, 0]];
    return { k: 3, ky: 4, u: 0.75, ancho: 19, alto: [-6.5, 13.5], largo: 41, toberas: [[-4.6, -2.6, 37], [4.6, -2.6, 37]], punta: [16.5, -0.2, 30],
      pal: pal({ cuerpo: '#25272e', lomo: '#31343d', panza: '#3d414b', morro: '#ff8a1c', antirreflejo: '#0e0f12', ala: '#31343d', borde: '#ff8a1c', punta: '#ff8a1c', franja: '#ffab40',
        deriva: '#25272e', cristal: '#b85a0c', brillo: '#ffd98a', marco: '#0e0f12', aro: '#ff8a1c', motor: '#25272e', detalle: '#ff8a1c', galon: '#ff8a1c' }),
      piezas: [MQ.cabina(F, 5.5, 15.8, 0.82, 1.15), MQ.bola(2.2, 4.6, 0.85, 'emblema'), MQ.fuselaje(F, { morro: 3.2, anti: [3.2, 5.6] }),
        MQ.antena(18.5, 5.6), MQ.antena(23, 4.4), MQ.antena(27.5, 3.2), MQ.misil(16.9, -0.2, 23.5, 31, 0.7), MQ.misil(11.8, -1.9, 19, 27, 0.7),
        MQ.tubo({ x: 4.6, y: -2.6, r: 2.6, rx: 2.7, z0: 15, z1: 37, inclina: 0.8, tobera: 4.4, labio: 0.8, fuego: true }),
        MQ.plano([[9, 3], [16, 8.2], [31, 8.2], [34, 6]], { y0: -1.2, y1: 0.7, panza: 0.7, galones: [17.2, 20], pend: 0.6 }),
        MQ.ala({ s0: 7.5, s1: 16.5, le0: 16, te0: 29, le1: 25, te1: 30.5, y: -0.2, g0: 1.2, g1: 0.6, punta: 1.6 }),
        MQ.ala({ s0: 7, s1: 12.5, le0: 30, te0: 37, le1: 34.5, te1: 38.5, y: -0.7, g0: 0.9, g1: 0.5, punta: 1.4 }),
        MQ.deriva({ x: 7, y0: 0.4, y1: 11.6, a0: 25.5, b0: 35.5, a1: 30, b1: 36.5, banda: 1.4, emblema: [CONEJO, 2, 30.4, 9.4] }),
        MQ.deriva({ x: 7, y0: -4.4, y1: -1.2, a0: 31, b0: 35, a1: 30, b1: 35.5 })],
      pintas: [enAla(CONEJO, 8.7, 21.4), luces(15.6, 25.4), (p, ax, y, z) => (z > 38 ? 'detalle' : null)] };
  }

  // Las tomas de aire y las toberas planas de la zorra, talladas en su cuerpo ancho.
  function bocasZorra(W) {
    const wz = MQ.perfil(W);
    return function (ax, y, z) {
      if (z < 10 || z > 39.5 || y < -1.7 || y > 0.9 || ax > wz(z)[0]) return null;
      if (z < 11.4) return ax > 3.7 && ax < wz(z)[0] - 0.4 && y > -1.3 && y < 0.5 ? 'toma' : null;
      return z > 37.4 ? 'tobera' : (z > 36.8 ? 'aro' : null);
    };
  }
  function zorro() {
    const F = [[0, 0, 0, -0.5], [1, 1.2, 0.9, -0.5], [4, 2.4, 2.0, -0.2], [8, 3.2, 3.2, 0.5], [12, 3.5, 3.6, 0.8], [20, 3.4, 3.2, 0.6], [30, 3.0, 2.4, 0.3], [38, 2.6, 1.8, 0.1], [40, 2.4, 1.6, 0.1]];
    const W = [[10, 3.5], [14, 6.6], [34, 6.6], [39.5, 5]];
    return { k: 3, ky: 4, u: 0.85, ancho: 18, alto: [-6, 13], largo: 42, toberas: [[-3.4, -0.3, 39.5], [3.4, -0.3, 39.5]], punta: [16.5, 0, 30],
      pal: pal({ cuerpo: '#d9451c', lomo: '#ef6a3a', panza: '#f4e7d3', morro: '#0e0f12', antirreflejo: '#0e0f12', ala: '#ef6a3a', borde: '#f4e7d3', punta: '#0e0f12', franja: '#f4e7d3',
        deriva: '#d9451c', cristal: '#b85a0c', brillo: '#ffd98a', marco: '#0e0f12', aro: '#f4e7d3', motor: '#d9451c' }),
      piezas: [(ax, y, z) => (z > 36.2 && ax > 1.6 && ax < 5.2 && y > -1.2 && y < 0.5 ? (z > 36.8 ? 'hueco' : 'fuego') : null),   // las toberas huecas con el fondo encendido, antes que el fuselaje
        MQ.cabina(F, 5.5, 15.5, 0.8, 1.15), MQ.fuselaje(F, { morro: 2.6, anti: [2.6, 5.4], exp: 2.6 }), MQ.misil(11, -1.7, 22, 30, 0.65),
        bocasZorra(W), MQ.plano(W, { y0: -1.7, y1: 0.9, panza: 0.8 }),
        MQ.ala({ s0: 6, s1: 16.5, le0: 14, te0: 33, le1: 27, te1: 30, y: 0, g0: 1.2, g1: 0.6, punta: 1.8, franja: [13.2, 14.2] }),
        MQ.ala({ s0: 5.5, s1: 12.5, le0: 32, te0: 39.5, le1: 37, te1: 41, y: -0.3, g0: 0.9, g1: 0.5, punta: 1.2 }),
        MQ.deriva({ x: 5.2, y0: 0.6, y1: 10.8, a0: 26, b0: 36, a1: 32.5, b1: 37.5, inclina: 0.26, banda: 1.5, emblema: [ZORRO, 2, 31.7, 8.8] })],
      pintas: [enAla(ZORRO, 7.4, 23.2)] };
  }

  // Los dos dientes del castor y la línea de la boca, pintados en el morro.
  function dientes(p, ax, y, z) {
    if (z < 3.6 && ax > 0.15 && ax < 1.35 && y < -0.5 && y > -2.6) return 'emblema';
    return z < 3.2 && ax < 2.2 && y < 0.3 && y > -0.5 ? 'marco' : null;
  }
  function castor() {
    const F = [[0, 0, 0, -0.6], [1, 1.6, 1.5, -0.6], [4, 3.0, 2.9, -0.2], [8, 3.6, 3.7, 0.3], [14, 3.7, 3.8, 0.4], [24, 3.3, 3.2, 0.3], [32, 2.4, 2.2, 0.4], [38, 1.8, 1.4, 0.5], [41, 1.5, 1.0, 0.5]];
    return { k: 3, ky: 4, u: 0.7, ancho: 21, alto: [-6, 13], largo: 42, toberas: [[-4.8, 3.6, 34.5], [4.8, 3.6, 34.5]], punta: [19.5, -1.2, 23.5],
      pal: pal({ cuerpo: '#a86a32', lomo: '#c58648', panza: '#f4e7d3', morro: '#f4e7d3', antirreflejo: '#6b4320', ala: '#c58648', borde: '#f4e7d3', punta: '#e63a2a', franja: '#f4e7d3',
        deriva: '#a86a32', cristal: '#2b5fa8', brillo: '#9fd8ff', marco: '#6b4320', aro: '#f4e7d3', motor: '#6b4320' }),
      piezas: [MQ.cabina(F, 5.5, 14.5, 0.8, 1.1), MQ.fuselaje(F, { morro: 2.6, anti: [2.6, 5.2] }),
        MQ.misil(8, -2.9, 15, 21.5, 0.95), MQ.misil(12.5, -2.9, 15.5, 22, 0.95), MQ.misil(16.2, -2.9, 16, 22.5, 0.95),
        MQ.ala({ s0: 3, s1: 19.5, le0: 14, te0: 24.5, le1: 16, te1: 23.5, y: -1.2, g0: 1.5, g1: 0.9, punta: 1.8, franja: [14.6, 15.8] }),
        MQ.tubo({ x: 4.8, y: 3.6, r: 2.4, z0: 23, z1: 34.5, tobera: 3.8, boca: 1, fuego: true }), MQ.caja(2.4, 4.8, 0.6, 3.4, 25.5, 32, 'cuerpo'),
        MQ.ala({ s0: 1, s1: 9.8, le0: 34.5, te0: 41.5, le1: 35.5, te1: 41.5, y: 0.6, g0: 1, g1: 0.9 }),
        MQ.deriva({ x: 9.5, y0: 0.4, y1: 8.8, a0: 34.5, b0: 41.5, a1: 36.2, b1: 41.5, banda: 1.2, emblema: [CASTOR, 2, 36.5, 7.2] })],
      pintas: [dientes, enAla(CASTOR, 6.6, 16.2)] };
  }

  // El ojo del dron: una lente roja con su reflejo, metida en un cerco oscuro en lo alto de la cabeza.
  function ojoDron(ax, y, z) {
    const d = Math.sqrt(ax * ax + (y - 2.5) * (y - 2.5) + (z - 4.6) * (z - 4.6));
    if (d < 0.6 && y > 3) return 'emblema';
    return d < 1.35 ? 'ojo' : (d < 1.8 ? 'toma' : null);
  }
  function becario() {
    const F = [[0, 0, 0, 0.4], [1, 1.8, 1.6, 0.4], [4, 3.0, 2.8, 0.6], [8, 3.2, 3.0, 0.6], [13, 2.4, 2.2, 0.2], [22, 2.0, 1.9, 0], [30, 1.7, 1.6, 0], [32, 1.2, 1.2, 0]];
    return { k: 2, ky: 3, u: 0.95, ancho: 19, alto: [-5, 10], largo: 35, toberas: [[0, 0, 33]], punta: [18, 0.2, 18.8],
      pal: pal({ cuerpo: '#3a6cff', lomo: '#6f95ff', panza: '#2748b8', morro: '#ffd23c', ala: '#6f95ff', borde: '#ffffff', punta: '#ffd23c', franja: '#ffd23c', deriva: '#3a6cff', ojo: '#e63a2a' }),
      piezas: [ojoDron, MQ.fuselaje(F, { morro: 1.6 }), MQ.misil(8, -1.3, 12, 18.5, 0.6),
        MQ.ala({ s0: 1.5, s1: 18, le0: 13, te0: 19.8, le1: 15.5, te1: 18.8, y: 0.2, g0: 1, g1: 0.55, punta: 2.2, franja: [9.5, 10.6] }),
        MQ.deriva({ x: 1.2, y0: 0.5, y1: 7.4, a0: 25, b0: 31, a1: 28.5, b1: 32, inclina: 0.75, banda: 1.5 }),
        MQ.deriva({ x: 0, y0: -4.2, y1: -1, a0: 26, b0: 31, a1: 27.5, b1: 31 }), MQ.helice(0, 0, 33, 3.6)] };
  }

  // La cinta de embalar de la caja: dos vueltas rojas y una tira clara a lo largo del lomo.
  function cinta(p, ax, y, z) {
    if (ax > 4.25 || y > 4.25 || p === 'cristal' || p === 'marco' || p === 'brillo' || p === 'morro') return null;
    if ((z > 15.5 && z < 18) || (z > 24.5 && z < 27)) return 'franja';
    return ax < 0.5 && y > 0 && z > 11 && z < 30 ? 'borde' : null;
  }
  function caja() {
    const F = [[0, 0, 0, -0.8], [1, 2.2, 2.0, -0.8], [4, 3.8, 3.6, -0.2], [8, 4.2, 4.2, 0], [28, 4.2, 4.2, 0], [36, 2.6, 2.4, 1.4], [41.5, 1.2, 1.0, 2.4]];
    const motor = (x, y, r, z) => [MQ.helice(x, y, z - 0.8, r + 1.6), MQ.tubo({ x, y, r, z0: z, z1: 21, tobera: 0.8, boca: 0 })];
    return { k: 2, ky: 3, u: 1.05, ancho: 22, alto: [-6, 14], largo: 43, toberas: [[-8, 2.6, 21], [8, 2.6, 21], [-14, 2.8, 21], [14, 2.8, 21]], punta: [20.5, 3.7, 22.5],
      pal: pal({ cuerpo: '#e2b324', lomo: '#8a5a1c', panza: '#b98a12', morro: '#8a5a1c', antirreflejo: '#8a5a1c', ala: '#e2b324', borde: '#f4e7d3', punta: '#e63a2a', franja: '#e63a2a',
        deriva: '#e63a2a', cristal: '#2b5fa8', brillo: '#9fd8ff', marco: '#8a5a1c', aro: '#f4e7d3', motor: '#8a5a1c', tobera: '#0e0f12' }),
      piezas: [MQ.cabina(F, 3.2, 10.5, 0.85, 0.75), ...motor(8, 2.6, 1.8, 11.4), ...motor(14, 2.8, 1.6, 12.4), MQ.fuselaje(F, { morro: 2.2, exp: 4 }),
        MQ.ala({ s0: 2, s1: 20.5, le0: 14, te0: 23.5, le1: 16.5, te1: 22.5, y: 3.7, g0: 1.4, g1: 0.8, punta: 1.8, franja: [10.6, 11.6] }),
        MQ.ala({ s0: 1, s1: 10, le0: 35, te0: 41.5, le1: 37.5, te1: 41.5, y: 3, g0: 0.9, g1: 0.6, punta: 1.4 }),
        MQ.deriva({ x: 0, y0: 3, y1: 12.6, a0: 31, b0: 41.5, a1: 37, b1: 42, banda: 1.4 })],
      pintas: [cinta] };
  }

  // Filete Rosa: tipo Harrier. Morro en punta, cabina de burbuja, dos tomas de aire enormes a los lados, ala alta caída hacia las
  // puntas, cuatro toberas en los costados (las dos de atrás, encendidas), una sola deriva y el timón de cola también caído. De la
  // MechaVaca: rosa, con manchas blancas de vaca, dos cuernos junto a la cabina y un cencerro bajo el morro.
  const MANCHAS = [[2.2, 19, 2.6], [0, 27, 2.2], [8.5, 21, 2.4], [12.5, 25, 1.7], [2.5, 12.5, 1.5], [0, 33.5, 1.6]];   // x, z y radio de cada mancha
  const PINTADO = { cuerpo: 1, lomo: 1, ala: 1 };
  const manchas = (p, ax, y, z) => (PINTADO[p] && y > 0.6 && MANCHAS.some(([x, mz, r]) => (ax - x) * (ax - x) + (z - mz) * (z - mz) < r * r) ? 'mancha' : null);
  function vaca() {
    const F = [[0, 0, 0, -0.6], [1, 1.1, 1.0, -0.6], [4, 2.2, 2.2, -0.2], [8, 3.0, 3.4, 0.5], [13, 3.6, 4.0, 0.9], [20, 3.6, 3.8, 0.8], [27, 2.8, 2.8, 0.9], [33, 1.6, 1.7, 1.4], [38, 0.8, 0.9, 1.8], [40, 0.3, 0.3, 2]];
    return { k: 3, ky: 4, u: 0.75, ancho: 18, alto: [-6, 13.5], largo: 41, toberas: [[-4.4, -1.4, 28], [4.4, -1.4, 28]], punta: [16, 1.2, 26],
      pal: pal({ cuerpo: '#ff6fae', lomo: '#ff8cc0', panza: '#ffd3e6', morro: '#ffc2dc', antirreflejo: '#b84f86', ala: '#ff8cc0', borde: '#ffffff', punta: '#b84f86', franja: '#ffffff',
        deriva: '#ff6fae', cristal: '#3a6fb8', brillo: '#bfe6ff', marco: '#b84f86', aro: '#ffffff', motor: '#e85a9c', detalle: '#b84f86', cuerno: '#fff3c4', mancha: '#ffffff', cencerro: '#ffd23c' }),
      piezas: [MQ.cabina(F, 4.5, 14, 0.8, 1.15), MQ.bola(-2.6, 4.2, 0.9, 'cencerro'),
        MQ.caja(3.0, 3.7, 3.2, 5.0, 10.6, 11.6, 'cuerno'), MQ.caja(3.4, 4.1, 4.6, 6.0, 10.6, 11.6, 'cuerno'),
        MQ.tubo({ x: 4.3, y: 0.1, r: 3.2, rx: 2.5, z0: 9, z1: 18, labio: 1.3, boca: 2.4, tobera: 0.6, exp: 2.4 }),
        MQ.tubo({ x: 4.4, y: -1.4, r: 1.3, z0: 17.5, z1: 21, boca: 0, tobera: 2.4 }),
        MQ.tubo({ x: 4.4, y: -1.4, r: 1.6, z0: 23, z1: 28, boca: 0, tobera: 3.6, fuego: true }),
        MQ.fuselaje(F, { morro: 2.6, anti: [2.6, 4.6] }),
        MQ.caja(0.9, 1.9, -3.9, -2.6, 13, 24, 'detalle'), MQ.antena(21, 5.6),
        MQ.misil(8, 1.1, 16.5, 24, 0.7), MQ.misil(14.8, 0.4, 21.5, 27.5, 0.55), MQ.caja(11.6, 12.3, -0.4, 1.8, 22.5, 26.5, 'detalle'),
        MQ.ala({ s0: 2.5, s1: 16, le0: 14, te0: 25.5, le1: 23, te1: 28, y: 3.5, g0: 1.3, g1: 0.6, punta: 1.6, diedro: -0.17 }),
        MQ.ala({ s0: 0.6, s1: 8.5, le0: 33, te0: 38.5, le1: 37, te1: 40.5, y: 2, g0: 0.9, g1: 0.5, punta: 1.2, diedro: -0.15 }),
        MQ.deriva({ x: 0, y0: 2.4, y1: 12.4, a0: 28.5, b0: 38.5, a1: 35, b1: 39.6, banda: 1.4, emblema: [VACA, 2, 32.6, 9.8] })],
      pintas: [manchas, luces(15, 24.6)] };
  }

  function jefe() {
    const F = [[0, 0, 0, 0], [1, 2.0, 1.4, 0], [5, 4.5, 3.4, 0.4], [12, 5.5, 4.2, 0.6], [22, 5.0, 3.6, 0.4], [30, 3.5, 2.2, 0.2], [35, 1.5, 1.0, 0]];
    const sierra = (ax) => 6 * Math.abs(((ax / 8.5) % 1) - 0.5);   // el borde de atrás, en dientes de sierra
    return { k: 2, ky: 3, u: 1.55, ancho: 30, alto: [-6, 11], largo: 40, toberas: [[-9.5, 1.3, 32], [9.5, 1.3, 32]], punta: [28.5, 0, 33],
      pal: pal({ cuerpo: '#4d5564', lomo: '#e63a2a', panza: '#2f3540', morro: '#2f3540', antirreflejo: '#2f3540', ala: '#5d6676', borde: '#e63a2a', punta: '#ffd23c', franja: '#e63a2a',
        deriva: '#2f3540', cristal: '#e63a2a', brillo: '#ffd98a', marco: '#0e0f12', aro: '#e63a2a', motor: '#2f3540', tobera: '#0e0f12' }),
      piezas: [MQ.cabina(F, 4, 14, 0.75, 0.95), MQ.fuselaje(F, { morro: 2 }),
        MQ.tubo({ x: 9.5, y: 1.3, r: 1.9, rx: 2.6, z0: 13, z1: 32, tobera: 3.2, inclina: -0.8, fuego: true }),
        MQ.misil(15, -1.6, 17, 26, 0.8), MQ.misil(21, -1.2, 22, 30, 0.8),
        MQ.ala({ s0: 3, s1: 28.5, le0: 6, te0: 30, le1: 26, te1: 33, y: 0, g0: 2.4, g1: 0.7, punta: 2.2, franja: [18.5, 19.8], atras: sierra }),
        MQ.deriva({ x: 15.5, y0: 0.5, y1: 5, a0: 23.5, b0: 28.5, a1: 26, b1: 29, banda: 1 })] };
  }

  const HACER = { bunny, zorro, castor, vaca, becario, caja, jefe }, HECHOS = {};
  AV.ids = Object.keys(HACER);
  AV.dame = (id) => HECHOS[id] || (HECHOS[id] = HACER[id]());
})(WINGS);

;
// Fans of Wings · Modelos en lonchas apiladas. Los aviones que se ven en el juego son los chibi de aviones.js, cortados con
// maquetas.js. Aquí quedan además GUARDADOS los seis diseños de la primera versión (las fichas «clásicas»: fuselaje, cabina, alas,
// derivas, motores y colores) para reusarlos en otro sitio con MOD.clasico(id). El morro mira a −Z.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const GL = A.gl, hex = GL.hex, MOD = A.modelos = { caza: {}, enemigo: {}, ficha: {} };

  // Cada ficha está en «unidades» (de f.vox metros) y se corta en f.k cubitos por unidad: cuanto mayor k, más lonchas y más finas.
  // Las formas se miden en el centro de cada cubito (X, Y, Z en unidades), así que el fuselaje sale redondo y las alas, afiladas.

  // La cabina: una burbuja de cristal que sobresale del lomo, con su marco.
  function parteCabina(f, ax, dy, t) {
    if (!f.cabina) return null;
    const medio = (f.cabina[0] + f.cabina[1]) / 2, [rx, ry] = f.fus(medio), tb = (t - medio) / ((f.cabina[1] - f.cabina[0]) / 2);
    const a = ax / (rx * 0.62), b = (dy - ry * 0.35) / (ry * 0.95), d = a * a + b * b + tb * tb;
    if (d > 1 || dy < ry * 0.3) return null;
    if (d > 0.8 || Math.abs(tb) < 0.07) return 'marco';
    return tb < -0.35 && a < 0.5 ? 'brillo' : 'cristal';
  }
  // El fuselaje: en cada corte a lo largo es una elipse de radios fus(t). Devuelve qué parte toca o null.
  function parteFuselaje(f, ax, dy, t) {
    const [rx, ry] = f.fus(t);
    if (rx <= 0 || (ax * ax) / (rx * rx) + (dy * dy) / (ry * ry) > 1) return null;
    if (t > 1 - 0.7 / f.nz) return 'tobera';
    if (t < 0.07) return 'morro';
    if (f.franja && t >= f.franja[0] && t <= f.franja[1]) return 'franja';
    return dy < -ry * 0.35 ? 'panza' : (ax < 0.45 && dy > 0 ? 'lomo' : 'cuerpo');
  }
  // Un ala (o un timón): una lámina a la altura a.y, de t0 a t1, con media envergadura env(u) (u = 0 delante, 1 detrás); es más
  // gruesa en la raíz y en el centro de la cuerda, y se afila hacia la punta y los bordes.
  function parteAla(a, ax, Y, t, k) {
    if (t < a.t0 || t > a.t1) return null;
    const u = (t - a.t0) / (a.t1 - a.t0), media = a.env(u);
    if (ax > media) return null;
    const grueso = (a.g || 0.8) * (1 - 0.6 * ax / a.max) * (0.5 + 0.5 * Math.sin(Math.PI * u)), dy = Y - a.y - 0.5;
    if (Math.abs(dy) > Math.max(grueso / 2, 0.51 / k)) return null;
    if (a.punta && ax > media - a.punta && ax > a.max * 0.75) return 'punta';
    if (u < 0.07 || ax > media - 0.4) return 'borde';
    if (a.franja && ax > a.max * a.franja[0] && ax < a.max * a.franja[1]) return 'franja';
    return dy < 0 ? 'panza' : 'ala';
  }
  // Una deriva: una pared fina en |x| = d.x, de t0 a t1, que sube alto(u) desde d.y.
  function parteDeriva(d, ax, Y, t) {
    if (Math.abs(ax - d.x) > 0.32 || t < d.t0 || t > d.t1 || Y < d.y) return null;
    const u = (t - d.t0) / (d.t1 - d.t0), alto = d.alto(u);
    if (Y > d.y + alto) return null;
    return Y > d.y + alto - 1 ? 'punta' : (u < 0.1 ? 'borde' : 'deriva');
  }
  // Un motor colgado: un tubo a lo largo en |x| = m.x, con la boca oscura delante y la tobera detrás.
  function parteMotor(m, ax, Y, t) {
    const d = Math.hypot(ax - m.x, Y - m.y - 0.5);
    if (t < m.t0 || t > m.t1 || d > m.r) return null;
    if (t > m.t1 - 0.03 || (t < m.t0 + 0.02 && d < m.r * 0.7)) return 'tobera';
    return t < m.t0 + 0.06 ? 'borde' : 'motor';
  }

  function parte(f, X, Y, Z) {
    const ax = Math.abs(X - f.nx / 2), t = Z / f.nz, dy = Y - f.yc - 0.5;
    let p = parteCabina(f, ax, dy, t) || parteFuselaje(f, ax, dy, t);
    for (const m of f.motores || []) p = p || parteMotor(m, ax, Y, t);
    for (const d of f.derivas || []) p = p || parteDeriva(d, ax, Y, t);
    for (const a of f.alas) p = p || parteAla(a, ax, Y, t, f.k);
    return p;
  }

  function cortar(f, sem) {
    const rnd = GL.azar(sem), pal = {}, k = f.k, ny = f.ny * k;
    for (const n of Object.keys(f.pal)) pal[n] = hex(f.pal[n]);
    for (const a of f.alas) a.max = Math.max(a.env(0), a.env(0.5), a.env(1));
    return GL.cubitos(f.nx * k, ny, f.nz * k, { vox: f.vox.map((v) => v / k), dy: -(f.yc + 0.5) * f.vox[1], color(x, y, z) {
      const p = parte(f, (x + 0.5) / k, (y + 0.5) / k, (z + 0.5) / k);
      if (!p) return null;
      // la chapa: una junta cada siete unidades a lo largo, más clara por arriba y con un grano muy fino
      return GL.tono(pal[p] || pal.cuerpo, (z % (7 * k) === 0 ? 0.86 : 1) * (0.88 + 0.12 * y / ny) * (0.975 + rnd() * 0.05));
    } });
  }

  const huso = (rx, ry, morro, cola) => (t) => { const k = t < morro ? Math.sqrt(t / morro) : t > 0.9 ? cola + (1 - cola) * (1 - t) / 0.1 : 1; return [rx * k, ry * k]; };
  const delta = (max, raiz) => (u) => raiz + (max - raiz) * u;

  // Las fichas clásicas. toberas = dónde salen las llamas del fuselaje (en cubitos desde el centro); si hay motores colgados, salen de ellos.
  const FICHAS = MOD.ficha = {
    bunny: { k: 3, nx: 29, ny: 12, nz: 45, vox: [0.7, 0.55, 0.7], yc: 4, franja: [0.5, 0.56], fus: huso(2.7, 2.6, 0.28, 0.8), cabina: [0.2, 0.36], toberas: [-1.4, 1.4],
      alas: [{ y: 3, t0: 0.36, t1: 0.86, env: delta(13.5, 2), punta: 1.6, franja: [0.5, 0.6] }, { y: 4, t0: 0.2, t1: 0.3, env: delta(5.5, 2.5) }, { y: 3, t0: 0.88, t1: 0.99, env: delta(6.5, 4) }],
      derivas: [{ x: 3, y: 5, t0: 0.7, t1: 0.97, alto: (u) => 1 + 4.5 * u }],
      pal: { cuerpo: '#f08a1c', panza: '#c9660f', lomo: '#ffa63d', morro: '#fff3d6', ala: '#f6a23a', borde: '#fff3d6', punta: '#3fae3a', deriva: '#3fae3a', cristal: '#12233f', brillo: '#9fd8ff', marco: '#7a3f08', franja: '#fff3d6', tobera: '#2a2d33' } },
    zorro: { k: 3, nx: 27, ny: 12, nz: 51, vox: [0.7, 0.55, 0.7], yc: 4, fus: huso(2.1, 2.2, 0.36, 0.7), cabina: [0.26, 0.4], toberas: [0],
      alas: [{ y: 3, t0: 0.42, t1: 0.8, env: (u) => 2 + 10.5 * Math.pow(u, 0.8), punta: 1.6, franja: [0.42, 0.5] }, { y: 3, t0: 0.86, t1: 0.99, env: delta(5.5, 3) }],
      derivas: [{ x: 0, y: 5, t0: 0.68, t1: 0.97, alto: (u) => 1.5 + 5 * u }],
      pal: { cuerpo: '#d9451c', panza: '#f4e7d3', lomo: '#ef6a3a', morro: '#1a1a1f', ala: '#c23a16', borde: '#f4e7d3', punta: '#1a1a1f', deriva: '#f4e7d3', cristal: '#10203a', brillo: '#ffd98a', marco: '#1a1a1f', franja: '#f4e7d3', tobera: '#2a2d33' } },
    castor: { k: 3, nx: 39, ny: 13, nz: 41, vox: [0.7, 0.55, 0.7], yc: 5, fus: huso(3.6, 3.4, 0.22, 0.85), cabina: [0.14, 0.3], toberas: [-9, 9],
      alas: [{ y: 5, t0: 0.3, t1: 0.56, env: (u) => 18.5 - 2 * u, punta: 1.8, g: 1.1, franja: [0.7, 0.78] }, { y: 6, t0: 0.84, t1: 0.99, env: delta(8.5, 7) }],
      derivas: [{ x: 7, y: 6, t0: 0.82, t1: 0.99, alto: (u) => 2 + 3 * u }],
      motores: [{ x: 9, y: 3, r: 1.9, t0: 0.22, t1: 0.62 }],
      pal: { cuerpo: '#a86a32', panza: '#7a4a20', lomo: '#c58648', morro: '#f2d9a6', ala: '#96592a', borde: '#f2d9a6', punta: '#e63a2a', deriva: '#7a4a20', motor: '#5a3a1c', cristal: '#152238', brillo: '#bfe6ff', marco: '#4a2c10', franja: '#f2d9a6', tobera: '#2a2d33' } },
    becario: { k: 2, nx: 23, ny: 9, nz: 27, vox: [1.25, 1, 1.25], yc: 3, fus: huso(2.0, 1.9, 0.3, 0.8), cabina: [0.22, 0.38], toberas: [0],
      alas: [{ y: 3, t0: 0.38, t1: 0.88, env: delta(10.5, 1.5), punta: 2 }],
      derivas: [{ x: 0, y: 4, t0: 0.66, t1: 0.97, alto: (u) => 1 + 3 * u }],
      pal: { cuerpo: '#3a6cff', panza: '#2748b8', lomo: '#6f95ff', morro: '#ffd23c', ala: '#5a86ff', borde: '#dfe8ff', punta: '#ffd23c', deriva: '#ffd23c', cristal: '#101a33', brillo: '#ff5a4a', marco: '#1b2f7a', tobera: '#1c2030' } },
    caja: { k: 2, franja: [0.44, 0.52], nx: 37, ny: 13, nz: 35, vox: [1.3, 1.1, 1.3], yc: 5, fus: (t) => (t < 0.1 ? [4 * t / 0.1, 4 * t / 0.1] : [4.2, 4.2]), cabina: [0.08, 0.2], toberas: [-10, 10],
      alas: [{ y: 7, t0: 0.34, t1: 0.6, env: (u) => 17.5 - u, punta: 2 }, { y: 8, t0: 0.84, t1: 0.99, env: delta(8, 7) }],
      derivas: [{ x: 0, y: 8, t0: 0.78, t1: 0.99, alto: (u) => 1 + 3.5 * u }],
      motores: [{ x: 10, y: 5, r: 1.8, t0: 0.28, t1: 0.66 }],
      pal: { cuerpo: '#e2b324', panza: '#b98a12', lomo: '#8a5a1c', morro: '#8a5a1c', ala: '#c99a1a', borde: '#fff0b0', punta: '#e63a2a', deriva: '#e63a2a', motor: '#8a5a1c', cristal: '#152238', brillo: '#bfe6ff', marco: '#8a5a1c', franja: '#e63a2a', tobera: '#2a2d33' } },
    jefe: { k: 2, nx: 49, ny: 15, nz: 41, vox: [1.5, 1.2, 1.5], yc: 6, fus: huso(5, 4.6, 0.3, 0.75), cabina: [0.12, 0.34], toberas: [-3, 3],
      alas: [{ y: 6, t0: 0.3, t1: 0.92, env: (u) => 4 + 19.5 * Math.sin(u * Math.PI * 0.62), punta: 2.4, g: 1.3 }],
      derivas: [{ x: 6, y: 7, t0: 0.62, t1: 0.95, alto: (u) => 2 + 5 * u }, { x: 15, y: 7, t0: 0.6, t1: 0.8, alto: () => 2 }],
      pal: { cuerpo: '#4d5564', panza: '#2f3540', lomo: '#e63a2a', morro: '#2f3540', ala: '#5d6676', borde: '#e63a2a', punta: '#ffd23c', deriva: '#2f3540', cristal: '#e63a2a', brillo: '#ffe9a0', marco: '#15171c', tobera: '#15171c' } },
  };
  // Un modelo clásico, cortado al pedirlo (no se usa en el juego: está guardado para reusarlo).
  MOD.clasico = (id, sem) => cortar(FICHAS[id], sem || 11);
  // Dónde está cada cosa en metros, para la vista: las toberas (por detrás) y las puntas de las alas.
  const MEDIDAS = {};
  MOD.medidas = (id) => MEDIDAS[id] || (MEDIDAS[id] = A.maquetas.medidas(A.aviones.dame(id)));

  // Corta todos los modelos (una vez, al arrancar). El fuego de los motores no es un modelo: lo pinta llamas.js.
  MOD.crear = function () {
    let sem = 11;
    for (const c of A.AJ.cazas) MOD.caza[c.id] = A.maquetas.cortar(A.aviones.dame(c.id), sem++);
    for (const id of ['becario', 'caja', 'jefe']) MOD.enemigo[id] = A.maquetas.cortar(A.aviones.dame(id), sem++);
  };
})(WINGS);

;
// Fans of Wings · El mundo: el cielo en franjas y el mar pixelado (un rectángulo que calcula, píxel a píxel, a qué punto del mar
// se mira, con el píxel más gordo cuanto más lejos), las islas en terrazas (un mapa de alturas donde cada altura es una loncha) y
// los bancos de nubes (bolas de cubitos finos) con su sombra sobre el mar. El mundo se repite cada LADO metros en las dos
// direcciones, así que no se acaba. Cada cosa tiene dos tallas: fina de cerca y basta de lejos.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const GL = A.gl, M = GL.M, hex = GL.hex;
  const LADO = 16000, MU = A.mundo = { islas: [], nubes: [], LADO, escenario: 'islas' };
  let islasGuardadas = null;
  let gl = null, pFondo = null, bufFondo = null, aP = 0;

  // ---------- islas ----------
  const COL = { honda: hex('#2f8fe0'), agua: hex('#46aee8'), espuma: hex('#a9e2f4'), arena: hex('#ecd9a0'), verde: ['#9bd23c', '#7cc63a', '#6dbb34', '#86cf45'].map(hex),
    arbol: ['#2f7d32', '#276e2c', '#348a37'].map(hex), roca: ['#8e8a86', '#7a7672', '#9a9690'].map(hex) };
  const PISO = 3.4, ANCHO_ISLA = 1600;

  // La altura (en pisos) de una isla en el punto (u, v) de −1 a 1: −9 mar abierto, de −4 a −1 los bajos de la orilla, 0 arena y de ahí hacia arriba.
  function nivelIsla(u, v, sem) {
    const a = Math.atan2(v, u), d = Math.hypot(u, v), R = 0.5 + 0.34 * GL.ruido(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6 + 5, sem);
    const fbm = GL.ruido(u * 3 + 9, v * 3 + 9, sem + 3) * 0.55 + GL.ruido(u * 6.3 + 9, v * 6.3 + 9, sem + 10) * 0.3 + GL.ruido(u * 13 + 9, v * 13 + 9, sem + 16) * 0.15;
    const e = (1 - d / R) + (fbm - 0.5) * 0.4;
    if (e < 0) return e < -0.27 ? -9 : e < -0.2 ? -4 : e < -0.13 ? -3 : e < -0.06 ? -2 : -1;
    return Math.min(38, Math.floor(e * 44));
  }
  // El mapa de alturas de una isla con n casillas de lado: nivel de cada casilla y si lleva árbol.
  MU.mapaIsla = function (sem, n) {
    const N = new Int8Array(n * n), T = new Uint8Array(n * n), esc = 160 / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n * 2 - 1, v = (j + 0.5) / n * 2 - 1, l = nivelIsla(u, v, sem);
      N[i + j * n] = l;
      T[i + j * n] = l >= 4 && l <= 22 && GL.ruido(i * esc * 0.11, j * esc * 0.11, sem + 21) > 0.58 && GL.h2(i, j, sem) > 0.45 ? 1 + Math.floor(GL.h2(j, i, sem) * 3) : 0;
    }
    return { n, N, T, celda: ANCHO_ISLA / n };
  };
  const colorDe = (l, i, j) => (l <= 1 ? COL.arena : l >= 28 ? COL.roca[(i + j) % 3] : COL.verde[(l + ((i >> 2) + (j >> 2)) % 2) % 4]);
  function bajo(m, l, caja, k, rnd) {
    const [x0, x1, z0, z1] = caja, y = 0.2 + (l + 4) * 0.15, c = l === -4 ? COL.honda : l === -3 ? COL.agua : l === -2 ? (rnd() < 0.2 ? COL.espuma : COL.agua) : (rnd() < 0.35 ? COL.arena : COL.espuma);
    m.cara([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], c, k);
  }
  // La malla de una isla a partir de su mapa: el techo de cada casilla y las paredes hacia las vecinas más bajas.
  MU.mallaIsla = function (mapa, sem) {
    const { n, N, T, celda } = mapa, rnd = GL.azar(sem), m = new GL.Malla();
    const nivel = (i, j) => (i < 0 || j < 0 || i >= n || j >= n ? -9 : N[i + j * n]);
    const alto = (i, j) => { const l = nivel(i, j); return l < 0 ? 0 : (l === 0 ? 1.2 : l * PISO) + (T[i + j * n] ? 3 + T[i + j * n] * 2.5 : 0); };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const l = nivel(i, j);
      if (l < -4) continue;
      const x0 = (i - n / 2) * celda, x1 = x0 + celda, z0 = (j - n / 2) * celda, z1 = z0 + celda, k = 0.95 + rnd() * 0.1;
      if (l < 0) { bajo(m, l, [x0, x1, z0, z1], k, rnd); continue; }
      const y = alto(i, j), c = T[i + j * n] ? COL.arbol[(i * 7 + j * 3) % 3] : colorDe(l, i, j);
      m.cara([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], c, k);
      const lado = (ya, p, q, s) => { if (ya < y) m.cara([p[0], ya, p[1]], [q[0], ya, q[1]], [q[0], y, q[1]], [p[0], y, p[1]], c, s * k); };
      lado(alto(i + 1, j), [x1, z0], [x1, z1], 0.74); lado(alto(i - 1, j), [x0, z0], [x0, z1], 0.56);
      lado(alto(i, j + 1), [x0, z1], [x1, z1], 0.64); lado(alto(i, j - 1), [x0, z0], [x1, z0], 0.82);
    }
    return m.subir();
  };

  // ---------- nubes ----------
  // Un banco de nubes: varias bolas achatadas, con la panza plana. `k` = 1 la talla fina, 3 la basta (un tercio de cubitos por lado).
  function mallaBanco(sem, k) {
    const rnd = GL.azar(sem), nx = 144 / k, ny = 33 / k, nz = 96 / k, bolas = [], n = 4 + Math.floor(rnd() * 5);
    for (let i = 0; i < n; i++) bolas.push([22 + rnd() * 100, 5 + rnd() * 6, 18 + rnd() * 60, 8 + rnd() * 10]);
    const blanco = hex('#ffffff'), panza = hex('#d5e3f5');
    return GL.cubitos(nx, ny, nz, { vox: [4 * k, 2.1 * k, 4 * k], color(x, y, z) {
      const X = (x + 0.5) * k, Y = (y + 0.5) * k, Z = (z + 0.5) * k;
      if (Y < 3) return null;
      for (const b of bolas) { const dx = X - b[0], dy = (Y - b[1] - 3) * 1.3, dz = Z - b[2]; if (dx * dx + dy * dy + dz * dz < b[3] * b[3]) return Y < 5 ? panza : blanco; }
      return null;
    } });
  }

  // ---------- el fondo: cielo y mar ----------
  function programaFondo() {
    return GL.programa(
      'attribute vec2 aP; varying vec2 vN; void main(){ vN=aP; gl_Position=vec4(aP,0.0,1.0); }',
      'precision ' + GL.alta + ' float; varying vec2 vN; uniform vec3 uOjo,uR,uU,uF; uniform vec3 uCielo,uMar,uSol; uniform float uTan,uAsp,uT,uConSol;' + GL.NIEBLA +
      'float h(vec2 p){ p=mod(p,1024.0); return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }' +
      'float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x),mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x),f.y); }' +
      'vec3 mar(vec2 p,float t){' +
      ' float lod=clamp(floor(log2(max(t,1.0)/230.0)),0.0,7.0), s=2.0*exp2(lod); vec2 c=floor(p/s), q=c*s;' +   // el píxel del mar crece con la distancia
      ' vec2 qt=floor(p/min(s,16.0))*min(s,16.0);' +                                                              // las manchas grandes no se cuadriculan de lejos
      ' float b=vn(qt/760.0)+(h(c)-0.5)*0.07*step(lod,3.0);' +
      ' vec3 col = b<0.36 ? vec3(0.09,0.36,0.72) : (b<0.62 ? vec3(0.13,0.45,0.83) : vec3(0.18,0.52,0.89));' +
      ' float bajo=vn(qt/540.0+31.7)+(h(c+7.0)-0.5)*0.05*step(lod,3.0);' +                                                     // bajos de arena bajo el agua
      ' if(bajo>0.78) col=vec3(0.22,0.60,0.91); if(bajo>0.83) col=vec3(0.36,0.73,0.92); if(bajo>0.88 && (lod>3.0 || h(c+3.0)>0.4)) col=vec3(0.88,0.85,0.64);' +
      ' vec2 c2=floor(vec2(p.x/(s*4.0),p.y/s)); float fase=floor(uT*1.2+h(c2)*7.0);' +                           // rayitas de espuma que van y vienen
      ' if(lod<4.0 && h(c2+fase*17.0)>0.985) col=vec3(0.80,0.92,1.0);' +
      ' return col; }' +
      'void main(){ vec3 d=normalize(uF+vN.x*uAsp*uTan*uR+vN.y*uTan*uU); vec3 col;' +
      ' if(d.y>=-0.0005){ float k=floor(clamp(d.y*1.7,0.0,1.0)*11.0)/11.0; col=mix(uBruma,uCielo,k);' +
      '  if(uConSol>0.5){ float s=dot(d,uSol);' +                                                                 // el sol bajo y su resplandor en franjas
      '   if(s>0.9984) col=vec3(1.0,0.95,0.74); else if(s>0.9955) col=vec3(1.0,0.80,0.42);' +
      '   else col=mix(col,vec3(1.0,0.56,0.30),floor(clamp((s-0.72)/0.28,0.0,1.0)*7.0)/7.0*0.55); } }' +
      ' else { float t=-uOjo.y/d.y; col=mix(mar(uOjo.xz+d.xz*t,t)*uMar,uBruma,niebla(t)); }' +
      ' gl_FragColor=vec4(col,1.0); }');
  }

  // ---------- crear y colocar ----------
  MU.crear = function () {
    gl = GL.gl; pFondo = programaFondo(); aP = gl.getAttribLocation(pFondo.p, 'aP');
    bufFondo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufFondo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
    const rnd = GL.azar(2026), formas = [31, 57, 83, 109].map((s) => ({ fina: MU.mallaIsla(MU.mapaIsla(s, 208), s), basta: MU.mallaIsla(MU.mapaIsla(s, 72), s) }));
    const bancos = [1, 2, 3, 4, 5, 6].map((s) => ({ fina: mallaBanco(s * 97, 1), basta: mallaBanco(s * 97, 3) }));
    MU.islas = [{ x: 500, z: -2600, forma: formas[0], giro: 1, e: 1.3 }];
    for (let i = 0; i < 13; i++) MU.islas.push({ x: (rnd() - 0.5) * LADO, z: (rnd() - 0.5) * LADO, forma: formas[i % 4], giro: Math.floor(rnd() * 4), e: 0.7 + rnd() * 1.1 });
    MU.nubes = [];
    for (let i = 0; i < 520; i++) MU.nubes.push({ x: (rnd() - 0.5) * LADO, z: (rnd() - 0.5) * LADO, y: 200 + rnd() * rnd() * 1500, forma: bancos[Math.floor(rnd() * 6)], giro: Math.floor(rnd() * 4), e: 0.4 + rnd() * 0.5 });
  };

  // El escenario: 'islas' (el de siempre) o 'barcelona' (el boceto de la ciudad, tarea #99: sin islas y con la ciudad, que se corta
  // la primera vez que se pide).
  MU.ponEscenario = function (nombre) {
    if (nombre === MU.escenario) return;
    if (nombre === 'barcelona') { A.ciudad.crear(); islasGuardadas = MU.islas; MU.islas = []; }
    else if (islasGuardadas) MU.islas = islasGuardadas;
    GL.ponAmbiente(nombre === 'barcelona' ? 'atardecer' : 'dia');
    MU.escenario = nombre;
  };

  // Todas las copias de (x, z) del mundo repetido que quedan a menos de `max` del ojo.
  const cerca = MU.cerca = (v, c) => v + LADO * Math.round((c - v) / LADO);
  function copias(x, z, ojo, max, f) {
    const bx = cerca(x, ojo[0]), bz = cerca(z, ojo[2]);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const px = bx + i * LADO, pz = bz + j * LADO, d = Math.hypot(px - ojo[0], pz - ojo[2]); if (d < max) f(px, pz, d); }
  }
  MU.copias = copias;

  // ---------- dibujar ----------
  // cam = { ojo, ejes: { s, u, f }, VP, fov, asp }. Deja el programa de mallas puesto y la profundidad encendida.
  MU.dibujar = function (cam, t) {
    const ojo = cam.ojo;
    MU.t = t;
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    gl.useProgram(pFondo.p); gl.bindBuffer(gl.ARRAY_BUFFER, bufFondo); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
    gl.uniform3fv(pFondo.u.uOjo, ojo); gl.uniform3fv(pFondo.u.uR, cam.ejes.s); gl.uniform3fv(pFondo.u.uU, cam.ejes.u); gl.uniform3fv(pFondo.u.uF, cam.ejes.f);
    const am = GL.ambiente; gl.uniform3fv(pFondo.u.uBruma, am.bruma); gl.uniform3fv(pFondo.u.uCielo, am.cielo); gl.uniform3fv(pFondo.u.uMar, am.mar);
    gl.uniform1f(pFondo.u.uConSol, am.sol ? 1 : 0); gl.uniform3fv(pFondo.u.uSol, GL.V.norma(am.sol || [0, 1, 0]));
    gl.uniform1f(pFondo.u.uTan, Math.tan(cam.fov / 2)); gl.uniform1f(pFondo.u.uAsp, cam.asp); gl.uniform1f(pFondo.u.uT, t);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    GL.empiezaMallas(cam.VP, ojo);
    const vistas = [];
    for (const n of MU.nubes) copias(n.x, n.z, ojo, 6200, (x, z, d) => vistas.push([n, x, z, d]));
    for (const [n, x, z, d] of vistas) if (d < 3600) GL.malla(n.forma.basta, M.varias(M.T(x, 1.2, z), M.RY(n.giro * Math.PI / 2), M.S(n.e, 0, n.e)), true);   // sombras sobre el mar
    return vistas;
  };
  // Lo sólido del mundo (después de las sombras, ya con profundidad).
  MU.dibujarSolido = function (cam, vistas) {
    const ojo = cam.ojo;
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    for (const i of MU.islas) copias(i.x, i.z, ojo, 10500, (x, z, d) => GL.malla(d < 2600 * i.e ? i.forma.fina : i.forma.basta, M.varias(M.T(x, 0, z), M.RY(i.giro * Math.PI / 2), M.S(i.e, i.e, i.e))));
    if (MU.escenario === 'barcelona') A.ciudad.dibujar(cam, MU.t);
    GL.tinte(...GL.ambiente.nubes);   // las nubes, más blancas por los lados (rosadas al atardecer)
    for (const [n, x, z, d] of vistas) GL.malla(d < 1500 ? n.forma.fina : n.forma.basta, M.varias(M.T(x, n.y, z), M.RY(n.giro * Math.PI / 2), M.S(n.e, n.e, n.e)));
    GL.tinte(1, 1, 1);
  };
})(WINGS);

;
// Fans of Wings · El programa de dibujo de la ciudad (boceto de Barcelona, tarea #99) y sus mallas. Cada vértice lleva posición,
// color y tres datos (aUV) que dicen qué es la cara: una PARED (u a lo largo, v en altura y la altura total; el programa le pinta
// las plantas, la cornisa, los bajos con toldos y escaparates, los balcones y las ventanas, encendidas o no), una AZOTEA (losetas),
// una CALLE (líneas de carril, pasos de cebra y la luz de las farolas, a partir de su sitio en el plano) o una cara LISA. De lejos
// las ventanas se agrupan en luces más gordas, para que la ciudad lejana sea un manto de luces que no parpadea. La luz del
// atardecer va cocida en el color: lo que mira al sol (detrás de Collserola), anaranjado; lo que le da la espalda, azulado.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const GL = A.gl, B = A.barcelona;
  const FA = A.fachadas = { triangulos: 0, pintados: 0 };
  let gl = null, prog = null, at = null, bufLote = null;
  const LISA = -1, AZOTEA = -2, CALLE = -3;
  FA.TIPO = { LISA, AZOTEA, CALLE };

  // ---------- la luz del atardecer ----------
  const SOL = (() => { const l = Math.hypot(0.33, 0.94); return [-0.33 / l, -0.94 / l]; })();   // hacia el sol, visto desde arriba (x, z)
  const AL_SOL = [1.22, 0.90, 0.60], A_LA_SOMBRA = [0.50, 0.52, 0.72];
  FA.LUZ = { techo: [1.0, 0.82, 0.64], suelo: [0.52, 0.53, 0.70], lisa: [0.92, 0.80, 0.68] };
  const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const por = (c, f) => [c[0] * f[0], c[1] * f[1], c[2] * f[2]];
  // El color de una pared cuya cara mira hacia (nx, nz).
  FA.luzPared = (col, nx, nz) => por(col, mezcla(A_LA_SOMBRA, AL_SOL, Math.max(0, nx * SOL[0] + nz * SOL[1])));
  FA.por = por;

  // ---------- el programa ----------
  const VENTANAS =
    'vec3 pared(vec3 c){ float u=vUV.x, v=vUV.y, h=vUV.z;' +
    ' float s=exp2(clamp(floor(log2(max(vD,420.0)/420.0)),0.0,3.0));' +                                  // de lejos, las ventanas se agrupan de 2, 4 y 8
    ' float pw=3.8*s, ph=3.4*s, piso=floor(v/ph), fy=fract(v/ph), col=floor(u/pw), fx=fract(u/pw), r=h1(vec2(col,piso)+s*17.0);' +
    ' if(s<1.5){' +
    '  if(mod(piso,2.0)>0.5) c*=0.94;' +                                                                  // las lonchas, una por planta
    '  if(v>h-1.0) return c*1.25;' +                                                                      // la cornisa
    '  if(piso<0.5){ float t=h1(vec2(col,91.0));' +                                                       // los bajos: toldo, escaparate encendido o persiana
    '   if(fy>0.66&&fy<0.86&&t>0.45) return t>0.8?vec3(0.75,0.20,0.16):(t>0.62?vec3(0.20,0.50,0.30):vec3(0.85,0.62,0.25));' +
    '   if(fy<0.66&&fx>0.1&&fx<0.9) return t>0.35?vec3(1.0,0.84,0.52):vec3(0.12,0.14,0.20);' +
    '   return c*0.6; }' +
    '  if(fy>0.14&&fy<0.3&&h1(vec2(col,3.0))>0.35) return fy>0.26?c*1.12:c*0.55; }' +                    // el balcón: losa y baranda
    ' if(fy>0.3&&fy<0.8&&fx>0.22&&fx<0.78){' +
    '  if(r>0.52+0.07*log2(s)) return r>0.93?vec3(0.78,0.90,1.0):vec3(1.0,0.80,0.46)*(0.75+0.5*fract(r*9.0));' +   // encendida (alguna, con la tele puesta)
    '  if(s<2.5) return vec3(0.09,0.12,0.20); }' +
    ' return c; }';
  const CALLES =
    'vec3 mitad(vec3 c,float s,float t,float cruce){' +                                                   // una calle: s = a través, t = a lo largo, cruce = lo que falta para la bocacalle
    ' if(abs(s)<0.4&&mod(t,10.0)<5.0) c=vec3(0.62,0.60,0.56);' +
    ' if(cruce>10.5&&cruce<15.0&&mod(s+10.0,2.6)<1.3) c=vec3(0.66,0.64,0.62);' +
    ' float g=1.0-length(vec2(abs(s)-8.5,mod(t,28.0)-14.0))/9.0; if(g>0.0) c+=vec3(1.0,0.70,0.34)*floor(g*4.0+1.0)*0.12;' +   // la luz de las farolas
    ' return c; }' +
    'vec3 calle(vec3 c){ if(vD>1500.0) return c*1.15;' +
    ' float sa=mod(vUV.x-uTrama.x+uTrama.z*0.5,uTrama.z)-uTrama.z*0.5, sb=mod(vUV.y-uTrama.y+uTrama.z*0.5,uTrama.z)-uTrama.z*0.5;' +
    ' bool ea=abs(sa)<10.0, eb=abs(sb)<10.0;' +
    ' if(ea&&!eb) return mitad(c,sa,vUV.y,abs(sb)); if(eb&&!ea) return mitad(c,sb,vUV.x,abs(sa)); return c; }';
  function programa() {
    return GL.programa(
      'attribute vec3 aPos; attribute vec3 aCol; attribute vec3 aUV; uniform mat4 uVP; uniform vec3 uOjo; varying vec3 vCol; varying vec3 vUV; varying float vD;' +
      'void main(){ vD=distance(aPos,uOjo); vCol=aCol; vUV=aUV; gl_Position=uVP*vec4(aPos,1.0); }',
      'precision ' + GL.alta + ' float; varying vec3 vCol; varying vec3 vUV; varying float vD; uniform float uNiebla; uniform vec3 uTrama;' + GL.NIEBLA +
      'float h1(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }' + VENTANAS + CALLES +
      'void main(){ vec3 c=vCol;' +
      ' if(vUV.z>0.0) c=pared(c); else if(vUV.z<-2.5) c=calle(c); else if(vUV.z<-1.5) c*=0.88+0.24*h1(floor(vUV.xy/3.0));' +
      ' gl_FragColor=vec4(mix(c,uBruma,niebla(vD)*uNiebla),1.0); }');
  }
  FA.crear = function () {
    if (prog) return;
    gl = GL.gl; prog = programa();
    at = { pos: gl.getAttribLocation(prog.p, 'aPos'), col: gl.getAttribLocation(prog.p, 'aCol'), uv: gl.getAttribLocation(prog.p, 'aUV') };
  };

  // ---------- mallas ----------
  // Qué lleva en aUV un vértice de una cara plana, según su tipo: la azotea, su sitio en el mundo; la calle, su sitio en el plano.
  function datos(p, tipo) {
    if (tipo === AZOTEA) return [p[0], p[2], AZOTEA];
    if (tipo === CALLE) return [p[0] + B.SALIDA.a, p[2] + B.SALIDA.b, CALLE];
    return [0, 0, LISA];
  }
  class Malla {
    constructor() { this.d = []; }
    v(p, c, uv) { this.d.push(p[0], p[1], p[2], c[0], c[1], c[2], uv[0], uv[1], uv[2]); }
    // Caras planas (miran arriba): `col` ya con su luz; tipo LISA si no se dice.
    tri(a, b, c, col, tipo) { for (const p of [a, b, c]) this.v(p, col, datos(p, tipo)); }
    cuadro(a, b, c, d, col, tipo) { this.tri(a, b, c, col, tipo); this.tri(a, c, d, col, tipo); }
    // Una pared de p a q (en x, z) entre y0 e y1. Con `alto` (metros de verdad) lleva ventanas; u0 desplaza el dibujo para que
    // dos paredes no salgan iguales.
    pared(p, q, y0, y1, col, alto, u0) {
      const nx = q[1] - p[1], nz = -(q[0] - p[0]), l = Math.hypot(nx, nz) || 1, c = FA.luzPared(col, nx / l, nz / l), o = u0 || 0;
      const uv = (u, v) => (alto ? [o + u, v, alto] : [0, 0, LISA]);
      const a0 = [p[0], y0, p[1]], a1 = [q[0], y0, q[1]], b1 = [q[0], y1, q[1]], b0 = [p[0], y1, p[1]];
      this.v(a0, c, uv(0, 0)); this.v(a1, c, uv(l, 0)); this.v(b1, c, uv(l, alto)); this.v(a0, c, uv(0, 0)); this.v(b1, c, uv(l, alto)); this.v(b0, c, uv(0, alto));
    }
    subir() {
      if (!this.d.length) return null;
      const buf = gl.createBuffer(), n = this.d.length / 9;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.d), gl.STATIC_DRAW);
      this.d = null;
      FA.triangulos += n / 3;
      return { buf, n };
    }
  }
  FA.Malla = Malla;

  // ---------- dibujar ----------
  function atributos() {
    gl.vertexAttribPointer(at.pos, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(at.col, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(at.uv, 3, gl.FLOAT, false, 36, 24);
  }
  FA.empieza = function (cam) {
    FA.pintados = 0;
    gl.useProgram(prog.p); gl.enableVertexAttribArray(at.pos); gl.enableVertexAttribArray(at.col); gl.enableVertexAttribArray(at.uv);
    gl.uniformMatrix4fv(prog.u.uVP, false, cam.VP); gl.uniform3fv(prog.u.uOjo, cam.ojo); gl.uniform1f(prog.u.uNiebla, 1);
    gl.uniform3fv(prog.u.uBruma, GL.ambiente.bruma); gl.uniform3f(prog.u.uTrama, B.MARINA, B.GRAN_VIA, B.PASO);
  };
  FA.pinta = function (m) {
    if (!m) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); atributos();
    gl.drawArrays(gl.TRIANGLES, 0, m.n);
    FA.pintados += m.n / 3;
  };
  // Lo que cambia en cada imagen (el tráfico): `datos` es un Float32Array con `n` vértices ya escritos.
  FA.pintaLote = function (datosLote, n) {
    if (!n) return;
    bufLote = bufLote || gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufLote); gl.bufferData(gl.ARRAY_BUFFER, datosLote.subarray(0, n * 9), gl.DYNAMIC_DRAW); atributos();
    gl.drawArrays(gl.TRIANGLES, 0, n);
    FA.pintados += n / 3;
  };
  FA.acaba = () => gl.disableVertexAttribArray(at.uv);
})(WINGS);

;
// Fans of Wings · La ciudad de Barcelona en dibujo (boceto de la tarea #99): convierte el plano de barcelona.js en mallas del
// programa de fachadas.js. Lo construido se dibuja el DOBLE de alto que en la realidad (elegido por Daniel el 18-11-2026, para que
// la ciudad luzca desde el aire); el plano sigue a tamaño real. Cada edificio es un prisma con su azotea; la ciudad va en baldosas
// de 4 × 4 manzanas con tres tallas: el detalle (árboles, casetas, depósitos y antenas de las azoteas, solo cerca), los edificios
// con sus solares y un bloque por manzana para lo lejano; las baldosas de detrás de la cámara no se pintan. El suelo (calles,
// avenidas, plazas, playa, puerto y espigones) es una malla aparte. Monumentos en monumentos.js, lo lejano en afueras.js y los
// coches en trafico.js.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const GL = A.gl, V = GL.V, hex = GL.hex, B = A.barcelona, FA = A.fachadas, T = FA.TIPO, LUZ = FA.LUZ;
  const CI = A.ciudad = { baldosas: [], suelo: null, sueloLejos: null, listo: false, triangulos: 0, pintados: 0, ms: 0 };
  const SUELO = 0.6, ALTO = 2, CERCA_DETALLE = 720, CERCA_EDIFICIOS = 2100, LADO_BALDOSA = 4;
  CI.SUELO = SUELO; CI.ALTO = ALTO;

  const pal = (l) => l.map(hex);
  const COL = CI.COL = {
    eixample: pal(['#e8d3a8', '#d9b98a', '#e6c7b0', '#cfa27a', '#f0e2c4', '#c98f6b', '#ddc49a', '#e2bf94', '#d99a7a', '#c7b6a0', '#e9d9b8', '#b98a6a']),
    vila: pal(['#f1ead8', '#e3cfae', '#d6b48c', '#efdcc0', '#e9c9a0', '#f4e6cf', '#dcc29c', '#e7d4b4', '#cfd6d8', '#e6b9a0', '#f0e0c8', '#d8c8b0']),
    poblenou: pal(['#b5654a', '#c97a55', '#e9dcc4', '#d8c3a0', '#a95a43', '#efe6d2', '#cf9f7a', '#d9a27c', '#9c6a58', '#c8b8a4', '#e0c9a6', '#b8785c']),
    torre: pal(['#7fa8c9', '#9cc0d8', '#6f97b8', '#a9c9dc', '#86b3c8', '#9fb9d6', '#7ab0c4', '#b3d0e0', '#6a8fb0', '#a3bfd2', '#8fb6cc', '#b8d2e2']),
    nave: pal(['#d8cdb5', '#c9b48e', '#c3d0d6', '#e2d6bc', '#cbbd9e', '#b9c8cf', '#d6c4a0', '#e4dcc8', '#b8a88c', '#cfd8dc', '#d0c0a0', '#e0d4bc']),
    techo: pal(['#cbb79a', '#c4a888', '#b9805e', '#d2c0a4', '#a8745a', '#c8b494']), techoNave: hex('#a9bcc4'), techoTorre: hex('#5f7f99'), patio: hex('#c9a27e'),
    calle: hex('#4a515c'), avenida: hex('#59626e'), mediana: hex('#5aa030'), acera: hex('#c2b6a0'), parque: pal(['#6ab030', '#5aa02c', '#74bb3c']),
    arbol: pal(['#2f7d32', '#276e2c', '#348a37', '#3d9440']), arena: hex('#ecd9a0'), paseo: hex('#e3d3b0'), ronda: hex('#444c57'), roca: pal(['#8e8a86', '#7a7672', '#9a9690']),
    muelle: hex('#d9cfba'), caseta: pal(['#e6dccb', '#d5c4a8', '#c9b9a4']), deposito: hex('#8fa0aa'), antena: hex('#3a3f48'),
  };

  // ---------- prismas ----------
  const xz = (p) => B.aDibujo(p[0], p[1]);
  const area = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  // Un prisma: el polígono convexo `pts` (plano) con sus paredes y su azotea. o = { y0 (de dónde sale), escala (1 para lo que no
  // se dobla, como los cerros), ventanas, semilla (para que cada edificio tenga sus ventanas), tipo de la tapa }.
  function prisma(m, pts, alto, col, techo, o) {
    const { y0 = SUELO, escala = ALTO, ventanas = false, semilla = 0, tipo = T.AZOTEA } = o || {};
    let P = pts.map(xz);
    if (area(P) < 0) P = P.reverse();   // siempre en el mismo sentido, para que la luz sepa hacia dónde mira cada pared
    const y1 = y0 + alto * escala, u0 = 30.4 * Math.floor(GL.h2(semilla, 7, 3) * 300), tapa = FA.por(techo, LUZ.techo);
    for (let i = 0; i < P.length; i++) m.pared(P[i], P[(i + 1) % P.length], y0, y1, col, ventanas ? alto : 0, u0 + i * 30.4);
    for (let i = 1; i + 1 < P.length; i++) m.tri([P[0][0], y1, P[0][1]], [P[i][0], y1, P[i][1]], [P[i + 1][0], y1, P[i + 1][1]], tapa, tipo);
  }
  CI.prisma = prisma;
  const rect = (a, b, w, d) => [[a - w / 2, b - d / 2], [a + w / 2, b - d / 2], [a + w / 2, b + d / 2], [a - w / 2, b + d / 2]];
  const semillaDe = (e) => Math.round(e.pts[0][0] * 3 + e.pts[0][1] * 7);

  function colorDe(e, zona) {
    if (e.tipo === 'torre') return [COL.torre[e.color], COL.techoTorre, true];
    if (e.tipo === 'nave') return [COL.nave[e.color], COL.techoNave, false];
    if (e.tipo === 'patio') return [COL.patio, COL.patio, false];
    const s = Math.abs(semillaDe(e));
    return [(COL[zona] || COL.eixample)[(e.color + (s & 1) * 8) % 12], COL.techo[s % 6], true];
  }
  function edificiosFinos(m, i, k) {
    const z = B.zona(i, k);
    for (const e of B.edificios(i, k)) { const [col, techo, ventanas] = colorDe(e, z); prisma(m, e.pts, e.alto, col, techo, { ventanas, semilla: semillaDe(e) }); }
  }
  // De lejos, la manzana es un bloque octogonal con la altura media de sus edificios.
  function manzanaBasta(m, i, k) {
    const es = B.edificios(i, k).filter((e) => e.tipo !== 'patio');
    if (!es.length) return;
    const c = B.centro(i, k), H = B.MANZANA / 2, L = B.CHAFLAN * Math.SQRT1_2, z = B.zona(i, k);
    const alto = es.reduce((s, e) => s + e.alto, 0) / es.length, [col, techo, ventanas] = colorDe(es[0], z);
    const oct = [[H - L, H], [-H + L, H], [-H, H - L], [-H, -H + L], [-H + L, -H], [H - L, -H], [H, -H + L], [H, H - L]].map(([a, b]) => [c.a + a, c.b + b]);
    prisma(m, oct, alto, col, techo, { ventanas, semilla: i * 131 + k });
  }
  CI.manzanaBasta = manzanaBasta;

  // ---------- el detalle de cerca: azoteas y árboles ----------
  // En la azotea de cada casa: la caseta de la escalera y, a veces, un depósito y una antena.
  function azotea(m, e, n) {
    if (e.tipo !== 'piso' && e.tipo !== 'torre') return;
    const [a, b] = B.media(e.pts), y0 = SUELO + e.alto * ALTO, r = (s) => GL.h2(n, s, 11), caja = { y0, escala: 1, tipo: T.LISA };
    prisma(m, rect(a + (r(1) - 0.5) * 4, b + (r(2) - 0.5) * 4, 4.5, 4), 4.5, COL.caseta[n % 3], COL.caseta[(n + 1) % 3], caja);
    if (r(3) > 0.55) prisma(m, rect(a + (r(4) - 0.5) * 7, b + (r(5) - 0.5) * 7, 2.4, 2.4), 3, COL.deposito, COL.deposito, caja);
    if (r(6) > 0.6) prisma(m, rect(a + (r(7) - 0.5) * 6, b + (r(8) - 0.5) * 6, 0.5, 0.5), 9 + r(9) * 5, COL.antena, COL.antena, caja);
  }
  function arbol(m, a, b, r) {
    const col = COL.arbol[Math.floor(r * 4)], lado = 6.5 + r * 3;
    prisma(m, rect(a, b, lado, lado), 9 + r * 5, col, col, { y0: SUELO + 4, escala: 1, tipo: T.LISA });
  }
  function arbolesDe(m, i, k) {
    const c = B.centro(i, k), H = B.MANZANA / 2 + 4, z = B.zona(i, k);
    let n = 0;
    const r = () => GL.h2(i * 31 + n, k * 17 + n++, 5);
    if (z === 'parque' || z === 'plaza') {
      for (let a = -H + 8; a < H - 4; a += 13) for (let b = -H + 8; b < H - 4; b += 13) if (r() > 0.35) arbol(m, c.a + a + r() * 5, c.b + b + r() * 5, r());
      return;
    }
    if (z === 'ronda' || z === 'templo') return;
    for (let t = -H + 10; t < H - 8; t += 14) for (const [a, b] of [[t, -H], [t, H], [-H, t], [H, t]]) if (!B.enAvenida(c.a + a, c.b + b)) arbol(m, c.a + a, c.b + b, r());
  }
  function detalleDe(m, i, k) {
    arbolesDe(m, i, k);
    B.edificios(i, k).forEach((e, n) => azotea(m, e, Math.abs(i * 977 + k * 131) + n));
  }

  // ---------- el suelo ----------
  // Un rectángulo del plano tumbado en el suelo (y metros por encima). tipo CALLE lleva marcas y farolas.
  function llano(m, a0, b0, a1, b1, col, y, tipo, luz) {
    const p = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(xz), h = SUELO + (y || 0);
    m.cuadro(...p.map((q) => [q[0], h, q[1]]), FA.por(col, luz || LUZ.suelo), tipo);
  }
  CI.llano = llano;
  function franjaAvenida(m, av, largo) {
    const { p, d } = av, n = [-d.b, d.a], w = av.ancho / 2;
    const pt = (t, s) => xz([p.a + d.a * t + n[0] * s, p.b + d.b * t + n[1] * s]);
    const q = (s0, s1, col, y) => { const a = pt(-largo, s0), b = pt(largo, s0), c = pt(largo, s1), e = pt(-largo, s1), h = SUELO + y; m.cuadro([a[0], h, a[1]], [b[0], h, b[1]], [c[0], h, c[1]], [e[0], h, e[1]], FA.por(col, LUZ.suelo)); };
    q(-w, w, COL.avenida, 0.05); q(-3.5, 3.5, COL.mediana, 0.1);
  }
  const bloque = (m, pts, alto, col, techo) => prisma(m, pts, alto, col, techo, { escala: 1, tipo: T.LISA });
  function costa(m, R) {
    const a0 = B.centro(R.i0, 0).a - 80, a1 = B.centro(R.i1, 0).a + 80, C = B.COSTA, pu = C.puerto, e = C.espigon;
    llano(m, a0, B.RONDA, a1, C.paseo, COL.ronda, 0.05);
    llano(m, a0, C.paseo, a1, C.playa, COL.paseo, 0.1, T.LISA, LUZ.lisa);   // la playa y el paseo, abiertos al sol bajo
    llano(m, a0, C.playa, a1, C.mar, COL.arena, 0, T.LISA, LUZ.lisa);
    for (let a = pu.a1 + 260; a < a1; a += e.cada) bloque(m, [[a, C.playa], [a + e.ancho, C.playa], [a + e.ancho, C.mar + e.largo], [a, C.mar + e.largo]], 2.2, COL.roca[0], COL.roca[2]);
    // El Port Olímpic: dique de fuera, los dos lados (con la bocana al este) y dos muelles dentro.
    bloque(m, [[pu.a0, pu.b1 - 22], [pu.a1, pu.b1 - 22], [pu.a1, pu.b1], [pu.a0, pu.b1]], 4, COL.roca[1], COL.roca[2]);
    bloque(m, [[pu.a0, C.mar - 10], [pu.a0 + 24, C.mar - 10], [pu.a0 + 24, pu.b1], [pu.a0, pu.b1]], 4, COL.roca[1], COL.roca[2]);
    bloque(m, [[pu.a1 - 24, C.mar - 10], [pu.a1, C.mar - 10], [pu.a1, pu.b1 - 110], [pu.a1 - 24, pu.b1 - 110]], 4, COL.roca[1], COL.roca[2]);
    for (const a of [pu.a0 + 130, pu.a0 + 260]) bloque(m, [[a, C.mar - 10], [a + 26, C.mar - 10], [a + 26, pu.b1 - 120], [a, pu.b1 - 120]], 1.6, COL.muelle, COL.muelle);
  }
  function suelo(R) {
    const m = new FA.Malla(), a0 = B.centro(R.i0, 0).a - 80, a1 = B.centro(R.i1, 0).a + 80, b0 = B.centro(0, R.k0).b - 80;
    llano(m, a0, b0, a1, B.RONDA, COL.calle, 0, T.CALLE);
    for (const av of B.AVENIDAS) franjaAvenida(m, av, 4200);
    for (let i = R.i0; i <= R.i1; i++) for (let k = R.k0; k <= R.k1; k++) {
      const z = B.zona(i, k), c = B.centro(i, k), H = B.MANZANA / 2;
      if (z === 'ronda') continue;
      llano(m, c.a - H, c.b - H, c.a + H, c.b + H, z === 'parque' || z === 'plaza' ? COL.parque[(i + k) & 1] : COL.acera, 0.15);
    }
    costa(m, R);
    return m.subir();
  }

  // ---------- crear ----------
  CI.crear = function () {
    if (CI.listo) return;
    const t0 = performance.now(), R = B.TRAMA;
    FA.crear(); FA.triangulos = 0;
    CI.suelo = suelo(R);
    for (let bi = R.i0; bi <= R.i1; bi += LADO_BALDOSA) for (let bk = R.k0; bk <= R.k1; bk += LADO_BALDOSA) CI.baldosas.push(baldosa(bi, bk, R));
    A.monumentos.crear();
    CI.sueloLejos = A.afueras.crear(CI.baldosas);
    CI.triangulos = FA.triangulos;
    CI.listo = true;
    CI.ms = Math.round(performance.now() - t0);
  };
  function baldosa(bi, bk, R) {
    const fina = new FA.Malla(), basta = new FA.Malla(), detalle = new FA.Malla();
    for (let i = bi; i < Math.min(bi + LADO_BALDOSA, R.i1 + 1); i++) for (let k = bk; k < Math.min(bk + LADO_BALDOSA, R.k1 + 1); k++) {
      edificiosFinos(fina, i, k); manzanaBasta(basta, i, k); detalleDe(detalle, i, k);
    }
    const c = B.centro(bi + (LADO_BALDOSA - 1) / 2, bk + (LADO_BALDOSA - 1) / 2), [x, z] = B.aDibujo(c.a, c.b);
    return { c: [x, 20, z], radio: B.PASO * LADO_BALDOSA * 0.75, fina: fina.subir(), basta: basta.subir(), detalle: detalle.subir() };
  }

  // ---------- dibujar ----------
  // Detrás de la cámara (con margen para el radio de la baldosa): no se pinta.
  const detras = (b, cam) => (b.c[0] - cam.ojo[0]) * cam.ejes.f[0] + (b.c[1] - cam.ojo[1]) * cam.ejes.f[1] + (b.c[2] - cam.ojo[2]) * cam.ejes.f[2] < -b.radio;
  // La ciudad entera con esta cámara (t = segundos, para el tráfico). Deja puesto el programa de las mallas, para lo que venga detrás.
  CI.dibujar = function (cam, t) {
    if (!CI.listo) return;
    FA.empieza(cam);
    FA.pinta(CI.sueloLejos); FA.pinta(CI.suelo);
    for (const b of CI.baldosas) {
      if (detras(b, cam)) continue;
      const d = V.dist(b.c, cam.ojo) - b.radio;
      FA.pinta(d < CERCA_EDIFICIOS ? b.fina : b.basta);
      if (d < CERCA_DETALLE) FA.pinta(b.detalle);
    }
    A.trafico.dibujar(cam, t);
    FA.acaba();
    GL.empiezaMallas(cam.VP, cam.ojo);
    CI.pintados = FA.pintados + A.monumentos.dibujar(cam);
  };
})(WINGS);

;
// Fans of Wings · Los monumentos de Barcelona en cubitos (boceto de la tarea #99), con sus medidas reales aproximadas: la Sagrada
// Família (torre de Jesús de 172,5 m, la de María, las cuatro de los evangelistas, las fachadas del Nacimiento y de la Pasión con
// sus campanarios, los portales, los pináculos de la nave y las puntas de colores), la Torre Glòries (144 m, cilindro con cúpula
// y fachada de colores encendida), el Hotel Arts y la Torre Mapfre (154 m, a cada lado de la calle de la Marina) y el Peix dorado
// de Gehry a sus pies. Cada uno es una rejilla de cubitos de motor.js (GL.cubitos) en varias tallas: cubitos de 1 m de cerca, de
// 2 m a media distancia y de 4 m de lejos. Como el resto de lo construido, se dibujan al doble de alto (y un cuarto más anchos,
// para que no queden como agujas).
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const GL = A.gl, M = GL.M, V = GL.V, hex = GL.hex, B = A.barcelona;
  const MO = A.monumentos = { lista: [] };
  const SUELO = 0.6, ESCALA = [1.25, 2, 1.25];
  const C = {
    nacimiento: hex('#b89a74'), pasion: hex('#d6c4a0'), nueva: hex('#ebe3cf'), hueco: hex('#5a4a3c'), nave: hex('#cdb995'), vidriera: hex('#ffcf6a'),
    punta: ['#f2c230', '#d8452e', '#5fae3a', '#ffffff'].map(hex), blanco: hex('#ffffff'), portal: hex('#3c2f26'),
    glories: ['#c9362b', '#e2652f', '#f0a23a', '#3b6fb6', '#5b9bd5', '#8fc4e6', '#d9eef7', '#2f4f8f'].map(hex),
    vidrio: hex('#2c4058'), marco: hex('#f4f2ec'), mapfre: hex('#3f6f96'), banda: hex('#e8eef2'), helipuerto: hex('#d8452e'), oro: hex('#e0b64a'), oroOscuro: hex('#b88a2a'),
    luz: hex('#ffd98a'), luzFria: hex('#cfe6ff'),
  };
  const osc = (c) => GL.tono(c, 0.88), claro = (c) => [Math.min(1, c[0] * 1.5 + 0.1), Math.min(1, c[1] * 1.5 + 0.1), Math.min(1, c[2] * 1.5 + 0.1)];
  const GLORIES_LUZ = C.glories.map(claro);
  const h = (X, Y, Z) => GL.h2(Math.floor(X) * 7 + Math.floor(Z) * 131, Math.floor(Y), 3);   // azar por metro (igual en todas las tallas)

  // ---------- la Sagrada Família (x a lo largo de la costa, z hacia el mar; la fachada de la Gloria mira al mar) ----------
  const TORRES = [
    { x: 0, z: -13, base: 40, alto: 172.5, r0: 10, r1: 3.2, col: C.nueva, punta: 3 },   // Jesús, con su cruz blanca
    { x: 0, z: -35, base: 40, alto: 138, r0: 7.5, r1: 2.6, col: C.nueva, punta: 3 },     // María, con su estrella
    { x: 15, z: -28, base: 40, alto: 135, r0: 6.5, r1: 2.2, col: C.nueva, punta: 0 }, { x: -15, z: -28, base: 40, alto: 135, r0: 6.5, r1: 2.2, col: C.nueva, punta: 1 },
    { x: 15, z: 2, base: 40, alto: 135, r0: 6.5, r1: 2.2, col: C.nueva, punta: 2 }, { x: -15, z: 2, base: 40, alto: 135, r0: 6.5, r1: 2.2, col: C.nueva, punta: 0 },
  ];
  // Los campanarios: cuatro en la fachada del Nacimiento (lado del Besòs, x > 0) y cuatro en la de la Pasión.
  [[-25.5, 98], [-16.5, 107], [-7.5, 107], [1.5, 98]].forEach(([z, alto], i) => TORRES.push({ x: 36, z, base: 0, alto, r0: 4.4, r1: 1.2, col: C.nacimiento, punta: i % 3 }));
  [[-25.5, 98], [-16.5, 112], [-7.5, 112], [1.5, 98]].forEach(([z, alto], i) => TORRES.push({ x: -36, z, base: 0, alto, r0: 4.4, r1: 1.2, col: C.pasion, punta: (i + 1) % 3 }));
  for (const t of TORRES) t.col2 = osc(t.col);

  function enTorre(t, X, Y, Z) {
    if (Y < t.base || Y > t.alto) return null;
    const k = (Y - t.base) / (t.alto - t.base), r = t.r0 + (t.r1 - t.r0) * Math.pow(k, 1.25), d = Math.hypot(X - t.x, Z - t.z);
    if (k > 0.86) return d < Math.max(1.1, r * (1 - (k - 0.86) * 4)) ? C.punta[t.punta] : null;   // la punta de mosaico
    if (d > r) return null;
    const ang = Math.atan2(Z - t.z, X - t.x);
    if (d > r - 2.2 && Math.floor(Y / 6) % 3 === 1 && Math.floor(ang * 2.5) % 2 === 0) return Math.floor(Y / 6) % 2 ? C.luz : C.hueco;   // las celosías (alguna, con luz dentro)
    return Math.floor(ang * 5 + 40) % 2 ? t.col : t.col2;                                          // las nervaduras
  }
  // Los portales: tres arcos en cada fachada lateral (Nacimiento y Pasión) y el grande de la Gloria, hacia el mar.
  const arco = (d, Y, ancho, alto) => Math.abs(d) < ancho * Math.sqrt(Math.max(0, 1 - Y / alto));
  function portal(X, Y, Z) {
    if (Math.abs(X) > 29 && Y < 24) return arco(Z + 21, Y, 3.4, 20) || arco(Z + 12, Y, 4.2, 24) || arco(Z + 3, Y, 3.4, 20);
    return Z > 42 && arco(X, Y, 9, 32);
  }
  // El cuerpo: nave, crucero, ábside y la fachada de la Gloria, con tejado a dos aguas, vidrieras encendidas y pináculos.
  function enCuerpo(X, Y, Z) {
    const nave = Math.abs(X) < 22 && Z > -15 && Z < 46, crucero = Math.abs(X) < 33 && Z > -29 && Z < 4, abside = Z <= -29 && Math.hypot(X, Z + 29) < 22;
    if (!nave && !crucero && !abside) return null;
    const techo = 45 + Math.max(0, 22 - Math.abs(X)) * 0.6;
    if (nave && Math.abs(X) > 19.5 && Y > techo && Y < 60 && ((Z + 15) % 9 + 9) % 9 < 2) return Y > 55 ? C.punta[Math.floor((Z + 15) / 9) % 3] : C.nueva;   // los pináculos, con su fruta
    if (Y > techo) return null;
    if (portal(X, Y, Z)) return C.portal;
    if (Y > 10 && Y < 38 && Math.floor(Y / 4) % 2 === 0 && Math.floor((X + Z) / 3) % 2 === 0) return C.vidriera;   // solo se ven las de fuera
    return Y > 43 ? C.nueva : C.nave;
  }
  function colorSagrada(X, Y, Z) {
    if (Math.abs(X) < 1.5 && Y > 166 && Y < 176 && (Math.abs(Z + 13) < 1.5 || (Y > 170 && Y < 173 && Math.abs(Z + 13) < 4))) return C.blanco;   // la cruz
    for (const t of TORRES) { const c = enTorre(t, X, Y, Z); if (c) return c; }
    return enCuerpo(X, Y, Z);
  }
  // Una rejilla de `ancho` × `alto` × `fondo` metros en cubitos de `vox` metros; color(X, Y, Z) en metros desde el centro de la base.
  function rejilla(ancho, alto, fondo, vox, color) {
    const nx = Math.ceil(ancho / vox), ny = Math.ceil(alto / vox), nz = Math.ceil(fondo / vox);
    return GL.cubitos(nx, ny, nz, { vox: [vox, vox, vox], color: (x, y, z) => color((x - nx / 2 + 0.5) * vox, (y + 0.5) * vox, (z - nz / 2 + 0.5) * vox) });
  }

  // ---------- la Torre Glòries: cilindro de 39 m que se cierra en cúpula a partir de 100 m; de rojos (abajo) a azules (arriba) ----------
  function colorGlories(X, Y, Z) {
    const d = Math.hypot(X, Z), r = Y < 100 ? 19.5 : 19.5 * Math.sqrt(Math.max(0, 1 - ((Y - 100) / 44) ** 2));
    if (d > r) return null;
    const a = h(X / 2, Y / 2, Z / 2), k = Math.min(7, Math.max(0, Math.floor(Y / 144 * 6 + a * 2.5)));
    return h(X, Y, Z) > 0.72 ? GLORIES_LUZ[k] : C.glories[k];   // los paneles encendidos
  }
  // ---------- las torres del Port Olímpic: 34 m de lado y 154 m ----------
  const fuera = (X, Z) => Math.max(Math.abs(X), Math.abs(Z)) > 16, aLoLargo = (X, Z) => (Math.abs(X) > Math.abs(Z) ? Z : X) + 17;
  const oficina = (X, Y, Z, cristal) => (h(X / 2, Y / 3, Z / 2) > 0.62 ? (h(X, Y, Z) > 0.5 ? C.luz : C.luzFria) : cristal);
  // El Hotel Arts: el esqueleto blanco por fuera (pilares, forjados cada 20 m y cruces) y cristal detrás.
  function colorArts(X, Y, Z) {
    if (Math.abs(X) > 17 || Math.abs(Z) > 17 || Y > 154) return null;
    if (Y > 152) return C.marco;
    if (!fuera(X, Z)) return C.vidrio;
    const u = aLoLargo(X, Z), f = Y % 20, c = u % 20;
    return u % 8 < 1.2 || f < 1.2 || Math.abs(c - f) < 1.3 || Math.abs(c - (20 - f)) < 1.3 ? C.marco : oficina(X, Y, Z, C.vidrio);
  }
  // La Torre Mapfre: cristal con bandas blancas y el helipuerto rojo arriba.
  function colorMapfre(X, Y, Z) {
    if (Math.abs(X) > 17 || Math.abs(Z) > 17 || Y > 154) return null;
    if (Y > 152) return Math.abs(X) < 6 && Math.abs(Z) < 6 ? C.helipuerto : C.banda;
    if (!fuera(X, Z)) return C.mapfre;
    return Y % 6 < 2 ? C.banda : oficina(X, Y, Z, C.mapfre);
  }
  // El Peix de Gehry: un pez dorado de 56 m de largo y 35 de alto, con su cola.
  function colorPeix(X, Y, Z) {
    const cuerpo = ((X + 4) / 24) ** 2 + ((Y - 20) / 10) ** 2 + (Z / 7) ** 2 < 1, cola = X > 18 && Math.abs(Y - 20) < (X - 18) * 1.4 && Math.abs(Z) < 2;
    if (!cuerpo && !cola) return Y < 8 && Math.abs(X) < 4 && Math.abs(Z) < 3 ? C.oroOscuro : null;   // el pie
    return Math.floor((X + Y) / 2) % 3 === 0 ? C.oroOscuro : C.oro;
  }

  // ---------- crear y dibujar ----------
  const enPlano = (a, b) => { const [x, z] = B.aDibujo(a, b); return [x, SUELO, z]; };
  // Las tallas de un monumento: [cubito en metros, hasta qué distancia se usa].
  const tallas = (medidas, color, lista) => lista.map(([vox, hasta]) => ({ malla: rejilla(...medidas, vox, color), hasta }));
  MO.crear = function () {
    const P = B.P, sf = B.centro(0, 0), CERCA = [[1, 900], [2, 1e9]];
    MO.lista = [
      { nombre: 'sagrada', p: enPlano(sf.a, sf.b), tallas: tallas([82, 178, 104], colorSagrada, [[1, 800], [2, 3000], [4, 1e9]]) },
      { nombre: 'torreGlories', p: enPlano(P.torreGlories.a, P.torreGlories.b), tallas: tallas([42, 146, 42], colorGlories, CERCA) },
      { nombre: 'arts', p: enPlano(P.arts.a, P.arts.b), tallas: tallas([36, 156, 36], colorArts, CERCA) },
      { nombre: 'mapfre', p: enPlano(P.mapfre.a, P.mapfre.b), tallas: tallas([36, 156, 36], colorMapfre, CERCA) },
      { nombre: 'peix', p: enPlano(P.arts.a + 36, P.arts.b + 44), tallas: tallas([60, 36, 16], colorPeix, CERCA) },
    ];
  };
  // Pinta los monumentos (con el programa de las mallas ya puesto) y dice cuántos triángulos han salido.
  MO.dibujar = function (cam) {
    let n = 0;
    for (const m of MO.lista) {
      const d = V.dist(m.p, cam.ojo), malla = m.tallas.find((t) => d < t.hasta).malla;
      GL.malla(malla, M.mul(M.T(m.p[0], m.p[1], m.p[2]), M.S(...ESCALA)));
      n += malla.n / 3;
    }
    return n;
  };
  MO.triangulos = () => MO.lista.reduce((s, m) => s + m.tallas.reduce((q, t) => q + t.malla.n / 3, 0), 0);
})(WINGS);

;
// Fans of Wings · Lo lejano de Barcelona (boceto de la tarea #99): alrededor del trozo con detalle, la trama sigue hasta el pie de
// la sierra con un bloque por manzana (baldosas de 6 × 6 manzanas, sin solares ni árboles), el suelo y la costa se alargan, y
// detrás quedan los cerros en terrazas: Collserola con el Tibidabo y la Torre de Collserola (288 m sobre el turó de Vilana), y
// Montjuïc con su castillo. Todo va en el programa de la ciudad (fachadas.js) y sale una sola vez, al crear la ciudad. Los cerros
// van a su altura de verdad (no se doblan, como lo construido).
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const GL = A.gl, hex = GL.hex, B = A.barcelona;
  const AF = A.afueras = {};
  const LADO = 6, VERDES = ['#3f7f34', '#4f8f3a', '#5c9e3f', '#6aa84a', '#77b352', '#86bf5c', '#94c867'].map(hex);
  const C = { blanco: hex('#f4f2ec'), rojo: hex('#d8452e'), castillo: hex('#c9a27e'), techoCastillo: hex('#b38c66') };

  const octogono = (a, b, r) => Array.from({ length: 8 }, (_, i) => { const t = (i + 0.5) * Math.PI / 4; return [a + Math.cos(t) * r, b + Math.sin(t) * r]; });
  // Una columna octogonal de y0 a y1 (para la Torre de Collserola, que no sale del suelo de la ciudad sino de lo alto del cerro).
  function columna(m, a, b, r, y0, y1, col) {
    const P = octogono(a, b, r).map(([p, q]) => B.aDibujo(p, q));
    for (let i = 0; i < 8; i++) m.pared(P[i], P[(i + 1) % 8], y0, y1, col);
    for (let i = 1; i < 7; i++) m.tri([P[0][0], y1, P[0][1]], [P[i][0], y1, P[i][1]], [P[i + 1][0], y1, P[i + 1][1]], col);
  }

  // Un cerro: siete terrazas octogonales, cada una más pequeña y más oscura que la de debajo.
  function cerro(m, q) {
    const n = 7;
    for (let s = 0; s < n; s++) {
      const r = q.radio * Math.pow(1 - s / n, 0.75), col = VERDES[n - 1 - s];
      A.ciudad.prisma(m, octogono(q.a, q.b, r), q.alto * (s + 1) / n, col, col, { escala: 1, tipo: A.fachadas.TIPO.LISA });
    }
  }
  function torreCollserola(m) {
    const t = B.P.torreCollserola, S = B.SITIOS.torreCollserola, y0 = A.ciudad.SUELO + S.base;
    columna(m, t.a, t.b, 3, y0, y0 + 230, C.blanco);              // el fuste
    columna(m, t.a, t.b, 13, y0 + 84, y0 + 136, C.blanco);        // la cápsula de las plataformas (de 84 m al mirador de 135 m)
    columna(m, t.a, t.b, 1.2, y0 + 230, y0 + S.alto, C.rojo);     // la antena
  }
  function castillo(m) {
    const p = B.P.montjuic, h = B.SITIOS.montjuic.alto, y0 = A.ciudad.SUELO + h;
    A.ciudad.prisma(m, [[-60, -60], [60, -60], [60, 60], [-60, 60]].map(([x, z]) => [p.a + x, p.b + z]), 16, C.castillo, C.techoCastillo, { y0: y0 - 4, escala: 1, tipo: A.fachadas.TIPO.LISA });
  }
  const llano = (m, a0, b0, a1, b1, col, y) => A.ciudad.llano(m, a0, b0, a1, b1, col, y);

  // Crea las baldosas lejanas (las añade a `baldosas`, con la misma malla para cerca y lejos) y devuelve la malla del suelo lejano.
  AF.crear = function (baldosas) {
    const T = B.TRAMA_LEJOS, CI = A.ciudad;
    for (let bi = T.i0; bi <= T.i1; bi += LADO) for (let bk = T.k0; bk <= T.k1; bk += LADO) {
      const m = new A.fachadas.Malla();
      for (let i = bi; i < Math.min(bi + LADO, T.i1 + 1); i++) for (let k = bk; k < Math.min(bk + LADO, T.k1 + 1); k++) if (B.hayLejos(i, k)) CI.manzanaBasta(m, i, k);
      const malla = m.subir();
      if (!malla) continue;
      const c = B.centro(bi + (LADO - 1) / 2, bk + (LADO - 1) / 2), [x, z] = B.aDibujo(c.a, c.b);
      baldosas.push({ c: [x, 20, z], radio: B.PASO * LADO * 0.75, fina: malla, basta: malla, detalle: null });
    }
    const m = new A.fachadas.Malla(), a0 = -9500, a1 = 6500, C2 = B.COSTA;
    llano(m, a0, B.P.tibidabo.b - 2500, a1, B.RONDA, CI.COL.calle, -0.4);
    llano(m, a0, B.RONDA, a1, C2.paseo, CI.COL.ronda, -0.3);
    CI.llano(m, a0, C2.paseo, a1, C2.playa, CI.COL.paseo, -0.3, undefined, A.fachadas.LUZ.lisa);
    CI.llano(m, a0, C2.playa, a1, C2.mar, CI.COL.arena, -0.3, undefined, A.fachadas.LUZ.lisa);
    for (const q of B.CERROS) cerro(m, q);
    torreCollserola(m); castillo(m);
    return m.subir();
  };
})(WINGS);

;
// Fans of Wings · La vida en las calles de Barcelona (boceto de la tarea #99): coches, taxis negros y amarillos y autobuses rojos
// que circulan por las calles de la trama (cada calle en un sentido, como en el Eixample), con los faros encendidos, y el tranvía
// por la Diagonal. No se guarda nada: en cada imagen se calcula, a partir de la hora, dónde está cada vehículo de las calles
// cercanas a donde mira la cámara, y se escriben sus cajas en un lote que pinta el programa de fachadas.js. Van al doble de
// tamaño, como los edificios.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const GL = A.gl, B = A.barcelona, FA = A.fachadas;
  const TR = A.trafico = { vehiculos: 0 };
  const RADIO = 430, CADA = 46, MAX_CAJAS = 1500, D = new Float32Array(MAX_CAJAS * 30 * 9);
  let n = 0;   // vértices escritos en esta imagen
  const FARO = [1, 0.95, 0.72], PILOTO = [1, 0.16, 0.1], LUZ_DENTRO = [1, 0.84, 0.55];
  const COCHES = ['#e8e6e0', '#b9bcc2', '#3a3f48', '#c23a2e', '#2f5f9e', '#d9d2c0', '#5a6068'].map(GL.hex);
  const TAXI = GL.hex('#17181c'), AMARILLO = GL.hex('#f2c230'), BUS = GL.hex('#c9302a'), TRAM = GL.hex('#eef2ee'), TRAM_VERDE = GL.hex('#3f9a6a');

  const CARAS = [   // las cinco caras que se ven de una caja (sin la de abajo), con su brillo
    [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1], 1], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1], 0.72], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1], 0.6],
    [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], 0.66], [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], 0.8]];
  // Una caja de (x0, y0, z0) a (x1, y1, z1). Con `luz`, todas las caras igual de brillantes (faros y ventanillas encendidas).
  function caja(x0, x1, y0, y1, z0, z1, col, luz) {
    if (n + 30 > MAX_CAJAS * 30) return;
    for (const [a, b, c, d, k] of CARAS) {
      const f = luz ? 1 : k * 0.8;
      for (const v of [a, b, c, a, c, d]) {
        const o = n++ * 9;
        D[o] = v[0] ? x1 : x0; D[o + 1] = v[1] ? y1 : y0; D[o + 2] = v[2] ? z1 : z0;
        D[o + 3] = col[0] * f; D[o + 4] = col[1] * f; D[o + 5] = col[2] * f; D[o + 6] = 0; D[o + 7] = 0; D[o + 8] = -1;
      }
    }
  }
  // Una caja centrada en (c, lat) sobre una calle: `largo` va a lo largo de la calle y `ancho` a través. porA = la calle va a lo largo de `a`.
  function enCalle(porA, c, lat, largo, ancho, y0, y1, col, luz) {
    const [x, z] = porA ? B.aDibujo(c, lat) : B.aDibujo(lat, c), dx = (porA ? largo : ancho) / 2, dz = (porA ? ancho : largo) / 2;
    caja(x - dx, x + dx, y0, y1, z - dz, z + dz, col, luz);
  }

  const Y = 0.9;
  function coche(porA, c, lat, sd, h) {
    const taxi = h > 0.8, col = taxi ? TAXI : COCHES[Math.floor(h * 8.7) % 7];
    enCalle(porA, c, lat, 9, 4.2, Y, Y + 2.4, col);
    enCalle(porA, c - sd * 0.6, lat, 5, 3.8, Y + 2.4, Y + 4.2, taxi ? AMARILLO : col);
    enCalle(porA, c + sd * 4.6, lat, 0.6, 3.8, Y + 0.8, Y + 1.8, FARO, true);
    enCalle(porA, c - sd * 4.6, lat, 0.6, 3.8, Y + 0.8, Y + 1.8, PILOTO, true);
  }
  function autobus(porA, c, lat, sd) {
    enCalle(porA, c, lat, 22, 5.2, Y, Y + 3, BUS);
    enCalle(porA, c, lat, 21.4, 5, Y + 3, Y + 5.4, LUZ_DENTRO, true);
    enCalle(porA, c, lat, 22, 5.2, Y + 5.4, Y + 6.4, BUS);
    enCalle(porA, c + sd * 11.2, lat, 0.6, 4.6, Y + 0.8, Y + 1.8, FARO, true);
    enCalle(porA, c - sd * 11.2, lat, 0.6, 4.6, Y + 0.8, Y + 1.8, PILOTO, true);
  }

  // ¿Hay calle con casas a los lados en este punto? (no en los parques, la ronda ni fuera del trozo)
  const K0 = B.GRAN_VIA - 5 * B.PASO - B.PASO / 2, I0 = B.MARINA - B.PASO / 2;
  function conCasas(porA, linea, c) {
    const otro = Math.round((c - (porA ? I0 : K0)) / B.PASO), zona = (d) => (porA ? B.zona(otro, linea + 5 + d) : B.zona(linea + d, otro));   // la calle `linea` a lo largo de `a` pasa entre las manzanas linea + 5 y linea + 6
    if (!(porA ? B.enTrozo(otro, linea + 5) && B.enTrozo(otro, linea + 6) : B.enTrozo(linea, otro) && B.enTrozo(linea + 1, otro))) return false;
    const z0 = zona(0), z1 = zona(1);
    return z0 !== 'ronda' && z1 !== 'ronda' && !(z0 === 'parque' && z1 === 'parque');
  }
  // Los vehículos de una calle (la número `linea` de las que van a lo largo de `a` o de `b`) que caen cerca del punto `c`.
  function calle(porA, linea, c, t) {
    const eje = (porA ? B.GRAN_VIA : B.MARINA) + linea * B.PASO, h0 = GL.h2(linea, porA ? 1 : 2, 31), sd = (linea + (porA ? 1 : 0)) & 1 ? 1 : -1;
    const corrido = h0 * CADA + sd * t * (11 + h0 * 7), k0 = Math.ceil((c - RADIO - corrido) / CADA), k1 = Math.floor((c + RADIO - corrido) / CADA);
    for (let k = k0; k <= k1; k++) {
      const h = GL.h2(k, linea * 2 + (porA ? 1 : 0), 37), pos = k * CADA + corrido;
      if (h < 0.3 || !conCasas(porA, linea, pos) || B.enAvenida(porA ? pos : eje, porA ? eje : pos, 4)) continue;
      const lat = eje + (k & 1 ? 3.4 : -3.4);
      if (h > 0.93) autobus(porA, pos, lat, sd); else coche(porA, pos, lat, sd, h);
      TR.vehiculos++;
    }
  }
  // El tranvía de la Diagonal: dos convoyes de cinco coches que van y vienen por la mediana.
  function tranvia(t) {
    const av = B.AVENIDAS[0];
    for (const [fase, sd] of [[0, 1], [1300, -1]]) {
      const s = ((t * 15 * sd + fase) % 2600 + 2600) % 2600 - 1300;
      for (let j = 0; j < 5; j++) {
        const [x, z] = B.aDibujo(av.p.a + av.d.a * (s + j * 7.6), av.p.b + av.d.b * (s + j * 7.6));
        caja(x - 3.4, x + 3.4, Y, Y + 3, z - 3.4, z + 3.4, j % 2 ? TRAM_VERDE : TRAM);
        caja(x - 3.3, x + 3.3, Y + 3, Y + 5.6, z - 3.3, z + 3.3, LUZ_DENTRO, true);
        caja(x - 3.4, x + 3.4, Y + 5.6, Y + 6.6, z - 3.4, z + 3.4, TRAM);
      }
    }
  }

  // Escribe y pinta el tráfico alrededor del punto del suelo al que mira la cámara (con el programa de fachadas ya puesto).
  TR.dibujar = function (cam, t) {
    n = 0; TR.vehiculos = 0;
    const f = cam.ejes.f, lejos = Math.min(700, cam.ojo[1] * 1.2), a = cam.ojo[0] + f[0] * lejos + B.SALIDA.a, b = cam.ojo[2] + f[2] * lejos + B.SALIDA.b;
    if (cam.ojo[1] < 1400) {
      const la = Math.round((a - B.MARINA) / B.PASO), lb = Math.round((b - B.GRAN_VIA) / B.PASO), m = Math.ceil(RADIO / B.PASO);
      for (let d = -m; d <= m; d++) { calle(false, la + d, b, t); calle(true, lb + d, a, t); }
    }
    tranvia(t);
    FA.pintaLote(D, n);
  };
})(WINGS);

;
// Fans of Wings · Efectos: explosiones, chispas y humo hechos de cubitos que viven en el mundo 3D (los pinta la vista con el
// lote del motor), el temblor de pantalla y los carteles grandes (¡SURVIVALBOT!, ¡LOS TENEMOS!…), que se pintan sobre el HUD.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const FX = A.efectos = { cubos: [], temblor: 0, carteles: [] };
  const hex = (h) => A.gl.hex(h);
  const FUEGO = ['#fff2a0', '#ffd23c', '#ff8a1c', '#f2541b', '#ffffff'], HUMO = ['#3a3d45', '#55585f', '#2a2d33'];
  const alAzar = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const esfera = (v) => { const a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1); return [Math.sin(b) * Math.cos(a) * v, Math.cos(b) * v, Math.sin(b) * Math.sin(a) * v]; };

  // p = punto del mundo en coordenadas de dibujo [x, y, z]; escala = tamaño (1 un becario, 3 el jefe).
  FX.explosion = function (p, escala, n) {
    for (let i = 0; i < (n || 22); i++) FX.cubos.push({ p: p.slice(), v: esfera((20 + Math.random() * 70) * escala), t: 0, vida: 0.45 + Math.random() * 0.6, tam: (1.4 + Math.random() * 2.6) * escala, col: hex(alAzar(FUEGO)), cae: 0 });
    for (let i = 0; i < 7; i++) FX.cubos.push({ p: p.slice(), v: esfera(14 * escala), t: 0, vida: 0.8 + Math.random() * 0.7, tam: (2 + Math.random() * 2.2) * escala, col: hex(alAzar(HUMO)), cae: -6 });
  };
  FX.chispas = function (p, escala, color) {
    for (let i = 0; i < 7; i++) FX.cubos.push({ p: p.slice(), v: esfera((30 + Math.random() * 60) * escala), t: 0, vida: 0.22 + Math.random() * 0.15, tam: 1.6 * escala, col: hex(color || '#ffd23c'), cae: 0 });
  };
  FX.humo = function (p, tam, color) { FX.cubos.push({ p: p.slice(), v: esfera(3), t: 0, vida: 0.7, tam, col: hex(color || '#e8ecf2'), cae: 0 }); };

  FX.cartel = function (texto, color, dura, sub) { FX.carteles = [{ texto, color, dura, t: 0, sub: sub || null }]; };   // uno cada vez
  FX.limpiar = function () { FX.cubos = []; FX.carteles = []; FX.temblor = 0; };

  FX.paso = function (dt) {
    for (const c of FX.cubos) { c.t += dt; c.p[0] += c.v[0] * dt; c.p[1] += (c.v[1] - c.cae * c.t) * dt; c.p[2] += c.v[2] * dt; }
    FX.cubos = FX.cubos.filter((c) => c.t < c.vida);
    for (const c of FX.carteles) c.t += dt;
    FX.carteles = FX.carteles.filter((c) => c.t < c.dura);
    FX.temblor = Math.max(0, FX.temblor - dt * 40);
  };

  // Los cubitos, al lote del motor: encogen al final de su vida.
  FX.alLote = function () {
    for (const c of FX.cubos) { const k = c.t / c.vida; A.gl.cubo(c.p, c.tam * (1 - k * k), c.col); }
  };

  // Carteles: entran de golpe, se quedan y se van encogiendo. cx = centro de la pantalla; pinta(g, cartel) lo dibuja (hud.js).
  FX.dibujarCarteles = function (g, pinta, cx) {
    for (const c of FX.carteles) {
      const queda = c.dura - c.t, k = c.t < 0.15 ? c.t / 0.15 : queda < 0.3 ? queda / 0.3 : 1;
      g.save(); g.translate(cx, 156); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.globalAlpha = k;
      pinta(g, c);
      g.restore();
    }
    g.globalAlpha = 1;
  };
})(WINGS);

;
// Fans of Wings · El fuego de los reactores: en vez de un cono fijo, un chorro de cubitos translúcidos que se comporta como fuego de
// verdad. Nace en el fondo de la tobera (que es hueca) y tiene tres capas: un resplandor tenue, un halo naranja que acaba en rojo y
// un centro claro (azulado al salir, blanco, amarillo). Crece con los gases (de crucero casi no asoma, con el turbo es largo),
// parpadea trozo a trozo y se dobla cuando el caza gira, porque cada trozo sale de donde estaba la tobera un instante antes. Los enemigos llevan la misma llama, recta. La vista llama a pintar() al final, con
// transparencia, para que el centro brille a través del halo.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const GL = A.gl, V = GL.V, L = A.llamas = { gas: 1 };
  // Metros y segundos. largo = la llama con los gases a 1; gases = cuánto de esa llama hay frenando, de crucero y con turbo (de crucero
  // casi no asoma de la tobera: se ve el resplandor de dentro); las tres capas (resplandor, halo y centro) y lo opaca que es cada una.
  const AJ = { largo: 4.6, ancho: 1.0, cola: 0.15, paso: 0.22, capas: [0.13, 0.3, 0.85], gases: { freno: 0.3, crucero: 0.6, turbo: 2.7 } };
  const AZUL = [0.8, 0.93, 1], BLANCO = [1, 0.98, 0.84], AMARILLO = [1, 0.84, 0.3], NARANJA = [1, 0.5, 0.1], ROJO = [0.78, 0.14, 0.05], BRASA = [1, 0.42, 0.08];
  let capas = [[], [], []], rastros = {};
  const mezcla = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const tiembla = (t, i) => 1 + Math.sin(t * 47 + i * 1.7) * 0.1 + Math.sin(t * 31 + i) * 0.07;
  // Un número entre 0 y 1 que cambia 30 veces por segundo y es distinto en cada trozo: el parpadeo del fuego (quieto en la pausa).
  const chispa = (t, i) => { const v = Math.sin(Math.floor(t * 30) * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
  // El color del centro a lo largo de la llama: azulado al salir, blanco, amarillo y naranja en la punta.
  function colorCentro(u) {
    if (u < 0.12) return mezcla(AZUL, BLANCO, u / 0.12);
    if (u < 0.45) return mezcla(BLANCO, AMARILLO, (u - 0.12) / 0.33);
    return mezcla(AMARILLO, NARANJA, (u - 0.45) / 0.55);
  }

  L.reiniciar = function () { rastros = {}; L.gas = AJ.gases.crucero; };

  // Un trozo de llama en p: su resplandor (grande y muy tenue), su halo y, hasta el 80 %, su centro. u = de 0 (fondo de la tobera) a
  // 1 (punta). La llama es estrecha al salir, engorda un poco y acaba en punta; cada trozo baila y cambia de tamaño a su aire.
  function trozo(p, u, ancho, t, i) {
    const forma = (0.7 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.5))) * Math.pow(1 - u, 0.55), vivo = 0.82 + 0.36 * chispa(t, i);
    const baile = ancho * 0.22 * u, q = [p[0] + (chispa(t, i + 31) - 0.5) * baile, p[1] + (chispa(t, i + 57) - 0.5) * baile, p[2] + (chispa(t, i + 83) - 0.5) * baile];
    capas[0].push([q, ancho * (1.9 * forma + 0.25) * vivo, BRASA]);
    capas[1].push([q, ancho * (1.15 * forma + 0.1) * vivo, mezcla(NARANJA, ROJO, u)]);
    if (u < 0.8) capas[2].push([q, ancho * 0.62 * forma * vivo, colorCentro(u / 0.8)]);
  }

  // Una llama recta (enemigos): sale de p hacia `atras` (vector unitario) con `largo` metros.
  L.recta = function (p, atras, largo, ancho, t) {
    const n = Math.max(5, Math.ceil(largo / AJ.paso)), l = largo * tiembla(t, p[0]);
    for (let i = 0; i < n; i++) { const u = i / (n - 1); trozo(V.suma(p, V.por(atras, u * l)), u, ancho, t, i); }
  };

  // La llama de una tobera de tu caza. p = la tobera ahora, atras = hacia dónde sopla, vel = la velocidad del caza (vector),
  // gases = 'freno' | 'crucero' | 'turbo'. Guarda por dónde ha pasado la tobera y dibuja cada trozo desde donde salió.
  L.tobera = function (clave, p, atras, vel, t, dt) {
    const r = rastros[clave] || (rastros[clave] = []);
    if (dt > 0) { r.push({ t, p: p.slice(), atras: atras.slice() }); while (r.length > 2 && t - r[0].t > AJ.cola * 2) r.shift(); }
    const largo = AJ.largo * L.gas * tiembla(t, clave.length), n = Math.max(8, Math.min(60, Math.ceil(largo / AJ.paso))), sopla = largo / AJ.cola;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), edad = u * AJ.cola, h = antes(r, t - edad) || { p, atras };
      trozo(V.suma(V.suma(h.p, V.por(vel, edad)), V.por(h.atras, sopla * edad)), u, AJ.ancho * (0.9 + 0.12 * Math.min(2.5, L.gas)), t, i + clave.length * 7);
    }
  };
  // Dónde estaba la tobera (y hacia dónde soplaba) en el instante `cuando`, mezclando las dos muestras que lo rodean.
  function antes(r, cuando) {
    if (!r.length) return null;
    let k = r.length - 1;
    while (k > 0 && r[k].t > cuando) k--;
    const a = r[k], b = r[Math.min(r.length - 1, k + 1)], m = b.t > a.t ? Math.max(0, Math.min(1, (cuando - a.t) / (b.t - a.t))) : 0;
    return { p: mezcla(a.p, b.p, m), atras: mezcla(a.atras, b.atras, m) };
  }

  // Los gases cambian poco a poco, para que la llama crezca y encoja en vez de saltar.
  L.gases = function (cual, dt) { L.gas += ((AJ.gases[cual] || AJ.gases.crucero) - L.gas) * Math.min(1, dt * 7); };

  // Al final de la imagen, de fuera adentro: el resplandor, muy tenue; el halo, translúcido; y el centro, casi opaco.
  L.pintar = function () {
    capas.forEach((capa, k) => { for (const [p, lado, col] of capa) GL.cubo(p, lado, col, true); GL.pintaLote(AJ.capas[k]); });
    capas = [[], [], []];
  };
})(WINGS);

;
// Fans of Wings · La vista: pone la cámara (desde arriba, de persecución, desde la cabina o dando vueltas al caza en los menús),
// dibuja el mundo y encima todo lo que vuela: tu caza con sus llamas y su estela, los enemigos, las balas, los misiles con su
// humo, los disparos enemigos, los premios en paracaídas y las explosiones. proyecta() dice en qué punto de la pantalla cae un
// punto del mundo, para el HUD (retícula, marcas de enemigos y flechas).
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const GL = A.gl, V = GL.V, M = GL.M, MU = A.mundo, MOD = A.modelos, FX = A.efectos, hex = GL.hex;
  const VI = A.vista = { CAMARAS: ['arriba', 'persecucion', 'cabina'], cam: null, modo: 1, antes: 1, mezcla: 1, dir: [0, 0, -1], golpes: {}, pesoCabina: 0 };
  const FOV = [0.6, 1.05, 1.2], ARRIBA = [0, 1, 0];
  const estela = [[], []]; let relojEstela = 0;
  const COLOR_TIRO = { cafe: hex('#8a4a22'), caja: hex('#ffd23c'), carta: hex('#ff7ac8') };
  const COLOR_PREMIO = { misiles: hex('#9fe0ff'), bombas: hex('#ffe14a'), reparacion: hex('#5fe05f'), combustible: hex('#ff8a2a') };
  const BLANCO = [1, 1, 1], BALA = hex('#fff2a0');

  VI.reiniciar = function () { estela[0].length = 0; estela[1].length = 0; VI.golpes = {}; A.llamas.reiniciar(); };
  VI.cambiaCamara = function () { VI.antes = VI.modo; VI.modo = (VI.modo + 1) % 3; VI.mezcla = 0; return VI.CAMARAS[VI.modo]; };
  VI.ponCamara = function (i) { VI.modo = VI.antes = i; VI.mezcla = 1; };
  VI.evento = function (ev, t) { if (ev.tipo === 'impacto') VI.golpes[ev.id] = t; };

  // Los ejes de un caza del dominio, en coordenadas de dibujo.
  const ejesDe = (j) => ({ p: GL.R(j.pos), r: GL.R(j.r), u: GL.R(j.u), f: GL.R(j.f) });
  // Los de un enemigo, que solo tiene dirección: se le pone el techo hacia arriba y se inclina al virar.
  function ejesDeEnemigo(en) {
    const f = GL.R(en.dir || { x: 0, y: 0, z: 1 });
    let r = V.cruz(f, ARRIBA); r = V.largo(r) < 0.01 ? [1, 0, 0] : V.norma(r);
    return { p: GL.R(en.pos), r, u: V.cruz(r, f), f };
  }

  function camaraDe(modo, a, orbita) {
    if (orbita !== null) return { ojo: V.suma(a.p, [Math.cos(orbita) * 58, 15, Math.sin(orbita) * 58]), mira: a.p, up: ARRIBA, fov: 0.8 };
    if (modo === 0) return { ojo: [a.p[0], a.p[1] + 600, a.p[2] + 190], mira: a.p, up: ARRIBA, fov: FOV[0] };   // el doble de lejos que en la 0.1.4
    if (modo === 1) return { ojo: V.suma(V.resta(a.p, V.por(VI.dir, 82)), [0, 24, 0]), mira: V.suma(V.suma(a.p, V.por(a.f, 34)), [0, 6, 0]), up: V.norma(V.suma([0, 0.8, 0], V.por(a.u, 0.2))), fov: FOV[1] };
    const ojo = V.suma(a.p, V.por(a.u, 2));
    return { ojo, mira: V.suma(ojo, V.por(a.f, 20)), up: a.u, fov: FOV[2] };
  }
  function ponCamara(a, orbita, dt) {
    VI.dir = V.norma(V.mezcla(VI.dir, a.f, Math.min(1, dt * 4)));
    VI.mezcla = Math.min(1, VI.mezcla + dt / 0.8);
    const s = VI.mezcla * VI.mezcla * (3 - 2 * VI.mezcla), c0 = camaraDe(VI.antes, a, orbita), c1 = camaraDe(VI.modo, a, orbita);
    const ojo = V.mezcla(c0.ojo, c1.ojo, s), fov = c0.fov + (c1.fov - c0.fov) * s, asp = GL.W / GL.H;
    if (FX.temblor > 0) { ojo[0] += (Math.random() - 0.5) * FX.temblor * 0.12; ojo[1] += (Math.random() - 0.5) * FX.temblor * 0.12; }
    const vista = M.mira(ojo, V.mezcla(c0.mira, c1.mira, s), V.norma(V.mezcla(c0.up, c1.up, s)));
    VI.pesoCabina = orbita !== null ? 0 : VI.modo === 2 ? s : VI.antes === 2 ? 1 - s : 0;
    VI.cam = { ojo, ejes: vista, VP: M.mul(M.persp(fov, asp, 2, 12000), vista.m), fov, asp };
    return VI.cam;
  }

  // Un punto del mundo (coordenadas de dibujo) en la pantalla del HUD (ancho × 720). delante = false si queda detrás de la cámara.
  VI.proyecta = function (p, ancho) {
    const m = VI.cam.VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15], k = 1 / Math.max(1e-6, Math.abs(w));
    const x = (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) * k, y = (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) * k;
    return { x: (x * 0.5 + 0.5) * ancho, y: (1 - (y * 0.5 + 0.5)) * 720, delante: w > 0, lejos: w };
  };
  // El mismo punto visto desde la cámara: x a la derecha, y arriba, z al frente (para las flechas de lo que queda fuera).
  VI.enCamara = function (p) { const d = V.resta(p, VI.cam.ojo), e = VI.cam.ejes, pe = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2]; return { x: pe(e.s), y: pe(e.u), z: pe(e.f) }; };

  // El tamaño al que algo pequeño se sigue viendo: nunca menos que una fracción de su distancia al ojo.
  const visible = (p, base, k) => Math.max(base, V.dist(p, VI.cam.ojo) * (k || 0.004));

  // El fuego de los reactores (llamas.js): el de los enemigos, recto; el tuyo sigue a las toberas y se dobla al girar.
  const LL = A.llamas;
  function llamasEnemigo(id, matriz, e, largo, t) {
    for (const q of MOD.medidas(id).toberas) LL.recta(M.punto(matriz, [q[0], q[1], q[2] - 0.6]), V.por(e.f, -1), largo, 0.9, t);
  }
  function llamasMias(esc, matriz, a) {
    const vel = V.por(a.f, esc.j.vel || 0), atras = V.por(a.f, -1);
    LL.gases(esc.gases, esc.dt);
    MOD.medidas(esc.cazaId).toberas.forEach((q, i) => LL.tobera(esc.cazaId + i, M.punto(matriz, [q[0], q[1], q[2] - 2.1]), atras, vel, esc.t, esc.dt));
  }

  function apuntaEstela(dt, matriz, id) {
    relojEstela += dt;
    if (relojEstela < 0.03) return;
    relojEstela = 0;
    const q = MOD.medidas(id).punta, der = [matriz[0], matriz[1], matriz[2]];
    estela[0].push({ p: M.punto(matriz, [-q[0], q[1], q[2]]), r: der }); estela[1].push({ p: M.punto(matriz, [q[0], q[1], q[2]]), r: der });
    for (const e of estela) if (e.length > 120) e.shift();
  }
  function estelaAlLote() {
    for (const e of estela) for (let i = 0; i + 1 < e.length; i++) {
      const a = e[i], b = e[i + 1], wa = visible(a.p, 0.08, 0.0026) * (0.2 + 0.8 * i / e.length), wb = visible(b.p, 0.08, 0.0026) * (0.2 + 0.8 * (i + 1) / e.length);
      GL.cuadro(V.suma(a.p, V.por(a.r, wa)), V.resta(a.p, V.por(a.r, wa)), V.resta(b.p, V.por(b.r, wb)), V.suma(b.p, V.por(b.r, wb)), BLANCO);
      GL.cuadro(V.suma(a.p, [0, wa, 0]), V.resta(a.p, [0, wa, 0]), V.resta(b.p, [0, wb, 0]), V.suma(b.p, [0, wb, 0]), BLANCO);
    }
  }

  function enemigos(a, t) {
    for (const en of (a.jefe ? a.enemigos.concat([a.jefe]) : a.enemigos)) {
      const e = ejesDeEnemigo(en), golpe = t - (VI.golpes[en.id] || -9) < 0.09, matriz = M.ejes(e.p, e.r, e.u, e.f);
      if (golpe) GL.tinte(2.4, 2.4, 2.4);
      GL.malla(MOD.enemigo[en.tipo], matriz);
      if (golpe) GL.tinte(1, 1, 1);
      llamasEnemigo(en.tipo, matriz, e, en.tipo === 'jefe' ? 6 : 3, t + en.id);
    }
  }

  // Balas, disparos enemigos, misiles (con su humo) y premios: todo cubitos que van al lote.
  function proyectiles(a, t) {
    for (const b of a.balas) { const p = GL.R(b.pos), tam = visible(p, 1.1, 0.004), d = V.por(V.norma(GL.R(b.v)), tam * 1.5); for (let i = 0; i < 4; i++) GL.cubo(V.resta(p, V.por(d, i)), tam * (1 - i * 0.12), i < 2 ? BALA : COLOR_PREMIO.combustible); }
    for (const s of a.tiros) { const p = GL.R(s.pos), tam = visible(p, 5, 0.012) * (1 + Math.sin(t * 20) * 0.15); GL.cubo(p, tam, COLOR_TIRO[s.clase] || BLANCO); GL.cubo(p, tam * 0.45, BLANCO); }
    for (const m of a.misiles) { const p = GL.R(m.pos), tam = visible(p, 1.6, 0.005), d = V.por(GL.R(m.dir), tam); GL.cubo(V.suma(p, d), tam, hex('#e63a2a')); GL.cubo(p, tam, BLANCO); GL.cubo(V.resta(p, d), tam, BLANCO); FX.humo(V.resta(p, V.por(d, 2)), tam * 1.6); }
    for (const pr of a.premios) premio(GL.R(pr.pos), COLOR_PREMIO[pr.tipo], t + pr.id);
  }
  function premio(p, col, t) {
    const tam = visible(p, 7, 0.016), sube = Math.sin(t * 3) * tam * 0.1;
    GL.cubo([p[0], p[1] + sube, p[2]], tam, col); GL.cubo([p[0], p[1] + sube, p[2]], tam * 0.5, BLANCO);
    for (let i = -2; i <= 2; i++) GL.cubo([p[0] + i * tam * 0.55, p[1] + sube + tam * (2.3 - Math.abs(i) * 0.3), p[2]], tam * 0.6, i % 2 ? BLANCO : hex('#ff8a2a'));   // el paracaídas
  }

  // Dibuja una imagen. esc = { j (caza del dominio), cazaId, aire (estado del aire o null), orbita (ángulo o null), dt, t, turbo }.
  VI.dibujar = function (esc) {
    const a = ejesDe(esc.j), cam = ponCamara(a, esc.orbita === undefined ? null : esc.orbita, esc.dt), matriz = M.ejes(a.p, a.r, a.u, a.f);
    apuntaEstela(esc.dt, matriz, esc.cazaId);
    const vistas = MU.dibujar(cam, esc.t);
    GL.malla(MOD.caza[esc.cazaId], M.varias(M.T(0, 1.4, 0), M.S(1, 0, 1), matriz), true);   // tu sombra en el mar
    MU.dibujarSolido(cam, vistas);
    if (esc.aire) enemigos(esc.aire, esc.t);
    if (VI.pesoCabina < 0.6) {
      GL.malla(MOD.caza[esc.cazaId], matriz);
      llamasMias(esc, matriz, a);
      estelaAlLote();
    }
    if (esc.aire) proyectiles(esc.aire, esc.t);
    FX.alLote();
    GL.conNiebla(false); GL.pintaLote(); LL.pintar(); GL.conNiebla(true);
  };
})(WINGS);

;
// Fans of Wings · Sonido: los mp3 de Yoshi que hay (audio/) si cargan; lo demás, pitidos sintetizados. Y la vibración del móvil.
// Con el ajuste SONIDO en NO (S.mudo) no suena nada; la vibración sigue.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const S = A.sonido = { mudo: false }, AUDIO = {};   // mudo: el ajuste de SONIDO del menú
  let AC = null;

  S.cargar = function () {
    for (const n of ['misil', 'explosion']) {
      const a = new Audio(); a.preload = 'auto';
      a.addEventListener('canplaythrough', () => { AUDIO[n] = a; }, { once: true });
      a.addEventListener('error', () => { AUDIO[n] = null; });
      a.src = 'audio/' + n + '.mp3';
    }
  };
  const pita = S.pita = function (f, dura, tipo, sube, vol) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const o = AC.createOscillator(), v = AC.createGain(), t = AC.currentTime;
      o.type = tipo || 'square'; o.frequency.setValueAtTime(f, t);
      if (sube) o.frequency.exponentialRampToValueAtTime(f * sube, t + dura);
      v.gain.setValueAtTime(vol || 0.1, t); v.gain.exponentialRampToValueAtTime(0.001, t + dura);
      o.connect(v).connect(AC.destination); o.start(t); o.stop(t + dura);
    } catch (err) { console.warn('Wings: sin sonido', err); }
  };
  const SINTE = {
    ametralladora: () => pita(900, 0.05, 'square', 0.4, 0.05),
    misil: () => pita(200, 0.5, 'sawtooth', 4, 0.1),
    explosion: () => { pita(90, 0.5, 'sawtooth', 0.3, 0.14); pita(50, 0.6, 'square', 0.5, 0.1); },
    fijado: () => { pita(1200, 0.08, 'square'); setTimeout(() => pita(1500, 0.1, 'square'), 110); },
    impacto: () => pita(300, 0.08, 'square', 0.6, 0.07),
    toque: () => pita(520, 0.06, 'square'),
    camara: () => pita(700, 0.08, 'triangle', 1.5),
    alarma: () => { for (let i = 0; i < 3; i++) setTimeout(() => pita(660, 0.18, 'square', 0.75, 0.1), i * 220); },
    fanfarria: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => pita(f, 0.2, 'square'), i * 120)),
    premio: () => [660, 880, 1100].forEach((f, i) => setTimeout(() => pita(f, 0.08, 'square'), i * 70)),
    premioSuelto: () => pita(880, 0.1, 'triangle', 1.3),
    error: () => pita(160, 0.2, 'sawtooth', 0.6, 0.08),
    turbo: () => { pita(110, 0.6, 'sawtooth', 3.2, 0.09); pita(60, 0.35, 'square', 2, 0.06); },
  };
  S.sonar = function (n, vol) {
    if (S.mudo) return;
    const a = AUDIO[n];
    if (a) { try { const c = a.cloneNode(); c.volume = vol || 0.5; c.play().catch(() => {}); return; } catch (err) { console.warn('Wings: sin audio', err); } }
    if (SINTE[n]) SINTE[n]();
  };
  S.vibrar = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (err) { console.warn('Wings: sin vibración', err); } };
})(WINGS);

;
// Fans of Wings · El estilo militar en pixel art de los menús y del HUD (docs/wings/MENUS.md): las piezas con las que se
// pintan todas las pantallas. Paneles azul oscuro con borde cian y esquinas en escalón, cabeceras cian, opciones (la elegida en
// ámbar), botones ochavados, barras de segmentos, filas de datos, franjas de aviso, sellos, el emblema del escuadrón, el mapa
// táctico, la barra de ayuda de abajo y las líneas de barrido. Todo en la pantalla lógica de 720 de alto.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const E = A.estilo = {};
  const C = E.C = { cian: '#5fe3ff', amb: '#ffb020', nar: '#ff8a1c', azul: '#0c2350', fondo: '#06122a', claro: '#bfe9ff', blanco: '#e8f6ff',
    rojo: '#ff5a3a', verde: '#6dff8a', borde: '#2a5c96', panel: 'rgba(8,26,62,.86)', isla: '#1f8a45' };
  const F = (n) => n + "px 'Press Start 2P', monospace";
  const SIN_TILDE = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U' };

  // En mayúsculas y sin tildes, como en las recreativas (la letra de píxeles no las dibuja bien).
  E.sinTilde = (s) => String(s).replace(/[ÁÉÍÓÚ]/g, (c) => SIN_TILDE[c]);
  E.may = (s) => E.sinTilde(String(s).toUpperCase());

  // Texto plano; con `sombra`, una sombra dura abajo a la derecha.
  E.t = function (g, s, x, y, tam, color, alin, sombra) {
    g.font = F(tam); g.textAlign = alin || 'left'; g.textBaseline = 'alphabetic';
    if (sombra) { const d = Math.max(2, Math.round(tam / 9)); g.fillStyle = sombra; g.fillText(s, x + d, y + d); }
    g.fillStyle = color; g.fillText(s, x, y);
  };
  E.ancho = (g, s, tam) => { g.font = F(tam); return g.measureText(s).width; };

  // Parte un texto en líneas que quepan en `ancho` con la letra de `tam` píxeles.
  E.lineas = function (g, s, ancho, tam) {
    g.font = F(tam);
    const out = []; let linea = '';
    for (const palabra of String(s).split(' ')) {
      const prueba = linea ? linea + ' ' + palabra : palabra;
      if (g.measureText(prueba).width > ancho && linea) { out.push(linea); linea = palabra; } else linea = prueba;
    }
    if (linea) out.push(linea);
    return out;
  };

  // El contorno de un panel: esquinas de arriba a la derecha y de abajo a la izquierda cortadas en tres escalones.
  function escalon(g, x, y, w, h, p) {
    g.beginPath();
    g.moveTo(x, y); g.lineTo(x + w - 3 * p, y);
    for (let i = 3; i > 0; i--) { g.lineTo(x + w - i * p, y + (4 - i) * p); g.lineTo(x + w - (i - 1) * p, y + (4 - i) * p); }
    g.lineTo(x + w, y + h); g.lineTo(x + 3 * p, y + h);
    for (let i = 3; i > 0; i--) { g.lineTo(x + i * p, y + h - (4 - i) * p); g.lineTo(x + (i - 1) * p, y + h - (4 - i) * p); }
    g.closePath();
  }

  // Un panel con su cabecera cian (título a la izquierda y dato a la derecha). Devuelve la y donde empieza el contenido.
  E.panel = function (g, x, y, w, h, cab, der) {
    escalon(g, x, y, w, h, 7);
    g.fillStyle = C.panel; g.fill(); g.strokeStyle = C.cian; g.lineWidth = 3; g.stroke();
    if (!cab) return y + 14;
    g.save(); escalon(g, x, y, w, h, 7); g.clip();
    g.fillStyle = C.cian; g.fillRect(x, y, w, 32);
    g.restore();
    E.t(g, cab, x + 14, y + 23, 12, C.fondo);
    if (der) E.t(g, der, x + w - 30, y + 23, 12, C.fondo, 'right');
    return y + 32;
  };

  // Una barra de n segmentos cuadrados, llenos hasta v (0 a 1).
  E.segs = function (g, x, y, n, v, color, tam) {
    const s = tam || 14, llenos = Math.round(Math.max(0, Math.min(1, v)) * n);
    for (let i = 0; i < n; i++) {
      const px = x + i * (s + 4);
      if (i < llenos) { g.fillStyle = color; g.fillRect(px, y, s, s); continue; }
      g.fillStyle = C.azul; g.fillRect(px, y, s, s); g.strokeStyle = C.borde; g.lineWidth = 1.5; g.strokeRect(px + 1, y + 1, s - 2, s - 2);
    }
    return n * (s + 4);
  };

  // Una fila de datos: nombre a la izquierda, valor a la derecha y una línea fina debajo.
  E.fila = function (g, x, y, w, nombre, valor, color, tam) {
    const t = tam || 12;
    E.t(g, nombre, x, y, t, C.claro);
    if (valor != null) E.t(g, String(valor), x + w, y, t, color || C.blanco, 'right');
    g.fillStyle = 'rgba(42,92,150,.7)'; g.fillRect(x, y + 9, w, 2);
  };

  // Una opción de menú. z = { x, y, w, h }; elegida, en ámbar con sombra dura y las flechas; peligro, en rojo.
  E.opcion = function (g, z, etiqueta, sub, elegida, peligro) {
    const tam = Math.min(19, Math.floor((z.w - 60) / Math.max(8, etiqueta.length + (sub ? sub.length * 0.6 + 3 : 2))), Math.floor(z.h * 0.42));
    if (elegida) {
      g.fillStyle = C.fondo; g.fillRect(z.x + 7, z.y + 7, z.w, z.h);
      g.fillStyle = C.amb; g.fillRect(z.x, z.y, z.w, z.h);
      g.fillStyle = '#fff'; g.fillRect(z.x, z.y, 7, z.h);
      E.t(g, '>>', z.x + z.w - 18, z.y + z.h / 2 + 8, 15, C.fondo, 'right');
    } else {
      g.fillStyle = 'rgba(12,35,80,.72)'; g.fillRect(z.x, z.y, z.w, z.h);
      g.fillStyle = peligro ? C.rojo : C.borde; g.fillRect(z.x, z.y, 7, z.h);
    }
    const color = elegida ? C.fondo : peligro ? C.rojo : C.claro;
    E.t(g, etiqueta, z.x + 26, z.y + z.h / 2 + tam / 2, tam, color);
    if (sub) E.t(g, sub, z.x + z.w - (elegida ? 62 : 28), z.y + z.h / 2 + 5, Math.max(10, Math.round(tam * 0.58)), color, 'right');
  };

  // Un botón con dos esquinas en chaflán: el principal, naranja con borde blanco; el secundario, azul oscuro con borde cian.
  E.boton = function (g, z, etiqueta, principal, tam, pulsa) {
    const p = 14, baja = pulsa ? 3 : 0, x = z.x, y = z.y + baja;
    const forma = (dx, dy) => { g.beginPath(); g.moveTo(x + dx + p, y + dy); g.lineTo(x + dx + z.w, y + dy); g.lineTo(x + dx + z.w, y + dy + z.h - p); g.lineTo(x + dx + z.w - p, y + dy + z.h); g.lineTo(x + dx, y + dy + z.h); g.lineTo(x + dx, y + dy + p); g.closePath(); };
    forma(7 - baja, 7 - baja); g.fillStyle = C.fondo; g.fill();
    forma(0, 0); g.fillStyle = principal ? C.nar : C.azul; g.fill();
    g.strokeStyle = principal ? '#fff' : C.cian; g.lineWidth = 3; g.stroke();
    E.t(g, etiqueta, x + z.w / 2, y + z.h / 2 + tam / 2, tam, principal ? C.fondo : C.cian, 'center');
  };

  // Un botón táctil ochavado (b = { x, y, r }) que se hunde al pulsarlo.
  E.ocho = function (g, b, color, etiqueta, tam) {
    const baja = b.pulsado != null ? 5 : 0;
    const forma = (r, dy) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(b.x + Math.cos(a) * r, b.y + dy + Math.sin(a) * r); } g.closePath(); };
    forma(b.r + 4, 7); g.fillStyle = 'rgba(6,18,42,.75)'; g.fill();
    forma(b.r, baja); g.fillStyle = color; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
    if (etiqueta) E.t(g, etiqueta, b.x, b.y + baja + tam / 2, tam, C.fondo, 'center');
  };

  // Franja de aviso a rayas ámbar y negras.
  E.franja = function (g, x, y, w, h) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = C.fondo; g.fillRect(x, y, w, h);
    g.fillStyle = C.amb;
    for (let i = -h; i < w + h; i += 22) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + h, y); g.lineTo(x + i + h + 11, y); g.lineTo(x + i + 11, y + h); g.fill(); }
    g.restore();
  };

  // La línea cian con su remate grueso a la derecha.
  E.linea = function (g, x, y, w) { g.fillStyle = C.cian; g.fillRect(x, y, w, 3); g.fillRect(x + w - 52, y - 5, 52, 13); };

  // Un sello rojo girado, de tampón.
  E.sello = function (g, s, x, y, giro, tam) {
    const t = tam || 12, w = E.ancho(g, s, t) + 28;
    g.save(); g.translate(x, y); g.rotate(giro); g.globalAlpha = 0.85;
    g.strokeStyle = C.rojo; g.lineWidth = 3; g.strokeRect(-w / 2, -t - 8, w, t * 2 + 12);
    E.t(g, s, 0, t / 2 - 1, t, C.rojo, 'center');
    g.restore();
  };

  // El emblema del escuadrón: un escudo con el conejo y dos alas. (x, y) = arriba a la izquierda; k = tamaño de cada píxel.
  E.emblema = function (g, x, y, k) {
    const r = (c, px, py, w, h) => { g.fillStyle = c; g.fillRect(x + px * k, y + py * k, w * k, h * k); };
    g.fillStyle = C.cian; g.beginPath(); g.moveTo(x + 3 * k, y); g.lineTo(x + 21 * k, y); g.lineTo(x + 21 * k, y + 14 * k); g.lineTo(x + 12 * k, y + 23 * k); g.lineTo(x + 3 * k, y + 14 * k); g.fill();
    g.fillStyle = C.azul; g.beginPath(); g.moveTo(x + 5 * k, y + 2 * k); g.lineTo(x + 19 * k, y + 2 * k); g.lineTo(x + 19 * k, y + 13 * k); g.lineTo(x + 12 * k, y + 20 * k); g.lineTo(x + 5 * k, y + 13 * k); g.fill();
    r(C.amb, 0, 5, 3, 2); r(C.amb, 0, 7, 2, 2); r(C.amb, 21, 5, 3, 2); r(C.amb, 22, 7, 2, 2);   // las alas
    r(C.amb, 4, 3, 16, 2);
    r('#fff', 9, 6, 2, 6); r('#fff', 13, 6, 2, 6); r('#fff', 8, 11, 8, 6);   // orejas y cara
    r(C.fondo, 10, 13, 1, 1); r(C.fondo, 13, 13, 1, 1); r(C.nar, 11, 15, 2, 1);
  };

  // El mapa táctico: rejilla, islas, enemigos en rojo, tu caza (triángulo cian que apunta adonde vuelas) y la ruta en ámbar.
  // d = { pos: { x, z } (metros, z norte), rumbo, enemigos: [{ x, z }], zona: { x, z } o null, alcance (metros a cada lado) }
  E.mapa = function (g, x, y, w, h, d) {
    const k = w / (2 * d.alcance), cx = x + w * 0.3, cy = y + h * 0.62, MU = A.mundo;
    const aPantalla = (dx, dz) => [cx + dx * k, cy - dz * k];
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = C.fondo; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(42,92,150,.55)';
    for (let i = 0; i <= w; i += 35) g.fillRect(x + i, y, 1.5, h);
    for (let i = 0; i <= h; i += 35) g.fillRect(x, y + i, w, 1.5);
    for (const i of (MU ? MU.islas : [])) {   // las islas están en coordenadas de dibujo (su z es el sur)
      const dx = MU.cerca(i.x, d.pos.x) - d.pos.x, dz = -(MU.cerca(i.z, -d.pos.z) + d.pos.z), [px, py] = aPantalla(dx, dz), r = Math.max(6, 520 * i.e * k);
      g.fillStyle = C.isla; g.strokeStyle = '#4de07a'; g.lineWidth = 2;
      g.fillRect(px - r, py - r * 0.6, r * 2, r * 1.2); g.fillRect(px - r * 0.5, py - r, r, r * 2);
      g.strokeRect(px - r, py - r * 0.6, r * 2, r * 1.2);
    }
    const objetivo = d.zona || d.enemigos[0];
    if (objetivo) {
      const [ox, oy] = aPantalla(objetivo.x - d.pos.x, objetivo.z - d.pos.z);
      g.strokeStyle = C.amb; g.lineWidth = 3; g.setLineDash([9, 8]); g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo((cx + ox) / 2, Math.max(cy, oy) + 18, ox, oy); g.stroke();
      if (d.zona) { g.strokeStyle = C.rojo; g.lineWidth = 2; g.setLineDash([6, 5]); g.strokeRect(ox - 48, oy - 42, 96, 84); E.t(g, d.zona.nombre, ox - 46, oy - 50, 9, C.rojo); }
      g.setLineDash([]);
    }
    g.fillStyle = C.rojo;
    for (const en of d.enemigos) { const [px, py] = aPantalla(en.x - d.pos.x, en.z - d.pos.z); g.beginPath(); g.moveTo(px, py - 8); g.lineTo(px + 8, py); g.lineTo(px, py + 8); g.lineTo(px - 8, py); g.fill(); }
    g.translate(cx, cy); g.rotate(d.rumbo || 0);
    g.fillStyle = C.cian; g.beginPath(); g.moveTo(0, -11); g.lineTo(9, 9); g.lineTo(-9, 9); g.fill();
    g.restore();
  };

  // La barra de ayuda de abajo. ayudas = [[tecla, texto]…] (la tecla va en un recuadro cian); der = texto a la derecha.
  E.pie = function (g, W, ayudas, der) {
    const y = 682;
    g.fillStyle = 'rgba(6,18,42,.95)'; g.fillRect(0, y, W, 38); g.fillStyle = C.cian; g.fillRect(0, y, W, 3);
    let x = 26;
    for (const [tecla, texto] of ayudas) {
      const w = E.ancho(g, tecla, 10) + 14;
      g.fillStyle = C.cian; g.fillRect(x, y + 11, w, 20);
      E.t(g, tecla, x + 7, y + 26, 10, C.fondo);
      E.t(g, texto, x + w + 8, y + 26, 10, C.claro);
      x += w + 8 + E.ancho(g, texto, 10) + 22;
    }
    if (der) E.t(g, der, W - 26, y + 26, 10, C.cian, 'right');
  };

  // Las dos esquinas de encuadre de arriba y las líneas de barrido por encima de todo.
  E.marco = function (g, W) {
    g.strokeStyle = C.cian; g.lineWidth = 3;
    g.beginPath(); g.moveTo(16, 44); g.lineTo(16, 16); g.lineTo(44, 16); g.moveTo(W - 44, 16); g.lineTo(W - 16, 16); g.lineTo(W - 16, 44); g.stroke();
  };
  E.barrido = function (g, W) { g.fillStyle = 'rgba(6,18,42,.16)'; for (let y = 5; y < 720; y += 7) g.fillRect(0, y, W, 2); };

  // Oscurece el mundo de detrás: 'lado' deja ver el caza a la derecha (título y hangar); 'todo', la pantalla entera.
  E.tinte = function (g, W, modo) {
    if (modo === 'todo') { g.fillStyle = 'rgba(6,18,42,.62)'; g.fillRect(0, 0, W, 720); return; }
    const gr = g.createLinearGradient(0, 0, W, 0);
    gr.addColorStop(0, 'rgba(6,18,42,.9)'); gr.addColorStop(0.36, 'rgba(6,18,42,.55)'); gr.addColorStop(0.62, 'rgba(6,18,42,.1)'); gr.addColorStop(1, 'rgba(6,18,42,.4)');
    g.fillStyle = gr; g.fillRect(0, 0, W, 720);
  };

  E.reloj = (t) => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  E.dentro = (p, z) => p.x >= z.x - 6 && p.x <= z.x + z.w + 6 && p.y >= z.y - 6 && p.y <= z.y + z.h + 6;
})(WINGS);

;
// Fans of Wings · El HUD (se pinta sobre el mundo 3D, en una pantalla lógica de 720 de alto y el ancho que dé el aparato), con el
// estilo militar de estilo.js: panel de estado del caza (escudo, combustible, misiles y turbo), objetivos, panel del radar con los
// puntos, cintas de velocidad y altura, rumbo, la retícula, las marcas y flechas de los enemigos y la barra de abajo. En el móvil,
// los mandos táctiles (palanca donde apoyas el dedo y botones ochavados CAÑÓN, MISIL, TURBO, FRENO y CÁMARA); en el PC, las teclas
// en la barra de ayuda. La cabina está en cabina.js.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const F = (n) => n + "px 'Press Start 2P', monospace", E = A.estilo, C = E.C;
  const UI = A.ui = { W: 1280, botones: { fuego: { r: 76 }, especial: { r: 56 }, turbo: { r: 50 }, freno: { r: 44 }, camara: { r: 44 }, pausa: { r: 26 } } };
  const COLOR = { becario: '#6f95ff', caja: '#ffd23c', jefe: '#ff5a3a' };

  // Los botones van pegados al borde derecho, mida lo que mida la pantalla; la pausa, arriba, al lado del panel de estado.
  UI.medida = function (ancho) {
    const B = UI.botones;
    UI.W = ancho;
    Object.assign(B.fuego, { x: ancho - 122, y: 562 }); Object.assign(B.especial, { x: ancho - 278, y: 598 });
    Object.assign(B.turbo, { x: ancho - 407, y: 598 }); Object.assign(B.freno, { x: ancho - 400, y: 494 });
    Object.assign(B.camara, { x: ancho - 110, y: 416 }); Object.assign(B.pausa, { x: 462, y: 50 });
  };

  // La letra de píxeles dibuja las mayúsculas con tilde como minúsculas: en pantalla van sin tilde (como en las recreativas).
  const SIN_TILDE = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U' };
  function texto(g, t, x, y, tam, color, alin) {
    t = String(t).replace(/[ÁÉÍÓÚ]/g, (c) => SIN_TILDE[c]);
    g.font = F(tam); g.textAlign = alin || 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    g.lineWidth = Math.max(4, tam / 4.5); g.strokeStyle = '#0b1a3a'; g.strokeText(t, x, y);
    g.fillStyle = color; g.fillText(t, x, y);
  }
  UI.texto = texto;

  function barra(g, x, y, w, h, v, color) {
    g.fillStyle = '#0b1a3a'; g.fillRect(x - 3, y - 3, w + 6, h + 6);
    g.fillStyle = '#16305e'; g.fillRect(x, y, w, h);
    g.fillStyle = color; g.fillRect(x, y, w * Math.max(0, Math.min(1, v)), h);
  }
  UI.barra = barra;
  const parpadea = (ms) => Math.floor(performance.now() / ms) % 2 === 1;

  function estado(g, e) {
    const c = e.caza, K = e.aj.combustible, j = e.aire.jugador, bajo = e.escudo / c.escudo < 0.3, poco = e.combustible < K.aviso, x = 28, y = 22;
    E.panel(g, x, y, 390, 166, e.aj.codigos[c.id] + ' ' + E.may(tr(c.nombre)), bajo ? E.may(tr('DAÑADO')) : 'OK');
    const fila = (n, k, pinta) => { E.t(g, E.may(tr(n)), x + 18, y + 62 + k * 30, 12, C.claro); pinta(x + 124, y + 48 + k * 30); };
    fila('ESCUDO', 0, (px, py) => E.segs(g, px, py, 12, e.escudo / c.escudo, bajo ? (parpadea(160) ? '#fff' : C.rojo) : C.verde));
    fila('COMB', 1, (px, py) => E.segs(g, px, py, 12, e.combustible / K.max, poco && parpadea(250) ? C.rojo : C.amb));
    fila('MISIL', 2, (px, py) => { for (let i = 0; i < c.misiles; i++) { g.fillStyle = i < e.misiles ? '#fff' : C.borde; g.fillRect(px + i * 16, py - 2, 9, 18); } });
    fila('TURBO', 3, (px, py) => E.segs(g, px, py, 12, j.turbo, j.conTurbo ? (parpadea(90) ? '#fff' : C.nar) : j.turbo < 1 ? C.borde : C.cian));
    if (e.combo > 1) texto(g, tr('RABIA') + ' x' + e.combo, x, y + 196, 12, C.nar, 'left');
  }

  // Los objetivos van centrados si caben; si no, en el hueco entre el botón de pausa y el radar.
  function progreso(g, e) {
    const a = e.aire, x0 = 505, x1 = UI.W - 268, w = Math.min(470, x1 - x0), x = Math.max(x0, Math.min(x1 - w, UI.W / 2 - w / 2)), total = e.aj.aire.derribos;
    if (w < 300) return;   // pantalla muy estrecha: no cabe
    g.fillStyle = C.panel; g.fillRect(x, 26, w, 40); g.strokeStyle = C.cian; g.lineWidth = 3; g.strokeRect(x, 26, w, 40);
    if (a.jefe) { E.t(g, 'SURVIVALBOT', x + 16, 53, 11, C.rojo); E.segs(g, x + 160, 39, Math.floor((w - 180) / 18), a.jefe.vida / e.aj.aire.jefe.vida, C.rojo); return; }
    E.t(g, E.may(tr('OBJETIVOS')), x + 16, 53, 12, C.claro);
    E.segs(g, x + w - 76 - total * 18, 39, total, Math.min(1, e.derribos / total), C.rojo);
    E.t(g, Math.min(e.derribos, total) + '/' + total, x + w - 16, 53, 12, C.amb, 'right');
  }

  // Radar redondo de 360 grados (el de la cabina): tú en el centro mirando hacia arriba; enemigos, premios e islas alrededor.
  UI.radar = function (g, e, cx, cy, R) {
    const a = e.aire, j = a.jugador, k = R / 2800, VU = A.vuelo;
    g.fillStyle = '#0b1a3a'; g.beginPath(); g.arc(cx, cy, R + 4, 0, 7); g.fill();
    g.fillStyle = '#0c2a17'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    const rumbo = VU.rumbo(j), co = Math.cos(rumbo), se = Math.sin(rumbo);
    g.fillStyle = '#1f8a45';
    for (const i of A.mundo.islas) {   // las islas están en coordenadas de dibujo (su z es el sur)
      const dx = A.mundo.cerca(i.x, j.pos.x) - j.pos.x, dz = -(A.mundo.cerca(i.z, -j.pos.z) + j.pos.z), r = Math.max(3, 520 * i.e * k);
      g.beginPath(); g.arc(cx + (dx * co - dz * se) * k, cy - (dx * se + dz * co) * k, r, 0, 7); g.fill();
    }
    const punto = (pos, color, tam) => {
      const c = VU.camara(j, pos), d = Math.hypot(c.x, c.z) || 1, m = Math.min(d * k, R - 4);
      g.fillStyle = color; g.fillRect(cx + c.x / d * m - tam / 2, cy - c.z / d * m - tam / 2, tam, tam);
    };
    for (const p of a.premios) punto(p.pos, '#5fe05f', 5);
    for (const en of a.enemigos) punto(en.pos, COLOR[en.tipo], 7);
    if (a.jefe) punto(a.jefe.pos, COLOR.jefe, parpadea(200) ? 11 : 8);
    g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx, cy - 7); g.lineTo(cx - 5, cy + 5); g.lineTo(cx + 5, cy + 5); g.fill();
  };

  // El panel del radar: tú en el centro mirando hacia arriba; enemigos, premios e islas alrededor, sobre una rejilla. Debajo, los puntos.
  UI.radarPanel = function (g, e, x, y, w) {
    const a = e.aire, j = a.jugador, R = (w - 28) / 2, cx = x + w / 2, cy = E.panel(g, x, y, w, w + 62, E.may(tr('RADAR')), '2,8 KM') + 10 + R, k = R / 2800, VU = A.vuelo;
    g.save(); g.beginPath(); g.rect(cx - R, cy - R, R * 2, R * 2); g.clip();
    g.fillStyle = C.fondo; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    g.fillStyle = 'rgba(42,92,150,.6)';
    for (let i = -R; i <= R; i += R / 3) { g.fillRect(cx + i, cy - R, 1.5, R * 2); g.fillRect(cx - R, cy + i, R * 2, 1.5); }
    const rumbo = VU.rumbo(j), co = Math.cos(rumbo), se = Math.sin(rumbo);
    g.fillStyle = C.isla;
    for (const i of A.mundo.islas) {   // las islas están en coordenadas de dibujo (su z es el sur)
      const dx = A.mundo.cerca(i.x, j.pos.x) - j.pos.x, dz = -(A.mundo.cerca(i.z, -j.pos.z) + j.pos.z), r = Math.max(3, 520 * i.e * k);
      g.fillRect(cx + (dx * co - dz * se) * k - r, cy - (dx * se + dz * co) * k - r * 0.7, r * 2, r * 1.4);
    }
    const punto = (pos, color, tam) => {
      const c = VU.camara(j, pos), d = Math.hypot(c.x, c.z) || 1, m = Math.min(d * k, R - 5);
      g.fillStyle = color; g.fillRect(cx + c.x / d * m - tam / 2, cy - c.z / d * m - tam / 2, tam, tam);
    };
    for (const p of a.premios) punto(p.pos, C.verde, 6);
    for (const en of a.enemigos) punto(en.pos, COLOR[en.tipo], 8);
    if (a.jefe) punto(a.jefe.pos, COLOR.jefe, parpadea(200) ? 13 : 9);
    g.restore();
    g.fillStyle = C.cian; g.beginPath(); g.moveTo(cx, cy - 9); g.lineTo(cx - 7, cy + 7); g.lineTo(cx + 7, cy + 7); g.fill();
    E.t(g, E.may(tr('PUNTOS')), x + 14, y + w + 48, 11, C.claro);
    E.t(g, String(e.puntos).padStart(6, '0'), x + w - 14, y + w + 48, 12, C.amb, 'right');
  };

  // Las cintas de velocidad y altura a los lados de la retícula, y el rumbo debajo.
  function cintas(g, e) {
    const j = e.aire.jugador, cx = UI.W / 2, d = Math.min(200, UI.W * 0.13), rumbo = ((A.vuelo.rumbo(j) * 180 / Math.PI) % 360 + 360) % 360;
    g.fillStyle = C.verde; g.fillRect(cx - d, 262, 2, 210); g.fillRect(cx + d, 262, 2, 210);
    texto(g, tr('VEL'), cx - d - 12, 356, 11, C.verde, 'right'); texto(g, Math.round(j.vel * 3.6), cx - d - 12, 380, 16, C.verde, 'right');
    texto(g, tr('ALT'), cx + d + 12, 356, 11, C.verde, 'left'); texto(g, Math.round(j.pos.y), cx + d + 12, 380, 16, C.verde, 'left');
    texto(g, tr('RBO') + ' ' + String(Math.round(rumbo) % 360).padStart(3, '0'), cx, 512, 11, C.verde);
    if (j.conTurbo && parpadea(110)) texto(g, tr('TURBO'), cx, 236, 14, C.nar);
    else if (j.conFreno) texto(g, tr('FRENO'), cx, 236, 14, '#ffd23c');
  }

  // ---------- retícula, marcas y flechas ----------
  function esquinas(g, x, y, r, color, ancho) {
    g.strokeStyle = '#0b1a3a'; g.lineWidth = ancho + 3; trazo(); g.strokeStyle = color; g.lineWidth = ancho; trazo();
    function trazo() {
      const l = r * 0.45;
      g.beginPath();
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x + sx * r, y + sy * (r - l)); g.lineTo(x + sx * r, y + sy * r); g.lineTo(x + sx * (r - l), y + sy * r); }
      g.stroke();
    }
  }
  function flecha(g, c, color) {
    const cx = UI.W / 2, cy = 360, ang = Math.atan2(-c.y, c.x), rx = cx - 70, ry = 290;
    const x = cx + Math.cos(ang) * rx, y = cy + Math.sin(ang) * ry;
    g.save(); g.translate(x, y); g.rotate(ang);
    g.fillStyle = color; g.strokeStyle = '#0b1a3a'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(22, 0); g.lineTo(-12, -15); g.lineTo(-4, 0); g.lineTo(-12, 15); g.closePath(); g.stroke(); g.fill();
    g.restore();
  }
  const enPantalla = (p) => p.delante && p.x > 30 && p.x < UI.W - 30 && p.y > 30 && p.y < 690;

  function marcas(g, e) {
    const a = e.aire, VI = A.vista, f = a.fijando;
    for (const en of (a.jefe ? a.enemigos.concat([a.jefe]) : a.enemigos)) {
      const q = A.gl.R(en.pos), p = VI.proyecta(q, UI.W), color = COLOR[en.tipo];
      if (!enPantalla(p)) { flecha(g, VI.enCamara(q), color); continue; }
      const r = Math.max(18, Math.min(120, en.radio * 1.3 * 720 / (2 * Math.tan(VI.cam.fov / 2) * p.lejos)));
      const mio = f.id === en.id, fijado = mio && f.fijado;
      esquinas(g, p.x, p.y, mio && !fijado ? r * (1.8 - 0.8 * Math.min(1, f.t / e.caza.fijar)) : r, fijado ? '#ff5a3a' : color, fijado ? 5 : 3);
      if (fijado && parpadea(120)) texto(g, tr('FIJADO'), p.x, p.y - r - 10, 10, '#ff5a3a');
      texto(g, Math.round(p.lejos) + ' m', p.x, p.y + r + 20, 8, '#fff');
    }
  }
  function reticula(g, e) {
    const j = e.aire.jugador, VI = A.vista, p = VI.proyecta(A.gl.R(A.v3.suma(j.pos, A.v3.escala(j.f, 900))), UI.W);
    if (!enPantalla(p)) return;
    g.strokeStyle = '#0b1a3a'; g.lineWidth = 6; cruz(); g.strokeStyle = e.aire.fijando.fijado ? '#ff5a3a' : '#6dff8a'; g.lineWidth = 3; cruz();
    function cruz() { g.beginPath(); g.arc(p.x, p.y, 16, 0, 7); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(p.x + dx * 9, p.y + dy * 9); g.lineTo(p.x + dx * 26, p.y + dy * 26); } g.stroke(); }
  }

  // El HUD de la misión. enCabina = cuánto de la cabina se ve (0 a 1): con ella puesta, el radar y los datos van en su panel.
  UI.hud = function (g, e, enCabina) {
    if (e.fase === 'aire' && !e.fin) { marcas(g, e); reticula(g, e); }
    estado(g, e); progreso(g, e);
    if (enCabina > 0.5) { E.t(g, String(e.puntos).padStart(6, '0'), UI.W - 28, 50, 16, C.amb, 'right', C.fondo); return; }
    UI.radarPanel(g, e, UI.W - 250, 22, 222);
    cintas(g, e);
  };

  // El medidor del boceto de Barcelona (tarea #99, solo alfa): imágenes por segundo ahora, la peor y la media del vuelo, los
  // triángulos que pinta la ciudad en esta imagen y lo que tardó en cortarse.
  UI.medidor = function (g, est, ciudad) {
    const media = est.ipsN ? Math.round(est.ipsSuma / est.ipsN) : est.ips, w = 470, x = UI.W / 2 - w / 2 + 40, y = 74;
    const color = est.ips >= 50 ? C.verde : est.ips >= 30 ? C.amb : C.rojo;
    g.fillStyle = 'rgba(6,18,42,.82)'; g.fillRect(x, y, w, 54); g.fillStyle = C.cian; g.fillRect(x, y + 51, w, 3);
    E.t(g, est.ips + ' IPS', x + 14, y + 36, 16, color, 'left', C.fondo);
    E.t(g, E.may(tr('MÍNIMO')) + ' ' + (est.ipsMin || '--') + '  ·  ' + E.may(tr('MEDIA')) + ' ' + media, x + 140, y + 24, 9, C.claro);
    E.t(g, E.may(tr('CIUDAD')) + ' ' + Math.round(ciudad.pintados / 1000) + 'K ' + E.may(tr('TRIÁNGULOS')) + '  ·  ' + E.may(tr('CARGA')) + ' ' + ciudad.ms + ' MS', x + 140, y + 44, 9, C.claro);
  };

  // ---------- mandos y barra de abajo ----------
  const TECLAS = [['WASD', 'VOLAR'], ['ESPACIO', 'CAÑÓN'], ['M', 'MISIL'], ['MAYÚS', 'TURBO'], ['Q', 'FRENO'], ['C', 'CÁMARA'], ['ESC', 'PAUSA']];
  UI.teclas = (lista) => lista.map(([k, t]) => [E.may(tr(k)), E.may(tr(t))]);
  UI.mandos = function (g, joy, tactil, e) {
    const B = UI.botones, mision = E.may(tr('MISIÓN')) + ' 01';
    E.pie(g, UI.W, tactil ? [[mision, E.may(tr('DESPEJA EL CIELO'))]] : [[mision, '']].concat(UI.teclas(TECLAS)), E.reloj(e.t));
    E.ocho(g, B.pausa, C.azul, '', 0);
    g.fillStyle = C.cian; g.fillRect(B.pausa.x - 8, B.pausa.y - 9, 6, 18); g.fillRect(B.pausa.x + 2, B.pausa.y - 9, 6, 18);
    if (!tactil) return;
    if (joy.activo) palanca(g, joy);
    E.ocho(g, B.fuego, C.rojo, E.may(tr('CAÑÓN')), 17); E.ocho(g, B.especial, C.cian, E.may(tr('MISIL')), 12);
    E.ocho(g, B.turbo, C.verde, E.may(tr('TURBO')), 11); E.ocho(g, B.freno, '#ffd23c', E.may(tr('FRENO')), 10); E.ocho(g, B.camara, C.amb, E.may(tr('CÁMARA')), 9);
  };
  function palanca(g, joy) {
    const x = joy.ox + joy.dx * 50, y = joy.oy + joy.dy * 50;
    g.strokeStyle = C.cian; g.lineWidth = 3; g.setLineDash([12, 9]); g.globalAlpha = 0.8; g.beginPath(); g.arc(joy.ox, joy.oy, 76, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    g.fillStyle = C.azul; g.strokeStyle = C.cian; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); g.stroke();
  }

  // Un cartel de la misión (centrado en 0, 0): banda oscura con dos líneas cian y franjas de aviso, el texto en su color con sombra
  // dura y, si lo hay, el subtítulo debajo.
  UI.cartel = function (g, c) {
    const s = E.may(c.texto), sub = c.sub ? E.may(c.sub) : '', w = Math.max(E.ancho(g, s, 30), sub ? E.ancho(g, sub, 12) : 0) + 150, h = sub ? 96 : 68;
    g.fillStyle = 'rgba(6,18,42,.86)'; g.fillRect(-w / 2, -44, w, h);
    g.fillStyle = C.cian; g.fillRect(-w / 2, -44, w, 3); g.fillRect(-w / 2, -44 + h - 3, w, 3);
    E.franja(g, -w / 2 + 12, -44 + h / 2 - 5, 40, 9); E.franja(g, w / 2 - 52, -44 + h / 2 - 5, 40, 9);
    E.t(g, s, 0, 2, 30, c.color, 'center', C.fondo);
    if (sub) E.t(g, sub, 0, 34, 12, C.blanco, 'center');
  };

  // El aviso con la pantalla de pie: el emblema y las dos frases de HORIZONTAL.lineas() (core) en un panel, con su franja de aviso.
  UI.girar = function (g, lineas) {
    const W = UI.W, w = Math.min(W - 40, 620), x = W / 2 - w / 2, t1 = Math.min(18, (w - 60) / (lineas[0].length + 1)), t2 = Math.min(12, (w - 60) / (lineas[1].length + 1));
    g.fillStyle = C.fondo; g.fillRect(0, 0, W, 720);
    E.emblema(g, W / 2 - 60, 150, 5);
    E.panel(g, x, 300, w, 170, 'FANS OF WINGS');
    E.t(g, E.may(lineas[0]), W / 2, 380, t1, C.amb, 'center', '#000');
    E.t(g, E.may(lineas[1]), W / 2, 420, t2, C.claro, 'center');
    E.franja(g, x, 486, w, 9);
  };
})(WINGS);

;
// Fans of Wings · Las cabinas (datos, sin dibujar): dónde está cada instrumento en la imagen de la cabina de cada caza y qué marca.
// Las medidas van en los «píxeles gordos» del dibujo (480x270 la parte central; la imagen trae 75 más a cada lado). Las imágenes
// salen de herramientas/wings/cabinas/generar.py: si allí se mueve un instrumento, aquí se cambia su sitio. cabinaDatos() saca de
// la misión las lecturas (de 0 a 1 para agujas y barras, y las cifras para las pantallas); las dibuja cabina.js.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const NARANJA = '#ff8a1c', AMBAR = '#ffb040', VERDE = '#3fe05f', TURQUESA = '#7dffd0', BLANCO = '#ffffff', AMARILLO = '#ffd23c';
  // relojes: aguja de 0 a 1 · textos: { de: lectura, et: rótulo delante (se traduce), al: alineación } · palanca: caja de su imagen
  A.cabinas = {
    bunny: {
      relojes: [{ x: 95.5, y: 201.5, r: 16, de: 'vel', color: NARANJA }, { x: 95.5, y: 238.5, r: 13, de: 'comb', color: NARANJA },
        { x: 385.5, y: 201.5, r: 16, de: 'alt', color: NARANJA }, { x: 385.5, y: 238.5, r: 13, de: 'esc', color: VERDE },
        { x: 202.5, y: 246.5, r: 8, de: 'motor', color: AMBAR }, { x: 278.5, y: 246.5, r: 8, de: 'giro', color: AMBAR }],
      radar: { x: 156.5, y: 214.5, r: 21 }, horizonte: { x: 240.5, y: 204.5, r: 28 },
      textos: [{ x: 346, y: 186, de: 'nAlt', al: 'right', color: AMBAR }, { x: 346, y: 195, de: 'nVel', al: 'right', color: AMBAR }, { x: 346, y: 204, de: 'nComb', al: 'right', color: AMBAR },
        { x: 196, y: 71, de: 'nVel', et: 'VEL', al: 'left', color: '#7dff9a' }, { x: 284, y: 71, de: 'nAlt', et: 'ALT', al: 'right', color: '#7dff9a' },
        { x: 240.5, y: 147, de: 'rumbo', al: 'center', color: '#7dff9a' }, { x: 190, y: 266, de: 'horaSeg', al: 'center', color: NARANJA, tam: 3.5 }],
      barras: [{ x: 300, y: 247, w: 48, h: 6, n: 8, de: 'esc', color: VERDE }],
      misiles: { x: 301, y: 222, w: 46, h: 21 },
      palanca: { x: 228, y: 226, w: 25, h: 44 },
    },
    zorro: {
      relojes: [], radar: { x: 122.5, y: 220.5, r: 21 }, horizonte: { x: 240.5, y: 218.5, w: 59, h: 27 },
      textos: [{ x: 170, y: 99, de: 'nVel', al: 'right', color: TURQUESA }, { x: 334, y: 99, de: 'nAlt', al: 'right', color: TURQUESA },
        { x: 240.5, y: 55, de: 'rumbo', et: 'RBO', al: 'center', color: TURQUESA }, { x: 240.5, y: 151, de: 'fijado', al: 'center', color: '#ff4a3a' },
        { x: 203, y: 199, de: 'nVel', al: 'right', color: TURQUESA, caja: 24 }, { x: 297, y: 199, de: 'nAlt', al: 'right', color: TURQUESA, caja: 24 },
        { x: 240.5, y: 243.5, de: 'rumbo', et: 'RBO', al: 'center', color: TURQUESA, caja: 40 },
        { x: 88, y: 244, de: 'enemigos', et: 'E', al: 'left', color: '#ff4a3a' }, { x: 384, y: 217, de: 'misiles', al: 'center', color: BLANCO }],
      barras: [{ x: 323, y: 211, w: 16, h: 5, n: 5, de: 'comb', color: AMARILLO }, { x: 323, y: 227, w: 16, h: 5, n: 5, de: 'esc', color: VERDE }],
      gases: { x: 16, y: 210, w: 26, h: 3, paso: 5, n: 8, color: TURQUESA },
      palanca: { x: 384, y: 230, w: 25, h: 40 },
    },
    castor: {
      relojes: [{ x: 150.5, y: 198.5, r: 17, de: 'vel', color: BLANCO }, { x: 150.5, y: 238.5, r: 17, de: 'comb', color: AMARILLO },
        { x: 330.5, y: 198.5, r: 17, de: 'alt', color: BLANCO }, { x: 330.5, y: 238.5, r: 17, de: 'esc', color: VERDE },
        { x: 194.5, y: 244.5, r: 10, de: 'motor', color: BLANCO }, { x: 286.5, y: 244.5, r: 10, de: 'giro', color: BLANCO }],
      radar: { x: 45.5, y: 223.5, r: 19 }, horizonte: { x: 240.5, y: 206.5, r: 23 },
      textos: [{ x: 166, y: 49, de: 'nVel', et: 'VEL', al: 'left', color: AMARILLO }, { x: 314, y: 49, de: 'nAlt', et: 'ALT', al: 'right', color: AMARILLO },
        { x: 253, y: 245.5, de: 'bombasD', al: 'center', color: '#2a1a0c' }, { x: 263, y: 245.5, de: 'bombasU', al: 'center', color: '#2a1a0c' },
        { x: 295.5, y: 185, de: 'hora', al: 'center', color: AMBAR }],
      barras: [], misiles: { x: 79, y: 238, w: 32, h: 12 },
      palanca: { x: 227, y: 240, w: 27, h: 30 },
    },
  };

  A.cabinas.vaca = A.cabinas.castor;   // la cabina de Filete Rosa lleva los instrumentos en el mismo sitio que la del castor (vaca.py)

  const entre01 = (v) => Math.max(0, Math.min(1, v));
  const dos = (n) => String(n).padStart(2, '0');
  // Las lecturas de la cabina en este instante. `ahora` es un Date (la hora del reloj del panel).
  A.cabinaDatos = function (e, ahora) {
    const j = e.aire.jugador, P = e.aj.aire.vuelo, VU = A.vuelo;
    const rumbo = ((Math.round(VU.rumbo(j) * 180 / Math.PI) % 360) + 360) % 360;
    return {
      vel: entre01(j.vel / P.velMax), alt: entre01(j.pos.y / P.altMax), comb: entre01(e.combustible / e.aj.combustible.max),
      esc: entre01(e.escudo / e.caza.escudo), motor: entre01((j.vel - P.velMin) / (P.velMax - P.velMin)), giro: entre01(0.5 + VU.alabeo(j) / Math.PI),
      nVel: Math.round(j.vel * 3.6), nAlt: Math.round(j.pos.y), nComb: Math.ceil(e.combustible), rumbo: String(rumbo).padStart(3, '0'),
      misiles: e.misiles, bombasD: Math.floor(e.bombas / 10) % 10, bombasU: e.bombas % 10, enemigos: e.aire.enemigos.length + (e.aire.jefe ? 1 : 0),
      fijado: e.aire.fijando.fijado ? 'MISIL LISTO' : '', alabeo: VU.alabeo(j), cabeceo: Math.asin(Math.max(-1, Math.min(1, j.f.y))),
      hora: dos(ahora.getHours()) + ':' + dos(ahora.getMinutes()), horaSeg: dos(ahora.getHours()) + ':' + dos(ahora.getMinutes()) + ':' + dos(ahora.getSeconds()),
    };
  };
})(WINGS);

;
// Fans of Wings · La cabina (cámara en primera persona). Cada caza tiene la suya: una imagen en pixel art (img/cabina-<caza>-<idioma>.png,
// con el cristal transparente) y, dibujado encima, lo que se mueve: agujas, horizonte artificial, radar, cifras, barras, misiles y la
// palanca con la pata del piloto, que se inclina con el mando. Dónde va cada cosa lo dice cabinas.js.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const U = 720 / 270;                       // un píxel gordo del dibujo, en la pantalla lógica de 720 de alto
  const LETRA = (n) => n + "px 'Press Start 2P', monospace";
  const fotos = {}, mano = { giro: 0, baja: 0 };

  // Las imágenes se piden la primera vez que hacen falta; hasta que llegan no se dibuja la cabina.
  function foto(nombre) {
    if (!fotos[nombre]) { fotos[nombre] = new Image(); fotos[nombre].src = 'img/' + nombre + '.png'; }
    const f = fotos[nombre];
    return f.complete && f.naturalWidth ? f : null;
  }

  function aguja(g, r, v) {
    const an = -2.3 + v * 4.6, sx = Math.sin(an), cy = -Math.cos(an);
    g.lineCap = 'butt';
    g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(r.x + 0.5, r.y + 0.5); g.lineTo(r.x + 0.5 + sx * (r.r - 3.5), r.y + 0.5 + cy * (r.r - 3.5)); g.stroke();
    g.strokeStyle = r.color; g.lineWidth = r.r > 11 ? 1.5 : 1; g.beginPath(); g.moveTo(r.x - sx * 2.5, r.y - cy * 2.5); g.lineTo(r.x + sx * (r.r - 3.5), r.y + cy * (r.r - 3.5)); g.stroke();
    g.fillStyle = '#15161a'; g.beginPath(); g.arc(r.x, r.y, 1.6, 0, 7); g.fill(); g.fillStyle = '#d8dce4'; g.beginPath(); g.arc(r.x, r.y, 1, 0, 7); g.fill();
  }

  // El horizonte artificial: cielo y tierra que giran con el alabeo y suben o bajan con el cabeceo, y las alitas amarillas fijas.
  function horizonte(g, h, d) {
    const w = h.w || h.r, a = h.h || h.r;
    g.save(); g.beginPath();
    if (h.r) g.arc(h.x, h.y, h.r, 0, 7); else g.rect(h.x - w, h.y - a, w * 2, a * 2);
    g.clip(); g.translate(h.x, h.y); g.rotate(-d.alabeo); g.translate(0, d.cabeceo * a * 1.4);
    const L = w * 4;
    g.fillStyle = '#2f6fc8'; g.fillRect(-L, -L, L * 2, L); g.fillStyle = '#4f9be0'; g.fillRect(-L, -a * 0.7, L * 2, a * 0.7); g.fillStyle = '#6fb4ee'; g.fillRect(-L, -a * 0.3, L * 2, a * 0.3);
    g.fillStyle = '#5a3818'; g.fillRect(-L, 0, L * 2, L); g.fillStyle = '#8a5a2c'; g.fillRect(-L, 0, L * 2, a * 0.7); g.fillStyle = '#a8703a'; g.fillRect(-L, 0, L * 2, a * 0.3);
    g.fillStyle = '#fff'; g.fillRect(-L, -0.6, L * 2, 1.2);
    for (let k = -4; k <= 4; k++) if (k) { const m = k % 2 ? w * 0.16 : w * 0.3; g.fillRect(-m, k * a * 0.2 - 0.35, m * 2, 0.7); }
    g.restore();
    g.fillStyle = '#2a1a00'; g.fillRect(h.x - w * 0.6, h.y - 0.5, w * 0.36, 2); g.fillRect(h.x + w * 0.24, h.y - 0.5, w * 0.36, 2);
    g.fillStyle = '#ffd23c'; g.fillRect(h.x - w * 0.6, h.y - 0.5, w * 0.36, 1.5); g.fillRect(h.x + w * 0.24, h.y - 0.5, w * 0.36, 1.5);
    g.fillRect(h.x - w * 0.24, h.y + 1, 1.5, 2.5); g.fillRect(h.x + w * 0.24 - 1.5, h.y + 1, 1.5, 2.5); g.beginPath(); g.arc(h.x, h.y, 1.3, 0, 7); g.fill();
    if (h.r) { g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.beginPath(); g.arc(h.x, h.y, h.r - 1, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 0.8; g.beginPath(); g.arc(h.x, h.y, h.r - 2.5, 3.6, 4.4); g.stroke(); }
  }

  function texto(g, t, d) {
    const v = d[t.de];
    if (v === '') return;
    const s = (t.et ? tr(t.et) + ' ' : '') + (t.de === 'fijado' ? tr(v) : v), tam = t.tam || 5;
    g.font = LETRA(tam); g.textAlign = t.al; g.textBaseline = 'alphabetic';
    if (t.caja) { const x = t.al === 'center' ? t.x - t.caja / 2 : t.x - t.caja + 1.5; g.fillStyle = '#0e0f12'; g.fillRect(x, t.y - tam - 2, t.caja, tam + 4); }
    g.fillStyle = t.color; g.fillText(s, t.x, t.y);
  }

  function barra(g, b, d) {
    const paso = Math.floor((b.w * 2 - 2) / b.n) / 2, n = Math.ceil(d[b.de] * b.n - 0.001);   // mismas medidas que pincel.barra
    for (let i = 0; i < n; i++) {
      g.fillStyle = b.color; g.fillRect(b.x + 1 + i * paso, b.y + 1, paso - 1, b.h - 2);
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(b.x + 1 + i * paso, b.y + 1, paso - 1, 0.5);
    }
  }

  // Los misiles que quedan, como misilitos de pie en su caja (los gastados, apagados).
  function misiles(g, m, e) {
    const n = e.caza.misiles, paso = m.w / n, an = Math.min(3, paso - 2);
    for (let i = 0; i < n; i++) {
      const x = m.x + i * paso + (paso - an) / 2, queda = i < e.misiles;
      g.fillStyle = queda ? '#f4f4f0' : '#3a3a3a'; g.fillRect(x, m.y + 3, an, m.h - 6); g.fillRect(x - 1, m.y + m.h - 4, an + 2, 2);
      g.fillStyle = queda ? '#e63a2a' : '#3a3a3a'; g.fillRect(x, m.y + 1, an, 2.5);
    }
  }

  function gases(g, q, d) {
    const n = Math.max(1, Math.round(d.motor * q.n));
    g.fillStyle = q.color;
    for (let i = 0; i < n; i++) g.fillRect(q.x, q.y + (q.n - 1 - i) * q.paso, q.w, q.h);
  }

  // La palanca con la pata: gira sobre su base con el mando a los lados y baja un poco al tirar de ella.
  function palanca(g, p, img, mando) {
    mano.giro += ((mando ? mando.mx : 0) * 0.2 - mano.giro) * 0.25; mano.baja += ((mando ? mando.my : 0) * 2.5 - mano.baja) * 0.25;
    g.save(); g.translate(p.x + p.w / 2, 273); g.rotate(mano.giro);
    g.drawImage(img, -p.w / 2, p.y - 270 + mano.baja, p.w, p.h);
    g.restore();
  }

  function instrumentos(g, c, e, d) {
    horizonte(g, c.horizonte, d);
    for (const r of c.relojes) aguja(g, r, d[r.de]);
    g.save(); g.scale(1 / U, 1 / U); A.ui.radar(g, e, c.radar.x * U, c.radar.y * U, c.radar.r * U); g.restore();   // el radar del HUD dibuja en medidas de pantalla
    for (const b of c.barras) barra(g, b, d);
    if (c.misiles) misiles(g, c.misiles, e);
    if (c.gases) gases(g, c.gases, d);
    for (const t of c.textos) texto(g, t, d);
  }

  // peso = cuánto de la cabina se ve (0 a 1, mientras la cámara entra o sale). mando = la orden del jugador ({ mx, my }).
  A.cabina = function (g, e, peso, W, mando) {
    const cual = e.caza.cabina || e.caza.id, c = A.cabinas[cual];   // un caza sin cabina propia la toma prestada (ajustes.js)
    if (!c) return;
    const idioma = document.documentElement.lang === 'es' ? 'es' : 'en';   // los rótulos van pintados: hay imagen en español y en inglés
    const fondo = foto('cabina-' + cual + '-' + idioma), mango = foto('palanca-' + cual);
    if (peso <= 0.01 || !fondo || !mango) return;
    g.save(); g.globalAlpha = peso; g.imageSmoothingEnabled = false;
    g.translate(W / 2 - 240 * U, 0); g.scale(U, U);
    g.drawImage(fondo, -75, 0, 630, 270);
    instrumentos(g, c, e, A.cabinaDatos(e, new Date()));
    palanca(g, c.palanca, mango, mando);
    g.restore();
  };
})(WINGS);

;
// Fans of Wings · Menús de antes de volar, con el estilo militar de estilo.js y el caza volando detrás: el título (iniciar misión,
// hangar, ajustes, partes y novedades, y el briefing con el mapa), el hangar (lista de cazas, piloto, ficha técnica, palanca y
// DESPEGAR), los ajustes (palanca y sonido) y los partes y novedades. Cada pantalla tiene zonas(est), que dice qué se puede pulsar
// y dónde, y pintar(g, est, zonas, cursor). Las de la misión (pausa y parte final) están en partes.js.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const UI = A.ui, E = A.estilo, C = E.C, M = (s) => E.may(tr(s));
  const P = UI.pantallas = {};
  const version = () => (typeof NEWS !== 'undefined' && NEWS.length ? NEWS[0].v : '');
  const mejor = (est) => (est.mejor ? String(est.mejor).padStart(6, '0') + (est.mejorRango ? ' · ' + M('RANGO') + ' ' + est.mejorRango : '') : '------');

  // Una columna de opciones de menú, una debajo de otra.
  UI.columna = (ids, x, y, w, h) => ids.map((id, k) => ({ id, x, y: y + k * (h + 11), w, h }));
  // El cursor del teclado y del ratón (solo en PC): un recuadro blanco alrededor de lo que se va a pulsar.
  UI.cursor = function (g, z, est) {
    if (est.tactil || !z) return;
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([10, 6]); g.strokeRect(z.x - 6, z.y - 6, z.w + 12, z.h + 12); g.setLineDash([]);
  };
  const AYUDA_PC = [['FLECHAS', 'ELEGIR'], ['ENTER', 'ACEPTAR']];
  UI.ayuda = (est, mas) => (est.tactil ? [[M('TOCA'), M('ELEGIR')]] : UI.teclas(AYUDA_PC.concat(mas || [])));

  // ---------- título ----------
  const OPC_TITULO = { iniciar: ['INICIAR MISIÓN', () => '01'], hangar: ['HANGAR', () => A.AJ.cazas.length + ' ' + M('CAZAS')], ajustes: ['AJUSTES', () => M('PALANCA') + ' · ' + M('SONIDO')], novedades: ['PARTES Y NOVEDADES', version],
    barcelona: ['BOCETO: BARCELONA', () => M('ALFA')] };
  // El boceto de la ciudad (tarea #99) solo sale en la alfa y en desarrollo: es para medir cómo va en el móvil.
  UI.conBoceto = () => typeof NUCLEO !== 'undefined' && !!(NUCLEO.desarrollo || NUCLEO.alfa);
  P.titulo = {
    zonas: () => UI.columna(['iniciar', 'hangar', 'ajustes', 'novedades'].concat(UI.conBoceto() ? ['barcelona'] : []), 52, 228, Math.min(560, UI.W - 560), 52),
    pintar(g, est, zonas, cursor) {
      const W = UI.W, tam = Math.max(26, Math.min(54, (W - 700) / 13));
      E.tinte(g, W, 'lado'); E.marco(g, W);
      E.emblema(g, 52, 50, 5.2);
      E.t(g, M('ESCUADRÓN 01 «ANIMALES LOCOS» // BASE LA MADRIGUERA'), 198, 56, 11, C.cian);
      E.t(g, 'FANS OF', 198, 120, tam, '#fff', 'left', C.fondo);
      E.t(g, 'WINGS', 198 + E.ancho(g, 'FANS OF ', tam), 120, tam, C.amb, 'left', C.fondo);
      E.t(g, M('OPERACIÓN CIELO LIMPIO · CONTRA LA FUERZA AÉREA DE MICROBLIZZ'), 198, 148, 10, C.claro);
      E.linea(g, 52, 183, Math.min(730, W - 520)); E.franja(g, 52, 198, 210, 9);
      zonas.forEach((z, k) => E.opcion(g, z, M(OPC_TITULO[z.id][0]), OPC_TITULO[z.id][1](), k === cursor));
      if (W > 1150) E.sello(g, M('CONFIDENCIAL · SOLO PILOTOS'), W / 2 + 30, 566, -0.09, 12);
      briefing(g, est, W - 460, 212);
      E.pie(g, W, UI.ayuda(est, [['WASD', 'VOLAR'], ['ESPACIO', 'CAÑÓN'], ['M', 'MISIL'], ['MAYÚS', 'TURBO'], ['Q', 'FRENO'], ['C', 'CÁMARA']]));
    },
  };
  function briefing(g, est, x, y) {
    const w = 424, cy = E.panel(g, x, y, w, 436, 'BRIEFING 01', M('SECTOR') + ' ' + A.AJ.sector);
    E.mapa(g, x + 18, cy + 14, w - 36, 240, { pos: { x: 0, z: 0 }, rumbo: 0, enemigos: [], zona: { x: 500, z: 2600, nombre: M('ZONA') + ' A' }, alcance: 4600 });
    E.fila(g, x + 18, cy + 286, w - 36, M('OBJETIVO'), A.AJ.aire.derribos + ' ' + M('DRONES') + ' + ' + M('JEFE'));
    E.fila(g, x + 18, cy + 318, w - 36, M('MEJOR MISIÓN'), mejor(est), C.amb);
    E.fila(g, x + 18, cy + 350, w - 36, M('MISIONES VOLADAS'), est.partes.misiones);
  }

  // ---------- hangar ----------
  // La lista de cazas encoge sus filas si son más de tres, para que quepa debajo el panel del piloto.
  const medidasHangar = () => { const lado = Math.min(424, Math.round((UI.W - 72) * 0.34)), n = A.AJ.cazas.length, fila = n > 3 ? 52 : 72; return { lado, xd: UI.W - 36 - lado, fila, yPiloto: 108 + n * (fila + 11) + 4 }; };
  P.hangar = {
    zonas() {
      const { lado, xd, fila } = medidasHangar();
      return UI.columna(A.AJ.cazas.map((c) => 'caza:' + c.id), 36, 108, lado, fila)
        .concat([{ id: 'palanca', x: xd, y: 446, w: lado, h: 62 }, { id: 'despegar', x: xd, y: 562, w: lado, h: 96 }, { id: 'volver', x: UI.W - 236, y: 24, w: 200, h: 46 }]);
    },
    pintar(g, est, zonas, cursor) {
      const W = UI.W, { lado, xd, yPiloto } = medidasHangar(), c = A.AJ.cazas.find((q) => q.id === est.sel.caza) || A.AJ.cazas[0], z = (id) => zonas.find((q) => q.id === id);
      E.tinte(g, W, 'lado'); E.marco(g, W);
      E.emblema(g, 44, 22, 2.6);
      E.t(g, M('HANGAR 01 // ASIGNACIÓN DE AERONAVE'), 118, 42, 11, C.cian);
      E.t(g, M('BASE LA MADRIGUERA'), 118, 66, 11, C.claro);
      E.linea(g, 44, 88, Math.min(700, W - 320));
      for (const q of A.AJ.cazas) E.opcion(g, z('caza:' + q.id), M(q.nombre), A.AJ.codigos[q.id], q.id === c.id);
      piloto(g, est, c, 36, yPiloto, lado);
      ficha(g, c, xd, 100, lado);
      E.boton(g, z('palanca'), M('PALANCA') + ': ' + M(est.sel.normal ? 'NORMAL' : 'AVIÓN'), false, Math.min(15, lado / 26));
      E.franja(g, xd, 532, lado, 9);
      E.boton(g, z('despegar'), M('DESPEGAR'), true, Math.min(30, lado / 12), Math.floor(est.t * 2) % 2 === 0);
      E.boton(g, z('volver'), '< ' + M('VOLVER'), false, 12);
      UI.cursor(g, zonas[cursor], est);
      E.pie(g, W, est.tactil ? [[M('TOCA'), M('ELEGIR')]] : UI.teclas([['< >', 'CAMBIAR CAZA'], ['ENTER', 'DESPEGAR'], ['ESC', 'VOLVER']]), est.ips + ' IPS');
    },
  };
  function piloto(g, est, c, x, y, w) {
    const cy = E.panel(g, x, y, w, 662 - y, M('PILOTO ASIGNADO'), '0' + (A.AJ.cazas.indexOf(c) + 1) + '/0' + A.AJ.cazas.length);
    E.t(g, E.may(c.piloto), x + 18, cy + 40, Math.min(18, w / 22), C.amb, 'left', C.fondo);
    E.fila(g, x + 18, cy + 76, w - 36, M('DERRIBOS'), String(est.partes.derribos[c.id] || 0).padStart(3, '0'));
    E.fila(g, x + 18, cy + 108, w - 36, M('MISIONES CUMPLIDAS'), est.partes.cumplidas);
    E.lineas(g, tr(c.texto), w - 36, 11).slice(0, Math.floor((662 - cy - 140) / 22)).forEach((l, k) => E.t(g, l, x + 18, cy + 148 + k * 22, 11, C.blanco));
  }
  function ficha(g, c, x, y, w) {
    const cy = E.panel(g, x, y, w, 320, M('FICHA TÉCNICA'), A.AJ.codigos[c.id]), max = { vel: 1.3, escudo: 180, misiles: 8, bombas: 12 }, n = Math.max(5, Math.min(10, Math.floor((w - 250) / 18)));
    const filas = [['VELOCIDAD', c.vel / max.vel, Math.round(c.vel * 100)], ['ESCUDO', c.escudo / max.escudo, c.escudo], ['MISILES', c.misiles / max.misiles, c.misiles], ['BOMBAS', c.bombas / max.bombas, c.bombas]];
    filas.forEach(([nombre, v, valor], k) => {
      const fy = cy + 42 + k * 38;
      E.t(g, M(nombre), x + 18, fy, 12, C.claro);
      E.segs(g, x + 164, fy - 14, n, v, C.cian);
      E.t(g, String(valor).padStart(2, '0'), x + w - 18, fy, 12, C.amb, 'right');
    });
    E.fila(g, x + 18, cy + 206, w - 36, M('ARMAMENTO'), M('CAÑÓN') + ' · ' + M('MISIL') + ' · ' + M('BOMBA'), C.blanco, Math.min(11, w / 38));
    E.fila(g, x + 18, cy + 240, w - 36, M('ESTADO'), M('LISTO PARA DESPEGAR'), C.verde, Math.min(11, w / 38));
  }

  // ---------- ajustes (encima del título o de la pausa) ----------
  P.ajustes = {
    zonas: () => UI.columna(['palanca', 'sonido', 'volver'], UI.W / 2 - 300, 250, 600, 60),
    pintar(g, est, zonas, cursor) {
      const W = UI.W, x = W / 2 - 340;
      E.tinte(g, W, 'todo');
      E.panel(g, x, 170, 680, 380, M('AJUSTES'), 'v' + version());
      const texto = { palanca: [M('PALANCA') + ': ' + M(est.sel.normal ? 'NORMAL' : 'AVIÓN'), ''], sonido: [M('SONIDO') + ': ' + M(est.mudo ? 'NO' : 'SÍ'), ''], volver: [M('VOLVER'), ''] };
      zonas.forEach((z, k) => E.opcion(g, z, texto[z.id][0], texto[z.id][1], k === cursor));
      E.t(g, tr(est.sel.normal ? 'Arriba sube el morro' : 'Hacia ti sube el morro'), W / 2, 500, 11, C.claro, 'center');
      E.pie(g, W, UI.ayuda(est, [['ESC', 'VOLVER']]));
    },
  };

  // ---------- partes y novedades ----------
  const sinEtiquetas = (s) => String(s).replace(/<[^>]+>/g, '');
  P.novedades = {
    zonas: () => [{ id: 'volver', x: UI.W - 236, y: 24, w: 200, h: 46 }],
    pintar(g, est, zonas, cursor) {
      const W = UI.W, wi = Math.min(430, Math.round(W * 0.3)), xd = 52 + wi + 28, wd = W - xd - 36, Q = est.partes;
      E.tinte(g, W, 'todo'); E.marco(g, W);
      E.t(g, M('ARCHIVO DEL ESCUADRÓN'), 52, 56, 11, C.cian);
      E.t(g, M('PARTES Y NOVEDADES'), 52, 104, Math.min(34, (W - 340) / 19), C.amb, 'left', C.fondo);
      E.linea(g, 52, 128, Math.min(730, W - 320));
      const cy = E.panel(g, 52, 156, wi, 300, M('PARTE DEL ESCUADRÓN'));
      const derribos = Object.values(Q.derribos).reduce((a, b) => a + b, 0);
      [['MEJOR MISIÓN', est.mejor ? String(est.mejor).padStart(6, '0') : '------'], ['MEJOR RANGO', est.mejorRango || '-'], ['MISIONES VOLADAS', Q.misiones], ['MISIONES CUMPLIDAS', Q.cumplidas], ['DERRIBOS', derribos]]
        .forEach(([n, v], k) => E.fila(g, 70, cy + 44 + k * 44, wi - 36, M(n), v, C.amb, Math.min(12, wi / 32)));
      const ny = E.panel(g, xd, 156, wd, 500, M('NOVEDADES'), 'v' + version());
      let y = ny + 34;
      for (const n of (typeof NEWS !== 'undefined' ? NEWS : [])) {
        const lineas = E.lineas(g, E.sinTilde(sinEtiquetas(tr(n.real[0]))), wd - 40, 11);
        if (y + 26 + lineas.length * 20 > 646) break;
        E.t(g, 'v' + n.v, xd + 20, y, 13, C.amb); y += 26;
        for (const l of lineas) { E.t(g, l, xd + 20, y, 11, C.blanco); y += 20; }
        y += 18;
      }
      E.boton(g, zonas[0], '< ' + M('VOLVER'), false, 12);
      UI.cursor(g, zonas[cursor], est);
      E.pie(g, W, est.tactil ? [[M('TOCA'), M('VOLVER')]] : UI.teclas([['ESC', 'VOLVER']]));
    },
  };
})(WINGS);

;
// Fans of Wings · Pantallas de la misión, con el estilo militar de estilo.js: la pausa (seguir, ajustes, reintentar, abandonar y el
// estado de la misión con su mapa) y el parte final (resultado, puntos y RANGO, con «otra misión» y «volver al hangar»). Igual que
// en menu.js, cada una tiene zonas(est) y pintar(g, est, zonas, cursor).
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const UI = A.ui, E = A.estilo, C = E.C, P = UI.pantallas, M = (s) => E.may(tr(s));

  // ---------- pausa ----------
  const OPC_PAUSA = { seguir: ['SEGUIR VOLANDO', ''], ajustes: ['AJUSTES', 'PALANCA · SONIDO'], reintentar: ['REINTENTAR MISIÓN', ''], abandonar: ['ABANDONAR', 'VUELVE AL HANGAR'] };
  const anchoEstado = () => Math.min(524, UI.W - 560);
  P.pausa = {
    zonas: () => UI.columna(['seguir', 'ajustes', 'reintentar', 'abandonar'], 62, 182, Math.min(560, UI.W - anchoEstado() - 140), 52),
    pintar(g, est, zonas, cursor) {
      const W = UI.W;
      E.tinte(g, W, 'todo'); E.marco(g, W);
      E.t(g, M('TRANSMISIÓN EN ESPERA // MISIÓN 01 EN CURSO'), 62, 56, 11, C.cian);
      E.t(g, M('PAUSA'), 62, 124, 54, C.amb, 'left', C.fondo);
      E.linea(g, 62, 150, Math.min(580, W - 520));
      zonas.forEach((z, k) => E.opcion(g, z, M(OPC_PAUSA[z.id][0]), OPC_PAUSA[z.id][1] ? M(OPC_PAUSA[z.id][1]) : '', k === cursor, z.id === 'abandonar'));
      estado(g, est.e, W - 36 - anchoEstado(), 106, anchoEstado());
      E.pie(g, W, UI.ayuda(est, [['ESC', 'SEGUIR']]));
    },
  };
  function estado(g, e, x, y, w) {
    const j = e.aire.jugador, cy = E.panel(g, x, y, w, 520, M('ESTADO DE LA MISIÓN'), E.reloj(e.t)), n = Math.max(6, Math.min(10, Math.floor((w - 290) / 18)));
    const enemigos = e.aire.enemigos.concat(e.aire.jefe ? [e.aire.jefe] : []).map((en) => ({ x: en.pos.x, z: en.pos.z }));
    E.mapa(g, x + 18, cy + 14, w - 36, 250, { pos: { x: j.pos.x, z: j.pos.z }, rumbo: A.vuelo.rumbo(j), enemigos, zona: null, alcance: 3600 });
    const barra = (nombre, v, color, k) => {
      const fy = cy + 304 + k * 34;
      E.t(g, M(nombre), x + 18, fy, 12, C.claro); E.segs(g, x + 190, fy - 14, n, v, color);
      E.t(g, Math.round(v * 100) + '%', x + w - 18, fy, 12, C.amb, 'right');
    };
    barra('ESCUDO', e.escudo / e.caza.escudo, C.verde, 0); barra('COMBUSTIBLE', e.combustible / e.aj.combustible.max, C.amb, 1);
    E.fila(g, x + 18, cy + 388, w - 36, M('DERRIBOS'), Math.min(e.derribos, e.aj.aire.derribos) + ' / ' + e.aj.aire.derribos);
    E.fila(g, x + 18, cy + 420, w - 36, M('MISILES'), String(e.misiles).padStart(2, '0'));
    E.fila(g, x + 18, cy + 452, w - 36, M('PUNTOS'), String(e.puntos).padStart(6, '0'), C.amb);
  }

  // ---------- parte final ----------
  const POR_QUE = { derribado: 'Los becarios lo celebran con café. Vuelve a intentarlo.', estrellado: '¡Te has estrellado! Vigila la altura y tira de la palanca a tiempo.',
    combustible: 'Sin combustible. Los enemigos derribados sueltan bidones: recógelos.' };
  const anchoRango = () => Math.min(520, Math.round(UI.W * 0.36));
  P.final = {
    zonas() { const w = Math.min(520, (UI.W - 170) / 2); return [{ id: 'otra', x: 70, y: 594, w, h: 70 }, { id: 'alHangar', x: 70 + w + 30, y: 594, w: Math.min(400, w), h: 70 }]; },
    pintar(g, est, zonas, cursor) {
      const W = UI.W, e = est.e, bien = e.fin === 'cumplida', wr = anchoRango(), c = e.caza;
      E.tinte(g, W, 'todo'); E.marco(g, W);
      g.fillStyle = 'rgba(6,18,42,.9)'; g.fillRect(0, 54, W, 112); g.fillStyle = C.cian; g.fillRect(0, 54, W, 3); g.fillRect(0, 163, W, 3);
      E.emblema(g, 70, 70, 3.4);
      E.t(g, M(bien ? 'MISIÓN CUMPLIDA' : 'MISIÓN FALLIDA'), 184, 122, Math.min(46, (W - 240) / 16), bien ? C.amb : C.rojo, 'left', '#000');
      E.t(g, M('INFORME DE COMBATE') + ' // ' + e.aj.codigos[c.id] + ' ' + M(c.nombre) + ' // ' + M('PILOTO') + ' ' + E.may(c.piloto), 184, 150, Math.min(11, (W - 240) / 66), C.cian);
      E.franja(g, 0, 174, W, 9);
      resultado(g, e, 70, 204, W - 170 - wr, bien);
      rango(g, est, W - 70 - wr, 204, wr);
      if (e.finT > 1.2) {
        E.boton(g, zonas[0], M('OTRA MISIÓN'), true, Math.min(22, zonas[0].w / 16));
        E.boton(g, zonas[1], M('VOLVER AL HANGAR'), false, Math.min(13, zonas[1].w / 22));
        UI.cursor(g, zonas[cursor], est);
      }
      E.sello(g, M('ARCHIVADO'), W - 150, 630, -0.1, 13);
      E.pie(g, W, UI.ayuda(est));
    },
  };
  function resultado(g, e, x, y, w, bien) {
    const cy = E.panel(g, x, y, w, 360, M('RESULTADO'), M('MISIÓN') + ' 01 · ' + M('SECTOR') + ' ' + e.aj.sector), total = e.aj.aire.derribos + 1, n = Math.max(5, Math.min(10, Math.floor((w - 420) / 18)));
    const tam = Math.min(13, w / 42), ancho = w - 44, fx = x + 22;
    const conBarra = (nombre, v, k) => {
      E.fila(g, fx, cy + 42 + k * 44, ancho, M(nombre), Math.round(v * 100) + '%', C.blanco, tam);
      E.segs(g, fx + ancho - 70 - n * 18, cy + 28 + k * 44, n, v, C.cian);
    };
    E.fila(g, fx, cy + 42, ancho, M('AVIONES DERRIBADOS'), Math.min(e.derribos, total) + ' / ' + total, C.blanco, tam);
    conBarra('PUNTERÍA', e.disparos ? e.aciertos / e.disparos : 0, 1);
    conBarra(bien ? 'ESCUDO AL ATERRIZAR' : 'ESCUDO', e.escudo / e.caza.escudo, 2);
    if (bien) {
      E.fila(g, fx, cy + 174, ancho, M('BONUS DE ESCUDO Y PUNTERÍA'), '+' + (e.bonus || 0), C.blanco, tam);
      E.fila(g, fx, cy + 218, ancho, M('BONUS DE TIEMPO') + ' (' + E.reloj(e.t) + ')', '+' + (e.bonusTiempo || 0), C.blanco, tam);
    } else E.lineas(g, tr(POR_QUE[e.finMotivo] || POR_QUE.derribado), ancho, 11).forEach((l, k) => E.t(g, l, fx, cy + 178 + k * 22, 11, C.rojo));
    E.t(g, M('PUNTOS'), fx, cy + 292, 20, C.amb, 'left', C.fondo);
    E.t(g, String(e.puntos).padStart(6, '0'), fx + ancho, cy + 296, 28, C.amb, 'right', C.fondo);
  }
  function rango(g, est, x, y, w) {
    const e = est.e, r = e.rango, cy = E.panel(g, x, y, w, 360, M('RANGO'), est.record ? M('NUEVO RÉCORD') : ''), cx = x + w / 2;
    const entra = Math.min(1, Math.max(0, (e.finT - 0.5) / 0.35));   // la letra entra de golpe, como un sello
    E.emblema(g, cx - 150, cy + 50, 5.4);
    g.save(); g.translate(cx + 80, cy + 178); g.scale(2 - entra, 2 - entra); g.globalAlpha = entra;
    E.t(g, r.letra, 0, 0, 120, r.letra === 'C' ? C.claro : C.amb, 'center', C.fondo);
    g.restore();
    if (r.siguiente) {
      E.fila(g, x + 22, cy + 252, w - 44, M('SIGUIENTE RANGO'), r.siguiente, C.blanco, Math.min(12, w / 36));
      E.fila(g, x + 22, cy + 290, w - 44, M(e.fin === 'cumplida' ? 'FALTAN' : 'HAY QUE'), e.fin === 'cumplida' ? r.faltan + ' ' + M('PUNTOS') : M('CUMPLIR LA MISIÓN'), C.amb, Math.min(12, w / 36));
    } else E.fila(g, x + 22, cy + 270, w - 44, M('RANGO MÁXIMO'), M('TODO DERRIBADO Y A TODA PRISA'), C.amb, Math.min(11, w / 44));
  }
})(WINGS);

;
// Fans of Wings · Principal: arranca los dos lienzos (el mundo 3D y el HUD encima), lee el dedo, el ratón y el teclado, mueve la
// misión a 60 pasos por segundo, convierte los eventos del dominio en efectos, carteles y sonidos, y pasa entre pantallas: título,
// hangar, ajustes, partes y novedades, misión, pausa y parte final (qué se pulsa en cada una lo dicen menu.js y partes.js). Guarda
// en el navegador el caza elegido, la palanca, el sonido, la cámara, el récord con su rango y los partes del escuadrón.
'use strict';
var WINGS = globalThis.WINGS || (globalThis.WINGS = {});
(function (A) {
  const CV = document.getElementById('hud'), G = CV.getContext('2d'), VI = A.vista, UI = A.ui, E = A.estilo, FX = A.efectos, S = A.sonido, R = A.gl.R, PASO = 1 / 60;
  const est = { modo: 'titulo', e: null, t: 0, acum: 0, ultimo: 0, fuego: false, especial: false, sel: { caza: 'bunny', normal: false }, mejor: 0, mejorRango: '', record: false, tactil: false, flash: -9, exhib: null, k: 1,
    cursor: 0, ajustes: false, mudo: false, ips: 0, escenario: 'islas', ipsMin: 0, ipsSuma: 0, ipsN: 0, partes: { misiones: 0, cumplidas: 0, derribos: {} } };
  const joy = { activo: false, id: -1, ox: 0, oy: 0, dx: 0, dy: 0 }, teclas = {};
  const ritmo = { n: 0, t: 0 };   // imágenes por segundo, para ver en el hangar cómo va de fluido el móvil
  const NOMBRE_CAMARA = { arriba: 'DESDE ARRIBA', persecucion: 'PERSECUCIÓN', cabina: 'CABINA' };
  A._est = est;   // para las pruebas automáticas y el panel DEV

  // El mundo 3D se pinta a pocas líneas (píxel gordo) y se estira; el HUD, a la resolución de la pantalla.
  function ajusta() {
    // Se mide el lienzo tal como se ve (no la ventana): en el móvil, con la barra de direcciones a la vista, la ventana es más alta.
    const ancho = CV.clientWidth || innerWidth, alto = CV.clientHeight || innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1), asp = Math.max(1, ancho / alto), lineas = A.AJ.pantalla.lineas;
    A.gl.medida(Math.min(A.AJ.pantalla.anchoMax, Math.round(lineas * asp)), lineas);
    CV.width = Math.floor(ancho * dpr); CV.height = Math.floor(alto * dpr);
    est.k = CV.height / 720; UI.medida(CV.width / est.k);
  }

  // ---------- guardado (solo comodidad: si falla, se empieza con lo de siempre) ----------
  function guardar() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ caza: est.sel.caza, normal: est.sel.normal, mejor: est.mejor, mejorRango: est.mejorRango, camara: VI.modo, mudo: est.mudo, partes: est.partes })); }
    catch (err) { console.warn('Wings: no se guarda', err); }
  }
  function leer() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
      if (A.AJ.cazas.some((c) => c.id === d.caza)) est.sel.caza = d.caza;
      est.mejor = Number(d.mejor) || 0; est.sel.normal = !!d.normal;
      if ([0, 1, 2].includes(d.camara)) VI.ponCamara(d.camara);
      est.mejorRango = typeof d.mejorRango === 'string' ? d.mejorRango.slice(0, 1) : '';
      est.mudo = !!d.mudo; S.mudo = est.mudo;
      const q = d.partes || {};
      est.partes = { misiones: Number(q.misiones) || 0, cumplidas: Number(q.cumplidas) || 0, derribos: {} };
      for (const c of A.AJ.cazas) est.partes.derribos[c.id] = Number(q.derribos && q.derribos[c.id]) || 0;
    } catch (err) { console.warn('Wings: no se lee lo guardado', err); }
  }

  // ---------- eventos del dominio -> efectos ----------
  const aviso = () => S.sonar('alarma');
  const EFECTOS = {
    disparo: () => S.sonar('ametralladora', 0.25),
    misil: () => S.sonar('misil'),
    fijado: () => S.sonar('fijado'),
    sinMisiles: () => { S.sonar('error'); FX.cartel(tr('SIN MISILES'), '#ff5a3a', 0.8); },
    impacto: (ev) => { FX.chispas(R(ev.pos), ev.jefe ? 2.4 : 1.4); S.sonar('impacto', 0.3); },
    derribo: (ev) => { FX.explosion(R(ev.pos), ev.enemigo === 'caja' ? 2.2 : 1.5); FX.temblor = 6; S.sonar('explosion', 0.6); if (ev.combo > 1) FX.cartel(tr('RABIA') + ' x' + ev.combo, '#ff8a2a', 0.7); },
    explosion: (ev) => { FX.explosion(R(ev.pos), ev.grande ? 2.6 : 1.6, 26); FX.temblor = 8; S.sonar('explosion'); },
    golpe: (ev) => { FX.chispas(R(ev.pos), 1.2, '#ff5a3a'); FX.temblor = 14; est.flash = est.t; S.vibrar(40); S.sonar('impacto'); },
    dano: (ev) => { if (ev.motivo === 'choque') { FX.temblor = 18; est.flash = est.t; S.vibrar(70); } },
    jefe: () => { FX.cartel(tr('¡SURVIVALBOT!'), '#ff5a3a', 2.2, tr('El robot de los despidos')); S.sonar('alarma'); },
    alturaMax: () => { aviso(); FX.cartel(tr('ALTURA MÁXIMA'), '#ffe14a', 1.2); },
    alturaBaja: () => { aviso(); FX.cartel(tr('¡SUBE!'), '#ff5a3a', 1.2, tr('Vas muy bajo')); },
    perdida: () => { aviso(); FX.cartel(tr('¡PÉRDIDA!'), '#ff5a3a', 1.2, tr('Baja el morro para coger velocidad')); },
    combustibleBajo: () => { aviso(); FX.cartel(tr('POCO COMBUSTIBLE'), '#ff8a2a', 1.6, tr('Los enemigos derribados sueltan bidones')); },
    estrellado: () => { FX.explosion(R(est.e.aire.jugador.pos), 5, 50); FX.temblor = 34; est.flash = est.t; S.vibrar(200); S.sonar('explosion'); },
    premioSuelto: () => S.sonar('premioSuelto'),
    premio: (ev) => { S.sonar('premio'); S.vibrar(20); FX.cartel('+ ' + tr(PREMIO[ev.premio]), '#5fe05f', 0.9); },
    jefeDerribado: (ev) => { const p = R(ev.pos); for (let i = 0; i < 4; i++) setTimeout(() => FX.explosion([p[0] + (Math.random() - 0.5) * 60, p[1] + (Math.random() - 0.5) * 30, p[2] + (Math.random() - 0.5) * 60], 3.4, 28), i * 160); FX.temblor = 26; S.vibrar(120); S.sonar('explosion'); },
    despejado: () => { FX.cartel(tr('¡LOS TENEMOS!'), '#5fe05f', 2.6, tr('Cielo despejado')); S.sonar('fanfarria'); },
    fin: (ev) => { apuntaParte(ev); S.sonar(ev.como === 'cumplida' ? 'fanfarria' : 'error'); },
  };
  // El parte de la misión que acaba: récord (con su rango), misiones voladas y cumplidas, y los derribos del piloto.
  function apuntaParte(ev) {
    const Q = est.partes, id = est.e.caza.id;
    est.record = ev.puntos > est.mejor;
    if (est.record) { est.mejor = ev.puntos; est.mejorRango = ev.rango; }
    Q.misiones++; if (ev.como === 'cumplida') Q.cumplidas++;
    Q.derribos[id] = (Q.derribos[id] || 0) + est.e.derribos;
    guardar();
  }
  const PREMIO = { misiles: 'MISILES', bombas: 'BOMBAS', reparacion: 'REPARACIÓN', combustible: 'COMBUSTIBLE' };

  // ---------- entrada ----------
  const aLogico = (ev) => { const r = CV.getBoundingClientRect(); return { x: (ev.clientX - r.left) * UI.W / r.width, y: (ev.clientY - r.top) * 720 / r.height }; };   // el toque, en la pantalla lógica
  const dentro = (p, b) => Math.hypot(p.x - b.x, p.y - b.y) < b.r + 16;

  function cambiaCamara() { const n = VI.cambiaCamara(); S.sonar('camara'); FX.cartel(tr('CÁMARA') + ': ' + tr(NOMBRE_CAMARA[n]), '#ffe14a', 0.9); guardar(); }

  // Con la pantalla de pie, un toque en cualquier sitio pone la pantalla completa fijada en horizontal (core: HORIZONTAL, ADR 133).
  function giraConToque() { if (HORIZONTAL.deCanto()) HORIZONTAL.fijar(); }
  const MANTENER = ['fuego', 'especial', 'turbo', 'freno'];   // botones táctiles que valen mientras se aprietan
  function abajo(ev) {
    ev.preventDefault();
    if (HORIZONTAL.deCanto()) return;   // de pie solo se ve el aviso: el toque lo recoge giraConToque
    est.tactil = ev.pointerType === 'touch' ? true : est.tactil;
    const p = aLogico(ev);
    if (est.modo !== 'juego') { tocarMenu(p); return; }
    const B = UI.botones;
    if (dentro(p, B.pausa)) { pausar(); return; }
    if (est.tactil && dentro(p, B.camara)) { cambiaCamara(); return; }
    for (const n of MANTENER) if (est.tactil && dentro(p, B[n])) { B[n].pulsado = ev.pointerId; if (n === 'especial') est.pulso = true; return; }
    if (est.tactil && p.x < UI.W * 0.55 && !joy.activo) Object.assign(joy, { activo: true, id: ev.pointerId, ox: p.x, oy: p.y, dx: 0, dy: 0 });
  }
  function mueve(ev) {
    if (est.modo !== 'juego') { if (ev.pointerType === 'mouse') apuntaMenu(aLogico(ev)); return; }
    if (!joy.activo || ev.pointerId !== joy.id) return;
    const p = aLogico(ev), dx = (p.x - joy.ox) / 60, dy = (p.y - joy.oy) / 60, m = Math.hypot(dx, dy);
    joy.dx = m > 1 ? dx / m : dx; joy.dy = m > 1 ? dy / m : dy;
  }
  function arriba(ev) {
    if (ev.pointerId === joy.id) Object.assign(joy, { activo: false, id: -1, dx: 0, dy: 0 });
    for (const n of MANTENER) if (UI.botones[n].pulsado === ev.pointerId) UI.botones[n].pulsado = null;
  }
  function sueltaTodo() {
    Object.assign(joy, { activo: false, id: -1, dx: 0, dy: 0 });
    for (const n of MANTENER) UI.botones[n].pulsado = null;
    for (const k of Object.keys(teclas)) teclas[k] = false;
  }

  // ---------- menús: qué pantalla se ve, su cursor y qué hace cada cosa que se pulsa ----------
  const pantalla = () => (est.ajustes ? 'ajustes' : est.modo);
  const zonas = () => UI.pantallas[pantalla()].zonas(est);
  function ir(modo) { est.modo = modo; est.ajustes = false; est.cursor = modo === 'hangar' ? A.AJ.cazas.length + 1 : 0; S.sonar('toque'); }
  function cambiaCaza(d) {
    const ids = A.AJ.cazas.map((c) => c.id), i = ids.indexOf(est.sel.caza);
    eligeCaza(ids[(i + d + ids.length) % ids.length]);
  }
  function eligeCaza(id) { est.sel.caza = id; est.exhib = null; S.sonar('toque'); guardar(); }
  function pausar() { if (est.modo !== 'juego' || est.e.fin) return; sueltaTodo(); ir('pausa'); }
  const ACCIONES = {
    iniciar: () => empezar('islas'), despegar: () => empezar('islas'), otra: () => empezar(est.escenario), reintentar: () => empezar(est.escenario),
    barcelona: () => empezar('barcelona'),
    hangar: () => ir('hangar'), novedades: () => ir('novedades'),
    alHangar: () => { est.exhib = null; ir('hangar'); }, abandonar: () => { est.exhib = null; ir('hangar'); },
    ajustes: () => { est.ajustes = true; est.cursor = 0; S.sonar('toque'); },
    seguir: () => { est.modo = 'juego'; est.cursor = 0; S.sonar('toque'); },
    palanca: () => { est.sel.normal = !est.sel.normal; S.sonar('toque'); guardar(); },
    sonido: () => { est.mudo = !est.mudo; S.mudo = est.mudo; S.sonar('toque'); guardar(); },
    volver: () => volver(),
  };
  // Atrás: de los ajustes a la pantalla de debajo, de la pausa a volar y de lo demás al título.
  function volver() {
    if (est.ajustes) { est.ajustes = false; est.cursor = 0; S.sonar('toque'); return; }
    if (est.modo === 'pausa') { ACCIONES.seguir(); return; }
    if (est.modo === 'hangar' || est.modo === 'novedades') ir('titulo');
  }
  const bloqueado = () => est.modo === 'final' && est.e.finT <= 1.2;   // que un toque de la batalla no se salte el parte
  function pulsa(z) {
    if (!z || bloqueado()) return;
    if (z.id.startsWith('caza:')) { eligeCaza(z.id.slice(5)); return; }
    ACCIONES[z.id]();
  }
  function tocarMenu(p) { const Z = zonas(), i = Z.findIndex((z) => E.dentro(p, z)); if (i >= 0) { est.cursor = i; pulsa(Z[i]); } }
  function apuntaMenu(p) { const i = zonas().findIndex((z) => E.dentro(p, z)); if (i >= 0) est.cursor = i; }

  const ESPECIAL = { m: true, x: true }, IZQ = { arrowleft: true, a: true }, DER = { arrowright: true, d: true }, SUBE = { arrowup: true, w: true }, BAJA = { arrowdown: true, s: true };
  function teclaJuego(k, baja, ev) {
    if (k === ' ') ev.preventDefault();
    if (ESPECIAL[k] && baja) est.pulso = true;   // pulso: que una pulsación corta no se pierda entre dos pasos
    if (k === 'c' && baja && !ev.repeat) cambiaCamara();
    if ((k === 'escape' || k === 'p') && baja && !ev.repeat) pausar();
  }
  function teclaMenu(k, ev) {
    const Z = zonas(), n = Z.length;
    if (k === ' ' || k === 'enter') { ev.preventDefault(); pulsa(est.modo === 'hangar' && !est.ajustes && Z[est.cursor].id.startsWith('caza:') ? Z.find((z) => z.id === 'despegar') : Z[est.cursor]); return; }
    if (k === 'escape' || k === 'backspace') { volver(); return; }
    if (est.modo === 'hangar' && !est.ajustes && (IZQ[k] || DER[k])) { cambiaCaza(IZQ[k] ? -1 : 1); return; }
    const d = SUBE[k] || IZQ[k] ? -1 : BAJA[k] || DER[k] ? 1 : 0;
    if (d) { est.cursor = (est.cursor + d + n) % n; S.sonar('toque'); }
  }
  function tecla(ev, baja) {
    const k = ev.key.toLowerCase();
    teclas[k] = baja;
    if (baja) est.tactil = false;
    if (est.modo === 'juego') teclaJuego(k, baja, ev);
    else if (baja && !ev.repeat) teclaMenu(k, ev);
  }

  // La palanca hacia ti (abajo) sube el morro, como en un avión; con la opción «normal» del hangar, al revés.
  function orden() {
    const T = (a, b) => (teclas[a] || teclas[b] ? 1 : 0), invierte = est.sel.normal ? -1 : 1;
    const mx = joy.dx + T('arrowright', 'd') - T('arrowleft', 'a'), my = (joy.dy + T('arrowdown', 's') - T('arrowup', 'w')) * invierte;
    const B = UI.botones, especial = !!est.pulso;
    est.pulso = false;
    est.mando = { mx: Math.max(-1, Math.min(1, mx)), my: Math.max(-1, Math.min(1, my)), fuego: !!teclas[' '] || B.fuego.pulsado != null, especial,
      turbo: !!teclas.shift || B.turbo.pulsado != null, freno: !!teclas.q || B.freno.pulsado != null };   // la cabina la mira para mover la palanca
    return est.mando;
  }

  // ---------- misión ----------
  // escenario: 'islas' (la misión de siempre) o 'barcelona' (el boceto de la ciudad, solo alfa: sale más bajo para verla y mide el ritmo).
  function empezar(escenario) {
    est.escenario = escenario || 'islas';
    A.mundo.ponEscenario(est.escenario);
    est.e = A.nuevaMision(A.AJ, { caza: est.sel.caza });
    if (est.escenario === 'barcelona') { est.e.aire.jugador.pos.y = 320; est.ipsMin = 0; est.ipsSuma = 0; est.ipsN = 0; }
    Object.assign(est, { modo: 'juego', ajustes: false, cursor: 0, record: false, pulso: false, acum: 0, conTurbo: false });
    sueltaTodo();
    FX.limpiar(); VI.reiniciar();
    guardar(); S.sonar('toque');
    if (est.escenario === 'barcelona') FX.cartel(tr('BOCETO: BARCELONA'), '#ffe14a', 2.4, tr('Vuela sobre la ciudad y mira el ritmo arriba'));
    else FX.cartel(tr('DESPEJA EL CIELO'), '#ffe14a', 2, tr('Derriba a la patrulla de Microblizz'));
  }

  function simular(dt) {
    const e = est.e;
    A.paso(e, dt, orden(), Math.random);
    for (const ev of e.eventos) { if (EFECTOS[ev.tipo]) EFECTOS[ev.tipo](ev); VI.evento(ev, est.t); }
    const conTurbo = e.fase === 'aire' && e.aire.jugador.conTurbo;
    if (conTurbo && !est.conTurbo) S.sonar('turbo');
    est.conTurbo = conTurbo;
    if (e.fin && e.finT > 1.4 && est.modo === 'juego') { est.modo = 'final'; est.cursor = 0; }
  }
  function avanzar(dt) {
    est.acum += dt;
    while (est.acum >= PASO) { simular(PASO); est.acum -= PASO; }
  }

  // El caza que vuela solo detrás de los menús.
  function exhibicion(dt) {
    const caza = A.AJ.cazas.find((c) => c.id === est.sel.caza);
    if (est.escenario !== 'islas') { est.escenario = 'islas'; A.mundo.ponEscenario('islas'); }   // al salir del boceto de Barcelona, vuelven las islas
    if (!est.exhib) { est.exhib = A.vuelo.nuevo(A.AJ, caza); VI.reiniciar(); }
    A.vuelo.paso(est.exhib, dt, { mx: 0, my: 0 }, A.AJ, caza);
    VI.dibujar({ j: est.exhib, cazaId: caza.id, aire: null, orbita: est.t * 0.35 + 2, dt, t: est.t, gases: 'crucero' });
  }
  function pintarMundo(dt) {
    if (est.modo === 'titulo' || est.modo === 'hangar' || est.modo === 'novedades') { exhibicion(dt); return; }
    const e = est.e, j = e.aire.jugador, quieto = est.modo === 'pausa';
    VI.dibujar({ j, cazaId: e.caza.id, aire: e.aire, orbita: est.modo === 'final' ? est.t * 0.3 : null, dt: quieto ? 0 : dt, t: quieto ? est.tPausa : est.t,
      gases: j.conTurbo ? 'turbo' : j.conFreno ? 'freno' : 'crucero' });
  }
  function pintarMenu() { const Z = zonas(); UI.pantallas[pantalla()].pintar(G, est, Z, Math.min(est.cursor, Z.length - 1)); }
  function pintarHud() {
    const e = est.e;
    if (est.modo === 'juego' || est.modo === 'pausa') {
      A.cabina(G, e, VI.pesoCabina, UI.W, est.mando);
      if (est.t - est.flash < 0.18) { G.fillStyle = 'rgba(255,60,40,' + (0.45 * (1 - (est.t - est.flash) / 0.18)) + ')'; G.fillRect(0, 0, UI.W, 720); }
      if (est.modo === 'juego') UI.hud(G, e, VI.pesoCabina);
    }
    if (est.modo === 'juego') { FX.dibujarCarteles(G, UI.cartel, UI.W / 2); UI.mandos(G, joy, est.tactil, e); }
    else pintarMenu();
    if (est.escenario === 'barcelona' && (est.modo === 'juego' || est.modo === 'pausa')) UI.medidor(G, est, A.ciudad);
    E.barrido(G, UI.W);
  }

  function fotograma(ahora) {
    const dt = Math.min(0.05, (ahora - (est.ultimo || ahora)) / 1000);
    est.ultimo = ahora; est.t += dt;
    ritmo.n++; ritmo.t += dt; if (ritmo.t >= 0.5) { est.ips = Math.round(ritmo.n / ritmo.t); ritmo.n = 0; ritmo.t = 0; apuntaRitmo(); }
    if (est.modo !== 'pausa') est.tPausa = est.t;
    G.setTransform(est.k, 0, 0, est.k, 0, 0);
    G.clearRect(0, 0, UI.W, 720);
    if (HORIZONTAL.deCanto()) { UI.girar(G, HORIZONTAL.lineas()); requestAnimationFrame(fotograma); return; }
    if (est.modo !== 'pausa') FX.paso(dt);
    if (est.modo === 'juego') avanzar(dt);
    pintarMundo(dt); pintarHud();
    requestAnimationFrame(fotograma);
  }

  // En el boceto de Barcelona se apuntan el peor ritmo y la media (desde los 2 s de vuelo, cuando ya no pesa la carga).
  function apuntaRitmo() {
    if (est.escenario !== 'barcelona' || est.modo !== 'juego' || !est.e || est.e.t < 2) return;
    est.ipsMin = est.ipsMin ? Math.min(est.ipsMin, est.ips) : est.ips; est.ipsSuma += est.ips; est.ipsN++;
  }

  async function arranca() {
    const carga = document.getElementById('carga');
    if (!A.gl.iniciar(document.getElementById('mundo'))) { carga.textContent = tr('Este navegador no tiene 3D (WebGL) activado.'); return; }
    await new Promise((r) => setTimeout(r, 30));   // que se vea «Cargando» antes de cortar los modelos
    const t0 = performance.now();
    A.modelos.crear(); A.mundo.crear();
    est.cargaMs = Math.round(performance.now() - t0);   // lo que tarda en cortar los modelos (se ve en el panel DEV y en las pruebas)
    leer(); ajusta(); S.cargar();
    est.tactil = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);   // móvil o PC: cambia solo al tocar o al usar el teclado
    try { await Promise.race([document.fonts.load("12px 'Press Start 2P'"), new Promise((r) => setTimeout(r, 2000))]); } catch (err) { console.warn('Wings: sin letra propia', err); }
    carga.hidden = true;
    addEventListener('pointerdown', giraConToque);   // en toda la ventana: con la pantalla de pie el lienzo puede no ocuparla entera
    CV.addEventListener('pointerdown', abajo); CV.addEventListener('pointermove', mueve);
    addEventListener('pointerup', arriba); addEventListener('pointercancel', arriba);
    addEventListener('keydown', (ev) => tecla(ev, true)); addEventListener('keyup', (ev) => tecla(ev, false));
    document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });   // al salir de la pestaña, pausa
    addEventListener('blur', sueltaTodo);
    addEventListener('resize', ajusta); CV.addEventListener('contextmenu', (ev) => ev.preventDefault());
    requestAnimationFrame(fotograma);
  }
  arranca();
})(WINGS);
