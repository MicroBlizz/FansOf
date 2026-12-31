// Fans of Squish · DATOS · TIENDA: lo que se vende y lo que da cada cosa (tarea 1070). Los precios son propuesta y las compras, de mentira:
// solo existe en la alfa (SQ.puertos.dinero) hasta que haya cómo cobrar.
'use strict';
SQ.TRAJES = SQ.congela({
  astronauta: { de: ['bunny'], nombre: 'Astronauta', quien: 'CrazyBunny', precio: '1,99 €' },
  sevillana: { de: ['sq1', 'sq2'], nombre: 'Sevillana', quien: 'MadSquirrel', precio: '1,99 €' },
  bombero: { de: ['beaver'], nombre: 'Bombero', quien: 'BoomBeaver', precio: '1,99 €' },
  ninja: { de: ['fox'], nombre: 'Ninja', quien: 'SlyFox', precio: '1,99 €' },
  rey: { de: ['coon'], nombre: 'Rey de las latas', quien: 'JunkCoon', precio: '1,99 €' },
  super: { de: ['meer'], nombre: 'Superheroína', quien: 'MeerCat', precio: '1,99 €' },
  bailarina: { de: ['cow'], nombre: 'Bailarina', quien: 'MechaVaca', precio: '1,99 €' },
  // estos no se venden sueltos
  fundadora: { de: ['bunny'], nombre: 'Fundadora', quien: 'CrazyBunny', solo: 'fundador' },
  buzo: { de: ['bunny'], nombre: 'Buzo', quien: 'CrazyBunny', solo: 'pase' },
  cocinero: { de: ['coon'], nombre: 'Cocinero', quien: 'JunkCoon', solo: 'pase' },
});
// ocho huecos de la cocina, con tres muebles a elegir en cada uno: [color, monedas]. El cuarto color es el del pack dorado
SQ.HUECOS = SQ.congela([
  { id: 'nevera', nombre: 'Nevera', ops: [['#e9edf2', 100], ['#e2331f', 300], ['#37a9f0', 500]] },
  { id: 'mesa', nombre: 'Mesa', ops: [['#c98a4b', 100], ['#37a9f0', 250], ['#e2331f', 400]] },
  { id: 'lampara', nombre: 'Lámpara', ops: [['#73d32c', 100], ['#ff8a1f', 200], ['#37a9f0', 350]] },
  { id: 'olla', nombre: 'Olla', ops: [['#2fb7a8', 100], ['#e2331f', 200], ['#e9edf2', 300]] },
  { id: 'silla', nombre: 'Silla', ops: [['#c98a4b', 100], ['#73d32c', 200], ['#ff7fb0', 300]] },
  { id: 'alfombra', nombre: 'Alfombra', ops: [['#ff8a1f', 100], ['#37a9f0', 250], ['#73d32c', 400]] },
  { id: 'reloj', nombre: 'Reloj', ops: [['#fff5e2', 150], ['#ff7fb0', 300], ['#73d32c', 450]] },
  { id: 'planta', nombre: 'Planta', ops: [['#e8801c', 100], ['#37a9f0', 250], ['#ff7fb0', 500]] },
]);
SQ.DORADO = '#ffc21a';
// lo que se paga en euros
SQ.PRODUCTOS = SQ.congela({
  fundador: { nombre: 'Pack Fundador', precio: '4,99 €', unaVez: true, monedas: 2000, pistas: 10, traje: 'fundadora' },
  tarjeta: { nombre: 'Tarjeta de 30 días', precio: '4,99 €', monedas: 500, dias: 30, alDia: 200 },
  sinAnuncios: { nombre: 'Sin anuncios', precio: '3,99 €', unaVez: true, pistasAlDia: 3 },
  leche: { nombre: 'Un vaso de leche', precio: '1,99 €' },
  jarra: { nombre: 'Jarra de leche', precio: '4,99 €' },
  siete: { nombre: 'Los siete trajes', precio: '7,99 €', unaVez: true, trajes: ['astronauta', 'sevillana', 'bombero', 'ninja', 'rey', 'super', 'bailarina'] },
  dorada: { nombre: 'Cocina de oro', precio: '2,99 €', unaVez: true, dorados: true },
  saco1: { nombre: '600 monedas', precio: '0,99 €', monedas: 600 },
  saco2: { nombre: '2.000 monedas', precio: '2,49 €', monedas: 2000 },
  saco3: { nombre: '5.000 monedas', precio: '4,99 €', monedas: 5000 },
  pase: { nombre: 'Pase', precio: '4,99 €' },
});
SQ.CUPOS = SQ.congela({ video: { monedas: 50, alDia: 3 }, entre: { cada: 4 }, oferta: { primera: 3, cada: 10 } });
SQ.PASE = SQ.congela({ premios: 50, porPremio: 3, alDia: 5, dias: 60 });
