// Fans of Pop · LOS TEXTOS DE LA TORRE DEL CEO: un piso por región (tareas 514 y 619). En cada uno, lo que cuenta Lola al abrir cada mundo
// de la región y el final al vencer a su último jefe. Región 1 (Dulce Hogar): guion aprobado por Pepins el 02-12-2026. Región 2 (Valle
// Arcoíris) y la entrada de la Torre Interdimensional: aprobadas el 09-12-2026. Región 3 (Mundo Píxel): guion aprobado tal cual el 08-12-2026. Solo datos: qué toca y cuándo, en
// js/comun/mundos/historia.js.
// El inglés de cada frase está en idioma/en-historia.js (se busca por la frase en español, como todo el juego).
'use strict';
const PP_HISTORIA_TEXTOS = Object.freeze({
  // lo que cuenta Lola arriba de los pisos: la Torre es interdimensional (ideas 1 y 2 de Pepins, 09-12-2026)
  entrada: "El CEO metió todos los mundos bonitos en una fotocopiadora cuántica para venderlos como DLC. La máquina explotó y rajó el espacio. Ahora cada piso es una puerta a un mundo copiado, y en cada uno manda un CEO distinto. Vamos a cerrar las grietas, piso a piso.",
  regiones: Object.freeze([
  Object.freeze({
    capitulos: Object.freeze([
      "Me llamo Lola y hasta ayer trabajaba en Microblizz. Me despidieron por email, con una diapositiva. Voy a subir a la Torre a pedirle cuentas al CEO, y tú me vas a ayudar a abrirme paso.",
      "Aquí huele a nata y a contrato. Los becarios hornean gratis y el CEO se queda con las tartas.",
      "El CEO congeló la sala de descanso para ahorrar luz. El hielo cuesta dos golpes, como cualquier presupuesto suyo.",
      "La playa de la empresa. Solo se podía venir con tres firmas y un permiso. Las conchas aguantan mucho, pero tú más.",
      "El CEO repartía tickets y jamás había premio. Aquí las cerezas piden tres golpes. Paciencia, que a él le falta.",
      "Dicen que los datos de la empresa están en la nube. Spoiler: están aquí arriba.",
      "Las hadas del departamento de ideas trabajaban de noche y no cobraban las horas extra.",
      "Aquí abajo hunden los informes que no les gustan. Reviéntalas con cariño.",
      "Los pétalos caen como cartas de despido, pero hoy son bonitos. Ya se ve la Torre.",
      "Última parada. El CEO se fue al espacio para no oír quejas. Hoy se acaba la reunión."]),
    final: "El CEO se queda sin diapositivas. Los amigos vuelven a casa y yo recupero mi silla, aunque ya no la quiero. Dicen que la Torre sigue subiendo, más allá del Valle Arcoíris. ¿Vienes?",
  }),
  Object.freeze({
    capitulos: Object.freeze([
      "Subimos un piso y, ¡zas!, otro mundo. Este Valle es una copia: las mariposas parpadean como un vídeo con mala conexión.",
      "Los molinos de la copia giran al revés. Dicen que así hay más \"engagement\".",
      "En el lago de verdad las ranas cantaban. Aquí solo dicen \"descargando\".",
      "Las fresas de la copia vienen en cajas sorpresa. Nunca sabes si te toca fresa o factura.",
      "Estos girasoles miran a la pantalla, no al sol. El CEO dice que es más rentable.",
      "Las abejas trabajan sin vacaciones. Me recuerdan a mi antiguo equipo.",
      "La grieta está justo debajo de este puente. No mires abajo: hay un mundo cargando.",
      "Desde aquí se ven otras copias del Valle, flotando como pestañas abiertas.",
      "Huele tan bien que Microblizz quiso cobrar por respirar. Casi lo consigue.",
      "Aquí espera el CEO arcoíris, otra copia del jefe. Dice que hasta el arcoíris es suyo. Vamos a devolvérselo al cielo."]),
    final: "La grieta del Valle se cierra con un clic. El CEO arcoíris se borra como un píxel suelto. Pero la Torre sigue subiendo... y huele a 8 bits.",
  }),
  Object.freeze({
    capitulos: Object.freeze([
      "Microblizz ha comprado el Mundo Píxel. Quiere \"remasterizarlo\": más brillos, más anuncios y menos alma. Vamos a salvarlo cuadradito a cuadradito.",
      "Los tucanes no quieren gráficos nuevos. Dicen que con ocho colores se vive muy bien.",
      "El CEO quiere poner aquí un oasis de pago. De momento, el agua sigue siendo gratis.",
      "Este volcán echa gominolas, no lava. Microblizz quiere venderlas en sobres sorpresa.",
      "Estas luces del cielo van a 8 bits y son preciosas. No necesitan un parche de 40 gigas.",
      "En este mapa no hay cofres de botín: hay monedas de verdad. Rarísimo, viniendo de esta empresa.",
      "Aquí se hacían juguetes que duraban años. Microblizz los quiere con una pila que no se puede cambiar.",
      "Estos libros mágicos se leen sin suscripción. Por eso Microblizz los quiere \"digitalizar\".",
      "Una moneda, una partida. Sin pases de temporada. Así eran las cosas antes.",
      "El CEO se ha coronado rey del Mundo Píxel. Este castillo es su remaster. Vamos a devolverle los píxeles a todo el mundo."]),
    final: "El rey se queda sin corona y sin remaster. El Mundo Píxel sigue igual de cuadrado y de bonito. ¿Quedan más pisos? Yo diría que sí.",
  }),
]) });
