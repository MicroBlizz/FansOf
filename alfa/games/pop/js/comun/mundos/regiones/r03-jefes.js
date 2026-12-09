// Fans of Pop · LOS 10 JEFES DE LA REGIÓN 3 «Mundo Píxel» (tarea 617): un villano de Microblizz o Phony disfrazado de su mundo, como en las regiones 1 y 2
// (r01-jefes.js y r02-jefes.js). Dibujos de la versión A que eligió Pepins (herramientas/comfyui/pop/preparar_jefes_region3.py). Manías: una distinta por mundo,
// de menos a más difícil (Pepins, 08-12-2026, tarjeta); el del mundo 21, sin manía; el jefazo del 30 (el CEO rey píxel), una por asalto (js/comun/nim/duelo-manias-nivel.js).
// SOLO EN PRUEBAS (alfa y desarrollo) y con el flag pop-mundo-pixel (ppRegionPixel), como la región (r03-mundo-pixel.js), hasta la tarea 621.
'use strict';
if (ppRegionPixel()) PP_JEFES.registra([
  { id: 'remasterbotminero', mundo: 'cueva', nombre: 'RemasterBot', color: '#f2c94c', color2: '#8a6a30', frase: 'Todo lo mío es remasterizado.', titulo: 'Minero remasterizado' },
  { id: 'trollbotmono', mundo: 'selva', mania: 'candado', nombre: 'TrollBot', color: '#8b5a3c', color2: '#4f8f3a', frase: 'Plátano o nada.', titulo: 'Mono troll' },
  { id: 'survivalbotexplorador', mundo: 'desierto', mania: 'minimo2', nombre: 'SurvivalBot', color: '#c9b087', color2: '#6a5a3a', frase: 'Aquí solo sobrevive el mejor.', titulo: 'Explorador del desierto' },
  { id: 'fallenvolcan', mundo: 'volcan', mania: 'duras', nombre: 'Fallen', color: '#f28a2e', color2: '#a04a1a', frase: 'Esto arde de verdad.', titulo: 'Explorador del volcán' },
  { id: 'haternieve', mundo: 'aurora', mania: 'rebrote', nombre: 'Hater', color: '#f4f6fa', color2: '#c8323c', frase: 'Qué frío es tu juego.', titulo: 'Muñeco de nieve gruñón' },
  { id: 'clickbaitpirata', mundo: 'tesoro', mania: 'dorada', nombre: 'Clickbait', color: '#f6e6c8', color2: '#3a2a20', frase: 'Este tesoro te va a sorprender.', titulo: 'Capitán pirata' },
  { id: 'banhammersoldado', mundo: 'juguetes', mania: 'tope3', nombre: 'BanHammer', color: '#d9403a', color2: '#2a4a9a', frase: 'Estás baneado de la fábrica.', titulo: 'Soldadito de juguete' },
  { id: 'spoilermago', mundo: 'biblioteca', mania: 'alreves', nombre: 'Spoiler', color: '#8fd1a0', color2: '#5a3a8a', frase: 'Y al final gana... el último pop.', titulo: 'Mago bibliotecario' },
  { id: 'ragequittercampeon', mundo: 'arcade', mania: 'dosfilas', nombre: 'RageQuitter', color: '#f2b3a8', color2: '#c8a030', frase: '¡Me voy! ...pero primero tú.', titulo: 'Campeón del recreativo' },
  { id: 'ceopixel', mundo: 'castillo', manias: ['duras', 'alreves'], nombre: 'El CEO rey píxel', color: '#c8323c', color2: '#f2c94c', frase: 'Este castillo es mi remaster.', titulo: 'Rey del Castillo Píxel' },
]);
