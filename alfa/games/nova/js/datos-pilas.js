// Fans of Nova · Datos de las pilas del modo 3D (flag nova-3d, ADR 255): cómo se saca el relieve de cada PNG según el TIPO de pieza.
// Los PNG de nave miden en unidades de nave (2 px de PNG = 1 unidad) y su parámetro se multiplica por f = P · escala de la nave (px de la pila por unidad);
// los enemigos, jefes, nidos y asteroides miden en fracciones de su tamaño en píxeles de la pila. JSON estricto: lo lee también la prueba de huella.
// vuelo = a qué altura flota cada cosa sobre su sombra: la nave, en unidades de mundo con la nave de rango 1 (crece con ella); las demás, como fracción de su radio.
// presupuesto = lo que se precocina (precocina-3d.js): mb = tope de memoria de los ángulos (mbAhorro con «Ahorro de batería»: en móviles modestos 150 MB no caben en la GPU), pixel = píxeles de pantalla por píxel del lienzo pequeño, rangosNave = cuántos rangos por delante de la nave se cocinan,
// ventana = rangos de enemigos respecto al tuyo (nvRangoRelativo llega a +8; si no cabe, el tope recorta primero los de más arriba y más lejos), pasos = tamaños por octava de cada tipo (2 = un tamaño cada 41 %), tolerancia = cuánto puede apartarse un tamaño cocinado del que hace falta (si más, se dibuja plano).
// z = altura del suelo de la pieza; min y max = grosor del borde y del centro; redondeo = a cuántos píxeles del borde llega el grosor máximo; abajo = cuánto cuelga por debajo de z (0 a 1);
// perfil = cómo sube el grosor desde el borde: «circulo» (por defecto, canto casi recto) o «lente» (sube despacio: canto fino y centro abombado; Arkioner 1-12: las naves grandes parecían losas).
'use strict';
const NOVA_PILAS = {
 "version": "1",
 "umbral": 110,
 "paso": 4,
 "piezas": {
  "alas": { "unidad": "nave", "z": 6, "min": 2, "max": 4.5, "redondeo": 10, "abajo": 0.5 },
  "motor": { "unidad": "nave", "z": 8, "min": 4, "max": 8, "redondeo": 6, "abajo": 0.8 },
  "casco": { "unidad": "nave", "z": 9, "min": 2, "max": 16, "redondeo": 24, "abajo": 0.7, "perfil": "lente" },
  "enemigo": { "unidad": "tamano", "z": 0.1, "min": 0.01, "max": 0.11, "redondeo": 0.3, "abajo": 0.8, "perfil": "lente" },
  "jefe": { "unidad": "tamano", "z": 0.1, "min": 0.01, "max": 0.12, "redondeo": 0.35, "abajo": 0.8, "perfil": "lente" },
  "nido": { "unidad": "tamano", "z": 0.1, "min": 0.03, "max": 0.14, "redondeo": 0.3, "abajo": 0.7 },
  "asteroide": { "unidad": "tamano", "z": 0.2, "min": 0.02, "max": 0.3, "redondeo": 0.42, "abajo": 0.6 }
 },
 "tipoEnemigo": { "asteroide": "asteroide", "jefe": "jefe", "nido": "nido", "defecto": "enemigo" },
 "vuelo": { "nave": 16, "enemigo": 0.6, "jefe": 0.5, "nido": 0.1, "asteroide": 0.13 },
 "presupuesto": { "mb": 150, "mbAhorro": 60, "pixel": 2, "rangosNave": 12, "ventana": [-4, 8], "pasos": { "rastrero": 4, "fusilero": 4, "sepulturero": 4, "capitan": 2, "nido": 2, "jefe": 2, "asteroide": 2 }, "tolerancia": 1.25 },
 "torreta": { "base": [123, 130, 200], "luz": "#7b82c8", "canon": [170, 176, 224], "largo": { "railgun": 2.2, "laser": 1.7, "flak": 1.4, "lanzador": 0.9 } }
};
