// Fans of Pop · RAID, la cámara (dominio puro, tarea 448, nodo n4): las cuentas para mirar un tablero de 512x512 burbujas por una ventana del móvil.
// Las cuentas generales (zoom, arrastre, de píxel a burbuja) viven en js/comun/zoom/camara.js (PP_CAMARA, tarea 152); aquí, lo propio de la raid.
// · cámara = { x, y, z }: (x, y) es el punto del tablero (en burbujas, con decimales) que queda en el centro de la ventana; z = píxeles por burbuja.
// · vista  = { x, y, w, h }: la ventana en píxeles de diseño. · zona = { x, y, lado }: el trozo del tablero que se puede mirar (todo, o el bloque
//   de la raid de prueba). Nada se cambia en el sitio: cada función devuelve una cámara nueva. Sin reloj, azar, DOM ni PP_CFG.
'use strict';
const PP_RAID_CAMARA = (() => {
  const TROZO = 32, TROZOS_LADO = 16, LADO = 512;
  const BASE = typeof module !== 'undefined' ? require('../../../comun/zoom/camara.js') : PP_CAMARA;   // las cuentas de siempre, compartidas con el tablero normal (js/comun/zoom/camara.js)
  // los trozos de 32x32 que pisa un rectángulo de burbujas, de menor a mayor
  function trozos(r) {
    const ids = [];
    if (r.x1 <= r.x0 || r.y1 <= r.y0) return ids;
    for (let ty = r.y0 >> 5; ty <= (r.y1 - 1) >> 5; ty++) for (let tx = r.x0 >> 5; tx <= (r.x1 - 1) >> 5; tx++) ids.push(ty * TROZOS_LADO + tx);
    return ids;
  }
  // los trozos de una zona entera
  const trozosDeZona = zona => trozos({ x0: zona.x, y0: zona.y, x1: zona.x + zona.lado, y1: zona.y + zona.lado });
  // el VISTAZO de la superbomba (tarea 460): adónde vuelve la cámara cuando acabe. Si ya había uno, al mismo sitio que ese (una segunda
  // superbomba no cambia la vuelta); si la cámara iba camino de algún sitio (`anim`), a ese destino, no a un fotograma a medias
  const vuelveA = (cam, anim, previo) => (previo ? previo.vuelve : anim ? anim.a : cam);
  // pasa `dt` segundos del vistazo `v` = { vuelve, queda } (la cuenta solo corre con la cámara quieta, `quieta`): { vistazo, vuelta } con
  // `vuelta` = la cámara a la que volver ya (o null) y `vistazo` = lo que queda (null si se acabó)
  function cuentaVistazo(v, quieta, dt) {
    if (!v || !quieta) return { vistazo: v, vuelta: null };
    const queda = v.queda - dt;
    return queda > 0 ? { vistazo: { vuelve: v.vuelve, queda }, vuelta: null } : { vistazo: null, vuelta: v.vuelve };
  }

  return Object.freeze({ ...BASE, TROZO, LADO, trozos, trozosDeZona, vuelveA, cuentaVistazo });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CAMARA;
