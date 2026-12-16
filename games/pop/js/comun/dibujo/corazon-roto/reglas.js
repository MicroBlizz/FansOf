// Fans of Pop · EL CORAZÓN QUE SE ROMPE, las reglas puras (tarea 882): al perder un corazón, el de la barra tiembla, sale una grieta y las dos
// mitades se separan y caen girando hasta desaparecer. Dominio sin pantalla, reloj ni azar: dado el progreso `t` (0 a 1) dice en qué punto va.
// El dibujo está en js/comun/dibujo/corazon-roto/dibujo.js.
'use strict';
const PP_CORAZON_ROTO = Object.freeze({
  golpe: 0.15,      // hasta aquí, el corazón entero (el golpe)
  grieta: 0.3,      // desde aquí hay grieta y, hasta aquí, tiembla
  separaMax: 55,    // lo que se separa cada mitad, en % del lado del corazón (a la derecha y a la izquierda)
  caidaMax: 45,     // lo que cae cada mitad, en % del lado del corazón
  giroMax: 0.55,    // radianes que gira cada mitad
  // los huecos que se acaban de perder: de `vidas` (los que quedan) a `vistas` (los que había en el último dibujo sin golpe), o null si no bajó
  // el número. Así el bote de amigos, los infinitos y los castigos de varios corazones salen bien sin que la economía sepa nada del dibujo
  rotos(vistas, vidas) { return Number.isInteger(vistas) && vistas > vidas ? { desde: vidas, hasta: vistas } : null; },
  // ¿se rompe el hueco `i` con este rango (o null)?
  rompe(rango, i) { return !!rango && i >= rango.desde && i < rango.hasta; },
  // t < 0 o > 1 se recorta. Devuelve { entero, grieta, temblor (-1..1), sep, caida, giro, alfa } (sep, caida y giro de 0 a 1 de su máximo)
  fase(t) {
    const p = Math.min(1, Math.max(0, t));
    if (p < this.golpe) return { entero: true, grieta: false, temblor: 0, sep: 0, caida: 0, giro: 0, alfa: 1 };
    if (p < this.grieta) return { entero: true, grieta: true, temblor: Math.sin(p * 160), sep: 0, caida: 0, giro: 0, alfa: 1 };
    const s = (p - this.grieta) / (1 - this.grieta);
    return { entero: false, grieta: true, temblor: 0, sep: s, caida: s * s, giro: s, alfa: Math.max(0, 1 - Math.max(0, s - 0.7) / 0.3) };
  },
});
