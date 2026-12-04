// Fans of Pop · LOS 10 JEFES DE LA REGIÓN 2 «Valle Arcoíris» (tarea 152, nodo A10): villanos de Microblizz y Phony disfrazados de su mundo (elegido por
// Pepins el 03-12-2026; dibujos de Yoshi preparados con herramientas/comfyui/pop/preparar_jefes_region2.py). El del mundo 20 es el jefazo: el CEO de
// rey del arcoíris. `mania`: la manía con la que pelea en su duelo (calendario de la página que eligió Pepins el 19-11-2026; el jefe del
// mundo 11, ninguna); el jefazo, `manias`, una por asalto (js/comun/nim/duelo-manias-nivel.js). Solo se registran donde existe la región (la alfa y el desarrollo, como js/comun/mundos/regiones/r02-valle-arcoiris.js).
'use strict';
if (typeof NUCLEO !== 'undefined' && (NUCLEO.alfa || NUCLEO.desarrollo)) PP_JEFES.registra([
  { id: 'starbotmariposa', mundo: 'prado', nombre: 'StarBot', color: '#7cc4f4', color2: '#3a86c8', frase: 'Mis alas cuestan 4,99.', titulo: 'Mariposa de pago' },
  { id: 'soportebotmolinero', mundo: 'molinos', mania: 'tope3', nombre: 'SoporteBot', color: '#9fd0f0', color2: '#4a8ab8', frase: 'Tu queja da vueltas y vueltas.', titulo: 'Molinero de soporte' },
  { id: 'descargarana', mundo: 'lago', mania: 'minimo2', nombre: 'Descarga99', color: '#9ad27a', color2: '#4f8f3a', frase: 'Croac... descargando al 99 %.', titulo: 'Rana del 99 %' },
  { id: 'cajabotinfresas', mundo: 'huerto', mania: 'candado', nombre: 'CajaBotín', color: '#f2767a', color2: '#b8434a', frase: '¿Qué fresa te tocará?', titulo: 'Cesta sorpresa' },
  { id: 'payplusgirasol', mundo: 'girasoles', mania: 'dorada', nombre: 'PayPlus', color: '#ffe066', color2: '#e0a800', frase: 'El sol es solo para suscriptores.', titulo: 'Girasol Plus' },
  { id: 'cobradlcabeja', mundo: 'colmena', mania: 'dosfilas', nombre: 'CobraDLC', color: '#ffd23a', color2: '#3a2a10', frase: 'La miel va en un DLC.', titulo: 'Abeja cobradora' },
  { id: 'servidortroll', mundo: 'puente', mania: 'duras', nombre: 'Servidor Caído', color: '#a9c79a', color2: '#5a7a4a', frase: 'Para cruzar, espera en la cola.', titulo: 'Troll del puente' },
  { id: 'parchepiloto', mundo: 'mirador', mania: 'rebrote', nombre: 'Parche Día 1', color: '#b8c8d8', color2: '#8a5a3a', frase: 'El globo ya vendrá en un parche.', titulo: 'Piloto sin terminar' },
  { id: 'licenciaespantapajaros', mundo: 'lavanda', mania: 'alreves', nombre: 'LicenciaBot', color: '#f4f4f8', color2: '#c8a060', frase: 'Este campo tiene licencia.', titulo: 'Espantapájaros legal' },
  { id: 'ceoarcoiris', mundo: 'cascada', manias: ['tope3', 'dosfilas'], nombre: 'El CEO arcoíris', color: '#c8a8f0', color2: '#4a4a66', frase: 'Hasta el arcoíris es mío.', titulo: 'Rey del arcoíris' },
]);
