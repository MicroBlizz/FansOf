// Fans of Pop · LOS JEFES DE LA REGIÓN 6 «Mundo Fans Of» (tarea 744): uno por mundo, como en las regiones anteriores. La región solo existe en
// pruebas (ppEsPruebas), pero el registro de jefes va siempre. Dibujos: herramientas/comfyui/pop/preparar_region6.py (sl-jefe-<mundo>).
'use strict';
PP_JEFES.registra([
  { id: 'jefe-colados', mundo: 'colados', mania: 'rebrote', nombre: 'Polizón', color: '#a8d4f0', color2: '#4a6a9a', frase: 'Yo no he pagado entrada.', titulo: 'Revisor de la estación' },
  { id: 'jefe-archivo', mundo: 'archivo', mania: 'candado', nombre: 'Formulario', color: '#d8d0f0', color2: '#e8708a', frase: 'Falta una firma.', titulo: 'Jefe del archivo' },
  { id: 'jefe-chatarra', mundo: 'chatarra', mania: 'duras', nombre: 'Tuercas', color: '#a8d8f0', color2: '#e07a00', frase: 'Eso aún servía.', titulo: 'Capataz de la chatarra' },
  { id: 'jefe-altar', mundo: 'altar', mania: 'dosfilas', nombre: 'Almenas', color: '#a8c8f0', color2: '#3a4a7a', frase: 'Aquí no entra nadie.', titulo: 'Guardián del altar' },
  { id: 'jefe-circuito', mundo: 'circuito', mania: 'rebrote', nombre: 'Bólido', color: '#ffb0a0', color2: '#d8405a', frase: 'A mí no me adelanta nadie.', titulo: 'Rey de la pista' },
  { id: 'jefe-horda', mundo: 'horda', mania: 'duras', nombre: 'Don Plantilla', color: '#c8e4f0', color2: '#d8405a', frase: 'Hay cola para tu puesto.', titulo: 'Jefe de la horda' },
  { id: 'jefe-cielo', mundo: 'cielo', mania: 'dosfilas', nombre: 'Hélice', color: '#c8d4e0', color2: '#8a5a3a', frase: 'Aquí vuelo yo dos veces.', titulo: 'Piloto de las islas' },
  { id: 'jefe-serpiente', mundo: 'serpiente', mania: 'rebrote', nombre: 'Flautín', color: '#ffc078', color2: '#2aa890', frase: 'Ella baila cuando yo toco.', titulo: 'Encantador de serpientes' },
  { id: 'jefe-laberinto', mundo: 'laberinto', mania: 'dorada', nombre: 'Atajo', color: '#f0d0e0', color2: '#4a4a52', frase: 'Por aquí ya no sales.', titulo: 'Guardián del laberinto' },
  // el jefe grande del final de la región: dos asaltos
  { id: 'jefe-jefazo', mundo: 'jefazo', manias: ['duras', 'dosfilas'], nombre: 'El CEO coronado', color: '#6a6a72', color2: '#d8405a', frase: 'La última planta es mía.', titulo: 'Jefazo de la Torre' },
]);
