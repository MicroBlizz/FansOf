// Fans of Island · adaptadores/lonchas: las piezas comunes de la técnica de lonchas apiladas (skill /lonchear, camino A: todo pintado
// por código). IS.Lonchas: pila() hace una imagen por altura; girada() las apila giradas (personajes) y quieta() sin girar (escenario), las dos con LONCHAS de core
// (ADR 256) y las opciones de Island: K 0,34, 64 ángulos y el contorno oscuro BORDE. Los utensilios de pintar píxeles (plano, mezcla...) son de Island.
// IS.TAREAS es la lista de piezas que se fabrican de una en una al cargar (cada tarea recibe el nivel), para no congelar el móvil.
'use strict';
{
const K = 0.34, ANG = 64, BORDE = '#2a1830';   // K = cuánto se ve el suelo desde arriba (bajo = cámara casi de lado); ANG = ángulos guardados
const dentro = (dx, dy, dz, rx, ry, rz) => (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2 <= 1;
const mezcla = (a, b, t) => a + (b - a) * t;
function dist2Seg(px, py, pz, a, b) {
  const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2];
  let t = ((px - a[0]) * vx + (py - a[1]) * vy + (pz - a[2]) * vz) / (vx * vx + vy * vy + vz * vz);
  t = Math.max(0, Math.min(1, t));
  const qx = a[0] + vx * t - px, qy = a[1] + vy * t - py, qz = a[2] + vz * t - pz;
  return qx * qx + qy * qy + qz * qz;
}
const RGB = new Map();
function rgb(h) {
  let v = RGB.get(h);
  if (!v) { v = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; RGB.set(h, v); }
  return v;
}
function pinta(w, h, fn) {   // un lienzo w x h pintado píxel a píxel: fn(x, y) da el color o null
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const col = fn(x, y); if (!col) continue;
    const v = rgb(col), i = (y * w + x) * 4;
    d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return c;
}
// Una pila de lonchas: una imagen por altura (z). fn(z, x, y) da el color o null.
function pila(an, fo, al, fn) {
  const hojas = [];
  for (let z = 0; z < al; z++) hojas.push(pinta(an, fo, (x, y) => fn(z, x, y)));
  return { hojas, an, fo, la: fo, al };   // la = el fondo, que es como LONCHAS llama a la medida de la hoja
}
const CAMARA = { K, alto: 1, sombra: 0, pasos: ANG, contorno: BORDE };   // la cámara de Island para LONCHAS
const contorno = c => LONCHAS.contorna(c, BORDE);   // raya oscura de un píxel alrededor de lo pintado
// Pila girada (personajes y objetos sueltos): una imagen por ángulo, con contorno, guardada por LONCHAS. suelo = la fila donde apoya la hoja de abajo
function girada(p, giro) {
  const s = LONCHAS.sprite(p, giro, CAMARA);
  return { c: s.cv, suelo: s.cy };
}
// Pila quieta (el escenario): sin girar, cada loncha aplastada a K y subida 1 píxel
function quieta(p, borde) {
  const r = LONCHAS.quieta(p, { K, alto: 1, contorno: borde ? BORDE : null });
  return { c: r.cv, m: r.m, al: p.al, fo: p.fo };
}
IS.TAREAS = [];
IS.Lonchas = Object.freeze({ K, ANG, BORDE, dentro, mezcla, dist2Seg, plano: pinta, pila, girada, quieta, contorno });   // plano(w, h, fn): dibujo plano (fondos), fn(x, y)
}
