// Fans Of · paquete games/soccer/paquetes/juego.js (construir, ADR 276): 14 archivos; la tabla de líneas va en games/soccer/paquetes/juego.js.lineas.json
// Fans of Soccer · Dominio: el partido (equipos, campo, saques, partes, descanso, gol de oro, clima y el paso de simulación).
// Las acciones de los jugadores están en reglas.js y el balón en balon.js. Sin reloj, sin azar propio (se le pasa rnd), sin DOM:
// paso(e, dt, ordenes, rnd) avanza el partido y deja en e.eventos lo que pasó.
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const metaX = (aj, eq) => (eq === 0 ? aj.largo : 0);          // la portería a la que ataca cada lado (el 0 ataca a la derecha)
  const sentido = (eq) => (eq === 0 ? 1 : -1);
  const _ = S._ = {};                                             // lo que comparten dominio, reglas y balón

  function sitio(aj, eq, puesto, adelante) {
    const p = aj.alineacion[eq][puesto], f = p[0] + (puesto === 'portero' ? 0 : adelante);
    return { x: eq === 0 ? aj.largo * f : aj.largo * (1 - f), y: aj.ancho * p[1] };
  }
  // Área del portero de un equipo: dentro usa las manos y no se le puede derribar.
  const enArea = (aj, j) => Math.abs(j.x - (j.eq === 0 ? 0 : aj.largo)) < aj.area.largo && Math.abs(j.y - aj.ancho / 2) < aj.area.medio;
  S.util = { dist, lim, metaX, sentido, sitio, enArea };

  function nuevoJugador(aj, eq, i, def) {
    const s = sitio(aj, eq, def[2], 0), vida = aj.equipos[eq].vida;
    return { id: eq * aj.equipos[0].jugadores.length + i, eq, sprite: def[0], nombre: def[1], puesto: def[2], x: s.x, y: s.y, vx: 0, vy: 0,
      mira: sentido(eq), mareo: 0, ko: 0, barrida: 0, empujon: 0, espera: 0, corre: 0, vida, vidaMax: vida, carrera: 0, cargado: false };
  }

  // Ajustes de un partido: el campo (ancho, portería centrada) y los dos equipos que juegan (el 0 a la izquierda).
  S.ajustesDePartido = function (base, opc) {
    const idCampo = (opc && opc.campo) || 'atico', c = base.campos[idCampo];
    if (!c) throw new Error('Soccer: campo desconocido ' + idCampo);
    const ids = (opc && opc.equipos) || ['animales', 'microblizz'], alin = (opc && opc.alineaciones) || ['equilibrada', 'equilibrada'];
    if (alin.some((a) => !base.alineaciones[a])) throw new Error('Soccer: alineación desconocida ' + alin.join(','));
    const equipos = ids.map((id) => base.equipos.find((q) => q.id === id));
    if (equipos.some((q) => !q) || ids[0] === ids[1]) throw new Error('Soccer: equipos no válidos ' + ids.join(','));
    const m = c.ancho / 2;
    return Object.freeze(Object.assign({}, base, { ancho: c.ancho, equipos: Object.freeze(equipos), alineacion: Object.freeze(alin.map((a) => base.alineaciones[a])), alineaciones: alin,
      campo: Object.freeze(Object.assign({ id: idCampo }, c)),
      porteria: Object.freeze(Object.assign({}, base.porteria, { y1: m - base.porteria.medio, y2: m + base.porteria.medio })) }));
  };
  S.ajustesDeCampo = (base, idCampo) => S.ajustesDePartido(base, { campo: idCampo });

  const ESTRATEGIA = Object.freeze({ pasan: true, presionan: true, porteroSube: false });

  S.nuevoPartido = function (base, opc) {
    if (typeof opc === 'string') opc = { campo: opc };
    const aj = S.ajustesDePartido(base, opc), jugadores = [];
    aj.equipos.forEach((eq, n) => eq.jugadores.forEach((d, i) => jugadores.push(nuevoJugador(aj, n, i, d))));
    const e = { aj, t: aj.parte, parte: 1, oro: false, descanso: false, marcador: [0, 0], jugadores, energia: [0, 0],
      supers: [aj.supersPorParte, aj.supersPorParte], eventos: [], fin: false, pausa: 0, saca: 0, saqueParte: 0,
      estrategia: [Object.assign({}, ESTRATEGIA, opc && opc.estrategia), Object.assign({}, ESTRATEGIA)],
      clima: { tipo: null, t: 0, proximo: aj.clima.cada, fuerza: 1 },
      balon: { x: aj.largo / 2, y: aj.ancho / 2, z: 0, vx: 0, vy: 0, vz: 0, dueno: -1, tiro: null, ultimo: -1, libre: 0, paseDe: -1 } };
    S.saque(e, 0);
    return e;
  };

  // Saque de centro: todos a su sitio y el balón para el delantero del equipo que saca. El KO se respeta (siguen tumbados).
  S.saque = function (e, eq) {
    const aj = e.aj;
    e.jugadores.forEach((j) => { const s = sitio(aj, j.eq, j.puesto, 0); Object.assign(j, { x: s.x, y: s.y, vx: 0, vy: 0, barrida: 0, empujon: 0, carrera: 0, cargado: false }); if (!j.ko) j.mareo = 0; });
    const b = e.balon, saca = e.jugadores.find((j) => j.eq === eq && j.puesto === 'delantero' && !j.ko) || e.jugadores.find((j) => j.eq === eq && j.puesto === 'portero');
    Object.assign(b, { x: aj.largo / 2, y: aj.ancho / 2, z: 0, vx: 0, vy: 0, vz: 0, tiro: null, dueno: saca.id, libre: 0, paseDe: -1 });
    saca.x = b.x - sentido(eq) * 1.2; saca.y = b.y;
    e.calma = 1.5;   // tras el saque, unos instantes sin barridas ni empujones de la máquina
    e.eventos.push({ tipo: 'saque', eq });   // el pitido del árbitro
  };

  S.equipoConBalon = (e) => (e.balon.dueno < 0 ? -1 : e.jugadores[e.balon.dueno].eq);
  S.lleno = (e, eq) => e.energia[eq] >= e.aj.energia.max;
  S.puedeSuper = (e, j) => e.supers[j.eq] > 0 && j.puesto !== 'portero' && (j.cargado || S.lleno(e, j.eq));
  _.sumar = (e, eq, n) => { e.energia[eq] = Math.min(e.aj.energia.max, e.energia[eq] + n); };

  // ---------- tiempo: partes, descanso, gol de oro ----------
  function finDeTiempo(e) {
    if (e.oro || e.parte >= e.aj.partes) {
      if (e.marcador[0] === e.marcador[1] && !e.oro) { e.oro = true; e.t = e.aj.oro; e.eventos.push({ tipo: 'oro' }); return; }
      e.fin = true; e.eventos.push({ tipo: 'fin' });
      return;
    }
    e.descanso = true; e.eventos.push({ tipo: 'descanso' });
  }

  // Tras el descanso: se recupera la vida y los súper tiros, y saca el otro equipo.
  S.reanudar = function (e) {
    if (!e.descanso) return;
    e.descanso = false; e.parte++; e.t = e.aj.parte; e.supers = [e.aj.supersPorParte, e.aj.supersPorParte];
    for (const j of e.jugadores) { j.vida = j.vidaMax; j.ko = 0; j.mareo = 0; }
    e.saqueParte = 1 - e.saqueParte;
    S.saque(e, e.saqueParte);
  };

  // ---------- clima: de vez en cuando algo cambia en el campo ----------
  function clima(e, dt, rnd) {
    const c = e.clima, aj = e.aj;
    if (c.tipo) { c.t -= dt; if (c.t <= 0) { e.eventos.push({ tipo: 'clima-fin', clima: c.tipo }); c.tipo = null; } return; }
    c.proximo -= dt;
    if (c.proximo > 0) return;
    c.proximo = aj.clima.cada * (0.7 + rnd() * 0.6);
    c.tipo = aj.campo.clima; c.t = aj.clima.dura; c.fuerza = rnd() < 0.5 ? -1 : 1;
    if (c.tipo === 'aceite') c.charco = [aj.largo * (0.15 + rnd() * 0.7), 6 + rnd() * (aj.ancho - 12), 5.5];
    e.eventos.push({ tipo: 'clima', clima: c.tipo });
  }
  _.charcos = (e) => (e.clima.tipo === 'aceite' && e.clima.charco ? e.aj.campo.charcos.concat([e.clima.charco]) : e.aj.campo.charcos);
  _.viento = (e) => e.aj.campo.viento * (e.clima.tipo === 'racha' ? 3.5 * e.clima.fuerza : Math.sin(e.t * 0.4));

  function relojes(e, dt) {
    for (const j of e.jugadores) {
      if (j.ko > 0) { j.ko = Math.max(0, j.ko - dt); if (!j.ko) { j.vida = j.vidaMax; j.mareo = 0; e.eventos.push({ tipo: 'vuelve', quien: j.id }); } }
      j.mareo = j.ko > 0 ? j.ko : Math.max(0, j.mareo - dt); j.espera = Math.max(0, j.espera - dt);
      if (j.barrida > 0) j.barrida = Math.max(0, j.barrida - dt);
      if (j.empujon > 0) j.empujon = Math.max(0, j.empujon - dt);
      if (j.estira > 0) j.estira = Math.max(0, j.estira - dt);
    }
    e.calma = Math.max(0, (e.calma || 0) - dt);
    for (const eq of [0, 1]) e.energia[eq] = Math.min(e.aj.energia.max, e.energia[eq] + e.aj.energia.porSegundo * dt);
  }

  // Un paso de simulación. ordenes[id] = { mx, my, accion } (accion: 'tiro' | 'pase' | 'barrida' | 'empujon').
  S.paso = function (e, dt, ordenes, rnd) {
    e.eventos.length = 0;
    if (e.fin || e.descanso) return;
    if (e.pausa > 0) { e.pausa -= dt; if (e.pausa <= 0) { if (e.fin) return; S.saque(e, e.saca); } return; }
    e.t = Math.max(0, e.t - dt);
    if (e.t <= 0) { finDeTiempo(e); return; }
    relojes(e, dt);
    clima(e, dt, rnd);
    for (const j of e.jugadores) { S.actuar(e, j, ordenes[j.id], rnd); _.mover(e, j, ordenes[j.id], dt); _.golpes(e, j); }
    _.balon(e, dt, rnd);
  };

  // Gol: lo apunta, y en el gol de oro acaba el partido.
  _.marcarGol = function (e, marca, clase) {
    e.marcador[marca]++;
    e.eventos.push({ tipo: 'gol', eq: marca, clase });
    e.pausa = 2.6; e.saca = 1 - marca;
    if (e.oro) { e.fin = true; e.eventos.push({ tipo: 'fin' }); }
  };
})(SOCCER);

;
// Fans of Soccer · Reglas de los jugadores: tiro, súper tiro (por barra CRUNCH o por carrerilla), chilena, pase, órdenes a un
// compañero, barrida, empujón, vida y KO, y el movimiento (charcos de aceite incluidos). Sin DOM ni azar propio.
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  const { dist, lim, metaX, sentido, enArea } = S.util, _ = S._;

  function soltar(e, j, vx, vy, vz, tiro) {
    const b = e.balon;
    Object.assign(b, { dueno: -1, vx, vy, vz, tiro, ultimo: j.id, ultimoTiro: (b.ultimoTiro || 0) + 1, libre: 0.35,
      x: j.x + j.mira * 0.8, y: j.y, z: Math.max(0.3, b.z), paseDe: -1 });
    j.espera = 0.35; j.carrera = 0;
  }

  // Tiro a puerta. Es súper si queda alguno en esta parte y el jugador tiene la carrerilla o su barra está llena.
  function chutar(e, j, rnd, aereo) {
    const aj = e.aj, eq = aj.equipos[j.eq], esSuper = S.puedeSuper(e, j);
    const objetivo = { x: metaX(aj, j.eq), y: aj.porteria.y1 + 1 + rnd() * (aj.porteria.y2 - aj.porteria.y1 - 2) };
    const v = esSuper ? aj.vel.superTiro : aj.vel.tiro, d = Math.max(1, dist(j, objetivo));
    if (esSuper) { if (j.cargado) j.cargado = false; else e.energia[j.eq] = 0; e.supers[j.eq]--; }
    const tipo = esSuper ? eq.super : 'normal';
    const vz = aereo ? -2 : esSuper ? 3 : 4 + rnd() * 4;
    soltar(e, j, (objetivo.x - j.x) / d * v, (objetivo.y - j.y) / d * v, vz, { eq: j.eq, tipo, t: 0, desde: j.id, objetivo });
    e.eventos.push({ tipo: esSuper ? 'super' : 'tiro', eq: j.eq, quien: j.id, clase: tipo, aereo: !!aereo });
  }

  // El compañero mejor colocado; si se da una dirección (el joystick), se prefiere el que está hacia allí.
  function mejorCompanero(e, j, mx, my) {
    let mejor = null, nota = -1e9;
    const m = Math.hypot(mx || 0, my || 0);
    for (const o of e.jugadores) {
      if (o.eq !== j.eq || o.id === j.id || o.puesto === 'portero' || o.mareo > 0) continue;
      const avance = (o.x - j.x) * sentido(j.eq), libre = Math.min(...e.jugadores.filter((r) => r.eq !== j.eq).map((r) => dist(r, o)));
      const haciaAlli = m > 0.3 ? ((o.x - j.x) * mx + (o.y - j.y) * my) / (m * Math.max(1, dist(o, j))) * 25 : 0;
      const n = avance * 0.6 + libre * 1.5 - dist(o, j) * 0.15 + haciaAlli;
      if (n > nota) { nota = n; mejor = o; }
    }
    return mejor;
  }
  S.mejorCompanero = mejorCompanero;

  function pasarA(e, j, o) {
    const aj = e.aj, d = Math.max(1, dist(j, o)), adel = { x: o.x + o.vx * 0.3, y: o.y + o.vy * 0.3 };
    soltar(e, j, (adel.x - j.x) / d * aj.vel.pase, (adel.y - j.y) / d * aj.vel.pase, d > 18 ? 5 : 1.5, null);
    e.balon.paseDe = j.id; e.balon.paseA = o.id;
    _.sumar(e, j.eq, aj.energia.pase);
    e.eventos.push({ tipo: 'pase', eq: j.eq, quien: j.id, a: o.id });
  }

  function lanzarse(e, j, mx, my, vel, dura, espera, clase) {
    const m = Math.hypot(mx, my), dx = m > 0.1 ? mx / m : j.mira, dy = m > 0.1 ? my / m : 0;
    j.vx = dx * vel; j.vy = dy * vel; j.espera = espera;
    if (clase === 'barrida') j.barrida = dura; else j.empujon = dura;
    if (Math.abs(dx) > 0.15) j.mira = Math.sign(dx);
    e.eventos.push({ tipo: clase, quien: j.id });
  }

  // Órdenes a un compañero que lleva el balón: «¡pásamela!» (pase) o «¡tira!» (tiro). Contesta si puede.
  function ordenar(e, j, accion, rnd) {
    const c = e.jugadores[e.balon.dueno], puede = c.mareo <= 0 && c.espera <= 0 && (accion === 'pase' || Math.abs(metaX(e.aj, c.eq) - c.x) < 45);
    e.eventos.push({ tipo: 'orden', quien: c.id, de: j.id, que: accion, ok: puede });
    if (!puede) return;
    if (accion === 'pase') pasarA(e, c, j); else chutar(e, c, rnd);
  }

  // Chilena o volea: el balón pasa por el aire cerca y se pulsa tiro.
  function rematar(e, j, rnd) {
    const b = e.balon, r = e.aj.remate;
    if (b.dueno >= 0 || b.z < r.zMin || b.z > r.zMax || dist(j, b) > r.alcance) return false;
    b.dueno = j.id; b.x = j.x; b.y = j.y;
    chutar(e, j, rnd, true);
    e.eventos.push({ tipo: 'chilena', quien: j.id });
    return true;
  }

  S.actuar = function (e, j, orden, rnd) {
    if (!orden || !orden.accion || j.mareo > 0 || j.barrida > 0 || j.empujon > 0 || j.espera > 0) return;
    const aj = e.aj, b = e.balon, tiene = b.dueno === j.id, a = orden.accion;
    if (tiene && a === 'tiro') return chutar(e, j, rnd);
    if (tiene && a === 'pase') { const o = mejorCompanero(e, j, orden.mx, orden.my); if (o) pasarA(e, j, o); return; }
    const companero = b.dueno >= 0 && e.jugadores[b.dueno].eq === j.eq;
    if (companero && orden.ordena && (a === 'pase' || a === 'tiro')) return ordenar(e, j, a, rnd);
    if (a === 'tiro' && rematar(e, j, rnd)) return;
    if (j.puesto === 'portero' || companero) return;
    if (a === 'barrida') lanzarse(e, j, orden.mx || 0, orden.my || 0, aj.vel.barrida, aj.barrida.dura * aj.campo.barridaLarga, aj.barrida.espera, 'barrida');
    else if (a === 'empujon') lanzarse(e, j, orden.mx || 0, orden.my || 0, aj.vel.empujon, aj.empujon.dura, aj.empujon.espera, 'empujon');
  };

  // ---------- vida, golpes y KO ----------
  _.danar = function (e, o, n, por) {
    if ((o.puesto === 'portero' && enArea(e.aj, o)) || o.ko > 0) return;
    o.vida = Math.max(0, o.vida - n); o.carrera = 0; o.cargado = false;
    if (o.vida > 0) return;
    o.ko = e.aj.ko; o.mareo = o.ko;
    e.eventos.push({ tipo: 'ko', quien: o.id, por });
  };

  function tumbar(e, o, j, mareo, dano, clase) {
    const b = e.balon, llevaba = b.dueno === o.id;
    o.mareo = Math.max(o.mareo, mareo);
    // el balón robado sale suelto hacia un lado (no a los pies del que barre) y nadie lo coge en un momento
    const lado = o.id % 2 ? 1 : -1, v = Math.hypot(j.vx, j.vy) || 1;
    if (llevaba) Object.assign(b, { dueno: -1, vx: j.vx * 0.15 - j.vy / v * 7 * lado, vy: j.vy * 0.15 + j.vx / v * 7 * lado, vz: 4, libre: 0.4, tiro: null, paseDe: -1, ultimo: j.id });
    _.danar(e, o, dano, j.id);
    e.eventos.push({ tipo: 'derribo', quien: o.id, por: j.id, robo: llevaba, clase });
  }

  // Barrida: solo tumba al que lleva el balón. Empujón: tumba salvo que el otro tenga mucha más vida; en ese caso aguanta y nadie cae.
  _.golpes = function (e, j) {
    const aj = e.aj, empuja = j.empujon > 0;
    if (j.barrida > 0 && S.equipoConBalon(e) === j.eq) { j.barrida = 0; j.vx *= 0.3; j.vy *= 0.3; }   // su equipo ya tiene el balón: se corta
    const barre = j.barrida > 0;
    if (!barre && !empuja) return;
    for (const o of e.jugadores) {
      if (o.eq === j.eq || (o.puesto === 'portero' && enArea(aj, o)) || o.mareo > 0 || dist(o, j) > (barre ? aj.barrida.alcance : aj.empujon.alcance)) continue;
      if (barre && e.balon.dueno !== o.id) continue;   // la barrida solo tumba al que lleva el balón
      if (barre) { tumbar(e, o, j, aj.barrida.mareo, aj.barrida.dano, 'barrida'); _.sumar(e, j.eq, aj.energia.barrida); continue; }
      j.empujon = 0;
      // empujón: tumba si no tienes mucha menos vida que el otro (margen a favor del que empuja); si no, rebota sin tirar a nadie
      if (j.vida + aj.empujon.margen >= o.vida) { tumbar(e, o, j, aj.empujon.mareo, aj.empujon.dano, 'empujon'); _.sumar(e, j.eq, aj.energia.empujon); }
      else e.eventos.push({ tipo: 'aguanta', quien: o.id, por: j.id });
      return;
    }
  };

  // ---------- movimiento ----------
  const enCharco = (e, j) => _.charcos(e).some((c) => Math.hypot(j.x - c[0], j.y - c[1]) < c[2]);
  // En un charco de aceite apenas se puede girar: se sigue patinando con la velocidad que se traía.
  function resbalar(e, j, orden) {
    const v = e.aj.vel.jugador, mx = orden ? orden.mx : 0, my = orden ? orden.my : 0;
    j.vx = j.vx * 0.94 + mx * v * 0.06; j.vy = j.vy * 0.94 + my * v * 0.06;
  }

  function andar(e, j, orden) {
    const aj = e.aj, mx = orden ? orden.mx : 0, my = orden ? orden.my : 0, m = Math.hypot(mx, my);
    const base = e.balon.dueno === j.id ? aj.vel.conBalon : j.puesto === 'portero' ? aj.vel.portero : aj.vel.jugador;
    const v = base * (orden && orden.velocidad ? orden.velocidad : 1), k = m > 1 ? 1 / m : 1;
    j.vx = mx * k * v; j.vy = my * k * v;
    if (j.puesto === 'portero') j.mira = sentido(j.eq);   // el portero siempre de cara al campo, con la portería a la espalda
    else if (Math.abs(mx) > 0.15) j.mira = Math.sign(mx);
  }

  // Carrerilla: metros con el balón sin que te toquen; al llegar a los del equipo, el siguiente tiro es súper.
  function carrerilla(e, j, dt) {
    if (e.balon.dueno !== j.id || j.cargado || e.supers[j.eq] <= 0 || j.puesto === 'portero') return;
    j.carrera += Math.hypot(j.vx, j.vy) * dt;
    if (j.carrera < e.aj.equipos[j.eq].pasos) return;
    j.cargado = true;
    e.eventos.push({ tipo: 'cargado', quien: j.id });
  }

  _.mover = function (e, j, orden, dt) {
    const aj = e.aj;
    if (j.mareo > 0) {                                  // tumbado; el portero que no para un súper tiro sale volando un momento
      if (j.vuelo > 0) { j.vuelo -= dt; j.x = lim(j.x + j.vx * dt, -2.5, aj.largo + 2.5); } else j.vx = j.vy = 0;
      return;
    }
    if (j.barrida > 0) { j.vx *= aj.campo.deslizar; j.vy *= aj.campo.deslizar; }
    else if (j.empujon > 0) { j.vx *= 0.9; j.vy *= 0.9; }
    else if (enCharco(e, j)) resbalar(e, j, orden);
    else andar(e, j, orden);
    const borde = e.balon.dueno === j.id ? 2 : -1;   // con el balón no se entra andando en la portería
    j.x = lim(j.x + j.vx * dt, borde, aj.largo - borde); j.y = lim(j.y + j.vy * dt, 0, aj.ancho);
    j.corre = Math.hypot(j.vx, j.vy) > 0.5 ? j.corre + dt * Math.hypot(j.vx, j.vy) : 0;
    carrerilla(e, j, dt);
  };
})(SOCCER);

;
// Fans of Soccer · El balón: vuelo, botes, viento, recorrido propio de cada súper tiro, atropellos, porteros (paradas, despejes y
// salir volando), vallas, goles y quién se hace con él. Sin DOM ni azar propio.
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  const { dist, lim, metaX, enArea } = S.util, _ = S._;
  // cuánto le cuesta al portero cada súper tiro (multiplica su probabilidad de pararlo)
  const DIFICIL = { zanahoria: 0.9, carga: 0.85, fantasma: 0.75, teletransporte: 0.7, factura: 0.5 };

  // ---------- recorrido de cada súper tiro ----------
  const RECORRIDO = {
    zanahoria(e, b, dt) { b.vy += Math.sin(b.tiro.t * 30) * 90 * dt; },                     // zigzag
    carga(e, b, dt) {                                                                        // se queda «cargando» en el aire y sale disparado
      const tr = b.tiro;
      if (!tr.cargo && tr.t > 0.18) { tr.cargo = 0.55; tr.v = [b.vx, b.vy]; b.vz = 0; e.eventos.push({ tipo: 'cargando' }); }
      if (tr.cargo > 0) { tr.cargo -= dt; b.vx = b.vy = 0; b.vz = 0; b.z = Math.max(b.z, 1.8); if (tr.cargo <= 0) { b.vx = tr.v[0] * 1.3; b.vy = tr.v[1] * 1.3; tr.cargo = -1; } }
    },
    fantasma(e, b) {                                                                         // sube muchísimo y cae en picado
      const tr = b.tiro, total = Math.abs(tr.objetivo.x - tr.x0), falta = Math.abs(tr.objetivo.x - b.x), p = lim(1 - falta / Math.max(1, total), 0, 1);
      b.z = 0.8 + 11 * Math.sin(Math.PI * p) * (p < 0.8 ? 1 : (1 - p) * 5); b.vz = 0;
    },
    teletransporte(e, b) {                                                                   // salta a trozos
      const tr = b.tiro;
      if (tr.t - (tr.salto || 0) < 0.16) return;
      tr.salto = tr.t; const k = 5.5 / Math.max(1, Math.hypot(b.vx, b.vy));
      b.x += b.vx * k; b.y += b.vy * k;
      e.eventos.push({ tipo: 'salto', x: b.x, y: b.y });
    },
    factura() { /* la vista dibuja dos balones falsos al lado: el portero no sabe cuál parar */ },
  };

  // El súper tiro tumba a los rivales de campo que se cruzan en su camino (menos el fantasma, que pasa por encima).
  function atropellos(e, b) {
    if (!b.tiro || b.tiro.tipo === 'normal' || b.tiro.tipo === 'fantasma' || b.z > 2.5) return;
    for (const o of e.jugadores) {
      if (o.eq === b.tiro.eq || o.puesto === 'portero' || o.mareo > 0 || dist(o, b) > 1.6) continue;
      o.mareo = 1.5; _.danar(e, o, e.aj.golpeSuper, b.tiro.desde);
      e.eventos.push({ tipo: 'atropello', quien: o.id });
    }
  }

  // ---------- porteros ----------
  function atrapar(e, b, j, clase) {
    if (dist(j, b) > 1.8) j.estira = 0.45;
    Object.assign(b, { dueno: j.id, vx: 0, vy: 0, vz: 0, z: 0, tiro: null, paseDe: -1 });
    j.espera = 0.9;
    e.eventos.push({ tipo: 'parada', quien: j.id, clase });
    return true;
  }
  // Despeje: el balón sale lejos del área y el portero se rehace enseguida (sin rechace fácil para rematar).
  function despejar(e, b, j) {
    const fuera = j.eq === 0 ? 1 : -1;
    j.estira = 0.45;
    Object.assign(b, { vx: fuera * 20, vy: (b.y < j.y ? -1 : 1) * 12, vz: 9, tiro: null, libre: 0.35, ultimo: j.id, paseDe: -1 });
    j.espera = 0.25;
    e.eventos.push({ tipo: 'parada', quien: j.id, despeje: true });
    return true;
  }
  // Súper tiro: lo para con su probabilidad; si falla, sale volando hacia dentro de la portería y el balón sigue.
  function contraSuper(e, b, j, rnd) {
    if (rnd() < e.aj.equipos[j.eq].parada * (DIFICIL[b.tiro.tipo] || 1)) return atrapar(e, b, j, 'super');
    j.estira = 0; j.mareo = 2.5; j.vuelo = 0.7; j.vx = b.vx * 0.3; j.vy = 0;
    e.eventos.push({ tipo: 'portero-ko', quien: j.id, clase: b.tiro.tipo });
    return false;
  }

  function porteroPara(e, b, rnd) {
    for (const j of e.jugadores) {
      if (j.puesto !== 'portero' || j.mareo > 0 || j.vio === b.ultimoTiro || !enArea(e.aj, j)) continue;   // con las manos, solo en su área
      if ((b.tiro && b.tiro.eq === j.eq) || (!b.tiro && b.ultimo >= 0 && e.jugadores[b.ultimo].eq === j.eq)) continue;
      const d = dist(j, b);
      if (d > 3.6 || b.z > 3.8) continue;
      j.vio = b.ultimoTiro;
      if (b.tiro && b.tiro.tipo !== 'normal') { if (contraSuper(e, b, j, rnd)) return true; continue; }
      if (d < 1.8 || !b.tiro) return atrapar(e, b, j, 'normal');
      if (rnd() < 0.55) return despejar(e, b, j);
    }
    return false;
  }

  function coger(e, b) {
    if (b.libre > 0 || b.z > 2.2) return;
    let mejor = null, d0 = e.aj.coger;
    for (const j of e.jugadores) {
      const d = dist(j, b);
      if (j.mareo > 0 || j.barrida > 0 || (j.espera > 0 && b.ultimo === j.id) || d > d0) continue;
      if (b.tiro && j.puesto !== 'portero' && b.tiro.tipo !== 'normal') continue;   // el súper tiro no se corta
      mejor = j; d0 = d;
    }
    if (!mejor) return;
    b.recibe = b.paseDe >= 0 && e.jugadores[b.paseDe].eq === mejor.eq ? b.paseDe : -1;   // quién se la pasó (para cambiar de jugador)
    Object.assign(b, { dueno: mejor.id, tiro: null, vz: 0, z: 0, paseDe: -1 });
    mejor.carrera = 0;
    e.eventos.push({ tipo: 'control', quien: mejor.id });
  }

  function gol(e, b) {
    const aj = e.aj, dentro = b.y > aj.porteria.y1 && b.y < aj.porteria.y2 && b.z < aj.porteria.alto;
    if (!dentro || (b.x > 0 && b.x < aj.largo)) return false;
    _.marcarGol(e, b.x >= aj.largo ? 0 : 1, b.tiro ? b.tiro.tipo : 'normal');
    Object.assign(b, { vx: 0, vy: 0, vz: 0, tiro: null });
    return true;
  }

  function paredes(e, b) {
    const aj = e.aj, choque = (v) => { e.eventos.push({ tipo: 'rebote' }); return lim(-v * aj.campo.rebote, -aj.vel.superTiro, aj.vel.superTiro); };
    if (b.x < 0 || b.x > aj.largo) { b.x = lim(b.x, 0, aj.largo); b.vx = choque(b.vx); if (b.tiro) b.tiro = null; }
    if (b.y < 0 || b.y > aj.ancho) { b.y = lim(b.y, 0, aj.ancho); b.vy = choque(b.vy); }
  }

  function vuelo(e, b, dt) {
    const aj = e.aj, tr = b.tiro;
    if (tr) { tr.t += dt; if (tr.x0 === undefined) tr.x0 = b.x; if (RECORRIDO[tr.tipo]) RECORRIDO[tr.tipo](e, b, dt); }
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    const flota = tr && (tr.tipo === 'fantasma' || tr.cargo > 0);
    if (!flota) b.vz -= aj.gravedad * dt;
    if (b.z > 0.5) b.vy += _.viento(e) * dt;                                                 // viento del Ático
    if (b.z <= 0) { b.z = 0; b.vz = Math.abs(b.vz) > 3 ? -b.vz * aj.campo.bote : 0; b.vx *= aj.roce; b.vy *= aj.roce; }
    if (tr && !(tr.cargo > 0) && Math.hypot(b.vx, b.vy) < 12) b.tiro = null;
  }

  function balonPegado(e, b) {
    const j = e.jugadores[b.dueno];
    b.x = j.x + j.mira * 0.9; b.y = j.y + 0.2; b.z = 0; b.vx = j.vx; b.vy = j.vy;
  }

  _.balon = function (e, dt, rnd) {
    const b = e.balon;
    if (b.dueno >= 0 && e.jugadores[b.dueno].mareo > 0) b.dueno = -1;
    if (b.dueno >= 0) return balonPegado(e, b);
    b.libre = Math.max(0, b.libre - dt);
    vuelo(e, b, dt);
    atropellos(e, b);
    if (gol(e, b)) return;
    paredes(e, b);
    if (!porteroPara(e, b, rnd)) coger(e, b);
  };
})(SOCCER);

;
// Fans of Soccer · IA: decide las órdenes de los jugadores que no lleva la persona (porteros, compañeros y el rival).
// Sigue la estrategia de cada equipo (pasan o regatean, presionan o marcan, portero quieto o sube) y su nivel (0 a 1).
// Devuelve órdenes { mx, my, accion, velocidad } que luego aplica el dominio; el azar llega de fuera (rnd).
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  const { dist, lim, metaX, sitio } = S.util;
  const hacia = (j, p, frena = 0.6) => { const dx = p.x - j.x, dy = p.y - j.y, d = Math.hypot(dx, dy); return d < frena ? { mx: 0, my: 0 } : { mx: dx / d, my: dy / d }; };
  const nivel = (e, eq) => e.aj.equipos[eq].nivel;
  const ritmo = (e, eq) => 0.9 + 0.2 * nivel(e, eq);

  function portero(e, j) {
    const aj = e.aj, b = e.balon, est = e.estrategia[j.eq], base = sitio(aj, j.eq, 'portero', 0);
    if (b.dueno === j.id) return j.espera > 0 ? { mx: 0, my: 0 } : { mx: 0, my: 0, accion: 'pase' };
    if (est.porteroSube && S.equipoConBalon(e) === j.eq) return hacia(j, sitio(aj, j.eq, 'defensa', 0.02), 1);
    const cerca = Math.abs(b.x - base.x) < 9 && b.dueno < 0 && !b.tiro;
    const viene = b.tiro && b.tiro.eq !== j.eq && Math.abs(b.vx) > 1;
    const yObjetivo = viene ? b.y + b.vy * ((base.x - b.x) / b.vx) : b.y;   // donde cruzará la línea de gol
    const p = cerca ? b : { x: base.x, y: lim(yObjetivo, aj.porteria.y1 + 1, aj.porteria.y2 - 1) };
    return hacia(j, p, 0.3);
  }

  function conBalon(e, j, rnd) {
    const aj = e.aj, est = e.estrategia[j.eq], meta = { x: metaX(aj, j.eq), y: aj.ancho / 2 + (rnd() - 0.5) * 6 };
    const rivalCerca = e.jugadores.some((o) => o.eq !== j.eq && o.mareo <= 0 && dist(o, j) < aj.ia.presion);
    const lejos = Math.abs(meta.x - j.x), aTiro = lejos < aj.ia.distTiro;
    const quiereSuper = S.puedeSuper(e, j) && rnd() < 0.3 + nivel(e, j.eq) * 0.7;
    let accion = null;
    if (aTiro && (quiereSuper || lejos < 9 || rnd() < 0.05 + nivel(e, j.eq) * 0.05)) accion = 'tiro';
    else if (rivalCerca && rnd() < (est.pasan ? 0.16 : 0.05)) accion = 'pase';
    // regate: si hay alguien delante, se abre un poco hacia el lado libre
    const o = hacia(j, meta), esquiva = rivalCerca ? (j.y < aj.ancho / 2 ? 0.3 : -0.3) : 0;
    return { mx: o.mx, my: o.my + esquiva, accion, velocidad: ritmo(e, j.eq) };
  }

  // Ir a por el balón: si el que lo lleva está a tiro, barrida; si le sacas vida y el equipo es bueno, empujón.
  function perseguir(e, j, rnd) {
    const b = e.balon, portador = b.dueno >= 0 ? e.jugadores[b.dueno] : null;
    const aTiro = portador && portador.eq !== j.eq && portador.puesto !== 'portero' && dist(j, portador) < e.aj.ia.alcanceBarrida && j.espera <= 0;
    const [i0, i1] = e.aj.ia.intentos, porPaso = (i0 + (i1 - i0) * nivel(e, j.eq)) / 60;   // la máquina no reacciona al instante
    if (aTiro && !(e.calma > 0) && rnd() < porPaso) {
      const accion = j.vida + e.aj.empujon.margen >= portador.vida && rnd() < nivel(e, j.eq) * 0.5 ? 'empujon' : 'barrida';
      return { mx: portador.x - j.x, my: portador.y - j.y, accion };
    }
    const o = hacia(j, { x: b.x + b.vx * 0.25, y: b.y + b.vy * 0.25 }, 0.2);
    o.velocidad = ritmo(e, j.eq);
    return o;
  }

  function colocarse(e, j) {
    const aj = e.aj, b = e.balon, tiene = S.equipoConBalon(e);
    const adelante = tiene === j.eq ? 0.18 : tiene < 0 ? 0.06 : -0.08;   // más arriba si atacamos
    const s = sitio(aj, j.eq, j.puesto, adelante);
    s.x = lim(s.x + (b.x - aj.largo / 2) * 0.45, aj.largo * 0.1, aj.largo * 0.9);   // nadie de campo se pega al portero
    s.y = lim(s.y + (b.y - aj.ancho / 2) * 0.3, 3, aj.ancho - 3);
    return hacia(j, s, 1);
  }

  // Remate de cabeza o chilena si el balón pasa por el aire cerca.
  function puedeRematar(e, j) {
    const b = e.balon, r = e.aj.remate;
    return b.dueno < 0 && b.z > r.zMin && b.z < r.zMax && dist(j, b) < r.alcance && Math.abs(metaX(e.aj, j.eq) - j.x) < 35;
  }

  // Quiénes van a por el balón de cada equipo: el más cercano y, si el equipo presiona, también el segundo.
  function perseguidores(e, eq) {
    const lista = e.jugadores.filter((j) => j.eq === eq && j.puesto !== 'portero' && j.mareo <= 0).sort((a, b) => dist(a, e.balon) - dist(b, e.balon));
    return lista.slice(0, e.estrategia[eq].presionan ? 2 : 1);
  }

  function campo(e, j, persiguen, rnd) {
    const b = e.balon;
    if (b.dueno === j.id) return conBalon(e, j, rnd);
    if (puedeRematar(e, j) && rnd() < 0.5) return { mx: 0, my: 0, accion: 'tiro' };
    if (persiguen[j.eq].includes(j) && S.equipoConBalon(e) !== j.eq) return perseguir(e, j, rnd);
    return colocarse(e, j);
  }

  // Órdenes para todos menos `controlado` (el id del jugador de la persona, o -1 si juega la máquina sola).
  S.ordenesIA = function (e, controlado, rnd) {
    const ord = {}, persiguen = [perseguidores(e, 0), perseguidores(e, 1)];
    for (const j of e.jugadores) {
      if (j.id === controlado || j.mareo > 0) continue;
      ord[j.id] = j.puesto === 'portero' ? portero(e, j) : campo(e, j, persiguen, rnd);
    }
    return ord;
  };

  // Qué jugador lleva la persona: el suyo de siempre (estilo Nintendo World Cup), salvo que le hayan pasado el balón a otro,
  // que esté tumbado o que el balón lo tenga un compañero lejos de él: entonces pasa al que lo tiene o al más cercano.
  S.elegirControlado = function (e, eq, actual) {
    const b = e.balon, act = e.jugadores[actual], dueno = b.dueno >= 0 ? e.jugadores[b.dueno] : null;
    if (dueno && dueno.eq === eq && dueno.puesto !== 'portero' && (b.recibe === actual || !act || dist(act, b) > 25)) return dueno.id;
    if (act && act.eq === eq && act.mareo <= 0 && act.puesto !== 'portero') {
      if (dueno && dueno.eq === eq) return actual;                      // un compañero lo lleva: le das órdenes
      if (act.barrida > 0 || act.empujon > 0) return actual;
      const cerca = perseguidores(e, eq)[0];
      return cerca && dist(cerca, b) + 4 < dist(act, b) ? cerca.id : actual;
    }
    const cerca = perseguidores(e, eq)[0];
    return cerca ? cerca.id : actual;
  };
})(SOCCER);

;
// Fans of Soccer · La Copa Microblizz: la escalera de rivales (cada uno en su campo y cada vez mejor) y cómo se avanza.
// Solo reglas: el progreso lo guarda principal.js en este navegador.
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  S.copa = {
    // Los cuatro rivales de un equipo, por orden: los de la lista de la Copa menos él mismo.
    rivales(equipo) { return S.AJ.copa.filter(([id]) => id !== equipo).slice(0, 4).map(([id, campo]) => ({ equipo: id, campo })); },
    // Resultado de un partido de Copa: si se gana se pasa al siguiente; el empate o la derrota obligan a repetir.
    avanzar(progreso, equipo, marcador) {
      const total = S.copa.rivales(equipo).length, gana = marcador[0] > marcador[1];
      const nuevo = gana ? Math.min(total, progreso + 1) : progreso;
      return { progreso: nuevo, gana, campeon: gana && nuevo === total };
    },
  };
})(SOCCER);

;
// Fans of Soccer · Suelo del campo: se pinta una vez, visto desde arriba, en un lienzo aparte (baldosas Wang de Yoshi, franjas de
// cortacésped, borde de fuera y líneas) y cada fotograma se pone en perspectiva por tiras horizontales, como el «Mode 7».
// Así el campo sale siempre entero y no se ve el vacío detrás de las porterías. Las baldosas: img/wang-<campo>.jpg (atlas 4x4
// de herramientas/comfyui/soccer/wang.py: baldosa i = arriba bit 0, derecha bit 1, abajo bit 2, izquierda bit 3).
// Sin el atlas, el suelo sale liso con las franjas de colores de ajustes.js.
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  const PPM = 16;              // píxeles del lienzo por metro
  const BALDOSA = 6;           // metros que mide cada baldosa en el campo
  const LADO_ATLAS = 128;      // píxeles de cada baldosa en el atlas
  const MX = 70, MY = 6;       // metros de suelo de fuera: a los lados (detrás de las porterías) y arriba/abajo
  const TIRA = 0.12;           // metros de campo por tira al ponerlo en perspectiva
  const SU = S.suelo = { plano: null, clave: '' };

  // Azar fijo por campo: el mismo campo siempre tiene las mismas baldosas.
  function azar(semilla) { let s = semilla; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
  const semillaDe = (id) => [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483646 + 1;

  // Los límites del lienzo en metros del campo.
  SU.marco = (aj) => ({ x0: -MX, x1: aj.largo + MX, y0: -MY, y1: aj.ancho + MY });

  // Las baldosas Wang: cada borde, al azar 0 o 1; la baldosa sale de sus cuatro bordes (así las vecinas encajan).
  SU.rejilla = function (cols, filas, rnd) {
    const h = Array.from({ length: filas + 1 }, () => Array.from({ length: cols }, () => (rnd() < 0.5 ? 0 : 1)));
    const v = Array.from({ length: filas }, () => Array.from({ length: cols + 1 }, () => (rnd() < 0.5 ? 0 : 1)));
    return Array.from({ length: filas }, (_, f) => Array.from({ length: cols }, (_, c) => h[f][c] | (v[f][c + 1] << 1) | (h[f + 1][c] << 2) | (v[f][c] << 3)));
  };

  function baldosas(g, atlas, m, id) {
    const cols = Math.ceil((m.x1 - m.x0) / BALDOSA), filas = Math.ceil((m.y1 - m.y0) / BALDOSA), lado = BALDOSA * PPM;
    const r = SU.rejilla(cols, filas, azar(semillaDe(id)));
    r.forEach((fila, f) => fila.forEach((i, c) => g.drawImage(atlas, (i % 4) * LADO_ATLAS, (i >> 2) * LADO_ATLAS, LADO_ATLAS, LADO_ATLAS, c * lado, f * lado, lado + 1, lado + 1)));
  }

  function franjas(g, aj, c, X, Y, conTextura) {
    for (let k = 0; k * 10 < aj.largo; k++) {
      g.fillStyle = c.franjas[k % 2]; g.globalAlpha = conTextura ? 0.3 : 1;
      g.fillRect(X(k * 10), Y(0), Math.min(10, aj.largo - k * 10) * PPM, aj.ancho * PPM);
    }
    g.globalAlpha = 1;
  }

  function lineas(g, aj, c, X, Y) {
    const m = aj.ancho / 2, A = aj.area, ag = Math.min(A.medio, m - 2), r = Math.min(9, aj.ancho / 4);
    g.strokeStyle = c.lineas; g.lineWidth = 0.22 * PPM;
    g.strokeRect(X(0), Y(0), aj.largo * PPM, aj.ancho * PPM);
    g.beginPath(); g.moveTo(X(aj.largo / 2), Y(0)); g.lineTo(X(aj.largo / 2), Y(aj.ancho)); g.stroke();
    g.beginPath(); g.arc(X(aj.largo / 2), Y(m), r * PPM, 0, 7); g.stroke();
    for (const x0 of [0, aj.largo]) {
      const d = x0 ? -1 : 1;
      g.strokeRect(Math.min(X(x0), X(x0 + d * A.largo)), Y(m - ag), A.largo * PPM, ag * 2 * PPM);
      g.strokeRect(Math.min(X(x0), X(x0 + d * 6)), Y(m - 11), 6 * PPM, 22 * PPM);
    }
  }

  // El lienzo de arriba: todo el suelo, con lo de fuera del color de suelo del campo.
  SU.pintar = function (aj, atlas) {
    const c = aj.campo, m = SU.marco(aj), lienzo = document.createElement('canvas');
    lienzo.width = Math.ceil((m.x1 - m.x0) * PPM); lienzo.height = Math.ceil((m.y1 - m.y0) * PPM);
    const g = lienzo.getContext('2d'), X = (x) => (x - m.x0) * PPM, Y = (y) => (y - m.y0) * PPM;
    if (atlas) baldosas(g, atlas, m, c.id);
    // de fuera: el color de suelo del campo (encima de las baldosas, casi tapándolas); el césped sigue 2 m pasadas las líneas
    g.fillStyle = c.suelo; g.globalAlpha = atlas ? 0.78 : 1;
    g.beginPath(); g.rect(0, 0, lienzo.width, lienzo.height); g.rect(X(-2), Y(-2), (aj.largo + 4) * PPM, (aj.ancho + 4) * PPM); g.fill('evenodd');
    g.globalAlpha = 1;
    if (!atlas) { g.fillStyle = c.franjas[0]; g.fillRect(X(-2), Y(-2), (aj.largo + 4) * PPM, (aj.ancho + 4) * PPM); }
    franjas(g, aj, c, X, Y, !!atlas);
    lineas(g, aj, c, X, Y);
    return lienzo;
  };

  // Cada fotograma: el lienzo en perspectiva, tira a tira, solo lo que cabe en pantalla (`vis`: arriba y abajo en la escena).
  SU.dibujar = function (g, e, vis) {
    const aj = e.aj, V = S.vista, atlas = V.img['wang-' + aj.campo.id], clave = aj.campo.id + ':' + aj.ancho + ':' + !!atlas;
    if (SU.clave !== clave) { SU.plano = SU.pintar(aj, atlas); SU.clave = clave; }
    const m = SU.marco(aj), P = V.P, alto = SU.plano.height;
    for (let y = m.y0; y < m.y1; y += TIRA) {
      const a = P(m.x0, y), b = P(m.x1, y + TIRA);
      if (b.y < vis.arriba || a.y > vis.abajo) continue;
      const ancho = P(m.x1, y).x - a.x, sy = (y - m.y0) * PPM;
      g.drawImage(SU.plano, 0, sy, SU.plano.width, Math.min(TIRA * PPM, alto - sy), a.x, a.y, ancho, b.y - a.y + 0.7);
    }
  };
})(SOCCER);

;
// Fans of Soccer · Vista: dibuja el campo en falso 3D (perspectiva: lo del fondo más pequeño), los jugadores (vida, KO, carrerilla,
// globos de órdenes), el balón con el recorrido de cada súper tiro, la flecha de pase y el clima. Lienzo lógico de 1280x720;
// la cámara sigue al balón de lado a lado y se acerca en los súper tiros. Los efectos sueltos (chispas, corte, repetición) en efectos.js.
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  const W = 1280, H = 720, ESC = 14;
  const ZOOM = 2.0, CENTRO = [640, 430];   // cámara cercana, como el clásico: lo que se sigue queda en CENTRO
  const V = S.vista = { cam: 50, off: 0, zoom: 1, zoomObj: 1, foco: { x: 50, y: 30 }, tf: { fx: 640, fy: 430, z: 1 }, estela: [], temblor: 0, img: {}, W, H, vidaVista: {}, globos: {}, ahora: 0 };

  V.cargar = function (nombres) {
    for (const n of nombres) {
      const im = new Image();
      im.onload = () => { V.img[n] = im; };
      im.src = 'img/' + n + (/^(fondo|d-|wang-)/.test(n) ? '.jpg' : '.png');
    }
  };

  // mundo -> pantalla
  function P(x, y, z) {
    const t = (y + V.off) / 60, s = 0.6 + 0.4 * t, sy = 250 + 440 * t * (0.8 + 0.2 * t);
    return { x: W / 2 + (x - V.cam) * ESC * s, y: sy - (z || 0) * ESC * s, s };
  }
  V.P = P;

  function poli(g, pts, color) {
    g.beginPath();
    pts.forEach((p, i) => { const q = P(p[0], p[1], p[2]); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); });
    g.closePath(); g.fillStyle = color; g.fill();
  }
  function linea(g, pts, cerrar) {
    g.beginPath();
    pts.forEach((p, i) => { const q = P(p[0], p[1], p[2]); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); });
    if (cerrar) g.closePath();
    g.stroke();
  }

  function cielo(g, aj) {
    const f = V.img[aj.campo.fondo];
    if (f) { const ox = -(V.cam - 50) * 3 - (f.width - W) / 2; for (const k of [-1, 0, 1]) g.drawImage(f, ox + k * f.width, 255 - f.height); }   // repetido a los lados: con la cámara cerca se ve más allá
    else { const gr = g.createLinearGradient(0, 0, 0, 260); gr.addColorStop(0, '#3a2a6e'); gr.addColorStop(1, '#ff9a5a'); g.fillStyle = gr; g.fillRect(0, 0, W, 260); }
  }

  // Charco de aceite: mancha oscura con un brillo de colores.
  function charco(g, ch) {
    const pts = [], brillo = [];
    for (let a = 0; a < 20; a++) { const k = a / 20 * Math.PI * 2, r = ch[2] * (0.85 + 0.15 * Math.sin(a * 2.7)); pts.push([ch[0] + Math.cos(k) * r, ch[1] + Math.sin(k) * r * 0.8]); brillo.push([ch[0] + Math.cos(k) * r * 0.5 - 0.8, ch[1] + Math.sin(k) * r * 0.3 - 0.6]); }
    poli(g, pts, 'rgba(10,10,18,.85)');
    poli(g, brillo, 'rgba(140,90,255,.25)');
  }

  // El suelo (césped, franjas y líneas) lo pone suelo.js; aquí van encima los charcos, que salen durante el partido.
  function cesped(g, e, vis) {
    S.suelo.dibujar(g, e, vis);
    for (const ch of S._.charcos(e)) charco(g, ch);
  }

  function porteria(g, aj, x0, parte) {
    const p = aj.porteria, d = x0 ? 2.5 : -2.5, alto = p.alto;
    g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.55)';
    if (parte === 'fondo') {
      for (let k = 0; k <= 6; k++) { const y = p.y1 + (p.y2 - p.y1) * k / 6; linea(g, [[x0, y, alto], [x0 + d, y, alto * 0.6], [x0 + d, y, 0]]); }
      for (let k = 0; k <= 4; k++) linea(g, [[x0 + d, p.y1, alto * 0.6 * k / 4], [x0 + d, p.y2, alto * 0.6 * k / 4]]);
      g.lineWidth = 6; g.strokeStyle = '#f4f4f4'; linea(g, [[x0, p.y1, 0], [x0, p.y1, alto], [x0, p.y2, alto]]);
    } else { g.lineWidth = 6; g.strokeStyle = '#ffffff'; linea(g, [[x0, p.y2, alto], [x0, p.y2, 0]]); }
  }

  function estrella(g, x, y, r, color) {
    g.fillStyle = color; g.strokeStyle = '#3a2a00'; g.lineWidth = 2;
    g.beginPath(); for (let i = 0; i < 10; i++) { const rr = (i % 2 ? r * 0.4 : r), b = i * Math.PI / 5 - Math.PI / 2; g.lineTo(x + Math.cos(b) * rr, y + Math.sin(b) * rr); }
    g.closePath(); g.fill(); g.stroke();
  }
  V.estrella = estrella;

  function mareo(g, j, q, t) {
    for (let k = 0; k < 3; k++) {
      const a = t * 5 + k * 2.1;
      estrella(g, q.x + Math.cos(a) * 22 * q.s, q.y - 60 * q.s + Math.sin(a) * 7 * q.s, 8 * q.s, '#ffe14a');
    }
    if (j.ko > 0) S.ui.texto(g, 'KO ' + Math.ceil(j.ko), q.x, q.y - 82 * q.s, Math.round(12 * q.s + 4), '#ff5a5a');
  }

  function cuerpoProvisional(g, j, color, h) {
    g.fillStyle = color; g.strokeStyle = '#111'; g.lineWidth = 3;
    g.beginPath(); g.roundRect(-h * 0.22, -h * 0.75, h * 0.44, h * 0.6, 10); g.fill(); g.stroke();
    g.fillStyle = '#f2d2b0'; g.beginPath(); g.arc(0, -h * 0.85, h * 0.17, 0, 7); g.fill(); g.stroke();
  }

  // Barra de vida: solo un momento después de un golpe (la vida va escondida, como en el clásico).
  function barraVida(g, j, q, h) {
    const desde = V.vidaVista[j.id];
    if (!desde || V.ahora - desde > 1.4 || j.puesto === 'portero') return;
    const w = 46 * q.s, y = q.y - h - 10, f = j.vida / j.vidaMax;
    g.fillStyle = '#111'; g.fillRect(q.x - w / 2 - 2, y - 2, w + 4, 9);
    g.fillStyle = f > 0.5 ? '#5fe05f' : f > 0.25 ? '#ffc23a' : '#ff4a4a'; g.fillRect(q.x - w / 2, y, w * f, 5);
  }

  function aura(g, j, q, color, t) {
    g.save(); g.globalAlpha = 0.45 + Math.sin(t * 12) * 0.25; g.strokeStyle = color; g.lineWidth = 5;
    g.shadowColor = color; g.shadowBlur = 18;
    g.beginPath(); g.ellipse(q.x, q.y - 40 * q.s, 30 * q.s, 52 * q.s, 0, 0, 7); g.stroke(); g.restore();
  }

  function pose(g, j, q) {
    const salto = j.vuelo > 0 ? Math.sin((0.7 - j.vuelo) / 0.7 * Math.PI) * 40 * q.s : 0;
    g.translate(q.x, q.y - salto - Math.abs(Math.sin(j.corre * 0.9)) * 6 * q.s);
    if (j.estira > 0) { /* el dibujo ya va tumbado */ }
    else if (j.vuelo > 0) g.rotate(j.mira * (0.7 - j.vuelo) * 9);
    else if (j.mareo > 0) g.rotate(j.mira * 1.45);
    else if (j.barrida > 0) g.rotate(j.mira * 1.1);
    else if (j.empujon > 0) g.rotate(j.mira * 0.35);
    else g.rotate(Math.sin(j.corre * 0.9) * 0.05);
    g.scale(j.mira, 1);
  }

  // El portero tiene dos dibujos más: con el balón en las manos y estirándose (si aún no están, usa el normal).
  function imagen(e, j) {
    if (j.puesto === 'portero' && j.estira > 0 && V.img[j.sprite + '-estira']) return V.img[j.sprite + '-estira'];
    if (j.puesto === 'portero' && e.balon.dueno === j.id && V.img[j.sprite + '-coge']) return V.img[j.sprite + '-coge'];
    return V.img[j.sprite];
  }

  function jugador(g, e, j, t, controlado) {
    const q = P(j.x, j.y, 0), color = e.aj.equipos[j.eq].color, im = imagen(e, j);
    const h = (im ? im.height * 0.62 : 100) * q.s;
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(q.x, q.y, 22 * q.s, 7 * q.s, 0, 0, 7); g.fill();
    g.strokeStyle = controlado ? '#ffe14a' : color; g.lineWidth = controlado ? 4 : 3;
    g.beginPath(); g.ellipse(q.x, q.y, 20 * q.s, 6 * q.s, 0, 0, 7); g.stroke();
    if (j.cargado) aura(g, j, q, color, t);
    g.save(); pose(g, j, q);
    if (im) g.drawImage(im, -im.width * 0.62 * q.s / 2, -h, im.width * 0.62 * q.s, h); else cuerpoProvisional(g, j, color, h);
    g.restore();
    if (j.mareo > 0) mareo(g, j, q, t);
    barraVida(g, j, q, h);
    if (controlado) { const y = q.y - h - 16; g.fillStyle = '#ffe14a'; g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x - 9, y - 12); g.lineTo(q.x + 9, y - 12); g.lineTo(q.x, y); g.closePath(); g.fill(); g.stroke(); }
    globo(g, e, j, q, h);
  }

  // Globo de cómic con la cara del compañero que contesta a una orden.
  function globo(g, e, j, q, h) {
    const gl = V.globos[j.id];
    if (!gl || V.ahora - gl.desde > 1.3) return;
    const x = q.x + 30, y = q.y - h - 46, im = V.img[j.sprite];
    g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 3;
    g.beginPath(); g.roundRect(x, y - 26, 190, 44, 12); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x + 10, y + 18); g.lineTo(x - 2, y + 30); g.lineTo(x + 26, y + 18); g.fill();
    if (im) { g.save(); g.beginPath(); g.arc(x + 22, y - 4, 17, 0, 7); g.clip(); g.drawImage(im, x + 22 - im.width * 0.22, y - 10, im.width * 0.44, im.height * 0.44); g.restore(); }
    g.font = "10px 'Press Start 2P', monospace"; g.textAlign = 'left'; g.fillStyle = gl.ok ? '#1a7a2a' : '#c0262b';
    g.fillText(gl.texto, x + 46, y);
  }

  // ---------- balón y súper tiros ----------
  const RADIO = 0.95;   // radio del balón en metros (más grande que uno de verdad, para que se lea bien)
  const COLOR_TIRO = { normal: ['rgba(255,255,255,', 6], zanahoria: ['rgba(255,140,30,', 16], carga: ['rgba(60,120,255,', 16],
    fantasma: ['rgba(150,80,230,', 18], teletransporte: ['rgba(30,220,240,', 12], factura: ['rgba(240,190,40,', 16] };

  // Pentágono negro del balón, de radio `r`, girado `a`.
  function pentagono(g, x, y, r, a) {
    g.beginPath();
    for (let k = 0; k < 5; k++) { const b = a + k * Math.PI * 2 / 5; k ? g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r) : g.moveTo(x + Math.cos(b) * r, y + Math.sin(b) * r); }
    g.closePath(); g.fill();
  }
  // El balón: blanco con pentágonos que giran al rodar (`giro`), contorno grueso como los personajes y un brillo.
  function pelota(g, x, y, r, alfa, giro) {
    const cx = x, cy = y - r, a = giro || 0;
    g.save(); g.globalAlpha = alfa;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.save(); g.clip(); g.fillStyle = '#1b1b22';
    pentagono(g, cx + Math.cos(a) * r * 0.18, cy + Math.sin(a) * r * 0.18, r * 0.36, a);
    for (let k = 0; k < 5; k++) { const b = a + Math.PI / 5 + k * Math.PI * 2 / 5; pentagono(g, cx + Math.cos(b) * r * 0.95, cy + Math.sin(b) * r * 0.95, r * 0.3, b); }
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.arc(cx + r * 0.25, cy + r * 0.25, r * 0.95, 0, 7); g.fill();   // sombreado abajo a la derecha
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(cx - r * 0.38, cy - r * 0.42, r * 0.22, r * 0.13, -0.6, 0, 7); g.fill();
    g.lineWidth = Math.max(2, r * 0.16); g.strokeStyle = '#111'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
    g.restore();
  }

  function estela(g, q, c) {
    V.estela.unshift(c ? { x: q.x, y: q.y, c } : null); V.estela.length = Math.min(V.estela.length, 16);
    g.lineCap = 'round';
    for (let i = 1; i < V.estela.length; i++) {
      const a = V.estela[i - 1], p = V.estela[i];
      if (!a || !p) continue;
      g.strokeStyle = p.c[0] + (1 - i / 16) * 0.8 + ')'; g.lineWidth = p.c[1] * (1 - i / 16) + 2;
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(p.x, p.y); g.stroke();
    }
  }

  function balon(g, e, t) {
    const b = e.balon;
    if (b.dueno >= 0 && e.jugadores[b.dueno].puesto === 'portero' && V.img[e.jugadores[b.dueno].sprite + '-coge']) return;   // lo tiene en las manos
    const q = P(b.x, b.y, b.z), q0 = P(b.x, b.y, 0), r = RADIO * ESC * q.s, tr = b.tiro, giro = (b.x + b.y) / RADIO;
    const lejos = Math.min(1, (b.z || 0) / 8);   // la sombra se encoge y aclara cuando el balón sube
    g.fillStyle = `rgba(0,0,0,${0.38 - lejos * 0.2})`; g.beginPath(); g.ellipse(q0.x, q0.y, r * (1.15 - lejos * 0.45), r * (0.42 - lejos * 0.16), 0, 0, 7); g.fill();
    estela(g, q, tr ? COLOR_TIRO[tr.tipo] || COLOR_TIRO.normal : null);
    if (tr && tr.tipo === 'factura') for (const k of [-1, 1]) { const f = P(b.x, b.y + k * (1.6 + Math.sin(t * 18) * 0.8), b.z); pelota(g, f.x, f.y, r, 0.75, -giro); }
    if (tr && tr.tipo === 'fantasma') { g.save(); g.shadowColor = '#7dff6a'; g.shadowBlur = 25; pelota(g, q.x, q.y, r * 1.35, 0.6, giro); g.restore(); }
    else if (tr && tr.tipo !== 'normal') { g.save(); g.shadowColor = S.supertiro.color(tr.tipo); g.shadowBlur = 30 + Math.sin(t * 30) * 10; pelota(g, q.x, q.y, r * 1.35, 1, giro); g.restore(); }   // súper: más grande y brillando
    else pelota(g, q.x, q.y, r, 1, giro);
    if (tr && tr.cargo > 0) cargando(g, q, tr.cargo / 0.55);
  }

  // El «pantallazo de carga» del CEO: barra de progreso encima del balón congelado.
  function cargando(g, q, falta) {
    g.fillStyle = '#111'; g.fillRect(q.x - 52, q.y - 58, 104, 18);
    g.fillStyle = '#3a6cff'; g.fillRect(q.x - 49, q.y - 55, 98 * (1 - falta), 12);
    S.ui.texto(g, Math.round((1 - falta) * 99) + '%', q.x, q.y - 66, 10, '#fff');
  }

  // Flecha en el suelo hacia el compañero que recibiría el pase.
  V.flechaPase = function (g, e, controlado, mx, my) {
    const j = e.jugadores[controlado];
    if (!j || e.balon.dueno !== controlado) return;
    const o = S.mejorCompanero(e, j, mx, my);
    if (!o) return;
    const a = P(j.x, j.y, 0), b = P(o.x, o.y, 0), ang = Math.atan2(b.y - a.y, b.x - a.x);
    g.save(); g.globalAlpha = 0.55; g.strokeStyle = '#ffe14a'; g.lineWidth = 4; g.setLineDash([12, 10]);
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x - Math.cos(ang) * 22, b.y - Math.sin(ang) * 22); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#ffe14a'; g.beginPath(); g.moveTo(b.x - Math.cos(ang) * 8, b.y - Math.sin(ang) * 8);
    g.lineTo(b.x - Math.cos(ang - 0.5) * 28, b.y - Math.sin(ang - 0.5) * 28); g.lineTo(b.x - Math.cos(ang + 0.5) * 28, b.y - Math.sin(ang + 0.5) * 28); g.fill();
    g.restore();
  };

  // La cámara sigue al balón en las dos direcciones; en los súper tiros va con retraso y se queda atrás, como en el clásico.
  function seguir(e, dt) {
    const b = e.balon, rapido = b.tiro && b.tiro.tipo !== 'normal', k = Math.min(1, dt * (rapido ? 1.3 : 5));
    V.foco.x += (S.util.lim(b.x, 12, e.aj.largo - 12) - V.foco.x) * k;
    V.foco.y += (S.util.lim(b.y, 4, e.aj.ancho - 4) - V.foco.y) * k;
    V.cam = V.foco.x;
  }
  // De coordenadas de la escena (ya proyectadas con P) a la pantalla, con la cámara cercana aplicada.
  V.aPantalla = (q) => ({ x: CENTRO[0] + (q.x - V.tf.fx) * V.tf.z, y: CENTRO[1] + (q.y - V.tf.fy) * V.tf.z });

  // Escena entera; `foto` (opcional) sustituye posiciones para la repetición del gol.
  V.dibujar = function (g, e, dt, t, controlado, extra) {
    V.ahora = t;
    seguir(e, dt);
    V.off = (60 - e.aj.ancho) / 2;
    V.zoom += (V.zoomObj - V.zoom) * Math.min(1, dt * 8);
    V.temblor = Math.max(0, V.temblor - dt * 30);
    const f = P(V.foco.x, V.foco.y, 0), z = (extra && extra.lejos ? 1 : ZOOM) * V.zoom;
    V.tf = { fx: f.x, fy: f.y, z };
    g.save();
    g.translate(CENTRO[0], CENTRO[1]); g.scale(z, z); g.translate(-f.x, -f.y);
    g.translate((Math.random() - 0.5) * V.temblor, (Math.random() - 0.5) * V.temblor);
    cielo(g, e.aj); cesped(g, e, { arriba: f.y - 470 / z, abajo: f.y + 330 / z }); S.supertiro.suelo(g);
    if (extra && extra.flecha) V.flechaPase(g, e, controlado, extra.flecha[0], extra.flecha[1]);
    porteria(g, e.aj, 0, 'fondo'); porteria(g, e.aj, e.aj.largo, 'fondo');
    const cosas = e.jugadores.map((j) => ({ y: j.y, f: () => jugador(g, e, j, t, j.id === controlado) }));
    cosas.push({ y: e.balon.y + 0.1, f: () => balon(g, e, t) });
    cosas.sort((a, b) => a.y - b.y).forEach((c) => c.f());
    porteria(g, e.aj, 0, 'frente'); porteria(g, e.aj, e.aj.largo, 'frente');
    S.efectos.chispas(g, dt);
    S.supertiro.aire(g, e, dt, t);
    g.restore();
    S.supertiro.pantalla(g, e, dt);
    S.efectos.clima(g, e, t);
  };
})(SOCCER);

;
// Fans of Soccer · Efectos: chispas, corte de súper tiro estilo anime (retrato del delantero cruzando la pantalla), repetición del
// gol a cámara lenta y lo que se ve del clima (racha de viento, apagón, aceite). Solo dibujo: no toca las reglas.
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  const W = 1280, H = 720;
  const RETRATO = { animales: 'r-bunny', microblizz: 'r-ceo', nomuertos: 'r-necro', ciber: 'r-marine', phony: 'r-presidente' };
  const F = S.efectos = { lista: [], corte: null, fotos: [], viento: [] };

  // ---------- chispas ----------
  F.estallido = function (x, y, z, color, n) {
    const q = S.vista.P(x, y, z);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 120 + Math.random() * 380; F.lista.push({ x: q.x, y: q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, v: 0.5 + Math.random() * 0.5, t: 3 + Math.random() * 5, color }); }
  };
  F.chispas = function (g, dt) {
    for (const c of F.lista) { c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 400 * dt; c.v -= dt; }
    F.lista = F.lista.filter((c) => c.v > 0);
    for (const c of F.lista) { g.globalAlpha = Math.min(1, c.v * 2); g.fillStyle = c.color; g.fillRect(c.x - c.t / 2, c.y - c.t / 2, c.t, c.t); }
    g.globalAlpha = 1;
  };

  // ---------- corte de súper tiro ----------
  F.cortar = function (equipo) { F.corte = { equipo, t: 0, dura: 0.95 }; };
  F.enCorte = () => !!F.corte;

  function lineasVelocidad(g, color, t) {
    g.strokeStyle = color; g.lineWidth = 3;
    for (let i = 0; i < 26; i++) {
      const y = 200 + ((i * 53 + t * 900) % 320), x = ((i * 137 + t * 2600) % (W + 400)) - 200;
      g.globalAlpha = 0.35; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 160 + (i % 3) * 60, y); g.stroke();
    }
    g.globalAlpha = 1;
  }

  F.dibujarCorte = function (g, dt) {
    const c = F.corte;
    if (!c) return;
    c.t += dt;
    if (c.t >= c.dura) { F.corte = null; return; }
    const k = c.t / c.dura, entra = Math.min(1, c.t * 7), sale = k > 0.82 ? (k - 0.82) / 0.18 : 0;
    g.save();
    g.fillStyle = 'rgba(0,0,0,' + 0.45 * (1 - sale) + ')'; g.fillRect(0, 0, W, H);
    g.translate(0, 360); g.rotate(-0.12); g.translate(0, -360);
    g.fillStyle = c.equipo.color; g.globalAlpha = 1 - sale; g.fillRect(-100, 200 + (1 - entra) * 160, W + 200, 320 * entra);
    lineasVelocidad(g, '#fff', c.t);
    const im = S.vista.img[RETRATO[c.equipo.id]];
    if (im) { const x = -im.width + entra * (im.width + 120) + k * 60 + sale * 900; g.drawImage(im, x, 360 - im.height / 2, im.width, im.height); }
    g.restore();
    S.ui.texto(g, tr(c.equipo.nombreSuper), 820 + (1 - entra) * 500 - sale * 1400, 400, 34, '#fff');
  };

  // ---------- repetición del gol ----------
  const copiaJ = (j) => ({ id: j.id, eq: j.eq, sprite: j.sprite, puesto: j.puesto, x: j.x, y: j.y, mira: j.mira, mareo: j.mareo, ko: j.ko, corre: j.corre,
    barrida: j.barrida, empujon: j.empujon, vuelo: j.vuelo || 0, estira: j.estira || 0, cargado: j.cargado, vida: j.vida, vidaMax: j.vidaMax });
  F.grabar = function (e) {
    const b = e.balon;
    F.fotos.push({ jugadores: e.jugadores.map(copiaJ), balon: { x: b.x, y: b.y, z: b.z, tiro: b.tiro ? { tipo: b.tiro.tipo, cargo: b.tiro.cargo } : null } });
    if (F.fotos.length > 150) F.fotos.shift();
  };
  // La repetición: las últimas fotos (unos 2 segundos antes del gol) a media velocidad.
  F.empezarRepeticion = function () { F.repe = { fotos: F.fotos.slice(-110), i: 0 }; F.fotos = []; };
  F.fotoRepeticion = function (e, dt) {
    const r = F.repe;
    if (!r) return null;
    r.i += dt * 30;
    const f = r.fotos[Math.floor(r.i)];
    if (!f) { F.repe = null; return null; }
    return Object.assign({}, e, f);
  };

  // ---------- clima ----------
  function racha(g, e, t) {
    const dir = e.clima.fuerza;
    if (F.viento.length < 40) F.viento.push({ x: Math.random() * W, y: 180 + Math.random() * 520, v: 900 + Math.random() * 700, l: 60 + Math.random() * 120 });
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2;
    for (const w of F.viento) {
      w.x += dir * w.v / 60; if (w.x > W + 200) w.x = -200; if (w.x < -200) w.x = W + 200;
      g.beginPath(); g.moveTo(w.x, w.y); g.lineTo(w.x - dir * w.l, w.y + Math.sin(t * 6 + w.y) * 4); g.stroke();
    }
  }

  // Apagón: todo a oscuras salvo un foco sobre el balón y las luces de los servidores.
  function apagon(g, e, t) {
    const q = S.vista.aPantalla(S.vista.P(e.balon.x, e.balon.y, 0)), parpadeo = Math.random() < 0.04 ? 0.35 : 0.8;
    const gr = g.createRadialGradient(q.x, q.y - 20, 40, q.x, q.y - 20, 300);
    gr.addColorStop(0, 'rgba(0,0,15,0)'); gr.addColorStop(1, 'rgba(0,0,15,' + parpadeo + ')');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 18; i++) { if ((Math.floor(t * 4) + i) % 3) continue; g.fillStyle = i % 2 ? '#3dff6a' : '#30b8ff'; g.fillRect((i * 71) % W, 60 + (i * 37) % 160, 6, 6); }
  }

  F.clima = function (g, e, t) {
    if (e.clima.tipo === 'racha') racha(g, e, t);
    else if (e.clima.tipo === 'apagon') apagon(g, e, t);
    else F.viento.length = 0;
  };

  F.avisoClima = { racha: '¡RACHA DE VIENTO!', apagon: '¡APAGÓN!', aceite: '¡FUGA DE ACEITE!' };
})(SOCCER);

;
// Fans of Soccer · Súper tiros espectaculares (solo dibujo, no toca las reglas). Lo común: destello al salir el balón, balón más
// grande que brilla con el color del tiro, líneas de velocidad, chispas en el rastro y marca quemada en el suelo donde se chutó.
// Lo propio de cada equipo sale del rastro: zanahorias (Animales Locos), trozos de barra de carga (Microblizz), fantasmas
// (No-Muertos), copias del balón y píxeles (Ciberpunks) y facturas volando (Phony). vista.js llama a suelo, aire y pantalla.
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  const W = 1280, H = 720;
  const COLOR = { zanahoria: '#ff8a2a', carga: '#3a6cff', fantasma: '#9a5cff', teletransporte: '#1ee0f0', factura: '#f0be28' };
  const ST = S.supertiro = { marcas: [], bits: [], destello: 0, tiroVisto: -1, cada: 0 };

  const esSuper = (b) => !!(b.tiro && b.tiro.tipo !== 'normal');
  ST.color = (tipo) => COLOR[tipo] || '#fff';

  // Al chutar el súper: marca quemada donde estaba el que chuta.
  ST.chutar = function (e, ev) {
    const j = e.jugadores[ev.quien];
    ST.marcas.push({ x: j.x + j.mira * 0.8, y: j.y, color: ST.color(ev.clase), vida: 6 });
  };

  // Un trozo del rastro: dónde sale, hacia dónde va y cuánto dura (en metros y segundos del campo).
  function soltar(b, tipo) {
    const a = Math.random() * 6.3, v = 2 + Math.random() * 4;
    ST.bits.push({ tipo, x: b.x, y: b.y, z: b.z + 0.5, vx: Math.cos(a) * v - b.vx * 0.05, vy: Math.sin(a) * v * 0.5, vz: 3 + Math.random() * 4,
      vida: 1.1, giro: Math.random() * 6.3, gv: (Math.random() - 0.5) * 14 });
  }

  function mover(dt) {
    for (const p of ST.bits) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.giro += p.gv * dt; p.vida -= dt;
      p.vz -= (p.tipo === 'fantasma' ? -2 : p.tipo === 'factura' ? 3 : 12) * dt;   // los fantasmas suben y las facturas planean
    }
    ST.bits = ST.bits.filter((p) => p.vida > 0);
    for (const m of ST.marcas) m.vida -= dt;
    ST.marcas = ST.marcas.filter((m) => m.vida > 0);
  }

  // ---------- dibujos de cada equipo (en la escena, con su tamaño `s`) ----------
  const FORMA = {
    zanahoria(g, s) {
      g.fillStyle = '#ff8a2a'; g.strokeStyle = '#111'; g.lineWidth = 2 * s;
      g.beginPath(); g.moveTo(-5 * s, -12 * s); g.lineTo(5 * s, -12 * s); g.lineTo(0, 14 * s); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#4fd14a'; g.beginPath(); g.ellipse(-3 * s, -16 * s, 2.5 * s, 6 * s, -0.4, 0, 7); g.ellipse(3 * s, -16 * s, 2.5 * s, 6 * s, 0.4, 0, 7); g.fill();
    },
    carga(g, s, t) {
      g.fillStyle = '#111'; g.fillRect(-14 * s, -5 * s, 28 * s, 10 * s);
      g.fillStyle = Math.floor(t * 20) % 2 ? '#3a6cff' : '#9fd0ff'; g.fillRect(-12 * s, -3 * s, (10 + Math.random() * 14) * s, 6 * s);
    },
    fantasma(g, s) {
      g.fillStyle = 'rgba(235,235,255,.85)'; g.strokeStyle = '#111'; g.lineWidth = 2 * s;
      g.beginPath(); g.arc(0, -4 * s, 9 * s, Math.PI, 0); g.lineTo(9 * s, 10 * s);
      for (let k = 0; k < 3; k++) { g.lineTo((6 - k * 6) * s, 6 * s); g.lineTo((3 - k * 6) * s, 10 * s); }
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#111'; g.fillRect(-5 * s, -6 * s, 3 * s, 4 * s); g.fillRect(2 * s, -6 * s, 3 * s, 4 * s);
    },
    teletransporte(g, s, t, p) {
      if (p.giro % 3 < 1) { g.strokeStyle = 'rgba(30,224,240,.7)'; g.lineWidth = 3 * s; g.beginPath(); g.arc(0, 0, 11 * s, 0, 7); g.stroke(); return; }   // copia fantasma del balón
      g.fillStyle = Math.floor(t * 30) % 2 ? '#1ee0f0' : '#ff3ad0';
      for (let k = 0; k < 3; k++) g.fillRect((k * 7 - 9) * s, ((k % 2) * 6 - 4) * s, 5 * s, 5 * s);
    },
    factura(g, s) {
      g.fillStyle = '#fffbe8'; g.strokeStyle = '#111'; g.lineWidth = 2 * s;
      g.fillRect(-9 * s, -12 * s, 18 * s, 24 * s); g.strokeRect(-9 * s, -12 * s, 18 * s, 24 * s);
      g.fillStyle = '#c33'; g.fillRect(-6 * s, 4 * s, 12 * s, 4 * s);
      g.fillStyle = '#888'; for (let k = 0; k < 3; k++) g.fillRect(-6 * s, (-8 + k * 4) * s, 12 * s, 1.5 * s);
    },
  };

  // ---------- lo que se dibuja (vista.js) ----------
  // En el suelo, antes que los jugadores: las marcas quemadas, con un brillo del color del tiro que se apaga.
  ST.suelo = function (g) {
    const P = S.vista.P;
    for (const m of ST.marcas) {
      const q = P(m.x, m.y, 0), a = Math.min(1, m.vida / 2), r = 34 * q.s;
      g.save(); g.globalAlpha = a;
      g.fillStyle = 'rgba(20,14,10,.55)'; g.beginPath(); g.ellipse(q.x, q.y, r, r * 0.34, 0, 0, 7); g.fill();
      g.globalAlpha = a * Math.min(1, m.vida / 6) * 0.8; g.strokeStyle = m.color; g.lineWidth = 3 * q.s;
      g.beginPath(); g.ellipse(q.x, q.y, r * 0.8, r * 0.26, 0, 0, 7); g.stroke();
      g.restore();
    }
  };

  // En el aire, encima de los jugadores: suelta trozos del rastro mientras vuela un súper y los dibuja.
  ST.aire = function (g, e, dt, t) {
    const b = e.balon;
    mover(dt);
    if (esSuper(b) && !S.efectos.enCorte()) {
      ST.cada -= dt;
      if (ST.cada <= 0) { ST.cada = 0.035; soltar(b, b.tiro.tipo); if (Math.random() < 0.5) S.efectos.estallido(b.x, b.y, b.z + 0.5, ST.color(b.tiro.tipo), 2); }
    }
    const P = S.vista.P;
    for (const p of ST.bits) {
      const q = P(p.x, p.y, p.z), forma = FORMA[p.tipo];
      if (!forma) continue;
      g.save(); g.translate(q.x, q.y); g.rotate(p.tipo === 'fantasma' ? Math.sin(p.giro) * 0.3 : p.giro);
      g.globalAlpha = Math.min(1, p.vida * 2); forma(g, q.s * 1.3, t, p); g.restore();
    }
  };

  // Encima de todo, en la pantalla: el destello al salir el balón (cuando acaba el corte) y las líneas de velocidad.
  ST.pantalla = function (g, e, dt) {
    const b = e.balon, vuela = esSuper(b) && !S.efectos.enCorte();
    if (vuela && ST.tiroVisto !== b.ultimoTiro) { ST.tiroVisto = b.ultimoTiro; ST.destello = 1; }
    if (vuela) velocidad(g, e);
    if (ST.destello > 0) {
      g.fillStyle = `rgba(255,255,255,${ST.destello * 0.75})`; g.fillRect(0, 0, W, H);
      ST.destello = Math.max(0, ST.destello - dt * 4);
    }
  };

  // Rayas que salen del balón hacia los bordes, del color del tiro.
  function velocidad(g, e) {
    const b = e.balon, V = S.vista, q = V.aPantalla(V.P(b.x, b.y, b.z)), color = ST.color(b.tiro.tipo);
    g.save(); g.strokeStyle = color; g.lineWidth = 3;
    for (let i = 0; i < 22; i++) {
      const a = i * 2.39 + V.ahora * 3, r0 = 90 + ((i * 47 + V.ahora * 900) % 260), r1 = r0 + 70 + (i % 4) * 30;
      g.globalAlpha = 0.45; g.beginPath(); g.moveTo(q.x + Math.cos(a) * r0, q.y + Math.sin(a) * r0); g.lineTo(q.x + Math.cos(a) * r1, q.y + Math.sin(a) * r1); g.stroke();
    }
    g.restore();
  }

  // Al empezar un partido o una repetición, sin restos del anterior.
  ST.limpiar = function () { ST.marcas = []; ST.bits = []; ST.destello = 0; };
})(SOCCER);

;
// Fans of Soccer · Pantalla de juego: marcador (parte, gol de oro), reloj, barras CRUNCH, súper tiros que quedan, carrerilla,
// mandos táctiles con su texto según la jugada, carteles (¡GOL!, clima…), descanso y final. Los menús están en menu.js.
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  const F = (n) => n + "px 'Press Start 2P', monospace";
  const UI = S.ui = { cartel: null, botones: { pase: { x: 1035, y: 625, r: 50 }, tiro: { x: 1175, y: 560, r: 66 } } };

  // La letra de píxeles dibuja las mayúsculas con tilde como minúsculas: en pantalla van sin tilde (como en los carteles de recreativa).
  const SIN_TILDE = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U' };
  function texto(g, t, x, y, tam, color, alin) {
    t = String(t).replace(/[ÁÉÍÓÚ]/g, (c) => SIN_TILDE[c]);
    g.font = F(tam); g.textAlign = alin || 'center'; g.lineJoin = 'round';
    g.lineWidth = Math.max(4, tam / 3); g.strokeStyle = '#111'; g.strokeText(t, x, y);
    g.fillStyle = color; g.fillText(t, x, y);
  }
  UI.texto = texto;

  function barra(g, x, y, w, v, color, derecha) {
    g.fillStyle = '#111'; g.fillRect(x - 3, y - 3, w + 6, 18);
    g.fillStyle = '#333'; g.fillRect(x, y, w, 12);
    const lleno = v >= 100, ancho = w * Math.min(100, v) / 100;
    g.fillStyle = lleno ? (Math.floor(performance.now() / 120) % 2 ? '#fff' : color) : color;
    g.fillRect(derecha ? x + w - ancho : x, y, ancho, 12);
  }

  // Bolitas: los súper tiros que le quedan a cada equipo en esta parte.
  function supers(g, x, n, max, color, derecha) {
    for (let i = 0; i < max; i++) {
      const cx = derecha ? x - i * 22 : x + i * 22;
      g.fillStyle = i < n ? color : '#333'; g.strokeStyle = '#111'; g.lineWidth = 3;
      g.beginPath(); g.arc(cx, 52, 8, 0, 7); g.fill(); g.stroke();
    }
  }

  UI.marcador = function (g, e) {
    const aj = e.aj, m = Math.ceil(e.t), reloj = Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
    g.fillStyle = 'rgba(10,12,30,.78)'; g.fillRect(390, 10, 500, 64);
    texto(g, tr(aj.equipos[0].nombre).toUpperCase(), 610, 38, 12, aj.equipos[0].color, 'right');
    texto(g, tr(aj.equipos[1].nombre).toUpperCase(), 670, 38, 12, aj.equipos[1].color, 'left');
    texto(g, e.marcador[0] + '-' + e.marcador[1], 640, 40, 16, '#fff');
    const parte = e.oro ? tr('GOL DE ORO') : tr('{n}ª PARTE', { n: e.parte });
    texto(g, parte + '  ' + reloj, 640, 66, 10, e.oro ? '#ffcf3a' : '#ffe14a');
    barra(g, 20, 20, 300, e.energia[0], aj.equipos[0].color, false);
    barra(g, 960, 20, 300, e.energia[1], aj.equipos[1].color, true);
    supers(g, 30, e.supers[0], aj.supersPorParte, aj.equipos[0].color, false);
    supers(g, 1250, e.supers[1], aj.supersPorParte, aj.equipos[1].color, true);
    texto(g, tr('CRUNCH'), 30 + aj.supersPorParte * 22, 57, 9, '#ccc', 'left');
    texto(g, tr('CRUNCH'), 1250 - aj.supersPorParte * 22, 57, 9, '#ccc', 'right');
  };

  // Carrerilla del jugador de la persona: cuánto le falta para cargar el súper tiro.
  UI.carrerilla = function (g, e, j) {
    if (!j || e.balon.dueno !== j.id || e.supers[j.eq] <= 0) return;
    const f = j.cargado ? 1 : Math.min(1, j.carrera / e.aj.equipos[j.eq].pasos);
    g.fillStyle = 'rgba(10,12,30,.7)'; g.fillRect(470, 86, 340, 30);
    g.fillStyle = '#333'; g.fillRect(560, 95, 240, 12);
    g.fillStyle = j.cargado ? (Math.floor(performance.now() / 100) % 2 ? '#fff' : '#ffe14a') : '#ffe14a'; g.fillRect(560, 95, 240 * f, 12);
    texto(g, j.cargado ? tr('¡SÚPER!') : tr('CARRERILLA'), 552, 108, 9, '#fff', 'right');
  };

  // Minimapa: con la cámara cerca, enseña dónde está cada uno (puntos de color, el tuyo con anillo amarillo, el balón en blanco).
  UI.minimapa = function (g, e, controlado) {
    const aj = e.aj, w = 200, h = 104, x0 = 540, y0 = 606, k = w / aj.largo, alto = aj.ancho * k, yo = y0 + (h - alto) / 2;
    g.fillStyle = 'rgba(10,12,30,.6)'; g.fillRect(x0 - 6, y0 - 6, w + 12, h + 12);
    g.fillStyle = 'rgba(70,170,80,.55)'; g.fillRect(x0, yo, w, alto);
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; g.strokeRect(x0, yo, w, alto);
    g.beginPath(); g.moveTo(x0 + w / 2, yo); g.lineTo(x0 + w / 2, yo + alto); g.stroke();
    for (const j of e.jugadores) {
      g.globalAlpha = j.mareo > 0 ? 0.4 : 1; g.fillStyle = aj.equipos[j.eq].color;
      g.beginPath(); g.arc(x0 + j.x * k, yo + j.y * k, 4, 0, 7); g.fill();
      if (j.id === controlado) { g.strokeStyle = '#ffe14a'; g.lineWidth = 2; g.beginPath(); g.arc(x0 + j.x * k, yo + j.y * k, 7, 0, 7); g.stroke(); }
    }
    g.globalAlpha = 1; g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 1.5;
    g.beginPath(); g.arc(x0 + S.util.lim(e.balon.x, 0, aj.largo) * k, yo + S.util.lim(e.balon.y, 0, aj.ancho) * k, 3.5, 0, 7); g.fill(); g.stroke();
  };

  function boton(g, b, etiqueta, color, brillo) {
    g.save();
    if (brillo) { g.shadowColor = color; g.shadowBlur = 30; }
    g.globalAlpha = b.pulsado ? 0.95 : 0.7;
    g.fillStyle = color; g.strokeStyle = '#111'; g.lineWidth = 5;
    g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.stroke();
    g.restore();
    texto(g, etiqueta, b.x, b.y + 5, etiqueta.length > 9 ? 8 : etiqueta.length > 6 ? 9 : 12, '#fff');
  }

  // Textos de los botones según la jugada: con balón, con un compañero con balón o sin balón.
  const ETIQUETAS = {
    conBalon: ['PASE', 'TIRO'], companero: ['¡PÁSAMELA!', '¡TIRA!'], sinBalon: ['EMPUJÓN', 'BARRIDA'], aire: ['EMPUJÓN', 'CHILENA'],
  };
  // Cara del compañero que lleva el balón encima de los botones: así se ve que las órdenes van para él.
  function cara(g, b, im) {
    const x = b.x, y = b.y - b.r - 22;
    g.save(); g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 3;
    g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); g.stroke(); g.clip();
    g.drawImage(im, x - im.width * 0.3, y - 16, im.width * 0.6, im.height * 0.6); g.restore();
  }

  UI.mandos = function (g, joy, contexto, superListo, caraCompanero) {
    const [a, b] = ETIQUETAS[contexto] || ETIQUETAS.sinBalon, superYa = contexto === 'conBalon' && superListo;
    boton(g, UI.botones.pase, tr(a), '#3a6cff', false);
    boton(g, UI.botones.tiro, superYa ? tr('SÚPER') : tr(b), superYa ? '#ff7a1a' : '#e0383b', superYa || contexto === 'aire');
    if (caraCompanero) { cara(g, UI.botones.pase, caraCompanero); cara(g, UI.botones.tiro, caraCompanero); }
    if (!joy.activo) return;
    g.globalAlpha = 0.5; g.fillStyle = '#111'; g.beginPath(); g.arc(joy.ox, joy.oy, 70, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(joy.ox + joy.dx * 70, joy.oy + joy.dy * 70, 30, 0, 7); g.fill(); g.globalAlpha = 1;
  };

  UI.avisar = function (t, color, dura) { UI.cartel = { t, color, dura, total: dura }; };

  UI.carteles = function (g, dt) {
    const c = UI.cartel;
    if (!c) return;
    c.dura -= dt;
    if (c.dura <= 0) { UI.cartel = null; return; }
    const k = Math.min(1, (c.total - c.dura) * 6);
    texto(g, c.t, 640, 330, Math.round(44 * k + 8), c.color);
  };

  UI.repeticion = function (g, t) {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 1280, 50); g.fillRect(0, 670, 1280, 50);
    if (Math.floor(t * 2) % 2) { g.fillStyle = '#e0383b'; g.beginPath(); g.arc(40, 25, 10, 0, 7); g.fill(); }
    texto(g, tr('REPETICIÓN'), 60, 34, 14, '#fff', 'left');
  };

  // Descanso: la escena de chiste del rival a pantalla completa y el marcador.
  UI.descanso = function (g, e, img, t) {
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, 1280, 720);
    const im = img['d-' + e.aj.equipos[1].id];
    if (im) g.drawImage(im, 0, 0, 1280, 720);
    g.fillStyle = 'rgba(10,12,30,.55)'; g.fillRect(0, 0, 1280, 130); g.fillRect(0, 600, 1280, 120);
    texto(g, tr('DESCANSO'), 640, 70, 30, '#ffe14a');
    texto(g, e.marcador[0] + ' - ' + e.marcador[1], 640, 112, 18, '#fff');
    if (Math.floor(t * 2) % 2) texto(g, tr('Toca para la 2ª parte'), 640, 670, 16, '#fff');
  };

  // Final del partido; `copa` (opcional): { gana, campeon, siguiente } para el texto de seguir.
  UI.final = function (g, e, t, copa) {
    g.fillStyle = 'rgba(10,12,30,.75)'; g.fillRect(0, 0, 1280, 720);
    const mio = e.marcador[0], suyo = e.marcador[1], rival = tr(e.aj.equipos[1].nombre).toUpperCase();
    let titulo = mio > suyo ? tr('¡HAS GANADO!') : mio < suyo ? tr('GANA {e}', { e: rival }) : tr('EMPATE');
    if (copa && copa.campeon) titulo = tr('¡CAMPEONES DE LA COPA!');
    texto(g, titulo, 640, 250, 34, '#ffe14a');
    texto(g, mio + ' - ' + suyo, 640, 330, 30, '#fff');
    if (copa && copa.siguiente) texto(g, tr('Siguiente rival: {e}', { e: tr(copa.siguiente).toUpperCase() }), 640, 400, 14, '#ff8a2a');
    if (copa && !copa.gana) texto(g, tr('Hay que ganar para pasar de ronda'), 640, 400, 12, '#ff8a2a');
    if (Math.floor(t * 2) % 2) texto(g, tr('Toca para seguir'), 640, 480, 16, '#fff');
  };

  // El altavoz: junto al marcador durante el partido y arriba a la derecha en las demás pantallas.
  const ALTAVOZ = { partido: { x: 925, y: 42, r: 24 }, fuera: { x: 1236, y: 44, r: 24 } };
  UI.zonaAltavoz = (conMarcador) => (conMarcador ? ALTAVOZ.partido : ALTAVOZ.fuera);

  // Dibujo de altavoz con el contorno grueso de la serie: tantas ondas como volumen (3 alto, 2 medio, 1 bajo) y una X roja en silencio.
  UI.altavoz = function (g, nivel, c) {
    const { x, y } = c, ondas = 3 - nivel;
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = 'rgba(10,12,30,.7)'; g.beginPath(); g.arc(x, y, c.r + 4, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x - 15, y - 6); g.lineTo(x - 7, y - 6); g.lineTo(x + 2, y - 14); g.lineTo(x + 2, y + 14); g.lineTo(x - 7, y + 6); g.lineTo(x - 15, y + 6); g.closePath();
    g.lineWidth = 6; g.strokeStyle = '#111'; g.stroke(); g.fillStyle = '#ffe14a'; g.fill();
    for (let i = 0; i < ondas; i++) {
      g.beginPath(); g.arc(x + 2, y, 7 + i * 6, -0.8, 0.8);
      g.lineWidth = 6; g.strokeStyle = '#111'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#ffe14a'; g.stroke();
    }
    if (ondas <= 0) {
      g.beginPath(); g.moveTo(x + 7, y - 7); g.lineTo(x + 19, y + 7); g.moveTo(x + 19, y - 7); g.lineTo(x + 7, y + 7);
      g.lineWidth = 7; g.strokeStyle = '#111'; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#ff5a5a'; g.stroke();
    }
    g.restore();
  };

  // El aviso con la pantalla de pie: las dos frases de HORIZONTAL.lineas() (core), la primera grande y la segunda debajo, más pequeña.
  UI.girar = function (g, lineas) {
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, 1280, 720);
    texto(g, lineas[0], 640, 330, 40, '#fff');   // grande: con la pantalla de pie el campo de 1280 se ve muy encogido
    texto(g, lineas[1], 640, 410, 28, '#ffe14a');
  };
})(SOCCER);

;
// Fans of Soccer · Menús: título y pantalla de antes del partido (Copa o Amistoso, tu equipo, rival y campo, la estrategia y
// la escalera de la Copa). Solo dibuja y dice qué se ha tocado; lo que pasa después lo decide principal.js.
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  const UI = S.ui, texto = (...a) => UI.texto(...a);
  const dentro = (p, c) => p.x > c.x && p.x < c.x + c.w && p.y > c.y && p.y < c.y + c.h;

  UI.titulo = function (g, t) {
    g.fillStyle = 'rgba(10,12,30,.7)'; g.fillRect(0, 0, 1280, 720);
    texto(g, 'FANS OF SOCCER', 640, 230, 46, '#ffe14a');
    texto(g, tr('Fútbol sin faltas ni árbitro'), 640, 300, 16, '#fff');
    texto(g, tr('Animales Locos, Microblizz, No-Muertos, Ciberpunks y Phony'), 640, 345, 11, '#ff8a2a');
    if (Math.floor(t * 2) % 2) texto(g, tr('Toca para jugar'), 640, 450, 16, '#fff');
    texto(g, tr('Teclado: flechas · X pase/empujón · C tiro/barrida · M volumen'), 640, 590, 10, '#ccc');
  };

  // ---------- zonas de la pantalla de antes del partido ----------
  const Z = {
    modo: (i) => ({ x: 430 + i * 220, y: 76, w: 200, h: 46 }),
    equipo: (i) => ({ x: 20 + i * 250, y: 138, w: 238, h: 180 }),
    rival: (i) => ({ x: 20 + i * 250, y: 358, w: 238, h: 44 }),
    campo: (i) => ({ x: 20 + i * 418, y: 418, w: 406, h: 80 }),
    escalon: (i) => ({ x: 20 + i * 313, y: 358, w: 301, h: 140 }),
    estrategia: (i) => ({ x: 20 + i * 313, y: 520, w: 301, h: 64 }),   // la 0 es la alineación; 1 a 3, la estrategia
    jugar: { x: 480, y: 610, w: 320, h: 76 },
  };
  const ESTRATEGIA = [['pasan', 'COMPAÑEROS', 'PASAN', 'REGATEAN'], ['presionan', 'DEFENSA', 'PRESIONAN', 'MARCAN'], ['porteroSube', 'PORTERO', 'SUBE', 'SE QUEDA']];

  function caja(g, c, color, elegida, apagada) {
    g.globalAlpha = apagada ? 0.35 : 1;
    g.fillStyle = elegida ? color : 'rgba(20,24,44,.88)'; g.strokeStyle = elegida ? '#ffe14a' : '#111'; g.lineWidth = elegida ? 6 : 4;
    g.beginPath(); g.roundRect(c.x, c.y, c.w, c.h, 14); g.fill(); g.stroke();
    g.globalAlpha = 1;
  }

  function cartaEquipo(g, eq, c, elegida, img) {
    caja(g, c, eq.color, elegida);
    const ims = eq.jugadores.slice().reverse().map((d) => img[d[0]]).filter(Boolean);
    const ancho = ims.reduce((s, im) => s + im.width, 0), k = Math.min(0.62, (c.w - 16) / Math.max(1, ancho));
    let x = c.x + (c.w - ancho * k) / 2;
    for (const im of ims) { g.drawImage(im, x, c.y + c.h - 8 - im.height * k, im.width * k, im.height * k); x += im.width * k; }
    texto(g, tr(eq.nombre).toUpperCase(), c.x + c.w / 2, c.y + 26, 11, '#fff');
  }

  function textoPequeno(g, t, x, y, color) { g.font = '15px sans-serif'; g.fillStyle = color || '#e8e8e8'; g.textAlign = 'center'; g.fillText(t, x, y); }

  function amistoso(g, aj, sel) {
    aj.equipos.forEach((eq, i) => { const c = Z.rival(i), propio = eq.id === sel.equipo; caja(g, c, eq.color, sel.rival === eq.id, propio); texto(g, tr(eq.nombre).toUpperCase(), c.x + c.w / 2, c.y + 28, 9, '#fff'); });
    texto(g, tr('RIVAL'), 20, 350, 10, '#ffe14a', 'left');
    Object.keys(aj.campos).forEach((id, i) => {
      const c = Z.campo(i), campo = aj.campos[id];
      caja(g, c, campo.franjas[1], sel.campo === id);
      texto(g, tr(campo.nombre).toUpperCase(), c.x + c.w / 2, c.y + 30, 11, '#fff');
      textoPequeno(g, tr(campo.truco), c.x + c.w / 2, c.y + 58);
    });
  }

  // La escalera de la Copa: los rivales por orden, los ya ganados con su marca y el siguiente resaltado.
  function copa(g, aj, sel, progreso) {
    const lista = S.copa.rivales(sel.equipo);
    texto(g, tr('LA COPA MICROBLIZZ'), 20, 350, 10, '#ffe14a', 'left');
    lista.forEach((r, i) => {
      const c = Z.escalon(i), eq = aj.equipos.find((q) => q.id === r.equipo), ganado = i < progreso, siguiente = i === progreso;
      caja(g, c, eq.color, siguiente, false);
      texto(g, (i + 1) + '. ' + tr(eq.nombre).toUpperCase(), c.x + c.w / 2, c.y + 36, 10, '#fff');
      textoPequeno(g, tr(aj.campos[r.campo].nombre), c.x + c.w / 2, c.y + 70, '#ddd');
      if (ganado) marca(g, c.x + c.w / 2, c.y + 104);
      else if (siguiente) texto(g, tr('SIGUIENTE'), c.x + c.w / 2, c.y + 112, 10, '#ffe14a');
    });
    if (progreso >= lista.length) texto(g, tr('¡Ya eres campeón! Juega otra vez la Copa.'), 640, 520, 10, '#ffe14a');
  }

  function marca(g, x, y) {
    g.strokeStyle = '#111'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 16, y); g.lineTo(x - 4, y + 12); g.lineTo(x + 18, y - 14); g.stroke();
    g.strokeStyle = '#5fe05f'; g.lineWidth = 5; g.stroke();
  }

  const ALINEACION = { defensiva: 'DEFENSIVA', equilibrada: 'EQUILIBRADA', ofensiva: 'OFENSIVA' };
  function estrategia(g, sel) {
    const a = Z.estrategia(0);
    caja(g, a, '#4a2b55', true);
    texto(g, tr('ALINEACIÓN'), a.x + 16, a.y + 26, 9, '#aab', 'left');
    texto(g, tr(ALINEACION[sel.alineacion] || 'EQUILIBRADA'), a.x + 16, a.y + 52, 13, '#fff', 'left');
    texto(g, tr('cambiar'), a.x + a.w - 16, a.y + 44, 8, '#ffe14a', 'right');
    ESTRATEGIA.forEach(([clave, que, si, no], i) => {
      const c = Z.estrategia(i + 1), v = sel.estrategia[clave];
      caja(g, c, '#2b3555', true);
      texto(g, tr(que), c.x + 16, c.y + 26, 9, '#aab', 'left');
      texto(g, tr(v ? si : no), c.x + 16, c.y + 52, 13, '#fff', 'left');
      texto(g, tr('cambiar'), c.x + c.w - 16, c.y + 44, 8, '#ffe14a', 'right');
    });
  }

  UI.menu = function (g, aj, sel, img, t, progreso) {
    g.fillStyle = 'rgba(10,12,30,.86)'; g.fillRect(0, 0, 1280, 720);
    [['copa', 'COPA'], ['amistoso', 'AMISTOSO']].forEach(([id, n], i) => { const c = Z.modo(i); caja(g, c, '#e0383b', sel.modo === id); texto(g, tr(n), c.x + c.w / 2, c.y + 30, 12, '#fff'); });
    texto(g, tr('Tu equipo'), 20, 128, 10, '#ffe14a', 'left');
    aj.equipos.forEach((eq, i) => cartaEquipo(g, eq, Z.equipo(i), sel.equipo === eq.id, img));
    if (sel.modo === 'amistoso') amistoso(g, aj, sel); else copa(g, aj, sel, progreso);
    if (sel.modo === 'amistoso' || progreso < S.copa.rivales(sel.equipo).length) estrategia(g, sel);
    const pulso = 1 + Math.sin(t * 5) * 0.03, j = Z.jugar;
    g.save(); g.translate(j.x + j.w / 2, j.y + j.h / 2); g.scale(pulso, pulso);
    caja(g, { x: -j.w / 2, y: -j.h / 2, w: j.w, h: j.h }, '#e0383b', true); g.restore();
    texto(g, tr('¡A JUGAR!'), j.x + j.w / 2, j.y + 48, 20, '#fff');
  };

  // Qué se ha tocado: { modo } | { equipo } | { rival } | { campo } | { alineacion: true } | { estrategia: clave } | { jugar: true } | null
  UI.tocarMenu = function (p, aj, sel) {
    const ids = aj.equipos.map((q) => q.id), campos = Object.keys(aj.campos);
    for (let i = 0; i < 2; i++) if (dentro(p, Z.modo(i))) return { modo: i ? 'amistoso' : 'copa' };
    for (let i = 0; i < ids.length; i++) if (dentro(p, Z.equipo(i))) return { equipo: ids[i] };
    if (sel.modo === 'amistoso') {
      for (let i = 0; i < ids.length; i++) if (dentro(p, Z.rival(i)) && ids[i] !== sel.equipo) return { rival: ids[i] };
      for (let i = 0; i < campos.length; i++) if (dentro(p, Z.campo(i))) return { campo: campos[i] };
    }
    if (dentro(p, Z.estrategia(0))) return { alineacion: true };
    for (let i = 0; i < ESTRATEGIA.length; i++) if (dentro(p, Z.estrategia(i + 1))) return { estrategia: ESTRATEGIA[i][0] };
    if (dentro(p, Z.jugar)) return { jugar: true };
    return null;
  };
})(SOCCER);

;
// Fans of Soccer · Tutorial de la primera vez: seis avisos cortos que se van cumpliendo jugando (moverse, pasar, carrerilla,
// tirar, barrida/empujón, órdenes al compañero). Cada uno se quita al hacerlo o a los pocos segundos; al acabar no vuelve a salir.
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  const mio = (ev, e) => ev.quien !== undefined && e.jugadores[ev.quien].eq === 0;
  const PASOS = [
    { texto: 'Arrastra en la mitad izquierda para moverte', hecho: () => T.movido > 1, sitio: [250, 560] },
    { texto: 'Botón azul: pasa al compañero que marca la flecha', hecho: (ev) => ev.tipo === 'pase' && ev.eq === 0, sitio: [1035, 540] },
    { texto: 'Corre con el balón sin que te toquen: la carrerilla carga el súper tiro', hecho: (ev, e) => ev.tipo === 'cargado' && mio(ev, e), sitio: [640, 140] },
    { texto: 'Botón rojo: ¡tira! Con el aura brillando es un súper tiro', hecho: (ev) => (ev.tipo === 'tiro' || ev.tipo === 'super') && ev.eq === 0, sitio: [1175, 460] },
    { texto: 'Sin balón: azul empuja y rojo hace una barrida', hecho: (ev, e) => (ev.tipo === 'barrida' || ev.tipo === 'empujon') && mio(ev, e), sitio: [1100, 520] },
    { texto: 'Si el balón lo lleva un compañero, sale su cara: azul = ¡pásamela!, rojo = ¡tira!', hecho: (ev, e) => ev.tipo === 'orden' && e.jugadores[ev.de].eq === 0, sitio: [1100, 470] },
  ];
  const T = S.tutorial = { activo: false, paso: 0, t: 0, movido: 0 };

  T.empezar = function () { Object.assign(T, { activo: true, paso: 0, t: 0, movido: 0 }); };

  // Cada paso de juego: mira si el aviso actual se ha cumplido (o caducado). Devuelve true al terminar el tutorial.
  T.mirar = function (eventos, dt, moviendo, e) {
    if (!T.activo) return false;
    T.t += dt; if (moviendo) T.movido += dt;
    const p = PASOS[T.paso], cumplido = eventos.some((ev) => p.hecho(ev, e));
    if (!cumplido && !(T.paso > 0 && T.t > 14) && !(T.paso === 0 && T.movido > 1)) return false;
    T.paso++; T.t = 0;
    if (T.paso < PASOS.length) return false;
    T.activo = false;
    return true;
  };

  T.dibujar = function (g, tiempo) {
    if (!T.activo) return;
    const p = PASOS[T.paso], ui = S.ui;
    g.fillStyle = 'rgba(10,12,30,.82)'; g.strokeStyle = '#ffe14a'; g.lineWidth = 4;
    g.beginPath(); g.roundRect(260, 130, 760, 56, 14); g.fill(); g.stroke();
    ui.texto(g, tr(p.texto), 640, 166, 11, '#fff');
    const [x, y] = p.sitio, bote = Math.sin(tiempo * 8) * 8;
    g.fillStyle = '#ffe14a'; g.strokeStyle = '#111'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x - 14, y - 40 + bote); g.lineTo(x + 14, y - 40 + bote); g.lineTo(x, y - 18 + bote); g.closePath(); g.fill(); g.stroke();
  };
})(SOCCER);

;
// Fans of Soccer · Sonido: usa el altavoz de la serie (tone, noise, SFX, play y applyVolume de core/js/sistema/sonido.js), sin archivos.
// Aquí están el volumen del jugador (cuatro niveles: alto, medio, bajo y silencio; lo guarda principal.js), las notas sueltas
// de los menús y los efectos propios del fútbol (chute, barrida, golpes, pitidos del árbitro y la red), que principal.js toca
// con play('nombre'). Sin música todavía (paso A4 de la hoja de ruta).
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  const NIVELES = [1, 0.6, 0.3, 0];
  const SN = S.sonido = { nivel: 0, niveles: NIVELES.length };

  SN.volumen = () => NIVELES[SN.nivel];
  const avisar = () => { if (typeof applyVolume === 'function') applyVolume(); };
  // El nivel guardado: si no es uno de los cuatro, se queda el alto.
  SN.poner = (i) => { SN.nivel = Number.isInteger(i) && i >= 0 && i < NIVELES.length ? i : 0; avisar(); };
  SN.siguiente = () => { SN.poner((SN.nivel + 1) % NIVELES.length); return SN.nivel; };

  const listo = () => typeof AC !== 'undefined' && AC && SN.volumen() > 0;
  // Una nota: f hercios durante `dura` segundos; `sube` multiplica el tono al final (0.5 = baja una octava).
  SN.nota = (f, dura, tipo, sube, retraso) => {
    if (!listo()) return;
    tone(f, sube ? f * sube : f, dura, tipo || 'square', 0.1, retraso || 0);
  };

  // Silbato de árbitro: un trino rápido entre dos tonos agudos más el soplido. `dura` en segundos, `desde` es el retraso.
  function silbato(dura, desde) {
    const paso = 0.03, n = Math.round(dura / paso);
    for (let k = 0; k < n; k++) { const f = k % 2 ? 3000 : 2750; tone(f, f, paso + 0.01, 'square', 0.035, desde + k * paso); }
    noise(dura, 0.03, 5000, 'highpass', desde);
  }
  // Golpe de cuerpo contra cuerpo o contra el suelo: `fuerza` de 0 a 1 sube el volumen y lo hace más grave.
  function cuerpo(fuerza, desde) {
    noise(0.1 + fuerza * 0.12, 0.18 + fuerza * 0.2, 520 - fuerza * 200, 'lowpass', desde);
    tone(150 - fuerza * 40, 50, 0.1 + fuerza * 0.12, 'sine', 0.2 + fuerza * 0.15, desde);
  }

  // Los efectos del fútbol, en el registro de la serie (como hacen Karts, Nova o Pop).
  SN.efectos = {
    chute: (fuerza = 0.6) => { noise(0.07, 0.2 + fuerza * 0.2, 650); tone(190, 55, 0.12, 'sine', 0.22 + fuerza * 0.15); },
    supertiro: () => { SFX.chute(1); tone(120, 720, 0.7, 'sawtooth', 0.07); noise(0.6, 0.08, 1800, 'bandpass', 0.05); },
    pase: () => { noise(0.04, 0.12, 900); tone(260, 140, 0.06, 'sine', 0.14); },
    barrida: () => { noise(0.34, 0.16, 1800, 'bandpass'); noise(0.26, 0.07, 4200, 'highpass', 0.04); },
    empujon: () => cuerpo(0.2, 0),
    derribo: () => cuerpo(0.6, 0),
    ko: () => { cuerpo(1, 0); [1568, 1319, 1047].forEach((f, i) => tone(f, f * 0.9, 0.09, 'triangle', 0.06, 0.18 + i * 0.09)); },
    silbato: () => silbato(0.35, 0),
    descanso: () => { silbato(0.25, 0); silbato(0.45, 0.35); },
    final: () => { silbato(0.25, 0); silbato(0.25, 0.35); silbato(0.7, 0.7); },
    red: () => { noise(0.45, 0.2, 3500, 'highpass'); noise(0.22, 0.28, 300); tone(95, 45, 0.28, 'sine', 0.28); },
    gol: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.18, 'square', 0.08, 0.25 + i * 0.11)),
  };
  if (typeof SFX === 'object') Object.assign(SFX, SN.efectos);
  if (typeof THROTTLE === 'object') Object.assign(THROTTLE, { chute: 60, pase: 50, barrida: 120, empujon: 60, derribo: 60, ko: 200, red: 400 });
})(SOCCER);

// lo que pide el motor de sonido de la serie
function sonidoApagado() { return SOCCER.sonido.volumen() === 0; }
function volGeneral() { return SOCCER.sonido.volumen(); }
function volMusica() { return 0; }
function musicUpdate() { /* Soccer no tiene música todavía */ }

;
// Fans of Soccer · Principal: arranca el lienzo, lee el dedo y el teclado, mueve el partido a 60 pasos por segundo, convierte
// los eventos del dominio en efectos (golpes con parón, cámara lenta, corte de súper tiro, repetición del gol, vibración, sonidos)
// y pasa entre pantallas: título, menú, partido, descanso y final (con la Copa). Guarda en el navegador la elección y la Copa.
'use strict';
var SOCCER = globalThis.SOCCER || (globalThis.SOCCER = {});
(function (S) {
  const CV = document.getElementById('juego'), G = CV.getContext('2d'), V = S.vista, UI = S.ui, FX = S.efectos, PASO = 1 / 60;
  const est = { modo: 'titulo', e: null, controlado: 3, t: 0, acum: 0, ultimo: 0, boton: null, lento: 0, paron: 0, zoomT: 0, copaRes: null,
    sel: { modo: 'copa', equipo: 'animales', rival: 'microblizz', campo: 'atico', alineacion: 'equilibrada', estrategia: { pasan: true, presionan: true, porteroSube: false } },
    progreso: {}, tutorialHecho: false };
  const joy = { activo: false, id: -1, ox: 0, oy: 0, dx: 0, dy: 0 }, teclas = {};

  function ajusta() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), k = Math.min(innerWidth / V.W, innerHeight / V.H);
    CV.style.width = Math.floor(V.W * k) + 'px'; CV.style.height = Math.floor(V.H * k) + 'px';
    CV.width = Math.floor(V.W * k * dpr); CV.height = Math.floor(V.H * k * dpr);
  }

  // ---------- guardado (solo comodidad: si falla, se empieza con lo de siempre) ----------
  function guardar() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ eleccion: est.sel, copa: est.progreso, tutorial: est.tutorialHecho, volumen: S.sonido.nivel })); }
    catch (err) { console.warn('Soccer: no se guarda', err); }
  }
  function leer() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'), ids = S.AJ.equipos.map((q) => q.id), s = d.eleccion;
      if (s && ids.includes(s.equipo) && ids.includes(s.rival) && S.AJ.campos[s.campo] && S.AJ.alineaciones[s.alineacion || 'equilibrada']) est.sel = Object.assign(est.sel, s, { estrategia: Object.assign(est.sel.estrategia, s.estrategia) });
      if (d.copa) est.progreso = d.copa;
      est.tutorialHecho = !!d.tutorial;
      S.sonido.poner(d.volumen);
    } catch (err) { console.warn('Soccer: no se lee lo guardado', err); }
  }
  const progreso = () => est.progreso[est.sel.equipo] || 0;

  // ---------- sonido (el altavoz de la serie: ver sonido.js) ----------
  const sonar = S.sonido.nota;
  function vibrar(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (err) { console.warn('Soccer: sin vibración', err); } }
  // El peso de cada golpe sale de la tabla `golpes` de ajustes.js: parón, sacudida y vibración (esta, a veces solo si es de tu equipo).
  const golpe = (tipo, esMio) => {
    const g = S.AJ.golpes[tipo];
    est.paron = Math.max(est.paron, g.paron); V.temblor = Math.max(V.temblor, g.temblor);
    if (!g.soloMio || esMio) vibrar(g.vibra);
  };

  // ---------- eventos del dominio -> efectos ----------
  const mio = (ev, e) => ev.quien !== undefined && e.jugadores[ev.quien].eq === 0;
  const EFECTOS = {
    tiro: (ev, e) => { play('chute', ev.aereo ? 0.4 : 0.7); golpe('tiro', mio(ev, e)); },
    super: (ev, e) => { FX.cortar(e.aj.equipos[ev.eq]); S.supertiro.chutar(e, ev); play('supertiro'); golpe('super'); },
    chilena: () => { play('chute', 0.9); sonar(700, 0.12, 'square', 0.6); },
    pase: () => play('pase'),
    barrida: (ev, e) => { play('barrida'); golpe('barrida', mio(ev, e)); },
    empujon: (ev, e) => { play('empujon'); golpe('empujon', mio(ev, e)); },
    derribo: (ev, e) => { const j = e.jugadores[ev.quien]; V.vidaVista[j.id] = est.t; FX.estallido(j.x, j.y, 1, '#ffe14a', 14); golpe('derribo'); play('derribo'); },
    atropello: (ev, e) => { const j = e.jugadores[ev.quien]; V.vidaVista[j.id] = est.t; FX.estallido(j.x, j.y, 1, '#fff', 12); golpe('atropello'); play('derribo'); },
    ko: (ev, e) => { const j = e.jugadores[ev.quien]; UI.avisar(tr('¡KO!'), '#ff5a5a', 0.9); FX.estallido(j.x, j.y, 2, '#ff5a5a', 30); golpe('ko'); play('ko'); },
    vuelve: () => sonar(880, 0.08, 'triangle'),
    cargado: (ev, e) => { if (mio(ev, e)) { const j = e.jugadores[ev.quien]; FX.estallido(j.x, j.y, 2, '#ffe14a', 18); sonar(990, 0.15, 'square', 1.5); vibrar(20); } },
    cargando: () => sonar(300, 0.5, 'square', 1.2),
    salto: (ev) => { FX.estallido(ev.x, ev.y, 1, '#18d2e6', 8); sonar(1200, 0.04, 'square'); },
    parada: (ev) => { sonar(330, 0.12, 'triangle', 1.5); if (ev.clase === 'super') UI.avisar(tr('¡PARADÓN!'), '#5fe05f', 1); },
    'portero-ko': (ev, e) => { const j = e.jugadores[ev.quien]; FX.estallido(j.x, j.y, 2, '#ff5a5a', 30); golpe('portero-ko'); play('ko'); },
    rebote: () => sonar(220, 0.05, 'triangle'),
    orden: (ev) => { V.globos[ev.quien] = { texto: ev.ok ? tr('¡Voy!') : tr('¡No puedo!'), ok: ev.ok, desde: est.t }; },
    clima: (ev) => { UI.avisar(tr(FX.avisoClima[ev.clima]), '#9fe0ff', 1.4); sonar(200, 0.6, 'sawtooth', 0.6); },
    oro: () => { UI.avisar(tr('¡GOL DE ORO!'), '#ffcf3a', 2); sonar(660, 0.4, 'square', 1.5); },
    descanso: () => { est.modo = 'descanso'; play('descanso'); },
    saque: () => play('silbato'),
    gol: (ev, e) => {
      golpe('gol'); FX.estallido(e.balon.x, e.balon.y, 2, e.aj.equipos[ev.eq].color, 60); FX.estallido(e.balon.x, e.balon.y, 3, '#fff', 30);
      UI.avisar(tr('¡GOL!'), e.aj.equipos[ev.eq].color, 1.2); est.repetirEn = 1.2;
      play('red'); play('gol');
    },
    fin: (ev, e) => { est.modo = 'final'; est.repetirEn = 0; play('final'); terminarCopa(e); },
  };

  function terminarCopa(e) {
    if (est.sel.modo !== 'copa') { est.copaRes = null; return; }
    const r = S.copa.avanzar(progreso(), est.sel.equipo, e.marcador), lista = S.copa.rivales(est.sel.equipo);
    est.progreso[est.sel.equipo] = r.progreso;
    const sig = lista[r.progreso];
    est.copaRes = { gana: r.gana, campeon: r.campeon, siguiente: r.gana && sig ? S.AJ.equipos.find((q) => q.id === sig.equipo).nombre : null };
    guardar();
  }

  // ---------- entrada ----------
  function aLogico(ev) { const r = CV.getBoundingClientRect(); return { x: (ev.clientX - r.left) * V.W / r.width, y: (ev.clientY - r.top) * V.H / r.height }; }
  const dentro = (p, b) => Math.hypot(p.x - b.x, p.y - b.y) < b.r + 18;

  // El altavoz: cada toque (o la tecla M) baja un nivel el volumen y del silencio vuelve al alto.
  const conMarcador = () => est.modo === 'juego' || est.modo === 'repeticion' || est.modo === 'final';
  function cambiarVolumen() { S.sonido.siguiente(); sonar(660, 0.08, 'triangle'); guardar(); }

  // Con la pantalla de pie, un toque en cualquier sitio pone la pantalla completa fijada en horizontal (core: HORIZONTAL, ADR 133).
  function giraConToque() { if (HORIZONTAL.deCanto()) HORIZONTAL.fijar(); }
  function abajo(ev) {
    ev.preventDefault();
    if (HORIZONTAL.deCanto()) return;   // de pie solo se ve el aviso: el toque lo recoge giraConToque
    const p = aLogico(ev);
    if (dentro(p, UI.zonaAltavoz(conMarcador()))) { cambiarVolumen(); return; }
    if (est.modo !== 'juego') { tocarFuera(p); return; }
    const B = UI.botones;
    if (dentro(p, B.tiro)) { est.boton = 'rojo'; B.tiro.pulsado = ev.pointerId; return; }
    if (dentro(p, B.pase)) { est.boton = 'azul'; B.pase.pulsado = ev.pointerId; return; }
    if (p.x < V.W * 0.55 && !joy.activo) Object.assign(joy, { activo: true, id: ev.pointerId, ox: p.x, oy: p.y, dx: 0, dy: 0 });
  }
  function mueve(ev) {
    if (!joy.activo || ev.pointerId !== joy.id) return;
    const p = aLogico(ev), dx = (p.x - joy.ox) / 70, dy = (p.y - joy.oy) / 70, m = Math.hypot(dx, dy);
    joy.dx = m > 1 ? dx / m : dx; joy.dy = m > 1 ? dy / m : dy;
  }
  function arriba(ev) {
    if (ev.pointerId === joy.id) Object.assign(joy, { activo: false, id: -1, dx: 0, dy: 0 });
    for (const b of Object.values(UI.botones)) if (b.pulsado === ev.pointerId) b.pulsado = null;
  }

  function tocarFuera(p) {
    if (est.modo === 'titulo') { est.modo = 'menu'; sonar(520, 0.06); return; }
    if (est.modo === 'descanso') { S.reanudar(est.e); est.modo = 'juego'; play('silbato'); return; }
    if (est.modo === 'final') { est.modo = 'menu'; return; }
    if (est.modo !== 'menu') return;
    const t = UI.tocarMenu(p, S.AJ, est.sel);
    if (t) elegir(t);
  }

  function elegir(t) {
    const s = est.sel;
    if (t.jugar) { empezar(); return; }
    if (t.estrategia) s.estrategia[t.estrategia] = !s.estrategia[t.estrategia];
    else if (t.alineacion) { const a = Object.keys(S.AJ.alineaciones); s.alineacion = a[(a.indexOf(s.alineacion) + 1) % a.length]; }
    else Object.assign(s, t);
    if (s.rival === s.equipo) s.rival = S.AJ.equipos.find((q) => q.id !== s.equipo).id;
    sonar(t.equipo ? 440 : 600, 0.06); guardar();
  }

  function tecla(ev, baja) {
    const k = ev.key.toLowerCase();
    teclas[k] = baja;
    if (!baja) return;
    if (k === 'm') { cambiarVolumen(); return; }
    if (est.modo !== 'juego') { if (k === ' ' || k === 'enter') { if (est.modo === 'menu') empezar(); else tocarFuera({ x: -1, y: -1 }); } return; }
    if (k === 'x' || k === 'j') est.boton = 'azul';
    if (k === 'c' || k === 'k' || k === ' ') est.boton = 'rojo';
  }

  // ---------- lo que hace la persona ----------
  function contexto(e) {
    const b = e.balon, j = e.jugadores[est.controlado], r = e.aj.remate;
    if (b.dueno === est.controlado) return 'conBalon';
    if (b.dueno >= 0 && e.jugadores[b.dueno].eq === 0) return 'companero';
    if (b.dueno < 0 && b.z > r.zMin && b.z < r.zMax && S.util.dist(j, b) < r.alcance + 1) return 'aire';
    return 'sinBalon';
  }
  const ACCION = { conBalon: ['pase', 'tiro'], companero: ['pase', 'tiro'], aire: ['empujon', 'tiro'], sinBalon: ['empujon', 'barrida'] };

  function direccion() {
    const T = (a, b) => (teclas[a] || teclas[b] ? 1 : 0);
    return [joy.dx + T('arrowright', 'd') - T('arrowleft', 'a'), joy.dy + T('arrowdown', 's') - T('arrowup', 'w')];
  }

  function ordenPersona(e) {
    const [mx, my] = direccion(), ctx = contexto(e);
    const accion = est.boton ? ACCION[ctx][est.boton === 'azul' ? 0 : 1] : null;
    est.boton = null;
    return { mx, my, accion, ordena: ctx === 'companero' };
  }

  // ---------- partido ----------
  function empezar() {
    const s = est.sel, enCopa = s.modo === 'copa', lista = S.copa.rivales(s.equipo);
    if (enCopa && progreso() >= lista.length) est.progreso[s.equipo] = 0;   // campeón: la Copa vuelve a empezar
    const r = enCopa ? lista[progreso()] : { equipo: s.rival, campo: s.campo };
    const nivelRival = S.AJ.equipos.find((q) => q.id === r.equipo).nivel;
    est.e = S.nuevoPartido(S.AJ, { campo: r.campo, equipos: [s.equipo, r.equipo], estrategia: s.estrategia,
      alineaciones: [s.alineacion, nivelRival > 0.6 ? 'ofensiva' : nivelRival < 0.4 ? 'defensiva' : 'equilibrada'] });
    est.e.estrategia[1].presionan = S.AJ.equipos.find((q) => q.id === r.equipo).nivel > 0.5;
    Object.assign(est, { modo: 'juego', controlado: est.e.jugadores.find((j) => j.eq === 0 && j.puesto === 'delantero').id, copaRes: null, repetirEn: 0 });
    V.cam = 50; UI.cartel = null; FX.fotos = []; FX.repe = null; FX.corte = null; S.supertiro.limpiar();
    if (!est.tutorialHecho) S.tutorial.empezar();
    guardar(); play('silbato');
  }

  function simular(dt) {
    const e = est.e;
    est.controlado = S.elegirControlado(e, 0, est.controlado);
    const ord = S.ordenesIA(e, est.controlado, Math.random);
    ord[est.controlado] = ordenPersona(e);
    S.paso(e, dt, ord, Math.random);
    FX.grabar(e);
    for (const ev of e.eventos) if (EFECTOS[ev.tipo]) EFECTOS[ev.tipo](ev, e);
    if (S.tutorial.mirar(e.eventos, dt, Math.hypot(...direccion()) > 0.3, e)) { est.tutorialHecho = true; guardar(); }
    if (e.eventos.some((ev) => ev.tipo === 'super')) { est.zoomT = 0.8; }
  }

  // Avanza el tiempo del partido teniendo en cuenta el corte de súper tiro, los parones de golpe, la cámara lenta y la repetición.
  function avanzar(dt) {
    if (FX.enCorte()) return;
    if (est.paron > 0) { est.paron -= dt; return; }
    if (est.repetirEn > 0) { est.repetirEn -= dt; if (est.repetirEn <= 0) { FX.empezarRepeticion(); est.modo = 'repeticion'; return; } }
    est.zoomT = Math.max(0, est.zoomT - dt); V.zoomObj = est.zoomT > 0 ? 1.12 : 1;
    let k = 1;
    if (est.zoomT > 0.5) k = 0.3;   // cámara lenta al salir el súper tiro
    est.acum += dt * k;
    while (est.acum >= PASO && est.modo === 'juego') { simular(PASO); est.acum -= PASO; }
  }

  function pintarJuego(dt) {
    const e = est.e, ctx = contexto(e), j = e.jugadores[est.controlado];
    V.dibujar(G, e, dt, est.t, est.controlado, { flecha: ctx === 'conBalon' ? direccion() : null });
    UI.marcador(G, e);
    UI.carrerilla(G, e, j);
    UI.minimapa(G, e, est.controlado);
    UI.carteles(G, dt);
    const lleva = e.balon.dueno >= 0 ? e.jugadores[e.balon.dueno] : null;
    UI.mandos(G, joy, ctx, S.puedeSuper(e, j), ctx === 'companero' && lleva ? V.img[lleva.sprite] : null);
    S.tutorial.dibujar(G, est.t);
    FX.dibujarCorte(G, dt);
  }

  function pintarRepeticion(dt) {
    const foto = FX.fotoRepeticion(est.e, dt);
    if (!foto) { est.modo = 'juego'; est.e.pausa = Math.min(est.e.pausa, 0.4); V.zoomObj = 1; return pintarJuego(dt); }
    V.zoomObj = 1.05;
    V.dibujar(G, foto, dt, est.t, -1);
    UI.marcador(G, est.e);
    UI.minimapa(G, foto, -1);
    UI.repeticion(G, est.t);
  }

  function fotograma(ahora) {
    const dt = Math.min(0.05, (ahora - (est.ultimo || ahora)) / 1000);
    est.ultimo = ahora; est.t += dt;
    const k = CV.width / V.W;
    G.setTransform(k, 0, 0, k, 0, 0);
    G.fillStyle = '#0b1020'; G.fillRect(0, 0, V.W, V.H);
    if (HORIZONTAL.deCanto()) { UI.girar(G, HORIZONTAL.lineas()); requestAnimationFrame(fotograma); return; }
    if (!est.e) est.e = S.nuevoPartido(S.AJ, { campo: est.sel.campo });
    if (est.modo === 'juego') { avanzar(dt); if (est.modo === 'repeticion') pintarRepeticion(dt); else pintarJuego(dt); }
    else if (est.modo === 'repeticion') pintarRepeticion(dt);
    else if (est.modo === 'descanso') UI.descanso(G, est.e, V.img, est.t);
    else {
      V.dibujar(G, est.e, dt, est.t, -1);
      if (est.modo === 'titulo') UI.titulo(G, est.t);
      else if (est.modo === 'menu') UI.menu(G, S.AJ, est.sel, V.img, est.t, progreso());
      else { UI.marcador(G, est.e); UI.final(G, est.e, est.t, est.copaRes); }
    }
    UI.altavoz(G, S.sonido.nivel, UI.zonaAltavoz(conMarcador()));
    requestAnimationFrame(fotograma);
  }

  function imagenes() {
    const n = ['fondo', 'fondo-parking', 'fondo-servidores', 'wang-atico', 'wang-parking', 'wang-servidores', 'r-bunny', 'r-ceo', 'r-necro', 'r-marine', 'r-presidente'];
    for (const q of S.AJ.equipos) { n.push('d-' + q.id); for (const d of q.jugadores) if (!n.includes(d[0])) n.push(d[0]); n.push(q.jugadores[0][0] + '-coge', q.jugadores[0][0] + '-estira'); }
    return n;
  }

  async function arranca() {
    ajusta(); leer();
    V.cargar(imagenes());
    try { await Promise.race([document.fonts.load("12px 'Press Start 2P'"), new Promise((r) => setTimeout(r, 2000))]); } catch (err) { console.warn('Soccer: sin letra propia', err); }
    document.getElementById('carga').hidden = true;
    addEventListener('pointerdown', giraConToque);   // en toda la ventana: con la pantalla de pie el lienzo puede no ocuparla entera
    CV.addEventListener('pointerdown', abajo); CV.addEventListener('pointermove', mueve);
    addEventListener('pointerup', arriba); addEventListener('pointercancel', arriba);
    addEventListener('keydown', (ev) => tecla(ev, true)); addEventListener('keyup', (ev) => tecla(ev, false));
    addEventListener('resize', ajusta);
    requestAnimationFrame(fotograma);
  }
  arranca();
})(SOCCER);
