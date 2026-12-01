// Fans Of Nova · NV.Proyeccion: la cámara del modo 3D (flag nova-3d) como cuentas puras, sin reloj, azar ni DOM (ADR 255).
// Lleva un punto del mundo (x, y, z) a la pantalla para cada vista (fija: el eje y se aplasta por K y la nave cae en centroY; cola: además el mundo
// gira para que la proa mire arriba), hace la inversa para el suelo (z = 0), gira una DIRECCIÓN de pantalla a mundo (el joystick y las teclas) y da el orden de
// pintado por profundidad. Las vistas (K y centroY) son las de NV.Camara.VISTAS: un solo sitio.
'use strict';
NV.Proyeccion = (() => {
  const DOS_PI = 2 * Math.PI;
  const VISTAS_3D = Object.freeze(['fija', 'cola']);

  const datos = v => NV.Camara.VISTAS[v] || NV.Camara.VISTAS.d2;
  const es3d = v => VISTAS_3D.includes(v);
  const giraPunto = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  // El ángulo en (-π, π]
  function normaliza(a) { const m = ((a % DOS_PI) + DOS_PI) % DOS_PI; return m > Math.PI ? m - DOS_PI : m; }
  // La otra vista 3D (el botón de cámara de la partida): d2 y cualquier cosa rara pasan a la fija
  const siguiente = v => (v === 'fija' ? 'cola' : 'fija');
  // La vista que se pide, si existe; si no, la de siempre (d2)
  const valida = v => (NV.Camara.VISTAS[v] ? v : 'd2');

  // ---- cámara: cam = { x, y, rot } (rot gira el mundo alrededor de la cámara), pant = { P (píxeles por unidad de mundo), W, H } ----
  // Un punto del mundo en la pantalla (sin redondear). z sube el punto hacia arriba de la pantalla, P píxeles por unidad.
  function aPantalla(cam, v, pant, x, y, z = 0) {
    const { K, centroY } = datos(v), [rx, ry] = giraPunto(x - cam.x, y - cam.y, cam.rot || 0);
    return [rx * pant.P + pant.W / 2, ry * pant.P * K + pant.H * centroY - z * pant.P];
  }
  // La inversa en el suelo (z = 0): el punto del mundo que cae en (sx, sy)
  function suelo(cam, v, pant, sx, sy) {
    const { K, centroY } = datos(v), [x, y] = giraPunto((sx - pant.W / 2) / pant.P, (sy - pant.H * centroY) / (pant.P * K), -(cam.rot || 0));
    return [x + cam.x, y + cam.y];
  }
  // Mitad de lo que se ve, en unidades de mundo antes de girar (el borde de arriba se alarga por la altura de las pilas con `margen`)
  function mitad(v, pant, margen = 0) {
    const { K, centroY } = datos(v);
    return [pant.W / 2 / pant.P + margen, Math.max(centroY, 1 - centroY) * pant.H / (pant.P * K) + margen];
  }
  // ¿Cae (x, y, z) en la pantalla (con `m` píxeles de margen)?
  function visible(cam, v, pant, x, y, z = 0, m = 0) {
    const [sx, sy] = aPantalla(cam, v, pant, x, y, z);
    return sx > -m && sx < pant.W + m && sy > -m && sy < pant.H + m;
  }

  // ---- giro de la cámara de cola ----
  // El giro que quiere la cámara: la de cola gira el mundo para que la proa (n.ang, 0 = arriba) mire arriba; las demás, nada
  const rotObjetivo = (v, angNave) => (datos(v).gira ? -angNave : 0);
  // Acerca rot a su objetivo por el camino corto (k de 0 a 1 = cuánto del camino hace en este paso)
  function suavizaRot(rot, obj, k) { return normaliza(rot + normaliza(obj - rot) * Math.min(1, Math.max(0, k))); }

  // ---- entrada: de una dirección de PANTALLA (joystick o teclas: arriba = y negativa) a una del MUNDO ----
  // En la cámara fija, la y de la pantalla está aplastada por K: se deshace para que una diagonal de pantalla sea la misma en el mundo. Conserva la longitud.
  function direccionAMundo(v, rot, ix, iy) {
    const m = Math.hypot(ix, iy);
    if (!(m > 0)) return [0, 0];
    const ay = iy / datos(v).K, mm = Math.hypot(ix, ay), [x, y] = giraPunto(ix / mm * m, ay / mm * m, -rot);
    return [x, y];
  }

  // ---- orden de pintado ----
  // La profundidad de (x, y): su y en la pantalla sin aplastar (lo de abajo está más cerca y se pinta después)
  const profundidad = (cam, x, y) => giraPunto(x - cam.x, y - cam.y, cam.rot || 0)[1];
  // Ordena una lista de { x, y } de lo lejano a lo cercano (estable: a igual profundidad queda el orden de entrada). Devuelve una lista nueva.
  function ordena(lista, cam) {
    return lista.map((o, i) => ({ o, i, p: profundidad(cam, o.x, o.y) })).sort((a, b) => a.p - b.p || a.i - b.i).map(t => t.o);
  }

  return { VISTAS_3D, es3d, valida, siguiente, normaliza, giraPunto, aPantalla, suelo, mitad, visible, rotObjetivo, suavizaRot, direccionAMundo, profundidad, ordena };
})();
