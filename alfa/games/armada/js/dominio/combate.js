// Fans of Armada · dominio · COMBATE: la raíz de la partida del juguete, una escuadra de hasta 4 naves del jugador contra otra del enemigo.
// Lleva el número de turno, quién ha ganado y en qué turno recibió cada nave del jugador su última orden (la marca nueva / anterior / sin);
// desde fuera solo se le pide dar la orden a una nave del jugador (una pose con hasta 3 pasos), meterla en formación, frenarla, soltarla a la deriva,
// apagarle o encenderle el fuego, darle prioridad de fuego y ejecutar el turno con las órdenes del enemigo. Guarda también los
// proyectiles que siguen en el aire al acabar cada turno, para el siguiente.
'use strict';
AR.Combate = class Combate {
  #jugadores;
  #enemigos;
  #turno = 1;
  #ordenadas = new Map();   // id de nave del jugador -> turno en que recibió su última orden
  #vuelo = [];   // los proyectiles que siguen en el aire
  #formacion = new AR.Formacion();   // las naves del jugador que van en formación
  #chatarra;   // la que dejan las naves que caen y la que recoge el jugador (AR.Chatarra)
  #mision;   // la de un escenario de campaña: { objetivo (AR.Objetivo), refuerzos: [{ turno, naves }], asteroides }; null en la escaramuza
  #llegados = [];   // los sucesos de los refuerzos que ya han entrado este turno, para darlos al ejecutarlo

  constructor(jugadores, enemigos, chatarra = AR.Chatarra.nueva(null).valor, mision = null) {
    this.#jugadores = jugadores;
    this.#enemigos = enemigos;
    this.#chatarra = chatarra;
    this.#mision = mision;
  }

  // las naves de un bando en línea de frente: centradas en `sitio` (el del bando en cfg.combate, si no se da), separadas `separacion` en
  // perpendicular a su orientación y todas con esa orientación; sus ids siguen a partir de `desde`. naves = [{ casco, capitan }] ya
  // validadas. Resultado: las naves en orden, o el error de la primera que no valga
  static #linea(cfg, bando, naves, sitio = cfg.combate[bando], desde = 0) {
    const hechas = [];
    for (let i = 0; i < naves.length; i++) {
      const { casco, capitan, modulos, sectores, danos } = naves[i];
      const centro = i - (naves.length - 1) / 2;
      const punto = AR.geo.avanza(sitio, sitio.orientacion + 90, centro * cfg.combate.separacion);
      const montado = AR.modulos.monta({ ...cfg.cascos[casco], capitan, ...(sectores && { sectores }) }, modulos, cfg.modulos);
      if (!montado.ok) return montado;
      const nave = AR.Nave.nueva(montado.valor, cfg.armas, cfg.multiplicadores,
        { id: `${bando}-${desde + i + 1}`, bando, casco, x: punto.x, y: punto.y, orientacion: sitio.orientacion }, cfg.movimiento, cfg.capitanes,
        { catalogo: cfg.modulos, reglas: cfg.averias });
      if (!nave.ok) return nave;
      const desgaste = danos ? nave.valor.desgasta(danos) : AR.ok(null);
      if (!desgaste.ok) return desgaste;
      hechas.push(nave.valor);
    }
    return AR.ok(hechas);
  }
  // una escuadra pedida: cada nave es el nombre de un casco (con el capitán y los módulos de serie de su casco) o { casco, capitan, modulos, danos }
  // (danos, opcional: lo que le falta de blindaje y casco al empezar, en la campaña; sectores, opcional: hacia dónde mira cada módulo, si no
  // son los huecos del casco por orden)
  // (capitan: una habilidad de cfg.capitanes, null sin habilidad, o sin la clave para el de su casco; modulos: ids de cfg.modulos, [] sin
  // ninguno, o sin la clave para los de serie). Resultado: [{ casco, capitan, modulos }], o 'escuadra-invalida' / 'casco-desconocido' /
  // 'capitan-desconocido'; los módulos los comprueba AR.modulos.monta al montar cada nave
  static #escuadra(cfg, pedida) {
    if (!Array.isArray(pedida) || pedida.length < 1 || pedida.length > cfg.combate.maxNaves) return AR.error('escuadra-invalida');
    if (!pedida.every(n => typeof n === 'string' || (n !== null && typeof n === 'object'))) return AR.error('escuadra-invalida');
    const delCasco = c => (Object.hasOwn(cfg.cascos, c) ? cfg.cascos[c].capitan ?? null : null);
    const deSerie = c => (Object.hasOwn(cfg.cascos, c) ? cfg.cascos[c].modulos ?? [] : []);
    const naves = pedida.map(n => (typeof n === 'string' ? { casco: n, capitan: delCasco(n), modulos: deSerie(n) }
      : { casco: n.casco, capitan: n.capitan === undefined ? delCasco(n.casco) : n.capitan, modulos: n.modulos === undefined ? deSerie(n.casco) : n.modulos, sectores: n.sectores, danos: n.danos }));
    const sinCasco = naves.find(n => !Object.hasOwn(cfg.cascos, n.casco));
    if (sinCasco) return AR.error('casco-desconocido', { casco: sinCasco.casco });
    const sinCapitan = naves.find(n => n.capitan !== null && n.capitan !== undefined && !Object.hasOwn(cfg.capitanes || {}, n.capitan));
    return sinCapitan ? AR.error('capitan-desconocido', { capitan: sinCapitan.capitan }) : AR.ok(naves);
  }

  // cfg = las cifras (ARMADA); propias y enemigas = de 1 a cfg.combate.maxNaves naves (ver #escuadra); sin enemigas, el enemigo saca las
  // mismas que el jugador. Resultado: el combate, o 'escuadra-invalida' / 'casco-desconocido' / 'capitan-desconocido' / 'chatarra-invalida' /
  // 'salida-invalida'
  // (o el error de una nave o de sus módulos)
  // escenario = el de un escenario de campaña (cfg.campana), o nada en la escaramuza: sus salidas, su objetivo, sus refuerzos y sus asteroides
  // (ver #misionDe)
  static nuevo(cfg, propias, enemigas = propias, escenario = null) {
    const bandos = [Combate.#escuadra(cfg, propias), Combate.#escuadra(cfg, enemigas)];
    const mala = bandos.find(b => !b.ok);
    if (mala) return mala;
    const salida = bando => escenario?.salida?.[bando] ?? cfg.combate[bando];
    if (escenario && !['jugador', 'enemigo'].every(b => Combate.#pose(salida(b)))) return AR.error('salida-invalida');
    const [jugadores, enemigos] = ['jugador', 'enemigo'].map((bando, i) => Combate.#linea(cfg, bando, bandos[i].valor, salida(bando)));
    const chatarra = AR.Chatarra.nueva(cfg.chatarra ?? null);
    const fallo = [jugadores, enemigos, chatarra].find(b => !b.ok);
    if (fallo) return fallo;
    const mision = escenario ? Combate.#misionDe(cfg, escenario, enemigas.length) : AR.ok(null);
    return mision.ok ? AR.ok(new Combate(jugadores.valor, enemigos.valor, chatarra.valor, mision.valor)) : mision;
  }
  // la misión de un escenario: escenario = { objetivo: { x, y, radio, turnos }, refuerzos: [{ turno, naves, sitio }], asteroides: [{ x, y, r }] }.
  // Las naves de los refuerzos se hacen ya (con ids que siguen a las `enemigas` del principio) y entran al empezar su turno.
  // Resultado: { objetivo, refuerzos: [{ turno, naves }], asteroides }, o 'objetivo-invalido' / 'asteroides-invalidos' / 'refuerzos-invalidos'
  // (un turno que no sea entero mayor que 1, o un sitio sin x, y u orientación)
  // (o el error de una nave)
  static #misionDe(cfg, escenario, enemigas) {
    const objetivo = AR.Objetivo.nuevo(escenario.objetivo);
    if (!objetivo.ok) return objetivo;
    const asteroides = escenario.asteroides ?? [];
    const roca = a => a && Number.isFinite(a.x) && Number.isFinite(a.y) && a.r > 0;
    if (!Array.isArray(asteroides) || !asteroides.every(roca)) return AR.error('asteroides-invalidos');
    const refuerzos = Combate.#refuerzosDe(cfg, escenario.refuerzos ?? [], enemigas);
    if (!refuerzos.ok) return refuerzos;
    return AR.ok({ objetivo: objetivo.valor, refuerzos: refuerzos.valor, asteroides: asteroides.map(a => ({ x: a.x, y: a.y, r: a.r })) });
  }
  // las naves de los refuerzos de un escenario, ya hechas, con ids a partir de `desde`. Resultado: [{ turno, naves }], o
  // 'refuerzos-invalidos' (o el error de una nave)
  static #refuerzosDe(cfg, lista, desde) {
    if (!Array.isArray(lista)) return AR.error('refuerzos-invalidos');
    const refuerzos = [];
    let id = desde;
    for (const r of lista) {
      if (!(r && Number.isInteger(r.turno) && r.turno > 1 && Combate.#pose(r.sitio))) return AR.error('refuerzos-invalidos', { turno: r && r.turno });
      const pedidas = Combate.#escuadra(cfg, r.naves);
      const naves = pedidas.ok ? Combate.#linea(cfg, 'enemigo', pedidas.valor, r.sitio, id) : pedidas;
      if (!naves.ok) return naves;
      refuerzos.push({ turno: r.turno, naves: naves.valor });
      id += naves.valor.length;
    }
    return AR.ok(refuerzos);
  }

  get turno() { return this.#turno; }
  // las naves de cada bando, en el orden en que salieron (los ids siguen ese orden)
  get jugadores() { return this.#jugadores; }
  get enemigos() { return this.#enemigos; }
  // 'jugador' o 'enemigo' si ya hay ganador (caen todas las naves del otro), 'empate' si caen todas a la vez, '' si sigue. En un escenario
  // de campaña gana el jugador al cumplir el objetivo (aunque queden enemigos) y pierde si caen todas sus naves
  get ganador() {
    if (this.#mision) return Combate.#ganadorMision(this.#jugadores, this.#mision);
    const j = this.#jugadores.some(n => n.viva);
    const e = this.#enemigos.some(n => n.viva);
    if (j && e) return '';
    if (!j && !e) return 'empate';
    return j ? 'jugador' : 'enemigo';
  }
  // la chatarra: las piezas que quedan en el mapa y lo que ha recogido el jugador
  get chatarra() { return { piezas: this.#chatarra.piezas, recogida: this.#chatarra.recogida }; }
  // un sitio de salida que vale: { x, y, orientacion } con números
  static #pose(p) { return Boolean(p) && [p.x, p.y, p.orientacion].every(Number.isFinite); }
  static #ganadorMision(jugadores, mision) {
    if (!jugadores.some(n => n.viva)) return 'enemigo';
    return mision.objetivo.cumplido ? 'jugador' : '';
  }
  // lo que pinta la pantalla de la misión: el objetivo, los asteroides y el turno de los refuerzos que faltan; null en la escaramuza
  get mision() {
    const m = this.#mision;
    return m && { objetivo: m.objetivo.estado(), asteroides: m.asteroides.map(a => ({ ...a })), refuerzos: m.refuerzos.map(r => ({ turno: r.turno, naves: r.naves.length })) };
  }
  // las reglas del turno con el terreno de la misión (sus asteroides)
  #conTerreno(reglas) { return this.#mision ? { ...reglas, asteroides: this.#mision.asteroides } : reglas; }
  // entran los refuerzos de este turno: pasan a las naves del enemigo, que ya pueden recibir órdenes. Se llama antes de dar las órdenes del
  // enemigo (y ejecuta lo hace por si no): una segunda vez no hace nada. Devuelve las naves que han entrado
  entran() {
    const m = this.#mision;
    if (!m) return [];
    const llegan = m.refuerzos.filter(r => r.turno <= this.#turno);
    m.refuerzos = m.refuerzos.filter(r => r.turno > this.#turno);
    for (const r of llegan) this.#enemigos = [...this.#enemigos, ...r.naves];
    this.#llegados.push(...llegan.map(r => ({ suceso: 'refuerzo', t: 0, naves: r.naves.map(n => n.id) })));
    return llegan.flatMap(r => r.naves);
  }
  // los proyectiles en el aire ahora mismo (copias para pintar)
  get proyectiles() { return this.#vuelo.map(p => ({ ...p })); }
  fotos() { return [...this.#jugadores, ...this.#enemigos].map(n => n.foto()); }
  // la marca de orden de una nave del jugador: 'nueva' si la recibió en este turno, 'anterior' si conserva una de un turno pasado,
  // 'sin' si no tiene orden. Una nave suelta (a la deriva) cuenta como con orden
  marca(id) {
    const nave = this.#jugadores.find(n => n.id === id);
    if (!nave || (!nave.orden && !nave.suelta)) return 'sin';
    return this.#ordenadas.get(id) === this.#turno ? 'nueva' : 'anterior';
  }
  // una nave del jugador. Resultado: la nave, o 'nave-desconocida' / 'nave-caida'
  #delJugador(id) {
    const nave = this.#jugadores.find(n => n.id === id);
    if (!nave) return AR.error('nave-desconocida', { id });
    return nave.viva ? AR.ok(nave) : AR.error('nave-caida', { id });
  }
  // una nave del jugador a la que se le puede dar una orden ahora. Resultado: la nave, o 'partida-acabada' / 'nave-desconocida' / 'nave-caida'
  #activa(id) {
    return this.ganador ? AR.error('partida-acabada') : this.#delJugador(id);
  }
  // la nave y, si va en formación, las demás vivas de su formación (la nave primero)
  #conSuFormacion(nave) {
    if (!this.#formacion.tiene(nave.id)) return [nave];
    return [nave, ...this.#jugadores.filter(n => n.viva && n !== nave && this.#formacion.tiene(n.id))];
  }
  // la velocidad de la formación: la propia de la más lenta de sus naves vivas
  #velocidadFormacion() {
    const vivas = this.#jugadores.filter(n => n.viva && this.#formacion.tiene(n.id));
    return Math.min(...vivas.map(n => n.velocidadPropia));
  }
  // rehace la forma de viajar de la orden que ya tiene una nave con otro tope (o sin él): su velocidad ha cambiado (entra o sale de la
  // formación, o pide o retira los motores) y la forma de viajar que llega antes puede ser otra
  #reajusta(nave, tope, reglas) {
    const o = nave.orden;
    if (!o) return;
    nave.fijaOrden({ ...o, tope: undefined });
    const e = nave.cinematica();
    const viaje = AR.rumbo.viaje({ ...e, velocidad: Math.min(e.velocidad, tope ?? Infinity) }, o, o.modo, reglas.turno, reglas.movimiento);
    nave.fijaOrden({ ...o, viaje, tope });
  }
  // las órdenes de la formación (y la de la nave que sale) vuelven a su velocidad: la de la formación, o la suya si va sola
  #reajustaFormacion(fuera, reglas) {
    const miembros = this.#jugadores.filter(n => n.viva && this.#formacion.tiene(n.id));
    const tope = miembros.length ? this.#velocidadFormacion() : undefined;
    for (const n of miembros) this.#reajusta(n, tope, reglas);
    if (fuera) this.#reajusta(fuera, undefined, reglas);
  }
  // las naves del jugador en formación (ids)
  get formacion() { return this.#formacion.ids; }
  // mete (true) o saca (false) de la formación a una nave del jugador: guarda dónde queda respecto a las demás, y las órdenes que ya tienen
  // pasan a la velocidad de la formación (la que sale, a la suya). Las órdenes que se dan a una nave en formación (y frenar o soltarla)
  // valen para todas. reglas = { turno, movimiento }. Resultado: si queda en formación, o los errores de planifica
  forma(id, si, reglas) {
    const nave = this.#activa(id);
    if (!nave.ok) return nave;
    this.#formacion = si ? this.#formacion.entra(nave.valor) : this.#formacion.sale(id);
    this.#reajustaFormacion(si ? null : nave.valor, reglas);
    return AR.ok(Boolean(si));
  }

  // frena a una nave del jugador: sin orden, frena hasta pararse y se queda (y con ella su formación). Resultado: null, o los errores de planifica
  frena(id) {
    const nave = this.#activa(id);
    if (!nave.ok) return nave;
    for (const n of this.#conSuFormacion(nave.valor)) {
      n.fijaOrden(null);
      this.#ordenadas.set(n.id, this.#turno);
    }
    return AR.ok(null);
  }
  // suelta a una nave del jugador (y su formación): sin orden, sigue con su inercia sin empujar ni girar hasta la siguiente orden. Resultado: null, o
  // los errores de planifica
  suelta(id) {
    const nave = this.#activa(id);
    if (!nave.ok) return nave;
    for (const n of this.#conSuFormacion(nave.valor)) {
      n.deriva();
      this.#ordenadas.set(n.id, this.#turno);
    }
    return AR.ok(null);
  }
  // enciende o apaga el fuego de una nave del jugador (se conserva de un turno a otro). Resultado: el estado, o los errores de planifica
  fuego(id, activo) {
    const nave = this.#activa(id);
    if (!nave.ok) return nave;
    nave.valor.fijaFuego(activo);
    return AR.ok(Boolean(activo));
  }

  // refuerza un sector del escudo de una nave del jugador (o ninguno, con null); se conserva de un turno a otro.
  // reglas = { escudo }. Resultado: el sector, o los errores de planifica / 'sector-desconocido'
  refuerza(id, sector, reglas) {
    const nave = this.#activa(id);
    return nave.ok ? nave.valor.refuerza(sector, reglas.escudo.refuerzo) : nave;
  }

  // pide (true) o retira (false) la habilidad del capitán de una nave del jugador para este turno.
  // Resultado: si queda pedida, o los errores de planifica / 'sin-habilidad' / 'habilidad-recargando'
  // reglas = { turno, movimiento }: con los motores cambia la velocidad, y la orden que ya tiene rehace su forma de viajar
  habilidad(id, si, reglas) {
    const nave = this.#activa(id);
    if (!nave.ok) return nave;
    const r = nave.valor.pideHabilidad(si);
    if (!r.ok) return r;
    if (this.#formacion.tiene(id)) this.#reajustaFormacion(null, reglas);
    else this.#reajusta(nave.valor, undefined, reglas);
    return r;
  }

  // da a una nave su orden: mete el sitio en el mapa y resuelve la forma de viajar según el modo. En modo blanco, el lado que se le
  // enseña al blanco sale del ángulo dado (o se da tal cual en `pose.lado`) y pasa por el imán de los lados
  // `tope`: la velocidad máxima de la orden (la de su formación), o nada
  #ordena(nave, pose, modo, reglas, blanco, tope) {
    const punto = AR.geo.dentro(pose, reglas.mapa);
    const primero = blanco ? AR.Combate.haciaBlanco(punto, pose, blanco, reglas.movimiento.iman) : { ...punto, orientacion: pose.orientacion };
    const siguientes = (pose.siguientes || []).map(s => AR.Combate.pasoDentro(s, primero, reglas.mapa));
    const sitio = { ...primero, siguientes };
    const e = nave.cinematica();
    const viaje = AR.rumbo.viaje({ ...e, velocidad: Math.min(e.velocidad, tope ?? Infinity) }, sitio, modo, reglas.turno, reglas.movimiento);
    nave.fijaOrden({ ...sitio, modo, viaje, tope });
  }
  // el plan de una nave enemiga: la habilidad del capitán (antes que la orden: los motores cambian cómo viaja), su orden y su refuerzo. La
  // IA solo pide la habilidad lista y da sectores que existen; si no, se queda como estaba (sin habilidad, con el refuerzo de antes)
  #ordenaEnemiga(nave, plan, reglas) {
    if (plan.habilidad) nave.pideHabilidad(true);
    this.#ordena(nave, plan, 'rapido', reglas);
    if (plan.refuerzo !== undefined) nave.refuerza(plan.refuerzo, reglas.escudo.refuerzo);
  }
  // pose = { x, y, orientacion } (en modo blanco vale también { x, y, lado }) y, si lleva más pasos, `siguientes` = [{ x, y, orientacion }]
  // (como mucho reglas.ruta.pasos contando el primero); modo = 'rapido' (la forma de viajar que llegue antes),
  // 'frente' (sin girar en todo el viaje) o 'blanco' (conservando un lado hacia el blanco prioritario); reglas = { mapa, turno, movimiento, ruta }.
  // Resultado: la orden de esa nave con las posiciones ya metidas en el mapa, o 'partida-acabada' / 'nave-desconocida' / 'nave-caida' /
  // 'pose-invalida' / 'demasiados-pasos' / 'modo-desconocido' / 'sin-blanco' / 'sobre-el-blanco'
  planifica(id, pose, modo, reglas) {
    const nave = this.#activa(id);
    if (!nave.ok) return nave;
    const fallo = AR.Combate.pideMal(pose, modo, reglas.ruta && reglas.ruta.pasos);
    if (fallo) return fallo;
    const blanco = modo === 'blanco' ? this.#blancoPara(nave.valor, pose, reglas) : AR.ok(null);
    if (!blanco.ok) return blanco;
    const enFormacion = this.#formacion.tiene(id);
    const tope = enFormacion ? this.#velocidadFormacion() : undefined;
    this.#ordena(nave.valor, pose, modo, reglas, blanco.valor, tope);
    this.#ordenadas.set(id, this.#turno);
    if (enFormacion) this.#ordenaFormacion(nave.valor, modo, reglas, tope);
    return AR.ok(nave.valor.orden);
  }
  // las demás naves de la formación reciben la orden de `nave` llevada a su sitio, con el mismo modo (el modo blanco, que depende del
  // blanco de cada una, pasa a mantener el frente con los ángulos que salieron) y la misma velocidad
  #ordenaFormacion(nave, modo, reglas, tope) {
    const o = nave.orden;
    const pasos = [{ x: o.x, y: o.y, orientacion: o.orientacion }, ...o.siguientes];
    for (const n of this.#conSuFormacion(nave).slice(1)) {
      const [primero, ...siguientes] = this.#formacion.traduce(pasos, nave.id, n.id);
      this.#ordena(n, { ...primero, siguientes }, modo === 'blanco' ? 'frente' : modo, reglas, null, tope);
      this.#ordenadas.set(n.id, this.#turno);
    }
  }
  // el blanco al que mira una orden en modo blanco: el prioritario de la nave, que tiene que estar vivo y no encima de ninguno de sus
  // pasos (desde ahí no hay rumbo hacia él; el error dice cuál, 0 el primero). Resultado: el blanco, o 'sin-blanco' / 'sobre-el-blanco'
  #blancoPara(nave, pose, reglas) {
    const blanco = AR.turno.prioritario(nave, this.#enemigos);
    if (!blanco) return AR.error('sin-blanco');
    const pasos = [pose, ...(pose.siguientes || [])];
    const encima = pasos.findIndex(p => AR.geo.dist(AR.geo.dentro(p, reglas.mapa), blanco) <= reglas.movimiento.llegada);
    return encima < 0 ? AR.ok(blanco) : AR.error('sobre-el-blanco', { paso: encima });
  }
  // da prioridad de fuego a una nave del jugador sobre un enemigo vivo, o la quita con null.
  // Resultado: el id del blanco (o null), o 'partida-acabada' / 'nave-desconocida' / 'nave-caida' / 'blanco-desconocido'
  apunta(id, blancoId) {
    const nave = this.#activa(id);
    if (!nave.ok) return nave;
    if (blancoId !== null && !this.#enemigos.some(n => n.viva && n.id === blancoId)) return AR.error('blanco-desconocido', { id: blancoId });
    const antes = nave.valor.orden;
    nave.valor.fijaBlanco(blancoId);
    const blanco = AR.turno.prioritario(nave.valor, this.#enemigos);
    if (blanco) nave.valor.sigue(blanco);
    else nave.valor.dejaDeMirar(antes && antes.orientacion);
    if (JSON.stringify(nave.valor.orden) !== JSON.stringify(antes)) this.#ordenadas.set(id, this.#turno);   // si la orden cambió, es nueva
    return AR.ok(nave.valor.blanco);
  }
  // ejecuta el turno con las órdenes del enemigo: poses = { [id de nave enemiga]: pose } (la pose puede traer `refuerzo`: el sector del
  // escudo que refuerza, o null; y `habilidad`: true para usar la del capitán). Las naves enemigas caídas no reciben orden y una viva sin
  // pose conserva la que tenía. Las órdenes del jugador se mantienen de un turno a otro hasta que las cambie.
  // reglas = { mapa, turno, movimiento, choques, escudo, proyectiles }. Resultado: { cuadros, sucesos, vuelos, restos, recogida, ganador }
  // (vuelos: los proyectiles en el aire tras cada paso, los del último quedan guardados para el turno siguiente; restos: la chatarra en el
  // mapa tras cada paso; recogida: la del jugador al acabar), o 'partida-acabada'
  ejecuta(poses, reglas) {
    if (this.ganador) return AR.error('partida-acabada');
    this.entran();
    const entran = this.#llegados;
    this.#llegados = [];
    for (const n of this.#enemigos) {
      if (n.viva && poses[n.id]) this.#ordenaEnemiga(n, poses[n.id], reglas);
    }
    const r = AR.turno.ejecuta([...this.#jugadores, ...this.#enemigos], this.#conTerreno(reglas), this.#vuelo, this.#chatarra);
    this.#vuelo = r.proyectiles;
    if (this.#mision) this.#mision.objetivo.cuenta(this.#jugadores);
    this.#turno += 1;
    return AR.ok({ cuadros: r.cuadros, sucesos: [...entran, ...r.sucesos], vuelos: r.vuelos, restos: r.restos, recogida: this.#chatarra.recogida, ganador: this.ganador });
  }
};
// los modos de viaje que puede pedir el jugador
AR.Combate.MODOS = ['rapido', 'frente', 'blanco'];
// el error de una petición de orden mal hecha ('modo-desconocido' o 'pose-invalida'), o null si vale
// ('demasiados-pasos' si con el primero pasa de `maximo`)
AR.Combate.pideMal = (pose, modo, maximo = Infinity) => {
  if (!AR.Combate.MODOS.includes(modo)) return AR.error('modo-desconocido', { modo });
  const angulo = modo === 'blanco' && pose.orientacion === undefined ? pose.lado : pose.orientacion;
  const siguientes = pose.siguientes || [];
  const bien = [pose.x, pose.y, angulo].every(Number.isFinite) && siguientes.every(s => [s.x, s.y, s.orientacion].every(Number.isFinite));
  if (!bien) return AR.error('pose-invalida', pose);
  return 1 + siguientes.length > maximo ? AR.error('demasiados-pasos', { maximo }) : null;
};
// un paso que no es el primero, ya dentro del mapa; en modo blanco (el primero lleva `mira` y `lado`) mira al blanco con ese mismo lado
AR.Combate.pasoDentro = (paso, primero, mapa) => {
  const punto = AR.geo.dentro(paso, mapa);
  const orientacion = primero.mira ? AR.geo.norm(AR.geo.rumbo(punto, primero.mira) + primero.lado) : paso.orientacion;
  return { ...punto, orientacion };
};
// el sitio de una orden en modo blanco: el lado que se enseña (el `lado` de la pose o, si trae ángulo, el que forma con el rumbo al
// blanco desde el sitio), con el imán de los lados, y el ángulo absoluto que da ese lado desde allí
AR.Combate.haciaBlanco = (punto, pose, blanco, iman) => {
  const alBlanco = AR.geo.rumbo(punto, blanco);
  const pedido = pose.orientacion === undefined ? pose.lado : AR.geo.dif(alBlanco, pose.orientacion);
  const lado = AR.geo.iman(pedido, iman);
  return { ...punto, orientacion: AR.geo.norm(alBlanco + lado), mira: { x: blanco.x, y: blanco.y }, lado };
};
