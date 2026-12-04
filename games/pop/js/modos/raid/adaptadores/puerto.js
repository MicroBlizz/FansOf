// Fans of Pop · RAID, su puerto (adaptador; ADR 285): lo que común le puede pedir a la raid (js/comun/pantallas/modos.js) y los avisos que escucha.
// · activa(): el flag 'raid' (los primeros pasos no ponen candado a lo que no existe) · disponible(): abierta y con su nivel ganado (el pase dorado
//   y la tienda, para la superbomba) · botonLateral(L): su botón en el lateral del camino (js/comun/tienda/ofertas.js) · atras(): el botón atrás
//   con la raid delante cierra la raid, como su X (js/comun/pantallas/atras.js).
// Escucha 'pp-ir-a' (irse a otra pantalla con la raid abierta la cierra) y 'pp-como-se-juega' (su párrafo de «Cómo se juega», si ya la tienes).
// Todo lo hace js/modos/raid/adaptadores/camino.js (PP_RAID_CAMINO) y js/modos/raid/adaptadores/pantalla.js (PP_RAID_PANTALLA).
'use strict';
PP_MODOS.apunta('raid', {
  activa: () => PP_RAID_CAMINO.activa(),
  disponible: () => PP_RAID_CAMINO.disponible(),
  botonLateral: L => PP_RAID_CAMINO.boton(L),
  atras: () => PP_RAID_PANTALLA.cierra(),
});
hook('pp-ir-a', p => { if (p !== 'raid') PP_RAID_PANTALLA.fuera(); });
hook('pp-como-se-juega', () => PP_RAID_CAMINO.ayuda());
