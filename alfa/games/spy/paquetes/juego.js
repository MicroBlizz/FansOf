// Fans Of · paquete games/spy/paquetes/juego.js (construir, ADR 276): 34 archivos; la tabla de líneas va en games/spy/paquetes/juego.js.lineas.json
// Fans of Spy · DOMINIO · La rejilla de casillas: los resultados con nombre (SPY.ok y SPY.error), las 8 direcciones, distancias,
// la línea de visión entre dos casillas y los caminos (búsqueda en anchura, andando en recto: nunca en diagonal).
// No sabe nada de plantas ni de guardias: quien llama le pasa una función que dice si una casilla tapa la vista o se puede pisar.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  S.ok = (valor) => ({ ok: true, valor });
  S.error = (codigo) => ({ ok: false, codigo });

  // Las 8 direcciones, en el sentido del reloj desde el norte (arriba en el mapa). Las pares son rectas; las impares, diagonales.
  const DIRS = S.congela([{ x: 0, y: -1 }, { x: 1, y: -1 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: -1, y: 1 }, { x: -1, y: 0 }, { x: -1, y: -1 }]);
  const NOMBRES = S.congela({ N: 0, NE: 1, E: 2, SE: 3, S: 4, SO: 5, O: 6, NO: 7 });
  const RECTAS = S.congela([0, 2, 4, 6]);
  const clave = (x, y) => x + ',' + y;
  const signo = (n) => (n > 0 ? 1 : n < 0 ? -1 : 0);

  // La dirección (0 a 7) que mejor apunta de `a` hacia `b`; si son la misma casilla, la que se pase de repuesto.
  function dirHacia(a, b, repuesto = 0) {
    const sx = signo(b.x - a.x), sy = signo(b.y - a.y);
    const i = DIRS.findIndex((d) => d.x === sx && d.y === sy);
    return i < 0 ? repuesto : i;
  }

  // ¿Hay línea de visión del centro de `a` al centro de `b`? Recorre las casillas que cruza el segmento; las de en medio no pueden
  // tapar la vista (`opaca(x, y)`). Si el segmento pasa justo por una esquina, solo se corta cuando las dos casillas de los lados tapan.
  function lineaLibre(a, b, opaca) {
    const ax = Math.abs(b.x - a.x), ay = Math.abs(b.y - a.y), sx = signo(b.x - a.x), sy = signo(b.y - a.y);
    const pasoX = ax ? 1 / ax : Infinity, pasoY = ay ? 1 / ay : Infinity;
    let x = a.x, y = a.y, tx = pasoX / 2, ty = pasoY / 2;
    while (x !== b.x || y !== b.y) {
      if (Math.abs(tx - ty) < 1e-9) {
        if (opaca(x + sx, y) && opaca(x, y + sy)) return false;
        x += sx; y += sy; tx += pasoX; ty += pasoY;
      } else if (tx < ty) { x += sx; tx += pasoX; } else { y += sy; ty += pasoY; }
      if ((x !== b.x || y !== b.y) && opaca(x, y)) return false;
    }
    return true;
  }

  // Todas las casillas a las que se llega andando desde `desde` en `pasos` pasos o menos (sin límite si no se pasa).
  // Devuelve un mapa: clave de la casilla -> { x, y, d (pasos), de (clave de la casilla anterior) }. Incluye la de salida, con d = 0.
  function alcance(pisable, desde, pasos = Infinity) {
    const visto = new Map([[clave(desde.x, desde.y), { x: desde.x, y: desde.y, d: 0, de: null }]]);
    const cola = [visto.get(clave(desde.x, desde.y))];
    for (let i = 0; i < cola.length; i++) {
      const c = cola[i];
      if (c.d >= pasos) continue;
      for (const r of RECTAS) {
        const x = c.x + DIRS[r].x, y = c.y + DIRS[r].y, k = clave(x, y);
        if (visto.has(k) || !pisable(x, y)) continue;
        const n = { x, y, d: c.d + 1, de: clave(c.x, c.y) };
        visto.set(k, n); cola.push(n);
      }
    }
    return visto;
  }

  // El camino hasta `hasta` dentro de un mapa de alcance: la lista de casillas, sin la de salida y con la de llegada. null si no llega.
  function camino(mapa, hasta) {
    let c = mapa.get(clave(hasta.x, hasta.y));
    if (!c) return null;
    const lista = [];
    while (c.de !== null) { lista.push({ x: c.x, y: c.y }); c = mapa.get(c.de); }
    return lista.reverse();
  }

  // El camino más corto de `desde` hacia `hasta`. Si no se puede llegar, el camino a la casilla alcanzable que queda más cerca.
  function ruta(pisable, desde, hasta) {
    const mapa = alcance(pisable, desde);
    if (mapa.has(clave(hasta.x, hasta.y))) return camino(mapa, hasta);
    let mejor = null;
    for (const c of mapa.values()) {
      const lejos = Math.abs(c.x - hasta.x) + Math.abs(c.y - hasta.y);
      if (!mejor || lejos < mejor.lejos || (lejos === mejor.lejos && c.d < mejor.c.d)) mejor = { c, lejos };
    }
    return camino(mapa, mejor.c);
  }

  S.rejilla = Object.freeze({
    DIRS, NOMBRES, RECTAS, clave, dirHacia, lineaLibre, alcance, camino, ruta,
    igual: (a, b) => a.x === b.x && a.y === b.y,
    cheb: (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)),
    manh: (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y),
    recta: (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    gira: (dir, pasos) => (((dir + pasos) % 8) + 8) % 8,
  });
})(SPY);

;
// Fans of Spy · DOMINIO · La planta: convierte el mapa de texto de una planta (js/plantas.js) en un objeto congelado que contesta
// qué hay en cada casilla: si tapa la vista, si la pisa el agente, si la pisa un guardia y si es algo sólido contra lo que golpear.
// Leyenda del mapa: # pared · . suelo · C coche · X cochazo del CEO (secreto) · P pilar · = barrera (corta el paso, no la vista)
// · G garita (solo entran guardias) · K poste de cámara · M meta (la puerta) · S salida (donde empieza el agente).
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const OPACAS = '#CXP', AGENTE = '.SM', GUARDIA = '.SG', SOLIDAS = '#CXP=GK';
  const memoria = new WeakMap();

  function busca(filas, letra) {
    const lista = [];
    filas.forEach((fila, y) => { for (let x = 0; x < fila.length; x++) if (fila[x] === letra) lista.push({ x, y }); });
    return lista;
  }

  // Comprueba los datos de la planta antes de darla por buena: mapa rectangular, una salida, una meta y los vigías en su sitio.
  function fallo(datos) {
    const filas = datos.mapa;
    if (!Array.isArray(filas) || !filas.length || filas.some((f) => f.length !== filas[0].length)) return 'mapa-torcido';
    if (busca(filas, 'S').length !== 1) return 'sin-salida';
    if (busca(filas, 'M').length !== 1) return 'sin-meta';
    const pisa = (p) => GUARDIA.includes((filas[p.y] || '')[p.x] || '#');
    for (const g of datos.guardias || []) {
      if (!pisa(g)) return 'guardia-fuera';
      if ((g.ruta || []).some((r) => !pisa({ x: r[0], y: r[1] }))) return 'ruta-fuera';
    }
    if ((datos.camaras || []).some((c) => ((filas[c.y] || '')[c.x] || '#') !== 'K')) return 'camara-fuera';
    return null;
  }

  function crea(id, datos) {
    const mal = fallo(datos);
    if (mal) return S.error(mal);
    const filas = datos.mapa, ancho = filas[0].length, alto = filas.length;
    const tipo = (x, y) => (x < 0 || y < 0 || x >= ancho || y >= alto ? '#' : filas[y][x]);
    return S.ok(Object.freeze({
      id, nombre: datos.nombre, par: datos.par, ancho, alto, datos, tipo,
      salida: Object.freeze(busca(filas, 'S')[0]), meta: Object.freeze(busca(filas, 'M')[0]),
      secretos: S.congela(busca(filas, 'X')),
      opaca: (x, y) => OPACAS.includes(tipo(x, y)),
      pisaAgente: (x, y) => AGENTE.includes(tipo(x, y)),
      pisaGuardia: (x, y) => GUARDIA.includes(tipo(x, y)),
      solida: (x, y) => SOLIDAS.includes(tipo(x, y)),
    }));
  }

  // La planta ya hecha de un nivel (se hace una vez por cada datos de planta). Si los datos están mal, salta: es un fallo de programación.
  function de(plantas, id) {
    const datos = plantas[id];
    if (!datos) throw new Error('Spy: no existe la planta ' + id);
    if (!memoria.has(datos)) {
      const r = crea(id, datos);
      if (!r.ok) throw new Error('Spy: la planta ' + id + ' está mal: ' + r.codigo);
      memoria.set(datos, r.valor);
    }
    return memoria.get(datos);
  }

  S.planta = Object.freeze({ crea, de });
})(SPY);

;
// Fans of Spy · DOMINIO · La visión: el cono de un vigía (un guardia o una cámara). Un vigía es { x, y, dir, alcance, apertura }:
// ve las casillas que están dentro de su alcance, dentro de su ángulo (apertura, en grados a cada lado de hacia donde mira) y sin
// nada que tape la vista por medio. Por la espalda no ve. Lo usan las reglas (¿me ven?) y la pantalla (pintar el cono).
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const R = S.rejilla;

  // ¿La casilla `c` cae dentro del cono, sin mirar todavía si hay algo por medio?
  function enCono(v, c) {
    const dx = c.x - v.x, dy = c.y - v.y, lejos = Math.hypot(dx, dy);
    if (!lejos || lejos > v.alcance + 0.01) return false;
    const d = R.DIRS[v.dir], coseno = (dx * d.x + dy * d.y) / (lejos * Math.hypot(d.x, d.y));
    return coseno >= Math.cos(v.apertura * Math.PI / 180) - 1e-9;
  }

  const ve = (planta, v, c) => enCono(v, c) && R.lineaLibre(v, c, planta.opaca);

  // Todas las casillas que ve el vigía y en las que podría estar el agente (para pintar el cono y para saber por dónde no pasar).
  function celdas(planta, v) {
    const lista = [], r = Math.ceil(v.alcance);
    for (let y = v.y - r; y <= v.y + r; y++) {
      for (let x = v.x - r; x <= v.x + r; x++) {
        if (planta.pisaAgente(x, y) && ve(planta, v, { x, y })) lista.push({ x, y });
      }
    }
    return lista;
  }

  S.vision = Object.freeze({ enCono, ve, celdas });
})(SPY);

;
// Fans of Spy · DOMINIO · La baraja del agente: el mazo (boca abajo), la mano y el descarte. Robar hasta el tope de la mano;
// si el mazo se acaba, el descarte se baraja y vuelve a ser el mazo (quien llama cobra el coste de rebarajar). El azar se le pasa.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  // Una copia barajada (Fisher-Yates) con el azar que se pasa: una función que da un número de 0 a 1.
  function barajar(lista, azar) {
    const b = lista.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  }

  // Una baraja nueva. Con `azar` sale barajada; sin él, en el orden dado (la mano preparada del tutorial).
  const nueva = (cartas, azar) => ({ mazo: azar ? barajar(cartas, azar) : cartas.slice(), mano: [], descarte: [] });

  // Roba hasta `n` cartas sin pasar de `tope` en la mano. Devuelve las robadas y cuántas veces hubo que rebarajar.
  function roba(b, n, tope, azar) {
    const robadas = [];
    let rebarajadas = 0;
    for (let i = 0; i < n && b.mano.length < tope; i++) {
      if (!b.mazo.length) {
        if (!b.descarte.length) break;
        b.mazo = barajar(b.descarte, azar); b.descarte = []; rebarajadas++;
      }
      const carta = b.mazo.shift();
      b.mano.push(carta); robadas.push(carta);
    }
    return { robadas, rebarajadas };
  }

  // Saca de la mano la carta del hueco `i` y la deja en el descarte. Devuelve su id (o undefined si no hay carta ahí).
  function gasta(b, i) {
    if (!Number.isInteger(i) || i < 0 || i >= b.mano.length) return undefined;
    const [carta] = b.mano.splice(i, 1);
    b.descarte.push(carta);
    return carta;
  }

  S.baraja = Object.freeze({ barajar, nueva, roba, gasta });
})(SPY);

;
// Fans of Spy · DOMINIO · Los vigías: qué hace un guardia (un Becario) en su turno según su estado y qué hace una cámara.
// Estados de un guardia: tranquilo (azul: patrulla o guarda su puesto), sospecha (amarillo: va a mirar una casilla), mira (amarillo:
// otea el sitio), vuelve (azul: regresa a lo suyo), alerta (rojo: va a por el agente), cafe (parado bebiendo, no mira) y derribado.
// Todas las funciones reciben el contexto `c` = { aj, planta, p (la partida), azar } y apuntan lo que pasa en p.eventos.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const R = S.rejilla, V = S.vision;
  const CALMA = ['tranquilo', 'vuelve'], ATENTOS = ['tranquilo', 'vuelve', 'sospecha', 'mira'];
  const ev = (c, t, datos) => { c.p.eventos.push({ t, ...datos }); };
  const activo = (g) => g.estado !== 'derribado' && g.estado !== 'cafe';
  const ojos = (aj, g) => ({ x: g.x, y: g.y, dir: g.dir, alcance: aj.guardias[g.tipo].alcance, apertura: aj.guardias[g.tipo].apertura });
  const ojosCamara = (aj, cam) => ({ x: cam.x, y: cam.y, dir: cam.dirs[cam.i], alcance: aj.camara.alcance, apertura: aj.camara.apertura });

  // Los que miran ahora mismo (guardias en pie y cámaras), cada uno con sus ojos: [{ id, clase, ojos }].
  function vigias(c) {
    const lista = c.p.guardias.filter(activo).map((g) => ({ id: g.id, clase: 'guardia', ojos: ojos(c.aj, g) }));
    return lista.concat(c.p.camaras.map((cam) => ({ id: cam.id, clase: 'camara', ojos: ojosCamara(c.aj, cam) })));
  }
  // Los vigías que ven una casilla (sin contar si el agente está escondido): para avisar antes de pisarla.
  const quienVe = (c, celda) => vigias(c).filter((v) => V.ve(c.planta, v.ojos, celda)).map((v) => v.id);
  const vistoAhora = (c) => !c.p.agente.oculto && quienVe(c, c.p.agente).length > 0;

  function ponEstado(c, g, estado) { g.estado = estado; ev(c, 'estado', { quien: g.id, estado }); }

  // Salta la alerta roja (o se renueva, y su cuenta atrás vuelve a empezar): todos los guardias en pie van a por el agente, a la
  // casilla donde lo han visto.
  function alarma(c, quien) {
    const p = c.p, renueva = p.alerta.activa && p.alerta.turnos !== c.aj.alerta.turnos;
    if (!p.alerta.activa) { p.cuenta.alertas++; ev(c, 'alerta', { quien }); }
    p.alerta = { activa: true, turnos: c.aj.alerta.turnos, visto: { x: p.agente.x, y: p.agente.y } };
    if (renueva) ev(c, 'cuenta', { turnos: p.alerta.turnos });
    for (const g of p.guardias) if (g.estado !== 'derribado' && g.estado !== 'alerta') ponEstado(c, g, 'alerta');
  }
  // Se acaba la alerta: los guardias vuelven a lo suyo.
  function calma(c) {
    c.p.alerta = { activa: false, turnos: 0, visto: null };
    ev(c, 'calma', {});
    for (const g of c.p.guardias) if (g.estado === 'alerta') ponEstado(c, g, 'vuelve');
  }
  // ¿Estos ojos ven al agente? Si lo ven, salta la alarma.
  function miraAgente(c, id, o) {
    if (c.p.agente.oculto || !V.ve(c.planta, o, c.p.agente)) return false;
    alarma(c, id);
    return true;
  }
  // Tras un paso del agente: ¿lo ve alguien en la casilla que pisa?
  function trasPasoDelAgente(c) {
    for (const v of vigias(c)) if (miraAgente(c, v.id, v.ojos)) return true;
    return false;
  }

  function sospecha(c, g, celda) {
    g.objetivo = { x: celda.x, y: celda.y }; g.mirar = 0;
    if (g.estado !== 'sospecha') ponEstado(c, g, 'sospecha');
  }
  // Un ruido en una casilla: los guardias atentos que estén a `radio` casillas o menos van a mirar.
  function ruido(c, celda, radio) {
    ev(c, 'ruido', { x: celda.x, y: celda.y, radio });
    for (const g of c.p.guardias) if (ATENTOS.includes(g.estado) && R.cheb(g, celda) <= radio) sospecha(c, g, celda);
  }

  // Lo que un guardia en pie comprueba al moverse o girarse: si ve al agente (alarma) o a un compañero en el suelo (sospecha).
  function ojea(c, g) {
    if (!activo(g)) return;
    const o = ojos(c.aj, g);
    if (miraAgente(c, g.id, o) || !CALMA.includes(g.estado)) return;
    const cuerpo = c.p.guardias.find((d) => d.estado === 'derribado' && !d.escondido && !d.visto && V.ve(c.planta, o, d));
    if (!cuerpo) return;
    cuerpo.visto = true; c.p.cuenta.cuerposVistos++;
    ev(c, 'cuerpo', { quien: g.id, de: cuerpo.id });
    sospecha(c, g, cuerpo);
  }

  function gira(c, g, dir) {
    if (g.dir === dir) return;
    g.dir = dir; ev(c, 'gira', { quien: g.id, dir });
    ojea(c, g);
  }

  // Un Becario tranquilo que pisa un café abandonado se para a bebérselo: mientras bebe, no mira.
  function tomaCafe(c, g) {
    const i = c.p.objetos.findIndex((o) => o.tipo === 'cafe' && o.x === g.x && o.y === g.y);
    if (i < 0 || !CALMA.includes(g.estado)) return false;
    c.p.objetos.splice(i, 1);
    g.vuelta = g.estado; g.bebe = c.aj.cafe.turnos;
    ponEstado(c, g, 'cafe');
    return true;
  }

  // Un paso del guardia a la casilla de al lado. Si en ella está el agente (escondido), se topa con él y salta la alarma.
  function daPaso(c, g, paso) {
    const a = c.p.agente;
    g.dir = R.dirHacia(g, paso, g.dir);
    if (R.igual(paso, a)) { a.oculto = false; ev(c, 'descubre', { quien: g.id, dir: g.dir }); alarma(c, g.id); return false; }
    g.x = paso.x; g.y = paso.y;
    return true;
  }

  // El guardia anda hacia `destino` hasta `pasos` casillas. Tras cada paso mira; si algo le cambia el estado, se para.
  // Devuelve { llego, movido }. El evento del camino se apunta antes que lo que pase por el camino, para que se vea en su orden.
  function anda(c, g, destino, pasos) {
    const p = c.p, libre = (x, y) => c.planta.pisaGuardia(x, y) && !p.guardias.some((o) => o !== g && o.estado !== 'derribado' && o.x === x && o.y === y);
    const e = { t: 'mueve', quien: g.id, camino: [] };
    p.eventos.push(e);
    for (const paso of R.ruta(libre, g, destino).slice(0, pasos)) {
      const estado = g.estado;
      if (!daPaso(c, g, paso)) break;
      e.camino.push({ x: g.x, y: g.y, dir: g.dir });
      if (tomaCafe(c, g)) break;
      ojea(c, g);
      if (g.estado !== estado) break;
    }
    if (!e.camino.length) p.eventos.splice(p.eventos.indexOf(e), 1);
    return { llego: R.igual(g, destino), movido: e.camino.length > 0 };
  }

  // El siguiente punto de la ruta: de ida y vuelta, o en círculo si la ruta es un ciclo.
  function siguientePunto(g) {
    if (g.ciclo) { g.iRuta = (g.iRuta + 1) % g.ruta.length; return; }
    if (g.iRuta + g.sentido < 0 || g.iRuta + g.sentido >= g.ruta.length) g.sentido = -g.sentido;
    g.iRuta += g.sentido;
  }

  const TURNOS = {
    // Tranquilo: el que tiene ruta la recorre y, al llegar a un punto, se gira hacia el siguiente; el que no, guarda su puesto.
    tranquilo(c, g) {
      if (!g.ruta) { gira(c, g, g.puesto.dir); return; }
      if (R.igual(g, g.ruta[g.iRuta])) siguientePunto(g);
      const r = anda(c, g, g.ruta[g.iRuta], c.aj.guardias[g.tipo].pasos);
      if (!r.llego || g.estado !== 'tranquilo') return;
      siguientePunto(g);
      gira(c, g, R.dirHacia(g, g.ruta[g.iRuta], g.dir));
    },
    // Vuelve a su ruta o a su puesto; al llegar, tranquilo otra vez.
    vuelve(c, g) {
      const r = anda(c, g, g.ruta ? g.ruta[g.iRuta] : g.puesto, c.aj.guardias[g.tipo].pasos);
      if (!r.llego || g.estado !== 'vuelve') return;
      ponEstado(c, g, 'tranquilo');
      if (!g.ruta) gira(c, g, g.puesto.dir);
    },
    // Va a la casilla sospechosa; cuando llega (o ya no puede acercarse más), se queda a mirar.
    sospecha(c, g) {
      const r = anda(c, g, g.objetivo, c.aj.guardias[g.tipo].pasos);
      if (g.estado !== 'sospecha' || !(r.llego || !r.movido)) return;
      g.mirar = c.aj.alerta.mirar;
      ponEstado(c, g, 'mira');
    },
    // Otea: primero a su derecha y luego al otro lado. Si no encuentra nada, se vuelve.
    mira(c, g) {
      gira(c, g, R.gira(g.dir, g.mirar % 2 ? 4 : 2));
      if (g.estado !== 'mira') return;
      g.mirar--;
      if (g.mirar <= 0) ponEstado(c, g, 'vuelve');
    },
    // Alerta: si tiene al agente pegado, le pega; si no, corre a donde lo vieron por última vez y, una vez allí, mira alrededor.
    alerta(c, g) {
      const p = c.p, a = p.agente, tipo = c.aj.guardias[g.tipo];
      if (!a.oculto && R.manh(g, a) === 1) {
        g.dir = R.dirHacia(g, a, g.dir);
        a.vida = Math.max(0, a.vida - tipo.golpe);
        ev(c, 'golpe', { quien: g.id, dano: tipo.golpe, vida: a.vida, dir: g.dir });
        return;
      }
      const r = anda(c, g, p.alerta.visto, tipo.pasos + c.aj.alerta.pasosExtra);
      if (!r.movido && g.estado === 'alerta') gira(c, g, R.gira(g.dir, 2));
    },
    // Bebiendo el café: pierde el turno y, al acabarlo, sigue con lo que estaba.
    cafe(c, g) {
      g.bebe--;
      if (g.bebe <= 0) ponEstado(c, g, g.vuelta || 'tranquilo');
    },
  };

  // El turno de un guardia: hace lo de su estado y, al acabar, echa un vistazo (por si algo ha cambiado delante de él sin
  // que se moviera). Devuelve lo que tarda en volver a actuar (en alerta van más rápido).
  function turnoGuardia(c, g) {
    const hace = TURNOS[g.estado];
    if (hace) hace(c, g);
    ojea(c, g);
    return g.estado === 'alerta' ? c.aj.alerta.ritmo : c.aj.guardias[g.tipo].ritmo;
  }
  // El turno de una cámara: gira a su siguiente dirección y mira.
  function turnoCamara(c, cam) {
    cam.i = (cam.i + 1) % cam.dirs.length;
    ev(c, 'gira', { quien: cam.id, dir: cam.dirs[cam.i] });
    miraAgente(c, cam.id, ojosCamara(c.aj, cam));
    return c.aj.camara.ritmo;
  }

  S.guardias = Object.freeze({ activo, ojos, ojosCamara, vigias, quienVe, vistoAhora, alarma, calma, trasPasoDelAgente, sospecha, ruido, ponEstado, turnoGuardia, turnoCamara });
})(SPY);

;
// Fans of Spy · DOMINIO · Las cartas: qué hace cada una. Cada efecto es una entrada de la tabla EFECTOS con tres funciones:
// puede(c) -> null si se puede jugar o el código de por qué no; objetivos(c, carta) -> { clase: 'celdas' | 'guardias' | 'nada', lista };
// y aplica(c, carta, objetivo). Los datos de cada carta (coste, ruido, pasos…) están en js/ajustes.js. Todo se hace con cartas:
// moverse, esconderse, distraer, derribar y esconder a un guardia. `c` es el contexto { aj, planta, p, azar }.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const R = S.rejilla, V = S.vision, G = S.guardias;
  const ATENTOS = ['tranquilo', 'vuelve', 'sospecha', 'mira'], DESCUIDADOS = ['tranquilo', 'vuelve', 'cafe'];
  const ev = (c, t, datos) => { c.p.eventos.push({ t, ...datos }); };
  const NADA = Object.freeze({ clase: 'nada', lista: Object.freeze([]) });
  const enPie = (g) => g.estado !== 'derribado';
  const guardia = (c, id) => c.p.guardias.find((g) => g.id === id);
  const pegados = (c, vale) => c.p.guardias.filter((g) => R.manh(g, c.p.agente) === 1 && vale(g)).map((g) => ({ id: g.id, x: g.x, y: g.y }));

  // Por dónde puede andar el agente: suelo, sin guardias en pie (por encima de uno derribado sí pasa).
  const pisable = (c) => (x, y) => c.planta.pisaAgente(x, y) && !c.p.guardias.some((g) => enPie(g) && g.x === x && g.y === y);
  function destinos(c, pasos) {
    const lista = [];
    for (const d of R.alcance(pisable(c), c.p.agente, pasos).values()) if (d.d > 0) lista.push({ x: d.x, y: d.y, d: d.d });
    return { clase: 'celdas', lista };
  }

  // Un secreto de la planta (el cochazo del CEO): cuenta si el agente llega a su lado sin que haya saltado ninguna alerta.
  function secretos(c) {
    const p = c.p;
    for (const s of p.secretos) {
      if (s.hecho || p.cuenta.alertas > 0 || R.manh(s, p.agente) !== 1) continue;
      s.hecho = true; p.cuenta.secretos++;
      ev(c, 'secreto', { x: s.x, y: s.y });
    }
  }

  // El agente anda hasta `destino` casilla a casilla. En cada una se mira si lo ven; al final, el ruido que haga.
  function mueve(c, destino, pasos, radio, modo) {
    const p = c.p, a = p.agente, camino = R.camino(R.alcance(pisable(c), a, pasos), destino);
    if (a.oculto) { a.oculto = false; ev(c, 'sale', {}); }
    const e = { t: 'mueve', quien: 'agente', modo, camino: [] };
    p.eventos.push(e);
    for (const paso of camino) {
      a.dir = R.dirHacia(a, paso, a.dir); a.x = paso.x; a.y = paso.y;
      e.camino.push({ x: a.x, y: a.y, dir: a.dir });
      G.trasPasoDelAgente(c);
      secretos(c);
    }
    if (radio > 0) G.ruido(c, a, radio);
  }

  function derriba(c, g) {
    g.estado = 'derribado'; g.objetivo = null;
    c.p.cuenta.derribos++;
    ev(c, 'derriba', { quien: g.id });
  }

  // Roba cartas; si hay que rebarajar, se cobra en el coste del turno.
  function roba(c, n) {
    const r = S.baraja.roba(c.p.baraja, n, c.aj.turno.mano, c.azar);
    if (r.rebarajadas) { c.p.turno.gasto += r.rebarajadas * c.aj.turno.rebarajar; ev(c, 'rebaraja', { coste: r.rebarajadas * c.aj.turno.rebarajar }); }
    if (r.robadas.length) ev(c, 'roba', { cartas: r.robadas });
    return r;
  }

  const mover = { puede: () => null, objetivos: (c, carta) => destinos(c, carta.pasos), aplica: (c, carta, o) => mueve(c, o, carta.pasos, carta.ruido, carta.id) };
  const haySolidoAlLado = (c) => R.RECTAS.some((r) => c.planta.solida(c.p.agente.x + R.DIRS[r].x, c.p.agente.y + R.DIRS[r].y));
  const libreParaCafe = (c, x, y) => '.S'.includes(c.planta.tipo(x, y)) && !c.p.guardias.some((g) => g.x === x && g.y === y) && !c.p.objetos.some((o) => o.x === x && o.y === y);

  const EFECTOS = {
    carrera: mover,
    puntillas: mover,
    caja: {
      puede: (c) => (c.p.agente.oculto ? 'ya-escondido' : G.vistoAhora(c) ? 'te-ven' : null),
      objetivos: () => NADA,
      aplica(c) { c.p.agente.oculto = 'caja'; ev(c, 'caja', {}); },
    },
    golpe: {
      puede: (c) => (!haySolidoAlLado(c) ? 'sin-pared' : c.p.guardias.some((g) => ATENTOS.includes(g.estado)) ? null : 'sin-guardias'),
      objetivos: () => NADA,
      aplica(c) {
        const a = c.p.agente, cerca = c.p.guardias.filter((g) => ATENTOS.includes(g.estado)).sort((g, h) => R.manh(g, a) - R.manh(h, a))[0];
        ev(c, 'toc', { x: a.x, y: a.y, quien: cerca.id });
        G.sospecha(c, cerca, a);
      },
    },
    cafe: {
      puede: () => null,
      objetivos(c) {
        const a = c.p.agente, lista = R.RECTAS.map((r) => ({ x: a.x + R.DIRS[r].x, y: a.y + R.DIRS[r].y })).filter((o) => libreParaCafe(c, o.x, o.y));
        return { clase: 'celdas', lista };
      },
      aplica(c, carta, o) { c.p.objetos.push({ tipo: 'cafe', x: o.x, y: o.y }); ev(c, 'deja', { tipo: 'cafe', x: o.x, y: o.y }); },
    },
    grapadora: {
      puede: () => null,
      objetivos: (c) => ({ clase: 'guardias', lista: pegados(c, (g) => DESCUIDADOS.includes(g.estado) && !(G.activo(g) && V.ve(c.planta, G.ojos(c.aj, g), c.p.agente))) }),
      aplica: (c, carta, o) => derriba(c, guardia(c, o.id)),
    },
    zanahoriazo: {
      puede: () => null,
      objetivos: (c) => ({ clase: 'guardias', lista: pegados(c, enPie) }),
      aplica(c, carta, o) { derriba(c, guardia(c, o.id)); G.ruido(c, c.p.agente, carta.ruido); },
    },
    lanzapelotas: {
      puede: () => null,
      objetivos(c, carta) {
        const a = c.p.agente, a_tiro = (g) => enPie(g) && R.recta(a, g) <= carta.alcance + 0.01 && R.lineaLibre(a, g, c.planta.opaca);
        return { clase: 'guardias', lista: c.p.guardias.filter(a_tiro).map((g) => ({ id: g.id, x: g.x, y: g.y })) };
      },
      aplica(c, carta, o) {
        const g = guardia(c, o.id);
        g.vida -= carta.dano;
        ev(c, 'disparo', { quien: g.id, dano: carta.dano });
        if (g.vida <= 0) derriba(c, g); else G.alarma(c, g.id);
        G.ruido(c, c.p.agente, carta.ruido);
      },
    },
    maquina: {
      puede: (c) => (c.p.agente.vida >= c.p.agente.vidaMax ? 'vida-llena' : null),
      objetivos: () => NADA,
      aplica(c, carta) { const a = c.p.agente; a.vida = Math.min(a.vidaMax, a.vida + carta.cura); ev(c, 'cura', { vida: a.vida }); },
    },
    descanso: {
      puede: () => null,
      objetivos: () => NADA,
      aplica(c, carta) { c.p.turno.gasto = Math.max(0, c.p.turno.gasto - carta.resta); ev(c, 'descanso', { gasto: c.p.turno.gasto }); },
    },
    agenda: { puede: () => null, objetivos: () => NADA, aplica: (c, carta) => { roba(c, carta.roba); } },
    plano: { puede: () => null, objetivos: () => NADA, aplica(c, carta) { c.p.plano = carta.turnos; ev(c, 'plano', { turnos: carta.turnos }); } },
    carro: {
      puede: () => null,
      objetivos: (c) => ({ clase: 'guardias', lista: pegados(c, (g) => g.estado === 'derribado' && !g.escondido) }),
      aplica(c, carta, o) { guardia(c, o.id).escondido = true; c.p.cuenta.escondidos++; ev(c, 'esconde', { quien: o.id }); },
    },
  };

  // Lo que cuesta una carta a este agente: las de su especialidad, 1 menos.
  function coste(aj, agente, id) {
    const carta = aj.cartas[id], rebaja = carta.cuerpo && aj.agentes[agente.id].descuento === 'cuerpo' ? 1 : 0;
    return Math.max(0, carta.coste - rebaja);
  }

  // ¿El objetivo elegido es uno de los que admite la carta?
  function vale(objetivos, o) {
    if (objetivos.clase === 'nada') return true;
    if (!o) return false;
    return objetivos.lista.some((x) => (objetivos.clase === 'guardias' ? x.id === o.id : x.x === o.x && x.y === o.y));
  }

  S.cartas = Object.freeze({
    EFECTOS, coste, vale, roba, destinos, mueve,
    carta: (aj, id) => ({ id, ...aj.cartas[id] }),
  });
})(SPY);

;
// Fans of Spy · DOMINIO · El orden de los turnos y el final de la planta. Cada guardia y cada cámara lleva su reloj: `listo` es el
// momento en que le vuelve a tocar. El agente gasta coste con sus cartas y, mientras tanto, actúan todos los que tengan su momento
// antes o a la vez (en empate, van primero los demás). «Esperar» (acabar el turno sin jugar cartas) deja actuar a los demás hasta
// que pasa algo que se ve. Aquí está también la nota de C a S y los Clips que da.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const G = S.guardias;

  // Los demás (guardias en pie y cámaras), por orden de a quién le toca antes.
  function otros(p) {
    const lista = [];
    p.guardias.forEach((g, i) => { if (g.estado !== 'derribado') lista.push({ id: g.id, clase: 'guardia', tipo: g.tipo, listo: g.listo, ref: g, orden: i }); });
    p.camaras.forEach((cam, i) => { lista.push({ id: cam.id, clase: 'camara', tipo: 'camara', listo: cam.listo, ref: cam, orden: 100 + i }); });
    return lista.sort((a, b) => a.listo - b.listo || a.orden - b.orden);
  }

  // La nota de la planta: 100 puntos menos las alertas, los guardias derribados que otro encontró y los turnos de más. La S pide cero alertas.
  function nota(aj, planta, p) {
    const N = aj.nota, k = p.cuenta;
    const puntos = Math.max(0, 100 - N.alerta * k.alertas - N.cuerpo * k.cuerposVistos - N.turno * Math.max(0, k.turnos - planta.par));
    let letra = N.cortes.find((corte) => puntos >= corte[1])[0];
    if (letra === 'S' && k.alertas > 0) letra = 'A';
    return { nota: letra, puntos, clips: N.clips[letra] + N.secreto * k.secretos };
  }

  // Se acaba la planta: 'meta' (el agente llega a la puerta, con su nota) o 'caido' (se queda sin vida).
  function termina(c, como) {
    if (c.p.fin) return;
    c.p.fin = como === 'meta' ? { como, ...nota(c.aj, c.planta, c.p) } : { como, nota: null, puntos: 0, clips: 0 };
    c.p.eventos.push({ t: 'fin', ...c.p.fin });
  }

  function actua(c, s) {
    s.ref.listo += s.clase === 'guardia' ? G.turnoGuardia(c, s.ref) : G.turnoCamara(c, s.ref);
    if (c.p.agente.vida <= 0) termina(c, 'caido');
  }

  // Deja actuar a los demás. Normal: todos los que tengan su momento en `hasta` o antes. Esperando: hasta que uno haga algo que
  // se vea (y con él, los que actúan en ese mismo momento), con un tope de turnos ajenos. Devuelve el momento en que le vuelve
  // a tocar al agente.
  function corre(c, hasta, espera) {
    const p = c.p;
    let ahora = p.reloj, n = 0, visto = false;
    for (let s = otros(p)[0]; s && !p.fin; s = otros(p)[0]) {
      if (espera ? ((visto && s.listo > ahora) || n >= c.aj.turno.esperas) : s.listo > hasta) break;
      const antes = p.eventos.length;
      ahora = Math.max(ahora, s.listo); n++;
      actua(c, s);
      visto = visto || p.eventos.length > antes;
    }
    if (!espera) return hasta;
    return n ? ahora : p.reloj + c.aj.turno.minimo;
  }

  // Para la barra de turnos: los demás con lo que les falta (`en`) y en cuánto vuelve a tocarle al agente si acaba ahora el turno
  // habiendo gastado, además, `previsto` (la carta que tiene elegida). vuelve = null es «esperar»: hasta que pase algo.
  function orden(aj, p, previsto = 0) {
    const gasto = p.turno.gasto + previsto, espera = !p.turno.jugadas && !gasto;
    const lista = otros(p).map((s) => ({ id: s.id, clase: s.clase, tipo: s.tipo, estado: s.ref.estado || null, en: Math.max(0, s.listo - p.reloj) }));
    return { lista, vuelve: espera ? null : Math.max(aj.turno.minimo, gasto) };
  }

  S.turnos = Object.freeze({ otros, corre, orden, nota, termina });
})(SPY);

;
// Fans of Spy · DOMINIO · La partida de una planta: crearla, jugar una carta por su efecto, gastar una carta para andar y acabar
// el turno. La partida es un objeto de datos sencillo (se puede copiar con JSON para rebobinar el tutorial o guardarla). Cada
// operación valida antes de tocar nada, devuelve SPY.ok({ eventos }) o SPY.error('codigo') y deja en p.eventos, en orden, todo lo
// que ha pasado para que la pantalla lo anime. El contexto `c` = { aj, planta, p, azar } se hace con SPY.partida.contexto.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const R = S.rejilla, G = S.guardias, C = S.cartas, T = S.turnos;
  const ev = (c, t, datos) => { c.p.eventos.push({ t, ...datos }); };

  function guardiaNuevo(aj, d) {
    const ruta = d.ruta ? d.ruta.map((r) => ({ x: r[0], y: r[1] })) : null, dir = R.NOMBRES[d.dir];
    return { id: d.id, tipo: d.tipo, x: d.x, y: d.y, dir, estado: 'tranquilo', vida: aj.guardias[d.tipo].vida, listo: d.listo,
      ruta, iRuta: ruta ? d.hacia || 0 : 0, sentido: 1, ciclo: !!d.ciclo, puesto: { x: d.x, y: d.y, dir },
      objetivo: null, mirar: 0, bebe: 0, vuelta: null, escondido: false, visto: false };
  }
  const camaraNueva = (d) => ({ id: d.id, x: d.x, y: d.y, dirs: d.dirs.map((n) => R.NOMBRES[n]), i: 0, listo: d.listo });

  const contexto = (aj, plantas, p, azar) => ({ aj, planta: S.planta.de(plantas, p.nivel), p, azar });

  // Una partida nueva en la planta `id`. opc: { azar (obligatorio), agente, mazo (lista de cartas), barajar (false = en su orden), mano }.
  function nueva(aj, plantas, id, opc) {
    const agente = opc.agente || 'bunny', A = aj.agentes[agente], mazo = opc.mazo || aj.mazos[agente];
    if (!plantas[id]) return S.error('sin-planta');
    if (!A || !mazo) return S.error('sin-agente');
    if (mazo.some((carta) => !aj.cartas[carta])) return S.error('carta-desconocida');
    const planta = S.planta.de(plantas, id), d = planta.datos;
    const p = {
      nivel: id,
      agente: { id: agente, x: planta.salida.x, y: planta.salida.y, dir: 0, vida: A.vida, vidaMax: A.vida, oculto: false },
      guardias: (d.guardias || []).map((g) => guardiaNuevo(aj, g)),
      camaras: (d.camaras || []).map(camaraNueva),
      objetos: [], secretos: planta.secretos.map((s) => ({ x: s.x, y: s.y, hecho: false })),
      baraja: S.baraja.nueva(mazo, opc.barajar === false ? null : opc.azar),
      reloj: 0, turno: { n: 1, gasto: 0, jugadas: 0 }, plano: 0,
      alerta: { activa: false, turnos: 0, visto: null },
      cuenta: { turnos: 0, alertas: 0, derribos: 0, escondidos: 0, cuerposVistos: 0, cartas: 0, secretos: 0 },
      fin: null, eventos: [],
    };
    S.baraja.roba(p.baraja, opc.mano || aj.turno.manoInicial, aj.turno.mano, opc.azar);
    return S.ok(p);
  }

  // ¿Se puede jugar ahora la carta del hueco `i`? null o el código de por qué no.
  function previo(c, i) {
    if (c.p.fin) return 'fin';
    if (!c.p.baraja.mano[i]) return 'sin-carta';
    if (c.p.turno.jugadas >= c.aj.turno.cartas) return 'tope-cartas';
    return null;
  }

  // Lo que se puede hacer con la carta del hueco `i`, para que la pantalla lo enseñe antes de jugarla: su coste para este agente,
  // si vale por su efecto (y con qué objetivos) y a dónde se puede andar gastándola.
  function opciones(c, i) {
    const mal = previo(c, i), id = c.p.baraja.mano[i];
    if (!id) return S.error(mal);
    const carta = C.carta(c.aj, id), efecto = C.EFECTOS[id], no = mal || efecto.puede(c);
    const objetivos = no ? { clase: 'nada', lista: [] } : efecto.objetivos(c, carta);
    const vacio = !no && objetivos.clase !== 'nada' && !objetivos.lista.length;
    return S.ok({
      id, carta, coste: C.coste(c.aj, c.p.agente, id), puede: no || (vacio ? 'sin-objetivo' : null), objetivos,
      andar: { coste: c.aj.turno.andar.coste, puede: mal, objetivos: mal ? { clase: 'celdas', lista: [] } : C.destinos(c, c.aj.turno.andar.pasos) },
    });
  }

  // Tras una carta: cuenta la jugada y mira si el agente ha llegado a la puerta.
  function cierra(c, coste) {
    const p = c.p;
    p.turno.gasto += coste; p.turno.jugadas++; p.cuenta.cartas++;
    if (R.igual(p.agente, c.planta.meta)) { p.cuenta.turnos++; T.termina(c, 'meta'); }
    return S.ok({ eventos: p.eventos });
  }

  // Juega la carta del hueco `i` por su efecto, sobre `objetivo` ({ x, y } o { id } de un guardia) si lo pide.
  function juega(c, i, objetivo) {
    const r = opciones(c, i);
    if (!r.ok) return r;
    const o = r.valor;
    if (o.puede) return S.error(o.puede);
    if (!C.vale(o.objetivos, objetivo)) return S.error('objetivo');
    c.p.eventos = [];
    S.baraja.gasta(c.p.baraja, i);
    ev(c, 'carta', { id: o.id, coste: o.coste, hueco: i });
    C.EFECTOS[o.id].aplica(c, o.carta, objetivo);
    return cierra(c, o.coste);
  }

  // Gasta la carta del hueco `i` para andar hasta `destino` (cualquier carta vale: 3 casillas por 1 de coste, con un poco de ruido).
  function anda(c, i, destino) {
    const r = opciones(c, i);
    if (!r.ok) return r;
    const o = r.valor, A = c.aj.turno.andar;
    if (o.andar.puede) return S.error(o.andar.puede);
    if (!C.vale(o.andar.objetivos, destino)) return S.error('objetivo');
    c.p.eventos = [];
    S.baraja.gasta(c.p.baraja, i);
    ev(c, 'carta', { id: o.id, coste: A.coste, hueco: i, andar: true });
    C.mueve(c, destino, A.pasos, A.ruido, 'andar');
    return cierra(c, A.coste);
  }

  // La cuenta atrás de la alerta: baja cada turno que el agente acaba sin que nadie lo vea; si lo ven, vuelve a empezar.
  function cuentaAtras(c) {
    const al = c.p.alerta;
    if (!al.activa) return;
    if (G.vistoAhora(c)) { al.turnos = c.aj.alerta.turnos; return; }
    al.turnos--;
    ev(c, 'cuenta', { turnos: al.turnos });
    if (al.turnos <= 0) G.calma(c);
  }

  // Empieza el turno del agente: roba (si hay que rebarajar, ya empieza con ese coste encima).
  function empieza(c) {
    const p = c.p;
    p.turno = { n: p.turno.n + 1, gasto: 0, jugadas: 0 };
    if (p.plano > 0) p.plano--;
    ev(c, 'turno', { n: p.turno.n });
    C.roba(c, c.aj.turno.roba);
  }

  // Acaba el turno del agente: pasa el tiempo de lo que ha gastado y actúan los demás. Sin cartas jugadas es «esperar».
  function acaba(c) {
    const p = c.p;
    if (p.fin) return S.error('fin');
    p.eventos = [];
    const espera = !p.turno.jugadas && !p.turno.gasto, coste = espera ? 0 : Math.max(c.aj.turno.minimo, p.turno.gasto);
    p.cuenta.turnos++;
    ev(c, 'pasa', { coste, espera });
    cuentaAtras(c);
    p.reloj = T.corre(c, p.reloj + coste, espera);
    if (!p.fin) empieza(c);
    return S.ok({ eventos: p.eventos });
  }

  S.partida = Object.freeze({ nueva, contexto, opciones, juega, anda, acaba });
})(SPY);

;
// Fans of Spy · DOMINIO · La previsión: lo que la pantalla enseña ANTES de confirmar un movimiento, sin cambiar la partida.
// El camino hasta una casilla, en qué casillas del camino lo vería alguien (ahora mismo, sin contar lo que se muevan después)
// y qué guardias oirían el ruido al llegar. Así pisar un cono es siempre una decisión y no una sorpresa.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const R = S.rejilla, G = S.guardias, C = S.cartas;
  const ATENTOS = ['tranquilo', 'vuelve', 'sospecha', 'mira'];

  // Los guardias que oirían un ruido de `radio` casillas hecho en `celda`.
  const oyen = (c, celda, radio) => (radio > 0 ? c.p.guardias.filter((g) => ATENTOS.includes(g.estado) && R.cheb(g, celda) <= radio).map((g) => g.id) : []);

  // El camino del agente hasta `destino` andando como mucho `pasos` casillas. null si no llega.
  function camino(c, destino, pasos, radio) {
    const lista = R.camino(R.alcance(pisable(c), c.p.agente, pasos), destino);
    if (!lista || !lista.length) return null;
    const pasosVistos = lista.map((q) => ({ x: q.x, y: q.y, ven: G.quienVe(c, q) }));
    return { camino: pasosVistos, teVen: pasosVistos.some((q) => q.ven.length > 0), oyen: oyen(c, destino, radio) };
  }
  const pisable = (c) => (x, y) => c.planta.pisaAgente(x, y) && !c.p.guardias.some((g) => g.estado !== 'derribado' && g.x === x && g.y === y);

  // Todo lo que ve cada vigía ahora mismo, para pintar los conos: [{ id, clase, estado, celdas }].
  function conos(c) {
    const estado = (id) => (c.p.guardias.find((g) => g.id === id) || {}).estado || 'tranquilo';
    return G.vigias(c).map((v) => ({ id: v.id, clase: v.clase, estado: v.clase === 'camara' ? 'camara' : estado(v.id), celdas: S.vision.celdas(c.planta, v.ojos) }));
  }

  S.prevision = Object.freeze({ camino, oyen, conos, destinos: C.destinos });
})(SPY);

;
// Fans of Spy · LAS PLANTAS: los mapas del prototipo, solo datos. Cada planta es un mapa de texto (leyenda en dominio/planta.js),
// sus guardias (tipo, casilla, hacia dónde miran, ruta y `listo`: cuándo actúan por primera vez), sus cámaras (las direcciones
// por las que van girando) y su par de turnos para la nota. `guia` es el mazo preparado y el guion del tutorial (aplicacion/guia.js).
// x crece hacia la derecha e y hacia abajo; el agente entra por abajo (S) y la puerta (M) está arriba.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
SPY.PLANTAS = SPY.congela({
  // Planta 1, el parking (decisión 47 del diseño): enseña a moverse y a esconderse. 7 x 9 casillas.
  parking: {
    nombre: 'Planta 1 · Parking', par: 14,
    mapa: [
      '###M###',
      '......K',
      'CC..CC.',
      '.......',
      'CC..CX.',
      '.......',
      '..===GG',
      'C...CC.',
      '...S...',
    ],
    guardias: [
      { id: 'vigilante', tipo: 'vigilante', x: 5, y: 6, dir: 'O', listo: 2 },
      { id: 'becario', tipo: 'becario', x: 2, y: 3, dir: 'E', ruta: [[0, 3], [6, 3]], hacia: 1, listo: 2, patinete: true },
    ],
    camaras: [{ id: 'camara', x: 6, y: 1, dirs: ['O', 'S'], listo: 3 }],
  },
  // Misión de prueba: el mismo parking en el turno de noche, más grande y con todas las reglas. 9 x 12 casillas.
  // Abajo, la garita vigila el hueco de la derecha de la barrera; en medio, un Becario da vueltas a la manzana de coches y otro
  // recorre el pasillo de arriba; las dos cámaras miran a la vez la fila de la puerta y, después, los pasillos de los lados.
  prueba: {
    nombre: 'Misión de prueba · Turno de noche', par: 16,
    mapa: [
      '####M####',
      'K.......K',
      '.CC.P.CC.',
      '.........',
      '.CC.P.CX.',
      '.........',
      '.CC.C.CC.',
      '.........',
      'C.=GG=.CC',
      '.........',
      '.C.....C.',
      '....S....',
    ],
    guardias: [
      { id: 'vigilante', tipo: 'vigilante', x: 4, y: 8, dir: 'E', listo: 3 },
      { id: 'ronda', tipo: 'becario', x: 0, y: 5, dir: 'E', ruta: [[0, 5], [8, 5], [8, 7], [0, 7]], hacia: 1, ciclo: true, listo: 2, patinete: true },
      { id: 'pasillo', tipo: 'becario', x: 6, y: 3, dir: 'O', ruta: [[0, 3], [8, 3]], hacia: 0, listo: 1, patinete: true },
    ],
    camaras: [
      { id: 'camara-1', x: 0, y: 1, dirs: ['E', 'S'], listo: 3 },
      { id: 'camara-2', x: 8, y: 1, dirs: ['O', 'S'], listo: 3 },
    ],
  },
});

;
// Fans of Spy · APLICACIÓN · La guía del tutorial del parking: el mazo preparado (siempre sale la carta que toca) y el guion de
// Lola. Cada paso dice lo que cuenta Lola por radio y lo ÚNICO que se puede hacer en ese paso: seguir, jugar una carta concreta
// (a veces en una casilla concreta), gastar una carta para andar o acabar el turno. El último paso es libre: el jugador acaba la
// planta por su cuenta y, si lo ven, la partida rebobina al principio de ese paso. La guía no toca la partida: solo dice sí o no.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const MAZO = ['puntillas', 'golpe', 'caja', 'carrera', 'agenda', 'puntillas', 'puntillas', 'cafe', 'puntillas', 'carrera',
    'puntillas', 'golpe', 'caja', 'puntillas', 'agenda', 'puntillas', 'cafe', 'puntillas', 'carrera', 'puntillas'];

  const PASOS = [
    { id: 'gafas', pide: { que: 'seguir' },
      lola: 'Soy Lola. Ponte estas gafas: con ellas ves lo que mira cada guardia. Lo azul es lo que vigila el de la garita.' },
    { id: 'puntillas', pide: { que: 'carta', cartas: ['puntillas'], en: { x: 5, y: 8 } },
      lola: 'Los coches tapan la vista. Toca «Paso de puntillas» y ponte detrás de ese coche.' },
    { id: 'golpe', pide: { que: 'carta', cartas: ['golpe'] },
      lola: 'El vigilante no quita ojo del hueco de la barrera. Juega «Golpe en la pared» para que venga a mirar aquí.' },
    { id: 'acaba-1', pide: { que: 'acabar' },
      lola: 'Está en amarillo: sospecha. Ya has jugado 2 cartas, el tope del turno. Pulsa «Acabar turno» y mira cómo se mueven ellos.' },
    { id: 'andar', pide: { que: 'andar', cartas: ['carrera', 'agenda'], en: { x: 2, y: 8 } },
      lola: 'Ha salido de la garita. Cualquier carta vale también para andar 3 casillas: toca la «Agenda» o la «Carrera», elige «Andar» y ve hasta la marca.' },
    { id: 'hueco', pide: { que: 'carta', cartas: ['puntillas'], en: { x: 1, y: 6 } },
      lola: 'Ahora, de puntillas, cruza por el hueco de la barrera.' },
    { id: 'acaba-2', pide: { que: 'acabar' },
      lola: 'Dentro. Acaba el turno.' },
    { id: 'pasillo', pide: { que: 'carta', cartas: ['puntillas'], en: { x: 2, y: 4 } },
      lola: 'Arriba patrulla un Becario en patinete. Sube de puntillas hasta ese hueco entre los coches.' },
    { id: 'caja', pide: { que: 'carta', cartas: ['caja'] },
      lola: 'Viene hacia aquí. Juega «Caja de mudanza»: dentro y quieto, no te ve.' },
    { id: 'acaba-3', pide: { que: 'acabar' },
      lola: 'Quieto ahí. Acaba el turno y deja que pase.' },
    { id: 'libre', pide: { que: 'libre' },
      lola: 'Ha pasado de largo. Ahora tú: sal por detrás de él, espera a que la cámara mire a otro lado y llega a la puerta verde. Si te ven, rebobino.' },
  ];
  const REBOBINA = 'Te han visto. No pasa nada: rebobino. Mira bien los conos antes de moverte.';
  const FINAL = 'Planta superada. Sabía que podía contar contigo. Arriba nos esperan las oficinas.';
  const igual = (a, b) => !!a && !!b && a.x === b.x && a.y === b.y;

  // Una guía nueva: { i } = el paso por el que va.
  const nueva = () => ({ i: 0 });
  const paso = (g) => PASOS[g.i] || null;

  // ¿Deja la guía hacer esta acción? accion = { que: 'seguir' | 'carta' | 'andar' | 'acabar', carta, objetivo }. null = sí.
  function permite(g, accion) {
    const p = paso(g);
    if (!p || p.pide.que === 'libre') return accion.que === 'seguir' ? 'no-toca' : null;
    if (p.pide.que !== accion.que) return 'no-toca';
    if (p.pide.cartas && !p.pide.cartas.includes(accion.carta)) return 'otra-carta';
    if (p.pide.en && !igual(p.pide.en, accion.objetivo)) return 'otra-casilla';
    return null;
  }
  // Lo que la pantalla tiene que señalar en este paso: qué cartas valen, para qué (efecto o andar), la casilla y si toca acabar.
  function senala(g) {
    const p = paso(g);
    if (!p || p.pide.que === 'libre') return null;
    return { que: p.pide.que, cartas: p.pide.cartas || null, en: p.pide.en || null };
  }
  // Tras una acción permitida: pasa al siguiente paso (el paso libre no avanza: dura hasta el final de la planta).
  function avanza(g) {
    const p = paso(g);
    if (p && p.pide.que !== 'libre') g.i++;
    return g;
  }

  S.guia = Object.freeze({ MAZO: Object.freeze(MAZO), PASOS: S.congela(PASOS), REBOBINA, FINAL, nueva, paso, permite, senala, avanza, libre: (g) => !!paso(g) && paso(g).pide.que === 'libre' });
})(SPY);

;
// Fans of Spy · APLICACIÓN · Los casos de uso: lo que el jugador puede hacer, uno por función. Empezar una planta (guiada por
// Lola o libre), jugar una carta, gastarla para andar, acabar el turno y seguir el guion. Cada caso pregunta a la guía si toca,
// llama al dominio y devuelve SPY.ok({ eventos, rebobina, fin }) o SPY.error('codigo'). En el tutorial, si salta la alarma, la
// partida vuelve a la foto del último paso (Lola rebobina). Es lo único que toca el almacén (el progreso: tutorial hecho, notas
// y Clips). Se monta en principal.js con sus puertos: { aj, plantas, azar, almacen: { carga(), guarda(progreso) } }.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
SPY.creaCasos = function ({ aj, plantas, azar, almacen }) {
  const S = SPY, P = S.partida, GU = S.guia, NOTAS = 'CBAS';
  const guardado = almacen.carga() || {};
  const prog = { tutorial: !!guardado.tutorial, notas: { ...(guardado.notas || {}) }, clips: Number(guardado.clips) || 0 };
  let c = null, guia = null, foto = null, nivel = null;

  const retrata = () => { foto = JSON.stringify({ p: c.p, guia }); };
  function rebobina() {
    const d = JSON.parse(foto);
    c = P.contexto(aj, plantas, d.p, azar); guia = d.guia;
  }

  // Empieza la planta `id`. Guiada: con el mazo preparado y el guion de Lola. Libre: con el mazo del agente, barajado.
  function empieza(id, guiada) {
    const r = P.nueva(aj, plantas, id, guiada ? { azar, mazo: GU.MAZO, barajar: false } : { azar });
    if (!r.ok) return r;
    nivel = id; c = P.contexto(aj, plantas, r.valor, azar);
    guia = guiada ? GU.nueva() : null; foto = null;
    if (guia) retrata();
    return S.ok(c.p);
  }

  // Al llegar a la puerta: suma los Clips y se queda con la mejor nota de la planta.
  function apunta(fin) {
    if (fin.como !== 'meta') return;
    prog.clips += fin.clips;
    if (NOTAS.indexOf(fin.nota) > NOTAS.indexOf(prog.notas[nivel] || '')) prog.notas[nivel] = fin.nota;
    if (guia) prog.tutorial = true;
    almacen.guarda(prog);
  }

  // Lo que pasa tras una acción que ha salido bien: en el tutorial, rebobinar si lo han visto o pasar al paso siguiente.
  function despues(eventos) {
    if (guia && eventos.some((e) => e.t === 'alerta')) { rebobina(); return { eventos, rebobina: true, fin: null }; }
    const fin = c.p.fin;
    if (fin) apunta(fin);
    if (guia && !GU.libre(guia)) { GU.avanza(guia); retrata(); }
    return { eventos, rebobina: false, fin };
  }

  // Una acción del jugador: la guía dice si toca, el dominio la hace y `despues` saca las consecuencias.
  function accion(que, i, objetivo, hace) {
    if (!c) return S.error('sin-partida');
    const no = guia ? GU.permite(guia, { que, carta: i === null ? null : c.p.baraja.mano[i], objetivo }) : null;
    if (no) return S.error(no);
    const r = hace();
    return r.ok ? S.ok(despues(r.valor.eventos)) : r;
  }

  return Object.freeze({
    empieza,
    sigue: () => accion('seguir', null, null, () => S.ok({ eventos: [] })),
    juega: (i, objetivo) => accion('carta', i, objetivo, () => P.juega(c, i, objetivo)),
    anda: (i, destino) => accion('andar', i, destino, () => P.anda(c, i, destino)),
    acaba: () => accion('acabar', null, null, () => P.acaba(c)),
    opciones: (i) => (c ? P.opciones(c, i) : S.error('sin-partida')),
    prevision: (destino, pasos, radio) => S.prevision.camino(c, destino, pasos, radio),
    oyen: (radio) => S.prevision.oyen(c, c.p.agente, radio),
    conos: () => S.prevision.conos(c),
    orden: (previsto) => S.turnos.orden(aj, c.p, previsto),
    paso: () => (guia ? GU.paso(guia) : null),
    senala: () => (guia ? GU.senala(guia) : null),
    guiada: () => !!guia,
    progreso: () => ({ ...prog, notas: { ...prog.notas } }),
    get p() { return c ? c.p : null; },
    get planta() { return c ? c.planta : null; },
    get nivel() { return nivel; },
  });
};

;
// Fans of Spy · ADAPTADORES · Motor de dibujo 3D (WebGL, sin librerías; ADR 135): matrices, el programa que pinta las mallas con
// sombreado de cómic (la luz en tres escalones), el contorno negro (cada malla se pinta otra vez un poco hinchada y del revés),
// la penumbra del parking con los charcos de luz de sus focos y la niebla del fondo; y un lote para lo translúcido que cambia en
// cada imagen (conos de visión, casillas marcadas, ondas de ruido, sombras). Cada vértice de malla lleva 13 números: posición (3),
// normal (3), color (3), brillo propio (1) y la dirección hacia la que se hincha el contorno (3); las mallas con textura de los
// .glb (texturas.js) llevan además su UV (2) y se pintan con un segundo programa hecho de la misma plantilla.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const GL = S.gl = { gl: null, W: 1, H: 1, POR_VERTICE: 13 };
  let gl = null, PT = null, PX = null, PL = null, bufLote = null;   // PT: mallas de color; PX: mallas con textura; PL: el lote
  const LOTE = { v: new Float32Array(7 * 9000), n: 0 };

  // ---------- matrices 4x4, por columnas (como las quiere WebGL) ----------
  const M = GL.M = {
    ident: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
    mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      return o;
    },
    une: (...ms) => ms.reduce((a, b) => M.mul(a, b)),
    traslada(x, y, z) { const o = M.ident(); o[12] = x; o[13] = y; o[14] = z; return o; },
    escala(x, y, z) { const o = M.ident(); o[0] = x; o[5] = y; o[10] = z; return o; },
    rotaX(a) { const o = M.ident(), c = Math.cos(a), s = Math.sin(a); o[5] = c; o[6] = s; o[9] = -s; o[10] = c; return o; },
    rotaY(a) { const o = M.ident(), c = Math.cos(a), s = Math.sin(a); o[0] = c; o[2] = -s; o[8] = s; o[10] = c; return o; },
    rotaZ(a) { const o = M.ident(), c = Math.cos(a), s = Math.sin(a); o[0] = c; o[1] = s; o[4] = -s; o[5] = c; return o; },
    perspectiva(fov, aspecto, cerca, lejos) {
      const f = 1 / Math.tan(fov / 2), o = new Float32Array(16);
      o[0] = f / aspecto; o[5] = f; o[10] = (lejos + cerca) / (cerca - lejos); o[11] = -1; o[14] = 2 * lejos * cerca / (cerca - lejos);
      return o;
    },
    mira(ojo, centro) {
      const z = norma([ojo[0] - centro[0], ojo[1] - centro[1], ojo[2] - centro[2]]), x = norma(cruz([0, 1, 0], z)), y = cruz(z, x);
      return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -punto3(x, ojo), -punto3(y, ojo), -punto3(z, ojo), 1]);
    },
    // El punto (x, y, z, 1) pasado por la matriz: [x, y, z, w].
    punto(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]]; },
    invierte,
  };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const punto3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norma = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  GL.V = { cruz, punto3, norma };

  // La inversa de una matriz 4x4 (por cofactores). Sirve para pasar de un toque en la pantalla a un punto del suelo.
  function invierte(m) {
    const a = m, o = new Float32Array(16);
    const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5];
    const b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6], b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12];
    const b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
    const det = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
    o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * det; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * det;
    o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * det; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * det;
    o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * det; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * det;
    o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * det; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * det;
    o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * det; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * det;
    o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * det; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * det;
    o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * det; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * det;
    o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * det; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * det;
    return o;
  }

  // ---------- los programas ----------
  // Las mallas con textura (los .glb de Yoshi, texturas.js) usan un segundo programa en vez de ampliar el de siempre: así las
  // mallas viejas siguen con el sombreador de antes, letra por letra, sin textura blanca ni atributo fijo; y el texto de los dos
  // sale de la misma plantilla (textoMalla), así que la luz de cómic, los focos, la niebla y el contorno no se copian.
  function textoMalla(conTextura) {
    const t = (trozo) => (conTextura ? trozo : '');
    const vs = `
    attribute vec3 aPos, aNor, aCol, aCon; attribute float aEmi;${t(' attribute vec2 aUV; varying vec2 vUV;')}
    uniform mat4 uVP, uM; uniform mediump float uGrosor;   // mediump: la misma precisión que en el otro sombreador, que también lo usa
    varying vec3 vNor, vCol, vPos; varying float vEmi;
    void main() {
      vec4 w = uM * vec4(aPos, 1.0);
      vec3 k = mat3(uM) * aCon;
      if (uGrosor > 0.0 && dot(k, k) > 0.0001) w.xyz += normalize(k) * uGrosor;
      vPos = w.xyz; vNor = mat3(uM) * aNor; vCol = aCol; vEmi = aEmi;${t(' vUV = aUV;')}
      gl_Position = uVP * w;
    }`;
    const fs = `
    precision mediump float;
    uniform vec3 uLuz, uAmbiente, uNiebla, uOjo; uniform vec2 uNieblaD; uniform vec4 uFocos[6], uTinte; uniform float uGrosor;   // uTinte.a = luz propia: lo que destaca un personaje en la penumbra
    varying vec3 vNor, vCol, vPos; varying float vEmi;${t(' varying vec2 vUV; uniform sampler2D uTex;')}
    void main() {
      float lejos = clamp((distance(vPos, uOjo) - uNieblaD.x) / (uNieblaD.y - uNieblaD.x), 0.0, 1.0);
      if (uGrosor > 0.0) { gl_FragColor = vec4(mix(vec3(0.02, 0.02, 0.05), uNiebla, lejos), 1.0); return; }
      float d = dot(normalize(vNor), uLuz);
      float escalon = d > 0.4 ? 1.0 : (d > -0.1 ? 0.76 : 0.55);
      float foco = 0.0;
      for (int i = 0; i < 6; i++) {
        float q = 1.0 - clamp(distance(vPos.xz, uFocos[i].xz) / max(uFocos[i].w, 0.001), 0.0, 1.0);
        foco = max(foco, q * q * (3.0 - 2.0 * q));
      }
      vec3 base = vCol * uTinte.rgb${t(' * texture2D(uTex, vUV).rgb')};
      vec3 c = base * escalon * mix(uAmbiente, vec3(1.0, 0.98, 0.92), max(foco, uTinte.a));
      c = mix(c, base, vEmi);
      gl_FragColor = vec4(mix(c, uNiebla, lejos * (1.0 - vEmi * 0.5)), 1.0);
    }`;
    return { vs, fs };
  }
  const VS_LOTE = `
    attribute vec3 aPos; attribute vec4 aCol; uniform mat4 uVP; varying vec4 vCol;
    void main() { vCol = aCol; gl_Position = uVP * vec4(aPos, 1.0); }`;
  const FS_LOTE = `
    precision mediump float; varying vec4 vCol;
    void main() { gl_FragColor = vCol; }`;

  function sombreador(tipo, texto) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, texto); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Spy: sombreador: ' + gl.getShaderInfoLog(s));
    return s;
  }
  function programa(vs, fs, atributos, uniformes) {
    const p = gl.createProgram();
    gl.attachShader(p, sombreador(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sombreador(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Spy: programa: ' + gl.getProgramInfoLog(p));
    const a = {}, u = {};
    for (const n of atributos) a[n] = gl.getAttribLocation(p, n);
    for (const n of uniformes) u[n] = gl.getUniformLocation(p, n);
    return { p, a, u };
  }

  // Arranca WebGL en el lienzo. false si el navegador no tiene 3D.
  GL.iniciar = function (lienzo) {
    gl = lienzo.getContext('webgl', { antialias: true, alpha: false }) || lienzo.getContext('experimental-webgl');
    if (!gl) return false;
    GL.gl = gl; GL.lienzo = lienzo;
    const atributos = ['aPos', 'aNor', 'aCol', 'aEmi', 'aCon'], uniformes = ['uVP', 'uM', 'uGrosor', 'uLuz', 'uAmbiente', 'uNiebla', 'uOjo', 'uNieblaD', 'uFocos', 'uTinte'];
    const color = textoMalla(false), textura = textoMalla(true);
    PT = programa(color.vs, color.fs, atributos, uniformes);
    PX = programa(textura.vs, textura.fs, [...atributos, 'aUV'], [...uniformes, 'uTex']);
    gl.useProgram(PX.p); gl.uniform1i(PX.u.uTex, 0);   // la textura de la malla va siempre en la unidad 0
    PL = programa(VS_LOTE, FS_LOTE, ['aPos', 'aCol'], ['uVP']);
    bufLote = gl.createBuffer();
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    return true;
  };

  GL.medida = function (ancho, alto) {
    GL.W = Math.max(1, Math.floor(ancho)); GL.H = Math.max(1, Math.floor(alto));
    GL.lienzo.width = GL.W; GL.lienzo.height = GL.H;
  };

  // Una malla fija a partir de sus números (13 por vértice).
  GL.malla = function (datos) {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, datos instanceof Float32Array ? datos : new Float32Array(datos), gl.STATIC_DRAW);
    return { buf, n: datos.length / GL.POR_VERTICE };
  };

  // Empieza una imagen: borra y deja puestas la cámara y las luces. luz = { vp, ojo, dir, ambiente, niebla, nieblaD, focos (24 números) }.
  GL.empieza = function (luz) {
    gl.viewport(0, 0, GL.W, GL.H);
    gl.clearColor(luz.niebla[0], luz.niebla[1], luz.niebla[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const P of [PX, PT]) {   // las luces en los dos programas de mallas; acaba con el de siempre puesto
      gl.useProgram(P.p);
      gl.uniformMatrix4fv(P.u.uVP, false, luz.vp);
      gl.uniform3fv(P.u.uLuz, luz.dir); gl.uniform3fv(P.u.uAmbiente, luz.ambiente); gl.uniform3fv(P.u.uNiebla, luz.niebla);
      gl.uniform3fv(P.u.uOjo, luz.ojo); gl.uniform2fv(P.u.uNieblaD, luz.nieblaD); gl.uniform4fv(P.u.uFocos, luz.focos);
    }
    GL.vp = luz.vp; GL.grosor = luz.grosor;
    LOTE.n = 0;
  };

  const BLANCO = new Float32Array([1, 1, 1, 0]);
  // Apunta los atributos del programa P al buffer de la malla (13 números por vértice; 15 con UV en las de textura).
  function apunta(m, P) {
    const B = (m.porVertice || GL.POR_VERTICE) * 4, a = P.a;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
    gl.enableVertexAttribArray(a.aPos); gl.vertexAttribPointer(a.aPos, 3, gl.FLOAT, false, B, 0);
    gl.enableVertexAttribArray(a.aNor); gl.vertexAttribPointer(a.aNor, 3, gl.FLOAT, false, B, 12);
    gl.enableVertexAttribArray(a.aCol); gl.vertexAttribPointer(a.aCol, 3, gl.FLOAT, false, B, 24);
    gl.enableVertexAttribArray(a.aEmi); gl.vertexAttribPointer(a.aEmi, 1, gl.FLOAT, false, B, 36);
    gl.enableVertexAttribArray(a.aCon); gl.vertexAttribPointer(a.aCon, 3, gl.FLOAT, false, B, 40);
    if (!m.textura) return;
    gl.enableVertexAttribArray(a.aUV); gl.vertexAttribPointer(a.aUV, 2, gl.FLOAT, false, B, 52);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.bufIndices);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.textura);
  }
  // Los triángulos de la malla: por índices las de textura, seguidos las de siempre.
  function dibuja(m) {
    if (m.bufIndices) gl.drawElements(gl.TRIANGLES, m.n, m.tipoIndice, 0);
    else gl.drawArrays(gl.TRIANGLES, 0, m.n);
  }
  // Pinta una malla con su matriz: primero de color y luego su contorno. tinte = [r, g, b, luz propia]: los tres primeros
  // multiplican el color (los ojos de un guardia) y el cuarto, de 0 a 1, lo saca de la penumbra (los personajes).
  // Vale igual para las mallas de siempre y para las de textura (GL.mallaGlb): cada una con su programa.
  GL.pinta = function (m, modelo, tinte, sinContorno) {
    const P = m.textura ? PX : PT;
    gl.useProgram(P.p);
    apunta(m, P);
    gl.uniformMatrix4fv(P.u.uM, false, modelo);
    gl.uniform4fv(P.u.uTinte, tinte || BLANCO);
    gl.uniform1f(P.u.uGrosor, 0);
    gl.cullFace(gl.BACK);
    dibuja(m);
    if (!sinContorno) {
      gl.uniform1f(P.u.uGrosor, GL.grosor);
      gl.cullFace(gl.FRONT);
      dibuja(m);
      gl.cullFace(gl.BACK);
    }
    if (m.textura) gl.disableVertexAttribArray(P.a.aUV);   // que el atributo de la UV no se quede encendido para los otros programas
  };

  // ---------- el lote de lo translúcido ----------
  // Un triángulo de un color [r, g, b, a] (a, b y c son puntos [x, y, z]).
  GL.tri = function (a, b, c, color, colorB, colorC) {
    if (LOTE.n + 3 > LOTE.v.length / 7) return;
    const colores = [color, colorB || color, colorC || color];
    [a, b, c].forEach((p, i) => { LOTE.v.set(p, LOTE.n * 7); LOTE.v.set(colores[i], LOTE.n * 7 + 3); LOTE.n++; });
  };
  // Un haz de luz de pie sobre (x, z): dos láminas cruzadas que se desvanecen hacia arriba (la meta, la casilla que señala Lola).
  GL.haz = function (x, z, ancho, alto, color) {
    const fin = [color[0], color[1], color[2], 0];
    for (const [dx, dz] of [[ancho, 0], [0, ancho]]) {
      const a = [x - dx, 0.02, z - dz], b = [x + dx, 0.02, z + dz], c = [x + dx, alto, z + dz], d = [x - dx, alto, z - dz];
      GL.tri(a, b, c, color, color, fin); GL.tri(a, c, d, color, fin, fin);
    }
  };
  // Un rectángulo tumbado en el suelo, a la altura `y`.
  GL.suelo = function (x0, z0, x1, z1, y, color) {
    GL.tri([x0, y, z0], [x0, y, z1], [x1, y, z1], color); GL.tri([x0, y, z0], [x1, y, z1], [x1, y, z0], color);
  };
  // Un anillo en el suelo entre dos radios (con r0 = 0 es un disco).
  GL.anillo = function (cx, cz, r0, r1, y, color, lados = 28) {
    for (let i = 0; i < lados; i++) {
      const a = i / lados * Math.PI * 2, b = (i + 1) / lados * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      GL.tri([cx + ca * r0, y, cz + sa * r0], [cx + cb * r1, y, cz + sb * r1], [cx + ca * r1, y, cz + sa * r1], color);
      if (r0 > 0) GL.tri([cx + ca * r0, y, cz + sa * r0], [cx + cb * r0, y, cz + sb * r0], [cx + cb * r1, y, cz + sb * r1], color);
    }
  };
  // Pinta lo acumulado en el lote, mezclado encima de lo demás (no escribe profundidad: no se tapan entre ellos).
  GL.pintaLote = function () {
    if (!LOTE.n) return;
    gl.useProgram(PL.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufLote);
    gl.bufferData(gl.ARRAY_BUFFER, LOTE.v.subarray(0, LOTE.n * 7), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(PL.a.aPos); gl.vertexAttribPointer(PL.a.aPos, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(PL.a.aCol); gl.vertexAttribPointer(PL.a.aCol, 4, gl.FLOAT, false, 28, 12);
    gl.uniformMatrix4fv(PL.u.uVP, false, GL.vp);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false); gl.disable(gl.CULL_FACE);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -2);   // lo pintado en el suelo queda un pelo por delante, para que no parpadee
    gl.drawArrays(gl.TRIANGLES, 0, LOTE.n);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND);
    LOTE.n = 0;
  };
})(SPY);

;
// Fans of Spy · ADAPTADORES · Lector de archivos .glb (glTF 2.0 binario) en JavaScript puro, sin librerías. Recibe el ArrayBuffer
// y devuelve la primera primitiva del primer mesh: posiciones, normales (calculadas si faltan), uv, índices, la imagen de color
// (bytes y tipo, sin decodificar) y la caja que lo contiene. Sin DOM ni red: quien lo usa se encarga de descargar el archivo.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const MAGIA = 0x46546C67, TROZO_JSON = 0x4E4F534A, TROZO_BIN = 0x004E4942;
  const COMPONENTES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  // Por tipo de componente: bytes, lector del DataView y matriz tipada de salida.
  const TIPOS = {
    5126: { b: 4, leer: (d, o) => d.getFloat32(o, true), sal: Float32Array },
    5123: { b: 2, leer: (d, o) => d.getUint16(o, true), sal: Uint16Array },
    5125: { b: 4, leer: (d, o) => d.getUint32(o, true), sal: Uint32Array },
    5121: { b: 1, leer: (d, o) => d.getUint8(o), sal: Uint8Array },
  };
  const error = (motivo) => new Error('Spy: glb: ' + motivo);

  // Cabecera (12 bytes) y trozos: devuelve el JSON ya leído y los bytes del trozo BIN.
  function trozos(buf) {
    if (!(buf instanceof ArrayBuffer) && !(buf && typeof buf.byteLength === 'number' && typeof buf.slice === 'function')) throw error('no es un ArrayBuffer');
    if (buf.byteLength < 20) throw error('archivo demasiado corto');
    const d = new DataView(buf);
    if (d.getUint32(0, true) !== MAGIA) throw error('no empieza por glTF');
    if (d.getUint32(4, true) !== 2) throw error('versión ' + d.getUint32(4, true) + ' (solo vale la 2)');
    const fin = Math.min(d.getUint32(8, true), buf.byteLength);
    let json = null, bin = null, p = 12;
    while (p + 8 <= fin) {
      const largo = d.getUint32(p, true), tipo = d.getUint32(p + 4, true), ini = p + 8;
      if (ini + largo > buf.byteLength) throw error('un trozo se sale del archivo');
      if (tipo === TROZO_JSON && !json) json = leeJson(buf, ini, largo);
      else if (tipo === TROZO_BIN && !bin) bin = new Uint8Array(buf, ini, largo);
      p = ini + largo + ((4 - (largo % 4)) % 4);
    }
    if (!json) throw error('falta el trozo JSON');
    return { json, bin };
  }
  function leeJson(buf, ini, largo) {
    try { return JSON.parse(new TextDecoder('utf-8').decode(new Uint8Array(buf, ini, largo))); }
    catch (e) { throw error('el JSON no se puede leer (' + e.message + ')'); }
  }

  // Los bytes de un bufferView dentro del BIN.
  function vista(json, bin, i) {
    const v = (json.bufferViews || [])[i];
    if (!v) throw error('falta el bufferView ' + i);
    if (!bin) throw error('falta el trozo BIN');
    const ini = v.byteOffset || 0;
    if (ini + v.byteLength > bin.byteLength) throw error('el bufferView ' + i + ' se sale del BIN');
    return { v, bytes: bin.subarray(ini, ini + v.byteLength) };
  }

  // Un accessor entero como matriz plana (count × componentes), respetando byteStride y byteOffset.
  function accesor(json, bin, i) {
    const a = (json.accessors || [])[i];
    if (!a) throw error('falta el accessor ' + i);
    const t = TIPOS[a.componentType], n = COMPONENTES[a.type];
    if (!t || !n) throw error('accessor ' + i + ' con tipo no admitido');
    const { v, bytes } = vista(json, bin, a.bufferView);
    const paso = v.byteStride || t.b * n, ini = a.byteOffset || 0;
    if (a.count > 0 && ini + (a.count - 1) * paso + t.b * n > bytes.byteLength) throw error('el accessor ' + i + ' se sale de su bufferView');
    const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), sal = new t.sal(a.count * n);
    for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) sal[k * n + c] = t.leer(d, ini + k * paso + c * t.b);
    return { a, datos: sal };
  }

  // Los índices: los del accessor (a 16 o 32 bits) o 0..n-1 si la primitiva no los trae.
  function indicesDe(json, bin, prim, nVert) {
    if (prim.indices === undefined) {
      const o = nVert > 65535 ? new Uint32Array(nVert) : new Uint16Array(nVert);
      for (let k = 0; k < nVert; k++) o[k] = k;
      return o;
    }
    const { datos } = accesor(json, bin, prim.indices);
    if (datos instanceof Uint8Array) return Uint16Array.from(datos);
    for (let k = 0; k < datos.length; k++) if (datos[k] >= nVert) throw error('un índice apunta fuera de los vértices');
    return datos;
  }

  // Normal de la cara (sin normalizar: pesa más la cara grande) sumada a sus tres vértices.
  function sumaCara(p, i, j, k, nor) {
    const ux = p[j * 3] - p[i * 3], uy = p[j * 3 + 1] - p[i * 3 + 1], uz = p[j * 3 + 2] - p[i * 3 + 2];
    const wx = p[k * 3] - p[i * 3], wy = p[k * 3 + 1] - p[i * 3 + 1], wz = p[k * 3 + 2] - p[i * 3 + 2];
    const x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
    for (const q of [i, j, k]) { nor[q * 3] += x; nor[q * 3 + 1] += y; nor[q * 3 + 2] += z; }
  }
  // Normales por cara sumadas por vértice y normalizadas (un vértice sin cara se queda mirando arriba).
  function calculaNormales(pos, ind) {
    const nor = new Float32Array(pos.length);
    for (let t = 0; t + 2 < ind.length; t += 3) sumaCara(pos, ind[t], ind[t + 1], ind[t + 2], nor);
    for (let k = 0; k < nor.length; k += 3) {
      const l = Math.hypot(nor[k], nor[k + 1], nor[k + 2]);
      if (l > 0) { nor[k] /= l; nor[k + 1] /= l; nor[k + 2] /= l; } else nor[k + 1] = 1;
    }
    return nor;
  }

  // Caja de las posiciones: la del accessor si la trae; si no, calculada.
  function caja(a, pos) {
    if (a.min && a.max && a.min.length === 3 && a.max.length === 3) return { minimo: a.min.slice(), maximo: a.max.slice() };
    const minimo = [Infinity, Infinity, Infinity], maximo = [-Infinity, -Infinity, -Infinity];
    for (let k = 0; k < pos.length; k++) {
      const c = k % 3;
      if (pos[k] < minimo[c]) minimo[c] = pos[k];
      if (pos[k] > maximo[c]) maximo[c] = pos[k];
    }
    return { minimo, maximo };
  }

  // La imagen del color base del material de la primitiva (bytes tal cual, sin decodificar) o null.
  function imagenDe(json, bin, prim) {
    const mat = (json.materials || [])[prim.material];
    const tex = mat && mat.pbrMetallicRoughness && mat.pbrMetallicRoughness.baseColorTexture;
    const textura = tex && (json.textures || [])[tex.index];
    const img = textura && (json.images || [])[textura.source];
    if (!img || img.bufferView === undefined) return null;
    return { tipo: img.mimeType, datos: vista(json, bin, img.bufferView).bytes.slice() };
  }

  // La primera primitiva de triángulos del primer mesh.
  function primitiva(json) {
    const malla = (json.meshes || [])[0], prim = malla && (malla.primitives || [])[0];
    if (!prim) throw error('no hay ningún mesh con primitivas');
    if (prim.mode !== undefined && prim.mode !== 4) throw error('la primitiva no es de triángulos (mode ' + prim.mode + ')');
    if (!prim.attributes || prim.attributes.POSITION === undefined) throw error('la primitiva no tiene POSITION');
    return prim;
  }

  function lee(buf) {
    const { json, bin } = trozos(buf), prim = primitiva(json);
    const p = accesor(json, bin, prim.attributes.POSITION);
    const posiciones = p.datos, nVert = p.a.count;
    const indices = indicesDe(json, bin, prim, nVert);
    const normales = prim.attributes.NORMAL === undefined ? calculaNormales(posiciones, indices) : accesor(json, bin, prim.attributes.NORMAL).datos;
    const uv = prim.attributes.TEXCOORD_0 === undefined ? null : accesor(json, bin, prim.attributes.TEXCOORD_0).datos;
    const { minimo, maximo } = caja(p.a, posiciones);
    return { posiciones, normales, uv, indices, imagen: imagenDe(json, bin, prim), minimo, maximo };
  }

  S.glb = { lee };
})(SPY);

;
// Fans of Spy · ADAPTADORES · Mallas con textura para el motor 3D: los modelos .glb de Yoshi (leídos con S.glb.lee) pasan a una
// malla que GL.pinta dibuja con su textura, la luz de cómic y el contorno negro. empaquetaGlb es pura (se prueba con node, sin
// WebGL): 15 números por vértice (posición 3, normal 3, color 3, brillo propio 1, contorno 3, UV 2). mallaGlb sube eso a WebGL.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const GL = S.gl;
  const POR_VERTICE = GL.POR_VERTICE_TEX = 15;
  const REDONDEO = 1e4;   // las posiciones que coinciden hasta ~1e-4 cuentan como el mismo punto

  const clave = (p, i) => Math.round(p[i] * REDONDEO) + ',' + Math.round(p[i + 1] * REDONDEO) + ',' + Math.round(p[i + 2] * REDONDEO);

  // La dirección del contorno de cada vértice: la suma normalizada de las normales de todos los vértices en la misma posición.
  // Así los vértices repetidos en las costuras de la textura se hinchan igual y el borde negro no se abre. Si la suma se anula
  // (caras opuestas), se queda con su propia normal.
  function contornos(pos, nor) {
    const n = pos.length / 3, sumas = new Map(), claves = new Array(n), out = new Float32Array(n * 3);
    for (let v = 0; v < n; v++) {
      const k = claves[v] = clave(pos, v * 3), s = sumas.get(k) || [0, 0, 0];
      s[0] += nor[v * 3]; s[1] += nor[v * 3 + 1]; s[2] += nor[v * 3 + 2];
      sumas.set(k, s);
    }
    for (let v = 0; v < n; v++) {
      const s = sumas.get(claves[v]), l = Math.hypot(s[0], s[1], s[2]);
      const d = l > 1e-6 ? [s[0] / l, s[1] / l, s[2] / l] : [nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]];
      out.set(d, v * 3);
    }
    return out;
  }

  // Del resultado de S.glb.lee a { datos (Float32Array, 15 por vértice), indices }. Color blanco (lo pone la textura), brillo 0,
  // UV tal cual viene en glTF (origen arriba a la izquierda; 0,0 si el modelo no trae).
  GL.empaquetaGlb = function (glb) {
    const pos = glb.posiciones, nor = glb.normales, uv = glb.uv, n = pos.length / 3;
    const con = contornos(pos, nor), datos = new Float32Array(n * POR_VERTICE);
    for (let v = 0; v < n; v++) {
      const o = v * POR_VERTICE;
      datos.set(pos.subarray(v * 3, v * 3 + 3), o);
      datos.set(nor.subarray(v * 3, v * 3 + 3), o + 3);
      datos[o + 6] = 1; datos[o + 7] = 1; datos[o + 8] = 1;
      datos.set(con.subarray(v * 3, v * 3 + 3), o + 10);
      if (uv) { datos[o + 13] = uv[v * 2]; datos[o + 14] = uv[v * 2 + 1]; }
    }
    return { datos, indices: glb.indices };
  };

  // El tipo de índice de WebGL: los de 32 bits piden la extensión OES_element_index_uint.
  function tipoIndice(gl, indices) {
    if (indices.BYTES_PER_ELEMENT !== 4) return gl.UNSIGNED_SHORT;
    if (!gl.getExtension('OES_element_index_uint')) throw new Error('Spy: mallaGlb: el modelo tiene más de 65535 vértices y este navegador no admite índices de 32 bits (OES_element_index_uint)');
    return gl.UNSIGNED_INT;
  }

  // La textura de la imagen ya decodificada (ImageBitmap o HTMLImageElement). Sin mipmaps ni repetición, para que valga
  // cualquier medida (no solo potencias de dos), y sin voltear la Y: la UV de glTF ya tiene el origen arriba.
  function textura(gl, imagen, repite) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagen);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const borde = repite ? gl.REPEAT : gl.CLAMP_TO_EDGE;   // repetir solo vale con medidas potencia de 2 (las texturas del escenario son de 512)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, borde); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, borde);
    if (repite) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }   // el suelo se ve lejos y de lado: sin mipmaps centellea
    return t;
  }

  // Una malla con textura lista para GL.pinta, a partir de empaquetaGlb y de la imagen del modelo ya decodificada.
  GL.mallaGlb = function (empaquetado, imagen, repite) {
    const gl = GL.gl;
    if (!gl) throw new Error('Spy: mallaGlb: el motor 3D no está arrancado');
    const tipo = tipoIndice(gl, empaquetado.indices);
    const buf = gl.createBuffer(), bufIndices = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, empaquetado.datos, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufIndices); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, empaquetado.indices, gl.STATIC_DRAW);
    return { buf, bufIndices, n: empaquetado.indices.length, tipoIndice: tipo, textura: textura(gl, imagen, repite), porVertice: POR_VERTICE };
  };
})(SPY);

;
// Fans of Spy · ADAPTADORES · Las formas con las que se construyen los modelos: cajas (rectas o que se estrechan arriba), cilindros
// (y conos), esferas achatadas y rectángulos tumbados. Un constructor `b` va acumulando triángulos; con F.con(b, matriz, fn) todo
// lo que se añada dentro de fn queda movido, girado o escalado por esa matriz (así se inclina una oreja o se tumba un cilindro).
// Cada vértice guarda también hacia dónde se hincha su contorno: en las cajas, hacia la esquina, para que el borde negro cierre.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const M = S.gl.M, V = S.gl.V, F = S.formas = {};
  const colores = new Map();

  // Un color '#rrggbb' en tres números de 0 a 1.
  const color = F.color = function (hex) {
    if (!colores.has(hex)) { const n = parseInt(hex.slice(1), 16); colores.set(hex, [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]); }
    return colores.get(hex);
  };
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

  F.nueva = () => ({ d: [], m: null });
  F.con = function (b, m, fn) {
    const antes = b.m;
    b.m = antes ? M.mul(antes, m) : m;
    fn();
    b.m = antes;
  };
  // Los números de la malla, listos para SPY.gl.malla.
  F.datos = (b) => new Float32Array(b.d);

  // Un vértice: se pasa por la matriz del constructor (la posición entera; la normal y el contorno, solo el giro).
  function vertice(b, p, n, c, e, k) {
    let q = p, nn = n, kk = k;
    if (b.m) {
      const o = M.punto(b.m, p[0], p[1], p[2]), z = M.punto(b.m, 0, 0, 0);
      const gira = (v) => V.norma(resta(M.punto(b.m, v[0], v[1], v[2]), z));
      q = o; nn = gira(n); kk = gira(k);
    }
    b.d.push(q[0], q[1], q[2], nn[0], nn[1], nn[2], c[0], c[1], c[2], e, kk[0], kk[1], kk[2]);
  }
  // Un triángulo con una normal por vértice. Si está al revés respecto a sus normales, se le da la vuelta (así nunca queda una cara hacia dentro).
  function triangulo(b, p, n, c, e, k) {
    const cara = V.cruz(resta(p[1], p[0]), resta(p[2], p[0])), media = [n[0][0] + n[1][0] + n[2][0], n[0][1] + n[1][1] + n[2][1], n[0][2] + n[1][2] + n[2][2]];
    const orden = V.punto3(cara, media) < 0 ? [0, 2, 1] : [0, 1, 2];
    for (const i of orden) vertice(b, p[i], n[i], c, e, k[i]);
  }
  // Una cara plana de cuatro esquinas que mira hacia `fuera`.
  function cara(b, p, fuera, c, e, k) {
    let n = V.norma(V.cruz(resta(p[1], p[0]), resta(p[2], p[0])));
    if (V.punto3(n, fuera) < 0) n = [-n[0], -n[1], -n[2]];
    triangulo(b, [p[0], p[1], p[2]], [n, n, n], c, e, [k[0], k[1], k[2]]);
    triangulo(b, [p[0], p[2], p[3]], [n, n, n], c, e, [k[0], k[2], k[3]]);
  }

  // Una caja apoyada en (x, y, z): sx de ancho, sy de alto y sz de fondo. `arriba` = [kx, kz] estrecha (o ensancha) la tapa.
  F.caja = function (b, o) {
    const c = color(o.color), e = o.emi || 0, hx = o.sx / 2, hz = o.sz / 2, ar = o.arriba || [1, 1];
    const esquina = (ix, iy, iz) => [o.x + ix * hx * (iy > 0 ? ar[0] : 1), o.y + (iy > 0 ? o.sy : 0), o.z + iz * hz * (iy > 0 ? ar[1] : 1)];
    const CARAS = [[[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]],
      [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]]];
    const FUERA = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    CARAS.forEach((q, i) => { if (!(o.sinBase && i === 3)) cara(b, q.map((s) => esquina(s[0], s[1], s[2])), FUERA[i], c, e, q.map((s) => V.norma(s))); });
  };

  // Un cilindro de pie sobre (x, y, z): radio r abajo y r2 arriba (r2 = 0 es un cono), h de alto. Para tumbarlo, F.con con un giro.
  F.cilindro = function (b, o) {
    const c = color(o.color), e = o.emi || 0, n = o.lados || 12, r2 = o.r2 === undefined ? o.r : o.r2, pend = (o.r - r2) / o.h;
    const aro = (i, r, y) => { const a = i / n * Math.PI * 2; return [o.x + Math.cos(a) * r, o.y + y, o.z + Math.sin(a) * r]; };
    const lado = (i) => { const a = i / n * Math.PI * 2; return V.norma([Math.cos(a), pend, Math.sin(a)]); };
    const borde = (i, s) => { const a = i / n * Math.PI * 2; return V.norma([Math.cos(a), s, Math.sin(a)]); };
    for (let i = 0; i < n; i++) {
      const a0 = aro(i, o.r, 0), a1 = aro(i + 1, o.r, 0), b0 = aro(i, r2, o.h), b1 = aro(i + 1, r2, o.h);
      triangulo(b, [a0, a1, b1], [lado(i), lado(i + 1), lado(i + 1)], c, e, [borde(i, -1), borde(i + 1, -1), borde(i + 1, 1)]);
      if (r2 > 0) triangulo(b, [a0, b1, b0], [lado(i), lado(i + 1), lado(i)], c, e, [borde(i, -1), borde(i + 1, 1), borde(i, 1)]);
      triangulo(b, [[o.x, o.y, o.z], a0, a1], [[0, -1, 0], [0, -1, 0], [0, -1, 0]], c, e, [[0, -1, 0], borde(i, -1), borde(i + 1, -1)]);
      if (r2 > 0) triangulo(b, [[o.x, o.y + o.h, o.z], b0, b1], [[0, 1, 0], [0, 1, 0], [0, 1, 0]], c, e, [[0, 1, 0], borde(i, 1), borde(i + 1, 1)]);
    }
  };

  // Una esfera con centro en (x, y, z) y radios rx, ry y rz (achatada o alargada).
  F.esfera = function (b, o) {
    const c = color(o.color), e = o.emi || 0, lados = o.lados || 12, pisos = o.pisos || 7, rx = o.r || o.rx, ry = o.r || o.ry, rz = o.r || o.rz;
    const punto = (i, j) => {
      const a = i / lados * Math.PI * 2, f = j / pisos * Math.PI, s = Math.sin(f);
      const n = [Math.cos(a) * s, Math.cos(f), Math.sin(a) * s];
      return { p: [o.x + n[0] * rx, o.y + n[1] * ry, o.z + n[2] * rz], n: V.norma([n[0] / rx, n[1] / ry, n[2] / rz]) };
    };
    for (let j = 0; j < pisos; j++) {
      for (let i = 0; i < lados; i++) {
        const q = [punto(i, j), punto(i + 1, j), punto(i + 1, j + 1), punto(i, j + 1)];
        if (j > 0) triangulo(b, [q[0].p, q[1].p, q[2].p], [q[0].n, q[1].n, q[2].n], c, e, [q[0].n, q[1].n, q[2].n]);
        if (j < pisos - 1) triangulo(b, [q[0].p, q[2].p, q[3].p], [q[0].n, q[2].n, q[3].n], c, e, [q[0].n, q[2].n, q[3].n]);
      }
    }
  };

  // Un rectángulo tumbado (una marca pintada en el suelo): de (x0, z0) a (x1, z1), a la altura y. No lleva contorno.
  F.plano = function (b, o) {
    const c = color(o.color), e = o.emi || 0, n = [0, 1, 0], k = [0, 0, 0];
    const p = [[o.x0, o.y, o.z0], [o.x0, o.y, o.z1], [o.x1, o.y, o.z1], [o.x1, o.y, o.z0]];
    triangulo(b, [p[0], p[1], p[2]], [n, n, n], c, e, [k, k, k]);
    triangulo(b, [p[0], p[2], p[3]], [n, n, n], c, e, [k, k, k]);
  };
})(SPY);

;
// Fans of Spy · ADAPTADORES · La cámara: inclinada, desde detrás del agente, y lo sigue (decisión 49). Además tiene vista libre:
// arrastrando se mira el escenario, con dos dedos o la rueda se acerca y se aleja, y un botón la gira de lado en lado; al centrar
// (o al jugar una carta) vuelve con el agente. El punto al que mira no sale en el centro de la pantalla sino en el centro del
// hueco que dejan libre la barra de arriba y las cartas de abajo (`encuadra`), y `alcance` dice cuánto suelo cabe en ese hueco.
// También pasa de un toque en la pantalla a una casilla del suelo y de un punto del mundo a la pantalla.
// No toca el DOM ni WebGL: solo hace cuentas (se puede probar con node). El mundo: x = columna, z = fila, y = altura.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const M = S.gl.M;
  // dist es la distancia normal; en una pantalla estrecha se aleja lo justo para que quepan `lado` casillas a cada lado (distPara)
  const AJ = { fov: 46 * Math.PI / 180, inclina: 45 * Math.PI / 180, dist: 15, distMin: 8, distMax: 26, lado: 3.4, sube: 0.3, alto: 0.45, suave: 7 };

  function nueva() {
    return { x: 0, z: 0, dist: AJ.dist, giro: 0, giroVa: 0, libre: false, dx: 0, dz: 0, aspecto: 0.5, vp: M.ident(), inv: M.ident(), ojo: [0, 0, 0], tope: null,
      sube: AJ.sube, subeVa: AJ.sube, hueco: { arriba: 0.1, abajo: 0.65 } };
  }
  // Qué trozo de la pantalla queda libre entre lo de arriba y lo de abajo (de 0 a 1 desde arriba): lo que mira la cámara se centra ahí.
  function encuadra(cam, arriba, abajo) { cam.hueco = { arriba, abajo }; cam.subeVa = 1 - (arriba + abajo); }
  // La distancia a la que caben AJ.lado casillas a cada lado del punto al que se mira, según lo estrecha que sea la pantalla.
  const distPara = (aspecto) => Math.max(AJ.dist, Math.min(AJ.distMax - 4, AJ.lado / (Math.tan(AJ.fov / 2) * aspecto)));
  // Hasta dónde se puede arrastrar la vista libre: los bordes de la planta.
  function limites(cam, ancho, alto) { cam.tope = { ancho, alto }; }

  // Coloca la cámara de golpe sobre un punto (al empezar una planta).
  function salta(cam, x, z) { cam.x = x; cam.z = z; cam.dx = 0; cam.dz = 0; cam.libre = false; }

  // Avanza la cámara: sigue al punto (x, z) con suavidad (más el arrastre de la vista libre) y recalcula sus matrices.
  function paso(cam, dt, x, z, aspecto) {
    const k = Math.min(1, dt * AJ.suave);
    if (!cam.libre) { cam.dx += (0 - cam.dx) * k; cam.dz += (0 - cam.dz) * k; }
    cam.x += (x - cam.x) * k; cam.z += (z - cam.z) * k;
    cam.giro += (cam.giroVa - cam.giro) * k;
    cam.sube += (cam.subeVa - cam.sube) * k;
    cam.aspecto = aspecto;
    calcula(cam);
  }
  function calcula(cam) {
    const cx = cam.x + cam.dx, cz = cam.z + cam.dz, ci = Math.cos(AJ.inclina), si = Math.sin(AJ.inclina);
    cam.ojo = [cx + Math.sin(cam.giro) * ci * cam.dist, AJ.alto + si * cam.dist, cz + Math.cos(cam.giro) * ci * cam.dist];
    const sube = M.ident();
    sube[13] = cam.sube;   // lo que mira la cámara sube en la pantalla: abajo están las cartas
    cam.vp = M.une(sube, M.perspectiva(AJ.fov, cam.aspecto, 0.5, 90), M.mira(cam.ojo, [cx, AJ.alto, cz]));
    cam.inv = M.invierte(cam.vp);
  }

  // De un punto de la pantalla (0 a 1 desde la esquina de arriba a la izquierda) al punto del suelo que hay debajo. null si mira al cielo.
  function alSuelo(cam, px, py) {
    const nx = px * 2 - 1, ny = 1 - py * 2;
    const a = M.punto(cam.inv, nx, ny, -1), b = M.punto(cam.inv, nx, ny, 1);
    const p0 = [a[0] / a[3], a[1] / a[3], a[2] / a[3]], p1 = [b[0] / b[3], b[1] / b[3], b[2] / b[3]];
    if (Math.abs(p1[1] - p0[1]) < 1e-6) return null;
    const t = -p0[1] / (p1[1] - p0[1]);
    return t < 0 ? null : { x: p0[0] + (p1[0] - p0[0]) * t, z: p0[2] + (p1[2] - p0[2]) * t };
  }
  // La casilla del suelo que hay bajo un punto de la pantalla.
  function casilla(cam, px, py) {
    const s = alSuelo(cam, px, py);
    return s ? { x: Math.floor(s.x), y: Math.floor(s.z) } : null;
  }
  // De un punto del mundo a la pantalla (0 a 1). `delante` es false si queda detrás de la cámara.
  function aPantalla(cam, x, y, z) {
    const p = M.punto(cam.vp, x, y, z);
    return { x: (p[0] / p[3] + 1) / 2, y: (1 - p[1] / p[3]) / 2, delante: p[3] > 0 };
  }

  // Cuánto suelo cabe en el hueco libre, contado desde el punto al que mira la cámara: hacia arriba (norte), hacia abajo (sur) y
  // hacia un lado. Solo vale con la cámara sin girar (mirando al norte); girada() dice si lo está.
  function alcance(cam) {
    const h = cam.hueco, cx = cam.x + cam.dx, cz = cam.z + cam.dz;
    const norte = alSuelo(cam, 0.5, h.arriba), sur = alSuelo(cam, 0.5, h.abajo), lado = alSuelo(cam, 1, (h.arriba + h.abajo) / 2);
    return { norte: norte ? cz - norte.z : 99, sur: sur ? sur.z - cz : 0, lado: lado ? lado.x - cx : 0 };
  }
  const girada = (cam) => Math.abs(Math.sin(cam.giro / 2)) > 0.02 || Math.abs(Math.sin(cam.giroVa / 2)) > 0.02;

  // Vista libre: arrastrar mueve la vista (dx y dy, en partes de la pantalla), sin salirse de la planta.
  function arrastra(cam, dx, dy) {
    const c = Math.cos(cam.giro), s = Math.sin(cam.giro), t = 2 * Math.tan(AJ.fov / 2) * cam.dist;
    const ancho = t * cam.aspecto, fondo = t / Math.sin(AJ.inclina);   // lo que mide en el suelo la pantalla entera, a lo ancho y a lo alto
    cam.libre = true;
    cam.dx -= dx * ancho * c + dy * fondo * s;
    cam.dz -= -dx * ancho * s + dy * fondo * c;
    if (!cam.tope) return;
    cam.dx = Math.max(-cam.x - 1, Math.min(cam.tope.ancho + 1 - cam.x, cam.dx));
    cam.dz = Math.max(-cam.z - 1, Math.min(cam.tope.alto + 1 - cam.z, cam.dz));
  }
  function acerca(cam, factor) { cam.dist = Math.max(AJ.distMin, Math.min(AJ.distMax, cam.dist * factor)); }
  // Gira un cuarto de vuelta alrededor del agente (lo que se hubiera arrastrado la vista se deshace: si no, giraría alrededor de otro punto).
  function gira(cam) { cam.giroVa += Math.PI / 2; cam.libre = true; cam.dx = 0; cam.dz = 0; }
  function centra(cam) { cam.libre = false; cam.giroVa = Math.round(cam.giroVa / (Math.PI * 2)) * Math.PI * 2; }

  S.camara = Object.freeze({ AJ, nueva, distPara, limites, encuadra, salta, paso, calcula, alSuelo, casilla, aPantalla, alcance, girada, arrastra, acerca, gira, centra });
})(SPY);

;
// Fans of Spy · ADAPTADORES · Los modelos dibujados por código con las formas de gl/formas.js. Son el respaldo de los de Yoshi
// (cargamodelos.js): se pintan los que no se hayan podido cargar. CrazyBunny de agente (conejo blanco, traje oscuro, gafas naranjas
// y la zanahoria en la mano derecha), el Becario (robot blanco con ojos de luz, acreditación y su café en la mano derecha), su
// patinete, la gorra del vigilante, la cabeza de una cámara, la caja de mudanza, el café abandonado y las marcas de «!» y «?».
// También los ojos de luz sueltos que se ponen sobre el Becario de Yoshi. Todos miran hacia el norte (−z) y se apoyan en el suelo
// en y = 0. Los brazos y las piernas van aparte, con el origen en su articulación, para poder moverlos al andar.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const GL = S.gl, M = GL.M, F = S.formas;
  const BLANCO = '#f4f1ea', TRAJE = '#1c2233', NARANJA = '#ff8a2a', ROSA = '#ffb3c1', METAL = '#eef1f5', OSCURO = '#2a3146', NEGRO = '#11131c';
  const hace = (fn) => { const b = F.nueva(); fn(b); return GL.malla(F.datos(b)); };

  // Las dos orejas del conejo (también asoman por arriba de la caja de mudanza).
  function orejas(b, y) {
    for (const lado of [-1, 1]) {
      F.con(b, M.une(M.traslada(lado * 0.09, y, 0), M.rotaZ(-lado * 0.2), M.rotaX(0.1)), () => {
        F.esfera(b, { x: 0, y: 0.17, z: 0, rx: 0.055, ry: 0.19, rz: 0.04, color: BLANCO, lados: 8, pisos: 6 });
        F.caja(b, { x: 0, y: 0.05, z: -0.036, sx: 0.045, sy: 0.22, sz: 0.012, color: ROSA });
      });
    }
  }

  function agente() {
    const cuerpo = hace((b) => {
      F.esfera(b, { x: 0, y: 0.37, z: 0, rx: 0.17, ry: 0.19, rz: 0.15, color: TRAJE });
      F.cilindro(b, { x: 0, y: 0.26, z: 0, r: 0.168, r2: 0.172, h: 0.04, color: NARANJA });
      F.esfera(b, { x: 0, y: 0.67, z: 0, rx: 0.215, ry: 0.2, rz: 0.2, color: BLANCO });
      F.esfera(b, { x: 0, y: 0.62, z: -0.17, r: 0.075, color: BLANCO, lados: 8, pisos: 5 });
      F.esfera(b, { x: 0, y: 0.635, z: -0.24, r: 0.025, color: '#ff8fa3', lados: 6, pisos: 4 });
      F.cilindro(b, { x: 0, y: 0.655, z: 0, r: 0.213, h: 0.045, color: NEGRO });
      F.caja(b, { x: 0, y: 0.635, z: -0.168, sx: 0.33, sy: 0.085, sz: 0.1, color: '#ff7a1a', emi: 0.6 });
      F.esfera(b, { x: 0, y: 0.3, z: 0.165, r: 0.075, color: BLANCO, lados: 8, pisos: 5 });
      orejas(b, 0.82);
    });
    const brazo = (derecho) => hace((b) => {
      F.esfera(b, { x: 0, y: -0.1, z: 0, rx: 0.05, ry: 0.11, rz: 0.05, color: TRAJE, lados: 8, pisos: 5 });
      F.esfera(b, { x: 0, y: -0.21, z: 0, r: 0.05, color: BLANCO, lados: 8, pisos: 5 });
      if (!derecho) return;
      F.con(b, M.une(M.traslada(0, -0.21, -0.03), M.rotaX(-1.15)), () => {
        F.cilindro(b, { x: 0, y: 0, z: 0, r: 0.045, r2: 0, h: 0.24, color: NARANJA, lados: 8 });
        F.caja(b, { x: 0, y: -0.06, z: 0, sx: 0.07, sy: 0.07, sz: 0.025, color: '#3ddc84' });
      });
    });
    const pierna = () => hace((b) => {
      F.esfera(b, { x: 0, y: -0.08, z: 0, rx: 0.06, ry: 0.09, rz: 0.06, color: TRAJE, lados: 8, pisos: 5 });
      F.esfera(b, { x: 0, y: -0.165, z: -0.03, rx: 0.062, ry: 0.04, rz: 0.1, color: BLANCO, lados: 8, pisos: 5 });
    });
    return { cuerpo, brazoI: brazo(false), brazoD: brazo(true), pierna: pierna(), hombro: [0.2, 0.47], cadera: [0.085, 0.2] };
  }

  function becario() {
    const cuerpo = hace((b) => {
      F.cilindro(b, { x: 0, y: 0.2, z: 0, r: 0.16, r2: 0.13, h: 0.27, color: METAL });
      F.caja(b, { x: 0, y: 0.27, z: -0.135, sx: 0.14, sy: 0.1, sz: 0.03, color: '#1f6fd6', emi: 0.45 });
      F.caja(b, { x: 0.075, y: 0.3, z: -0.152, sx: 0.05, sy: 0.07, sz: 0.012, color: NARANJA });
      F.cilindro(b, { x: 0, y: 0.47, z: 0, r: 0.05, h: 0.04, color: OSCURO, lados: 8 });
      F.caja(b, { x: 0, y: 0.5, z: 0, sx: 0.36, sy: 0.27, sz: 0.3, color: METAL, arriba: [0.92, 0.92] });
      F.caja(b, { x: 0, y: 0.555, z: -0.142, sx: 0.3, sy: 0.14, sz: 0.04, color: '#0c1020' });
      F.cilindro(b, { x: 0, y: 0.77, z: 0, r: 0.012, h: 0.1, color: OSCURO, lados: 6 });
      // el brazo derecho, doblado hacia delante, con su taza de café (siempre en la mano derecha)
      F.con(b, M.une(M.traslada(0.2, 0.42, 0), M.rotaX(1.1)), () => F.cilindro(b, { x: 0, y: -0.2, z: 0, r: 0.035, h: 0.2, color: METAL, lados: 8 }));
      F.cilindro(b, { x: 0.2, y: 0.31, z: -0.2, r: 0.05, r2: 0.062, h: 0.11, color: BLANCO, lados: 10 });
      F.cilindro(b, { x: 0.2, y: 0.42, z: -0.2, r: 0.052, h: 0.012, color: '#6b3f1d', lados: 10 });
    });
    const ojos = hace((b) => {
      for (const lado of [-1, 1]) F.caja(b, { x: lado * 0.075, y: 0.595, z: -0.166, sx: 0.07, sy: 0.062, sz: 0.02, color: '#ffffff', emi: 1 });
      F.esfera(b, { x: 0, y: 0.9, z: 0, r: 0.042, color: '#ffffff', emi: 1, lados: 8, pisos: 5 });
    });
    const brazoI = hace((b) => {
      F.cilindro(b, { x: 0, y: -0.2, z: 0, r: 0.035, h: 0.2, color: METAL, lados: 8 });
      F.esfera(b, { x: 0, y: -0.21, z: 0, r: 0.045, color: OSCURO, lados: 8, pisos: 5 });
    });
    const pierna = hace((b) => {
      F.cilindro(b, { x: 0, y: -0.17, z: 0, r: 0.045, h: 0.17, color: OSCURO, lados: 8 });
      F.caja(b, { x: 0, y: -0.2, z: -0.02, sx: 0.1, sy: 0.045, sz: 0.16, color: OSCURO });
    });
    const patinete = hace((b) => {
      F.caja(b, { x: 0, y: 0.045, z: 0.02, sx: 0.16, sy: 0.03, sz: 0.56, color: NARANJA });
      for (const z of [-0.24, 0.28]) F.con(b, M.une(M.traslada(0, 0.045, z), M.rotaZ(Math.PI / 2)), () => F.cilindro(b, { x: 0, y: -0.025, z: 0, r: 0.045, h: 0.05, color: NEGRO, lados: 10 }));
      F.cilindro(b, { x: 0, y: 0.06, z: -0.24, r: 0.016, h: 0.6, color: '#c9d4f5', lados: 6 });
      F.con(b, M.une(M.traslada(0, 0.66, -0.24), M.rotaZ(Math.PI / 2)), () => F.cilindro(b, { x: 0, y: -0.16, z: 0, r: 0.016, h: 0.32, color: OSCURO, lados: 6 }));
    });
    const gorra = hace((b) => {
      F.caja(b, { x: 0, y: 0.765, z: 0, sx: 0.37, sy: 0.075, sz: 0.31, color: '#1b2a5c' });
      F.caja(b, { x: 0, y: 0.765, z: -0.2, sx: 0.3, sy: 0.02, sz: 0.11, color: '#1b2a5c' });
      F.caja(b, { x: 0, y: 0.785, z: -0.16, sx: 0.07, sy: 0.04, sz: 0.012, color: '#ffd23f', emi: 0.6 });
    });
    return { cuerpo, ojos, brazoI, pierna, patinete, gorra, hombro: [0.2, 0.42], cadera: [0.07, 0.2] };
  }

  // La cabeza de una cámara de vigilancia, con el origen en su enganche: mira hacia −z y un poco hacia abajo.
  const camara = () => hace((b) => {
    F.con(b, M.rotaX(-0.42), () => {
      F.caja(b, { x: 0, y: -0.075, z: -0.06, sx: 0.17, sy: 0.14, sz: 0.34, color: METAL });
      F.caja(b, { x: 0, y: -0.05, z: -0.24, sx: 0.1, sy: 0.09, sz: 0.03, color: '#0c1020' });
      F.caja(b, { x: 0.055, y: 0.03, z: -0.232, sx: 0.03, sy: 0.03, sz: 0.012, color: '#ff3b3b', emi: 1 });
    });
  });

  // La caja de mudanza (el agente va dentro) y, aparte, las orejas que le asoman por arriba.
  const caja = () => hace((b) => {
    F.caja(b, { x: 0, y: 0, z: 0, sx: 0.64, sy: 0.6, sz: 0.64, color: '#c9935a' });
    F.caja(b, { x: 0, y: 0.6, z: 0, sx: 0.13, sy: 0.006, sz: 0.65, color: '#ecd2a6' });
    F.caja(b, { x: 0, y: 0.25, z: 0.322, sx: 0.3, sy: 0.16, sz: 0.01, color: '#f4f1ea' });
    F.caja(b, { x: 0, y: 0.3, z: 0.33, sx: 0.2, sy: 0.03, sz: 0.01, color: '#d8343a' });
  });
  const cafe = () => hace((b) => {
    F.cilindro(b, { x: 0, y: 0, z: 0, r: 0.07, r2: 0.095, h: 0.17, color: BLANCO, lados: 10 });
    F.cilindro(b, { x: 0, y: 0.17, z: 0, r: 0.1, h: 0.02, color: '#6b3f1d', lados: 10 });
    F.caja(b, { x: 0, y: 0.06, z: -0.09, sx: 0.08, sy: 0.05, sz: 0.01, color: NARANJA });
  });
  // Las marcas que salen encima de un guardia: «!» (alerta) y «?» (sospecha). Blancas: el color lo pone el tinte.
  const exclama = () => hace((b) => {
    F.caja(b, { x: 0, y: 0.1, z: 0, sx: 0.09, sy: 0.24, sz: 0.09, color: '#ffffff', emi: 1, arriba: [1.25, 1.25] });
    F.caja(b, { x: 0, y: 0, z: 0, sx: 0.09, sy: 0.07, sz: 0.09, color: '#ffffff', emi: 1 });
  });
  const duda = () => hace((b) => {
    F.caja(b, { x: 0, y: 0.28, z: 0, sx: 0.2, sy: 0.06, sz: 0.07, color: '#ffffff', emi: 1 });
    F.caja(b, { x: 0.07, y: 0.19, z: 0, sx: 0.06, sy: 0.1, sz: 0.07, color: '#ffffff', emi: 1 });
    F.caja(b, { x: 0.03, y: 0.14, z: 0, sx: 0.13, sy: 0.06, sz: 0.07, color: '#ffffff', emi: 1 });
    F.caja(b, { x: 0, y: 0.09, z: 0, sx: 0.06, sy: 0.06, sz: 0.07, color: '#ffffff', emi: 1 });
    F.caja(b, { x: 0, y: 0, z: 0, sx: 0.06, sy: 0.06, sz: 0.07, color: '#ffffff', emi: 1 });
  });

  // Los ojos de luz que se ponen encima del visor del Becario de Yoshi (escena.js los coloca): dicen de qué color está el guardia.
  const ojosVisor = () => hace((b) => {
    for (const lado of [-1, 1]) F.caja(b, { x: lado * 0.058, y: 0, z: 0, sx: 0.07, sy: 0.065, sz: 0.02, color: '#ffffff', emi: 1 });
  });

  // Se hacen una vez, al arrancar (necesitan WebGL ya iniciado). `glb` son los modelos de Yoshi (cargamodelos.js los pone al
  // cargar): mientras falte uno, se pinta su versión por código.
  S.modelos = { glb: {}, crear() { Object.assign(S.modelos, { agente: agente(), becario: becario(), camara: camara(), caja: caja(), cafe: cafe(), exclama: exclama(), duda: duda(), orejas: hace((b) => orejas(b, 0)), ojosVisor: ojosVisor(),
    pelota: hace((b) => F.esfera(b, { x: 0, y: 0, z: 0, r: 0.08, color: '#ffd23f', emi: 1, lados: 8, pisos: 5 })) }); } };
})(SPY);

;
// Fans of Spy · ADAPTADORES · Los modelos de Yoshi (.glb, figuras de vinilo de una pieza con su textura): al arrancar los descarga
// los 8 a la vez (y con ellos las 3 texturas del parking), los lee (gl/glb.js), decodifica su imagen y hace sus mallas con textura (gl/texturas.js). Cada .glb viene en las
// medidas propias del generador (tamaño y origen cualesquiera, de frente hacia +z); la tabla AJUSTE dice solo la altura que debe
// tener en el juego (una casilla mide 1) y el giro para que mire al norte (−z), y `ajuste` saca de su caja (mínimo y máximo) la
// matriz que lo deja de ese alto, mirando al norte, centrado en x y z y apoyado en y = 0. Lo que no se pueda cargar se queda sin
// malla y el juego sigue con el modelo por código de siempre (modelos.js y escenario.js): ver `uno`.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const M = S.gl.M;
  // alto: lo que mide de pie en el juego; giro: el que lo pone mirando al norte (todos los de Yoshi miran hacia +z).
  // Las alturas salen de los modelos por código: agente ~1,1 con las orejas, Becario ~1 (con su patinete), caja de mudanza 0,6,
  // los coches algo más grandes que los de código, la cabeza de la cámara ~0,35. Garita y barrera se estiran a su tramo.
  const AJUSTE = Object.freeze({
    crazybunny: { alto: 1.1, giro: Math.PI },
    becario: { alto: 1, giro: Math.PI },
    camara: { alto: 0.36, giro: Math.PI },
    caja: { alto: 0.58, giro: Math.PI },
    coche: { alto: 0.6, giro: Math.PI },      // más grandes que los de código (Daniel, 19-11-2026): ~1,2 de largo, llenan su plaza
    cochazo: { alto: 0.6, giro: Math.PI },
    garita: { alto: 1.4, giro: 0 },
    barrera: { alto: 0.85, giro: 0, fondo: 0.26 },   // el giro depende de qué lado esté la garita (escenario.js)
  });
  const NOMBRES = Object.keys(AJUSTE);
  // Tope de cada descarga: con mala cobertura un fetch puede quedarse parado sin dar error; al pasar este tiempo se corta y ese
  // modelo sale por código, para que el cartel de carga no se quede para siempre.
  const TOPE_MS = 15000;

  // La matriz que pasa el modelo de su caja [minimo, maximo] a la del juego: centrado en x y z, apoyado en y = 0, girado `giro`
  // alrededor del eje vertical y escalado para medir `alto`. Con `largo` (en x, ya girado) o `fondo` (en z) se estira a esa medida
  // en ese eje (la garita y la barrera, que ocupan un tramo de casillas); sin ellos, la escala es la misma en los tres ejes.
  function ajuste(minimo, maximo, opc) {
    const giro = opc.giro || 0, c = Math.abs(Math.cos(giro)), s = Math.abs(Math.sin(giro));
    const tx = maximo[0] - minimo[0], ty = maximo[1] - minimo[1], tz = maximo[2] - minimo[2];
    const k = opc.alto / ty, anchoX = tx * c + tz * s, anchoZ = tx * s + tz * c;
    const sx = opc.largo ? opc.largo / anchoX : k, sz = opc.fondo ? opc.fondo / anchoZ : k;
    const centro = M.traslada(-(minimo[0] + maximo[0]) / 2, -minimo[1], -(minimo[2] + maximo[2]) / 2);
    return M.une(M.escala(sx, k, sz), M.rotaY(giro), centro);
  }

  // Uno: descarga, lee y sube a WebGL. Si algo falla (sin red, archivo roto, imagen que no se decodifica) se avisa en la consola
  // y devuelve null: es un respaldo A PROPÓSITO, para que el juego no se quede colgado en el cartel de carga y siga con el modelo
  // por código de siempre para ese modelo.
  async function uno(nombre) {
    try {
      const r = await fetch('modelos/' + nombre + '.glb', { signal: AbortSignal.timeout(TOPE_MS) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const g = S.glb.lee(await r.arrayBuffer());
      if (!g.imagen) throw new Error('el modelo no trae textura');
      const imagen = await createImageBitmap(new Blob([g.imagen.datos], { type: g.imagen.tipo }));
      const malla = S.gl.mallaGlb(S.gl.empaquetaGlb(g), imagen);
      imagen.close();   // ya está en la GPU: se suelta la copia de memoria
      return { malla, minimo: g.minimo, maximo: g.maximo, ajuste: ajuste(g.minimo, g.maximo, AJUSTE[nombre]) };
    } catch (e) {
      console.warn('Spy: no se pudo cargar el modelo «' + nombre + '»; se usa el dibujado por código.', e);
      return null;
    }
  }

  // Los 8 a la vez. Nunca falla: deja en S.modelos.glb los que se cargaron (los que no, sin poner). Devuelve cuántos cargó.
  async function carga() {
    const [hechos] = await Promise.all([Promise.all(NOMBRES.map(uno)), S.texturasEscenario.carga()]);
    const glb = {};
    NOMBRES.forEach((n, i) => { if (hechos[i]) glb[n] = hechos[i]; });
    S.modelos.glb = Object.freeze(glb);
    return Object.keys(glb).length;
  }

  S.cargaModelos = Object.freeze({ AJUSTE, ajuste, carga });
})(SPY);

;
// Fans of Spy · ADAPTADORES · La animación de «figura de juguete» (Daniel, 19-11-2026): los modelos de Yoshi son de una sola pieza,
// sin brazos ni piernas sueltos, así que se mueven como un muñeco de vinilo que alguien lleva por el tablero: al andar dan saltitos
// y se balancean de lado a lado, se aplastan un poco al tocar el suelo y se estiran en el aire, de puntillas van agachados y
// aplastados, al correr se inclinan hacia delante, y quietos respiran. Para los Becarios (siempre en su patinete) es un vaivén más
// suave. Solo cuentas: devuelve { bote, balanceo, inclina, ancho, alto } y escena.js lo convierte en la matriz del personaje.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  // Cómo se mueve el agente en cada modo: altura del saltito, balanceo (radianes), inclinación hacia delante, cuánto se aplasta
  // al tocar el suelo y lo agachado que va (1 = de pie).
  const AGENTE = {
    anda: { salto: 0.09, balanceo: 0.12, inclina: 0, aplasta: 0.07, agachado: 1 },
    corre: { salto: 0.12, balanceo: 0.08, inclina: -0.22, aplasta: 0.09, agachado: 1 },
    puntillas: { salto: 0.03, balanceo: 0.06, inclina: 0, aplasta: 0.03, agachado: 0.86 },
  };
  const QUIETO = { bote: 0, balanceo: 0, inclina: 0 };

  // Ancho a partir del alto, para que el muñeco no gane ni pierda volumen al aplastarse.
  const conVolumen = (r, alto) => Object.freeze({ ...r, alto, ancho: 1 / Math.sqrt(alto) });

  // Quieto: respira (sube y baja un pelo) y se mece muy despacio. `t` es el reloj de la vista en segundos.
  function respira(t) {
    return conVolumen({ ...QUIETO, balanceo: Math.sin(t * 1.2) * 0.02 }, 1 + Math.sin(t * 2.4) * 0.012);
  }

  // El agente. `modo` = quieto | anda | corre | puntillas; `fase` avanza al andar (medio paso cada π).
  function agente(modo, fase, t) {
    const m = AGENTE[modo];
    if (!m) return respira(t);
    const arriba = Math.abs(Math.sin(fase));
    // En el suelo (arriba = 0) se aplasta; en lo alto del saltito se estira.
    const alto = m.agachado * (1 - m.aplasta * Math.cos(fase * 2));
    return conVolumen({ bote: arriba * m.salto, balanceo: Math.sin(fase) * m.balanceo, inclina: m.inclina }, alto);
  }

  // Un Becario en su patinete: si avanza, se inclina un poco hacia delante y vibra; si no, respira.
  function guardia(anda, fase, t) {
    if (!anda) return respira(t + 1.7);
    return conVolumen({ bote: Math.abs(Math.sin(fase * 2)) * 0.012, balanceo: Math.sin(fase) * 0.04, inclina: -0.08 }, 1);
  }

  S.juguete = Object.freeze({ agente, guardia });
})(SPY);

;
// Fans of Spy · ADAPTADORES · Las texturas del parking (img/texturas/, de Yoshi): el suelo, las plazas con su raya y la pared de
// hormigón con su banda de peligro. `geometria(pl)` (pura, se prueba con node) saca de una planta los rectángulos con su UV
// (los 15 números por vértice de gl/texturas.js); `carga()` baja las tres imágenes y `construye(pl)` hace sus mallas. Se pintan
// encima de lo que ya hace escenario.js (el suelo de color, las paredes), que se ve si una textura no llega: nunca queda feo.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const NOMBRES = ['suelo', 'plaza', 'pared'];
  const ALTO_PARED = 1.7, REPITE_SUELO = 2, REPITE_PARED = 3;   // casillas que cubre una vez la imagen del suelo y de la pared
  const Y_SUELO = 0.006, X_PARED = 0.02;                          // un pelo por encima del suelo de color y por dentro del zócalo

  // Un rectángulo en un lienzo de datos: 4 vértices (posición, normal, color blanco, sin brillo, sin contorno, UV) y 2 triángulos.
  // `puntos`: cuatro [x, y, z, u, v] en orden antihorario visto desde la normal.
  function rectangulo(acum, puntos, normal) {
    const base = acum.datos.length / 15;
    for (const [x, y, z, u, v] of puntos) acum.datos.push(x, y, z, normal[0], normal[1], normal[2], 1, 1, 1, 0, 0, 0, 0, u, v);
    acum.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const vacio = () => ({ datos: [], indices: [] });
  const sello = (a) => ({ datos: new Float32Array(a.datos), indices: new Uint16Array(a.indices) });

  function casilla(acum, x, y, repite) {
    const u = (px) => px / repite, v = (pz) => pz / repite;
    rectangulo(acum, [[x, Y_SUELO, y, u(x), v(y)], [x, Y_SUELO, y + 1, u(x), v(y + 1)], [x + 1, Y_SUELO, y + 1, u(x + 1), v(y + 1)], [x + 1, Y_SUELO, y, u(x + 1), v(y)]], [0, 1, 0]);
  }
  function plaza(acum, x, y) {
    rectangulo(acum, [[x, Y_SUELO, y, 0, 0], [x, Y_SUELO, y + 1, 0, 1], [x + 1, Y_SUELO, y + 1, 1, 1], [x + 1, Y_SUELO, y, 1, 0]], [0, 1, 0]);
  }
  // La pared de un lado, entera de arriba abajo del mapa: la imagen se repite a lo largo, con el zócalo amarillo abajo (v = 1).
  function lado(acum, x, largo, haciaDentro) {
    const u1 = largo / REPITE_PARED, a = [x, 0, 0, 0, 1], b = [x, ALTO_PARED, 0, 0, 0], c = [x, ALTO_PARED, largo, u1, 0], d = [x, 0, largo, u1, 1];
    if (haciaDentro > 0) rectangulo(acum, [a, b, c, d], [1, 0, 0]);
    else rectangulo(acum, [a, d, c, b], [-1, 0, 0]);
  }

  // De una planta: { suelo, plaza, pared } con { datos: Float32Array, indices: Uint16Array } (o null si no hay nada de ese tipo).
  function geometria(pl) {
    const suelo = vacio(), plazas = vacio(), pared = vacio();
    for (let y = 0; y < pl.alto; y++) {
      for (let x = 0; x < pl.ancho; x++) {
        const t = pl.tipo(x, y);
        if (t === '#' || t === 'M' || t === 'G') continue;   // la meta y la garita conservan su color
        if (t === 'C' || t === 'X') plaza(plazas, x, y); else casilla(suelo, x, y, REPITE_SUELO);
      }
    }
    lado(pared, X_PARED, pl.alto, 1);
    lado(pared, pl.ancho - X_PARED, pl.alto, -1);
    const f = (a) => (a.indices.length ? sello(a) : null);
    return { suelo: f(suelo), plaza: f(plazas), pared: f(pared) };
  }

  const imagenes = {};
  // Baja las tres imágenes. Nunca falla: la que no llegue se queda sin poner y esa parte sigue con el color de siempre.
  async function carga() {
    await Promise.all(NOMBRES.map(async (n) => {
      try {
        const src = 'img/texturas/' + n + '.jpg';
        const r = await fetch(typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src, { signal: AbortSignal.timeout(15000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        imagenes[n] = await createImageBitmap(await r.blob());
      } catch (e) {
        console.warn('Spy: no se pudo cargar la textura «' + n + '»; el suelo y las paredes siguen de color.', e);
      }
    }));
    return Object.keys(imagenes).length;
  }
  // Las mallas de una planta: una por textura que haya llegado. Se pintan sin contorno (son planas).
  function construye(pl) {
    const g = geometria(pl), mallas = [];
    for (const n of NOMBRES) if (g[n] && imagenes[n]) mallas.push(S.gl.mallaGlb(g[n], imagenes[n], n !== 'plaza'));
    return mallas;
  }
  S.texturasEscenario = Object.freeze({ geometria, carga, construye });
})(SPY);

;
// Fans of Spy · ADAPTADORES · El escenario: convierte el mapa de una planta en UNA malla fija con todo lo que no se mueve (el
// suelo con sus baldosas y las rayas de las plazas, las paredes de alrededor, los pilares, los postes de las cámaras y la puerta
// verde de la meta) y una lista de «piezas» con modelo de Yoshi que escena.js pinta cada imagen: los coches aparcados (un solo
// modelo, teñido de un color por casilla), el cochazo del CEO, la barrera y la garita. Si el modelo de una pieza no se pudo
// cargar, va por código dentro de la malla fija, como antes. También dice dónde cuelgan los focos que hacen los charcos de luz.
// Una casilla mide 1; el centro de la casilla (x, y) del mapa está en el punto (x + 0,5, y + 0,5) del suelo.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const GL = S.gl, M = GL.M, F = S.formas;
  const COCHES = ['#5b6d92', '#8795b3', '#42517a', '#8f5a63', '#4f8088', '#b7bfcd', '#6d7c9b'];
  // El tinte del coche de Yoshi en cada plaza. Multiplica su textura (azul), así que no hay rojos: son azules, verdes agua,
  // marinos y grises. El primero (blanco) es el coche tal cual.
  const TINTES = [[1, 1, 1, 0], [0.62, 1, 0.78, 0], [0.55, 0.6, 0.8, 0], [1, 0.82, 0.62, 0], [0.75, 0.82, 0.9, 0], [0.4, 0.75, 0.75, 0], [0.9, 0.95, 1, 0]].map((c) => new Float32Array(c));
  const PARED = '#2b3350', ZOCALO = '#f2c230', NEGRO = '#11131c', GARITA = '#0e7c8c', LUNA = '#16233d';
  const ALTO = 1.7;

  function suelo(b, pl) {
    F.plano(b, { x0: -8, z0: -8, x1: pl.ancho + 8, z1: pl.alto + 8, y: 0, color: '#10162a' });
    for (let y = 0; y < pl.alto; y++) {
      for (let x = 0; x < pl.ancho; x++) {
        const t = pl.tipo(x, y);
        if (t === '#') continue;
        const color = t === 'M' ? '#1fa85a' : t === 'G' ? '#17404a' : 'CX'.includes(t) ? '#191f33' : (x + y) % 2 ? '#232a40' : '#1f2539';
        F.plano(b, { x0: x + 0.03, z0: y + 0.03, x1: x + 0.97, z1: y + 0.97, y: 0.004, color, emi: t === 'M' ? 0.55 : 0 });
        if ('CX'.includes(t)) for (const lx of [x + 0.02, x + 0.94]) F.plano(b, { x0: lx, z0: y + 0.04, x1: lx + 0.04, z1: y + 0.96, y: 0.008, color: '#cfd6e8', emi: 0.2 });
      }
    }
    // el recuadro amarillo de la entrada, pintado en el suelo de la casilla de salida
    const s = pl.salida, g = 0.07;
    for (const [x0, z0, x1, z1] of [[0.1, 0.1, 0.9, 0.1 + g], [0.1, 0.9 - g, 0.9, 0.9], [0.1, 0.1, 0.1 + g, 0.9], [0.9 - g, 0.1, 0.9, 0.9]]) {
      F.plano(b, { x0: s.x + x0, z0: s.y + z0, x1: s.x + x1, z1: s.y + z1, y: 0.008, color: '#ffd23f', emi: 0.35 });
    }
  }

  function pared(b, x, z, alto = ALTO) {
    F.caja(b, { x: x + 0.5, y: 0, z: z + 0.5, sx: 1, sy: alto, sz: 1, color: PARED });
    F.caja(b, { x: x + 0.5, y: 0, z: z + 0.5, sx: 1.03, sy: 0.14, sz: 1.03, color: '#3d476b' });
    F.caja(b, { x: x + 0.5, y: alto - 0.12, z: z + 0.5, sx: 1.03, sy: 0.12, sz: 1.03, color: '#3d476b' });
  }
  // Las paredes que rodean la planta: a los lados, altas; por abajo (del lado de la cámara), un bordillo bajo para no tapar la vista.
  function contorno(b, pl) {
    for (let y = -1; y < pl.alto; y++) { pared(b, -1, y); pared(b, pl.ancho, y); }
    F.caja(b, { x: pl.ancho / 2, y: 0, z: pl.alto + 0.08, sx: pl.ancho + 2, sy: 0.1, sz: 0.16, color: '#3d476b' });
  }
  // Un pilar: más bajo que las paredes, para que no tape las casillas de detrás (tapa la vista de los guardias igual).
  function pilar(b, x, z) {
    F.caja(b, { x: x + 0.5, y: 0, z: z + 0.5, sx: 0.56, sy: 1, sz: 0.56, color: '#39425f' });
    F.caja(b, { x: x + 0.5, y: 1, z: z + 0.5, sx: 0.64, sy: 0.08, sz: 0.64, color: '#4a5479' });
    F.caja(b, { x: x + 0.5, y: 0, z: z + 0.5, sx: 0.6, sy: 0.16, sz: 0.6, color: ZOCALO });
    F.caja(b, { x: x + 0.5, y: 0.3, z: z + 0.5, sx: 0.6, sy: 0.12, sz: 0.6, color: NEGRO });
    F.caja(b, { x: x + 0.5, y: 0.42, z: z + 0.5, sx: 0.6, sy: 0.12, sz: 0.6, color: ZOCALO });
  }

  // Un coche aparcado en su casilla, mirando al norte o, del revés, al sur. El del CEO es dorado, más bajo y con alerón.
  function coche(b, x, z, color, alReves, ceo) {
    F.con(b, M.une(M.traslada(x + 0.5, 0, z + 0.5), M.rotaY(alReves ? Math.PI : 0)), () => {
      F.caja(b, { x: 0, y: 0.1, z: 0, sx: 0.72, sy: ceo ? 0.22 : 0.27, sz: 0.92, color, arriba: [0.95, 0.96] });
      F.caja(b, { x: 0, y: ceo ? 0.32 : 0.37, z: 0.06, sx: 0.62, sy: ceo ? 0.17 : 0.22, sz: 0.5, color: LUNA, arriba: [0.84, 0.72] });
      F.caja(b, { x: 0, y: ceo ? 0.49 : 0.59, z: 0.06, sx: 0.53, sy: 0.03, sz: 0.37, color });
      for (const lx of [-0.33, 0.33]) for (const lz of [-0.28, 0.3]) F.con(b, M.une(M.traslada(lx, 0.115, lz), M.rotaZ(Math.PI / 2)), () => F.cilindro(b, { x: 0, y: -0.055, z: 0, r: 0.115, h: 0.11, color: NEGRO, lados: 10 }));
      for (const lx of [-0.22, 0.22]) {
        F.caja(b, { x: lx, y: 0.22, z: -0.462, sx: 0.15, sy: 0.07, sz: 0.02, color: '#ffe9a8', emi: 1 });
        F.caja(b, { x: lx * 1.1, y: 0.22, z: 0.462, sx: 0.13, sy: 0.06, sz: 0.02, color: '#ff3b3b', emi: 0.9 });
      }
      F.caja(b, { x: 0, y: 0.1, z: -0.465, sx: 0.5, sy: 0.07, sz: 0.02, color: NEGRO });
      if (!ceo) return;
      F.caja(b, { x: 0, y: 0.4, z: 0.42, sx: 0.66, sy: 0.03, sz: 0.12, color: NEGRO });
      for (const lx of [-0.26, 0.26]) F.caja(b, { x: lx, y: 0.3, z: 0.42, sx: 0.04, sy: 0.1, sz: 0.04, color: NEGRO });
      F.caja(b, { x: 0, y: 0.325, z: -0.2, sx: 0.12, sy: 0.006, sz: 0.5, color: NEGRO });
    });
  }

  // Los tramos seguidos de una misma letra en cada fila: [{ x0, x1, y }] (x1 sin incluir).
  function tramos(pl, letra) {
    const lista = [];
    for (let y = 0; y < pl.alto; y++) {
      for (let x = 0; x < pl.ancho; x++) {
        if (pl.tipo(x, y) !== letra) continue;
        const x0 = x;
        while (x < pl.ancho && pl.tipo(x, y) === letra) x++;
        lista.push({ x0, x1: x, y });
      }
    }
    return lista;
  }
  // La barrera: un poste en el extremo que toca la garita (o el izquierdo) y el brazo a rayas rojas y blancas.
  function barrera(b, pl, t) {
    const poste = pl.tipo(t.x1, t.y) === 'G' ? t.x1 - 0.1 : t.x0 + 0.1, z = t.y + 0.5;
    F.caja(b, { x: poste, y: 0, z, sx: 0.18, sy: 0.82, sz: 0.18, color: ZOCALO });
    F.caja(b, { x: poste, y: 0.82, z, sx: 0.2, sy: 0.06, sz: 0.2, color: NEGRO });
    const n = Math.round((t.x1 - t.x0) / 0.25);
    for (let i = 0; i < n; i++) F.caja(b, { x: t.x0 + (i + 0.5) * 0.25, y: 0.62, z, sx: 0.25, sy: 0.07, sz: 0.07, color: i % 2 ? '#f4f1ea' : '#e5484d' });
  }
  // La garita: una tarima, dos muretes (norte y sur), cuatro postes y el marco del techo, sin tejado para que se vea al vigilante.
  function garita(b, t) {
    const cx = (t.x0 + t.x1) / 2, largo = t.x1 - t.x0 - 0.08, z = t.y + 0.5;
    F.caja(b, { x: cx, y: 0, z, sx: largo, sy: 0.03, sz: 0.92, color: '#17404a' });
    for (const lz of [-0.44, 0.44]) {
      F.caja(b, { x: cx, y: 0, z: z + lz, sx: largo, sy: 0.4, sz: 0.06, color: GARITA });
      F.caja(b, { x: cx, y: 1.28, z: z + lz, sx: largo + 0.06, sy: 0.07, sz: 0.09, color: GARITA });
      for (const lx of [t.x0 + 0.07, t.x1 - 0.07]) F.caja(b, { x: lx, y: 0, z: z + lz, sx: 0.08, sy: 1.3, sz: 0.08, color: '#0a5c68' });
    }
    for (const lx of [t.x0 + 0.07, t.x1 - 0.07]) F.caja(b, { x: lx, y: 1.28, z, sx: 0.09, sy: 0.07, sz: 0.94, color: GARITA });
    F.cilindro(b, { x: t.x1 - 0.07, y: 1.35, z: z + 0.44, r: 0.06, h: 0.1, color: '#ffb400', emi: 1, lados: 8 });
  }
  function poste(b, x, z) {
    F.cilindro(b, { x: x + 0.5, y: 0, z: z + 0.5, r: 0.12, h: 0.06, color: NEGRO, lados: 10 });
    F.cilindro(b, { x: x + 0.5, y: 0, z: z + 0.5, r: 0.045, h: 1.45, color: '#39425f', lados: 8 });
  }
  // La puerta de la meta, en la pared de arriba: el hueco con las hojas del ascensor al fondo, el dintel y el cartel verde encendido.
  function puerta(b, x, z) {
    F.caja(b, { x: x + 0.5, y: 1.25, z: z + 0.5, sx: 1, sy: ALTO - 1.25, sz: 1, color: PARED });
    for (const lx of [0.04, 0.96]) F.caja(b, { x: x + lx, y: 0, z: z + 0.5, sx: 0.08, sy: 1.25, sz: 1, color: '#39425f' });
    for (const lx of [0.29, 0.71]) F.caja(b, { x: x + lx, y: 0, z: z + 0.12, sx: 0.4, sy: 1.25, sz: 0.08, color: '#51628f' });
    F.caja(b, { x: x + 0.5, y: 1.3, z: z + 1.0, sx: 0.72, sy: 0.14, sz: 0.04, color: '#3dff9a', emi: 1 });
  }

  // Los focos del techo: dos filas a lo largo de la planta, cada 3 casillas. Cada uno es [x, z, radio de su charco de luz].
  function focos(pl) {
    const lista = [];
    for (let z = 1.5; z < pl.alto; z += 3) for (const k of [0.25, 0.75]) lista.push([pl.ancho * k, z, 3.3]);
    return lista;
  }

  // Un color de coche que depende solo de su casilla (siempre el mismo en la misma planta).
  const indiceDe = (x, y) => (x * 7 + y * 13) % COCHES.length;
  const colorDe = (x, y) => COCHES[indiceDe(x, y)];
  const PIEZAS = {
    '#': (b, pl, x, y) => pared(b, x, y),
    P: (b, pl, x, y) => pilar(b, x, y),
    C: (b, pl, x, y) => coche(b, x, y, colorDe(x, y), (x + y) % 2 === 1, false),
    X: (b, pl, x, y) => coche(b, x, y, '#f5b82e', false, true),
    K: (b, pl, x, y) => poste(b, x, y),
    M: (b, pl, x, y) => puerta(b, x, y),
  };

  // ---------- las piezas con modelo de Yoshi: { modelo, matriz, tinte, tramo } ----------
  const enCasilla = (x, y, giro) => M.une(M.traslada(x + 0.5, 0, y + 0.5), M.rotaY(giro));
  // Un coche aparcado (la mitad del revés, mirando al sur) o el cochazo del CEO, sin teñir.
  function pzCoche(G, x, y, ceo) {
    if (ceo) return { modelo: 'cochazo', matriz: M.mul(enCasilla(x, y, 0), G.cochazo.ajuste), tinte: null };
    return { modelo: 'coche', matriz: M.mul(enCasilla(x, y, (x + y) % 2 === 1 ? Math.PI : 0), G.coche.ajuste), tinte: TINTES[indiceDe(x, y)] };
  }
  // La barrera estirada a su tramo, con el poste en el extremo que toca la garita (o el izquierdo). El poste del modelo va en su −z.
  function pzBarrera(G, pl, t) {
    const derecha = pl.tipo(t.x1, t.y) === 'G', A = S.cargaModelos.AJUSTE.barrera;
    const ajuste = S.cargaModelos.ajuste(G.barrera.minimo, G.barrera.maximo, { alto: A.alto, fondo: A.fondo, giro: derecha ? -Math.PI / 2 : Math.PI / 2, largo: t.x1 - t.x0 });
    return { modelo: 'barrera', matriz: M.mul(M.traslada((t.x0 + t.x1) / 2, 0, t.y + 0.5), ajuste), tinte: null };
  }
  // La garita estirada a lo largo de su tramo y con el fondo de una casilla. `tramo`: escena.js la pinta medio transparente
  // cuando hay alguien dentro (el modelo tiene tejado y taparía al vigilante).
  function pzGarita(G, t) {
    const A = S.cargaModelos.AJUSTE.garita;
    const ajuste = S.cargaModelos.ajuste(G.garita.minimo, G.garita.maximo, { alto: A.alto, giro: A.giro, largo: t.x1 - t.x0 - 0.08, fondo: 0.92 });
    return { modelo: 'garita', matriz: M.mul(M.traslada((t.x0 + t.x1) / 2, 0, t.y + 0.5), ajuste), tinte: null, tramo: t };
  }

  // Las casillas: lo que tiene modelo cargado va a `piezas`; lo demás, por código a la malla fija.
  function casillas(b, pl, G, piezas) {
    for (let y = 0; y < pl.alto; y++) {
      for (let x = 0; x < pl.ancho; x++) {
        const t = pl.tipo(x, y);
        if (t === 'C' && G.coche) piezas.push(pzCoche(G, x, y, false));
        else if (t === 'X' && G.cochazo) piezas.push(pzCoche(G, x, y, true));
        else if (PIEZAS[t]) PIEZAS[t](b, pl, x, y);
      }
    }
  }
  function tramosConModelo(b, pl, G, piezas) {
    for (const t of tramos(pl, '=')) { if (G.barrera) piezas.push(pzBarrera(G, pl, t)); else barrera(b, pl, t); }
    for (const t of tramos(pl, 'G')) { if (G.garita) piezas.push(pzGarita(G, t)); else garita(b, t); }
  }

  // Se construye al abrir la planta por primera vez, ya con los modelos de Yoshi cargados (principal.js espera a la carga).
  function construye(pl) {
    const b = F.nueva(), piezas = [], G = S.modelos.glb || {};
    suelo(b, pl);
    contorno(b, pl);
    casillas(b, pl, G, piezas);
    tramosConModelo(b, pl, G, piezas);
    return { malla: GL.malla(F.datos(b)), piezas, focos: focos(pl), texturadas: S.texturasEscenario.construye(pl) };
  }

  S.escenario = Object.freeze({ construye, tramos });
})(SPY);

;
// Fans of Spy · ADAPTADORES · La animación: lo que SE VE de la partida. El dominio resuelve cada jugada de golpe y deja una lista
// de eventos; aquí cada evento se convierte en uno o varios «actos» con su duración (un paso, un giro, la caja que cae, una onda
// de ruido…) que se reproducen en orden, uno detrás de otro. Mientras quedan actos, la pantalla no admite jugadas (un toque los
// acelera). `v` es la vista: dónde está y hacia dónde mira cada uno ahora mismo en pantalla, que va por detrás de la partida.
// Lo que suena y lo que se escribe en pantalla lo hacen los `efectos` que pasa principal.js: { suena, cartel, carta, roba, pasa }.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const R = S.rejilla;
  const TAU = Math.PI * 2;
  // El giro (alrededor del eje vertical) con el que un modelo que mira al norte queda mirando en la dirección `dir` (0 a 7).
  const anguloDe = (dir) => Math.atan2(-R.DIRS[dir].x, -R.DIRS[dir].y);
  const haciaAngulo = (a, va, k) => a + ((((va - a + Math.PI) % TAU) + TAU) % TAU - Math.PI) * k;
  const PASO = { puntillas: 0.2, andar: 0.15, carrera: 0.1, guardia: 0.17, alerta: 0.11 };

  const nueva = () => ({ t: 0, agente: null, guardias: new Map(), camaras: new Map(), objetos: [], ondas: [], bala: null, temblor: 0, destello: 0,
    alerta: { activa: false, turnos: 0 }, vida: 0, cola: [], acto: null, rapido: 1, alVaciar: null });

  // Pone la vista tal como está la partida, sin animar (al empezar una planta y al rebobinar).
  function sincroniza(v, p, planta) {
    const a = p.agente, giro = anguloDe(a.dir);
    v.agente = { x: a.x + 0.5, z: a.y + 0.5, dir: a.dir, giro, giroVa: giro, modo: 'quieto', fase: 0, caja: a.oculto ? 1 : 0, cajaVa: a.oculto ? 1 : 0 };
    v.guardias = new Map(p.guardias.map((g) => {
      const datos = (planta.datos.guardias || []).find((d) => d.id === g.id) || {}, caido = g.estado === 'derribado' ? 1 : 0;
      return [g.id, { id: g.id, tipo: g.tipo, patinete: !!datos.patinete, x: g.x + 0.5, z: g.y + 0.5, dir: g.dir, giro: anguloDe(g.dir), giroVa: anguloDe(g.dir),
        estado: g.estado, anda: false, fase: 0, caido, caidoVa: caido, fuera: g.escondido ? 1 : 0, fueraVa: g.escondido ? 1 : 0, embiste: 0 }];
    }));
    v.camaras = new Map(p.camaras.map((c) => [c.id, { id: c.id, x: c.x + 0.5, z: c.y + 0.5, dir: c.dirs[c.i], giro: anguloDe(c.dirs[c.i]), giroVa: anguloDe(c.dirs[c.i]) }]));
    v.objetos = p.objetos.map((o) => ({ tipo: o.tipo, x: o.x + 0.5, z: o.y + 0.5 }));
    Object.assign(v, { ondas: [], bala: null, cola: [], acto: null, alVaciar: null, rapido: 1, temblor: 0, destello: 0, vida: a.vida, alerta: { activa: p.alerta.activa, turnos: p.alerta.turnos } });
  }

  const quien = (v, id) => (id === 'agente' ? v.agente : v.guardias.get(id) || v.camaras.get(id));
  // Pone a alguien mirando hacia `dir` (el giro se ve después, suavizado).
  const encara = (v, id, dir) => { const q = quien(v, id); q.dir = dir; q.giroVa = anguloDe(dir); return q; };
  const onda = (v, x, z, radio, color) => { v.ondas.push({ x, z, radio, color, t: 0, dur: 0.55 }); };

  // Un paso de alguien hasta la casilla siguiente.
  function actoPaso(q, paso, dur, alEmpezar) {
    let x0 = 0, z0 = 0;
    return {
      dur,
      alEmpezar(v) { x0 = q.x; z0 = q.z; q.dir = paso.dir; q.giroVa = anguloDe(paso.dir); if (alEmpezar) alEmpezar(v); },
      paso(v, k) { q.x = x0 + (paso.x + 0.5 - x0) * k; q.z = z0 + (paso.y + 0.5 - z0) * k; },
    };
  }
  function actosMueve(v, ev, fx) {
    const esAgente = ev.quien === 'agente', q = quien(v, ev.quien);
    const dur = esAgente ? PASO[ev.modo === 'andar' ? 'andar' : ev.modo] || PASO.andar : q.estado === 'alerta' ? PASO.alerta : PASO.guardia;
    const actos = ev.camino.map((paso) => actoPaso(q, paso, dur, () => {
      if (esAgente) q.modo = ev.modo === 'carrera' ? 'corre' : ev.modo === 'puntillas' ? 'puntillas' : 'anda'; else q.anda = true;
      fx.suena(esAgente ? (ev.modo === 'puntillas' ? 'spyPuntillas' : 'spyPaso') : q.patinete ? 'spyPatinete' : 'spyPasoRobot');
    }));
    actos.push({ dur: 0, alEmpezar() { if (esAgente) q.modo = 'quieto'; else q.anda = false; } });
    return actos;
  }

  // Cada evento del dominio, convertido en actos. Los que solo avisan (un cartel, un sonido) duran lo justo para leerse.
  const ACTOS = {
    mueve: actosMueve,
    gira: (v, ev) => [{ dur: 0.2, alEmpezar() { encara(v, ev.quien, ev.dir); } }],
    estado: (v, ev, fx) => [{ dur: ev.estado === 'alerta' ? 0.12 : 0.25, alEmpezar() {
      const g = v.guardias.get(ev.quien);
      g.estado = ev.estado;
      if (ev.estado === 'sospecha') fx.suena('spySospecha');
      if (ev.estado !== 'cafe') return;
      v.objetos = v.objetos.filter((o) => Math.floor(o.x) !== Math.floor(g.x) || Math.floor(o.z) !== Math.floor(g.z));
      fx.suena('spySorbo'); fx.cartel('El Becario se para a por su café', 'bien');
    } }],
    alerta: (v, ev, fx) => [{ dur: 0.55, alEmpezar() { v.alerta = { activa: true, turnos: S.AJ.alerta.turnos }; v.destello = 1; v.temblor = 0.5; fx.suena('spyAlerta'); fx.cartel('¡ALERTA!', 'mal'); } }],
    calma: (v, ev, fx) => [{ dur: 0.4, alEmpezar() { v.alerta = { activa: false, turnos: 0 }; fx.suena('spyCalma'); fx.cartel('Vuelve la calma', 'bien'); } }],
    cuenta: (v, ev) => [{ dur: 0, alEmpezar() { v.alerta.turnos = ev.turnos; } }],
    ruido: (v, ev, fx) => [{ dur: 0.25, alEmpezar() { onda(v, ev.x + 0.5, ev.y + 0.5, ev.radio + 0.5, [1, 0.6, 0.15]); fx.suena('spyRuido'); } }],
    toc: (v, ev, fx) => [{ dur: 0.4, alEmpezar() { onda(v, ev.x + 0.5, ev.y + 0.5, 1.2, [1, 0.82, 0.25]); fx.suena('spyToc'); } }],
    carta: (v, ev, fx) => [{ dur: 0.28, alEmpezar() { fx.carta(ev); fx.suena('spyCarta'); } }],
    caja: (v, ev, fx) => [{ dur: 0.35, alEmpezar() { v.agente.cajaVa = 1; fx.suena('spyCaja'); } }],
    sale: (v) => [{ dur: 0.12, alEmpezar() { v.agente.cajaVa = 0; v.agente.caja = 0; } }],
    descubre: (v, ev, fx) => [{ dur: 0.3, alEmpezar() { encara(v, ev.quien, ev.dir); v.agente.cajaVa = 0; fx.cartel('¡Se ha topado contigo!', 'mal'); } }],
    deja: (v, ev, fx) => [{ dur: 0.2, alEmpezar() { v.objetos.push({ tipo: ev.tipo, x: ev.x + 0.5, z: ev.y + 0.5 }); fx.suena('spyDeja'); } }],
    derriba: (v, ev, fx) => [{ dur: 0.4, alEmpezar() { const g = v.guardias.get(ev.quien); g.estado = 'derribado'; g.caidoVa = 1; onda(v, g.x, g.z, 0.9, [1, 1, 1]); fx.suena('spyDerriba'); } }],
    esconde: (v, ev, fx) => [{ dur: 0.35, alEmpezar() { v.guardias.get(ev.quien).fueraVa = 1; fx.suena('spyEsconde'); fx.cartel('Guardia escondido', 'bien'); } }],
    disparo: (v, ev, fx) => [{ dur: 0.18, alEmpezar() { const g = v.guardias.get(ev.quien); v.bala = { x0: v.agente.x, z0: v.agente.z, x1: g.x, z1: g.z, k: 0 }; fx.suena('spyDisparo'); },
      paso(v2, k) { if (v.bala) v.bala.k = k; }, alAcabar() { v.bala = null; fx.suena('spyGolpe'); } }],
    golpe: (v, ev, fx) => [{ dur: 0.4, alEmpezar() { encara(v, ev.quien, ev.dir).embiste = 1; v.vida = ev.vida; v.destello = 0.8; v.temblor = 0.6; fx.suena('spyGolpe'); fx.cartel('Pierdes ' + ev.dano + ' de vida', 'mal'); } }],
    cura: (v, ev, fx) => [{ dur: 0.3, alEmpezar() { v.vida = ev.vida; fx.suena('spyCura'); fx.cartel('Recuperas vida', 'bien'); } }],
    descanso: (v, ev, fx) => [{ dur: 0.2, alEmpezar() { fx.suena('spyCura'); fx.cartel('Coste del turno: ' + ev.gasto, 'bien'); } }],
    plano: (v, ev, fx) => [{ dur: 0.25, alEmpezar() { fx.suena('spyCarta'); fx.cartel('Ves todos los conos', 'bien'); } }],
    roba: (v, ev, fx) => [{ dur: 0.18, alEmpezar() { fx.roba(ev); } }],
    rebaraja: (v, ev, fx) => [{ dur: 0.5, alEmpezar() { fx.suena('spyBaraja'); fx.cartel('Mazo rebarajado: +' + ev.coste + ' de coste', 'mal'); } }],
    secreto: (v, ev, fx) => [{ dur: 0.7, alEmpezar() { onda(v, ev.x + 0.5, ev.y + 0.5, 1.4, [1, 0.82, 0.25]); fx.suena('spySecreto'); fx.cartel('¡El cochazo del CEO! Clips extra', 'bien'); } }],
    cuerpo: (v, ev, fx) => [{ dur: 0.35, alEmpezar() { fx.cartel('Han visto a un compañero en el suelo', 'mal'); } }],
    pasa: (v, ev, fx) => [{ dur: 0.12, alEmpezar() { fx.pasa(ev); } }],
    turno: () => [],
    fin: (v, ev, fx) => [{ dur: 0.7, alEmpezar() { fx.suena(ev.como === 'meta' ? 'spyVictoria' : 'spyCaido'); } }],
  };

  // Pone en cola los actos de una lista de eventos. Al vaciarse la cola se llama a `alVaciar`.
  function reproduce(v, eventos, fx, alVaciar) {
    for (const ev of eventos) { const hace = ACTOS[ev.t]; if (hace) v.cola.push(...hace(v, ev, fx)); }
    v.alVaciar = alVaciar || null;
  }
  const ocupada = (v) => !!(v.acto || v.cola.length);

  // Lo que se suaviza solo en cada imagen: los giros, la caja, los guardias que caen o desaparecen, las ondas y los temblores.
  function suaviza(v, dt) {
    const k = Math.min(1, dt * 14), a = v.agente;
    a.giro = haciaAngulo(a.giro, a.giroVa, k); a.caja += (a.cajaVa - a.caja) * Math.min(1, dt * 9);
    a.fase += dt * (a.modo === 'corre' ? 20 : a.modo === 'puntillas' ? 11 : 15);
    for (const g of v.guardias.values()) {
      g.giro = haciaAngulo(g.giro, g.giroVa, k); g.fase += dt * 13;
      g.caido += (g.caidoVa - g.caido) * Math.min(1, dt * 10); g.fuera += (g.fueraVa - g.fuera) * Math.min(1, dt * 7);
      g.embiste = Math.max(0, g.embiste - dt * 3.5);
    }
    for (const c of v.camaras.values()) c.giro = haciaAngulo(c.giro, c.giroVa, Math.min(1, dt * 7));
    for (const o of v.ondas) o.t += dt;
    v.ondas = v.ondas.filter((o) => o.t < o.dur);
    v.temblor = Math.max(0, v.temblor - dt * 1.8); v.destello = Math.max(0, v.destello - dt * 1.6);
  }

  // Avanza la vista `dt` segundos: reproduce los actos que toquen (más deprisa si el jugador ha tocado para acelerar).
  function avanza(v, dt) {
    v.t += dt;
    suaviza(v, dt);
    let resto = dt * v.rapido;
    while (resto >= 0 && (v.acto || v.cola.length)) {
      if (!v.acto) { v.acto = v.cola.shift(); v.acto.t = 0; if (v.acto.alEmpezar) v.acto.alEmpezar(v); }
      const a = v.acto, usa = Math.min(resto, a.dur - a.t);
      a.t += usa; resto -= usa;
      if (a.paso) a.paso(v, a.dur ? a.t / a.dur : 1);
      if (a.t < a.dur - 1e-9) break;
      if (a.alAcabar) a.alAcabar(v);
      v.acto = null;
    }
    if (!ocupada(v) && v.alVaciar) { const f = v.alVaciar; v.alVaciar = null; v.rapido = 1; f(); }
  }

  S.animacion = Object.freeze({ nueva, sincroniza, reproduce, avanza, ocupada, anguloDe });
})(SPY);

;
// Fans of Spy · ADAPTADORES · Los bocadillos «!» y «?» que lleva un guardia encima de la cabeza: dibujos de cómic de Yoshi
// (img/caras/alerta.webp y duda.webp) en 2D, que miran siempre a la cámara. Se colocan como imágenes de la página sobre el lienzo,
// en el punto de pantalla donde cae la cabeza (se proyecta con la matriz de la cámara) y con un tamaño que baja con la distancia.
// Si una imagen no carga, la marca de «!» y «?» por código de escena.js se pinta igual: ver `disponible`.
// SPY.senales.pinta(lista): lista de { x, y, z, tipo: 'alerta' | 'duda', tamano } (en el mundo). Se llama una vez por imagen.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const GL = S.gl, TIPOS = ['alerta', 'duda'];
  const cara = t => { const src = 'img/caras/' + t + '.webp'; return typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src; };   // con su huella o su ?v= (NUCLEO.ruta, ADR 276); en los tests, sin core, tal cual
  const listas = {};      // tipo -> true cuando la imagen cargó
  let capa = null;        // el contenedor, encima del lienzo
  const pool = [];        // las imágenes que ya se crearon, para reutilizarlas

  for (const t of TIPOS) {
    const img = new Image();
    img.onload = () => { listas[t] = true; };
    img.onerror = () => { listas[t] = false; };   // sin imagen: sigue la marca de código
    img.src = cara(t);
  }
  const disponible = (tipo) => listas[tipo] === true;

  function creaCapa(lienzo) {
    const c = document.createElement('div');
    c.id = 'spy-senales'; c.setAttribute('aria-hidden', 'true');
    lienzo.parentElement.insertBefore(c, lienzo.nextSibling);
    return c;
  }
  // Pasa un punto del mundo a píxeles dentro del lienzo, y dice cuántos píxeles mide una unidad a esa distancia. null si queda detrás.
  function proyecta(m, x, y, z, ancho, alto) {
    const cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cw = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (cw <= 0.01) return null;
    return { px: (cx / cw * 0.5 + 0.5) * ancho, py: (1 - (cy / cw * 0.5 + 0.5)) * alto, unidad: Math.abs(m[5]) / cw * alto * 0.5 };
  }
  function imagen(i, tipo) {
    if (!pool[i]) { pool[i] = new Image(); pool[i].alt = ''; pool[i].className = 'spy-senal'; capa.append(pool[i]); }
    if (pool[i].dataset.tipo !== tipo) { pool[i].dataset.tipo = tipo; pool[i].src = cara(tipo); }
    return pool[i];
  }
  function pinta(lista) {
    const lienzo = GL.gl.canvas;
    if (!capa) capa = creaCapa(lienzo);
    // la capa se pone justo encima del lienzo, con su medida en píxeles de pantalla
    Object.assign(capa.style, { left: lienzo.offsetLeft + 'px', top: lienzo.offsetTop + 'px', width: lienzo.clientWidth + 'px', height: lienzo.clientHeight + 'px' });
    let usadas = 0;
    for (const s of lista) {
      const p = proyecta(GL.vp, s.x, s.y, s.z, lienzo.clientWidth, lienzo.clientHeight);
      if (!p) continue;
      const lado = Math.max(14, p.unidad * s.tamano), img = imagen(usadas++, s.tipo);
      Object.assign(img.style, { display: 'block', width: lado + 'px', height: lado + 'px', transform: 'translate(' + (p.px - lado / 2).toFixed(1) + 'px,' + (p.py - lado).toFixed(1) + 'px)' });
    }
    for (let i = usadas; i < pool.length; i++) pool[i].style.display = 'none';
  }
  // Quita los bocadillos de la pantalla (al salir de la partida).
  function limpia() { for (const img of pool) img.style.display = 'none'; }
  S.senales = Object.freeze({ pinta, limpia, disponible });
})(SPY);

;
// Fans of Spy · ADAPTADORES · La escena: pinta una imagen entera del parking a partir de la vista (animacion.js): el escenario fijo,
// las piezas con modelo de Yoshi (coches, cochazo, barrera y garita, medio transparente si hay alguien dentro), el agente (o su
// caja de mudanza con las orejas asomando), los Becarios con los ojos del color de su estado y su marca de «!» o «?», las
// cámaras, los cafés y, por encima, todo lo translúcido: los conos de visión (azul tranquilo, amarillo sospecha, rojo
// alerta, verde agua las cámaras), hacia dónde mira cada guardia, las casillas a las que se puede ir, el camino elegido (en rojo
// donde lo verían), el alcance del ruido, las ondas, las sombras y los haces de la meta y de la casilla que señala Lola. Usa los
// modelos de Yoshi (S.modelos.glb, cargamodelos.js) y, para el que no se haya cargado, el de código de siempre (modelos.js).
// E = { planta, mundo, vis, cam, marcas, verConos }.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const GL = S.gl, M = GL.M, R = S.rejilla;
  const COLOR = { tranquilo: [0.3, 0.72, 1], vuelve: [0.3, 0.72, 1], sospecha: [1, 0.8, 0.2], mira: [1, 0.8, 0.2], alerta: [1, 0.25, 0.22], cafe: [0.85, 0.55, 0.3], derribado: [0.16, 0.18, 0.24], camara: [0.12, 0.85, 0.7] };
  const IDENT = M.ident(), NIEBLA = [0.03, 0.045, 0.1], cache = new Map(), tintes = new Map();
  const con = (c, a) => [c[0], c[1], c[2], a];
  const tinte = (c) => { const k = c.join(); if (!tintes.has(k)) tintes.set(k, new Float32Array([c[0], c[1], c[2], 1])); return tintes.get(k); };
  const PERSONAJE = new Float32Array([1, 1, 1, 0.9]);   // los personajes llevan algo de luz propia para destacar en la penumbra
  const TRANSPARENCIA = 0.35;   // lo que tapa la garita cuando hay alguien dentro (0 = no se ve, 1 = opaca)
  const miran = (g) => g.estado !== 'derribado' && g.estado !== 'cafe';

  // La cámara y las luces de esta imagen: los 6 focos más cercanos a donde se mira y un temblor si acaban de pegar al agente.
  function luces(E) {
    const cam = E.cam, v = E.vis, cx = cam.x + cam.dx, cz = cam.z + cam.dz, focos = new Float32Array(24);
    const cerca = E.mundo.focos.slice().sort((a, b) => Math.hypot(a[0] - cx, a[1] - cz) - Math.hypot(b[0] - cx, b[1] - cz)).slice(0, 6);
    cerca.forEach((f, i) => focos.set([f[0], 0, f[1], f[2]], i * 4));
    const tiembla = v.temblor > 0 ? M.traslada(Math.sin(v.t * 71) * v.temblor * 0.09, 0, Math.cos(v.t * 53) * v.temblor * 0.09) : IDENT;
    return { vp: M.mul(cam.vp, tiembla), ojo: cam.ojo, dir: GL.V.norma([-0.45, 0.8, 0.5]), ambiente: [0.4, 0.46, 0.7], niebla: NIEBLA, nieblaD: [cam.dist + 5, cam.dist + 22], focos, grosor: 0.022 };
  }

  // La caja de mudanza (la de Yoshi si está cargada) y las orejas del agente asomando por arriba.
  function pintaCaja(E, a) {
    const t = E.vis.t, G = S.modelos.glb.caja, alto = G ? S.cargaModelos.AJUSTE.caja.alto : 0.6;
    const m = M.une(M.traslada(a.x, (1 - a.caja) * 1.2, a.z), M.rotaY(a.giro));
    GL.pinta(G ? G.malla : S.modelos.caja, G ? M.mul(m, G.ajuste) : m, PERSONAJE);
    if (a.caja > 0.9) GL.pinta(S.modelos.orejas, M.une(M.traslada(a.x, alto - 0.15 + Math.sin(t * 5) * 0.012, a.z), M.rotaY(a.giro + Math.sin(t * 1.3) * 0.2)), PERSONAJE);
  }
  const AMPLITUD = { anda: 0.55, corre: 0.9, puntillas: 0.3 };
  // La matriz base del agente (dónde está, hacia dónde mira, el bote al andar, agachado de puntillas, inclinado al correr):
  // de aquí cuelga todo su cuerpo. Es la del respaldo por código; el modelo de Yoshi usa baseJuguete.
  function baseAgente(a, t) {
    const amplitud = AMPLITUD[a.modo] || 0, bote = amplitud ? Math.abs(Math.sin(a.fase)) * 0.045 : Math.sin(t * 2.4) * 0.008;
    return M.une(M.traslada(a.x, bote, a.z), M.rotaY(a.giro), M.escala(1, a.modo === 'puntillas' ? 0.9 : 1, 1), M.rotaX(a.modo === 'corre' ? -0.22 : 0));
  }
  // La matriz de un modelo de Yoshi movido como figura de juguete (juguete.js): en su casilla, girado hacia donde mira, con su
  // saltito, balanceo, inclinación y aplastado (el aplastado sale desde los pies, que están en y = 0).
  function baseJuguete(x, y, z, giro, j) {
    return M.une(M.traslada(x, y + j.bote, z), M.rotaY(giro), M.rotaZ(j.balanceo), M.rotaX(j.inclina), M.escala(j.ancho, j.alto, j.ancho));
  }
  function pintaAgente(E) {
    const a = E.vis.agente, G = S.modelos.glb.crazybunny;
    if (a.caja > 0.02) pintaCaja(E, a);
    if (a.caja > 0.6) return;
    if (G) GL.pinta(G.malla, M.mul(baseJuguete(a.x, 0, a.z, a.giro, S.juguete.agente(a.modo, a.fase, E.vis.t)), G.ajuste), PERSONAJE);
    else pintaAgenteCodigo(baseAgente(a, E.vis.t), Math.sin(a.fase) * (AMPLITUD[a.modo] || 0));
  }
  // Respaldo: el agente por código, con los brazos y las piernas moviéndose al andar.
  function pintaAgenteCodigo(base, zanca) {
    const mo = S.modelos.agente;
    GL.pinta(mo.cuerpo, base, PERSONAJE);
    GL.pinta(mo.brazoI, M.une(base, M.traslada(-mo.hombro[0], mo.hombro[1], 0), M.rotaX(zanca)), PERSONAJE);
    GL.pinta(mo.brazoD, M.une(base, M.traslada(mo.hombro[0], mo.hombro[1], 0), M.rotaX(-zanca * 0.4)), PERSONAJE);
    for (const s of [-1, 1]) GL.pinta(mo.pierna, M.une(base, M.traslada(s * mo.cadera[0], mo.cadera[1], 0), M.rotaX(s * zanca)), PERSONAJE);
  }

  // Las estrellitas que dan vueltas sobre un guardia tumbado.
  function estrellas(x, y, z, t, a) {
    for (let i = 0; i < 3; i++) {
      const giro = t * 3.2 + i * Math.PI * 2 / 3, px = x + Math.cos(giro) * 0.24, pz = z + Math.sin(giro) * 0.24, r = 0.075, c = [1, 0.85, 0.25, a];
      GL.tri([px - r, y, pz], [px, y, pz - r], [px + r, y, pz], c); GL.tri([px - r, y, pz], [px + r, y, pz], [px, y, pz + r], c);
    }
  }

  // La matriz base de un guardia (dónde está, el empujón al embestir, subido al patinete, hacia dónde mira, tumbado al caer, más
  // grande si es vigilante y encogiéndose al desaparecer): de aquí cuelga todo su cuerpo. `alto` es lo que lo sube el patinete
  // por código (el Becario de Yoshi ya trae el suyo debajo). Con el modelo de Yoshi se le añade el vaivén de juguete.
  function baseGuardia(g, alto) {
    const k = (g.tipo === 'vigilante' ? 1.1 : 1) * (1 - g.fuera), d = R.DIRS[g.dir], empuje = g.embiste * 0.28;
    return M.une(M.traslada(g.x + d.x * empuje, alto + g.caido * 0.17, g.z + d.y * empuje), M.rotaY(g.giro), M.rotaX(g.caido * Math.PI / 2), M.escala(k, k, k));
  }
  // Dónde van, sobre el Becario de Yoshi (ya a su medida), los ojos de luz (en el visor) y la gorra del vigilante (en la cabeza).
  const VISOR = M.traslada(0, 0.695, -0.205), GORRA = M.une(M.traslada(0, 0.105, -0.02), M.escala(1.05, 1, 1.1));
  function pintaGuardia(E, g) {
    if (g.fuera > 0.97) return;
    const G = S.modelos.glb.becario, enPatinete = g.patinete && g.caido < 0.5, alto = enPatinete && !G ? 0.075 : 0, d = R.DIRS[g.dir];
    const ojos = tinte(COLOR[g.estado] || COLOR.tranquilo);
    let base = baseGuardia(g, alto);
    if (G) {
      // Figura de juguete: el vaivén va debajo de la base (caída, tamaño), así se tumba y encoge igual que antes.
      const j = S.juguete.guardia(g.anda && g.caido < 0.5, g.fase, E.vis.t);
      base = M.mul(base, M.une(M.traslada(0, j.bote, 0), M.rotaZ(j.balanceo), M.rotaX(j.inclina), M.escala(j.ancho, j.alto, j.ancho)));
      GL.pinta(G.malla, M.mul(base, G.ajuste), PERSONAJE);
      GL.pinta(S.modelos.ojosVisor, M.mul(base, VISOR), ojos, true);
      if (g.tipo === 'vigilante') GL.pinta(S.modelos.becario.gorra, M.mul(base, GORRA), PERSONAJE);
    } else pintaGuardiaCodigo(g, base, ojos, enPatinete);
    if (g.caido > 0.5) estrellas(g.x - d.x * 0.25, 0.62, g.z - d.y * 0.25, E.vis.t, 1 - g.fuera);
    pintaSenal(E, g, 1.22 + alto);
  }
  // Respaldo: el Becario por código, con sus ojos, su gorra, el brazo y las piernas moviéndose al andar y su patinete aparte.
  function pintaGuardiaCodigo(g, base, ojos, enPatinete) {
    const mo = S.modelos.becario, zanca = g.anda && !g.patinete ? Math.sin(g.fase) * 0.5 : 0;
    GL.pinta(mo.cuerpo, base, PERSONAJE);
    GL.pinta(mo.ojos, base, ojos, true);
    if (g.tipo === 'vigilante') GL.pinta(mo.gorra, base, PERSONAJE);
    GL.pinta(mo.brazoI, M.une(base, M.traslada(-mo.hombro[0], mo.hombro[1], 0), M.rotaX(zanca)), PERSONAJE);
    for (const s of [-1, 1]) GL.pinta(mo.pierna, M.une(base, M.traslada(s * mo.cadera[0], mo.cadera[1], 0), M.rotaX(-s * zanca)), PERSONAJE);
    if (enPatinete) GL.pinta(mo.patinete, M.une(M.traslada(g.x, 0, g.z), M.rotaY(g.giro)));
  }
  // Lo que lleva un guardia encima de la cabeza según su estado: «!» en alerta y «?» si sospecha. Mira siempre a la cámara.
  const SENAL = { alerta: 'exclama', sospecha: 'duda', mira: 'duda' };
  // Con los bocadillos de Yoshi (senales.js) cargados se apuntan para pintarlos en 2D encima de la imagen; si no, el modelo por código.
  const TIPO_SENAL = { alerta: 'alerta', sospecha: 'duda', mira: 'duda' }, senales = [];
  function pintaSenal(E, g, alto) {
    const y = alto + Math.sin(E.vis.t * 6) * 0.03, tipo = TIPO_SENAL[g.estado];
    if (tipo && S.senales.disponible(tipo)) { senales.push({ x: g.x, y: y + 0.22, z: g.z, tipo, tamano: 1.3 }); return; }
    const modelo = S.modelos[SENAL[g.estado]];
    if (modelo) GL.pinta(modelo, M.une(M.traslada(g.x, y, g.z), M.rotaY(E.cam.giro), M.escala(1.25, 1.25, 1.25)), tinte(COLOR[g.estado]));
  }

  // Lo que ve un vigía tal como está en pantalla (se guarda mientras no cambie de casilla ni de dirección).
  function conoDe(E, id, x, z, dir, ojos) {
    const clave = [E.planta.id, id, Math.floor(x), Math.floor(z), dir].join();
    if (!cache.has(clave)) {
      if (cache.size > 400) cache.clear();
      const celdas = S.vision.celdas(E.planta, { x: Math.floor(x), y: Math.floor(z), dir, alcance: ojos.alcance, apertura: ojos.apertura });
      cache.set(clave, { celdas, bordes: bordesDe(celdas) });
    }
    return cache.get(clave);
  }
  // El borde de una mancha de casillas: una tira fina por cada lado que no toca a otra casilla de la mancha.
  function bordesDe(celdas) {
    const dentro = new Set(celdas.map((q) => R.clave(q.x, q.y))), bordes = [], g = 0.08;
    for (const q of celdas) {
      if (!dentro.has(R.clave(q.x, q.y - 1))) bordes.push([q.x, q.y, q.x + 1, q.y + g]);
      if (!dentro.has(R.clave(q.x, q.y + 1))) bordes.push([q.x, q.y + 1 - g, q.x + 1, q.y + 1]);
      if (!dentro.has(R.clave(q.x - 1, q.y))) bordes.push([q.x, q.y, q.x + g, q.y + 1]);
      if (!dentro.has(R.clave(q.x + 1, q.y))) bordes.push([q.x + 1 - g, q.y, q.x + 1, q.y + 1]);
    }
    return bordes;
  }
  // Un cono de visión: la mancha entera de su color, que late un poco, y su borde bien marcado.
  function pintaCono(E, cono, color) {
    const a = 0.3 + Math.sin(E.vis.t * 3) * 0.05;
    for (const q of cono.celdas) GL.suelo(q.x, q.y, q.x + 1, q.y + 1, 0.014, con(color, a));
    for (const b of cono.bordes) GL.suelo(b[0], b[1], b[2], b[3], 0.018, con(color, 0.95));
  }
  // La punta de flecha en el suelo que dice hacia dónde mira un guardia: se ve siempre, aunque no se vean los conos.
  function pintaMirada(g) {
    const d = R.DIRS[g.dir], l = Math.hypot(d.x, d.y), dx = d.x / l, dz = d.y / l, c = con(COLOR[g.estado] || COLOR.tranquilo, 0.85);
    GL.tri([g.x + dx * 0.8, 0.02, g.z + dz * 0.8], [g.x + dx * 0.42 - dz * 0.2, 0.02, g.z + dz * 0.42 + dx * 0.2], [g.x + dx * 0.42 + dz * 0.2, 0.02, g.z + dz * 0.42 - dx * 0.2], c);
  }
  function pintaVigias(E) {
    const aj = S.AJ;
    for (const g of E.vis.guardias.values()) {
      if (g.fuera < 0.9) GL.anillo(g.x, g.z, 0, 0.27, 0.011, [0, 0, 0, 0.35 * (1 - g.fuera)], 14);
      if (!miran(g)) continue;
      pintaMirada(g);
      if (E.verConos) pintaCono(E, conoDe(E, g.id, g.x, g.z, g.dir, aj.guardias[g.tipo]), COLOR[g.estado] || COLOR.tranquilo);
    }
    for (const c of E.vis.camaras.values()) if (E.verConos) pintaCono(E, conoDe(E, c.id, c.x, c.z, c.dir, aj.camara), COLOR.camara);
  }

  // Lo que marca la pantalla al elegir una carta: a dónde se puede ir, el camino, a quién se puede atacar y hasta dónde llega el ruido.
  function pintaMarcas(E) {
    const m = E.marcas, t = E.vis.t, late = 0.5 + Math.sin(t * 6) * 0.5;
    for (const q of m.celdas) GL.suelo(q.x + 0.14, q.y + 0.14, q.x + 0.86, q.y + 0.86, 0.018, [0.25, 0.85, 1, 0.2 + late * 0.06]);
    for (const q of m.camino) {
      const visto = q.ven.length > 0, r = visto ? 0.2 : 0.11;
      GL.suelo(q.x + 0.5 - r, q.y + 0.5 - r, q.x + 0.5 + r, q.y + 0.5 + r, 0.022, visto ? [1, 0.2, 0.2, 0.95] : [1, 1, 1, 0.9]);
    }
    if (m.destino) GL.anillo(m.destino.x + 0.5, m.destino.y + 0.5, 0.3, 0.44, 0.024, [1, 0.82, 0.25, 0.95]);
    for (const g of m.guardias) GL.anillo(g.x + 0.5, g.y + 0.5, 0.36, 0.48, 0.024, m.guardia === g.id ? [1, 0.82, 0.25, 1] : [1, 0.35, 0.3, 0.55 + late * 0.4]);
    if (m.ruido) {
      const r = m.ruido, x0 = r.x - r.radio, x1 = r.x + r.radio + 1, z0 = r.y - r.radio, z1 = r.y + r.radio + 1, c = [1, 0.55, 0.12, 0.85], g = 0.07;
      GL.suelo(x0, z0, x1, z1, 0.016, [1, 0.55, 0.12, 0.07]);
      GL.suelo(x0, z0, x1, z0 + g, 0.02, c); GL.suelo(x0, z1 - g, x1, z1, 0.02, c); GL.suelo(x0, z0, x0 + g, z1, 0.02, c); GL.suelo(x1 - g, z0, x1, z1, 0.02, c);
    }
    if (m.guia) {
      GL.anillo(m.guia.x + 0.5, m.guia.y + 0.5, 0.32 + late * 0.06, 0.46 + late * 0.06, 0.026, [1, 0.82, 0.25, 0.95]);
      GL.haz(m.guia.x + 0.5, m.guia.y + 0.5, 0.26, 1.5, [1, 0.82, 0.25, 0.4]);
    }
  }

  function pintaSueltos(E) {
    const v = E.vis, t = v.t, meta = E.planta.meta;
    GL.haz(meta.x + 0.5, meta.y + 0.6, 0.34, 1.9, [0.24, 1, 0.6, 0.3 + Math.sin(t * 2.5) * 0.06]);
    GL.anillo(v.agente.x, v.agente.z, 0, 0.29, 0.011, [0, 0, 0, 0.38], 14);
    for (const o of v.objetos) GL.anillo(o.x, o.z, 0.2, 0.28 + Math.sin(t * 4) * 0.03, 0.016, [1, 0.6, 0.2, 0.7]);
    for (const o of v.ondas) { const k = o.t / o.dur, r = o.radio * (1 - (1 - k) * (1 - k)); GL.anillo(o.x, o.z, r * 0.84, r, 0.03, con(o.color, (1 - k) * 0.9)); }
    for (const s of E.secretos) if (!s.hecho) GL.anillo(s.x + 0.5, s.y + 0.5, 0.52, 0.58 + Math.sin(t * 3) * 0.03, 0.02, [1, 0.82, 0.25, 0.5]);
  }

  // Una cámara de vigilancia en lo alto de su poste. La de Yoshi trae el soporte detrás: se adelanta medio largo para que el
  // soporte quede en el poste y cuelga un poco más bajo que la cabeza por código (que tiene el origen en su enganche).
  function pintaCamara(c) {
    const G = S.modelos.glb.camara, m = M.une(M.traslada(c.x, 1.45, c.z), M.rotaY(c.giro));
    if (!G) { GL.pinta(S.modelos.camara, m); return; }
    const largo = (G.maximo[2] - G.minimo[2]) * S.cargaModelos.AJUSTE.camara.alto / (G.maximo[1] - G.minimo[1]);
    GL.pinta(G.malla, M.une(m, M.traslada(0, -0.3, -largo / 2), G.ajuste));
  }

  // Las piezas del escenario con modelo de Yoshi (escenario.js). Devuelve las que se han de ver medio transparentes (la garita
  // con alguien dentro), que se pintan después de todo lo opaco.
  function pintaPiezas(E) {
    const transparentes = [];
    for (const p of E.mundo.piezas) {
      if (p.tramo && hayDentro(E, p.tramo)) transparentes.push(p);
      else GL.pinta(S.modelos.glb[p.modelo].malla, p.matriz, p.tinte);
    }
    return transparentes;
  }
  const hayDentro = (E, t) => [...E.vis.guardias.values()].some((g) => g.fuera < 0.97 && Math.floor(g.z) === t.y && g.x >= t.x0 && g.x < t.x1);
  // Una pieza medio transparente: mezcla con lo de detrás con un alfa fijo (el sombreador da alfa 1, así que se usa el alfa
  // constante de WebGL) y sin escribir profundidad, para que se vea quien está dentro. Sin contorno: el borde negro hinchado
  // se vería como una sombra. Deja WebGL como estaba.
  function pintaTranslucida(p, alfa) {
    const gl = GL.gl;
    gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, alfa); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    gl.depthMask(false);
    GL.pinta(S.modelos.glb[p.modelo].malla, p.matriz, p.tinte, true);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }

  // Pinta la imagen entera.
  function pinta(E) {
    const v = E.vis;
    GL.empieza(luces(E));
    senales.length = 0;
    GL.pinta(E.mundo.malla, IDENT);
    for (const m of E.mundo.texturadas) GL.pinta(m, IDENT, null, true);   // suelo, plazas y pared de Yoshi, encima del suelo de color
    const transparentes = pintaPiezas(E);
    pintaAgente(E);
    for (const g of v.guardias.values()) pintaGuardia(E, g);
    for (const c of v.camaras.values()) pintaCamara(c);
    for (const o of v.objetos) GL.pinta(S.modelos.cafe, M.traslada(o.x, 0, o.z));
    if (v.bala) { const b = v.bala; GL.pinta(S.modelos.pelota, M.traslada(b.x0 + (b.x1 - b.x0) * b.k, 0.45 + Math.sin(b.k * Math.PI) * 0.3, b.z0 + (b.z1 - b.z0) * b.k), null, true); }
    for (const p of transparentes) pintaTranslucida(p, TRANSPARENCIA);
    pintaVigias(E);
    pintaMarcas(E);
    pintaSueltos(E);
    GL.pintaLote();
    S.senales.pinta(senales);
  }

  S.escena = Object.freeze({ pinta, COLOR });
})(SPY);

;
// Fans of Spy · ADAPTADORES · Las caras de la barra de turnos (CrazyBunny, el Becario, el vigilante y la cámara) y la de Lola.
// Son ilustraciones de Yoshi (img/caras/, webp con fondo transparente), recortadas a la cabeza cuando el dibujo es de cuerpo entero.
// Hasta que llega la imagen (o si no llega) se ven las de repuesto, hechas por código en un lienzo 2D con trazo negro gordo.
// Las ilustraciones de las cartas también son suyas (img/cartas/). SPY.iconos.cara(lienzo, tipo).
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const TINTA = '#11131c', BLANCO = '#f4f1ea', NARANJA = '#ff8a2a', CARTON = '#c9935a', ROJO = '#e5484d', AMARILLO = '#ffd23f', AZUL = '#3fa2ff', VERDE = '#3ddc84', METAL = '#eef1f5';
  let g = null;

  const pluma = (ancho = 5) => { g.lineWidth = ancho; g.strokeStyle = TINTA; g.lineJoin = 'round'; g.lineCap = 'round'; };
  const pinta = (color) => { if (color) { g.fillStyle = color; g.fill(); } g.stroke(); };
  // Un rectángulo de esquinas redondas (rectas en los navegadores que aún no saben redondearlas).
  function caja(x, y, w, h, r, color) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); pinta(color); }
  function bola(x, y, rx, ry, color, giro = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, giro, 0, Math.PI * 2); pinta(color); }
  function forma(puntos, color, cierra = true) { g.beginPath(); puntos.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (cierra) g.closePath(); pinta(color); }
  const raya = (x0, y0, x1, y1) => forma([[x0, y0], [x1, y1]], null, false);
  // Una estrella de golpe: picos largos y cortos alrededor de un punto.
  function estrella(x, y, r, color, picos = 8) {
    const p = [];
    for (let i = 0; i < picos * 2; i++) { const a = i / (picos * 2) * Math.PI * 2, k = i % 2 ? r * 0.5 : r; p.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); }
    forma(p, color);
  }
  function vaho(x, y) { for (const dx of [-9, 0, 9]) { g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx - 6, y - 8, x + dx, y - 16); g.stroke(); } }
  function taza(x, y, color) { forma([[x - 16, y - 20], [x + 16, y - 20], [x + 12, y + 20], [x - 12, y + 20]], color); caja(x - 18, y - 26, 36, 8, 3, '#6b3f1d'); }
  function zanahoria(x, y, k) { forma([[x - 14 * k, y - 10 * k], [x + 14 * k, y - 10 * k], [x, y + 34 * k]], NARANJA); forma([[x - 8 * k, y - 10 * k], [x - 12 * k, y - 26 * k], [x, y - 14 * k], [x + 12 * k, y - 26 * k], [x + 8 * k, y - 10 * k]], VERDE); }

  // La cabeza de un Becario: con gorra si es el vigilante.
  function robot(gorra) {
    raya(32, 8, 32, 18); bola(32, 7, 4, 4, AZUL);
    caja(10, 18, 44, 34, 8, METAL); caja(15, 26, 34, 15, 5, '#0c1020');
    g.fillStyle = AZUL; g.fillRect(20, 30, 8, 7); g.fillRect(36, 30, 8, 7);
    if (gorra) { caja(8, 12, 48, 11, 4, '#1b2a5c'); caja(26, 14, 12, 6, 2, AMARILLO); }
  }
  const CARAS = {
    agente() { for (const x of [22, 42]) bola(x, 16, 6, 15, BLANCO, (x - 32) / 40); bola(32, 40, 21, 18, BLANCO); caja(11, 32, 42, 11, 4, '#ff7a1a'); bola(32, 49, 3, 2.5, '#ff8fa3'); },
    becario: () => robot(false),
    vigilante: () => robot(true),
    // Lola, con los cascos y el micro de la radio
    lola() {
      bola(32, 30, 23, 24, '#c2410c'); bola(32, 36, 16, 17, '#ffd9b3');
      forma([[14, 30], [20, 14], [34, 10], [46, 14], [50, 30], [42, 22], [28, 24], [20, 22]], '#c2410c');
      pluma(4); g.beginPath(); g.arc(32, 28, 25, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
      pluma(); caja(3, 26, 10, 17, 4, AMARILLO); caja(51, 26, 10, 17, 4, AMARILLO);
      pluma(3); forma([[8, 43], [10, 52], [22, 53]], null, false); bola(24, 53, 3.5, 3, TINTA);
      g.fillStyle = TINTA; g.fillRect(24, 33, 4, 6); g.fillRect(36, 33, 4, 6);
      pluma(3); g.beginPath(); g.arc(32, 42, 6, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    },
    camara() { caja(12, 22, 34, 22, 5, METAL); forma([[46, 26], [58, 20], [58, 46], [46, 40]], '#0c1020'); bola(20, 30, 3.5, 3.5, ROJO); raya(26, 44, 26, 56); raya(16, 56, 36, 56); },
  };

  // Las ilustraciones de Yoshi. Recorte: la parte del dibujo (en fracciones de su ancho) que se ve dentro del círculo.
  const RECORTE = { agente: [0.19, 0.0, 0.62], becario: [0.19, 0.0, 0.62], vigilante: [0.19, 0.0, 0.62], camara: [0.05, 0.05, 0.9], lola: [0.05, 0.05, 0.9] };
  const IMAGEN = {}, PINTADOS = new Map();   // tipo -> imagen lista; lienzo -> tipo (para repintar los que esperaban)
  function carga(tipo) {
    const img = new Image();
    img.onload = () => {
      IMAGEN[tipo] = img;
      for (const [lienzo, t] of PINTADOS) { if (!lienzo.isConnected) PINTADOS.delete(lienzo); else if (t === tipo) dibuja(lienzo, t); }   // los que ya no están en pantalla se olvidan
    };
    img.onerror = () => { IMAGEN[tipo] = null; };   // sin imagen: se queda la de código
    const src = 'img/caras/' + tipo + '.webp';
    img.src = typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src;   // con su huella o su ?v= (NUCLEO.ruta, ADR 276); en los tests, sin core, tal cual
  }
  for (const t of Object.keys(RECORTE)) carga(t);

  function dibuja(lienzo, tipo) {
    const ancho = 96;
    lienzo.width = ancho; lienzo.height = ancho;
    g = lienzo.getContext('2d');
    g.clearRect(0, 0, ancho, ancho);
    const img = IMAGEN[tipo];
    if (img) { const r = RECORTE[tipo], lado = r[2] * img.naturalWidth; g.drawImage(img, r[0] * img.naturalWidth, r[1] * img.naturalHeight, lado, lado, 0, 0, ancho, ancho); return; }
    g.save(); g.scale(ancho / 64, ancho / 64);
    pluma();
    if (CARAS[tipo]) CARAS[tipo]();
    g.restore();
  }
  S.iconos = Object.freeze({ cara: (lienzo, tipo) => { PINTADOS.set(lienzo, tipo); dibuja(lienzo, tipo); } });
})(SPY);

;
// Fans of Spy · ADAPTADORES · La pantalla por encima del 3D (todo HTML): arriba, la barra con el orden de los turnos, el estado
// de alerta y la vida; abajo, la radio de Lola, el panel de la carta elegida, la mano de cartas y el botón de acabar el turno; y
// las ventanas (menú, pausa, cómo se juega y final). No sabe nada de las reglas: principal.js le pasa los datos ya masticados y
// recibe los toques por las funciones de `acciones`. Los textos van en español: core los traduce solos (idioma/en.js).
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
(function (S) {
  const el = (id) => document.getElementById(id);
  let acciones = null;
  function crea(etiqueta, clase, texto) {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }
  function boton(texto, clase, alPulsar) {
    const b = crea('button', 'spy-btn ' + clase, texto);
    b.type = 'button';
    b.addEventListener('click', (ev) => { ev.stopPropagation(); alPulsar(); });
    return b;
  }

  // Engancha los botones fijos. acciones = { carta(i), modo(m), usar(), cancelar(), acabar(), seguir(), callar(), pausa(), girar(), centrar() }.
  function monta(a) {
    acciones = a;
    S.iconos.cara(el('spy-lola-cara'), 'lola');
    el('spy-acabar').addEventListener('click', () => acciones.acabar());
    el('spy-seguir').addEventListener('click', (ev) => { ev.stopPropagation(); acciones.seguir(); });
    el('spy-lola').addEventListener('click', () => acciones.callar());
    el('spy-pausa').addEventListener('click', () => acciones.pausa());
    el('spy-girar').addEventListener('click', () => acciones.girar());
    el('spy-centrar').addEventListener('click', () => acciones.centrar());
  }

  // La mano: una carta por hueco. c = { i, id, nombre, corto, color, fondo, coste, ruido, elegida, apagada, senalada }.
  function carta(c) {
    const b = crea('button', 'spy-carta' + (c.elegida ? ' elegida' : '') + (c.apagada ? ' apagada' : '') + (c.senalada ? ' senalada' : ''));
    b.type = 'button';
    b.style.setProperty('--fam', c.color); b.style.setProperty('--fondo', c.fondo);
    const cabecera = crea('span', 'spy-carta-cab'), dibujo = crea('img');
    cabecera.append(crea('i', '', c.corto), crea('b', '', String(c.coste)));
    Object.assign(dibujo, { src: 'img/cartas/' + c.id + '.jpg', alt: '', draggable: false, width: 360, height: 252 });   // la ilustración de Yoshi
    b.append(cabecera, dibujo, crea('span', 'spy-carta-nombre', c.nombre));
    if (c.ruido) b.append(crea('span', 'spy-carta-ruido', 'Hace ruido'));
    b.addEventListener('click', () => acciones.carta(c.i));
    return b;
  }
  function mano(cartas) {
    const caja = el('spy-mano');
    caja.textContent = '';
    caja.classList.toggle('llena', cartas.length > 5);
    for (const c of cartas) caja.append(carta(c));
  }

  // El panel de la carta elegida. d = null (ninguna) o { texto, aviso, modo, costeEfecto, costeAndar, soloModo, pide, elegido, usar }.
  function accion(d) {
    const caja = el('spy-accion');
    caja.hidden = !d;
    if (!d) return;
    caja.textContent = '';
    const fila = crea('div', 'spy-accion-fila'), modos = crea('div', 'spy-modos');
    for (const [m, nombre, coste] of [['efecto', 'EFECTO', d.costeEfecto], ['andar', 'ANDAR 3', d.costeAndar]]) {
      const b = boton(nombre, 'spy-modo' + (d.modo === m ? ' activo' : ''), () => acciones.modo(m));
      b.append(crea('b', '', String(coste)));
      b.disabled = !!d.soloModo && d.soloModo !== m;
      modos.append(b);
    }
    fila.append(modos);
    if (d.usar) fila.append(boton(d.usar, 'spy-naranja spy-usar', () => acciones.usar()));
    fila.append(boton('X', 'spy-rojo spy-cancelar', () => acciones.cancelar()));
    caja.append(crea('p', 'spy-accion-texto', d.texto));
    if (d.aviso) caja.append(crea('p', 'spy-accion-aviso' + (d.avisoMalo ? ' malo' : ''), d.aviso));
    caja.append(fila);
  }

  // La barra de turnos. fichas = [{ tipo, nombre, en, ahora, fantasma, estado }].
  function orden(fichas) {
    const caja = el('spy-orden');
    caja.textContent = '';
    for (const f of fichas) {
      const ficha = crea('div', 'spy-ficha' + (f.ahora ? ' ahora' : '') + (f.fantasma ? ' fantasma' : '') + (f.estado ? ' est-' + f.estado : '')), cara = crea('canvas');
      S.iconos.cara(cara, f.tipo);
      const pie = crea('span', 'spy-ficha-pie', f.ahora ? 'AHORA' : f.en === null ? 'DESPUÉS' : 'en ' + f.en);
      ficha.append(cara, crea('span', 'spy-ficha-nombre', f.nombre), pie);
      caja.append(ficha);
    }
  }

  // La fila de estado: la planta, la alerta y la vida (una zanahoria por punto).
  function estado(d) {
    el('spy-planta').textContent = d.planta;
    const alerta = el('spy-alerta');
    alerta.className = d.alerta.activa ? 'alerta' : d.sospecha ? 'sospecha' : '';
    alerta.textContent = d.alerta.activa ? 'ALERTA ' + d.alerta.turnos : d.sospecha ? 'SOSPECHAN' : 'TRANQUILO';
    const vida = el('spy-vida');
    vida.textContent = '';
    vida.setAttribute('aria-label', 'Vida ' + d.vida);
    for (let i = 0; i < d.vidaMax; i++) vida.append(crea('i', i < d.vida ? 'llena' : ''));
  }
  // La línea de abajo: cartas jugadas, mazo, coste y el botón de acabar el turno (o de esperar si no se ha jugado nada).
  function cuenta(d) {
    const caja = el('spy-cuenta'), b = el('spy-acabar');
    caja.textContent = '';
    caja.append(crea('span', '', 'Cartas ' + d.jugadas + '/' + d.tope), crea('span', '', 'Mazo ' + d.mazo), crea('span', d.gasto ? 'gasto' : '', 'Coste ' + d.gasto));
    b.textContent = d.espera ? 'ESPERAR' : 'ACABAR TURNO';
    b.disabled = !!d.bloqueado;
    b.classList.toggle('senalada', !!d.senalada);
  }

  // La radio de Lola: su frase y, si el paso lo pide, el botón de seguir.
  function lola(texto, conSeguir) {
    el('spy-lola').hidden = !texto;
    el('spy-lola-texto').textContent = texto || '';
    el('spy-seguir').hidden = !conSeguir;
  }
  // Un cartel que sale un momento en medio de la pantalla.
  function cartel(texto, clase) {
    const caja = el('spy-cartel'), c = crea('div', 'spy-aviso ' + (clase || ''), texto);
    while (caja.children.length > 2) caja.firstChild.remove();
    caja.append(c);
    setTimeout(() => c.remove(), 1700);
  }
  const destello = (k) => { el('spy-destello').style.opacity = String(Math.min(0.75, k)); };
  const centrar = (visible) => { el('spy-centrar').hidden = !visible; };
  // Enseña u oculta todo lo de la partida (se oculta en el menú).
  function partida(visible) { for (const id of ['spy-cabecera', 'spy-pie', 'spy-vista']) el(id).hidden = !visible; }

  // Una ventana: d = null (cerrarla) o { clase, titulo, sub, lineas: [nodos o textos], botones: [[texto, clase, función]] }.
  function ventana(d) {
    const caja = el('spy-ventana'), cuerpo = el('spy-ventana-cuerpo');
    caja.hidden = !d;
    if (!d) return;
    cuerpo.className = 'spy-tarjeta ' + (d.clase || '');
    cuerpo.textContent = '';
    if (d.titulo) cuerpo.append(crea('h2', '', d.titulo));
    if (d.sub) cuerpo.append(crea('h3', '', d.sub));
    for (const l of d.lineas || []) cuerpo.append(typeof l === 'string' ? crea('p', '', l) : l);
    const fila = crea('div', 'spy-botones');
    for (const [texto, clase, hace] of d.botones || []) fila.append(boton(texto, clase, hace));
    cuerpo.append(fila);
  }

  S.hud = Object.freeze({ monta, mano, accion, orden, estado, cuenta, lola, cartel, destello, centrar, partida, ventana, crea });
})(SPY);

;
// Fans of Spy · ADAPTADORES · El almacén: guarda en este navegador el progreso (tutorial hecho, mejor nota de cada planta y Clips)
// y los ajustes de sonido, y avisa a core para que lo suba a la nube. SAVE es la variable que core espera de todo juego
// (core/js/sistema/cuenta.js la sube tal cual). Las cuatro funciones de sonido del final también las pide core (sonido.js).
'use strict';
const SAVE = (() => {
  let j = null;
  try { j = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { j = null; }   // sin almacenamiento o con algo ilegible: se empieza de nuevo
  return { tutorial: false, notas: {}, clips: 0, vol: 1, mus: 0.5, ...(j && typeof j === 'object' ? j : {}) };
})();
SPY.almacen = (() => {
  function escribe() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { SPY.sinAlmacen = true; /* modo privado o disco lleno: se juega igual, sin guardar */ }
    if (typeof CUENTA !== 'undefined') CUENTA.cambio();
  }
  return {
    carga: () => JSON.parse(JSON.stringify(SAVE)),
    guarda(progreso) { Object.assign(SAVE, JSON.parse(JSON.stringify(progreso))); escribe(); },
    // el sonido: encendido (efectos a tope) o apagado (todo a cero)
    conSonido: () => SAVE.vol > 0,
    ponSonido(si) { SAVE.vol = si ? 1 : 0; SAVE.mus = si ? 0.5 : 0; escribe(); applyVolume(); SPY.musica.actualiza(); },   // applyVolume (core) sube o baja el altavoz en el momento; la música se pone al día
  };
})();
// lo que pide el motor de sonido de core
const SPY_VOL = VOLUMEN.crear({ musicaBase: 0.3 });
function sonidoApagado() { return SPY_VOL.apagado(SAVE); }
function volGeneral() { return SPY_VOL.general(SAVE); }
function volMusica() { return SPY_VOL.musica(SAVE); }
function musicUpdate() { SPY.musica.actualiza(); }   // la música es un mp3 en bucle de Yoshi (sonido.js), no la de código de core

;
// Fans of Spy · ADAPTADORES · Los sonidos y la música. Los efectos y la música son los archivos de Yoshi (snd/, mp3); cada efecto tiene además
// una versión de código (tone y noise del motor de core) que suena si el archivo aún no ha llegado o no se pudo leer: nunca se queda mudo.
// SPY.suena(nombre) toca un efecto. SPY.musica.actualiza() arranca, sube, baja o para la música según el ajuste y si la pestaña se ve.
// El audio arranca con el primer toque del jugador (lo pide el navegador).
'use strict';
SPY.suena = (() => {
  const sube = (notas, tipo, vol, paso) => notas.forEach((f, i) => tone(f, f, 0.12, tipo, vol, i * paso));
  // de código: el repuesto de cada efecto
  const REPUESTO = {
    spyPaso: () => { noise(0.04, 0.035, 900, 'lowpass'); },
    spyPuntillas: () => { tone(900, 700, 0.03, 'sine', 0.012); },
    spyPasoRobot: () => { tone(180, 140, 0.05, 'square', 0.02); },
    spyPatinete: () => { noise(0.09, 0.02, 2600, 'bandpass'); },
    spyCarta: () => { noise(0.05, 0.04, 4200, 'highpass'); tone(660, 880, 0.06, 'triangle', 0.04); },
    spyElige: () => { tone(520, 620, 0.05, 'triangle', 0.05); },
    spyNoVale: () => { tone(230, 170, 0.12, 'square', 0.04); },
    spySospecha: () => { tone(520, 740, 0.12, 'triangle', 0.06); tone(740, 740, 0.1, 'triangle', 0.05, 0.14); },
    spyAlerta: () => { for (let i = 0; i < 3; i++) tone(880, 660, 0.14, 'square', 0.07, i * 0.16); },
    spyCalma: () => { tone(660, 440, 0.2, 'sine', 0.05); tone(440, 330, 0.25, 'sine', 0.05, 0.15); },
    spyRuido: () => { noise(0.18, 0.08, 500, 'lowpass'); },
    spyToc: () => { tone(160, 120, 0.06, 'square', 0.08); tone(160, 120, 0.06, 'square', 0.08, 0.12); },
    spyCaja: () => { noise(0.14, 0.08, 700, 'lowpass'); tone(200, 120, 0.1, 'triangle', 0.05, 0.05); },
    spyDeja: () => { tone(700, 500, 0.06, 'sine', 0.05); },
    spySorbo: () => { noise(0.25, 0.03, 3000, 'bandpass'); },
    spyDerriba: () => { noise(0.2, 0.1, 400, 'lowpass'); tone(300, 90, 0.25, 'square', 0.06); },
    spyEsconde: () => { noise(0.2, 0.04, 1500, 'bandpass'); tone(400, 600, 0.12, 'sine', 0.04, 0.1); },
    spyDisparo: () => { tone(900, 300, 0.12, 'sawtooth', 0.06); },
    spyGolpe: () => { noise(0.12, 0.12, 900, 'lowpass'); tone(200, 80, 0.15, 'square', 0.08); },
    spyCura: () => sube([523, 659, 784], 'sine', 0.05, 0.07),
    spyBaraja: () => { for (let i = 0; i < 4; i++) noise(0.04, 0.04, 4000, 'highpass', i * 0.06); },
    spySecreto: () => sube([784, 988, 1175, 1568], 'triangle', 0.06, 0.07),
    spyVictoria: () => sube([523, 659, 784, 1046, 1318], 'triangle', 0.08, 0.11),
    spyCaido: () => sube([392, 330, 262, 196], 'sawtooth', 0.06, 0.16),
    spyRebobina: () => { tone(300, 1200, 0.35, 'sawtooth', 0.04); },
  };
  // el volumen de cada archivo respecto al altavoz común (los pasos, más flojos que un aviso)
  const VOL = { spyPaso: 0.5, spyPuntillas: 0.4, spyPasoRobot: 0.55, spyPatinete: 0.5, spyElige: 0.7, spyCarta: 0.8 };
  const ARCHIVOS = Object.keys(REPUESTO);
  const conHuella = src => (typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src);   // con su huella o su ?v= (NUCLEO.ruta, ADR 276); en los tests, sin core, tal cual
  const url = (n) => conHuella('snd/' + n.toLowerCase() + '.mp3');
  for (const n of ARCHIVOS) {
    SONIDO_ARCHIVO.registra(n, url(n));
    SFX[n] = () => { if (!SONIDO_ARCHIVO.toca(n, { vol: VOL[n] || 0.9 })) REPUESTO[n](); };
  }
  Object.assign(THROTTLE, { spyPaso: 60, spyPuntillas: 60, spyPasoRobot: 70, spyPatinete: 90 });
  return (nombre) => { play(nombre); };
})();

// La música de sigilo: un mp3 en bucle. Suena en la partida y en los menús, a lo que diga el ajuste de música; se calla con la pestaña oculta.
SPY.musica = (() => {
  let audio = null, pedida = false;
  function crea() {
    audio = new Audio();
    audio.loop = true; audio.preload = 'auto';
    audio.addEventListener('error', () => { audio = null; pedida = true; });   // sin archivo, sin música: no se reintenta
    audio.src = typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta('snd/musica.mp3') : 'snd/musica.mp3';   // con su huella (ADR 276); en los tests, tal cual
  }
  function actualiza() {
    if (pedida && !audio) return;
    const vol = Math.min(1, volMusica());
    const debeSonar = !sonidoApagado() && vol > 0 && !document.hidden;
    if (!audio) { if (!debeSonar) return; crea(); }
    audio.volume = vol;
    if (debeSonar && audio.paused) audio.play().catch(() => { /* aún sin toque del jugador: el siguiente lo intenta */ });
    else if (!debeSonar && !audio.paused) audio.pause();
  }
  document.addEventListener('visibilitychange', actualiza);
  for (const ev of ['pointerdown', 'keydown']) document.addEventListener(ev, actualiza, { capture: true });
  return { actualiza };
})();

;
// Fans of Spy · ADAPTADORES · La pantalla de juego: une los casos de uso, la vista 3D y el HUD. Lleva qué carta hay elegida, en
// qué modo (por su efecto o para andar) y qué objetivo se ha tocado; prepara los datos que pinta el HUD (mano, barra de turnos,
// estado, panel de la carta, Lola) y lo que se marca en el suelo; y, al jugar, reproduce los eventos y espera a que acaben.
// Tocar una casilla marcada la elige (y enseña el camino y si lo verían); tocarla otra vez, o pulsar el botón, la confirma.
// Se crea con SPY.creaPantalla({ casos, plantas, azar, alAcabar(fin, guiada) }) y devuelve lo que principal.js necesita.
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
SPY.creaPantalla = function ({ casos, plantas, azar, alAcabar }) {
  const S = SPY, H = S.hud, A = S.animacion, AJ = S.AJ;
  const NOMBRES = { becario: 'Becario', vigilante: 'Vigilante', camara: 'Cámara' };
  const MOTIVOS = {
    'te-ven': 'Te están viendo: ahora no puedes esconderte.', 'ya-escondido': 'Ya estás escondido.', 'sin-pared': 'Necesitas una pared o un coche al lado.',
    'sin-guardias': 'No hay ningún guardia que lo oiga.', 'vida-llena': 'Tienes la vida llena.', 'sin-objetivo': 'No hay nada a tu alcance para esta carta.',
    'tope-cartas': 'Ya has jugado las 2 cartas de este turno.', 'no-toca': 'Ahora haz lo que dice Lola.', 'otra-carta': 'Lola te pide otra carta.', 'otra-casilla': 'Toca la casilla que brilla.',
  };
  const VACIAS = () => ({ celdas: [], camino: [], guardias: [], destino: null, guardia: null, ruido: null, guia: null });
  const mundos = new Map();
  const E = { planta: null, mundo: null, vis: A.nueva(), cam: S.camara.nueva(), marcas: VACIAS(), verConos: true, secretos: [] };
  let sel = null, firma = '', aviso = null, callada = null;

  const ocupada = () => A.ocupada(E.vis);
  const senala = () => (ocupada() || aviso ? null : casos.senala());
  const esMovimiento = (s) => s.modo === 'andar' || !!s.opc.carta.pasos;
  const objetivosDe = (s) => (s.modo === 'andar' ? s.opc.andar.objetivos : s.opc.objetivos);
  const costeDe = (s) => (s.modo === 'andar' ? s.opc.andar.coste : s.opc.coste);
  const ruidoDe = (s) => (s.modo === 'andar' ? AJ.turno.andar.ruido : s.opc.carta.ruido || 0);
  const noPuede = (s) => (s.modo === 'andar' ? s.opc.andar.puede : s.opc.puede);

  // Los objetivos que se pueden tocar con la carta elegida; en el tutorial, solo la casilla que pide Lola.
  function objetivos(s) {
    const o = objetivosDe(s), g = senala();
    if (noPuede(s)) return { clase: o.clase, lista: [] };
    return g && g.en ? { clase: o.clase, lista: o.lista.filter((q) => q.x === g.en.x && q.y === g.en.y) } : o;
  }

  // ---------- los datos del HUD ----------
  function datosMano() {
    const p = casos.p, g = senala(), fijo = !!g && (g.que === 'acabar' || g.que === 'seguir');
    return p.baraja.mano.map((id, i) => {
      const c = AJ.cartas[id], f = AJ.familias[c.familia], pedida = !!g && !!g.cartas && g.cartas.includes(id);
      return { i, id, nombre: c.nombre, corto: f.corto, color: f.color, fondo: f.fondo, coste: S.cartas.coste(AJ, p.agente, id), ruido: c.ruido > 0,
        elegida: !!sel && sel.i === i, apagada: fijo || (!!g && !!g.cartas && !pedida), senalada: pedida && !sel };
    });
  }
  function datosOrden() {
    const o = casos.orden(sel ? costeDe(sel) : 0), fichas = [{ tipo: 'agente', nombre: 'TÚ', ahora: true }];
    const vuelta = { tipo: 'agente', nombre: 'TÚ', fantasma: true, en: o.vuelve };
    let puesta = false;
    o.lista.slice(0, 4).forEach((s, i) => {
      if (!puesta && (o.vuelve === null ? i === 1 : s.en > o.vuelve)) { fichas.push(vuelta); puesta = true; }
      fichas.push({ tipo: s.tipo, nombre: NOMBRES[s.tipo], en: s.en, estado: s.estado });
    });
    if (!puesta) fichas.push(vuelta);
    return fichas;
  }
  function datosEstado() {
    const v = E.vis, sospecha = [...v.guardias.values()].some((g) => g.estado === 'sospecha' || g.estado === 'mira');
    return { planta: E.planta.nombre, alerta: v.alerta, sospecha, vida: v.vida, vidaMax: casos.p.agente.vidaMax };
  }
  function datosCuenta() {
    const t = casos.p.turno, g = senala();
    return { jugadas: t.jugadas, tope: AJ.turno.cartas, mazo: casos.p.baraja.mazo.length, gasto: t.gasto, espera: !t.jugadas && !t.gasto, bloqueado: ocupada() || !!casos.p.fin, senalada: !!g && g.que === 'acabar' };
  }
  // El aviso bajo el texto de la carta: por qué no vale, qué tocar o qué pasará por el camino elegido.
  function avisoDe(s, o) {
    const no = noPuede(s);
    if (no) return { aviso: MOTIVOS[no] || 'Ahora no se puede.', avisoMalo: true };
    if (s.prev && s.prev.teVen) return { aviso: 'Te verán por ese camino.', avisoMalo: true };
    if (s.prev && s.prev.oyen.length) return { aviso: 'Te oirán llegar e irán a mirar.', avisoMalo: true };
    if (s.objetivo) return { aviso: esMovimiento(s) ? 'Camino libre. Toca otra vez o confirma.' : 'Toca otra vez o confirma.' };
    return { aviso: o.clase === 'celdas' ? 'Toca una casilla marcada.' : o.clase === 'guardias' ? 'Toca un guardia marcado.' : '' };
  }
  function datosAccion() {
    if (!sel) return null;
    const o = objetivos(sel), g = senala(), andar = sel.modo === 'andar';
    const listo = !noPuede(sel) && (o.clase === 'nada' || !!sel.objetivo);
    return { texto: andar ? 'Andas hasta 3 casillas. Hace un poco de ruido.' : sel.opc.carta.texto, ...avisoDe(sel, o), modo: sel.modo, costeEfecto: sel.opc.coste, costeAndar: sel.opc.andar.coste,
      soloModo: g && g.que === 'andar' ? 'andar' : g && g.que === 'carta' ? 'efecto' : null, usar: listo ? (o.clase === 'nada' ? 'USAR' : 'CONFIRMAR') : null };
  }
  // Lo que dice Lola ahora: un aviso suyo (al rebobinar) o la frase del paso del tutorial, salvo que el jugador la haya quitado.
  function datosLola() {
    if (ocupada()) return { texto: null, seguir: false };
    if (aviso) return { texto: aviso, seguir: true };
    const paso = casos.paso();
    return paso && callada !== paso.id ? { texto: paso.lola, seguir: paso.pide.que === 'seguir' } : { texto: null, seguir: false };
  }

  // ---------- lo que se marca en el suelo ----------
  // Lo de la carta elegida: a dónde se puede ir o a quién se puede tocar, lo ya elegido, el camino y hasta dónde llega el ruido.
  function marcaCarta(m, s) {
    const o = objetivos(s), radio = ruidoDe(s), centro = esMovimiento(s) ? s.objetivo : casos.p.agente;
    if (o.clase === 'celdas') { m.celdas = o.lista; m.destino = s.objetivo; }
    if (o.clase === 'guardias') { m.guardias = o.lista; m.guardia = s.objetivo ? s.objetivo.id : null; }
    if (s.prev) m.camino = s.prev.camino;
    if (radio > 0 && centro && !noPuede(s)) m.ruido = { x: centro.x, y: centro.y, radio };
  }
  function marca() {
    const m = VACIAS(), g = senala();
    m.guia = g && g.en ? g.en : null;
    if (sel && !ocupada()) marcaCarta(m, sel);
    E.marcas = m;
  }

  // Pinta todo el HUD y las marcas con la partida tal como está.
  function refresca() {
    const lola = datosLola();
    E.verConos = AJ.agentes[casos.p.agente.id].veConos || casos.p.plano > 0;
    E.secretos = casos.p.secretos;   // al rebobinar la partida es otra: sus secretos también
    H.mano(datosMano()); H.accion(ocupada() ? null : datosAccion()); H.orden(datosOrden()); H.cuenta(datosCuenta());
    H.lola(lola.texto, lola.seguir);
    H.centrar(E.cam.libre);
    marca();
  }
  // La fila de estado cambia en mitad de las animaciones: se repinta solo cuando cambia algo.
  function refrescaEstado() {
    const d = datosEstado(), f = [d.planta, d.alerta.activa, d.alerta.turnos, d.sospecha, d.vida].join();
    if (f !== firma) { firma = f; H.estado(d); }
  }

  // ---------- jugar ----------
  const fx = { suena: S.suena, cartel: H.cartel, carta: () => H.mano(datosMano()), roba: () => H.mano(datosMano()), pasa() {} };
  function despues(valor) {
    if (valor.rebobina) { A.sincroniza(E.vis, casos.p, E.planta); S.suena('spyRebobina'); E.vis.destello = 0.6; aviso = S.guia.REBOBINA; callada = null; }
    refresca();
    if (valor.fin) alAcabar(valor.fin, casos.guiada());
  }
  function reproduce(r) {
    if (!r.ok) { S.suena('spyNoVale'); H.cartel(MOTIVOS[r.codigo] || 'Ahora no se puede.', 'mal'); refresca(); return; }
    sel = null;
    S.camara.centra(E.cam);
    A.reproduce(E.vis, r.valor.eventos, fx, () => despues(r.valor));
    refresca();
  }
  function ejecuta() {
    const s = sel;
    if (!s || ocupada()) return;
    reproduce(s.modo === 'andar' ? casos.anda(s.i, s.objetivo) : casos.juega(s.i, s.objetivo || undefined));
  }

  // Elegir una carta de la mano (o soltarla si ya estaba elegida).
  function eligeCarta(i) {
    if (ocupada() || casos.p.fin || i >= casos.p.baraja.mano.length) return;
    aviso = null;
    const g = senala(), id = casos.p.baraja.mano[i];
    if (g && (!g.cartas || !g.cartas.includes(id))) { S.suena('spyNoVale'); H.cartel(MOTIVOS[g.cartas ? 'otra-carta' : 'no-toca'], 'mal'); refresca(); return; }
    if (sel && sel.i === i) { sel = null; refresca(); return; }
    sel = { i, opc: casos.opciones(i).valor, modo: g && g.que === 'andar' ? 'andar' : 'efecto', objetivo: null, prev: null };
    S.suena('spyElige');
    refresca();
  }
  function ponModo(modo) {
    if (!sel || ocupada()) return;
    Object.assign(sel, { modo, objetivo: null, prev: null });
    S.suena('spyElige');
    refresca();
  }
  // Un toque en una casilla del suelo (o en un guardia): elige el objetivo y, si ya era el elegido, lo confirma.
  function tocaCasilla(celda) {
    if (!sel || ocupada() || !celda) return;
    const q = objetivos(sel).lista.find((x) => x.x === celda.x && x.y === celda.y);
    if (!q) return;
    if (sel.objetivo && sel.objetivo.x === q.x && sel.objetivo.y === q.y) { ejecuta(); return; }
    sel.objetivo = q;
    sel.prev = esMovimiento(sel) ? casos.prevision(q, sel.modo === 'andar' ? AJ.turno.andar.pasos : sel.opc.carta.pasos, ruidoDe(sel)) : null;
    S.suena('spyElige');
    refresca();
  }
  // El guardia que hay bajo el dedo: se le toca el cuerpo, que en pantalla queda más arriba que su casilla.
  function guardiaEn(lista, px, py) {
    let mejor = null, cerca = 0.075;
    for (const g of lista) {
      const s = S.camara.aPantalla(E.cam, g.x + 0.5, 0.5, g.y + 0.5), d = Math.hypot((s.x - px) * E.cam.aspecto, s.y - py);
      if (s.delante && d < cerca) { mejor = g; cerca = d; }
    }
    return mejor;
  }
  function sigue() {
    if (ocupada()) return;
    if (aviso) aviso = null; else casos.sigue();
    S.suena('spyElige');
    refresca();
  }
  // Un toque en la vista (px y py, de 0 a 1): acelera lo que se está viendo, pasa la frase de Lola o elige lo que hay debajo.
  function toca(px, py) {
    if (ocupada()) { E.vis.rapido = 4; return; }
    if (!sel) { const g = senala(); if (aviso || (g && g.que === 'seguir')) sigue(); return; }
    const o = objetivos(sel);
    tocaCasilla(o.clase === 'guardias' ? guardiaEn(o.lista, px, py) : S.camara.casilla(E.cam, px, py));
  }

  // Coloca la vista en una planta con la partida `p` (cada escenario se construye una sola vez).
  function monta(nivel, planta, p) {
    E.planta = planta;
    if (!mundos.has(nivel)) mundos.set(nivel, S.escenario.construye(planta));
    E.mundo = mundos.get(nivel); E.secretos = p.secretos; E.marcas = VACIAS();
    A.sincroniza(E.vis, p, planta);
    S.camara.limites(E.cam, planta.ancho, planta.alto);
    sel = null; firma = ''; aviso = null; callada = null;
  }
  // Empieza una planta de verdad.
  function empieza(nivel, guiada) {
    const r = casos.empieza(nivel, guiada);
    if (!r.ok) return r;
    monta(nivel, casos.planta, casos.p);
    refresca(); refrescaEstado();
    return r;
  }
  // El fondo del menú: una planta tal como empieza, sin partida.
  function fondo(nivel) {
    monta(nivel, S.planta.de(plantas, nivel), S.partida.nueva(AJ, plantas, nivel, { azar }).valor);
  }

  const acciones = {
    carta: eligeCarta, modo: ponModo, usar: ejecuta, seguir: sigue,
    cancelar() { sel = null; refresca(); },
    acabar() { if (ocupada() || casos.p.fin) return; aviso = null; reproduce(casos.acaba()); },
    // quitar de en medio la frase de Lola (solo en el paso libre: en los demás hace falta para saber qué toca)
    callar() { const paso = casos.paso(); if (paso && paso.pide.que === 'libre' && !aviso && !ocupada()) { callada = paso.id; refresca(); } },
  };

  // A dónde mira la cámara: un poco por delante del agente, sin enseñar más vacío del necesario por los bordes de la planta.
  // Si la planta cabe entera en el hueco, la vista se queda quieta con el borde de abajo pegado a las cartas (y lo mismo a lo
  // ancho, centrada). Con la cámara girada no hay bordes que cuadrar: mira al agente y ya.
  function punto() {
    const a = E.vis.agente, pl = E.planta, C = S.camara;
    if (C.girada(E.cam)) return { x: a.x, z: a.z };
    const v = C.alcance(E.cam), medio = pl.ancho / 2;
    const x0 = Math.min(medio, v.lado - 0.4), x1 = Math.max(medio, pl.ancho - v.lado + 0.4);
    const z1 = pl.alto + 0.5 - v.sur, z0 = Math.min(z1, v.norte - 1.5);
    return { x: Math.max(x0, Math.min(x1, a.x)), z: Math.max(z0, Math.min(z1, a.z - 1)) };
  }

  return { E, acciones, empieza, fondo, toca, refresca, refrescaEstado, ocupada, punto, haySeleccion: () => !!sel };
};

;
// Fans of Spy · ADAPTADORES · Las ventanas: el menú (con las dos misiones y lo que llevas ganado), la pausa, cómo se juega, los
// ajustes (sonido, idioma y cuenta, con el componente de Opciones de core) y el final de la planta (la nota, las cuentas y los
// Clips). Solo montan lo que enseña cada una y a dónde lleva cada botón; las pinta SPY.hud.ventana.
// Se crea con SPY.creaVentanas({ casos, empezar(nivel, guiada), salir() }).
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
SPY.creaVentanas = function ({ casos, empezar, salir }) {
  const S = SPY, H = S.hud;
  const AYUDA = [
    'Llega a la puerta verde sin que te vean.',
    'En tu turno juegas hasta 2 cartas. Cada carta tiene un coste: cuanto más gastes, más se moverán los guardias antes de que te vuelva a tocar.',
    'Cualquier carta sirve también para andar 3 casillas, en vez de usar su efecto.',
    'Lo que ve cada guardia está pintado en el suelo: azul tranquilo, amarillo sospecha y rojo alerta. Los coches, las columnas y las paredes tapan la vista.',
    'El ruido atrae a los guardias. Úsalo para sacarlos de su sitio.',
    'Si te ven, salta la alerta: escóndete o aléjate hasta que se calmen.',
    'Arrastra para mirar el escenario, pellizca para acercarte y pulsa GIRAR para verlo desde otro lado.',
  ];
  let abierta = null;

  function abre(nombre, datos) { abierta = nombre; H.ventana(datos); }
  function cierra() { abierta = null; H.ventana(null); }

  // «Clips 45», «Parking S»…: lo que llevas ganado, en pastillas.
  function marcador() {
    const prog = casos.progreso(), caja = H.crea('div', 'spy-marcador');
    for (const [nombre, valor] of [['Clips', prog.clips], ['Parking', prog.notas.parking], ['Misión', prog.notas.prueba]]) {
      if (valor === undefined) continue;   // una planta sin nota todavía no sale
      const pastilla = H.crea('span');
      pastilla.append(H.crea('i', '', nombre), ' ', H.crea('b', '', String(valor)));
      caja.append(pastilla);
    }
    return caja;
  }

  function menu() {
    abre('menu', { clase: 'menu', titulo: 'FANS OF SPY', sub: 'Operación Torre',
      lineas: ['Sigilo por turnos con cartas. Cuela a CrazyBunny en la torre de Microblizz sin que te vean.', marcador()],
      botones: [
        ['TUTORIAL: EL PARKING', 'spy-naranja', () => empezar('parking', true)],
        ['MISIÓN DE PRUEBA', 'spy-verde', () => empezar('prueba', false)],
        ['CÓMO SE JUEGA', 'spy-azul', () => ayuda(menu)],
        ['AJUSTES', 'spy-amarillo', () => ajustes(menu)],
      ] });
  }

  function ayuda(volver) {
    abre('ayuda', { clase: 'spy-ayuda', titulo: 'CÓMO SE JUEGA', lineas: AYUDA, botones: [['ENTENDIDO', 'spy-verde', volver]] });
  }

  function ajustes(volver) {
    const o = OPCIONES.lista({ filas: [OPCIONES.interruptor('Sonido', 'Los efectos del juego.', S.almacen.conSonido, S.almacen.ponSonido), 'idioma', 'cuenta'], versionTexto: 'Fans of Spy ' + S.AJ.version });
    abre('ajustes', { titulo: 'AJUSTES', lineas: [o.lista, o.version].filter(Boolean), botones: [['VOLVER', 'spy-verde', volver]] });
  }

  function pausa() {
    abre('pausa', { titulo: 'PAUSA', sub: casos.planta.nombre, botones: [
      ['SEGUIR', 'spy-verde', cierra],
      ['CÓMO SE JUEGA', 'spy-azul', () => ayuda(pausa)],
      ['AJUSTES', 'spy-amarillo', () => ajustes(pausa)],
      ['REINICIAR', 'spy-naranja', () => empezar(casos.nivel, casos.guiada())],
      ['SALIR AL MENÚ', 'spy-rojo', salir],
    ] });
  }

  // Las cuentas del final, en filas: [texto, valor, clase].
  function cuentas(filas) {
    const caja = H.crea('div', 'spy-datos');
    for (const [texto, valor, clase] of filas) {
      const fila = H.crea('div', 'spy-dato ' + (clase || ''));
      fila.append(H.crea('span', '', texto), H.crea('b', '', String(valor)));
      caja.append(fila);
    }
    return caja;
  }
  function loQueDiceLola(texto) {
    const caja = H.crea('div', 'spy-lola-dijo');
    caja.append(H.crea('p', '', texto));
    return caja;
  }

  // El final de la planta: con nota si se llega a la puerta, o el aviso de que te han tumbado.
  function final(fin, guiada) {
    const k = casos.p.cuenta, nivel = casos.nivel, repetir = ['REPETIR', 'spy-azul', () => empezar(nivel, guiada)], alMenu = ['MENÚ', 'spy-amarillo', salir];
    if (fin.como !== 'meta') {
      abre('final', { titulo: 'TE HAN TUMBADO', sub: casos.planta.nombre, lineas: ['Los Becarios te han dejado sin fuerzas. Prueba otra ruta o escóndete antes.'], botones: [['REINTENTAR', 'spy-naranja', () => empezar(nivel, guiada)], alMenu] });
      return;
    }
    const filas = [['Turnos (objetivo ' + casos.planta.par + ')', k.turnos], ['Alertas', k.alertas]];
    if (!guiada) filas.push(['Guardias derribados', k.derribos]);   // en el tutorial no se ataca
    filas.push(['Puntos', fin.puntos]);
    if (k.secretos) filas.push(['El cochazo del CEO', '+' + S.AJ.nota.secreto, 'premio']);
    filas.push(['Clips ganados', '+' + fin.clips, 'premio']);
    const lineas = [H.crea('div', 'spy-nota', fin.nota), cuentas(filas)];
    if (guiada) lineas.push(loQueDiceLola(S.guia.FINAL));
    const botones = guiada ? [['MISIÓN DE PRUEBA', 'spy-naranja', () => empezar('prueba', false)], repetir, alMenu] : [repetir, alMenu];
    abre('final', { titulo: guiada ? 'PLANTA SUPERADA' : 'MISIÓN CUMPLIDA', sub: casos.planta.nombre, lineas, botones });
  }

  // Sin WebGL no hay juego: se dice claro.
  function sin3d() {
    abre('sin3d', { titulo: 'SIN 3D', lineas: ['Este navegador no puede pintar el juego en 3D. Prueba con otro navegador o actualízalo.'], botones: [] });
  }

  return Object.freeze({ menu, pausa, ayuda, ajustes, final, sin3d, cierra, abierta: () => abierta });
};

;
// Fans of Spy · ADAPTADORES · Los toques sobre la vista 3D y el teclado. Un toque corto avisa con el punto tocado (de 0 a 1 desde
// la esquina de arriba a la izquierda); arrastrar mueve la vista libre; con dos dedos, o con la rueda del ratón, se acerca y se
// aleja. Las teclas van en una tabla { tecla: función } que pone principal.js. No sabe nada de las reglas ni de las cartas.
// Se monta con SPY.creaToques({ lienzo, cam, activo(), alTocar(px, py), alMover(), teclas }).
'use strict';
var SPY = globalThis.SPY || (globalThis.SPY = {});
SPY.creaToques = function ({ lienzo, cam, activo, alTocar, alMover, teclas }) {
  const C = SPY.camara, dedos = new Map(), UMBRAL = 9;   // píxeles que hay que mover el dedo para que cuente como arrastrar
  let arrastra = false, pellizco = 0;
  const separa = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };

  lienzo.addEventListener('pointerdown', (e) => {
    if (!activo()) return;
    lienzo.setPointerCapture(e.pointerId);
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
    if (dedos.size === 1) arrastra = false;
    if (dedos.size === 2) { arrastra = true; pellizco = separa(); }
  });
  function pellizca(d, e) {
    d.x = e.clientX; d.y = e.clientY;
    const s = separa();
    if (pellizco > 0 && s > 0) C.acerca(cam, pellizco / s);
    pellizco = s;
  }
  lienzo.addEventListener('pointermove', (e) => {
    const d = dedos.get(e.pointerId);
    if (!d) return;
    if (dedos.size >= 2) { pellizca(d, e); return; }
    if (!arrastra && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < UMBRAL) return;
    const r = lienzo.getBoundingClientRect(), dx = e.clientX - d.x, dy = e.clientY - d.y;
    arrastra = true; d.x = e.clientX; d.y = e.clientY;
    C.arrastra(cam, dx / r.width, dy / r.height);
    alMover();
  });
  function suelta(e, cuenta) {
    const d = dedos.get(e.pointerId);
    dedos.delete(e.pointerId);
    if (!d || arrastra || dedos.size || !cuenta) return;
    const r = lienzo.getBoundingClientRect();
    alTocar((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  }
  lienzo.addEventListener('pointerup', (e) => suelta(e, true));
  lienzo.addEventListener('pointercancel', (e) => suelta(e, false));
  lienzo.addEventListener('wheel', (e) => {
    if (!activo()) return;
    e.preventDefault();
    C.acerca(cam, e.deltaY > 0 ? 1.1 : 0.9);
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    const hace = teclas[e.key];
    if (!hace || e.repeat || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;   // escribiendo en un formulario (los comentarios, la cuenta) las teclas no son del juego
    e.preventDefault();
    hace();
  });
};

;
// Fans of Spy · Novedades: lo publicado de esta demo, la versión más nueva primero. La Biblioteca de la raíz lo enseña en su tarjeta
// y en la ventana NOVEDADES. Al publicar un cambio que se note, añade arriba una entrada con su versión (y su inglés en idioma/en-novedades.js).
'use strict';
const NEWS = [
  { v: '0.3.13', real: ["<b>MEJORAS</b>: arreglada la música de Spy, que fallaba en el menú."], joke: ["Microblizz ha afinado el piano del espía y Phony ha pedido tocar «Cumpleaños feliz» en modo sigiloso."] },
  { v: '0.3.12', real: ["<b>MEJORAS POR DENTRO</b>: los juegos se bajan más rápido al actualizar: solo se descargan los archivos que han cambiado."], joke: ["Microblizz ha puesto una etiqueta a cada archivo y Phony ha intentado descargarse a sí mismo."] },
  { v: '0.3.11', real: ["<b>MEJORAS POR DENTRO</b>: el panel de herramientas de desarrollo se ordena en pestañas de colores."], joke: ["Microblizz ha ordenado el cajón de herramientas y Phony ha encontrado el calcetín que le faltaba."] },
  { v: '0.3.10', real: ["<b>MEJORAS POR DENTRO</b>: hemos hecho limpieza en los sistemas internos para que todo vaya más ligero."], joke: ["Microblizz ha barrido los interruptores viejos y Phony sigue buscando dónde se enciende la luz."] },
  { v: '0.3.9', real: ["<b>MEJORAS POR DENTRO</b>: la portada en inglés ya no se queda solo con el fondo la primera vez que entras."], joke: ["Microblizz ha subido el telón y Phony ya no se queda solo entre bambalinas."] },
  { v: '0.3.8', real: ["<b>MEJORAS POR DENTRO</b>: la niebla de la pantalla de carga cambia con la estación del año."], joke: ["Microblizz ha sacado la niebla de temporada y Phony ha vuelto a ponerse la bufanda en pleno verano."] },
  { v: '0.3.7', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se cubre de niebla nevada en invierno."], joke: ["Microblizz ha sacudido la niebla y Phony se ha hecho un muñeco de nieve sin pedir permiso."] },
  { v: '0.3.6', real: ["<b>MEJORAS POR DENTRO</b>: el botón atrás del móvil ahora lo escucha el núcleo de Fans Of, y cada juego decide qué hacer."], joke: ["Microblizz ha enseñado al botón atrás a no salir corriendo y Phony se ha quedado dentro del armario."] },
  { v: '0.3.5', real: ["<b>MEJORAS POR DENTRO</b>: la ventana de elegir partida recuerda lo que elegiste y no deja pisar tu partida al recargar."], joke: ["Microblizz ha puesto un candado a tu partida y Phony ha perdido la llave en el microondas."] },
  { v: '0.3.4', real: ["<b>MEJORAS POR DENTRO</b>: ajustes de rendimiento y de ahorro de batería en los sistemas internos de la web."], joke: ["Microblizz ha puesto la web en modo ahorro y Phony ha apagado hasta la luz de la nevera de los becarios."] },
  { v: '0.3.3', real: ["<b>MEJORAS POR DENTRO</b>: la web tiene una página 404 propia que reenvía las direcciones antiguas, y el anuncio con premio es más claro."], joke: ["Microblizz ha puesto un cartel de «te has perdido» en la web y Phony ya ha pedido una copia para la cocina."] },
  { v: '0.3.2', real: ["<b>MEJORAS POR DENTRO</b>: la web reintenta leer los avisos y ajustes del servidor cuando la conexión falla un momento."], joke: ["Microblizz le ha dicho a la conexión que insista y Phony ha aprovechado para pedir lo mismo con el café."] },
  { v: '0.3.1', real: ["<b>MEJORAS POR DENTRO</b>: ajustes en los sistemas internos de la web y de la portada."], joke: ["Microblizz ha cambiado los muebles de sitio en la portada y Phony jura que él no ha tocado nada."] },
  { v: '0.3.0', real: ['<b>CARAS, SONIDOS Y PARKING DE YOSHI</b>: la barra de turnos y Lola estrenan caras ilustradas, las vidas son zanahorias, los guardias sueltan un bocadillo de cómic con «!» o «?», el suelo y las paredes del parking tienen textura de hormigón con su banda de peligro, y todos los efectos y la música de sigilo son grabaciones nuevas.'],
    joke: ['Microblizz ha cambiado los pitidos del sistema de seguridad por «sonido de ambiente». Los Becarios siguen sin saber si es una alarma o la cafetera.'] },
  { v: '0.2.0', real: ['<b>MODELOS 3D DE VERDAD</b>: CrazyBunny, los Becarios, las cámaras, la caja de mudanza, los coches, la garita, la barrera y el cochazo del CEO estrenan modelos 3D con su dibujo, con el mismo trazo de cómic. Ahora se mueven como figuras de juguete: dan saltitos al andar, se agachan de puntillas y se inclinan al correr. Y si el vigilante está en la garita, la garita se vuelve medio transparente para que lo veas.'],
    joke: ['Microblizz ha sustituido a sus Becarios de cajas de cartón por figuras de vinilo. Recursos Humanos dice que «cobran lo mismo».'] },
  { v: '0.1.1', real: ['<b>CARTAS ILUSTRADAS</b>: las 13 cartas estrenan ilustración de verdad, con CrazyBunny y los Becarios en acción, y un marco nuevo con el coste bien a la vista.'],
    joke: ['El departamento de Arte de Microblizz ha tardado una noche en ilustrar 13 cartas. El de Compras lleva tres meses eligiendo la máquina de café.'] },
  { v: '0.1.0', real: ['<b>PRIMER PROTOTIPO</b>: sigilo por turnos con cartas, en 3D con aire de cómic. Cuela a CrazyBunny en el parking de la torre de Microblizz: cada carta tiene un coste y, cuanto más gastas, más se mueven los Becarios antes de que te vuelva a tocar. Mira en el suelo lo que ve cada guardia, escóndete en la caja de mudanza, distráelos con un golpe en la pared o con un café, y llega a la puerta verde sin que salte la alerta. Trae el tutorial del parking, guiado por Lola por radio, y una misión de prueba con el mazo de 20 cartas, alerta, guardias que se pueden derribar y nota de la C a la S.'],
    joke: ['Microblizz aclara que sus Becarios en patinete «no son vigilantes: son personal en prácticas con movilidad sostenible». El café sigue sin ser gratis.'] },
];

;
// Fans of Spy · La composición: crea las piezas (los casos de uso, la pantalla de juego, las ventanas y los toques), arranca el 3D
// y lleva el bucle: cada imagen avanza la animación, mueve la cámara y pinta. Es el único archivo que conoce todas las piezas.
// En el menú se ve de fondo el parking, con la cámara dando vueltas. También le dice a core si se está jugando
// (window.enPartida), para que esconda la etiqueta PROTOTIPO y la pestaña de comentarios durante la misión.
'use strict';
(function (S) {
  const H = S.hud, CAM = S.camara, el = (id) => document.getElementById(id);
  const lienzo = el('spy-lienzo'), carga = el('spy-carga'), cabecera = el('spy-cabecera'), pie = el('spy-pie');
  // el menú: qué planta se ve detrás, desde qué distancia, cuánto gira la cámara por segundo y el hueco entre el título y los botones
  const FONDO = { nivel: 'parking', dist: 17, giro: 0.1, hueco: [0.24, 0.52] };
  let jugando = false, antes = 0, destello = -1;

  const casos = S.creaCasos({ aj: S.AJ, plantas: S.PLANTAS, azar: Math.random, almacen: S.almacen });
  const pantalla = S.creaPantalla({ casos, plantas: S.PLANTAS, azar: Math.random, alAcabar: (fin, guiada) => ventanas.final(fin, guiada) });
  const ventanas = S.creaVentanas({ casos, empezar, salir });
  const E = pantalla.E, A = pantalla.acciones;

  // Empieza una planta: la cámara se coloca de golpe detrás del agente.
  function empezar(nivel, guiada) {
    const r = pantalla.empieza(nivel, guiada);
    if (!r.ok) throw new Error('Spy: no se puede empezar la planta ' + nivel + ': ' + r.codigo);   // una planta mal escrita es un fallo de programación
    jugando = true;
    ventanas.cierra(); H.partida(true);
    const p = pantalla.punto();
    Object.assign(E.cam, { giro: 0, giroVa: 0, dist: CAM.distPara(lienzo.clientWidth / Math.max(1, lienzo.clientHeight)) });
    CAM.salta(E.cam, p.x, p.z);
  }
  // Vuelve al menú, con el parking de fondo.
  function salir() {
    jugando = false;
    pantalla.fondo(FONDO.nivel);
    E.cam.dist = FONDO.dist;
    CAM.salta(E.cam, E.planta.ancho / 2, E.planta.alto / 2);
    H.partida(false);
    ventanas.menu();
  }

  const libre = () => jugando && !ventanas.abierta();   // se está jugando y no hay ninguna ventana delante
  const siLibre = (hace) => () => { if (libre()) hace(); };
  function escape() {
    if (ventanas.abierta() === 'pausa') ventanas.cierra();
    else if (libre() && pantalla.haySeleccion()) A.cancelar();
    else if (libre()) ventanas.pausa();
  }
  const teclas = { Enter: siLibre(() => (pantalla.haySeleccion() ? A.usar() : A.seguir())), ' ': siLibre(A.acabar), Escape: escape };
  for (let i = 0; i < S.AJ.turno.mano; i++) teclas[String(i + 1)] = siLibre(() => A.carta(i));

  // El hueco de la pantalla que dejan libre la barra de arriba y las cartas de abajo (de 0 a 1): ahí se centra la vista.
  function hueco(caja) {
    if (!jugando) return FONDO.hueco;
    const arriba = cabecera.getBoundingClientRect().bottom - 12, abajo = pie.getBoundingClientRect().top + 26;
    return [(arriba - caja.top) / caja.height, (abajo - caja.top) / caja.height];
  }

  // Una imagen: el tamaño del lienzo, la animación, la cámara y la escena.
  function cuadro(ahora) {
    const dt = Math.min(0.05, (ahora - antes) / 1000 || 0), ancho = lienzo.clientWidth, alto = lienzo.clientHeight;
    antes = ahora;
    requestAnimationFrame(cuadro);
    if (!ancho || !alto) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), p = jugando ? pantalla.punto() : { x: E.planta.ancho / 2, z: E.planta.alto / 2 };
    if (S.gl.W !== Math.floor(ancho * dpr) || S.gl.H !== Math.floor(alto * dpr)) S.gl.medida(ancho * dpr, alto * dpr);
    S.animacion.avanza(E.vis, dt);
    if (!jugando) E.cam.giroVa += dt * FONDO.giro;
    CAM.encuadra(E.cam, ...hueco(lienzo.getBoundingClientRect()));
    CAM.paso(E.cam, dt, p.x, p.z, ancho / alto);
    S.escena.pinta(E);
    if (jugando) pantalla.refrescaEstado();
    if (E.vis.destello !== destello) { destello = E.vis.destello; H.destello(destello); }
  }

  function arranca() {
    if (!S.gl.iniciar(lienzo)) { carga.hidden = true; ventanas.sin3d(); return; }
    S.modelos.crear();
    // El móvil puede quitarle el 3D a la página al cambiar de aplicación. Al devolvérselo, lo seguro es empezar de limpio.
    lienzo.addEventListener('webglcontextlost', (e) => e.preventDefault());
    lienzo.addEventListener('webglcontextrestored', () => location.reload());
    H.monta({ ...A, pausa: siLibre(ventanas.pausa), girar: siLibre(() => { CAM.gira(E.cam); H.centrar(true); }), centrar: siLibre(() => { CAM.centra(E.cam); H.centrar(false); }) });
    S.creaToques({ lienzo, cam: E.cam, activo: libre, alTocar: pantalla.toca, alMover: () => H.centrar(true), teclas });
    window.enPartida = () => jugando && ventanas.abierta() !== 'final';
    if (NUCLEO.desarrollo) S.depura = { casos, pantalla, ventanas };   // para las pruebas en el navegador (solo en localhost y en la alfa)
    // Los modelos de Yoshi se descargan mientras sigue el cartel de carga. La carga nunca falla: lo que no llegue se pinta por código.
    S.cargaModelos.carga().then(() => {
      salir();
      carga.hidden = true;
      requestAnimationFrame(cuadro);
    });
  }
  arranca();
})(SPY);
