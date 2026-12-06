// Fans Of · paquete games/armada/paquetes/juego.js (construir, ADR 276): 16 archivos; la tabla de líneas va en games/armada/paquetes/juego.js.lineas.json
// Fans of Armada · AR: el único objeto global del juego. Cada archivo cuelga de él sus piezas (AR.geo, AR.Nave, AR.Partida…) y
// principal.js las compone al arrancar. Capas (docs/calidad/ARQUITECTURA.md): dominio/ (las reglas, puras), aplicacion/ (la partida) y
// adaptadores/ (lienzo, puntero y pantalla).
'use strict';
const AR = {};
// un resultado de dominio: lo que ha salido bien, o un error con nombre (nunca una excepción por una regla incumplida)
AR.ok = valor => ({ ok: true, valor });
AR.error = (error, datos) => ({ ok: false, error, datos });

;
// Fans of Armada · TEXTOS (datos): las frases de la pantalla del juguete. Todo en español; el inglés, en idioma/en-armada.js.
'use strict';
AR.TEXTOS = {
  titulo: 'FANS OF ARMADA',
  turno: 'Turno {n}',
  confirmar: 'CONFIRMAR ÓRDENES',
  viaje: { rapido: 'VIAJE: RÁPIDO', frente: 'VIAJE: MANTENER FRENTE' },
  fases: {
    elige: 'Elige tu nave',
    plan: 'Planificación: pulsa en el mapa para el sitio y arrastra para el ángulo',
    ya: 'Planificación: llegas en este turno',
    cerca: 'Planificación: llegas en {t} turnos',
    lejos: 'Planificación: tardarás {t} turnos en llegar, no es inmediato',
    muyLejos: 'Planificación: no llegas en {t} turnos, no es inmediato',
    anima: 'Ejecución',
    quieta: 'Ejecución: sin orden, tu nave frena y se queda donde está',
    fin: 'Fin de la partida',
  },
  leyenda: { energia: 'Energía: fuerte contra escudo', cinetica: 'Cinética: fuerte contra blindaje', explosiva: 'Explosiva: fuerte contra casco' },
  elige: {
    titulo: 'ELIGE TU NAVE',
    texto: 'Pulsa en el mapa para decir adónde va tu nave y arrastra para elegir hacia dónde mira. Después puedes arrastrar la orden por el aro para moverla o por la punta para girarla, y pulsar sobre el enemigo para darle prioridad de fuego. Con el botón de viaje eliges entre llegar cuanto antes o no girar por el camino. Verás cómo quedará tu nave al final de cada turno. Al confirmar, los dos bandos se mueven a la vez durante {s} segundos y cada torre dispara sola si tiene al enemigo en su arco.',
  },
  final: {
    jugador: { titulo: 'VICTORIA', texto: 'Has destruido la nave enemiga.' },
    enemigo: { titulo: 'DERROTA', texto: 'Han destruido tu nave.' },
    empate: { titulo: 'EMPATE', texto: 'Las dos naves han caído a la vez.' },
  },
  repetir: 'OTRA PARTIDA',
  soloDesarrollo: 'Prototipo en desarrollo: todavía no está abierto.',
};

;
// Fans of Armada · dominio · GEOMETRÍA: ángulos, rumbos, arcos de tiro y sectores. Todo en grados, con 0 hacia la derecha y positivo en el
// sentido de las agujas del reloj (el eje Y del mapa crece hacia abajo): estribor queda en positivo y babor en negativo. Funciones puras.
'use strict';
AR.geo = {
  SECTORES: ['proa', 'estribor', 'popa', 'babor'],
  // deja un ángulo entre -180 (sin incluir) y 180
  norm(a) {
    const r = ((a % 360) + 360) % 360;
    return r > 180 ? r - 360 : r;
  },
  dist: (a, b) => Math.hypot(b.x - a.x, b.y - a.y),
  // el rumbo para ir de un punto a otro
  rumbo: (desde, hasta) => Math.atan2(hasta.y - desde.y, hasta.x - desde.x) * 180 / Math.PI,
  // cuánto hay que girar (con signo) para pasar de un ángulo a otro por el camino corto
  dif(de, a) { return AR.geo.norm(a - de); },
  // gira hacia el objetivo sin pasarse del máximo
  giraHacia(actual, objetivo, maximo) {
    const d = AR.geo.dif(actual, objetivo);
    if (Math.abs(d) <= maximo) return AR.geo.norm(objetivo);
    return AR.geo.norm(actual + Math.sign(d) * maximo);
  },
  // un punto a cierta distancia en un rumbo
  avanza: (p, rumbo, d) => ({ x: p.x + Math.cos(rumbo * Math.PI / 180) * d, y: p.y + Math.sin(rumbo * Math.PI / 180) * d }),
  // si una torre montada mirando a `montaje` (respecto a la proa) con medio arco `arco` alcanza a ver ese rumbo
  enArco(orientacion, montaje, arco, rumboAlBlanco) {
    return Math.abs(AR.geo.dif(orientacion + montaje, rumboAlBlanco)) <= arco;
  },
  // por qué sector de la nave entra un impacto que llega desde ese rumbo (visto desde la nave que lo recibe)
  sector(orientacion, rumboAlAtacante) {
    const rel = AR.geo.dif(orientacion, rumboAlAtacante);
    if (Math.abs(rel) <= 45) return 'proa';
    if (Math.abs(rel) >= 135) return 'popa';
    return rel > 0 ? 'estribor' : 'babor';
  },
  // mete un punto dentro de un rectángulo con margen
  dentro(p, mapa) {
    const m = mapa.margen || 0;
    return { x: Math.min(mapa.ancho - m, Math.max(m, p.x)), y: Math.min(mapa.alto - m, Math.max(m, p.y)) };
  },
};

;
// Fans of Armada · dominio · DEFENSAS: las tres capas de una nave. El escudo va por sectores y se regenera; el blindaje y el casco son de
// toda la nave y no se recuperan en combate. Un impacto atraviesa las capas en orden (escudo, blindaje, casco) y en cada una rinde según
// el multiplicador de su tipo de daño; lo que una capa no para sigue hacia la siguiente en la misma proporción.
'use strict';
AR.CAPAS = ['escudo', 'blindaje', 'casco'];
AR.Defensas = class Defensas {
  #escudo;
  #resto;
  #max;
  #mult;

  constructor(max, mult) {
    this.#max = { ...max };
    this.#escudo = { proa: max.escudo, estribor: max.escudo, popa: max.escudo, babor: max.escudo };
    this.#resto = { blindaje: max.blindaje, casco: max.casco };
    this.#mult = mult;
  }

  // Resultado: las defensas enteras, o 'defensas-invalidas' (una capa que no sea un número de cero para arriba, o un casco a cero)
  static nueva(def, mult) {
    const max = { escudo: def.escudo, blindaje: def.blindaje, casco: def.casco };
    const validas = AR.CAPAS.every(c => Number.isFinite(max[c]) && max[c] >= 0);
    if (!validas || !(max.casco > 0)) return AR.error('defensas-invalidas', max);
    return AR.ok(new Defensas(max, mult));
  }

  get destruida() { return this.#resto.casco <= 0; }
  // una foto para pintar: lo que queda y los máximos
  estado() {
    return { escudo: { ...this.#escudo }, blindaje: this.#resto.blindaje, casco: this.#resto.casco, max: { ...this.#max } };
  }

  #queda(capa, sector) { return capa === 'escudo' ? this.#escudo[sector] : this.#resto[capa]; }
  #quita(capa, sector, n) {
    if (capa === 'escudo') this.#escudo[sector] -= n;
    else this.#resto[capa] -= n;
  }

  // Resultado: cuánto ha quitado el impacto a cada capa, o 'tipo-desconocido' / 'sector-desconocido' / 'dano-invalido'
  recibe(dano, tipo, sector) {
    const mult = this.#mult[tipo];
    if (!mult) return AR.error('tipo-desconocido', { tipo });
    if (!Object.hasOwn(this.#escudo, sector)) return AR.error('sector-desconocido', { sector });
    if (!(dano > 0)) return AR.error('dano-invalido', { dano });
    const quitado = { escudo: 0, blindaje: 0, casco: 0 };
    let resto = dano;
    for (const capa of AR.CAPAS) {
      const queda = this.#queda(capa, sector);
      if (resto <= 0 || queda <= 0) continue;
      const efectivo = resto * mult[capa];
      const n = Math.min(queda, efectivo);
      this.#quita(capa, sector, n);
      quitado[capa] = n;
      resto *= 1 - n / efectivo;
    }
    return AR.ok(quitado);
  }

  // al acabar el turno cada sector recupera una fracción de su máximo, sin pasarse
  regenera(fraccion) {
    for (const s of Object.keys(this.#escudo)) {
      this.#escudo[s] = Math.min(this.#max.escudo, this.#escudo[s] + this.#max.escudo * fraccion);
    }
  }
};

;
// Fans of Armada · dominio · MANIOBRA: lo que una nave puede hacer con sus motores. De la masa y la propulsión de su casco salen la
// aceleración en cada dirección (principal hacia delante, lateral de lado, retro hacia atrás) y el giro (el giroscopio con la ayuda de
// la propulsión lateral). Cuanto más pesa la nave, menos acelera y menos gira. Funciones puras.
'use strict';
AR.maniobra = {
  MOTORES: ['principal', 'retro', 'lateral', 'giroscopio'],
  // Resultado: { empuje: { delante, lado, atras }, giro } del casco, o 'maniobra-invalida' (masa o algún motor que no sea mayor que cero)
  de(def, mov) {
    const p = def.propulsion || {};
    const cifras = [def.masa, ...AR.maniobra.MOTORES.map(m => p[m])];
    if (!cifras.every(n => Number.isFinite(n) && n > 0)) return AR.error('maniobra-invalida', { masa: def.masa, propulsion: p });
    const empuje = Object.freeze({ delante: p.principal / def.masa, lado: p.lateral / def.masa, atras: p.retro / def.masa });
    return AR.ok(Object.freeze({ empuje, giro: (p.giroscopio + mov.ayudaLateral * p.lateral) / def.masa }));
  },
  // la aceleración que rinde la nave al empujar en una dirección que forma ese ángulo con la proa: la de delante, la de lado o la de
  // atrás, repartidas de forma continua entre medias
  hacia(relativo, empuje) {
    const a = Math.abs(relativo);
    if (a <= 90) return empuje.delante + (empuje.lado - empuje.delante) * a / 90;
    return empuje.lado + (empuje.atras - empuje.lado) * (a - 90) / 90;
  },
  // con cuánta aceleración se puede contar para frenar venga como venga la nave: la peor entre la lateral y la de atrás
  freno: empuje => Math.min(empuje.lado, empuje.atras),
};

;
// Fans of Armada · dominio · RUMBO: cómo se mueve una nave espacial hacia su orden (una pose: posición y hacia dónde mirar). Hay inercia:
// la nave lleva su velocidad y la cambia empujando, en cualquier dirección, con lo que rinda cada motor (AR.maniobra); de lado y hacia
// atrás acelera menos y además viaja más despacio. Para llegar
// cuanto antes hay dos formas de viajar: girando (mira hacia donde va, con el motor principal, y deja el giro hacia el ángulo
// ordenado para el final) o de frente (no gira: se desplaza marcha atrás o de lado manteniendo el ángulo ordenado). Una orden en modo
// rápido se queda con la que llegue antes; en modo frente, siempre la segunda. Funciones puras sobre una cinemática suelta
// ({ x, y, orientacion, vx, vy, velocidad, empuje, giro }): sirven igual para mover la nave que para prever los turnos siguientes.
'use strict';
AR.rumbo = {
  // la velocidad de crucero en una dirección: la máxima de la nave si va de frente, y en proporción a lo que rinden sus motores si se
  // desplaza de lado o hacia atrás
  crucero(e, orientacion, viaje) {
    return e.velocidad * AR.maniobra.hacia(AR.geo.dif(orientacion, viaje), e.empuje) / e.empuje.delante;
  },
  // la velocidad que conviene llevar ahora, mirando hacia `orientacion`: hacia la orden, a la de crucero de esa dirección y sin pasarse
  // de largo (para frenar se cuenta con el peor empuje)
  deseada(e, orden, orientacion, mov) {
    const d = orden ? AR.geo.dist(e, orden) : 0;
    if (d <= mov.llegada) return { x: 0, y: 0 };
    const viaje = AR.geo.rumbo(e, orden);
    const modulo = Math.min(AR.rumbo.crucero(e, orientacion, viaje), Math.sqrt(2 * AR.maniobra.freno(e.empuje) * d));
    return AR.geo.avanza({ x: 0, y: 0 }, viaje, modulo);
  },
  // hacia dónde debe mirar ahora. Viajando de frente, siempre al ángulo ordenado. Girando: hacia donde viaja mientras le sobre tiempo,
  // y hacia el ángulo ordenado cuando lo que le queda de viaje es ya lo que tarda en hacer ese giro (con su margen) o ya está en el sitio
  encara(e, orden, mov) {
    const d = AR.geo.dist(e, orden);
    if (orden.viaje === 'frente' || d <= mov.llegada) return orden.orientacion;
    const viaje = AR.geo.rumbo(e, orden);
    const queda = Math.sqrt(2 * d / AR.maniobra.freno(e.empuje));
    const giro = Math.abs(AR.geo.dif(viaje, orden.orientacion)) / e.giro * mov.margenGiro;
    return queda > giro ? viaje : orden.orientacion;
  },
  // empuja para acercar la velocidad a la deseada, hasta donde llega la aceleración en esa dirección durante dt
  empuja(e, deseada, orientacion, dt) {
    const falta = { x: deseada.x - e.vx, y: deseada.y - e.vy };
    const cuanto = Math.hypot(falta.x, falta.y);
    if (cuanto === 0) return { vx: e.vx, vy: e.vy };
    const hacia = AR.geo.rumbo({ x: 0, y: 0 }, falta);
    const maximo = AR.maniobra.hacia(AR.geo.dif(orientacion, hacia), e.empuje) * dt;
    const k = Math.min(1, maximo / cuanto);
    return { vx: e.vx + falta.x * k, vy: e.vy + falta.y * k };
  },
  // un paso de movimiento. Sin orden, la nave frena hasta pararse y no gira
  paso(e, orden, dt, mov) {
    const orientacion = orden ? AR.geo.giraHacia(e.orientacion, AR.rumbo.encara(e, orden, mov), e.giro * dt) : e.orientacion;
    const v = AR.rumbo.empuja(e, AR.rumbo.deseada(e, orden, orientacion, mov), orientacion, dt);
    return { ...e, x: e.x + v.vx * dt, y: e.y + v.vy * dt, orientacion, vx: v.vx, vy: v.vy };
  },
  // si la nave ya cumple su orden: en el sitio, casi parada y mirando adonde debe
  llegado(e, orden, mov) {
    const quieta = Math.hypot(e.vx, e.vy) <= mov.parada;
    const encarada = Math.abs(AR.geo.dif(e.orientacion, orden.orientacion)) <= mov.angulo;
    return quieta && encarada && AR.geo.dist(e, orden) <= mov.llegada;
  },
  // cuántos pasos tarda en cumplir la orden, mirando como mucho `comparados` turnos (Infinity si no llega)
  tarda(e, orden, turno, mov) {
    const tope = AR.rumbo.pasos(turno) * mov.comparados;
    let actual = e;
    for (let i = 1; i <= tope; i++) {
      actual = AR.rumbo.paso(actual, orden, turno.paso, mov);
      if (AR.rumbo.llegado(actual, orden, mov)) return i;
    }
    return Infinity;
  },
  // la forma de viajar de una orden: 'frente' si se pide mantener el frente; en modo rápido, la que llegue antes (a igualdad, de
  // frente, que no obliga a girar)
  viaje(e, pose, modo, turno, mov) {
    if (modo === 'frente') return 'frente';
    const tarda = viaje => AR.rumbo.tarda(e, { ...pose, viaje }, turno, mov);
    return tarda('frente') <= tarda('gira') ? 'frente' : 'gira';
  },
  // cuántos pasos tiene un turno (la cuenta en enteros evita que los decimales sumen un paso de más)
  pasos: turno => Math.round(turno.duracion / turno.paso),
  // un turno entero de movimiento: devuelve la cinemática final y los puntos por los que pasa
  turno(e, orden, turno, mov) {
    const puntos = [];
    let actual = e;
    for (let i = 0; i < AR.rumbo.pasos(turno); i++) {
      actual = AR.rumbo.paso(actual, orden, turno.paso, mov);
      puntos.push({ x: actual.x, y: actual.y });
    }
    return { fin: actual, puntos };
  },
  // prevé los turnos siguientes con esa orden: la ruta entera, el fantasma (la pose) al final de cada turno y cuántos turnos tarda en
  // cumplirla (0 si ya está cumplida; null si no llega en los previstos)
  preve(e, orden, turno, mov) {
    const ruta = [];
    const fantasmas = [];
    if (AR.rumbo.llegado(e, orden, mov)) return { ruta, fantasmas, turnos: 0 };
    let actual = e;
    for (let n = 1; n <= mov.previstos; n++) {
      const t = AR.rumbo.turno(actual, orden, turno, mov);
      actual = t.fin;
      ruta.push(...t.puntos);
      fantasmas.push({ turno: n, x: actual.x, y: actual.y, orientacion: actual.orientacion });
      if (AR.rumbo.llegado(actual, orden, mov)) return { ruta, fantasmas, turnos: n };
    }
    return { ruta, fantasmas, turnos: null };
  },
};

;
// Fans of Armada · dominio · NAVE: una nave en el mapa. Guarda su sitio, su velocidad, su orden (la pose a la que va), sus defensas, la
// recarga de cada torre y su blanco prioritario, y solo cambia por sus métodos: fijar la orden o el blanco, moverse, enfriar, disparar una torre y recibir un impacto.
// foto() da lo que la pantalla necesita.
'use strict';
AR.Nave = class Nave {
  #ficha;
  #sitio;
  #vel = { vx: 0, vy: 0 };
  #orden = null;
  #blanco = null;
  #defensas;
  #torres;

  constructor(ficha, sitio, defensas, torres) {
    this.#ficha = ficha;
    this.#sitio = sitio;
    this.#defensas = defensas;
    this.#torres = torres;
  }

  // def = un casco de ARMADA.cascos; armas = ARMADA.armas; sitio = { id, bando, x, y, orientacion }; mov = ARMADA.movimiento.
  // Resultado: la nave, o 'sin-torres' / 'arma-desconocida' / 'defensas-invalidas' / 'maniobra-invalida'
  static nueva(def, armas, mult, sitio, mov) {
    if (!def.torres || !def.torres.length) return AR.error('sin-torres');
    const sinArma = def.torres.find(t => !armas[t.arma]);
    if (sinArma) return AR.error('arma-desconocida', { arma: sinArma.arma });
    const defensas = AR.Defensas.nueva(def, mult);
    if (!defensas.ok) return defensas;
    const maniobra = AR.maniobra.de(def, mov);
    if (!maniobra.ok) return maniobra;
    const ficha = Object.freeze({ id: sitio.id, bando: sitio.bando, nombre: def.nombre, largo: def.largo, masa: def.masa, velocidad: def.velocidad, ...maniobra.valor });
    const torres = def.torres.map(t => ({ montaje: t.montaje, arco: t.arco, arma: armas[t.arma], espera: 0 }));
    return AR.ok(new Nave(ficha, { x: sitio.x, y: sitio.y, orientacion: sitio.orientacion }, defensas.valor, torres));
  }

  get id() { return this.#ficha.id; }
  get bando() { return this.#ficha.bando; }
  get x() { return this.#sitio.x; }
  get y() { return this.#sitio.y; }
  get orientacion() { return this.#sitio.orientacion; }
  get orden() { return this.#orden; }
  // el id de la nave a la que da prioridad de fuego, o null si dispara a la más cercana
  get blanco() { return this.#blanco; }
  get viva() { return !this.#defensas.destruida; }
  get alcanceMaximo() { return Math.max(...this.#torres.map(t => t.arma.alcance)); }
  cinematica() {
    const f = this.#ficha;
    return { ...this.#sitio, ...this.#vel, velocidad: f.velocidad, empuje: f.empuje, giro: f.giro };
  }
  // lo que la pantalla pinta: la ficha, el sitio, las defensas y una copia de las torres
  foto() {
    return { ...this.#ficha, ...this.#sitio, ...this.#vel, blanco: this.#blanco, viva: this.viva, defensas: this.#defensas.estado(), torres: this.#torres.map(t => ({ ...t })) };
  }

  // la orden es una pose { x, y, orientacion } con su modo ('rapido' o 'frente') y la forma de viajar ya resuelta (`viaje`: 'gira' o
  // 'frente'; sin ella, girando), o null para frenar y quedarse
  fijaOrden(o) {
    this.#orden = o ? { x: o.x, y: o.y, orientacion: AR.geo.norm(o.orientacion), modo: o.modo || 'rapido', viaje: o.viaje || 'gira' } : null;
  }
  fijaBlanco(id) { this.#blanco = id || null; }
  mueve(dt, mov) {
    const e = AR.rumbo.paso(this.cinematica(), this.#orden, dt, mov);
    this.#sitio = { x: e.x, y: e.y, orientacion: e.orientacion };
    this.#vel = { vx: e.vx, vy: e.vy };
  }
  enfria(dt) {
    for (const t of this.#torres) t.espera = Math.max(0, t.espera - dt);
  }
  #aTiro(torre, rumbo, distancia) {
    if (torre.espera > 0 || distancia > torre.arma.alcance) return false;
    return AR.geo.enArco(this.orientacion, torre.montaje, torre.arco, rumbo);
  }
  // los índices de las torres que pueden disparar ya a ese punto: recargadas, a su alcance y dentro de su arco
  torresATiro(blanco) {
    const rumbo = AR.geo.rumbo(this, blanco);
    const distancia = AR.geo.dist(this, blanco);
    return this.#torres.map((t, i) => i).filter(i => this.#aTiro(this.#torres[i], rumbo, distancia));
  }
  // dispara una torre: empieza su recarga y devuelve el arma. Resultado: el arma, o 'torre-desconocida' / 'torre-recargando'
  dispara(i) {
    const torre = this.#torres[i];
    if (!torre) return AR.error('torre-desconocida', { torre: i });
    if (torre.espera > 0) return AR.error('torre-recargando', { torre: i });
    torre.espera = torre.arma.recarga;
    return AR.ok(torre.arma);
  }
  // un impacto que llega desde un punto: entra por el sector que mira hacia allí. Resultado: el sector y lo quitado a cada capa
  recibe(dano, tipo, desde) {
    const sector = AR.geo.sector(this.orientacion, AR.geo.rumbo(this, desde));
    const r = this.#defensas.recibe(dano, tipo, sector);
    return r.ok ? AR.ok({ sector, quitado: r.valor }) : r;
  }
  regenera(fraccion) { this.#defensas.regenera(fraccion); }
};

;
// Fans of Armada · dominio · TURNO: la ejecución de un turno. Con las órdenes ya puestas, avanza el tiempo en pasos fijos: todas las naves
// se mueven, después se decide quién dispara con las posiciones de ese instante y por último se aplican los impactos (así el orden de
// las naves no da ventaja). Sin azar ni reloj: el mismo plan da siempre el mismo turno. Devuelve los cuadros y los sucesos para animarlo.
'use strict';
AR.turno = {
  // el blanco de una nave: su blanco prioritario si sigue vivo y es enemigo; si no, el enemigo vivo más cercano
  blanco(nave, naves) {
    const enemigos = naves.filter(n => n.viva && n.bando !== nave.bando);
    const prioritario = enemigos.find(n => n.id === nave.blanco);
    if (prioritario) return prioritario;
    enemigos.sort((a, b) => AR.geo.dist(nave, a) - AR.geo.dist(nave, b));
    return enemigos[0] || null;
  },
  // los disparos que salen de una nave en este instante (sus torres empiezan a recargar), sin aplicar todavía
  disparosDe(nave, naves, t) {
    const blanco = AR.turno.blanco(nave, naves);
    if (!blanco) return [];
    return nave.torresATiro(blanco).map(i => {
      const arma = nave.dispara(i).valor;
      return { t, de: nave.id, a: blanco.id, torre: i, tipo: arma.tipo, dano: arma.dano, desde: { x: nave.x, y: nave.y } };
    });
  },
  // aplica los disparos y devuelve los sucesos: cada impacto con su sector y lo que quitó, y las naves que caen
  impactos(naves, disparos) {
    const sucesos = [];
    for (const d of disparos) {
      const blanco = naves.find(n => n.id === d.a);
      const antes = blanco.viva;
      const r = blanco.recibe(d.dano, d.tipo, d.desde);
      sucesos.push({ suceso: 'impacto', t: d.t, de: d.de, a: d.a, torre: d.torre, tipo: d.tipo, sector: r.valor.sector, quitado: r.valor.quitado });
      if (antes && !blanco.viva) sucesos.push({ suceso: 'destruida', t: d.t, nave: blanco.id });
    }
    return sucesos;
  },
  // un paso del turno: mover, disparar y aplicar. Devuelve los sucesos de ese instante
  paso(naves, reglas, t) {
    const turno = reglas.turno;
    const vivas = naves.filter(n => n.viva);
    for (const n of vivas) {
      n.mueve(turno.paso, reglas.movimiento);
      n.enfria(turno.paso);
    }
    return AR.turno.impactos(naves, vivas.flatMap(n => AR.turno.disparosDe(n, naves, t)));
  },
  // ejecuta el turno entero sobre las naves (las cambia) y devuelve { cuadros, sucesos }; al acabar, los escudos se regeneran.
  // reglas = { turno, movimiento } de las cifras
  ejecuta(naves, reglas) {
    const turno = reglas.turno;
    const cuadros = [];
    const sucesos = [];
    for (let i = 0; i < AR.rumbo.pasos(turno); i++) {
      sucesos.push(...AR.turno.paso(naves, reglas, i * turno.paso));
      cuadros.push(naves.map(n => n.foto()));
    }
    for (const n of naves.filter(x => x.viva)) n.regenera(turno.regenEscudo);
    return { cuadros, sucesos };
  },
};

;
// Fans of Armada · dominio · IA: la orden del enemigo para un turno. Busca quedarse a una fracción de su mayor alcance, va rodeando al
// blanco y se pone de costado a él (donde disparan todas sus torres). Sin azar: el mismo tablero da la misma orden.
'use strict';
AR.ia = {
  // de los dos costados posibles hacia el blanco, el que menos obliga a girar
  deCostado(nave, punto, blanco) {
    const alBlanco = AR.geo.rumbo(punto, blanco);
    const opciones = [alBlanco + 90, alBlanco - 90];
    opciones.sort((a, b) => Math.abs(AR.geo.dif(nave.orientacion, a)) - Math.abs(AR.geo.dif(nave.orientacion, b)));
    return AR.geo.norm(opciones[0]);
  },
  // la pose a la que quiere ir la nave este turno, dentro del mapa
  orden(nave, blanco, cfg, mapa) {
    const desdeBlanco = AR.geo.rumbo(blanco, nave);
    const punto = AR.geo.dentro(AR.geo.avanza(blanco, desdeBlanco + cfg.rodeo, nave.alcanceMaximo * cfg.distancia), mapa);
    return { x: punto.x, y: punto.y, orientacion: AR.ia.deCostado(nave, punto, blanco) };
  },
};

;
// Fans of Armada · dominio · DUELO: la raíz de la partida del juguete, una nave del jugador contra una enemiga. Lleva el número de turno y
// quién ha ganado; desde fuera solo se le pide dar la orden del jugador (una pose) y ejecutar el turno con la orden del enemigo.
'use strict';
AR.Duelo = class Duelo {
  #jugador;
  #enemigo;
  #turno = 1;

  constructor(jugador, enemigo) {
    this.#jugador = jugador;
    this.#enemigo = enemigo;
  }

  // cfg = las cifras (ARMADA). Resultado: el duelo con ese casco para el jugador, o 'casco-desconocido' (o el error de una nave)
  static nuevo(cfg, casco) {
    const d = cfg.duelo;
    if (!cfg.cascos[casco] || !cfg.cascos[d.enemigo.casco]) return AR.error('casco-desconocido', { casco });
    const nave = (def, sitio) => AR.Nave.nueva(def, cfg.armas, cfg.multiplicadores, sitio, cfg.movimiento);
    const jugador = nave(cfg.cascos[casco], { id: 'jugador', bando: 'jugador', ...d.jugador });
    if (!jugador.ok) return jugador;
    const enemigo = nave(cfg.cascos[d.enemigo.casco], { id: 'enemigo', bando: 'enemigo', x: d.enemigo.x, y: d.enemigo.y, orientacion: d.enemigo.orientacion });
    if (!enemigo.ok) return enemigo;
    return AR.ok(new Duelo(jugador.valor, enemigo.valor));
  }

  get turno() { return this.#turno; }
  get jugador() { return this.#jugador; }
  get enemigo() { return this.#enemigo; }
  // 'jugador' o 'enemigo' si ya hay ganador, 'empate' si caen los dos a la vez, '' si sigue
  get ganador() {
    const j = this.#jugador.viva;
    const e = this.#enemigo.viva;
    if (j && e) return '';
    if (!j && !e) return 'empate';
    return j ? 'jugador' : 'enemigo';
  }
  fotos() { return [this.#jugador.foto(), this.#enemigo.foto()]; }

  // da a una nave su orden: mete el sitio en el mapa y resuelve la forma de viajar según el modo
  #ordena(nave, pose, modo, reglas) {
    const sitio = { ...AR.geo.dentro(pose, reglas.mapa), orientacion: pose.orientacion };
    const viaje = AR.rumbo.viaje(nave.cinematica(), sitio, modo, reglas.turno, reglas.movimiento);
    nave.fijaOrden({ ...sitio, modo, viaje });
  }
  // pose = { x, y, orientacion }; modo = 'rapido' (la forma de viajar que llegue antes) o 'frente' (sin girar en todo el viaje);
  // reglas = { mapa, turno, movimiento }.
  // Resultado: la orden con la posición ya metida en el mapa, o 'partida-acabada' / 'pose-invalida' / 'modo-desconocido'
  planifica(pose, modo, reglas) {
    if (this.ganador) return AR.error('partida-acabada');
    if (![pose.x, pose.y, pose.orientacion].every(Number.isFinite)) return AR.error('pose-invalida', pose);
    if (!AR.Duelo.MODOS.includes(modo)) return AR.error('modo-desconocido', { modo });
    this.#ordena(this.#jugador, pose, modo, reglas);
    return AR.ok(this.#jugador.orden);
  }
  // da prioridad de fuego a la nave del jugador sobre un enemigo vivo, o la quita con null.
  // Resultado: el id del blanco (o null), o 'partida-acabada' / 'blanco-desconocido'
  apunta(id) {
    if (this.ganador) return AR.error('partida-acabada');
    if (id !== null && id !== this.#enemigo.id) return AR.error('blanco-desconocido', { id });
    this.#jugador.fijaBlanco(id);
    return AR.ok(this.#jugador.blanco);
  }
  // ejecuta el turno con la orden que trae el enemigo. La orden del jugador se mantiene de un turno a otro hasta que la cambie.
  // reglas = { mapa, turno, movimiento }. Resultado: { cuadros, sucesos, ganador }, o 'partida-acabada'
  ejecuta(poseEnemigo, reglas) {
    if (this.ganador) return AR.error('partida-acabada');
    this.#ordena(this.#enemigo, poseEnemigo, 'rapido', reglas);
    const r = AR.turno.ejecuta([this.#jugador, this.#enemigo], reglas);
    this.#turno += 1;
    return AR.ok({ cuadros: r.cuadros, sucesos: r.sucesos, ganador: this.ganador });
  }
};
// los modos de viaje que puede pedir el jugador
AR.Duelo.MODOS = ['rapido', 'frente'];

;
// Fans of Armada · aplicación · CASOS DE USO: lo que hace el jugador en el juguete. Reciben las cifras (ARMADA) al crearse, así se prueban
// con otras: empezar un duelo con un casco, dar la orden a su nave (el sitio, hacia dónde mirar y cómo viajar), darle prioridad de fuego
// sobre un enemigo, ver cómo quedará en los turnos siguientes y confirmar el turno (la IA pone la orden del enemigo y se ejecuta). Los
// fallos de reglas salen como resultados con nombre.
'use strict';
AR.creaCasos = cfg => {
  let duelo = null;
  const reglas = { mapa: cfg.mapa, turno: cfg.turno, movimiento: cfg.movimiento };
  const sinDuelo = () => AR.error('sin-partida');
  const SIN_PREVISION = Object.freeze({ ruta: [], fantasmas: [], turnos: 0 });
  // lo que no se dice al dar la orden se conserva: el ángulo, de la nave como está ahora; el modo de viaje, el de la orden anterior
  function completa(orientacion, modo) {
    const anterior = duelo.jugador.orden;
    return {
      orientacion: orientacion === undefined ? duelo.jugador.orientacion : orientacion,
      modo: modo || (anterior ? anterior.modo : 'rapido'),
    };
  }
  return {
    // Resultado: las fotos de las dos naves, o 'casco-desconocido'
    empieza(casco) {
      const r = AR.Duelo.nuevo(cfg, casco);
      if (!r.ok) return r;
      duelo = r.valor;
      return AR.ok(duelo.fotos());
    },
    // lo que la pantalla pinta mientras se planifica: turno, naves, la orden y su previsión (la ruta, el fantasma de cada turno y
    // cuántos turnos tarda; `tarda` dice si pasa de lo que se considera inmediato o no llega en los previstos)
    vista() {
      if (!duelo) return sinDuelo();
      const orden = duelo.jugador.orden;
      const prevision = orden ? AR.rumbo.preve(duelo.jugador.cinematica(), orden, cfg.turno, cfg.movimiento) : SIN_PREVISION;
      const tarda = prevision.turnos === null || prevision.turnos > cfg.movimiento.inmediato;
      return AR.ok({ turno: duelo.turno, ganador: duelo.ganador, naves: duelo.fotos(), orden, prevision, tarda, blanco: duelo.jugador.blanco });
    },
    // solo la orden que hay (o null), sin prever nada: lo que necesita un arrastre. Resultado: la orden, o 'sin-partida'
    orden() {
      return duelo ? AR.ok(duelo.jugador.orden) : sinDuelo();
    },
    // la orden: el sitio y, si se dan, hacia dónde mirar al llegar (si no, como está la nave) y el modo de viaje ('rapido' o 'frente';
    // si no, el que tuviera). Resultado: la orden, o 'sin-partida' / 'partida-acabada' / 'pose-invalida' / 'modo-desconocido'
    planifica(punto, orientacion, modo) {
      if (!duelo) return sinDuelo();
      const resto = completa(orientacion, modo);
      return duelo.planifica({ x: punto.x, y: punto.y, orientacion: resto.orientacion }, resto.modo, reglas);
    },
    // cambia solo el modo de viaje de la orden que hay. Resultado: la orden, o 'sin-partida' / 'sin-orden' / 'modo-desconocido'
    viaja(modo) {
      if (!duelo) return sinDuelo();
      const orden = duelo.jugador.orden;
      if (!orden) return AR.error('sin-orden');
      return duelo.planifica(orden, modo, reglas);
    },
    // prioridad de fuego sobre un enemigo (su id), o null para volver al más cercano.
    // Resultado: el blanco, o 'sin-partida' / 'partida-acabada' / 'blanco-desconocido'
    apunta(id) {
      return duelo ? duelo.apunta(id) : sinDuelo();
    },
    // Resultado: { cuadros, sucesos, ganador } del turno ejecutado, o 'partida-acabada' / 'sin-partida'
    confirma() {
      if (!duelo) return sinDuelo();
      const pose = AR.ia.orden(duelo.enemigo, duelo.jugador, cfg.ia, cfg.mapa);
      return duelo.ejecuta(pose, reglas);
    },
  };
};

;
// Fans of Armada · adaptador · PUNTERO: qué se agarra al pulsar en el mapa mientras se planifica. La orden tiene dos asas: la punta (para
// girarla) y el aro del sitio (para moverla); un enemigo vivo se pulsa para darle prioridad de fuego; lo demás es mapa (una orden nueva).
// Es pura: recibe el punto y la vista, y no toca el DOM.
'use strict';
AR.puntero = (() => {
  // el asa de giro está a `largo` del sitio; `punta` y `aro` son los radios en los que se agarra cada asa, en unidades del mapa
  const ASA = { largo: 46, punta: 18, aro: 26 };

  // dónde está la punta de una orden
  function punta(orden) {
    return AR.geo.avanza(orden, orden.orientacion, ASA.largo);
  }
  function asaDe(p, orden) {
    if (!orden) return null;
    if (AR.geo.dist(p, punta(orden)) <= ASA.punta) return 'giro';
    return AR.geo.dist(p, orden) <= ASA.aro ? 'sitio' : null;
  }
  // { tipo: 'giro' | 'sitio' | 'enemigo' | 'mapa', id? }. Las asas ganan a lo que tengan debajo
  function queAgarra(p, vista) {
    const asa = asaDe(p, vista.orden);
    if (asa) return { tipo: asa };
    const enemigo = vista.naves.find(n => n.viva && n.bando !== 'jugador' && AR.geo.dist(p, n) <= n.largo * 0.75);
    return enemigo ? { tipo: 'enemigo', id: enemigo.id } : { tipo: 'mapa' };
  }
  return { ASA, punta, queAgarra };
})();

;
// Fans of Armada · adaptador · PINTAR: dibuja el mapa en el lienzo con formas planas (el juguete valida reglas, no gráficos): el fondo,
// las naves con sus torres, el escudo por sectores, las barras de blindaje y casco, los arcos de tiro, la orden con su ruta y los
// fantasmas de cada turno, y los disparos.
// Recibe una vista ya montada (las fotos de las naves) y no sabe nada de la partida.
'use strict';
AR.pintar = (() => {
  const COLOR = { jugador: '#5cd4f0', enemigo: '#f2b84b', energia: '#7ad7ff', cinetica: '#f4f1e8', explosiva: '#ff8a3c', fondo: '#0e1320', linea: '#1c2644', panel: '#18203a', tinta: '#e6eaf5', blindaje: '#9aa6c8' };
  const RAD = Math.PI / 180;
  const VUELTA = Math.PI * 2;
  // dónde empieza el arco de cada sector, en grados respecto a la proa
  const SECTOR = { proa: -45, estribor: 45, popa: 135, babor: -135 };

  function circulo(c, x, y, r) {
    c.beginPath();
    c.arc(x, y, r, 0, VUELTA);
  }
  function rejilla(c, mapa) {
    c.beginPath();
    for (let x = 0; x <= mapa.ancho; x += 100) {
      c.moveTo(x, 0);
      c.lineTo(x, mapa.alto);
    }
    for (let y = 0; y <= mapa.alto; y += 100) {
      c.moveTo(0, y);
      c.lineTo(mapa.ancho, y);
    }
    c.stroke();
  }
  function fondo(c, mapa) {
    c.fillStyle = COLOR.fondo;
    c.fillRect(0, 0, mapa.ancho, mapa.alto);
    c.strokeStyle = COLOR.linea;
    c.lineWidth = 1;
    rejilla(c, mapa);
    c.fillStyle = COLOR.panel;
    circulo(c, mapa.ancho - 190, 150, 90);
    c.fill();
    circulo(c, mapa.ancho - 60, 270, 20);
    c.fill();
  }

  // un punto por torre: delante las de proa, detrás las de popa; más tenue mientras recarga y más pequeño si es un arma secundaria
  function torres(c, n, color) {
    const cuenta = { proa: 0, popa: 0 };
    c.fillStyle = color;
    for (const t of n.torres) {
      const lado = t.montaje === 180 ? 'popa' : 'proa';
      const x = (lado === 'proa' ? 1 : -1) * n.largo * (0.12 + 0.14 * cuenta[lado]);
      cuenta[lado] += 1;
      c.globalAlpha = t.espera > 0 ? 0.35 : 1;
      circulo(c, x, 0, t.arco >= 180 ? 3 : 5);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  // el casco: una cuña con la proa a la derecha. El fantasma (dónde acabará el turno) va a trazos y sin torres
  function casco(c, n, color, fantasma) {
    const l = n.largo;
    const a = l * 0.32;
    c.save();
    c.translate(n.x, n.y);
    c.rotate(n.orientacion * RAD);
    c.globalAlpha = fantasma ? 0.45 : 1;
    c.setLineDash(fantasma ? [6, 6] : []);
    c.lineWidth = 3;
    c.strokeStyle = color;
    c.fillStyle = COLOR.panel;
    c.beginPath();
    c.moveTo(l / 2, 0);
    c.lineTo(l / 6, -a);
    c.lineTo(-l / 2, -a * 0.8);
    c.lineTo(-l / 2, a * 0.8);
    c.lineTo(l / 6, a);
    c.closePath();
    c.fill();
    c.stroke();
    if (!fantasma) torres(c, n, color);
    c.restore();
  }

  // el escudo: un arco por sector, más tenue cuanto menos queda
  function escudo(c, n, color) {
    const max = n.defensas.max.escudo;
    c.lineWidth = 5;
    c.strokeStyle = color;
    for (const s of Object.keys(SECTOR)) {
      const f = max ? n.defensas.escudo[s] / max : 0;
      if (f <= 0.01) continue;
      const inicio = (n.orientacion + SECTOR[s] + 4) * RAD;
      c.globalAlpha = 0.15 + 0.7 * f;
      c.beginPath();
      c.arc(n.x, n.y, n.largo * 0.75, inicio, inicio + 82 * RAD);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  function barra(c, x, y, ancho, fraccion, color) {
    c.fillStyle = COLOR.panel;
    c.fillRect(x, y, ancho, 6);
    c.fillStyle = color;
    c.fillRect(x, y, ancho * Math.max(0, fraccion), 6);
  }
  // encima de la nave: su nombre, el blindaje y el casco
  function barras(c, n, color) {
    const d = n.defensas;
    const ancho = 90;
    const x = n.x - ancho / 2;
    const y = n.y - n.largo * 0.75 - 40;
    c.fillStyle = COLOR.tinta;
    c.font = '700 16px sans-serif';
    c.textAlign = 'center';
    c.fillText(tr(n.nombre), n.x, y - 6);
    barra(c, x, y, ancho, d.max.blindaje ? d.blindaje / d.max.blindaje : 0, COLOR.blindaje);
    barra(c, x, y + 9, ancho, d.casco / d.max.casco, color);
  }

  // los arcos de las torres principales de una nave, hasta su alcance
  function arcos(c, n, color) {
    c.fillStyle = color;
    c.globalAlpha = 0.07;
    for (const t of n.torres.filter(x => x.arco < 180)) {
      const medio = (n.orientacion + t.montaje) * RAD;
      c.beginPath();
      c.moveTo(n.x, n.y);
      c.arc(n.x, n.y, t.arma.alcance, medio - t.arco * RAD, medio + t.arco * RAD);
      c.closePath();
      c.fill();
    }
    c.globalAlpha = 1;
  }
  // la ruta prevista, a trazos
  function ruta(c, puntos, color) {
    c.strokeStyle = color;
    c.lineWidth = 2.5;
    c.setLineDash([10, 8]);
    c.beginPath();
    puntos.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
    c.stroke();
    c.setLineDash([]);
  }
  // la orden, con sus dos asas: el aro del sitio (se arrastra para mover) y la punta hacia donde mirará la nave (se arrastra para girar)
  function orden(c, o, color) {
    const punta = AR.puntero.punta(o);
    c.strokeStyle = color;
    c.lineWidth = 3;
    circulo(c, o.x, o.y, 12);
    c.stroke();
    c.beginPath();
    c.moveTo(o.x, o.y);
    c.lineTo(punta.x, punta.y);
    c.stroke();
    c.fillStyle = color;
    circulo(c, punta.x, punta.y, 8);
    c.fill();
  }
  // la prioridad de fuego: una mira sobre el enemigo marcado y una línea fina desde la nave del jugador
  function mira(c, v, color) {
    const blanco = v.naves.find(n => n.id === v.blanco && n.viva);
    const nave = v.naves.find(n => n.bando === 'jugador');
    if (!blanco || !nave) return;
    const r = blanco.largo * 0.95;
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.setLineDash([3, 7]);
    c.beginPath();
    c.moveTo(nave.x, nave.y);
    c.lineTo(blanco.x, blanco.y);
    c.stroke();
    c.setLineDash([14, 10]);
    circulo(c, blanco.x, blanco.y, r);
    c.stroke();
    c.setLineDash([]);
  }
  // los fantasmas: cómo estará la nave al final de cada turno, con su número
  function fantasmas(c, nave, lista, color) {
    c.font = '700 15px sans-serif';
    c.textAlign = 'center';
    for (const f of lista) {
      casco(c, { ...nave, x: f.x, y: f.y, orientacion: f.orientacion }, color, true);
      c.fillStyle = color;
      c.fillText(String(f.turno), f.x, f.y - nave.largo * 0.5);
    }
  }
  // todo lo de la planificación del jugador: la ruta, los fantasmas y la orden
  function plan(c, v, color) {
    if (!v.orden) return;
    const nave = v.naves.find(n => n.bando === 'jugador');
    ruta(c, v.prevision.ruta, color);
    fantasmas(c, nave, v.prevision.fantasmas, color);
    orden(c, v.orden, color);
  }
  // los disparos recientes: una línea del color de su tipo de daño y un aro que crece en el impacto
  function trazas(c, lista) {
    c.lineWidth = 3;
    for (const t of lista) {
      c.globalAlpha = Math.max(0, 1 - t.edad);
      c.strokeStyle = COLOR[t.tipo];
      c.beginPath();
      c.moveTo(t.de.x, t.de.y);
      c.lineTo(t.a.x, t.a.y);
      c.stroke();
      circulo(c, t.a.x, t.a.y, 6 + 14 * t.edad);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  // pinta una vista entera: { mapa, naves, arcos, orden, prevision, blanco, trazas }
  function dibuja(c, v) {
    const vivas = v.naves.filter(n => n.viva);
    fondo(c, v.mapa);
    if (v.arcos) vivas.filter(n => n.bando === 'jugador').forEach(n => arcos(c, n, COLOR[n.bando]));
    plan(c, v, COLOR.jugador);
    mira(c, v, COLOR.cinetica);
    for (const n of vivas) {
      escudo(c, n, COLOR[n.bando]);
      casco(c, n, COLOR[n.bando], false);
      barras(c, n, COLOR[n.bando]);
    }
    trazas(c, v.trazas || []);
  }
  return { dibuja, COLOR };
})();

;
// Fans of Armada · adaptador · PANTALLA: lo que va encima del lienzo en HTML: la cabecera con el turno y la fase, el botón de confirmar,
// el del modo de viaje de la orden, la leyenda de los tres tipos de daño, la elección de casco al empezar y el cartel del final. No decide nada: avisa por las funciones
// que le pasa principal.js. Los textos salen de AR.TEXTOS y pasan por tr().
'use strict';
AR.pantalla = (() => {
  const T = AR.TEXTOS;
  const piezas = {};

  function el(etiqueta, clase, texto, datos) {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto) e.textContent = tr(texto, datos);
    return e;
  }
  function boton(texto, alPulsar) {
    const b = el('button', 'ar-boton', texto);
    b.type = 'button';
    b.addEventListener('click', alPulsar);
    return b;
  }
  function leyenda() {
    const p = el('p', 'ar-leyenda');
    for (const tipo of Object.keys(T.leyenda)) {
      const s = el('span', '', T.leyenda[tipo]);
      s.style.color = AR.pintar.COLOR[tipo];
      p.append(s);
    }
    return p;
  }

  function monta(contenedor, alConfirmar, alViajar) {
    const cabeza = el('header', 'ar-cabeza');
    piezas.turno = el('span', 'ar-turno');
    piezas.fase = el('span', 'ar-fase');
    piezas.confirmar = boton(T.confirmar, alConfirmar);
    piezas.viaje = boton(T.viaje.rapido, alViajar);
    piezas.viaje.classList.add('ar-secundario');
    piezas.progreso = el('i', 'ar-progreso');
    cabeza.append(el('b', 'ar-titulo', T.titulo), piezas.turno, piezas.fase, piezas.viaje, piezas.confirmar, piezas.progreso);
    piezas.panel = el('section', 'ar-panel');
    piezas.panel.hidden = true;
    contenedor.append(cabeza, leyenda(), piezas.panel);
  }

  // la cabecera: el número de turno, la frase de la fase (con sus datos, si los lleva) y si se puede confirmar
  function estado(n, fase, datos, puedeConfirmar) {
    piezas.turno.textContent = tr(T.turno, { n });
    piezas.fase.textContent = tr(T.fases[fase], datos);
    piezas.confirmar.disabled = !puedeConfirmar;
    progreso(0);
    viaje(null);
  }
  // el botón del modo de viaje: dice el de la orden que hay ('rapido' o 'frente'), o queda apagado si no hay orden que cambiar (null)
  function viaje(modo) {
    piezas.viaje.textContent = tr(T.viaje[modo || 'rapido']);
    piezas.viaje.disabled = !modo;
  }
  // la barra que avanza bajo la cabecera mientras se ejecuta el turno (f de 0 a 1)
  function progreso(f) {
    piezas.progreso.style.width = `${Math.round(f * 100)}%`;
  }

  // un cartel con título, texto (con sus datos, si lleva huecos) y botones [{ texto, pulsa }]; se cierra al pulsar uno
  function cartel(titulo, texto, botones, datos) {
    const fila = el('div', 'ar-fila');
    for (const b of botones) {
      fila.append(boton(b.texto, () => {
        piezas.panel.hidden = true;
        b.pulsa();
      }));
    }
    piezas.panel.replaceChildren(el('h2', '', titulo), el('p', '', texto, datos), fila);
    piezas.panel.hidden = false;
  }
  // al empezar: qué casco llevas; `segundos` es lo que dura la ejecución de un turno
  function elige(cascos, segundos, alElegir) {
    const botones = Object.keys(cascos).map(id => ({ texto: cascos[id].nombre.toUpperCase(), pulsa: () => alElegir(id) }));
    cartel(T.elige.titulo, T.elige.texto, botones, { s: segundos });
  }
  function fin(ganador, alRepetir) {
    cartel(T.final[ganador].titulo, T.final[ganador].texto, [{ texto: T.repetir, pulsa: alRepetir }]);
  }
  // el prototipo cerrado fuera del modo desarrollo: solo el aviso
  function cerrado() {
    piezas.confirmar.disabled = true;
    viaje(null);
    cartel(T.titulo, T.soloDesarrollo, []);
  }
  return { monta, estado, viaje, progreso, elige, fin, cerrado };
})();

;
// Fans of Armada · adaptador · ANIMACIÓN: reproduce en pantalla la ejecución de un turno ya calculado (sus cuadros y sucesos). Es el único
// sitio con reloj de verdad: el dominio no lo necesita. La parte que elige qué pintar en cada instante es pura y recibe el avance.
'use strict';
AR.animacion = (() => {
  const VIDA_TRAZA = 0.5;   // segundos de turno que se ve un disparo

  // los disparos recientes en el instante t, con los puntos entre los que van en ese cuadro
  function trazas(sucesos, cuadro, t) {
    const donde = id => cuadro.find(n => n.id === id);
    const recientes = sucesos.filter(s => s.suceso === 'impacto' && s.t <= t && t - s.t < VIDA_TRAZA);
    return recientes.map(s => ({ de: donde(s.de), a: donde(s.a), tipo: s.tipo, edad: (t - s.t) / VIDA_TRAZA }));
  }
  // lo que se pinta cuando el turno va por la fracción f (de 0 a 1), con ese avance para la barra de progreso
  function vistaEn(resultado, turno, mapa, f) {
    const ultimo = resultado.cuadros.length - 1;
    const i = Math.max(0, Math.min(ultimo, Math.floor(f * resultado.cuadros.length)));
    const cuadro = resultado.cuadros[i];
    return { mapa, naves: cuadro, trazas: trazas(resultado.sucesos, cuadro, i * turno.paso), avance: f };
  }
  // reproduce el turno durante `duracion` milisegundos pintando con pinta(vista), y avisa al acabar. El reloj empieza en el primer
  // fotograma: la hora que da el navegador a un fotograma puede ser anterior al instante en que se pidió
  function reproduce(resultado, cfg, duracion, pinta, alAcabar) {
    let inicio = null;
    const paso = ahora => {
      if (inicio === null) inicio = ahora;
      const f = Math.min(1, Math.max(0, (ahora - inicio) / duracion));
      pinta(vistaEn(resultado, cfg.turno, cfg.mapa, f));
      if (f < 1) requestAnimationFrame(paso);
      else alAcabar();
    };
    requestAnimationFrame(paso);
  }
  return { reproduce, vistaEn };
})();

;
// Fans of Armada · PRINCIPAL: la composición. Crea los casos de uso con las cifras y los une con el lienzo, el puntero y la pantalla. Lleva
// las fases del juguete: elegir casco, planificar (dar la orden, arrastrarla por sus asas y marcar el blanco), ver la ejecución animada y
// vuelta a planificar o final.
'use strict';
NUCLEO.alCargar(() => {
  const lienzo = document.getElementById('cv');
  const c = lienzo.getContext('2d');
  const casos = AR.creaCasos(ARMADA);
  const REPRODUCCION = 4000;   // lo que dura en pantalla la ejecución de un turno, en milisegundos
  const ARRASTRE = 25;         // a partir de cuántas unidades de mapa un arrastre elige el ángulo
  let fase = 'elige';
  let agarre = null;           // lo que se está arrastrando: { tipo: 'giro' | 'sitio' | 'mapa', ancla } (ancla: dónde se pulsó)

  function quitaCarga() {
    const carga = document.getElementById('carga');
    if (carga) carga.remove();
    NUCLEO.listo();   // la splash de core espera a esto para irse
  }
  // qué frase toca mientras se planifica, según lo que tarde la orden en cumplirse
  function frasePlan(v) {
    const p = v.prevision;
    if (!v.orden || p.turnos === 0) return { fase: 'plan' };
    if (p.turnos === null) return { fase: 'muyLejos', datos: { t: ARMADA.movimiento.previstos } };
    if (p.turnos === 1) return { fase: 'ya' };
    return { fase: v.tarda ? 'lejos' : 'cerca', datos: { t: p.turnos } };
  }
  function pintaPlan() {
    const v = casos.vista().valor;
    const frase = frasePlan(v);
    AR.pintar.dibuja(c, { mapa: ARMADA.mapa, naves: v.naves, arcos: true, orden: v.orden, prevision: v.prevision, blanco: v.blanco });
    AR.pantalla.estado(v.turno, frase.fase, frase.datos, true);
    AR.pantalla.viaje(v.orden ? v.orden.modo : null);
  }
  // el botón de viaje: pasa de llegar cuanto antes a mantener el frente, y al revés
  function cambiaViaje() {
    const orden = fase === 'plan' ? casos.orden().valor : null;
    if (!orden) return;
    if (casos.viaja(orden.modo === 'rapido' ? 'frente' : 'rapido').ok) pintaPlan();
  }
  function trasElTurno(ganador) {
    if (!ganador) {
      fase = 'plan';
      pintaPlan();
      return;
    }
    fase = 'fin';
    AR.pantalla.estado(casos.vista().valor.turno - 1, fase);
    AR.pantalla.fin(ganador, empieza);
  }
  function pintaEjecucion(vista) {
    AR.pintar.dibuja(c, vista);
    AR.pantalla.progreso(vista.avance);
  }
  function confirma() {
    if (fase !== 'plan') return;
    const conOrden = Boolean(casos.vista().valor.orden);
    const r = casos.confirma();
    if (!r.ok) return;
    fase = 'anima';
    AR.pantalla.estado(casos.vista().valor.turno - 1, conOrden ? 'anima' : 'quieta');
    AR.animacion.reproduce(r.valor, ARMADA, REPRODUCCION, pintaEjecucion, () => trasElTurno(r.valor.ganador));
  }

  // del puntero al mapa: el lienzo se estira con CSS, así que se deshace la escala
  function alMapa(ev) {
    const r = lienzo.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * lienzo.width / r.width, y: (ev.clientY - r.top) * lienzo.height / r.height };
  }
  // pulsar: sobre un asa de la orden se agarra; sobre el enemigo, se le da prioridad de fuego (o se le quita si ya la tenía); en el
  // mapa, una orden nueva en ese sitio (la nave conserva el ángulo que tiene ahora)
  function pulsa(ev) {
    if (fase !== 'plan') return;
    const p = alMapa(ev);
    const v = casos.vista().valor;
    const que = AR.puntero.queAgarra(p, v);
    if (que.tipo === 'enemigo') casos.apunta(v.blanco === que.id ? null : que.id);
    else agarre = { tipo: que.tipo, ancla: p };
    if (que.tipo === 'mapa') casos.planifica(p);
    pintaPlan();
  }
  // lo que hace cada arrastre con la orden, según lo agarrado
  const ARRASTRES = {
    giro: (p, orden) => casos.planifica(orden, AR.geo.rumbo(orden, p)),
    sitio: (p, orden) => casos.planifica(p, orden.orientacion),
    mapa: (p, orden) => (AR.geo.dist(agarre.ancla, p) < ARRASTRE ? AR.ok(orden) : casos.planifica(agarre.ancla, AR.geo.rumbo(agarre.ancla, p))),
  };
  function arrastra(ev) {
    if (fase !== 'plan' || !agarre || !ev.buttons) return;
    const orden = casos.orden().valor;
    if (orden && ARRASTRES[agarre.tipo](alMapa(ev), orden).ok) pintaPlan();
  }
  function suelta() {
    agarre = null;
  }

  function empieza() {
    fase = 'elige';
    AR.pantalla.estado(1, fase);
    AR.pantalla.elige(ARMADA.cascos, ARMADA.turno.duracion, casco => {
      if (!casos.empieza(casco).ok) return;
      fase = 'plan';
      pintaPlan();
    });
  }

  AR.pantalla.monta(document.getElementById('ar-ui'), confirma, cambiaViaje);
  c.fillStyle = AR.pintar.COLOR.fondo;
  c.fillRect(0, 0, lienzo.width, lienzo.height);
  // prototipo: fuera del modo desarrollo (localhost o ?dev=1) solo sale el aviso
  if (!NUCLEO.desarrollo) {
    AR.pantalla.cerrado();
    quitaCarga();
    return;
  }
  lienzo.addEventListener('pointerdown', pulsa);
  lienzo.addEventListener('pointermove', arrastra);
  lienzo.addEventListener('pointerup', suelta);
  lienzo.addEventListener('pointercancel', suelta);
  empieza();
  quitaCarga();
});
