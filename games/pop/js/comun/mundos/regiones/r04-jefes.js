// Fans of Pop · LOS 10 JEFES DE LA REGIÓN 4 «Espacio Profundo» (tarea 748, nodo N4): un villano de Microblizz o Phony disfrazado de su mundo, como en las
// regiones 1, 2 y 3 (r01-jefes.js, r02-jefes.js y r03-jefes.js). La región solo existe en pruebas (ppEsPruebas), pero el registro de jefes va siempre.
// Dibujos: herramientas/comfyui/pop/preparar_jefes_region4.py. Reparto de manías: 31 ninguna; 32 y 33 'planeta'; 34 y 37 'gemelas'; 35 'candado'; 36 'duras'; 38 'rebrote';
// 39 'dorada'; 40, el jefazo, 'planetagemelas' (un solo asalto). 'planeta' y 'gemelas' son manías del Espacio (js/comun/nim/duelo-manias.js y duelo-manias-expande.js; tarea 748).
'use strict';
PP_JEFES.registra([
  { id: 'lagastronauta', mundo: 'nebulosa', nombre: 'Lag', color: '#f4a8c0', color2: '#f2c94c', frase: 'Todo va a cámara lenta.', titulo: 'Astronauta de algodón' },
  { id: 'paytowinrey', mundo: 'anillos', mania: 'planeta', nombre: 'Pay2Win', color: '#a8adb8', color2: '#e0b040', frase: 'Cada anillo, una suscripción.', titulo: 'Rey de los anillos' },
  { id: 'campercazador', mundo: 'meteoritos', mania: 'planeta', nombre: 'Camper', color: '#9a7ad8', color2: '#5a4a6a', frase: 'Yo ya estaba aquí agazapado.', titulo: 'Cazameteoritos' },
  { id: 'nerfcapitan', mundo: 'estacion', mania: 'gemelas', nombre: 'Nerf', color: '#f0d0e0', color2: '#2a2a4a', frase: 'Tus armas, un poquito peores.', titulo: 'Capitán de la estación' },
  { id: 'grindercometa', mundo: 'cometa', mania: 'candado', nombre: 'Grinder', color: '#f2a03a', color2: '#e8f0fa', frase: 'Repite y repite, hay premio.', titulo: 'Mensajero del cometa' },
  { id: 'farmeominero', mundo: 'asteroides', mania: 'duras', nombre: 'Farmeo', color: '#f2b83a', color2: '#b8bcc8', frase: 'Pica y pica, mil veces.', titulo: 'Minero de asteroides' },
  { id: 'glitchmago', mundo: 'agujero', mania: 'gemelas', nombre: 'Glitch', color: '#9a80d0', color2: '#4aa8a0', frase: 'Ahora me ves, ahora no.', titulo: 'Mago del agujero' },
  { id: 'gachailusionista', mundo: 'galaxia', mania: 'rebrote', nombre: 'Gacha', color: '#a8e0c0', color2: '#e8b838', frase: 'Tira otra vez, seguro que toca.', titulo: 'Ilusionista de la galaxia' },
  { id: 'abandonwarejardinero', mundo: 'jardin-estrellas', mania: 'dorada', nombre: 'Abandonware', color: '#58a8e0', color2: '#c8a060', frase: 'Mi jardín no tiene parche.', titulo: 'Jardinero de estrellas' },
  { id: 'ceoconstelaciones', mundo: 'portal', manias: ['planetagemelas'], nombre: 'El CEO de las constelaciones', color: '#2a3a7a', color2: '#e0b040', frase: 'Hasta las estrellas son mi marca.', titulo: 'Rey del Portal' },
]);
