// Fans Of · paquete games/armada/paquetes/juego.js (construir, ADR 276): 17 archivos; la tabla de líneas va en games/armada/paquetes/juego.js.lineas.json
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
  viaje: { rapido: 'VIAJE: RÁPIDO', frente: 'VIAJE: MANTENER FRENTE', blanco: 'VIAJE: ÁNGULO CON EL BLANCO' },
  fases: {
    elige: 'Elige tu escuadra',
    plan: 'Planificación: pulsa en el mapa para el sitio y arrastra para el ángulo',
    ya: 'Planificación: llegas en este turno',
    cerca: 'Planificación: llegas en {t} turnos',
    lejos: 'Planificación: tardarás {t} turnos en llegar, no es inmediato',
    muyLejos: 'Planificación: no llegas en {t} turnos, no es inmediato',
    anima: 'Ejecución',
    quieta: 'Ejecución: tus naves sin orden frenan y se quedan donde están',
    fin: 'Fin de la partida',
  },
  leyenda: { energia: 'Energía: fuerte contra escudo', cinetica: 'Cinética: fuerte contra blindaje', explosiva: 'Explosiva: fuerte contra casco' },
  elige: {
    titulo: 'ELIGE TU ESCUADRA',
    texto: 'Elige de 1 a {n} naves: el enemigo sacará las mismas. Pulsa una nave tuya, o su fila en la lista, para mandarla; el tabulador salta a la siguiente. Pulsa en el mapa para decir adónde va y arrastra para elegir hacia dónde mira. Después puedes arrastrar la orden por el aro para moverla o por la punta para girarla, y pulsar sobre un enemigo para darle prioridad de fuego. Con el botón de viaje eliges entre llegar cuanto antes, no girar por el camino o, si has marcado un blanco, enseñarle siempre el mismo lado: lo eliges girando la punta. Verás cómo quedará la nave seleccionada al final de cada turno, y las órdenes se mantienen hasta que las cambies. Al confirmar, los dos bandos se mueven a la vez durante {s} segundos y cada torre dispara sola si tiene un enemigo en su arco.',
    quitar: 'QUITAR LA ÚLTIMA',
    empezar: 'EMPEZAR',
    vacia: 'Añade de 1 a {n} naves',
  },
  // la marca de orden de cada nave en la lista de la escuadra
  marca: { nueva: 'orden nueva', anterior: 'orden anterior', sin: 'sin orden' },
  caida: 'caída',
  final: {
    jugador: { titulo: 'VICTORIA', texto: 'Has destruido la escuadra enemiga.' },
    enemigo: { titulo: 'DERROTA', texto: 'Han destruido tu escuadra.' },
    empate: { titulo: 'EMPATE', texto: 'Las dos escuadras han caído a la vez.' },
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
  // el imán de los lados: un ángulo relativo a menos de `tolerancia` grados de la proa, un costado o la popa (0, 90, 180, -90) se queda
  // justo en ese lado; si no, tal cual
  iman(relativo, tolerancia) {
    const lado = AR.geo.norm(Math.round(relativo / 90) * 90);
    return Math.abs(AR.geo.dif(relativo, lado)) < tolerancia ? lado : AR.geo.norm(relativo);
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
// rápido se queda con la que llegue antes; en modo frente, siempre la segunda. En modo blanco la orden lleva además el punto al que
// mirar (`mira`, la posición del blanco) y el lado que se le enseña (`lado`: el ángulo de la proa respecto al rumbo al blanco): la nave viaja sin girar hacia donde va y
// conserva ese lado hacia el blanco todo el camino. Funciones puras sobre una cinemática suelta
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
  // el ángulo que pide la orden desde donde está la nave: el ordenado o, si mira a un blanco, el que le enseña el lado elegido. Con el
  // blanco casi encima (a `llegada` o menos) no hay rumbo hacia él que valga: la nave se queda como está
  mirada(e, orden, mov) {
    if (!orden.mira) return orden.orientacion;
    if (AR.geo.dist(e, orden.mira) <= mov.llegada) return e.orientacion;
    return AR.geo.norm(AR.geo.rumbo(e, orden.mira) + orden.lado);
  },
  // hacia dónde debe mirar ahora. Viajando de frente, siempre al ángulo que pide la orden (el fijo o el que sigue al blanco). Girando: hacia donde viaja mientras le sobre tiempo,
  // y hacia el ángulo ordenado cuando lo que le queda de viaje es ya lo que tarda en hacer ese giro (con su margen) o ya está en el sitio
  encara(e, orden, mov) {
    const d = AR.geo.dist(e, orden);
    if (orden.viaje === 'frente' || d <= mov.llegada) return AR.rumbo.mirada(e, orden, mov);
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
    const encarada = Math.abs(AR.geo.dif(e.orientacion, AR.rumbo.mirada(e, orden, mov))) <= mov.angulo;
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
  // la forma de viajar de una orden: 'frente' si se pide mantener el frente o el ángulo con el blanco; en modo rápido, la que llegue antes (a igualdad, de
  // frente, que no obliga a girar)
  viaje(e, pose, modo, turno, mov) {
    if (modo !== 'rapido') return 'frente';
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
  get masa() { return this.#ficha.masa; }
  get largo() { return this.#ficha.largo; }
  get blindaje() { return this.#defensas.estado().blindaje; }
  get alcanceMaximo() { return Math.max(...this.#torres.map(t => t.arma.alcance)); }
  cinematica() {
    const f = this.#ficha;
    return { ...this.#sitio, ...this.#vel, velocidad: f.velocidad, empuje: f.empuje, giro: f.giro };
  }
  // lo que la pantalla pinta: la ficha, el sitio, las defensas y una copia de las torres
  foto() {
    return { ...this.#ficha, ...this.#sitio, ...this.#vel, blanco: this.#blanco, viva: this.viva, defensas: this.#defensas.estado(), torres: this.#torres.map(t => ({ ...t })) };
  }

  // la orden es una pose { x, y, orientacion } con su modo ('rapido', 'frente' o 'blanco') y la forma de viajar ya resuelta (`viaje`:
  // 'gira' o 'frente'; sin ella, girando), o null para frenar y quedarse. En modo blanco lleva además `mira` (dónde está el blanco) y
  // `lado` (el ángulo de la proa respecto al rumbo al blanco: 0, la proa hacia él; 180, la popa)
  fijaOrden(o) {
    if (!o) {
      this.#orden = null;
      return;
    }
    const base = { x: o.x, y: o.y, orientacion: AR.geo.norm(o.orientacion), modo: o.modo || 'rapido', viaje: o.viaje || 'gira' };
    this.#orden = o.mira ? { ...base, mira: { x: o.mira.x, y: o.mira.y }, lado: AR.geo.norm(o.lado) } : base;
  }
  // sigue al blanco de una orden en modo blanco: le pasa dónde está ahora (y la punta de la orden gira con él). Si el blanco ya no
  // está (null, porque cayó), la orden conserva el último ángulo de la nave y pasa a mantener el frente. Sin orden de ese modo no hace nada
  sigue(blanco) {
    const o = this.#orden;
    if (!o || !o.mira) return;
    if (!blanco) {
      this.dejaDeMirar(this.orientacion);
      return;
    }
    this.#orden = { ...o, mira: { x: blanco.x, y: blanco.y }, orientacion: AR.geo.norm(AR.geo.rumbo(o, blanco) + o.lado) };
  }
  // una orden en modo blanco deja de mirar al blanco: se queda en su sitio con ese ángulo y pasa a mantener el frente. Sin orden de ese
  // modo no hace nada
  dejaDeMirar(orientacion) {
    const o = this.#orden;
    if (!o || !o.mira) return;
    this.#orden = { x: o.x, y: o.y, orientacion: AR.geo.norm(orientacion), modo: 'frente', viaje: 'frente' };
  }
  fijaBlanco(id) { this.#blanco = id || null; }
  mueve(dt, mov) {
    const e = AR.rumbo.paso(this.cinematica(), this.#orden, dt, mov);
    this.#sitio = { x: e.x, y: e.y, orientacion: e.orientacion };
    this.#vel = { vx: e.vx, vy: e.vy };
  }
  // un choque: cambia su velocidad en dv y la aparta en `aparta` (para que no se quede metida en la otra nave)
  choca(dv, aparta) {
    this.#vel = { vx: this.#vel.vx + dv.x, vy: this.#vel.vy + dv.y };
    this.#sitio = { ...this.#sitio, x: this.#sitio.x + aparta.x, y: this.#sitio.y + aparta.y };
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
// Fans of Armada · dominio · CHOQUES: dos naves que se tocan y se acercan chocan, sean del bando que sean. Rebotan como cuerpos con masa
// (la ligera sale más despedida), se separan para no quedarse metidas una en otra y se hacen daño: el que sale de la energía del choque
// (la masa y la velocidad con que se acercan), repartido entre las dos al revés de su blindaje, así que la que tiene menos sale peor
// parada. El daño entra como cinético por el sector que mira a la otra nave. Funciones puras salvo `choca` y `resuelve`, que cambian las naves.
'use strict';
AR.choques = {
  // lo que cuenta de una nave para chocar: dónde está, cómo se mueve, su masa, su tamaño y el blindaje que le queda
  cuerpo: n => ({ ...n.cinematica(), masa: n.masa, largo: n.largo, blindaje: n.blindaje }),
  // si dos cuerpos se tocan y se acercan: la normal (de a hacia b), cuánto se meten uno en otro y la velocidad con que se acercan; si
  // no, null. Se tocan a menos de (largo de a + largo de b) × radio
  contacto(a, b, cfg) {
    const d = AR.geo.dist(a, b);
    const alcance = (a.largo + b.largo) * cfg.radio;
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
  // choca dos naves en contacto: les aplica el rebote, las separa y les hace el daño. Devuelve sus sucesos: el choque (con el punto y lo
  // que quitó a cada una) y las que caen
  choca(na, nb, c, cfg, t) {
    const r = AR.choques.calcula(AR.choques.cuerpo(na), AR.choques.cuerpo(nb), c, cfg);
    const punto = { x: (na.x + nb.x) / 2, y: (na.y + nb.y) / 2 };
    const quitado = {};
    const sucesos = [];
    for (const [nave, otra, parte] of [[na, nb, r.a], [nb, na, r.b]]) {
      nave.choca(parte.dv, parte.aparta);
      const antes = nave.viva;
      quitado[nave.id] = parte.dano > 0 ? nave.recibe(parte.dano, 'cinetica', otra).valor.quitado : null;
      if (antes && !nave.viva) sucesos.push({ suceso: 'destruida', t, nave: nave.id });
    }
    return [{ suceso: 'choque', t, naves: [na.id, nb.id], punto, quitado }, ...sucesos];
  },
  // todos los choques de un instante entre las naves vivas, cada pareja una vez. Cambia las naves y devuelve los sucesos
  resuelve(naves, cfg, t) {
    const vivas = naves.filter(n => n.viva);
    const sucesos = [];
    for (let i = 0; i < vivas.length; i++) {
      for (let j = i + 1; j < vivas.length; j++) {
        if (!vivas[i].viva || !vivas[j].viva) continue;   // la que ha caído en un choque anterior de este instante ya no choca
        const c = AR.choques.contacto(AR.choques.cuerpo(vivas[i]), AR.choques.cuerpo(vivas[j]), cfg);
        if (c) sucesos.push(...AR.choques.choca(vivas[i], vivas[j], c, cfg, t));
      }
    }
    return sucesos;
  },
};

;
// Fans of Armada · dominio · TURNO: la ejecución de un turno. Con las órdenes ya puestas, avanza el tiempo en pasos fijos: todas las naves
// se mueven, después se decide quién dispara con las posiciones de ese instante y por último se aplican los impactos (así el orden de
// las naves no da ventaja). Sin azar ni reloj: el mismo plan da siempre el mismo turno. Devuelve los cuadros y los sucesos para animarlo.
'use strict';
AR.turno = {
  // el blanco prioritario de una nave, si sigue vivo y es enemigo; si no, null
  prioritario(nave, naves) {
    return naves.find(n => n.viva && n.bando !== nave.bando && n.id === nave.blanco) || null;
  },
  // el blanco de una nave: su blanco prioritario si sigue vivo y es enemigo; si no, el enemigo vivo más cercano
  blanco(nave, naves) {
    const prioritario = AR.turno.prioritario(nave, naves);
    if (prioritario) return prioritario;
    const enemigos = naves.filter(n => n.viva && n.bando !== nave.bando);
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
  // un paso del turno: seguir al blanco, mover, chocar, disparar y aplicar. Devuelve los sucesos de ese instante
  paso(naves, reglas, t) {
    const turno = reglas.turno;
    const vivas = naves.filter(n => n.viva);
    for (const n of vivas) n.sigue(AR.turno.prioritario(n, naves));   // todas miran a la misma foto, sin ventaja por el orden
    for (const n of vivas) {
      n.mueve(turno.paso, reglas.movimiento);
      n.enfria(turno.paso);
    }
    const choques = AR.choques.resuelve(vivas, reglas.choques, t);
    const disparan = vivas.filter(n => n.viva);   // una nave que cae en un choque ya no dispara
    return [...choques, ...AR.turno.impactos(naves, disparan.flatMap(n => AR.turno.disparosDe(n, naves, t)))];
  },
  // ejecuta el turno entero sobre las naves (las cambia) y devuelve { cuadros, sucesos }; al acabar, los escudos se regeneran y las
  // órdenes que siguen a un blanco se quedan mirando a donde acabó.
  // reglas = { turno, movimiento, choques } de las cifras
  ejecuta(naves, reglas) {
    const turno = reglas.turno;
    const cuadros = [];
    const sucesos = [];
    for (let i = 0; i < AR.rumbo.pasos(turno); i++) {
      sucesos.push(...AR.turno.paso(naves, reglas, i * turno.paso));
      cuadros.push(naves.map(n => n.foto()));
    }
    for (const n of naves.filter(x => x.viva)) {
      n.regenera(turno.regenEscudo);
      n.sigue(AR.turno.prioritario(n, naves));   // la orden que sigue a un blanco queda mirando adonde acabó
    }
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
// Fans of Armada · dominio · COMBATE: la raíz de la partida del juguete, una escuadra de hasta 4 naves del jugador contra otra del enemigo.
// Lleva el número de turno, quién ha ganado y en qué turno recibió cada nave del jugador su última orden (la marca nueva / anterior / sin);
// desde fuera solo se le pide dar la orden a una nave del jugador (una pose), darle prioridad de fuego y ejecutar el turno con las
// órdenes del enemigo.
'use strict';
AR.Combate = class Combate {
  #jugadores;
  #enemigos;
  #turno = 1;
  #ordenadas = new Map();   // id de nave del jugador -> turno en que recibió su última orden

  constructor(jugadores, enemigos) {
    this.#jugadores = jugadores;
    this.#enemigos = enemigos;
  }

  // las naves de un bando en línea de frente: centradas en `punto`, separadas `separacion` en perpendicular a su orientación y todas
  // con esa orientación. Resultado: las naves en orden, o el error de la primera que no valga
  static #linea(cfg, bando, cascos) {
    const sitio = cfg.combate[bando];
    const naves = [];
    for (let i = 0; i < cascos.length; i++) {
      const centro = i - (cascos.length - 1) / 2;
      const punto = AR.geo.avanza(sitio, sitio.orientacion + 90, centro * cfg.combate.separacion);
      const nave = AR.Nave.nueva(cfg.cascos[cascos[i]], cfg.armas, cfg.multiplicadores,
        { id: `${bando}-${i + 1}`, bando, x: punto.x, y: punto.y, orientacion: sitio.orientacion }, cfg.movimiento);
      if (!nave.ok) return nave;
      naves.push(nave.valor);
    }
    return AR.ok(naves);
  }

  // cfg = las cifras (ARMADA); cascos = de 1 a cfg.combate.maxNaves nombres de casco: el enemigo saca los mismos.
  // Resultado: el combate, o 'escuadra-invalida' / 'casco-desconocido' (o el error de una nave)
  static nuevo(cfg, cascos) {
    if (!Array.isArray(cascos) || cascos.length < 1 || cascos.length > cfg.combate.maxNaves) return AR.error('escuadra-invalida');
    const desconocido = cascos.find(c => !Object.hasOwn(cfg.cascos, c));
    if (desconocido !== undefined) return AR.error('casco-desconocido', { casco: desconocido });
    const [jugadores, enemigos] = ['jugador', 'enemigo'].map(bando => Combate.#linea(cfg, bando, cascos));
    const fallo = [jugadores, enemigos].find(b => !b.ok);
    return fallo || AR.ok(new Combate(jugadores.valor, enemigos.valor));
  }

  get turno() { return this.#turno; }
  // las naves de cada bando, en el orden en que salieron (los ids siguen ese orden)
  get jugadores() { return this.#jugadores; }
  get enemigos() { return this.#enemigos; }
  // 'jugador' o 'enemigo' si ya hay ganador (caen todas las naves del otro), 'empate' si caen todas a la vez, '' si sigue
  get ganador() {
    const j = this.#jugadores.some(n => n.viva);
    const e = this.#enemigos.some(n => n.viva);
    if (j && e) return '';
    if (!j && !e) return 'empate';
    return j ? 'jugador' : 'enemigo';
  }
  fotos() { return [...this.#jugadores, ...this.#enemigos].map(n => n.foto()); }
  // la marca de orden de una nave del jugador: 'nueva' si la recibió en este turno, 'anterior' si conserva una de un turno pasado,
  // 'sin' si no tiene orden
  marca(id) {
    const nave = this.#jugadores.find(n => n.id === id);
    if (!nave || !nave.orden) return 'sin';
    return this.#ordenadas.get(id) === this.#turno ? 'nueva' : 'anterior';
  }
  // una nave del jugador. Resultado: la nave, o 'nave-desconocida' / 'nave-caida'
  #delJugador(id) {
    const nave = this.#jugadores.find(n => n.id === id);
    if (!nave) return AR.error('nave-desconocida', { id });
    return nave.viva ? AR.ok(nave) : AR.error('nave-caida', { id });
  }

  // da a una nave su orden: mete el sitio en el mapa y resuelve la forma de viajar según el modo. En modo blanco, el lado que se le
  // enseña al blanco sale del ángulo dado (o se da tal cual en `pose.lado`) y pasa por el imán de los lados
  #ordena(nave, pose, modo, reglas, blanco) {
    const punto = AR.geo.dentro(pose, reglas.mapa);
    const sitio = blanco ? AR.Combate.haciaBlanco(punto, pose, blanco, reglas.movimiento.iman) : { ...punto, orientacion: pose.orientacion };
    const viaje = AR.rumbo.viaje(nave.cinematica(), sitio, modo, reglas.turno, reglas.movimiento);
    nave.fijaOrden({ ...sitio, modo, viaje });
  }
  // pose = { x, y, orientacion } (en modo blanco vale también { x, y, lado }); modo = 'rapido' (la forma de viajar que llegue antes),
  // 'frente' (sin girar en todo el viaje) o 'blanco' (conservando un lado hacia el blanco prioritario); reglas = { mapa, turno, movimiento }.
  // Resultado: la orden de esa nave con la posición ya metida en el mapa, o 'partida-acabada' / 'nave-desconocida' / 'nave-caida' /
  // 'pose-invalida' / 'modo-desconocido' / 'sin-blanco' / 'sobre-el-blanco'
  planifica(id, pose, modo, reglas) {
    if (this.ganador) return AR.error('partida-acabada');
    const nave = this.#delJugador(id);
    if (!nave.ok) return nave;
    const fallo = AR.Combate.pideMal(pose, modo);
    if (fallo) return fallo;
    const blanco = modo === 'blanco' ? this.#blancoPara(nave.valor, pose, reglas) : AR.ok(null);
    if (!blanco.ok) return blanco;
    this.#ordena(nave.valor, pose, modo, reglas, blanco.valor);
    this.#ordenadas.set(id, this.#turno);
    return AR.ok(nave.valor.orden);
  }
  // el blanco al que mira una orden en modo blanco: el prioritario de la nave, que tiene que estar vivo y no encima del sitio (desde
  // ahí no hay rumbo hacia él). Resultado: el blanco, o 'sin-blanco' / 'sobre-el-blanco'
  #blancoPara(nave, pose, reglas) {
    const blanco = AR.turno.prioritario(nave, this.#enemigos);
    if (!blanco) return AR.error('sin-blanco');
    if (AR.geo.dist(AR.geo.dentro(pose, reglas.mapa), blanco) <= reglas.movimiento.llegada) return AR.error('sobre-el-blanco');
    return AR.ok(blanco);
  }
  // da prioridad de fuego a una nave del jugador sobre un enemigo vivo, o la quita con null.
  // Resultado: el id del blanco (o null), o 'partida-acabada' / 'nave-desconocida' / 'nave-caida' / 'blanco-desconocido'
  apunta(id, blancoId) {
    if (this.ganador) return AR.error('partida-acabada');
    const nave = this.#delJugador(id);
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
  // ejecuta el turno con las órdenes del enemigo: poses = { [id de nave enemiga]: pose }. Las naves enemigas caídas no reciben orden y
  // una viva sin pose conserva la que tenía. Las órdenes del jugador se mantienen de un turno a otro hasta que las cambie.
  // reglas = { mapa, turno, movimiento }. Resultado: { cuadros, sucesos, ganador }, o 'partida-acabada'
  ejecuta(poses, reglas) {
    if (this.ganador) return AR.error('partida-acabada');
    for (const n of this.#enemigos) {
      if (n.viva && poses[n.id]) this.#ordena(n, poses[n.id], 'rapido', reglas);
    }
    const r = AR.turno.ejecuta([...this.#jugadores, ...this.#enemigos], reglas);
    this.#turno += 1;
    return AR.ok({ cuadros: r.cuadros, sucesos: r.sucesos, ganador: this.ganador });
  }
};
// los modos de viaje que puede pedir el jugador
AR.Combate.MODOS = ['rapido', 'frente', 'blanco'];
// el error de una petición de orden mal hecha ('modo-desconocido' o 'pose-invalida'), o null si vale
AR.Combate.pideMal = (pose, modo) => {
  if (!AR.Combate.MODOS.includes(modo)) return AR.error('modo-desconocido', { modo });
  const angulo = modo === 'blanco' && pose.orientacion === undefined ? pose.lado : pose.orientacion;
  return [pose.x, pose.y, angulo].every(Number.isFinite) ? null : AR.error('pose-invalida', pose);
};
// el sitio de una orden en modo blanco: el lado que se enseña (el `lado` de la pose o, si trae ángulo, el que forma con el rumbo al
// blanco desde el sitio), con el imán de los lados, y el ángulo absoluto que da ese lado desde allí
AR.Combate.haciaBlanco = (punto, pose, blanco, iman) => {
  const alBlanco = AR.geo.rumbo(punto, blanco);
  const pedido = pose.orientacion === undefined ? pose.lado : AR.geo.dif(alBlanco, pose.orientacion);
  const lado = AR.geo.iman(pedido, iman);
  return { ...punto, orientacion: AR.geo.norm(alBlanco + lado), mira: { x: blanco.x, y: blanco.y }, lado };
};

;
// Fans of Armada · aplicación · CASOS DE USO: lo que hace el jugador en el juguete. Reciben las cifras (ARMADA) al crearse, así se prueban
// con otras: empezar un combate con una escuadra de 1 a 4 cascos, elegir qué nave propia se manda (la seleccionada), darle la orden (el
// sitio, hacia dónde mirar y cómo viajar), darle prioridad de fuego sobre un enemigo, ver cómo quedará en los turnos siguientes y confirmar
// el turno (la IA pone la orden de cada nave enemiga y se ejecuta). Los fallos de reglas salen como resultados con nombre.
'use strict';
AR.creaCasos = cfg => {
  let combate = null;
  let seleccionada = null;   // el id de la nave propia que se manda
  const reglas = { mapa: cfg.mapa, turno: cfg.turno, movimiento: cfg.movimiento, choques: cfg.choques };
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
  // la orden de cada nave enemiga viva: la IA la manda hacia la nave del jugador viva más cercana
  function ordenesEnemigas() {
    const poses = {};
    for (const e of combate.enemigos.filter(n => n.viva)) {
      poses[e.id] = AR.ia.orden(e, AR.turno.blanco(e, combate.jugadores), cfg.ia, cfg.mapa);
    }
    return poses;
  }
  // el resumen de una nave propia para la lista de la escuadra
  const resumen = (n, i) => ({ id: n.id, numero: i + 1, nombre: n.foto().nombre, viva: n.viva, marca: combate.marca(n.id) });
  // la ruta prevista de cada nave propia viva con orden, menos la seleccionada
  const otras = () => combate.jugadores.filter(n => n.id !== seleccionada && n.viva && n.orden)
    .map(n => ({ id: n.id, orden: n.orden, ruta: AR.rumbo.preve(n.cinematica(), n.orden, cfg.turno, cfg.movimiento).ruta }));
  return {
    // cascos = de 1 a cfg.combate.maxNaves nombres de casco (el enemigo saca los mismos); queda seleccionada la primera nave propia.
    // Resultado: las fotos de todas las naves (las propias primero), o 'escuadra-invalida' / 'casco-desconocido'
    empieza(cascos) {
      const r = AR.Combate.nuevo(cfg, cascos);
      if (!r.ok) return r;
      combate = r.valor;
      seleccionada = combate.jugadores[0].id;
      return AR.ok(combate.fotos());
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
    // la escuadra propia en orden ({ id, numero, nombre, viva, marca }, con la marca 'nueva', 'anterior' o 'sin'), la nave seleccionada y, de ella,
    // la orden, su previsión (la ruta, el fantasma de cada turno y cuántos turnos tarda; `tarda` dice si pasa de lo que se considera
    // inmediato o no llega en los previstos) y su blanco; `otras` trae la orden y la ruta de las demás naves propias vivas con orden
    vista() {
      if (!combate) return sinPartida();
      const n = nave();
      const orden = n.orden;
      const prevision = orden ? AR.rumbo.preve(n.cinematica(), orden, cfg.turno, cfg.movimiento) : SIN_PREVISION;
      const tarda = prevision.turnos === null || prevision.turnos > cfg.movimiento.inmediato;
      return AR.ok({
        turno: combate.turno, ganador: combate.ganador, naves: combate.fotos(), seleccionada, escuadra: combate.jugadores.map(resumen),
        orden, prevision, tarda, blanco: n.blanco, otras: otras(),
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
    // lleva la orden de la seleccionada a otro sitio sin cambiar su ángulo (en modo blanco, sin cambiar el lado que enseña al blanco).
    // Resultado: la orden, o 'sin-partida' / 'sin-orden' / 'partida-acabada' / 'nave-caida' / 'sobre-el-blanco'
    mueve(punto) {
      if (!combate) return sinPartida();
      const o = nave().orden;
      if (!o) return AR.error('sin-orden');
      const pose = o.mira ? { x: punto.x, y: punto.y, lado: o.lado } : { x: punto.x, y: punto.y, orientacion: o.orientacion };
      return combate.planifica(seleccionada, pose, o.modo, reglas);
    },
    // cambia solo el modo de viaje de la orden de la seleccionada. Resultado: la orden, o 'sin-partida' / 'sin-orden' / 'modo-desconocido'
    // / 'sin-blanco'
    viaja(modo) {
      if (!combate) return sinPartida();
      const orden = nave().orden;
      if (!orden) return AR.error('sin-orden');
      return combate.planifica(seleccionada, { x: orden.x, y: orden.y, orientacion: orden.orientacion }, modo, reglas);
    },
    // prioridad de fuego de la seleccionada sobre un enemigo (su id), o null para volver al más cercano. Una orden en modo blanco pasa a
    // mirar al nuevo blanco o, si se quita, se queda con el ángulo que tenía la orden y pasa a mantener el frente.
    // Resultado: el blanco, o 'sin-partida' / 'partida-acabada' / 'nave-caida' / 'blanco-desconocido'
    apunta(id) {
      return combate ? combate.apunta(seleccionada, id) : sinPartida();
    },
    // ejecuta el turno; si la seleccionada cae, la selección pasa a la siguiente viva.
    // Resultado: { cuadros, sucesos, ganador } del turno ejecutado, o 'partida-acabada' / 'sin-partida'
    confirma() {
      if (!combate) return sinPartida();
      if (combate.ganador) return AR.error('partida-acabada');
      const r = combate.ejecuta(ordenesEnemigas(), reglas);
      recoloca();
      return r;
    },
  };
};

;
// Fans of Armada · adaptador · PUNTERO: qué se agarra al pulsar en el mapa mientras se planifica. La orden tiene dos asas: la punta (para
// girarla) y el aro del sitio (para moverla); un enemigo vivo se pulsa para darle prioridad de fuego; una nave propia viva, para
// seleccionarla (la ya seleccionada cuenta como mapa); lo demás es mapa (una orden nueva).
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
  // { tipo: 'giro' | 'sitio' | 'enemigo' | 'nave' | 'mapa', id? }. Las asas ganan a lo que tengan debajo, y un enemigo a una nave propia
  function queAgarra(p, vista) {
    const asa = asaDe(p, vista.orden);
    if (asa) return { tipo: asa };
    const debajo = bando => vista.naves.find(n => n.viva && (n.bando === 'jugador') === bando && AR.geo.dist(p, n) <= n.largo * 0.75);
    const enemigo = debajo(false);
    if (enemigo) return { tipo: 'enemigo', id: enemigo.id };
    const propia = debajo(true);   // la seleccionada no: pulsar sobre ella da una orden en su sitio (para girar sin moverse)
    return propia && propia.id !== vista.seleccionada ? { tipo: 'nave', id: propia.id } : { tipo: 'mapa' };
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
  // encima de la nave: su nombre (en las propias, con su número de la lista de la escuadra: el de su id), el blindaje y el casco
  function barras(c, n, color) {
    const nombre = n.bando === 'jugador' ? `${n.id.slice(n.id.lastIndexOf('-') + 1)} · ${tr(n.nombre)}` : tr(n.nombre);
    const d = n.defensas;
    const ancho = 90;
    const x = n.x - ancho / 2;
    const y = n.y - n.largo * 0.75 - 40;
    c.fillStyle = COLOR.tinta;
    c.font = '700 16px sans-serif';
    c.textAlign = 'center';
    c.fillText(nombre, n.x, y - 6);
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
  // la orden, con sus dos asas: el aro del sitio (se arrastra para mover) y la punta hacia donde mirará la nave (se arrastra para girar).
  // Si mira a un blanco, una línea de puntos del sitio al blanco enseña desde dónde se mide el lado
  function orden(c, o, color) {
    const punta = AR.puntero.punta(o);
    if (o.mira) {
      c.strokeStyle = color;
      c.lineWidth = 1.5;
      c.setLineDash([2, 6]);
      c.beginPath();
      c.moveTo(o.x, o.y);
      c.lineTo(o.mira.x, o.mira.y);
      c.stroke();
      c.setLineDash([]);
    }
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
  // la prioridad de fuego de la nave seleccionada: una mira sobre el enemigo marcado y una línea fina desde ella
  function mira(c, v, color) {
    const blanco = v.naves.find(n => n.id === v.blanco && n.viva);
    const nave = v.naves.find(n => n.id === v.seleccionada);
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
  // las demás naves propias con orden: su ruta y su orden en tenue, sin fantasmas
  function otras(c, lista, color) {
    c.globalAlpha = 0.35;
    for (const o of lista) {
      ruta(c, o.ruta, color);
      orden(c, o.orden, color);
    }
    c.globalAlpha = 1;
  }
  // la nave seleccionada: un aro de puntos alrededor
  function seleccion(c, nave, color) {
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.setLineDash([4, 6]);
    circulo(c, nave.x, nave.y, nave.largo * 0.95);
    c.stroke();
    c.setLineDash([]);
  }
  // todo lo de la planificación del jugador: las otras naves en tenue y, de la seleccionada, su aro, la ruta, los fantasmas y la orden
  function plan(c, v, color) {
    const nave = v.naves.find(n => n.id === v.seleccionada && n.viva);
    if (!nave) return;
    otras(c, v.otras || [], color);
    seleccion(c, nave, COLOR.tinta);
    if (!v.orden) return;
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

  // pinta una vista entera: { mapa, naves, arcos, seleccionada, orden, prevision, otras, blanco, trazas } (al planificar, los arcos son
  // solo los de la seleccionada)
  function dibuja(c, v) {
    const vivas = v.naves.filter(n => n.viva);
    fondo(c, v.mapa);
    if (v.arcos) vivas.filter(n => n.id === v.seleccionada).forEach(n => arcos(c, n, COLOR[n.bando]));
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
// el del modo de viaje de la orden, la lista de la escuadra (con la marca de orden de cada nave, para seleccionarla), la leyenda de los
// tres tipos de daño, la elección de la escuadra al empezar y el cartel del final. No decide nada: avisa por las funciones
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
    piezas.escuadra = el('aside', 'ar-escuadra');
    piezas.panel = el('section', 'ar-panel');
    piezas.panel.hidden = true;
    contenedor.append(cabeza, piezas.escuadra, leyenda(), piezas.panel);
  }

  // la lista de la escuadra: una fila por nave propia con su nombre y su marca de orden ('nueva', 'anterior', 'sin'; o caída). La
  // seleccionada va resaltada; pulsar otra viva avisa con su id. Sin lista (null), se vacía
  function escuadra(lista, seleccionada, alSeleccionar) {
    const filas = (lista || []).map(n => {
      const b = boton(`${n.numero} · ${tr(n.nombre)}`, () => alSeleccionar(n.id));
      b.classList.add('ar-nave', n.viva ? `ar-${n.marca}` : 'ar-caida');
      b.classList.toggle('ar-elegida', n.id === seleccionada);
      b.disabled = !n.viva;
      b.append(el('small', '', n.viva ? T.marca[n.marca] : T.caida));
      return b;
    });
    piezas.escuadra.replaceChildren(...filas);
  }

  // la cabecera: el número de turno, la frase de la fase (con sus datos, si los lleva) y si se puede confirmar
  function estado(n, fase, datos, puedeConfirmar) {
    piezas.turno.textContent = tr(T.turno, { n });
    piezas.fase.textContent = tr(T.fases[fase], datos);
    piezas.confirmar.disabled = !puedeConfirmar;
    progreso(0);
    viaje(null);
  }
  // el botón del modo de viaje: dice el de la orden que hay ('rapido', 'frente' o 'blanco'), o queda apagado si no hay orden que cambiar (null)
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
  // al empezar: la escuadra, de 1 a `max` cascos que se van añadiendo (y quitando la última); `segundos` es lo que dura la ejecución
  // de un turno. Al pulsar EMPEZAR avisa con la lista de cascos
  function elige(cascos, segundos, max, alEmpezar) {
    const elegidos = [];
    const lista = el('p', 'ar-lista');
    const anadir = Object.keys(cascos).map(id => boton(cascos[id].nombre.toUpperCase(), () => cambia(() => elegidos.push(id))));
    const quitar = boton(T.elige.quitar, () => cambia(() => elegidos.pop()));
    quitar.classList.add('ar-secundario');
    const empezar = boton(T.elige.empezar, () => {
      piezas.panel.hidden = true;
      alEmpezar(elegidos.slice());
    });
    function cambia(hacer) {
      hacer();
      lista.textContent = elegidos.length ? elegidos.map(id => tr(cascos[id].nombre)).join(' · ') : tr(T.elige.vacia, { n: max });
      anadir.forEach(b => { b.disabled = elegidos.length >= max; });
      quitar.disabled = !elegidos.length;
      empezar.disabled = !elegidos.length;
    }
    const fila = (...botones) => {
      const f = el('div', 'ar-fila');
      f.append(...botones);
      return f;
    };
    piezas.panel.replaceChildren(el('h2', '', T.elige.titulo), el('p', '', T.elige.texto, { s: segundos, n: max }), fila(...anadir), lista,
      fila(quitar, empezar));
    cambia(() => {});
    piezas.panel.hidden = false;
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
  return { monta, estado, viaje, escuadra, progreso, elige, fin, cerrado };
})();

;
// Fans of Armada · adaptador · ANIMACIÓN: reproduce en pantalla la ejecución de un turno ya calculado (sus cuadros y sucesos). Es el único
// sitio con reloj de verdad: el dominio no lo necesita. La parte que elige qué pintar en cada instante es pura y recibe el avance.
'use strict';
AR.animacion = (() => {
  const VIDA_TRAZA = 0.5;   // segundos de turno que se ve un disparo

  // los disparos recientes en el instante t, con los puntos entre los que van en ese cuadro; los choques, como un aro en su punto
  function trazas(sucesos, cuadro, t) {
    const donde = id => cuadro.find(n => n.id === id);
    const recientes = sucesos.filter(s => (s.suceso === 'impacto' || s.suceso === 'choque') && s.t <= t && t - s.t < VIDA_TRAZA);
    return recientes.map(s => {
      const edad = (t - s.t) / VIDA_TRAZA;
      if (s.suceso === 'choque') return { de: s.punto, a: s.punto, tipo: 'explosiva', edad };
      return { de: donde(s.de), a: donde(s.a), tipo: s.tipo, edad };
    });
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
// Fans of Armada · PRINCIPAL: la composición. Crea los casos de uso con las cifras y los une con el lienzo, el puntero, el teclado y la
// pantalla. Lleva las fases del juguete: elegir la escuadra, planificar (seleccionar nave, dar la orden, arrastrarla por sus asas y
// marcar el blanco), ver la ejecución animada y vuelta a planificar o final.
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
    AR.pintar.dibuja(c, { mapa: ARMADA.mapa, naves: v.naves, arcos: true, seleccionada: v.seleccionada, orden: v.orden, prevision: v.prevision,
      otras: v.otras, blanco: v.blanco });
    AR.pantalla.estado(v.turno, frase.fase, frase.datos, true);
    AR.pantalla.viaje(v.orden ? v.orden.modo : null);
    AR.pantalla.escuadra(v.escuadra, v.seleccionada, selecciona);
  }
  // elegir la nave que se manda: pulsándola, en la lista o con el tabulador
  function selecciona(id) {
    if (fase === 'plan' && casos.selecciona(id).ok) pintaPlan();
  }
  // el tabulador salta de nave mientras se planifica, salvo con un botón enfocado: así se sigue llegando a ellos con el teclado
  function tecla(ev) {
    if (ev.key !== 'Tab' || fase !== 'plan' || ev.target.closest('button')) return;
    ev.preventDefault();
    if (casos.siguiente().ok) pintaPlan();
  }
  // el botón de viaje: rápido, mantener frente y, si hay un blanco marcado, mantener el ángulo con él; y vuelta a empezar
  function cambiaViaje() {
    const v = fase === 'plan' ? casos.vista().valor : null;
    if (!v || !v.orden) return;
    const modos = v.blanco ? ['rapido', 'frente', 'blanco'] : ['rapido', 'frente'];
    const siguiente = modos[(modos.indexOf(v.orden.modo) + 1) % modos.length];
    if (casos.viaja(siguiente).ok) pintaPlan();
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
    const conOrden = casos.vista().valor.escuadra.some(n => n.viva && n.marca !== 'sin');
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
  // pulsar: sobre un asa de la orden se agarra; sobre un enemigo, la seleccionada le da prioridad de fuego (o se la quita si ya la
  // tenía); sobre una nave propia, se selecciona; en el
  // mapa, una orden nueva en ese sitio (la nave conserva el ángulo que tiene ahora)
  function pulsa(ev) {
    if (fase !== 'plan') return;
    const p = alMapa(ev);
    const v = casos.vista().valor;
    const que = AR.puntero.queAgarra(p, v);
    if (que.tipo === 'nave') return selecciona(que.id);
    if (que.tipo === 'enemigo') casos.apunta(v.blanco === que.id ? null : que.id);
    else agarre = { tipo: que.tipo, ancla: p };
    if (que.tipo === 'mapa') casos.planifica(p);
    pintaPlan();
  }
  // lo que hace cada arrastre con la orden, según lo agarrado
  const ARRASTRES = {
    giro: (p, orden) => casos.planifica(orden, AR.geo.rumbo(orden, p)),
    sitio: p => casos.mueve(p),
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
    AR.pantalla.escuadra(null);
    AR.pantalla.elige(ARMADA.cascos, ARMADA.turno.duracion, ARMADA.combate.maxNaves, cascos => {
      if (!casos.empieza(cascos).ok) return;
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
  document.addEventListener('keydown', tecla);
  empieza();
  quitaCarga();
});
