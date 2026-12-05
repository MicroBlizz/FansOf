// Fans of Pop · LOS 9 JEFES DE LA REGIÓN 1 «Dulce Hogar» (tarea 561): en vez del CEO de siempre, cada mundo del 1 al 9 tiene su villano de
// Microblizz o Phony disfrazado de su mundo, como la región 2 (r02-jefes.js). Lista y versiones elegidas por Pepins el 05-12-2026
// (/mnt/project-files/tarea-561/elegidas.json); dibujos de Yoshi preparados con herramientas/comfyui/pop/preparar_jefes_region1.py.
// El Espacio (mundo 10) sigue con el CEO espacial (el jefazo de la región, js/comun/mundos/regiones/regiones.js). `mania`: del mundo 4 al 9,
// una manía suave cada uno (Pepins, 05-12-2026: los 3 primeros sin manía, para quien empieza; sin «rebrote» ni «al revés»), como en
// js/comun/nim/duelo-manias-nivel.js. `lola`: la frase con la que Lola presenta al guardián del piso en la Torre del CEO, detrás de su
// capítulo (js/comun/mundos/historia-juego.js; Pepins, 05-12-2026). Salen en desarrollo y donde esté abierto el flag 'jefes-region1' (alfa y
// app Android, tarea 624, SQL 251); en el resto, el CEO de siempre. El flag se pregunta en cada consulta (PP_JEFES), no al cargar.
'use strict';
const ppJefesRegion1Activos = () => typeof NUCLEO !== 'undefined' && !!(NUCLEO.desarrollo || NUCLEO.flag('jefes-region1', 'Pop: los 9 jefes disfrazados de los mundos 1 a 9 (tareas 561 y 624)', false));
PP_JEFES.registra([
  { id: 'descargacaracol', mundo: 'jardin', nombre: 'Descarga99', color: '#b8d98a', color2: '#6f9a4a', frase: 'Cargando... al 99 % desde ayer.', titulo: 'Caracol del 99 %', lola: 'Este piso lo guarda Descarga99. Lleva cargando desde ayer.' },
  { id: 'cajabotintarta', mundo: 'pasteleria', nombre: 'CajaBotín', color: '#f7a8c4', color2: '#c25a7e', frase: 'Abre la tarta por 2,99.', titulo: 'Tarta sorpresa', lola: 'Ojo con CajaBotín: es una tarta, pero sorpresa de pago.' },
  { id: 'payplusheladero', mundo: 'heladeria', nombre: 'PayPlus', color: '#ffe066', color2: '#e0a800', frase: 'Cada bola, 0,99.', titulo: 'Heladero Plus', lola: 'PayPlus vende helados. Cada bola, 0,99.' },
  { id: 'servidorsocorrista', mundo: 'playa', mania: 'tope3', nombre: 'Servidor Caído', color: '#f4f4f8', color2: '#d04040', frase: 'Playa en mantenimiento.', titulo: 'Socorrista caído', lola: 'El socorrista es Servidor Caído. Nunca está cuando lo necesitas.' },
  { id: 'cobradlctaquillero', mundo: 'feria', mania: 'dorada', nombre: 'CobraDLC', color: '#c8d0d8', color2: '#d04040', frase: 'Cada vuelta, un DLC.', titulo: 'Taquillero DLC', lola: 'CobraDLC vende los tickets. Hasta la noria es un DLC.' },
  { id: 'starbotangelito', mundo: 'nubes', mania: 'minimo2', nombre: 'StarBot', color: '#7cc4f4', color2: '#3a86c8', frase: 'Este cielo tiene cuotas.', titulo: 'Angelito de pago', lola: 'StarBot se ha disfrazado de angelito. De angelito nada.' },
  { id: 'parchehada', mundo: 'bosque', mania: 'candado', nombre: 'Parche Día 1', color: '#b8c8d8', color2: '#8a5a3a', frase: 'Mi magia sale en la versión 2.0.', titulo: 'Hada beta', lola: 'Parche Día 1 es un hada a medio hacer. Su magia llega en un parche.' },
  { id: 'licenciapulpo', mundo: 'mar', mania: 'dosfilas', nombre: 'LicenciaBot', color: '#f7a8c4', color2: '#c25a7e', frase: 'Ocho brazos, ocho licencias.', titulo: 'Pulpo legal', lola: 'LicenciaBot tiene ocho brazos y ocho contratos.' },
  { id: 'soportesamurai', mundo: 'sakura', mania: 'duras', nombre: 'SoporteBot', color: '#9fd0f0', color2: '#4a8ab8', frase: 'Tu flor está en la cola.', titulo: 'Samurái de soporte', lola: 'SoporteBot guarda la puerta. Coge número y espera.' },
], ppJefesRegion1Activos);
