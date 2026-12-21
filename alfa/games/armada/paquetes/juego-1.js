// Fans Of · paquete games/armada/paquetes/juego-1.js (construir, ADR 276): 30 archivos; la tabla de líneas va en games/armada/paquetes/juego-1.js.lineas.json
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
  chatarra: 'Chatarra: {n}',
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
    titulo: 'ESCARAMUZA',
    texto: 'Elige de 1 a {n} naves para ti y para el enemigo, y pulsa cada nave de la lista para cambiar su capitán y cada hueco para cambiar su módulo; si no eliges las del enemigo, sacará las mismas que tú. Pulsa una nave tuya, o su fila en la lista, para mandarla; el tabulador salta a la siguiente. Pulsa en el mapa para decir adónde va y arrastra para elegir hacia dónde mira. Después puedes arrastrar la orden por el aro para moverla o por la punta para girarla, y pulsar sobre un enemigo para darle prioridad de fuego. Con el botón de viaje eliges entre llegar cuanto antes, no girar por el camino o, si has marcado un blanco, enseñarle siempre el mismo lado: lo eliges girando la punta. Con el «+» junto al último paso añades otro más allá, hasta 3: la nave pasa por ellos sin pararse; la «✕» quita el último. En la barra de abajo puedes frenar, borrar la orden para que siga a la deriva, dejar de disparar, encender o apagar cada lado del escudo (la mitad de la energía de uno apagado pasa a los demás), usar la habilidad del capitán o meter la nave en formación: la orden que des a una nave en formación vale para todas. Verás cómo quedará la nave seleccionada al final de cada turno, y las órdenes se mantienen hasta que las cambies. Al confirmar, los dos bandos se mueven a la vez durante {s} segundos y cada torre dispara sola si tiene un enemigo en su arco. Lo que llega al casco avería también el módulo de ese lado: roto, pierde su mejora y sale tachado bajo la nave; un EMP lo apaga un turno.',
    corto: 'Elige de 1 a {n} naves para ti y para el enemigo. Pulsa una nave de la lista para cambiar su capitán, y sus huecos para cambiar sus módulos.',
    ayuda: 'CÓMO SE JUEGA',
    quitar: 'QUITAR LA ÚLTIMA',
    tuya: 'TU ESCUADRA',
    enemiga: 'EL ENEMIGO',
    igual: 'Si no eliges, saca las mismas que tú',
    sinCapitan: 'sin capitán',
    hueco: 'vacío',
    empezar: 'EMPEZAR',
    vacia: 'Añade de 1 a {n} naves',
  },
  // la marca de orden de cada nave en la lista de la escuadra
  marca: { nueva: 'orden nueva', anterior: 'orden anterior', sin: 'sin orden' },
  caida: 'caída',
  noDispara: 'no dispara',
  habilidad: 'capitán',
  enFormacion: 'en formación',
  // la barra de la nave seleccionada
  barra: {
    frena: 'FRENAR', suelta: 'BORRAR ORDEN', noDisparar: 'NO DISPARAR',
    // el escudo: cuántos de sus cuatro sectores van encendidos; abre el mini menú de los sectores
    escudo: 'ESCUDO {n}/4',
    // el mini menú del escudo: cada sector con su carga en puntos, o apagado; en medio, la nave
    sectores: { proa: 'PROA', estribor: 'ESTRIBOR', popa: 'POPA', babor: 'BABOR', nave: 'NAVE', encendido: '{s} {n}', apagado: '{s} APAGADO' },
    // la habilidad del capitán: su nombre y, si está recargando, los turnos que le faltan
    capitan: 'CAPITÁN: {h}', capitanEspera: 'CAPITÁN: {h} ({n})',
    formacion: 'EN FORMACIÓN',
  },
  final: {
    jugador: { titulo: 'VICTORIA', texto: 'Has destruido la escuadra enemiga.' },
    enemigo: { titulo: 'DERROTA', texto: 'Han destruido tu escuadra.' },
    empate: { titulo: 'EMPATE', texto: 'Las dos escuadras han caído a la vez.' },
  },
  repetir: 'OTRA PARTIDA',
  // la pantalla de inicio y la campaña (un escenario por id de ARMADA.campana: su cartel de inicio y sus finales)
  inicio: { texto: 'Elige cómo quieres jugar: una escaramuza con las naves que quieras o la campaña, que empieza con una sola nave.', escaramuza: 'ESCARAMUZA', campana: 'CAMPAÑA' },
  campana: {
    pecio: {
      titulo: 'PECIO EN EL CINTURÓN',
      texto: 'Una corbeta se quedó a la deriva en el cinturón de asteroides. Lleva tu nave junto al pecio (el aro dorado) y aguanta allí {t} turnos seguidos. Los asteroides tapan los disparos de los dos bandos. En el turno {r} llegan refuerzos enemigos.',
      jugador: { titulo: 'PECIO RECUPERADO', texto: 'Has recuperado la corbeta: se une a tu flota. Chatarra recogida: {c}.' },
      enemigo: { titulo: 'DERROTA', texto: 'Han destruido tu escuadra antes de recuperar el pecio.' },
      objetivo: 'Pecio: {n}/{t}',
    },
    anillo: {
      titulo: 'EMBOSCADA EN EL ANILLO',
      texto: 'Un acorazado averiado te espera al otro lado del anillo de la luna. Cruza el anillo, llega a la salida (el aro dorado) y aguanta allí {t} turnos seguidos. Te esperan delante, y en el turno {r} llegan más por detrás.',
      jugador: { titulo: 'ANILLO CRUZADO', texto: 'Has llegado a la salida: el acorazado se une a tu flota. Chatarra recogida: {c}.' },
      enemigo: { titulo: 'DERROTA', texto: 'Han destruido tu escuadra antes de cruzar el anillo.' },
      objetivo: 'Salida: {n}/{t}',
    },
    convoy: {
      titulo: 'ESCOLTA DEL CONVOY',
      texto: 'Un carguero aliado (en verde) cruza el sistema por su ruta y no recibe tus órdenes. Escóltalo hasta la estación de salto (el aro dorado): tarda unos 6 turnos y tiene que llegar vivo. En el turno {r} llegan más enemigos por arriba. Al llegar, la nave taller que lleva se une a tu flota.',
      jugador: { titulo: 'CONVOY A SALVO', texto: 'El carguero ha llegado: su nave taller se une a tu flota y reparará el blindaje de tus naves cercanas en combate. Chatarra recogida: {c}.' },
      enemigo: { titulo: 'DERROTA', texto: 'Han destruido el convoy o tu escuadra antes de llegar.' },
      objetivo: 'Convoy: {n}/{t}',
    },
    estacion: {
      titulo: 'ESTACIÓN DE LA ÓRBITA',
      texto: 'El jefe del sistema: una estación que no se mueve, con mucho casco y torres hacia todos lados. Húndela antes de que acabe el turno {l}. Cada {a} turnos su fuego de apoyo marca una zona roja sobre tu nave más cercana a ella: a mitad del turno golpea a todo lo que siga dentro. Sus escoltas van entrando.',
      jugador: { titulo: 'ESTACIÓN HUNDIDA', texto: 'Has hundido la estación de la órbita. En el astillero puedes darle un hueco de más a una de tus naves. Chatarra recogida: {c}.' },
      enemigo: { titulo: 'DERROTA', texto: 'La estación sigue en pie: han destruido tu escuadra o se ha acabado el tiempo.' },
      objetivo: 'Estación: {n}/{t}',
    },
  },
  objetivo: 'Objetivo: {n}/{t}',
  repite: 'No pierdes la campaña: repites este escenario con tu flota, y las naves caídas vuelven a media vida. La chatarra de este combate no cuenta.',
  quedan: 'quedan {n} turnos', queda: 'queda 1 turno',
  // el mapa del primer sistema solar de la campaña (ARMADA.sistema)
  sistema: {
    titulo: 'PRIMER SISTEMA',
    texto: 'Cada escenario que ganes suma una nave a tu flota, hasta 4. La campaña empieza con una sola fragata.',
    espera: 'El siguiente escenario aún no está listo. Puedes empezar una campaña nueva.',
    acabado: 'Has superado el sistema entero.',
    // el cartel al acabar el sistema (tras el astillero del jefe)
    final: { titulo: 'SISTEMA SUPERADO', texto: 'Has reclutado tu flota y hundido la estación de la órbita: el primer sistema es tuyo. Los siguientes sistemas llegarán más adelante: tu flota, con sus huecos de más, queda guardada para ellos. CAMPAÑA NUEVA la cambia por la de partida.' },
    flota: 'Naves en tu flota: {n} · Chatarra: {c}',
    nodos: { pecio: 'Pecio en el cinturón', anillo: 'Emboscada en el anillo', convoy: 'Escolta del convoy', estacion: 'Estación de la órbita' },
    estado: { superado: 'Superado', siguiente: 'Siguiente', cerrado: 'Cerrado' },
    pronto: 'Próximamente',
    jugar: 'JUGAR', nueva: 'CAMPAÑA NUEVA', volver: 'VOLVER',
  },
  // el astillero tras un escenario de campaña
  astillero: {
    titulo: 'ASTILLERO', ir: 'ASTILLERO', salir: 'GUARDAR Y SALIR',
    texto: 'Repara tus naves con chatarra (1 por punto) y monta módulos de la oferta: pulsa antes el hueco donde va. Lo que no gastes se guarda para el siguiente escenario.',
    amplia: 'AMPLIAR (+1 HUECO)', premio: 'Premio del jefe: puedes darle {n} huecos de más a tus naves. Pulsa AMPLIAR en la que quieras.', premioUno: 'Premio del jefe: puedes darle un hueco de más a una nave. Pulsa AMPLIAR en la que quieras.',
    casco: 'REPARAR CASCO ({n})', blindaje: 'REPARAR BLINDAJE ({n})', entera: 'Sin daños', oferta: 'OFERTA', modulo: '{m} · {p}', vendido: '{m} · VENDIDO',
  },
  soloDesarrollo: 'Prototipo en desarrollo: todavía no está abierto.',
  verTodo: 'VER TODO',   // el botón que, con la vista acercada, vuelve al mapa entero
};

;
// Fans of Armada · TEXTOS del LABORATORIO (datos, tarea 903): las frases del montaje, del tiempo y del inspector. Todo en español; el
// inglés, en idioma/en-laboratorio.js.
'use strict';
AR.TEXTOS.laboratorio = {
  entrada: 'LABORATORIO',
  titulo: 'LABORATORIO',
  ayuda: 'Elige una nave de la lista, pulsa en el mapa para ponerla y arrastra para girarla. Cambia su casco, su facción, su capitán, sus módulos y el arma de cada torre. Las dianas ni se mueven ni disparan. Se juega con las reglas de la partida.',
  anade: { jugador: '+ NUESTRA', enemigo: '+ ENEMIGA', diana: '+ DIANA' },
  empezar: 'EMPEZAR',
  montaje: 'MONTAJE',
  salir: 'SALIR',
  quitar: 'QUITAR NAVE',
  fila: '{n} · {c}',
  filaDiana: '{n} · {c} · diana',
  campos: { bando: 'Bando', casco: 'Casco', faccion: 'Facción', capitan: 'Capitán', hueco: 'Hueco {n}', torre: 'Torre {n}', diana: 'Diana' },
  bandos: { jugador: 'Nuestra', enemigo: 'Enemiga' },
  deSerie: 'De serie',
  sinCapitan: 'Sin capitán',
  vacio: 'Vacío',
  facciones: { animales: 'Animales', nomuertos: 'No-Muertos', streamers: 'Streamers', heroes: 'Héroes', ciber: 'Ciber', memes: 'Memes', gamer: 'Gamers', olvidados: 'Olvidados', pop: 'Pop' },
  // por qué no se puede empezar con este montaje (los errores de AR.laboratorio.combate)
  errores: { 'falta-bando': 'Pon al menos una nave de cada bando', 'sin-piezas': 'Pon al menos una nave de cada bando', otro: 'Este montaje no vale: {e}' },
  tiempo: { pausa: 'PAUSA', sigue: 'SEGUIR', atras: 'CUADRO ATRÁS', paso: 'CUADRO', repetir: 'REPETIR TURNO', reiniciar: 'REINICIAR', trampas: 'TRAMPAS' },
  duplicar: 'DUPLICAR',
  vaciar: 'VACIAR',
  limpia: 'VISTA LIMPIA',
  // los montajes hechos (AR.montajes.IDS)
  hecho: 'Montaje hecho',
  elegirHecho: 'Elige uno…',
  hechos: {
    escudo: 'Armas contra escudo reforzado', blindaje: 'Armas contra blindaje reforzado', antimisiles: 'Misiles contra antimisiles', emp: 'Misil + EMP contra antimisiles',
    escuadras: '4 corbetas contra 1 acorazado', apoyo: '2 fragatas contra 2 corbetas y taller', armas: 'Todas las armas', modelos: 'Todos los modelos',
  },
  // las trampas de cada bando y quién lo manda
  trampas: {
    titulo: 'TRAMPAS', jugador: 'NUESTRAS', enemigo: 'ENEMIGAS', escudo: 'ESCUDO INFINITO', invencible: 'INVENCIBLES', recarga: 'RECARGA INSTANTÁNEA',
    piloto: 'PILOTO AUTOMÁTICO', ia: 'IA',
  },
  pestanas: { nave: 'NAVE', golpes: 'GOLPES' },
  // el registro de golpes del turno (AR.registro)
  golpes: {
    nada: 'Aún no hay golpes en este turno',
    sinTurno: 'Confirma un turno para ver sus golpes',
    golpe: '{t} s · {de} → {a} · {arma} ×{n} · {s}',
    apoyo: 'Fuego de apoyo',
    quitado: 'Escudo −{e} · Blindaje −{b} · Casco −{c}',
    choque: '{t} s · Choque {a} ↔ {b} ×{n}',
    deNave: '{id}: escudo −{e} · blindaje −{b} · casco −{c}',
    derribo: '{t} s · {por} derriba {n} de {de} ({arma})',
    emp: 'EMP',
    cae: 'CAE',
    total: 'Total del turno: escudo −{e} · blindaje −{b} · casco −{c}',
  },
  inspector: {
    nada: 'Toca una nave para ver sus números',
    titulo: '{c} · {id}',
    diana: 'DIANA',
    hundida: 'HUNDIDA',
    escudo: 'ESCUDO',
    sector: '{s}: {c}/{t}',
    apagado: '{s}: apagado',
    blindaje: 'Blindaje: {v}/{m}',
    casco: 'Casco: {v}/{m}',
    modulos: 'MÓDULOS',
    sinModulos: 'Sin módulos',
    modulo: '{m} ({s}): {v}/{t}',
    estados: { roto: 'ROTO', aturdido: 'ATURDIDO' },
    torres: 'TORRES',
    lista: '{a}: lista',
    recarga: '{a}: recarga {s} s',
    antimisiles: 'Antimisiles: {c}/{m}',
    capitan: 'Capitán: {h}',
    capitanEspera: 'Capitán: {h} (en {n} turnos)',
    capitanPedida: 'Capitán: {h} (actuando)',
    sinCapitan: 'Sin capitán',
    acerca: 'ACERCAR',
  },
};
// la frase de la cabecera mientras se monta
AR.TEXTOS.fases.monta = 'Laboratorio: pulsa en el mapa para poner la nave elegida y arrastra para girarla';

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
  // si el segmento de a a b pasa por alguno de los círculos ({ x, y, r }; los asteroides): corta la línea de tiro. Un círculo que tiene
  // dentro a uno de los dos extremos no tapa (una nave metida en un asteroide ve y se la ve)
  tapa(a, b, circulos) {
    return AR.geo.roca(a, b, circulos) !== null;
  },
  // la primera fracción (de 0 a 1) del segmento de a a b en que entra en uno de los círculos que no tienen dentro a ninguno de los dos
  // extremos, o null si no entra en ninguno
  roca(a, b, circulos) {
    const fuera = circulos.filter(c => AR.geo.dist(a, c) > c.r && AR.geo.dist(b, c) > c.r);
    const s = fuera.map(c => AR.geo.entrada(a, b, c, c.r)).filter(x => x !== null);
    return s.length ? Math.min(...s) : null;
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
// el tiempo; el blindaje y el casco son de toda la nave y no se recuperan solos (el blindaje lo repara en combate una nave taller). Un impacto atraviesa las capas en orden (escudo,
// blindaje, casco) y en cada una rinde según el multiplicador de su tipo de daño; lo que una capa no para sigue hacia la siguiente en la
// misma proporción. Un escudo con carga deja pasar de largo, sin gastarse, solo la parte `atraviesa` de su tipo (lo cinético, frenado) o,
// si el golpe la trae (el railgun), la suya. Un sector se puede bloquear unos segundos (EMP): mientras tanto no recarga. Al planificar
// se puede apagar un sector: solo la parte `traspaso` (de 0 a 1) de su carga propia y de su máximo pasa, a partes iguales, a los que
// siguen encendidos (con 1, la reserva entera se concentra; con 0,5, 1 1 1 1 → 2,5 0 0 0, y 0 1 1 1 → 1,5 0 0 0). Al encenderlo arranca vacío y recibe lo que les
// sobra a los otros con su tope nuevo. Siempre queda al menos uno encendido (ADR del escudo por sectores).
'use strict';
AR.CAPAS = ['escudo', 'blindaje', 'casco'];
AR.SECTORES = ['proa', 'estribor', 'popa', 'babor'];
AR.OPUESTO = { proa: 'popa', popa: 'proa', estribor: 'babor', babor: 'estribor' };
AR.Defensas = class Defensas {
  #escudo;
  #calma;   // segundos desde el último golpe en cada sector
  #bloqueo = { proa: 0, estribor: 0, popa: 0, babor: 0 };   // segundos que le quedan a cada sector sin poder recargar
  #resto;
  #max;
  #tope;   // el máximo de cada sector: la reserva repartida entre los encendidos (0 en los apagados)
  #encendido = { proa: true, estribor: true, popa: true, babor: true };
  #mult;

  constructor(max, mult) {
    this.#max = { ...max };
    this.#escudo = { proa: max.escudo, estribor: max.escudo, popa: max.escudo, babor: max.escudo };
    this.#tope = { proa: max.escudo, estribor: max.escudo, popa: max.escudo, babor: max.escudo };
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
  // la carga que le queda a un sector (0 si no existe)
  carga(sector) { return this.#escudo[sector] ?? 0; }
  // los sectores apagados, en el orden de AR.SECTORES
  get apagados() { return AR.SECTORES.filter(s => !this.#encendido[s]); }
  // una foto para pintar: lo que queda, los máximos de la nave, el tope de cada sector y los sectores apagados
  estado() {
    return { escudo: { ...this.#escudo }, blindaje: this.#resto.blindaje, casco: this.#resto.casco, max: { ...this.#max }, tope: { ...this.#tope }, apagados: this.apagados };
  }

  // enciende (si = true) o apaga un sector; traspaso = ARMADA.escudo.traspaso, la parte de la carga y del máximo de un sector apagado
  // que pasa a los encendidos (el resto se pierde). Al apagarlo, esa parte de su carga se reparte a partes iguales entre los que siguen
  // encendidos; al encenderlo, arranca vacío y recibe lo que les sobra a los demás con el tope nuevo. Pedir lo que ya está no cambia nada.
  // Resultado: los sectores apagados, o 'sector-desconocido' / 'traspaso-invalido' / 'sin-sectores' (apagar el último encendido)
  enciende(sector, si, traspaso) {
    if (!Object.hasOwn(this.#escudo, sector)) return AR.error('sector-desconocido', { sector });
    if (!(traspaso >= 0 && traspaso <= 1)) return AR.error('traspaso-invalido', { traspaso });
    if (this.#encendido[sector] === Boolean(si)) return AR.ok(this.apagados);
    const otros = AR.SECTORES.filter(s => s !== sector && this.#encendido[s]);
    if (!si && otros.length === 0) return AR.error('sin-sectores', { sector });
    this.#encendido[sector] = Boolean(si);
    this.#retopa(traspaso);
    if (si) this.#llenaDesde(sector, otros);
    else this.#vaciaEn(sector, otros, traspaso);
    return AR.ok(this.apagados);
  }
  // pone los sectores apagados que se piden (los demás, encendidos): primero enciende y luego apaga.
  // Resultado: como enciende, o 'sectores-invalidos' (una lista que no sea de sectores, o con los cuatro)
  apaga(lista, traspaso) {
    const valida = Array.isArray(lista) && lista.every(s => AR.SECTORES.includes(s)) && AR.SECTORES.some(s => !lista.includes(s));
    if (!valida) return AR.error('sectores-invalidos', { lista });
    if (!(traspaso >= 0 && traspaso <= 1)) return AR.error('traspaso-invalido', { traspaso });
    for (const s of AR.SECTORES.filter(x => !lista.includes(x))) this.enciende(s, true, traspaso);
    for (const s of lista) this.enciende(s, false, traspaso);
    return AR.ok(this.apagados);
  }
  // el tope de cada sector encendido: el máximo de un sector más la parte `traspaso` del de los apagados, repartida entre los encendidos
  #retopa(traspaso) {
    const n = AR.SECTORES.filter(s => this.#encendido[s]).length;
    const extra = traspaso * (AR.SECTORES.length - n) / n;
    for (const s of AR.SECTORES) this.#tope[s] = this.#encendido[s] ? this.#max.escudo * (1 + extra) : 0;
  }
  // el sector apagado reparte a partes iguales entre los encendidos la parte `traspaso` de su carga propia (hasta el máximo de un sector)
  // y entera la que le habían pasado otros apagados antes (lo que pasa de ese máximo): así apagar varios da lo mismo en cualquier orden,
  // y cada sector solo pierde una vez. El resto se pierde
  #vaciaEn(sector, otros, traspaso) {
    const c = this.#escudo[sector];
    const propia = Math.min(c, this.#max.escudo);
    const parte = (propia * traspaso + (c - propia)) / otros.length;
    this.#escudo[sector] = 0;
    for (const s of otros) this.#escudo[s] = Math.min(this.#tope[s], this.#escudo[s] + parte);
  }
  // el sector encendido recibe lo que les sobra a los demás por encima de su tope nuevo
  #llenaDesde(sector, otros) {
    let sobra = 0;
    for (const s of otros) {
      sobra += Math.max(0, this.#escudo[s] - this.#tope[s]);
      this.#escudo[s] = Math.min(this.#escudo[s], this.#tope[s]);
    }
    this.#escudo[sector] = Math.min(this.#tope[sector], sobra);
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

  // cambian los máximos de la nave (un módulo que se apaga o vuelve; max = { escudo, blindaje, casco }): el tope de cada sector cambia en la
  // misma proporción y conserva su fracción de carga (y los sectores apagados); el blindaje y el casco que quedan no pasan del máximo nuevo
  // ni crecen si sube. Resultado: los máximos, o 'defensas-invalidas'
  ajusta(max) {
    const validas = AR.CAPAS.every(c => Number.isFinite(max[c]) && max[c] >= 0);
    if (!validas || !(max.casco > 0)) return AR.error('defensas-invalidas', { ...max });
    for (const s of AR.SECTORES) {
      const f = this.#max.escudo > 0 ? this.#tope[s] / this.#max.escudo : Number(this.#encendido[s]);
      const antes = this.#tope[s];
      this.#tope[s] = max.escudo * f;
      this.#escudo[s] = antes > 0 ? this.#escudo[s] * this.#tope[s] / antes : 0;
    }
    this.#max = { escudo: max.escudo, blindaje: max.blindaje, casco: max.casco };
    this.#resto = { blindaje: Math.min(this.#resto.blindaje, max.blindaje), casco: Math.min(this.#resto.casco, max.casco) };
    return AR.ok({ ...this.#max });
  }

  // empieza un combate con el daño que trae de antes (danos = { blindaje, casco }: los puntos que le faltan), sin dejar el casco a cero.
  // Resultado: lo que queda, o 'danos-invalidos'
  desgasta(danos) {
    if (!['blindaje', 'casco'].every(k => Number.isFinite(danos[k]) && danos[k] >= 0)) return AR.error('danos-invalidos', { ...danos });
    this.#resto = { blindaje: Math.max(0, this.#max.blindaje - danos.blindaje), casco: Math.max(1, this.#max.casco - danos.casco) };
    return AR.ok({ ...this.#resto });
  }

  // repara el blindaje (la nave taller): suma hasta `puntos` sin pasar del máximo; una nave caída no se repara. Devuelve lo reparado
  repara(puntos) {
    if (this.destruida || !(puntos > 0)) return 0;
    const sube = Math.min(puntos, this.#max.blindaje - this.#resto.blindaje);
    if (sube <= 0) return 0;
    this.#resto = { ...this.#resto, blindaje: this.#resto.blindaje + sube };
    return sube;
  }

  // rellena los sectores encendidos hasta su tope (los escudos de emergencia del capitán), también los bloqueados por un EMP
  llena() {
    for (const s of AR.SECTORES) this.#escudo[s] = this.#tope[s];
  }

  // deja el blindaje y el casco en su máximo, también si la nave estaba destruida (la trampa `invencible` del laboratorio)
  restaura() {
    this.#resto = { blindaje: this.#max.blindaje, casco: this.#max.casco };
  }

  // bloquea la recarga de un sector `segundos` (el EMP): si ya estaba bloqueado se queda el bloqueo más largo.
  // Resultado: los segundos que le quedan, o 'sector-desconocido' / 'bloqueo-invalido'
  bloquea(sector, segundos) {
    if (!Object.hasOwn(this.#bloqueo, sector)) return AR.error('sector-desconocido', { sector });
    if (!(segundos > 0)) return AR.error('bloqueo-invalido', { segundos });
    this.#bloqueo[sector] = Math.max(this.#bloqueo[sector], segundos);
    return AR.ok(this.#bloqueo[sector]);
  }

  // pasa dt segundos: cada sector que lleva `espera` segundos sin golpes (`reinicio` si está a cero) recupera `recarga` de su tope por
  // segundo, sin pasarse, y solo el tiempo en que no está bloqueado (así la reserva entera recarga igual con uno o con cuatro encendidos;
  // un apagado tiene tope 0 y no recarga). cfg = ARMADA.escudo
  recarga(dt, cfg) {
    for (const s of Object.keys(this.#escudo)) {
      this.#calma[s] += dt;
      const libre = Math.max(0, dt - this.#bloqueo[s]);
      this.#bloqueo[s] = Math.max(0, this.#bloqueo[s] - dt);
      const espera = this.#escudo[s] <= 0 ? cfg.reinicio : cfg.espera;
      if (this.#calma[s] < espera) continue;
      this.#escudo[s] = Math.min(this.#tope[s], this.#escudo[s] + this.#tope[s] * cfg.recarga * libre);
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

  // cambia el número de cargas (un módulo de antimisiles que se apaga o vuelve): las listas no pasan del máximo nuevo y, si falta alguna
  // y no estaba recargando, empieza a recargar ahora. Resultado: el máximo, o 'antimisiles-invalidos'
  ajusta(max) {
    if (!Number.isInteger(max) || max < 0) return AR.error('antimisiles-invalidos', { cargas: max });
    if (this.#cargas >= this.#max && max > this.#cargas) this.#espera = this.#recarga;
    this.#max = max;
    this.#cargas = Math.min(this.#cargas, max);
    return AR.ok(max);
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
  #instantanea = false;   // trampa del laboratorio: no espera recarga tras disparar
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

  // activa o apaga la recarga instantánea (trampa del laboratorio): sin ella, nada cambia. Un haz y una ráfaga duran lo mismo; solo
  // desaparece la espera al acabar, y la que ya corría al activarla
  instantanea(si) {
    this.#instantanea = Boolean(si);
    if (this.#instantanea) this.#espera = 0;
  }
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
    else this.#espera = this.#recarga;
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
    this.#espera = this.#recarga;
  }
  // la espera que sigue a un disparo
  get #recarga() { return this.#instantanea ? 0 : this.#arma.recarga; }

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
// Fans of Armada · dominio · CAPITÁN: la habilidad del capitán de una nave. Se pide al planificar, actúa durante el turno que se ejecuta y
// después la nave pasa unos turnos sin poder usarla. Cada habilidad cambia una sola cosa: el empuje y la velocidad (motores), la recarga
// de las torres (andanada) o rellena el escudo al empezar el turno (escudos). Sin reloj: los turnos los cuenta el turno.
'use strict';
AR.Capitan = class Capitan {
  #id;
  #habilidad;
  #espera = 0;   // turnos que le faltan para poder usarla otra vez
  #pedida = false;   // si se usa en el turno que se está planificando (o ejecutando)

  constructor(id, habilidad) {
    this.#id = id;
    this.#habilidad = habilidad;
  }

  // id = el nombre de la habilidad (o nada: una nave sin capitán con habilidad); catalogo = ARMADA.capitanes.
  // Resultado: el capitán, o 'habilidad-desconocida' / 'habilidad-invalida' (sin `espera` entera de 1 para arriba o con un factor que no
  // sea mayor que cero)
  static nuevo(id, catalogo) {
    if (!id) return AR.ok(new Capitan(null, null));
    const h = catalogo && catalogo[id];
    if (!h) return AR.error('habilidad-desconocida', { habilidad: id });
    const factores = ['empuje', 'velocidad', 'recarga'].filter(k => h[k] !== undefined);
    const numero = v => typeof v === 'number' && Number.isFinite(v);
    const extras = (h.escudo === undefined || (numero(h.escudo) && h.escudo >= 0)) && (h.esquiva === undefined || (numero(h.esquiva) && h.esquiva >= 0 && h.esquiva < 1));
    if (!(Number.isInteger(h.espera) && h.espera >= 1) || !factores.every(k => numero(h[k]) && h[k] > 0) || !extras) return AR.error('habilidad-invalida', { habilidad: id });
    return AR.ok(new Capitan(id, h));
  }

  get id() { return this.#id; }
  get lista() { return Boolean(this.#habilidad) && this.#espera === 0; }
  get pedida() { return this.#pedida; }
  // una foto para pintar: qué habilidad, si se usa este turno y cuántos turnos le faltan
  estado() { return { habilidad: this.#id, nombre: this.#habilidad ? this.#habilidad.nombre : '', pedida: this.#pedida, espera: this.#espera }; }

  // pide (true) o retira (false) la habilidad para el turno que se planifica. Resultado: si queda pedida, o 'sin-habilidad' /
  // 'habilidad-recargando'
  pide(si) {
    if (!si) {
      this.#pedida = false;
      return AR.ok(false);
    }
    if (!this.#habilidad) return AR.error('sin-habilidad');
    if (this.#espera > 0) return AR.error('habilidad-recargando', { turnos: this.#espera });
    this.#pedida = true;
    return AR.ok(true);
  }
  // el factor que aplica a una cifra ('empuje', 'velocidad', 'recarga' de las torres, 'escudo': lo que recarga el escudo) mientras actúa: 1 si no actúa o no la toca
  factor(cifra) {
    return this.#pedida && this.#habilidad[cifra] !== undefined ? this.#habilidad[cifra] : 1;
  }
  // la parte del daño de los proyectiles que esquiva mientras actúa (a toda máquina cuesta acertarle; no vale contra haz ni railgun), o 0
  get esquiva() { return this.#pedida ? this.#habilidad.esquiva || 0 : 0; }
  // si rellena el escudo al empezar el turno
  get llena() { return this.#pedida && Boolean(this.#habilidad.llena); }
  // acaba un turno: si se usó, la nave pasa `espera` turnos sin ella; si no, le falta uno menos
  acaba() {
    if (this.#pedida) {
      this.#pedida = false;
      this.#espera = this.#habilidad.espera;
    } else if (this.#espera > 0) {
      this.#espera -= 1;
    }
  }
};

;
// Fans of Armada · dominio · FORMACIÓN: las naves del jugador que van juntas. Cada una guarda su sitio dentro de la formación (cuánto
// delante y cuánto a estribor de un punto de referencia, medido en el marco de la formación) desde que entra; la orden que se da a una se
// traduce a las demás con ese sitio, girado hacia donde mira cada paso de la orden, y todas viajan a la velocidad de la más lenta para no
// deshacerla. Valor inmutable: entrar o salir da una formación nueva. Sin azar ni reloj.
'use strict';
AR.Formacion = class Formacion {
  #marco;   // { x, y, orientacion }: el punto de referencia y hacia dónde mira la formación, o null si está vacía
  #sitios;   // id de nave -> { delante, estribor }

  constructor(marco = null, sitios = new Map()) {
    this.#marco = marco;
    this.#sitios = sitios;
  }

  get ids() { return [...this.#sitios.keys()]; }
  tiene(id) { return this.#sitios.has(id); }
  // el sitio de una nave en la formación, o undefined si no está
  sitio(id) { return this.#sitios.get(id); }

  // entra una nave (con su id, x, y y orientacion): la primera fija el marco (su posición y su orientación); cada una guarda dónde
  // queda respecto a él. Si ya estaba, no cambia nada
  entra(nave) {
    if (this.#sitios.has(nave.id)) return this;
    const marco = this.#marco || { x: nave.x, y: nave.y, orientacion: nave.orientacion };
    const sitios = new Map(this.#sitios);
    sitios.set(nave.id, AR.Formacion.relativo(marco, nave));
    return new Formacion(marco, sitios);
  }
  // sale una nave; si no queda ninguna, el marco se olvida
  sale(id) {
    const sitios = new Map(this.#sitios);
    sitios.delete(id);
    return new Formacion(sitios.size ? this.#marco : null, sitios);
  }

  // los pasos de una orden para otra nave de la formación: `pasos` son los de la nave `id` ({ x, y, orientacion }); para la nave `otra`,
  // cada paso se lleva por la diferencia entre sus sitios, girada hacia donde mira ese paso
  traduce(pasos, id, otra) {
    const a = this.#sitios.get(id);
    const b = this.#sitios.get(otra);
    return pasos.map(p => ({ ...AR.Formacion.lleva(p, p.orientacion, b.delante - a.delante, b.estribor - a.estribor), orientacion: p.orientacion }));
  }
};
// dónde queda un punto respecto a un marco: cuánto delante (hacia su orientación) y cuánto a estribor
AR.Formacion.relativo = (marco, p) => {
  const r = marco.orientacion * Math.PI / 180;
  const dx = p.x - marco.x;
  const dy = p.y - marco.y;
  return { delante: dx * Math.cos(r) + dy * Math.sin(r), estribor: -dx * Math.sin(r) + dy * Math.cos(r) };
};
// un punto llevado `delante` hacia una orientación y `estribor` a su derecha
AR.Formacion.lleva = (p, orientacion, delante, estribor) => {
  const r = orientacion * Math.PI / 180;
  return { x: p.x + delante * Math.cos(r) - estribor * Math.sin(r), y: p.y + delante * Math.sin(r) + estribor * Math.cos(r) };
};

;
// Fans of Armada · dominio · MÓDULOS: monta en un casco los módulos de sus huecos y devuelve el casco con sus cifras ya cambiadas, más su
// `ritmo` (cadencia de las torres, recarga y espera del escudo, esquiva), que la nave usa al enfriar, al recargar y al recibir (ADR 342). Puro: no toca el
// casco que recibe. Un módulo apagado (roto o aturdido por un EMP; AR.Averias) pierde sus mejoras y conserva sus costes (el aturdido,
// también su blindaje y su casco): `conAverias`.
'use strict';
AR.modulos = (() => {
  const MULTIPLICAN = ['blindaje', 'escudo', 'casco', 'velocidad', 'propulsion', 'cadencia', 'recargaEscudo'];
  const SUMAN = ['cargas', 'esperaEscudo', 'esquiva'];
  const SUMAR_ES_COSTE = ['esperaEscudo'];   // las sumas que empeoran la nave (las demás la mejoran)
  const ESTRUCTURA = ['blindaje', 'casco'];   // lo que un módulo aturdido por un EMP conserva: no funciona con energía
  const numero = v => typeof v === 'number' && Number.isFinite(v);
  // un módulo del catálogo con cifras que valen: multiplicadores mayores que cero, cargas enteras, espera de cero o más y esquiva de 0 a 1
  function valido(m) {
    if (!m || typeof m !== 'object') return false;
    if (MULTIPLICAN.some(k => m[k] !== undefined && !(numero(m[k]) && m[k] > 0))) return false;
    if (m.cargas !== undefined && !(Number.isInteger(m.cargas) && m.cargas >= 0)) return false;
    if (m.esquiva !== undefined && !(numero(m.esquiva) && m.esquiva >= 0 && m.esquiva < 1)) return false;
    return m.esperaEscudo === undefined || (numero(m.esperaEscudo) && m.esperaEscudo >= 0);
  }
  // el efecto de una lista de módulos: los multiplicadores se multiplican y las sumas se suman
  function efecto(lista, catalogo) {
    const total = Object.fromEntries([...MULTIPLICAN.map(k => [k, 1]), ...SUMAN.map(k => [k, 0])]);
    for (const id of lista) {
      for (const k of MULTIPLICAN) total[k] *= catalogo[id][k] ?? 1;
      for (const k of SUMAN) total[k] += catalogo[id][k] ?? 0;
    }
    return total;
  }
  const escala = (motores, k) => Object.fromEntries(Object.entries(motores).map(([m, v]) => [m, v * k]));
  // def = un casco de ARMADA.cascos; lista = ids de ARMADA.modulos (como mucho def.huecos; un id puede repetirse); catalogo = ARMADA.modulos.
  // Resultado: el casco montado, o 'modulos-invalidos' / 'modulo-desconocido' / 'modulo-invalido' / 'sin-antimisiles' (un módulo con cargas
  // en un casco sin defensa puntual)
  function monta(def, lista, catalogo) {
    if (!Array.isArray(lista) || lista.length > (def.huecos ?? 0)) return AR.error('modulos-invalidos', { huecos: def.huecos ?? 0 });
    const desconocido = lista.find(id => typeof id !== 'string' || !catalogo || !Object.hasOwn(catalogo, id));
    if (desconocido !== undefined) return AR.error('modulo-desconocido', { modulo: desconocido });
    const malo = lista.find(id => !valido(catalogo[id]));
    if (malo !== undefined) return AR.error('modulo-invalido', { modulo: malo });
    const e = efecto(lista, catalogo);
    if (e.cargas > 0 && !def.antimisiles) return AR.error('sin-antimisiles');
    if (e.esquiva >= 1) return AR.error('modulo-invalido', { modulo: lista.find(id => catalogo[id].esquiva) });
    return AR.ok({
      ...def, modulos: [...lista],
      blindaje: def.blindaje * e.blindaje, escudo: def.escudo * e.escudo, casco: def.casco * e.casco, velocidad: def.velocidad * e.velocidad,
      propulsion: def.propulsion && escala(def.propulsion, e.propulsion),   // sin motores, que lo diga AR.maniobra al crear la nave
      ...(def.antimisiles && { antimisiles: { ...def.antimisiles, cargas: def.antimisiles.cargas + e.cargas } }),
      ritmo: { cadencia: e.cadencia, recargaEscudo: e.recargaEscudo, esperaEscudo: e.esperaEscudo, esquiva: e.esquiva },
      base: def,   // el casco sin montar, para rehacerlo cuando un módulo se apague (conAverias)
    });
  }
  // lo que sigue haciendo un módulo apagado: sus costes (los multiplicadores por debajo de 1 y las sumas que empeoran) y, si solo está
  // aturdido, también su blindaje y su casco
  function costes(m, aturdido) {
    const quedan = MULTIPLICAN.filter(k => m[k] !== undefined && (m[k] < 1 || (aturdido && ESTRUCTURA.includes(k))))
      .concat(SUMAR_ES_COSTE.filter(k => m[k] !== undefined));
    return Object.fromEntries(quedan.map(k => [k, m[k]]));
  }
  // el casco montado con los huecos de `rotos` y `aturdidos` (sus índices en la lista) sin funcionar: sus módulos siguen en la lista, pero
  // solo con lo que les queda (costes). Resultado: como monta
  function conAverias(def, lista, rotos, catalogo, aturdidos = []) {
    if (!Array.isArray(lista) || !(rotos.length || aturdidos.length)) return monta(def, lista, catalogo);
    const valido = monta(def, lista, catalogo);
    if (!valido.ok) return valido;
    const cat = { ...catalogo };
    const ids = lista.map((id, i) => {
      const aturdido = aturdidos.includes(i);
      if (!aturdido && !rotos.includes(i)) return id;
      const clave = `${id}:${aturdido ? 'aturdido' : 'roto'}`;   // dos iguales, uno roto y otro aturdido, no comparten entrada
      cat[clave] = costes(catalogo[id], aturdido);
      return clave;
    });
    const r = monta(def, ids, cat);
    return r.ok ? AR.ok({ ...r.valor, modulos: [...lista] }) : r;
  }
  return { monta, valido, conAverias };
})();

;
// Fans of Armada · dominio · AVERÍAS: la vida de los módulos de una nave en combate (ADR del daño por módulo). Cada hueco mira hacia un
// sector; cuando un impacto llega al casco, una parte de lo que quita cae sobre un módulo: el que mira hacia ese sector o, si no hay
// ninguno que funcione, el que tenga más vida (el primero si empatan). Sin azar. Un módulo a cero queda roto hasta el final del combate; un
// EMP deja sin funcionar unos segundos el del sector donde da. La nave pregunta cuáles no funcionan para rehacer sus cifras (AR.modulos).
'use strict';
AR.Averias = class Averias {
  #huecos;   // [{ id, sector, vida, aturdido }] en el orden de los huecos
  #reglas;

  constructor(huecos, reglas) {
    this.#huecos = huecos;
    this.#reglas = reglas;
  }

  // modulos = los ids montados, en el orden de los huecos; sectores = el sector al que mira cada hueco (AR.SECTORES; uno que falte no mira
  // a ninguno); reglas = ARMADA.averias ({ parte, vida, emp }), o null para una nave cuyos módulos no se averían.
  // Resultado: las averías, o 'averias-invalidas' (parte fuera de 0 a 1, vida que no sea positiva o emp negativo) / 'sectores-invalidos'
  static nuevas(modulos, sectores, reglas) {
    if (!reglas) return AR.ok(new Averias([], null));
    const { parte, vida, emp } = reglas;
    if (!(parte >= 0 && parte <= 1 && vida > 0 && emp >= 0)) return AR.error('averias-invalidas', { ...reglas });
    const lista = sectores ?? [];
    if (!Array.isArray(lista) || lista.some(s => s !== null && !AR.SECTORES.includes(s))) return AR.error('sectores-invalidos', { sectores });
    return AR.ok(new Averias(modulos.map((id, i) => ({ id, sector: lista[i] ?? null, vida, aturdido: 0 })), reglas));
  }

  // los índices de los huecos cuyo módulo no funciona ahora (roto o aturdido), y los de los rotos y los aturdidos por separado
  get apagados() { return this.#huecos.flatMap((h, i) => (h.vida <= 0 || h.aturdido > 0 ? [i] : [])); }
  get rotos() { return this.#huecos.flatMap((h, i) => (h.vida <= 0 ? [i] : [])); }
  get aturdidos() { return this.#huecos.flatMap((h, i) => (h.vida > 0 && h.aturdido > 0 ? [i] : [])); }
  // una foto para pintar: por hueco, su módulo, su sector, la vida que le queda y la de partida, si está roto y los segundos de EMP
  estado() {
    return this.#huecos.map(h => ({ id: h.id, sector: h.sector, vida: h.vida, max: this.#reglas.vida, roto: h.vida <= 0, aturdido: h.aturdido }));
  }

  // el hueco que recibe en un sector: el que mira hacia él y no está roto; si no hay, el que más vida tiene. -1 si están todos rotos
  #blanco(sector) {
    const vivos = this.#huecos.map((h, i) => i).filter(i => this.#huecos[i].vida > 0);
    const deCara = vivos.find(i => this.#huecos[i].sector === sector);
    if (deCara !== undefined) return deCara;
    return vivos.reduce((mejor, i) => (mejor < 0 || this.#huecos[i].vida > this.#huecos[mejor].vida ? i : mejor), -1);
  }

  // un impacto quita `casco` al casco por un sector: su parte cae sobre un módulo. Resultado: { hueco, quitado, roto } (roto: si se ha
  // roto con este golpe), o null si no le llega nada a ningún módulo
  golpea(sector, casco) {
    const dano = casco * (this.#reglas?.parte ?? 0);
    const i = dano > 0 ? this.#blanco(sector) : -1;
    if (i < 0) return null;
    const h = this.#huecos[i];
    const quitado = Math.min(h.vida, dano);
    h.vida -= quitado;
    return { hueco: i, quitado, roto: h.vida <= 0 };
  }

  // un EMP da en un sector: el módulo que mira hacia él, si funciona, deja de funcionar `emp` segundos (si ya lo estaba, se queda el más
  // largo). Resultado: el hueco aturdido, o -1 si no hay ninguno de cara
  aturde(sector) {
    const i = this.#huecos.findIndex(h => h.sector === sector && h.vida > 0);
    if (i < 0 || !(this.#reglas.emp > 0)) return -1;
    this.#huecos[i].aturdido = Math.max(this.#huecos[i].aturdido, this.#reglas.emp);
    return i;
  }

  // pasan dt segundos para los aturdidos. Resultado: true si alguno vuelve a funcionar
  pasa(dt) {
    let vuelve = false;
    for (const h of this.#huecos) {
      if (h.aturdido <= 0) continue;
      h.aturdido = Math.max(0, h.aturdido - dt);
      vuelve = vuelve || (h.aturdido === 0 && h.vida > 0);
    }
    return vuelve;
  }
};

;
// Fans of Armada · dominio · NAVE: una nave en el mapa. Guarda su sitio, su velocidad, su orden (la pose a la que va), sus defensas, la
// recarga de cada torre, su defensa puntual y su blanco prioritario, y solo cambia por sus métodos: fijar la orden o el blanco, moverse,
// enfriar las torres, recargar escudo y antimisiles, disparar una torre, sostener un haz o una ráfaga, derribar un proyectil, recibir un
// impacto, quedar bajo un EMP, reparar su blindaje (lo hace la nave taller, AR.taller) y pedir la habilidad de su capitán (AR.Capitan),
// que cambia su empuje, su velocidad o su recarga mientras actúa.
// Sus módulos se averían (AR.Averias): cuando uno se apaga o vuelve, la nave rehace sus cifras con AR.modulos.conAverias. foto() da lo que la
// pantalla necesita.
'use strict';
const SIN_MODULOS = Object.freeze({ cadencia: 1, recargaEscudo: 1, esperaEscudo: 0, esquiva: 0 });   // el ritmo de un casco sin módulos (AR.modulos)
AR.TRAMPAS_APAGADAS = Object.freeze({ escudo: false, invencible: false, recarga: false });
const SIN_TRAMPAS = AR.TRAMPAS_APAGADAS;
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
  #capitan;
  #averias;
  #trampas = SIN_TRAMPAS;   // trampas del laboratorio (AR.laboratorio): apagadas, la nave juega con las reglas de siempre
  #montaje;   // { base, catalogo, mov }: para rehacer las cifras cuando un módulo se apaga o vuelve (null si no lleva módulos que se averíen)

  constructor(ficha, sitio, defensas, antimisiles, torres, capitan, averias, montaje) {
    this.#ficha = ficha;
    this.#averias = averias;
    this.#montaje = montaje;
    this.#sitio = sitio;
    this.#defensas = defensas;
    this.#antimisiles = antimisiles;
    this.#torres = torres;
    this.#capitan = capitan;
  }

  // def = un casco de ARMADA.cascos (montado con AR.modulos.monta, si lleva módulos; con `reparacion` = { radio, ritmo }, es una nave
  // taller; con `fija`, no se mueve nunca: la estación del jefe); armas = ARMADA.armas; sitio = { id, bando, casco (su nombre en ARMADA.cascos, para su modelo 3D), x, y,
  // orientacion, escolta (opcional: una nave escoltada, el convoy, que no manda el jugador) }; mov = ARMADA.movimiento; capitanes = ARMADA.capitanes (sin él, la nave no tiene habilidad aunque su casco la nombre);
  // averias = { catalogo: ARMADA.modulos, reglas: ARMADA.averias } para que sus módulos se averíen (hace falta el def montado, con su `base`
  // y los `sectores` de sus huecos), o nada.
  // Resultado: la nave, o 'sin-torres' / 'arma-desconocida' / 'defensas-invalidas' / 'antimisiles-invalidos' / 'maniobra-invalida' /
  // 'habilidad-desconocida' / 'habilidad-invalida' / 'averias-invalidas' / 'sectores-invalidos' / 'reparacion-invalida'
  static nueva(def, armas, mult, sitio, mov, capitanes = null, averias = null) {
    if (!def.torres || !def.torres.length) return AR.error('sin-torres');
    const sinArma = def.torres.find(t => !armas[t.arma]);
    if (sinArma) return AR.error('arma-desconocida', { arma: sinArma.arma });
    const rep = Nave.#reparacionDe(def.reparacion);
    if (!rep.ok) return rep;
    const defensas = AR.Defensas.nueva(def, mult);
    if (!defensas.ok) return defensas;
    const antimisiles = AR.Antimisiles.nueva(def.antimisiles);
    if (!antimisiles.ok) return antimisiles;
    const maniobra = AR.maniobra.de(def, mov);
    if (!maniobra.ok) return maniobra;
    const capitan = AR.Capitan.nuevo(capitanes && def.capitan, capitanes);
    if (!capitan.ok) return capitan;
    const rotas = Nave.#averiasDe(def, averias, mov);
    if (!rotas.ok) return rotas;
    const ficha = Object.freeze({ id: sitio.id, bando: sitio.bando, casco: sitio.casco, escolta: Boolean(sitio.escolta), fija: Boolean(def.fija), reparacion: rep.valor, nombre: def.nombre, largo: def.largo, masa: def.masa, velocidad: def.velocidad, ...maniobra.valor,
      modulos: Object.freeze([...(def.modulos || [])]), ritmo: Object.freeze({ ...SIN_MODULOS, ...def.ritmo }) });
    const torres = def.torres.map(t => new AR.Torre(t, armas[t.arma]));
    return AR.ok(new Nave(ficha, { x: sitio.x, y: sitio.y, orientacion: sitio.orientacion }, defensas.valor, antimisiles.valor, torres, capitan.valor,
      rotas.valor.averias, rotas.valor.montaje));
  }

  // lo que repara una nave taller ({ radio, ritmo }, congelado), o null si el casco no lo trae. Resultado: eso, o 'reparacion-invalida'
  static #reparacionDe(rep) {
    if (rep === undefined) return AR.ok(null);
    const bien = Boolean(rep) && rep.radio > 0 && rep.ritmo > 0;
    return bien ? AR.ok(Object.freeze({ radio: rep.radio, ritmo: rep.ritmo })) : AR.error('reparacion-invalida', { ...rep });
  }
  // las averías de un casco montado (con su `base` y algún módulo) y lo que hace falta para rehacerlo; sin eso, una nave sin módulos que
  // se averíen. Resultado: { averias, montaje }, o los errores de AR.Averias.nuevas
  static #averiasDe(def, averias, mov) {
    const si = Boolean(averias && def.base && def.modulos && def.modulos.length);
    const r = AR.Averias.nuevas(def.modulos || [], def.sectores, si ? averias.reglas : null);
    return r.ok ? AR.ok({ averias: r.valor, montaje: si ? { base: def.base, catalogo: averias.catalogo, mov } : null }) : r;
  }

  get id() { return this.#ficha.id; }
  get bando() { return this.#ficha.bando; }
  // si es una nave escoltada (el convoy de una misión): del bando del jugador, pero sin sus órdenes
  get escolta() { return this.#ficha.escolta; }
  // si no se mueve nunca (la estación del jefe, ADR 351): ni con órdenes ni con choques
  get fija() { return this.#ficha.fija; }
  // lo que repara si es una nave taller ({ radio, ritmo }: a qué distancia y cuánto blindaje por segundo), o null
  get reparacion() { return this.#ficha.reparacion; }
  // el nombre de su casco en ARMADA.cascos
  get casco() { return this.#ficha.casco; }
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
  // con los motores del capitán actuando, más empuje (y giro) y más velocidad; con una orden con `tope` (la de su formación), sin pasar de él
  cinematica() {
    const f = this.#ficha;
    const k = this.#capitan.factor('empuje');
    const empuje = k === 1 ? f.empuje : { delante: f.empuje.delante * k, lado: f.empuje.lado * k, atras: f.empuje.atras * k };
    const velocidad = Math.min(f.velocidad * this.#capitan.factor('velocidad'), this.#orden?.tope ?? Infinity);
    return { ...this.#sitio, ...this.#vel, velocidad, empuje, giro: f.giro * k };
  }
  // lo que la pantalla pinta: la ficha, el sitio, las defensas, la defensa puntual y una copia de las torres
  foto() {
    return { ...this.#ficha, ...this.#sitio, ...this.#vel, blanco: this.#blanco, fuego: this.#fuego, viva: this.viva, defensas: this.#defensas.estado(),
      antimisiles: this.#antimisiles.estado(), capitan: this.#capitan.estado(), torres: this.#torres.map(t => t.foto()), averias: this.#averias.estado(), trampas: this.#trampas };
  }

  // la orden es una pose { x, y, orientacion } con su modo ('rapido', 'frente' o 'blanco') y la forma de viajar ya resuelta (`viaje`:
  // 'gira' o 'frente'; sin ella, girando), o null para frenar y quedarse. En modo blanco lleva además `mira` (dónde está el blanco) y
  // `lado` (el ángulo de la proa respecto al rumbo al blanco: 0, la proa hacia él; 180, la popa). `siguientes` son los pasos que van
  // después del primero ({ x, y, orientacion }; ninguno si no viene) y `tope`, la velocidad máxima de su formación (si va en una). Fijar la
  // orden, sea cual sea, saca a la nave de la deriva
  fijaOrden(o) {
    this.#suelta = false;
    if (!o) {
      this.#orden = null;
      return;
    }
    const siguientes = (o.siguientes || []).map(s => ({ x: s.x, y: s.y, orientacion: AR.geo.norm(s.orientacion) }));
    const base = { x: o.x, y: o.y, orientacion: AR.geo.norm(o.orientacion), modo: o.modo || 'rapido', viaje: o.viaje || 'gira', siguientes, ...(o.tope > 0 && { tope: o.tope }) };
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
  // un paso de movimiento: sigue su orden (y la avanza si pasa por un paso intermedio) o, suelta, deriva; una fija se queda donde está
  mueve(dt, mov, mapa) {
    if (this.#ficha.fija) return;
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
  // un choque: cambia su velocidad en dv y la aparta en `aparta` (para que no se quede metida en la otra nave); una fija no se mueve
  choca(dv, aparta) {
    if (this.#ficha.fija) return;
    this.#vel = { vx: this.#vel.vx + dv.x, vy: this.#vel.vy + dv.y };
    this.#sitio = { ...this.#sitio, x: this.#sitio.x + aparta.x, y: this.#sitio.y + aparta.y };
  }
  // con la andanada del capitán, y con su cadencia de módulos, las torres recargan más deprisa
  enfria(dt) {
    const k = this.#capitan.factor('recarga') * this.#ficha.ritmo.cadencia;
    for (const t of this.#torres) t.enfria(dt * k);
  }
  // las trampas del laboratorio: { escudo (siempre lleno), invencible (nunca cae), recarga (torres sin espera) }; lo que falte, apagado.
  // Guarda una copia congelada
  trampea(trampas) {
    const t = trampas || {};
    this.#trampas = Object.freeze({ escudo: Boolean(t.escudo), invencible: Boolean(t.invencible), recarga: Boolean(t.recarga) });
    for (const torre of this.#torres) torre.instantanea(this.#trampas.recarga);
    if (this.#trampas.escudo) this.#defensas.llena();
    if (this.#trampas.invencible && this.viva) this.#defensas.restaura();   // una nave ya caída no vuelve
  }
  get trampas() { return this.#trampas; }
  // la habilidad del capitán: pedirla o retirarla para el turno que se planifica (resultado como AR.Capitan.pide), si está lista y su id
  pideHabilidad(si) { return this.#capitan.pide(si); }
  get capitan() { return this.#capitan.estado(); }
  get habilidadLista() { return this.#capitan.lista; }
  // la parte del daño de los proyectiles que esquiva por el capitán (motores a tope) y por sus módulos (propulsores), o 0
  get esquiva() { return 1 - (1 - this.#capitan.esquiva) * (1 - this.#ficha.ritmo.esquiva); }
  // la velocidad máxima de la nave por sí misma (con los motores del capitán si los usa), sin el tope de su formación
  get velocidadPropia() { return this.#ficha.velocidad * this.#capitan.factor('velocidad'); }
  // empieza el turno: los escudos de emergencia rellenan el escudo
  empiezaTurno() {
    if (this.#capitan.llena) this.#defensas.llena();
  }
  // acaba el turno: la habilidad usada empieza su espera
  acabaTurno() { this.#capitan.acaba(); }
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
  // daño. Si quita casco, una parte cae sobre un módulo (AR.Averias). Resultado: el sector, lo quitado a cada capa y la avería ({ hueco,
  // quitado, roto }, o null)
  recibe(dano, tipo, desde, atraviesa) {
    const sector = AR.geo.sector(this.orientacion, AR.geo.rumbo(this, desde));
    if (this.#trampas.escudo) this.#defensas.llena();
    const r = this.#defensas.recibe(dano, tipo, sector, atraviesa);
    if (!r.ok) return r;
    const averia = r.valor.casco > 0 && this.viva ? this.#averias.golpea(sector, r.valor.casco) : null;
    if (averia && averia.roto) this.#remonta();
    if (this.#trampas.escudo) this.#defensas.llena();
    if (this.#trampas.invencible) this.#defensas.restaura();
    return AR.ok({ sector, quitado: r.valor, averia });
  }
  // rehace las cifras de la nave con los módulos que funcionan ahora: maniobra, velocidad, ritmo, máximos de las defensas y cargas de la
  // defensa puntual. El montaje ya se validó al crear la nave: aquí no puede fallar
  #remonta() {
    const m = this.#montaje;
    if (!m) return;
    const def = AR.modulos.conAverias(m.base, this.#ficha.modulos, this.#averias.rotos, m.catalogo, this.#averias.aturdidos).valor;
    const maniobra = AR.maniobra.de(def, m.mov).valor;
    this.#ficha = Object.freeze({ ...this.#ficha, velocidad: def.velocidad, ...maniobra, ritmo: Object.freeze({ ...SIN_MODULOS, ...def.ritmo }) });
    this.#defensas.ajusta({ escudo: def.escudo, blindaje: def.blindaje, casco: def.casco });
    if (def.antimisiles) this.#antimisiles.ajusta(def.antimisiles.cargas);
  }
  // le reparan el blindaje (una nave taller): hasta `puntos`, sin pasar del máximo. Devuelve lo reparado
  repara(puntos) { return this.#defensas.repara(puntos); }
  // empieza el combate con el daño que trae de antes ({ blindaje, casco }: lo que le falta). Resultado: como Defensas.desgasta
  desgasta(danos) { return this.#defensas.desgasta(danos); }
  // enciende (si = true) o apaga un sector del escudo; la parte `traspaso` de su carga pasa a los demás. Resultado: como Defensas.enciende
  enciende(sector, si, traspaso) { return this.#defensas.enciende(sector, si, traspaso); }
  // deja apagados justo esos sectores. Resultado: como Defensas.apaga
  apaga(lista, traspaso) { return this.#defensas.apaga(lista, traspaso); }
  // los sectores del escudo apagados
  get apagados() { return this.#defensas.apagados; }
  // si el escudo tiene carga en el sector que mira hacia ese punto (para los choques de escudos)
  escudoHacia(punto) { return this.#defensas.carga(AR.geo.sector(this.orientacion, AR.geo.rumbo(this, punto))) > 0; }
  // un EMP le da en un sector: ese sector no recarga en `segundos`, su defensa puntual pierde las cargas listas y el módulo que mira hacia
  // allí deja de funcionar un rato (AR.Averias). Resultado: el hueco aturdido, o -1
  aturde(sector, segundos) {
    this.#defensas.bloquea(sector, segundos);
    const hueco = this.#averias.aturde(sector);
    if (hueco >= 0) this.#remonta();
    this.#antimisiles.vacia();
    return hueco;
  }
  // pasan dt segundos para el escudo (cfg = ARMADA.escudo; con el capitán y el ritmo de sus módulos) y para la defensa puntual
  recarga(dt, cfg) {
    if (this.#averias.pasa(dt)) this.#remonta();   // un módulo aturdido vuelve a funcionar
    const r = this.#ficha.ritmo;
    const k = this.#capitan.factor('escudo') * r.recargaEscudo;
    const propia = k === 1 && r.esperaEscudo === 0 ? cfg
      : { ...cfg, recarga: cfg.recarga * k, espera: cfg.espera + r.esperaEscudo, reinicio: cfg.reinicio + r.esperaEscudo };
    this.#defensas.recarga(dt, propia);
    this.#antimisiles.recarga(dt);
  }
  // le llega un proyectil derribable: la defensa puntual lo derriba si le queda carga. Resultado: true si lo ha derribado
  derriba() { return this.#antimisiles.derriba(); }
};

;
// Fans of Armada · dominio · CHOQUES: dos naves que se tocan y se acercan chocan, sean del bando que sean. Rebotan como cuerpos con masa
// (la ligera sale más despedida), se separan para no quedarse metidas una en otra y se hacen daño: el que sale de la energía del choque
// (la masa y la velocidad con que se acercan), repartido entre las dos al revés de su blindaje, así que la que tiene menos sale peor
// parada. El daño entra como cinético por el sector que mira a la otra nave. Contra una nave del otro bando, si ese sector tiene carga, el
// borde de la nave es su escudo (largo × cfg.radioEscudo, en vez del casco) y el golpe se queda entero en el escudo: nada lo atraviesa, y
// lo que sobre al vaciarlo pasa al blindaje como siempre. Funciones puras salvo `choca` y `resuelve`, que cambian las naves.
'use strict';
AR.choques = {
  // lo que cuenta de una nave para chocar con `otra`: dónde está, cómo se mueve, su masa, su tamaño, el blindaje que le queda, si le
  // pone el escudo (solo contra el otro bando: los escudos aliados se dejan pasar, y una escuadra en formación no se empuja; y con carga
  // en el sector que mira a la otra) y su borde: largo × cfg.radioEscudo con escudo, largo × cfg.radio sin él
  cuerpo(n, otra, cfg) {
    const escudo = Boolean(otra && cfg.radioEscudo && n.bando !== otra.bando && n.escudoHacia(otra));
    return { ...n.cinematica(), masa: n.masa, largo: n.largo, blindaje: n.blindaje, escudo, borde: n.largo * (escudo ? cfg.radioEscudo : cfg.radio) };
  },
  // si dos cuerpos se tocan y se acercan: la normal (de a hacia b), cuánto se meten uno en otro y la velocidad con que se acercan; si
  // no, null. Se tocan a menos de la suma de sus bordes (sin borde, largo × radio)
  contacto(a, b, cfg) {
    const d = AR.geo.dist(a, b);
    const alcance = (a.borde ?? a.largo * cfg.radio) + (b.borde ?? b.largo * cfg.radio);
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
  // choca dos naves en contacto: les aplica el rebote, las separa y les hace el daño. Devuelve sus sucesos: el choque (con el punto, lo
  // que quitó a cada una y cuáles pusieron el escudo), los módulos que se rompen y las que caen
  choca(na, nb, c, cfg, t) {
    const ca = AR.choques.cuerpo(na, nb, cfg);
    const cb = AR.choques.cuerpo(nb, na, cfg);
    const r = AR.choques.calcula(ca, cb, c, cfg);
    const punto = { x: (na.x + nb.x) / 2, y: (na.y + nb.y) / 2 };
    const quitado = {};
    const escudos = [];
    const sucesos = [];
    const lados = [[na, nb, r.a, ca], [nb, na, r.b, cb]];
    for (const [nave, otra, parte, cuerpo] of lados) {   // el daño, antes de mover: entra por el mismo sector que decidió el borde
      const antes = nave.viva;
      if (cuerpo.escudo) escudos.push(nave.id);
      const golpe = parte.dano > 0 ? nave.recibe(parte.dano, 'cinetica', otra, cuerpo.escudo ? 0 : undefined).valor : null;
      quitado[nave.id] = golpe && golpe.quitado;
      if (golpe && golpe.averia && golpe.averia.roto) sucesos.push({ suceso: 'averia', t, nave: nave.id, hueco: golpe.averia.hueco, roto: true });
      if (antes && !nave.viva) sucesos.push({ suceso: 'destruida', t, nave: nave.id });
    }
    for (const [nave, , parte] of lados) nave.choca(parte.dv, parte.aparta);
    return [{ suceso: 'choque', t, naves: [na.id, nb.id], punto, quitado, escudos }, ...sucesos];
  },
  // todos los choques de un instante entre las naves vivas, cada pareja una vez (cfg = ARMADA.choques con `radioEscudo`, el del escudo).
  // Cambia las naves y devuelve los sucesos
  resuelve(naves, cfg, t) {
    const vivas = naves.filter(n => n.viva);
    const sucesos = [];
    for (let i = 0; i < vivas.length; i++) {
      for (let j = i + 1; j < vivas.length; j++) {
        if (!vivas[i].viva || !vivas[j].viva) continue;   // la que ha caído en un choque anterior de este instante ya no choca
        const c = AR.choques.contacto(AR.choques.cuerpo(vivas[i], vivas[j], cfg), AR.choques.cuerpo(vivas[j], vivas[i], cfg), cfg);
        if (c) sucesos.push(...AR.choques.choca(vivas[i], vivas[j], c, cfg, t));
      }
    }
    return sucesos;
  },
};

;
// Fans of Armada · dominio · CHATARRA: lo que dejan las naves que caen y lo que se ha recogido (ADR 344). Cada nave que cae,
// de cualquier bando, deja una pieza en su sitio con la chatarra de su casco; se la queda la nave viva del jugador que pase a su alcance
// (el de su casco o el general), la más cercana si hay varias. Sin azar: las piezas se miran por orden de id.
'use strict';
AR.Chatarra = class Chatarra {
  #reglas;
  #piezas = [];   // [{ id, x, y, valor }] en el mapa, sin recoger
  #recogida = 0;
  static #cmp = (a, b) => (a > b) - (a < b);   // para ordenar por id sin depender de AR.turno, que carga después

  constructor(reglas) {
    this.#reglas = reglas;
  }

  // reglas = ARMADA.chatarra ({ valor: { casco: chatarra }, radio, radios: { casco: radio } }), o null para un combate sin chatarra.
  // Resultado: la chatarra, o 'chatarra-invalida' (un valor negativo, o un radio que no sea positivo)
  static nueva(reglas) {
    if (!reglas) return AR.ok(new Chatarra(null));
    const valores = Object.values(reglas.valor || {});
    const radios = [reglas.radio, ...Object.values(reglas.radios || {})];
    if (!valores.every(v => Number.isFinite(v) && v >= 0) || !radios.every(r => Number.isFinite(r) && r > 0)) return AR.error('chatarra-invalida', { ...reglas });
    return AR.ok(new Chatarra(reglas));
  }

  // lo recogido por el jugador en este combate
  get recogida() { return this.#recogida; }
  // las piezas que quedan en el mapa (copias para pintar)
  get piezas() { return this.#piezas.map(p => ({ ...p })); }

  // una nave cae: deja una pieza en su sitio con la chatarra de su casco (ninguna sin reglas o si su casco no deja). Resultado: la pieza o null
  deja(nave) {
    const valor = this.#reglas?.valor?.[nave.casco] ?? 0;
    if (!(valor > 0)) return null;
    const pieza = { id: `chatarra-${nave.id}`, x: nave.x, y: nave.y, valor };
    this.#piezas.push(pieza);
    return { ...pieza };
  }

  // hasta dónde recoge una nave: el radio de su casco o el general
  #radio(nave) { return this.#reglas.radios?.[nave.casco] ?? this.#reglas.radio; }

  // las naves vivas del jugador (no las escoltadas) recogen las piezas a su alcance. Devuelve un suceso por pieza recogida
  // ({ suceso: 'chatarra', t, nave, pieza, valor, punto })
  recoge(naves, t) {
    if (!this.#piezas.length) return [];
    const propias = naves.filter(n => n.viva && n.bando === 'jugador' && !n.escolta);   // el convoy no recoge
    const sucesos = [];
    for (const p of [...this.#piezas].sort((a, b) => Chatarra.#cmp(a.id, b.id))) {
      const cerca = propias.filter(n => AR.geo.dist(n, p) <= this.#radio(n));
      cerca.sort((a, b) => AR.geo.dist(a, p) - AR.geo.dist(b, p) || Chatarra.#cmp(a.id, b.id));
      if (!cerca.length) continue;
      this.#piezas = this.#piezas.filter(x => x !== p);
      this.#recogida += p.valor;
      sucesos.push({ suceso: 'chatarra', t, nave: cerca[0].id, pieza: p.id, valor: p.valor, punto: { x: p.x, y: p.y } });
    }
    return sucesos;
  }
};

;
// Fans of Armada · dominio · TALLER: la nave taller (ADR 350) repara durante la ejecución el blindaje de las naves de su bando que tiene
// cerca: a cada paso, a cada una viva a menos de su radio (ella no se repara a sí misma), su ritmo por segundo, sin pasar del máximo.
// No toca el escudo (se recarga solo) ni el casco (solo en el astillero). Sin azar: va por el id de las naves, no por su orden.
'use strict';
AR.taller = {
  // un paso de reparación de todas las naves taller vivas. Devuelve un suceso por nave reparada en este paso
  // ({ suceso: 'reparacion', t, de, a, puntos })
  repara(naves, dt, t) {
    const vivas = naves.filter(n => n.viva).sort((a, b) => (a.id > b.id) - (a.id < b.id));
    const sucesos = [];
    for (const taller of vivas.filter(n => n.reparacion)) {
      const r = taller.reparacion;
      for (const n of vivas) {
        if (n === taller || n.bando !== taller.bando || AR.geo.dist(taller, n) > r.radio) continue;
        const puntos = n.repara(r.ritmo * dt);
        if (puntos > 0) sucesos.push({ suceso: 'reparacion', t, de: taller.id, a: n.id, puntos });
      }
    }
    return sucesos;
  },
};

;
// Fans of Armada · dominio · OBJETIVO: lo que pide un escenario de campaña para ganar. Dos clases (ADR 345 y 351):
// - zona: llevar una nave propia junto a un punto y quedarse allí unos turnos seguidos. Cuenta al acabar cada turno; si ninguna nave
//   propia viva está dentro del radio, vuelve a cero.
// - destruir: hundir todas las naves enemigas de un casco (el jefe). Cuenta al acabar cada turno las que han caído.
'use strict';
AR.Objetivo = class Objetivo {
  #def;
  #llevados = 0;

  constructor(def) {
    this.#def = def;
  }

  // def = { x, y, radio, turnos } (zona) o { destruir, total } (el casco que hay que hundir y cuántas naves de ese casco saca el
  // escenario). Resultado: el objetivo, o 'objetivo-invalido'
  static nuevo(def) {
    return Objetivo.#bien(def) ? AR.ok(new Objetivo({ ...def })) : AR.error('objetivo-invalido', { ...def });
  }
  static #bien(def) {
    if (!def) return false;
    if (def.destruir !== undefined) return typeof def.destruir === 'string' && Number.isInteger(def.total) && def.total > 0;
    return [def.x, def.y].every(Number.isFinite) && def.radio > 0 && Number.isInteger(def.turnos) && def.turnos > 0;
  }

  get #pide() { return this.#def.destruir === undefined ? this.#def.turnos : this.#def.total; }
  get cumplido() { return this.#llevados >= this.#pide; }
  // una foto para pintar: zona = dónde está, su radio, los turnos que pide y los que lleva; destruir = el casco, cuántas pide
  // (`turnos`) y cuántas han caído (`llevados`)
  estado() {
    const d = this.#def;
    if (d.destruir !== undefined) return { destruir: d.destruir, turnos: d.total, llevados: this.#llevados };
    return { x: d.x, y: d.y, radio: d.radio, turnos: d.turnos, llevados: this.#llevados };
  }

  // acaba un turno. Zona: si alguna nave viva del jugador está dentro del radio, suma uno; si no, vuelve a cero. Destruir: cuenta las
  // naves enemigas del casco que han caído
  cuenta(naves) {
    const d = this.#def;
    if (d.destruir !== undefined) {
      this.#llevados = naves.filter(n => n.bando === 'enemigo' && n.casco === d.destruir && !n.viva).length;
      return;
    }
    const dentro = naves.some(n => n.viva && n.bando === 'jugador' && AR.geo.dist(n, d) <= d.radio);
    this.#llevados = dentro ? Math.min(d.turnos, this.#llevados + 1) : 0;
  }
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
  // el blanco de una nave: su blanco prioritario si sigue vivo y es enemigo; si no, el enemigo vivo más cercano que no tapen los
  // asteroides ({ x, y, r })
  blanco(nave, naves, asteroides = []) {
    const prioritario = AR.turno.prioritario(nave, naves);
    if (prioritario) return prioritario;
    const enemigos = naves.filter(n => n.viva && n.bando !== nave.bando && !AR.geo.tapa(nave, n, asteroides));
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
  // hasta el paso siguiente: no sale en la lista. Con un asteroide en medio no dispara
  disparosDe(nave, naves, t, asteroides = []) {
    const blanco = AR.turno.blanco(nave, naves, asteroides);
    if (!blanco || AR.geo.tapa(nave, blanco, asteroides)) return [];
    return nave.torresATiro(blanco).map(i => {
      const arma = nave.dispara(i).valor;
      return AR.turno.tiro(nave, blanco, i, arma, nave.salidos(i), t);
    }).filter(d => !d.arma.sostenido);
  },
  // lo que suelta una nave de sus disparos en curso en este paso: los pulsos de una ráfaga (disparos) y lo que quema un haz encendido
  // (disparo con `haz`: los segundos quemados). Un asteroide en medio corta el haz y la ráfaga
  enCursoDe(nave, naves, t, dt, asteroides = []) {
    const visto = nave.fuego ? AR.turno.blanco(nave, naves, asteroides) : null;
    const blanco = visto && !AR.geo.tapa(nave, visto, asteroides) ? visto : null;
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
  // los proyectiles que quedan tras la defensa puntual: los que dan en un asteroide o han recorrido demasiado se pierden; los que entran en
  // un escudo se vuelven golpes; el resto sigue en el aire
  llegan(vivas, volando, reglas, t) {
    const golpes = [];
    const sucesos = [];
    const vuelo = [];
    for (const { antes, ahora } of volando) {
      const choque = AR.proyectiles.golpea(antes, ahora, vivas, reglas.escudo.radio);
      const roca = AR.turno.enRoca(antes, ahora, choque, reglas.asteroides || []);
      if (roca) sucesos.push({ suceso: 'perdido', t, de: ahora.de, a: ahora.a, torre: ahora.torre, tipo: ahora.tipo, proyectil: ahora.id, punto: roca });
      else if (choque) golpes.push({ suceso: 'impacto', t, id: ahora.id, de: ahora.de, a: choque.nave.id, torre: ahora.torre, tipo: ahora.tipo, dano: ahora.dano, desde: choque.punto, atraviesa: undefined, emp: ahora.emp });
      else if (AR.proyectiles.caducado(ahora, reglas.proyectiles.caduca)) sucesos.push({ suceso: 'perdido', t, de: ahora.de, a: ahora.a, torre: ahora.torre, tipo: ahora.tipo, proyectil: ahora.id, punto: { x: ahora.x, y: ahora.y } });
      else vuelo.push(ahora);
    }
    return { golpes, sucesos, vuelo };
  },
  // dónde da en un asteroide un proyectil que va de `antes` a `ahora`, si da en uno antes que en el escudo de `choque` (o null)
  enRoca(antes, ahora, choque, asteroides) {
    const s = AR.geo.roca(antes, ahora, asteroides);
    if (s === null) return null;
    const largo = AR.geo.dist(antes, ahora);
    if (choque && largo > 0 && AR.geo.dist(antes, choque.punto) / largo <= s) return null;
    return { x: antes.x + (ahora.x - antes.x) * s, y: antes.y + (ahora.y - antes.y) * s };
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
    return orden.flatMap(g => {
      const blanco = naves.find(n => n.id === g.a);
      return AR.turno.recibe(blanco, AR.turno.esquivado(blanco, g));
    });
  },
  // el golpe de un proyectil contra una nave que esquiva (motores a tope) pierde esa parte de su daño; los instantáneos no se esquivan
  esquivado(blanco, g) {
    const parte = g.instantaneo ? 0 : blanco.esquiva;
    return parte > 0 ? { ...g, dano: g.dano * (1 - parte) } : g;
  },
  // un golpe sobre una nave: su suceso (con el EMP, si lo lleva, aplicado al sector tocado), el de un módulo que se rompe o se aturde
  // ('averia', con su hueco y `roto` o `aturdido`) y el de su caída si cae
  recibe(blanco, g) {
    const antes = blanco.viva;
    const r = blanco.recibe(g.dano, g.tipo, g.desde, g.atraviesa).valor;
    const aturdido = g.emp > 0 && blanco.viva ? blanco.aturde(r.sector, g.emp) : -1;
    const sucesos = [{ suceso: g.suceso, t: g.t, de: g.de, a: g.a, torre: g.torre, proyectil: g.id, tipo: g.tipo, sector: r.sector, quitado: r.quitado, emp: g.emp, ...(g.instantaneo && { instantaneo: true }) }];
    if (r.averia && r.averia.roto) sucesos.push({ suceso: 'averia', t: g.t, nave: blanco.id, hueco: r.averia.hueco, roto: true });
    if (aturdido >= 0) sucesos.push({ suceso: 'averia', t: g.t, nave: blanco.id, hueco: aturdido, aturdido: true });
    if (antes && !blanco.viva) sucesos.push({ suceso: 'destruida', t: g.t, nave: blanco.id });
    return sucesos;
  },

  // el fuego de apoyo de la estación (ADR 351) en el instante t: si cae en este paso (el de reglas.apoyo.instante) y la estación sigue viva, un golpe a cada nave viva
  // de otro bando dentro de su zona, desde la estación, y el suceso del bombardeo para animarlo. Devuelve { golpes, sucesos }
  apoyo(naves, apoyo, t, paso) {
    const de = apoyo && naves.find(n => n.id === apoyo.de);
    if (!de || !de.viva || Math.round(t / paso) !== Math.round(apoyo.instante / paso)) return { golpes: [], sucesos: [] };   // sin estación no hay apoyo
    const dentro = naves.filter(n => n.viva && n.bando !== apoyo.bando && AR.geo.dist(n, apoyo.zona) <= apoyo.zona.radio);
    const golpes = dentro.map(n => ({ suceso: 'apoyo', t, id: `${apoyo.de}:apoyo`, de: apoyo.de, a: n.id, torre: -1, tipo: apoyo.tipo, dano: apoyo.dano,
      desde: { x: de.x, y: de.y }, atraviesa: undefined, emp: 0, instantaneo: true }));
    return { golpes, sucesos: [{ suceso: 'bombardeo', t, de: apoyo.de, punto: { x: apoyo.zona.x, y: apoyo.zona.y }, radio: apoyo.zona.radio }] };
  },
  // un paso del turno: seguir al blanco, mover, recargar torres, escudo y antimisiles, reparar (la nave taller), chocar, volar los proyectiles, sostener haces y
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
    const reparaciones = AR.taller.repara(vivas, turno.paso, t);   // antes de los golpes: lo reparado ya cuenta en este paso
    const choques = AR.choques.resuelve(vivas, { ...reglas.choques, radioEscudo: reglas.escudo.radio }, t);
    const aire = AR.turno.vuela(naves, vuelo, reglas, t);
    const rocas = reglas.asteroides || [];
    const enCurso = naves.filter(n => n.viva).flatMap(n => AR.turno.enCursoDe(n, naves, t, turno.paso, rocas));
    const nuevos = naves.filter(n => n.viva && n.fuego).flatMap(n => AR.turno.disparosDe(n, naves, t, rocas));   // una nave que cae en un choque ya no dispara, ni la que tiene el fuego apagado
    const salen = AR.turno.salen([...enCurso, ...nuevos]);
    const apoyo = AR.turno.apoyo(naves, reglas.apoyo, t, turno.paso);
    const golpes = AR.turno.aplica(naves, [...aire.golpes, ...salen.golpes, ...apoyo.golpes]);
    return { sucesos: [...reparaciones, ...choques, ...aire.sucesos, ...apoyo.sucesos, ...golpes], vuelo: [...aire.vuelo, ...salen.nuevos] };
  },
  // la chatarra de un paso: cada nave que ha caído deja su pieza y las naves del jugador recogen las que tienen a su alcance. Devuelve los
  // sucesos de lo recogido
  chatarra(naves, chatarra, sucesos, t) {
    for (const s of sucesos.filter(x => x.suceso === 'destruida')) chatarra.deja(naves.find(n => n.id === s.nave));
    return chatarra.recoge(naves, t);
  },
  // ejecuta el turno entero sobre las naves (las cambia) con los proyectiles que ya estaban en el aire (al empezar actúa lo que el capitán
  // hace de golpe y al acabar su habilidad empieza a contar la espera), y devuelve { cuadros, sucesos,
  // vuelos, restos, proyectiles }: una foto de las naves, otra de los proyectiles y otra de la chatarra en el mapa por paso, y los
  // proyectiles que siguen en el aire al acabar; al acabar, las órdenes que siguen a un blanco se quedan mirando a donde acabó.
  // reglas = { turno, movimiento, choques, escudo, proyectiles } de las cifras; chatarra = AR.Chatarra del combate (o nada)
  ejecuta(naves, reglas, proyectiles = [], chatarra = null) {
    const turno = reglas.turno;
    const cuadros = [];
    const vuelos = [];
    const restos = [];
    const sucesos = [];
    let vuelo = proyectiles;
    for (const n of naves.filter(x => x.viva)) n.empiezaTurno();   // lo que hace el capitán al empezar (rellenar el escudo)
    for (let i = 0; i < AR.rumbo.pasos(turno); i++) {
      const r = AR.turno.paso(naves, reglas, i * turno.paso, vuelo);
      vuelo = r.vuelo;
      sucesos.push(...r.sucesos);
      if (chatarra) sucesos.push(...AR.turno.chatarra(naves, chatarra, r.sucesos, i * turno.paso));
      cuadros.push(naves.map(n => n.foto()));
      vuelos.push(vuelo.map(p => ({ ...p })));
      restos.push(chatarra ? chatarra.piezas : []);
    }
    for (const n of naves.filter(x => x.viva)) {
      n.sigue(AR.turno.prioritario(n, naves));   // la orden que sigue a un blanco queda mirando adonde acabó
    }
    for (const n of naves) n.acabaTurno();   // la habilidad que se usó empieza su espera
    return { cuadros, sucesos, vuelos, restos, proyectiles: vuelo };
  },
};

;
// Fans of Armada · dominio · IA: la orden del enemigo para un turno. Busca quedarse a una fracción de su mayor alcance, va rodeando al
// blanco hacia el lado de su escudo que tiene apagado y se pone de costado a él (donde disparan todas sus torres). Sin
// azar: el mismo tablero da la misma orden.
'use strict';
AR.ia = {
  // de los dos costados posibles hacia el blanco, el que menos obliga a girar
  deCostado(nave, punto, blanco) {
    const alBlanco = AR.geo.rumbo(punto, blanco);
    const opciones = [alBlanco + 90, alBlanco - 90];
    opciones.sort((a, b) => Math.abs(AR.geo.dif(nave.orientacion, a)) - Math.abs(AR.geo.dif(nave.orientacion, b)));
    return AR.geo.norm(opciones[0]);
  },
  // la pose a la que quiere ir la nave este turno (flanqueo, tarea 743): prueba `cfg.flanco.puntos` sitios alrededor del blanco, a una
  // fracción (cfg.distancia) de su mayor alcance, el primero el de siempre (rodeándolo cfg.rodeo grados desde donde está) y los demás
  // repartidos a partes iguales; se queda con el que menos cuesta: cfg.flanco.escudo si el sector del escudo del blanco que quedaría de
  // cara está encendido (0 si está apagado) más lo que se aparta del de siempre (de 0 a 1 por media vuelta, × cfg.flanco.giro). Así busca
  // el lado apagado del blanco si le cae a mano. Una nave que no dispara no gana nada rodeándolo y va a lo de siempre. Cada sitio, dentro
  // del mapa. `visto` (opcional): los sectores apagados del blanco al empezar el turno (la IA no ve lo que el jugador cambia mientras
  // planifica, como un rival de verdad); sin él, los de ahora. Sin azar; si empatan, el primero
  orden(nave, blanco, cfg, mapa, visto) {
    const base = AR.geo.rumbo(blanco, nave) + cfg.rodeo;
    const encendido = nave.fuego === false ? () => 0 : AR.ia.encendido(blanco, visto);
    let mejor = null;
    for (let k = 0; k < cfg.flanco.puntos; k++) {
      const giro = AR.geo.norm(k * 360 / cfg.flanco.puntos);
      const punto = AR.geo.dentro(AR.geo.avanza(blanco, base + giro, nave.alcanceMaximo * cfg.distancia), mapa);
      const coste = cfg.flanco.escudo * encendido(AR.geo.rumbo(blanco, punto)) + cfg.flanco.giro * Math.abs(giro) / 180;
      if (!mejor || coste < mejor.coste - 1e-9) mejor = { punto, coste };
    }
    return { x: mejor.punto.x, y: mejor.punto.y, orientacion: AR.ia.deCostado(nave, mejor.punto, blanco) };
  },
  // para cada rumbo desde el blanco: 1 si el sector de su escudo que mira hacia ahí está encendido y 0 si está apagado (`apagados`: los
  // que se ven; sin ellos, los de ahora). Un punto suelto, sin escudo, da 1 en todos: ningún lado es mejor
  encendido(blanco, apagados) {
    const vistos = apagados || blanco.apagados || [];
    return rumbo => (vistos.includes(AR.geo.sector(blanco.orientacion, rumbo)) ? 0 : 1);
  },
  // los sectores del escudo que apaga: ninguno. Desde que la IA rodea hacia el lado apagado (tarea 743), apagar el de detrás pierde contra
  // quien rodea (banco de planes, escenario 5: 5-15); con los cuatro encendidos, concentrar ya no le gana con claridad (escenario 5b)
  apagados() {
    return [];
  },
  // si usa la habilidad de su capitán este turno: lista y útil (los motores siempre, para esquivar; la andanada a tiro; los escudos si le
  // queda poco)
  habilidad(nave, blanco, cfg) {
    if (!nave.habilidadLista) return false;
    const d = AR.geo.dist(nave, blanco);
    const h = cfg.habilidad;
    const e = nave.foto().defensas;
    const util = {
      motores: () => true,
      andanada: () => d < nave.alcanceMaximo * h.cerca,
      escudos: () => AR.SECTORES.reduce((t, s) => t + e.escudo[s], 0) < h.escudo * AR.SECTORES.reduce((t, s) => t + e.tope[s], 0),
    }[nave.capitan.habilidad];
    return Boolean(util && util());
  },
  // la pose de una nave taller (ADR 350): junto a la aliada viva a la que más blindaje le falta (la más cercana si ninguna tiene daño), a
  // (su radio de reparación × cfg.taller.cerca) de adonde va (su pose en `destinos`, id -> pose de este turno; sin ella, de donde está),
  // del lado contrario al blanco y de costado a él.
  // Sin aliadas, null
  junto(nave, blanco, aliadas, cfg, mapa, destinos) {
    const otras = aliadas.filter(n => n.viva && n.id !== nave.id);
    if (!otras.length) return null;
    const falta = n => n.foto().defensas.max.blindaje - n.blindaje;
    otras.sort((a, b) => falta(b) - falta(a) || AR.geo.dist(nave, a) - AR.geo.dist(nave, b) || (a.id > b.id) - (a.id < b.id));
    const a = destinos[otras[0].id] || otras[0];
    const punto = AR.geo.dentro(AR.geo.avanza(a, AR.geo.rumbo(blanco, a), nave.reparacion.radio * cfg.taller.cerca), mapa);
    return { x: punto.x, y: punto.y, orientacion: AR.ia.deCostado(nave, punto, blanco) };
  },
  // el plan entero de una nave para un turno: su pose (la de una nave taller, junto a sus `aliadas`, adonde van según `destinos`), el
  // sectores del escudo que apaga y si usa la habilidad del capitán. `vistos` = id -> los sectores apagados de cada blanco al empezar el turno
  plan(nave, blanco, cfg, mapa, aliadas = [], destinos = {}, vistos = {}) {
    const pose = (nave.reparacion && AR.ia.junto(nave, blanco, aliadas, cfg, mapa, destinos)) || AR.ia.orden(nave, blanco, cfg, mapa, vistos[blanco.id]);
    return { ...pose, apagados: AR.ia.apagados(pose, blanco), habilidad: AR.ia.habilidad(nave, blanco, cfg) };
  },
  // los planes de las naves vivas de un bando (id -> plan): las taller las últimas, para ir adonde van sus aliadas este turno; las fijas
  // (la estación) no llevan plan. blancoDe(nave) da el blanco de cada una; `vistos`, como en plan
  planes(naves, blancoDe, cfg, mapa, vistos = {}) {
    const vivas = naves.filter(n => n.viva);
    const poses = {};
    for (const n of AR.ia.enOrden(naves).filter(x => !x.fija)) poses[n.id] = AR.ia.plan(n, blancoDe(n), cfg, mapa, vivas, poses, vistos);
    return poses;
  },
  // el orden en que planifican las naves vivas de un bando: las taller al final
  enOrden(naves) {
    const vivas = naves.filter(n => n.viva);
    return [...vivas.filter(x => !x.reparacion), ...vivas.filter(x => x.reparacion)];
  },
};

;
// Fans of Armada · dominio · ESCUADRAS: cómo se piden y cómo salen al mapa las naves de un bando. Una escuadra pedida se valida
// (cascos, capitanes) y sale en línea de frente centrada en su punto de salida, con cada nave montada con sus módulos y su daño de antes.
// Lo usan el combate (los dos bandos), los refuerzos y el convoy de una misión (AR.mision).
'use strict';
AR.escuadras = {
  // un sitio de salida que vale: { x, y, orientacion } con números
  pose(p) { return Boolean(p) && [p.x, p.y, p.orientacion].every(Number.isFinite); },

  // una escuadra pedida: cada nave es el nombre de un casco (con el capitán y los módulos de serie de su casco) o { casco, capitan, modulos, danos, huecos }
  // (huecos, opcional: los que tiene si son más que los de su casco, en la campaña)
  // (danos, opcional: lo que le falta de blindaje y casco al empezar, en la campaña; sectores, opcional: hacia dónde mira cada módulo, si no
  // son los huecos del casco por orden)
  // (capitan: una habilidad de cfg.capitanes, null sin habilidad, o sin la clave para el de su casco; modulos: ids de cfg.modulos, [] sin
  // ninguno, o sin la clave para los de serie). Resultado: [{ casco, capitan, modulos }], o 'escuadra-invalida' / 'casco-desconocido' /
  // 'capitan-desconocido' o 'huecos-invalidos' (menos que los de su casco o más de cfg.combate.maxHuecos); los módulos los comprueba AR.modulos.monta al montar cada nave
  pide(cfg, pedida) {
    if (!Array.isArray(pedida) || pedida.length < 1 || pedida.length > cfg.combate.maxNaves) return AR.error('escuadra-invalida');
    if (!pedida.every(n => typeof n === 'string' || (n !== null && typeof n === 'object'))) return AR.error('escuadra-invalida');
    const delCasco = c => (Object.hasOwn(cfg.cascos, c) ? cfg.cascos[c].capitan ?? null : null);
    const deSerie = c => (Object.hasOwn(cfg.cascos, c) ? cfg.cascos[c].modulos ?? [] : []);
    const naves = pedida.map(n => (typeof n === 'string' ? { casco: n, capitan: delCasco(n), modulos: deSerie(n) }
      : { casco: n.casco, capitan: n.capitan === undefined ? delCasco(n.casco) : n.capitan, modulos: n.modulos === undefined ? deSerie(n.casco) : n.modulos, sectores: n.sectores, danos: n.danos, huecos: n.huecos }));
    const sinCasco = naves.find(n => !Object.hasOwn(cfg.cascos, n.casco));
    if (sinCasco) return AR.error('casco-desconocido', { casco: sinCasco.casco });
    const sinCapitan = naves.find(n => n.capitan !== null && n.capitan !== undefined && !Object.hasOwn(cfg.capitanes || {}, n.capitan));
    const huecosMal = naves.find(n => n.huecos !== undefined && !(Number.isInteger(n.huecos) && n.huecos >= (cfg.cascos[n.casco].huecos ?? 0) && n.huecos <= cfg.combate.maxHuecos));
    if (huecosMal) return AR.error('huecos-invalidos', { casco: huecosMal.casco, huecos: huecosMal.huecos });
    return sinCapitan ? AR.error('capitan-desconocido', { capitan: sinCapitan.capitan }) : AR.ok(naves);
  },

  // las naves de un bando en línea de frente: centradas en `sitio` (el del bando en cfg.combate, si no se da), separadas `separacion` en
  // perpendicular a su orientación y todas con esa orientación. naves = las de pide. como = { desde, prefijo, escolta }: sus ids son
  // `${prefijo}-${desde + 1}` y siguientes (prefijo: el bando, si no se da) y `escolta` las marca como naves escoltadas (del bando, pero
  // sin órdenes del jugador). Resultado: las naves en orden, o el error de la primera que no valga
  linea(cfg, bando, naves, sitio = cfg.combate[bando], como = {}) {
    const { desde = 0, prefijo = bando, escolta = false } = como;
    const hechas = [];
    for (let i = 0; i < naves.length; i++) {
      const nave = AR.escuadras.monta(cfg, naves[i], { id: `${prefijo}-${desde + i + 1}`, bando, escolta },
        AR.geo.avanza(sitio, sitio.orientacion + 90, (i - (naves.length - 1) / 2) * cfg.combate.separacion), sitio.orientacion);
      if (!nave.ok) return nave;
      hechas.push(nave.valor);
    }
    return AR.ok(hechas);
  },
  // una nave pedida, montada con sus módulos y con su daño de antes, en un punto. Resultado: la nave, o el error de sus módulos o de la nave
  monta(cfg, pedida, quien, punto, orientacion) {
    const { casco, capitan, modulos, sectores, danos, huecos } = pedida;
    const montado = AR.modulos.monta({ ...cfg.cascos[casco], capitan, ...(sectores && { sectores }), ...(huecos !== undefined && { huecos }) }, modulos, cfg.modulos);
    if (!montado.ok) return montado;
    const nave = AR.Nave.nueva(montado.valor, cfg.armas, cfg.multiplicadores,
      { ...quien, casco, x: punto.x, y: punto.y, orientacion }, cfg.movimiento, cfg.capitanes, { catalogo: cfg.modulos, reglas: cfg.averias });
    if (!nave.ok) return nave;
    const desgaste = danos ? nave.valor.desgasta(danos) : AR.ok(null);
    return desgaste.ok ? nave : desgaste;
  },
};

;
// Fans of Armada · dominio · MISIÓN: lo que trae un escenario de campaña al combate (ADR 345, 348, 350 y 351): su objetivo, los refuerzos
// del enemigo, los asteroides, si lo lleva, el convoy (una nave del bando del jugador que no recibe sus órdenes, sigue una ruta fija desde
// el principio y tiene que llegar viva al objetivo) y, si lo lleva, el fuego de apoyo de la estación del jefe: cada pocos turnos marca al
// planificar una zona sobre la nave del jugador más cercana a la estación y, a mitad del turno, golpea a las que sigan dentro. Se gana al
// cumplir el objetivo (aunque queden enemigos) y se pierde si caen todas las naves del jugador o el convoy, o si pasa el turno `limite`
// del escenario sin cumplirlo.
'use strict';
AR.mision = {
  // la misión de un escenario: escenario = { objetivo: { x, y, radio, turnos }, refuerzos: [{ turno, naves, sitio }], asteroides: [{ x, y, r }],
  // convoy: { casco, salida, ruta }, apoyo: { desde, cada, instante, radio, dano, tipo }, limite (opcional: el último turno para cumplirlo) }. Un objetivo { destruir } cuenta las naves de
  // ese casco entre las enemigas y los refuerzos. Las naves de los refuerzos se hacen ya (con ids que siguen a las `enemigas` del principio) y entran
  // al empezar su turno. Resultado: { objetivo, refuerzos: [{ turno, naves }], asteroides, escoltadas, apoyo, zona }, o 'objetivo-invalido' /
  // 'asteroides-invalidos' / 'refuerzos-invalidos' (un turno que no sea entero mayor que 1, o un sitio sin x, y u orientación) /
  // 'convoy-invalido' / 'apoyo-invalido' / 'limite-invalido' (o el error de una nave)
  de(cfg, escenario, enemigas) {
    const objetivo = AR.Objetivo.nuevo(AR.mision.conTotal(escenario));
    if (!objetivo.ok) return objetivo;
    const asteroides = escenario.asteroides ?? [];
    const roca = a => a && Number.isFinite(a.x) && Number.isFinite(a.y) && a.r > 0;
    if (!Array.isArray(asteroides) || !asteroides.every(roca)) return AR.error('asteroides-invalidos');
    const refuerzos = AR.mision.refuerzos(cfg, escenario.refuerzos ?? [], enemigas);
    if (!refuerzos.ok) return refuerzos;
    const convoy = escenario.convoy ? AR.mision.convoy(cfg, escenario.convoy) : AR.ok([]);
    if (!convoy.ok) return convoy;
    if (escenario.apoyo && !AR.mision.apoyoBien(escenario.apoyo, cfg)) return AR.error('apoyo-invalido');
    const limite = escenario.limite ?? null;
    if (limite !== null && !(Number.isInteger(limite) && limite > 0)) return AR.error('limite-invalido', { limite });
    return AR.ok({ limite, objetivo: objetivo.valor, refuerzos: refuerzos.valor, asteroides: asteroides.map(a => ({ x: a.x, y: a.y, r: a.r })), escoltadas: convoy.valor,
      apoyo: escenario.apoyo ? { ...escenario.apoyo } : null, zona: null });
  },
  // el objetivo del escenario; uno de destruir lleva además `total`: cuántas naves de ese casco saca (al principio y en los refuerzos)
  conTotal(escenario) {
    const o = escenario.objetivo;
    if (!o || o.destruir === undefined) return o;
    const cascos = [...(escenario.enemigas ?? []), ...(escenario.refuerzos ?? []).flatMap(r => r.naves ?? [])].map(n => (typeof n === 'string' ? n : n && n.casco));
    return { ...o, total: cascos.filter(c => c === o.destruir).length };
  },
  // el fuego de apoyo vale si sale de un casco que existe, cada un número entero de turnos, a un instante dentro del turno, con radio y
  // daño positivos y un tipo de daño que existe
  apoyoBien(a, cfg) {
    return Object.hasOwn(cfg.cascos, a.desde) && Number.isInteger(a.cada) && a.cada > 0 && a.instante >= 0 && a.instante < cfg.turno.duracion
      && a.radio > 0 && a.dano > 0 && Object.hasOwn(cfg.multiplicadores, a.tipo);
  },
  // al empezar a planificar un turno: si toca fuego de apoyo (el turno es múltiplo de `cada`) y su estación sigue viva, la zona que marca,
  // centrada en la nave viva del jugador (o del convoy) más cercana a la estación; si no, ninguna. Devuelve la zona, o null
  apunta(m, propias, enemigos, turno) {
    const a = m.apoyo;
    const estacion = a && enemigos.find(n => n.viva && n.casco === a.desde);
    const vivas = propias.filter(n => n.viva);
    if (!estacion || turno % a.cada !== 0 || !vivas.length) {
      m.zona = null;
      return null;
    }
    vivas.sort((x, y) => AR.geo.dist(estacion, x) - AR.geo.dist(estacion, y) || (x.id > y.id) - (x.id < y.id));
    m.zona = { x: vivas[0].x, y: vivas[0].y, radio: a.radio, de: estacion.id };
    return { ...m.zona };
  },
  // las reglas del fuego de apoyo para AR.turno.ejecuta (la zona marcada, cuándo cae, su daño y desde dónde), o null si este turno no hay
  // o su estación ha caído
  reglasApoyo(m, enemigos) {
    const z = m.zona;
    const estacion = z && enemigos.find(n => n.id === z.de && n.viva);
    if (!estacion) return null;
    const a = m.apoyo;
    return { zona: { x: z.x, y: z.y, radio: z.radio }, instante: a.instante, dano: a.dano, tipo: a.tipo, de: estacion.id, bando: estacion.bando };
  },
  // las naves de los refuerzos de un escenario, ya hechas, con ids a partir de `desde`. Resultado: [{ turno, naves }], o
  // 'refuerzos-invalidos' (o el error de una nave)
  refuerzos(cfg, lista, desde) {
    if (!Array.isArray(lista)) return AR.error('refuerzos-invalidos');
    const hechos = [];
    let id = desde;
    for (const r of lista) {
      if (!(r && Number.isInteger(r.turno) && r.turno > 1 && AR.escuadras.pose(r.sitio))) return AR.error('refuerzos-invalidos', { turno: r && r.turno });
      const pedidas = AR.escuadras.pide(cfg, r.naves);
      const naves = pedidas.ok ? AR.escuadras.linea(cfg, 'enemigo', pedidas.valor, r.sitio, { desde: id }) : pedidas;
      if (!naves.ok) return naves;
      hechos.push({ turno: r.turno, naves: naves.valor });
      id += naves.valor.length;
    }
    return AR.ok(hechos);
  },
  // el convoy: c = { casco, salida: { x, y, orientacion }, ruta: [{ x, y, orientacion }] }. Una nave escoltada (id 'convoy-1') que sale ya
  // con la orden de recorrer la ruta entera (metida en el mapa, como cualquier orden), sin parar en los pasos intermedios. Resultado: [la nave], o 'convoy-invalido' (o el error de
  // la nave)
  convoy(cfg, c) {
    const bien = c && Object.hasOwn(cfg.cascos, c.casco) && AR.escuadras.pose(c.salida) && Array.isArray(c.ruta) && c.ruta.length > 0 && c.ruta.every(AR.escuadras.pose);
    if (!bien) return AR.error('convoy-invalido');
    const pedida = AR.escuadras.pide(cfg, [c.casco]);
    const naves = pedida.ok ? AR.escuadras.linea(cfg, 'jugador', pedida.valor, c.salida, { prefijo: 'convoy', escolta: true }) : pedida;
    if (!naves.ok) return naves;
    const nave = naves.valor[0];
    const [primero, ...siguientes] = c.ruta.map(p => ({ ...AR.geo.dentro(p, cfg.mapa), orientacion: p.orientacion }));
    const sitio = { ...primero, siguientes };
    nave.fijaOrden({ ...sitio, modo: 'rapido', viaje: AR.rumbo.viaje(nave.cinematica(), sitio, 'rapido', cfg.turno, cfg.movimiento) });
    return AR.ok([nave]);
  },
  // quién gana con esta misión en el turno que toca jugar: 'enemigo' si caen todas las naves del jugador o alguna escoltada, 'jugador'
  // si se cumple el objetivo, 'enemigo' si ya ha pasado el turno límite sin cumplirlo, '' si sigue
  ganador(jugadores, m, turno) {
    if (!jugadores.some(n => n.viva) || m.escoltadas.some(n => !n.viva)) return 'enemigo';
    if (m.objetivo.cumplido) return 'jugador';
    return m.limite !== null && turno > m.limite ? 'enemigo' : '';
  },
  // acaba un turno: con convoy, el objetivo cuenta sus naves en vez de las del jugador; las enemigas cuentan siempre (las de un objetivo de destruir)
  cuenta(m, jugadores, enemigos) {
    m.objetivo.cuenta([...(m.escoltadas.length ? m.escoltadas : jugadores), ...enemigos]);
  },
  // lo que pinta la pantalla: el objetivo, los asteroides, el turno de los refuerzos que faltan, la ruta que le queda al convoy y la zona
  // del fuego de apoyo de este turno (o null) y los turnos que quedan para cumplir el objetivo (contando este; null sin límite)
  estado(m, turno) {
    const ruta = m.escoltadas.filter(n => n.viva && n.orden).map(n => ({ id: n.id, pasos: [{ x: n.orden.x, y: n.orden.y }, ...n.orden.siguientes.map(s => ({ x: s.x, y: s.y }))] }));
    return { objetivo: m.objetivo.estado(), asteroides: m.asteroides.map(a => ({ ...a })), refuerzos: m.refuerzos.map(r => ({ turno: r.turno, naves: r.naves.length })), convoy: ruta,
      apoyo: m.zona && { x: m.zona.x, y: m.zona.y, radio: m.zona.radio }, quedan: m.limite === null ? null : Math.max(0, m.limite - turno + 1) };
  },
};

;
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
  #mision;   // la de un escenario de campaña (AR.mision.de): { objetivo (AR.Objetivo), refuerzos: [{ turno, naves }], asteroides, escoltadas }; null en la escaramuza
  #trampas = { jugador: AR.TRAMPAS_APAGADAS, enemigo: AR.TRAMPAS_APAGADAS };   // las del laboratorio por bando
  #llegados = [];   // los sucesos de los refuerzos que ya han entrado este turno, para darlos al ejecutarlo

  constructor(jugadores, enemigos, chatarra = AR.Chatarra.nueva(null).valor, mision = null) {
    this.#jugadores = jugadores;
    this.#enemigos = enemigos;
    this.#chatarra = chatarra;
    this.#mision = mision;
  }

  // cfg = las cifras (ARMADA); propias y enemigas = de 1 a cfg.combate.maxNaves naves (ver AR.escuadras.pide); sin enemigas, el enemigo saca las
  // mismas que el jugador. Resultado: el combate, o 'escuadra-invalida' / 'casco-desconocido' / 'capitan-desconocido' / 'chatarra-invalida' /
  // 'salida-invalida'
  // (o el error de una nave o de sus módulos)
  // escenario = el de un escenario de campaña (cfg.campana), o nada en la escaramuza: sus salidas, su objetivo, sus refuerzos y sus asteroides
  // (ver AR.mision.de)
  static nuevo(cfg, propias, enemigas = propias, escenario = null) {
    const bandos = [AR.escuadras.pide(cfg, propias), AR.escuadras.pide(cfg, enemigas)];
    const mala = bandos.find(b => !b.ok);
    if (mala) return mala;
    const salida = bando => escenario?.salida?.[bando] ?? cfg.combate[bando];
    if (escenario && !['jugador', 'enemigo'].every(b => AR.escuadras.pose(salida(b)))) return AR.error('salida-invalida');
    const [jugadores, enemigos] = ['jugador', 'enemigo'].map((bando, i) => AR.escuadras.linea(cfg, bando, bandos[i].valor, salida(bando)));
    const chatarra = AR.Chatarra.nueva(cfg.chatarra ?? null);
    const fallo = [jugadores, enemigos, chatarra].find(b => !b.ok);
    if (fallo) return fallo;
    const mision = escenario ? AR.mision.de(cfg, escenario, enemigas.length) : AR.ok(null);
    if (!mision.ok) return mision;
    const combate = new Combate(jugadores.valor, enemigos.valor, chatarra.valor, mision.valor);
    combate.#apunta();
    return AR.ok(combate);
  }
  get turno() { return this.#turno; }
  // las naves de cada bando, en el orden en que salieron (los ids siguen ese orden)
  get jugadores() { return this.#jugadores; }
  get enemigos() { return this.#enemigos; }
  // 'jugador' o 'enemigo' si ya hay ganador (caen todas las naves del otro), 'empate' si caen todas a la vez, '' si sigue. En un escenario
  // de campaña gana el jugador al cumplir el objetivo (aunque queden enemigos) y pierde si caen todas sus naves o su convoy (AR.mision)
  get ganador() {
    if (this.#mision) return AR.mision.ganador(this.#jugadores, this.#mision, this.#turno);
    const j = this.#jugadores.some(n => n.viva);
    const e = this.#enemigos.some(n => n.viva);
    if (j && e) return '';
    if (!j && !e) return 'empate';
    return j ? 'jugador' : 'enemigo';
  }
  // la chatarra: las piezas que quedan en el mapa y lo que ha recogido el jugador
  get chatarra() { return { piezas: this.#chatarra.piezas, recogida: this.#chatarra.recogida }; }
  // lo que pinta la pantalla de la misión (AR.mision.estado); null en la escaramuza
  get mision() { return this.#mision && AR.mision.estado(this.#mision, this.#turno); }
  // las naves escoltadas de la misión (el convoy): del bando del jugador, pero sin sus órdenes ni en su escuadra
  get escoltadas() { return this.#mision ? this.#mision.escoltadas : []; }
  // las reglas del turno con el terreno de la misión: sus asteroides y, si toca, el fuego de apoyo
  #conTerreno(reglas) {
    const m = this.#mision;
    return m ? { ...reglas, asteroides: m.asteroides, apoyo: AR.mision.reglasApoyo(m, this.#enemigos) } : reglas;
  }
  // al empezar a planificar un turno, la zona del fuego de apoyo de la misión, si toca (AR.mision.apunta)
  #apunta() {
    if (this.#mision) AR.mision.apunta(this.#mision, [...this.#jugadores, ...this.escoltadas], this.#enemigos, this.#turno);
  }
  // entran los refuerzos de este turno: pasan a las naves del enemigo, que ya pueden recibir órdenes. Se llama antes de dar las órdenes del
  // enemigo (y ejecuta lo hace por si no): una segunda vez no hace nada. Devuelve las naves que han entrado
  entran() {
    const m = this.#mision;
    if (!m) return [];
    const llegan = m.refuerzos.filter(r => r.turno <= this.#turno);
    m.refuerzos = m.refuerzos.filter(r => r.turno > this.#turno);
    for (const r of llegan) this.#enemigos = [...this.#enemigos, ...r.naves];
    for (const n of llegan.flatMap(r => r.naves)) n.trampea(this.#trampas.enemigo);
    this.#llegados.push(...llegan.map(r => ({ suceso: 'refuerzo', t: 0, naves: r.naves.map(n => n.id) })));
    return llegan.flatMap(r => r.naves);
  }
  // trampas del laboratorio para un bando ('jugador', con sus escoltadas, o 'enemigo', con los refuerzos que entren después): ver
  // AR.Nave#trampea. Resultado: las trampas normalizadas, o 'bando-desconocido'
  trampea(bando, trampas) {
    if (bando !== 'jugador' && bando !== 'enemigo') return AR.error('bando-desconocido', { bando });
    const naves = bando === 'jugador' ? [...this.#jugadores, ...this.escoltadas] : this.#enemigos;
    for (const n of naves) n.trampea(trampas);
    const puestas = naves.length ? naves[0].trampas : Object.freeze({ escudo: Boolean(trampas?.escudo), invencible: Boolean(trampas?.invencible), recarga: Boolean(trampas?.recarga) });
    this.#trampas = { ...this.#trampas, [bando]: puestas };
    return AR.ok(puestas);
  }
  // las naves vivas de un bando ('jugador' o 'enemigo') se quedan sin orden: frenan hasta pararse (las del jugador salen además de la
  // formación). Lo usa el laboratorio al quitarle la IA a un bando. Resultado: cuántas, o 'bando-desconocido'
  detiene(bando) {
    if (bando !== 'jugador' && bando !== 'enemigo') return AR.error('bando-desconocido', { bando });
    const vivas = (bando === 'jugador' ? this.#jugadores : this.#enemigos).filter(n => n.viva);
    for (const n of vivas) {
      n.fijaOrden(null);
      if (bando === 'jugador') this.#formacion = this.#formacion.sale(n.id);
    }
    return AR.ok(vivas.length);
  }
  // las trampas de cada bando ({ jugador, enemigo })
  get trampas() { return { jugador: this.#trampas.jugador, enemigo: this.#trampas.enemigo }; }
  // los proyectiles en el aire ahora mismo (copias para pintar)
  get proyectiles() { return this.#vuelo.map(p => ({ ...p })); }
  fotos() { return [...this.#jugadores, ...this.escoltadas, ...this.#enemigos].map(n => n.foto()); }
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

  // enciende (si = true) o apaga un sector del escudo de una nave del jugador; su carga se reparte con los demás y se conserva de un turno
  // a otro. reglas = { escudo }. Resultado: los sectores apagados, o los errores de planifica / 'sector-desconocido' / 'sin-sectores'
  enciende(id, sector, si, reglas) {
    const nave = this.#activa(id);
    return nave.ok ? nave.valor.enciende(sector, si, reglas.escudo.traspaso) : nave;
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
  // el plan de una nave enemiga: la habilidad del capitán (antes que la orden: los motores cambian cómo viaja), su orden y los sectores del
  // escudo que apaga. La IA solo pide la habilidad lista y da sectores que existen; si no, se queda como estaba (sin habilidad, con el
  // escudo de antes)
  #ordenaEnemiga(nave, plan, reglas) {
    if (plan.habilidad) nave.pideHabilidad(true);
    this.#ordena(nave, plan, 'rapido', reglas);
    if (plan.apagados !== undefined) nave.apaga(plan.apagados, reglas.escudo.traspaso);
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
  // ejecuta el turno con las órdenes del enemigo: poses = { [id de nave enemiga]: pose } (la pose puede traer `apagados`: los sectores del
  // escudo que deja apagados; y `habilidad`: true para usar la del capitán). Las naves enemigas caídas no reciben orden y una viva sin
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
    const r = AR.turno.ejecuta([...this.#jugadores, ...this.escoltadas, ...this.#enemigos], this.#conTerreno(reglas), this.#vuelo, this.#chatarra);
    this.#vuelo = r.proyectiles;
    if (this.#mision) AR.mision.cuenta(this.#mision, this.#jugadores, this.#enemigos);
    this.#turno += 1;
    this.#apunta();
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

;
// Fans of Armada · dominio · ASTILLERO: la flota de la campaña entre escenarios y lo que se hace con ella en el astillero (ADR 346 y 347).
// La flota es { v: 2, chatarra, nodo, ampliar, naves: [{ casco, capitan, modulos, danos: { blindaje, casco }, extra }] } (nodo: el que
// toca jugar en el sistema, ARMADA.sistema.nodos; danos: los puntos que le faltan a cada capa; extra: huecos de más de esa nave; ampliar:
// los huecos de más que ha ganado y aún no ha dado a ninguna nave, ADR 351; los dos, 0 si no vienen) y es lo único que se guarda. Al acabar un escenario
// ninguna nave se pierde (ADR 361): todas vuelven sin los módulos rotos (el hueco queda vacío) y como mucho a media vida (la caída, justo
// a media vida); si se ganó, las vivas se curan gratis la mitad, se suma la chatarra recogida, se pasa al nodo siguiente y se recluta la
// nave del escenario; si se perdió, no se suma la chatarra y se repite el escenario. En el astillero se repara (1 de chatarra por punto) y
// se montan módulos de una oferta fija. Funciones puras: cada una devuelve una flota nueva.
'use strict';
AR.astillero = (() => {
  const CAPAS = ['blindaje', 'casco'];
  const entera = v => Number.isInteger(v) && v >= 0;
  const copia = f => ({ v: 2, chatarra: f.chatarra, nodo: f.nodo, ampliar: f.ampliar ?? 0,
    naves: f.naves.map(n => ({ ...n, modulos: [...n.modulos], danos: { ...n.danos }, extra: n.extra ?? 0 })) });
  // los huecos de una nave de la flota: los de su casco y los de más que le han dado
  const huecosDe = (n, cascos) => (cascos[n.casco].huecos ?? 0) + (n.extra ?? 0);
  // una nave de serie de un casco: su capitán y sus módulos de serie, sin daño
  const deSerie = (c, cascos) => ({ casco: c, capitan: cascos[c].capitan ?? null, modulos: [...(cascos[c].modulos ?? [])], danos: { blindaje: 0, casco: 0 }, extra: 0 });

  // la flota de partida de la campaña: las naves de cfg.sistema.inicio, de serie, en el primer nodo. cfg = ARMADA
  function nueva(cfg, chatarra = 0) {
    return { v: 2, chatarra, nodo: 0, ampliar: 0, naves: cfg.sistema.inicio.map(c => deSerie(c, cfg.cascos)) };
  }

  // si una flota leída de la partida guardada vale: cascos, capitanes y módulos que existen, daños y chatarra enteros, nodo del sistema y
  // no más naves que las de un combate. Una de la versión 1 (antes del sistema, ADR 346) se pasa a la 2 en el primer nodo, con sus naves:
  // no dice si ganó el pecio. Resultado: la flota (copia), o 'flota-invalida'
  function valida(guardada, cfg) {
    const f = guardada && guardada.v === 1 ? { ...guardada, v: 2, nodo: 0 } : guardada;
    const bien = Boolean(f) && f.v === 2 && entera(f.chatarra) && entera(f.nodo) && f.nodo <= cfg.sistema.nodos.length && entera(f.ampliar ?? 0)
      && navesBien(f.naves, cfg);
    return bien ? AR.ok(copia(f)) : AR.error('flota-invalida');
  }
  // de 1 a las de un combate, y cada una válida
  function navesBien(naves, cfg) {
    return Array.isArray(naves) && naves.length > 0 && naves.length <= cfg.combate.maxNaves && naves.every(n => naveBien(n, cfg));
  }
  // si una nave guardada vale: casco, capitán y módulos que existen, no más módulos que huecos y daños enteros
  function naveBien(n, cfg) {
    const { cascos, capitanes, modulos } = cfg;
    if (!n || !Object.hasOwn(cascos, n.casco) || !(n.capitan === null || Object.hasOwn(capitanes, n.capitan)) || !entera(n.extra ?? 0)) return false;
    const huecos = Array.isArray(n.modulos) && n.modulos.length <= huecosDe(n, cascos) && n.modulos.every(m => m === null || Object.hasOwn(modulos, m));
    return huecos && Boolean(n.danos) && CAPAS.every(k => entera(n.danos[k]));
  }

  // las naves que pide el combate ({ casco, capitan, modulos, sectores, danos, huecos }): los huecos vacíos no van, cada módulo lleva el
  // sector de su hueco (sectores, en el mismo orden que modulos; un hueco de más no mira a ninguno) y `huecos` cuenta los de más
  function pedidas(f, cfg) {
    return f.naves.map(n => {
      const llenos = n.modulos.map((m, h) => h).filter(h => n.modulos[h]);
      const lados = cfg.cascos[n.casco].sectores ?? [];
      return { casco: n.casco, capitan: n.capitan, modulos: llenos.map(h => n.modulos[h]), sectores: llenos.map(h => lados[h] ?? null), danos: { ...n.danos },
        huecos: huecosDe(n, cfg.cascos) };
    });
  }
  // los daños de una nave sin pasar de los máximos de su casco con sus módulos de ahora (al cambiar un módulo pueden bajar)
  function acota(n, cfg) {
    const def = AR.modulos.monta({ ...cfg.cascos[n.casco], huecos: huecosDe(n, cfg.cascos) }, n.modulos.filter(Boolean), cfg.modulos).valor;
    return { ...n, danos: { blindaje: Math.min(n.danos.blindaje, Math.round(def.blindaje)), casco: Math.min(n.danos.casco, Math.round(def.casco) - 1) } };
  }

  // lo que le falta a cada capa tras el escenario: d = las defensas de su foto; max = los máximos de la nave con los módulos que le quedan
  // (sin contar los aturdidos ni los rotos en el combate); hundida y cura, las fracciones de cfg.sistema. Nunca le falta más de `hundida`
  // (así caer no sale mejor que acabar casi hundida) y, si se ganó, a la viva se le cura además `cura`
  function danosTras(d, max, viva, ganado, { hundida, cura }) {
    const capa = k => {
      const tope = max[k] * hundida;
      if (!viva) return Math.round(tope);
      const falta = Math.min(tope, Math.max(0, max[k] - d[k]));
      return Math.round(Math.max(0, ganado ? falta - max[k] * cura : falta));
    };
    return { blindaje: capa('blindaje'), casco: capa('casco') };
  }
  // los máximos de blindaje y casco de una nave de la flota con sus módulos
  function maximos(n, cfg) {
    const def = AR.modulos.monta({ ...cfg.cascos[n.casco], huecos: huecosDe(n, cfg.cascos) }, n.modulos.filter(Boolean), cfg.modulos).valor;
    return { blindaje: def.blindaje, casco: def.casco };
  }
  // la flota tras un escenario: fotos = las de las naves del jugador al acabar, en el orden de la flota (las de AR.Combate.fotos);
  // recogida = la chatarra del combate (solo se suma si se ha ganado: perder a propósito no da chatarra); ganado = si se ha superado el
  // escenario. Ninguna nave se pierde (ADR 361): una caída vuelve con la fracción `cfg.sistema.hundida` de cada capa por reparar; una viva,
  // con lo que le falta (como mucho esa misma fracción), y si se ha ganado se le cura gratis la fracción `cfg.sistema.cura` de cada capa.
  // Todas vuelven sin los módulos rotos. Una nave sin foto (no ha combatido) no cambia
  function trasCombate(f, fotos, recogida, cfg, ganado = false) {
    const chatarra = f.chatarra + (ganado ? Math.round(recogida) : 0);
    const naves = f.naves.map((n, i) => {
      const foto = fotos[i];
      if (!foto) return { ...n, modulos: [...n.modulos], danos: { ...n.danos } };
      const d = foto.defensas;
      const rotos = new Set((foto.averias || []).flatMap((h, i) => (h.roto ? [i] : [])));
      let montado = -1;   // los módulos del combate son los no vacíos de la flota, en orden: se emparejan así con sus huecos
      const modulos = n.modulos.map(m => {
        if (m === null) return null;
        montado += 1;
        return rotos.has(montado) ? null : m;
      });
      return acota({ ...n, modulos, danos: danosTras(d, maximos({ ...n, modulos }, cfg), foto.viva, ganado, cfg.sistema) }, cfg);
    });
    return { v: 2, chatarra, nodo: f.nodo, ampliar: f.ampliar ?? 0, naves };
  }

  // tras ganar un escenario: la flota pasa al nodo siguiente, se le une la nave que recluta el escenario (de serie, con sus daños), si
  // cabe en un combate, y suma los huecos de más de su premio (`premio.huecos`) para darlos en el astillero. Con el sistema ya acabado no
  // cambia nada
  function gana(f, escenario, cfg) {
    if (f.nodo >= cfg.sistema.nodos.length) return copia(f);
    const sigue = { ...copia(f), nodo: f.nodo + 1 };
    sigue.ampliar += escenario.premio?.huecos ?? 0;
    const r = escenario.recluta;
    if (r && sigue.naves.length < cfg.combate.maxNaves) sigue.naves.push(acota({ ...deSerie(r.casco, cfg.cascos), danos: { ...r.danos } }, cfg));
    return sigue;
  }

  // repara una capa ('blindaje' o 'casco') de una nave: tantos puntos como chatarra haya, hasta dejarla entera.
  // Resultado: la flota, o 'nave-desconocida' / 'capa-desconocida' / 'nada-que-reparar' / 'sin-chatarra'
  function repara(f, i, capa) {
    if (!f.naves[i]) return AR.error('nave-desconocida', { nave: i });
    if (!CAPAS.includes(capa)) return AR.error('capa-desconocida', { capa });
    const falta = f.naves[i].danos[capa];
    if (!(falta > 0)) return AR.error('nada-que-reparar');
    if (f.chatarra <= 0) return AR.error('sin-chatarra');
    const puntos = Math.min(falta, f.chatarra);
    const nueva = copia(f);
    nueva.chatarra -= puntos;
    nueva.naves[i].danos[capa] -= puntos;
    return AR.ok(nueva);
  }

  // monta en un hueco de una nave un módulo de la oferta, pagando su precio; el que hubiera se pierde. oferta = { modulos, precio };
  // vendidos = los de la oferta que ya se han montado en esta visita (cada uno, una vez). Si el cambio baja un máximo, el daño no pasa de
  // él. Resultado: { flota, vendidos }, o 'nave-desconocida' / 'hueco-desconocido' / 'fuera-de-oferta' / 'ya-vendido' / 'sin-chatarra'
  function monta(f, i, hueco, modulo, oferta, vendidos, cfg) {
    const cascos = cfg.cascos;
    const n = f.naves[i];
    if (!n) return AR.error('nave-desconocida', { nave: i });
    if (!(Number.isInteger(hueco) && hueco >= 0 && hueco < huecosDe(n, cascos))) return AR.error('hueco-desconocido', { hueco });
    if (!oferta.modulos.includes(modulo)) return AR.error('fuera-de-oferta', { modulo });
    if (vendidos.includes(modulo)) return AR.error('ya-vendido', { modulo });
    if (f.chatarra < oferta.precio) return AR.error('sin-chatarra');
    const nueva = copia(f);
    nueva.chatarra -= oferta.precio;
    const modulos = Array.from({ length: huecosDe(n, cascos) }, (_, k) => n.modulos[k] ?? null);
    modulos[hueco] = modulo;
    nueva.naves[i] = acota({ ...nueva.naves[i], modulos }, cfg);
    return AR.ok({ flota: nueva, vendidos: [...vendidos, modulo] });
  }

  // da a una nave uno de los huecos de más ganados (el premio del jefe): la nave tiene uno más, vacío.
  // Resultado: la flota, o 'nave-desconocida' / 'nada-que-ampliar'
  function amplia(f, i) {
    if (!f.naves[i]) return AR.error('nave-desconocida', { nave: i });
    if (!((f.ampliar ?? 0) > 0)) return AR.error('nada-que-ampliar');
    const nueva = copia(f);
    nueva.ampliar -= 1;
    nueva.naves[i].extra += 1;
    return AR.ok(nueva);
  }

  return { nueva, valida, pedidas, trasCombate, gana, repara, monta, amplia, huecosDe };
})();

;
// Fans of Armada · dominio · SISTEMA: el mapa del primer sistema solar de la campaña (ADR 347). Sus nodos (ARMADA.sistema.nodos) se
// juegan en orden; el que toca es el `nodo` de la flota (AR.astillero). Un nodo sin escenario en ARMADA.campana todavía no se puede jugar.
'use strict';
AR.sistema = {
  // los nodos con su estado: 'superado', 'siguiente' (el que toca) o 'cerrado'; jugable = tiene escenario
  nodos(f, cfg) {
    return cfg.sistema.nodos.map((id, i) => ({ id, estado: AR.sistema.estadoDe(i, f.nodo), jugable: Object.hasOwn(cfg.campana, id) }));
  },
  estadoDe(i, nodo) {
    if (i < nodo) return 'superado';
    return i === nodo ? 'siguiente' : 'cerrado';
  },
  // el id del escenario que toca jugar, o null si el sistema está acabado o el nodo aún no tiene escenario
  actual(f, cfg) {
    const id = cfg.sistema.nodos[f.nodo];
    return id && Object.hasOwn(cfg.campana, id) ? id : null;
  },
  // si ya se han superado todos los nodos
  acabado(f, cfg) {
    return f.nodo >= cfg.sistema.nodos.length;
  },
};

;
// Fans of Armada · dominio · LABORATORIO (tarea 903): monta un combate de prueba con las reglas de verdad (AR.Combate), sin los límites de
// la escaramuza: cualquier casco (también los de campaña), en cualquier sitio del mapa, con el capitán, los módulos y el arma de cada torre
// que se quieran, y naves diana que ni se mueven ni disparan. Da también la ficha que enseña el inspector de una nave (su foto en números).
// Puro: sin reloj, azar, DOM ni guardado.
'use strict';
AR.laboratorio = (() => {
  const BANDOS = ['jugador', 'enemigo'];
  // si una pieza está en un sitio del mapa que vale: x, y y orientación con números y dentro del mapa
  const enElMapa = (p, mapa) => AR.escuadras.pose(p) && p.x >= 0 && p.x <= mapa.ancho && p.y >= 0 && p.y <= mapa.alto;

  // el casco de una pieza con sus armas cambiadas (las que no se dicen, las de serie) y, si es diana, fijo. Resultado: el casco, o
  // 'casco-desconocido' / 'armas-invalidas' (más armas que torres) / 'arma-desconocida'
  function cascoDe(cfg, pieza) {
    const base = Object.hasOwn(cfg.cascos, pieza.casco) ? cfg.cascos[pieza.casco] : null;
    if (!base) return AR.error('casco-desconocido', { casco: pieza.casco });
    const armas = pieza.armas ?? [];
    if (!Array.isArray(armas) || armas.length > base.torres.length) return AR.error('armas-invalidas', { casco: pieza.casco });
    const mala = armas.find(a => a !== null && !Object.hasOwn(cfg.armas, a));
    if (mala !== undefined) return AR.error('arma-desconocida', { arma: mala });
    const torres = base.torres.map((t, i) => (armas[i] ? { ...t, arma: armas[i] } : t));
    return AR.ok({ ...base, torres, ...(pieza.diana && { fija: true }) });
  }

  // los módulos de los huecos llenos, en orden, y el sector de cada uno (el de su hueco en el casco): un hueco vacío no corre a los demás
  function huecosDe(casco, modulos) {
    const llenos = modulos.flatMap((m, i) => (m ? [i] : []));
    return { modulos: llenos.map(i => modulos[i]), ...(casco.sectores && { sectores: llenos.map(i => casco.sectores[i] ?? null) }) };
  }
  // una pieza montada como nave con ese id. pieza = { bando, casco, capitan (id, null sin habilidad o sin la clave para el de su casco),
  // modulos (un id o null por hueco; sin la clave, los de serie), armas (un id o null por torre; null o sin la clave, la de serie), diana
  // (solo enemigas: una propia volvería a disparar con su barra), x, y, orientacion }. Resultado: la nave, o los errores de cascoDe,
  // 'fuera-del-mapa', 'diana-propia' o los de AR.escuadras (pide y monta)
  function nave(cfg, pieza, id) {
    if (!enElMapa(pieza, cfg.mapa)) return AR.error('fuera-del-mapa', { id });
    if (pieza.diana && pieza.bando !== 'enemigo') return AR.error('diana-propia', { id });
    const casco = cascoDe(cfg, pieza);
    if (!casco.ok) return casco;
    const conCasco = { ...cfg, cascos: { ...cfg.cascos, [pieza.casco]: casco.valor } };
    const pedida = { casco: pieza.casco, ...(pieza.capitan !== undefined && { capitan: pieza.capitan }), ...(pieza.modulos && huecosDe(casco.valor, pieza.modulos)) };
    const pide = AR.escuadras.pide(conCasco, [pedida]);
    if (!pide.ok) return pide;
    const r = AR.escuadras.monta(conCasco, pide.valor[0], { id, bando: pieza.bando }, pieza, pieza.orientacion);
    if (r.ok && pieza.diana) r.valor.fijaFuego(false);
    return r;
  }

  // el id que lleva cada pieza en el combate: su bando y su número entre las de ese bando, en orden (`jugador-1`, `enemigo-1`, `enemigo-2`…)
  function ids(piezas) {
    const cuenta = {};
    return piezas.map(p => `${p.bando}-${(cuenta[p.bando] = (cuenta[p.bando] ?? 0) + 1)}`);
  }
  // la nave viva que hay en el punto p (a menos de 0,75 de su largo de su centro; la más cercana si hay varias), o null. naves = fotos
  function bajo(p, naves) {
    const cerca = naves.filter(n => n.viva && AR.geo.dist(p, n) <= n.largo * 0.75);
    return cerca.reduce((mejor, n) => (!mejor || AR.geo.dist(p, n) < AR.geo.dist(p, mejor) ? n : mejor), null);
  }

  // el combate con esas piezas: las de cada bando en su orden, con los ids de `ids`. Hace falta al menos una de cada bando.
  // Resultado: el combate, o 'sin-piezas' / 'bando-desconocido' / 'falta-bando' (con el bando que no tiene ninguna) o el error de la primera
  // nave que no valga
  function combate(cfg, piezas) {
    if (!Array.isArray(piezas) || !piezas.length) return AR.error('sin-piezas');
    const rara = piezas.find(p => !p || !BANDOS.includes(p.bando));
    if (rara !== undefined) return AR.error('bando-desconocido', { bando: rara && rara.bando });
    const naves = { jugador: [], enemigo: [] };
    const nombres = ids(piezas);
    for (const [i, p] of piezas.entries()) {
      const r = nave(cfg, p, nombres[i]);
      if (!r.ok) return r;
      naves[p.bando].push(r.valor);
    }
    const falta = BANDOS.find(b => !naves[b].length);
    if (falta) return AR.error('falta-bando', { bando: falta });
    return AR.ok(new AR.Combate(naves.jugador, naves.enemigo));
  }

  // una pieza nueva del montaje: tipo 'jugador', 'enemigo' o 'diana' (una enemiga quieta). Una fragata de serie en la salida de su bando
  // (cfg.combate), apartada `separacion` hacia un lado y otro según cuántas lleva ya ese bando (`hay`), dentro del mapa
  function nueva(cfg, tipo, hay = 0) {
    const bando = tipo === 'jugador' ? 'jugador' : 'enemigo';
    const salida = cfg.combate[bando];
    const lado = Math.ceil(hay / 2) * (hay % 2 ? 1 : -1);
    const punto = dentro(cfg.mapa, AR.geo.avanza(salida, salida.orientacion + 90, lado * cfg.combate.separacion));
    return { ...deSerie(cfg, 'fragata'), bando, faccion: null, diana: tipo === 'diana', x: punto.x, y: punto.y, orientacion: salida.orientacion };
  }
  // el casco con su capitán, un módulo de serie por hueco (null en los que sobran) y las armas de serie
  function deSerie(cfg, casco) {
    const c = cfg.cascos[casco];
    const serie = c.modulos ?? [];
    return { casco, capitan: c.capitan ?? null, modulos: Array.from({ length: c.huecos ?? 0 }, (_, i) => serie[i] ?? null), armas: [] };
  }
  // un punto llevado dentro del mapa
  const dentro = (mapa, p) => ({ x: Math.min(mapa.ancho, Math.max(0, p.x)), y: Math.min(mapa.alto, Math.max(0, p.y)) });
  // la pieza con un campo cambiado: 'bando', 'faccion', 'capitan', 'diana', 'orientacion', 'casco' (vuelve a su capitán, sus módulos y sus
  // armas de serie), ['modulos', hueco] o ['armas', torre] (null: vacío o de serie) o 'sitio' (un punto, llevado dentro del mapa)
  function cambia(cfg, pieza, campo, valor) {
    if (campo === 'casco') return Object.hasOwn(cfg.cascos, valor) ? { ...pieza, ...deSerie(cfg, valor) } : pieza;
    if (campo === 'sitio') return { ...pieza, ...dentro(cfg.mapa, valor) };
    if (Array.isArray(campo)) {
      const [lista, i] = campo;
      const nuevaLista = Array.from({ length: Math.max(pieza[lista].length, i + 1) }, (_, k) => pieza[lista][k] ?? null);
      nuevaLista[i] = valor;
      return { ...pieza, [lista]: nuevaLista };
    }
    if (campo === 'bando') return { ...pieza, bando: valor, diana: valor === 'enemigo' && Boolean(pieza.diana) };   // las dianas, solo enemigas
    return { ...pieza, [campo]: valor };
  }

  const capa = (v, max) => ({ v, max });
  // cómo está un módulo: 'roto', 'aturdido' (por un EMP) o 'bien'
  const estadoDe = h => (h.roto ? 'roto' : h.aturdido > 0 ? 'aturdido' : 'bien');

  // la ficha del inspector de una nave (su foto, de AR.Nave.foto o de un cuadro del turno; cfg = ARMADA, para los nombres de los módulos):
  // { id, nombre, bando, viva, diana, escudo: [{ sector, carga, tope, apagado }], blindaje y casco: { v, max }, modulos: [{ id, nombre,
  // sector, vida, max, estado }], torres: [{ arma, tipo, espera, recarga }], antimisiles: { cargas, max }, capitan: { nombre, espera, pedida } }
  function ficha(foto, cfg) {
    const d = foto.defensas;
    return {
      id: foto.id, nombre: foto.nombre, bando: foto.bando, viva: foto.viva, diana: foto.fija && !foto.fuego,
      escudo: AR.SECTORES.map(s => ({ sector: s, carga: d.escudo[s], tope: d.tope[s], apagado: d.apagados.includes(s) })),
      blindaje: capa(d.blindaje, d.max.blindaje), casco: capa(d.casco, d.max.casco),
      modulos: foto.averias.map(h => ({ id: h.id, nombre: cfg.modulos[h.id] ? cfg.modulos[h.id].corto : h.id, sector: h.sector, vida: h.vida, max: h.max, estado: estadoDe(h) })),
      torres: foto.torres.map(t => ({ arma: t.arma.nombre, tipo: t.arma.tipo, espera: t.espera, recarga: t.arma.recarga })),
      antimisiles: { cargas: foto.antimisiles.cargas, max: foto.antimisiles.max },
      capitan: { nombre: foto.capitan.nombre, espera: foto.capitan.espera, pedida: foto.capitan.pedida },
    };
  }

  return Object.freeze({ combate, nave, ids, bajo, nueva, cambia, ficha });
})();

;
// Fans of Armada · dominio · MONTAJES del laboratorio (tarea 903): combates ya montados que se cargan con un botón, hechos con piezas de
// AR.laboratorio. Son los casos de los bancos de equilibrio (herramientas/armada_duelos.mjs: arma contra defensa, misil + EMP, escuadras
// a igual coste) con las piezas de la partida (las defensas se refuerzan con módulos, no con cifras inventadas), más dos escaparates:
// todas las armas y todos los modelos. Puro.
'use strict';
AR.montajes = (() => {
  // las facciones que tienen modelo de sus cascos (AR.fichasModelo)
  const FACCIONES = Object.freeze(['animales', 'nomuertos', 'streamers', 'heroes', 'ciber', 'memes', 'gamer', 'olvidados', 'pop']);
  const CASCOS_CON_MODELO = Object.freeze(['corbeta', 'fragata', 'acorazado']);
  const IDS = Object.freeze(['escudo', 'blindaje', 'antimisiles', 'emp', 'escuadras', 'apoyo', 'armas', 'modelos']);

  // una pieza: el casco de serie (AR.laboratorio.nueva y cambia) en un sitio, con lo que se cambie en `extra`
  function pieza(cfg, bando, casco, sitio, extra = {}) {
    const base = AR.laboratorio.cambia(cfg, AR.laboratorio.nueva(cfg, extra.diana ? 'diana' : bando), 'casco', casco);
    return { ...base, ...extra, bando, diana: Boolean(extra.diana), x: sitio.x, y: sitio.y, orientacion: sitio.orientacion ?? base.orientacion };
  }
  // tantas veces el mismo módulo como huecos tiene el casco
  const lleno = (cfg, casco, modulo) => Array.from({ length: cfg.cascos[casco].huecos ?? 0 }, () => modulo);
  // una fila de naves de un bando: centrada en `centro` y separadas `paso` hacia abajo
  const fila = (centro, n, paso) => Array.from({ length: n }, (_, i) => ({ x: centro.x, y: centro.y + (i - (n - 1) / 2) * paso, orientacion: centro.orientacion }));
  const NUESTRO = { x: 520, y: 450, orientacion: 0 };
  const SUYO = { x: 1000, y: 450, orientacion: 180 };
  // una fragata nuestra contra una diana con su defensa reforzada
  const duelo = (cfg, armas, casco, modulos) => [pieza(cfg, 'jugador', 'fragata', NUESTRO, { armas, capitan: null }),
    pieza(cfg, 'enemigo', casco, SUYO, { diana: true, capitan: null, modulos })];
  // dos escuadras frente a frente, cada casco en su fila
  const escuadras = (cfg, nuestras, suyas) => [
    ...fila(NUESTRO, nuestras.length, 130).map((s, i) => pieza(cfg, 'jugador', nuestras[i], s)),
    ...fila({ ...SUYO, x: 1100 }, suyas.length, 130).map((s, i) => pieza(cfg, 'enemigo', suyas[i], s))];
  // todas las armas del catálogo repartidas en fragatas (tres torres cada una), cada fragata frente a su diana
  function armas(cfg) {
    const ids = Object.keys(cfg.armas);
    const grupos = Array.from({ length: Math.ceil(ids.length / 3) }, (_, i) => ids.slice(i * 3, i * 3 + 3));
    const propias = fila({ x: 450, y: 450, orientacion: 0 }, grupos.length, 240);
    const dianas = fila({ x: 800, y: 450, orientacion: 180 }, grupos.length, 240);
    return grupos.flatMap((g, i) => [pieza(cfg, 'jugador', 'fragata', propias[i], { armas: g, capitan: null }),
      pieza(cfg, 'enemigo', 'acorazado', dianas[i], { diana: true, capitan: null })]);
  }
  // el escaparate: cada casco con modelo en cada facción, en rejilla (una fila por casco, una columna por facción) a la izquierda del
  // mapa (la derecha la tapa el panel del montaje), y una diana en la esquina
  function modelos(cfg) {
    const naves = CASCOS_CON_MODELO.flatMap((casco, f) => FACCIONES.map((faccion, c) =>
      pieza(cfg, 'jugador', casco, { x: 110 + c * 125, y: 200 + f * 230, orientacion: -90 }, { faccion })));
    return [...naves, pieza(cfg, 'enemigo', 'corbeta', { x: 60, y: 850, orientacion: 0 }, { diana: true })];
  }
  const HECHOS = {
    // arma contra defensa: las tres familias de daño contra cada capa reforzada
    escudo: cfg => duelo(cfg, ['haz', 'canon', 'misil'], 'fragata', lleno(cfg, 'fragata', 'generador')),
    blindaje: cfg => duelo(cfg, ['haz', 'canon', 'misil'], 'acorazado', lleno(cfg, 'acorazado', 'blindaje')),
    antimisiles: cfg => duelo(cfg, ['misil', 'misil', 'misil'], 'fragata', lleno(cfg, 'fragata', 'antimisiles')),
    // el combo: el EMP abre la defensa puntual a los misiles
    emp: cfg => duelo(cfg, ['misil', 'emp', 'misil'], 'fragata', lleno(cfg, 'fragata', 'antimisiles')),
    // escuadras a igual coste (corbeta 1, fragata 2, acorazado 4, taller 2)
    escuadras: cfg => escuadras(cfg, ['corbeta', 'corbeta', 'corbeta', 'corbeta'], ['acorazado']),
    apoyo: cfg => escuadras(cfg, ['fragata', 'fragata'], ['corbeta', 'corbeta', 'taller']),
    armas,
    modelos,
  };
  // las piezas de un montaje hecho (uno de IDS). Resultado: las piezas, o 'montaje-desconocido'
  function piezas(cfg, id) {
    return Object.hasOwn(HECHOS, id) ? AR.ok(HECHOS[id](cfg)) : AR.error('montaje-desconocido', { id });
  }
  // si lo guardado tiene forma de pieza: sus listas, un bando de los dos, una facción con modelo (o ninguna) y diana sí o no
  function formada(p) {
    if (!p || typeof p !== 'object' || !Array.isArray(p.modulos) || !Array.isArray(p.armas)) return false;
    return ['jugador', 'enemigo'].includes(p.bando) && (p.faccion === null || FACCIONES.includes(p.faccion)) && typeof p.diana === 'boolean';
  }
  // de unas piezas guardadas (lo que haya en el almacén), las que siguen valiendo con las cifras de ahora; si no es una lista, ninguna
  function validas(cfg, guardadas) {
    if (!Array.isArray(guardadas)) return [];
    return guardadas.filter(p => formada(p) && AR.laboratorio.nave(cfg, p, 'prueba').ok);
  }
  return Object.freeze({ IDS, FACCIONES, piezas, validas });
})();

;
// Fans of Armada · dominio · REGISTRO: resume los sucesos de un turno ya ejecutado en filas para pintar el registro de golpes. Puro: no
// toca las naves ni los sucesos. Agrupa los golpes ('impacto', 'haz' y 'apoyo') por quién, con qué torre, a quién y por qué sector, y
// suma lo que quitaron a cada capa; cada pareja de naves que choca, y los derribos de una torre contra un mismo proyectil de otra.
'use strict';
AR.registro = (() => {
const CAPAS_VACIAS = () => ({ escudo: 0, blindaje: 0, casco: 0 });
const suma = (a, b) => {
  for (const c of AR.CAPAS) a[c] += (b && b[c]) || 0;
};
return {
  // un golpe nuevo en el grupo (o el primero): fila { clase: 'golpe', t, de, a, arma, tipo, sector, golpes, quitado, emp, cae }
  // (el nombre del arma sale de la torre `torre` de la nave `de`; un 'apoyo' o una torre desconocida, null)
  _golpe(s, armas) {
    return { clase: 'golpe', t: s.t, de: s.de, a: s.a, arma: armas(s.de, s.torre), tipo: s.tipo, sector: s.sector, golpes: 0, quitado: CAPAS_VACIAS(), emp: false, cae: false };
  },
  // el nombre del arma de una torre de una nave, a partir de las fotos de las naves, o null
  _arma(naves, id, torre) {
    const n = naves.find(x => x.id === id);
    return (n && n.torres && n.torres[torre] && n.torres[torre].arma && n.torres[torre].arma.nombre) || null;
  },
  // un choque: fila { clase: 'choque', t, naves: [idA, idB], golpes, quitado: { [idNave]: { escudo, blindaje, casco } } (lo que el suceso
  // trae a cada nave, sumado), caen: [ids de las naves que cayeron en el choque] }
  _choque(s) {
    return { clase: 'choque', t: s.t, naves: [...s.naves], golpes: 0, quitado: {}, caen: [] };
  },
  _derribo(s, armas) {
    return { clase: 'derribo', t: s.t, de: s.de, por: s.por, arma: armas(s.de, s.torre), golpes: 0 };
  },
  // suma un suceso a su fila (la crea si no existe) y devuelve la fila
  _acumula(grupos, clave, crea, orden) {
    if (!grupos.has(clave)) {
      const fila = crea();
      grupos.set(clave, fila);
      orden.push(fila);
    }
    const fila = grupos.get(clave);
    fila.golpes += 1;
    return fila;
  },
  // una fila de golpe con un suceso más
  _sumaGolpe(fila, s) {
    suma(fila.quitado, s.quitado);
    if (s.emp > 0) fila.emp = true;
  },
  // una fila de choque con un suceso más
  _sumaChoque(fila, s) {
    for (const id of Object.keys(s.quitado || {})) {
      fila.quitado[id] = fila.quitado[id] || CAPAS_VACIAS();
      suma(fila.quitado[id], s.quitado[id]);
    }
  },
  // marca la caída de una nave en la última fila que la tocó (golpe o choque), que va justo antes en la lista de sucesos
  _cae(ultima, id) {
    const fila = ultima.get(id);
    if (!fila) return;
    if (fila.clase === 'choque') fila.caen.push(id);
    else fila.cae = true;
  },

  // sucesos = los de un turno (AR.Combate#ejecuta), naves = las fotos de las naves (un cuadro del turno), hasta = el tiempo hasta el que se
  // cuenta (los sucesos con t <= hasta). Devuelve las filas, por t del primer suceso y, a igualdad, en el orden en que aparecen
  de(sucesos, naves, hasta = Infinity) {
    const armas = (id, torre) => AR.registro._arma(naves, id, torre);
    const grupos = new Map();
    const orden = [];
    const ultima = new Map();   // id de nave -> la última fila que la golpeó o chocó con ella
    for (const s of sucesos.filter(x => x.t <= hasta)) AR.registro._suceso(s, { grupos, orden, ultima, armas });
    return orden.map((f, i) => ({ f, i })).sort((a, b) => a.f.t - b.f.t || a.i - b.i).map(x => x.f);
  },
  // aplica un suceso al registro: lo que no es golpe, choque, derribo ni caída no cuenta
  _suceso(s, ctx) {
    const { grupos, orden, ultima, armas } = ctx;
    const R = AR.registro;
    if (s.suceso === 'impacto' || s.suceso === 'haz' || s.suceso === 'apoyo') {
      const fila = R._acumula(grupos, ['g', s.de, s.torre, s.a, s.sector].join('|'), () => R._golpe(s, armas), orden);
      R._sumaGolpe(fila, s);
      ultima.set(s.a, fila);
    } else if (s.suceso === 'choque') {
      const fila = R._acumula(grupos, ['c', ...[...s.naves].sort()].join('|'), () => R._choque(s), orden);
      R._sumaChoque(fila, s);
      for (const id of s.naves) ultima.set(id, fila);
    } else if (s.suceso === 'derribado') {
      R._acumula(grupos, ['d', s.de, s.torre, s.por].join('|'), () => R._derribo(s, armas), orden);
    } else if (s.suceso === 'destruida') {
      R._cae(ultima, s.nave);
    }
  },
};
})();

;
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
