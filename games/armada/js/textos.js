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
