// Fans of Pop · CÓMO SE MONTA EL MARCO PINTADO DEL PANEL DE VICTORIA (tarea 475, Pepins, 30-11-2026: «se siguen viendo partidos»).
// Yoshi pintó cada marco como un dibujo cuadrado y el panel es más alto: repetir el trozo central de un lado dejaba un escalón en
// cada unión, porque donde acaba ese trozo no coincide con donde empieza. Aquí el lado se recorre «en vaivén»: se avanza por el
// trozo, se vuelve atrás en espejo y se sigue. Cada unión es un borde contra sí mismo, así que siempre encaja, y el largo sale
// exacto sin estirar nada, sea cual sea el tamaño del panel. Solo cuentas: sin DOM ni canvas (el dibujo, en js/comun/victoria/victoria-marco.js).
'use strict';
const PP_VIC_MONTAJE = (() => {
  // dónde se corta cada dibujo (px de la imagen: arriba, derecha, abajo, izquierda). El de Sakura lleva flores junto a las esquinas
  // y las corta más grandes para que entren enteras (reporte 102). El de Aurora lleva la cabaña y la montaña en el centro de arriba:
  // su corte izquierdo llega hasta pasada la montaña para que no se repitan en el vaivén (tarea 615). El del Mirador corta arriba
  // por debajo de la nube del lado izquierdo (salía tres veces) y el de la Lavanda deja de lado solo el tubo liso entre el lazo y la
  // flor (el vaivén partía flores y lazos por la mitad) (tarea 575)
  const CORTES = Object.freeze({ '': Object.freeze([164, 164, 164, 164]), sakura: Object.freeze([190, 170, 164, 280]),
    aurora: Object.freeze([164, 150, 164, 312]), mirador: Object.freeze([280, 164, 164, 164]),
    lavanda: Object.freeze([274, 164, 212, 164]) });
  const ESCALA = 112 / 164;   // de px de la imagen a px de pantalla: la esquina de 164 se ve a 112
  const cortes = nombre => CORTES[nombre] || CORTES[''];
  const tramo = (de, a, espejo) => Object.freeze({ de, a, espejo });
  // los tramos de un lado de `largo` hechos con un trozo de `pieza` (las dos medidas en lo mismo). Cada tramo dice qué parte del
  // trozo se pinta (de `de` a `a`) y si va en espejo. Si el lado es más corto que el trozo, va el trozo entero y se encoge (`encoge`)
  function tramos(largo, pieza) {
    if (!(largo > 0) || !(pieza > 0)) return Object.freeze({ encoge: 1, tramos: Object.freeze([]) });
    if (largo <= pieza) return Object.freeze({ encoge: largo / pieza, tramos: Object.freeze([tramo(0, pieza, false)]) });
    const sobra = largo - pieza, vueltas = Math.ceil(sobra / (2 * pieza)), paso = sobra / (2 * vueltas);
    const giro = (pieza + paso) / 2;   // el vaivén va centrado: lo que hay junto a las esquinas no se repite
    const lista = [tramo(0, giro, false)];
    for (let v = 0; v < vueltas; v++) lista.push(tramo(giro - paso, giro, true), tramo(giro - paso, giro, false));
    lista.push(tramo(giro, pieza, false));
    return Object.freeze({ encoge: 1, tramos: Object.freeze(lista) });
  }
  // las medidas del marco de la imagen `iw`×`ih` montado en una caja de `ancho`×`alto` px de pantalla
  function plan(nombre, iw, ih, ancho, alto) {
    const [t, r, b, l] = cortes(nombre);
    return Object.freeze({ corte: Object.freeze({ t, r, b, l }), escala: ESCALA,
      horizontal: tramos(ancho / ESCALA - l - r, iw - l - r), vertical: tramos(alto / ESCALA - t - b, ih - t - b) });
  }
  return Object.freeze({ ESCALA, cortes, tramos, plan });
})();
