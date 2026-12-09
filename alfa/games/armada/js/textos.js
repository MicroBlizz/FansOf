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
