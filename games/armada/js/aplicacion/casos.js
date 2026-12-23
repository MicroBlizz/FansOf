// Fans of Armada · aplicación · CASOS DE USO: lo que hace el jugador en el juguete. Reciben las cifras (ARMADA) al crearse, así se prueban
// con otras: empezar un combate con una escuadra de 1 a 4 cascos, elegir qué nave propia se manda (la seleccionada), darle la orden (el
// sitio, hacia dónde mirar y cómo viajar, con hasta 3 pasos por los que pasa sin pararse: añadir, quitar, mover o girar cada uno), frenarla,
// soltarla a la deriva, apagarle el fuego, encender o apagar los sectores de su escudo, usar la habilidad de su capitán, meterla en formación con otras, darle prioridad de fuego sobre un enemigo, ver cómo quedará en los turnos siguientes y confirmar
// el turno (la IA pone la orden de cada nave enemiga y se ejecuta). Los fallos de reglas salen como resultados con nombre.
'use strict';
AR.creaCasos = cfg => {
  let combate = null;
  let seleccionada = null;   // el id de la nave propia que se manda
  let pilotos = { jugador: false, enemigo: true };   // qué bando manda la IA (laboratorio, tarea 903): de serie, solo el enemigo
  let vistos = {};           // id -> los sectores apagados del escudo de cada nave propia o escoltada al empezar el turno: lo que ve la IA (tarea 743)
  const reglas = { mapa: cfg.mapa, turno: cfg.turno, movimiento: cfg.movimiento, choques: cfg.choques, escudo: cfg.escudo, proyectiles: cfg.proyectiles, ruta: cfg.ruta };
  const sinPartida = () => AR.error('sin-partida');
  const SIN_PREVISION = Object.freeze({ ruta: [], fantasmas: [], turnos: 0 });
  const nave = () => combate.jugadores.find(n => n.id === seleccionada);
  // la siguiente nave propia viva después de la de ese id, en orden y dando la vuelta (la misma si es la única viva); null si no queda
  function viva(despuesDe) {
    const lista = combate.jugadores;
    const desde = lista.findIndex(n => n.id === despuesDe);
    for (let k = 1; k <= lista.length; k++) {
      const n = lista[(desde + k) % lista.length];
      if (n.viva) return n;
    }
    return null;
  }
  // si la seleccionada ha caído, la selección pasa a la siguiente viva (si ya no queda ninguna, se queda como está)
  function recoloca() {
    const otra = nave().viva ? null : viva(seleccionada);
    if (otra) seleccionada = otra.id;
  }
  // lo que no se dice al dar la orden se conserva: el modo de viaje, el de la orden anterior; el ángulo, el de la nave como está ahora o,
  // si se sigue mirando a un blanco, el lado que la orden anterior le enseñaba
  function completa(punto, orientacion, modo) {
    const n = nave();
    const anterior = n.orden;
    const elModo = modo || (anterior ? anterior.modo : 'rapido');
    const pose = { x: punto.x, y: punto.y };
    if (orientacion !== undefined) return { pose: { ...pose, orientacion }, modo: elModo };
    if (elModo === 'blanco' && anterior && anterior.mira) return { pose: { ...pose, lado: anterior.lado }, modo: elModo };
    return { pose: { ...pose, orientacion: n.orientacion }, modo: elModo };
  }
  // la orden como lista de pasos: el primero y los que siguen, cada uno { x, y, orientacion }
  const pasosDe = o => [{ x: o.x, y: o.y, orientacion: o.orientacion }, ...o.siguientes];
  // rehace la orden de la seleccionada con esa lista de pasos y el mismo modo (o el dado). En modo blanco, `conLado` deja el primer paso
  // con el mismo lado hacia el blanco; si no, con su ángulo (y combate calcula el lado)
  function rehace(o, pasos, conLado, modo = o.modo) {
    const [primero, ...siguientes] = pasos;
    const base = o.mira && conLado ? { x: primero.x, y: primero.y, lado: o.lado } : primero;
    return combate.planifica(seleccionada, { ...base, siguientes }, modo, reglas);
  }
  // los pasos de la orden de la seleccionada con el paso `indice` cambiado por `cambio`, o el error si no hay orden o ese paso
  function cambiando(indice, cambio) {
    const o = nave().orden;
    if (!o) return AR.error('sin-orden');
    const pasos = pasosDe(o);
    if (!pasos[indice]) return AR.error('paso-desconocido', { indice });
    pasos[indice] = { ...pasos[indice], ...cambio };
    return AR.ok({ o, pasos });
  }
  // la orden de cada nave enemiga viva: la IA la manda hacia la nave del jugador (o del convoy que escolta) viva más cercana
  function ordenesEnemigas() {
    const blancos = [...combate.jugadores, ...combate.escoltadas];
    return AR.ia.planes(combate.enemigos, e => AR.turno.blanco(e, blancos), cfg.ia, cfg.mapa, vistos);
  }
  // la IA manda también las naves propias (el piloto automático del laboratorio): cada una recibe la orden y la habilidad que le daría
  // la IA contra su enemigo más cercano. Van fuera de la formación (casos.pilota las saca): en formación, la orden de una valdría para
  // todas. La IA no apaga sectores del escudo (AR.ia.apagados), así que no hay nada más que aplicar
  function ordenesPropias() {
    const planes = AR.ia.planes(combate.jugadores, n => AR.turno.blanco(n, combate.enemigos), cfg.ia, cfg.mapa);
    for (const [id, plan] of Object.entries(planes)) {
      combate.planifica(id, { x: plan.x, y: plan.y, orientacion: plan.orientacion }, 'rapido', reglas);
      if (plan.habilidad) combate.habilidad(id, true, reglas);
    }
  }
  // apunta cómo están los escudos de las naves propias y escoltadas al empezar el turno: la IA planifica con eso y no con lo que el jugador
  // enciende o apaga mientras planifica
  function mira() {
    vistos = Object.fromEntries([...combate.jugadores, ...combate.escoltadas].map(n => [n.id, n.foto().defensas.apagados]));
  }
  // el resumen de una nave propia para la lista de la escuadra; `escudo` = { carga, tope, apagados } por sector, para su mini menú
  function resumen(n, i) {
    const f = n.foto();
    const escudo = { carga: f.defensas.escudo, tope: f.defensas.tope, apagados: f.defensas.apagados };
    return { id: n.id, numero: i + 1, nombre: f.nombre, viva: n.viva, marca: combate.marca(n.id), fuego: n.fuego, escudo, capitan: n.capitan, formacion: combate.formacion.includes(n.id) };
  }
  // la previsión de una nave propia: la de su orden, la de su deriva si va suelta o ninguna
  function preve(n) {
    if (n.orden) return AR.rumbo.preve(n.cinematica(), n.orden, cfg.turno, cfg.movimiento);
    return n.suelta ? AR.rumbo.preveDeriva(n.cinematica(), cfg.turno, cfg.movimiento, cfg.mapa) : SIN_PREVISION;
  }
  // la ruta prevista de cada nave propia viva con orden o suelta (con orden null), menos la seleccionada
  const otras = () => combate.jugadores.filter(n => n.id !== seleccionada && n.viva && (n.orden || n.suelta))
    .map(n => ({ id: n.id, orden: n.orden, ruta: preve(n).ruta }));
  // los pasos que le quedan de vida a un proyectil (caduca al recorrer su alcance × `caduca`), para trazar hasta dónde llegaría
  const pasosDeVida = p => Math.min(300, Math.ceil(Math.max(0, p.alcance * cfg.proyectiles.caduca - p.recorrido) / p.velocidad / cfg.turno.paso) + 1);
  // los proyectiles que siguen en el aire con su trayectoria prevista (suponiendo las naves quietas) y la nave a la que darían, si alguna
  function enElAire(naves) {
    return combate.proyectiles.map(p => {
      const prevision = AR.proyectiles.prevision(p, naves, pasosDeVida(p), reglas);
      const fin = prevision[prevision.length - 1];
      return { ...p, prevision, impacta: fin.fin === 'impacto' ? fin.nave : null };
    });
  }
  return {
    // la escaramuza: cascos y enemigos = de 1 a cfg.combate.maxNaves naves, cada una el nombre de su casco (con el capitán del casco) o
    // { casco, capitan } (null: sin habilidad); sin enemigos, el enemigo saca las mismas. Queda seleccionada la primera nave propia.
    // Con `escenario` (uno de cfg.campana), su combate: sus salidas, su objetivo, sus refuerzos y sus asteroides.
    // Resultado: las fotos de todas las naves (las propias primero), o 'escuadra-invalida' / 'casco-desconocido' / 'capitan-desconocido'
    // (o los errores de la misión, como AR.Combate.nuevo)
    empieza(cascos, enemigos = cascos, escenario = null) {
      const r = AR.Combate.nuevo(cfg, cascos, enemigos, escenario);
      if (!r.ok) return r;
      combate = r.valor;
      pilotos = { jugador: false, enemigo: true };   // fuera del laboratorio, la IA de siempre
      seleccionada = combate.jugadores[0].id;
      mira();
      return AR.ok(combate.fotos());
    },
    // el laboratorio (tarea 903): un combate con las piezas de AR.laboratorio.combate (cada nave donde se quiera, sin límites).
    // Queda seleccionada la primera nave propia. Resultado: las fotos de todas las naves, o los errores de AR.laboratorio.combate
    monta(piezas) {
      const r = AR.laboratorio.combate(cfg, piezas);
      if (!r.ok) return r;
      combate = r.valor;
      seleccionada = combate.jugadores[0].id;
      mira();
      return AR.ok(combate.fotos());
    },
    // las trampas del laboratorio para un bando ('jugador' o 'enemigo'): { escudo, invencible, recarga } (AR.Combate.trampea).
    // Resultado: las trampas que quedan, o 'sin-partida' / 'bando-desconocido'
    trampea(bando, trampas) {
      return combate ? combate.trampea(bando, trampas) : sinPartida();
    },
    // si la IA manda (true) o no (false) las naves de un bando: sin IA, las enemigas se quedan sin órdenes nuevas (frenan y siguen
    // disparando); con IA en el bando del jugador, sus naves reciben al confirmar la orden que les daría la IA (piloto automático).
    // Al cambiar quién manda un bando, sus naves pierden la orden que llevaban (y las del jugador salen de la formación).
    // Vale desde antes de montar el combate. Resultado: { jugador, enemigo }, o 'bando-desconocido'
    pilota(bando, si) {
      if (!Object.hasOwn(pilotos, bando)) return AR.error('bando-desconocido', { bando });
      if (combate && pilotos[bando] !== Boolean(si)) combate.detiene(bando);
      pilotos = { ...pilotos, [bando]: Boolean(si) };
      return AR.ok({ ...pilotos });
    },
    // elige la nave propia que se manda. Resultado: su id, o 'sin-partida' / 'nave-desconocida' / 'nave-caida'
    selecciona(id) {
      if (!combate) return sinPartida();
      const n = combate.jugadores.find(x => x.id === id);
      if (!n) return AR.error('nave-desconocida', { id });
      if (!n.viva) return AR.error('nave-caida', { id });
      seleccionada = id;
      return AR.ok(id);
    },
    // pasa a la siguiente nave propia viva, en orden y dando la vuelta (el tabulador). Resultado: su id, o 'sin-partida' / 'partida-acabada'
    // (si ya no queda ninguna viva)
    siguiente() {
      if (!combate) return sinPartida();
      const n = viva(seleccionada);
      if (!n) return AR.error('partida-acabada');
      seleccionada = n.id;
      return AR.ok(n.id);
    },
    // lo que la pantalla pinta mientras se planifica: turno, ganador, las fotos de todas las naves (sin marca: la marca va en la escuadra),
    // la escuadra propia en orden ({ id, numero, nombre, viva, marca, fuego }, con la marca 'nueva', 'anterior' o 'sin'), la nave seleccionada y,
    // de ella, la orden (con sus pasos en `siguientes`), su previsión (la ruta, el fantasma de cada turno y cuántos turnos tarda; `tarda`
    // dice si pasa de lo que se considera inmediato o no llega en los previstos; si va suelta, la de su deriva y `suelta` es true) y su
    // blanco; `otras` trae la orden y la ruta de las demás naves propias vivas con orden o sueltas (orden null); `proyectiles` los que
    // siguen en el aire (con su `prevision` de puntos e `impacta`, la nave a la que darían) y `avisan` los ids de las naves propias a las
    // que apunta alguno enemigo; `chatarra`, las piezas en el mapa y lo recogido; `mision`, la del escenario (objetivo, asteroides y
    // refuerzos que faltan), o null
    vista() {
      if (!combate) return sinPartida();
      const n = nave();
      const orden = n.orden;
      const prevision = preve(n);
      const tarda = !n.suelta && (prevision.turnos === null || prevision.turnos > cfg.movimiento.inmediato);
      const naves = combate.fotos();
      const proyectiles = enElAire(naves);
      const avisan = proyectiles.filter(p => p.bando !== 'jugador' && naves.some(n => n.id === p.impacta && n.bando === 'jugador')).map(p => p.impacta);
      return AR.ok({
        turno: combate.turno, ganador: combate.ganador, naves, proyectiles, avisan: [...new Set(avisan)], seleccionada, escuadra: combate.jugadores.map(resumen),
        orden, prevision, tarda, suelta: n.suelta, blanco: n.blanco, otras: otras(), chatarra: combate.chatarra, mision: combate.mision,
      });
    },
    // solo la orden de la seleccionada (o null), sin prever nada: lo que necesita un arrastre. Resultado: la orden, o 'sin-partida'
    orden() {
      return combate ? AR.ok(nave().orden) : sinPartida();
    },
    // la orden de la seleccionada: el sitio y, si se dan, hacia dónde mirar al llegar (si no, como está la nave, o el mismo lado hacia el
    // blanco) y el modo de viaje ('rapido', 'frente' o 'blanco'; si no, el que tuviera).
    // Resultado: la orden, o 'sin-partida' / 'partida-acabada' / 'nave-caida' / 'pose-invalida' / 'modo-desconocido' / 'sin-blanco' /
    // 'sobre-el-blanco'
    planifica(punto, orientacion, modo) {
      if (!combate) return sinPartida();
      const r = completa(punto, orientacion, modo);
      return combate.planifica(seleccionada, r.pose, r.modo, reglas);
    },
    // lleva un paso de la orden de la seleccionada (`indice`, 0 el primero) a otro sitio sin cambiar su ángulo (en modo blanco, el primero
    // sin cambiar el lado que enseña al blanco).
    // Resultado: la orden, o 'sin-partida' / 'sin-orden' / 'paso-desconocido' / 'partida-acabada' / 'nave-caida' / 'sobre-el-blanco'
    mueve(punto, indice = 0) {
      if (!combate) return sinPartida();
      const c = cambiando(indice, { x: punto.x, y: punto.y });
      return c.ok ? rehace(c.valor.o, c.valor.pasos, true) : c;
    },
    // gira un paso de la orden de la seleccionada (`indice`) hacia ese ángulo sin moverlo (el primero en modo blanco: combate calcula el
    // lado que le sale; los demás, en modo blanco, no se giran: enseñan al blanco el lado del primero). Resultado: como mueve, o
    // 'paso-sin-giro'
    gira(indice, angulo) {
      if (!combate) return sinPartida();
      const o = nave().orden;
      if (o && o.mira && indice > 0) return AR.error('paso-sin-giro', { indice });
      const c = cambiando(indice, { orientacion: angulo });
      return c.ok ? rehace(c.valor.o, c.valor.pasos, indice !== 0) : c;
    },
    // añade un paso a la orden de la seleccionada: `cfg.ruta.nuevo` unidades más allá del último, en la dirección del penúltimo punto (la
    // nave, si solo hay un paso) al último (si están juntos, hacia donde mira el último) y con su ángulo.
    // Resultado: la orden, o 'sin-partida' / 'sin-orden' / 'demasiados-pasos' / 'partida-acabada' / 'nave-caida' / 'sobre-el-blanco'
    anadePaso() {
      if (!combate) return sinPartida();
      const o = nave().orden;
      if (!o) return AR.error('sin-orden');
      const pasos = pasosDe(o);
      if (pasos.length >= cfg.ruta.pasos) return AR.error('demasiados-pasos', { maximo: cfg.ruta.pasos });
      const ultimo = pasos[pasos.length - 1];
      const antes = pasos.length > 1 ? pasos[pasos.length - 2] : nave();
      // con el último paso encima del anterior (una orden para girar en el sitio) no hay dirección: vale la del último paso
      const junto = AR.geo.dist(antes, ultimo) <= cfg.movimiento.llegada;
      const punto = AR.geo.avanza(ultimo, junto ? ultimo.orientacion : AR.geo.rumbo(antes, ultimo), cfg.ruta.nuevo);
      return rehace(o, [...pasos, { x: punto.x, y: punto.y, orientacion: ultimo.orientacion }], true);
    },
    // quita el último paso de la orden de la seleccionada. Resultado: la orden, o 'sin-partida' / 'sin-orden' / 'un-solo-paso' /
    // 'partida-acabada' / 'nave-caida' / 'sobre-el-blanco'
    quitaPaso() {
      if (!combate) return sinPartida();
      const o = nave().orden;
      if (!o) return AR.error('sin-orden');
      if (!o.siguientes.length) return AR.error('un-solo-paso');
      return rehace(o, pasosDe(o).slice(0, -1), true);
    },
    // cambia solo el modo de viaje de la orden de la seleccionada (conserva todos sus pasos). Resultado: la orden, o 'sin-partida' /
    // 'sin-orden' / 'modo-desconocido' / 'sin-blanco'
    viaja(modo) {
      if (!combate) return sinPartida();
      const orden = nave().orden;
      return orden ? rehace(orden, pasosDe(orden), false, modo) : AR.error('sin-orden');
    },
    // frena la seleccionada: se quita su orden y frena hasta pararse. Resultado: null, o 'sin-partida' / 'partida-acabada' / 'nave-caida'
    frena() {
      return combate ? combate.frena(seleccionada) : sinPartida();
    },
    // suelta la seleccionada: se quita su orden y sigue con su inercia, sin empujar ni girar, hasta la siguiente orden. Resultado: como frena
    suelta() {
      return combate ? combate.suelta(seleccionada) : sinPartida();
    },
    // enciende (true) o apaga (false) el fuego de la seleccionada; se conserva entre turnos. Resultado: el estado, o 'sin-partida' /
    // 'partida-acabada' / 'nave-caida'
    fuego(activo) {
      return combate ? combate.fuego(seleccionada, activo) : sinPartida();
    },
    // enciende (true) o apaga (false) un sector del escudo de la seleccionada ('proa', 'estribor', 'popa', 'babor'); su carga se reparte
    // con los demás y se conserva entre turnos. Resultado: los sectores apagados, o 'sin-partida' / 'partida-acabada' / 'nave-caida' /
    // 'sector-desconocido' / 'sin-sectores'
    enciende(sector, si) {
      return combate ? combate.enciende(seleccionada, sector, si, reglas) : sinPartida();
    },
    // mete (true) o saca (false) de la formación a la seleccionada: las órdenes que se den a una nave en formación valen para todas.
    // Resultado: si queda en formación, o 'sin-partida' / 'partida-acabada' / 'nave-caida'
    forma(si) {
      return combate ? combate.forma(seleccionada, si, reglas) : sinPartida();
    },
    // pide (true) o retira (false) la habilidad del capitán de la seleccionada para este turno.
    // Resultado: si queda pedida, o 'sin-partida' / 'partida-acabada' / 'nave-caida' / 'sin-habilidad' / 'habilidad-recargando'
    habilidad(si) {
      return combate ? combate.habilidad(seleccionada, si, reglas) : sinPartida();
    },
    // prioridad de fuego de la seleccionada sobre un enemigo (su id), o null para volver al más cercano. Una orden en modo blanco pasa a
    // mirar al nuevo blanco o, si se quita, se queda con el ángulo que tenía la orden y pasa a mantener el frente.
    // Resultado: el blanco, o 'sin-partida' / 'partida-acabada' / 'nave-caida' / 'blanco-desconocido'
    apunta(id) {
      return combate ? combate.apunta(seleccionada, id) : sinPartida();
    },
    // ejecuta el turno; si la seleccionada cae, la selección pasa a la siguiente viva.
    // Resultado: { cuadros, sucesos, vuelos, ganador } del turno ejecutado, o 'partida-acabada' / 'sin-partida'
    confirma() {
      if (!combate) return sinPartida();
      if (combate.ganador) return AR.error('partida-acabada');
      combate.entran();   // los refuerzos de este turno reciben ya su orden
      if (pilotos.jugador) ordenesPropias();
      const r = combate.ejecuta(pilotos.enemigo ? ordenesEnemigas() : {}, reglas);
      mira();
      recoloca();
      return r;
    },
  };
};
