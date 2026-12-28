// Fans Of Tapas · dominio · DÓNDE CAE EL CUCHILLO: hasta dónde llega la punta según dónde se toca y desde qué lado entra. Puro.
'use strict';
// y: dónde se ha tocado; pez: la altura del boquerón. Con `libre` se corta por toda la pantalla: por encima del pez la hoja entra desde
// arriba, para no atravesarlo. Sin él, la punta se queda a la altura del pez (como hasta la 0.2). De pie, siempre desde abajo.
FT.golpeDe = (y, pez, dePie, libre) => {
  if (dePie) return { punta: y + 0.35, desde: 1 };
  if (libre && y > pez + 0.55) return { punta: y - 0.35, desde: -1 };
  return { punta: Math.min(y + 0.35, libre ? y + 0.35 : pez + 0.7), desde: 1 };
};
// en qué parte del cuerpo cae un toque: s es 0 en el morro y 1 en la cola
FT.zonaDe = s => (s > 0.72 ? 'cola' : s < 0.22 ? 'cabeza' : 'lomo');
// el toque de gracia de quien se rinde: con dos tajos ya va al plato sin esperar; con ninguno, se salva
FT.RENDICION = FT.congela({ pulsos: 9, tajos: 2, margen: 2 });
FT.cierreDe = (tajos, pulso, hasta) => (tajos >= FT.RENDICION.tajos ? Math.min(hasta, pulso + FT.RENDICION.margen) : hasta);
