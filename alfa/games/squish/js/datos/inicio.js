// Fans of Squish · DATOS · INICIO: dónde está cada cosa en el dibujo de la Madriguera (img/inicio.webp). Todo en casillas de pantalla: 6 de
// ancho, desde arriba a la izquierda.
'use strict';
SQ.INICIO = SQ.congela({
  tamano: 0.7,                 // cuánto mide aquí un animal respecto al tablero
  ventana: [0, 3, 6, 5.8],    // el trozo de la casa donde pueden estar: [x, y, ancho, alto]
  maximo: 4,                    // cuántos hay a la vez (o uno menos)
  // dónde puede estar cada uno, quién cabe y, si el sitio la pide, qué trastada hace. Los fijos salen siempre; del resto, uno o dos
  sitios: [
    { x: 4.5, y: 4.02, fijo: true, sala: 1, quienes: ['meer', 'sqA', 'zorroB', 'castorV'], trastada: 'baila' },   // el huerto, si ya está abierto
    { x: 2.74, y: 7.12, fijo: true, quienes: ['fox', 'cow', 'coon', 'perro1', 'conejoZ', 'bunny'] },
    { x: 4.1, y: 6.8, fijo: true, quienes: ['bunny', 'conejoC', 'conejoQ', 'perro2', 'beaver'] },
    { x: 1.22, y: 5.98, quienes: ['sq1', 'sq2', 'meer'], trastada: 'cocina' },
    { x: 1.4, y: 4.8, quienes: ['meer', 'vaca'], trastada: 'trepa' },
    { x: 3.35, y: 4.95, quienes: ['sq1', 'sq2', 'vaca'], trastada: 'resbala' },
  ],
  // la vuelta entera: baja del huerto por el tobogán amarillo, da un bote hasta la mesa y se va por el rojo
  toboganes: [
    [[3.38, 4.85], [3.05, 5.25], [2.9, 5.85]],
    [[4.3, 7.3], [4.95, 7.45], [5.2, 7.85], [5.2, 8.25]],
  ],
  // lo que hace cada especie; `todas` vale para cualquiera
  trastadas: {
    todas: ['duerme', 'baila', 'salta'],
    bunny: ['rebota'], beaver: ['explota'], fox: ['desaparece'], coon: ['tira'], cow: ['pisa'], perro: ['persigue'], sq: [], meer: [], vaca: [],
  },
  ojos: [
    { x: 5.45, y: 1.46, color: '#ffe27a' },   // en la copa del árbol: algún día se subirá
    { x: 3.98, y: 3.72, color: '#ffe27a', sala: 'huerto' }, { x: 4.78, y: 8.52, color: '#ffc65c' }, { x: 2.04, y: 9.88, color: '#ffc65c' }, { x: 4.78, y: 11.4, color: '#9dffb0' },
  ],
  faroles: [{ x: 2.77, y: 5.3 }, { x: 4.12, y: 5.9 }],   // de dónde cuelgan
  humo: { x: 1.22, y: 5.75 },
  // las piezas del título, en % de su caja; `alto`, lo que mide respecto al ancho de la caja
  letras: [
    { img: 'letra-1', x: 0, y: 33.7, w: 23.52, alto: 0.280 }, { img: 'letra-2', x: 20.09, y: 45.65, w: 22.7, alto: 0.296 },
    { img: 'letra-3', x: 37, y: 47.17, w: 22.81, alto: 0.204 }, { img: 'letra-4', x: 55.56, y: 43.26, w: 10.64, alto: 0.213 },
    { img: 'letra-5', x: 60.52, y: 47.39, w: 19.15, alto: 0.212 }, { img: 'letra-6', x: 75.65, y: 28.48, w: 24.35, alto: 0.312 },
  ],
  lema: { img: 'fans-of', x: 7.45, y: 6.3, w: 43.26 },
  cabeza: { img: 'conejo', cierra: 'conejo-cierra', x: 51.42, y: 0, w: 21.39, sobre: 3 },   // va subida a la letra número `sobre`
});
