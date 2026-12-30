// Fans of Pop · LAS ELECCIONES PRECALCULADAS de la región 2 (tarea 152, rendimiento). ppNivel (js/comun/mundos/niveles.js) elige entre varios intentos
// de ppConstruye y, para no repetir tablero en el mundo, genera antes TODOS los niveles anteriores del mundo (ppHuellasAntes): en el nivel 16 de un 10x10
// en frío son varios segundos. Aquí se guarda qué eligió ya para cada nivel de pop-it de los mundos 11 a 20, en fácil y en difícil, solo con equipo
// (claves 1 y 3; tarea 699, ADR 368); con la tabla, ppNivel construye solo ese candidato. Sin entrada, ppNivel se comporta como siempre.
// La tabla es r02-elecciones.js, que escribe `node herramientas/pruebas/pop/elecciones.mjs`: si cambias el generador, regenérala (el test la compara).
// Una elección es un carácter: una cifra k = ppConstruye con el intento k; una letra (a = 0…) = ppConstruye con la forma k de ppFormasNuevo; «-» = duelo.
// Las regiones 3 (tarea 614) y 4 (tarea 745) tienen además MEDIDAS (r03-medidas.js y r04-medidas.js, PP_ELECCIONES.r3 y r4, que escriben herramientas/pruebas/pop/medidas-r3.mjs y medidas-r4.mjs
// con lo común en medidas-region.mjs): por cada nivel de pop-it, en fácil y en difícil, la elección y lo que costó medir (el mínimo de toques, el límite y el % que lo pasa);
// ppMedida las lee (la tabla de la región del mundo) y ppNivelMedido (regiones/limite.js) arma solo ese tablero.
// La región 1 también las tiene (r01-medidas.js, PP_ELECCIONES.r1, medidas-r1.mjs): es la de entrada y sin tabla su 5, 10 y 15 fácil generan el mundo entero.
// En ella el % va con todos sus decimales, para que `pasa` salga idéntico al del generador.
// Lógica pura: sin azar, reloj ni guardado.
'use strict';
const PP_ELECCIONES = { r1: {}, r2: {}, r3: {}, r4: {}, r5: {}, r6: {} };   // r2 (mundos 11 a 20): clave dif*2 + conEquipo → una cadena de 20 caracteres por mundo; r3 (21 a 30) y r4 (31 a 40): clave dif → las medidas de cada nivel separadas por espacios
// el tamaño del tablero del nivel l (1…) de un mundo M (los datos de PP_MUNDOS): crece de lado[0] a lado[1]; en difícil, el grande casi desde el principio
function ppLadoDe(M, l, dif) {
  const [l0, l1] = M.lado;
  return dif ? (l <= 6 ? Math.max(4, l1 - 1) : l1) : Math.min(l1, l0 + Math.floor((l - 1) * (l1 - l0 + 1) / (M.niveles * 0.75)));
}
// las formas que ppNivelNuevo prueba una a una cuando todos los intentos salen repetidos: las del mundo, las de siempre y las de reserva
const ppFormasNuevo = (m, lado) => [...(ppFormasMundo(m, lado) || []), ...PP_FORMAS[lado], ...(PP_FORMAS_EXTRA[lado] || [])];
// la elección guardada del nivel g (modo `dif` 0 o 1, con o sin equipo) como { k, forma }, o null si no hay (solo la 2 las tiene; duelos o tabla sin generar)
function ppEleccion(g, dif, conEquipo) {
  const [m, l] = ppMundoDe(g), t = PP_ELECCIONES.r2[(dif ? 2 : 0) + (conEquipo ? 1 : 0)], s = t && t[m - PP_MUNDOS_POR_REGION], c = s && s[l - 1];
  if (!c || c === '-') return null;
  return c < 'a' ? { k: Number(c), forma: false } : { k: c.charCodeAt(0) - 97, forma: true };
}
// el nivel que dice la elección, sin mirar los anteriores
function ppNivelElegido(g, dif, conEquipo, { k, forma }) {
  if (!forma) return ppConstruye(g, k, dif, null, conEquipo);
  const [m, l] = ppMundoDe(g);
  return ppConstruye(g, k, dif, ppFormasNuevo(m, ppLadoDe(PP_MUNDOS[m], l, dif))[k], conEquipo);
}
// la medida guardada del nivel g de las regiones 1 y 3 en adelante (modo `dif` 0 o 1; siempre con equipo) como { k, forma, minimo, limite, pasa }, o null (otra región, duelo o tabla sin generar).
// Cada nivel de la tabla es «<elección><mínimo>/<límite>/<% que lo pasa>» y van separados por un espacio: ver r03-medidas.js
function ppMedida(g, dif) {
  const [m, l] = ppMundoDe(g), r = Math.floor(m / PP_MUNDOS_POR_REGION);
  if (r === 1) return null;   // la región 2 no tiene medidas: tiene elecciones (ppEleccion)
  const t = (PP_ELECCIONES['r' + (r + 1)] || {})[dif ? 1 : 0], s = t && t[m - r * PP_MUNDOS_POR_REGION], c = s && s.split(' ')[l - 1];
  if (!c || c === '-') return null;
  const [minimo, limite, pasa] = c.slice(1).split('/').map(Number);
  return { k: c < 'a' ? Number(c[0]) : c.charCodeAt(0) - 97, forma: c >= 'a', minimo, limite, pasa: pasa / 100 };
}
