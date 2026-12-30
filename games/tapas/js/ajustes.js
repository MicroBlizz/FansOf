// Fans Of Tapas · AJUSTES: lo que core necesita saber del juego y todas las cifras de las reglas. El dominio las recibe como `reglas`:
// nunca lee AJUSTES por su cuenta. Los tiempos van en pulsos de la canción (150 por minuto) salvo donde pone segundos.
'use strict';
const AJUSTES = {
  id: 'tapas',                  // para core: la partida y la cuenta (de invitado) en la nube, que hacen falta para el ranking
  nombre: 'Fans Of Tapas',
  guardado: 'for-tapas-v1',     // la clave de lo guardado en este navegador
  sinFeedback: true,            // la pestaña de comentarios de core necesita cuenta: en el prototipo no sale
};
AJUSTES.reglas = FT.congela({
  pulso: 0.4,                   // segundos que dura un pulso
  entrada: 4,                   // pulsos de guitarra antes de que empiece la melodía
  frase: 16,                    // pulsos de cada trozo de la canción
  cierre: 10,                   // pulsos de los acordes del final: al acabarlos termina la partida
  coleta: 3,                    // y los que se dejan sonar después
  gracia: 9,                    // los del toque de gracia: 3,6 segundos con la bandera blanca fuera
  vista: 5,                     // con cuántos pulsos de adelanto entra una bola en el carril
  clavado: 0.09,                // segundos de margen para un ¡Olé!
  bien: 0.17,                   // y para un Bien
  perdida: 0.2,                 // pasado esto, la bola se ha ido
  puntos: { clavado: 100, bien: 50, cerca: 100, tapa: 80, adorno: 30, tajo: 100, pillado: 5000, redoble: 30 },
  combo: { paso: 8, maximo: 5 },   // cada 8 aciertos el multiplicador sube uno, hasta x5; y el pez hace una pirueta
  pillar: { combo: 24, desde: 13.4, margen: 0.045 },   // solo se le corta con 24 de combo, al final de una frase y clavándolo
  premio: { bien: 0.7, fallo: 0.25, notas: [0.35, 0.6, 0.85], abre: 2 },   // lo que vale un Bien, lo que resta un fallo, la nota de cada jamón y cuántos abren el siguiente nivel
  espejo: { salta: 1, pronto: 0.45, avisa: 0.35, alcance: 1.25 },   // barra en espejo, en segundos: cuánto antes salta la comida, desde cuándo un tajo es «Pronto» y desde cuándo un dedo que baja puede ser el principio de un tajo; y lo generoso del tajo
  practica: { toques: 3, cortes: 2 },
  zapateado: { en: 8, dura: 8, entre: 0.08 },   // en qué pulso de su frase empieza, cuánto dura y los segundos mínimos entre dos golpes que cuentan
});
AJUSTES.retraso = FT.congela({ paso: 20, minimo: -100, maximo: 300 });   // el ajuste de «el sonido te llega tarde», en milisegundos
