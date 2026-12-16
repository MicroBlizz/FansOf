// Puertas Giratorias · AJUSTES: lo que core necesita saber del juego (nombre y clave de los récords) y todas las cifras de las reglas.
// Valores del prototipo (tarea 881 del tablero), más rápidos y con más gente tras la prueba de Pepins del 16-12: se ajustan jugando. El dominio nunca lee AJUSTES por su cuenta: lo recibe como
// `reglas`. Unidades: la profundidad z va de 0 (el fondo de la calle) a 1 (la puerta) y el tiempo en segundos.
'use strict';
const AJUSTES = {
  id: '',                         // sin id a propósito (como Rally): la cuenta de core queda apagada y el récord vive en este móvil
  nombre: 'Puertas Giratorias',
  guardado: 'for-puertas-v1',     // la clave del récord en este navegador
  sinFeedback: true,              // la pestaña de feedback de core necesita cuenta: en el prototipo no sale
  web: 'https://fansof.games/',   // adonde lleva todo lo que se comparte
};
AJUSTES.reglas = PG.congela({
  duracionFase: 30,               // cada institución dura esto (el PDF decía 18: muy poco para aprenderse quién entra, tarea 881)
  aviso: 2.2,                     // al cambiar de institución, la cola tarda esto en volver a llegar (sale el cartel)
  velocidad: 0.3,                 // lo que avanza un visitante por segundo en la primera institución
  velocidadSube: 0.12,            // y lo que sube en cada institución siguiente (0,12 = un 12 % más)
  intervalo: 1.05,                // cada cuánto llega uno nuevo en la primera institución (con un poco de azar)
  intervaloBaja: 0.08,            // lo que se acorta en cada institución siguiente
  hueco: 0.08,                    // la distancia mínima entre dos de la cola
  zDecision: 0.66,                // desde aquí ya se le puede abrir o cerrar la puerta
  zPatada: 0.3,                   // y desde aquí llega la patada
  bolos: 0.32,                    // los que van detrás a menos de esto caen con el pateado
  paciencia: 1.8,                 // lo que espera uno en la puerta antes de hacer algo por su cuenta
  pacienciaBaja: 0.2,             // y lo que se acorta en cada institución siguiente
  jetas: 0.6,                     // la parte de la cola que son jetas
  colores: 7,                     // colores de traje al azar (tantos como PG.TRAJES): el periódico cuenta a cuáles pateas
  rescate: 1,                     // tras cruzar la puerta, durante esto aún se puede patear al jeta que se coló («¡me he equivocado!»)
  vidaAnimacion: 2.6,             // lo que tarda en desaparecer uno ya resuelto (la pantalla lo anima mientras)
  prestigio: { inicial: 70, maximo: 100, entra: 4, rebota: 2, patada: 3, cuela: -22, portazo: -18, cansado: -10, noPatada: -14 },
  puntos: { entra: 100, rebota: 90, patada: 150, patadaBonus: 250, derribado: 75 },
  comboPorMultiplo: 4,            // cada 4 aciertos seguidos, el multiplicador sube uno
  multiploMax: 5,
});
