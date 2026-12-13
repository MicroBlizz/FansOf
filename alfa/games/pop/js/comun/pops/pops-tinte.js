// Fans of Pop · El COLOR POR FILAS de los pops de la biblioteca (tarea 708, ADR 422). Pepins, 13-12-2026: con un pop puesto «tienen que
// cambiar de color por filas, así se ve aburrido». Cada dibujo de Yoshi se tiñe por código al tono de su fila (los de PP_FILAS, los
// mismos del pop liso): se busca el tono que más pesa en el dibujo y se gira todo él para que caiga en el de la fila, sin tocar ni la
// luz ni lo blanco (la nata, los brillos). La copia teñida se hace una vez, la primera vez que se pinta, y se guarda en PP_IMG.
// Además lo aviva: colores vivos aunque el dibujo sea oscuro. `medidas`, `aviva`, `gira` y `giro` son puras (trabajan con los bytes RGBA); `de` es la parte que toca el lienzo.
'use strict';
const PP_POPS_TINTE = (() => {
  // RGB (0-255) a tono, saturación y luz (0-1) y vuelta: las de siempre
  function aHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
    if (!d) return [0, 0, l];
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h / 6, s, l];
  }
  function canal(p, q, t) {
    if (t < 0) t += 1; else if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  }
  function aRgb(h, s, l) {
    if (!s) return [l * 255, l * 255, l * 255];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    return [canal(p, q, h + 1 / 3) * 255, canal(p, q, h) * 255, canal(p, q, h - 1 / 3) * 255];
  }

  const COLOR = 0.15;   // por debajo de esta saturación un píxel es blanco, gris o negro (nata, ojos, brillos): no se toca

  // Lo que más pesa en el dibujo: tono (0-360, media en círculo), saturación y luz (0-1), de los píxeles con color y por lo que se ven
  function medidas(px) {
    let x = 0, y = 0, s = 0, l = 0, w = 0;
    for (let i = 0; i < px.length; i += 4) {
      const [h, ss, ll] = aHsl(px[i], px[i + 1], px[i + 2]), a = px[i + 3];
      if (ss < COLOR || !a) continue;
      x += Math.cos(h * 2 * Math.PI) * ss * a; y += Math.sin(h * 2 * Math.PI) * ss * a;
      s += ss * a; l += ll * a; w += a;
    }
    if (!w) return { h: 0, s: 0, l: 0 };
    return { h: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360, s: s / w, l: l / w };
  }
  const tonoDe = px => medidas(px).h;
  // los grados que hay que girar para ir del tono `desde` al `hasta`, por el camino corto (-180 a 180)
  const giro = (desde, hasta) => ((((hasta - desde) % 360) + 540) % 360) - 180;
  // Pepins, 13-12-2026: «todo colores vivos con mucha vida». Cuánto avivar el dibujo `m` para la fila `fila` ([tono, sat %, luz %]): la
  // saturación sube hasta la de la fila (nunca baja) y un dibujo apagado se aclara hacia la luz de la fila (uno claro no se oscurece).
  // Uno OSCURO de verdad (el Espacio, la Galaxia) apenas se aclara: «pierde toda la gracia, no hacerlo tan vivo» (Pepins, 13-12-2026)
  // ni se satura del todo
  const OSCURO = 0.35, ACLARA = 0.8, ACLARA_OSCURO = 0.1, TOPE = 2.5, TOPE_OSCURO = 1.3;
  function aviva(m, fila) {
    const [, sat, luz] = fila, oscuro = m.l < OSCURO;
    const mas = m.s ? Math.min(oscuro ? TOPE_OSCURO : TOPE, Math.max(1, sat / 100 / m.s)) : 1;
    return { mas, luz: Math.max(0, (luz / 100 - m.l) * (oscuro ? ACLARA_OSCURO : ACLARA)) };
  }

  // Gira el tono de cada píxel con color `grados`, multiplica su saturación por `mas` y le suma `luz` (en los mismos bytes): lo
  // transparente, lo blanco y lo gris se quedan como están
  function gira(px, grados, mas = 1, luz = 0) {
    const g = grados / 360;
    for (let i = 0; i < px.length; i += 4) {
      if (!px[i + 3]) continue;
      const [h, s, l] = aHsl(px[i], px[i + 1], px[i + 2]);
      if (s < COLOR) continue;
      const [r, gg, b] = aRgb((h + g + 1) % 1, Math.min(1, s * mas), Math.min(0.92, l + luz));
      px[i] = Math.round(r); px[i + 1] = Math.round(gg); px[i + 2] = Math.round(b);
    }
    return px;
  }

  const tonos = new Map();   // las medidas de cada dibujo, para no medirlo en cada fila
  // El nombre del dibujo `k` teñido para la fila `fila`; si el dibujo aún no ha llegado, el de `k` (se pintará al llegar)
  function de(k, fila) {
    const kf = k + '~' + fila;
    if (PP_IMG[kf]) return kf;
    const im = PP_IMG[k];
    if (!im || typeof document === 'undefined') return k;
    const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
    const c = cv.getContext('2d', { willReadFrequently: true });
    c.drawImage(im, 0, 0);
    const datos = c.getImageData(0, 0, cv.width, cv.height);
    if (!tonos.has(k)) tonos.set(k, medidas(datos.data));
    const m = tonos.get(k), f = PP_FILAS[fila % PP_FILAS.length], v = aviva(m, f);
    gira(datos.data, giro(m.h, f[0]), v.mas, v.luz);
    c.putImageData(datos, 0, 0);
    PP_IMG[kf] = cv;
    return kf;
  }

  return Object.freeze({ medidas, tonoDe, giro, aviva, gira, de });
})();
