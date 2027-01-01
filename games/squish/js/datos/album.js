// Fans of Squish · DATOS · ÁLBUM (tarea 1086): las páginas con su premio, cómo se llama cada ficha, la manía dibujada de cada animal y los tres
// pasos de cada truco. Los nombres de las manías son los de dominio/gustos.js.
'use strict';
// cada página: de qué pestaña es, qué fichas pide y cuántas monedas da al completarla
SQ.ALBUM_PAGINAS = SQ.congela([
  { id: 'cocina', tab: 'animales', titulo: 'La cocina', premio: 100, fichas: ['bunny', 'sq', 'fox', 'beaver', 'cow', 'coon', 'meer', 'vaca', 'huron', 'perro'] },
  { id: 'raros', tab: 'animales', titulo: 'Los raros del huerto', premio: 150, fichas: ['conejoN', 'sqA', 'zorroB', 'castorV', 'mapacheD', 'huronR'] },
  { id: 'trucos', tab: 'trucos', titulo: 'En la cocina', premio: 100, fichas: ['arrastrar', 'acariciar', 'trastos'] },
  { id: 'huerto', tab: 'trucos', titulo: 'En el huerto', premio: 200, fichas: ['girar', 'agujeros', 'zanahorias', 'setas', 'barro', 'oscuro', 'calabaza', 'sol'] },
]);
// `con`: lo que se dibuja junto al animal contento; `formas`: las otras piezas de su misma familia
SQ.ALBUM_ANIMALES = SQ.congela({
  bunny: { nombre: 'CrazyBunny', pieza: 'bunny', con: 'zana', bien: 'Con zanahoria', mal: 'Sin ella, brinca', formas: ['conejoC', 'conejoQ', 'conejoZ', 'conejoN'] },
  sq: { nombre: 'MadSquirrel', pieza: 'sq1', con: 'sq2', bien: 'Las dos juntas', mal: 'Separadas, llora', formas: ['ardillaB', 'sqA'] },
  fox: { nombre: 'SlyFox', pieza: 'fox', bien: 'En una esquina', mal: 'Si no, se esconde', formas: ['zorroB'] },
  beaver: { nombre: 'BoomBeaver', pieza: 'beaver', bien: 'A su aire', mal: 'Con vecinos, explota', formas: ['castorT', 'castorV'] },
  cow: { nombre: 'MechaVaca', pieza: 'cow', bien: 'Siempre contenta', formas: [] },
  coon: { nombre: 'JunkCoon', pieza: 'coon', bien: 'A su aire', mal: 'Con vecinos, tira basura', formas: ['mapacheD'] },
  meer: { nombre: 'MeerCat', pieza: 'meer', bien: 'Calma a sus vecinos', formas: [] },
  vaca: { nombre: 'Vaquita', pieza: 'vaca', con: 'cow', bien: 'Junto a MechaVaca', mal: 'Lejos, se enfada', formas: [] },
  huron: { nombre: 'HurónNinja', pieza: 'huron', bien: 'Arriba o abajo del todo', mal: 'En medio, no', formas: ['huronR'] },
  perro: { nombre: 'SuchDog', pieza: 'perro1', con: 'perro2', bien: 'Que se vean', mal: 'Con algo en medio, no', formas: [] },
  conejoN: { nombre: 'Coneja negra', pieza: 'conejoN', bien: 'Lejos de las zanahorias', mal: 'Junto a una, no', formas: [] },
  sqA: { nombre: 'Ardilla azul', pieza: 'sqA', bien: 'Sola', mal: 'Con vecinos, no', formas: [] },
  zorroB: { nombre: 'Zorro blanco', pieza: 'zorroB', bien: 'Sin tocar los bordes', mal: 'En el borde, no', formas: [] },
  castorV: { nombre: 'Castor verde', pieza: 'castorV', bien: 'Con dos vecinos', mal: 'Con menos, no', formas: [] },
  mapacheD: { nombre: 'Mapache de oro', pieza: 'mapacheD', bien: 'Lejos del barro y los trastos', mal: 'Junto a ellos, no', formas: [] },
  huronR: { nombre: 'Hurón rojo', pieza: 'huronR', bien: 'De pie', mal: 'Tumbado, no', formas: [] },
});
SQ.ALBUM_FORMAS = SQ.congela({ conejoC: 'Cojín', conejoQ: 'Queso', conejoZ: 'Zanahorión', conejoN: 'La negra', ardillaB: 'Bellota', sqA: 'La azul', zorroB: 'El blanco', castorT: 'Tronco', castorV: 'El verde', mapacheD: 'El de oro', huronR: 'El rojo' });
// cada paso: [dibujo, cara, cosa que acompaña, cómo se mueve, texto]. `dibujo` es una pieza de animales.js o un trasto
SQ.ALBUM_TRUCOS = SQ.congela({
  arrastrar: { nombre: 'Arrastrar', icono: 'sq1', pasos: [['sq1', '', '', 'dedo', 'Cógelo'], ['sq1', '', '', 'viaja', 'Arrástralo'], ['sq1', 'mimo', '', 'cae', '¡Suelta!']] },
  acariciar: { nombre: 'Acariciar', icono: 'fox', cara: 'mimo', pasos: [['fox', '', '', 'dedo', 'Pon el dedo'], ['fox', '', '', 'frota', 'Frota suave'], ['fox', 'mimo', '', 'late', '¡Le encanta!']] },
  trastos: { nombre: 'Trastos en medio', icono: 'caja', pasos: [['caja', '', '', '', 'Ocupan sitio'], ['sq1', 'enfado', 'caja', 'viaja', 'Ahí no cabe'], ['sq1', 'mimo', 'caja', 'cae', 'Al lado, sí']] },
  girar: { nombre: 'Girar', icono: 'beaver', giro: true, pasos: [['conejoN', '', '', 'dedo', 'Un toque'], ['conejoN', '', '', 'gira', 'Da la vuelta'], ['conejoN', 'mimo', '', 'tumbada', '¡Ya cabe!']] },
  agujeros: { nombre: 'Agujeros', icono: 'monton', pasos: [['monton', '', '', 'late', 'El topo cava'], ['sq1', '', 'monton', 'viaja', 'Tápalos'], ['sq1', 'mimo', '', 'cae', '¡Todos tapados!']] },
  zanahorias: { nombre: 'Zanahorias enterradas', icono: 'brote', pasos: [['brote', '', '', 'late', 'Bajo tierra'], ['bunny', '', 'brote', 'viaja', 'Pon al conejo'], ['bunny', 'mimo', 'zana', 'late', '¡La arranca!']] },
  setas: { nombre: 'Setas', icono: 'seta', pasos: [['seta', '', '', 'late', 'Mira la flecha'], ['sq1', '', 'seta', 'viaja', 'Suéltalo encima'], ['sq1', 'mimo', '', 'vuela', '¡Sale volando!']] },
  barro: { nombre: 'Barro', icono: 'barro', pasos: [['barro', '', '', '', 'Ensucia'], ['sq1', 'enfado', 'barro', 'late', 'Se enfadan'], ['coon', 'mimo', 'barro', 'frota', 'JunkCoon feliz']] },
  oscuro: { nombre: 'A oscuras', icono: 'bombA', pasos: [['bombA', '', '', 'late', 'No se ve nada'], ['sq1', 'mimo', '', 'cae', 'Contento, da luz'], ['bunny', 'mimo', 'bombA', 'late', '¡Se ve todo!']] },
  calabaza: { nombre: 'Calabaza', icono: 'calabaza', pasos: [['calabaza', '', '', '', 'Es pequeña'], ['calabaza', '', '', 'crece', 'Sola, crece'], ['sq1', '', 'calabaza', 'viaja', 'Con vecino, no']] },
  sol: { nombre: 'Sol y sombra', icono: 'nube', pasos: [['meer', 'mimo', '', 'late', 'MeerCat, al sol'], ['cow', 'mimo', 'nube', 'late', 'La vaca, a la sombra'], ['nube', '', '', 'viaja', 'La sombra avanza']] },
});
