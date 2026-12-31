// Fans of Squish · dominio · DESCANSO: lo que se hace para que no empache (tarea 1066): el cofre de cada tramo, el cansancio y la siesta, y el
// puzle de hoy. Recibe lo guardado, la hora y las reglas; devuelve lo que cambia y no guarda nada.
'use strict';
(() => {
  const dos = v => String(v).padStart(2, '0');
  // el día de quien juega, a partir de la hora en milisegundos
  SQ.dia = ahora => { const f = new Date(ahora); return `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`; };
  // un azar que sale igual para todo el mundo con el mismo texto: así el puzle de hoy es el mismo
  SQ.azarDe = texto => {
    let q = [...texto].reduce((s, c) => Math.imul(s ^ c.charCodeAt(0), 16777619), -2128831035);
    return () => { q = (q + 0x6D2B79F5) | 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  // el cofre que toca al pasar el puzle `n`, si es el último de su tramo, están los diez hechos y no se había abierto
  SQ.cofreDeTramo = ({ estrellas, cofres }, n, { largo, monedas, pistas }) => {
    const t = Math.floor(n / largo), desde = t * largo, suyos = estrellas.slice(desde, desde + largo);
    if (n < 0 || (n + 1) % largo || cofres[t] || suyos.length < largo || !suyos.every(q => q)) return null;
    return { tramo: t, desde: desde + 1, hasta: desde + largo, monedas, pistas };
  };
  // los puzles seguidos tras ganar uno: una pausa larga los pone a cero. `sueno`: ya toca siesta
  SQ.cansancio = ({ seguidos, ultimo }, ahora, { niveles, minutos }) => {
    const van = (ahora - ultimo >= minutos * 60000 ? 0 : seguidos) + 1;
    return { seguidos: van, ultimo: ahora, sueno: van >= niveles };
  };
  // true si se les dejó dormir y ya ha pasado la siesta entera
  SQ.haDormido = ({ dormidos }, ahora, { minutos }) => !!dormidos && ahora - dormidos >= minutos * 60000;
})();
