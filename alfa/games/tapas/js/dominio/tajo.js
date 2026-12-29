// Fans Of Tapas · dominio · DÓNDE CAE EL CUCHILLO: hasta dónde llega la punta según dónde se toca y desde qué lado entra. Puro.
'use strict';
// y: dónde se ha tocado; pez: la altura del boquerón. El cuchillo entra siempre desde abajo, con el mango hacia el jugador, y corta por toda
// la pantalla: si el toque queda por encima del pez, el boquerón brinca y la hoja le pasa por debajo (`brinco`).
FT.golpeDe = (y, pez, dePie) => ({ punta: y + 0.35, brinco: !dePie && y > pez + 0.55 });
// en qué parte del cuerpo cae un toque: s es 0 en el morro y 1 en la cola
FT.zonaDe = s => (s > 0.72 ? 'cola' : s < 0.22 ? 'cabeza' : 'lomo');
// el toque de gracia de quien se rinde: con dos tajos ya va al plato sin esperar; con ninguno, se salva
FT.RENDICION = FT.congela({ tajos: 2, margen: 2 });
FT.cierreDe = (tajos, pulso, hasta) => (tajos >= FT.RENDICION.tajos ? Math.min(hasta, pulso + FT.RENDICION.margen) : hasta);
