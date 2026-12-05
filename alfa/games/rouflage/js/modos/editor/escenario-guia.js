// Fans of Rouflage · LA GUÍA DEL EDITOR: los pasos de la guía del título (comun/pantallas/guia.js) que enseñan Mi escenario: CONSTRUIR el
// lienzo, la primera vez que tienes uno, y luego pegatinas, pintar y pasear. Son del editor porque miran su estado (MIESC.modo, OBRA.uso);
// se añaden a GUIAS al cargarse, después de guia.js, en el mismo orden en que estaban.
'use strict';

GUIAS.push(
  // EL LIENZO de Mi escenario (escenario-obra.js): la primera vez que tienes uno, paso a paso por CONSTRUIR (pedido por Daniel el 25-10-2026).
  // Cada paso sigue solo al hacerlo, y además lleva VALE (seg) para que nunca te quedes atascado (Daniel, 25-10-2026: «nos quedamos bloqueados»)
  { id: 'construir', desde: 0, si: () => typeof MIESC !== 'undefined' && MIESC.abierto && escBase(escenarioSala().id) === 'lienzo', pasos: [
    { en: 'p-escenario', a: '#esc-pest-obra', t: '<b>CONSTRUIR</b>: aquí haces tu escenario a tu gusto, con suelos, paredes y puertas.', hecho: () => MIESC.modo === 'obra' },
    { en: 'p-escenario', a: '#obra-b-baldosa', t: '<b>SUELO</b>: elige uno en la lista de abajo y luego arrastra el dedo por el escenario, arriba, para ponerlo.', hecho: () => !!OBRA.uso.suelo, seg: 40 },
    { en: 'p-escenario', a: '#obra-b-ladrillo', t: '<b>PARED</b>: arrastra el dedo para levantar paredes y hacer salas.', hecho: () => !!OBRA.uso.pared, seg: 40 },
    { en: 'p-escenario', a: '#obra-b-puerta', t: '<b>PUERTA</b>: pasa el dedo por una pared para abrir un paso entre salas.', hecho: () => !!OBRA.uso.puerta, seg: 40 },
    { en: 'p-escenario', a: '#obra-b-diana', t: '<b>BECARIOS</b>: toca la sala donde esperan los cazadores al empezar la partida. Se pone en azul.', hecho: () => !!OBRA.uso.becarios, seg: 40 },
    { en: 'p-escenario', a: '#obra-b-pincel', t: '<b>COLADOS</b>: toca la sala donde empiezan los colados. La de los becarios se cierra hasta que empieza la caza.', hecho: () => !!OBRA.uso.colados, seg: 40 },
    { en: 'p-escenario', a: '#obra-b-comprobar', t: '<b>COMPROBAR</b> te dice si se puede jugar. Lo que falla sale en rojo.', hecho: () => !!OBRA.uso.comprobar, seg: 40 },
    { en: 'p-escenario', a: '#obra-b-jugar', t: '<b>PROBAR</b>: juega una partida contra bots en tu escenario. Luego, invita a tus amigos.', seg: 12 },
  ] },
  // más cosas de Mi escenario, cuando ya conoces lo básico
  { id: 'decorar', desde: 0, si: () => guiaHechas().includes('escenario') && typeof MIESC !== 'undefined' && MIESC.abierto, pasos: [
    { en: 'p-escenario', a: '#esc-pest-pegar', t: '<b>PEGATINAS</b>: pega tus pegatinas en el suelo y en las paredes.', seg: 8 },
    { en: 'p-escenario', a: '#esc-pest-pintar', t: '<b>PINTAR</b>: pinta el suelo y las paredes con el pincel, como cuando te escondes.', seg: 8 },
    { en: 'p-escenario', a: '#b-esc-pasear', t: '<b>PASEAR</b>: camina por tu escenario. Desde ahí lo puedes <b>PROBAR</b> en una partida contra bots.', seg: 9 },
  ] },
);
