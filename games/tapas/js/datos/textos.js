// Fans Of Tapas · datos · TEXTOS: los apodos de la cuenta final (desde cuántos puntos) y lo que dice el boquerón cuando vacila.
'use strict';
FT.APODOS = FT.congela([
  [0, 'Manazas de Cádiz'], [4000, 'Pinche de chiringuito'], [12000, 'Cortador de jamón'], [25000, 'Maestro del compás'], [45000, 'Duende con cuchillo'],
]);
FT.apodoDe = puntos => FT.APODOS.filter(a => puntos >= a[0]).pop()[1];
FT.VACILES = FT.congela({ lengua: '¡Lero lero!', guino: 'Casi, casi...', bosteza: 'Qué sueño...', abanico: 'Uf, qué calor', no: 'Que no, que no' });
