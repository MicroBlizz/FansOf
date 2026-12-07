// Fans Of · paquete games/armada/paquetes/juego.js (construir, ADR 276): 20 archivos; la tabla de líneas va en games/armada/paquetes/juego.js.lineas.json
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
    deriva: 'Planificación: sin orden, la nave sigue a la deriva',
    anima: 'Ejecución',
    quieta: 'Ejecución: tus naves sin orden frenan y se quedan donde están',
    fin: 'Fin de la partida',
  },
  leyenda: { energia: 'Energía: fuerte contra escudo', cinetica: 'Cinética: fuerte contra blindaje', explosiva: 'Explosiva: fuerte contra casco' },
  elige: {
    titulo: 'ELIGE TU ESCUADRA',
    texto: 'Elige de 1 a {n} naves: el enemigo sacará las mismas. Pulsa una nave tuya, o su fila en la lista, para mandarla; el tabulador salta a la siguiente. Pulsa en el mapa para decir adónde va y arrastra para elegir hacia dónde mira. Después puedes arrastrar la orden por el aro para moverla o por la punta para girarla, y pulsar sobre un enemigo para darle prioridad de fuego. Con el botón de viaje eliges entre llegar cuanto antes, no girar por el camino o, si has marcado un blanco, enseñarle siempre el mismo lado: lo eliges girando la punta. Con el «+» junto al último paso añades otro más allá, hasta 3: la nave pasa por ellos sin pararse; la «✕» quita el último. En la barra de abajo puedes frenar, borrar la orden para que siga a la deriva o dejar de disparar. Verás cómo quedará la nave seleccionada al final de cada turno, y las órdenes se mantienen hasta que las cambies. Al confirmar, los dos bandos se mueven a la vez durante {s} segundos y cada torre dispara sola si tiene un enemigo en su arco.',
    quitar: 'QUITAR LA ÚLTIMA',
    empezar: 'EMPEZAR',
    vacia: 'Añade de 1 a {n} naves',
  },
  // la marca de orden de cada nave en la lista de la escuadra
  marca: { nueva: 'orden nueva', anterior: 'orden anterior', sin: 'sin orden' },
  caida: 'caída',
  noDispara: 'no dispara',
  // la barra de la nave seleccionada
  barra: { frena: 'FRENAR', suelta: 'BORRAR ORDEN', noDisparar: 'NO DISPARAR' },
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
  // en qué fracción (de 0 a 1) del tramo de `a` a `b` entra en el círculo de centro `c` y radio `r`: 0 si ya está dentro al empezar,
  // null si el tramo no llega a tocarlo
  entrada(a, b, c, r) {
    const d = { x: b.x - a.x, y: b.y - a.y };
    const f = { x: a.x - c.x, y: a.y - c.y };
    const k = f.x * f.x + f.y * f.y - r * r;
    if (k <= 0) return 0;
    const q = d.x * d.x + d.y * d.y;
    const m = f.x * d.x + f.y * d.y;
    const disc = m * m - q * k;
    if (q === 0 || disc < 0) return null;
    const s = (-m - Math.sqrt(disc)) / q;
    return s >= 0 && s <= 1 ? s : null;
  },
  // mete un punto dentro de un rectángulo con margen
  dentro(p, mapa) {
    const m = mapa.margen || 0;
    return { x: Math.min(mapa.ancho - m, Math.max(m, p.x)), y: Math.min(mapa.alto - m, Math.max(m, p.y)) };
  },
};

;
// Fans of Armada · dominio · DEFENSAS: las tres capas de una nave. El escudo va por sectores, se gasta con los golpes y se recarga solo con
// el tiempo; el blindaje y el casco son de toda la nave y no se recuperan en combate. Un impacto atraviesa las capas en orden (escudo,
// blindaje, casco) y en cada una rinde según el multiplicador de su tipo de daño; lo que una capa no para sigue hacia la siguiente en la
// misma proporción. Un escudo con carga deja pasar de largo, sin gastarse, solo la parte `atraviesa` de su tipo (lo cinético, frenado) o,
// si el golpe la trae (el railgun), la suya. Un sector se puede bloquear unos segundos (EMP): mientras tanto no recarga.
'use strict';
AR.CAPAS = ['escudo', 'blindaje', 'casco'];
AR.Defensas = class Defensas {
  #escudo;
  #calma;   // segundos desde el último golpe en cada sector
  #bloqueo = { proa: 0, estribor: 0, popa: 0, babor: 0 };   // segundos que le quedan a cada sector sin poder recargar
  #resto;
  #max;
  #mult;

  constructor(max, mult) {
    this.#max = { ...max };
    this.#escudo = { proa: max.escudo, estribor: max.escudo, popa: max.escudo, babor: max.escudo };
    this.#calma = { proa: Infinity, estribor: Infinity, popa: Infinity, babor: Infinity };
    this.#resto = { blindaje: max.blindaje, casco: max.casco };
    this.#mult = mult;
  }

  // Resultado: las defensas enteras, o 'defensas-invalidas' (una capa que no sea un número de cero para arriba, o un casco a cero) /
  // 'multiplicadores-invalidos' (un `atraviesa` que no esté entre 0 y 1)
  static nueva(def, mult) {
    const max = { escudo: def.escudo, blindaje: def.blindaje, casco: def.casco };
    const validas = AR.CAPAS.every(c => Number.isFinite(max[c]) && max[c] >= 0);
    if (!validas || !(max.casco > 0)) return AR.error('defensas-invalidas', max);
    const mal = Object.keys(mult).find(t => !(mult[t].atraviesa >= 0 && mult[t].atraviesa <= 1));
    if (mal !== undefined) return AR.error('multiplicadores-invalidos', { tipo: mal });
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

  // Resultado: cuánto ha quitado el impacto a cada capa, o 'tipo-desconocido' / 'sector-desconocido' / 'dano-invalido' /
  // 'atraviesa-invalido'. `atraviesa` (de 0 a 1) sustituye al de su tipo si viene
  recibe(dano, tipo, sector, atraviesa) {
    const mult = this.#mult[tipo];
    if (!mult) return AR.error('tipo-desconocido', { tipo });
    if (!Object.hasOwn(this.#escudo, sector)) return AR.error('sector-desconocido', { sector });
    if (!(dano > 0)) return AR.error('dano-invalido', { dano });
    if (atraviesa !== undefined && !(atraviesa >= 0 && atraviesa <= 1)) return AR.error('atraviesa-invalido', { atraviesa });
    this.#calma[sector] = 0;
    return AR.ok(this.#reparte(dano, mult, sector, atraviesa ?? mult.atraviesa));
  }
  // reparte el daño por las capas y devuelve lo que quitó a cada una
  #reparte(dano, mult, sector, atraviesa) {
    const quitado = { escudo: 0, blindaje: 0, casco: 0 };
    const pasa = this.#escudo[sector] > 0 ? dano * atraviesa : 0;   // lo que atraviesa el escudo sin tocarlo
    let resto = dano - pasa;
    for (const capa of AR.CAPAS) {
      if (capa === 'blindaje') resto += pasa;
      const queda = this.#queda(capa, sector);
      if (resto <= 0 || queda <= 0) continue;
      const efectivo = resto * mult[capa];
      const n = Math.min(queda, efectivo);
      this.#quita(capa, sector, n);
      quitado[capa] = n;
      resto *= 1 - n / efectivo;
    }
    return quitado;
  }

  // bloquea la recarga de un sector `segundos` (el EMP): si ya estaba bloqueado se queda el bloqueo más largo.
  // Resultado: los segundos que le quedan, o 'sector-desconocido' / 'bloqueo-invalido'
  bloquea(sector, segundos) {
    if (!Object.hasOwn(this.#bloqueo, sector)) return AR.error('sector-desconocido', { sector });
    if (!(segundos > 0)) return AR.error('bloqueo-invalido', { segundos });
    this.#bloqueo[sector] = Math.max(this.#bloqueo[sector], segundos);
    return AR.ok(this.#bloqueo[sector]);
  }

  // pasa dt segundos: cada sector que lleva `espera` segundos sin golpes (`reinicio` si está a cero) recupera `recarga` de su máximo por
  // segundo, sin pasarse, y solo el tiempo en que no está bloqueado. cfg = ARMADA.escudo
  recarga(dt, cfg) {
    for (const s of Object.keys(this.#escudo)) {
      this.#calma[s] += dt;
      const libre = Math.max(0, dt - this.#bloqueo[s]);
      this.#bloqueo[s] = Math.max(0, this.#bloqueo[s] - dt);
      const espera = this.#escudo[s] <= 0 ? cfg.reinicio : cfg.espera;
      if (this.#calma[s] < espera) continue;
      this.#escudo[s] = Math.min(this.#max.escudo, this.#escudo[s] + this.#max.escudo * cfg.recarga * libre);
    }
  }
};

;
// Fans of Armada · dominio · ANTIMISILES: la defensa puntual de una nave. Tiene unas cargas y un radio; cada proyectil derribable
// enemigo que entra en él puede gastar una carga y salir derribado antes de tocar el escudo. Las cargas gastadas vuelven de una en una,
// cada `recarga` segundos. Sin reloj: el tiempo entra como dt desde el turno.
'use strict';
AR.Antimisiles = class Antimisiles {
  #max;
  #recarga;
  #radio;
  #cargas;
  #espera = 0;   // segundos que faltan para que vuelva la siguiente carga

  constructor(max, recarga, radio) {
    this.#max = max;
    this.#recarga = recarga;
    this.#radio = radio;
    this.#cargas = max;
  }

  // def = el `antimisiles` de un casco ({ cargas, recarga, radio }; sin radio, cero), o nada para una nave sin defensa puntual.
  // Resultado: la defensa, o 'antimisiles-invalidos' (cargas que no sean un entero de cero para arriba, una recarga que no sea positiva o
  // un radio que no sea un número de cero para arriba)
  static nueva(def) {
    if (!def) return AR.ok(new Antimisiles(0, 1, 0));
    const radio = def.radio ?? 0;
    if (!Number.isInteger(def.cargas) || def.cargas < 0 || !(def.recarga > 0) || !(radio >= 0)) return AR.error('antimisiles-invalidos', { ...def });
    return AR.ok(new Antimisiles(def.cargas, def.recarga, radio));
  }

  // una foto para pintar: cargas listas, máximo y radio
  estado() { return { cargas: this.#cargas, max: this.#max, radio: this.#radio }; }
  get radio() { return this.#radio; }

  // derriba un proyectil: si queda una carga la gasta. Resultado: true si lo ha derribado
  derriba() {
    if (this.#cargas <= 0) return false;
    if (this.#cargas === this.#max) this.#espera = this.#recarga;
    this.#cargas -= 1;
    return true;
  }

  // el EMP: pierde las cargas listas. La recarga sigue como si las hubiera gastado (si estaban todas, empieza a contar ahora)
  vacia() {
    while (this.#cargas > 0) this.derriba();
  }

  // pasan dt segundos: si falta alguna carga, se acerca la siguiente; al llegar vuelve una y empieza la otra (con un dt largo pueden
  // volver varias)
  recarga(dt) {
    if (this.#cargas >= this.#max) return;
    this.#espera -= dt;
    while (this.#cargas < this.#max && this.#espera <= 1e-9) {
      this.#cargas += 1;
      this.#espera += this.#recarga;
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
// conserva ese lado hacia el blanco todo el camino. Una orden puede tener hasta 3 pasos (`siguientes`: los que van después del primero):
// la nave pasa por los intermedios sin pararse (a menos de `pasa` ya los da por pasados) y solo se para en el último. Una nave suelta
// deriva: sigue con su velocidad, sin empujar ni girar. Funciones puras sobre una cinemática suelta
// ({ x, y, orientacion, vx, vy, velocidad, empuje, giro }): sirven igual para mover la nave que para prever los turnos siguientes.
'use strict';
AR.rumbo = {
  // la velocidad de crucero en una dirección: la máxima de la nave si va de frente, y en proporción a lo que rinden sus motores si se
  // desplaza de lado o hacia atrás
  crucero(e, orientacion, viaje) {
    return e.velocidad * AR.maniobra.hacia(AR.geo.dif(orientacion, viaje), e.empuje) / e.empuje.delante;
  },
  // si a la orden le quedan pasos después del actual (la nave pasa por el actual sin pararse)
  quedan: orden => Boolean(orden && orden.siguientes && orden.siguientes.length),
  // la velocidad que conviene llevar ahora, mirando hacia `orientacion`: hacia la orden, a la de crucero de esa dirección y sin pasarse
  // de largo (para frenar se cuenta con el peor empuje). Con pasos por delante no frena: va a crucero hacia el paso
  deseada(e, orden, orientacion, mov) {
    const d = orden ? AR.geo.dist(e, orden) : 0;
    const sigue = AR.rumbo.quedan(orden);
    if (d <= mov.llegada && !sigue) return { x: 0, y: 0 };
    const viaje = AR.geo.rumbo(e, orden);
    const crucero = AR.rumbo.crucero(e, orientacion, viaje);
    const modulo = sigue ? crucero : Math.min(crucero, Math.sqrt(2 * AR.maniobra.freno(e.empuje) * d));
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
  // y hacia el ángulo ordenado cuando lo que le queda de viaje es ya lo que tarda en hacer ese giro (con su margen) o ya está en el sitio.
  // Con pasos por delante y girando, mira siempre hacia donde viaja
  encara(e, orden, mov) {
    const d = AR.geo.dist(e, orden);
    const sigue = AR.rumbo.quedan(orden);
    if (orden.viaje === 'frente' || (d <= mov.llegada && !sigue)) return AR.rumbo.mirada(e, orden, mov);
    const viaje = AR.geo.rumbo(e, orden);
    if (sigue) return viaje;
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
  // si la nave ha pasado por el paso actual de su orden y le quedan más, la orden pasa a ser la del paso siguiente (con el resto de pasos
  // por delante, y en modo blanco con su `mira` y su `lado`); si no, es la misma
  pasa(e, orden, mov) {
    if (!AR.rumbo.quedan(orden) || AR.geo.dist(e, orden) > mov.pasa) return orden;
    const [siguiente, ...resto] = orden.siguientes;
    return { ...orden, x: siguiente.x, y: siguiente.y, orientacion: siguiente.orientacion, siguientes: resto };
  },
  // un paso de movimiento con la orden ya avanzada si toca: { e, orden }
  sigue(e, orden, dt, mov) {
    const actual = AR.rumbo.pasa(e, orden, mov);
    return { e: AR.rumbo.paso(e, actual, dt, mov), orden: actual };
  },
  // la deriva: un paso sin empujar ni girar, con la velocidad que lleva. No sale del mapa: en el borde se queda y pierde la velocidad
  // que la sacaba
  deriva(e, dt, mapa) {
    const libre = { x: e.x + e.vx * dt, y: e.y + e.vy * dt };
    const p = AR.geo.dentro(libre, mapa);
    return { ...e, x: p.x, y: p.y, vx: p.x === libre.x ? e.vx : 0, vy: p.y === libre.y ? e.vy : 0 };
  },
  // si la nave ya cumple su orden: en el último paso, casi parada y mirando adonde debe
  llegado(e, orden, mov) {
    if (AR.rumbo.quedan(orden)) return false;
    const quieta = Math.hypot(e.vx, e.vy) <= mov.parada;
    const encarada = Math.abs(AR.geo.dif(e.orientacion, AR.rumbo.mirada(e, orden, mov))) <= mov.angulo;
    return quieta && encarada && AR.geo.dist(e, orden) <= mov.llegada;
  },
  // cuántos pasos tarda en cumplir la orden, mirando como mucho `comparados` turnos (Infinity si no llega)
  tarda(e, orden, turno, mov) {
    const tope = AR.rumbo.pasos(turno) * mov.comparados;
    let actual = e;
    let o = orden;
    for (let i = 1; i <= tope; i++) {
      ({ e: actual, orden: o } = AR.rumbo.sigue(actual, o, turno.paso, mov));
      if (AR.rumbo.llegado(actual, o, mov)) return i;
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
  // un turno entero de movimiento: devuelve la cinemática final, los puntos por los que pasa y la orden con la que acaba (ya sin los
  // pasos que haya pasado)
  turno(e, orden, turno, mov) {
    const puntos = [];
    let actual = e;
    let o = orden;
    for (let i = 0; i < AR.rumbo.pasos(turno); i++) {
      ({ e: actual, orden: o } = AR.rumbo.sigue(actual, o, turno.paso, mov));
      puntos.push({ x: actual.x, y: actual.y });
    }
    return { fin: actual, puntos, orden: o };
  },
  // prevé los turnos siguientes con esa orden: la ruta entera, el fantasma (la pose) al final de cada turno y cuántos turnos tarda en
  // cumplirla (0 si ya está cumplida; null si no llega en los previstos)
  preve(e, orden, turno, mov) {
    const ruta = [];
    const fantasmas = [];
    if (AR.rumbo.llegado(e, orden, mov)) return { ruta, fantasmas, turnos: 0 };
    let actual = e;
    let o = orden;
    for (let n = 1; n <= mov.previstos; n++) {
      const t = AR.rumbo.turno(actual, o, turno, mov);
      actual = t.fin;
      o = t.orden;
      ruta.push(...t.puntos);
      fantasmas.push({ turno: n, x: actual.x, y: actual.y, orientacion: actual.orientacion });
      if (AR.rumbo.llegado(actual, o, mov)) return { ruta, fantasmas, turnos: n };
    }
    return { ruta, fantasmas, turnos: null };
  },
  // prevé la deriva de una nave suelta (sin orden, con la velocidad que lleva): la ruta entera y el fantasma al final de cada turno
  // previsto. `turnos` es null: no hay nada que cumplir
  preveDeriva(e, turno, mov, mapa) {
    const ruta = [];
    const fantasmas = [];
    let actual = e;
    for (let n = 1; n <= mov.previstos; n++) {
      for (let i = 0; i < AR.rumbo.pasos(turno); i++) {
        actual = AR.rumbo.deriva(actual, turno.paso, mapa);
        ruta.push({ x: actual.x, y: actual.y });
      }
      fantasmas.push({ turno: n, x: actual.x, y: actual.y, orientacion: actual.orientacion });
    }
    return { ruta, fantasmas, turnos: null };
  },
};

;
// Fans of Armada · dominio · TORRES: una torre de una nave. Guarda hacia dónde mira montada y su arma, y el estado de su disparo: la
// recarga, la ráfaga en curso (pulsos que faltan) y el haz encendido (segundos que le quedan). Un arma normal recarga al disparar; una
// ráfaga empieza a recargar con su último disparo; un haz, al apagarse. Sin reloj: el tiempo entra como dt desde la nave.
'use strict';
AR.Torre = class Torre {
  #montaje;
  #arco;
  #arma;
  #pos;   // dónde se dibuja sobre la nave (fracción del largo), o null: la pantalla la coloca sola
  #espera = 0;   // segundos de recarga que le faltan
  #rafaga = 0;   // pulsos de la ráfaga que faltan por salir
  #entre = 0;   // segundos hasta el siguiente pulso
  #haz = 0;   // segundos que le quedan encendido al haz
  #salidos = 0;   // disparos que ha hecho en toda la partida (da el id de cada proyectil)

  // def = una torre de un casco ({ montaje, arco }); arma = su arma de ARMADA.armas
  constructor(def, arma) {
    this.#montaje = def.montaje;
    this.#arco = def.arco;
    this.#arma = arma;
    this.#pos = def.pos ? [...def.pos] : null;
  }

  get arma() { return this.#arma; }
  get salidos() { return this.#salidos; }
  // si está recargando, en plena ráfaga o con el haz encendido: no puede empezar otro disparo
  get ocupada() { return this.#espera > 0 || this.#rafaga > 0 || this.#haz > 0; }
  // una foto para pintar
  foto() { return { montaje: this.#montaje, arco: this.#arco, pos: this.#pos && [...this.#pos], arma: this.#arma, espera: this.#espera, rafaga: this.#rafaga, haz: this.#haz }; }

  // pasan dt segundos de recarga
  enfria(dt) {
    const queda = this.#espera - dt;
    this.#espera = queda <= 1e-9 ? 0 : queda;
  }
  // si un blanco a ese rumbo y distancia queda dentro de su arco, de su alcance y por encima de su alcance mínimo
  alcanza(orientacion, rumbo, distancia) {
    const a = this.#arma;
    return distancia <= a.alcance && distancia >= (a.minimo || 0) && AR.geo.enArco(orientacion, this.#montaje, this.#arco, rumbo);
  }
  // si puede empezar un disparo ya sobre ese blanco
  aTiro(orientacion, rumbo, distancia) {
    return !this.ocupada && this.alcanza(orientacion, rumbo, distancia);
  }

  // empieza un disparo. Devuelve el arma, o null si está ocupada
  dispara() {
    if (this.ocupada) return null;
    const a = this.#arma;
    this.#salidos += 1;
    if (a.sostenido) this.#haz = a.sostenido;
    else if (a.rafaga > 1) this.#empiezaRafaga(a);
    else this.#espera = a.recarga;
    return a;
  }
  #empiezaRafaga(a) {
    this.#rafaga = a.rafaga - 1;
    this.#entre = a.entre;
  }
  // se apaga el haz o se corta la ráfaga, y empieza la recarga
  #acaba() {
    this.#haz = 0;
    this.#rafaga = 0;
    this.#espera = this.#arma.recarga;
  }

  // pasan dt segundos de un disparo en curso. `enTiro`: si el blanco sigue a su alcance y en su arco (si no, el haz se apaga o la ráfaga
  // se corta). Devuelve lo que suelta en ese tiempo: { haz: segundos de haz que han quemado, pulsos: los números de los pulsos que salen }
  avanza(dt, enTiro) {
    const nada = { haz: 0, pulsos: [] };
    if (this.#haz <= 0 && this.#rafaga <= 0) return nada;
    if (!enTiro) {
      this.#acaba();
      return nada;
    }
    return this.#haz > 0 ? this.#quemaHaz(dt) : this.#sueltaPulsos(dt);
  }
  #quemaHaz(dt) {
    const s = Math.min(dt, this.#haz);
    this.#haz -= s;
    if (this.#haz <= 1e-9) this.#acaba();
    return { haz: s, pulsos: [] };
  }
  #sueltaPulsos(dt) {
    const pulsos = [];
    this.#entre -= dt;
    while (this.#rafaga > 0 && this.#entre <= 1e-9) {
      this.#rafaga -= 1;
      this.#entre += this.#arma.entre;
      this.#salidos += 1;
      pulsos.push(this.#salidos);
    }
    if (this.#rafaga === 0) this.#acaba();
    return { haz: 0, pulsos };
  }
};

;
// Fans of Armada · dominio · PROYECTILES: lo que sale de un arma que no es instantánea y vuela hasta dar con una nave enemiga, ser
// derribado o perderse. Un proyectil es un objeto plano (se copia para pintar) que se mueve con el mismo paso que las naves. Sin guía va
// recto hacia donde estará el blanco si sigue como va; con guía (`giro`) gira hacia él, como mucho giro × dt por paso. Choca al entrar en
// el círculo del escudo (largo × radio) de una nave de otro bando. Funciones puras: no cambian nada, devuelven proyectiles nuevos.
'use strict';
AR.proyectiles = {
  // el menor tiempo positivo en que a·t² + b·t + c = 0, o null si no hay
  tiempo(a, b, c) {
    if (Math.abs(a) < 1e-9) return b < 0 ? -c / b : null;
    const disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const raiz = Math.sqrt(disc);
    const validos = [(-b - raiz) / (2 * a), (-b + raiz) / (2 * a)].filter(t => t > 0);
    return validos.length ? Math.min(...validos) : null;
  },
  // el rumbo al que disparar desde un punto, a esa velocidad, para dar con un blanco ({ x, y, vx, vy }) que sigue como va. Sin solución
  // (el blanco es más rápido que el proyectil y se aleja), directo hacia donde está
  intercepcion(desde, blanco, velocidad) {
    const dx = blanco.x - desde.x;
    const dy = blanco.y - desde.y;
    const t = AR.proyectiles.tiempo(blanco.vx ** 2 + blanco.vy ** 2 - velocidad ** 2, 2 * (dx * blanco.vx + dy * blanco.vy), dx * dx + dy * dy);
    if (t === null) return AR.geo.rumbo(desde, blanco);
    return AR.geo.rumbo(desde, { x: blanco.x + blanco.vx * t, y: blanco.y + blanco.vy * t });
  },

  // el proyectil que sale de un disparo. tiro = { id, de, bando, a, torre, arma, desde: { x, y } }; mira = el blanco en ese instante
  // ({ x, y, vx, vy }). Un proyectil: { id, de, bando, a, torre, tipo, dano, x, y, vx, vy, velocidad, giro (0: sin guía), recorrido,
  // alcance, derribable, emp (segundos; 0: nada) }
  nuevo(tiro, mira) {
    const arma = tiro.arma;
    const v = AR.geo.avanza({ x: 0, y: 0 }, AR.proyectiles.intercepcion(tiro.desde, mira, arma.velocidad), arma.velocidad);
    return {
      id: tiro.id, de: tiro.de, bando: tiro.bando, a: tiro.a, torre: tiro.torre, forma: arma.forma, tipo: arma.tipo, dano: arma.dano,
      x: tiro.desde.x, y: tiro.desde.y, vx: v.x, vy: v.y, velocidad: arma.velocidad, giro: arma.giro || 0, recorrido: 0,
      alcance: arma.alcance, derribable: Boolean(arma.derribable), emp: arma.emp || 0,
    };
  },
  // el proyectil dt segundos después. blanco = el blanco vivo ({ x, y }) o null si ya no está (cayó): sin él, o sin guía, sigue recto
  avanza(p, blanco, dt) {
    let { vx, vy } = p;
    if (blanco && p.giro > 0) {
      const rumbo = AR.geo.giraHacia(Math.atan2(vy, vx) * 180 / Math.PI, AR.geo.rumbo(p, blanco), p.giro * dt);
      ({ x: vx, y: vy } = AR.geo.avanza({ x: 0, y: 0 }, rumbo, p.velocidad));
    }
    return { ...p, x: p.x + vx * dt, y: p.y + vy * dt, vx, vy, recorrido: p.recorrido + p.velocidad * dt };
  },
  // si se ha perdido: ha recorrido más que su alcance × `margen`
  caducado: (p, margen) => p.recorrido > p.alcance * margen,
  // con qué nave de otro bando (de las vivas dadas: id, bando, x, y, largo) choca al ir de `antes` a `despues`, entrando en su escudo
  // (largo × radio): la primera que toca por el camino (con las dos a la vez, la de id menor). Devuelve { nave, punto } o null
  golpea(antes, despues, naves, radio) {
    const toques = naves.filter(n => n.bando !== antes.bando)
      .map(n => ({ nave: n, s: AR.geo.entrada(antes, despues, n, n.largo * radio) }))
      .filter(c => c.s !== null)
      .sort((a, b) => a.s - b.s || a.nave.id.localeCompare(b.nave.id));
    if (!toques.length) return null;
    const { nave, s } = toques[0];
    return { nave, punto: { x: antes.x + (despues.x - antes.x) * s, y: antes.y + (despues.y - antes.y) * s } };
  },
  // la trayectoria prevista de un proyectil en `pasos` pasos suponiendo las naves quietas donde están: [{ x, y }] desde donde está. Si acaba
  // dando con una nave, el último punto lleva fin: 'impacto' y nave; si se pierde, fin: 'perdido'. reglas = { turno, escudo, proyectiles }
  prevision(p, naves, pasos, reglas) {
    const vivas = naves.filter(n => n.viva);
    const puntos = [{ x: p.x, y: p.y }];
    let actual = p;
    for (let i = 0; i < pasos; i++) {
      const siguiente = AR.proyectiles.avanza(actual, vivas.find(n => n.id === actual.a) || null, reglas.turno.paso);
      const choque = AR.proyectiles.golpea(actual, siguiente, vivas, reglas.escudo.radio);
      if (choque) return [...puntos, { ...choque.punto, fin: 'impacto', nave: choque.nave.id }];
      if (AR.proyectiles.caducado(siguiente, reglas.proyectiles.caduca)) return [...puntos, { x: siguiente.x, y: siguiente.y, fin: 'perdido' }];
      puntos.push({ x: siguiente.x, y: siguiente.y });
      actual = siguiente;
    }
    return puntos;
  },
};

;
// Fans of Armada · dominio · NAVE: una nave en el mapa. Guarda su sitio, su velocidad, su orden (la pose a la que va), sus defensas, la
// recarga de cada torre, su defensa puntual y su blanco prioritario, y solo cambia por sus métodos: fijar la orden o el blanco, moverse,
// enfriar las torres, recargar escudo y antimisiles, disparar una torre, sostener un haz o una ráfaga, derribar un proyectil, recibir un
// impacto y quedar bajo un EMP.
// foto() da lo que la pantalla necesita.
'use strict';
AR.Nave = class Nave {
  #ficha;
  #sitio;
  #vel = { vx: 0, vy: 0 };
  #orden = null;
  #suelta = false;   // a la deriva: sin orden y sin empujar, con la velocidad que lleva
  #fuego = true;   // si dispara (el jugador puede apagarlo en sus naves)
  #blanco = null;
  #defensas;
  #antimisiles;
  #torres;

  constructor(ficha, sitio, defensas, antimisiles, torres) {
    this.#ficha = ficha;
    this.#sitio = sitio;
    this.#defensas = defensas;
    this.#antimisiles = antimisiles;
    this.#torres = torres;
  }

  // def = un casco de ARMADA.cascos; armas = ARMADA.armas; sitio = { id, bando, x, y, orientacion }; mov = ARMADA.movimiento.
  // Resultado: la nave, o 'sin-torres' / 'arma-desconocida' / 'defensas-invalidas' / 'antimisiles-invalidos' / 'maniobra-invalida'
  static nueva(def, armas, mult, sitio, mov) {
    if (!def.torres || !def.torres.length) return AR.error('sin-torres');
    const sinArma = def.torres.find(t => !armas[t.arma]);
    if (sinArma) return AR.error('arma-desconocida', { arma: sinArma.arma });
    const defensas = AR.Defensas.nueva(def, mult);
    if (!defensas.ok) return defensas;
    const antimisiles = AR.Antimisiles.nueva(def.antimisiles);
    if (!antimisiles.ok) return antimisiles;
    const maniobra = AR.maniobra.de(def, mov);
    if (!maniobra.ok) return maniobra;
    const ficha = Object.freeze({ id: sitio.id, bando: sitio.bando, nombre: def.nombre, largo: def.largo, masa: def.masa, velocidad: def.velocidad, ...maniobra.valor });
    const torres = def.torres.map(t => new AR.Torre(t, armas[t.arma]));
    return AR.ok(new Nave(ficha, { x: sitio.x, y: sitio.y, orientacion: sitio.orientacion }, defensas.valor, antimisiles.valor, torres));
  }

  get id() { return this.#ficha.id; }
  get bando() { return this.#ficha.bando; }
  get x() { return this.#sitio.x; }
  get y() { return this.#sitio.y; }
  get orientacion() { return this.#sitio.orientacion; }
  get orden() { return this.#orden; }
  get suelta() { return this.#suelta; }
  get fuego() { return this.#fuego; }
  // el id de la nave a la que da prioridad de fuego, o null si dispara a la más cercana
  get blanco() { return this.#blanco; }
  get viva() { return !this.#defensas.destruida; }
  get masa() { return this.#ficha.masa; }
  get largo() { return this.#ficha.largo; }
  get blindaje() { return this.#defensas.estado().blindaje; }
  get alcanceMaximo() { return Math.max(...this.#torres.map(t => t.arma.alcance)); }
  // hasta dónde llega su defensa puntual (0 si no tiene)
  get radioDefensa() { return this.#antimisiles.radio; }
  // cuántos disparos ha hecho una torre (da el número del siguiente proyectil)
  salidos(i) { return this.#torres[i].salidos; }
  cinematica() {
    const f = this.#ficha;
    return { ...this.#sitio, ...this.#vel, velocidad: f.velocidad, empuje: f.empuje, giro: f.giro };
  }
  // lo que la pantalla pinta: la ficha, el sitio, las defensas, la defensa puntual y una copia de las torres
  foto() {
    return { ...this.#ficha, ...this.#sitio, ...this.#vel, blanco: this.#blanco, fuego: this.#fuego, viva: this.viva, defensas: this.#defensas.estado(),
      antimisiles: this.#antimisiles.estado(), torres: this.#torres.map(t => t.foto()) };
  }

  // la orden es una pose { x, y, orientacion } con su modo ('rapido', 'frente' o 'blanco') y la forma de viajar ya resuelta (`viaje`:
  // 'gira' o 'frente'; sin ella, girando), o null para frenar y quedarse. En modo blanco lleva además `mira` (dónde está el blanco) y
  // `lado` (el ángulo de la proa respecto al rumbo al blanco: 0, la proa hacia él; 180, la popa). `siguientes` son los pasos que van
  // después del primero ({ x, y, orientacion }; ninguno si no viene). Fijar la orden, sea cual sea, saca a la nave de la deriva
  fijaOrden(o) {
    this.#suelta = false;
    if (!o) {
      this.#orden = null;
      return;
    }
    const siguientes = (o.siguientes || []).map(s => ({ x: s.x, y: s.y, orientacion: AR.geo.norm(s.orientacion) }));
    const base = { x: o.x, y: o.y, orientacion: AR.geo.norm(o.orientacion), modo: o.modo || 'rapido', viaje: o.viaje || 'gira', siguientes };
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
    const hacia = p => AR.geo.norm(AR.geo.rumbo(p, blanco) + o.lado);   // cada paso, con el mismo lado hacia el blanco
    this.#orden = { ...o, mira: { x: blanco.x, y: blanco.y }, orientacion: hacia(o), siguientes: o.siguientes.map(s => ({ ...s, orientacion: hacia(s) })) };
  }
  // una orden en modo blanco deja de mirar al blanco: se queda en su sitio con ese ángulo y pasa a mantener el frente. Sin orden de ese
  // modo no hace nada
  dejaDeMirar(orientacion) {
    const o = this.#orden;
    if (!o || !o.mira) return;
    this.#orden = { x: o.x, y: o.y, orientacion: AR.geo.norm(orientacion), modo: 'frente', viaje: 'frente', siguientes: o.siguientes };
  }
  // deja la nave a la deriva: sin orden, sigue con su velocidad sin empujar ni girar hasta que reciba otra orden
  deriva() {
    this.#orden = null;
    this.#suelta = true;
  }
  fijaBlanco(id) { this.#blanco = id || null; }
  fijaFuego(activo) { this.#fuego = Boolean(activo); }
  // un paso de movimiento: sigue su orden (y la avanza si pasa por un paso intermedio) o, suelta, deriva
  mueve(dt, mov, mapa) {
    let e;
    if (this.#suelta) {
      e = AR.rumbo.deriva(this.cinematica(), dt, mapa);
    } else {
      const r = AR.rumbo.sigue(this.cinematica(), this.#orden, dt, mov);
      e = r.e;
      this.#orden = r.orden;
    }
    this.#sitio = { x: e.x, y: e.y, orientacion: e.orientacion };
    this.#vel = { vx: e.vx, vy: e.vy };
  }
  // un choque: cambia su velocidad en dv y la aparta en `aparta` (para que no se quede metida en la otra nave)
  choca(dv, aparta) {
    this.#vel = { vx: this.#vel.vx + dv.x, vy: this.#vel.vy + dv.y };
    this.#sitio = { ...this.#sitio, x: this.#sitio.x + aparta.x, y: this.#sitio.y + aparta.y };
  }
  enfria(dt) {
    for (const t of this.#torres) t.enfria(dt);
  }
  // los índices de las torres que pueden disparar ya a ese punto: libres, a su alcance (ni más lejos ni por debajo de su mínimo) y dentro
  // de su arco
  torresATiro(blanco) {
    const rumbo = AR.geo.rumbo(this, blanco);
    const distancia = AR.geo.dist(this, blanco);
    return this.#torres.map((t, i) => i).filter(i => this.#torres[i].aTiro(this.orientacion, rumbo, distancia));
  }
  // dispara una torre: empieza su recarga (la de un haz o una ráfaga, al acabar) y devuelve el arma.
  // Resultado: el arma, o 'torre-desconocida' / 'torre-recargando'
  dispara(i) {
    const torre = this.#torres[i];
    if (!torre) return AR.error('torre-desconocida', { torre: i });
    const arma = torre.dispara();
    return arma ? AR.ok(arma) : AR.error('torre-recargando', { torre: i });
  }
  // pasan dt segundos de los disparos en curso (haces encendidos y ráfagas): el blanco (o null si no hay) decide si siguen. Devuelve lo que
  // suelta cada torre que algo soltó: [{ torre, arma, haz, pulsos }] (haz: segundos quemados; pulsos: los números de los pulsos que salen)
  sostiene(blanco, dt) {
    const rumbo = blanco ? AR.geo.rumbo(this, blanco) : 0;
    const distancia = blanco ? AR.geo.dist(this, blanco) : Infinity;
    return this.#torres
      .map((t, i) => ({ torre: i, arma: t.arma, ...t.avanza(dt, Boolean(blanco) && t.alcanza(this.orientacion, rumbo, distancia)) }))
      .filter(e => e.haz > 0 || e.pulsos.length > 0);
  }
  // un impacto que llega desde un punto: entra por el sector que mira hacia allí. `atraviesa` (opcional, de 0 a 1) sustituye al del tipo de
  // daño. Resultado: el sector y lo quitado a cada capa
  recibe(dano, tipo, desde, atraviesa) {
    const sector = AR.geo.sector(this.orientacion, AR.geo.rumbo(this, desde));
    const r = this.#defensas.recibe(dano, tipo, sector, atraviesa);
    return r.ok ? AR.ok({ sector, quitado: r.valor }) : r;
  }
  // un EMP le da en un sector: ese sector no recarga en `segundos` y su defensa puntual pierde las cargas listas
  aturde(sector, segundos) {
    this.#defensas.bloquea(sector, segundos);
    this.#antimisiles.vacia();
  }
  // pasan dt segundos para el escudo (cfg = ARMADA.escudo) y para la defensa puntual
  recarga(dt, cfg) {
    this.#defensas.recarga(dt, cfg);
    this.#antimisiles.recarga(dt);
  }
  // le llega un proyectil derribable: la defensa puntual lo derriba si le queda carga. Resultado: true si lo ha derribado
  derriba() { return this.#antimisiles.derriba(); }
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
// se mueven, vuelan los proyectiles que había (la defensa puntual derriba los que puede y el resto llega a los escudos o se pierde), siguen
// los haces y las ráfagas en curso, salen los disparos nuevos y por último se aplican todos los golpes (así el orden de las naves no da
// ventaja). Un arma instantánea (railgun, haz) golpea en el acto; una de proyectil crea uno que sigue en el aire entre turnos. Sin azar
// ni reloj: el mismo plan da siempre el mismo turno. Devuelve los cuadros, los proyectiles de cada paso y los sucesos para animarlo.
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
  // compara dos textos o números para ordenar (-1, 0 o 1)
  cmp: (a, b) => (a > b) - (a < b),

  // un disparo de una torre de una nave sobre un blanco en el instante t: `numero` es el que lleva esa torre (da el id) y `mira` el blanco
  // en ese instante
  tiro(nave, blanco, torre, arma, numero, t) {
    return { t, id: `${nave.id}:${torre}:${numero}`, de: nave.id, bando: nave.bando, a: blanco.id, torre, arma, desde: { x: nave.x, y: nave.y }, mira: blanco.cinematica() };
  },
  // los disparos que empiezan en este instante (sus torres empiezan a recargar), sin aplicar todavía. El haz que se enciende no hace daño
  // hasta el paso siguiente: no sale en la lista
  disparosDe(nave, naves, t) {
    const blanco = AR.turno.blanco(nave, naves);
    if (!blanco) return [];
    return nave.torresATiro(blanco).map(i => {
      const arma = nave.dispara(i).valor;
      return AR.turno.tiro(nave, blanco, i, arma, nave.salidos(i), t);
    }).filter(d => !d.arma.sostenido);
  },
  // lo que suelta una nave de sus disparos en curso en este paso: los pulsos de una ráfaga (disparos) y lo que quema un haz encendido
  // (disparo con `haz`: los segundos quemados)
  enCursoDe(nave, naves, t, dt) {
    const blanco = nave.fuego ? AR.turno.blanco(nave, naves) : null;
    return nave.sostiene(blanco, dt).flatMap(e => {
      const base = n => AR.turno.tiro(nave, blanco, e.torre, e.arma, n, t);
      return e.haz > 0 ? [{ ...base(0), haz: e.haz }] : e.pulsos.map(base);
    });
  },
  // reparte los disparos que salen: los instantáneos y los haces, en golpes que se aplican ya; el resto, en proyectiles nuevos
  salen(tiros) {
    const golpes = [];
    const nuevos = [];
    for (const d of tiros) {
      const arma = d.arma;
      if (d.haz !== undefined) golpes.push(AR.turno.golpe(d, 'haz', arma.dps * d.haz));
      else if (arma.velocidad) nuevos.push(AR.proyectiles.nuevo(d, d.mira));
      else golpes.push(AR.turno.golpe(d, 'impacto', arma.dano));
    }
    return { golpes, nuevos };
  },
  // un golpe por aplicar: lo que pega, desde dónde (el sector por el que entra sale de ahí), su suceso, el `atraviesa` de su arma si lo
  // trae y su EMP (los instantáneos no llevan)
  golpe(d, suceso, dano) {
    return { suceso, t: d.t, id: d.id, de: d.de, a: d.a, torre: d.torre, tipo: d.arma.tipo, dano, desde: d.desde, atraviesa: d.arma.atraviesa, emp: 0, instantaneo: true };
  },

  // la defensa puntual de cada nave viva derriba, con cada carga, el proyectil derribable enemigo más cercano dentro de su radio. Va por
  // el id de la nave y no por el orden del array. volando = [{ antes, ahora }]. Devuelve los sucesos y los que quedan
  derriba(vivas, volando, t) {
    const sucesos = [];
    let quedan = volando;
    for (const d of [...vivas].sort((a, b) => AR.turno.cmp(a.id, b.id))) {
      let objetivo = AR.turno.masCercano(d, quedan);
      while (objetivo && d.derriba()) {
        const p = objetivo.ahora;
        sucesos.push({ suceso: 'derribado', t, de: p.de, a: p.a, por: d.id, torre: p.torre, tipo: p.tipo, proyectil: p.id, punto: { x: p.x, y: p.y } });
        quedan = quedan.filter(v => v !== objetivo);
        objetivo = AR.turno.masCercano(d, quedan);
      }
    }
    return { sucesos, quedan };
  },
  // el proyectil derribable enemigo más cercano dentro del radio de la defensa puntual de una nave (el de id menor si empatan), o undefined
  masCercano(nave, volando) {
    const cerca = volando.filter(v => v.ahora.derribable && v.ahora.bando !== nave.bando && AR.geo.dist(nave, v.ahora) <= nave.radioDefensa);
    cerca.sort((a, b) => AR.geo.dist(nave, a.ahora) - AR.geo.dist(nave, b.ahora) || AR.turno.cmp(a.antes.id, b.antes.id));
    return cerca[0];
  },
  // los proyectiles que quedan tras la defensa puntual: los que entran en un escudo se vuelven golpes; los que han recorrido demasiado se
  // pierden; el resto sigue en el aire
  llegan(vivas, volando, reglas, t) {
    const golpes = [];
    const sucesos = [];
    const vuelo = [];
    for (const { antes, ahora } of volando) {
      const choque = AR.proyectiles.golpea(antes, ahora, vivas, reglas.escudo.radio);
      if (choque) golpes.push({ suceso: 'impacto', t, id: ahora.id, de: ahora.de, a: choque.nave.id, torre: ahora.torre, tipo: ahora.tipo, dano: ahora.dano, desde: choque.punto, atraviesa: undefined, emp: ahora.emp });
      else if (AR.proyectiles.caducado(ahora, reglas.proyectiles.caduca)) sucesos.push({ suceso: 'perdido', t, de: ahora.de, a: ahora.a, torre: ahora.torre, tipo: ahora.tipo, proyectil: ahora.id, punto: { x: ahora.x, y: ahora.y } });
      else vuelo.push(ahora);
    }
    return { golpes, sucesos, vuelo };
  },
  // mueve los proyectiles un paso (los guiados siguen a su blanco si vive) y resuelve qué pasa con cada uno. Devuelve los sucesos de
  // derribos y pérdidas, los golpes que llegan y los proyectiles que siguen en el aire
  vuela(naves, vuelo, reglas, t) {
    const vivas = naves.filter(n => n.viva);
    const volando = [...vuelo].sort((a, b) => AR.turno.cmp(a.id, b.id))
      .map(p => ({ antes: p, ahora: AR.proyectiles.avanza(p, vivas.find(n => n.id === p.a) || null, reglas.turno.paso) }));
    const derribos = AR.turno.derriba(vivas, volando, t);
    const llegan = AR.turno.llegan(vivas, derribos.quedan, reglas, t);
    return { sucesos: [...derribos.sucesos, ...llegan.sucesos], golpes: llegan.golpes, vuelo: llegan.vuelo };
  },

  // aplica los golpes y devuelve los sucesos: cada impacto o haz con su sector y lo que quitó, y las naves que caen. Se aplican por quién
  // dispara, con qué torre y con qué disparo, no por el orden de las naves
  aplica(naves, golpes) {
    const orden = [...golpes].sort((a, b) => AR.turno.cmp(a.de, b.de) || AR.turno.cmp(a.torre, b.torre) || AR.turno.cmp(a.id, b.id));
    return orden.flatMap(g => AR.turno.recibe(naves.find(n => n.id === g.a), g));
  },
  // un golpe sobre una nave: su suceso (con el EMP, si lo lleva, aplicado al sector tocado) y el de su caída si cae
  recibe(blanco, g) {
    const antes = blanco.viva;
    const r = blanco.recibe(g.dano, g.tipo, g.desde, g.atraviesa).valor;
    if (g.emp > 0) blanco.aturde(r.sector, g.emp);
    const sucesos = [{ suceso: g.suceso, t: g.t, de: g.de, a: g.a, torre: g.torre, proyectil: g.id, tipo: g.tipo, sector: r.sector, quitado: r.quitado, emp: g.emp, ...(g.instantaneo && { instantaneo: true }) }];
    if (antes && !blanco.viva) sucesos.push({ suceso: 'destruida', t: g.t, nave: blanco.id });
    return sucesos;
  },

  // un paso del turno: seguir al blanco, mover, recargar torres, escudo y antimisiles, chocar, volar los proyectiles, sostener haces y
  // ráfagas, disparar y aplicar. `vuelo` = los proyectiles en el aire al empezar el paso. Devuelve { sucesos, vuelo } con los de ese
  // instante y los proyectiles en el aire al acabar
  paso(naves, reglas, t, vuelo = []) {
    const turno = reglas.turno;
    const vivas = naves.filter(n => n.viva);
    for (const n of vivas) n.sigue(AR.turno.prioritario(n, naves));   // todas miran a la misma foto, sin ventaja por el orden
    for (const n of vivas) {
      n.mueve(turno.paso, reglas.movimiento, reglas.mapa);
      n.enfria(turno.paso);
      n.recarga(turno.paso, reglas.escudo);
    }
    const choques = AR.choques.resuelve(vivas, reglas.choques, t);
    const aire = AR.turno.vuela(naves, vuelo, reglas, t);
    const enCurso = naves.filter(n => n.viva).flatMap(n => AR.turno.enCursoDe(n, naves, t, turno.paso));
    const nuevos = naves.filter(n => n.viva && n.fuego).flatMap(n => AR.turno.disparosDe(n, naves, t));   // una nave que cae en un choque ya no dispara, ni la que tiene el fuego apagado
    const salen = AR.turno.salen([...enCurso, ...nuevos]);
    return { sucesos: [...choques, ...aire.sucesos, ...AR.turno.aplica(naves, [...aire.golpes, ...salen.golpes])], vuelo: [...aire.vuelo, ...salen.nuevos] };
  },
  // ejecuta el turno entero sobre las naves (las cambia) con los proyectiles que ya estaban en el aire, y devuelve { cuadros, sucesos,
  // vuelos, proyectiles }: una foto de las naves y otra de los proyectiles por paso, y los que siguen en el aire al acabar; al acabar, las
  // órdenes que siguen a un blanco se quedan mirando a donde acabó.
  // reglas = { turno, movimiento, choques, escudo, proyectiles } de las cifras
  ejecuta(naves, reglas, proyectiles = []) {
    const turno = reglas.turno;
    const cuadros = [];
    const vuelos = [];
    const sucesos = [];
    let vuelo = proyectiles;
    for (let i = 0; i < AR.rumbo.pasos(turno); i++) {
      const r = AR.turno.paso(naves, reglas, i * turno.paso, vuelo);
      vuelo = r.vuelo;
      sucesos.push(...r.sucesos);
      cuadros.push(naves.map(n => n.foto()));
      vuelos.push(vuelo.map(p => ({ ...p })));
    }
    for (const n of naves.filter(x => x.viva)) {
      n.sigue(AR.turno.prioritario(n, naves));   // la orden que sigue a un blanco queda mirando adonde acabó
    }
    return { cuadros, sucesos, vuelos, proyectiles: vuelo };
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
// desde fuera solo se le pide dar la orden a una nave del jugador (una pose con hasta 3 pasos), frenarla, soltarla a la deriva,
// apagarle o encenderle el fuego, darle prioridad de fuego y ejecutar el turno con las órdenes del enemigo. Guarda también los
// proyectiles que siguen en el aire al acabar cada turno, para el siguiente.
'use strict';
AR.Combate = class Combate {
  #jugadores;
  #enemigos;
  #turno = 1;
  #ordenadas = new Map();   // id de nave del jugador -> turno en que recibió su última orden
  #vuelo = [];   // los proyectiles que siguen en el aire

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
  // frena a una nave del jugador: sin orden, frena hasta pararse y se queda. Resultado: null, o los errores de planifica
  frena(id) {
    const nave = this.#activa(id);
    if (!nave.ok) return nave;
    nave.valor.fijaOrden(null);
    this.#ordenadas.set(id, this.#turno);
    return AR.ok(null);
  }
  // suelta a una nave del jugador: sin orden, sigue con su inercia sin empujar ni girar hasta la siguiente orden. Resultado: null, o
  // los errores de planifica
  suelta(id) {
    const nave = this.#activa(id);
    if (!nave.ok) return nave;
    nave.valor.deriva();
    this.#ordenadas.set(id, this.#turno);
    return AR.ok(null);
  }
  // enciende o apaga el fuego de una nave del jugador (se conserva de un turno a otro). Resultado: el estado, o los errores de planifica
  fuego(id, activo) {
    const nave = this.#activa(id);
    if (!nave.ok) return nave;
    nave.valor.fijaFuego(activo);
    return AR.ok(Boolean(activo));
  }

  // da a una nave su orden: mete el sitio en el mapa y resuelve la forma de viajar según el modo. En modo blanco, el lado que se le
  // enseña al blanco sale del ángulo dado (o se da tal cual en `pose.lado`) y pasa por el imán de los lados
  #ordena(nave, pose, modo, reglas, blanco) {
    const punto = AR.geo.dentro(pose, reglas.mapa);
    const primero = blanco ? AR.Combate.haciaBlanco(punto, pose, blanco, reglas.movimiento.iman) : { ...punto, orientacion: pose.orientacion };
    const siguientes = (pose.siguientes || []).map(s => AR.Combate.pasoDentro(s, primero, reglas.mapa));
    const sitio = { ...primero, siguientes };
    const viaje = AR.rumbo.viaje(nave.cinematica(), sitio, modo, reglas.turno, reglas.movimiento);
    nave.fijaOrden({ ...sitio, modo, viaje });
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
    this.#ordena(nave.valor, pose, modo, reglas, blanco.valor);
    this.#ordenadas.set(id, this.#turno);
    return AR.ok(nave.valor.orden);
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
  // ejecuta el turno con las órdenes del enemigo: poses = { [id de nave enemiga]: pose }. Las naves enemigas caídas no reciben orden y
  // una viva sin pose conserva la que tenía. Las órdenes del jugador se mantienen de un turno a otro hasta que las cambie.
  // reglas = { mapa, turno, movimiento, choques, escudo, proyectiles }. Resultado: { cuadros, sucesos, vuelos, ganador } (vuelos: los
  // proyectiles en el aire tras cada paso; los del último quedan guardados para el turno siguiente), o 'partida-acabada'
  ejecuta(poses, reglas) {
    if (this.ganador) return AR.error('partida-acabada');
    for (const n of this.#enemigos) {
      if (n.viva && poses[n.id]) this.#ordena(n, poses[n.id], 'rapido', reglas);
    }
    const r = AR.turno.ejecuta([...this.#jugadores, ...this.#enemigos], reglas, this.#vuelo);
    this.#vuelo = r.proyectiles;
    this.#turno += 1;
    return AR.ok({ cuadros: r.cuadros, sucesos: r.sucesos, vuelos: r.vuelos, ganador: this.ganador });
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

;
// Fans of Armada · aplicación · CASOS DE USO: lo que hace el jugador en el juguete. Reciben las cifras (ARMADA) al crearse, así se prueban
// con otras: empezar un combate con una escuadra de 1 a 4 cascos, elegir qué nave propia se manda (la seleccionada), darle la orden (el
// sitio, hacia dónde mirar y cómo viajar, con hasta 3 pasos por los que pasa sin pararse: añadir, quitar, mover o girar cada uno), frenarla,
// soltarla a la deriva, apagarle el fuego, darle prioridad de fuego sobre un enemigo, ver cómo quedará en los turnos siguientes y confirmar
// el turno (la IA pone la orden de cada nave enemiga y se ejecuta). Los fallos de reglas salen como resultados con nombre.
'use strict';
AR.creaCasos = cfg => {
  let combate = null;
  let seleccionada = null;   // el id de la nave propia que se manda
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
  // la orden de cada nave enemiga viva: la IA la manda hacia la nave del jugador viva más cercana
  function ordenesEnemigas() {
    const poses = {};
    for (const e of combate.enemigos.filter(n => n.viva)) {
      poses[e.id] = AR.ia.orden(e, AR.turno.blanco(e, combate.jugadores), cfg.ia, cfg.mapa);
    }
    return poses;
  }
  // el resumen de una nave propia para la lista de la escuadra
  const resumen = (n, i) => ({ id: n.id, numero: i + 1, nombre: n.foto().nombre, viva: n.viva, marca: combate.marca(n.id), fuego: n.fuego });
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
    // la escuadra propia en orden ({ id, numero, nombre, viva, marca, fuego }, con la marca 'nueva', 'anterior' o 'sin'), la nave seleccionada y,
    // de ella, la orden (con sus pasos en `siguientes`), su previsión (la ruta, el fantasma de cada turno y cuántos turnos tarda; `tarda`
    // dice si pasa de lo que se considera inmediato o no llega en los previstos; si va suelta, la de su deriva y `suelta` es true) y su
    // blanco; `otras` trae la orden y la ruta de las demás naves propias vivas con orden o sueltas (orden null); `proyectiles` los que
    // siguen en el aire (con su `prevision` de puntos e `impacta`, la nave a la que darían) y `avisan` los ids de las naves propias a las
    // que apunta alguno enemigo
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
        orden, prevision, tarda, suelta: n.suelta, blanco: n.blanco, otras: otras(),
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
      const r = combate.ejecuta(ordenesEnemigas(), reglas);
      recoloca();
      return r;
    },
  };
};

;
// Fans of Armada · adaptador · PUNTERO: qué se agarra al pulsar en el mapa mientras se planifica. Cada paso de la orden tiene dos asas: la
// punta (para girarlo) y el aro del sitio (para moverlo); junto al último paso salen el «+» (añade un paso) y la «✕» (quita el último);
// un enemigo vivo se pulsa para darle prioridad de fuego; una nave propia viva, para seleccionarla (la ya seleccionada cuenta como mapa);
// lo demás es mapa (una orden nueva). Es pura: recibe el punto y la vista, y no toca el DOM.
'use strict';
AR.puntero = (() => {
  // el asa de giro está a `largo` del sitio; `punta` y `aro` son los radios en los que se agarra cada asa, y `boton` el del «+» y la
  // «✕», que salen a `lejos` del último paso, por detrás de su punta y abiertos `abre` grados a cada lado (en unidades del mapa)
  const ASA = { largo: 46, punta: 18, aro: 26, boton: 16, lejos: 50, abre: 40 };

  // dónde está la punta de un paso
  function punta(paso) {
    return AR.geo.avanza(paso, paso.orientacion, ASA.largo);
  }
  // los pasos de una orden, en orden: el primero es la orden misma
  const pasos = orden => (orden ? [orden, ...(orden.siguientes || [])] : []);
  // dónde van el «+» y la «✕» de una orden: junto a su último paso. Sin `max` (cuántos pasos caben), no hay botones
  function botones(orden, max) {
    const lista = pasos(orden);
    if (!lista.length || !max) return {};
    const ultimo = lista[lista.length - 1];
    const detras = ultimo.orientacion + 180;
    return {
      mas: lista.length < max ? AR.geo.avanza(ultimo, detras - ASA.abre, ASA.lejos) : null,
      quita: lista.length > 1 ? AR.geo.avanza(ultimo, detras + ASA.abre, ASA.lejos) : null,
    };
  }
  function botonEn(p, orden, max) {
    const b = botones(orden, max);
    return ['mas', 'quita'].find(k => b[k] && AR.geo.dist(p, b[k]) <= ASA.boton) || null;
  }
  // el asa de algún paso bajo el punto (los últimos ganan: van encima), o null. En modo blanco solo el primero se gira: los demás
  // enseñan al blanco el mismo lado
  function asaDe(p, orden) {
    const lista = pasos(orden);
    for (let i = lista.length - 1; i >= 0; i--) {
      const giraPaso = i === 0 || !orden.mira;
      if (giraPaso && AR.geo.dist(p, punta(lista[i])) <= ASA.punta) return { tipo: 'giro', indice: i };
      if (AR.geo.dist(p, lista[i]) <= ASA.aro) return { tipo: 'sitio', indice: i };
    }
    return null;
  }
  // { tipo: 'mas' | 'quita' | 'giro' | 'sitio' | 'enemigo' | 'nave' | 'mapa', indice?, id? }. Las asas ganan a lo que tengan debajo,
  // un enemigo a una nave propia, y las naves a los botones. vista.maxPasos: cuántos pasos caben en una orden
  function queAgarra(p, vista) {
    const asa = asaDe(p, vista.orden);
    if (asa) return asa;
    const debajo = bando => vista.naves.find(n => n.viva && (n.bando === 'jugador') === bando && AR.geo.dist(p, n) <= n.largo * 0.75);
    const enemigo = debajo(false);
    if (enemigo) return { tipo: 'enemigo', id: enemigo.id };
    const propia = debajo(true);   // la seleccionada no: pulsar sobre ella da una orden en su sitio (para girar sin moverse)
    if (propia && propia.id !== vista.seleccionada) return { tipo: 'nave', id: propia.id };
    const boton = botonEn(p, vista.orden, vista.maxPasos);
    return boton ? { tipo: boton } : { tipo: 'mapa' };
  }
  return { ASA, punta, pasos, botones, queAgarra };
})();

;
// Fans of Armada · adaptador · PINTAR: dibuja el mapa en el lienzo con formas planas (el juguete valida reglas, no gráficos): el fondo,
// las naves con sus torres, el escudo por sectores, las barras de blindaje y casco, los arcos de tiro, la orden con sus pasos, su ruta y los
// fantasmas de cada turno, los proyectiles en el aire con su trayectoria y los fines de disparo.
// Recibe una vista ya montada (las fotos de las naves) y no sabe nada de la partida.
'use strict';
AR.pintar = (() => {
  const COLOR = { jugador: '#5cd4f0', enemigo: '#f2b84b', energia: '#7ad7ff', cinetica: '#f4f1e8', explosiva: '#ff8a3c', fondo: '#0e1320', linea: '#1c2644', panel: '#18203a', tinta: '#e6eaf5', blindaje: '#9aa6c8',
    pulso: '#bfe9ff', humo: '#8a93ad', emp: '#b36bff', haz: '#e8fbff', aviso: '#ff5a5a' };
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

  // un punto por torre: en su anclaje del modelo 3D si lo tiene (`pos`) y, si no, delante las de proa y detrás las de popa; más tenue
  // mientras recarga y más pequeño si es un arma secundaria
  function torres(c, n, color) {
    const cuenta = { proa: 0, popa: 0 };
    c.fillStyle = color;
    for (const t of n.torres) {
      const lado = t.montaje === 180 ? 'popa' : 'proa';
      const x = t.pos ? t.pos[0] * n.largo : (lado === 'proa' ? 1 : -1) * n.largo * (0.12 + 0.14 * cuenta[lado]);
      const y = t.pos ? t.pos[1] * n.largo : 0;
      cuenta[lado] += 1;
      c.globalAlpha = t.espera > 0 ? 0.35 : 1;
      circulo(c, x, y, t.arco >= 180 ? 3 : 5);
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
      c.arc(n.x, n.y, AR.animacion.radioEscudo(n), inicio, inicio + 82 * RAD);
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
    antimisiles(c, n, x + ancho + 8, y);
  }
  // las cargas de la defensa puntual: un punto por carga, lleno si está lista
  function antimisiles(c, n, x, y) {
    const a = n.antimisiles;
    if (!a) return;
    c.strokeStyle = COLOR.tinta;
    c.fillStyle = COLOR.tinta;
    c.lineWidth = 1.5;
    for (let i = 0; i < a.max; i++) {
      circulo(c, x, y + 3 + i * 9, 3);
      if (i < a.cargas) c.fill();
      c.stroke();
    }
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
  // un paso de la orden con sus dos asas: el aro del sitio (se arrastra para mover) y la punta hacia donde mirará la nave (se arrastra para girar)
  function paso(c, p, color) {
    const punta = AR.puntero.punta(p);
    c.strokeStyle = color;
    c.lineWidth = 3;
    circulo(c, p.x, p.y, 12);
    c.stroke();
    const borde = AR.geo.avanza(p, p.orientacion, 12);   // la línea sale del aro: dentro va el número del paso
    c.beginPath();
    c.moveTo(borde.x, borde.y);
    c.lineTo(punta.x, punta.y);
    c.stroke();
    c.fillStyle = color;
    circulo(c, punta.x, punta.y, 8);
    c.fill();
  }
  // una línea fina de puntos entre dos puntos
  function puntos(c, a, b, color) {
    c.strokeStyle = color;
    c.lineWidth = 1.5;
    c.setLineDash([2, 6]);
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.stroke();
    c.setLineDash([]);
  }
  // la orden: cada paso con sus asas y, si hay varios, su número dentro del aro y una línea de puntos que los une. Si mira a un blanco, otra línea de
  // puntos del primer paso al blanco enseña desde dónde se mide el lado
  function orden(c, o, color) {
    const lista = AR.puntero.pasos(o);
    if (o.mira) puntos(c, o, o.mira, color);
    lista.slice(1).forEach((p, i) => puntos(c, lista[i], p, color));
    c.save();
    c.font = '800 13px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    lista.forEach((p, i) => {
      paso(c, p, color);
      if (lista.length > 1) c.fillText(String(i + 1), p.x, p.y + 1);   // dentro del aro: los números de fuera son los de los fantasmas
    });
    c.restore();
  }
  // el «+» y la «✕» junto al último paso: un círculo con su signo
  function botones(c, o, max, color) {
    const b = AR.puntero.botones(o, max);
    const r = AR.puntero.ASA.boton;
    c.lineWidth = 3;
    for (const k of ['mas', 'quita']) {
      if (!b[k]) continue;
      c.fillStyle = COLOR.panel;
      c.strokeStyle = color;
      circulo(c, b[k].x, b[k].y, r);
      c.fill();
      c.stroke();
      const a = r * 0.5;
      c.save();
      c.translate(b[k].x, b[k].y);
      if (k === 'quita') c.rotate(Math.PI / 4);
      c.beginPath();
      c.moveTo(-a, 0);
      c.lineTo(a, 0);
      c.moveTo(0, -a);
      c.lineTo(0, a);
      c.stroke();
      c.restore();
    }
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
  // las demás naves propias con orden (o a la deriva): su ruta y su orden en tenue, sin fantasmas
  function otras(c, lista, color) {
    c.globalAlpha = 0.35;
    for (const o of lista) {
      ruta(c, o.ruta, color);
      if (o.orden) orden(c, o.orden, color);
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
  // con sus botones (a la deriva, solo la ruta y los fantasmas)
  function plan(c, v, color) {
    const nave = v.naves.find(n => n.id === v.seleccionada && n.viva);
    if (!nave) return;
    otras(c, v.otras || [], color);
    seleccion(c, nave, COLOR.tinta);
    if (!v.orden && !v.suelta) return;
    ruta(c, v.prevision.ruta, color);
    fantasmas(c, nave, v.prevision.fantasmas, color);
    if (!v.orden) return;
    orden(c, v.orden, color);
    botones(c, v.orden, v.maxPasos, color);
  }
  // la familia de un proyectil, para su forma: la del arma que lo disparó (`forma`, en ARMADA.armas)
  const familia = p => p.forma;
  // una estela de bolitas detrás de un proyectil que se apagan y se encogen; `paso` es la separación y `n` cuántas
  function estela(c, p, color, n, paso, radio) {
    const rumbo = Math.atan2(p.vy, p.vx);
    c.fillStyle = color;
    for (let k = 1; k <= n; k++) {
      c.globalAlpha = 0.5 * (1 - k / (n + 1));
      circulo(c, p.x - Math.cos(rumbo) * k * paso, p.y - Math.sin(rumbo) * k * paso, radio * (1 - 0.6 * k / n));
      c.fill();
    }
    c.globalAlpha = 1;
  }
  // un trazo corto de largo `l` que acaba en el proyectil, con su grosor y su color
  function trazo(c, p, l, grosor, color) {
    const rumbo = Math.atan2(p.vy, p.vx);
    c.lineCap = 'round';
    c.lineWidth = grosor;
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(p.x - Math.cos(rumbo) * l, p.y - Math.sin(rumbo) * l);
    c.lineTo(p.x, p.y);
    c.stroke();
    c.lineCap = 'butt';
  }
  // la punta de un misil o un torpedo: un triángulo apuntando hacia donde va, de largo `l` y ancho `w`
  function punta(c, p, l, w, color) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(Math.atan2(p.vy, p.vx));
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(l, 0);
    c.lineTo(-l * 0.5, -w);
    c.lineTo(-l * 0.5, w);
    c.closePath();
    c.fill();
    c.restore();
  }
  // lo que dibuja cada familia: una forma distinta para reconocerla de un vistazo
  const FORMA = {
    gatling: (c, p) => trazo(c, p, 16, 1.5, COLOR.cinetica),
    canon: (c, p) => {
      trazo(c, p, 9, 2.5, COLOR.cinetica);
      c.fillStyle = COLOR.tinta;
      circulo(c, p.x, p.y, 3.5);
      c.fill();
    },
    artilleria: (c, p) => {
      c.globalAlpha = 0.35;
      c.fillStyle = '#000';
      circulo(c, p.x + 5, p.y + 8, 8);   // la sombra: está alto y va lento
      c.fill();
      c.globalAlpha = 1;
      c.fillStyle = COLOR.blindaje;
      c.strokeStyle = COLOR.tinta;
      c.lineWidth = 2;
      circulo(c, p.x, p.y, 7);
      c.fill();
      c.stroke();
    },
    pulsos: (c, p) => {
      trazo(c, p, 12, 5, COLOR.energia);
      trazo(c, p, 12, 2, COLOR.pulso);
    },
    misil: (c, p) => {
      estela(c, p, COLOR.humo, 6, 8, 5);
      punta(c, p, 9, 4, COLOR.explosiva);
    },
    emp: (c, p) => {
      estela(c, p, COLOR.humo, 6, 8, 5);
      c.strokeStyle = COLOR.emp;
      c.lineWidth = 2;
      c.globalAlpha = 0.8;
      circulo(c, p.x, p.y, 13);
      c.stroke();
      c.globalAlpha = 1;
      punta(c, p, 9, 4, COLOR.emp);
    },
    torpedo: (c, p) => {
      estela(c, p, COLOR.humo, 14, 9, 7);
      punta(c, p, 16, 7, COLOR.explosiva);
      c.fillStyle = COLOR.tinta;
      circulo(c, p.x, p.y, 3);
      c.fill();
    },
  };
  // los proyectiles en el aire, cada uno con la forma de su familia (una forma que no se conoce sale como la bala del cañón)
  function proyectiles(c, lista) {
    for (const p of lista) (FORMA[familia(p)] || FORMA.canon)(c, p);
  }
  // la trayectoria prevista de los proyectiles en el aire: una línea discontinua tenue del color de su daño
  function trayectorias(c, lista) {
    c.lineWidth = 1.5;
    c.setLineDash([5, 7]);
    c.globalAlpha = 0.4;
    for (const p of lista.filter(x => x.prevision)) {
      c.strokeStyle = COLOR[p.tipo];
      c.beginPath();
      p.prevision.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
      c.stroke();
    }
    c.setLineDash([]);
    c.globalAlpha = 1;
  }
  // el aviso sobre una nave propia a la que va un proyectil: un aro rojo alrededor
  function avisos(c, naves, ids) {
    c.strokeStyle = COLOR.aviso;
    c.lineWidth = 3;
    c.setLineDash([8, 6]);
    for (const n of naves.filter(x => ids.includes(x.id) && x.viva)) {
      circulo(c, n.x, n.y, n.largo * 1.1);
      c.stroke();
    }
    c.setLineDash([]);
  }
  // una línea de un disparo instantáneo de un punto a otro
  function linea(c, t, grosor, color) {
    c.lineWidth = grosor;
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(t.de.x, t.de.y);
    c.lineTo(t.a.x, t.a.y);
    c.stroke();
  }
  // lo que lleva línea: el haz (gruesa, con brillo), el railgun (fina, con una onda en el blanco) y la trazadora de la defensa puntual
  function lineaDe(c, t) {
    if (t.haz) {
      linea(c, t, 8, COLOR.energia);
      linea(c, t, 3, COLOR.haz);
    } else if (t.railgun) {
      linea(c, t, 2, COLOR[t.tipo]);
    } else if (t.antimisil) {
      linea(c, t, 1.5, COLOR.tinta);
    }
  }
  // el color y el radio del aro donde acaba un disparo: en la nave un aro que crece, en el escudo un destello, un derribo el estallido
  // blanco (más grande), un proyectil perdido un apagado pequeño y el haz sin aro
  function aro(t) {
    if (t.haz) return { color: COLOR.haz, radio: 6 };
    if (t.fin === 'derribado') return { color: COLOR.tinta, radio: 6 + 26 * t.edad };
    if (t.fin === 'perdido') return { color: COLOR.humo, radio: 3 + 8 * t.edad };
    if (t.fin === 'escudo') return { color: COLOR.energia, radio: 4 + 22 * t.edad };
    return { color: COLOR[t.tipo], radio: t.railgun ? 6 + 30 * t.edad : 6 + 14 * t.edad };
  }
  // los fines de disparo recientes: la línea de lo instantáneo (haz, railgun, trazadora antimisil) y, donde acaba, su aro o estallido
  function trazas(c, lista) {
    for (const t of lista) {
      c.globalAlpha = Math.max(0, 1 - t.edad);
      lineaDe(c, t);
      const r = aro(t);
      c.lineWidth = 3;
      c.strokeStyle = r.color;
      circulo(c, t.a.x, t.a.y, r.radio);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  // pinta una vista entera: { mapa, naves, proyectiles, avisan, arcos, seleccionada, orden, prevision, suelta, maxPasos, otras, blanco, trazas } (al planificar, los arcos son
  // solo los de la seleccionada)
  function dibuja(c, v) {
    const vivas = v.naves.filter(n => n.viva);
    fondo(c, v.mapa);
    if (v.arcos) vivas.filter(n => n.id === v.seleccionada).forEach(n => arcos(c, n, COLOR[n.bando]));
    plan(c, v, COLOR.jugador);
    trayectorias(c, v.proyectiles || []);
    avisos(c, v.naves, v.avisan || []);
    mira(c, v, COLOR.cinetica);
    for (const n of vivas) {
      escudo(c, n, COLOR[n.bando]);
      casco(c, n, COLOR[n.bando], false);
      barras(c, n, COLOR[n.bando]);
    }
    proyectiles(c, v.proyectiles || []);
    trazas(c, v.trazas || []);
  }
  return { dibuja, COLOR };
})();

;
// Fans of Armada · adaptador · PANTALLA: lo que va encima del lienzo en HTML: la cabecera con el turno y la fase, el botón de confirmar,
// el del modo de viaje de la orden, la lista de la escuadra (con la marca de orden de cada nave, para seleccionarla), la barra de la nave
// seleccionada (frenar, borrar la orden, no disparar), la leyenda de los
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

  // alBarra = { frena, suelta, fuego }: lo que hace cada botón de la barra de la nave
  function monta(contenedor, alConfirmar, alViajar, alBarra) {
    const cabeza = el('header', 'ar-cabeza');
    piezas.turno = el('span', 'ar-turno');
    piezas.fase = el('span', 'ar-fase');
    piezas.confirmar = boton(T.confirmar, alConfirmar);
    piezas.viaje = boton(T.viaje.rapido, alViajar);
    piezas.viaje.classList.add('ar-secundario');
    piezas.progreso = el('i', 'ar-progreso');
    cabeza.append(el('b', 'ar-titulo', T.titulo), piezas.turno, piezas.fase, piezas.viaje, piezas.confirmar, piezas.progreso);
    piezas.escuadra = el('aside', 'ar-escuadra');
    piezas.barra = el('nav', 'ar-barra');
    piezas.frena = boton(T.barra.frena, alBarra.frena);
    piezas.suelta = boton(T.barra.suelta, alBarra.suelta);
    piezas.fuego = boton(T.barra.noDisparar, alBarra.fuego);
    piezas.barra.append(piezas.frena, piezas.suelta, piezas.fuego);
    piezas.barra.querySelectorAll('button').forEach(b => b.classList.add('ar-secundario'));
    piezas.barra.hidden = true;
    piezas.panel = el('section', 'ar-panel');
    piezas.panel.hidden = true;
    contenedor.append(cabeza, piezas.escuadra, leyenda(), piezas.barra, piezas.panel);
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
      if (n.viva && !n.fuego) b.append(el('small', 'ar-callada', T.noDispara));
      return b;
    });
    piezas.escuadra.replaceChildren(...filas);
  }

  // la barra de la nave seleccionada: nave = { orden, suelta, fuego } (orden: si tiene orden; suelta: si va a la deriva; fuego: si
  // dispara), o null para esconderla. Frenar y borrar la orden se apagan si ya no hay nada que quitar; «no disparar» queda pulsado
  // mientras la nave no dispara
  function barra(nave) {
    piezas.barra.hidden = !nave;
    if (!nave) return;
    piezas.frena.disabled = !nave.orden && !nave.suelta;
    piezas.suelta.disabled = !nave.orden;
    piezas.fuego.setAttribute('aria-pressed', String(!nave.fuego));
    piezas.fuego.classList.toggle('ar-pulsado', !nave.fuego);
  }
  // la cabecera: el número de turno, la frase de la fase (con sus datos, si los lleva) y si se puede confirmar
  function estado(n, fase, datos, puedeConfirmar) {
    piezas.turno.textContent = tr(T.turno, { n });
    piezas.fase.textContent = tr(T.fases[fase], datos);
    piezas.confirmar.disabled = !puedeConfirmar;
    progreso(0);
    viaje(null);
    barra(null);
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
  return { monta, estado, viaje, escuadra, barra, progreso, elige, fin, cerrado };
})();

;
// Fans of Armada · adaptador · ANIMACIÓN: reproduce en pantalla la ejecución de un turno ya calculado (sus cuadros y sucesos). Es el único
// sitio con reloj de verdad: el dominio no lo necesita. La parte que elige qué pintar en cada instante es pura y recibe el avance.
'use strict';
AR.animacion = (() => {
  const VIDA_TRAZA = 0.5;   // segundos de turno que se ve un disparo
  const VIDA_HAZ = 0.25;    // lo que tarda en apagarse un haz tras su último suceso: mientras llegan sucesos de haz, la línea se sostiene
  const DERRIBO = 0.65;
  // el radio del escudo de una nave en pantalla (los arcos del escudo y donde acaba un disparo que para): el que traiga su foto o, si no,
  // 0,75 de su largo
  const radioEscudo = n => n.radioEscudo || n.largo * 0.75;
  const PARADOS = ['impacto', 'choque', 'derribado', 'perdido'];
  // de dónde sale el disparo de una torre: su anclaje sobre la nave (`pos`, en fracción del largo, girado con la nave) o, sin él, el centro
  function boca(nave, torre) {
    const t = nave && nave.torres && nave.torres[torre];
    if (!t || !t.pos) return nave;
    const r = nave.orientacion * Math.PI / 180;
    const x = t.pos[0] * nave.largo;
    const y = t.pos[1] * nave.largo;
    return { x: nave.x + x * Math.cos(r) - y * Math.sin(r), y: nave.y + x * Math.sin(r) + y * Math.cos(r) };
  }

  // el punto donde acaba un disparo: uno que el escudo para entero, en el borde del escudo (del lado del que dispara); el resto, en la
  // nave. Un misil derribado sin punto en su suceso, a media distancia
  function finDe(s, de, a) {
    if (s.suceso === 'derribado') return s.punto || { x: de.x + (a.x - de.x) * DERRIBO, y: de.y + (a.y - de.y) * DERRIBO };
    const q = s.quitado;
    if (!q || !(q.escudo > 0) || q.blindaje + q.casco > 0) return a;
    const d = Math.hypot(de.x - a.x, de.y - a.y) || 1;
    const r = radioEscudo(a);
    return { x: a.x + (de.x - a.x) * r / d, y: a.y + (de.y - a.y) * r / d };
  }
  // un derribo con su punto y la nave que lo hizo: el estallido en el punto y una trazadora corta desde esa nave; sin ellos, como antes
  function derribo(s, edad, donde) {
    const por = donde(s.por);
    if (s.punto && por) return { de: por, a: s.punto, tipo: s.tipo, edad, fin: 'derribado', antimisil: true };
    const de = donde(s.de);
    return { de, a: finDe(s, de, donde(s.a)), tipo: s.tipo, edad, fin: 'derribado' };
  }
  // una traza de un disparo que acaba: en la nave o en su escudo (la línea solo la lleva el impacto instantáneo: el railgun)
  function golpe(s, edad, donde) {
    const de = s.instantaneo ? boca(donde(s.de), s.torre) : donde(s.de);
    const blanco = donde(s.a);
    const a = finDe(s, de, blanco);
    const t = { de, a, tipo: s.tipo, edad, fin: a === blanco ? 'nave' : 'escudo' };
    if (s.instantaneo) t.railgun = true;
    return t;
  }
  function traza(s, edad, donde) {
    if (s.suceso === 'choque') return { de: s.punto, a: s.punto, tipo: 'explosiva', edad };
    if (s.suceso === 'derribado') return derribo(s, edad, donde);
    if (s.suceso === 'perdido') return { de: s.punto, a: s.punto, tipo: s.tipo, edad, fin: 'perdido' };
    return golpe(s, edad, donde);
  }
  // los haces encendidos en el instante t: uno por torre (la que tiene un suceso de haz en los últimos VIDA_HAZ segundos), de su torre al
  // blanco o al borde de su escudo si solo quitó escudo
  function haces(sucesos, donde, t) {
    const vivos = new Map();
    for (const s of sucesos) {
      if (s.suceso === 'haz' && s.t <= t && t - s.t < VIDA_HAZ) vivos.set(`${s.de}:${s.torre}`, s);
    }
    return [...vivos.values()].map(s => {
      const de = boca(donde(s.de), s.torre);
      const blanco = donde(s.a);
      const a = finDe(s, de, blanco);
      return { de, a, tipo: s.tipo, edad: (t - s.t) / VIDA_HAZ, fin: a === blanco ? 'nave' : 'escudo', haz: true };
    });
  }
  // los disparos recientes en el instante t, con los puntos entre los que van en ese cuadro y cómo acaban (`fin`: 'nave', 'escudo',
  // 'derribado' o 'perdido'); `haz` y `railgun` marcan lo que lleva línea; los choques, como un aro en su punto
  function trazas(sucesos, cuadro, t) {
    const donde = id => cuadro.find(n => n.id === id);
    const recientes = sucesos.filter(s => PARADOS.includes(s.suceso) && s.t <= t && t - s.t < VIDA_TRAZA);
    return [...recientes.map(s => traza(s, (t - s.t) / VIDA_TRAZA, donde)), ...haces(sucesos, donde, t)];
  }
  // lo que se pinta cuando el turno va por la fracción f (de 0 a 1), con ese avance para la barra de progreso y los proyectiles que vuelan
  // en ese cuadro
  function vistaEn(resultado, turno, mapa, f) {
    const ultimo = resultado.cuadros.length - 1;
    const i = Math.max(0, Math.min(ultimo, Math.floor(f * resultado.cuadros.length)));
    const cuadro = resultado.cuadros[i];
    const vuelos = resultado.vuelos || [];
    return { mapa, naves: cuadro, proyectiles: vuelos[Math.min(i, vuelos.length - 1)] || [], trazas: trazas(resultado.sucesos, cuadro, i * turno.paso), avance: f };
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
  return { reproduce, vistaEn, radioEscudo, boca };
})();

;
// Fans of Armada · PRINCIPAL: la composición. Crea los casos de uso con las cifras y los une con el lienzo, el puntero, el teclado y la
// pantalla. Lleva las fases del juguete: elegir la escuadra, planificar (seleccionar nave, dar la orden, arrastrar sus pasos por sus asas,
// añadir o quitar pasos, la barra de la nave y marcar el blanco), ver la ejecución animada y vuelta a planificar o final.
'use strict';
NUCLEO.alCargar(() => {
  const lienzo = document.getElementById('cv');
  const c = lienzo.getContext('2d');
  const casos = AR.creaCasos(ARMADA);
  const REPRODUCCION = 4000;   // lo que dura en pantalla la ejecución de un turno, en milisegundos
  const ARRASTRE = 25;         // a partir de cuántas unidades de mapa un arrastre elige el ángulo
  let fase = 'elige';
  let agarre = null;           // lo que se está arrastrando: { tipo: 'giro' | 'sitio' | 'mapa', indice, ancla } (indice: el paso; ancla: dónde se pulsó)

  function quitaCarga() {
    const carga = document.getElementById('carga');
    if (carga) carga.remove();
    NUCLEO.listo();   // la splash de core espera a esto para irse
  }
  // qué frase toca mientras se planifica, según lo que tarde la orden en cumplirse
  function frasePlan(v) {
    const p = v.prevision;
    if (v.suelta) return { fase: 'deriva' };
    if (!v.orden || p.turnos === 0) return { fase: 'plan' };
    if (p.turnos === null) return { fase: 'muyLejos', datos: { t: ARMADA.movimiento.previstos } };
    if (p.turnos === 1) return { fase: 'ya' };
    return { fase: v.tarda ? 'lejos' : 'cerca', datos: { t: p.turnos } };
  }
  function pintaPlan() {
    const v = casos.vista().valor;
    const frase = frasePlan(v);
    AR.pintar.dibuja(c, { mapa: ARMADA.mapa, naves: v.naves, arcos: true, seleccionada: v.seleccionada, orden: v.orden, prevision: v.prevision,
      otras: v.otras, blanco: v.blanco, suelta: v.suelta, maxPasos: ARMADA.ruta.pasos, proyectiles: v.proyectiles, avisan: v.avisan });
    AR.pantalla.estado(v.turno, frase.fase, frase.datos, true);
    AR.pantalla.viaje(v.orden ? v.orden.modo : null);
    const nave = v.escuadra.find(n => n.id === v.seleccionada);
    AR.pantalla.barra({ orden: !!v.orden, suelta: v.suelta, fuego: nave.fuego });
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
  // la barra de la nave seleccionada: frenar, borrar la orden (a la deriva) y no disparar (o volver a disparar)
  function enPlan(hacer) {
    if (fase === 'plan' && hacer().ok) pintaPlan();
  }
  const BARRA = {
    frena: () => enPlan(() => casos.frena()),
    suelta: () => enPlan(() => casos.suelta()),
    fuego: () => enPlan(() => {
      const v = casos.vista().valor;
      return casos.fuego(!v.escuadra.find(n => n.id === v.seleccionada).fuego);
    }),
  };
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
  // pulsar: sobre el «+» o la «✕» se añade o quita un paso; sobre un asa de un paso se agarra; sobre un enemigo, la seleccionada le da prioridad de fuego (o se la quita si ya la
  // tenía); sobre una nave propia, se selecciona; en el
  // mapa, una orden nueva en ese sitio (la nave conserva el ángulo que tiene ahora)
  function pulsa(ev) {
    if (fase !== 'plan') return;
    const p = alMapa(ev);
    const v = casos.vista().valor;
    const que = AR.puntero.queAgarra(p, { ...v, maxPasos: ARMADA.ruta.pasos });
    if (que.tipo === 'nave') return selecciona(que.id);
    if (que.tipo === 'mas') return enPlan(() => casos.anadePaso());
    if (que.tipo === 'quita') return enPlan(() => casos.quitaPaso());
    if (que.tipo === 'enemigo') casos.apunta(v.blanco === que.id ? null : que.id);
    else agarre = { tipo: que.tipo, indice: que.indice, ancla: p };
    if (que.tipo === 'mapa') casos.planifica(p);
    pintaPlan();
  }
  // lo que hace cada arrastre con la orden, según lo agarrado (el giro y el sitio, del paso agarrado)
  const ARRASTRES = {
    giro: (p, orden) => casos.gira(agarre.indice, AR.geo.rumbo(AR.puntero.pasos(orden)[agarre.indice], p)),
    sitio: p => casos.mueve(p, agarre.indice),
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

  AR.pantalla.monta(document.getElementById('ar-ui'), confirma, cambiaViaje, BARRA);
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
